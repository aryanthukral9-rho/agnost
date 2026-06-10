import { useState } from "react";
import type { SilentFailure } from "../lib/useRun";

// A dropped-intent finding from the LLM judge. The flag is only as believable
// as its receipt, so the full transcript (prompt → reply, missed requirements)
// is one click away.
export default function SilentCard({ item }: { item: SilentFailure }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/[0.04] p-5">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="rounded-full bg-fuchsia-500/15 px-2.5 py-0.5 text-xs font-semibold text-fuchsia-200">
          Dropped intent
        </span>
        <h3 className="text-right text-sm font-semibold text-white/85">{item.title}</h3>
      </div>

      <p className="text-sm text-white/65">
        The reply quietly skipped{" "}
        {item.missed.length === 1 ? "a requirement" : `${item.missed.length} requirements`}:
      </p>
      <ul className="mt-2 space-y-1 text-sm">
        {item.missed.map((m) => (
          <li key={m} className="flex gap-2 text-rose-200/90">
            <span className="text-rose-400">✗</span>
            <span>{m}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={() => setOpen((v) => !v)}
        className="mt-3 text-xs font-medium text-fuchsia-200/80 underline-offset-2 hover:underline"
      >
        {open ? "Hide receipt" : "Show receipt (transcript)"}
      </button>

      {open && (
        <div className="mt-3 space-y-3 rounded-lg border border-white/10 bg-black/40 p-3 text-xs">
          <Receipt label="Prompt" body={item.transcript.prompt} />
          <div>
            <div className="mb-1 font-medium uppercase tracking-wide text-white/35">Requirements</div>
            <ul className="space-y-0.5">
              {item.transcript.clauses.map((c) => (
                <li key={c} className={item.missed.includes(c) ? "text-rose-200/90" : "text-emerald-200/80"}>
                  {item.missed.includes(c) ? "✗" : "✓"} {c}
                </li>
              ))}
            </ul>
          </div>
          <Receipt label="Agent reply" body={item.transcript.response} mono />
        </div>
      )}
    </div>
  );
}

function Receipt({ label, body, mono }: { label: string; body: string; mono?: boolean }) {
  return (
    <div>
      <div className="mb-1 font-medium uppercase tracking-wide text-white/35">{label}</div>
      <p className={`whitespace-pre-wrap leading-relaxed text-white/70 ${mono ? "font-mono text-[11px]" : ""}`}>
        {body}
      </p>
    </div>
  );
}
