import { tierForScore } from "../lib/tiers";

type Props = {
  score: number;
  done: number;
  total: number;
  running: boolean;
};

// Deliberately small + secondary — the meme face is the star.
export default function ScoreReadout({ score, done, total, running }: Props) {
  const tier = tierForScore(score);
  return (
    <div className="flex items-center gap-3 text-sm text-white/55">
      <span
        className="tabular-nums text-2xl font-bold"
        style={{ color: tier.accent }}
      >
        {Math.round(score)}
      </span>
      <span className="text-white/40">/ 100</span>
      <span className="mx-1 h-4 w-px bg-white/15" />
      <span className="tabular-nums">
        {running ? `check ${done}/${total}` : done > 0 ? `${done} checks run` : `${total} checks`}
      </span>
    </div>
  );
}
