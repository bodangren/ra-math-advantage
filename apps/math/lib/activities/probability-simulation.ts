export type SimulationEvent =
  | { kind: "at-most-successes"; maximum: number }
  | { kind: "failure-streak"; minimum: number }
  | { kind: "all-successes" };

export type SimulationRun = {
  successes: number;
  failures: number;
  successFrequency: number;
  longestFailureStreak: number;
  eventOccurred?: boolean;
};

export type ProbabilitySimulationResult = {
  kind: "bernoulli" | "without-replacement";
  seed: number;
  event?: SimulationEvent;
  runs: SimulationRun[];
  runCount: number;
  eventCount?: number;
  eventFrequency?: number;
};

export type BernoulliSimulationOptions = {
  seed: number;
  runs: number;
  trialsPerRun: number;
  successProbability: number;
  event?: Exclude<SimulationEvent, { kind: "all-successes" }>;
};

export type WithoutReplacementSimulationOptions = {
  seed: number;
  runs: number;
  populationSize: number;
  successesInPopulation: number;
  drawsPerRun: number;
  event?: SimulationEvent;
};

const MAX_SEED = 0xffff_ffff;
const MAX_RUNS = 1_000;
const MAX_TRIALS_PER_RUN = 1_000;
const MAX_TOTAL_TRIALS = 100_000;
const MAX_POPULATION_SIZE = 1_000;

/**
 * Runs seeded Bernoulli trials and counts the selected event once per run.
 * A failure-streak event means the run contains the requested consecutive failures
 * anywhere in its sequence. It does not test only a fixed window at the start.
 */
export function runBernoulliSimulation(
  options: BernoulliSimulationOptions,
): ProbabilitySimulationResult {
  validateCommon(options.seed, options.runs);
  validateTrialCount(options.trialsPerRun);
  validateWorkload(options.runs, options.trialsPerRun);
  if (
    !Number.isFinite(options.successProbability) ||
    options.successProbability < 0 ||
    options.successProbability > 1
  ) {
    throw new RangeError("successProbability must be a finite number from 0 to 1");
  }
  if (options.event) validateEvent(options.event, options.trialsPerRun, false);

  const random = seededRandom(options.seed);
  const runs = Array.from({ length: options.runs }, () => {
    let successes = 0;
    let failures = 0;
    let currentFailureStreak = 0;
    let longestFailureStreak = 0;

    for (let trial = 0; trial < options.trialsPerRun; trial += 1) {
      if (random() < options.successProbability) {
        successes += 1;
        currentFailureStreak = 0;
      } else {
        failures += 1;
        currentFailureStreak += 1;
        longestFailureStreak = Math.max(longestFailureStreak, currentFailureStreak);
      }
    }

    const run: SimulationRun = {
      successes,
      failures,
      successFrequency: successes / options.trialsPerRun,
      longestFailureStreak,
    };
    if (options.event) {
      run.eventOccurred = eventOccurred(
        options.event,
        successes,
        longestFailureStreak,
        options.trialsPerRun,
      );
    }
    return run;
  });

  return buildResult("bernoulli", options.seed, options.event, runs);
}

