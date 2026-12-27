import { normalizeMathInput } from "@math-platform/practice-core";

// These questions use integer answers. Check the digits before Number can round them.
export function parseIntegerAnswer(rawAnswer: unknown): number | null {
  if (typeof rawAnswer !== "string") return null;
  const text = normalizeMathInput(rawAnswer).trim();
  if (!/^[+-]?(?:\d+(?:\.0*)?|\.0+)$/.test(text)) return null;
  const value = Number(text);
  return Number.isSafeInteger(value) ? value : null;
}
