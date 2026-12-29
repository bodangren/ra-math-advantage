import { choice, graphInputs, q, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Puts a list in a mixed order. Each element occurs one time. */
const mixed = <T>(list: T[]) => {
  let s = Math.round(list.length * 0.618);
  while (gcd(s, list.length) !== 1) s += 1;
  return list.map((_, i) => list[(i * s) % list.length]);
};
const pairs = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b): [A, B] => [a, b]));
const num = (x: number) => String(x).replace("-", "−");
const sup = (e: number) => (e === 1 ? "" : [...String(e)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join(""));
/** A monomial name such as x²y. An exponent of 0 removes the variable. */
const mono = (vars: string, ...exponents: number[]) =>
  [...vars].map((v, i) => (exponents[i] ? v + sup(exponents[i]) : "")).join("");
/** A sum such as 3x² − x + 4. Zero terms and a coefficient of 1 are not shown. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return (i ? (c < 0 ? " − " : " + ") : c < 0 ? "−" : "") + size;
    })
    .join("");
/** Coefficients in descending powers. */
const poly = (cs: number[], v = "x") =>
  sum(...cs.map((c, i): [number, string] => [c, mono(v, cs.length - 1 - i)]));
const multiply = (a: number[], b: number[]) => {
  const out: number[] = Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
};
const add = (a: number[], b: number[], k = 1) => a.map((x, i) => x + k * b[i]);
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((o) => o !== correct));
const VARS = ["x", "n", "t", "y", "m"];

// ---------- 678, 679, 680: radical expressions ----------

/** Removes the greatest square factor: c√r in simplest form. */
const simplest = (c: number, r: number): [number, number] => {
  for (let k = Math.floor(Math.sqrt(r)); k > 1; k--)
    if (r % (k * k) === 0) return [c * k, r / (k * k)];
  return [c, r];
};
const root = (r: number | string, index = "√") =>
  index + (typeof r === "string" && r.length > 1 ? `(${r})` : r);

const LIKE_HINT =
  "Find the terms with the same index and the same expression inside the radical. Add or subtract only their coefficients.";
const ZERO_SUM = "Enter 0 if a radical is not in the answer.";
/** Three coefficients with a sum that is not 0, 1 or −1. */
const triples = mixed(
  pairs([9, 5, -4, 12, 7], pairs([-11, 3, -6, 8], [4, -2, -13, 6]))
    .map(([a, [b, c]]) => [a, b, c])
    .filter(([a, b, c]) => Math.abs(a + b + c) > 1),
);
const combineLikeRadicals = rotate(
  (i) => {
    const [a, b, c] = at(triples, i);
    const v = at(["a", "x", "n"], i);
    const r = root(`${at([6, 5, 2, 7, 10, 3, 11], i)}${v}`);
    return q(
      `Simplify ${sum([a, r], [b, r], [c, r])} for ${v} ≥ 0. Write the answer as one coefficient times ${r}.`,
      [[`Coefficient of ${r}`, a + b + c]],
      LIKE_HINT,
    );
  },
  (i) => {
    const [a, b, c] = at(triples, i + 17);
    const d = at([7, -3, 10, -8], i);
    const [r, s] = at(
      [
        [3, 7],
        [5, 2],
        [11, 6],
        [2, 13],
        [10, 3],
      ],
      i,
    ).map((x) => root(x));
    return q(
      `Simplify ${sum([a, r], [d, s], [b, r], [c, s])}. Combine only the terms that you can combine. ${ZERO_SUM}`,
      [
        [`Coefficient of ${r}`, a + b],
        [`Coefficient of ${s}`, c + d],
      ],
      LIKE_HINT,
    );
  },
  (i) => {
    const [a, b, c] = at(triples, i + 34);
    const d = at([5, -9, 2, -6], i);
    const x = at([5, 2, 7, 3, 6], i);
    const [r, s] = [root(x), root(x, "∛")];
    return q(
      `Simplify ${sum([a, r], [c, s], [d, s], [b, r])}. The expression has square roots and cube roots. ${ZERO_SUM}`,
      [
        [`Coefficient of ${r}`, a + b],
        [`Coefficient of ${s}`, c + d],
      ],
      LIKE_HINT,
    );
  },
  (i) => {
    const r = root(at([3, 6, 5, 7, 2], i));
    const [a, b] = [4 + ((i * 3) % 7), 2 + ((i * 5) % 8)];
    // The third side of the triangle must be possible: |a − b| < c < a + b.
    const c = i % 2 ? Math.abs(a - b) + 2 + (Math.floor(i / 2) % 2) : 3 + (i % 6);
    return i % 2
      ? q(
          `A triangle has a perimeter of ${a + b + c}${r} m. Two of its sides are ${a}${r} m and ${b}${r} m long. The third side is c${r} m long. Find c.`,
          [["c", c]],
          LIKE_HINT,
        )
      : q(
          `A hiker walks ${a}${r} km, then ${b}${r} km, then ${c}${r} km. The full trail is ${a + b + c + 5 + (i % 4)}${r} km long. Give the distance that the hiker walked and the distance that remains.`,
          [
            [`Walked distance: coefficient of ${r}`, a + b + c],
            [`Remaining distance: coefficient of ${r}`, 5 + (i % 4)],
          ],
          LIKE_HINT,
        );
  },
);

const SIMPLIFY_HINT =
  "First write each number inside a radical as a perfect square times another number. Take the square root of the perfect square. Then combine the like radicals.";
/** Coefficients [a, b] and square factors [j, k] for a√(j²m) + b√(k²m). */
const unlike = mixed(
  pairs(
    [
      [3, -2],
      [5, 4],
      [-2, 7],
      [4, -5],
      [6, 1],
      [-1, -3],
      [2, -7],
    ],
    [
      [1, 2],
      [2, 3],
      [5, 4],
      [3, 5],
      [6, 2],
      [3, 4],
    ],
  ).filter(([[a, b], [j, k]]) => Math.abs(a * j + b * k) > 1),
);
const simplifyThenCombine = rotate(
  (i) => {
    const [[a, b], [j, k]] = at(unlike, i);
    const m = at([5, 2, 3, 7, 6], i);
    return q(
      `Simplify ${sum([a, root(j * j * m)], [b, root(k * k * m)])}. Write the answer as c√r in simplest form.`,
      [
        ["c", a * j + b * k],
        ["r", m],
      ],
      SIMPLIFY_HINT,
    );
  },
  (i) => {
    const [[a, b], [j, k]] = at(unlike, i + 11);
    const m = at([3, 5, 2, 7], i);
    const c = at([4, -6, 9, -8, 1], i);
    const total = c + a * j + b * k;
    const extra = Math.abs(total) > 1 ? c : c + 5;
    return q(
      `Simplify ${sum([extra, root(m)], [a, root(j * j * m)], [b, root(k * k * m)])}. Write the answer as c√r in simplest form.`,
      [
        ["c", extra + a * j + b * k],
        ["r", m],
      ],
      SIMPLIFY_HINT,
    );
  },
  (i) => {
    const [[a, b], [j, k]] = at(unlike, i + 22);
    const [m, n] = at(
      [
        [2, 3],
        [3, 5],
        [2, 7],
        [5, 6],
      ],
      i,
    );
    const [c, l] = at(
      [
        [2, 2],
        [-3, 3],
        [4, 2],
        [-1, 5],
        [5, 3],
      ],
      i,
    );
    return q(
      `Simplify ${sum([a, root(j * j * m)], [c, root(l * l * n)], [b, root(k * k * m)])}. The answer has two radicals that are not like radicals.`,
      [
        [`Coefficient of √${m}`, a * j + b * k],
        [`Coefficient of √${n}`, c * l],
      ],
      SIMPLIFY_HINT,
    );
  },
  (i) => {
    const [[a, b], [j, k]] = at(unlike, i + 31);
    const m = at([2, 3, 5, 6, 7], i);
    const v = at(["x", "a", "n"], i);
    const c = at([-4, 6, 3, -9], i);
    return q(
      `Simplify ${sum([a, root(`${j * j * m}${v}`)], [b, root(`${k * k * m}${v}`)], [c, root(m)])} for ${v} ≥ 0. Combine only like radicals.`,
      [
        [`Coefficient of √(${m}${v})`, a * j + b * k],
        [`Coefficient of √${m}`, c],
      ],
      SIMPLIFY_HINT,
    );
  },
);

const TIMES_HINT =
  "Multiply the coefficients. Multiply the numbers inside the radicals. Then take the greatest perfect square out of the new radical.";
/** Radicands with a product that has a square factor and is not a perfect square. */
const factorPairs = mixed(
  pairs([2, 3, 5, 6, 7, 10, 14, 15], [6, 8, 10, 12, 14, 15, 18, 20, 21, 30]).filter(([m, n]) => {
    const [c, r] = simplest(1, m * n);
    return c > 1 && r > 1 && m !== n;
  }),
);
const sameOutside = (m: number, not: number) =>
  factorPairs.filter(([a, b]) => a === m && simplest(1, a * b)[1] !== not).map(([, b]) => b);