/** Runs seeded draws without replacement. Each run starts with a full population. */
export function runWithoutReplacementSimulation(
  options: WithoutReplacementSimulationOptions,
): ProbabilitySimulationResult {
  validateCommon(options.seed, options.runs);
  validateTrialCount(options.drawsPerRun);
  validateWorkload(options.runs, options.drawsPerRun);
  if (
    !Number.isSafeInteger(options.populationSize) ||
    options.populationSize < 1 ||
    options.populationSize > MAX_POPULATION_SIZE
  ) {
    throw new RangeError(`populationSize must be an integer from 1 to ${MAX_POPULATION_SIZE}`);
  }
  if (
    !Number.isSafeInteger(options.successesInPopulation) ||
    options.successesInPopulation < 0 ||
    options.successesInPopulation > options.populationSize
  ) {
    throw new RangeError("successesInPopulation must be an integer within the population size");
  }
  if (options.drawsPerRun > options.populationSize) {
    throw new RangeError("drawsPerRun cannot be greater than populationSize");
  }
  if (options.event) validateEvent(options.event, options.drawsPerRun, true);

  const random = seededRandom(options.seed);
  const runs = Array.from({ length: options.runs }, () => {
    let remainingPopulation = options.populationSize;
    let remainingSuccesses = options.successesInPopulation;
    let successes = 0;
    let failures = 0;
    let currentFailureStreak = 0;
    let longestFailureStreak = 0;

    for (let draw = 0; draw < options.drawsPerRun; draw += 1) {
      const successProbability = remainingSuccesses / remainingPopulation;
      if (random() < successProbability) {
        successes += 1;
        remainingSuccesses -= 1;
        currentFailureStreak = 0;
      } else {
        failures += 1;
        currentFailureStreak += 1;
        longestFailureStreak = Math.max(longestFailureStreak, currentFailureStreak);
      }
      remainingPopulation -= 1;
    }

    const run: SimulationRun = {
      successes,
      failures,
      successFrequency: successes / options.drawsPerRun,
      longestFailureStreak,
    };
    if (options.event) {
      run.eventOccurred = eventOccurred(
        options.event,
        successes,
        longestFailureStreak,
        options.drawsPerRun,
      );
    }
    return run;
  });

  return buildResult("without-replacement", options.seed, options.event, runs);
}

function validateCommon(seed: number, runs: number): void {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > MAX_SEED) {
    throw new RangeError(`seed must be an integer from 0 to ${MAX_SEED}`);
  }
  if (!Number.isSafeInteger(runs) || runs < 1 || runs > MAX_RUNS) {
    throw new RangeError(`runs must be an integer from 1 to ${MAX_RUNS}`);
  }
}

function validateTrialCount(count: number): void {
  if (!Number.isSafeInteger(count) || count < 1 || count > MAX_TRIALS_PER_RUN) {
    throw new RangeError(`trials per run must be an integer from 1 to ${MAX_TRIALS_PER_RUN}`);
  }
}

function validateWorkload(runs: number, trialsPerRun: number): void {
  if (runs * trialsPerRun > MAX_TOTAL_TRIALS) {
    throw new RangeError(`total trials cannot be greater than ${MAX_TOTAL_TRIALS}`);
  }
}

function validateEvent(
  event: SimulationEvent,
  trialsPerRun: number,
  allowAllSuccesses: boolean,
): void {
  if (event.kind === "at-most-successes") {
    if (!Number.isSafeInteger(event.maximum) || event.maximum < 0 || event.maximum > trialsPerRun) {
      throw new RangeError("maximum must be an integer from 0 to the number of trials per run");
    }
    return;
  }
  if (event.kind === "failure-streak") {
    if (!Number.isSafeInteger(event.minimum) || event.minimum < 1 || event.minimum > trialsPerRun) {
      throw new RangeError("minimum must be an integer from 1 to the number of trials per run");
    }
    return;
  }
  if (event.kind === "all-successes" && allowAllSuccesses) return;
  throw new RangeError("event kind is not valid for this simulation");
}

function eventOccurred(
  event: SimulationEvent,
  successes: number,
  longestFailureStreak: number,
  trialsPerRun: number,
): boolean {
  if (event.kind === "at-most-successes") return successes <= event.maximum;
  if (event.kind === "failure-streak") return longestFailureStreak >= event.minimum;
  return successes === trialsPerRun;
}

function buildResult(
  kind: ProbabilitySimulationResult["kind"],
  seed: number,
  event: SimulationEvent | undefined,
  runs: SimulationRun[],
): ProbabilitySimulationResult {
  const eventCount = event
    ? runs.reduce((count, run) => count + Number(run.eventOccurred), 0)
    : undefined;
  return {
    kind,
    seed,
    ...(event ? { event } : {}),
    runs,
    runCount: runs.length,
    ...(eventCount !== undefined ? { eventCount, eventFrequency: eventCount / runs.length } : {}),
  };
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 0x1_0000_0000;
  };
}

export const PROBABILITY_SIMULATION_SEED = "simulationSeed";

