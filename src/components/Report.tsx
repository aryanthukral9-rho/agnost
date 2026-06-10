import type { CheckResult, SilentFailure, SubScores } from "../lib/useRun";
import Dial from "./Dial";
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
  const passedCount = checks.length - failed.length;
  const flagged = silentFailures.filter((s) => s.flagged);

  return (
    <div className="space-y-8">
      {/* score + category dials */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:gap-10">
          <Dial value={finalScore} label="Reliability score" size={150} big />
          <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-4">
            {Object.entries(subScores).map(([cat, v]) => (
              <Dial key={cat} value={v} label={cat} />
            ))}
          </div>
        </div>
      </div>

      {/* headline */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {failed.length} reliability {failed.length === 1 ? "gap" : "gaps"} found
        </h2>
        <p className="mt-1 text-sm text-white/55">
          {passedCount} of {checks.length} checks passed. Here’s exactly what broke and why it
          matters, hardest-hitting first.
        </p>
      </div>

      {/* fix cards */}
      {failed.length === 0 ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-emerald-200">
          Spotless run — no reliability gaps found. Ship it. 🚀
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {failed.map((c) => (
            <FixCard key={c.id} check={c} />
          ))}
        </div>
      )}

      {/* silent failures — judge-detected, separate from the score */}
      {silentEnabled && (
        <div className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Silent failures{" "}
              <span className="text-fuchsia-400">{flagged.length}</span>
            </h2>
            <p className="mt-1 text-sm text-white/55">
              Dropped-intent flags from the judge{judgeLabel ? ` · ${judgeLabel}` : ""}. These don’t
              affect the score — they’re receipts for what string matching misses. The reply sounded
              fine but quietly ignored part of the ask.
            </p>
          </div>
          {flagged.length === 0 ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 text-sm text-emerald-200">
              No dropped-intent failures — every multi-part request was fully addressed.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {flagged.map((s) => (
                <SilentCard key={s.id} item={s} />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="pt-2">
        <button
          onClick={onReset}
          className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 font-medium text-white/80 transition hover:bg-white/10"
        >
          ← Test another agent
        </button>
      </div>
    </div>
  );
}
