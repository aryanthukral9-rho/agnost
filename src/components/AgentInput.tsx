import { useState } from "react";
import type { RunConfig } from "../lib/useRun";

type Props = {
  running: boolean;
  onRun: (config: RunConfig) => void;
};

type Source = "demo" | "endpoint";

export default function AgentInput({ running, onRun }: Props) {
  const [source, setSource] = useState<Source>("demo");
  const [protocol, setProtocol] = useState<"openai" | "generic">("openai");
  const [baseURL, setBaseURL] = useState("");
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");

  const [showJudge, setShowJudge] = useState(false);
  const [judgeURL, setJudgeURL] = useState("");
  const [judgeModel, setJudgeModel] = useState("");
  const [judgeKey, setJudgeKey] = useState("");

  const endpointReady =
    source === "demo" ||
    (baseURL.trim().length > 0 && (protocol === "generic" || model.trim().length > 0));

  function handleRun() {
    if (source === "demo") return onRun({ mode: "demo" });
    const judge =
      judgeURL.trim() && judgeModel.trim()
        ? { baseURL: judgeURL.trim(), model: judgeModel.trim(), apiKey: judgeKey.trim() || undefined }
        : undefined;
    if (protocol === "openai")
      return onRun({ mode: "openai", baseURL: baseURL.trim(), model: model.trim(), apiKey: apiKey.trim() || undefined, judge });
    return onRun({ mode: "generic", baseURL: baseURL.trim(), apiKey: apiKey.trim() || undefined, judge });
  }

  return (
    <section className="raise rounded-xl border border-line bg-panel p-6">
      <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-faint">Target</div>

      <Segmented
        options={[
          { id: "demo", label: "Demo" },
          { id: "endpoint", label: "Your endpoint" },
        ]}
        value={source}
        onChange={(v) => setSource(v as Source)}
      />

      {source === "demo" ? (
        <p className="mt-4 font-sans text-[13px] leading-relaxed text-ink-dim">
          A seeded target with a realistic mix of passes and fails — lands near{" "}
          <span className="font-mono text-ink">57</span>. Good for a first read.
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          <Segmented
            small
            options={[
              { id: "openai", label: "OpenAI-compatible" },
              { id: "generic", label: "Generic HTTP" },
            ]}
            value={protocol}
            onChange={(v) => setProtocol(v as "openai" | "generic")}
          />

          <Field
            label={protocol === "openai" ? "Base URL" : "Endpoint URL"}
            placeholder={protocol === "openai" ? "http://localhost:11434/v1" : "https://my-agent.example.com/run"}
            value={baseURL}
            onChange={setBaseURL}
          />
          {protocol === "openai" && (
            <Field label="Model" placeholder="llama3.2" value={model} onChange={setModel} />
          )}
          <Field label="API key" placeholder="optional · bearer token" value={apiKey} onChange={setApiKey} type="password" />

          <p className="font-sans text-[12px] leading-relaxed text-ink-faint">
            {protocol === "openai"
              ? "OpenAI, Ollama, LM Studio, vLLM, OpenRouter, Groq, Together — anything speaking /v1/chat/completions."
              : "Sends POST { input } and reads output / text / response from the JSON reply."}
          </p>

          {/* judge — divided by a hairline, not nested in a box */}
          <div className="border-t border-line pt-4">
            <button
              type="button"
              onClick={() => setShowJudge((v) => !v)}
              className="flex w-full items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-ink-dim transition-colors hover:text-ink"
            >
              <span>
                Silent-failure judge <span className="text-ink-faint">· optional</span>
              </span>
              <span className="text-ink-faint">{showJudge ? "−" : "+"}</span>
            </button>
            {showJudge && (
              <div className="mt-4 space-y-4">
                <p className="font-sans text-[12px] leading-relaxed text-ink-faint">
                  A model that flags replies which quietly dropped part of the ask. Leave blank to skip
                  silent-failure detection. Use a strong, separate model for trustworthy flags.
                </p>
                <Field label="Judge base URL" placeholder="https://api.openai.com/v1" value={judgeURL} onChange={setJudgeURL} />
                <Field label="Judge model" placeholder="gpt-4o" value={judgeModel} onChange={setJudgeModel} />
                <Field label="Judge API key" placeholder="optional · bearer token" value={judgeKey} onChange={setJudgeKey} type="password" />
              </div>
            )}
          </div>
        </div>
      )}

      <button
        onClick={handleRun}
        disabled={running || !endpointReady}
        className="mt-6 w-full rounded-md bg-ink py-3 font-mono text-[12px] font-semibold uppercase tracking-[0.2em] text-void transition-colors enabled:hover:bg-[#2b3138] disabled:cursor-not-allowed disabled:opacity-30"
      >
        {running ? "Running…" : "Run test →"}
      </button>
    </section>
  );
}

function Segmented({
  options,
  value,
  onChange,
  small,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  small?: boolean;
}) {
  return (
    <div className="inline-flex rounded-md border border-line p-0.5">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            className={`rounded font-mono uppercase tracking-[0.12em] transition-colors ${
              small ? "px-3 py-1.5 text-[10px]" : "px-4 py-2 text-[11px]"
            } ${active ? "bg-line-bright text-ink" : "text-ink-dim hover:text-ink"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Field({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-line bg-void px-3 py-2 font-mono text-[13px] text-ink placeholder-ink-faint outline-none transition-colors focus:border-line-bright"
        style={{ caretColor: "#14171a" }}
      />
    </label>
  );
}
