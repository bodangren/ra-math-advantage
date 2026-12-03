export type FrequencyAxes = {
  xLabel: string;
  yLabel: string;
  maximum?: number;
  minimum?: number;
} & (
  | { kind: "discrete-bar"; categories: (string | number)[] }
  | { kind: "histogram"; binEdges: number[] }
);

export type ChartBuilder = FrequencyAxes & { resultFieldIds: string[] };
export type ReferenceChart = FrequencyAxes & { heights: number[] };

export type NormalArea = { lower?: number; upper?: number };

export type NormalCalculatorSetup = {
  mean: number;
  standardDeviation: number;
  lowerFieldId: string;
  upperFieldId?: string;
  regionFieldId: string;
};

export function standardNormalArea(z: number): number {
  if (z === -Infinity) return 0;
  if (z === Infinity) return 1;
  const absolute = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * absolute);
  const density = Math.exp(-(absolute ** 2) / 2) / Math.sqrt(2 * Math.PI);
  const tail =
    density *
    t *
    (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z < 0 ? tail : 1 - tail;
}

export function normalRegionFromInputs(
  lower: number,
  upper: number,
  region: string | undefined,
  mean: number,
  standardDeviation: number,
): NormalArea | undefined {
  if (!Number.isFinite(lower) || !(standardDeviation > 0)) return undefined;
  const z = (lower - mean) / standardDeviation;
  if (region === "Left of the lower bound") return { upper: z };
  if (region === "Right of the lower bound") return { lower: z };
  if (region === "Between the bounds" && Number.isFinite(upper) && lower < upper) {
    return { lower: z, upper: (upper - mean) / standardDeviation };
  }
  return undefined;
}

export function areaBetweenNormalBounds(region: NormalArea): number {
  return (
    standardNormalArea(region.upper ?? Infinity) - standardNormalArea(region.lower ?? -Infinity)
  );
}
