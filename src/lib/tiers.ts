// ─────────────────────────────────────────────────────────────────────────
// STATUS — maps a score (0–100) to a terse instrument readout.
// Monochrome: one dark-grey accent; the label carries the meaning.
// ─────────────────────────────────────────────────────────────────────────

const ACCENT = "#2f343a"; // dark grey — the single accent

export type Status = {
  min: number; // inclusive lower bound
  label: string;
  accent: string;
};

export const STATUSES: Status[] = [
  { min: 85, label: "OPTIMAL", accent: ACCENT },
  { min: 65, label: "STABLE", accent: ACCENT },
  { min: 45, label: "DEGRADED", accent: ACCENT },
  { min: 25, label: "CRITICAL", accent: ACCENT },
  { min: 0, label: "FAILING", accent: ACCENT },
];

export function statusForScore(score: number): Status {
  const s = Math.max(0, Math.min(100, score));
  return STATUSES.find((t) => s >= t.min) ?? STATUSES[STATUSES.length - 1];
}

export const NEUTRAL_ACCENT = "#98a0a8";