const multiplyRadicals = rotate(
  (i) => {
    const [m, n] = at(factorPairs, i);
    const [a, b] = [2 + (i % 5), at([-3, 2, 5, -4], i)];
    const [c, r] = simplest(a * b, m * n);
    return q(
      `Multiply and simplify: (${a}√${m})(${num(b)}√${n}). Write the answer as c√r in simplest form.`,
      [
        ["c", c],
        ["r", r],
      ],
      TIMES_HINT,
    );
  },
  (i) => {
    const m = at([6, 2, 3, 10, 5], i);
    const n = at(sameOutside(m, 0), i);
    const p = at(sameOutside(m, simplest(1, m * n)[1]), i + 1);
    const [a, b] = [2 + (i % 4), at([3, -5, 4, -2, -7], i + Math.floor(i / 5))];
    const [c1, r1] = simplest(a, m * n);
    const [c2, r2] = simplest(b, m * p);
    return q(
      `Expand and simplify √${m}(${sum([a, root(n)], [b, root(p)])}). Keep the products in the order of the terms in the parentheses. Write each product in simplest radical form.`,
      [
        ["First product: coefficient (with its sign)", c1],
        ["First product: number inside the radical", r1],
        ["Second product: coefficient (with its sign)", c2],
        ["Second product: number inside the radical", r2],
      ],
      TIMES_HINT,
    );
  },
  (i) => {
    const [m, n] = at(factorPairs, i + 19);
    const [k, a, b] = [2 + (i % 4), at([4, -3, 7, 5, -6], i), at([2, 5, -4, 3], i)];
    const [c, r] = simplest(k * b, m * n);
    return q(
      `Expand and simplify ${k}√${m}(${sum([a, ""], [b, root(n)])}). Write each term in simplest radical form.`,
      [
        [`Coefficient of √${m}`, k * a],
        ["Other term: coefficient (with its sign)", c],
        ["Other term: number inside the radical", r],
      ],
      TIMES_HINT,
    );
  },
  (i) => {
    const [m, n] = at(factorPairs, i + 7);
    const [k, a, b] = [2 + (i % 3), at([3, 2, 5], i), at([-4, 3, -2, 5, -6], i)];
    const [c, r] = simplest(k * a, m * n);
    return q(
      `Expand and simplify ${k}√${m}(${sum([a, root(n)], [b, root(m)])}). The answer has one radical term and one integer.`,
      [
        ["Radical term: coefficient", c],
        ["Radical term: number inside the radical", r],
        ["Integer term (with its sign)", k * b * m],
      ],
      `${TIMES_HINT} The product √a · √a is a.`,
    );
  },
);

// ---------- 682, 683: exponential equations ----------

/** An exponent ax + c. A positive term is first. */
const linear = (a: number, c: number) =>
  a < 0 && c > 0 ? sum([c, ""], [a, "x"]) : sum([a, "x"], [c, ""]);
/** (b^p)^(ax + c). A negative p gives a unit fraction as the base. */
const power = (b: number, [p, a, c]: number[]) => {
  const base = p < 0 ? `(1/${b ** -p})` : `${b ** p}`;
  return base + (a === 1 && c === 0 ? "^x" : `^(${linear(a, c)})`);
};
const value = (b: number, e: number) => (e < 0 ? `1/${b ** -e}` : `${b ** e}`);
const FRACTION = "You can enter a fraction such as −3/4.";
const EXP_HINT =
  "Write each side as a power of the same base. Then set the exponents equal and solve the linear equation.";

const powersOf: [number, number[]][] = [
  [2, [1, 2, 3, 4, 5]],
  [3, [1, 2, 3, 4]],
  [5, [1, 2, 3]],
];
const isNice = (x: number) => Number.isInteger(x * 2) || Number.isInteger(x * 3);
const exponentPairs = powersOf.flatMap(([b, ps]) =>
  pairs(ps, ps)
    .filter(([p, r]) => p !== r && b ** Math.max(p, r) <= 125)
    .map(([p, r]) => [b, p, r]),
);
/** [base, left (p, a, c), right (p, a, c), x] with the variable on both sides. */
const bothSides = (sign: number) =>
  mixed(
    pairs(
      exponentPairs,
      pairs([1, 2, 5, -1], pairs([1, -3, 0, 4], pairs([1, 2, 3], [-1, 3, -4, 2]))),
    ).flatMap(([[b, p, r], [a, [c, [d, e]]]]) => {
      const x = (r * e - sign * p * c) / (sign * p * a - r * d);
      const good =
        Number.isFinite(x) && isNice(x) && x !== 0 && a * x + c !== 0 && Math.abs(x) <= 12;
      return good ? [{ b, left: [sign * p, a, c], right: [r, d, e], x }] : [];
    }),
  );
const plain = bothSides(1);
const inverted = bothSides(-1);
const asOneNumber = (sign: number) =>
  mixed(
    pairs(powersOf, pairs([1, 2, 3, 4], pairs([1, 2, 3, 4, 5, -1], [-4, -2, 0, 1, 3, 5]))).flatMap(
      ([[b, ps], [p, [a, c]]]) =>
        ps.includes(p) && b ** p <= 81
          ? [2, 3, 4, 6]
              .map((k) => ({ b, side: [p, a, c], k: sign * k, x: (sign * k - p * c) / (p * a) }))
              .filter(
                (s) =>
                  isNice(s.x) &&
                  s.x !== 0 &&
                  (p === 1 || c) &&
                  b ** Math.abs(s.k) <= 1296 &&
                  p !== s.k,
              )
          : [],
    ),
  );
const numbers = asOneNumber(1);
const reciprocals = asOneNumber(-1);
/** B^x = N where the answer is a fraction. */
const fractionPowers = mixed(
  powersOf.concat([[10, [1, 2, 3, 4]]]).flatMap(([b, ps]) =>
    pairs(ps, ps)
      .filter(([p, k]) => k % p !== 0 && p > 1)
      .flatMap(([p, k]) => [
        { b, p, k },
        { b, p, k: -k },
      ]),
  ),
);
const solveExponential = rotate(
  (i) => {
    const { b, left, right, x } = at(plain, i);
    return q(
      `Solve ${power(b, left)} = ${power(b, right)}. Give the exact value. ${FRACTION}`,
      [["x", x]],
      EXP_HINT,
    );
  },
  (i) => {
    const { b, side, k, x } = at(numbers, i);
    return q(
      `Solve ${power(b, side)} = ${value(b, k)}. Give the exact value. ${FRACTION}`,
      [["x", x]],
      EXP_HINT,
    );
  },
  (i) => {
    const { b, left, right, x } = at(inverted, i);
    return q(
      `Solve ${power(b, left)} = ${power(b, right)}. Give the exact value. ${FRACTION}`,
      [["x", x]],
      `${EXP_HINT} A unit fraction is a power with a negative exponent.`,
    );
  },
  (i) => {
    const { b, side, k, x } = at(reciprocals, i);
    return q(
      `Solve ${power(b, side)} = ${value(b, k)}. Give the exact value. ${FRACTION}`,
      [["x", x]],
      `${EXP_HINT} A unit fraction is a power with a negative exponent.`,
    );
  },
  (i) => {
    const { b, p, k } = at(fractionPowers, i);
    return q(
      `Solve ${b ** p}^x = ${value(b, k)}. Give the exact value. ${FRACTION}`,
      [["x", k / p]],
      EXP_HINT,
    );
  },
);

const REWRITE_HINT =
  "Write the base as a power of the new base. Then multiply the two exponents. Multiply each term of the exponent in parentheses.";
const lines = mixed(pairs([1, 2, 3, 4, -1, -2, 5], [-3, 1, 4, -1, 2, 5, -5]));
/** [new base, exponent of the first number, exponent of the second number] */
const BASES: [number, number, number][] = [
  [3, 4, 2],
  [2, 3, 5],
  [5, 2, 3],
  [2, 4, 3],
  [3, 3, 5],
  [10, 3, 2],
  [7, 2, 3],
  [2, 6, 2],
];
const exponentFields = (name: string, [p, a, c]: number[]): Field[] => [
  [`${name}: m`, p * a],
  [`${name}: k`, p * c],
];
const rewritePowers = rotate(
  (i) => {
    const [b, p, r] = at(BASES, i);
    const [one, two] = [
      [p, ...at(lines, i)],
      [r, ...at(lines, i + 9)],
    ];
    return q(
      `Write each expression as a power of ${b}. Expression A is ${power(b, one)}. Expression B is ${power(b, two)}. Write each exponent as mx + k.`,
      [...exponentFields("Expression A", one), ...exponentFields("Expression B", two)],
      REWRITE_HINT,
    );
  },
  (i) => {
    const [b, p, r] = at(BASES, i + 2);
    const one = [-p, ...at(lines, i + 18)];
    return q(
      `Write each expression as a power of ${b}. Expression A is ${power(b, one)}. Write its exponent as mx + k. Expression B is ${value(b, -r)}.`,
      [...exponentFields("Expression A", one), [`Expression B: exponent of ${b}`, -r]],
      `Write 1/a as a⁻¹. ${REWRITE_HINT}`,
    );
  },
  (i) => {
    const [b, p, r] = at(BASES, i + 5);
    const [left, right] = [
      [p, ...at(lines, i + 27)],
      [r, ...at(lines, i + 40)],
    ];
    return q(
      `You want to solve ${power(b, left)} = ${power(b, right)}. First write both sides as powers of the smallest possible whole-number base. Write each exponent as mx + k. Do not solve the equation.`,
      [
        ["Common base", b],
        ...exponentFields("Left side", left),
        ...exponentFields("Right side", right),
      ],
      REWRITE_HINT,
    );
  },
  (i) => {
    // The new base is not a prime number.
    const [b, p, r] = at(
      [
        [9, 2, 3],
        [4, 3, 2],
        [6, 2, 3],
        [4, 2, 4],
        [8, 2, 3],
      ] as [number, number, number][],
      i,
    );
    const [one, two] = [
      [p, ...at(lines, i + 33)],
      [-r, 1, at([-2, 3, 1, -4], i)],
    ];
    return q(
      `Write each expression as a power of ${b}. Expression A is ${power(b, one)}. Expression B is ${power(b, two)}. Write each exponent as mx + k.`,
      [...exponentFields("Expression A", one), ...exponentFields("Expression B", two)],
      `${REWRITE_HINT} A unit fraction needs a negative exponent.`,
    );
  },
);

