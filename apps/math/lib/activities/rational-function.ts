import { parseExpandedUnivariatePolynomial } from "./expanded-polynomial-answer";

export type ParsedRationalFunction = {
  expression: string;
  variable: string;
  excludedInputs: number[];
  evaluate: (input: number) => number;
};

const MAX_LENGTH = 512;
const MAX_COEFFICIENT = 1_000_000_000;
const MAX_DEGREE = 4;
const MAX_COMBINED_DEGREE = MAX_DEGREE + 1;
const EPSILON = 1e-9;

type ParsedParts = { numerator: number[]; denominator: number[]; excludedInputs: number[] };

function normalizeInput(raw: unknown, variable: string): string | undefined {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > MAX_LENGTH) return;
  if (!/^[A-Za-z]$/.test(variable)) return;
  let source = raw
    .trim()
    .replace(/[−–]/g, "-")
    .replace(/[×·⋅]/g, "*")
    .replace(/[²³]/g, (power) => (power === "²" ? "^2" : "^3"));
  const definition = source.match(/^([A-Za-z])\(([A-Za-z])\)\s*=/);
  if (definition) {
    if (definition[2] !== variable || definition[1] === variable) return;
    source = source.slice(definition[0].length);
  } else if (source.includes("=")) {
    const equalIndex = source.indexOf("=");
    if (equalIndex !== source.lastIndexOf("=")) return;
    const outputName = source.slice(0, equalIndex).trim();
    if (!/^[A-Za-z]$/.test(outputName) || outputName === variable) return;
    source = source.slice(equalIndex + 1);
  }
  source = source.trimStart();
  if (!source || source.includes("=")) return;
  const identifiers = source.match(/[A-Za-z]+/g) ?? [];
  if (identifiers.some((identifier) => identifier !== variable)) return;
  return source.replace(new RegExp(`(^|[^A-Za-z])${variable}(?=$|[^A-Za-z])`, "g"), "$1x");
}

// The general polynomial parser also accepts equations set equal to zero.
// An asymptote or a reduced line must give the output at x.
export function rationalLineExpression(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw.length > MAX_LENGTH) return;
  if (raw.includes("=") && !/^\s*(?:[yY]|[a-zA-Z]\(x\))\s*=/.test(raw)) return;
  return normalizeInput(raw, "x");
}

function splitSum(source: string): string[] | undefined {
  const terms: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < source.length; index += 1) {
    if (source[index] === "(") depth += 1;
    else if (source[index] === ")") {
      depth -= 1;
      if (depth < 0) return;
    } else if ((source[index] === "+" || source[index] === "-") && depth === 0 && index > start) {
      terms.push(source.slice(start, index));
      start = index;
    }
  }
  if (depth !== 0) return;
  terms.push(source.slice(start));
  if (terms.some((term) => !term || term === "+" || term === "-")) return;
  return terms;
}

function checkedPolynomial(source: string): number[] | undefined {
  const coefficients = parseExpandedUnivariatePolynomial(source);
  if (!coefficients || coefficients.length > MAX_DEGREE + 1) return;
  if (
    coefficients.some(
      (coefficient) => !Number.isFinite(coefficient) || Math.abs(coefficient) > MAX_COEFFICIENT,
    )
  )
    return;
  return coefficients;
}

function multiply(left: number[], right: number[]): number[] | undefined {
  if (left.length + right.length - 2 > MAX_COMBINED_DEGREE) return;
  const result = Array.from({ length: left.length + right.length - 1 }, () => 0);
  left.forEach((coefficient, leftDegree) => {
    right.forEach((other, rightDegree) => {
      result[leftDegree + rightDegree] += coefficient * other;
    });
  });
  if (
    result.some(
      (coefficient) => !Number.isFinite(coefficient) || Math.abs(coefficient) > MAX_COEFFICIENT,
    )
  )
    return;
  return result;
}

