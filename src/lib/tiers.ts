// ─────────────────────────────────────────────────────────────────────────
// MEME TIERS — maps a rolling score (0–100) to a mood, caption, and image.
//
// SWAP IN REAL IMAGES: drop files named tier-1 … tier-5 into /public/memes/
// and, if they aren't .svg, change MEME_EXT below. Nothing else needs editing.
// ─────────────────────────────────────────────────────────────────────────

export const MEME_DIR = "/memes";
export const MEME_EXT = "svg"; // change to "png" / "gif" / "webp" when you add real art

export type Tier = {
  tier: 1 | 2 | 3 | 4 | 5;
  min: number; // inclusive lower bound
  mood: string;
  caption: string;
  accent: string; // ring / glow color
  desaturate: number; // 0 = vivid, 1 = grey
  shake: number; // 0 = still, higher = more rattle
};

export const TIERS: Tier[] = [
  { tier: 1, min: 85, mood: "blissful", caption: "vibes: immaculate", accent: "#22c55e", desaturate: 0, shake: 0 },
  { tier: 2, min: 65, mood: "fine", caption: "vibes: holding steady", accent: "#84cc16", desaturate: 0.1, shake: 0 },
  { tier: 3, min: 45, mood: "nervous", caption: "vibes: deteriorating", accent: "#eab308", desaturate: 0.3, shake: 1.4 },
  { tier: 4, min: 25, mood: "cracking", caption: "agent is going through it", accent: "#f97316", desaturate: 0.55, shake: 2.6 },
  { tier: 5, min: 0, mood: "cooked", caption: "agent has seen things", accent: "#ef4444", desaturate: 0.85, shake: 3.8 },
];

export function tierForScore(score: number): Tier {
  const s = Math.max(0, Math.min(100, score));
  return TIERS.find((t) => s >= t.min) ?? TIERS[TIERS.length - 1];
}

export function memeSrc(tier: number): string {
  return `${MEME_DIR}/tier-${tier}.${MEME_EXT}`;
}
