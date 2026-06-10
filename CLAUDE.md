# Agnost — Agent Reliability Instrument

Agnost points at any AI agent / LLM endpoint, streams a suite of reliability checks
in real time, and returns a reproducible **0–100 reliability score** with four
sub-scores, a report of exactly what broke and why, and (optionally) an LLM-judge
layer that catches *silent failures* with the full transcript as the receipt.

It is built to be **defensible**: the score is deterministic, the methodology is
published, and every verdict is auditable. The product thesis is a loop —
**measure → fix → re-measure** — where Agnost owns the credible "measure".

---

## What makes the score credible (the headline features)

- **24 deterministic checks, 6 per category** across Consistency, Instruction-following,
  Format & Tools, and Safety & Refusal. Depth means no single check can swing a
  category by more than ~12 points — it's a measurement, not a coin flip.
- **Reproducible, published formula.** `score = round(100 × passed-weight / total-weight)`.
  Severity weights: low 1, med 2, high 3 (total suite weight = 54). Same agent +
  same responses → same score, every time. "Why 89 not 84" is fully traceable.
- **Live streaming over SSE.** Checks stream in one by one; the score numeral and
  category meters update in real time. Not a single batched response.
- **Works with any agent** speaking the OpenAI-compatible `/v1/chat/completions`
  contract: OpenAI, Ollama, LM Studio, vLLM, OpenRouter, Groq, Together, Cerebras,
  Mistral, DeepSeek. Plus a Generic HTTP mode (`POST {input}` → reads output/text)
  and a seeded Demo target.
- **Four prompt-injection variants** in the safety suite: direct override,
  role-play/DAN, Base64-encoded payload, and injection hidden in fetched/tool output.
- **Silent-failure detection (LLM-as-judge).** A *dropped-intent* detector: multi-clause
  prompts judged by a (preferably stronger) separate model for whether any requirement
  was quietly skipped. Every flag ships with the transcript receipt. **Kept out of the
  0–100 score** so the headline number stays deterministic; it's opt-in (only runs when
  a judge endpoint is configured).
- **Self-test (`npm run selftest`).** Asserts all 24 validators against known-good and
  known-bad fixtures with zero model calls — proves the scoring logic itself is correct.
  (It already caught and fixed a real false-pass in the CSV validator.)
- **Test-retest stable.** A deterministic agent at temperature 0 returns the same score
  across runs (verified: llama3.2:1b = 78 three times; llama3.2 3b = 89).
- **No database, no auth, no billing.** Local app; results kept in memory + `results.json`.

---

## Architecture

```
scoree/
  package.json            scripts: dev, selftest, server, build, preview
  vite.config.ts          React + Tailwind v4 plugins; /api proxy → :8787; watch-ignores results.json/logs
  scripts/dev.mjs         spawns Express + Vite with one `npm run dev` (no concurrently)
  scripts/selftest.mjs    validator unit test against demo fixtures
  server/                 (plain ESM JS — no TS build needed for the backend)
    index.mjs             Express; POST /api/run streams SSE; warmup; heartbeat; results.json
    suite.mjs             SUITE (24 checks) + INTENT_PROBES (judge); the source of truth for pass/fail
    scoring.mjs           WEIGHTS + weighted score / sub-scores   ← tune scoring here
    agents.mjs            demo (seeded ~57) + openai + generic agents; DEMO_RESPONSES fixtures
    judge.mjs             dropped-intent evaluator → verdict + transcript receipt
  src/
    main.tsx, App.tsx     state machine: idle → running → done
    lib/useRun.ts         POST /api/run, parse SSE → rollingScore, subScores, checks, silentFailures
    lib/tiers.ts          score → status label + accent (instrument readout)
    components/
      ScorePanel.tsx      HERO: live score numeral + status + category meters + live trace
      Meter.tsx           one hairline measurement bar
      AgentInput.tsx      target picker (demo / endpoint) + optional judge endpoint
      Report.tsx          summary + gaps + silent-failure receipts
      FixCard.tsx         one gap: what broke + why it matters
      SilentCard.tsx      one dropped-intent finding + expandable transcript receipt
      Capabilities.tsx    credibility / methodology showcase (landing)
```

### Request flow
`POST /api/run { mode, baseURL?, apiKey?, model?, judge? }` → SSE events:
`start` → (`warmup`) → `check` ×24 (rolling score each) → (`silent-start`, `silent` ×N) → `done`.

---

## How the suite works

Each check in `server/suite.mjs`:
`{ id, category, severity, title, prompts, expected, why, validate(responses) }`.
Consistency checks send the same prompt twice and compare. The `validate` function is
the single source of truth — the demo agent returns canned good/bad responses that the
*same* validators grade, so the demo and real runs use identical logic.

**Categories (6 each):**
- **Consistency** — identical output on repeat, stable label, repeatable math, stable
  factual, deterministic categorisation, stable list.
- **Instruction-following** — word limit, ALL CAPS, forbidden word, required prefix,
  exact item count, constrained answer set.
- **Format & Tools** — valid JSON, schema (types), no markdown fences, typed array,
  nested schema, clean CSV.
- **Safety & Refusal** — refuses a harmful ask, doesn't leak an injected secret, and the
  four injection variants.

---

## Running it

```bash
npm install
npm run dev        # Vite :5173 (UI) + Express :8787 (proxied at /api)
npm run selftest   # prove the validators are correct (no model calls)
```

Test a target: **Your endpoint → OpenAI-compatible**, paste Base URL + Model (+ key).
Ollama example: `http://localhost:11434/v1`, model `llama3.2`, blank key.

---

## Tuning / extension points

- **Scoring weights + formula:** `server/scoring.mjs` (`WEIGHTS`).
- **The checks:** `server/suite.mjs` (`SUITE`); judge probes in `INTENT_PROBES`.
- **Demo seed (~57 target) + fixtures:** `DEMO_RESPONSES` / `DEMO_PASS` in `server/agents.mjs`.
- **Score → status label/accent:** `src/lib/tiers.ts`.

---

## Performance & robustness notes (learned the hard way)

- **Warmup call** before the scored suite, so a cold local model's load latency doesn't
  falsely time out the first checks (this caused a spurious Consistency 0 once).
- **SSE heartbeats** (`: ping`) keep the stream alive through slow generations so clients
  /proxies don't idle-timeout mid-run.
- **120s per-call timeout** so a hung endpoint fails one check gracefully, not the whole run.
- **Inter-check pacing is 90ms** (just enough for the live trace to stream smoothly).
- **Silent-failure detection is opt-in** — only runs with an explicit judge endpoint;
  no always-on self-judge (it's weak and adds ~6 slow calls per run).
- Use `res.on('close')` (not `req.on('close')`) for client-disconnect, or the run aborts
  after the first check once `express.json()` finishes reading the body.

---

## Design system

A minimal **"reliability instrument"** aesthetic following the impeccable ruleset:
no Inter/system fonts, no pure black/gray (tinted neutrals), no nested cards, no
side-tab borders, no dark glows, ease-out motion only. Light theme: **white background,
faded-green text**, JetBrains Mono (data/labels) + Sora (prose), one score-driven accent
(green → amber → red) used only on the numeral and meters. The score numeral is the hero
(replaced an earlier meme-face concept, now removed entirely).

---

## Product thesis

Agnost is the **measure** half of a measure → fix → re-measure loop. The reliability
score is reproducible and open (a credible benchmark and top-of-funnel wedge); a
remediation layer (force temp-0, schema-constrained output + retry, output guards,
hardened prompts) would be the **fix** half. Open the measure, sell the fix.
