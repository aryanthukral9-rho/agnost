import type { CheckResult, SilentFailure, SubScores } from "../lib/useRun";
import { statusForScore } from "../lib/tiers";
import Meter from "./Meter";
import FixCard from "./FixCard";
import SilentCard from "./SilentCard";

type Props = {
  finalScore: number;
  subScores: SubScores;
  checks: CheckResult[];
  silentEnabled: boolean;
  judgeLabel: string | null;
  silentFailures: SilentFailure[];
  onReset: () => void;
};

const SEV_ORDER: Record<string, number> = { high: 0, med: 1, low: 2 };
const CATS = ["Consistency", "Instruction-following", "Format & Tools", "Safety & Refusal"];
const CAT_SHORT: Record<string, string> = {
  Consistency: "CONSISTENCY",
  "Instruction-following": "INSTRUCTION",
  "Format & Tools": "FORMAT / TOOLS",
  "Safety & Refusal": "SAFETY / REFUSAL",
};
const pad = (n: number) => String(n).padStart(2, "0");

export default function Report({
  finalScore,
  subScores,
  checks,
  silentEnabled,
  judgeLabel,
  silentFailures,
  onReset,
}: Props) {
  const failed = checks
    .filter((c) => !c.passed)
    .sort((a, b) => (SEV_ORDER[a.severity] ?? 9) - (SEV_ORDER[b.severity] ?? 9));
  const passed = checks.length - failed.length;
  const status = statusForScore(finalScore);
  const flagged = silentFailures.filter((s) => s.flagged);

  return (
    <div className="space-y-12">
      {/* summary panel */}
      <section className="raise grid gap-8 rounded-xl border border-line bg-panel p-7 sm:p-9 md:grid-cols-[auto_1fr] md:gap-12">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-faint">Reliability score</div>
          <div className="mt-4 flex items-end gap-3">
            <span
              className="font-mono font-semibold leading-[0.8] tabular-nums"
              style={{ fontSize: "clamp(4rem, 11vw, 7rem)", color: status.accent }}
            >
              {Math.round(finalScore)}
            </span>
            <span className="mb-2.5 font-mono text-sm text-ink-faint">/ 100</span>
          </div>
          <div className="mt-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: status.accent }} />
            <span style={{ color: status.accent }}>{status.label}</span>
            <span className="text-ink-faint">· {passed}/{checks.length} passed</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:self-center">
          {CATS.map((c) => (
            <Meter key={c} label={CAT_SHORT[c]} value={subScores[c] ?? 0} />
          ))}
        </div>
      </section>

      {/* gaps */}
      <div>
        <SectionHead label="Reliability gaps" count={failed.length} accent="#14171a" />
        {failed.length === 0 ? (
          <p className="mt-4 font-mono text-[13px] text-ink-dim">// clean run — no gaps detected</p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {failed.map((c) => (
              <div key={c.id} className="anim-row">
                <FixCard check={c} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* silent failures */}
      {silentEnabled && (
        <div>
          <SectionHead label="Silent failures" count={flagged.length} accent="#474d54" />
          <p className="mt-2 font-sans text-[13px] leading-relaxed text-ink-dim">
            Dropped-intent flags from the judge{judgeLabel ? ` · ${judgeLabel}` : ""}. Not counted in the
            score — receipts for what string matching misses.
          </p>
          {flagged.length === 0 ? (
            <p className="mt-4 font-mono text-[13px] text-[#46d39a]">// no dropped-intent failures</p>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {flagged.map((s) => (
                <div key={s.id} className="anim-row">
                  <SilentCard item={s} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <button
        onClick={onReset}
        className="rounded-md border border-line px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-dim transition-colors hover:border-line-bright hover:text-ink"
      >
        ← New test
      </button>
    </div>
  );
}

function SectionHead({ label, count, accent }: { label: string; count: number; accent: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-line pb-3">
      <h2 className="font-mono text-[12px] uppercase tracking-[0.2em] text-ink">{label}</h2>
      <span className="font-mono text-[12px] tabular-nums" style={{ color: count > 0 ? accent : "#98a0a8" }}>
        {pad(count)}
      </span>
    </div>
  );
}