type SimulationModel =
  | ({ kind: "bernoulli" } & Omit<BernoulliSimulationOptions, "seed">)
  | ({ kind: "without-replacement" } & Omit<WithoutReplacementSimulationOptions, "seed">);

export type ProbabilitySimulationSetup = {
  outcome: string;
  runLabel: string;
  requiredFields: string[];
} & (
  | {
      kind: "bernoulli";
      runs: number;
      probabilityField: string;
      probabilityDivisor?: number;
      trialsField: string;
      eventLimitField?: string;
    }
  | {
      kind: "without-replacement";
      runsField: string;
      populationField: string;
      groupField: string;
      drawsField: string;
    }
);

export function readPracticeSimulation(
  setup: ProbabilitySimulationSetup,
  numberFor: (field: string) => number,
): SimulationModel | undefined {
  const boundedInteger = (value: number, minimum: number, maximum: number) =>
    Number.isInteger(value) && value >= minimum && value <= maximum;
  if (setup.kind === "bernoulli") {
    const trialsPerRun = numberFor(setup.trialsField);
    const chanceInput = numberFor(setup.probabilityField);
    const successProbability = chanceInput / (setup.probabilityDivisor ?? 1);
    const maximum = setup.eventLimitField ? numberFor(setup.eventLimitField) : undefined;
    if (
      !boundedInteger(trialsPerRun, 1, MAX_TRIALS_PER_RUN) ||
      trialsPerRun * setup.runs > MAX_TOTAL_TRIALS ||
      !(successProbability >= 0 && successProbability <= 1) ||
      (setup.probabilityDivisor !== undefined && !Number.isInteger(chanceInput)) ||
      (maximum !== undefined && !boundedInteger(maximum, 0, trialsPerRun))
    ) {
      return undefined;
    }
    return {
      kind: "bernoulli",
      runs: setup.runs,
      trialsPerRun,
      successProbability,
      ...(maximum === undefined ? {} : { event: { kind: "at-most-successes", maximum } }),
    };
  }
  const populationSize = numberFor(setup.populationField);
  const successesInPopulation = numberFor(setup.groupField);
  const drawsPerRun = numberFor(setup.drawsField);
  const runs = numberFor(setup.runsField);
  if (
    !boundedInteger(populationSize, 1, MAX_POPULATION_SIZE) ||
    !boundedInteger(successesInPopulation, 0, populationSize) ||
    !boundedInteger(drawsPerRun, 1, populationSize) ||
    !boundedInteger(runs, 1, MAX_RUNS) ||
    runs * drawsPerRun > MAX_TOTAL_TRIALS
  ) {
    return undefined;
  }
  return {
    kind: "without-replacement",
    runs,
    populationSize,
    successesInPopulation,
    drawsPerRun,
    event: { kind: "all-successes" },
  };
}

export type ProbabilitySimulationStatistic =
  | "successes"
  | "success-frequency"
  | "event-count"
  | "event-frequency"
  | "above-below-model"
  | "above-below-event";

export function runPracticeSimulation(
  model: SimulationModel,
  seed: number,
): ProbabilitySimulationResult {
  return model.kind === "bernoulli"
    ? runBernoulliSimulation({ ...model, seed })
    : runWithoutReplacementSimulation({ ...model, seed });
}

export function simulationAnswer(
  model: SimulationModel,
  result: ProbabilitySimulationResult,
  statistic: ProbabilitySimulationStatistic,
  referenceFrequency?: number,
): number | string | undefined {
  switch (statistic) {
    case "successes":
      return result.runs[0].successes;
    case "success-frequency":
      return result.runs[0].successFrequency;
    case "event-count":
      return result.eventCount;
    case "event-frequency":
      return result.eventFrequency;
    case "above-below-model":
      return model.kind === "bernoulli"
        ? compareFrequency(result.runs[0].successFrequency, model.successProbability)
        : undefined;
    case "above-below-event":
      return result.eventFrequency !== undefined && referenceFrequency !== undefined
        ? compareFrequency(result.eventFrequency, referenceFrequency)
        : undefined;
  }
}

function compareFrequency(observed: number, reference: number): string {
  if (observed === reference) return "Equal to the model";
  return observed < reference ? "Below the model" : "Above the model";
}
