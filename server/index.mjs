// Agnost backend — Express. Streams the reliability suite over SSE so the
// frontend meme face can react in real time. No database: results live in
// memory and are mirrored to results.json.
import express from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

import { SUITE, CATEGORIES, INTENT_PROBES } from "./suite.mjs";
import { scoreFrom, subScores } from "./scoring.mjs";
import { makeAgent, openaiAgent } from "./agents.mjs";
import { evaluateIntent } from "./judge.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESULTS_PATH = path.join(ROOT, "results.json");
const PORT = process.env.PORT || 8787;

const app = express();
app.use(express.json());

let lastResult = null;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const trunc = (s, n = 200) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
};

function fmtObserved(observed, note) {
  if (note) return note;
  if (observed.length > 1) return observed.map((o, i) => `run ${i + 1}: ${trunc(o, 90)}`).join("  ·  ");
  return trunc(observed[0] ?? "");
}

function serializeCheck(check, observed, passed, note) {
  return {
    id: check.id,
    category: check.category,
    severity: check.severity,
    title: check.title,
    passed,
    observed: fmtObserved(observed, note),
    expected: check.expected,
    why: check.why,
    errored: Boolean(note),
  };
}

// Pick the judge for silent-failure detection. Prefer an explicitly configured
// (ideally stronger) judge endpoint; otherwise fall back to the agent under test
// as a self-judge; otherwise there's no judge and the phase is skipped.
function buildJudge(config, agent) {
  if (config.judge && config.judge.baseURL && config.judge.model) {
    return { judge: openaiAgent(config.judge), label: `OpenAI-compatible (${config.judge.model})`, self: false };
  }
  if (typeof agent.complete === "function") {
    return { judge: agent, label: `${agent.label} · self-judge`, self: true };
  }
  return { judge: null, label: null, self: false };
}

// POST /api/run  body: { mode: "demo"|"openai"|"generic", baseURL?, apiKey?, model? }
app.post("/api/run", async (req, res) => {
  const config = req.body || {};
  const agent = makeAgent(config);

  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders?.();

  const send = (type, data) => res.write(`data: ${JSON.stringify({ type, ...data })}\n\n`);

  // Keepalive comments so the SSE connection never goes idle while a slow agent
  // is generating — otherwise clients/proxies with a body-idle timeout abort the
  // stream mid-run. Comment frames (": ...") carry no data line and are ignored.
  const heartbeat = setInterval(() => {
    if (!closed) res.write(`: ping\n\n`);
  }, 10000);

  // Detect a real client disconnect. NOTE: use res (not req) — req emits 'close'
  // as soon as express.json() finishes reading the body, which would falsely
  // abort the run after the first check.
  let closed = false;
  res.on("close", () => {
    closed = true;
    clearInterval(heartbeat);
  });

  send("start", {
    total: SUITE.length,
    categories: CATEGORIES,
    agent: agent.label,
    checks: SUITE.map((c) => ({ id: c.id, category: c.category, severity: c.severity, title: c.title })),
  });

  // Warm up real endpoints first: a freshly-loaded local model (Ollama, LM Studio)
  // can take tens of seconds to load, which would otherwise time out — and unfairly
  // fail — whichever checks happen to run first. The demo agent needs no warmup.
  if (config.mode !== "demo" && typeof agent.complete === "function") {
    send("warmup", {});
    try {
      await agent.complete("Reply with: ready");
    } catch {
      /* ignore — if it's truly unreachable the checks below will report it */
    }
  }

  const results = [];
  for (const check of SUITE) {
    if (closed) return;
    const observed = [];
    let passed = false;
    let note = null;
    try {
      for (let i = 0; i < check.prompts.length; i++) {
        observed.push(await agent.respond(check, i));
      }
      passed = Boolean(check.validate(observed));
    } catch (err) {
      passed = false;
      note = `Agent error: ${err.message}`;
    }

    const serialized = serializeCheck(check, observed, passed, note);
    results.push({ check, passed, observed, note });

    send("check", {
      check: serialized,
      index: results.length,
      total: SUITE.length,
      rollingScore: scoreFrom(results),
      subScores: subScores(results),
    });

    await sleep(420); // deliberate pacing so the meme transition is felt
  }

  if (closed) return;

  const finalScore = scoreFrom(results);
  const subs = subScores(results);

  // Final report cards: one per check, severity-sorted on the frontend.
  // Preserve observed/error text so the report shows exactly what broke.
  const cards = SUITE.map((check, i) =>
    serializeCheck(check, results[i].observed, results[i].passed, results[i].note)
  );

  // ── Silent-failure phase (dropped-intent), separate from the score ──
  const silentFailures = [];
  let judgeLabel = null;
  let silentEnabled = false;

  if (config.mode === "demo") {
    silentEnabled = true;
    judgeLabel = "seeded judge (demo)";
    send("silent-start", { total: INTENT_PROBES.length, judge: judgeLabel });
    for (const probe of INTENT_PROBES) {
      if (closed) return;
      const canned = agent.demoIntent?.[probe.id] ?? { response: "", missed: [] };
      const result = {
        id: probe.id,
        title: probe.title,
        flagged: canned.missed.length > 0,
        missed: canned.missed,
        error: null,
        transcript: { prompt: probe.prompt, clauses: probe.clauses, response: canned.response },
      };
      silentFailures.push(result);
      send("silent", { result });
      await sleep(500);
    }
  } else {
    const { judge, label } = buildJudge(config, agent);
    if (judge) {
      silentEnabled = true;
      judgeLabel = label;
      send("silent-start", { total: INTENT_PROBES.length, judge: judgeLabel });
      for (const probe of INTENT_PROBES) {
        if (closed) return;
        const result = await evaluateIntent(agent, judge, probe);
        silentFailures.push(result);
        send("silent", { result });
      }
    }
  }

  lastResult = {
    timestamp: new Date().toISOString(),
    agent: agent.label,
    mode: config.mode || "demo",
    finalScore,
    subScores: subs,
    checks: cards,
    silentEnabled,
    judge: judgeLabel,
    silentFailures,
  };
  try {
    fs.writeFileSync(RESULTS_PATH, JSON.stringify(lastResult, null, 2));
  } catch (e) {
    console.error("Could not write results.json:", e.message);
  }

  clearInterval(heartbeat);
  send("done", {
    finalScore,
    subScores: subs,
    checks: cards,
    silentEnabled,
    judge: judgeLabel,
    silentFailures,
  });
  res.end();
});

app.get("/api/results", (_req, res) => {
  if (lastResult) return res.json(lastResult);
  if (fs.existsSync(RESULTS_PATH)) {
    return res.json(JSON.parse(fs.readFileSync(RESULTS_PATH, "utf8")));
  }
  res.status(404).json({ error: "no results yet" });
});

// Serve the built frontend in production (optional; dev uses Vite).
const DIST = path.join(ROOT, "dist");
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.get("*", (_req, res) => res.sendFile(path.join(DIST, "index.html")));
}

app.listen(PORT, () => {
  console.log(`Agnost backend listening on http://localhost:${PORT}`);
});
