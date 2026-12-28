import { numericAnswer } from "@math-platform/practice-core";
import { matchesFactoredProduct } from "./factored-product-answer";

const superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹";

export function integerPowers(text: string) {
  // A baseline digit after a superscript is not part of the exponent.
  if (/[⁰¹²³⁴⁵⁶⁷⁸⁹]\s*[\d.]/.test(text)) return text;
  return text
    .replace(
      /[⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,
      (power) =>
        "^" +
        power
          .replace(/⁻/g, "-")
          .replace(/⁺/g, "")
          .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (d) => String(superscripts.indexOf(d))),
    )
    .replace(
      /\^\s*\(\s*([+-]?\d+)\s*\)(?!\s*[\d.])/g,
      (_, power: string) => "^" + power.replace(/^\+/, ""),
    );
}

export function singleVariableInput(input: string, key: string) {
  const letters = new Set(key.match(/[a-zA-Z]/g));
  if (letters.size !== 1) return input;
  const [variable] = letters;
  return input.replace(new RegExp(variable, "gi"), variable);
}

// These steps ask for work. Compare the terms and factors. Do not evaluate the result.
function writtenForm(text: string) {
  return text
    .replace(/[\d.]+/g, (token) =>
      /^\d*\.\d+$/.test(token) ? token.replace(/^\./, "0.").replace(/\.?0+$/, "") : token,
    )
    .replace(/(\d|\))\*(?=[a-z(])/g, "$1")
    .replace(/^(\d+(?:\.\d+)?)\((\d+(?:\.\d+)?)\)$/, "$1*$2")
    .replace(/^(sqrt\(\d+\))\*(\d+)$/g, "$2$1")
    .replace(/\b(ln|log(?:_\d+)?)\((\d+\/\d+)\)/g, (token, fn, arg) => {
      const n = numericAnswer(arg);
      return n === undefined ? token : fn + "(" + n + ")";
    });
}

function orderedSum(side: string) {
  // Only reorder positive terms. Leave exponents, differences and nested sums intact.
  if (!side.includes("+") || /[-^]|^\+|\+$|\+\+/.test(side)) return side;
  const numerator = /^\((.+)\)\/(\d+)$/.exec(side);
  const terms = (numerator?.[1] ?? side).split("+");
  if (!terms.every((t) => /^(?:\d+(?:\.\d+)?|log(?:_\d+)?\(\d+\)(?:\/log\(\d+\))?)$/.test(t)))
    return side;
  const sum = terms.sort().join("+");
  return numerator ? "(" + sum + ")/" + numerator[2] : sum;
}

function sameSide(actual: string, key: string) {
  if (actual === key) return true;
  if (/^\d+(?:\*\d+)+$/.test(key))
    return actual.split("*").sort().join("*") === key.split("*").sort().join("*");
  return orderedSum(actual) === orderedSum(key);
}

const reversed: Record<string, string> = { "=": "=", ">": "<", "<": ">", ">=": "<=", "<=": ">=" };

/** Both strings have already passed the lesson keyboard and text checks. */
export function matchesStepForm(input: string, expected: string, id: string, label: string) {
  if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/\d+)?$/.test(expected)) {
    if (
      (input.includes("/") || expected.includes("/")) &&
      /simpl(?:e|if)|reduc|lowest/i.test(label)
    )
      return false;
    const value = numericAnswer(input);
    return value !== undefined && value === numericAnswer(expected);
  }
  if ((id === "right" || id === "left") && expected === "approaches0")
    return /^(?:(?:f\(x\)|y)?(?:approaches|→))?(?:0|zero)$/.test(input);

  const value = writtenForm(input);
  const key = writtenForm(expected);
  if (id === "rule" && !key.includes("=")) {
    const prefix = /rule for g\b/i.test(label) ? /^(?:y|g\(x\))=/ : /^(?:y|f\(x\))=/;
    return sameSide(value.replace(prefix, ""), key);
  }
  const relation = /^([^=<>]+)(<=|>=|=|<|>)([^=<>]+)$/;
  const target = relation.exec(key);
  if (!target) return sameSide(value, key);
  const [, left, sign, right] = target;
  const actual = relation.exec(value);
  if (!actual) {
    return (
      sign === "=" &&
      /^\d+$/.test(left) &&
      /-(?:power|factorization)$/.test(id) &&
      sameSide(value, right)
    );
  }
  const [, a, symbol, b] = actual;
  if (symbol === sign && sameSide(b, right)) {
    if (sameSide(a, left)) return true;
    if (sign === "=" && right === "0" && id.includes("factor"))
      return matchesFactoredProduct(a, left);
  }
  if (sign === "=" && (left === "0" || right === "0")) return false;
  return reversed[sign] === symbol && sameSide(a, right) && sameSide(b, left);
}
