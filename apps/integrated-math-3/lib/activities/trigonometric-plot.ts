import { evaluateFunction } from "@math-platform/graphing-core/canvas-utils";

export type TrigonometricPlotPoint = { x: number; y: number };

export type SampledSinusoid = {
  amplitude: number;
  midline: number;
  period: number;
  cosineCoefficient: number;
  sineCoefficient: number;
  points: TrigonometricPlotPoint[];
};

const LANDMARKS_PER_CYCLE = 4;
const LANDMARK_COUNT = LANDMARKS_PER_CYCLE + 1;
const DEFAULT_SAMPLE_COUNT = 81;
const MAX_SAMPLE_COUNT = 2049;

/**
 * Reconstruct one sinusoidal cycle from five ordered quarter-period landmarks.
 * The input angle unit is the graph's numeric x-unit. Labels such as degrees
 * and radians do not change the cycle calculation.
 */
export function reconstructSinusoid(
  landmarks: readonly TrigonometricPlotPoint[],
  midline: number,
  sampleCount = DEFAULT_SAMPLE_COUNT,
): SampledSinusoid | undefined {
  if (
    landmarks.length !== LANDMARK_COUNT ||
    !Number.isFinite(midline) ||
    !Number.isInteger(sampleCount) ||
    sampleCount < 2 ||
    sampleCount > MAX_SAMPLE_COUNT ||
    landmarks.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y))
  ) {
    return undefined;
  }

  const intervals = landmarks.slice(1).map((point, index) => point.x - landmarks[index]!.x);
  if (intervals.some((interval) => interval <= 0)) return undefined;

  const quarterPeriod =
    intervals.reduce((sum, interval) => sum + interval, 0) / LANDMARKS_PER_CYCLE;
  const spacingTolerance = Math.max(1e-8, Math.abs(quarterPeriod) * Number.EPSILON * 16);
  if (intervals.some((interval) => Math.abs(interval - quarterPeriod) > spacingTolerance)) {
    return undefined;
  }

  // Any phase orientation is valid. The first two ordinates define the cosine
  // and sine components; the next three must complete the same quarter-cycle.
  const firstComponent = landmarks[0]!.y - midline;
  const secondComponent = landmarks[1]!.y - midline;
  const amplitude = Math.hypot(firstComponent, secondComponent);
  if (amplitude <= Number.EPSILON * Math.max(1, Math.abs(midline))) return undefined;

  const predicted = [
    midline + firstComponent,
    midline + secondComponent,
    midline - firstComponent,
    midline - secondComponent,
    midline + firstComponent,
  ];
  const ordinateTolerance = Math.max(1e-8, amplitude * Number.EPSILON * 16);
  if (landmarks.some((point, index) => Math.abs(point.y - predicted[index]!) > ordinateTolerance)) {
    return undefined;
  }

  const period = landmarks[LANDMARK_COUNT - 1]!.x - landmarks[0]!.x;
  const start = landmarks[0]!.x;
  const points = Array.from({ length: sampleCount }, (_, index) => {
    const x = start + (period * index) / (sampleCount - 1);
    const phase = (2 * Math.PI * (x - start)) / period;
    return {
      x,
      y: midline + firstComponent * Math.cos(phase) + secondComponent * Math.sin(phase),
    };
  });

  return {
    amplitude,
    midline,
    period,
    cosineCoefficient: firstComponent,
    sineCoefficient: secondComponent,
    points,
  };
}

export type PlotBounds = {
  x: [number, number];
  y: [number, number];
};

export type SampledBranchPlot = {
  segments: TrigonometricPlotPoint[][];
};

/**
 * Sample a function on each interval split by its vertical asymptotes.
 * Off-screen and non-finite samples break the path, so separate branches are
 * never joined across poles or across an off-screen gap.
 */
