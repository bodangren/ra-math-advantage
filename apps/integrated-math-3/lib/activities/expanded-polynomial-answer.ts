type Fraction = { numerator: bigint; denominator: bigint };

const decimal = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`;
const coefficientPrefix = new RegExp(`^(${decimal})(?:/(${decimal}))?`);
const trailingDivisor = new RegExp(`/(${decimal})$`);
const parenthesizedFraction = new RegExp(`(^|[+-])\\((${decimal}/${decimal})\\)`, "g");
const superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹";

function decimalFraction(text: string): Fraction {
  const [whole, fractional = ""] = text.split(".");
  return {
    numerator: BigInt(whole + fractional),
    denominator: BigInt("1" + "0".repeat(fractional.length)),
  };
}

function readTerms(raw: string): Map<string, Fraction> | null {
  if (!raw || raw.length > 512 || /[\d.]\s+[\d.]/.test(raw) || /[⁰¹²³⁴⁵⁶⁷⁸⁹]\s*\d/.test(raw))
    return null;
  const expression = raw
    .replace(/\s+/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·⋅]/g, "*")
    .replace(
      /[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,
      (digits) => "^" + Array.from(digits, (digit) => superscripts.indexOf(digit)).join(""),
    )
    .replace(parenthesizedFraction, "$1$2");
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
      const factor = rest.match(/^([a-z])(?:\^(\d+))?/);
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

/** Checks that both answers have exactly one term per monomial, with equal rational coefficients. */
export function matchesExpandedPolynomial(raw: unknown, expected: string): boolean {
  if (typeof raw !== "string" && (typeof raw !== "number" || !Number.isFinite(raw))) return false;
  // Print numeric constants without an exponent marker, which is also a valid variable.
  const input =
    typeof raw === "number"
      ? raw.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 21 })
      : raw;
  const actual = readTerms(input);
  const target = readTerms(expected);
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
