import { normalizeMathInput } from "@math-platform/practice-core";
import { normalizePracticeValue as normalizeAnswer } from "../practice/contract";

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
    const text = normalizeMathInput(response)
      .trim()
      .replace(/^([+-]?)[$＄]\s*/, "$1");
    if (!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?|\.\d+)$/.test(text)) return false;
    value = Number(text.replaceAll(",", ""));
  } else {
    return false;
  }
  return Number.isFinite(value) && Math.abs(value - expected) <= tolerance;
}

/** Compare quiz answers the same way for grading and class reports. */
export function isCorrectAnswer(expected: unknown, response: unknown) {
  if (Array.isArray(expected))
    return (
      normalizeAnswer(expected) === normalizeAnswer(Array.isArray(response) ? response : [response])
    );
  if (typeof expected === "number") return matchesNumericAnswer(expected, response);
  return normalizeAnswer(expected) === normalizeAnswer(response);
}
