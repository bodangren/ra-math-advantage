import { numericAnswer } from "@math-platform/practice-core";
import type { Field } from "./im3-questions";
export function checkFields(fields: Field[], answers: string[]) {
  if (answers.length !== fields.length || answers.some((a) => !a.trim())) return null;
  return fields.map(([, key], index) => {
    const value = answers[index];
    if (typeof key === "string") return value === key;
    const n = numericAnswer(value);
    return n !== undefined && Math.abs(n - key) < 1e-9;
  });
}
