import { normalizeMathInput } from "@math-platform/practice-core";
import { normalizePracticeValue as normalizeAnswer } from "../practice/contract";

/** Accept a dollar prefix and correctly grouped thousands. Keep the submitted text unchanged. */
export function parseAmount(response: string): number | undefined {
  const text = normalizeMathInput(response)
    .trim()
    .replace(/^([+-]?)[$＄]\s*/, "$1");
  if (!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?|\.\d+)$/.test(text)) return undefined;
  const value = Number(text.replaceAll(",", ""));
  return Number.isFinite(value) ? value : undefined;
}

// A rate in a payroll problem does not make the requested amount a percentage.
export function isPercentageQuestion(text = "") {
  return /\b(?:what percent(?:age)?|as a percentage|how many percentage points)\b/i.test(text);
}

/** Quiz keys use percentage points. A response of 25% means 25. */
export function parseQuizNumber(response: string, text?: string) {
  const percentage = isPercentageQuestion(text);
  if (/[$＄]/.test(response)) {
    // A price or a volume in the setup does not specify the unit of the requested result.
    const question =
      text
        ?.trim()
        .split(/[.?!]\s+/)
        .at(-1) ?? "";
    if (
      percentage ||
      /\b(?:how many (?!dollars?\b)|number of (?:whole )?orders\b|volume\b|coverage\b)/i.test(
        question,
      )
    )
      return undefined;
  }
  return parseAmount(percentage ? response.trim().replace(/[%％]$/, "") : response);
}

export function matchesNumericAnswer(
  expected: number,
  response: unknown,
  tolerance = 0.000001,
  text?: string,
): boolean {
  const value = typeof response === "string" ? parseQuizNumber(response, text) : response;
  return (
    typeof value === "number" && Number.isFinite(value) && Math.abs(value - expected) <= tolerance
  );
}

/** Compare quiz answers the same way for grading and class reports. */
export function isCorrectAnswer(expected: unknown, response: unknown, text?: string) {
  if (Array.isArray(expected))
    return (
      normalizeAnswer(expected) === normalizeAnswer(Array.isArray(response) ? response : [response])
    );
  if (typeof expected === "number")
    return matchesNumericAnswer(expected, response, undefined, text);
  return normalizeAnswer(expected) === normalizeAnswer(response);
}
