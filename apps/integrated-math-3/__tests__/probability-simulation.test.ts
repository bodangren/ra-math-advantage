import { describe, expect, it } from "vitest";
import {
  runBernoulliSimulation,
  runWithoutReplacementSimulation,
} from "../lib/activities/probability-simulation";

describe("probability simulation", () => {
  it("returns reproducible per-run counts and event totals from a seed", () => {
    const options = {
      seed: 20261203,
      runs: 50,
      trialsPerRun: 100,
      successProbability: 0.1,
      event: { kind: "failure-streak", minimum: 20 } as const,
    };

    const first = runBernoulliSimulation(options);
    const second = runBernoulliSimulation(options);

    expect(second).toEqual(first);
    expect(first.runs).toHaveLength(50);
    expect(first.runs.every((run) => run.successes + run.failures === 100)).toBe(true);
    expect(first.eventCount).toBe(first.runs.filter((run) => run.eventOccurred).length);
    expect(first.eventFrequency).toBe((first.eventCount ?? 0) / 50);
    expect(first.runs.every((run) => run.longestFailureStreak <= run.failures)).toBe(true);
  });

  it("counts an at-most-successes event once for each qualifying run", () => {
    const result = runBernoulliSimulation({
      seed: 9,
      runs: 4,
      trialsPerRun: 30,
      successProbability: 0,
      event: { kind: "at-most-successes", maximum: 4 },
    });

    expect(result.runs.map((run) => run.successes)).toEqual([0, 0, 0, 0]);
    expect(result.eventCount).toBe(4);
    expect(result.eventFrequency).toBe(1);
  });

  it("returns success counts and frequencies without an event threshold", () => {
    const result = runBernoulliSimulation({
      seed: 81,
      runs: 1,
      trialsPerRun: 100,
      successProbability: 0.6,
    });
    const run = result.runs[0];

    expect(run).toBeDefined();
    expect(run?.successes).toBeGreaterThanOrEqual(0);
    expect(run?.successes).toBeLessThanOrEqual(100);
    expect(run?.successFrequency).toBe(run ? run.successes / 100 : undefined);
    expect(run?.eventOccurred).toBeUndefined();
    expect(result.eventCount).toBeUndefined();
    expect(result.eventFrequency).toBeUndefined();
  });

  it("counts a qualifying failure streak once per run, not once per overlapping window", () => {
    const result = runBernoulliSimulation({
      seed: 42,
      runs: 3,
      trialsPerRun: 30,
      successProbability: 0,
      event: { kind: "failure-streak", minimum: 20 },
    });

    expect(result.runs.map((run) => run.longestFailureStreak)).toEqual([30, 30, 30]);
    expect(result.eventCount).toBe(3);
    expect(result.eventFrequency).toBe(1);
  });

  it("finds a 20-failure streak anywhere in the run, not only in the first 20 trials", () => {
    const result = runBernoulliSimulation({
      seed: 0,
      runs: 1,
      trialsPerRun: 100,
      successProbability: 0.1,
      event: { kind: "failure-streak", minimum: 20 },
    });

    expect(result.runs[0]?.longestFailureStreak).toBe(22);
    expect(result.runs[0]?.eventOccurred).toBe(true);
    expect(result.eventCount).toBe(1);
  });

  it("draws without replacement and resets the pool for each run", () => {
    const options = {
      seed: 602,
      runs: 200,
      populationSize: 42,
      successesInPopulation: 15,
      drawsPerRun: 3,
      event: { kind: "all-successes" } as const,
    };
    const first = runWithoutReplacementSimulation(options);
    const second = runWithoutReplacementSimulation(options);

    expect(second).toEqual(first);
    expect(first.runs).toHaveLength(200);
    expect(first.runs.every((run) => run.successes >= 0 && run.successes <= 3)).toBe(true);
    expect(first.runs.every((run) => run.successes + run.failures === 3)).toBe(true);
    expect(first.eventCount).toBe(first.runs.filter((run) => run.successes === 3).length);
    expect(first.runs.every((run) => run.longestFailureStreak <= 3)).toBe(true);
  });

  it("validates seeds, probabilities, event thresholds, and workload bounds", () => {
    expect(() =>
      runBernoulliSimulation({
        seed: -1,
        runs: 1,
        trialsPerRun: 1,
        successProbability: 0.5,
        event: { kind: "at-most-successes", maximum: 0 },
      }),
    ).toThrow();
    expect(() =>
      runBernoulliSimulation({
        seed: 1,
        runs: 1,
        trialsPerRun: 10,
        successProbability: 1.1,
        event: { kind: "at-most-successes", maximum: 0 },
      }),
    ).toThrow();
    expect(() =>
      runBernoulliSimulation({
        seed: 1,
        runs: 1,
        trialsPerRun: 10,
        successProbability: 0.5,
        event: { kind: "failure-streak", minimum: 11 },
      }),
    ).toThrow();
    expect(() =>
      runBernoulliSimulation({
        seed: 1,
        runs: 1000,
        trialsPerRun: 1000,
        successProbability: 0.5,
        event: { kind: "at-most-successes", maximum: 10 },
      }),
    ).toThrow();
    expect(() =>
      runWithoutReplacementSimulation({
        seed: 1,
        runs: 1,
        populationSize: 42,
        successesInPopulation: 15,
        drawsPerRun: 43,
        event: { kind: "all-successes" },
      }),
    ).toThrow();
  });
});
