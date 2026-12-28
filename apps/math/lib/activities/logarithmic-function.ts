import { logNotation } from "./practice-step-form";

export type LogarithmicFunction = {
  coefficient: number;
  base: number;
  /** The horizontal shift h in x - h. */
  shift: number;
  /** The vertical offset k. */
  offset: number;
  asymptote: number;
  domain: readonly [number, number];
  /** A safe expression for the graphing core. */
  expression: string;
  evaluate: (x: number) => number;
};

const decimal = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`;
const number = String.raw`[+-]?${decimal}(?:/${decimal})?`;
const numeric = String.raw`(?:${number}|\(${number}\))`;

function readNumber(input: string): number | undefined {
  const text = input.replace(/[()]/g, "");
  const parts = text.split("/");
  if (parts.length > 2) return;
  const numerator = Number(parts[0]);
  const denominator = Number(parts[1] ?? 1);
  const value = numerator / denominator;
  return Number.isFinite(value) ? value : undefined;
}

/** Parse a scaled and shifted logarithm without evaluating user-supplied text. */
export function parseLogarithmicFunction(
  input: unknown,
  variable = "x",
  readForms = true,
): LogarithmicFunction | undefined {
  if (typeof input !== "string" || input.length > 160 || !/^[a-z]$/.test(variable)) return;
  const normalized = (readForms ? logNotation(input) : input)
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[＋]/g, "+")
    .replace(/[×·⋅]/g, "*");
  const head = normalized.match(/^(?:y|([a-z])\(([a-z])\))=/);
  if (head?.[1] && head[2] !== variable) return;
  const rule = normalized.slice(head?.[0].length ?? 0);
  const body = readForms
    ? rule
        // Read ln(x)/ln(2) or log(x)/log(2) as log_2(x).
        .replace(new RegExp(`(log|ln)\\(([^()]+)\\)/\\1\\((${number})\\)`), "log_($3)($2)")
        // Read 3+log_5(x) as log_5(x)+3.
        .replace(
          new RegExp(`^([+-]?)(${decimal}(?:/${decimal})?)([+-][^a-z]*log.*\\))$`),
          (_, sign: string, offset: string, log: string) => log + (sign || "+") + offset,
        )
    : rule;
  const match = body.match(
    new RegExp(
      `^([+-]?(?:${numeric})?\\*?)(?:log(?:_(${numeric}))?)\\(${variable}(?:([+-])(${numeric}))?\\)([+-]${numeric})?$`,
    ),
  );
  if (!match) return;
  const [, coefficientText = "", baseText, innerSign, innerText, offsetText = ""] = match;
  const coefficientClean = coefficientText.replace(/\*$/, "");
  if (coefficientText.endsWith("*") && ["", "+", "-"].includes(coefficientClean)) return;
  const coefficient =
    coefficientClean === "" || coefficientClean === "+"
      ? 1
      : coefficientClean === "-"
        ? -1
        : readNumber(coefficientClean);
  const base = baseText === undefined ? 10 : readNumber(baseText);
  const inner = innerText === undefined ? 0 : readNumber(innerText);
  const rawShift = inner === undefined ? undefined : innerSign === "-" ? inner : -inner;
  const shift = rawShift === 0 ? 0 : rawShift;
  const offset = offsetText === "" ? 0 : readNumber(offsetText);
  if (
    coefficient === undefined ||
    base === undefined ||
    shift === undefined ||
    offset === undefined ||
    ![coefficient, base, shift, offset].every(Number.isFinite) ||
    coefficient === 0 ||
    base <= 0 ||
    base === 1
  )
    return;

  const expression = `${coefficient}*(ln(x-(${shift}))/ln(${base}))+(${offset})`;
  return {
    coefficient,
    base,
    shift,
    offset,
    asymptote: shift,
    domain: [shift, Infinity],
    expression,
    evaluate: (x: number) =>
      x > shift ? coefficient * (Math.log(x - shift) / Math.log(base)) + offset : Number.NaN,
  };
}

/** Compare log rules on the same scale after a change of base. An earlier rubric had no readForms. */
export function matchesLogarithmicFunction(
  input: unknown,
  target: string,
  variable = "x",
  readForms = true,
): boolean {
  const actual = parseLogarithmicFunction(input, variable, readForms);
  const expected = parseLogarithmicFunction(target, variable);
  if (!actual || !expected) return false;
  const actualScale = actual.coefficient / Math.log(actual.base);
  const expectedScale = expected.coefficient / Math.log(expected.base);
  return (
    Math.sign(actualScale) === Math.sign(expectedScale) &&
    Math.abs(actualScale - expectedScale) <=
      1e-12 * Math.max(Math.abs(actualScale), Math.abs(expectedScale)) &&
    actual.shift === expected.shift &&
    actual.offset === expected.offset
  );
}

/** Sample a parsed logarithm at evenly spaced x coordinates. */
export function sampleLogarithmicFunction(
  fn: LogarithmicFunction,
  min: number,
  max: number,
  count: number,
): { x: number; y: number }[] {
  if (
    ![min, max, count].every(Number.isFinite) ||
    max <= min ||
    !Number.isInteger(count) ||
    count < 2 ||
    count > 10000
  )
    return [];
  return Array.from({ length: count }, (_, index) => {
    const x = min + ((max - min) * index) / (count - 1);
    return { x, y: fn.evaluate(x) };
  });
}
