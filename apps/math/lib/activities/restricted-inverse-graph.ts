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

export type DomainRay = {
  bounds: ClosedGraphBounds;
  endpoint: number;
  closed: boolean;
};

/** Parse an interval or inequality that describes a domain ray. */
export function parseDomainRay(input: unknown, variable = "x"): DomainRay | undefined {
  if (typeof input !== "string" || input.length > 80 || !/^[a-z]$/.test(variable)) return;
  // Do not join separate numbers, words or comparison signs when removing spaces.
  if (/[\d.a-z]\s+[\d.a-z]|[<>]\s+=/i.test(input)) return;
  const normalized = input
    .replace(/[−–]/g, "-")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/∞/g, "infinity")
    .replace(/\s+/g, "")
    .toLowerCase()
    .replace(/\binf\b/g, "infinity");
  const range = (edge: string, right: boolean, closed: boolean): DomainRay | undefined => {
    const endpoint = Number(edge);
    if (!Number.isFinite(endpoint)) return;
    return {
      endpoint,
      closed,
      bounds: right ? [endpoint, Infinity] : [-Infinity, endpoint],
    };
  };
  const variableMatch = normalized.match(new RegExp(`^${variable}(>=|<=|>|<)(${finiteNumber})$`));
  if (variableMatch)
    return range(variableMatch[2], variableMatch[1].startsWith(">"), variableMatch[1].length === 2);
  const endpointMatch = normalized.match(new RegExp(`^(${finiteNumber})(>=|<=|>|<)${variable}$`));
  if (endpointMatch)
    return range(endpointMatch[1], endpointMatch[2].startsWith("<"), endpointMatch[2].length === 2);
  const lower = normalized.match(new RegExp(`^(\\[|\\()(${finiteNumber}),\\+?infinity\\)$`));
  if (lower) return range(lower[2], true, lower[1] === "[");
  const upper = normalized.match(new RegExp(`^\\(-infinity,(${finiteNumber})(\\]|\\))$`));
  if (upper) return range(upper[1], false, upper[2] === "]");
}

/** Parse a domain ray with a closed finite endpoint. */
export function parseClosedDomainRay(
  input: unknown,
  variable = "x",
): ClosedGraphBounds | undefined {
  const ray = parseDomainRay(input, variable);
  return ray?.closed ? ray.bounds : undefined;
}
