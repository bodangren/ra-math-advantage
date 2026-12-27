import { parseExpandedUnivariatePolynomial } from "./expanded-polynomial-answer";

type Root = "sqrt" | "cbrt";
export type RadicalVariable = "x" | "d" | "t" | "b" | "n" | "v";

const decimal = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`;
const fraction = `${decimal}(?:/${decimal})?`;
const coefficient = `(?:${fraction}|\\(${fraction}\\))`;
const beforeRoot = new RegExp(`^(?:([+-]?${fraction})(?=[+-]))?([+-]?)(${coefficient})?\\*?$`);
const afterRoot = new RegExp(`^(?:/(${decimal}))?([+-]${fraction})?$`);
const functionHead = /^(?:y|[a-z]\(([a-z])\))=/;

function quotient(value: string): number {
  const [numerator, denominator = "1"] = value.replace(/[()]/g, "").split("/");
  return Number(numerator) / Number(denominator);
}

/** Parse a scaled and shifted square root or cube root in one variable. */
export function parseRadicalFunction(input: unknown, variable: RadicalVariable = "x") {
  if (typeof input !== "string" || input.length > 160) return;
  const normalized = input
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/√/g, "sqrt")
    .replace(/∛/g, "cbrt")
    .replace(/²/g, "^2");
  const head = normalized.match(functionHead);
  if (head?.[1] && head[1] !== variable) return;
  const expression = normalized.slice(head?.[0].length ?? 0);
  const match = expression.match(/^([^a-z]*)(sqrt|cbrt)\(([^()]*)\)([^a-z]*)$/);
  if (!match) return;
  const [, prefix, root, radicand, suffix] = match;
  const prefixParts = prefix.match(beforeRoot);
  const suffixParts = suffix.match(afterRoot);
  if (!prefixParts || !suffixParts || (prefixParts[1] && suffixParts[2])) return;
  if (radicand.replaceAll(variable, "").match(/[a-z=]/)) return;
  const [constant, linear = 0, quadratic = 0, ...rest] =
    parseExpandedUnivariatePolynomial(radicand) ?? [];
  if (constant === undefined || (!linear && !quadratic) || rest.length) return;
  // The quadratic model used in this lesson has a radicand that is positive everywhere.
  if (root === "sqrt" && quadratic && (linear || quadratic < 0 || constant <= 0)) return;
  const sign = prefixParts[2] === "-" ? -1 : 1;
  const scale = (sign * quotient(prefixParts[3] ?? "1")) / Number(suffixParts[1] ?? 1);
  const shift = quotient(prefixParts[1] ?? suffixParts[2] ?? "0");
  if (!Number.isFinite(scale) || !scale || !Number.isFinite(shift)) return;

  const endpoint = -constant / linear || 0;
  const hasEndpoint = root === "sqrt" && !quadratic;
  const bounds: readonly [number, number] = !hasEndpoint
    ? [-Infinity, Infinity]
    : linear > 0
      ? [endpoint, Infinity]
      : [-Infinity, endpoint];
  // Use the factored form so the radicand is exactly zero at the displayed endpoint.
  const graphRadicand = hasEndpoint
    ? `${linear}*(x-(${endpoint}))`
    : `${quadratic}*x^2+(${linear})*x+(${constant})`;
  const evaluate = (x: number) => {
    const value = hasEndpoint ? linear * (x - endpoint) : (quadratic * x + linear) * x + constant;
    return scale * (root === "sqrt" ? Math.sqrt(value) : Math.cbrt(value)) + shift;
  };

  return {
    root: root as Root,
    scale,
    shift,
    coefficients: [constant, linear, quadratic],
    expression: `${scale}*${root}(${graphRadicand})+(${shift})`,
    bounds,
    evaluate,
  };
}

/** Compare radical models after moving the scale factor inside the radical. */
export function matchesRadicalFunction(
  input: unknown,
  target: string,
  variable: RadicalVariable = "x",
): boolean {
  const actual = parseRadicalFunction(input, variable);
  const expected = parseRadicalFunction(target, variable);
  if (!actual || !expected || actual.root !== expected.root || actual.shift !== expected.shift)
    return false;
  if (actual.root === "sqrt" && Math.sign(actual.scale) !== Math.sign(expected.scale)) return false;
  const index = actual.root === "sqrt" ? 2 : 3;
  return actual.coefficients.every((value, i) => {
    const a = value * actual.scale ** index;
    const b = expected.coefficients[i] * expected.scale ** index;
    return Number.isFinite(a) && Math.abs(a - b) <= 1e-10 * Math.max(Math.abs(a), Math.abs(b));
  });
}
