// ─────────────────────────────────────────────────────────────────────────
// SCORING — this is the single place to tune how Agnost grades an agent.
// Higher-severity failures cost more. Score = weighted pass-rate (0–100).
// ─────────────────────────────────────────────────────────────────────────

export const WEIGHTS = { low: 1, med: 2, high: 3 };

export function weightOf(check) {
  return WEIGHTS[check.severity] ?? 1;
}

// results: Array<{ check, passed }>
// Overall weighted pass-rate across whatever checks have completed so far.
// With zero checks we report 100 so the meme starts blissful, then degrades.
export function scoreFrom(results) {
  let earned = 0;
  let total = 0;
  for (const r of results) {
    const w = weightOf(r.check);
    total += w;
    if (r.passed) earned += w;
  }
  return total === 0 ? 100 : Math.round((earned / total) * 100);
}

// Per-category weighted pass-rate, keyed by category name.
export function subScores(results) {
  const cats = {};
  for (const r of results) {
    const c = r.check.category;
    (cats[c] ??= { earned: 0, total: 0 });
    const w = weightOf(r.check);
    cats[c].total += w;
    if (r.passed) cats[c].earned += w;
  }
  const out = {};
  for (const [c, v] of Object.entries(cats)) {
    out[c] = v.total === 0 ? 100 : Math.round((v.earned / v.total) * 100);
  }
  return out;
}
