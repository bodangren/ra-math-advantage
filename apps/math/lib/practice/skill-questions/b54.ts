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
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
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
  (a, b, c, k) => gcd(k, c) === 1 && Math.abs(b) !== Math.abs(c) && a !== b && Math.abs(a) > 1,
);
const tableCubics = chosen(
  [SMALL, SMALL, [-6, -5, 5, 6], [-1, 1, 2]],
  (a, b) => a < b && a + b !== 0,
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
  (i) => {
    const [a, b, c, k] = at(splitCubics, i);
    const rest = expand([k, -c], [1, -b]);
    const pairText = (m: number, n: number) => `(${sum([k, "x"], [-m, ""])})(${less(n)})`;
    return q(
      `The binomial ${less(a)} is a factor of p(x) = ${poly(expand([1, -a], rest))}. Divide to find the other factor, Ax² + Bx + C. Then factor it.`,
      [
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
  },
  (i) => {
    const [a, b, c, k] = at(tableCubics, i);
    const p = expand([k, -k * a], [1, -b], [1, -c]);
    // The list shows one, two or three zeros of p.
    const shown = [[a], [a, b], [a, b, c]][i % 3];
    const zero = shown[i % shown.length];
    const others = [-3, -2, 2, 3, 0, 1, -1, 4]
      .filter((t) => valueAt(p, t) !== 0 && t !== -zero)
      .slice(i % 3, (i % 3) + 3);
    const xs = [...shown, ...others].sort((u, v) => u - v);
    const t = others.filter((x) => x !== 0)[1];
    return q(
      `A cubic polynomial p has the values in this list: ${xs.map((x) => `p(${num(x)}) = ${num(valueAt(p, x))}`).join(", ")}. Use only this list. Do not find the rule for p.`,
      [
        [`Remainder when you divide p(x) by ${less(t)}`, valueAt(p, t)],
        ["Number of factors of the form x − a that the list shows", shown.length],
        pick(
          "Which binomial is a factor of p(x)?",
          less(zero),
          less(-zero),
          less(t),
          less(others.filter((x) => x !== 0)[0]),
        ),
      ],
      "The value p(a) is the remainder when you divide p(x) by x − a. Decide which remainder a factor must give.",
    );
  },
);

// ---------- 790: complex conjugate zeros ----------

const repeatedPairs = chosen([UNIT, [-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 6, 7], [2, 3, 4]]);
const mixedZeros = chosen(
  [SMALL, [-6, -5, -3, -2, 2, 3, 4, 7], UNIT, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]],
  (_r, _b, c, d) => Math.abs(c) !== Math.abs(d),
);
const zeroTriples = chosen(
  [UNIT, [-4, -3, -2, -1, 1, 2, 3, 4, 5], [1, 2, 3, 4, 5]],
  (r, a) => r !== a,
);
const degreeFacts = chosen([UNIT, [2, 3, 5, 7], SMALL, [1, 2, 3, 4]]);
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
    const [r, b, c, d] = at(mixedZeros, i);
    const k = 1 + (i % 3);
    const m = 1 + (Math.floor(i / 2) % 2);
    const known = `x = ${num(r)} with multiplicity ${k}, x = ${complex(0, b)}, and x = ${complex(c, d)}${m === 2 ? " with multiplicity 2" : ""}`;
    return q(
      `A nonzero polynomial with real coefficients has these zeros: ${known}. It has the least possible degree.`,
      [
        ["Degree of the polynomial", k + 2 + 2 * m],
        ["Number of nonreal zeros, counted with multiplicity", 2 + 2 * m],
        pick(
          "Zero that must be present because of the last zero in the list",
          complex(c, -d),
          complex(-c, d),
          complex(-c, -d),
          complex(d, -c),
        ),
      ],
      "Each nonreal zero has a partner with the same multiplicity. Write the full list of zeros first.",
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
  (i) => {
    const [r, b, a, d] = at(degreeFacts, i);
    const pairs = 1 + (Math.floor(i / 3) % 2);
    const left = i % 3 === 0 ? 1 : 2;
    const degree = 1 + 2 * pairs + left;
    const list = [num(r), complex(0, b), complex(a, d)].slice(0, 1 + pairs);
    const TYPES = ["They must be real", "They must be nonreal", "The facts do not show the type"];
    return q(
      `A polynomial of degree ${degree} has real coefficients. Its known zeros are ${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}. Each of these has multiplicity 1.${i % 3 === 1 ? ` The number ${num(r)} is the only real zero.` : ""} Add each zero that must also be present. Then examine the zeros that remain. Count zeros with multiplicity.`,
      [
        ["Number of zeros after you add the partners", 1 + 2 * pairs],
        ["Number of zeros that remain", left],
        from("Type of the zeros that remain", TYPES, TYPES[i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2]),
      ],
      "The degree tells you the total number of zeros. A nonreal zero never comes alone when the coefficients are real.",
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
const threeReal = chosen(
  [[-5, -4, -3, -2, -1], SMALL, [1, 2, 3, 4, 5, 6]],
  (a, b, c) => a < b && b < c,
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
const twoCrossings = chosen(
  [
    [2, 3, 4, 5, 6, 8],
    [10, 12, 14, 15, 20],
    [1, 2, 3, 4],
    [1, 2, 3, 5],
  ],
  (p, r, _k, d) => p + 2 * d < r,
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
    const [a, b, c] = at(threeReal, i);
    const s = i % 2 ? 1 : -1;
    const f = expand([s], [1, -a], [1, -b], [1, -c]);
    const AREAS = [
      `x < ${num(a)} and ${num(b)} < x < ${num(c)}`,
      `${num(a)} < x < ${num(b)} and x > ${num(c)}`,
      `${num(a)} < x < ${num(c)} only`,
      `x > ${num(c)} only`,
    ];
    return q(
      `Find all zeros of f(x) = ${poly(f)}. All three zeros are integers. Then sketch the graph.`,
      [
        ["Smallest zero", a],
        ["Middle zero", b],
        ["Greatest zero", c],
        from("Where is the graph above the x-axis?", AREAS, AREAS[s < 0 ? 0 : 1]),
      ],
      "Use synthetic substitution to find one zero. Factor the quotient. Use the leading term to find how the graph starts on the left.",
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
  (i) => {
    const [p, r, k, d] = at(twoCrossings, i);
    const s = i % 2 ? 1 : -1;
    const f = expand([s * k], [1, -p], [1, -r]);
    const m = p + d;
    const text = [
      `The profit of a book shop is 0 dollars when the price of a book is $${p} or $${r}. At a price of $${m}, the profit is ${num(valueAt(f, m))} hundred dollars. Let f(x) = a(x − ${p})(x − ${r}) be the profit in hundreds of dollars at the price x.`,
      `A hiking path is at sea level ${p} km and ${r} km from the start. At ${m} km, its height is ${num(valueAt(f, m))} m. Let f(x) = a(x − ${p})(x − ${r}) be the height in meters at x km from the start.`,
    ][s < 0 ? 0 : 1];
    const PLACES = [
      `Above the axis only for ${p} < x < ${r}`,
      `Below the axis only for ${p} < x < ${r}`,
      `Above the axis for x > ${p}`,
      `Below the axis for x > ${p}`,
    ];
    return q(
      `${text} Use the zeros and the given point to graph f.`,
      [
        ["a", s * k],
        ["Height of the graph at x = 0", f[2]],
        [`Height of the graph at x = ${r + d}`, valueAt(f, r + d)],
        from("Position of the graph", PLACES, PLACES[s < 0 ? 0 : 1]),
      ],
      "Put the coordinates of the given point in the rule. Solve for a. Its sign tells you how the graph opens.",
    );
  },
);

// ---------- 793: Fundamental Theorem of Algebra ----------

const factoredEquations = chosen([UNIT, [2, 3, 4, 5], [2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 5]]);
const commonPowers = chosen([
  [3, 4, 5, 6, 7],
  [2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 5],
]);
const pairPowers = chosen([UNIT, [1, 2, 3, 4], [2, 3, 5, 6, 7, 10], [2, 3, 4]]);
const joined = chosen([
  [2, 3, 4, 5, 6, 7],
  [-1, 1],
  [2, 3, 4, 5],
  [0, 1, 2, 3],
]);
const realRoots = chosen([UNIT, [1, 2, 3, 4], UNIT, [1, 2, 3], [1, 2, 3]], (a, _m, b) => a < b);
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
    const [n, b, k] = at(commonPowers, i);
    const real = i % 5 > 2;
    return q(
      `Solve ${sum([k, power("x", n)], [(real ? -k : k) * b * b, power("x", n - 2)])} = 0. Classify the roots. ${FTA_NOTE}`,
      [
        ["Total number of roots", n],
        ["Multiplicity of the root 0", n - 2],
        ["Number of nonreal roots", real ? 0 : 2],
        [
          real
            ? "The other two roots are b and −b, with b > 0. Give b."
            : "The other two roots are bi and −bi, with b > 0. Give b.",
          b,
        ],
      ],
      "Factor out the greatest common factor first. Then set each factor equal to 0.",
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
  (i) => {
    const [c, s, m, p] = at(joined, i);
    const root = s * c;
    const e = 1 + (i % 3);
    return q(
      `Find all roots of ${power("x", p)}(x² − ${c * c})${sup(e)}${factor(root, m)} = 0. Factor the quadratic expression first. ${FTA_NOTE}`,
      [
        [`Multiplicity of the root ${num(root)}`, m + e],
        [`Multiplicity of the root ${num(-root)}`, e],
        ["Total number of roots", m + 2 * e + p],
      ],
      "Factor the difference of squares. An exponent applies to each of its factors. Then collect all factors that are the same.",
    );
  },
  (i) => {
    const [a, m, b, k, pairs] = at(realRoots, i);
    const degree = m + k + 2 * pairs;
    return q(
      `A polynomial equation of degree ${degree} has real coefficients. Its only real roots are ${num(a)} ${m === 1 ? "with multiplicity 1" : `with multiplicity ${m}`} and ${num(b)} with multiplicity ${k}. ${FTA_NOTE}`,
      [
        ["Total number of roots", degree],
        ["Number of real roots", m + k],
        ["Number of nonreal roots", 2 * pairs],
      ],
      "The degree gives the total. Subtract the roots that you know. Use each multiplicity.",
    );
  },
);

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
  [[1, 2, 3], [-7, -5, -4, -2, 1, 3, 5], UNIT],
  (k, c, r) => gcd(k, c) === 1 && -c !== k * r && c !== k * r,
);
const remainderRows = chosen(
  [
    [-2, 2, 3, 4, 5],
    [-4, -2, 1, 3],
    [1, 3, 5, 7],
    [-5, -4, -3, -2, 2, 3, 4, 5],
    [-1, 1, 2],
    [-3, -1, 1, 2, 4],
  ],
  (a, b, c, r, s, t) =>
    a * r * r + b * r + c !== 0 && t !== r && a * t * t + b * t + c !== 0 && s !== 0,
);
const tableRows = chosen(
  [
    [-3, -2, -1, 2, 3],
    [-4, 1, 5, 6],
    [-2, -1, 1, 2],
    [-1, 0, 1, 2, 3],
  ],
  (m, _b, k, z) => m !== k && k * z !== 0,
);
const functionOperations = rotate(
  (i) => {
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
  },
  (i) => {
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
  },
  (i) => {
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
  },
  (i) => {
    const [a, b, c, r, s, t] = at(remainderRows, i);
    const F = [a, b, c];
    const G = [s, -s * r];
    const quotient = `(${poly(F)})/(${poly(G)})`;
    return q(
      `Let f(x) = ${poly(F)} and g(x) = ${poly(G)}. Find the quotient (f/g)(x) and its domain. Then find (f/g)(${num(t)}). ${FRACTION}`,
      [
        pick(
          "(f/g)(x) and its restriction",
          `${quotient}, x ≠ ${num(r)}`,
          `${quotient}, x ≠ ${num(-r)}`,
          `(${poly(G)})/(${poly(F)}), x ≠ ${num(r)}`,
          `${quotient}, no restriction`,
        ),
        [`(f/g)(${num(t)})`, valueAt(F, t) / valueAt(G, t)],
        [`(f · g)(${num(t)})`, valueAt(F, t) * valueAt(G, t)],
      ],
      "Write f(x) above g(x). The denominator must not be 0. To find a value, put the input in each rule first.",
    );
  },
  (i) => {
    const [m, b, k, z] = at(tableRows, i);
    const xs = [z - 2, z - 1, z, z + 1, z + 2];
    const f = (x: number) => m * x + b;
    const g = (x: number) => k * (x - z);
    const row = (h: (x: number) => number) => xs.map((x) => num(h(x))).join(", ");
    return q(
      `You graph two functions and their combinations. At x = ${xs.map(num).join(", ")}, the outputs of f are ${row(f)}. At the same inputs, the outputs of g are ${row(g)}. Find the points of the new graphs.`,
      [
        [`Height of the graph of f + g at x = ${num(z + 2)}`, f(z + 2) + g(z + 2)],
        [`Height of the graph of f − g at x = ${num(z - 2)}`, f(z - 2) - g(z - 2)],
        [`Height of the graph of f · g at x = ${num(z + 1)}`, f(z + 1) * g(z + 1)],
        ["Input in the list that is not in the domain of f/g", z],
      ],
      "At each input, use the two outputs. Do the operation with these two numbers.",
    );
  },
);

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
const signedRoots = chosen(
  [
    [2, 3, 4, 5, 6, 7],
    [2, 4, 6],
    [2, 4, 8],
  ],
  (_k, p, r) => p !== r,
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
const signOf = (c: number) => (c < 0 ? "−" : "");
const radicalsAndExponents = rotate(
  (i) => {
    const [r, n, m] = at(POWERS, i);
    const down = i % 4 !== 3;
    const base = r ** n;
    const right = `(${rootText(n, String(base))})${sup(m)}`;
    const swapped = `(${rootText(m, String(base))})${sup(n)}`;
    const over = (s: string) => `1/${s}`;
    return q(
      `Evaluate ${base}^(${down ? "−" : ""}${m}/${n}) exactly. Show how you use the denominator, the numerator and the sign of the exponent. ${FRACTION}`,
      [
        pick(
          "Equal radical expression",
          down ? over(right) : right,
          down ? right : over(right),
          down ? over(swapped) : swapped,
          `−${right}`,
        ),
        [`Value of ${rootText(n, String(base))}`, r],
        ["Exact value of the expression", down ? 1 / r ** m : r ** m],
      ],
      "The denominator of the exponent is the index of the root. A negative exponent means a reciprocal.",
    );
  },
  (i) => {
    const [b, a, d, c] = at(exponentSums, i);
    const radical = (top: number, bottom: number) =>
      rootText(bottom, top === 1 ? "x" : `(${power("x", top)})`);
    const first = i % 2 ? radical(a, b) : `x^(${a}/${b})`;
    const second = `x^(${c}/${d})`;
    const inverse = `x^(−${c}/${d})`;
    const third = i % 3 ? second : inverse;
    return q(
      `Write each expression as one power of x, for x > 0. Expression 1: ${first} · ${third}. Expression 2: ${i % 3 ? `${second} ÷ ${first}` : `(${first})^(${c}/${d})`}. ${FRACTION}`,
      [
        ["Expression 1: exponent of x", a / b + (i % 3 ? c / d : -c / d)],
        ["Expression 2: exponent of x", i % 3 ? c / d - a / b : (a * c) / (b * d)],
      ],
      "Write each radical with a fraction exponent. Then use the rules for a product, a quotient and a power of a power. Find a common denominator.",
    );
  },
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
  (i) => {
    const [k, p, r] = at(signedRoots, i);
    const kind = i % 4;
    const n = kind === 1 ? 3 : 2;
    const inside = `(${kind === 0 || kind === 1 ? "−" : ""}${k ** n}${power("c", n * p)}${power("d", n * r)})`;
    const TYPES = ["i times a positive number", "A positive number", "A negative number"];
    return q(
      `Simplify ${signOf(kind === 2 ? -1 : 1)}${rootText(n, inside)}. The numbers c and d are positive. The result has a number, a power of c and a power of d. It can also have the factor i or a minus sign.`,
      [
        ["Number in the result, without a sign", k],
        ["Exponent of c", p],
        ["Exponent of d", r],
        from("Type of the result", TYPES, TYPES[[0, 2, 2, 1][kind]]),
      ],
      "Look at the index and at the sign below the root. Then look at the sign in front of the root.",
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
const zeroRows = chosen([
  [-4, -3, -2, 2, 3, 4],
  [-6, -5, -3, -2, 2, 3, 4, 7],
  [-2, -1, 1, 2],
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
const cubeRootGraphs = rotate(
  (i) => {
    const [a, h, k] = at(cubeRows, i);
    const f = (u: number) => a * u + k;
    const side = i % 2 ? 1 : -1;
    return q(
      `Make a table for f(x) = ${rootRule(a, "∛", less(h), k)}. Then draw the graph. The center is the point where the expression below the root is 0.`,
      [
        ["x-coordinate of the center", h],
        ["y-coordinate of the center", k],
        [`f(${num(h - side)})`, f(-side)],
        [`f(${num(h + 8 * side)})`, f(2 * side)],
        from("Direction of the graph", DIRECTIONS, DIRECTIONS[a > 0 ? 0 : 1]),
      ],
      "Find the input that makes the expression below the root 0. Then use inputs that give −8, −1, 1 and 8 below the root.",
    );
  },
  (i) => {
    const [a, h, u] = at(zeroRows, i);
    const k = -a * u;
    const cross = h + u ** 3;
    const f = (x: number) => a * Math.cbrt(x - h) + k;
    const xs = [h - 8, h - 1, h, h + 1, h + 8];
    const PLACES = [
      `x > ${num(cross)}`,
      `x < ${num(cross)}`,
      `x > ${num(-cross)}`,
      `x < ${num(-cross)}`,
    ];
    return q(
      `Complete a table for f(x) = ${rootRule(a, "∛", less(h), k)} at x = ${xs.map(num).join(", ")}. One of these inputs is the x-intercept. Use the table and the direction of the graph.`,
      [
        ["x-intercept", cross],
        [`f(${num(xs[0])})`, tidy(f(xs[0]))],
        [`f(${num(xs[4])})`, tidy(f(xs[4]))],
        pick("Where is f(x) positive?", a > 0 ? PLACES[0] : PLACES[1], ...PLACES),
      ],
      "Find the five outputs. The x-intercept is the input with output 0. Then see on which side the outputs are greater than 0.",
    );
  },
  (i) => {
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
  },
  (i) => {
    const [size, h, k] = at(cubeRows, i + 30);
    const a = i % 3 === 2 ? Math.sign(size) / 2 : size;
    const options = moves(a, h, k);
    return q(
      `Describe the changes from the graph of y = ∛x to the graph of g(x) = ${rootRule(a, "∛", less(h), k)}. Then find where the point (8, 2) of the parent graph moves.`,
      [
        pick("Changes from the parent graph", options[0], ...options),
        ["New x-coordinate of the point (8, 2)", 8 + h],
        ["New y-coordinate of the point (8, 2)", 2 * a + k],
      ],
      "Compare the rule with a∛(x − h) + k. Multiply the y-coordinate before you do the vertical shift.",
    );
  },
  (i) => {
    const [a, h, k] = at(cubeRows, i + 6);
    const kind = i % 3;
    const d = Math.floor(i / 3) % 2 ? 1 : -8;
    const start = h + d;
    const y = a * Math.cbrt(d) + k;
    const text = ["", ` for x ≥ ${num(start)}`, ` for x ≤ ${num(start)}`][kind];
    const RANGE = [REALS, `y ≥ ${num(y)}`, `y ≤ ${num(y)}`];
    const DOMAIN = [REALS, `x ≥ ${num(start)}`, `x ≤ ${num(start)}`];
    const rising = a > 0;
    return q(
      `Graph f(x) = ${rootRule(a, "∛", less(h), k)}${text || " for all inputs that give a real output"}. Find the output at x = ${num(start)}. Then give the domain and the range of f.`,
      [
        [`f(${num(start)})`, y],
        from("Domain", DOMAIN, DOMAIN[kind]),
        from("Range", RANGE, RANGE[kind === 0 ? 0 : (kind === 1) === rising ? 1 : 2]),
      ],
      "A cube root exists for each real number. Then examine any limit in the problem. Use the direction of the graph to find the outputs.",
    );
  },
);

// ---------- 800: square root graphs ----------

const rootRows = chosen([
  [-4, -3, -2, 2, 3, 4],
  [-6, -5, -4, -3, 1, 2, 3, 5],
  [-5, -4, -2, 1, 3, 6, 7],
]);
const rootZeros = chosen([
  [-3, -2, -1, 1, 2, 3],
  [-7, -5, -4, -2, 1, 3, 4, 6],
  [1, 2, 3],
]);
const boundaryRows = chosen(
  [
    [2, 3, 4],
    [-9, -7, -5, -3, 3, 5, 7, 9],
    [-2, -1, 1, 2, 3],
    [2, 3, 4, 5],
  ],
  (m, b) => gcd(m, b) === 1,
);
const squareRootGraphs = rotate(
  (i) => {
    const [a, h, k] = at(rootRows, i);
    const RANGE = [`y ≥ ${num(k)}`, `y ≤ ${num(k)}`, REALS, `y ≥ ${num(h)}`];
    return q(
      `Make a table for y = ${rootRule(a, "√", less(h), k)}. Plot the start point and two more points. Then draw the graph.`,
      [
        ["Smallest x in the domain", h],
        [`y at x = ${num(h + 1)}`, a + k],
        [`y at x = ${num(h + 4)}`, 2 * a + k],
        from("Range", [...new Set(RANGE)], RANGE[a > 0 ? 0 : 1]),
      ],
      "The expression below the square root cannot be negative. Start the table at the input that makes it 0.",
    );
  },
  (i) => {
    const [size, h, k] = at(rootRows, i + 10);
    const a = i % 3 === 2 ? Math.sign(size) / 3 : size;
    const options = moves(a, h, k);
    return q(
      `Describe the changes from the graph of y = √x to the graph of y = ${rootRule(a, "√", less(h), k)}. Then find where the point (9, 3) of the parent graph moves.`,
      [
        pick("Changes from the parent graph", options[0], ...options),
        ["New x-coordinate of the point (9, 3)", 9 + h],
        ["New y-coordinate of the point (9, 3)", tidy(3 * a + k)],
      ],
      "Compare the rule with a√(x − h) + k. Multiply the y-coordinate before you do the vertical shift.",
    );
  },
  (i) => {
    const [a, h, u] = at(rootZeros, i);
    const k = -a * u;
    const cross = h + u * u;
    const xs = [h, h + 1, h + 4, h + 9];
    const f = (x: number) => a * Math.sqrt(x - h) + k;
    const last = u === 3 ? xs[2] : xs[3];
    const PLACES = [
      `x > ${num(cross)}`,
      `${num(h)} ≤ x < ${num(cross)}`,
      `x < ${num(cross)}, with no smallest input`,
    ];
    return q(
      `Complete a table for f(x) = ${rootRule(a, "√", less(h), k)} at x = ${xs.map(num).join(", ")}. One of these inputs is the x-intercept.`,
      [
        ["x-intercept", cross],
        [`f(${num(h)})`, k],
        [`f(${num(last)})`, f(last)],
        from("Where is f(x) positive?", PLACES, PLACES[a > 0 ? 0 : 1]),
      ],
      "Find the four outputs. The x-intercept is the input with output 0. Remember where the graph starts.",
    );
  },
  (i) => {
    const [m, b, k, s] = at(boundaryRows, i);
    const x = (s * s - b) / m;
    const [sign, line, side] = [
      ["<", "Dashed", "below"],
      ["≥", "Solid", "above"],
      [">", "Dashed", "above"],
      ["≤", "Solid", "below"],
    ][i % 4];
    const d = (i % 3) - 1;
    const y = s + k + d;
    const inside = { "<": d < 0, "≥": d >= 0, ">": d > 0, "≤": d <= 0 }[sign] as boolean;
    const OPTIONS = ["Dashed", "Solid"].flatMap((l) =>
      ["above", "below"].map((t) => `${l} boundary, shade ${t} it`),
    );
    return q(
      `Graph y ${sign} √(${sum([m, "x"], [b, ""])})${plus(k)}. Find the start of the domain. Then test the point (${ratio(s * s - b, m)}, ${num(y)}). ${FRACTION}`,
      [
        ["Smallest x where the root is a real number", -b / m],
        [`Height of the boundary at x = ${ratio(s * s - b, m)}`, tidy(Math.sqrt(m * x + b) + k)],
        from("Boundary and shaded region", OPTIONS, `${line} boundary, shade ${side} it`),
        from("Is the test point a solution?", ["Yes", "No"], inside ? "Yes" : "No"),
      ],
      "Find where the expression below the root is 0. The inequality sign tells you if points on the boundary are solutions.",
    );
  },
  (i) => {
    const [stretch, h, k] = at(rootRows, i + 20);
    const a = i % 2 ? Math.abs(stretch) : -Math.abs(stretch);
    return q(
      `The graph of y = a√(x − h) + k starts at ${pt(h, k)}. It goes through ${pt(h + 4, 2 * a + k)}. Write the rule and use it.`,
      [
        ["a", a],
        ["h", h],
        [`y at x = ${num(h + 16)}`, 4 * a + k],
        from(
          "Position of the graph",
          [
            `On and above y = ${num(k)}`,
            `On and below y = ${num(k)}`,
            `On both sides of y = ${num(k)}`,
          ],
          `On and ${a > 0 ? "above" : "below"} y = ${num(k)}`,
        ),
      ],
      "The start point gives h and k. Then put the coordinates of the second point in the rule and find a.",
    );
  },
);

// ---------- 803: measurement problems ----------

const SURFACES = ["dry asphalt", "wet asphalt", "gravel", "packed snow", "concrete"];
const skids = chosen([
  [18, 20, 22, 25, 28, 30, 35, 40, 45, 50, 55, 60],
  [0.3, 0.4, 0.5, 0.6, 0.7, 0.8],
]);
const cones = chosen(
  [
    [3, 4, 5, 6, 7, 8, 9, 10, 12],
    [5, 8, 10, 12, 13, 15, 17, 20, 25],
  ],
  (r, l) => l > r + 1 && l * l - r * r !== 39,
);
const swings = chosen([[1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3, 3.3, 3.5, 4, 4.4, 5]]);
const orbits = chosen([[0.62, 1.88, 2.5, 3.2, 4.6, 5.4, 8.3, 11.86, 16, 29.46, 40, 84.01]]);
const spheres = chosen([[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15]]);
const measurement = rotate(
  (i) => {
    const [s, f] = at(skids, i);
    return q(
      `The formula s = √(30fd) gives the speed s of a car in miles per hour. The number f is the coefficient of friction. The number d is the length of the skid marks in feet. On ${at(SURFACES, i)}, the speed is ${s} mph and f = ${f}. Find d.`,
      [
        ["Both sides after you square: number on the side without d", s * s],
        ["Length d in feet, to the nearest tenth", round((s * s) / (30 * f), 1)],
      ],
      "Put the known numbers in the formula. Square both sides to remove the root.",
    );
  },
  (i) => {
    const [r, l] = at(cones, i);
    return q(
      `A cone has the lateral area L = πr√(r² + h²). Its lateral area is ${r * l}π square centimeters. Its base radius is r = ${r} cm. Find its height h.`,
      [
        ["Value of √(r² + h²) in centimeters", l],
        ["Height h in centimeters, to the nearest hundredth", round(Math.sqrt(l * l - r * r), 2)],
      ],
      "Divide both sides by the number in front of the root. Then square both sides.",
    );
  },
  (i) => {
    const [T] = at(swings, i);
    return q(
      `A pendulum makes one full swing in T seconds. Its length L in feet obeys T = 2π√(L/32). For one pendulum, T = ${T} seconds. Find the length. Do not round before the last step.`,
      [
        ["Value of √(L/32), to the nearest thousandth", round(T / (2 * Math.PI), 3)],
        ["Length L in feet, to the nearest hundredth", round(32 * (T / (2 * Math.PI)) ** 2, 2)],
      ],
      "Divide by 2π first. Then square both sides. The last step removes the denominator below the root.",
    );
  },
  (i) => {
    const [T] = at(orbits, i);
    return q(
      `An object moves around the Sun in T years. Its mean distance a from the Sun, in astronomical units (AU), obeys T = √(a³). For one object, T = ${T} years. Find a. Do not round before the last step.`,
      [
        ["Value of a³, to the nearest hundredth", round(T * T, 2)],
        ["Distance a in AU, to the nearest hundredth", round(Math.cbrt(T * T), 2)],
      ],
      "Square both sides to remove the square root. Then take the cube root.",
    );
  },
  (i) => {
    const [r] = at(spheres, i);
    return q(
      `The radius of a sphere with volume V is r = ∛(3V/(4π)). A ball has a radius of ${r} cm. Find its volume.`,
      [
        ["Both sides after you cube: number on the side without V", r ** 3],
        [
          "Volume V in cubic centimeters, to the nearest tenth",
          round((4 / 3) * Math.PI * r ** 3, 1),
        ],
      ],
      "Put the radius in the formula. Raise both sides to the third power to remove the cube root.",
    );
  },
);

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
const cubeLines = chosen([
  [-5, -4, -2, 1, 2, 3, 6],
  [-3, -1, 0, 2, 4],
  [1, 2],
]);
const starts = chosen([
  [-4, -3, -1, 2, 3, 5],
  [1, 2, 3],
  [1, 2, 3, 4, 5, 6],
]);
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
  (i) => {
    const [h, k, w] = at(cubeLines, i);
    const s = w === 1 ? 1 : 8;
    const rule = `∛(${less(h)})${plus(k)}`;
    // The line goes through the center and through the points s units to its left and right.
    const slope = w === 1 ? 1 : 4;
    const b = slope * k - h;
    const line = slope === 1 ? less(-b) : `${b ? `(${less(-b)})` : "x"}/4`;
    return q(
      `Graph y = ${rule} and y = ${line} on the same axes. Use the graphs to find the three solutions of ${rule} = ${line}.`,
      [
        ["Smallest solution", h - s],
        ["Middle solution", h],
        ["Greatest solution", h + s],
      ],
      "Plot the center of the cube root graph. Then plot the points where the expression below the root is −8, −1, 1 and 8. Compare them with the line.",
    );
  },
  (i) => {
    const [a, m, gap] = at(starts, i);
    const d = i % 2 ? -gap : gap;
    // At x = −a the line has the height k + d. The root graph starts at the height k and rises.
    const k = 1 + (i % 3);
    const b = k + d - m * a;
    const line = sum([b, ""], [-m, "x"]);
    const OPTIONS = [
      "None, because the line starts below the root graph and falls",
      "One, because one graph rises and the other graph falls",
      "Two, because both graphs rise",
    ];
    return q(
      `Compare the graphs of y = √(${less(-a)}) + ${k} and y = ${line}. Find their heights where the root graph starts. Then decide how many solutions √(${less(-a)}) + ${k} = ${line} has.`,
      [
        ["x-coordinate where the root graph starts", -a],
        ["Height of the root graph there", k],
        ["Height of the line there", k + d],
        from("Number of solutions", OPTIONS, OPTIONS[d < 0 ? 0 : 1]),
      ],
      "Find where the expression below the root is 0. Then see in which direction each graph goes when x increases.",
    );
  },
);

// ---------- 805: radical equations and extraneous solutions ----------

/** [index, root value] */
const INDEXES = [
  [3, 3],
  [4, 2],
  [2, 5],
  [3, -2],
  [6, 2],
  [2, 7],
  [4, 3],
  [3, 4],
  [2, 6],
  [5, 2],
  [3, -3],
  [2, 4],
];
const linearInside = chosen([
  [2, 3, 4, 5],
  [-11, -7, -5, 3, 6, 9],
  [2, 3, 4, 5],
  [-9, -6, -4, 5, 7, 8],
]);
/** Heights u and v of the two candidates on the line y = x + c. */
const quadraticPairs = [
  chosen(
    [
      [-5, -4, -3, -2, -1],
      [1, 2, 3, 4, 5, 6],
      [-3, -2, -1, 1, 2, 4],
    ],
    (u, v) => u + v > 0,
  ),
  chosen(
    [
      [1, 2, 3],
      [4, 5, 6, 7],
      [-3, -1, 1, 2, 3],
    ],
    (u, v, c) => u * v - (u + v) * c !== 0,
  ),
  chosen([
    [-6, -5, -4],
    [1, 2, 3],
    [-3, -2, 1, 3, 4],
  ]),
  chosen([
    [-7, -6, -5, -4],
    [-3, -2, -1],
    [-4, -2, 1, 3],
  ]),
];
const shiftedRoots = chosen(
  [
    [2, 3, 4, 5, 6, 7],
    [-3, -2, -1, 1, 2, 3, 4],
  ],
  (b, t) => b - 2 * t !== 0,
);
const evenRoots = chosen([
  [2, 3, 4],
  [-9, -5, 3, 7],
  [2, 3, 5],
  [2, 4, 7, 9],
]);
/** The number below both roots at the candidate has the given sign. */
const equalRoots = [1, -1].map((wanted) =>
  chosen(
    [
      [2, 3, 4, 5],
      [1, 2, 3],
      [-6, -5, -4, -3, 2, 3, 4, 6],
      [-9, -5, -2, 1, 3, 7],
    ],
    (a, c, x, b) => a > c && Math.sign(b + a * x) === wanted,
  ),
);
const radicalEquations = rotate(
  (i) => {
    const [n, r] = at(INDEXES, i);
    const [a, b, p, k] = at(linearInside, i);
    const inside = sum([a, "x"], [b, ""]);
    const left =
      i % 2 ? `${p}(${inside})^(1/${n})` : `${p}${n > 3 ? " · " : ""}${rootText(n, `(${inside})`)}`;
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
  },
  (i) => {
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
  },
  (i) => {
    const [a, b, p, k] = at(evenRoots, i);
    const n = i % 3 ? 2 : 4;
    const s = [-2, 3, 2, -3][i % 4] * (n === 2 ? 1 + (i % 2) : 1);
    const inside = sum([a, "x"], [b, ""]);
    return q(
      `A student solves ${p}(${inside})^(1/${n})${plus(k)} = ${num(p * s + k)}. The student raises both sides to a power and gets one candidate. Find it and test it. ${FRACTION}`,
      [
        [`Value of (${inside})^(1/${n}) after you isolate it`, s],
        ["Candidate x", (s ** n - b) / a],
        ["Value of the left side of the original equation at the candidate", p * Math.abs(s) + k],
        from("Is the candidate a solution?", ["Yes", "No"], s > 0 ? "Yes" : "No"),
      ],
      `The exponent 1/${n} means a root with an even index. This root is never negative. Test the candidate with this fact.`,
    );
  },
  (i) => {
    const [a, c, x, b] = at(equalRoots[i % 4 < 2 ? 1 : 0], i);
    const d = a * x + b - c * x;
    const inside = a * x + b;
    return q(
      `Solve √(${sum([a, "x"], [b, ""])}) = √(${sum([c, "x"], [d, ""])}). Test the candidate in the original equation. The solution must be a real number, and each root must be a real number.`,
      [
        ["Candidate x", x],
        ["Value below each root at the candidate", inside],
        from("Is the candidate a solution?", ["Yes", "No"], inside >= 0 ? "Yes" : "No"),
      ],
      "Square both sides and solve the linear equation. Then find the number below each root.",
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
  const a = FACTORS[(i * 5) % 12];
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
const SHIFTS = [3, -2, 4, 1, -3, 2, -1, -4, 5, -5, 1, -2];
const LEVELS = [-1, 3, 2, -4, 5, -2, 1, 4, -3, 6, -5, 7];
const movedGraph = (bases: Ratio[]) => (i: number) => {
  const b = bases[(i * 7 + 1) % 12];
  const a = FACTORS[(i * 7 + 2) % 12];
  const size = Math.abs(a) === 1 ? 2 * a : a;
  const h = SHIFTS[i % 12];
  const k = LEVELS[(i * 5) % 12];
  const options = moves(size, h, k);
  return q(
    `Graph g(x) = ${expRule(size, b, h, k)} as a transformation of y = ${baseText(b)}^x. ${FRACTION}`,
    [
      pick("Changes from the parent graph", options[0], ...options),
      ["Horizontal asymptote: y =", k],
      [`g(${num(h)})`, size + k],
      [`g(${num(h + 1)})`, size * expPower(b, 1) + k],
      rangeField(size, k),
    ],
    "Compare the rule with a·b^(x − h) + k. The point (0, 1) and the asymptote y = 0 of the parent graph move too.",
  );
};
const sortGraph = (grows: boolean) => (i: number) => {
  const name = ["f", "g", "h"];
  const wanted = i % 3;
  const good = (grows ? GROWTH : DECAY)[(i * 5 + 2) % 12];
  const bad = [0, 1].map((j) => (grows ? DECAY : GROWTH)[(i * 7 + 3 * j) % 12]);
  const fronts = [0, 1, 2].map((j) => 2 + ((i + 2 * j) % 5));
  const order = [0, 1, 2].map((j) => (j === wanted ? good : bad[j < wanted ? j : j - 1]));
  const rules = order.map((b, j) => `${name[j]}(x) = ${expRule(fronts[j], b, 0, 0)}`);
  const a = fronts[wanted];
  return q(
    `Two of these functions show ${grows ? "decay" : "growth"}. One shows ${grows ? "growth" : "decay"}. The functions are ${rules.join(", ")}. Find the ${grows ? "growth" : "decay"} function and two points of its graph. ${FRACTION}`,
    [
      from(`Which function shows ${grows ? "growth" : "decay"}?`, name, name[wanted]),
      ["y-intercept of this function", a],
      ["Output of this function at x = 2", a * expPower(good, 2)],
      ["Output of this function at x = −1", a * expPower(good, -1)],
    ],
    "Compare each base with 1. The number in front of the power does not decide between growth and decay.",
  );
};
const outputGraph = (bases: Ratio[], grows: boolean) => (i: number) => {
  const b = bases[(i * 5 + 3) % 12];
  const a = FACTORS[(i * 5 + 7) % 12];
  const k = LEVELS[(i * 7 + 2) % 12];
  return q(
    `Graph f(x) = ${expRule(a, b, 0, k)}. Find two points, the line that the graph approaches and the end behavior. ${FRACTION}`,
    [
      ["y-intercept", a + k],
      [`f(${grows ? "2" : "−1"})`, a * expPower(b, grows ? 2 : -1) + k],
      ["Horizontal asymptote: y =", k],
      endField(a, grows, k),
    ],
    "Make a table with small, zero and large inputs. The power gets near 0 on one side of the graph.",
  );
};
const LOSSES = ["A truck", "A laptop", "A piano", "A boat", "A tractor", "A camera"];
const decayGraphs = rotate(
  tableGraph(DECAY, false),
  movedGraph(DECAY),
  sortGraph(false),
  (i) => {
    const start = [24000, 1800, 6400, 45000, 82000, 950][i % 6] + 200 * Math.floor(i / 6);
    const rate = [15, 30, 8, 12, 20, 25, 10, 35, 5, 18, 22, 40][i % 12];
    const t = 2 + (i % 4);
    const factorValue = tidy(1 - rate / 100);
    return q(
      `${LOSSES[i % 6]} has a value of $${start}. It loses ${rate}% of its value each year. Graph the value A(t) after t years, with t ≥ 0.`,
      [
        ["Decay factor", factorValue],
        ["Height of the graph at t = 0, in dollars", start],
        [
          `Height of the graph at t = ${t}, in dollars, to the nearest cent`,
          round(start * factorValue ** t, 2),
        ],
        ["Loss in the first year, in dollars", tidy((start * rate) / 100)],
      ],
      "Subtract the rate from 100%. Write the result as a decimal. Multiply by this factor one time for each year.",
    );
  },
  outputGraph(DECAY, false),
);
const growthGraphs = rotate(
  tableGraph(GROWTH, true),
  movedGraph(GROWTH),
  sortGraph(true),
  (i) => {
    const start = [50, 1200, 800, 36, 2500, 640][i % 6] + 5 * Math.floor(i / 6);
    const rate = [5, 8, 12, 20, 4, 15, 7, 10, 25, 6, 9, 30][i % 12];
    const t = 3 + (i % 5);
    const what = [
      [`A fund starts with ${start} thousand dollars`, "thousands of dollars"],
      [`A town starts with ${start} people`, "people"],
      [`A web page starts with ${start} readers`, "readers"],
      [`A pond starts with ${start} fish`, "fish"],
      [`A forest starts with ${start} trees`, "trees"],
      [`A club starts with ${start} members`, "members"],
    ][i % 6];
    const b = 1 + rate / 100;
    return q(
      `${what[0]}. A model says that the number increases by ${rate}% each year. Graph the model A(t) after t years, with t ≥ 0.`,
      [
        ["Growth factor", tidy(b)],
        [`Height of the graph at t = 0, in ${what[1]}`, start],
        [`Height of the graph at t = 1, in ${what[1]}`, tidy(start * b)],
        [`Height of the graph at t = ${t}, to the nearest hundredth`, round(start * b ** t, 2)],
      ],
      "Add the rate to 100%. Write the result as a decimal. Multiply by this factor one time for each year.",
    );
  },
  (i) => {
    if (i % 2) return outputGraph(GROWTH, true)(i);
    const b = GROWTH[(i * 5 + 1) % 12];
    const k = LEVELS[(i + 1) % 12];
    const a = i % 4 ? -1 : 1;
    return q(
      `The graph of j is the graph of f(x) = ${expRule(a, b, 0, 0)} with a vertical shift. The graph of j goes through ${pt(0, a + k)}. Write j(x) = ${expRule(a, b, 0, 0)} + k. ${FRACTION}`,
      [
        ["k", k],
        ["Horizontal asymptote of j: y =", k],
        ["j(2)", a * expPower(b, 2) + k],
        rangeField(a, k),
      ],
      "Find the height of the graph of f at x = 0. Compare it with the height of the graph of j at x = 0.",
    );
  },
);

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
const eSolve = chosen(
  [
    [2, 3, 4, 5],
    [-4, -2, 1, 3],
    [6, 7, 9, 11, 14, 17],
  ],
  (a, k, c) => c - k > a,
);
const eModels = chosen(
  [
    [1, 2, 3, 5, 8],
    [2, 3, 4, 6],
    [2, 3, 5],
    [0.25, 0.5, 0.75],
    [0.25, 0.5],
  ],
  (_c, _p, _d, u, w) => u > w,
);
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
  (i) => {
    const [a, h, k] = at(eGraphs, i);
    const w = 1 + (i % 3 ? 1 : 0);
    const s = i % 2 ? 1 : -1;
    return q(
      `Graph f(x) = ${num(a)}e^(${s < 0 ? sum([-1, "x"], [h, ""]) : less(h)})${plus(k)}. Use e ≈ 2.71828.`,
      [
        ["Horizontal asymptote: y =", k],
        [`f(${num(h)})`, a + k],
        [`f(${num(h + s * w)}), to the nearest hundredth`, round(a * Math.E ** w + k, 2)],
        rangeField(a, k),
        endField(a, s > 0, k),
      ],
      "Compare the graph with y = e^x. Find the input that makes the exponent 0. Then see on which side the power of e gets near 0.",
    );
  },
  (i) => {
    const [a, k, c] = at(eSolve, i);
    return q(
      `Solve ${a}e^x${plus(k)} = ${c} with technology. Graph y = ${a}e^x${plus(k)} and y = ${c}. Find the intersection.`,
      [
        ["Height of the exponential graph at x = 0", a + k],
        [
          `Height of the exponential graph at x = 1, to the nearest hundredth`,
          round(a * Math.E + k, 2),
        ],
        ["Solution x, to the nearest thousandth", round(Math.log((c - k) / a), 3)],
      ],
      "Compare the heights at x = 0 and x = 1 with the horizontal line. Then use the intersect command or a table with small steps.",
    );
  },
  (i) => {
    const [c, p, d, u, w] = at(eModels, i);
    const t = i % 3 ? 4 : 2;
    const rate = tidy(u - w);
    const s = i % 2 ? 1 : -1;
    const [top, bottom] = s > 0 ? [u, w] : [w, u];
    const goal = s > 0 ? c + p + 4 + (i % 3) : c + p - 1;
    return q(
      `A model is A(t) = ${c} + ${p * d}e^(${top}t)/(${d}e^(${bottom}t)), with t ≥ 0. Simplify the rule to A(t) = ${c} + Pe^(kt). Then use it.`,
      [
        ["k", s * rate],
        ["A(0)", c + p],
        [`A(${t}), to the nearest hundredth`, round(c + p * Math.E ** (s * rate * t), 2)],
        [
          `Time t when A(t) = ${goal}, to the nearest hundredth. Use a graph or a table.`,
          round(Math.log((goal - c) / p) / (s * rate), 2),
        ],
        from(
          "What happens to A(t) when t becomes very large?",
          [`It approaches ${c}`, `It approaches ${c + p}`, "It increases without bound"],
          s > 0 ? "It increases without bound" : `It approaches ${c}`,
        ),
      ],
      "Divide the numbers. Subtract the exponents of e. Then look at the sign of the new exponent.",
    );
  },
);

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
    const b = [5, 3, 8, -4, 12, 7, -6, 9, 2, 15, -11, 20][i % 12];
    const r = [-1, 2, -2][i % 3];
    const n = r === -1 ? 5 + ((i * 5) % 12) : 5 + ((i * 3) % 4);
    return q(
      `The formula T = b(1 − qⁿ)/(1 − q) comes from a division by 1 − q. A sum has n = ${n} terms and the first term b = ${num(b)}. First examine the ratio q = 1. Then examine q = ${num(r)}. For each ratio, decide if you can use the formula.`,
      [
        ["Sum T for q = 1", b * n],
        [`1 − qⁿ for q = ${num(r)}`, 1 - r ** n],
        [`Sum T for q = ${num(r)}`, (b * (1 - r ** n)) / (1 - r) + 0],
      ],
      "Find 1 − q for each ratio. Do not divide by 0. When you cannot use the formula, write the terms and add them.",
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
const ODD = [
  [2, 3, 1, 3],
  [243, 2, 3, 5],
  [5, -2, 1, 3],
  [3, 2, 1, 5],
  [-54, 2, 3, 3],
  [-1, 3, 1, 5],
  [128, -3, 4, 3],
  [96, -1, 2, 5],
  [7, 4, 1, 3],
  [4, -3, 1, 5],
  [-250, 3, 5, 3],
  [32, 3, 2, 5],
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
  [-1, 2, 2, 8],
  [3, 5, 2, 4],
  [-4, 3, 3, 5],
  [9, 2, 2, 6],
];
const subscript = (n: number) => `a${"₀₁₂₃₄₅₆₇₈₉"[n]}`;
/** The number of real ratios for a gap between two terms. */
const ratioCount = (a: number, b: number, gap: number) => (gap % 2 ? 1 : a * b > 0 ? 2 : 0);
const geometricMeans = rotate(
  (i) => {
    const [a, top, bottom] = at(THREE, i);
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
    const [a, top, bottom] = at(ONE, i);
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
    const [a, top, bottom, gap] = at(ODD, i);
    const r = top / bottom;
    const places = ["First", "Second", "Third", "Fourth"].slice(0, gap - 1);
    return q(
      `Find the ${gap === 3 ? "two" : "four"} geometric means between ${num(a)} and ${num(geo(a, r, gap + 1))}. Use real numbers. ${FRACTION}`,
      [["Common ratio", r], ...places.map((p, j): Field => [`${p} mean`, geo(a, r, j + 2)])],
      "Write the last term as the first term times a power of r. Divide. Then take the root with the same index as the power.",
    );
  },
  (i) => {
    const [a, r, m, n] = at(KNOWN, i);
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
  (i) => {
    const rows = [0, 1, 2].map((j) => {
      const gap = 2 + ((i + j) % 4);
      const a = [3, -2, 5, 4, -7, 6, 2, -3][(3 * i + 5 * j) % 8];
      const r = gap < 4 ? 2 + ((i + j) % 3) : 2;
      const s = [1, -1, 1, -1, -1][(i + 2 * j) % 5];
      return { gap, a, b: s * a * r ** gap };
    });
    const WORDS = ["", "one term", "two terms", "three terms", "four terms"];
    return q(
      `For each pair of numbers, insert terms to form a geometric sequence. Decide how many real common ratios are possible. ${rows.map(({ gap, a, b }, j) => `Pair ${j + 1}: ${WORDS[gap - 1]} between ${num(a)} and ${num(b)}.`).join(" ")}`,
      rows.map(({ gap, a, b }, j): Field => [
        `Pair ${j + 1}: number of real common ratios`,
        ratioCount(a, b, gap),
      ]),
      "Write rⁿ = last term/first term for each pair. Look at the sign of the quotient. Then see if n is even or odd.",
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
  { id: id("find-sums-differences-products-and-quotients-of-functions"), make: functionOperations },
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
    make: radicalEquations,
  },
  { id: id("graph-exponential-decay-functions"), make: decayGraphs },
  { id: id("graph-exponential-growth-functions"), make: growthGraphs },
  { id: id("analyze-expressions-and-functions-involving-the-natural-base"), make: naturalBase },
  { id: id("derive-the-finite-geometric-sum-formula"), make: deriveSum },
  { id: id("extend-and-graph-a-geometric-sequence"), make: extendSequence },
  { id: id("find-all-real-common-ratios-and-intermediate-geometric-terms"), make: geometricMeans },
];
