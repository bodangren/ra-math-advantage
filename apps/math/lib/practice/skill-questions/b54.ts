import { q, round, type Chart, type Field } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

/** Only the first rows stay in memory. */
const firstRows = <T>(make: () => T[]) => later(() => make().slice(0, 60));
const at = <T>(list: readonly T[] | (() => T[]), i: number): T => {
  const rows = typeof list === "function" ? list() : list;
  return rows[i % rows.length];
};
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Puts a list in a mixed order that is always the same. */
const mixed = <T>(list: T[]) => {
  const result = [...list];
  let state = 90001 + 7919 * list.length;
  for (let i = result.length - 1; i > 0; i--) {
    state = (state * 48271) % 2147483647;
    const j = state % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
type Pass = (...values: number[]) => boolean;
/** Combinations of one value from each list that obey the rule. The list is built at its first use. */
const chosen = (lists: (readonly number[])[], pass: Pass = () => true) =>
  firstRows(() =>
    mixed(
      lists
        .reduce<number[][]>(
          (rows, list) => rows.flatMap((row) => list.map((v) => [...row, v])),
          [[]],
        )
        .filter((row) => pass(...row)),
    ),
  );
/** Removes the binary error of a short decimal, and negative zero. */
const tidy = (x: number) => round(x, 9) + 0;
const num = (x: number) => String(tidy(x)).replace("-", "−");
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
/** A sum such as 3x − 2y. A coefficient of 1 is not shown. Zero terms are left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .map(([c, name]): [number, string] => [tidy(c), name])
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
/** The end of a rule: + 3, − 3 or nothing. */
const plus = (k: number) => (k ? ` ${k < 0 ? "−" : "+"} ${Math.abs(k)}` : "");
const DIGITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) =>
  n === 1
    ? ""
    : String(n)
        .split("")
        .map((d) => DIGITS[Number(d)])
        .join("");
const power = (name: string, n: number) => (n === 0 ? "" : name + sup(n));
/** Coefficients from the highest power to the constant. */
const poly = (cs: number[], x = "x") =>
  sum(...cs.map((c, i): [number, string] => [c, power(x, cs.length - 1 - i)]));
/** The binomial x − r. */
const less = (r: number, x = "x") => (r ? `${x} ${r > 0 ? "−" : "+"} ${Math.abs(r)}` : x);
const factor = (r: number, m = 1) => (r ? `(${less(r)})${sup(m)}` : power("x", m));
const expand = (...factors: number[][]) =>
  factors.reduce((a, b) => {
    const result = Array<number>(a.length + b.length - 1).fill(0);
    a.forEach((u, i) => b.forEach((v, j) => (result[i + j] += u * v)));
    return result;
  });
const valueAt = (cs: number[], x: number) => cs.reduce((total, c) => total * x + c, 0);
const complex = (a: number, b: number) => sum([a, ""], [b, "i"]);
/** The options stay in alphabetical order, so the position of the correct one gives no information. */
const pick = (label: string, correct: string, ...others: string[]): Field => [
  label,
  correct,
  [...new Set([correct, ...others])].sort(),
];
/** The options stay in the given order. */
const from = (label: string, options: string[], correct: string): Field => [
  label,
  correct,
  options,
];
/** Moves the options by some places, so that the correct one has a different position in each seed. */
const turned = (label: string, by: number, correct: string, ...others: string[]): Field => {
  const list = [correct, ...others];
  return [label, correct, list.map((_, j) => list[(j + by) % list.length])];
};
const FRACTION = "You can enter a fraction such as −3/4.";
const UNIT = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
const SMALL = [-4, -3, -2, -1, 1, 2, 3, 4];

// ---------- 789: Factor Theorem ----------

const cubicTests = chosen(
  [UNIT, UNIT, SMALL, [1, 2, 3]],
  (a, b, c, k) =>
    Math.abs(a) > 1 && b !== a && b !== -a && c !== -k * a && c !== k * a && gcd(k, c) === 1,
);
const quarticTests = chosen(
  [SMALL, SMALL, [-5, -3, -2, 1, 2, 4, 6]],
  (a, b, c) => a < b && a + b !== 0 && c - (a + b) ** 2 + a * b !== 0,
);
const splitCubics = chosen(
  [UNIT, UNIT, [-7, -5, -3, -1, 1, 3, 5, 7], [2, 3, 5]],
  (a, b, c, k) =>
    gcd(k, c) === 1 &&
    Math.abs(b) !== Math.abs(c) &&
    Math.abs(a) !== Math.abs(b) &&
    k * a !== -c &&
    Math.abs(a) > 1,
);
const factorTheorem = rotate(
  (i) => {
    const [a, b, c, k] = at(cubicTests, i);
    const p = expand([1, -a], [1, -b], [k, -c]);
    const t = i % 2 ? a : -a;
    return q(
      `Let p(x) = ${poly(p)}. Test the binomial ${less(t)}. Use synthetic division or substitution. Then apply the Factor Theorem.`,
      [
        [`Remainder when you divide p(x) by ${less(t)}`, valueAt(p, t)],
        from(`Is ${less(t)} a factor of p(x)?`, ["Yes", "No"], t === a ? "Yes" : "No"),
      ],
      "Write the binomial as x − a. Find the number a first. Be careful with its sign.",
    );
  },
  (i) => {
    const [a, b, c] = at(quarticTests, i);
    const p = expand([1, -a], [1, -b], [1, a + b, c]);
    const wrong = [1, -1, 2, -2, 3, -3, 4].filter((t) => valueAt(p, t) !== 0);
    const pair = [
      [a, wrong[0]],
      [wrong[1], b],
      [a, b],
      [wrong[0], wrong[1]],
    ][i % 4];
    const [s, t] = pair;
    const only = (r: number) => `Only ${less(r)}`;
    const [first, second] = pair.map((r) => valueAt(p, r) === 0);
    const options = [only(s), only(t), "Both binomials", "Neither binomial"];
    return q(
      `Let p(x) = ${poly(p)}. Test the two binomials ${less(s)} and ${less(t)}. Use 0 for the coefficient of a missing term.`,
      [
        [`Remainder for ${less(s)}`, valueAt(p, s)],
        [`Remainder for ${less(t)}`, valueAt(p, t)],
        from(
          "Which binomials are factors of p(x)?",
          options,
          options[first ? (second ? 2 : 0) : second ? 1 : 3],
        ),
      ],
      "Write a coefficient for each power of x, also for the power that you do not see. Then do one test for each binomial.",
    );
  },
);

const factorQuotient = (i: number) => {
  const [a, b, c, k] = at(splitCubics, i);
  const rest = expand([k, -c], [1, -b]);
  const p = expand([1, -a], rest);
  const pairText = (m: number, n: number) => `(${sum([k, "x"], [-m, ""])})(${less(n)})`;
  return q(
    `Let p(x) = ${poly(p)}. Use the Factor Theorem to decide which binomial is a factor of p(x): ${less(Math.abs(a))} or ${less(-Math.abs(a))}. Divide p(x) by this factor. The quotient is Ax² + Bx + C. Then factor the quotient.`,
    [
      pick("Factor of p(x)", less(a), less(-a)),
      ["A", k],
      ["B", rest[1]],
      ["C", rest[2]],
      pick(
        "Factors of Ax² + Bx + C",
        pairText(c, b),
        pairText(-c, -b),
        pairText(b, c),
        pairText(-b, -c),
      ),
    ],
    "Use synthetic division. The last number of the result must be 0. The other numbers are the coefficients of the quotient.",
  );
};

// ---------- 790: complex conjugate zeros ----------

const repeatedPairs = chosen([UNIT, [-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 6, 7], [2, 3, 4]]);
const zeroTriples = chosen(
  [UNIT, [-4, -3, -2, -1, 1, 2, 3, 4, 5], [1, 2, 3, 4, 5]],
  (r, a) => r !== a,
);
const conjugateZeros = rotate(
  (i) => {
    const [a, b, m] = at(repeatedPairs, i);
    return q(
      `A nonzero polynomial with real coefficients has the zero ${complex(a, b)} of multiplicity ${m}. Find the other zero that it must have. Then multiply the two linear factors to get x² + px + q.`,
      [
        ["Other zero: number in front of i", -b],
        ["Multiplicity of the other zero", m],
        ["p", -2 * a],
        ["q", a * a + b * b],
        ["Least possible degree of the polynomial", 2 * m],
      ],
      "Write the zero with the opposite imaginary part. Then multiply x minus one zero by x minus the other zero. Use i² = −1.",
    );
  },
  (i) => {
    const [r, a, b] = at(zeroTriples, i);
    const p = expand([1, -r], [1, -2 * a, a * a + b * b]);
    return q(
      `A polynomial f(x) = x³ + Bx² + Cx + D has real coefficients. Two of its zeros are ${num(r)} and ${complex(a, i % 2 ? b : -b)}. Find the third zero. Then find B, C and D.`,
      [
        ["Third zero: number in front of i", i % 2 ? -b : b],
        ["B", p[1]],
        ["C", p[2]],
        ["D", p[3]],
      ],
      "Write one linear factor for each of the three zeros. Multiply the two factors with i first.",
    );
  },
  (i) => {
    const [r, a, b] = at(zeroTriples, i + 20);
    const p = expand([1, -r], [1, -2 * a, a * a + b * b]);
    return q(
      `One zero of f(x) = ${poly(p)} is ${complex(a, i % 2 ? -b : b)}. Two zeros together give a factor x² + px + q with real coefficients. The third zero r is real, so f(x) = (x² + px + q)(x − r).`,
      [
        ["p", -2 * a],
        ["q", a * a + b * b],
        ["Real zero r", r],
      ],
      "Find the partner of the given zero. Multiply their two linear factors. Then compare the constant terms.",
    );
  },
);

// ---------- 791: Descartes' Rule of Signs ----------

const changes = (cs: number[]) => {
  const signs = cs.filter((c) => c !== 0).map(Math.sign);
  return signs.filter((s, i) => i > 0 && s !== signs[i - 1]).length;
};
/** The coefficients of f(−x). */
const mirror = (cs: number[]) => cs.map((c, i) => ((cs.length - 1 - i) % 2 ? -c : c));
const signs = (cs: number[]) => ({ plus: changes(cs), minus: changes(mirror(cs)) });
const size = (i: number, j: number) => 1 + ((3 * i + 5 * j * j + 2 * j + i * j) % 7);
const COUNTS = ["0", "1", "2 or 0", "3 or 1", "4, 2 or 0", "5, 3 or 1"];
const RULE =
  "The rule needs the terms in order from the highest power to the constant. For f(−x), the terms with odd powers change sign.";
const NOTE = "Count zeros with multiplicity.";
/** Signs with P changes. The seed moves the places of the changes. */
const withChanges = (sizes: number[], P: number, i: number) => {
  const gaps = sizes.length - 1;
  const step = gaps === 4 ? 3 : gaps === 6 ? 5 : 2;
  const places = Array.from({ length: P }, (_, g) => ((i + g * step) % gaps) + 1);
  let s = i % 5 === 4 ? -1 : 1;
  return sizes.map((v, j) => {
    if (places.includes(j)) s = -s;
    return s * v;
  });
};
const FULL_DEGREES = [4, 5, 3, 6, 5, 7, 5, 6, 4, 7, 4, 3, 6, 3, 7];
const MIRROR_DEGREES = [5, 4, 6, 3, 7, 4, 3, 6, 5, 4, 7, 5, 4, 3, 6];
/** Signs of the coefficients from the highest power to the constant. A 0 is a missing term. */
const SPARSE = [
  [1, -1, 0, 0, -1, 1],
  [1, 0, -1, 0, 1],
  [1, 1, 0, 1, -1, 0, -1],
  [1, -1, 0, 0, -1, -1, 1, 1],
  [1, 0, 1, -1, 0, -1, 0, -1],
  [1, 0, -1, 1, 0, -1],
  [1, 0, 1, 0, 1, 1],
  [1, 0, 0, -1, 1],
  [1, 0, 1, -1, -1, -1, 0, -1],
  [1, 0, -1, 1, 1, 0, -1],
  [1, 0, 0, 1, -1, -1, -1],
  [1, 0, 1, 0, 1],
  [1, -1, -1, 0, 1, -1, 0, 1],
  [1, 0, 1, -1, 0, 0, 1],
  [1, 0, 0, 1, 1, 1],
];
const POSITIVES = [3, 2, 1, 4, 2, 3, 4, 5, 0, 5, 1, 0, 2, 2, 4];
const NEGATIVES = [2, 3, 4, 1, 1, 2, 3, 4, 5, 0, 2, 1, 3, 2, 4];
const TABLES = [2, 3, 4, 1, 3, 2, 5, 4, 2, 3, 1, 5, 4, 2, 6];
const descartes = rotate(
  (i) => {
    const sizes = Array.from({ length: at(FULL_DEGREES, i) + 1 }, (_, j) =>
      j ? size(i, j) : 1 + (i % 3),
    );
    const f = withChanges(sizes, at(POSITIVES, i), i);
    const { plus: P, minus: N } = signs(f);
    return q(
      `Use Descartes’ Rule of Signs for f(x) = ${poly(f)}. ${NOTE}`,
      [
        ["Number of sign changes in f(x)", P],
        ["Number of sign changes in f(−x)", N],
        from("Possible numbers of positive real zeros", COUNTS, COUNTS[P]),
        ["Greatest possible number of nonreal zeros", f.length - 1 - (P % 2) - (N % 2)],
      ],
      RULE,
    );
  },
  (i) => {
    const sizes = Array.from({ length: at(MIRROR_DEGREES, i) + 1 }, (_, j) =>
      j ? size(i + 4, j) : 1,
    );
    const f = withChanges(sizes, sizes.length - 1 - at(NEGATIVES, i), i);
    const { minus: N, plus: P } = signs(f);
    const m = mirror(f);
    return q(
      `Let f(x) = ${poly(f)}. Find f(−x). Then use Descartes’ Rule of Signs for the negative real zeros. ${NOTE}`,
      [
        pick(
          "f(−x)",
          poly(m),
          poly(m.map((c) => -c)),
          poly(f.map((c) => -c)),
          poly([...m.slice(0, -1), -m[m.length - 1]]),
        ),
        ["Number of sign changes in f(−x)", N],
        from("Possible numbers of negative real zeros", COUNTS, COUNTS[N]),
        ["Greatest possible number of nonreal zeros", f.length - 1 - (P % 2) - (N % 2)],
      ],
      RULE,
    );
  },
  (i) => {
    const pattern = at(SPARSE, i);
    const degree = pattern.length - 1;
    const f = pattern.map((v, j) => (i % 4 === 3 ? -v : v) * (j ? size(i + 9, j) : 1 + (i % 2)));
    const { plus: P, minus: N } = signs(f);
    return q(
      `The polynomial f(x) = ${poly(f)} has missing terms. Do not count a missing term as a sign change. ${NOTE}`,
      [
        ["Number of sign changes in f(x)", P],
        ["Number of sign changes in f(−x)", N],
        ["Least possible number of nonreal zeros", degree - P - N],
        ["Greatest possible number of nonreal zeros", degree - (P % 2) - (N % 2)],
      ],
      "Find the greatest and the least number of real zeros first. Compare them with the degree.",
    );
  },
  (i) => {
    const sizes = Array.from({ length: i % 2 ? 6 : 7 }, (_, j) => (j ? size(i + 2, j) : 1));
    const f = withChanges(sizes, at(TABLES, i), i);
    const { plus: P, minus: N } = signs(f);
    return q(
      `Make a table of the possible numbers of positive, negative and nonreal zeros of f(x) = ${poly(f)}. Each row has one combination. ${NOTE}`,
      [
        ["Number of rows in the table", (Math.floor(P / 2) + 1) * (Math.floor(N / 2) + 1)],
        [
          "Nonreal zeros in the row with the most positive zeros and the fewest negative zeros",
          f.length - 1 - P - (N % 2),
        ],
        [
          "Nonreal zeros in the row with the fewest positive zeros and the most negative zeros",
          f.length - 1 - (P % 2) - N,
        ],
      ],
      "Write the possible numbers of positive zeros. Write the possible numbers of negative zeros. Then combine each number of one list with each number of the other list.",
    );
  },
);

// ---------- 792: zeros and graph ----------

const ENDS = [
  "Down on the left and up on the right",
  "Up on the left and down on the right",
  "Up on both sides",
  "Down on both sides",
];
const ends = (cs: number[]) =>
  (cs.length - 1) % 2 ? (cs[0] > 0 ? ENDS[0] : ENDS[1]) : cs[0] > 0 ? ENDS[2] : ENDS[3];
const oneReal = chosen(
  [SMALL, [-3, -2, -1, 1, 2, 3], [1, 2, 3, 4]],
  (r, a, b) => Math.abs(r * (a * a + b * b)) <= 40,
);
const twoReal = chosen(
  [
    [-4, -3, -2, -1, 1],
    [-1, 1, 2, 3, 4],
    [-2, -1, 0, 1, 2],
    [1, 2, 3],
  ],
  (p, r, a, b) => p < r && Math.abs(p * r * (a * a + b * b)) <= 60,
);
const zerosAndGraph = rotate(
  (i) => {
    const [r, a, b] = at(oneReal, i);
    const s = i % 2 ? -1 : 1;
    const f = expand([s], [1, -r], [1, -2 * a, a * a + b * b]);
    return q(
      `Find all zeros of f(x) = ${poly(f)}. Use synthetic substitution to find an integer zero. The other two zeros are a + bi and a − bi, with b > 0. Then collect the facts for a sketch.`,
      [
        ["Integer zero", r],
        ["a", a],
        ["b", b],
        ["Height where the graph meets the y-axis", f[3]],
        from("Ends of the graph", ENDS, ends(f)),
      ],
      "Test the integers that divide the constant term. After you find a zero, use the quotient to find the other two.",
    );
  },
  (i) => {
    const [p, r, a, b] = at(twoReal, i);
    const s = i % 2 ? 1 : -1;
    const f = expand([s], [1, -p], [1, -r], [1, -2 * a, a * a + b * b]);
    return q(
      `Find all zeros of f(x) = ${poly(f)}. Two zeros are integers. The other two are a + bi and a − bi, with b > 0. Then describe the ends of the graph.`,
      [
        ["Smaller integer zero", p],
        ["Greater integer zero", r],
        ["a", a],
        ["b", b],
        from("Ends of the graph", ENDS, ends(f)),
      ],
      "Find one integer zero. Use its quotient to find the second integer zero. The last quotient is quadratic.",
    );
  },
);

// ---------- 793: Fundamental Theorem of Algebra ----------

const factoredEquations = chosen([UNIT, [2, 3, 4, 5], [2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 5]]);
const commonPowers = chosen([
  [1, 2, 3, 4],
  [1, 2, 3, 4, 5, 6, 7],
  [1, 2, 3, 5],
]);
const pairPowers = chosen([UNIT, [1, 2, 3, 4], [2, 3, 5, 6, 7, 10], [2, 3, 4]]);
const FTA_NOTE = "Count each root with its multiplicity.";
const countRoots = rotate(
  (i) => {
    const [a, m, b, k] = at(factoredEquations, i);
    const e = 1 + (i % 2);
    return q(
      `Find all roots of ${k === 1 ? "" : k}(${less(a)})${sup(m)}(x² + ${b * b})${sup(e)} = 0. Classify them as real or nonreal. ${FTA_NOTE}`,
      [
        ["Total number of roots", m + 2 * e],
        [`Multiplicity of the root ${num(a)}`, m],
        ["Number of nonreal roots", 2 * e],
        ["The nonreal roots are bi and −bi, with b > 0. Give b.", b],
      ],
      "Set each factor equal to 0. The exponent of a factor tells you how many times its root occurs.",
    );
  },
  (i) => {
    const [a, m, b, p] = at(pairPowers, i);
    return q(
      `Find all roots of ${factor(a, m)}(x² + ${b * b})${sup(p)} = 0. ${FTA_NOTE}`,
      [
        ["Total number of roots", m + 2 * p],
        ["Number of real roots", m],
        [`Multiplicity of the root ${b}i`, p],
        ["Number of nonreal roots", 2 * p],
      ],
      "Find the two roots of the quadratic factor. Its exponent applies to each of these two roots.",
    );
  },
);

const factorAndCount = (i: number) => {
  const [n, b, k] = at(commonPowers, i);
  return q(
    `Solve ${sum([k, power("x", n + 4)], [2 * k * b * b, power("x", n + 2)], [k * b ** 4, power("x", n)])} = 0. Factor the left side completely over the real numbers. Then find the roots. ${FTA_NOTE}`,
    [
      ["Total number of roots", n + 4],
      ["Multiplicity of the root 0", n],
      ["The nonreal roots are bi and −bi, with b > 0. Give b.", b],
      ["Multiplicity of the root bi", 2],
    ],
    "Take out the greatest common factor first. The other factor is a perfect square trinomial. Then set each factor equal to 0.",
  );
};

// ---------- 794: operations on functions ----------

const sumRows = chosen(
  [
    [-3, -2, -1, 1, 2, 3, 4],
    [-5, -3, -2, 2, 3, 4],
    [-7, -4, 1, 6],
    [-2, 2, 3, 5],
    [-6, -1, 4],
    [-9, -5, 2, 8],
  ],
  (a, b, c, d, e, g) => a + d !== 0 && a !== d && b + e !== 0 && b !== e && c + g !== 0 && c !== g,
);
const productRows = chosen([
  [-2, 1, 2, 3, 4],
  [-5, -3, -2, 2, 4],
  [-6, -1, 3, 5],
  [-3, -1, 2, 3],
  [-4, -2, 1, 5],
]);
const quotientRows = chosen(
  [[2, 3], [-7, -5, -4, -2, 1, 3, 5], UNIT],
  (k, c, r) => gcd(k, c) === 1 && -c !== k * r && c !== k * r,
);
const addFunctions = (i: number) => {
  const [a, b, c, d, e, g] = at(sumRows, i);
  const F = [a, b, c];
  const G = [d, e, g];
  const [plusSum, minus] = [1, -1].map((s) => F.map((v, j) => v + s * G[j]));
  const wrong = [a - d, b + e, c + g];
  const asked = i % 2 ? minus : plusSum;
  const name = i % 2 ? "f − g" : "f + g";
  const other = i % 2 ? plusSum : minus;
  return q(
    `Let f(x) = ${poly(F)} and g(x) = ${poly(G)}. Write (${name})(x) as Ax² + Bx + C. Then find (${i % 2 ? "f + g" : "f − g"})(x).`,
    [
      ["A", asked[0]],
      ["B", asked[1]],
      ["C", asked[2]],
      pick(
        i % 2 ? "(f + g)(x)" : "(f − g)(x)",
        poly(other),
        poly(asked),
        poly(i % 2 ? [a + d, b - e, c - g] : wrong),
        poly(other.map((v) => -v)),
      ),
    ],
    "Write each rule in parentheses. For a difference, change the sign of each term of the second rule. Then combine like terms.",
  );
};

const multiplyFunctions = (i: number) => {
  const [a, b, c, m, n] = at(productRows, i);
  const p = expand([a, b, c], [m, n]);
  return q(
    `Let f(x) = ${poly([a, b, c])} and g(x) = ${poly([m, n])}. Write (f · g)(x) as Ax³ + Bx² + Cx + D.`,
    [
      ["A", p[0]],
      ["B", p[1]],
      ["C", p[2]],
      ["D", p[3]],
    ],
    "Multiply each term of f(x) by each term of g(x). Then combine like terms.",
  );
};

const divideFunctions = (i: number) => {
  const [k, c, r] = at(quotientRows, i);
  return q(
    `Let f(x) = ${poly(expand([k, c], [1, -r]))} and g(x) = ${less(r)}. Factor f(x) and simplify (f/g)(x) to the form mx + n. Keep the restriction on the domain.`,
    [
      ["m", k],
      ["n", c],
      ["Number that is not in the domain of f/g", r],
      [`(f/g)(${num(r + 2)})`, k * (r + 2) + c],
    ],
    "One factor of f(x) is equal to g(x). For the domain, use the denominator before you simplify.",
  );
};

// ---------- 797: radicals and rational exponents ----------

const rootText = (n: number, inside: string) =>
  `${["", "", "√", "∛", "⁴√"][n] ?? `${sup(n)}√`}${inside}`;
/** [root, index, power] */
const POWERS = [
  [5, 3, 2],
  [2, 5, 3],
  [3, 2, 3],
  [2, 4, 3],
  [3, 3, 4],
  [2, 6, 5],
  [4, 3, 2],
  [3, 5, 2],
  [5, 2, 3],
  [2, 5, 4],
  [3, 4, 3],
  [2, 3, 5],
];
const exponentSums = chosen(
  [
    [2, 3, 4, 5, 6],
    [1, 2, 3, 5],
    [2, 3, 4, 6, 8],
    [1, 3, 5, 7],
  ],
  (b, a, d, c) => b !== d && gcd(a, b) === 1 && gcd(c, d) === 1 && a * d !== b * c,
);
const rootMonomials = chosen(
  [
    [2, 3, 4, 5, 6],
    [2, 3, 5],
    [2, 3, 4, 5, 6],
    [1, 2, 3, 4],
  ],
  (k, n, p, r) => k ** n <= 1000 && p !== r && (n !== 2 || (p % 2 === 0 && r % 2 === 0)),
);
const absoluteRows = chosen(
  [
    [2, 3, 4],
    [1, 3, 5],
    [1, 2, 3],
    [0, 1, 2, 5],
  ],
  (k, p, half) => p * half <= 6 && k ** (2 * half + 1) <= 1100,
);
const exponentRules = (j: number) => (n: number) => {
  const i = 4 * n + j;
  const [b, a, d, c] = at(exponentSums, i);
  const radical = (top: number, bottom: number) =>
    rootText(bottom, top === 1 ? "x" : `(${power("x", top)})`);
  const inverse = `x^(−${c}/${d})`;
  return q(
    `Write each expression as one power of x, for x > 0. Expression 1: ${radical(a, b)} · ${inverse}. Expression 2: ${inverse} ÷ ${radical(a, b)}. Write expression 2 as 1/xᵏ. ${FRACTION}`,
    [
      ["Expression 1: exponent of x", a / b - c / d],
      ["Expression 2: number k in 1/xᵏ", a / b + c / d],
    ],
    "Write each radical with a fraction exponent. Then use the rules for a product and a quotient of powers. A negative exponent means a reciprocal.",
  );
};
const radicalsAndExponents = rotate(
  (i) => {
    const [r, n, m] = at(POWERS, i);
    const base = r ** n;
    const right = `(${rootText(n, String(base))})${sup(m)}`;
    const swapped = `(${rootText(m, String(base))})${sup(n)}`;
    const over = (s: string) => `1/${s}`;
    return q(
      `Evaluate ${base}^(−${m}/${n}) exactly. Show how you use the denominator, the numerator and the sign of the exponent. ${FRACTION}`,
      [
        pick("Equal radical expression", over(right), right, over(swapped), `−${right}`),
        [`Value of ${rootText(n, String(base))}`, r],
        ["Exact value of the expression", 1 / r ** m],
      ],
      "The denominator of the exponent is the index of the root. A negative exponent means a reciprocal.",
    );
  },
  exponentRules(0),
  exponentRules(1),
  exponentRules(2),
  exponentRules(3),
);

const variableRoots = rotate(
  (i) => {
    const [k, n, p, r] = at(rootMonomials, i);
    const minus = n % 2 === 1 && i % 2 === 1;
    return q(
      `Simplify ${rootText(n, `(${minus ? "−" : ""}${k ** n}${power("a", n * p)}${power("b", n * r)})`)}. Write the result as caᵐbⁿ. Here a and b are real numbers.`,
      [
        ["c", minus ? -k : k],
        ["m", p],
        ["n", r],
      ],
      `Write the number and each variable part as a power with the exponent ${n}.`,
    );
  },
  (i) => {
    const [k, p, half, shift] = at(absoluteRows, i);
    const n = i % 2 ? 2 * half + 1 : 2 * half;
    const inside = shift ? `(x + ${shift})` : "x";
    const part = shift ? `(x + ${shift})${sup(p)}` : power("x", p);
    const plain = `${k}${part}`;
    const absolute = `${k}|${shift && p === 1 ? `x + ${shift}` : part}|`;
    const t = -shift - 1 - (Math.floor(i / 2) % 2);
    const size = k * Math.abs(t + shift) ** p;
    return q(
      `Simplify ${rootText(n, `(${k ** n}${inside}${sup(n * p)})`)}. The variable x can be any real number, also a negative number. Use an absolute value only if it is necessary.`,
      [
        pick(
          "Simplified expression",
          n % 2 ? plain : absolute,
          n % 2 ? absolute : plain,
          `−${plain}`,
          `${k ** n}${part}`,
        ),
        [`Value of the radical at x = ${num(t)}`, n % 2 ? -size : size],
      ],
      "Look at the index. An even root is never negative. An odd root has the same sign as the expression below it.",
    );
  },
);

// ---------- 799: cube root graphs ----------

const REALS = "All real numbers";
/** The rule a·root(inside) + k. */
const rootRule = (a: number, symbol: string, inside: string, k: number) =>
  `${a === 1 ? "" : a === -1 ? "−" : Math.abs(a) < 1 ? `${a < 0 ? "−" : ""}(1/${Math.round(1 / Math.abs(a))})` : num(a)}${symbol}${/[ −]/.test(inside) ? `(${inside})` : inside}${plus(k)}`;
const cubeRows = chosen([
  [-4, -3, -2, 2, 3, 4, 5],
  [-5, -4, -3, -2, 1, 2, 3, 4, 6],
  [-6, -5, -3, 1, 2, 4, 7],
]);
const cubeMove = (a: number, h: number, k: number) =>
  `${a < 0 ? "Reflect in the x-axis, " : ""}${Math.abs(a) < 1 ? `compress vertically by 1/${Math.round(1 / Math.abs(a))}` : `stretch vertically by ${Math.abs(a)}`}, ${h > 0 ? "right" : "left"} ${Math.abs(h)}, ${k > 0 ? "up" : "down"} ${Math.abs(k)}`;
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const moves = (a: number, h: number, k: number) => [
  capital(cubeMove(a, h, k)),
  capital(cubeMove(a, -h, k)),
  capital(cubeMove(-a, h, k)),
  capital(cubeMove(a, -h, -k)),
];
const DIRECTIONS = ["It rises from left to right", "It falls from left to right"];
const cubeRootGraphs = (i: number) => {
  const [a, h, k] = at(cubeRows, i);
  const f = (u: number) => a * u + k;
  const options = moves(a, h, k);
  const side = i % 2 ? 1 : -1;
  return q(
    `Make a table for f(x) = ${rootRule(a, "∛", less(h), k)}. Then draw the graph. The center is the point where the expression below the root is 0. Describe the changes from the graph of y = ∛x.`,
    [
      ["x-coordinate of the center", h],
      ["y-coordinate of the center", k],
      [`f(${num(h - side)})`, f(-side)],
      [`f(${num(h + 8 * side)})`, f(2 * side)],
      pick("Changes from the parent graph", options[0], ...options),
      from("Direction of the graph", DIRECTIONS, DIRECTIONS[a > 0 ? 0 : 1]),
    ],
    "Find the input that makes the expression below the root 0. Then use inputs that give −8, −1, 1 and 8 below the root.",
  );
};

const cubeRootRule = (i: number) => {
  const [a, h, k] = at(cubeRows, i + 15);
  const spots = [-8, -1, 1, 8].map((d) => pt(h + d, a * Math.cbrt(d) + k));
  return q(
    `The graph of f(x) = a∛(x − h) + k goes through ${spots.slice(0, 3).join(", ")} and ${spots[3]}. The center of the graph is the midpoint between the two middle points. Write the rule for f.`,
    [
      ["h", h],
      ["k", k],
      ["a", a],
      [`f(${num(h + 27)})`, 3 * a + k],
    ],
    "Find the center first. It is the point (h, k). Then use one of the given points to find a.",
  );
};

// ---------- 800: square root graphs ----------

const rootRows = chosen([
  [-4, -3, -2, 2, 3, 4],
  [-6, -5, -4, -3, 1, 2, 3, 5],
  [-5, -4, -2, 1, 3, 6, 7],
]);
const squareRootGraphs = (i: number) => {
  const [a, h, k] = at(rootRows, i);
  const RANGE = [`y ≥ ${num(k)}`, `y ≤ ${num(k)}`, REALS, `y ≥ ${num(h)}`];
  const options = moves(a, h, k);
  return q(
    `Make a table for y = ${rootRule(a, "√", less(h), k)}. Plot the start point and two more points. Then draw the graph. Describe the changes from the graph of y = √x.`,
    [
      ["Smallest x in the domain", h],
      ["y-coordinate of the start point", k],
      [`y at x = ${num(h + 4)}`, 2 * a + k],
      pick("Changes from the parent graph", options[0], ...options),
      from("Range", [...new Set(RANGE)], RANGE[a > 0 ? 0 : 1]),
    ],
    "The expression below the square root cannot be negative. Start the table at the input that makes it 0.",
  );
};

// ---------- 803: measurement problems ----------

const SOLIDS: [thing: string, shape: string, formula: string, factor: number, name: string][] = [
  ["A balloon", "a sphere", "(4/3)πr³", (4 / 3) * Math.PI, "its radius r"],
  ["A soup bowl", "one half of a sphere", "(2/3)πr³", (2 / 3) * Math.PI, "its radius r"],
  ["A pile of sand", "a cone with a height equal to its radius r", "(1/3)πr³", Math.PI / 3, "r"],
  ["A water tank", "a cylinder with a height of 2r", "2πr³", 2 * Math.PI, "its radius r"],
  ["A ball of string", "a sphere", "(4/3)πr³", (4 / 3) * Math.PI, "its radius r"],
];
const VOLUMES = [310, 95, 520, 172, 745, 238, 64, 890, 405, 133, 612, 287];
const measurement = (i: number) => {
  const [thing, shape, formula, factorValue, name] = SOLIDS[i % SOLIDS.length];
  const unit = ["ft", "cm", "m", "m", "in."][i % 5];
  const V = VOLUMES[i % 12] + 10 * Math.floor(i / 12);
  const cube = V / factorValue;
  return q(
    `${thing} is ${shape}. Its volume is ${V} ${unit}³. Use the formula V = ${formula} to find ${name}. First divide to get r³ alone. Do not round before the last step.`,
    [
      ["Value of r³, to the nearest hundredth", round(cube, 2)],
      [`Value of r in ${unit}, to the nearest hundredth`, round(Math.cbrt(cube), 2)],
    ],
    "Divide both sides by the number in front of r³. Then take the cube root of both sides.",
  );
};

// ---------- 804: solve by graphing ----------

/** The input where a function that rises through 0 has the value 0. */
const crossing = (f: (x: number) => number, low: number, high: number) => {
  let [a, b] = [low, high];
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    if (f(m) < 0) a = m;
    else b = m;
  }
  return (a + b) / 2;
};
const lineMeets = chosen(
  [
    [1, 2, 3, 4],
    [-5, -3, -2, 1, 2, 4, 6],
    [1, 2],
  ],
  (u, a, m) => u * u - a >= -4 && m > 0,
);
const cubeZeros = chosen(
  [
    [-3, -2, 2, 3, 4],
    [2, 3, 5],
    [-7, -4, -1, 2, 4, 8],
    [-5, -3, -1, 1, 5, 7],
  ],
  (a, b, c, k) => {
    const x = ((-k / a) ** 3 + c) / b;
    const away = Math.abs(x * 100 - Math.floor(x * 100) - 0.5);
    return Math.abs(x) < 6 && Math.abs(x - Math.round(x)) > 0.05 && away > 0.05;
  },
);
const twoRadicals = chosen(
  [
    [1, 2, 3, 5, 6, 7],
    [1, 2, 3, 4],
    [2, 3, 5],
    [4, 5, 6, 7],
  ],
  (a, c, m, d) => {
    const g = (x: number) => Math.sqrt(x + a) - c + Math.sqrt(m * x) - d;
    const x = crossing(g, 0, 100);
    const y = Math.sqrt(x + a) - c;
    const safe = (v: number) => Math.abs(v * 100 - Math.floor(v * 100) - 0.5) > 0.05;
    return g(0) < 0 && x < 15 && Math.abs(x - Math.round(x)) > 0.03 && safe(x) && safe(y);
  },
);
/** The heights of the root at the two intersections, and the shift of the root. */
const chords = chosen(
  [
    [-3, -2, -1, 0, 1, 2],
    [1, 2, 3, 4, 5],
    [-4, -2, 1, 3, 5],
  ],
  (u, v) => u < v && u + v > 0,
);
const byGraphing = rotate(
  (i) => {
    const [u, a, m] = at(lineMeets, i);
    const x = u * u - a;
    const b = u + m * x;
    const first = -a;
    return q(
      `Solve √(${less(-a)}) = ${sum([b, ""], [-m, "x"])} with a graph. Graph y = √(${less(-a)}) and y = ${sum([b, ""], [-m, "x"])} on the same axes. Find the intersection.`,
      [
        [`Height of the line at x = ${num(first)}, where the root graph starts`, b + m * a],
        ["x-coordinate of the intersection", x],
        ["y-coordinate of the intersection", u],
      ],
      "Plot points of the root graph where the expression below the root is 0, 1, 4 and 9. Then plot the line.",
    );
  },
  (i) => {
    const [a, c, m, d] = at(twoRadicals, i);
    const x = crossing((v) => Math.sqrt(v + a) - c + Math.sqrt(m * v) - d, 0, 100);
    return q(
      `Use a graphing calculator to solve √(x + ${a}) − ${c} = −√(${m}x) + ${d}. Graph each side as one function. Find the intersection of the two graphs.`,
      [
        [
          "y-value of the left graph at x = 1, to the nearest hundredth",
          round(Math.sqrt(1 + a) - c, 2),
        ],
        ["x-coordinate of the intersection, to the nearest hundredth", round(x, 2)],
        [
          "y-coordinate of the intersection, to the nearest hundredth",
          round(Math.sqrt(x + a) - c, 2),
        ],
      ],
      "Enter y₁ for the left side and y₂ for the right side. Use the intersect command. Do not use a rounded x-value to find y.",
    );
  },
  (i) => {
    const [u, v, a] = at(chords, i);
    const m = u + v;
    // On the line, m·y = (x + a) + uv, because y = u and y = v solve y² − my + uv = 0.
    const b = a + u * v;
    const line = `y = ${m === 1 ? less(-b) : `${b ? `(${less(-b)})` : "x"}/${m}`}`;
    const real = [u, v].filter((t) => t >= 0);
    return q(
      `Graph y = √(${less(-a)}) and ${line} on the same axes. Use the graphs to solve √(${less(-a)}) = ${line.slice(4)}. If there is only one solution, give it two times.`,
      [
        ["Number of intersections", real.length],
        ["Smallest solution", real[0] ** 2 - a],
        ["Greatest solution", v * v - a],
      ],
      "Start the root graph where the expression below the root is 0. Plot the points where this expression is 1, 4, 9 and 16. Compare them with the line.",
    );
  },
);

