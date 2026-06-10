import { useEffect, useState } from "react";
import { TIERS, tierForScore, memeSrc } from "../lib/tiers";

type Props = {
  score: number;
  running: boolean;
};

// The hero. A big face that crossfades between mood tiers as the rolling
// score changes, desaturating and rattling as the agent struggles.
export default function MemeFace({ score, running }: Props) {
  const active = tierForScore(score);
  const [pulse, setPulse] = useState(0);

  // Re-trigger the shake animation whenever the tier changes.
  useEffect(() => {
    setPulse((p) => p + 1);
  }, [active.tier]);

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <div
        className="relative"
        style={{
          width: "min(54vw, 320px)",
          height: "min(54vw, 320px)",
        }}
      >
        {/* soft glow ring tinted by the current mood */}
        <div
          className="absolute inset-0 rounded-full blur-2xl transition-colors duration-700"
          style={{ background: active.accent, opacity: 0.28 }}
        />

        {/* shake/desaturate wrapper */}
        <div
          key={pulse}
          className="absolute inset-0"
          style={{
            filter: `saturate(${1 - active.desaturate}) brightness(${1 - active.desaturate * 0.25})`,
            transition: "filter 700ms ease",
            // @ts-expect-error custom property
            "--shake": active.shake,
            animation: active.shake > 0 ? "agnost-shake 0.5s ease-in-out infinite" : "none",
          }}
        >
          {/* stacked tier images; only the active one is opaque → CSS crossfade */}
          {TIERS.map((t) => (
            <img
              key={t.tier}
              src={memeSrc(t.tier)}
              alt={t.mood}
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain drop-shadow-2xl transition-opacity duration-700 ease-in-out"
              style={{ opacity: t.tier === active.tier ? 1 : 0 }}
            />
          ))}
        </div>
      </div>

      {/* funny, non-technical caption — changes with tier */}
      <div className="mt-6 h-8 overflow-hidden text-center">
        <p
          key={active.tier}
          className="animate-pop text-xl font-semibold tracking-tight"
          style={{ color: active.accent }}
        >
          {active.caption}
          {running ? <span className="ml-1 opacity-60">…</span> : null}
        </p>
      </div>
    </div>
  );
}
