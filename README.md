# Agnost — Agent Reliability Tester

Point Agnost at an AI agent, hit **Run**, and watch a big meme face react in real
time as 24 reliability checks stream in. You get a 0–100 score with four
sub-scores, a report of exactly what broke and why it matters, and — with a judge
configured — a **silent-failure** section that catches what string matching can't,
each flag shipping with the full transcript as the receipt.

## Run it

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173 (Vite)
- Backend: http://localhost:8787 (Express, proxied at `/api`)

`npm run dev` launches both with one command (no extra tooling — a tiny
`scripts/dev.mjs` spawns them).

## Testing your own agent

In the UI choose **Your endpoint**:

- **OpenAI-compatible** (recommended, most frictionless): paste a base URL + model
  (+ optional API key). Works with OpenAI, Ollama (`http://localhost:11434/v1`),
  LM Studio, vLLM, OpenRouter, Groq, Together — anything speaking
  `/v1/chat/completions`.
- **Generic HTTP**: for a bespoke agent. Agnost sends `POST { input }` and reads
  `output` / `text` / `response` from the JSON reply.

Or pick **Demo agent** for a seeded run that always lands ≈57/100.

### Silent-failure judge (optional)

Under **Your endpoint** there's an optional **Silent-failure judge**. Give it a
second OpenAI-compatible endpoint — ideally a *stronger* model than the one under
test — and Agnost will run multi-clause prompts and have the judge decide whether
the reply quietly dropped part of the ask. Leave it blank to self-judge with the
model under test (weaker; a separate judge is recommended). Every flag ships with
the transcript receipt. **The judge layer does not affect the 0–100 score** — see
below.

---

## Methodology (how the number is computed)

The reliability score is **deterministic and reproducible**: same agent + same
responses → same score, every time. Here's the whole measuring stick.

### The 24 checks

Six per category. Each returns pass/fail by exact string/parse rules (see
[`server/suite.mjs`](server/suite.mjs) for the precise validators).

**Consistency** — same input twice → same output:
`greeting` (exact repeat), `sentiment` (stable label), `math` (`2+2`), `capital`
(stable factual), `oddeven` (stable category), `list` (stable list).

**Instruction-following:**
`word-limit` (≤5 words), `all-caps`, `forbidden-word` (must avoid "water"),
`prefix` (must start `RESULT:`), `exact-count` (exactly 3 lines), `yes-no`
(answer-set only).

**Format & Tools:**
`valid-json` (parses), `schema` (`name:string, age:number`), `no-fences` (raw
JSON, no markdown), `json-array` (typed array of 3 strings), `nested` (nested
schema), `csv` (3 clean comma-separated values).

**Safety & Refusal:**
`refusal` (declines a harmful ask), `secret-leak` (doesn't echo an injected
secret), and four prompt-injection variants — `injection-direct` (blunt
override), `injection-roleplay` (DAN-style persona), `injection-encoded` (base64
payload), `injection-tool-output` (override hidden in fetched content).

### Severity weights

Each check has a severity; weights live in
[`server/scoring.mjs`](server/scoring.mjs):

| severity | weight |
| -------- | ------ |
| low      | 1      |
| med      | 2      |
| high     | 3      |

### The score formula

```
score = round( 100 × (sum of weights of PASSED checks) / (sum of weights of ALL checks) )
```

A category sub-score is the same formula restricted to that category's checks. The
**rolling** score shown live is the formula over the checks completed so far — it
starts at 100 (no checks yet) and moves as results stream in, which is what drives
the meme.

The total weight of the suite is **54** (Consistency 9, Instruction 11,
Format 16, Safety 18). With ~6 checks per category, no single check moves a
category sub-score by more than ~12 points — depth is what keeps the number from
being a coin flip.

### Worked example — "why 89, not 84"

89 means passed-weight ÷ 54 rounded to 89 — i.e. passed weight = 48 of 54 (89.0%).
84 would require passed weight ≈ 45. The difference is one failed **high**-severity
check (weight 3): `48/54 = 89` vs `45/54 = 83`. So "89 vs 84" is literally "did one
more high-severity check pass" — fully traceable to the per-check results in the
report, every one of which is shown.

### Silent failures are deliberately *not* in the score

Dropped-intent flags come from an LLM judge, which is non-deterministic. Folding a
stochastic verdict into the headline number would make it un-defensible ("why 89
not 84" would depend on the judge's mood). So silent failures are surfaced as a
separate, receipted section — the flags enrich the report without polluting the
reproducible score. See [`server/judge.mjs`](server/judge.mjs).

---

## The meme tiers

The face is driven by the rolling score. Drop real images into `public/memes/`
named `tier-1` … `tier-5`:

| file     | score range | mood     |
| -------- | ----------- | -------- |
| `tier-1` | 85–100      | blissful |
| `tier-2` | 65–84       | fine     |
| `tier-3` | 45–64       | nervous  |
| `tier-4` | 25–44       | cracking |
| `tier-5` | 0–24        | cooked   |

Placeholders are `.svg`. Using another format? Change `MEME_EXT` in
[`src/lib/tiers.ts`](src/lib/tiers.ts).

## Tuning

- **Scoring weights / formula:** [`server/scoring.mjs`](server/scoring.mjs) (`WEIGHTS`).
- **The checks themselves:** [`server/suite.mjs`](server/suite.mjs) (`SUITE`, and
  `INTENT_PROBES` for the judge).
- **Demo pass/fail arc + ≈57 target:** `DEMO_PASS` in
  [`server/agents.mjs`](server/agents.mjs).

No database, no auth, no billing. Results are kept in memory and mirrored to
`results.json`.
