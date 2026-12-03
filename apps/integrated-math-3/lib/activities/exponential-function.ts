import { evaluateFunction } from "@math-platform/graphing-core/canvas-utils";
import { parseExpandedUnivariatePolynomial } from "./expanded-polynomial-answer";

const decimal = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`;
const fraction = String.raw`${decimal}(?:/${decimal})?`;
const coefficient = String.raw`(?:${fraction}|\(${fraction}\))`;
const basePattern = String.raw`(?:${decimal}|e|\([+-]?(?:${decimal}(?:[+\-/]${decimal})?|e)\))`;
const term = new RegExp(
  String.raw`^([+-]?)(?:((?:${coefficient}))\*|((?:${coefficient}))(?=[(e]))?(${basePattern})\^(?:\(([^()]*)\)|([a-z]))(?:\*(${coefficient}))?([+-]${fraction})?$`,
);
const grouped = new RegExp(
  String.raw`^([+-]?(?:${coefficient})?)\*?\((.+\^.+)\)([+-]${fraction})?$`,
);
const functionHead = /^(?:y|[a-z]\(([a-z])\))=/;
const decimalLiteral = (value: number) =>
  value.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 17 });

/** Read a scaled exponential and its constant vertical shift. */
export function parseExponentialFunction(input: unknown, variable = "x") {
  if (typeof input !== "string" || input.length > 160 || !/^[a-z]$/.test(variable)) return;
  const normalized = input
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/exp\(([^()]*)\)/g, "e^($1)")
    .replaceAll("{", "(")
    .replaceAll("}", ")");
  const head = normalized.match(functionHead);
  if (head?.[1] && head[1] !== variable) return;
  let body = normalized.slice(head?.[0].length ?? 0);
  let match = body.match(term);
  if (!match) {
    const wrap = body.match(grouped);
    if (wrap) {
      const [, prefix, power, shift = ""] = wrap;
      body =
        prefix === "-" || prefix === "+" || prefix === ""
          ? prefix + power + shift
          : prefix + "*" + power + shift;
      match = body.match(term);
    }
  }
  if (!match) return;
  const [, sign, explicitScale, implicitScale, baseText, group, bare, trailingScale, offset] =
    match;
  const exponent = group ?? bare;
  if (exponent.replaceAll(variable, "").match(/[a-z=]/)) return;
  const coefficients = parseExpandedUnivariatePolynomial(exponent);
  if (coefficients?.length !== 2) return;

  const [translation, slope] = coefficients;
  const base = evaluateFunction(baseText, 0);
  const scale =
    (sign === "-" ? -1 : 1) *
    evaluateFunction(explicitScale ?? implicitScale ?? "1", 0) *
    evaluateFunction(trailingScale ?? "1", 0) *
    base ** translation;
  const growth = base ** slope;
  const shift = evaluateFunction(offset ?? "0", 0);
  if (
    base <= 0 ||
    growth <= 0 ||
    growth === 1 ||
    scale === 0 ||
    ![base, scale, growth, shift].every(Number.isFinite)
  ) {
    return;
  }
  return {
    scale,
    growth,
    shift,
    expression: `${decimalLiteral(scale)}*${decimalLiteral(growth)}^x+(${decimalLiteral(shift)})`,
    evaluate: (x: number) => scale * growth ** x + shift,
  };
}

/** Compare the multiplier, growth factor, and vertical shift of two exponential rules. */
export function matchesExponentialFunction(
  input: unknown,
  target: string,
  variable = "x",
): boolean {
  const actual = parseExponentialFunction(input, variable);
  const expected = parseExponentialFunction(target, variable);
  if (!actual || !expected) return false;
  return (["scale", "growth", "shift"] as const).every(
    (key) =>
      Math.abs(actual[key] - expected[key]) <=
      1e-12 * Math.max(Math.abs(actual[key]), Math.abs(expected[key])),
  );
}