const cubeRootZero = (i: number) => {
  const [a, b, c, k] = at(cubeZeros, i);
  const x = ((-k / a) ** 3 + c) / b;
  const right = 2 * k + 3;
  const inside = sum([b, "x"], [-c, ""]);
  return q(
    `Solve ${rootRule(a, "∛", inside, k + right)} = ${num(right)} with a graphing calculator. Move all terms to one side to get f(x) = 0. Then find where the graph of f crosses the x-axis.`,
    [
      [`f(x) = ${a === 1 ? "" : num(a)}∛(${inside}) + k. Give k.`, k],
      [
        "The solution is between two consecutive integers. Give the smaller integer.",
        Math.floor(x),
      ],
      ["Solution, to the nearest hundredth", round(x, 2)],
    ],
    "Subtract the right side from both sides. Make a table of f(x) at integers. Look for a change of sign.",
  );
};

// ---------- 805: radical equations and extraneous solutions ----------

/** [index, root value] */
const INDEXES = [
  [3, 3],
  [4, 2],
  [5, 3],
  [3, -2],
  [6, 2],
  [5, -2],
  [4, 3],
  [3, 4],
  [6, 3],
  [5, 2],
  [3, -3],
  [4, 5],
];
const linearInside = chosen([
  [2, 3, 4, 5],
  [-11, -7, -5, 3, 6, 9],
  [2, 3, 4, 5],
  [-9, -6, -4, 5, 7, 8],
]);
/** The quadratic equation with the solutions u − c and v − c has an x term and a constant term. */
const usual = (u: number, v: number, c: number) => u + v !== 2 * c && u !== c && v !== c;
/** Heights u and v of the two candidates on the line y = x + c. */
const quadraticPairs = [
  chosen(
    [
      [-5, -4, -3, -2, -1],
      [1, 2, 3, 4, 5, 6],
      [-3, -2, -1, 1, 2, 4],
    ],
    (u, v, c) => u + v > 0 && usual(u, v, c),
  ),
  chosen(
    [
      [1, 2, 3],
      [4, 5, 6, 7],
      [-3, -1, 1, 2, 3],
    ],
    (u, v, c) => u * v - (u + v) * c !== 0 && usual(u, v, c),
  ),
  chosen(
    [
      [-6, -5, -4],
      [1, 2, 3],
      [-3, -2, 1, 3, 4],
    ],
    usual,
  ),
  chosen(
    [
      [-7, -6, -5, -4],
      [-3, -2, -1],
      [-4, -2, 1, 3],
    ],
    usual,
  ),
];
const shiftedRoots = chosen(
  [
    [2, 3, 4, 5, 6, 7, 8, 9],
    [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6],
  ],
  (b, t) => b - 2 * t !== 0,
);
const evenRoots = chosen([
  [2, 3, 4],
  [-9, -5, 3, 7],
  [2, 3, 5],
  [2, 4, 7, 9],
]);
const twoRoots = (i: number) => {
  const [b, t] = at(shiftedRoots, i);
  // √(x + a) = b − √x gives √x = (b² − a)/(2b) = t.
  const a = b * b - 2 * b * t;
  const x = t * t;
  const left = `√(${less(-a)})`;
  return q(
    `Solve ${left} = ${b} − √x. Square both sides, isolate √x and square again. Then test the candidate.`,
    [
      ["Candidate x", x],
      ["Value of the left side at the candidate", Math.sqrt(x + a)],
      ["Value of the right side at the candidate", b - Math.abs(t)],
      from(
        "Conclusion",
        ["The candidate is a solution", "There is no real solution"],
        Math.sqrt(x + a) === b - Math.abs(t)
          ? "The candidate is a solution"
          : "There is no real solution",
      ),
    ],
    "The square of the right side has three terms. One of them contains √x. Use the original equation for the test.",
  );
};

