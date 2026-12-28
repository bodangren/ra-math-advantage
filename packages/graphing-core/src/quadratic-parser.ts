export interface QuadraticCoefficients {
  a: number;
  b: number;
  c: number;
}

const NUMBER = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`;
const STANDARD_FORM = new RegExp(`^([+-]?${NUMBER}?)x\\^2(?:([+-]${NUMBER}?)x)?([+-]${NUMBER})?$`);

/** Read a coefficient. A missing number means one. */
function coefficient(text: string) {
  return /\d/.test(text) ? Number(text) : text === "-" ? -1 : 1;
}

/**
 * Parses a complete quadratic in standard form. A "y =" or "f(x) =" prefix is allowed.
 * @param {string} expression - Quadratic string (e.g., "2x^2+3x-1")
 * @returns {QuadraticCoefficients | null} - QuadraticCoefficients or null if not parseable
 */
export function parseQuadratic(expression: string): QuadraticCoefficients | null {
  const match = expression
    .replace(/\s/g, "")
    .replace(/^(?:y|[a-z]\(x\))=/i, "")
    .replaceAll("²", "^2")
    .replaceAll("−", "-")
    .match(STANDARD_FORM);
  if (!match) return null;
  const [, a, b, c] = match;
  return { a: coefficient(a), b: b ? coefficient(b) : 0, c: c ? Number(c) : 0 };
}