export function sampleAsymptoticBranches(
  evaluate: (x: number) => number,
  asymptotes: readonly number[],
  bounds: PlotBounds,
  samplesPerBranch = 161,
): SampledBranchPlot | undefined {
  const [xMin, xMax] = bounds.x;
  const [yMin, yMax] = bounds.y;
  if (
    typeof evaluate !== "function" ||
    !Number.isFinite(xMin) ||
    !Number.isFinite(xMax) ||
    !Number.isFinite(yMin) ||
    !Number.isFinite(yMax) ||
    xMin >= xMax ||
    yMin >= yMax ||
    !Number.isInteger(samplesPerBranch) ||
    samplesPerBranch < 2 ||
    samplesPerBranch > 4097 ||
    asymptotes.some((x) => !Number.isFinite(x)) ||
    asymptotes.some((x, index) => index > 0 && x <= asymptotes[index - 1]!)
  ) {
    return undefined;
  }

  const poles = asymptotes.filter((x) => x > xMin && x < xMax);
  const edges = [xMin, ...poles, xMax];
  const segments: TrigonometricPlotPoint[][] = [];
  const plot = (x: number): TrigonometricPlotPoint | undefined => {
    let y: number;
    try {
      y = evaluate(x);
    } catch {
      return undefined;
    }
    return Number.isFinite(y) && y >= yMin && y <= yMax ? { x, y } : undefined;
  };

  for (let branch = 0; branch < edges.length - 1; branch += 1) {
    const left = edges[branch]!;
    const right = edges[branch + 1]!;
    const hasLeftPole = branch > 0;
    const hasRightPole = branch < edges.length - 2;
    const epsilon = Math.min(
      (right - left) * 1e-4,
      Number.EPSILON * Math.max(1, Math.abs(left), Math.abs(right)) * 16,
    );
    const start = hasLeftPole ? left + Math.max(epsilon, (right - left) * 1e-6) : left;
    const end = hasRightPole ? right - Math.max(epsilon, (right - left) * 1e-6) : right;
    let segment: TrigonometricPlotPoint[] = [];

    for (let index = 0; index < samplesPerBranch; index += 1) {
      const x = start + ((end - start) * index) / (samplesPerBranch - 1);
      const point = plot(x);
      if (point) {
        segment.push(point);
      } else if (segment.length > 1) {
        segments.push(segment);
        segment = [];
      } else {
        segment = [];
      }
    }
    if (segment.length > 1) segments.push(segment);
  }

  return { segments };
}