const rootAndQuadratic = (i: number) => {
  const kind = i % 4;
  const [u, v, c] = at(quadraticPairs[kind], Math.floor(i / 4));
  // y = x + c and y² = mx + a give the heights u and v.
  const m = u + v;
  const a = m * c - u * v;
  const [low, high] = [u - c, v - c];
  const OPTIONS = ["Only the smaller candidate", "Only the greater candidate", "Both", "Neither"];
  const correct = OPTIONS[[1, 2, 0, 3][kind]];
  // In the third kind, the line falls: y = −(x + c), so the heights change sign.
  const down = kind === 2;
  return q(
    `Solve √(${sum([m, "x"], [a, ""])}) = ${down ? sum([-c, ""], [-1, "x"]) : sum([1, "x"], [c, ""])}. Square both sides and solve the quadratic equation. Test each candidate in the original equation.`,
    [
      ["Smaller candidate", low],
      ["Greater candidate", high],
      from("Which candidates are solutions?", OPTIONS, correct),
    ],
    "Square the full right side as a binomial. Move all terms to one side. A square root is never negative.",
  );
};

const higherRoots = rotate(
  (i) => {
    const [n, r] = at(INDEXES, i);
    const [a, b, p, k] = at(linearInside, i);
    const inside = sum([a, "x"], [b, ""]);
    const left = `${p}${n > 3 ? " · " : ""}${rootText(n, `(${inside})`)}`;
    return q(
      `Solve ${left}${plus(k)} = ${num(p * r + k)}. Isolate the root first. ${FRACTION}`,
      [
        ["Value of the root after you isolate it", r],
        [`Number on the right side after you raise both sides to the power ${n}`, r ** n],
        ["Solution x", (r ** n - b) / a],
      ],
      "Undo the addition or subtraction. Then undo the multiplication. The index of the root tells you which power to use.",
    );
  },
  (i) => {
    const [a, b, p, k] = at(evenRoots, i);
    const n = i % 3 ? 4 : 6;
    const s = [-2, 3, 2, -3][i % 4];
    const root = rootText(n, `(${sum([a, "x"], [b, ""])})`);
    return q(
      `A student solves ${p} · ${root}${plus(k)} = ${num(p * s + k)}. The student raises both sides to a power and gets one candidate. Find it and test it. ${FRACTION}`,
      [
        [`Value of ${root} after you isolate it`, s],
        ["Candidate x", (s ** n - b) / a],
        ["Value of the left side of the original equation at the candidate", p * Math.abs(s) + k],
        from("Is the candidate a solution?", ["Yes", "No"], s > 0 ? "Yes" : "No"),
      ],
      `The index ${n} is even. A root with an even index is never negative. Test the candidate with this fact.`,
    );
  },
);