// ---------- 686, 688: polynomials ----------

/** Cubic and quadratic coefficients. Some terms are missing. */
const cubics = [
  [3, 0, -1, 11],
  [2, -5, 0, 7],
  [-1, 6, 4, 0],
  [5, 0, -8, -3],
  [0, 4, -7, 9],
  [-4, 3, 0, -6],
  [6, -2, 5, 0],
];
const others = [
  [0, 1, 2, 8],
  [1, 0, -6, -4],
  [-3, 7, 0, 5],
  [4, -1, 3, 0],
  [0, -9, 5, -2],
  [2, 8, -4, 10],
  [-5, 0, 6, 1],
  [7, -3, -1, -9],
  [0, 5, -10, 3],
];
const POLY_HINT =
  "Remove the parentheses. Change the sign of each term that you subtract. Then add the coefficients of the like terms.";
const coefficientFields = (cs: number[], v: string, name = ""): Field[] =>
  cs.map((c, i) => {
    const e = cs.length - 1 - i;
    return [
      `${name}${e ? `${name ? "c" : "C"}oefficient of ${mono(v, e)}` : `${name ? "c" : "C"}onstant term`}`,
      c,
    ];
  });
const ZERO = "Enter 0 for a term that is not in the answer.";
const addPolynomials = rotate(
  (i) => {
    const [p, r, s] = [at(cubics, i), at(others, i + 3), at(others, i + 4 + (i % 5))];
    const v = at(VARS, i);
    const minusFirst = i % 2 === 0;
    const answer = add(add(p, r, minusFirst ? -1 : 1), s, minusFirst ? 1 : -1);
    return q(
      `Simplify (${poly(p, v)}) ${minusFirst ? "−" : "+"} (${poly(r, v)}) ${minusFirst ? "+" : "−"} (${poly(s, v)}). ${ZERO}`,
      coefficientFields(answer, v),
      POLY_HINT,
    );
  },
  (i) => {
    const f = at(cubics, i + 2).slice(1);
    const g = at(others, i)
      .slice(1)
      .map((c, k) => (k ? c : c || 2));
    const [plus, minus] = [add(f, g), add(f, g, -1)];
    return q(
      `Let f(x) = ${poly(f)} and g(x) = ${poly(g)}. The function (f + g)(x) is f(x) + g(x). The function (f − g)(x) is f(x) − g(x). Find both functions in simplest form. ${ZERO}`,
      [
        ["(f + g)(x): coefficient of x²", plus[0]],
        ["(f + g)(x): coefficient of x", plus[1]],
        ["(f − g)(x): coefficient of x²", minus[0]],
        ["(f − g)(x): coefficient of x", minus[1]],
        ["(f − g)(x): constant term", minus[2]],
      ],
      POLY_HINT,
    );
  },
  (i) => {
    const [a, b] = at(["xy", "ab", "mn"], i);
    const names = [mono(a + b, 2, 1), mono(a + b, 1, 2), mono(a + b, 0, 2)];
    const [p, r, s] = [at(cubics, i + 4), at(others, i + 1), at(others, i + 2 + (i % 5))].map(
      (cs) => cs.slice(1).map((c) => c || 4),
    );
    const show = (cs: number[], shift: number) =>
      sum(...[0, 1, 2].map((k): [number, string] => [cs[(k + shift) % 3], names[(k + shift) % 3]]));
    const answer = add(add(p, r), s, -1);
    return q(
      `Simplify (${show(p, 0)}) + (${show(r, 1)}) − (${show(s, 2)}). ${ZERO}`,
      names.map((name, k): Field => [`Coefficient of ${name}`, answer[k]]),
      `Like terms have the same variables with the same exponents. ${POLY_HINT}`,
    );
  },
  (i) => {
    const [p, r, s] = [at(cubics, i + 5), at(others, i + 6), at(others, i + 7 + (i % 5))];
    const v = at(VARS, i + 2);
    return q(
      `Subtract ${poly(r, v)} from ${poly(p, v)}. Then add ${poly(s, v)} to the result. ${ZERO}`,
      coefficientFields(add(add(p, r, -1), s), v),
      `To subtract A from B, write B − A. ${POLY_HINT}`,
    );
  },
);

const NAMES = ["Monomial", "Binomial", "Trinomial", "Polynomial with four or more terms"];
const ORDER_HINT =
  "Write the term with the greatest exponent first. Then go down in the order of the exponents. Keep the sign of each term.";
/** Exponents in standard order for 1, 2, 3 and 4 terms. */
const DEGREES = [
  [5, 3, 0],
  [4, 1],
  [6, 3, 1, 0],
  [3, 2],
  [7, 4, 2],
  [5, 2, 1, 0],
  [6, 2],
  [4, 3, 1],
];
const signed = [-2, 5, 3, -7, 1, -4, 9, -1, 6, -8, 4, -3];
const scrambled = (es: number[], i: number) => {
  const cs = es.map((_, k) => at(signed, i * 5 + k * 7));
  const order = es.length === 2 ? [1, 0] : es.length === 3 ? [1, 2, 0] : [2, 0, 3, 1];
  return { cs, order: i % 2 ? order : order.toReversed().map((k) => es.length - 1 - k) };
};
/** Term lists in two variables: exponents of the first and the second variable. */
const DOUBLE = [
  [
    [3, 0],
    [1, 3],
  ],
  [
    [2, 5],
    [4, 1],
    [0, 2],
  ],
  [
    [1, 1],
    [5, 0],
    [2, 4],
  ],
  [
    [0, 4],
    [3, 3],
    [1, 6],
    [2, 0],
  ],
  [
    [1, 7],
    [2, 2],
  ],
  [
    [3, 1],
    [0, 5],
    [4, 2],
    [1, 0],
  ],
  [[4, 3]],
];
const classifyPolynomials = rotate(
  (i) => {
    const es = at(DEGREES, i);
    const v = at(VARS, i);
    const { cs, order } = scrambled(es, i);
    return q(
      `Write ${sum(...order.map((k): [number, string] => [cs[k], mono(v, es[k])]))} in standard form. Then classify it.`,
      [
        ["Degree of the polynomial", es[0]],
        ["Leading coefficient", cs[0]],
        ["Second term in standard form: coefficient", cs[1]],
        es.length > 2
          ? ["Last term in standard form: coefficient (or the constant)", cs[cs.length - 1]]
          : ["Second term in standard form: exponent", es[1]],
        pick("Name by the number of terms", NAMES, NAMES[es.length - 1]),
      ],
      ORDER_HINT,
    );
  },
  (i) => {
    const es = at(DOUBLE, i);
    const [a, b] = at(["nq", "xy", "ab"], i);
    const cs = es.map((_, k) => at(signed, i * 7 + k * 5));
    const first = es.reduce((best, e, k) => (e[0] > es[best][0] ? k : best), 0);
    const text = sum(...es.map((e, k): [number, string] => [cs[k], mono(a + b, e[0], e[1])]));
    return q(
      `The polynomial ${text} has two variables. Classify it. Then ${es.length > 1 ? `write it in descending powers of ${a}` : `look only at the powers of ${a}`}.`,
      [
        pick("Name by the number of terms", NAMES, NAMES[es.length - 1]),
        ["Degree of the polynomial (total degree)", Math.max(...es.map((e) => e[0] + e[1]))],
        [`Degree in ${a} when ${b} is a constant`, es[first][0]],
        [`Coefficient (number only) of the term with the greatest power of ${a}`, cs[first]],
      ],
      "The total degree of a term is the sum of the exponents of its variables. The greatest total degree is the degree of the polynomial.",
    );
  },
  (i) => {
    const es = at(
      DEGREES.filter((d) => d.length > 2),
      i,
    );
    const v = at(VARS, i + 1);
    const cs = es.map((_, k) => at(signed, i * 5 + k * 7 + 3));
    const term = (k: number, sign = 1): [number, string] => [sign * cs[k], mono(v, es[k])];
    const all = es.map((_, k) => k);
    const start = [...all.slice(1), 0];
    return q(
      `Choose the standard form of ${sum(...start.map((k) => term(k)))}. Then give the degree and the leading coefficient.`,
      [
        choice(
          "Standard form",
          sum(...all.map((k) => term(k))),
          sum(...all.toReversed().map((k) => term(k))),
          sum(...all.map((k) => term(k, k ? -1 : 1))),
          sum(...[1, 0, ...all.slice(2)].map((k) => term(k))),
        ),
        ["Degree of the polynomial", es[0]],
        ["Leading coefficient", cs[0]],
        pick("Name by the number of terms", NAMES, NAMES[es.length - 1]),
      ],
      ORDER_HINT,
    );
  },
);

