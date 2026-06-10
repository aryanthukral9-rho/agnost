import { useState } from "react";
import type { SilentFailure } from "../lib/useRun";

const SILENT = "#8b9cf0"; // distinct, tinted indigo — its own class of finding

// A dropped-intent finding from the judge. The flag is only as believable as its
// receipt, so the full transcript is one click away. One flat card, no nesting.
export default function SilentCard({ item }: { item: SilentFailure }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-line bg-panel/40 p-5">
      <div className="mb-3 flex items-start justify-between gap-3 font-mono">
        <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: SILENT }}>
          Dropped intent
        </span>
        <h3 className="text-right text-[13px] text-ink">{item.title}</h3>
      </div>

      <p className="font-sans text-[13px] text-ink-dim">
        Skipped {item.missed.length === 1 ? "a requirement" : `${item.missed.length} requirements`}:
      </p>
      <ul className="mt-2 space-y-1 font-mono text-[12px]">
        {item.missed.map((m) => (
          <li key={m} className="flex gap-2 text-[#e89a9a]">
            <span>✗</span>
            <span className="text-ink-dim">{m}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={() => setOpen((v) => !v)}
        className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors hover:text-ink"
        style={{ color: SILENT }}
      >
        {open ? "− hide receipt" : "+ receipt"}
      </button>

      {open && (
        <div className="mt-3 space-y-3 border-t border-line pt-3 text-[12px]">
          <Block label="Prompt" body={item.transcript.prompt} />
          <div>
            <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">Requirements</div>
            <ul className="space-y-0.5 font-mono">
              {item.transcript.clauses.map((c) => {
                const missed = item.missed.includes(c);
                return (
                  <li key={c} style={{ color: missed ? "#e89a9a" : "#46d39a" }}>
                    {missed ? "✗" : "✓"} <span className="text-ink-dim">{c}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <Block label="Agent reply" body={item.transcript.response} mono />
        </div>
      )}
    </div>
  );
}

function Block({ label, body, mono }: { label: string; body: string; mono?: boolean }) {
  return (
    <div>
      <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">{label}</div>
      <p className={`whitespace-pre-wrap leading-relaxed text-ink-dim ${mono ? "font-mono text-[11px]" : "font-sans text-[12px]"}`}>
        {body}
      </p>
    </div>
  );
}