// ---------- 806 and 807: exponential graphs ----------

type Ratio = [top: number, bottom: number];
const baseText = ([top, bottom]: Ratio) =>
  bottom === 1 ? String(top) : bottom === 10 ? num(top / 10) : `(${top}/${bottom})`;
/** The rule a·b^(x − h) + k. */
const expRule = (a: number, b: Ratio, h: number, k: number) => {
  const short = b[1] === 1 || b[1] === 10;
  const main = `${baseText(b)}^${h ? `(${less(h)})` : "x"}`;
  if (a === -1) return (short ? `−(${main})` : `−${main}`) + plus(k);
  return `${a === 1 ? "" : `${num(a)}${short ? "·" : ""}`}${main}${plus(k)}`;
};
const INF = "∞";
const endText = (left: string, right: string) =>
  `As x → −∞, f(x) → ${left}. As x → ∞, f(x) → ${right}.`;
const endField = (a: number, grows: boolean, k: number): Field => {
  const far = a > 0 ? INF : `−${INF}`;
  const other = a > 0 ? `−${INF}` : INF;
  const flat = num(k);
  const options = [
    endText(flat, INF),
    endText(INF, flat),
    endText(flat, `−${INF}`),
    endText(`−${INF}`, flat),
  ];
  const correct = grows ? endText(flat, far) : endText(far, flat);
  return from("End behavior", options, options.includes(correct) ? correct : endText(other, flat));
};
const rangeField = (a: number, k: number): Field => {
  const options = [`y > ${num(k)}`, `y < ${num(k)}`, REALS, `y ≥ ${num(k)}`];
  return from("Range", options, options[a > 0 ? 0 : 1]);
};
const DECAY: Ratio[] = [
  [1, 2],
  [1, 3],
  [2, 5],
  [3, 4],
  [8, 10],
  [1, 4],
  [2, 3],
  [5, 10],
  [1, 5],
  [3, 5],
  [4, 5],
  [6, 10],
];
const GROWTH: Ratio[] = [
  [2, 1],
  [3, 1],
  [3, 2],
  [15, 10],
  [4, 1],
  [5, 2],
  [4, 3],
  [5, 1],
  [5, 4],
  [25, 10],
  [12, 10],
  [6, 1],
];
const FACTORS = [1, -2, 3, -1, 4, -3, 5, 2, -4, 6, -5, -6];
const expPower = ([top, bottom]: Ratio, n: number) => (top / bottom) ** n;
const tableGraph = (bases: Ratio[], grows: boolean) => (i: number) => {
  const b = bases[i % 12];
  const a = FACTORS[(i * 5 + Math.floor(i / 12)) % 12];
  const n = i % 2 ? 2 : -2;
  return q(
    `Complete a table for f(x) = ${expRule(a, b, 0, 0)} and draw the graph. ${FRACTION}`,
    [
      [`f(${num(n)})`, a * expPower(b, n)],
      [`f(${num(-n / 2)})`, a * expPower(b, -n / 2)],
      ["y-intercept", a],
      endField(a, grows, 0),
      rangeField(a, 0),
    ],
    "A negative exponent gives a reciprocal. Do the power before you multiply. Then look at the outputs far to the left and far to the right.",
  );
};
const LEVELS = [-1, 3, 2, -4, 5, -2, 1, 4, -3, 6, -5, 7];
const outputGraph = (bases: Ratio[], grows: boolean) => (i: number) => {
  const b = bases[(i * 5 + 3) % 12];
  const a = FACTORS[(i * 5 + 7 + Math.floor(i / 12)) % 12];
  const k = LEVELS[(i * 7 + 2) % 12];
  return q(
    `Graph f(x) = ${expRule(a, b, 0, k)}. Find two points, the line that the graph approaches and the end behavior. ${FRACTION}`,
    [
      ["y-intercept", a + k],
      ["f(−1)", a * expPower(b, -1) + k],
      ["f(2)", a * expPower(b, 2) + k],
      ["Horizontal asymptote: y =", k],
      endField(a, grows, k),
    ],
    "Make a table with small, zero and large inputs. The power gets near 0 on one side of the graph.",
  );
};
const decayGraphs = rotate(tableGraph(DECAY, false), outputGraph(DECAY, false));
const growthGraphs = rotate(tableGraph(GROWTH, true), outputGraph(GROWTH, true));

