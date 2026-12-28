import { numericAnswer } from "@math-platform/practice-core";
import type { Field } from "./im3-questions";
export function checkFields(fields: Field[], answers: string[]) {
  if (answers.length !== fields.length || answers.some((a) => !a.trim())) return null;
  return fields.map(([, key], index) => {
    const value = answers[index];
    if (typeof key === "string") return value === key;
    // A student can write 12,500 with a comma for thousands.
    const plain = /^\s*[-−]?\d{1,3}(,\d{3})+(\.\d+)?\s*$/.test(value)
      ? value.replaceAll(",", "")
      : value;
    const n = numericAnswer(plain);
    return n !== undefined && Math.abs(n - key) < 1e-9;
  });
}
