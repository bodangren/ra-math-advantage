import { choice, graphInputs, q, round, samples, type Chart, type Field } from "../im3-questions";
import { FORMS, later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. After FORMS seeds, the questions start again. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor((seed % FORMS) / cases.length));
/** Goes through a long list in a mixed order and skips the values that are not suitable. */
const pick = <T>(
  list: readonly T[],
  i: number,
  step: number,
  ok: (item: T) => boolean = () => true,
) => {
  let j = ((i + 1) * step) % list.length;
  while (!ok(list[j])) j = (j + 1) % list.length;
  return list[j];
};
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, k) => from + k);
const nonzero = (size: number) => range(-size, size).filter((x) => x !== 0);
/** Ordered lists of different values. */
const tuples = (values: number[], size: number): number[][] =>
  size === 0
    ? [[]]
    : tuples(values, size - 1).flatMap((t) =>
        values.filter((v) => !t.includes(v)).map((v) => [...t, v]),
      );
const TWO = tuples(nonzero(8), 2);
const THREE = tuples(nonzero(7), 3);
const FOUR = tuples(nonzero(6), 4);

/** No two zeros are opposites, so each trinomial has a term with x. */
const mixedZeros = (zeros: number[]) =>
  zeros.every((a, j) => zeros.every((b, k) => j === k || a + b !== 0));

const gcd = (...ns: number[]): number =>
  ns.reduce((a, b) => {
    while (b) [a, b] = [b, a % b];
    return Math.abs(a);
  }, 0);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
/** Divides by the greatest common factor. The last number becomes positive. */
const lowest = (...ns: number[]) => {
  const g = gcd(...ns) * Math.sign(ns[ns.length - 1]);
  return ns.map((n) => n / g);
};
const num = (x: number) => String(x).replace("-", "−");