// ---------- 810: natural base ----------

const eText = (m: number, n: number) => `e^(${sum([m, "x"], [n, ""])})`;
const eExponents = chosen(
  [
    [2, 3, 4, 5],
    [-4, -3, -1, 1, 2, 5],
    [2, 3],
    [1, 2, 4, 7],
    [-5, -2, 3, 6],
  ],
  (a, b, n, c, d) => a * n !== c && b * n !== d && a !== c,
);
const eNumbers = chosen(
  [
    [-5, -4, -3, -2, 2, 3, 4],
    [2, 3, 5],
    [2, 3, 4],
    [2, 3, 5, 7],
    [6, 7, 8, 9],
    [2, 3, 4, 5],
  ],
  (k, _p, n) => Math.abs(k) ** n < 700,
);
const eGraphs = chosen([
  [-4, -3, -2, 2, 3, 5],
  [-4, -3, -1, 1, 2, 3],
  [-5, -3, 1, 2, 4, 6],
]);
const naturalBase = rotate(
  (i) => {
    const [a, b, n, c, d] = at(eExponents, i);
    const P = eText(a, b);
    const Q = eText(c, d);
    const [text, m, k] = [
      [`(${P})${sup(n)} / ${Q}`, a * n - c, b * n - d],
      [`${P} · ${Q}`, a + c, b + d],
      [`${P} / ${Q}`, a - c, b - d],
      [`${P} · (${Q})${sup(n)}`, a + n * c, b + n * d],
    ][i % 4] as [string, number, number];
    return q(
      `Write ${text} as one power of e, e^(mx + n). Use the rules for exponents.`,
      [
        ["m", m],
        ["n", k],
      ],
      "The number e is a base such as 2 or 10. A power of a power multiplies the exponents. A quotient subtracts the full second exponent.",
    );
  },
  (i) => {
    const [k, p, n, d, s, t] = at(eNumbers, i);
    const c = 2 + (i % 5);
    return q(
      `Simplify each expression. Keep e in the result. Expression 1: (${num(k)}e^(${p}x))${sup(n)}. Expression 2: (${c * d}e^${s})/(${d}e^${t}).`,
      [
        ["Expression 1: number in front of e", k ** n],
        ["Expression 1: the exponent is mx. Give m.", p * n],
        ["Expression 2: number in front of e", c],
        ["Expression 2: exponent of e", s - t],
      ],
      "Raise each factor in the parentheses to the power. For the quotient, divide the numbers and use the quotient rule for e.",
    );
  },
);

