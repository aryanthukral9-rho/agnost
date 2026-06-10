import { statusForScore } from "../lib/tiers";

type Props = {
  label: string;
  value: number; // 0–100
  accent?: string;
  pending?: boolean;
};

// A single hairline measurement bar. No box, no nesting — just a labelled rail.
export default function Meter({ label, value, accent, pending }: Props) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const color = accent ?? statusForScore(v).accent;

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between font-mono">
        <span className="text-[11px] uppercase tracking-[0.16em] text-ink-dim">{label}</span>
        <span className="text-[13px] tabular-nums" style={{ color: pending ? undefined : color }}>
          {pending ? <span className="text-ink-faint">—</span> : v}
        </span>
      </div>
      <div className="h-px w-full bg-line">
        <div
          className="h-px"
          style={{
            width: pending ? "0%" : `${v}%`,
            background: color,
            transition: "width 0.7s cubic-bezier(0.22,0.7,0.18,1)",
          }}
        />
      </div>
    </div>
  );
}
