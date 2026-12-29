import { numericAnswer } from "@math-platform/practice-core";
import type { Field } from "./im3-questions";

function readNumber(value: string) {
  // A student can write 12,500 with a comma for thousands.
  const plain = /^\s*[-−]?\d{1,3}(,\d{3})+(\.\d+)?\s*$/.test(value)
    ? value.replaceAll(",", "")
    : value;
  return numericAnswer(plain);
}

export function checkFields(fields: Field[], answers: string[]) {
  if (answers.length !== fields.length || answers.some((a) => !a.trim())) return null;
  return fields.map(([, key], index) => {
    const value = answers[index];
    if (typeof key === "string") return value === key;
    const n = readNumber(value);
    return n !== undefined && Math.abs(n - key) < 1e-9;
  });
}

/** The labels of the answers that are not a number or not an option. They are not evidence. */
export const unreadable = (fields: Field[], answers: string[]) =>
  fields
    .filter(([, key, options], i) =>
      typeof key === "string"
        ? !options?.includes(answers[i])
        : readNumber(answers[i]) === undefined,
    )
    .map(([label]) => label);