const naturalBaseGraphs = (i: number) => {
  const [a, h, k] = at(eGraphs, i);
  const w = 1 + (i % 3 ? 1 : 0);
  const s = i % 2 ? 1 : -1;
  return q(
    `Graph f(x) = ${num(a)}e^(${s < 0 ? sum([-1, "x"], [h, ""]) : less(h)})${plus(k)}. Use e ≈ 2.71828.`,
    [
      ["Horizontal asymptote: y =", k],
      [`f(${num(h)})`, a + k],
      [`f(${num(h + s * w)}), to the nearest hundredth`, round(a * Math.E ** w + k, 2)],
      [`f(${num(h - s)}), to the nearest hundredth`, round(a / Math.E + k, 2)],
      rangeField(a, k),
      endField(a, s > 0, k),
    ],
    "Compare the graph with y = e^x. Find the input that makes the exponent 0. Then see on which side the power of e gets near 0.",
  );
};

// ---------- 812: derive the geometric sum formula ----------

const finiteSums = chosen([
  [1, 2, 3, 4, 5, 7],
  [-3, -2, 2, 3, 4],
  [4, 5, 6],
]);
const longSums = chosen(
  [
    [1, 2, 3, 5],
    [-3, -2, 2, 3, 5],
    [6, 7, 8],
  ],
  (_b, r, n) => Math.abs(r) ** n < 80000,
);
const powerOf = (letter: string, n: number) => power(letter, n);
const STEPS = [
  "Multiply both sides by the common ratio",
  "Subtract the equations, so that the equal terms cancel",
  "Factor out the common factor",
  "Divide both sides by a number that is not 0",
  "Add the same number to both sides",
];
const LETTERS = ["A", "B", "C", "D"];
const REASONS = [
  [0, 2],
  [1, 3],
  [2, 0],
  [3, 1],
  [0, 1],
  [2, 3],
  [1, 0],
  [3, 2],
  [0, 3],
  [2, 1],
  [3, 0],
  [1, 2],
];
const terms = (b: number, r: number, n: number) =>
  sum(...Array.from({ length: n }, (_, j): [number, string] => [b * r ** j, ""]));
