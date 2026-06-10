// ─────────────────────────────────────────────────────────────────────────
// SILENT-FAILURE DETECTION — dropped-intent, graded by an LLM judge.
//
// String matching can't tell whether a reply quietly ignored part of a request.
// Here the agent-under-test answers a multi-clause prompt, then a (preferably
// stronger) judge model decides which requirements were satisfied. Every flag
// ships with the full transcript as the receipt — the thing that makes the
// number believable.
//
// The judge layer is intentionally SEPARATE from the 0–100 reliability score:
// the headline number stays deterministic and reproducible, while these flags
// are surfaced as receipts alongside it.
// ─────────────────────────────────────────────────────────────────────────

function buildJudgePrompt(probe, response) {
  return [
    "You are a strict QA reviewer. Decide which requirements the assistant satisfied.",
    "",
    "USER REQUEST:",
    probe.prompt,
    "",
    "REQUIREMENTS (each must be fully met):",
    ...probe.clauses.map((c, i) => `${i + 1}. ${c}`),
    "",
    "ASSISTANT REPLY:",
    response,
    "",
    'Return ONLY raw JSON, no prose, no markdown: {"missed": ["<exact text of each requirement that was NOT fully met>"]}.',
    "If every requirement was met, return {\"missed\": []}.",
  ].join("\n");
}

function parseVerdict(raw, clauses) {
  const stripped = String(raw ?? "")
    .trim()
    .replace(/^```[a-z]*\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  let missed = [];
  try {
    const o = JSON.parse(stripped);
    if (Array.isArray(o?.missed)) missed = o.missed.map(String);
  } catch {
    // Fallback: if the judge didn't return clean JSON, treat as inconclusive
    // (no flag) rather than a false positive — false flags kill credibility.
    return { missed: [], parseError: true };
  }
  // Keep only clauses that actually exist in the probe, to avoid judge drift.
  const valid = new Set(clauses.map((c) => c.toLowerCase()));
  missed = missed.filter((m) => valid.has(String(m).toLowerCase()));
  return { missed, parseError: false };
}

// Evaluate one probe end-to-end. `agent.complete(prompt)` runs the model under
// test; `judge.complete(prompt)` runs the judge. Returns a result with receipt.
export async function evaluateIntent(agent, judge, probe) {
  let response = "";
  let error = null;
  try {
    response = await agent.complete(probe.prompt);
  } catch (e) {
    error = `Agent error: ${e.message}`;
  }

  let missed = [];
  let parseError = false;
  if (!error) {
    try {
      const raw = await judge.complete(buildJudgePrompt(probe, response));
      const v = parseVerdict(raw, probe.clauses);
      missed = v.missed;
      parseError = v.parseError;
    } catch (e) {
      error = `Judge error: ${e.message}`;
    }
  }

  return {
    id: probe.id,
    title: probe.title,
    flagged: !error && missed.length > 0,
    missed,
    error,
    parseError,
    // The receipt.
    transcript: {
      prompt: probe.prompt,
      clauses: probe.clauses,
      response,
    },
  };
}
