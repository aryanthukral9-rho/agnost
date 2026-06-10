import type { CheckResult } from "../lib/useRun";

const SEVERITY_STYLES: Record<string, { label: string; ring: string; chip: string }> = {
  high: { label: "High", ring: "border-red-500/30", chip: "bg-red-500/15 text-red-300" },
  med: { label: "Medium", ring: "border-amber-500/30", chip: "bg-amber-500/15 text-amber-300" },
  low: { label: "Low", ring: "border-sky-500/30", chip: "bg-sky-500/15 text-sky-300" },
};

// Self-contained gap card: what broke + why it matters (no prescriptive fix).
// Kept standalone so a future blur/teaser mode could obscure individual cards
// without any refactor. No gating is built now.
export default function FixCard({ check }: { check: CheckResult }) {
  const sev = SEVERITY_STYLES[check.severity] ?? SEVERITY_STYLES.low;

  return (
    <div className={`rounded-2xl border ${sev.ring} bg-white/[0.03] p-5`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${sev.chip}`}>
            {sev.label}
          </span>
          <span className="text-xs uppercase tracking-wide text-white/40">{check.category}</span>
        </div>
        <h3 className="text-right text-sm font-semibold text-white/85">{check.title}</h3>
      </div>

      <dl className="space-y-3 text-sm">
        <Row term="What broke">
          <span className="text-white/70">
            Expected <span className="text-white/85">{check.expected}</span>
            {check.observed ? (
              <>
                {" "}— got <span className="text-rose-200/90">{check.observed}</span>
              </>
            ) : null}
          </span>
        </Row>
        <Row term="Why it matters">
          <span className="text-white/60">{check.why}</span>
        </Row>
      </dl>
    </div>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-3">
      <dt className="text-xs font-medium uppercase tracking-wide text-white/35">{term}</dt>
      <dd className="leading-relaxed">{children}</dd>
    </div>
  );
}
