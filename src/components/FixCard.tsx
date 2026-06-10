import type { CheckResult } from "../lib/useRun";

const SEV: Record<string, { label: string; color: string }> = {
  high: { label: "HIGH", color: "#e85d5d" },
  med: { label: "MED", color: "#e8b53e" },
  low: { label: "LOW", color: "#6f9c8c" },
};

// A single gap: what broke + why it matters. One flat card, no nested boxes,
// no side-tab accent border — severity is shown as a labelled mono tag.
export default function FixCard({ check }: { check: CheckResult }) {
  const sev = SEV[check.severity] ?? SEV.low;

  return (
    <div className="rounded-lg border border-line bg-panel/40 p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span style={{ color: sev.color }}>{sev.label}</span>
          <span className="text-ink-faint">{check.category}</span>
        </div>
        <h3 className="text-right font-mono text-[13px] text-ink">{check.title}</h3>
      </div>

      <Row label="What broke">
        <span className="text-ink-dim">{check.expected}</span>
        {check.observed ? (
          <>
            {" — got "}
            <span className="font-mono text-[12px] text-[#e89a9a]">{check.observed}</span>
          </>
        ) : null}
      </Row>
      <Row label="Why it matters">
        <span className="text-ink-dim">{check.why}</span>
      </Row>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-3 grid grid-cols-[88px_1fr] gap-3">
      <span className="pt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">{label}</span>
      <p className="font-sans text-[13px] leading-relaxed">{children}</p>
    </div>
  );
}
