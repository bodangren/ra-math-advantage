import type { RadicalVariable } from "./radical-function";

/** A graph interval with closed finite endpoints and optional infinite endpoints. */
export type ClosedGraphBounds = readonly [lower: number, upper: number];

/** A normalized inverse branch that the graph evaluator can read safely. */
export type RestrictedInverseExpression = { expression: string };

const finiteNumber = "[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)";
const unsignedNumber = "(?:\\d+(?:\\.\\d*)?|\\.\\d+)";

function stripOuterParentheses(value: string): string {
  let result = value;
  while (result.startsWith("(") && result.endsWith(")")) {
    let depth = 0;
    let enclosesAll = true;
    for (let index = 0; index < result.length; index += 1) {
      if (result[index] === "(") depth += 1;
      if (result[index] === ")") depth -= 1;
      if (depth === 0 && index < result.length - 1) {
        enclosesAll = false;
        break;
      }
      if (depth < 0) return result;
    }
    if (!enclosesAll || depth !== 0) return result;
    result = result.slice(1, -1).trim();
  }
  return result;
}

/**
 * Parse a signed square root of a linear radicand, with an optional translation.
 * The grammar accepts one branch per input and never evaluates user text.
 */
export function parseRestrictedInverseExpression(
  input: unknown,
): RestrictedInverseExpression | undefined {
  if (typeof input !== "string" || input.length > 120 || input.trim() === "") return undefined;
  const normalized = stripOuterParentheses(
    input
      .replace(/[−–]/g, "-")
      .replace(/＋/g, "+")
      .replace(/√/g, "sqrt")
      .trim()
      .replace(/\s+/g, " "),
  );
  const compact = normalized.replace(/\s+/g, "");
  const root = `sqrt\\(x(?:/(${finiteNumber})|([+-])(${unsignedNumber}))?\\)`;
  const wrappedRoot = new RegExp(`\\(((${root}))\\)`, "g");
  const expression = compact.replace(wrappedRoot, "$2");
  const extraRadicandParentheses = new RegExp(
    `sqrt\\(\\((x(?:/(${finiteNumber})|([+-])(${unsignedNumber}))?)\\)\\)`,
  );
  const canonicalInput = expression.replace(extraRadicandParentheses, "sqrt($1)");
  const match = canonicalInput.match(new RegExp(`^(?:(${finiteNumber})([+-]))?([+-])?(${root})$`));
  if (!match) return undefined;

  const offset = match[1] === undefined ? undefined : Number(match[1]);
  const offsetSign = match[2];
  const radicalSign = match[3] === "-" ? "-" : "";
  const rootMatch = match[4].match(new RegExp(`^${root}$`));
  if (!rootMatch || (offset !== undefined && !Number.isFinite(offset))) return undefined;

  const denominator = rootMatch[1] === undefined ? undefined : Number(rootMatch[1]);
  const shift = rootMatch[3] === undefined ? undefined : Number(rootMatch[3]);
  if (
    (denominator !== undefined && (!Number.isFinite(denominator) || denominator === 0)) ||
    (shift !== undefined && !Number.isFinite(shift))
  ) {
    return undefined;
  }

  const radicand =
    denominator !== undefined
      ? `x/${denominator}`
      : shift !== undefined
        ? `x${rootMatch[2]}${shift}`
        : "x";
  const translated = offset === undefined ? "" : `${offset}${offsetSign}`;
  return { expression: `${translated}${radicalSign}sqrt(${radicand})` };
}

/**
 * Parse a closed domain ray in inequality or interval notation.
 * Infinite endpoints map to JavaScript infinities for the graph bounds.
 */
export function parseClosedDomainRay(
  input: unknown,
  variable: RadicalVariable = "x",
): ClosedGraphBounds | undefined {
  if (typeof input !== "string" || input.length > 80 || input.trim() === "") return undefined;
  const value = input
    .replace(/[−–]/g, "-")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/∞/g, "infinity")
    .replace(/\s+/g, "")
    .toLowerCase();
  const atLeast = value.match(new RegExp(`^${variable}>=(${finiteNumber})$`));
  if (atLeast) {
    const lower = Number(atLeast[1]);
    return Number.isFinite(lower) ? [lower, Infinity] : undefined;
  }
  const atMost = value.match(new RegExp(`^${variable}<=(${finiteNumber})$`));
  if (atMost) {
    const upper = Number(atMost[1]);
    return Number.isFinite(upper) ? [-Infinity, upper] : undefined;
  }
  const rightRay = value.match(new RegExp(`^\\[(${finiteNumber}),\\+?infinity\\)$`));
  if (rightRay) {
    const lower = Number(rightRay[1]);
    return Number.isFinite(lower) ? [lower, Infinity] : undefined;
  }
  const leftRay = value.match(new RegExp(`^\\(-infinity,(${finiteNumber})\\]$`));
  if (leftRay) {
    const upper = Number(leftRay[1]);
    return Number.isFinite(upper) ? [-Infinity, upper] : undefined;
  }
  return undefined;
}
