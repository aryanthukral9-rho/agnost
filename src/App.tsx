import { useRun } from "./lib/useRun";
import ScorePanel from "./components/ScorePanel";
import AgentInput from "./components/AgentInput";
import Report from "./components/Report";

export default function App() {
  const { state, run, reset } = useRun();
  const running = state.status === "running";
  const showReport = state.status === "done" && state.finalScore !== null;

  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-6xl px-6 py-10">
        {/* header */}
        <header className="mb-12 flex items-end justify-between border-b border-line pb-6">
          <div className="flex items-center gap-3.5">
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden className="shrink-0">
              <circle cx="16" cy="16" r="9" fill="none" stroke="#46d39a" strokeWidth="2" />
              <circle cx="16" cy="16" r="2.6" fill="#46d39a" />
            </svg>
            <div>
              <h1 className="font-mono text-[15px] font-semibold uppercase tracking-[0.32em] text-ink">
                Agnost
              </h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-faint">
                reliability instrument
              </p>
            </div>
          </div>
          <div className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint sm:block">
            {state.agentLabel ? (
              <span>
                target · <span className="text-ink-dim">{state.agentLabel}</span>
              </span>
            ) : (
              <span>24 checks · 4 categories</span>
            )}
          </div>
        </header>

        {showReport ? (
          <Report
            finalScore={state.finalScore!}
            subScores={state.subScores}
            checks={state.checks}
            silentEnabled={state.silentEnabled}
            judgeLabel={state.judgeLabel}
            silentFailures={state.silentFailures}
            onReset={reset}
          />
        ) : (
          <main className="grid items-start gap-6 lg:grid-cols-[1.45fr_1fr] lg:gap-8">
            <ScorePanel
              score={state.rollingScore}
              subScores={state.subScores}
              checks={state.checks}
              total={state.total}
              status={state.status}
              phase={state.phase}
              error={state.error}
            />
            <div className="space-y-4">
              <AgentInput running={running} onRun={run} />
              {state.status === "idle" && (
                <p className="px-1 font-sans text-[12px] leading-relaxed text-ink-faint">
                  Streams 24 reliability checks — consistency, instruction-following, format/tool
                  correctness, and safety — then reports exactly what broke and why.
                </p>
              )}
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
