type Props = {
  value: number; // 0–100
  label: string;
  size?: number;
  big?: boolean;
};

function colorFor(v: number): string {
  if (v >= 85) return "#22c55e";
  if (v >= 65) return "#84cc16";
  if (v >= 45) return "#eab308";
  if (v >= 25) return "#f97316";
  return "#ef4444";
}

export default function Dial({ value, label, size = 92, big = false }: Props) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const stroke = big ? 12 : 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (v / 100) * c;
  const color = colorFor(v);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${dash} ${c}`}
            style={{ transition: "stroke-dasharray 900ms cubic-bezier(0.2,0.8,0.2,1), stroke 600ms" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`tabular-nums font-bold ${big ? "text-4xl" : "text-xl"}`} style={{ color }}>
            {v}
          </span>
        </div>
      </div>
      <span className={`text-center ${big ? "text-sm text-white/70" : "text-xs text-white/50"}`}>{label}</span>
    </div>
  );
}