function parseNumerator(source: string): number[] | undefined {
  let sign = 1;
  if (source.startsWith("-")) {
    sign = -1;
    source = source.slice(1);
  } else if (source.startsWith("+")) {
    source = source.slice(1);
  }
  const square = source.match(/^\(([^()]*)\)\^2$/);
  if (square) {
    const linear = checkedPolynomial(square[1]);
    if (!linear || linear.length !== 2 || linear[0] === 0) return;
    const result = multiply(linear, linear);
    return result ? scale(result, sign) : undefined;
  }
  const grouped = source.match(/^\(([^()]*)\)$/);
  if (grouped) {
    const result = checkedPolynomial(grouped[1]);
    return result ? scale(result, sign) : undefined;
  }
  if (/[()]/.test(source)) return;
  const result = checkedPolynomial(source);
  return result ? scale(result, sign) : undefined;
}

function topLevelSlash(source: string): number | undefined {
  let depth = 0;
  let found: number | undefined;
  for (let index = 0; index < source.length; index += 1) {
    if (source[index] === "(") depth += 1;
    else if (source[index] === ")") depth -= 1;
    else if (source[index] === "/" && depth === 0) {
      if (found !== undefined) return;
      found = index;
    }
  }
  return depth === 0 ? found : undefined;
}

function parseRationalTerm(
  source: string,
): { numerator: number[]; denominator: number[] } | undefined {
  const slash = topLevelSlash(source);
  if (slash === undefined || slash === 0 || slash === source.length - 1) return;
  const numeratorSource = source.slice(0, slash);
  const denominatorSource = source.slice(slash + 1);
  const numerator = parseNumerator(numeratorSource);
  const denominatorText = denominatorSource.match(/^\(([^()]*)\)$/)?.[1] ?? denominatorSource;
  const denominator = checkedPolynomial(denominatorText);
  if (!numerator || !denominator || denominator.length !== 2 || denominator[1] === 0) return;
  return { numerator, denominator };
}

function add(left: number[], right: number[]): number[] {
  const result = Array.from(
    { length: Math.max(left.length, right.length) },
    (_, index) => (left[index] ?? 0) + (right[index] ?? 0),
  );
  while (result.length > 1 && Math.abs(result.at(-1) ?? 0) < EPSILON) result.pop();
  return result;
}

function scale(values: number[], multiplier: number): number[] {
  return values.map((value) => value * multiplier);
}

function reduceAtRoot(numerator: number[], root: number): number[] | undefined {
  if (numerator.length < 2) return;
  const quotient = Array.from({ length: numerator.length - 1 }, () => 0);
  quotient[quotient.length - 1] = numerator[numerator.length - 1];
  for (let degree = quotient.length - 1; degree > 0; degree -= 1)
    quotient[degree - 1] = numerator[degree] + root * quotient[degree];
  const remainder = numerator[0] + root * quotient[0];
  const scaleValue = Math.max(1, ...numerator.map(Math.abs));
  if (Math.abs(remainder) > EPSILON * scaleValue) return;
  while (quotient.length > 1 && Math.abs(quotient.at(-1) ?? 0) < EPSILON) quotient.pop();
  return quotient;
}

function formatNumber(value: number): string {
  if (value === 0) return "0";
  const precise = value.toPrecision(15);
  const [mantissa, exponentText] = precise.split("e");
  if (exponentText === undefined)
    return mantissa.includes(".") ? mantissa.replace(/0+$/, "").replace(/\.$/, "") : mantissa;
  const exponent = Number(exponentText);
  const negative = mantissa.startsWith("-");
  const unsigned = negative ? mantissa.slice(1) : mantissa;
  const [whole, fractional = ""] = unsigned.split(".");
  const digits = whole + fractional;
  const decimalPosition = whole.length + exponent;
  const expanded =
    decimalPosition <= 0
      ? `0.${"0".repeat(-decimalPosition)}${digits}`
      : decimalPosition >= digits.length
        ? `${digits}${"0".repeat(decimalPosition - digits.length)}`
        : `${digits.slice(0, decimalPosition)}.${digits.slice(decimalPosition)}`;
  const trimmed = expanded.includes(".")
    ? expanded.replace(/0+$/, "").replace(/\.$/, "")
    : expanded;
  return `${negative ? "-" : ""}${trimmed}`;
}

