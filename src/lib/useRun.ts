import { useCallback, useRef, useState } from "react";

export type Severity = "low" | "med" | "high";

export type CheckResult = {
  id: string;
  category: string;
  severity: Severity;
  title: string;
  passed: boolean;
  observed: string;
  expected: string;
  why: string;
  errored?: boolean;
};

export type SilentFailure = {
  id: string;
  title: string;
  flagged: boolean;
  missed: string[];
  error: string | null;
  transcript: { prompt: string; clauses: string[]; response: string };
};

export type SubScores = Record<string, number>;

export type JudgeConfig = { baseURL: string; apiKey?: string; model: string };

export type RunConfig =
  | { mode: "demo" }
  | { mode: "openai"; baseURL: string; apiKey?: string; model: string; judge?: JudgeConfig }
  | { mode: "generic"; baseURL: string; apiKey?: string; judge?: JudgeConfig };

export type RunStatus = "idle" | "running" | "done" | "error";

export type RunState = {
  status: RunStatus;
  phase: "warmup" | "checks" | "silent";
  rollingScore: number;
  finalScore: number | null;
  subScores: SubScores;
  checks: CheckResult[];
  total: number;
  agentLabel: string;
  error: string | null;
  // silent-failure (dropped-intent) layer
  silentEnabled: boolean;
  silentTotal: number;
  judgeLabel: string | null;
  silentFailures: SilentFailure[];
};

const initial: RunState = {
  status: "idle",
  phase: "checks",
  rollingScore: 100,
  finalScore: null,
  subScores: {},
  checks: [],
  total: 24,
  agentLabel: "",
  error: null,
  silentEnabled: false,
  silentTotal: 0,
  judgeLabel: null,
  silentFailures: [],
};

// Reads an SSE byte stream and yields each parsed `data:` JSON payload.
async function* sseEvents(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf("\n\n")) !== -1) {
      const frame = buf.slice(0, idx);
      buf = buf.slice(idx + 2);
      const line = frame.split("\n").find((l) => l.startsWith("data:"));
      if (line) {
        try {
          yield JSON.parse(line.slice(5).trim());
        } catch {
          /* ignore malformed frame */
        }
      }
    }
  }
}

export function useRun() {
  const [state, setState] = useState<RunState>(initial);
  const abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState(initial);
  }, []);

  const run = useCallback(async (config: RunConfig) => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setState({ ...initial, status: "running" });

    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
        signal: ac.signal,
      });
      if (!res.ok || !res.body) throw new Error(`Backend returned ${res.status}`);

      for await (const ev of sseEvents(res.body)) {
        if (ev.type === "start") {
          setState((s) => ({ ...s, total: ev.total, agentLabel: ev.agent }));
        } else if (ev.type === "warmup") {
          setState((s) => ({ ...s, phase: "warmup" }));
        } else if (ev.type === "check") {
          setState((s) => ({
            ...s,
            phase: "checks",
            rollingScore: ev.rollingScore,
            subScores: ev.subScores,
            checks: [...s.checks, ev.check as CheckResult],
          }));
        } else if (ev.type === "silent-start") {
          setState((s) => ({ ...s, phase: "silent", silentEnabled: true, silentTotal: ev.total, judgeLabel: ev.judge }));
        } else if (ev.type === "silent") {
          setState((s) => ({ ...s, silentFailures: [...s.silentFailures, ev.result as SilentFailure] }));
        } else if (ev.type === "done") {
          setState((s) => ({
            ...s,
            status: "done",
            finalScore: ev.finalScore,
            rollingScore: ev.finalScore,
            subScores: ev.subScores,
            checks: ev.checks as CheckResult[],
            silentEnabled: ev.silentEnabled,
            judgeLabel: ev.judge,
            silentFailures: (ev.silentFailures as SilentFailure[]) ?? s.silentFailures,
          }));
        }
      }
    } catch (err: any) {
      if (ac.signal.aborted) return;
      setState((s) => ({ ...s, status: "error", error: err?.message ?? "Run failed" }));
    }
  }, []);

  return { state, run, reset };
}