const deriveSum = rotate(
  (i) => {
    const [b, r, n] = at(finiteSums, i);
    return q(
      `Let T = ${terms(b, r, n)}. Derive the value of T without adding the terms. Write the equation for qT, where q is the common ratio. Then subtract it from the equation for T.`,
      [
        ["Common ratio q", r],
        ["Last term of qT", b * r ** n],
        ["T − qT", b - b * r ** n],
        ["T − qT = mT. Give the number m.", 1 - r],
        ["T", (b * (1 - r ** n)) / (1 - r)],
      ],
      "Each term of qT is one term of T moved one place. Most terms cancel when you subtract. Find the terms that remain.",
    );
  },
  (i) => {
    const n = 5 + i;
    const x = ["q", "r"][i % 2];
    const S = i % 2 ? "S" : "T";
    const f = i % 2 ? "a" : "b";
    const last = (k: number) => `${f}${powerOf(x, k)}`;
    const back = i % 4 > 1;
    const one = (k: number, c: string) => (back ? `${last(k)} ${c} ${f}` : `${f} ${c} ${last(k)}`);
    const rule = (top: number, c: string, d: string) =>
      back
        ? `${S} = ${f}(${powerOf(x, top)} ${c} 1)/(${x} ${d} 1)`
        : `${S} = ${f}(1 ${c} ${powerOf(x, top)})/(1 ${d} ${x})`;
    return q(
      `Let ${S} = ${f} + ${f}${x} + ${f}${x}² + … + ${last(n - 1)}, with ${x} ≠ 1. Derive a formula for ${S}. First write ${x}${S}. Then find ${back ? `${x}${S} − ${S}` : `${S} − ${x}${S}`}.`,
      [
        ["Number of terms that are in both sums", n - 1],
        pick(
          back ? `${x}${S} − ${S}` : `${S} − ${x}${S}`,
          one(n, "−"),
          one(n - 1, "−"),
          one(n, "+"),
          one(n + 1, "−"),
        ),
        turned(
          `Formula for ${S}`,
          (i * 3 + 1) % 4,
          rule(n, "−", "−"),
          rule(n - 1, "−", "−"),
          rule(n, "−", "+"),
          rule(n, "+", "−"),
        ),
      ],
      `Count the terms of ${S}. Multiply each term by ${x} and write it below the equal term of ${S}. Then factor ${S} out.`,
    );
  },
  (i) => {
    const [b, r, n] = at(longSums, i);
    const L = b * r ** (n - 1);
    const rT = r < 0 ? `(${num(r)})T` : `${r}T`;
    const lines = [
      `${rT} = ${sum([b * r, ""], [b * r * r, ""])} ${b * r ** 3 < 0 ? "−" : "+"} … ${b * r ** n < 0 ? "−" : "+"} ${Math.abs(b * r ** n)}`,
      `T − ${rT} = ${sum([b, ""], [-b * r ** n, ""])}`,
      `T(1 − ${r < 0 ? `(${num(r)})` : r}) = ${sum([b, ""], [-b * r ** n, ""])}`,
      `T = (${sum([b, ""], [-b * r ** n, ""])})/${num(1 - r).replace(/^−(.*)$/, "(−$1)")}`,
    ];
    const order = [
      [2, 0, 3, 1],
      [1, 3, 0, 2],
      [3, 2, 1, 0],
      [0, 3, 1, 2],
      [2, 1, 0, 3],
    ][i % 5];
    const letter = (step: number) => LETTERS[order.indexOf(step)];
    return q(
      `A geometric sum T has ${n} terms. The first term is ${num(b)}, the ratio is ${num(r)} and the last term is ${num(L)}. These lines find T, but they are not in the correct order. ${order.map((j, place) => `Line ${LETTERS[place]}: ${lines[j]}.`).join(" ")} Put the lines in order. Give the operation that makes each of two lines from the lines before it. Then find T.`,
      [
        from(
          `Operation that makes line ${letter(at(REASONS, i)[0])}`,
          STEPS,
          STEPS[at(REASONS, i)[0]],
        ),
        from(
          `Operation that makes line ${letter(at(REASONS, i)[1])}`,
          STEPS,
          STEPS[at(REASONS, i)[1]],
        ),
        ["T", (b - b * r ** n) / (1 - r)],
      ],
      "The work starts with the equation for T. Compare the left sides of the lines to find the order.",
    );
  },
  (i) => {
    const [b, r, n] = at(longSums, i + 12);
    const L = b * r ** (n - 1);
    return q(
      `A geometric sum T starts with ${num(b)}, ${num(b * r)}, ${num(b * r * r)} and ends with ${num(L)}. You do not know the number of terms. Use T − qT to find a formula with the first term b, the last term L and the ratio q.`,
      [
        ["Last term of qT", L * r],
        ["T − qT", b - L * r],
        i % 2
          ? turned(
              "Formula for T, with q ≠ 1",
              Math.floor(i / 2) % 4,
              "T = (Lq − b)/(q − 1)",
              "T = (L − b)/(q − 1)",
              "T = (Lq + b)/(q − 1)",
              "T = (Lq − b)/(q + 1)",
            )
          : turned(
              "Formula for T, with q ≠ 1",
              (Math.floor(i / 2) + 2) % 4,
              "T = (b − Lq)/(1 − q)",
              "T = (b − L)/(1 − q)",
              "T = (b + Lq)/(1 − q)",
              "T = (b − Lq)/(1 + q)",
            ),
        ["T", (b - L * r) / (1 - r)],
      ],
      "Multiply each term by q. Only the first term of T and the last term of qT remain after the subtraction.",
    );
  },
);

// ---------- 813: extend and graph a geometric sequence ----------

const SHAPES = [
  "They rise, and the steps get larger",
  "They fall, and the steps get larger",
  "They fall toward the horizontal axis",
  "They rise toward the horizontal axis",
  "They change sides of the horizontal axis",
];
const shape = (a: number, r: number) =>
  SHAPES[r < 0 ? 4 : Math.abs(r) > 1 ? (a > 0 ? 0 : 1) : a > 0 ? 2 : 3];
