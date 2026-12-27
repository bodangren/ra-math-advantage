type Polynomial = Map<string, bigint>;
type Product = { coefficient: bigint; factors: string[] };

const zero = BigInt(0);
const one = BigInt(1);

function monomialKey(powers: Map<string, number>): string {
  return Array.from(powers)
    .filter(([, power]) => power > 0)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([variable, power]) => `${variable}${power === 1 ? "" : `^${power}`}`)
    .join("*");
}

function parsePolynomial(raw: string): Polynomial | undefined {
  if (raw.startsWith("*") || raw.endsWith("*") || /\*\*|\*[+-]|[+-]\*|\*\d/.test(raw)) return;
  const terms = raw.match(/[+-]?[^+-]+/g);
  if (!terms || terms.join("") !== raw) return;
  const result = new Map<string, bigint>();
  for (const term of terms) {
    const negative = term.startsWith("-");
    let rest = term.replace(/^[+-]/, "").replaceAll("*", "");
    const coefficientMatch = rest.match(/^\d+/);
    let coefficient = BigInt(coefficientMatch?.[0] ?? "1");
    if (coefficientMatch) rest = rest.slice(coefficientMatch[0].length);
    if (negative) coefficient = -coefficient;
    const powers = new Map<string, number>();
    while (rest) {
      const variableMatch = rest.match(/^([A-Za-z])(?:\^(\d+))?/);
      if (!variableMatch) return;
      const power = Number(variableMatch[2] ?? 1);
      if (!Number.isSafeInteger(power) || power < 0 || power > 32) return;
      powers.set(variableMatch[1], (powers.get(variableMatch[1]) ?? 0) + power);
      rest = rest.slice(variableMatch[0].length);
    }
    const key = monomialKey(powers);
    const sum = (result.get(key) ?? zero) + coefficient;
    if (sum === zero) result.delete(key);
    else result.set(key, sum);
  }
  return result.size ? result : undefined;
}

function gcd(left: bigint, right: bigint): bigint {
  let a = left < zero ? -left : left;
  let b = right < zero ? -right : right;
  while (b) [a, b] = [b, a % b];
  return a;
}

function monomialDegree(key: string): number {
  return key
    ? key.split("*").reduce((sum, factor) => sum + Number(factor.split("^")[1] ?? 1), 0)
    : 0;
}

function normalizeFactor(
  polynomial: Polynomial,
): { coefficient: bigint; signature: string } | undefined {
  let content = zero;
  for (const value of polynomial.values()) content = gcd(content, value);
  if (!content) return;
  const leading = Array.from(polynomial.keys()).sort((left, right) => {
    const degreeDifference = monomialDegree(right) - monomialDegree(left);
    return degreeDifference || right.localeCompare(left);
  })[0];
  const sign = (polynomial.get(leading) ?? one) < zero ? -one : one;
  const coefficient = content * sign;
  const signature = Array.from(polynomial)
    .map(([key, value]) => [key, value / coefficient] as const)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${value}:${key}`)
    .join(",");
  return { coefficient, signature };
}

function addFactor(product: Product, polynomial: Polynomial, exponent = 1): boolean {
  const normalized = normalizeFactor(polynomial);
  if (!normalized || exponent < 1 || exponent > 8) return false;
  for (let count = 0; count < exponent; count += 1) {
    product.coefficient *= normalized.coefficient;
    const monomial = Array.from(polynomial).every(([key]) => key === "");
    if (monomial) continue;
    // Treat powers of a lone variable as repeated monomial factors.
    if (polynomial.size === 1) {
      const [key] = polynomial.keys();
      const variables = key.split("*").filter(Boolean);
      for (const factor of variables) {
        const [variable, power = "1"] = factor.split("^");
        for (let repeat = 0; repeat < Number(power); repeat += 1)
          product.factors.push(`${variable}:1`);
      }
    } else {
      product.factors.push(normalized.signature);
    }
  }
  return true;
}

function parseProduct(raw: unknown): Product | undefined {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 512) return;
  const expression = raw.replace(/\s+/g, "").replace(/[−–]/g, "-").replace(/[×·⋅]/g, "*");
  if (!expression || /[^A-Za-z0-9^+*()\-]/.test(expression)) return;
  const product: Product = { coefficient: one, factors: [] };
  let hasBareMultiTermFactor = false;
  let factorCount = 0;
  let index = 0;
  let needFactor = true;
  while (index < expression.length) {
    if (expression[index] === "*") {
      if (needFactor) return;
      needFactor = true;
      index += 1;
      continue;
    }
    if (expression[index] === "+" || expression[index] === "-") {
      if (index > 0) return;
      const sign = expression[index] === "-" ? -one : one;
      const next = expression[index + 1];
      if (next === "(") {
        product.coefficient *= sign;
        index += 1;
        continue;
      }
      if (needFactor && index > 0) return;
    }
    if (expression[index] === "(") {
      let depth = 1;
      let end = index + 1;
      while (end < expression.length && depth) {
        if (expression[end] === "(") depth += 1;
        if (expression[end] === ")") depth -= 1;
        end += 1;
      }
      if (depth !== 0) return;
      const polynomial = parsePolynomial(expression.slice(index + 1, end - 1));
      if (!polynomial) return;
      let exponent = 1;
      if (expression[end] === "^") {
        const match = expression.slice(end + 1).match(/^\d+/);
        if (!match) return;
        exponent = Number(match[0]);
        end += match[0].length + 1;
      }
      if (!addFactor(product, polynomial, exponent)) return;
      factorCount += 1;
      index = end;
      needFactor = false;
      continue;
    }
    const start = index;
    while (index < expression.length && expression[index] !== "(" && expression[index] !== "*")
      index += 1;
    const chunk = expression.slice(start, index);
    if (!chunk) return;
    // A leading sign before a parenthesized factor is handled above. Other
    // top-level signs belong to this one polynomial factor.
    const polynomial = parsePolynomial(chunk);
    if (!polynomial || !addFactor(product, polynomial)) return;
    if (polynomial.size > 1) hasBareMultiTermFactor = true;
    factorCount += 1;
    needFactor = false;
  }
  if (needFactor) return;
  if (hasBareMultiTermFactor && factorCount > 1) return;
  product.factors.sort();
  return product;
}

/** Compare products of polynomial factors while preserving the factored form. */
export function matchesFactoredProduct(raw: unknown, expected: string): boolean {
  const actual = parseProduct(raw);
  const target = parseProduct(expected);
  return Boolean(
    actual &&
    target &&
    actual.coefficient === target.coefficient &&
    actual.factors.length === target.factors.length &&
    actual.factors.every((factor, index) => factor === target.factors[index]),
  );
}
