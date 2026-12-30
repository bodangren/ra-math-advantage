type Fraction = { numerator: bigint; denominator: bigint };

const decimal = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`;
const coefficientPrefix = new RegExp(`^(${decimal})(?:/(${decimal}))?`);
const trailingDivisor = new RegExp(`/(${decimal})$`);
// The original reader also removed parentheses next to digits. Replay saved marks only.
const earlierFraction = new RegExp(`(^|[+-])\\((${decimal}/${decimal})\\)`, "g");
const parenthesizedFraction = new RegExp(`(^|[+-])\\((${decimal}/${decimal})\\)(?![\\d.^(])`, "g");
const superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹";

function decimalFraction(text: string): Fraction {
  const [whole, fractional = ""] = text.split(".");
  return {
    numerator: BigInt(whole + fractional),
    denominator: BigInt("1" + "0".repeat(fractional.length)),
  };
}

/** Remove parentheses that only hold one term, or the whole expression. Do not expand. */
function withoutRedundantParentheses(text: string) {
  let result = text;
  if (/^\([^()]*\)$/.test(result)) result = result.slice(1, -1);
  // 6(v) and x*(15) are products of one number and one letter.
  result = result
    .replace(/(?<=\d)\*?\(([A-Za-z](?:\^\d+)?)\)/g, "$1")
    .replace(/\(([A-Za-z])\)(?=\^)/g, "$1")
    // Combine the two signs in a+(-b) and a-(-b).
    .replace(/([+-])\(([+-]?)([^()+-]+)\)(?![\^A-Za-z\d.(*/])/g, (_, sign, inner, term) =>
      (sign === "-") !== (inner === "-") ? "-" + term : "+" + term,
    )
    .replace(/([+-])\(([+-])(\d+(?:\.\d+)?(?:\/\d+)?)\)(?=[A-Za-z])/g, (_, sign, inner, number) =>
      (sign === "-") !== (inner === "-") ? "-" + number : "+" + number,
    )
    .replace(/^\(([^()+-]+)\)(?=[+-])/, "$1")
    .replace(/\+-/g, "-");
  // Write the one number of a term first: n*4 is 4n.
  return result.replace(/(^|[+-])([A-Za-z](?:\^\d+)?)\*(\d+(?:\.\d+)?)(?=$|[+-])/g, "$1$3$2");
}

function readTerms(raw: string, authored = false, earlier = false): Map<string, Fraction> | null {
  if (!raw || raw.length > 512 || /[\d.]\s+[\d.]/.test(raw) || /[⁰¹²³⁴⁵⁶⁷⁸⁹]\s*\d/.test(raw))
    return null;
  const text = raw
    .replace(/\s+/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·⋅]/g, "*")
    .replace(
      /[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,
      (digits) => "^" + Array.from(digits, (digit) => superscripts.indexOf(digit)).join(""),
    )
    .replace(earlier ? earlierFraction : parenthesizedFraction, "$1$2");
  const expression = authored || earlier ? text : withoutRedundantParentheses(text);
  const terms = expression.match(/[+-]?[^+-]+/g);
  if (!terms || terms.join("") !== expression) return null;

  const result = new Map<string, Fraction>();
  for (const signedTerm of terms) {
    const negative = signedTerm.startsWith("-");
    let rest = signedTerm.replace(/^[+-]/, "");
    const prefix = rest.match(coefficientPrefix);
    if (prefix) rest = rest.slice(prefix[0].length);
    const suffix = rest.match(trailingDivisor);
    if (suffix && prefix?.[2]) return null;
    if (suffix) rest = rest.slice(0, -suffix[0].length);
    if (!rest && !prefix) return null;
    if (prefix && rest.startsWith("*")) {
      rest = rest.slice(1);
      if (!rest) return null;
    }

    const factors = new Map<string, string>();
    while (rest) {
      const factor = rest.match(/^([A-Za-z])(?:\^(\d+))?/);
      if (!factor || factors.has(factor[1])) return null;
      const power = (factor[2] ?? "1").replace(/^0+(?=\d)/, "");
      factors.set(factor[1], power);
      rest = rest.slice(factor[0].length);
      if (rest.startsWith("*")) {
        rest = rest.slice(1);
        if (!rest) return null;
      }
    }
    const key = Array.from(factors)
      .filter(([, power]) => power !== "0")
      .map(([variable, power]) => variable + power)
      .sort()
      .join("");
    if (result.has(key)) return null;

    const coefficient = decimalFraction(prefix?.[1] ?? "1");
    const divisor = decimalFraction(prefix?.[2] ?? suffix?.[1] ?? "1");
    if (divisor.numerator === BigInt(0)) return null;
    if (coefficient.numerator === BigInt(0) && (factors.size > 0 || terms.length > 1)) return null;
    result.set(key, {
      numerator: (negative ? -coefficient.numerator : coefficient.numerator) * divisor.denominator,
      denominator: coefficient.denominator * divisor.numerator,
    });
  }
  return result;
}

function expandedFunctionExpression(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw.length > 512) return;
  const expression = raw.trim();
  const equalsIndex = expression.indexOf("=");
  if (equalsIndex < 0) return expression;
  if (equalsIndex !== expression.lastIndexOf("=")) return;
  const left = expression.slice(0, equalsIndex).trim();
  const right = expression.slice(equalsIndex + 1).trim();
  if (/^y$/i.test(left) && right && !/y/i.test(right)) return right;
  const definition = /^([a-z])\(([a-z])\)$/i.exec(left);
  if (definition) {
    const [, name, variable] = definition;
    if (!right || name === variable || /[a-z]/i.test(right.replaceAll(variable, ""))) return;
    return right;
  }
  if (right === "0" && /[a-z]/i.test(left)) return left;
}

/** Reads a single-variable expanded polynomial for plotting, in ascending coefficient order. */
export function parseExpandedUnivariatePolynomial(raw: unknown): number[] | undefined {
  const expression = expandedFunctionExpression(raw);
  if (!expression) return;
  const terms = readTerms(expression);
  if (!terms) return;
  const coefficients = [0, 0, 0, 0, 0];
  let variable: string | undefined;
  for (const [monomial, fraction] of terms) {
    const factor = monomial.match(/^([A-Za-z])(\d*)$/);
    if (monomial && !factor) return;
    const currentVariable = factor?.[1];
    const degree = factor ? Number(factor[2] || 1) : 0;
    if (degree > 4 || (currentVariable && variable && currentVariable !== variable)) return;
    if (currentVariable) variable = currentVariable;
    const numerator = Number(fraction.numerator);
    const denominator = Number(fraction.denominator);
    const coefficient = numerator / denominator;
    if (!Number.isFinite(coefficient) || (numerator !== 0 && coefficient === 0)) return;
    coefficients[degree] = coefficient;
  }
  while (coefficients.length > 1 && coefficients.at(-1) === 0) coefficients.pop();
  return coefficients;
}

/** Compares expanded terms and, for equations, preserves the required side of each term. */
export function matchesExpandedPolynomial(
  raw: unknown,
  expected: string,
  functionForm = false,
  earlier = false,
): boolean {
  const requiredSides = expected.split("=");
  if (requiredSides.length === 2) {
    if (typeof raw !== "string" || raw.length > 512) return false;
    const inputSides = raw.replace(/(?<=\d),(?=\d{3}(?:\D|$))/g, "").split("=");
    return (
      inputSides.length === 2 &&
      requiredSides.every((side, index) =>
        matchesExpandedPolynomial(inputSides[index], side, false, earlier),
      )
    );
  }
  if (typeof raw !== "string" && (typeof raw !== "number" || !Number.isFinite(raw))) return false;
  // Print numeric constants without an exponent marker, which is also a valid variable.
  const input =
    typeof raw === "number"
      ? raw.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 21 })
      : functionForm
        ? expandedFunctionExpression(raw)
        : raw;
  if (input === undefined) return false;
  const actual = readTerms(input, false, earlier);
  const target = readTerms(expected, true);
  if (!actual || !target || actual.size !== target.size) return false;
  for (const [key, coefficient] of target) {
    const other = actual.get(key);
    if (
      !other ||
      other.numerator * coefficient.denominator !== coefficient.numerator * other.denominator
    )
      return false;
  }
  return true;
}
