export function readPopulationList(text: unknown): number[] | undefined {
  if (typeof text !== "string" || !text.trim() || text.length > 800) return undefined;
  const tokens = text.trim().split(/[\s,]+/);
  if (tokens.length > 50 || tokens.some((token) => !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(token))) {
    return undefined;
  }
  const values = tokens.map(Number);
  return values.every(Number.isFinite) ? values : undefined;
}

export function calculatePopulationStatistics(values: number[]) {
  const size = values.length;
  const mean = values.reduce((sum, value) => sum + value, 0) / size;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / size;
  return { size, mean, deviation: Math.sqrt(variance) };
}

export function matchesPopulationList(response: unknown, expected: unknown): boolean {
  const actual = readPopulationList(response)?.sort((first, second) => first - second);
  const key = readPopulationList(expected)?.sort((first, second) => first - second);
  return Boolean(
    actual &&
    key &&
    actual.length === key.length &&
    actual.every((value, index) => value === key[index]),
  );
}

export type PopulationStatisticsList = { id: string; label: string };