function formatPolynomial(coefficients: number[], variable: string): string {
  const terms: string[] = [];
  for (let degree = coefficients.length - 1; degree >= 0; degree -= 1) {
    const coefficient = coefficients[degree] ?? 0;
    if (coefficient === 0) continue;
    const sign = coefficient < 0 ? "-" : "+";
    const magnitude = Math.abs(coefficient);
    const variablePart = degree === 0 ? "" : `${variable}${degree === 1 ? "" : `^${degree}`}`;
    const coefficientPart =
      degree > 0 && Math.abs(magnitude - 1) < EPSILON ? "" : formatNumber(magnitude);
    const term = `${coefficientPart}${variablePart}` || "1";
    terms.push(terms.length === 0 ? `${coefficient < 0 ? "-" : ""}${term}` : `${sign}${term}`);
  }
  return terms.join("") || "0";
}

function parseParts(raw: unknown, variable: string): ParsedParts | undefined {
  const source = normalizeInput(raw, variable);
  if (!source) return;
  const terms = splitSum(source);
  if (!terms) return;
  let offset = [0];
  let rational: { numerator: number[]; denominator: number[] } | undefined;
  for (const term of terms) {
    if (term.includes("/")) {
      if (rational) return;
      rational = parseRationalTerm(term);
      if (!rational) return;
    } else {
      if (/[()]/.test(term)) return;
      const polynomial = checkedPolynomial(term);
      if (!polynomial) return;
      offset = add(offset, polynomial);
    }
  }
  if (!rational) return { numerator: offset, denominator: [1], excludedInputs: [] };
  const [constant, slope] = rational.denominator;
  const rawRoot = -constant / slope;
  const root = Object.is(rawRoot, -0) ? 0 : rawRoot;
  if (!Number.isFinite(root) || Math.abs(root) > MAX_COEFFICIENT) return;
  const offsetTimesDenominator = multiply(offset, rational.denominator);
  if (!offsetTimesDenominator) return;
  let numerator = add(rational.numerator, offsetTimesDenominator);
  let denominator = rational.denominator;

  // Normalize the linear denominator to x - root.
  numerator = scale(numerator, 1 / slope);
  denominator = [root === 0 ? 0 : -root, 1];

  const quotient = reduceAtRoot(numerator, root);
  if (quotient) {
    numerator = quotient;
    denominator = [1];
  }
  return { numerator, denominator, excludedInputs: [root] };
}

function canonicalExpression(parts: ParsedParts, variable: string): string {
  const numerator = formatPolynomial(parts.numerator, variable);
  if (parts.denominator.length === 1) return numerator;
  const denominator = formatPolynomial(parts.denominator, variable);
  return `(${numerator})/(${denominator})`;
}

/** Parse a bounded rational rule with one linear denominator and an optional polynomial offset. */
export function parseRationalFunction(
  raw: unknown,
  variable = "x",
): ParsedRationalFunction | undefined {
  const parts = parseParts(raw, variable);
  if (!parts) return;
  const expression = canonicalExpression(parts, "x");
  const evaluate = (input: number) => {
    if (!Number.isFinite(input)) return Number.NaN;
    if (parts.excludedInputs.some((excluded) => Math.abs(input - excluded) < EPSILON))
      return Number.NaN;
    const numerator = parts.numerator.reduceRight(
      (value, coefficient) => value * input + coefficient,
      0,
    );
    const denominator = parts.denominator.reduceRight(
      (value, coefficient) => value * input + coefficient,
      0,
    );
    const result = numerator / denominator;
    return Number.isFinite(result) ? result : Number.NaN;
  };
  return { expression, variable, excludedInputs: parts.excludedInputs, evaluate };
}

/** Compare equivalent rational rules and preserve each rule's original excluded input. */
export function matchesRationalFunction(raw: unknown, expected: string, variable = "x"): boolean {
  const actualParts = parseParts(raw, variable);
  const targetParts = parseParts(expected, variable);
  if (!actualParts || !targetParts) return false;
  const actual = canonicalExpression(actualParts, "x");
  const target = canonicalExpression(targetParts, "x");
  return (
    actual === target &&
    actualParts.excludedInputs.length === targetParts.excludedInputs.length &&
    actualParts.excludedInputs.every(
      (value, index) => Math.abs(value - targetParts.excludedInputs[index]) < EPSILON,
    )
  );
}