// ---------- 690, 691, 694: products ----------

const MONO_HINT =
  "Multiply the monomial by each term in the parentheses. Multiply the coefficients. Add the exponents of the same variable.";
const factors3 = [
  [2, -12, 2],
  [4, 3, -7],
  [-5, 1, 6],
  [3, -8, -2],
  [7, 2, -9],
  [-1, 5, 4],
  [6, -4, 11],
];
const expandMonomial = rotate(
  (i) => {
    const [k, e] = [at([-3, 4, -2, 5, -6], i), 2 + (i % 3)];
    const [a, b, c] = at(factors3, i);
    const [high, low] = at(
      [
        [3, 1],
        [4, 2],
        [2, 1],
        [5, 2],
      ],
      i,
    );
    const v = at(VARS, i + 4);
    return q(
      `Expand ${sum([k, mono(v, e)])}(${sum([a, mono(v, high)], [b, mono(v, low)], [c, ""])}). Write the answer in descending powers of ${v}.`,
      [
        ["First term: coefficient", k * a],
        ["First term: exponent", e + high],
        ["Second term: coefficient", k * b],
        ["Second term: exponent", e + low],
        ["Third term: coefficient", k * c],
      ],
      MONO_HINT,
    );
  },
  (i) => {
    const [k, e] = [at([-2, 3, -4, 6], i), 1 + (i % 3)];
    const [a, b, c] = at(factors3, i + 3);
    const v = at(VARS, i);
    const m = at([6, -5, 7, -9, 8], i);
    // The extra term is like the second product.
    return q(
      `Expand ${sum([k, mono(v, e)])}(${sum([a, mono(v, 3)], [b, v], [c, ""])}) ${m > 0 ? "+" : "−"} ${Math.abs(m)}${mono(v, e + 1)}. Combine like terms. Write the answer in descending powers of ${v}.`,
      [
        ["First term: coefficient", k * a],
        ["First term: exponent", e + 3],
        [`Coefficient of ${mono(v, e + 1)}`, k * b + m],
        [`Coefficient of ${mono(v, e)}`, k * c],
      ],
      `${MONO_HINT} Then combine the like terms.`,
    );
  },
  (i) => {
    const [k, e, f] = [at([2, -3, 5, -4], i), 1 + (i % 2), 1 + (i % 3)];
    const [a, b, c] = at(factors3, i + 5);
    const [u, v] = at(["ab", "pr", "xy"], i);
    return q(
      `Expand ${sum([k, mono(u + v, e, f)])}(${sum([a, mono(u + v, 2, 1)], [b, mono(u + v, 1, 3)], [c, u])}). Keep the products in the order of the terms in the parentheses.`,
      [
        ["First product: coefficient", k * a],
        [`First product: exponent of ${u}`, e + 2],
        ["Second product: coefficient", k * b],
        [`Second product: exponent of ${v}`, f + 3],
        ["Third product: coefficient", k * c],
      ],
      MONO_HINT,
    );
  },
  (i) => {
    const [k, m] = [at([-3, 4, -5, 2], i), at([2, -4, 6], i)];
    const [a, b, c] = at(factors3, i + 1);
    const [d, e] = at(
      [
        [2, -3],
        [5, 1],
        [-1, 7],
        [3, 4],
        [4, -5],
      ],
      i,
    );
    const v = at(VARS, i + 3);
    return q(
      `Simplify ${num(k)}(${poly([a, b, c], v)}) ${m > 0 ? "+" : "−"} ${Math.abs(m)}${v}(${poly([d, e], v)}). ${ZERO}`,
      coefficientFields([k * a + m * d, k * b + m * e, k * c], v),
      `${MONO_HINT} Then combine the like terms.`,
    );
  },
);

const FOIL_HINT =
  "Multiply each term of the first polynomial by each term of the second polynomial. Then combine the like terms.";
const binomials = mixed(
  pairs([2, 3, 1, 5, 4], [-11, 3, -5, 1, 4, -2, 7]).filter(([a, b]) => gcd(a, b) === 1),
);
const cubes = mixed(
  pairs([1, 2, 3, 4], [-3, 2, 1, -5, 3, -1, 4, -2]).filter(([a, b]) => gcd(a, b) === 1),
);
const multiplyPolynomials = rotate(
  (i) => {
    const [one, two, three] = [at(binomials, i), at(binomials, i + 8), at(binomials, 2 * i + 3)];
    const v = at(VARS, i);
    const first = multiply(one, two);
    const all = multiply(first, three);
    return q(
      `Part 1: Expand (${poly(one, v)})(${poly(two, v)}). Part 2: Multiply the result of part 1 by (${poly(three, v)}). Combine like terms. ${ZERO}`,
      [
        [`Part 1: coefficient of ${v}`, first[1]],
        ["Part 1: constant term", first[2]],
        [`Part 2: coefficient of ${v}³`, all[0]],
        [`Part 2: coefficient of ${v}²`, all[1]],
        [`Part 2: coefficient of ${v}`, all[2]],
      ],
      FOIL_HINT,
    );
  },
  (i) => {
    const [one, two, three] = [
      at(binomials, i + 5),
      at(binomials, i + 14),
      at(binomials, 2 * i + 1),
    ];
    const [u, w] = at(["wx", "ab", "mn"], i);
    const [a, b, c] = at(
      [
        [1, -3, 2],
        [2, 5, -4],
        [3, -1, 6],
        [1, 7, -2],
        [4, -2, -3],
        [2, -6, 5],
      ],
      i,
    );
    const v = at(VARS, i + 3);
    const cubic = multiply(three, [a, b, c]);
    const two2 = multiply(one, two);
    const pair = ([s, t]: number[]) => `(${sum([s, u], [t, w])})`;
    return q(
      `Part 1: Expand ${pair(one)}${pair(two)}. Part 2: Expand (${poly(three, v)})(${poly([a, b, c], v)}). Combine like terms. ${ZERO}`,
      [
        [`Part 1: coefficient of ${u}${w}`, two2[1]],
        [`Part 1: coefficient of ${w}²`, two2[2]],
        [`Part 2: coefficient of ${v}²`, cubic[1]],
        [`Part 2: coefficient of ${v}`, cubic[2]],
        ["Part 2: constant term", cubic[3]],
      ],
      FOIL_HINT,
    );
  },
  (i) => {
    const b = at(cubes, i);
    const [u, w] = at(["rt", "gh", "xy"], i);
    const [c3, c2, c1, c0] = multiply(multiply(b, b), b);
    return q(
      `Expand (${sum([b[0], u], [b[1], w])})³. First multiply two of the binomials. Then multiply the result by the third binomial.`,
      [
        [`Coefficient of ${u}³`, c3],
        [`Coefficient of ${u}²${w}`, c2],
        [`Coefficient of ${u}${w}²`, c1],
        [`Coefficient of ${w}³`, c0],
      ],
      `Write the cube as a product of three equal binomials. ${FOIL_HINT}`,
    );
  },
);

const PATTERNS = [
  "Square of a sum",
  "Square of a difference",
  "Product of a sum and a difference",
  "No special pattern",
];
const PATTERN_HINT =
  "Use (a + b)² = a² + 2ab + b², (a − b)² = a² − 2ab + b² or (a + b)(a − b) = a² − b². First decide which parts are a and b.";
