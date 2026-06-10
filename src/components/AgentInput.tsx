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

  // Optional separate judge endpoint for silent-failure (dropped-intent) detection.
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
    <div className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur">
      {/* source toggle */}
      <div className="mb-4 inline-flex rounded-xl bg-black/30 p-1">
        <ToggleButton active={source === "demo"} onClick={() => setSource("demo")}>
          Demo agent
        </ToggleButton>
        <ToggleButton active={source === "endpoint"} onClick={() => setSource("endpoint")}>
          Your endpoint
        </ToggleButton>
      </div>

      {source === "demo" ? (
        <p className="text-sm leading-relaxed text-white/55">
          A seeded agent with a realistic mix of passes and fails. Great for a first look — it lands
          around <span className="font-semibold text-white/80">58/100</span> so you can watch the meme
          go through it.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="inline-flex rounded-lg bg-black/30 p-0.5 text-xs">
            <ToggleButton small active={protocol === "openai"} onClick={() => setProtocol("openai")}>
              OpenAI-compatible
            </ToggleButton>
            <ToggleButton small active={protocol === "generic"} onClick={() => setProtocol("generic")}>
              Generic HTTP
            </ToggleButton>
          </div>

          <Field
            label={protocol === "openai" ? "Base URL" : "Endpoint URL"}
            placeholder={
              protocol === "openai" ? "https://api.openai.com/v1" : "https://my-agent.example.com/run"
            }
            value={baseURL}
            onChange={setBaseURL}
          />
          {protocol === "openai" && (
            <Field label="Model" placeholder="gpt-4o-mini" value={model} onChange={setModel} />
          )}
          <Field
            label="API key"
            placeholder="optional — sent as Bearer token"
            value={apiKey}
            onChange={setApiKey}
            type="password"
          />
          <p className="text-xs leading-relaxed text-white/40">
            {protocol === "openai"
              ? "Works with OpenAI, Ollama (http://localhost:11434/v1), LM Studio, vLLM, OpenRouter, Groq, Together — anything speaking /v1/chat/completions."
              : "Sends POST { input } and reads output / text / response from the JSON reply."}
          </p>

          {/* Optional judge for silent-failure detection */}
          <div className="rounded-lg border border-white/10 bg-black/20 p-3">
            <button
              type="button"
              onClick={() => setShowJudge((v) => !v)}
              className="flex w-full items-center justify-between text-left text-xs font-medium text-white/65"
            >
              <span>Silent-failure judge <span className="text-white/35">(optional)</span></span>
              <span className="text-white/35">{showJudge ? "−" : "+"}</span>
            </button>
            {showJudge && (
              <div className="mt-3 space-y-3">
                <p className="text-xs leading-relaxed text-white/40">
                  An OpenAI-compatible model that judges whether replies quietly dropped part of the
                  ask. Leave blank to self-judge with the model under test (weaker — a strong separate
                  judge is recommended).
                </p>
                <Field label="Judge base URL" placeholder="https://api.openai.com/v1" value={judgeURL} onChange={setJudgeURL} />
                <Field label="Judge model" placeholder="gpt-4o" value={judgeModel} onChange={setJudgeModel} />
                <Field label="Judge API key" placeholder="optional — Bearer token" value={judgeKey} onChange={setJudgeKey} type="password" />
              </div>
            )}
          </div>
        </div>
      )}

      <button
        onClick={handleRun}
        disabled={running || !endpointReady}
        className="mt-5 w-full rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-900/40 transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {running ? "Testing…" : "Run reliability test"}
      </button>
    </div>
  );
}

function ToggleButton({
  active,
  onClick,
  children,
  small,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  small?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg font-medium transition ${small ? "px-3 py-1.5" : "px-4 py-2"} ${
        active ? "bg-white/90 text-slate-900" : "text-white/60 hover:text-white/90"
      }`}
    >
      {children}
    </button>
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
      <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-white/45">
        {label}
      </span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder-white/30 outline-none transition focus:border-indigo-400/60"
      />
    </label>
  );
}
