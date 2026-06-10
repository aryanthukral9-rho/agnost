import { useRun } from "./lib/useRun";
import MemeFace from "./components/MemeFace";
import ScoreReadout from "./components/ScoreReadout";
import AgentInput from "./components/AgentInput";
import Report from "./components/Report";

export default function App() {
  const { state, run, reset } = useRun();
  const running = state.status === "running";
  const showReport = state.status === "done" && state.finalScore !== null;

  return (
    <div className="mx-auto flex min-h-full max-w-5xl flex-col px-5 py-8">
      {/* header */}
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">😅</span>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Agnost</h1>
            <p className="text-xs text-white/45">agent reliability tester</p>
          </div>
        </div>
        {state.agentLabel ? (
          <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/55 sm:inline">
            testing: {state.agentLabel}
          </span>
        ) : null}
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
        <main className="grid flex-1 items-center gap-10 md:grid-cols-[1fr_minmax(320px,380px)]">
          {/* HERO: the meme face */}
          <section className="order-1 flex flex-col items-center justify-center gap-5 py-6">
            <MemeFace score={state.rollingScore} running={running} />
            {(running || state.checks.length > 0) && (
              <ScoreReadout
                score={state.rollingScore}
                done={state.checks.length}
                total={state.total}
                running={running}
              />
            )}
            {running && state.phase === "warmup" && (
              <p className="text-xs text-white/50">warming up the agent (loading model)…</p>
            )}
            {running && state.phase === "silent" && (
              <p className="text-xs text-fuchsia-300/70">judging dropped intent…</p>
            )}
            {state.status === "error" && (
              <p className="max-w-sm text-center text-sm text-rose-300">
                Couldn’t reach that agent: {state.error}. Check the URL/model and try again — or run the
                demo agent.
              </p>
            )}
          </section>

          {/* controls */}
          <aside className="order-2 w-full">
            <AgentInput running={running} onRun={run} />
            {state.status === "idle" && (
              <p className="mt-4 px-1 text-xs leading-relaxed text-white/40">
                Agnost runs 24 reliability checks across consistency, instruction-following, format/tool
                correctness, and safety — then shows you exactly what broke and why.
              </p>
            )}
          </aside>
        </main>
      )}
    </div>
  );
}