const roots = mixed(
  pairs([2, 3, 4, 5, 7, 1], [3, 7, 4, 9, 5, 2, 8, 1]).filter(([a, b]) => gcd(a, b) === 1),
);
const specialProducts = rotate(
  (i) => {
    const [a, b] = at(roots, i);
    const v = at(VARS, i);
    const s = i % 2 ? 1 : -1;
    const one = poly([a, s * b], v);
    return q(
      `Expand (${one})² and (${one})(${poly([a, -s * b], v)}). Compare the terms with ${v} in the two results. ${ZERO}`,
      [
        [`Square: coefficient of ${v}`, 2 * s * a * b],
        ["Square: constant term", b * b],
        [`Product of two binomials: coefficient of ${v}²`, a * a],
        [`Product of two binomials: coefficient of ${v}`, 0],
        ["Product of two binomials: constant term", -b * b],
      ],
      PATTERN_HINT,
    );
  },
  (i) => {
    const [a, b] = at(roots, i + 11);
    const c = at([4, 1, 3, 6, 5], i);
    const v = at(VARS, i + 1);
    const answer = multiply([a * a, 0, -b * b], [1, c]);
    return q(
      `Use a special product first. Then expand (${poly([a, b], v)})(${poly([a, -b], v)})(${poly([1, c], v)}) completely.`,
      coefficientFields(answer, v),
      `${PATTERN_HINT} Then multiply each term of the result by the third binomial.`,
    );
  },
  (i) => {
    const [a, b] = at(roots, i + 20);
    const kind = (i * 3 + Math.floor(i / 4)) % 4;
    const v = at(VARS, i + 2);
    const [one, two] = [
      [
        [a, b],
        [a, b],
      ],
      [
        [a, -b],
        [a, -b],
      ],
      [
        [a, -b],
        [a, b],
      ],
      [
        [a, b],
        [a, -b - 2],
      ],
    ][kind];
    const answer = multiply(one, two);
    return q(
      `Name the pattern of (${poly(one, v)})(${poly(two, v)}). Then expand the product. ${ZERO}`,
      [pick("Pattern", PATTERNS, PATTERNS[kind]), ...coefficientFields(answer, v)],
      `Compare the two binomials term by term. ${PATTERN_HINT}`,
    );
  },
  (i) => {
    const [a, b] = at(roots, i + 6);
    const [c, d] = at(roots, i + 29);
    const [u, w] = at(["ab", "hn", "xy"], i);
    const s = i % 2 ? 1 : -1;
    return q(
      `Part 1: Expand (${sum([a, `${u}²`], [b, w])})(${sum([a, `${u}²`], [-b, w])}). Part 2: Expand (${sum([c, u], [s * d, w])})².`,
      [
        [`Part 1: coefficient of ${u}⁴`, a * a],
        [`Part 1: coefficient of ${w}²`, -b * b],
        [`Part 2: coefficient of ${u}²`, c * c],
        [`Part 2: coefficient of ${u}${w}`, 2 * s * c * d],
        [`Part 2: coefficient of ${w}²`, d * d],
      ],
      PATTERN_HINT,
    );
  },
  (i) => {
    const [a, b] = at(cubes, i + 9);
    const v = at(VARS, i + 3);
    const square = multiply([a, b], [a, b]);
    const last = i % 2 ? [a, b] : [a, -b];
    return q(
      `Expand ${i % 2 ? `(${poly([a, b], v)})³` : `(${poly([a, b], v)})²(${poly(last, v)})`} completely. Start with a special product.`,
      coefficientFields(multiply(square, last), v),
      `${PATTERN_HINT} Then multiply the result by the last binomial.`,
    );
  },
);

// ---------- 695 to 700: factoring ----------

const GCF_HINT =
  "Find the greatest number that divides all the coefficients. For each variable, use the smallest exponent that is in all the terms. Then divide each term by this monomial.";
/** Coefficients with no common factor. */
const cores = [
  [3, -2, 5],
  [4, 3, -7],
  [2, 5, -3],
  [5, -4, 6],
  [-2, 7, 3],
  [6, -1, 4],
  [3, 8, -5],
];
const factorCommon = rotate(
  (i) => {
    const [a, b, c] = at(cores, i);
    const k = at([6, 4, 9, 5, 8, 7], i);
    const [u, w] = at(["pq", "ab", "cv"], i);
    const [e, f] = [1 + (i % 2), 1 + (Math.floor(i / 2) % 2)];
    return q(
      `Factor ${sum([k * a, mono(u + w, e + 2, f + 1)], [k * b, mono(u + w, e + 1, f + 2)], [k * c, mono(u + w, e, f)])}. Take out the greatest common monomial with a positive coefficient. Check your answer by expanding.`,
      [
        ["Common monomial: coefficient", k],
        [`Common monomial: exponent of ${u}`, e],
        [`Common monomial: exponent of ${w}`, f],
        [`In the parentheses: coefficient of ${mono(u + w, 1, 2)}`, b],
        ["In the parentheses: constant term", c],
      ],
      GCF_HINT,
    );
  },
  (i) => {
    const [a, b, c] = at(cores, i + 2);
    const k = at([3, 8, 12, 5, 10], i);
    const v = at(VARS, i);
    const e = 1 + (i % 4);
    return q(
      `Factor ${sum([k * a, mono(v, e + 3)], [k * b, mono(v, e + 1)], [k * c, mono(v, e)])}. Take out the greatest common monomial with a positive coefficient.`,
      [
        ["Common monomial: coefficient", k],
        [`Common monomial: exponent of ${v}`, e],
        [`In the parentheses: coefficient of ${v}³`, a],
        [`In the parentheses: coefficient of ${v}`, b],
        ["In the parentheses: constant term", c],
      ],
      GCF_HINT,
    );
  },
  (i) => {
    // One term is the common monomial itself or its opposite.
    const s = i % 2 ? 1 : -1;
    const [a, b] = [at([3, 4, -2, 5, 7], i), at([-2, 6, 5, -3], i)];
    const k = at([5, 3, 7, 2, 6, 11], i);
    const [u, w] = at(["cv", "pr", "xy"], i);
    const [e, f] = [1 + (Math.floor(i / 2) % 2), 1 + (i % 2)];
    return q(
      `Factor ${sum([k * a, mono(u + w, e + 1, f + 1)], [s * k, mono(u + w, e, f)], [k * b, mono(u + w, e, f + 2)])}. Take out the greatest common monomial with a positive coefficient. Count the terms in the parentheses.`,
      [
        ["Common monomial: coefficient", k],
        [`Common monomial: exponent of ${w}`, f],
        [`In the parentheses: coefficient of ${u}${w}`, a],
        ["In the parentheses: constant term", s],
        [`In the parentheses: coefficient of ${w}²`, b],
      ],
      `${GCF_HINT} A term divided by itself is 1.`,
    );
  },
  (i) => {
    const [a, b] = at(
      [
        [2, -3],
        [5, 2],
        [3, 4],
        [4, -7],
        [7, -2],
      ],
      i,
    );
    const [k, part] = at(
      [
        [6, 2],
        [8, 4],
        [10, 5],
        [12, 3],
        [9, 3],
        [14, 7],
      ],
      i,
    );
    const [u, w] = at(["ab", "xy", "mn"], i);
    const [e, f] = [1 + (i % 2), 2 + (Math.floor(i / 2) % 2)];
    const text = sum([k * a, mono(u + w, e + 1, f)], [k * b, mono(u + w, e, f + 1)]);
    const inside = sum([(k / part) * a, mono(u + w, 1, 1)], [(k / part) * b, mono(u + w, 0, 2)]);
    return q(
      `A student writes ${text} = ${part}${mono(u + w, e, f - 1)}(${inside}). This product is equal, but the terms in the parentheses still have a common factor. Factor ${text} completely.`,
      [
        ["Greatest common monomial: coefficient", k],
        [`Greatest common monomial: exponent of ${u}`, e],
        [`Greatest common monomial: exponent of ${w}`, f],
        [`In the parentheses: coefficient of ${u}`, a],
        [`In the parentheses: coefficient of ${w}`, b],
      ],
      GCF_HINT,
    );
  },
);

const GROUP_HINT =
  "Make two groups of two terms. Take the greatest common factor out of each group. The two groups must then have the same binomial.";
const SIGN_NOTE = "Give each constant with its sign.";
/** Binomials av + b with a > 1 and no common factor. */
const firstFactors = mixed(
  pairs([5, 3, 4, 7, 2, 9], [2, -5, 7, -3, 4, -8, 1]).filter(([a, b]) => gcd(a, b) === 1),
);
const steps = [-3, 6, -7, 4, 5, -2, 8, -9, 3, -4, 10];
const factorByGrouping = rotate(
  (i) => {
    const [a, b] = at(firstFactors, i);
    const d = at(steps, i);
    const [u, w] = at(["xy", "ps", "rt"], i);
    return q(
      `Factor ${sum([a, u + w], [a * d, u], [b, w], [b * d, ""])} by grouping. Write the answer as (a${u} + b)(${w} + d). ${SIGN_NOTE}`,
      [
        ["a", a],
        ["b", b],
        ["d", d],
      ],
      GROUP_HINT,
    );
  },
  (i) => {
    const [a, b] = at(firstFactors, i + 7);
    const d = at(steps, i + 4);
    const v = at(VARS, i);
    return q(
      `Factor ${sum([a, `${v}²`], [b, v], [a * d, v], [b * d, ""])} by grouping. Do not combine the two middle terms first. Write the answer as (a${v} + b)(${v} + d). ${SIGN_NOTE}`,
      [
        ["a", a],
        ["b", b],
        ["d", d],
      ],
      GROUP_HINT,
    );
  },
  (i) => {
    const [a, b] = at(firstFactors, i + 13);
    const d = at(steps, i + 2);
    const k = at([2, 3, 5, 4], i);
    const [u, w] = at(["xy", "mn", "rs"], i);
    return q(
      `Factor ${sum([k * a, u + w], [k * a * d, u], [k * b, w], [k * b * d, ""])} completely. First take out the greatest common factor k. Then use grouping. Write the answer as k(a${u} + b)(${w} + d). ${SIGN_NOTE}`,
      [
        ["k", k],
        ["a", a],
        ["b", b],
        ["d", d],
      ],
      GROUP_HINT,
    );
  },
  (i) => {
    // The last two terms are in the other order, so one group needs a negative common factor.
    const [a, size] = at(firstFactors, i + 19);
    const b = -Math.abs(size);
    const d = -Math.abs(at(steps, i + 1));
    const [u, w] = at(["rt", "xy", "pq"], i);
    return q(
      `Factor ${sum([a, u + w], [a * d, u], [b * d, ""], [b, w])} by grouping. Write the answer as (a${u} + b)(${w} + d). ${SIGN_NOTE}`,
      [
        ["a", a],
        ["b", b],
        ["d", d],
      ],
      `${GROUP_HINT} Take out a negative factor when the binomials are opposites.`,
    );
  },
  (i) => {
    const [a, b] = at(firstFactors, i + 25);
    const p = at([6, -5, 3, 2, -7, 10, -3, 5], i);
    const v = at(["u", "x", "n"], i);
    return q(
      `Factor ${poly([a, b, a * p, b * p], v)} by grouping. Write the answer as (${v}² + p)(a${v} + b). ${SIGN_NOTE}`,
      [
        ["p", p],
        ["a", a],
        ["b", b],
      ],
      GROUP_HINT,
    );
  },
);