const SEQUENCES = [
  [-1, 3],
  [2, 3],
  [3, -2],
  [-5, 2],
  [4, 2],
  [-2, -3],
  [-3, 4],
  [5, 3],
  [1, -4],
  [-7, 2],
  [6, 2],
  [-1, -5],
];
/** [first term, top, bottom] for a ratio with a denominator. */
const SHRINKING = [
  [96, -1, 2],
  [243, 1, 3],
  [-64, 1, 2],
  [-486, -1, 3],
  [160, 1, 2],
  [-729, 1, 3],
  [1024, -1, 4],
  [32, 3, 2],
  [-243, 2, 3],
  [224, -1, 2],
  [972, 1, 3],
  [-32, 3, 2],
];
const geo = (a: number, r: number, n: number) => tidy(a * r ** (n - 1));
const listTo = (n: number) => `{${Array.from({ length: n }, (_, j) => j + 1).join(", ")}}`;
const recursions = chosen([
  [-6, -4, -3, 2, 3, 5, 8],
  [-3, -2, 2, 3],
  [5, 6, 7],
]);
const plots = chosen(
  [
    [-5, -4, -2, 1, 2, 3],
    [-3, -2, 2, 3, 4],
  ],
  (a, r) => Math.abs(a * r) < 16,
);
const middles = chosen([
  [-5, -4, -3, -2, 2, 3, 5, 6],
  [-3, -2, 2, 3, 4],
]);
const extendSequence = rotate(
  (i) => {
    const [a, r] = at(SEQUENCES, i);
    return q(
      `A geometric sequence starts with ${[1, 2, 3].map((n) => num(geo(a, r, n))).join(", ")}. Find the next three terms. Then plot the first six terms as points (n, aₙ).`,
      [
        ["Common ratio", r],
        ["a₄", geo(a, r, 4)],
        ["a₅", geo(a, r, 5)],
        ["a₆", geo(a, r, 6)],
        from("What do the points do from left to right?", SHAPES, shape(a, r)),
      ],
      "Divide a term by the term before it. Multiply by the same number to get each next term.",
    );
  },
  (i) => {
    const [a, top, bottom] = at(SHRINKING, i);
    const r = top / bottom;
    return q(
      `A geometric sequence starts with ${[1, 2, 3].map((n) => num(geo(a, r, n))).join(", ")}. Continue it to six terms. Plot the six points. ${FRACTION}`,
      [
        ["Common ratio", r],
        ["a₄", geo(a, r, 4)],
        ["a₅", geo(a, r, 5)],
        ["a₆", geo(a, r, 6)],
        from("What do the points do from left to right?", SHAPES, shape(a, r)),
      ],
      "Divide the second term by the first term. The ratio is a fraction. Check it with the third term.",
    );
  },
  (i) => {
    const [a, r] = at(plots, i);
    const n = 5 + (i % 3);
    const ys = [1, 2, 3].map((k) => geo(a, r, k));
    const all = Array.from({ length: n }, (_, k) => geo(a, r, k + 1));
    const chart: Chart = {
      kind: "scatter",
      points: ys.map((y, k): [number, number] => [k + 1, y]),
      description: `Three separate points of a sequence: ${ys.map((y, k) => pt(k + 1, y)).join(", ")}.`,
    };
    return q(
      `The graph shows the first three terms of a geometric sequence: ${ys.map((y, k) => pt(k + 1, y)).join(", ")}. Continue the graph until n = ${n}.`,
      [
        ["Height of the point at n = 4", all[3]],
        [`Height of the point at n = ${n}`, all[n - 1]],
        ["Number of points below the horizontal axis", all.filter((y) => y < 0).length],
        [
          "Domain of the graph",
          listTo(n),
          [listTo(5), listTo(6), listTo(7), `All real numbers from 1 to ${n}`],
        ],
      ],
      "Find the ratio of the heights of two consecutive points. A sequence has points only at the numbers of its terms.",
      chart,
    );
  },
  (i) => {
    const [a, r] = at(middles, i);
    const all = [1, 2, 3, 4, 5, 6].map((n) => geo(a, r, n));
    return q(
      `Terms 2, 3 and 4 of a geometric sequence are ${all.slice(1, 4).map(num).join(", ")}. Find the terms before and after them. The graph has six points, for n = 1 to n = 6.`,
      [
        ["a₁", all[0]],
        ["a₅", all[4]],
        ["a₆", all[5]],
        ["Smallest number in the range of the six terms", Math.min(...all)],
        ["Greatest number in the range of the six terms", Math.max(...all)],
      ],
      "Find the common ratio. Multiply to go forward. Divide to go back.",
    );
  },
  (i) => {
    const [a, r, n] = at(recursions, i);
    const all = Array.from({ length: n }, (_, k) => geo(a, r, k + 1));
    return q(
      `A finite geometric sequence has ${n} terms. The first term is ${num(a)}. Each next term is ${num(r)} times the term before it. Plot all points (n, aₙ).`,
      [
        ["Height of the last point", all[n - 1]],
        ["Greatest number in the domain", n],
        ["Smallest number in the range", Math.min(...all)],
        ["Greatest number in the range", Math.max(...all)],
      ],
      "Write all terms in a list. The domain has the numbers of the terms. The range has the terms.",
    );
  },
);

// ---------- 814: geometric means ----------

/** [first term, top, bottom]: the common ratio is top/bottom. */
const THREE = [
  [4, 2, 1],
  [2, 3, 1],
  [16, 3, 2],
  [-5, 2, 1],
  [81, 2, 3],
  [3, 4, 1],
  [48, 1, 2],
  [-1, 3, 1],
  [32, 5, 2],
  [7, 2, 1],
  [162, 1, 3],
  [-6, 3, 1],
];
const ONE = [
  [3, 5, 1],
  [8, 3, 2],
  [-2, 7, 1],
  [27, 2, 3],
  [5, 6, 1],
  [-12, 5, 2],
  [50, 3, 5],
  [4, 9, 1],
  [-18, 4, 3],
  [2, 11, 1],
  [80, 3, 4],
  [6, 8, 1],
];
/** [first term, ratio, index of the first known term, index of the last known term] */
const KNOWN = [
  [2, 3, 2, 4],
  [5, 2, 2, 6],
  [-3, 2, 3, 7],
  [1, 4, 3, 5],
  [-2, 5, 2, 4],
  [4, 3, 2, 6],
  [6, 2, 4, 8],
  [7, 3, 3, 5],
  [-1, 2, 2, 6],
  [3, 5, 2, 4],
  [-4, 3, 3, 5],
  [9, 2, 2, 6],
];
const subscript = (n: number) => `a${"₀₁₂₃₄₅₆₇₈₉"[n]}`;
/** The second pass through a list has other first terms. */
const scaleOf = (i: number) => (i < 12 ? 1 : 5);
const geometricMeans = rotate(
  (i) => {
    const [first, top, bottom] = at(THREE, i);
    const a = first * scaleOf(i);
    const r = top / bottom;
    return q(
      `Insert three terms between ${num(a)} and ${num(geo(a, r, 5))} to form a geometric sequence. Find all real common ratios. ${FRACTION}`,
      [
        ["Positive common ratio", r],
        ["First inserted term for the positive ratio", geo(a, r, 2)],
        ["Second inserted term for the positive ratio", geo(a, r, 3)],
        ["Third inserted term for the positive ratio", geo(a, r, 4)],
        ["Third inserted term for the negative ratio", geo(a, -r, 4)],
      ],
      "Count all five terms. Then count the multiplications from the first term to the last term. An even power has two real roots.",
    );
  },
  (i) => {
    const [first, top, bottom] = at(ONE, i);
    const a = first * scaleOf(i);
    const r = top / bottom;
    return q(
      `Find all real numbers m that make ${num(a)}, m, ${num(geo(a, r, 3))} a geometric sequence. ${FRACTION}`,
      [
        ["Positive common ratio", r],
        ["m for the positive ratio", geo(a, r, 2)],
        ["m for the negative ratio", geo(a, -r, 2)],
      ],
      "The ratio multiplies the first term two times. Divide the last term by the first term and solve for r.",
    );
  },
  (i) => {
    const [first, r, m, n] = at(KNOWN, i);
    const a = first * scaleOf(i);
    return q(
      `In a geometric sequence, ${subscript(m)} = ${num(geo(a, r, m))} and ${subscript(n)} = ${num(geo(a, r, n))}. Find all real common ratios. Then find the terms for each ratio. ${FRACTION}`,
      [
        ["Positive common ratio", r],
        [`${subscript(m + 1)} for the positive ratio`, geo(a, r, m + 1)],
        [`${subscript(m + 1)} for the negative ratio`, -geo(a, r, m + 1)],
        ["a₁ for the negative ratio", m % 2 ? a : -a],
      ],
      "Subtract the numbers of the two terms. This gives the exponent of r. To find the first term, divide by the ratio again.",
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;
export const b54: SkillQuestions[] = [
  { id: id("use-the-factor-theorem-to-test-a-linear-factor"), make: factorTheorem },
  { id: id("apply-complex-conjugate-zeros-theorem"), make: conjugateZeros },
  { id: id("count-possible-zeros-with-descartes-rule-of-signs"), make: descartes },
  { id: id("determine-the-number-and-type-of-roots-of-polynomial-equatio"), make: zerosAndGraph },
  { id: id("use-the-fundamental-theorem-of-algebra-to-determine-the-numb"), make: countRoots },
  { id: id("find-sums-differences-products-and-quotients-of-functions"), make: addFunctions },
  {
    id: id("simplify-expressions-involving-radicals-and-rational-exponen"),
    make: radicalsAndExponents,
  },
  { id: id("graph-and-analyze-cube-root-functions"), make: cubeRootGraphs },
  { id: id("graph-and-analyze-square-root-functions"), make: squareRootGraphs },
  { id: id("apply-solving-radical-equations-to-real-world-problems-invol"), make: measurement },
  { id: id("solve-radical-equations-by-graphing-systems-of-equations"), make: byGraphing },
  {
    id: id("solve-radical-equations-in-one-variable-and-identify-extrane"),
    make: twoRoots,
  },
  { id: id("graph-exponential-decay-functions"), make: decayGraphs },
  { id: id("graph-exponential-growth-functions"), make: growthGraphs },
  { id: id("analyze-expressions-and-functions-involving-the-natural-base"), make: naturalBase },
  { id: id("derive-the-finite-geometric-sum-formula"), make: deriveSum },
  { id: id("extend-and-graph-a-geometric-sequence"), make: extendSequence },
  { id: id("find-all-real-common-ratios-and-intermediate-geometric-terms"), make: geometricMeans },
  { id: id("divide-by-a-known-factor-and-factor-the-quotient"), make: factorQuotient },
  { id: id("factor-a-polynomial-equation-and-count-its-roots"), make: factorAndCount },
  { id: id("find-products-of-functions-as-polynomials"), make: multiplyFunctions },
  { id: id("divide-functions-and-keep-the-domain-restriction"), make: divideFunctions },
  { id: id("simplify-nth-roots-with-variables"), make: variableRoots },
  { id: id("write-a-cube-root-function-from-points-on-its-graph"), make: cubeRootRule },
  { id: id("solve-a-cube-root-equation-by-graphing-its-related-function"), make: cubeRootZero },
  { id: id("solve-radical-equations-that-give-a-quadratic-equation"), make: rootAndQuadratic },
  { id: id("solve-equations-with-cube-roots-and-higher-roots"), make: higherRoots },
  { id: id("graph-functions-with-the-natural-base-e"), make: naturalBaseGraphs },
];