const power = (n: number) => (n === 1 ? "" : [...String(n)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join(""));
/** A sum such as −3x² + x − 4. The function leaves out zero terms and a coefficient of 1. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
/** Coefficients go from the greatest degree to the constant. */
const poly = (cs: number[], v = "x") =>
  sum(
    ...cs.map((c, i): [number, string] => {
      const n = cs.length - 1 - i;
      return [c, n === 0 ? "" : v + power(n)];
    }),
  );
const times = (a: number[], b: number[]) => {
  const out = Array<number>(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
};
const fromRoots = (lead: number, ...roots: number[]) =>
  roots.reduce((p, r) => times(p, [1, -r]), [lead]);
const expanded = (lead: number, ...roots: number[]) => poly(fromRoots(lead, ...roots));
/** The factor with this zero, such as (x + 3). */
const factor = (root: number, v = "x") => (root === 0 ? v : `(${poly([1, -root], v)})`);
const over = (top: string, bottom: string) => {
  const upper = top.includes("(") || !top.includes(" ") ? top : `(${top})`;
  const simple = /^(\d+|[a-zA-Z][²³⁴⁵⁶⁷⁸⁹]?|\([^()]+\)²?)$/.test(bottom);
  return `${upper}/${simple ? bottom : bottom.includes("(") ? `[${bottom}]` : `(${bottom})`}`;
};
const ends = (xs: number[]) => [Math.min(...xs), Math.max(...xs)];

const ORDER: Record<number, string[]> = {
  1: ["Only"],
  2: ["Least", "Greatest"],
  3: ["Least", "Middle", "Greatest"],
  4: ["Least", "Second", "Third", "Greatest"],
};
/** One field for each different value, from least to greatest. */
const inOrder = (label: string, values: number[]): Field[] => {
  const list = [...new Set(values)].sort((a, b) => a - b);
  return list.map((x, j) => [`${ORDER[list.length][j]} ${label}`, x]);
};
const FRACTION = "You can enter a fraction such as −3/4.";
const NEGATIVE = "A number in the form can be negative.";

// ---------- 773: degree and leading coefficient ----------

const NOT_POLYNOMIAL: [(a: number, b: number) => string, string][] = [
  [(a, b) => `${a}m² − ${b}mn + n²`, "It has two variables"],
  [(a, b) => `${a}x⁻² + ${b}x`, "It has a negative exponent"],
  [(a, b) => `${a}/x + ${b}x³`, "It has a variable in a denominator"],
  [(a, b) => `${a}√x − ${b}x²`, "It has a variable under a root"],
];

const degreeAndLead = rotate(
  (i) => {
    const n = 3 + (i % 5);
    const lead = [-3, 4, -1, 7, -8, 5, -2, 1, -6, 9, -5, 2, -9, 6, -7][i % 15];
    const v = at(["x", "z", "t", "v"], i);
    const [b, c] = [2 + ((i * 3) % 7), 1 + ((i * 4) % 9)];
    const low = 1 + (i % (n - 1));
    const terms: [number, string][] = [
      [i % 2 ? b : -b, v + power(low)],
      [lead, v + power(n)],
      [i % 3 ? c : -c, ""],
    ];
    const order = i % 2 ? terms : [terms[2], terms[0], terms[1]];
    return q(
      `Let f(${v}) = ${sum(...order)}. Write the polynomial in standard form. Then find its degree and leading coefficient. Use the degree to describe the graph of f.`,
      [
        ["Degree", n],
        ["Leading coefficient", lead],
        ["Greatest possible number of times that the graph meets the horizontal axis", n],
      ],
      "Put the terms in order from the greatest exponent to the least exponent. Then look at the first term.",
    );
  },
  (i) => {
    const p = 2 + (i % 4);
    const m = 1 + ((i * 2) % 5);
    const [a, b] = [((i * 3) % 7) + 1, ((i * 5) % 8) + 1];
    const [text, factors] = [
      [
        `(${p}x + ${a})(${poly([-m, 0, b])})`,
        [
          [p, a],
          [-m, 0, b],
        ],
      ],
      [
        `(${p}x − ${a})²(${poly([1, b])})`,
        [
          [p, -a],
          [p, -a],
          [1, b],
        ],
      ],
      [
        `(${a} − ${p}x)(${poly([m, 0, 0, -b])})`,
        [
          [-p, a],
          [m, 0, 0, -b],
        ],
      ],
    ][i % 3] as [string, number[][]];
    const product = factors.reduce(times);
    return q(
      `Let f(x) = ${text}. Find the degree, the leading coefficient and the constant term of the product.`,
      [
        ["Degree", product.length - 1],
        ["Leading coefficient", product[0]],
        ["Constant term", product[product.length - 1]],
      ],
      "Multiply the terms of greatest degree in the factors. This product is the leading term. Multiply the constants in the same way.",
    );
  },
  (i) => {
    const [a, b] = [2 + (i % 6), 3 + ((i * 2) % 5)];
    const place = i % 4;
    const [make, reason] = at(NOT_POLYNOMIAL, i + Math.floor(i / 4));
    const n = 4 + (i % 4);
    const lead = [-2, 3, -5, 6, -7, 8, -4][i % 7];
    const good = [
      sum([b, "x"], [-a, "x³"]),
      i % 2
        ? sum([b, "x"], [lead, "x" + power(n)], [a + b, ""])
        : sum([a + b, ""], [b, "x"], [lead, "x" + power(n)]),
      sum([a, "x²"], [-1, ""], [b, "x"]),
    ];
    const shown = [...good.slice(0, place), make(a, b), ...good.slice(place)];
    const names = ["A", "B", "C", "D"];
    return q(
      `Look at four expressions. ${shown.map((s, k) => `${names[k]}: ${s}.`).join(" ")} One expression is not a polynomial in one variable. Find it. Then find the expression with the greatest degree among the three polynomials in one variable.`,
      [
        ["Expression that is not a polynomial in one variable", names[place], names],
        ["Reason", reason, NOT_POLYNOMIAL.map(([, r]) => r)],
        ["Greatest degree among the polynomials in one variable", n],
        ["Leading coefficient of that polynomial", lead],
      ],
      "A polynomial in one variable is a sum of terms. Each term is a number, or a number times a whole-number power of the same variable.",
    );
  },
  (i) => {
    const [top, bottom] = at(
      [
        [-1, 2],
        [3, 4],
        [-2, 3],
        [5, 2],
        [-3, 5],
        [1, 3],
        [-7, 4],
        [4, 5],
      ],
      i,
    );
    const n = 3 + (i % 4);
    const c = 2 + ((i * 7) % 11);
    const d = [4, -9, 6, -5, 12, -3, 8][i % 7];
    return q(
      `Let f(x) = ${sum([c, "x"], [d > 0 ? -d - 1 : -d + 1, ""])} ${top < 0 ? "−" : "+"} (${Math.abs(top)}/${bottom})x${power(n)} and g(x) = ${num(d)}. Find the degree and the leading coefficient of each polynomial. ${FRACTION}`,
      [
        ["Degree of f", n],
        ["Leading coefficient of f", top / bottom],
        ["Degree of g", 0],
        ["Leading coefficient of g", d],
      ],
      "Find the term with the greatest exponent. You can write a constant c as c·x⁰.",
    );
  },
);

// ---------- 795: inverses of quadratic functions ----------

const root = (inside: number, v = "x") => `√(${poly([1, inside], v)})`;

const inverses = rotate(
  (i) => {
    const c = [9, 7, -4, 3, 12, -6, 5, -1, 10, -8][i % 10];
    const left = (i + Math.floor(i / 10)) % 2 === 0;
    const m = 2 + (i % 5);
    const side = left ? "≤" : "≥";
    const correct = (left ? "−" : "") + root(-c);
    return q(
      `Let f(x) = ${poly([1, 0, c])}. The vertex of the graph is at x = 0. Restrict f to its ${left ? "decreasing" : "increasing"} branch. Include the vertex. Find the inverse function and both domains.`,
      [
        choice(
          "Rule for the inverse, f⁻¹(x)",
          correct,
          ...["", "−"].flatMap((s) => [s + root(-c), s + root(c)]).filter((s) => s !== correct),
        ),
        [`Domain of f: x ${side} what number?`, 0],
        ["Domain of the inverse: x ≥ what number?", c],
        [`f⁻¹(${num(c + m * m)})`, left ? -m : m],
      ],
      "Write y = f(x). Exchange x and y. Solve for y. The outputs of the inverse are the inputs of the restricted function.",
    );
  },
  (i) => {
    const [h, k] = pick(TWO, i, 37, ([a, b]) => a !== -b);
    const left = i % 2 === 0;
    const m = 1 + (i % 4);
    const rule = (a: number, b: number, s: string) => `${num(a)} ${s} ${root(-b)}`;
    const good = rule(h, k, left ? "−" : "+");
    return q(
      `Let f(x) = ${factor(h)}² ${k > 0 ? "+" : "−"} ${Math.abs(k)} for x ${left ? "≤" : "≥"} ${num(h)}. Find the inverse function, its domain and its range.`,
      [
        choice(
          "Rule for the inverse, f⁻¹(x)",
          good,
          rule(h, k, left ? "+" : "−"),
          rule(-h, k, left ? "−" : "+"),
          rule(k, h, left ? "−" : "+"),
        ),
        ["Domain of the inverse: x ≥ what number?", k],
        [`Range of the inverse: y ${left ? "≤" : "≥"} what number?`, h],
        [`f⁻¹(${num(k + m * m)})`, left ? h - m : h + m],
      ],
      "Exchange x and y. Isolate the squared expression. Take the square root. Use the domain of f to select the sign.",
    );
  },
  (i) => {
    const [h, k] = pick(TWO, i, 53);
    const kind = i % 3;
    const m = 2 + (i % 4);
    const signs = ["Plus", "Minus", "Both plus and minus"];
    const limit = kind === 2 ? "all real numbers" : `x ${kind === 1 ? "≤" : "≥"} ${num(h)}`;
    return q(
      `Let f(x) = ${factor(h)}² ${k > 0 ? "+" : "−"} ${Math.abs(k)}. The domain of f is ${limit}. Write the inverse relation in the form y = p ± √(x − r). Then select the sign or signs that match the domain of f.`,
      [
        ["p", h],
        ["r", k],
        ["Sign in front of the root", signs[kind], signs],
        ...inOrder(`output of the inverse at x = ${num(k + m * m)}`, [
          ...(kind === 1 ? [] : [h + m]),
          ...(kind === 0 ? [] : [h - m]),
        ]),
      ],
      "Exchange x and y. Isolate the squared expression. Then take the square root of each side. The domain of f gives the possible outputs.",
    );
  },
);

// ---------- 796: verify inverses by compositions ----------

const VERDICTS = [
  "Inverses: both compositions equal x",
  "Not inverses: only one composition equals x",
  "Not inverses: no composition equals x",
];
const verdict = (k: number): Field => ["Conclusion", VERDICTS[k], VERDICTS];
const minusA = (a: number, inside: string) => `${inside} ${a > 0 ? "−" : "+"} ${Math.abs(a)}`;

const verifyInverses = rotate(
  (i) => {
    const a = [6, 4, -3, 5, -2, 8, 3, -4, 2, 7, -5, 9, 10, -6, 12][i];
    const b = [-2, 7, 6, -8, 9, -3, 6, 8, -7, 4, 10, -6, 5, 3, 24][i];
    // Each form of g occurs with inverse functions and with functions that are not inverses.
    const [quotient, inverse] = [i % 2 === 1, i % 4 === 1 || i % 4 === 2];
    const top = inverse ? -b : b;
    const d = quotient || inverse ? top / a : [3, 3, 1, -1][i / 4];
    const g = quotient
      ? `(${poly([1, top])})/${a < 0 ? `(${num(a)})` : a}`
      : `${a < 0 ? "−" : ""}x/${Math.abs(a)} ${d > 0 ? "+" : "−"} ${Math.abs(d)}`;
    return q(
      `Let f(x) = ${poly([a, b])} and g(x) = ${g}. Simplify both compositions. Write each result as mx + c. Decide whether f and g are inverse functions. ${FRACTION}`,
      [
        ["f(g(x)): constant c", inverse ? 0 : a * d + b],
        ["g(f(x)): constant c", inverse ? 0 : b / a + d],
        verdict(inverse ? 0 : 2),
      ],
      "Put the full rule of the inner function in place of x in the outer function. Then simplify.",
    );
  },
  (i) => {
    const a = [2, 5, 3, 1, 4, 6, 7, 2, 8, 3, 5, 9, 10, 11, 12][i];
    const kind = [0, 1, 3, 2, 3, 1][i % 6];
    const m = 1 + ((i * 2) % 5) + (kind === 3 ? 0 : 2);
    const s = kind === 2 || kind === 1 ? -a - 1 - (i % 4) : 1 + (i % 5);
    const f = `(x + ${a})²`;
    const domain = [`x ≥ −${a}`, "all real numbers", `x ≤ −${a}`, `x ≥ −${a}`][kind];
    const g = [`√x − ${a}`, `√x − ${a}`, `−√x − ${a}`, `√x + ${a}`][kind];
    // On x ≥ −a, |x + a| − a is also equal to x. Thus kind 0 shows a different expression.
    const forms = ["x", `${kind ? "" : "−"}|x + ${a}| − ${a}`, `x + ${2 * a}`, `−x − ${2 * a}`];
    const outer = [m, m, m, m + 2 * a][kind] ** 2;
    const inner = [s, Math.abs(s + a) - a, s, s + 2 * a][kind];
    return q(
      `Let f(x) = ${f}. The domain of f is ${domain}. Let g(x) = ${g} for x ≥ 0. Check both compositions on their domains.`,
      [
        [`f(g(${m * m}))`, outer],
        [`g(f(${num(s)}))`, inner],
        [
          "Simplest form of g(f(x)) on the full domain of f",
          forms[[0, 1, 0, 2][kind]],
          [...forms].sort(),
        ],
        verdict([0, 1, 0, 2][kind]),
      ],
      "The square root of a square is an absolute value. Use the domain of f to simplify it.",
    );
  },
  (i) => {
    const a = [13, 5, 7, 3, 11, 2, 6, 9, 4, 10, 12, 8, 15, 1, 14][i];
    const kind = i % 3;
    const m = 2 + (i % 5) + (kind ? 0 : Math.ceil(Math.sqrt(a)));
    const k = [`(x − ${a})² for all real x`, `x² − ${a} for x ≥ 0`, `x² − ${a} for all real x`][
      kind
    ];
    return q(
      `Let h(x) = √(x + ${a}) for x ≥ −${a}. Let k(x) = ${k}. Write h(k(x)) as √((x − B)² + C). Do not expand the square. Then check the other composition. Decide whether h and k are inverse functions.`,
      [
        ["B", kind ? 0 : a],
        ["C", kind ? 0 : a],
        [`k(h(${num(m * m - a)}))`, kind ? m * m - a : (m - a) ** 2],
        verdict([2, 0, 1][kind]),
      ],
      "Put k(x) under the root in h. Combine the numbers in the radicand. Remember that √(x²) = |x|. Then use the domain of k.",
    );
  },
  (i) => {
    const a = [2, -3, 5, -1, 4, -6, 3, -2, 7, -4, 1, -5, 6, -7, 8][i];
    const inverse = i % 2 === 0;
    const t = [2, -1, 3, -2, 1][i % 5];
    const s = [1, 4, -2, 3, -3, 2, 5][i % 7];
    const shift = inverse ? 0 : 2 * a;
    return q(
      `Let f(x) = ${factor(-a)}³ and g(x) = ${minusA(inverse ? a : -a, "∛x")}. Check both compositions for all real numbers.`,
      [
        [`f(g(${num(t ** 3)}))`, (t + shift) ** 3],
        [`g(f(${num(s)}))`, s + shift],
        ["Simplify g(f(x)) to the form x + c. Give c", shift],
        verdict(inverse ? 0 : 2),
      ],
      "Work from the inner function to the outer function. The cube root of a cube is the original expression.",
    );
  },
);

// ---------- 801: add, subtract and multiply radicals ----------

const PRIMES: [number, number][] = [
  [2, 5],
  [3, 2],
  [5, 3],
  [2, 7],
  [3, 5],
  [7, 2],
  [5, 2],
  [2, 3],
  [3, 7],
  [7, 5],
  [6, 5],
  [2, 11],
  [5, 6],
];
const rad = (r: number) => `√${r}`;

const radicalOperations = (i: number) => {
  const [r, s] = at(PRIMES, i);
  const a = 2 + ((i * 2) % 5);
  const b = 3 + (i % 3) + (a === 3 + (i % 3) ? 2 : 0);
  const [p, t] = [1 + (i % 4), [-2, 3, -5, 2, -3, 4, -1][i % 7]];
  const plus = i % 2 === 0;
  return q(
    `Let A = ${sum([1, rad(a * a * r)], [p, rad(s)])} and B = ${sum([1, rad(b * b * r)], [t, rad(s)])}. Write A ${plus ? "+" : "−"} B as m√${r} + n√${s}. Write AB as P + Q√${r * s}.`,
    [
      ["m", plus ? a + b : a - b],
      ["n", plus ? p + t : p - t],
      ["P", a * b * r + p * t * s],
      ["Q", a * t + b * p],
    ],
    "First simplify each radical. Then combine the like radicals. For AB, multiply each term of A by each term of B.",
  );
};

// ---------- 802: rationalize the denominator ----------

/** Writes n as outside^k · inside with no k-th power factor in the inside number. */
const extract = (n: number, k: number) => {
  let [outside, inside] = [1, n];
  for (let f = 2; f ** k <= inside; f++)
    while (inside % f ** k === 0) [outside, inside] = [outside * f, inside / f ** k];
  return [outside, inside];
};
const DIFFERENCES: [number, number][] = [
  [7, 3],
  [5, 2],
  [3, 2],
  [11, 5],
  [6, 5],
  [10, 3],
  [7, 2],
  [5, 3],
  [13, 3],
  [11, 2],
  [2, 7],
  [3, 5],
];
const LOWEST =
  "P, Q and R are integers with no common factor greater than 1, and R is positive. P or Q can be negative.";

const rationalize = rotate(
  (i) => {
    const [a, b] = at(DIFFERENCES, i);
    const minus = (i + Math.floor(i / 12)) % 2 === 0;
    const c = (a - b) * [2, 3, 1, 1, 4, 2, 1, 3, 1, 1, 1, 2][i % 12] || 1;
    const top = i % 3 === 2 ? Math.abs(c) + 1 : Math.abs(c);
    const k = top / (a - b);
    const both = [`√${a} + √${b}`, `√${a} − √${b}`];
    return q(
      `Rationalize the denominator of ${top}/(${both[minus ? 1 : 0]}). Write the result as m√${a} + n√${b}. ${FRACTION}`,
      [
        choice(
          "Expression to multiply the numerator and the denominator by",
          both[minus ? 0 : 1],
          both[minus ? 1 : 0],
          `√${a}`,
          `√${a * b}`,
        ),
        ["m", k],
        ["n", minus ? k : -k],
      ],
      "Use the conjugate. It has the same two terms and the opposite sign between them. The denominator becomes a difference of squares.",
    );
  },
  (i) => {
    const a = at([7, 3, 5, 2, 6, 11, 3, 10, 7, 5, 2, 13], i);
    const k = at([2, 3, 2, 3, 1, 1, 2, 1, 1, 3, 5], i);
    const d = at([5, 4, 3, 5, 2, 3, 5, 4, 3, 7], i);
    const c = at([4, 6, 11, 5, 3, 8, 13, 9, 4, 2, 7, 6, 10], i);
    const minus = i % 3 !== 1;
    const [P, Q, R] = lowest(c * k, minus ? c * d : -c * d, k * k * a - d * d);
    return q(
      `Rationalize the denominator of ${c}/(${sum([k, rad(a)])} ${minus ? "−" : "+"} ${d}). Write the result as (P√${a} + Q)/R. ${LOWEST}`,
      [
        ["P", P],
        ["Q", Q],
        ["R", R],
      ],
      "Multiply the numerator and the denominator by the conjugate of the denominator. Square each term of the denominator.",
    );
  },
  (i) => {
    const a = at([5, 3, 7, 2, 6, 11, 10, 5, 13, 3, 7, 2], i);
    const [m, n] = at(
      [
        [1, 2],
        [4, 1],
        [3, 2],
        [5, 1],
        [2, 1],
        [-1, 3],
        [2, 3],
        [6, 1],
        [-2, 3],
        [2, 5],
        [-4, 1],
      ],
      i,
    );
    const minus = i % 2 === 0;
    const t = minus ? n : -n;
    const [P, Q, R] = lowest(m + t, a + m * t, a - n * n);
    return q(
      `Rationalize the denominator of (√${a} ${m > 0 ? "+" : "−"} ${Math.abs(m)})/(√${a} ${minus ? "−" : "+"} ${n}). Write the result as (P√${a} + Q)/R. ${LOWEST}`,
      [
        ["P", P],
        ["Q", Q],
        ["R", R],
      ],
      "Multiply both parts of the fraction by the conjugate of the denominator. The new numerator is a product of two binomials.",
    );
  },
);
/** Fractions in lowest terms, in a mixed order. */
const fractionsOf = (tops: number[], bottoms: number[]) => {
  const list = tops
    .flatMap((n) => bottoms.map((d): [number, number] => [n, d]))
    .filter(([n, d]) => gcd(n, d) === 1);
  let step = Math.floor(list.length * 0.618);
  while (gcd(step, list.length) !== 1) step += 1;
  return list.map((_, i) => list[(i * step) % list.length]);
};
const rootFractions = later(() =>
  fractionsOf([5, 6, 7, 3, 10, 11, 14, 15], [12, 8, 18, 20, 27, 6, 7, 45, 24]),
);
const cubeFractions = later(() =>
  fractionsOf([250, 24, 54, 5, 81, 16, 7, 40, 128], [7, 5, 4, 2, 3, 9, 25]),
);
const rationalizeRoot = rotate(
  (i) => {
    const [n, d] = at(rootFractions(), i);
    const root = i % 2 === 0;
    const p = 2 + (i % 5);
    const [out, inside] = root ? extract(n * d, 2) : extract(d, 2);
    const [P, R] = root ? lowest(out, d) : lowest(p * n * out, d);
    const text = root ? `√(${n}/${d})` : `${p * n}/√${d}`;
    return q(
      `Write ${text} in simplest form as P√N/R. The radicand N has no square factor greater than 1. P and R are positive integers with no common factor greater than 1.`,
      [
        ["P", P],
        ["N", inside],
        ["R", R],
      ],
      `${root ? "Write the root of the numerator over the root of the denominator. " : ""}Simplify the root in the denominator. Then multiply by a root that makes the denominator an integer.`,
    );
  },
  (i) => {
    const [n, d] = at(cubeFractions(), i);
    const [out, inside] = extract(n * d * d, 3);
    const [P, R] = lowest(out, d);
    return q(
      `Write ∛${n}/∛${d} in simplest form as P∛N/R. The radicand N has no cube factor greater than 1. P and R are positive integers with no common factor greater than 1.`,
      [
        ["P", P],
        ["N", inside],
        ["R", R],
      ],
      "Simplify the numerator first. Then multiply by a cube root that makes a perfect cube in the denominator.",
    );
  },
);

// ---------- 837: excluded inputs ----------

const excludedInputs = rotate(
  (i) => {
    const [p, r, s] = pick(THREE, i, 331, mixedZeros);
    const m = i % 3;
    const [k, l] = [3 + (i % 4), 5 + ((i * 3) % 7)];
    const values = m ? [0, p, r] : [p, r];
    const top = `${k}y${factor(p, "y")}(${poly(fromRoots(1, s, -s - 1), "y")})`;
    const quadratic = poly(fromRoots(1, p, r), "y");
    const bottom = m ? `${l}y${power(m)}(${quadratic})` : quadratic;
    return q(
      `Find all values of y that the original denominator of ${over(top, bottom)} excludes. Do not cancel factors first.`,
      inOrder("excluded value", values),
      "Set the full original denominator equal to 0. Factor it. Then set each factor equal to 0.",
    );
  },
  (i) => {
    const [p, r, s] = pick(THREE, i, 577, mixedZeros);
    const [a, b] = [2 + (i % 6), 3 + ((i * 5) % 7)];
    const [low, middle, high] = [p, r, s].sort((x, y) => x - y);
    return q(
      `You must add the expressions ${over(String(a), expanded(1, p, r))} and ${over(sum([1, "x"], [b, ""]), expanded(1, p, s))}. Before you add, find all values of x that the original denominators exclude.`,
      [
        ["Least excluded value", low],
        ["Middle excluded value", middle],
        ["Greatest excluded value", high],
      ],
      "Factor each denominator. A value is excluded if it makes one or more of the original denominators equal to 0.",
    );
  },
  (i) => {
    const [p, r, s, t] = pick(FOUR, i, 1511, mixedZeros);
    const divisorZero = i % 3 === 1 ? p : s;
    const values = [p, r, divisorZero, t];
    return q(
      `Look at the division ${over(poly([2, 2 * i + 3]), expanded(1, p, r))} ÷ ${over(poly([1, -divisorZero]), poly([1, -t]))}. Find all values of x that make a denominator or the divisor equal to 0.`,
      [
        ...inOrder("excluded value", values),
        ["Value that makes the divisor equal to 0", divisorZero],
      ],
      "Check both denominators. Then check the numerator of the divisor, because you cannot divide by 0.",
    );
  },
);
const linearExcluded = (i: number) => {
  const b = at([3, 2, 5, 4, 7, 6, 8, 9], i);
  const c = at([4, -5, -7, 9, 3, -8, 11, -2, -13, 10, 1], i);
  const [a, k] = [at([-5, 2, 6, -1, 8, 3, -4], i), at([2, -3, 1, 5, -2, 4], i)];
  const [d, e] = [2 + (i % 4), at([9, 4, 7, 14, 5, 12, 1, 20, 15, 8, 3, 11, 10], i)];
  return q(
    `Find the value of x that is not in the domain of each reciprocal function. Function f: f(x) = ${over(num(a), poly([b, c]))} ${k > 0 ? "+" : "−"} ${Math.abs(k)}. Function g: g(x) = ${3 + (i % 5)}/(${e} − ${d}x). ${FRACTION}`,
    [
      ["Excluded value for f", -c / b],
      ["Excluded value for g", e / d],
    ],
    "Set only the denominator equal to 0. Solve this linear equation. The other numbers in the rule have no effect.",
  );
};

// ---------- 838: complex fractions ----------

const bracket = (s: string) => `[${s}]`;

/** A sum of two fractions that is equal to k/(x − r). The value p is excluded and does not stay. */
const reducedSum = (i: number, k: number, p: number, r: number) => {
  // The sum is (k + u)/(x − p) + (−ux + w)/[(x − p)(x − r)].
  const u = at([0, 2, 1, 0, 3], i);
  const [slope, constant] = [-u, (k + u) * r - k * p];
  const minus = (slope || constant) < 0;
  const second = sum([minus ? -slope : slope, "x"], [minus ? -constant : constant, ""]);
  return `${over(num(k + u), poly([1, -p]))} ${minus ? "−" : "+"} ${over(second, expanded(1, p, r))}`;
};
const complexFractions = rotate(
  (i) => {
    const [p, r, s, t] = pick(FOUR, i, 1319, mixedZeros);
    const k = 2 + (i % 4);
    return q(
      `Simplify the complex fraction ${bracket(reducedSum(i, k, p, r))} / ${bracket(over(poly([1, -s]), expanded(1, r, t)))}. Write the result as N(x + A)/(x + B). ${NEGATIVE}`,
      [
        ["N", k],
        ["A", -t],
        ["B", -s],
        ["Value of x that makes the lower fraction equal to 0", s],
      ],
      "Write the two upper fractions as one fraction in lowest terms. Then multiply by the reciprocal of the lower fraction. Factor and cancel.",
    );
  },
  (i) => {
    const [p, r, s, t] = pick(FOUR, i, 2017, mixedZeros);
    const k = 2 + (i % 4);
    return q(
      `Simplify the complex fraction ${bracket(over(poly([1, -s]), expanded(1, r, t)))} / ${bracket(reducedSum(i + 2, k, p, r))}. Write the result as (x + A)/[K(x + B)]. ${NEGATIVE}`,
      [
        ["A", -s],
        ["K", k],
        ["B", -t],
        ["Excluded value of x that is not in the upper fraction", p],
      ],
      "Write the two lower fractions as one fraction in lowest terms. Then multiply the upper fraction by its reciprocal. Factor and cancel.",
    );
  },
);

// ---------- 839: simplify rational expressions ----------

const simplify = rotate(
  (i) => {
    const [p, s, r] = pick(THREE, i, 733, mixedZeros);
    return q(
      `Simplify ${over(expanded(1, p, s), expanded(1, p, r))}. Write the result as (x + A)/(x + B). Then find the values that the original denominator excludes. ${NEGATIVE}`,
      [["A", -s], ["B", -r], ...inOrder("excluded value", [p, r])],
      "Factor the numerator and the denominator. Cancel the common factor. Use the original denominator for the excluded values.",
    );
  },
  (i) => {
    const [p, s, r] = pick(THREE, i, 911, mixedZeros);
    const opposite = `(${p > 0 ? `${p} − x` : `−x − ${-p}`})`;
    return q(
      `Simplify ${over(expanded(1, p, s), `${opposite}${factor(r)}`)}. Write the result as N(x + A)/(x + B). Also find the excluded value that the simplified form does not show. ${NEGATIVE}`,
      [
        ["N", -1],
        ["A", -s],
        ["B", -r],
        ["Excluded value that the simplified form does not show", p],
      ],
      "Factor the numerator. Look for opposite factors, such as x − 5 and 5 − x. Their quotient is −1.",
    );
  },
);

// ---------- 840: multiply and divide rational expressions ----------

const mono = (c: number, ...powers: [string, number][]) =>
  sum([
    c,
    powers
      .filter(([, n]) => n > 0)
      .map(([v, n]) => v + power(n))
      .join(""),
  ]);

const multiplyDivide = rotate(
  (i) => {
    const [p, a, r, b] = pick(FOUR, i, 1231, mixedZeros);
    const u = [-9, 8, 9, -8, 7, -7][i % 6];
    return q(
      `Find the product ${over(expanded(1, p, a), expanded(1, r, b))} · ${over(expanded(1, r, u), expanded(1, p, u))}. Write the result as (x + A)/(x + B). Then find the excluded values. ${NEGATIVE}`,
      [["A", -a], ["B", -b], ...inOrder("excluded value of x", [p, r, b, u])],
      "Factor all four polynomials. Cancel a factor only when it is in a numerator and in a denominator. Use the original denominators for the excluded values.",
    );
  },
  (i) => {
    const [p, a, r, b] = pick(FOUR, i, 1597, mixedZeros);
    const u = [8, -9, 7, -8, 9, -7, 10][i % 7];
    return q(
      `Find the quotient ${over(expanded(1, p, a), expanded(1, r, b))} ÷ ${over(expanded(1, p, u), expanded(1, r, u))}. Write the result as (x + A)/(x + B). Then find the excluded values. ${NEGATIVE}`,
      [["A", -a], ["B", -b], ...inOrder("excluded value of x", [p, r, b, u])],
      "Multiply by the reciprocal of the divisor. Factor all four polynomials and cancel. For the excluded values, use each original denominator and the numerator of the divisor.",
    );
  },
);
const multiplyDivideMonomials = rotate(
  (i) => {
    const [a, b, c, d] = at(
      [
        [3, 8, 12, 9],
        [5, 6, 9, 10],
        [4, 15, 5, 14],
        [7, 12, 8, 21],
        [6, 25, 10, 9],
        [2, 9, 15, 4],
        [9, 16, 4, 15],
        [10, 21, 14, 25],
        [8, 5, 15, 16],
        [3, 20, 25, 18],
        [14, 9, 6, 35],
        [5, 18, 27, 20],
      ],
      i,
    );
    const [e, f] = [1 + ((i + Math.floor(i / 12)) % 3), 1 + ((i * 2) % 3)];
    const [j, k, l, m] = [2 + (i % 2), 1 + (i % 2), 1 + ((i + 1) % 2), 2 + (i % 3)];
    const [top, bottom] = lowest(a * c, b * d);
    return q(
      `Find the product ${over(mono(a, ["x", e]), mono(b, ["y", f]))} · ${over(mono(c, ["x", j], ["y", k]), mono(d, ["x", l], ["y", m]))}. Assume that no variable is 0. Write the result as Axᵐ/(Byⁿ) in lowest terms with positive integers.`,
      [
        ["A", top],
        ["Exponent m of x", e + j - l],
        ["B", bottom],
        ["Exponent n of y", f + m - k],
      ],
      "Multiply the numerators. Multiply the denominators. Then divide out the common factors of the numbers and of each variable.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(
      [
        [10, 6, 30, 4],
        [8, 9, 10, 21],
        [15, 14, 9, 7],
        [6, 35, 12, 25],
        [9, 8, 15, 14],
        [4, 27, 16, 45],
        [21, 10, 14, 15],
        [5, 12, 20, 9],
        [12, 5, 18, 25],
        [7, 6, 28, 15],
        [16, 9, 20, 27],
        [3, 22, 9, 11],
      ],
      i,
    );
    const [e, f, g] = [4 + ((i + Math.floor(i / 12)) % 3), 1 + (i % 2), 1 + ((i * 2) % 3)];
    const h = 2 + (i % 3);
    const [top, bottom] = lowest(a * d, b * c);
    return q(
      `Find the quotient ${over(mono(a, ["d", e]), mono(b, ["c", f], ["d", 1]))} ÷ ${over(mono(c, ["c", h], ["d", 2]), mono(d, ["c", g]))}. Assume that no variable is 0. Write the result as Adᵐ/(Bcᵏ) in lowest terms with positive integers.`,
      [
        ["A", top],
        ["Exponent m of d", e - 3],
        ["B", bottom],
        ["Exponent k of c", f + h - g],
      ],
      "Multiply by the reciprocal of the second fraction. Then subtract exponents for each variable.",
    );
  },
);

// ---------- 841: add and subtract rational expressions ----------

const signed = (x: number) => (x > 0 ? "+" : "−");

const addSubtract = rotate(
  (i) => {
    // k/[(x − p)(x − a)] + m/[(x − p)(x − b)] has the numerator (k + m)(x − p).
    const [p, a, b] = pick(THREE, i, 641, mixedZeros);
    const [k0, m0] = lowest(p - a, b - p);
    const flip = k0 < 0 ? -1 : 1;
    const [k, m] = [k0 * flip, m0 * flip];
    const [low, high] = ends([-a, -b]);
    return q(
      `Simplify ${over(String(k), expanded(1, p, a))} ${m < 0 ? "−" : "+"} ${over(String(Math.abs(m)), expanded(1, p, b))}. Reduce the result to lowest terms. Write it as N/[(x + A)(x + B)] with A < B. ${NEGATIVE}`,
      [
        ["N", k + m],
        ["A", low],
        ["B", high],
        ["Excluded value that the simplified form does not show", p],
      ],
      "Factor both denominators. The least common denominator uses the shared factor one time. Combine the numerators. Then look for a common factor.",
    );
  },
  (i) => {
    const [p, r] = pick(TWO, i, 29, mixedZeros);
    const k = 1 + (i % 5);
    // first/(x − p) + (ux + v)/[(x − p)(x − r)] = k/(x − r). In half of the questions, u is not 0.
    const first = i % 2 ? k + at([2, 3, 1, 5, 4], (i - 1) / 2) : k;
    const [u, v] = [k - first, first * r - k * p];
    const minus = (u || v) < 0;
    const second = sum([minus ? -u : u, "x"], [minus ? -v : v, ""]);
    return q(
      `Simplify ${over(num(first), poly([1, -p]))} ${minus ? "−" : "+"} ${over(second, expanded(1, p, r))}. Reduce the result to lowest terms. Write it as N/(x + C). ${NEGATIVE}`,
      [
        ["N", k],
        ["C", -r],
        ["Excluded value that the simplified form does not show", p],
      ],
      "Write both fractions with the least common denominator. Combine the numerators. Then look for a common factor.",
    );
  },
);
/** Fractions in lowest terms. */
const FIRST_FRACTIONS = [
  [7, 4],
  [5, 6],
  [3, 8],
  [2, 9],
  [1, 6],
  [5, 12],
  [4, 9],
];
const SECOND_FRACTIONS = [
  [3, 10],
  [1, 9],
  [5, 6],
  [7, 12],
  [4, 15],
  [3, 8],
  [1, 14],
  [2, 15],
  [5, 4],
  [9, 10],
  [3, 5],
];
const addMonomials = (i: number) => {
  const [a, p] = at(FIRST_FRACTIONS, i);
  const [b, r] = at(SECOND_FRACTIONS, i);
  const s = i % 4 < 2 ? 1 : -1;
  const L = lcm(p, r);
  const [A, B] = [(a * L) / p, (s * b * L) / r];
  const kind = i % 3;
  const [first, second, form] = [
    [`${p}x`, `${r}x²`, "(Ax + B)/(Cx²)"],
    [`${p}x`, `${r}y`, "(Ay + Bx)/(Cxy)"],
    [`${p}x²`, `${r}xy`, "(Ay + Bx)/(Cx²y)"],
  ][kind];
  return q(
    `Simplify ${over(String(a), first)} ${signed(s)} ${over(String(b), second)}. Use the least common denominator. Write the result as ${form} with C > 0. ${NEGATIVE}`,
    [
      ["A", A],
      ["B", B],
      ["C", L],
    ],
    "Find the least common multiple of the two numbers. Then find the greatest power of each variable. Rewrite each fraction before you combine.",
  );
};

// ---------- 842: transformations of reciprocal functions ----------

const reciprocal = (a: number, h: number, k: number) =>
  `${over(num(a), poly([1, -h]))}${k ? ` ${signed(k)} ${Math.abs(k)}` : ""}`;

const BRANCHES = [
  "Upper right and lower left",
  "Upper left and lower right",
  "Upper left and upper right",
  "Lower left and lower right",
];
const hyperbola = (a: number, h: number, k: number, description: string): Chart => {
  const near = Math.abs(a) / 6;
  const f = (x: number) => a / (x - h) + k;
  const [left, right] = [samples(h - 6, h - near, 40, f), samples(h + near, h + 6, 40, f)];
  return {
    kind: "curve",
    points: [...left, ...right],
    split: left.length,
    // One dashed path draws both asymptotes.
    comparison: [
      [h, k + 6],
      [h, k - 6],
      [h, k],
      [h - 6, k],
      [h + 6, k],
    ],
    description,
  };
};
/** a and a divisor of a. */
const SCALES: [number, number][] = [
  [2, 1],
  [-4, 2],
  [6, -3],
  [-5, 1],
  [3, -1],
  [-6, 2],
  [4, -2],
  [-2, -1],
  [5, -1],
  [-3, 3],
  [6, 2],
  [-4, -4],
];

const transformations = rotate(
  (i) => {
    const [h, k] = pick(TWO, i, 43);
    const [d, y] = pick(TWO, i, 59, ([, v]) => v !== k);
    return q(
      `A reciprocal graph has the asymptotes x = ${num(h)} and y = ${num(k)}. It passes through (${num(h + d)}, ${num(y)}). Write its function as g(x) = a/(x − h) + k. Then describe the graph.`,
      [
        ["h", h],
        ["k", k],
        ["a", (y - k) * d],
        [
          "Position of the branches relative to the two asymptotes",
          BRANCHES[(y - k) * d > 0 ? 0 : 1],
          BRANCHES,
        ],
      ],
      "Get h and k from the asymptotes. Substitute the coordinates of the point for x and g(x). Then solve for a. The sign of a gives the position of the branches.",
    );
  },
  (i) => {
    const [a, step] = at(SCALES, i * 5 + 2);
    const h = at([2, -3, 1, 4, -1, 3, -2, -4], i);
    // The given point must not be the y-intercept, because the question asks for it.
    const d = h + step === 0 ? -step : step;
    const k = at([-2, 1, 3, -1, 2, -3, 4], i);
    const point = `(${num(h + d)}, ${num(a / d + k)})`;
    return q(
      `The graph shows a reciprocal function and its dashed asymptotes. The graph passes through ${point}. Write the function as g(x) = a/(x − h) + k. Then find the y-intercept. ${FRACTION}`,
      [
        ["h", h],
        ["k", k],
        ["a", a],
        ["y-intercept", k - a / h],
      ],
      "Read the position of each dashed line. Then use the given point to find a. Substitute 0 for x to find the y-intercept.",
      hyperbola(
        a,
        h,
        k,
        `A curve with two branches and two dashed asymptotes. The curve passes through ${point} and ${`(${num(h - d)}, ${num(k - a / d)})`}.`,
      ),
    );
  },
  (i) => {
    const [h, k] = pick(TWO, i, 83);
    const y = at([5, -3, 2, 7, -6, 1, 4, -2, 9, -5, 3, 6], i);
    const value = y === k ? y + 1 : y;
    const a = (value - k) * -h;
    return q(
      `Let g(x) = a/(x − h) + k. The domain of g is all real numbers except ${num(h)}. The range is all real numbers except ${num(k)}. The y-intercept is ${num(value)}. Write the function. Then find the zero of g. ${FRACTION}`,
      [
        ["h", h],
        ["k", k],
        ["a", a],
        ["Zero of g: x =", h - a / k],
      ],
      "The number that is not in the domain is h. The number that is not in the range is k. Use the point on the y-axis to find a.",
    );
  },
);

// ---------- 843: reciprocal graphs from tables ----------

const TRENDS = (k: number) => [
  "It increases without bound",
  "It decreases without bound",
  `It approaches ${num(k)}`,
];

const reciprocalTables = rotate(
  (i) => {
    const n = at([1, -6, 4, 12, -2, 6, -12, 8, -1, 3, -8, 2], i);
    const h = at([1, -2, 3, 7, 4, -1, 2, -3, 5, -4, -5], i);
    const xs = [h - 4, h - 1, h + 2, h + 3];
    const ys = xs.map((x) => n / (x - h));
    return q(
      `Complete a table for f(x) = ${over(num(n), poly([1, -h]))} at x = ${xs.map(num).join(", ")}. Then find the vertical asymptote. ${FRACTION}`,
      [...xs.map((x, j): Field => [`f(${num(x)})`, ys[j]]), ["Vertical asymptote: x =", h]],
      "Substitute each input in the denominator first. Then divide. The function has no value where the denominator is 0.",
      graphInputs(xs, ys, "The points of the table that you enter."),
    );
  },
  (i) => {
    const n = at([1, -2, 3, -1, 4, -3, 2, -4, 5, -5, 6, -6], i);
    const [h, k] = pick(TWO, i, 47);
    const kind = i % 3;
    const s = kind === 1 ? -1 : 1;
    const f = (x: number) => round(n / x + k, 4);
    const inputs = kind === 2 ? [10, 100] : [0.1 * s, 0.01 * s];
    const trends = TRENDS(k);
    return q(
      `Complete a table for f(x) = ${reciprocal(n, h, k)}. Then use the table to describe the graph.`,
      [
        ...inputs.map((d): Field => [`f(${num(round(h + d, 2))})`, f(d)]),
        [
          kind === 2
            ? "What happens to f(x) when x increases without bound?"
            : `What happens to f(x) when x approaches the vertical asymptote from the ${s > 0 ? "right" : "left"}?`,
          kind === 2 ? trends[2] : trends[n * s > 0 ? 0 : 1],
          trends,
        ],
        ["Vertical asymptote: x =", h],
        ["Horizontal asymptote: y =", k],
      ],
      "Subtract in the denominator first. Then compare the two outputs. Think about a third input that continues the pattern.",
    );
  },
  (i) => {
    const h = at([4, -3, -5, 7, 1, -2, 6, -8], i);
    const n = at([-3, 5, 2, -1, 7, -8, 3, -5, 4, -6, 1, -10], i);
    const v = num(h);
    const above = [`x > ${v}`, `x < ${v}`, "x > 0", "x < 0"];
    const [left, right] = [h - 1 - (i % 3), h + 2 + (i % 2)];
    return q(
      `Make a table with one input on each side of the vertical asymptote of f(x) = ${over(num(n), poly([1, -h]))}. Then describe the graph. ${FRACTION}`,
      [
        [`f(${num(left)})`, n / (left - h)],
        [`f(${num(right)})`, n / (right - h)],
        ["Vertical asymptote: x =", h],
        ["Horizontal asymptote: y =", 0],
        ["For which inputs are the outputs positive?", above[n > 0 ? 0 : 1], above],
      ],
      "Find the input that makes the denominator 0. Then compare the signs of the outputs on its two sides.",
    );
  },
);

// ---------- 845: zeros of rational functions ----------

const rationalZeros = rotate(
  (i) => {
    const [p, zero, r] = pick(THREE, i, 487, mixedZeros);
    const [low, high] = ends([p, r]);
    return q(
      `Find the real zeros of f(x) = ${over(expanded(1, p, zero), expanded(1, p, r))}. Check each zero of the numerator in the original denominator.`,
      [
        ["Least input that is not in the domain", low],
        ["Greatest input that is not in the domain", high],
        ["Zero of f", zero],
        ["Zero of the numerator that is not a zero of f", p],
      ],
      "Factor the numerator and the denominator. An input that makes the original denominator 0 cannot be a zero of the function.",
    );
  },
  (i) => {
    const [p, y, z, s] = pick(FOUR, i, 5701, mixedZeros);
    const [low, high] = ends([y, z]);
    return q(
      `Find the real zeros of f(x) = ${over(`${factor(p)}(${expanded(1, y, z)})`, expanded(1, p, s))}.`,
      [
        ["Smaller zero of f", low],
        ["Greater zero of f", high],
        ["Zero of the numerator that is not in the domain of f", p],
      ],
      "Find the inputs that make the original denominator 0. Then solve numerator = 0. Compare the two lists.",
    );
  },
);

// ---------- 848: analyze rational functions ----------

const analyzeRational = (i: number) => {
  const [p, z, r] = pick(THREE, i, 967, mixedZeros);
  const [m, n] = lowest(at([2, 1, 5, 3, 4, 7], i), at([1, 3, 2, 4, 5], i));
  const [top, bottom] = [`(${expanded(1, p, z)})`, `(${expanded(1, p, r)})`];
  const rises = (r - z) * m * n > 0;
  return q(
    `Analyze f(x) = ${m === 1 ? top : `${m}${top}`}/${n === 1 ? bottom : `[${n}${bottom}]`} before you draw its graph. One common factor cancels. ${FRACTION}`,
    [
      ["x-coordinate of the hole", p],
      ["Vertical asymptote: x =", r],
      ["Horizontal asymptote: y =", m / n],
      ["Zero of f: x =", z],
      ["y-intercept", (m * z) / (n * r)],
      [
        "What happens to f(x) when x approaches the vertical asymptote from the right?",
        TRENDS(m)[rises ? 0 : 1],
        TRENDS(m).slice(0, 2),
      ],
    ],
    "Factor both polynomials. The factor that cancels gives the hole. The factor that remains in the denominator gives the vertical asymptote. The two leading coefficients give the horizontal asymptote.",
  );
};

// ---------- 849: vertical asymptotes ----------

const PLACES = ["Hole", "Vertical asymptote", "Zero", "None of these"];

const verticalAsymptotes = rotate(
  (i) => {
    const [p, z, r] = pick(THREE, i, 773, mixedZeros);
    const kind = i % 3;
    return q(
      `Factor and cancel to analyze g(x) = ${over(expanded(1, p, z), expanded(1, p, r))}.`,
      [
        ["Vertical asymptote: x =", r],
        ["Excluded input that does not give a vertical asymptote", p],
        [`Feature of the graph at x = ${num([p, r, z][kind])}`, PLACES[kind], PLACES],
      ],
      "Find the zeros of the original denominator. Cancel the common factor. Then see which factor remains in the denominator.",
    );
  },
  (i) => {
    const [p, r, z] = pick(THREE, i, 541, mixedZeros);
    const kind = i % 3;
    const [text, inputs, lines] = [
      [over(expanded(1, p, r), `${factor(p)}²`), 1, [p]],
      [over(`${factor(p)}²`, expanded(1, p, r)), 2, [r]],
      [over(expanded(1, p, z), `${factor(p)}²${factor(r)}`), 2, [p, r]],
    ][kind] as [string, number, number[]];
    return q(
      `Find the vertical asymptotes of p(x) = ${text}. Compare the number of equal factors in the numerator and in the denominator.`,
      [
        ["Number of different excluded inputs", inputs],
        ["Number of vertical asymptotes", lines.length],
        ...inOrder("x-value of a vertical asymptote", lines),
      ],
      "One factor of the numerator cancels only one equal factor of the denominator. Look for factors that remain in the denominator.",
    );
  },
  (i) => {
    const [p, r, z] = pick(THREE, i, 443, mixedZeros);
    const third = [8, -8, 9, -9][i % 4];
    const [low, high] = ends([r, third]);
    return q(
      `Find the vertical asymptotes of f(x) = ${over(expanded(1, p, z), `${factor(third)}(${expanded(1, p, r)})`)}.`,
      [
        ["Left vertical asymptote: x =", low],
        ["Right vertical asymptote: x =", high],
        ["Excluded input that does not give a vertical asymptote", p],
      ],
      "Factor the numerator and the denominator completely. Then cancel the common factor.",
    );
  },
);

// ---------- 850: holes ----------

const holes = rotate(
  (i) => {
    const [p, r, z] = pick(THREE, i, 619, mixedZeros);
    const [low, high] = ends([p, r]);
    return q(
      `Find both holes in the graph of f(x) = ${over(`${factor(p)}(${expanded(1, r, z)})`, expanded(1, p, r))}. Write the reduced function as y = x + b, with two restrictions on x.`,
      [
        ["b in the reduced function", -z],
        ["Left hole: x-coordinate", low],
        ["Left hole: y-coordinate", low - z],
        ["Right hole: x-coordinate", high],
        ["Right hole: y-coordinate", high - z],
      ],
      "Factor both parts of the fraction. Each factor that cancels gives a hole. Substitute each excluded input in the reduced function.",
    );
  },
  (i) => {
    const [p, z] = pick(TWO, i, 31, mixedZeros);
    return q(
      `Graph f(x) = ${over(expanded(1, p, z), poly([1, -p]))}. The graph is a line with one hole. Find the line y = x + b and the hole.`,
      [
        ["y-intercept b of the line", -z],
        ["Hole: x-coordinate", p],
        ["Hole: y-coordinate", p - z],
      ],
      "Factor the numerator and cancel the common factor. The original denominator still excludes one input. The line passes through the position of the hole.",
    );
  },
  (i) => {
    const [p, z, r] = pick(THREE, i, 839, mixedZeros);
    return q(
      `Find the hole in the graph of f(x) = ${over(expanded(1, p, z), expanded(1, p, r))}. First write the reduced function as (x + A)/(x + B). ${FRACTION}`,
      [
        ["A", -z],
        ["B", -r],
        ["Hole: x-coordinate", p],
        ["Hole: y-coordinate", (p - z) / (p - r)],
      ],
      "Cancel the common factor. Use the zero of that factor as the x-coordinate. Then evaluate the reduced function, not the original function.",
    );
  },
  (i) => {
    const [p, r] = pick(THREE, i, 709, mixedZeros);
    const square = i % 2 === 1;
    return q(
      `Find the hole in the graph of f(x) = ${over(square ? `${factor(p)}²` : poly([1, -p]), expanded(1, p, r))}. Then find the excluded input that does not give a hole. ${FRACTION}`,
      [
        ["Hole: x-coordinate", p],
        ["Hole: y-coordinate", square ? 0 : 1 / (p - r)],
        ["Excluded input that does not give a hole", r],
      ],
      "Find the factor that cancels completely from the denominator. Substitute its zero in the reduced function.",
    );
  },
);

// ---------- 880: degrees and radians ----------

const angle = (top: number, bottom: number) => {
  const [a, b] = lowest(top, bottom);
  return `${a < 0 ? "−" : ""}${Math.abs(a) === 1 ? "" : Math.abs(a)}π${b === 1 ? "" : `/${b}`}`;
};
const PI_NOTE =
  "Give an exact radian measure as a multiple of π. For example, enter −3/4 for −3π/4.";
const FACTORS = ["π/180", "180/π", "π/360", "360/π"];
const DEGREES = [-105, 200, 75, -100, 165, -220, 315, 28, -54, 420, 130, -36];
const RADIANS: [number, number][] = [
  [-11, 12],
  [11, 4],
  [7, 9],
  [-5, 18],
  [13, 6],
  [-7, 5],
  [3, 10],
  [-19, 12],
  [8, 15],
  [-9, 4],
  [17, 18],
  [-13, 20],
];
const TURNS: [number, number, string][] = [
  [3, 4, "A valve"],
  [2, 3, "A dial"],
  [5, 8, "A wheel"],
  [7, 6, "A gear"],
  [4, 9, "A knob"],
  [9, 5, "A pulley"],
  [5, 12, "A valve"],
  [11, 8, "A dial"],
  [3, 10, "A wheel"],
  [7, 3, "A gear"],
  [5, 9, "A knob"],
  [13, 12, "A pulley"],
];

const convertAngles = rotate(
  (i) => {
    const d = DEGREES[i];
    const [n, m] = at(RADIANS, i);
    return q(
      `Convert ${num(d)}° to radians. Then convert ${angle(n, m)} radians to degrees. ${PI_NOTE}`,
      [
        [`${num(d)}° in radians (multiple of π)`, d / 180],
        [`${angle(n, m)} radians in degrees`, (180 * n) / m],
      ],
      "A half turn is 180° or π radians. Write a conversion factor that cancels the original unit.",
    );
  },
  (i) => {
    const toRadians = i % 2 === 0;
    const d = [40, 0, -78, 0, 255, 0, 110, 0, -324, 0, 16, 0][i];
    const [n, m] = at(RADIANS, i + 5);
    const [start, end, answer] = toRadians
      ? [`${num(d)}°`, "radians", d / 180]
      : [`${angle(n, m)} radians`, "degrees", (180 * n) / m];
    return q(
      `Select the conversion factor that changes ${start} to ${end}. Then calculate the exact measure. ${toRadians ? PI_NOTE : ""}`.trim(),
      [
        ["Conversion factor", FACTORS[toRadians ? 0 : 1], FACTORS],
        [toRadians ? "Measure in radians (multiple of π)" : "Measure in degrees", answer],
      ],
      "Put the original unit in the denominator of the factor. The two parts of the factor must measure the same rotation.",
    );
  },
  (i) => {
    const r = [2.5, -1.2, 0.8, 4, -3.1, 5.5, 1.7, -0.6, 3, -2.3, 6.4, 0.35][i];
    const d = [50, -130, 217, 12, -285, 98, 340, -64, 155, 23, -400, 82][i];
    return q(
      `One angle measures ${num(r)} radians. Another angle measures ${num(d)}°. Convert each measure. Use the π key of your calculator and round as the labels say.`,
      [
        [`${num(r)} radians in degrees, to the nearest tenth`, round((r * 180) / Math.PI, 1)],
        [`${num(d)}° in radians, to the nearest hundredth`, round((d * Math.PI) / 180, 2)],
      ],
      "One radian is a little less than 60°. Use this fact to check the size of each result.",
    );
  },
  (i) => {
    const [n, m, name] = TURNS[i];
    const s = i % 2 ? 1 : -1;
    return q(
      `${name} makes ${n}/${m} of a full turn ${s > 0 ? "counterclockwise" : "clockwise"}. A counterclockwise rotation is positive. Find the signed rotation in degrees and in radians. ${PI_NOTE}`,
      [
        ["Rotation in degrees", (s * 360 * n) / m],
        ["Rotation in radians (multiple of π)", (s * 2 * n) / m],
      ],
      "A full turn is 360° or 2π radians. Multiply the full turn by the given fraction.",
    );
  },
  (i) => {
    const [n, m] = [
      [5, 6],
      [3, 4],
      [7, 12],
      [4, 9],
      [6, 5],
      [11, 10],
      [5, 9],
      [13, 15],
      [7, 6],
      [2, 5],
      [17, 12],
      [8, 9],
    ][i];
    const degrees = (180 * n) / m;
    const other = degrees + [8, -10, -5, -5, 12, -2, -12, -9, -15, 3, -20, -4][i];
    const wide = degrees + [-20, 12, -15, 10, -6, -18, 5, -11, 10, -7, -15, 6][i];
    const parts = [
      `P measures ${angle(n, m)} radians`,
      `Q measures ${other}°`,
      `R measures ${angle(wide, 180)} radians`,
    ];
    const values = [degrees, other, wide];
    const names = ["Angle P", "Angle Q", "Angle R"];
    return q(
      `Compare three angles. ${parts.map((p) => `Angle ${p}.`).join(" ")} Convert the measures. ${PI_NOTE}`,
      [
        ["Angle P in degrees", degrees],
        ["Angle Q in radians (multiple of π)", other / 180],
        ["Angle R in degrees", wide],
        ["Greatest angle", names[values.indexOf(Math.max(...values))], names],
      ],
      "Change all three measures to the same unit before you compare them.",
    );
  },
);

// ---------- 881: directed angles ----------

const QUADRANTS = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV", "On an axis"];
const AXES = ["Positive x-axis", "Positive y-axis", "Negative x-axis", "Negative y-axis"];
const place = (degrees: number) => {
  const end = ((degrees % 360) + 360) % 360;
  return QUADRANTS[end % 90 === 0 ? 4 : Math.floor(end / 90)];
};
const DIRECTIONS = ["Clockwise", "Counterclockwise"];

const directedAngles = rotate(
  (i) => {
    const d = [475, -765, 215, 850, -450, -260, 990, -1000, 400, -540, 1155, -70, -630, 700, 1290][
      i
    ];
    const size = Math.abs(d);
    return q(
      `Draw an angle of ${num(d)}° in standard position. Your first three answers draw the angle in the diagram. Use the diagram to check the terminal side.`,
      [
        ["Direction of the rotation", DIRECTIONS[d > 0 ? 1 : 0], DIRECTIONS],
        ["Number of full turns", Math.floor(size / 360)],
        ["Remaining rotation in degrees (from 0 to 359, no sign)", size % 360],
        ["Position of the terminal side", place(d), QUADRANTS],
      ],
      "The sign gives the direction from the positive x-axis. Subtract full turns of 360° until less than one turn remains.",
      {
        kind: "angle",
        points: [],
        description: "The directed rotation that you enter. It starts at the positive x-axis.",
      },
    );
  },
  (i) => {
    const turns = 1 + (i % 3);
    const s = i % 2 ? 1 : -1;
    const quarters = (i * 3 + 1) % 4;
    const past = [35, 20, 50, 12, 65, 28, 80, 5, 42, 73, 15, 57, 38, 81, 24][i];
    const rest = quarters * 90 + past;
    const axis = AXES[(((s * quarters) % 4) + 4) % 4].toLowerCase();
    const total = s * (360 * turns + rest);
    return q(
      `A ray starts on the positive x-axis. It makes ${turns} full ${turns === 1 ? "turn" : "turns"} ${s > 0 ? "counterclockwise" : "clockwise"}. Then it continues in the same direction. In this last turn, it stops ${past}° after it passes the ${axis}. Find the signed measure of the angle.`,
      [
        ["Rotation after the full turns, in degrees (no sign)", rest],
        ["Signed measure of the full angle, in degrees", total],
        ["Position of the terminal side", place(total), QUADRANTS],
      ],
      "Draw the axes. Each quarter turn is 90°. Add the quarter turns, the extra degrees and the full turns. Then use the sign for the direction.",
    );
  },
  (i) => {
    const d = [200, -160, 580, -700, 325, -595, 815, -835, 140, -290, 1090, -1285, 400, -745, 455][
      i
    ];
    const s = Math.sign(d);
    const size = Math.abs(d);
    const quarters = Math.floor((size % 360) / 90);
    return q(
      `Draw an angle of ${num(d)}° in standard position. Find the last axis that the ray passes. Then find how many degrees the ray turns after this axis.`,
      [
        ["Number of full turns", Math.floor(size / 360)],
        ["Last axis that the ray passes", AXES[(((s * quarters) % 4) + 4) % 4], AXES],
        ["Rotation after this axis, in degrees (no sign)", size % 90],
      ],
      "Remove the full turns. Then count quarter turns of 90° from the positive x-axis in the correct direction.",
    );
  },
  (i) => {
    const d = [
      -845, 610, -415, 1330, -1180, 535, -660, 905, -390, 765, -930, 1475, -565, 1010, -1385,
    ][i];
    const s = Math.sign(d);
    const size = Math.abs(d);
    const rest = size % 360;
    return q(
      `Prepare a drawing of ${num(d)}° in standard position. Write the angle as 360°·n + r. The integer n and the angle r have the same sign as the original angle, or are 0. The size of r is less than 360°.`,
      [
        ["Signed number of full turns, n", s * Math.floor(size / 360)],
        ["Signed remaining angle r, in degrees", s * rest],
        ["Position of the terminal side", place(d), QUADRANTS],
      ],
      "A negative sign shows a clockwise rotation. Keep this direction for the full turns and for the remaining angle.",
    );
  },
);

const skill = (name: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${name}`,
  make,
});

export const b12: SkillQuestions[] = [
  skill("identify-polynomial-degree-and-leading-coefficient", degreeAndLead),
  skill("find-inverses-of-relations", inverses),
  skill("verify-that-two-relations-are-inverses-by-using-compositions", verifyInverses),
  skill("add-subtract-and-multiply-radicals", radicalOperations),
  skill("divide-and-simplify-radical-expressions-by-rationalizing-the", rationalize),
  skill("rationalize-a-root-in-the-denominator", rationalizeRoot),
  skill("find-excluded-inputs-from-original-denominators", excludedInputs),
  skill("find-the-excluded-value-of-a-linear-denominator", linearExcluded),
  skill("simplify-complex-fractions", complexFractions),
  skill("simplify-rational-expressions", simplify),
  skill("simplify-rational-expressions-by-multiplying-and-dividing", multiplyDivide),
  skill("multiply-and-divide-fractions-with-monomials", multiplyDivideMonomials),
  skill("simplify-rational-expressions-by-adding-and-subtracting", addSubtract),
  skill("add-and-subtract-fractions-with-monomial-denominators", addMonomials),
  skill("graph-and-write-reciprocal-functions-by-using-transformation", transformations),
  skill("graph-reciprocal-functions-by-making-tables-of-values", reciprocalTables),
  skill("find-rational-function-zeros-with-domain-restrictions", rationalZeros),
  skill("graph-and-analyze-rational-functions-with-vertical-and-horiz", analyzeRational),
  skill("identify-vertical-asymptotes-by-factoring", verticalAsymptotes),
  skill("locate-holes-in-a-rational-graph", holes),
  skill("convert-between-degrees-and-radians", convertAngles),
  skill("draw-a-directed-angle-in-standard-position", directedAngles),
];
