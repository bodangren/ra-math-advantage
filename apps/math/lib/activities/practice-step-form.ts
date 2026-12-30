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

const wholeLine = "(-infinity,infinity)";

const union = /\s+or\s+|\s*∪\s*|(?<=[)\]])\s*u\s*(?=[([])/i;

/** One spelling for each domain or range. A union has its parts in one order. */
function domainForm(text: string): { variable?: string; interval: string } {
  const parts = text.split(union).map(domainPart);
  const variables = new Set(parts.map(({ variable }) => variable));
  // A mixed union such as "x<2 or (3,∞)" has no single form.
  if (variables.size > 1) return { interval: text };
  return {
    variable: parts[0].variable,
    interval: parts
      .map(({ interval }) => interval)
      .sort()
      .join("∪"),
  };
}

function domainPart(text: string): { variable?: string; interval: string } {
  const form = text
    .toLowerCase()
    .replace(/[−–]/g, "-")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/∞/g, "infinity")
    .replace(/\binf\b/g, "infinity")
    .replace(/\+\s*infinity/g, "infinity")
    .replace(/\s+/g, "")
    .replace(/[.;]+$/, "")
    // -0.9950 and -0.995 are the same bound.
    .replace(/(\.\d*?)0+(?!\d)/g, "$1")
    .replace(/\.(?!\d)/g, "");
  if (/^(?:allreals|allrealnumbers|r|ℝ)$/.test(form)) return { interval: wholeLine };
  const excluded =
    /^([a-z])(?:≠|!=)([^a-z<>=,]+)$/.exec(form) ??
    /^(?:allreals|allrealnumbers)(?:except|exceptfor|but)(?:([a-z])=)?([^a-z<>=,]+)$/.exec(form);
  if (excluded) {
    const [, variable, bound] = excluded;
    return { variable, interval: `(${bound},infinity)∪(-infinity,${bound})` };
  }
  const first = /^([a-z])(<=|>=|<|>)([^a-z<>=]+)$/.exec(form);
  const last = /^([^a-z<>=]+)(<=|>=|<|>)([a-z])$/.exec(form);
  if (!first && !last) return { interval: form };
  const variable = first?.[1] ?? last![3];
  const sign = first?.[2] ?? reversed[last![2]];
  const bound = first?.[3] ?? last![1];
  const closed = sign.endsWith("=");
  return {
    variable,
    interval: sign.startsWith(">")
      ? (closed ? "[" : "(") + bound + ",infinity)"
      : "(-infinity," + bound + (closed ? "]" : ")"),
  };
}

/** Accept the same domain as words, an inequality or an interval. */
export function matchesDomainForm(
  input: string,
  keys: string[],
  label: string,
  intervalOnly: boolean,
) {
  // A space inside <= can hide a typing error.
  if (/[<>]\s+=/.test(input)) return false;
  const value = domainForm(input);
  if (value.variable && intervalOnly) return false;
  const forms = keys.map(domainForm);
  // A range that has only an interval key uses y.
  const variables = forms.flatMap(({ variable }) => variable ?? []);
  if (!variables.length && /\brange\b/i.test(label)) variables.push("y");
  return (
    forms.some(({ interval }) => interval === value.interval) &&
    (!value.variable || variables.includes(value.variable))
  );
}

const decimal = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`;
const logName = String.raw`(?:log(?:_(?:\d+(?:\.\d+)?(?![\d.])|\([^()]*\)))?|ln)`;
const shortLog = new RegExp(`(${logName})\\s*(${decimal}|[a-z])(?![\\w.]|\\s*[(^])`, "gi");

/** Give one keyboard form to logarithms and to exponents in braces. */
export function logNotation(text: string) {
  return (
    text
      .replace(
        /(log)\s*([₀-₉]+)/gi,
        (_, log: string, base: string) =>
          log + "_" + base.replace(/./g, (d) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(d))) + " ",
      )
      .replace(/(log_|\^)\s*\{([^{}]*)\}/gi, "$1($2)")
      .replace(/(log_)\((\d+)\)/gi, "$1$2 ")
      // log2(x) and log2 8 have a base. log18 has no base.
      .replace(/(log)(\d+)(?=\s*\(|\s+[\da-z])/gi, "$1_$2")
      // Without parentheses, a logarithm takes only the next number or letter.
      .replace(shortLog, "$1($2)")
      .replace(/(log_\d+)\s+(?=\()/gi, "$1")
  );
}

/** A label can name the letter that a student writes before "=". */
function permitsName(name: string, label: string) {
  const letter = name.toLowerCase();
  // "x-value at the larger y-root" asks for x. A range has output values, and a domain has inputs.
  const asked = /(?<![a-z])([a-z])-(?:value|coordinate|intercept)s?\b/i.exec(label);
  if (asked) return asked[1].toLowerCase() === letter;
  if (/\brange\b/i.test(label) && letter === "x") return false;
  if (/\bdomain\b/i.test(label) && letter === "y") return false;
  const letters = label.match(/(?<![a-z'’\d])(?!a\s+[a-z])[a-z](?![a-z'’])/gi) ?? [];
  return !letters.length || letters.some((entry) => entry.toLowerCase() === letter);
}

/** Remove "k =" from a number answer. Keep a letter that contradicts the label or the question. */
export function withoutName(text: string, label: string, prompt = "") {
  const name = /^\s*([a-zθ])\s*=\s*/i.exec(text);
  if (!name || !permitsName(name[1], label)) return text;
  const letter = name[1].toLowerCase();
  // A midline is horizontal. An axis of symmetry, a root or a solution uses the input variable.
  if (/\bmidline\b/i.test(label) && /[xtθ]/.test(letter)) return text;
  if (
    /^axis\b|\b(?:root|(?<!time )zero|solution)s?(?=$|,| (?:to|from|with|after) )/i.test(label) &&
    !new RegExp(`(?<![a-z])${letter}(?![a-z])`, "i").test(label) &&
    (!new RegExp(`(?<![a-z\\\\])${letter}(?![a-z])`, "i").test(prompt) ||
      (letter === "y" && /(?<![a-z])x(?![a-z])/i.test(prompt)))
  )
    return text;
  return text.slice(name[0].length);
}

// A signed product of factors. The value is NaN if the product contains a letter.
// "terms" holds the terms of a sum in parentheses.
type Term = {
  negative: boolean;
  top: string[];
  bottom: string[];
  value: number;
  terms?: Term[];
};
type Side = { form: string; value: number };

function reducible(top: string, bottom: string) {
  let [a, b] = [Number(top), Number(bottom)];
  if (!Number.isInteger(a) || !Number.isInteger(b)) return false;
  while (b) [a, b] = [b, a % b];
  return a > 1;
}

function termForm({ top, bottom }: Term) {
  const factors = top.length > 1 ? top.filter((factor) => factor !== "1") : top;
  if (!factors.length) factors.push("1");
  const [n, d] = [factors[0], bottom[0]];
  if (factors.length === 1 && bottom.length === 1 && Number(n) && Number(d))
    return String(Number(n) / Number(d));
  return factors.sort().join("*") + (bottom.length ? "/" + bottom.sort().join("/") : "");
}

const signed = (term: Term) => (term.negative ? "-" : "") + termForm(term);

// Compare the written terms and factors in any order. Do not combine terms, expand
// products or apply a property of logarithms.
// "flat" ignores the parentheses in (a+b)+c.
function readSide(text: string, flat = false): Side | undefined {
  const tokens = text.match(/\d+(?:\.\d*)?|\.\d+|log|ln|sqrt|root|abs|[a-zA-Z√±()+*/^_,-]/g) ?? [];
  if (!text || tokens.join("") !== text) return;
  let index = 0;
  const atom = (form: string, value: number): Term => ({
    negative: false,
    top: [form],
    bottom: [],
    value,
  });
  function group(): Term | undefined {
    if (tokens[index++] !== "(") return;
    const value = sum();
    return value && tokens[index++] === ")" ? value : undefined;
  }
  function primary(): Term | undefined {
    const token = tokens[index];
    if (token === "(") return group();
    index++;
    if (!token) return;
    if (/^[\d.]/.test(token)) return atom(String(Number(token)), Number(token));
    if (/^[a-zA-Z]$/.test(token)) {
      if (tokens[index] !== "_") return atom(token, token === "e" ? Math.E : NaN);
      index++;
      const subscript = primary();
      return subscript && atom(`${token}_(${signed(subscript)})`, NaN);
    }
    if (token === "abs") {
      const inside = group();
      return inside && atom(`abs(${termForm(inside)})`, Math.abs(inside.value));
    }
    if (token === "root") {
      if (tokens[index++] !== "(") return;
      const degree = sum();
      if (!degree || tokens[index++] !== ",") return;
      const inside = sum();
      if (!inside || tokens[index++] !== ")") return;
      return atom(`root(${signed(degree)},${signed(inside)})`, inside.value ** (1 / degree.value));
    }
    if (token === "sqrt" || token === "√") {
      const inside = token === "√" && tokens[index] !== "(" ? primary() : group();
      return inside && atom(`sqrt(${signed(inside)})`, Math.sqrt(inside.value));
    }
    if (token !== "log" && token !== "ln") return;
    let base = token === "ln" ? atom("e", Math.E) : atom("10", 10);
    if (token === "log" && tokens[index] === "_") {
      index++;
      const written = primary();
      if (!written) return;
      base = written;
    }
    const inside = group();
    return (
      inside &&
      atom(`log_${signed(base)}(${signed(inside)})`, Math.log(inside.value) / Math.log(base.value))
    );
  }
  function factor(): Term | undefined {
    if (tokens[index] === "-" || tokens[index] === "+") {
      const minus = tokens[index++] === "-";
      const value = factor();
      return value && minus
        ? { ...value, negative: !value.negative, value: -value.value, terms: undefined }
        : value;
    }
    if (tokens[index] === "±") {
      index++;
      const value = factor();
      return value && { ...value, top: ["±", ...value.top], value: NaN, terms: undefined };
    }
    const base = primary();
    if (!base || tokens[index] !== "^") return base;
    index++;
    const power = factor();
    return power && atom(`(${signed(base)})^(${signed(power)})`, base.value ** power.value);
  }
  function product(): Term | undefined {
    let value = factor();
    while (value && /^(?:[*/(√a-zA-Z]|log|ln|sqrt|root|abs)$/.test(tokens[index] ?? "")) {
      const operator = tokens[index];
      if (operator === "*" || operator === "/") index++;
      const next = factor();
      if (!next) return;
      const divide = operator === "/";
      value = {
        negative: value.negative !== next.negative,
        top: [...value.top, ...(divide ? next.bottom : next.top)],
        bottom: [...value.bottom, ...(divide ? next.top : next.bottom)],
        value: divide ? value.value / next.value : value.value * next.value,
      };
    }
    return value;
  }
  function sum(): Term | undefined {
    const terms: Term[] = [];
    do {
      const minus = terms.length > 0 && tokens[index++] === "-";
      const next = product();
      if (!next) return;
      if (flat && !minus && next.terms) terms.push(...next.terms);
      else terms.push(minus ? { ...next, negative: !next.negative, value: -next.value } : next);
    } while (tokens[index] === "+" || tokens[index] === "-");
    if (terms.length === 1) return terms[0];
    const parts = terms
      .map((term) => ({ form: termForm(term), negative: term.negative }))
      .sort((a, b) => (a.form < b.form ? -1 : a.form > b.form ? 1 : 0));
    // Give a - b and -(b - a) the same form.
    const { negative } = parts[0];
    return {
      negative,
      top: ["(" + parts.map((p) => (p.negative !== negative ? "-" : "+") + p.form).join("") + ")"],
      bottom: [],
      value: terms.reduce((total, term) => total + term.value, 0),
      terms,
    };
  }
  const value = sum();
  return value && index === tokens.length ? { form: signed(value), value: value.value } : undefined;
}

type Statement = { form: string; sign: string; name?: string; left?: Side; right: Side };

function readStatement(text: string): Statement | undefined {
  const [first, sign = "", second, extra] = text.split(/(<=|>=|~=|[=<>≈])/);
  if (extra !== undefined) return;
  const a = readSide(first);
  if (!sign) return a && { form: a.form, sign, right: a };
  const b = second === undefined ? undefined : readSide(second);
  if (!a || !b) return;
  const forms = [a.form, b.form];
  if (sign.startsWith(">")) forms.reverse();
  else if (!sign.startsWith("<")) forms.sort();
  return {
    form: forms.join(sign === "~=" ? "≈" : (reversed[sign] ?? sign).replace(">", "<")),
    sign,
    // The name in "y = ..." or "g(x) = ...".
    name: /^([a-df-z])(?:\([a-z]\))?$/.exec(first)?.[1],
    left: a,
    right: b,
  };
}

function readStatements(text: string) {
  const parts = text
    .replace(/\s+(?:and|or)\s+/gi, ";")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·⋅]/g, "*")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/\+\/-/g, "±")
    .replace(/[.;]+$/, "")
    .split(/[;,]/)
    .flatMap((part) => {
      const both = /^([a-z]=)?±(.+)$/.exec(part);
      return both ? [(both[1] ?? "") + both[2], (both[1] ?? "") + "-" + both[2]] : [part];
    });
  const statements = parts.map(readStatement);
  return statements.some((s) => !s) ? undefined : (statements as Statement[]);
}

const same = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

/** An answer that asks for the simplest form cannot keep a fraction such as 8/32. */
export function unfinishedLog(text: string, label: string) {
  return (
    /simpl(?:e|if)|reduc|lowest/i.test(label) &&
    /log|ln/i.test(text) &&
    [...text.matchAll(/(?<![\d.^])(\d+)\s*\/\s*(\d+)(?![\d.])/g)].some(([, a, b]) =>
      reducible(a, b),
    )
  );
}

/** Compare written steps that contain logarithms, powers of numbers or two equations. */
export function matchesLogForm(input: string, expected: string, label: string) {
  const plain = expected.toLowerCase().replace(/log|ln|sqrt/g, " ");
  if (
    /[a-z]{3}/.test(plain) ||
    /^\s*0\s*=|=\s*0\s*$/.test(plain) ||
    !(/log|ln/i.test(expected) || /[\d)]\s*\^|;|(?<![a-z])e(?![a-z])/.test(plain))
  )
    return false;
  const actual = readStatements(logNotation(input));
  const key = readStatements(logNotation(expected));
  if (!actual || !key) return false;
  const forms = (statements: Statement[]) =>
    statements
      .map(({ form }) => form)
      .sort()
      .join(";");
  if (forms(actual) === forms(key)) return true;
  // x=2 or x=-1 gives the same candidates as 2, -1.
  if (key.every(({ sign }) => !sign) && actual.length === key.length) {
    const variables = plain.match(/[a-df-z]/g);
    const named = actual.map(({ sign, name, right }) => {
      if (sign !== "=" || !name) return sign ? "" : right.form;
      const permitted = variables
        ? !variables.includes(name) &&
          (name === "y" || (permitsName(name, label) && !permitsName("", label)))
        : permitsName(name, label);
      return permitted ? right.form : "";
    });
    if (named.sort().join(";") === forms(key)) return true;
  }
  if (actual.length !== 1 || key.length !== 1) return false;
  const [{ sign, left, right }] = actual;
  const [target] = key;
  // "Solve for x" already gives the left side.
  if (
    !sign &&
    target.sign === "=" &&
    /\b(?:solve|isolate)\b/i.test(label) &&
    /^[a-z]$/.test(target.left!.form) &&
    !target.right.form.replace(/log|sqrt/g, "").includes(target.left!.form) &&
    right.form === target.right.form
  )
    return true;
  // The student can collect the logarithms in one fraction or split the fraction.
  // Keep the logarithm step separate from the rounded answer.
  if (
    /\b(?:solve for|isolate)\b/i.test(label) &&
    (!sign || sign === "=") &&
    target.sign === "=" &&
    /^[a-z]$/.test(target.left!.form) &&
    target.right.form.includes("log_")
  ) {
    const variable = target.left!.form;
    const value =
      !sign || left?.form === variable ? right : right.form === variable ? left : undefined;
    if (value?.form.includes("log_") && same(value.value, target.right.value)) return true;
  }
  // A property step needs its result. The start of the step can be omitted or written out.
  if (
    (target.sign && target.sign !== "=") ||
    (sign && sign !== "=") ||
    !/\b(?:property|expand|change of base|single logarithm)\b/i.test(label) ||
    !target.right.form.includes("log_") ||
    (target.left && !same(target.left.value, target.right.value))
  )
    return false;
  const result = target.right;
  if (!left) return right.form === result.form;
  return (
    (right.form === result.form && same(left.value, result.value)) ||
    (left.form === result.form && same(right.value, result.value))
  );
}

/** One spelling for the usual words in an answer. */
function answerWords(text: string, label: string) {
  const words = text
    .toLowerCase()
    .replace(/[−–]/g, "-")
    .replace(/∞|\binf\b/g, "infinity")
    .replace(/\s*(?:→|->)\s*/g, " approaches ")
    .replace(/[.;]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
  const missing = /^(?:there (?:is|are) )?no (.+?)s?$/.exec(words);
  if (
    /^(?:there (?:is|are) )?none$|^(?:it )?(?:does not|doesn't) exist$|^dne$/.test(words) ||
    (missing && label.toLowerCase().includes(missing[1]))
  )
    return "none";
  if (
    /^(?:all )?(?:the )?(?:natural numbers|counting numbers|positive (?:integers|whole numbers)|(?:integers|whole numbers) greater than (?:0|zero))$|^\{1, ?2, ?3, ?(?:\.\.\.|…)\}$/.test(
      words,
    )
  )
    return "positive integers";
  return words
    .replace(/^(?:a )?reflect(?:ed|ion|s)? /, "")
    .replace(/^(?:(?:across|over|in|about) )?(?:the )?([xy])[- ]?axis$/, "$1-axis")
    .replace(/^(?:(?:[a-wyz]|[a-z]\([a-z]\)) ?)?approaches /, "")
    .replace(/^(?:positive |\+ ?)(?=infinity$)/, "")
    .replace(/^negative (?=infinity$)|^- (?=infinity$)/, "-")
    .replace(/^increases without bound$/, "infinity")
    .replace(/^decreases without bound$/, "-infinity")
    .replace(/^zero$/, "0");
}

function writtenText(text: string, caseSensitive = false) {
  return (caseSensitive ? text : text.toLowerCase())
    .replace(/\s+/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·⋅]/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "pi")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/\+\/-/g, "±")
    .replace(/(?<=[^=<>(*/^+-])±/g, "+±")
    .replace(/\|([^|]+)\|/g, "abs($1)")
    .replace(/(?:cbrt|∛)\(/g, "root(3,")
    .replace(/_\{([^{}]*)\}/g, "_($1)")
    .replace(/[.;]+$/, "");
}

function writtenSides(text: string, flat: boolean, caseSensitive = false) {
  const parts = writtenText(text, caseSensitive).split(/(<=|>=|[=<>])/);
  const sides = parts.filter((_, i) => i % 2 === 0).map((side) => readSide(side, flat)?.form);
  if (sides.length > 3 || sides.some((side) => side === undefined)) return;
  return { sides: sides as string[], signs: parts.filter((_, i) => i % 2 === 1) };
}

/**
 * Compare an answer with its key as written mathematics or as usual words. Terms and factors
 * can be in any order. Do not evaluate, combine, expand or simplify.
 */
export function matchesWrittenForm(
  input: string,
  expected: string,
  label: string,
  caseSensitive = false,
) {
  if (!caseSensitive && answerWords(input, label) === answerWords(expected, label)) return true;
  const plain = writtenText(expected).replace(/log|ln|sqrt|abs|root\(\d+,/g, " ");
  if (/[a-z]{3}|[,;{}[\]%:]/.test(plain) || !/[\d+*/^=<>√|]/.test(plain)) return false;
  // Keep a fraction key as a fraction. An equal decimal is a different form.
  if (numericAnswer(expected) !== undefined && input.includes(".") !== expected.includes("."))
    return false;
  // Two spaced numbers are one typing error, not a product.
  if (/[\d.]\s+[\d.]/.test(input)) return false;
  const fractions = (text: string) =>
    [...text.matchAll(/(?<![\w.^)])(\d+)\s*\/\s*(\d+)(?![\w.(])/g)].filter(([, a, b]) =>
      reducible(a, b),
    ).length;
  if (fractions(input) > fractions(expected)) return false;
  // An answer without a sign can start with its name.
  let answer = input;
  if (!caseSensitive && !/[=<>≤≥]/.test(expected)) {
    const name = /^\s*([a-z])(?:\([a-z]\))?\s*=/i.exec(input);
    if (
      name &&
      permitsName(name[1], label) &&
      !expected.toLowerCase().includes(name[1].toLowerCase())
    )
      answer = input.slice(name[0].length);
  }
  // Ignore redundant parentheses only if the key has none.
  const key = writtenSides(expected, false, caseSensitive);
  if (!key) return false;
  const plainKey = writtenSides(expected, true, caseSensitive)?.sides.join() === key.sides.join();
  return [false, ...(plainKey ? [true] : [])].some((flat) => {
    const actual = writtenSides(answer, flat, caseSensitive);
    if (!actual || actual.sides.length !== key.sides.length) return false;
    const agrees = (sides: string[], signs: string[]) =>
      sides.join() === key.sides.join() && signs.join() === key.signs.join();
    if (agrees(actual.sides, actual.signs)) return true;
    // Zero stays on the side that the question names.
    if (key.signs.includes("=") && key.sides.includes("0")) return false;
    return agrees(
      [...actual.sides].reverse(),
      [...actual.signs].reverse().map((sign) => reversed[sign]),
    );
  });
}

/** Read a number with the unit or percent sign that the label names. */
export function matchesStatedNumber(
  input: string,
  value: number,
  tolerance: number,
  label: string,
) {
  let text = input.trim();
  // A question in a label can name the unit of a given value. Read the short labels only.
  if (/[.?](?:\s|$)/.test(label)) return false;
  if (/\bpercent\b|\(%\)/i.test(label)) text = text.replace(/\s*%$/, "");
  else if (
    /\b[Pp]robability\b|(?<![a-z])P\(/.test(label) &&
    !/as a (?:decimal|fraction)|exact/i.test(label) &&
    /\d\s*%$/.test(text)
  ) {
    const percent = numericAnswer(text.replace(/\s*%$/, ""));
    return percent !== undefined && Math.abs(percent / 100 - value) <= tolerance;
  }
  const unit = /^(.*[\d.])\s*([a-z]{2,})$/i.exec(text);
  // "in seconds" and "(seconds)" name the unit of the answer. "at t = 2 seconds" does not.
  if (
    unit &&
    new RegExp(`(?:\\bin |\\()${unit[2].replace(/s$/i, "")}s?(?=$|[,)])`, "i").test(label)
  )
    text = unit[1];
  const number = text === input.trim() ? undefined : numericAnswer(text);
  return number !== undefined && Math.abs(number - value) <= tolerance;
}
