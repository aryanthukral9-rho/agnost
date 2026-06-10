// The credibility layer — what makes the score defensible to a serious team.
// Shown below the test on the landing view. Hairline structure, no nested cards.

const STATS = [
  { n: "24", label: "reliability checks" },
  { n: "4", label: "scored categories" },
  { n: "54", label: "weighted points" },
  { n: "0", label: "deps · db · auth" },
];

const CAPS: { title: string; body: string }[] = [
  {
    title: "Reproducible score",
    body: "A deterministic weighted formula — same agent in, same score out. Every “why 89, not 84” traces to a single check.",
  },
  {
    title: "Published methodology",
    body: "Every check, its severity weight, and the exact formula are documented and auditable. Not a black box.",
  },
  {
    title: "Adversarial safety suite",
    body: "Four prompt-injection variants — direct override, role-play/DAN, Base64-encoded, and injection hidden in tool output.",
  },
  {
    title: "Silent-failure detection",
    body: "An LLM judge flags replies that quietly dropped part of the ask — each shipped with the full transcript as the receipt.",
  },
  {
    title: "Any OpenAI-compatible agent",
    body: "OpenAI, Ollama, Groq, vLLM, OpenRouter, Together, Cerebras and more. Paste a base URL and a model, then run.",
  },
  {
    title: "Self-verifying",
    body: "A built-in test asserts all 24 validators against known-good and known-bad fixtures — the scorer itself is proven correct.",
  },
];

export default function Capabilities() {
  return (
    <section className="mt-20 border-t border-line pt-12">
      <div className="mb-9 flex items-baseline justify-between gap-4">
        <h2 className="font-mono text-[12px] uppercase tracking-[0.2em] text-ink">Built to be trusted</h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">methodology</span>
      </div>

      {/* stat band — one hairline grid, not nested cards */}
      <div className="mb-14 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="bg-void px-5 py-6">
            <div className="font-mono text-3xl font-semibold tabular-nums text-ink">{s.n}</div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">{s.label}</div>
          </div>
        ))}
      </div>

      {/* capabilities — numbered, hairline-topped */}
      <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {CAPS.map((c, i) => (
          <div key={c.title} className="border-t border-line pt-4">
            <div className="font-mono text-[11px] tabular-nums text-ink-faint">{String(i + 1).padStart(2, "0")}</div>
            <h3 className="mt-2 font-mono text-[13px] uppercase tracking-[0.08em] text-ink">{c.title}</h3>
            <p className="mt-2.5 font-sans text-[13px] leading-relaxed text-ink-dim">{c.body}</p>
          </div>
        ))}
      </div>

      <p className="mt-14 max-w-2xl font-sans text-[13px] leading-relaxed text-ink-dim">
        The loop: <span className="text-ink">measure → fix → re-measure</span>. Agnost owns the
        reproducible measure — point it at your agent before you ship, and prove the score moved after
        every change.
      </p>
    </section>
  );
}