export function matchesTrigonometricModel(
  response: unknown,
  expected: unknown,
  domain: [number, number],
): boolean {
  if (
    typeof response !== "string" ||
    response.length > 240 ||
    /[\d.]\s+[\d.]/.test(response) ||
    typeof expected !== "string"
  ) {
    return false;
  }
  // Check the output and input names before the graph evaluator treats x and t alike.
  const parse = (model: string) =>
    model
      .toLowerCase()
      .replace(/\s+/g, "")
      .replaceAll("π", "pi")
      .replace(/pi(?=[xtθ])/g, "pi*")
      .match(/^(?:([a-z])(?:\(([xtθ])\))?[=≈])?([^=≈]+)$/);
  const submitted = parse(response);
  const authored = parse(expected);
  if (!submitted || !authored) return false;
  const [, output, input, expression] = submitted;
  const variables = expression.match(/[a-zθ]+/g)?.filter((name) => /^[xtθ]$/.test(name));
  if (!variables?.length || variables.some((name) => name !== (input ?? variables[0])))
    return false;
  if (output === (variables[0] === "θ" ? "x" : variables[0])) return false;
  const actual = expression.replaceAll("θ", "x");
  const key = authored[3].replaceAll("θ", "x");
  if (!/(sin|cos|tan)\s*\(/.test(actual)) return false;
  const [minimum, maximum] = domain;
  // A faster wave can match every point on an evenly spaced grid.
  const fractions = Array.from({ length: 25 }, (_, index) => index / 24);
  fractions.push(Math.SQRT2 / 4, Math.sqrt(3) / 3, Math.sqrt(5) / 3);
  for (const fraction of fractions) {
    const x = minimum + fraction * (maximum - minimum);
    const target = evaluateFunction(key, x);
    if (!Number.isFinite(target) || !(Math.abs(evaluateFunction(actual, x) - target) <= 1e-6)) {
      return false;
    }
  }
  return true;
}

export type AsymptoticPlotKind = "tangent" | "reciprocal";

export type AsymptoticBranchFit = {
  kind: AsymptoticPlotKind;
  amplitude: number;
  scale: number;
  midline: number;
  period: number;
  poles: number[];
  segments: TrigonometricPlotPoint[][];
};

/**
 * Reconstruct periodic tangent/cotangent or secant/cosecant branches from
 * entered poles and landmarks. `reciprocal` uses a signed secant-shaped
 * branch, which also represents cosecant after a horizontal translation.
 */
export function reconstructAsymptoticBranches(
  kind: AsymptoticPlotKind,
  poles: readonly number[],
  landmarks: readonly TrigonometricPlotPoint[],
  midline: number,
  bounds: PlotBounds,
  samplesPerBranch = 161,
): AsymptoticBranchFit | null {
  if (
    (kind !== "tangent" && kind !== "reciprocal") ||
    !bounds ||
    !Array.isArray(bounds.x) ||
    bounds.x.length !== 2 ||
    !Array.isArray(bounds.y) ||
    bounds.y.length !== 2 ||
    poles.length < 2 ||
    landmarks.length < 2 ||
    !Number.isFinite(midline) ||
    poles.some((x) => !Number.isFinite(x)) ||
    poles.some((x, index) => index > 0 && x <= poles[index - 1]!) ||
    landmarks.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y)) ||
    landmarks.some(({ x }) => x < bounds.x[0] || x > bounds.x[1])
  ) {
    return null;
  }

  const intervals = poles.slice(1).map((pole, index) => pole - poles[index]!);
  const period = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
  if (!Number.isFinite(period) || period <= 0) return null;
  const spacingTolerance = Math.max(1e-10, Math.abs(period) * 1e-8);
  if (intervals.some((interval) => Math.abs(interval - period) > spacingTolerance)) return null;

  const poleTolerance = Math.max(1e-10, Math.abs(period) * 1e-8);
  if (
    landmarks.some(({ x }, index) =>
      landmarks.slice(0, index).some((prior) => Math.abs(prior.x - x) <= poleTolerance),
    ) ||
    landmarks.some(({ x }) => poles.some((pole) => Math.abs(pole - x) <= poleTolerance))
  ) {
    return null;
  }

  const center = (poles[0]! + poles[1]!) / 2;
  const basisAt = (x: number): number => {
    const angle = (Math.PI * (x - center)) / period;
    return kind === "tangent" ? Math.tan(angle) : 1 / Math.cos(angle);
  };
  const usableLandmarks = landmarks.map(({ x, y }) => ({ x, y, basis: basisAt(x) }));
  if (usableLandmarks.some(({ basis }) => !Number.isFinite(basis) || Math.abs(basis) > 1e6)) {
    return null;
  }

  const scaleDenominator = usableLandmarks.reduce((sum, { basis }) => sum + basis * basis, 0);
  if (scaleDenominator <= Number.EPSILON) return null;
  const scale =
    usableLandmarks.reduce((sum, { y, basis }) => sum + (y - midline) * basis, 0) /
    scaleDenominator;
  if (!Number.isFinite(scale) || Math.abs(scale) <= 1e-10) return null;

  const tolerance = 1e-8;
  if (usableLandmarks.some(({ y, basis }) => Math.abs(y - (midline + scale * basis)) > tolerance)) {
    return null;
  }

  const evaluate = (x: number) => midline + scale * basisAt(x);
  const firstIndex = Math.floor((bounds.x[0] - poles[0]!) / period) - 1;
  const lastIndex = Math.ceil((bounds.x[1] - poles[0]!) / period) + 1;
  if (lastIndex - firstIndex > 2048) return null;
  const samplePoles = Array.from(
    { length: lastIndex - firstIndex + 1 },
    (_, index) => poles[0]! + (firstIndex + index) * period,
  );
  const sampled = sampleAsymptoticBranches(evaluate, samplePoles, bounds, samplesPerBranch);
  if (!sampled) return null;

  return {
    kind,
    amplitude: Math.abs(scale),
    scale,
    midline,
    period,
    poles: samplePoles,
    segments: sampled.segments,
  };
}