const AC_HINT =
  "Multiply the leading coefficient by the constant. Find two integers with this product and with a sum equal to the middle coefficient. Use them to split the middle term. Then group.";
type Split = { a: number; b: number; c: number; d: number };
/** (av + b)(cv + d) with a > c > 0, no common factor and a middle term. */
const trinomials = (as: number[], cs: number[]): Split[] =>
  mixed(
    pairs(pairs(as, cs), pairs([1, -2, 5, -4, 3, -7], [-4, 1, 5, -3, 2, -1]))
      .map(([[a, c], [b, d]]) => ({ a, b, c, d }))
      .filter(
        ({ a, b, c, d }) =>
          a > c && gcd(a, b) === 1 && gcd(c, d) === 1 && a * d + b * c !== 0 && a * d !== b * c,
      ),
  );
const simpleSplits = trinomials([3, 2, 5, 7], [1]);
const doubleSplits = trinomials([3, 5, 4], [2, 3]);
const splitFields = ({ a, b, c, d }: Split): Field[] => [
  ["Smaller integer for the split", Math.min(a * d, b * c)],
  ["Larger integer for the split", Math.max(a * d, b * c)],
];
const factorTrinomialByGrouping = rotate(
  (i) => {
    const t = at(simpleSplits, i);
    const v = at(VARS, i);
    return q(
      `Factor ${poly(multiply([t.a, t.b], [t.c, t.d]), v)} by grouping. First find the two integers that split the middle term. Then write the answer as (a${v} + b)(${v} + d). ${SIGN_NOTE}`,
      [...splitFields(t), ["a", t.a], ["b", t.b], ["d", t.d]],
      AC_HINT,
    );
  },
  (i) => {
    const t = at(doubleSplits, i);
    const v = at(VARS, i + 1);
    return q(
      `Factor ${poly(multiply([t.a, t.b], [t.c, t.d]), v)} by grouping. First find the two integers that split the middle term. Then write the answer as (a${v} + b)(c${v} + d) with a > c > 0. ${SIGN_NOTE}`,
      [...splitFields(t), ["a", t.a], ["b", t.b], ["d", t.d]],
      AC_HINT,
    );
  },
  (i) => {
    const t = at(simpleSplits, i + 31);
    const v = at(VARS, i + 2);
    const k = at([2, 3, 5, 4], i);
    const inside = multiply([t.a, t.b], [t.c, t.d]);
    return q(
      `Factor ${poly(
        inside.map((c) => k * c),
        v,
      )} completely. First take out the greatest common factor k. Then factor the trinomial in the parentheses by grouping. Write the answer as k(a${v} + b)(${v} + d). ${SIGN_NOTE}`,
      [
        ["k", k],
        ["Trinomial in the parentheses: smaller integer for the split", Math.min(t.a * t.d, t.b)],
        ["Trinomial in the parentheses: larger integer for the split", Math.max(t.a * t.d, t.b)],
        ["b", t.b],
        ["d", t.d],
      ],
      AC_HINT,
    );
  },
  (i) => {
    const t = at(i % 2 ? simpleSplits : doubleSplits, i + 17);
    const v = at(VARS, i + 3);
    const inside = multiply([t.a, t.b], [t.c, t.d]);
    return q(
      `Factor ${poly(
        inside.map((c) => -c),
        v,
      )}. First take out −1. Then factor the trinomial in the parentheses by grouping. Write the answer as −(a${v} + b)(c${v} + d) with a > c > 0. ${SIGN_NOTE}`,
      [
        ["Trinomial in the parentheses: smaller integer for the split", splitFields(t)[0][1]],
        ["Trinomial in the parentheses: larger integer for the split", splitFields(t)[1][1]],
        ["a", t.a],
        ["b", t.b],
        ["d", t.d],
      ],
      AC_HINT,
    );
  },
);

const SUM_HINT =
  "Find two integers. Their product is the constant term. Their sum is the coefficient of the middle term. The signs of the product and the sum tell you the signs of the integers.";
/** p < q, with both signs in all combinations. */
const integerPairs = mixed(
  pairs([-14, -9, -8, -7, -5, -4, -3, 2, 3, 6], [-6, -2, 1, 3, 4, 5, 8, 9, 12, 14]).filter(
    ([p, r]) => p < r && p + r !== 0,
  ),
);
const SIGNS = ["Both are positive", "Both are negative", "One is positive and one is negative"];
const signsOf = ([p, r]: number[]) => SIGNS[p * r < 0 ? 2 : p > 0 ? 0 : 1];
const bySign = (s: number) => integerPairs.filter((x) => signsOf(x) === SIGNS[s]);
/** A pair with the sign case s, so that the three sign cases occur equally. */
const signedPair = (i: number) => at(bySign(i % 3), Math.floor(i / 3));
const factorMonic = rotate(
  (i) => {
    const pr = signedPair(i);
    const [p, r] = pr;
    const v = at(VARS, i);
    return q(
      `Factor ${poly([1, p + r, p * r], v)} over the integers. Write the answer as (${v} + p)(${v} + q) with p < q. ${SIGN_NOTE} Check your answer by multiplication.`,
      [["p", p], ["q", r], pick("Signs of p and q", SIGNS, signsOf(pr))],
      SUM_HINT,
    );
  },
  (i) => {
    const [p, r] = signedPair(i + 22);
    const [u, w] = at(["xy", "ab", "mn"], i);
    return q(
      `Factor ${sum([1, `${u}²`], [p + r, u + w], [p * r, `${w}²`])} over the integers. Write the answer as (${u} + p${w})(${u} + q${w}) with p < q. ${SIGN_NOTE}`,
      [
        ["p", p],
        ["q", r],
      ],
      SUM_HINT,
    );
  },
  (i) => {
    const [p, r] = signedPair(i + 41);
    const v = at(VARS, i + 1);
    return q(
      `Factor ${sum([p * r, ""], [p + r, v], [1, `${v}²`])}. First write the trinomial in descending powers of ${v}. Then write the answer as (${v} + p)(${v} + q) with p < q. ${SIGN_NOTE}`,
      [
        ["p", p],
        ["q", r],
      ],
      SUM_HINT,
    );
  },
  (i) => {
    const [p, r] = signedPair(i + 61);
    const v = at(VARS, i + 2);
    return q(
      `One factor of ${v}² + b${v} ${p * r > 0 ? "+" : "−"} ${Math.abs(p * r)} is (${poly([1, p], v)}). Here b is an integer. Find the constant q in the other factor (${v} + q). Then find b. ${SIGN_NOTE}`,
      [
        ["q", r],
        ["b", p + r],
      ],
      "The product of the two constants in the factors is the constant term of the trinomial. Their sum is b.",
    );
  },
  (i) => {
    // c has two or three factor pairs, so there are two or three positive values of k.
    const c = at([14, 15, 10, 21, 22, 26, 33, 35, 34, 39, 38, 46], i);
    const d = at([2, 3, 2, 3, 2, 2, 3, 5, 2, 3, 2, 2], i);
    const s = i % 2 ? -1 : 1;
    const v = at(VARS, i + 3);
    return q(
      `Find each positive integer k for which ${v}² ${s > 0 ? "+" : "−"} k${v} + ${c} factors over the integers. There are two values of k. Then factor the trinomial that has the smaller k. Write it as (${v} + p)(${v} + q) with p < q. ${SIGN_NOTE}`,
      [
        ["Smaller value of k", d + c / d],
        ["Larger value of k", 1 + c],
        ["p for the smaller k", Math.min(s * d, (s * c) / d)],
        ["q for the smaller k", Math.max(s * d, (s * c) / d)],
      ],
      "List the pairs of integers with the correct product. Each pair gives one possible middle coefficient.",
    );
  },
);

const SQUARE_HINT =
  "First take out a common factor if there is one. Then write the two terms as squares and use a² − b² = (a + b)(a − b). Check each factor again.";
