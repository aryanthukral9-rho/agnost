// ─────────────────────────────────────────────────────────────────────────
// STATUS — maps a score (0–100) to a terse instrument readout + accent colour.
// One accent, score-driven; used only on the numeral and meters.
// ─────────────────────────────────────────────────────────────────────────

export type Status = {
  min: number; // inclusive lower bound
  label: string;
  accent: string;
};

export const STATUSES: Status[] = [
  { min: 85, label: "OPTIMAL", accent: "#46d39a" },
  { min: 65, label: "STABLE", accent: "#9bd64a" },
  { min: 45, label: "DEGRADED", accent: "#e8b53e" },
  { min: 25, label: "CRITICAL", accent: "#e8843e" },
  { min: 0, label: "FAILING", accent: "#e85d5d" },
];

export function statusForScore(score: number): Status {
  const s = Math.max(0, Math.min(100, score));
  return STATUSES.find((t) => s >= t.min) ?? STATUSES[STATUSES.length - 1];
}

export const NEUTRAL_ACCENT = "#6b7975";
