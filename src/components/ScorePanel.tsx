import type { CheckResult, RunStatus, SubScores } from "../lib/useRun";
import { statusForScore, NEUTRAL_ACCENT } from "../lib/tiers";
import Meter from "./Meter";

type Props = {
  score: number;
  subScores: SubScores;
  checks: CheckResult[];
  total: number;
  status: RunStatus;
  phase: "warmup" | "checks" | "silent";
  error: string | null;
};

const CATS = ["Consistency", "Instruction-following", "Format & Tools", "Safety & Refusal"];
const CAT_SHORT: Record<string, string> = {
  Consistency: "CONSISTENCY",
  "Instruction-following": "INSTRUCTION",
  "Format & Tools": "FORMAT / TOOLS",
  "Safety & Refusal": "SAFETY / REFUSAL",
};

export default function ScorePanel({ score, subScores, checks, total, status, phase, error }: Props) {
  const done = checks.length;
  const hasData = done > 0;
  const running = status === "running";

  // Readout word + accent
  let word = "READY";
  let accent = NEUTRAL_ACCENT;
  if (status === "error") {
    word = "ERROR";
    accent = "#e85d5d";
  } else if (running && !hasData) {
    word = phase === "warmup" ? "WARMING UP" : "SCANNING";
  } else if (running && phase === "silent") {
    word = "JUDGING";
    accent = statusForScore(score).accent;
  } else if (hasData) {
    word = statusForScore(score).label;
    accent = statusForScore(score).accent;
  }

  const showNum = hasData;
  const recent = checks.slice(-5).reverse();

  return (
    <section className="rounded-xl border border-line bg-panel/50 p-7 sm:p-9">
      {/* header */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-faint">
          Reliability score
        </span>
        <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${running ? "anim-blink" : ""}`}
            style={{ background: accent }}
          />
          <span style={{ color: accent }}>{word}</span>
        </span>
      </div>

      {/* numeral */}
      <div className="mt-6 flex items-end gap-3">
        <span
          key={showNum ? Math.round(score) : "idle"}
          className={`font-mono font-semibold leading-[0.8] tabular-nums ${showNum ? "anim-num" : ""}`}
          style={{
            fontSize: "clamp(4.5rem, 13vw, 8.5rem)",
            color: showNum ? accent : "var(--color-ink-faint)",
          }}
        >
          {showNum ? Math.round(score) : "—"}
        </span>
        <span className="mb-3 font-mono text-sm text-ink-faint">/ 100</span>
      </div>

      {/* progress line + rail */}
      <div className="mt-5">
        <div className="mb-2 flex justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-ink-dim">
          <span>{status === "idle" ? "awaiting target" : `${done} / ${total} checks`}</span>
          {error ? <span className="text-[#e85d5d]">connection failed</span> : null}
        </div>
        <div className="relative h-px w-full overflow-hidden bg-line">
          <div
            className="h-px"
            style={{
              width: `${total ? (done / total) * 100 : 0}%`,
              background: accent,
              transition: "width 0.5s cubic-bezier(0.22,0.7,0.18,1)",
            }}
          />
          {running && (
            <div className="anim-rail absolute inset-y-0 left-0 h-px w-1/4" style={{ background: accent, opacity: 0.5 }} />
          )}
        </div>
      </div>

      {error && (
        <p className="mt-4 font-sans text-sm leading-relaxed text-ink-dim">
          {error}. Check the URL / model and retry, or run the demo target.
        </p>
      )}

      {/* sub-scores */}
      {hasData && (
        <div className="mt-8 grid grid-cols-1 gap-5 border-t border-line pt-7 sm:grid-cols-2">
          {CATS.map((c) => (
            <Meter key={c} label={CAT_SHORT[c]} value={subScores[c] ?? 0} pending={subScores[c] === undefined} />
          ))}
        </div>
      )}

      {/* live check stream */}
      {hasData && (
        <div className="mt-8 border-t border-line pt-6">
          <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-faint">
            Live trace
          </div>
          <ul className="space-y-1.5 font-mono text-[12px]">
            {recent.map((c) => (
              <li key={c.id} className="anim-tick flex items-center gap-3">
                <span style={{ color: c.passed ? statusForScore(100).accent : "#e85d5d" }}>
                  {c.passed ? "PASS" : "FAIL"}
                </span>
                <span className="text-ink-dim">{c.id}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