const factorSquares = rotate(
  (i) => {
    const [a, b] = at(roots, i + 3);
    const k = at([2, 3, 5, 7], i);
    const v = at(["y", "x", "n"], i);
    return q(
      `Factor ${sum([k * a * a, `${v}³`], [-k * b * b, v])} completely over the integers. Write the answer as k${v}(a${v} + b)(a${v} − b) with positive numbers k, a and b.`,
      [
        ["k", k],
        ["a", a],
        ["b", b],
      ],
      SQUARE_HINT,
    );
  },
  (i) => {
    const [a, b] = at(
      roots.filter((r) => r[0] < 6 && r[1] < 8),
      i,
    );
    const v = at(["w", "x", "t"], i);
    return q(
      `Factor ${sum([a ** 4, `${v}⁴`], [-(b ** 4), ""])} completely over the integers. Write the answer as (m${v}² + n)(a${v} + b)(a${v} − b) with positive numbers m, n, a and b.`,
      [
        ["m", a * a],
        ["n", b * b],
        ["a", a],
        ["b", b],
      ],
      `${SQUARE_HINT} You can use the pattern two times.`,
    );
  },
  (i) => {
    const [a, b] = at(firstFactors, i + 3);
    const c = at([9, 5, 2, 7, 4, 10, 3, 6], i);
    const v = at(VARS, i);
    return q(
      `Factor ${poly([a, b, -a * c * c, -b * c * c], v)} completely over the integers. Start with grouping. Write the answer as (a${v} + b)(${v} + c)(${v} − c) with a > 0 and c > 0. ${SIGN_NOTE}`,
      [
        ["a", a],
        ["b", b],
        ["c", c],
      ],
      "Make two groups of two terms and take out the common binomial. Then look for a difference of squares in the other factor.",
    );
  },
  (i) => {
    const [a, b] = at(
      roots.filter((r) => r[0] !== 1 || r[1] !== 1),
      i + 15,
    );
    const [u, w] = at(["xy", "rs", "mn"], i);
    const k = at([1, 4, 1, 3, 1, 6], i);
    return q(
      `Factor ${sum([k * a * a, `${u}²`], [-k * b * b, `${w}²`])} completely over the integers. Write the answer as k(a${u} + b${w})(a${u} − b${w}) with positive numbers k, a and b. If the terms have no common factor, enter 1 for k.`,
      [
        ["k", k],
        ["a", a],
        ["b", b],
      ],
      SQUARE_HINT,
    );
  },
  (i) => {
    const b = at([2, 3, 5, 1], i);
    const k = at([3, 2, 5, 7, 6], i);
    const v = at(["x", "w", "y"], i);
    return q(
      `Factor ${sum([k, `${v}⁴`], [-k * b ** 4, ""])} completely over the integers. Write the answer as k(${v}² + n)(${v} + b)(${v} − b) with positive numbers k, n and b.`,
      [
        ["k", k],
        ["n", b * b],
        ["b", b],
      ],
      `${SQUARE_HINT} You can use the pattern two times.`,
    );
  },
);

const TRINOMIAL_HINT =
  "Write the first term as A² and the last term as B². Calculate 2AB. Compare it with the middle term. A negative middle term gives a difference.";
const squareRoots = roots.filter(([a, b]) => a > 1 && b > 1);
const RESULTS = [
  "Yes. It is the square of a sum",
  "Yes. It is the square of a difference",
  "No. It is not a perfect square trinomial",
];
const perfectSquares = rotate(
  (i) => {
    const [a, b] = at(squareRoots, i);
    const v = at(VARS, i);
    const s = i % 2 ? 1 : -1;
    const good = poly([a * a, 2 * s * a * b, b * b], v);
    // The first wrong trinomial has half of the correct middle term. The second has a wrong last sign.
    const halved = poly([a * a, s * a * b, b * b], v);
    const negative = poly([a * a, 2 * s * a * b, -b * b], v);
    const place = (i * 2 + Math.floor(i / 3)) % 3;
    const list = [halved, negative];
    list.splice(place, 0, good);
    return q(
      `Only one of these trinomials is a perfect square trinomial. A: ${list[0]}. B: ${list[1]}. C: ${list[2]}. Find it. Write it as (a${v} + b)² with a > 0. ${SIGN_NOTE}`,
      [
        ["Perfect square trinomial", "ABC"[place], ["A", "B", "C"]],
        ["a", a],
        ["b", s * b],
      ],
      TRINOMIAL_HINT,
    );
  },
  (i) => {
    const [a, b] = at(squareRoots, i + 9);
    const v = at(VARS, i + 1);
    const s = i % 2 ? -1 : 1;
    return q(
      `Find the number c that makes ${a * a}${v}² ${s > 0 ? "+" : "−"} ${2 * a * b}${v} + c a perfect square trinomial. Then factor the trinomial as (a${v} + b)² with a > 0. ${SIGN_NOTE}`,
      [
        ["c", b * b],
        ["a", a],
        ["b", s * b],
      ],
      TRINOMIAL_HINT,
    );
  },
  (i) => {
    const [a, b] = at(squareRoots, i + 16);
    const kind = (i * 2 + Math.floor(i / 3)) % 3;
    const wrong = at([1, -1], i) * (i % 4 < 2 ? a * b : 2 * a * b + 2 * at([2, 3, 5], i));
    const middle = [2 * a * b, -2 * a * b, wrong][kind];
    const v = at(VARS, i + 2);
    return q(
      `Test the trinomial ${poly([a * a, middle, b * b], v)}. Write the first term as (A${v})² and the last term as B², with A > 0 and B > 0. Calculate 2AB. Then decide if the trinomial is a perfect square trinomial.`,
      [
        ["A", a],
        ["B", b],
        ["2AB", 2 * a * b],
        pick("Is it a perfect square trinomial?", RESULTS, RESULTS[kind]),
      ],
      TRINOMIAL_HINT,
    );
  },
  (i) => {
    const [a, b] = at(squareRoots, i + 23);
    const [u, w] = at(["xy", "np", "rs"], i);
    const s = i % 2 ? 1 : -1;
    const k = at([2, 3, 5], i);
    return q(
      `Factor ${sum([k * a * a, `${u}²`], [2 * s * k * a * b, u + w], [k * b * b, `${w}²`])} completely. First take out the greatest common factor k. Then write the answer as k(a${u} + b${w})² with a > 0. ${SIGN_NOTE}`,
      [
        ["k", k],
        ["a", a],
        ["b", s * b],
      ],
      TRINOMIAL_HINT,
    );
  },
);

// ---------- 703, 704: quadratic graphs ----------

/** a, axis h and vertex height k of a parabola with integer coefficients. */
const parabolas = mixed(
  pairs(
    [1, -1, 2, -2, -3, 3],
    pairs([1, -3, 2, -1, 3, -2, 4], [-1, 5, -4, 2, -7, 3]).filter(([h, k]) => h !== k),
  ).map(([a, [h, k]]) => ({ a, h, k })),
);
const standard = ({ a, h, k }: { a: number; h: number; k: number }) => [
  a,
  -2 * a * h || 0,
  a * h * h + k,
];
const GRID = "A grid for the points of your table.";
const GRAPH_HINT =
  "Substitute each x value to find the points. For y = ax² + bx + c, the axis is x = −b/(2a). Substitute this x value to find the vertex. Points at equal distances from the axis have the same height.";
const graphQuadratics = rotate(
  (i) => {
    const p = at(parabolas, i);
    const f = (x: number) => p.a * (x - p.h) ** 2 + p.k;
    const xs = at(
      [
        [-2, -1, 1],
        [-1, 1, 2],
        [-3, -1, 2],
        [-2, 1, 3],
      ],
      i,
    ).map((d) => p.h + d);
    return q(
      `Prepare the graph of y = ${poly(standard(p))}. Complete the table for these values of x: ${xs.map(num).join(", ")}. The grid shows each point that you enter. Then find the axis of symmetry and the vertex.`,
      [
        ...xs.map((x): Field => [`y when x = ${num(x)}`, f(x)]),
        ["Axis of symmetry, x =", p.h],
        ["y-coordinate of the vertex", p.k],
      ],
      GRAPH_HINT,
      graphInputs(xs, xs.map(f), GRID),
    );
  },
  (i) => {
    const p = at(parabolas, i + 100);
    const f = (x: number) => p.a * (x - p.h) ** 2 + p.k;
    const xs = [0, p.h - Math.sign(p.h)];
    if (xs[1] === 0) xs[1] = p.h - 2 * Math.sign(p.h);
    return q(
      `Use key features to prepare the graph of y = ${poly(standard(p))}. Find the y-intercept and one more point for the table. Find the axis and the vertex. Then reflect the y-intercept across the axis. The grid shows the first two points that you enter.`,
      [
        ["y-intercept", f(0)],
        [`y when x = ${num(xs[1])}`, f(xs[1])],
        ["Axis of symmetry, x =", p.h],
        ["y-coordinate of the vertex", p.k],
        ["x-coordinate of the reflected y-intercept", 2 * p.h],
      ],
      GRAPH_HINT,
      graphInputs(xs, xs.map(f), GRID),
    );
  },
  (i) => {
    // The axis is halfway between two integers.
    const [a, b, c] = [
      at([1, -1, 1, -1, 3, -3], i),
      at([-3, 5, 1, -7, 3, -1, 7, -5], i),
      at([-4, 2, 6, -1, 0], i),
    ];
    const f = (x: number) => a * x * x + b * a * x + c;
    const h = -b / 2;
    const xs = [h - 0.5, h + 1.5];
    return q(
      `Prepare the graph of y = ${poly([a, a * b, c])}. Complete the table for x = ${num(xs[0])} and x = ${num(xs[1])}. The grid shows each point that you enter. Then find the axis of symmetry and the vertex. Give exact values.`,
      [
        ...xs.map((x): Field => [`y when x = ${num(x)}`, f(x)]),
        ["Axis of symmetry, x =", h],
        ["y-coordinate of the vertex", f(h)],
        [`x-coordinate of the other point at the same height as x = ${num(xs[1])}`, h - 1.5],
      ],
      GRAPH_HINT,
      graphInputs(xs, xs.map(f), GRID),
    );
  },
  (i) => {
    const feet = i % 2 === 0;
    const a = feet ? -16 : -5;
    const h = at([1, 2, 3, 1.5, 2.5], i);
    const c = feet ? at([48, 6, 32, 20], i) : at([10, 25, 2], i);
    const f = (t: number) => a * t * t - 2 * a * h * t + c;
    const early = h - 1 > 0 ? h - 1 : h - 0.5;
    const unit = feet ? "ft" : "m";
    const xs = [0, early];
    return q(
      `A ball has a height of y = ${sum([a, "t²"], [-2 * a * h, "t"], [c, ""])} ${feet ? "feet" : "meters"} after t seconds. Prepare the graph. Complete the table for t = 0 and t = ${early}. The grid shows each point that you enter. Then find the key features.`,
      [
        [`y when t = 0 (${unit})`, c],
        [`y when t = ${early} (${unit})`, f(early)],
        ["Axis of symmetry (seconds), t =", h],
        [`y-coordinate of the vertex (${unit})`, f(h)],
        [`Other time when the ball has the same height as at t = ${early} (s)`, 2 * h - early],
      ],
      GRAPH_HINT.replaceAll("x value", "t value")
        .replace("ax² + bx + c", "at² + bt + c")
        .replace("x = −b/(2a)", "t = −b/(2a)"),
      graphInputs(xs, xs.map(f), GRID),
    );
  },
);

