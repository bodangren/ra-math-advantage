import type {
  ProbabilitySimulationResult,
  ProbabilitySimulationSetup,
} from "@/lib/activities/probability-simulation";

export function PracticeSimulation({
  setup,
  result,
  enabled,
  trialsPerRun,
  onRun,
}: {
  setup: ProbabilitySimulationSetup;
  result?: ProbabilitySimulationResult;
  enabled: boolean;
  trialsPerRun?: number;
  onRun: () => void;
}) {
  const singleRun = setup.kind === "bernoulli" && setup.runs === 1;
  const counts = new Map<number, number>();
  for (const run of result?.runs ?? []) {
    counts.set(run.successes, (counts.get(run.successes) ?? 0) + 1);
  }
  const frequencies = [...counts].sort(([first], [second]) => first - second);
  return (
    <fieldset className="space-y-3 rounded-lg border p-3">
      <legend className="px-2 text-sm font-medium">Simulation</legend>
      <button
        type="button"
        className="min-h-11 rounded-md border px-3 py-2 text-sm font-medium disabled:opacity-50"
        disabled={!enabled}
        onClick={onRun}
      >
        Run simulation
      </button>
      {result ? (
        <>
          <p role="status">
            {singleRun ? trialsPerRun : result.runCount} {setup.runLabel} completed.
          </p>
          {singleRun ? (
            <p>
              {setup.outcome} in the run{" "}
              <output aria-label={`Number of ${setup.outcome.toLowerCase()}`}>
                {result.runs[0].successes}
              </output>
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Simulated outcomes</caption>
              <thead>
                <tr>
                  <th scope="col" className="border-b p-2">
                    {setup.outcome} per {setup.runLabel === "batches" ? "batch" : "raffle"}
                  </th>
                  <th scope="col" className="border-b p-2">
                    Count
                  </th>
                </tr>
              </thead>
              <tbody>
                {frequencies.map(([value, count]) => (
                  <tr key={value}>
                    <th scope="row" className="border-b p-2 font-normal">
                      {value}
                    </th>
                    <td className="border-b p-2">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      ) : (
        <p>Enter your model before you run the simulation.</p>
      )}
    </fieldset>
  );
}
