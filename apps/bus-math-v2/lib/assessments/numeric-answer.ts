/** Accept a dollar prefix and correctly grouped thousands. Keep the submitted text unchanged. */
export function matchesNumericAnswer(
  expected: number,
  response: unknown,
  tolerance = 0.000001,
): boolean {
  let value: number;
  if (typeof response === "number") {
    value = response;
  } else if (typeof response === "string") {
    const text = response.trim().replace(/^([+-]?)\$\s*/, "$1");
    if (!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?|\.\d+)$/.test(text)) return false;
    value = Number(text.replaceAll(",", ""));
  } else {
    return false;
  }
  return Number.isFinite(value) && Math.abs(value - expected) <= tolerance;
}