const ENDS = [
  "y increases without bound on both ends",
  "y decreases without bound on both ends",
  "y increases without bound on the right end only",
  "y increases without bound on the left end only",
];
const FEATURE_HINT =
  "Find the point where the curve turns. The axis of symmetry is the vertical line through this point. Points at equal distances from the axis have the same height.";
/** Parabolas with vertex (h, k) that stay in a small window. */
const curves = mixed(
  pairs([1, -1, 0.5, -0.5, 2, -2], pairs([2, -1, 3, -3, 1, -2, -4], [1, 2, 3, 4])).map(
    ([a, [h, size]]) => ({ a, h, k: a > 0 ? -size : size }),
  ),
);
type Curve = (typeof curves)[number];
const height = ({ a, h, k }: Curve, x: number) => a * (x - h) ** 2 + k;
const reach = ({ a }: Curve) => (Math.abs(a) === 0.5 ? 4 : Math.abs(a) === 1 ? 3 : 2);
/** The first curve from the index that has another axis and fits in the same small window. */
const partner = (c: Curve, i: number) => {
  const ends = (d: Curve) => [d.k, d.k + 4 * d.a];
  for (let j = i; ; j++) {
    const d = at(curves, j);
    const ys = [0, 1, ...ends(c), ...ends(d)];
    const near = Math.abs(d.h - c.h) > 1 && Math.abs(d.h - c.h) < 6;
    if (near && Math.max(...ys) - Math.min(...ys) <= 10) return d;
  }
};
const spot = (c: Curve, x: number) => `(${num(x)}, ${num(height(c, x))})`;
const readParabola = rotate(
  (i) => {
    const c = at(curves, i);
    const w = reach(c);
    const step = (i % 4 < 2 ? 1 : -1) * (w === 4 ? 2 : 1);
    const chart: Chart = {
      kind: "curve",
      points: samples(c.h - w, c.h + w, 60, (x) => height(c, x)),
      description: `A parabola through ${spot(c, c.h - Math.sign(step) * w)}, ${spot(c, c.h + step)} and ${spot(c, c.h + Math.sign(step) * w)}.`,
    };
    return q(
      `Use the graph of the parabola. Both arms continue beyond the window. The point ${spot(c, c.h + step)} is on the graph. Find the features.`,
      [
        ["Axis of symmetry, x =", c.h],
        ["y-coordinate of the vertex", c.k],
        pick(
          "What does the vertex show?",
          ["The maximum value", "The minimum value", "The y-intercept"],
          c.a > 0 ? "The minimum value" : "The maximum value",
        ),
        ["x-coordinate of the other point at the same height as the given point", c.h - step],
        pick("End behavior", ENDS, ENDS[c.a > 0 ? 0 : 1]),
      ],
      FEATURE_HINT,
      chart,
    );
  },
  (i) => {
    const solid = at(curves, i + 47);
    const dashed = partner(solid, 3 * i + 90);
    const draw = (c: Curve) => samples(c.h - 2, c.h + 2, 40, (x) => height(c, x));
    const about = (c: Curve) => `${spot(c, c.h - 2)}, ${spot(c, c.h + 1)} and ${spot(c, c.h + 2)}`;
    return q(
      "The graph shows two parabolas. One curve is solid and one curve is dashed. All the arms continue beyond the window. Find the features of each parabola.",
      [
        ["Solid parabola: axis of symmetry, x =", solid.h],
        [`Solid parabola: greatest or least value of y`, solid.k],
        ["Dashed parabola: axis of symmetry, x =", dashed.h],
        [`Dashed parabola: greatest or least value of y`, dashed.k],
        pick(
          "End behavior",
          [
            "Both parabolas go up on both ends",
            "Both parabolas go down on both ends",
            "The solid parabola goes up and the dashed parabola goes down on both ends",
            "The solid parabola goes down and the dashed parabola goes up on both ends",
          ],
          solid.a > 0
            ? dashed.a > 0
              ? "Both parabolas go up on both ends"
              : "The solid parabola goes up and the dashed parabola goes down on both ends"
            : dashed.a > 0
              ? "The solid parabola goes down and the dashed parabola goes up on both ends"
              : "Both parabolas go down on both ends",
        ),
      ],
      FEATURE_HINT,
      {
        kind: "curve",
        points: draw(solid),
        comparison: draw(dashed),
        description: `Two parabolas. The solid one goes through ${about(solid)}. The dashed one goes through ${about(dashed)}.`,
      },
    );
  },
  (i) => {
    const c = at(curves, i + 75);
    const w = reach(c);
    const far = (i % 4 < 2 ? 1 : -1) * (w + 2 + (i % 3));
    return q(
      `The graph shows a part of a parabola. Both arms continue beyond the window. The parabola also goes through ${spot(c, c.h + far)}, which is not in the window. Find the features.`,
      [
        ["Axis of symmetry, x =", c.h],
        ["Greatest or least value of y", c.k],
        [`x-coordinate of the other point with y = ${num(height(c, c.h + far))}`, c.h - far],
        pick("End behavior", ENDS, ENDS[c.a > 0 ? 0 : 1]),
      ],
      FEATURE_HINT,
      {
        kind: "curve",
        points: samples(c.h - w, c.h + w, 60, (x) => height(c, x)),
        description: `A parabola through ${spot(c, c.h - w)}, ${spot(c, c.h + w / 2)} and ${spot(c, c.h + w)}.`,
      },
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;
export const b10: SkillQuestions[] = [
  { id: id("source-objective-1"), make: combineLikeRadicals },
  { id: id("source-objective-2"), make: simplifyThenCombine },
  { id: id("source-objective-3"), make: multiplyRadicals },
  { id: id("source-objective-1-2"), make: solveExponential },
  { id: id("source-objective-2-2"), make: rewritePowers },
  { id: id("add-and-subtract-polynomials-by-combining-like-terms"), make: addPolynomials },
  {
    id: id("classify-polynomials-by-degree-number-of-terms-and-write-in"),
    make: classifyPolynomials,
  },
  { id: id("multiply-a-polynomial-by-a-monomial"), make: expandMonomial },
  {
    id: id("multiply-polynomials-using-the-distributive-property-and-foi"),
    make: multiplyPolynomials,
  },
  {
    id: id("recognize-and-apply-special-product-patterns-ab-ab-abab"),
    make: specialProducts,
  },
  { id: id("factor-by-reversing-distribution"), make: factorCommon },
  {
    id: id("factor-polynomials-using-gcf-grouping-trinomials-and-differe"),
    make: factorByGrouping,
  },
  { id: id("factor-quadratic-trinomials-by-grouping"), make: factorTrinomialByGrouping },
  { id: id("factor-quadratic-trinomials-over-the-integers"), make: factorMonic },
  { id: id("source-objective-1-3"), make: factorSquares },
  { id: id("source-objective-2-3"), make: perfectSquares },
  {
    id: id("graph-quadratic-functions-using-key-features-or-a-table-of-v"),
    make: graphQuadratics,
  },
  {
    id: id("identify-the-axis-of-symmetry-vertex-and-end-behavior-of-a-q"),
    make: readParabola,
  },
];
