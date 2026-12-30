import { choice, q, round, samples, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Sym = "<" | "≤" | ">" | "≥";
type Point = [x: number, y: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Puts a list in a mixed order. The step must have no common factor with the length. */
const mixed = <T>(list: T[], step: number) => list.map((_, i) => list[(i * step) % list.length]);
const pairs = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b): [A, B] => [a, b]));
const num = (x: number) => String(x).replace("-", "−");
const money = (x: number) => `$${x.toLocaleString("en-US")}`;
const point = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** A linear expression such as 3x − 2y. It does not show a coefficient of 1. */
const lin = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = `${Math.abs(c) === 1 && name ? "" : Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
const line = (m: number, b: number) => lin([m, "x"], [b, ""]);
const FRACTION = "You can enter a fraction such as −3/4.";

const SYMBOLS: Sym[] = ["<", "≤", ">", "≥"];
const isStrict = (s: Sym) => s === "<" || s === ">";
const isAbove = (s: Sym) => s === ">" || s === "≥";
const flip = (s: Sym): Sym => ({ "<": ">", "≤": "≥", ">": "<", "≥": "≤" })[s] as Sym;
const holds = (left: number, s: Sym, right: number) =>
  s === "<" ? left < right : s === "≤" ? left <= right : s === ">" ? left > right : left >= right;
/** A right side that makes "value s right" true or false. The gap 0 puts the value on the limit. */
const limit = (value: number, s: Sym, ok: boolean, gap: number) => {
  const size = gap === 0 && isStrict(s) === ok ? 2 : gap;
  const right = value + (isAbove(s) === ok ? -size : size);
  return Number.isInteger(right) || size === 0 ? right : right + (isAbove(s) === ok ? -0.5 : 0.5);
};
/** Rewrites y s mx + b as a multiple of mx − y. */
const standard = (m: number, s: Sym, b: number, k = 1) =>
  k > 0
    ? `${lin([k * m, "x"], [-k, "y"])} ${flip(s)} ${num(-k * b)}`
    : `${lin([k * m, "x"], [-k, "y"])} ${s} ${num(-k * b)}`;
const slopeForm = (m: number, s: Sym, b: number) => `y ${s} ${line(m, b)}`;

// ---------- 249: elimination with multiplication ----------

const equation = (a: number, b: number, [x, y]: Point) =>
  `${lin([a, "x"], [b, "y"])} = ${num(a * x + b * y)}`;
const answers: Point[] = [
  [3, -2],
  [-1, 4],
  [5, 2],
  [-2, -3],
  [4, 1],
  [2, 7],
  [-3, 5],
  [6, -1],
  [1, -4],
  [-5, 2],
  [7, 3],
  [2, -6],
  [-4, -1],
];
/** [a, b, c, d]: the x-coefficient c is a multiple of a. */
const oneFactor: [number, number, number, number][] = [
  [2, 3, -6, 4],
  [3, 4, 6, 5],
  [1, 5, -3, 2],
  [4, -3, 8, 1],
  [2, 7, -4, 5],
  [5, -2, 15, 4],
  [3, 2, -12, 7],
  [2, -5, 10, -3],
  [1, -4, 5, 3],
  [4, 5, -12, -2],
  [3, -7, -9, 4],
  [6, 1, 12, 7],
  [2, 9, 8, 5],
  [5, 3, -10, -8],
  [1, 6, -7, 5],
];
/** Neither pair of coefficients has a multiple. */
const twoFactors: [number, number, number, number][] = [
  [3, 4, 2, -3],
  [4, 7, 3, 5],
  [8, 3, -7, 5],
  [2, 5, 3, 4],
  [6, -5, 4, 3],
  [5, 2, 3, 7],
  [-4, 9, 6, 5],
  [7, 3, 5, -2],
  [3, -8, 5, 6],
  [9, 4, 6, -7],
  [2, -3, -5, 8],
  [10, 3, 4, 5],
  [5, 6, -2, 9],
  [4, -5, 6, 7],
  [3, 10, 7, 4],
];
const orders: [place: string, x: string, y: string][] = [
  ["At a cafe", "smoothie", "sandwich"],
  ["At a garden store", "small plant", "large plant"],
  ["At a school store", "pen", "notebook"],
  ["At a fair", "ride", "snack"],
  ["At an art store", "brush", "canvas"],
  ["At a sports store", "tennis ball", "water bottle"],
  ["At a bakery", "muffin", "loaf of bread"],
];

/** The smallest multipliers that make u and v opposite. The first one is positive. */
const multipliers = (u: number, v: number): Point => {
  const g = gcd(u, v) * Math.sign(v);
  return [v / g, -u / g];
};
/** The variable that needs a multiplier other than 1 and −1 for each equation, if there is one. */
const byTwo = ([a, b, c, d]: [number, number, number, number], preferX: boolean) => {
  const ways = [
    { gone: "x", left: "y", by: multipliers(a, c), kept: [b, d] },
    { gone: "y", left: "x", by: multipliers(b, d), kept: [a, c] },
  ];
  if (!preferX) ways.reverse();
  const way =
    ways.find(({ by }) => by.every((m) => Math.abs(m) > 1)) ?? ways.find(({ by }) => by[0] > 1)!;
  return { ...way, sum: way.by[0] * way.kept[0] + way.by[1] * way.kept[1] };
};

const elimination = rotate(
  (i) => {
    const [a, b, c, d] = at(oneFactor, i);
    const swap = i % 2 === 1;
    const p = at(answers, i * 5 + 1);
    const m = -c / a;
    const [gone, left] = swap ? ["y", "x"] : ["x", "y"];
    const [first, second] = swap
      ? [equation(b, a, p), equation(d, c, p)]
      : [equation(a, b, p), equation(c, d, p)];
    return q(
      `Use elimination to solve the system. Equation 1: ${first}. Equation 2: ${second}. Multiply only equation 1. Then add equation 2, so that the ${gone}-terms cancel.`,
      [
        ["Number that you multiply equation 1 by", m],
        [`Coefficient of ${left} after you add`, m * b + d],
        ["x", p[0]],
        ["y", p[1]],
      ],
      `The two ${gone}-terms must have opposite coefficients. Multiply each term of equation 1, also the right side.`,
    );
  },
  (i) => {
    const [a, b, c, d] = at(twoFactors, i);
    const p = at(answers, i * 4 + 2);
    const onX = i % 2 === 0;
    const [u, v] = onX ? [a, c] : [b, d];
    const [m1, m2] = multipliers(u, v);
    const e1 = a * p[0] + b * p[1];
    const e2 = c * p[0] + d * p[1];
    return q(
      `Use elimination to solve the system. Equation 1: ${equation(a, b, p)}. Equation 2: ${equation(c, d, p)}. Multiply equation 1 by ${num(m1)}. Multiply equation 2 by the number that makes the ${onX ? "x" : "y"}-terms cancel when you add.`,
      [
        ["Number that you multiply equation 2 by", m2],
        ["Right side after you add the two new equations", m1 * e1 + m2 * e2],
        ["x", p[0]],
        ["y", p[1]],
      ],
      "First write the new equation 1. Then find the opposite of its coefficient. Multiply all the terms of each equation.",
    );
  },
  (i) => {
    const system = i % 3 === 2 ? at(oneFactor, i + 4) : at(twoFactors, i + 7);
    const [a, b, c, d] = system;
    const p = at(answers, i * 3);
    const { gone, left, by, sum } = byTwo(system, i % 2 === 0);
    return q(
      `Use elimination to solve the system. Equation 1: ${equation(a, b, p)}. Equation 2: ${equation(c, d, p)}. Multiply equation 1 by ${by[0]}. Multiply equation 2 by the number that makes the ${gone}-terms cancel when you add.`,
      [
        ["Number that you multiply equation 2 by", by[1]],
        [`Coefficient of ${left} after you add the two new equations`, sum],
        ["x", p[0]],
        ["y", p[1]],
      ],
      `Make the coefficients of ${gone} opposite. Multiply all the terms of each equation. Then add. Check the pair in both equations.`,
    );
  },
  (i) => {
    const [place, x, y] = at(orders, i);
    const system = at(
      [
        [3, 2, 4, 5],
        [2, 5, 3, 4],
        [4, 3, 2, 7],
        [5, 2, 3, 4],
        [6, 5, 4, 3],
        [3, 7, 5, 2],
        [2, 3, 6, 5],
        [7, 4, 3, 5],
      ] as [number, number, number, number][],
      i,
    );
    const [a, b, c, d] = system;
    const p: Point = [2 + ((i * 3) % 7), 5 + ((i * 5) % 9)];
    const r = 2 + (i % 4);
    // The third order must be different from order 1.
    const s = 1 + (i % 3) + (r === a && 1 + (i % 3) === b ? 1 : 0);
    const { gone, left, by, sum } = byTwo(system, i % 2 === 0);
    return q(
      `${place}, x is the price of one ${x} and y is the price of one ${y}, in dollars. Order 1 gives equation 1: ${equation(a, b, p)}. Order 2 gives equation 2: ${equation(c, d, p)}. Multiply equation 1 by ${by[0]}. Multiply equation 2 by the number that makes the ${gone}-terms cancel when you add. Find the prices. Then find the cost of a third order.`,
      [
        ["Number that you multiply equation 2 by", by[1]],
        [`Coefficient of ${left} after you add the two new equations`, sum],
        [`Price of one ${x}, in dollars`, p[0]],
        [`Price of one ${y}, in dollars`, p[1]],
        [`Value of ${lin([r, "x"], [s, "y"])}, in dollars`, r * p[0] + s * p[1]],
      ],
      `Make the coefficients of ${gone} opposite. Add the new equations and find one price. Then find the other price.`,
    );
  },
);

// ---------- 250: check a pair ----------

const TRUE_ONES = [
  "Both inequalities",
  "Only inequality 1",
  "Only inequality 2",
  "Neither inequality",
];
const whichTrue = (one: boolean, two: boolean) => TRUE_ONES[(one ? 0 : 2) + (two ? 0 : 1)];
const testPoints: Point[] = [
  [2.5, 1],
  [-1, 3],
  [4, -2],
  [1.5, 2],
  [-3, -2],
  [0, 5],
  [3, 0.5],
  [-2, 4],
  [6, 1],
  [-0.5, -3],
  [5, 2],
];
const forms: [number, number, number, number][] = [
  [2, 3, 4, -5],
  [3, -2, 1, 4],
  [-1, 5, 2, 2],
  [4, 1, 3, -4],
  [2, -3, -2, 5],
  [5, 2, 1, -6],
  [-3, 4, 2, 1],
];

const checkPair = rotate(
  (i) => {
    const [a, b, c, d] = at(forms, i);
    const p = at(testPoints, i * 3);
    const [s1, s2] = [at(SYMBOLS, i * 3 + 2), at(SYMBOLS, i + 3)];
    const [one, two] = [i % 4 < 2, i % 2 === 0];
    const v1 = a * p[0] + b * p[1];
    const v2 = c * p[0] + d * p[1];
    const [r1, r2] = [limit(v1, s1, one, i % 3), limit(v2, s2, two, (i + 1) % 3)];
    return q(
      `Do not use a graph. Test ${point(p)} in the system. Inequality 1: ${lin([a, "x"], [b, "y"])} ${s1} ${num(r1)}. Inequality 2: ${lin([c, "x"], [d, "y"])} ${s2} ${num(r2)}.`,
      [
        ["Left side of inequality 1 at this point", v1],
        ["Left side of inequality 2 at this point", v2],
        ["Which inequalities are true?", whichTrue(one, two), TRUE_ONES],
      ],
      "Put the two coordinates into each left side. Then compare each result with the right side.",
    );
  },
  (i) => {
    const p = at(testPoints, i * 4 + 1);
    const [a, b] = at(forms, i + 3);
    const m = at([2, -1, 3, -2, 1], i);
    const wrong = i % 4;
    const [s1, s2, s3] = [at(SYMBOLS, i + 1), at(SYMBOLS, i * 3), at(SYMBOLS, i + 2)];
    const v1 = a * p[0] + b * p[1];
    const v2 = m * p[0];
    const vertical = i % 2 === 0;
    const v3 = vertical ? p[0] : p[1];
    const r1 = limit(v1, s1, wrong !== 1, (i + 2) % 3);
    // y s2 mx + k is the same test as y − mx s2 k.
    const k = limit(p[1] - v2, s2, wrong !== 2, i % 3);
    const r3 = limit(v3, s3, wrong !== 3, 1 + (i % 2));
    return q(
      `A system has three inequalities. Inequality 1: ${lin([a, "x"], [b, "y"])} ${s1} ${num(r1)}. Inequality 2: ${slopeForm(m, s2, k)}. Inequality 3: ${vertical ? "x" : "y"} ${s3} ${num(r3)}. Test the point ${point(p)}.`,
      [
        ["Left side of inequality 1 at this point", v1],
        ["Right side of inequality 2 at this point", v2 + k],
        [
          "Result of the test",
          [
            "The point is a solution of the system",
            "Only inequality 1 is false",
            "Only inequality 2 is false",
            "Only inequality 3 is false",
          ][wrong],
          [
            "The point is a solution of the system",
            "Only inequality 1 is false",
            "Only inequality 2 is false",
            "Only inequality 3 is false",
          ],
        ],
      ],
      "A solution of the system must make all three inequalities true. Test them one by one.",
    );
  },
  (i) => {
    const x = at([2, -1, 3, 0, -2, 4, 1], i);
    const y = at([5, 1, -2, 4, -3], i);
    const [m1, m2] = at(
      [
        [2, -1],
        [-3, 1],
        [1, 4],
        [3, -2],
      ],
      i,
    );
    const state = i % 3;
    const second = i % 2 === 0;
    const s: Sym[] = [at(SYMBOLS, i + 1), at(SYMBOLS, i * 3 + 2)];
    const special = second ? 1 : 0;
    if (state === 1) s[special] = i % 4 < 2 ? "<" : ">";
    if (state === 0 && !isStrict(s[0])) s[1] = at(SYMBOLS, i);
    const gaps = [state === 0 ? 0 : 3, 2];
    if (state === 1) gaps[special] = 0;
    if (state === 2) gaps[special] = 1 + (i % 4);
    const value = [m1, m2].map(
      // y s v is the same test as v flip(s) y.
      (_, k) => limit(y, s[k], !(state > 0 && k === special), gaps[k]),
    );
    const RESULTS = [
      "It is a solution",
      "It is not a solution: it is on a dashed boundary line",
      "It is not a solution: it is on the wrong side of a boundary line",
    ];
    return q(
      `Is ${point([x, y])} a solution of the system ${slopeForm(m1, s[0], value[0] - m1 * x)} and ${slopeForm(m2, s[1], value[1] - m2 * x)}? Find the height of each boundary line at x = ${num(x)}. Then compare the heights with y = ${num(y)}.`,
      [
        [`Height of the first boundary line at x = ${num(x)}`, value[0]],
        [`Height of the second boundary line at x = ${num(x)}`, value[1]],
        ["Result for the point", RESULTS[state], RESULTS],
      ],
      "Put x into each right side. If y is equal to a height, look at the symbol. Only ≤ and ≥ include the boundary line.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(forms, i * 2 + 1);
    const [s1, s2] = [at(SYMBOLS, i), at(SYMBOLS, i * 3 + 1)];
    const [r1, r2] = [at([4, -3, 6, 1, 8], i), at([2, 5, -4], i)];
    const test = (p: Point) =>
      whichTrue(holds(a * p[0] + b * p[1], s1, r1), holds(c * p[0] + d * p[1], s2, r2));
    const grid = mixed(pairs([-4, -3, -2, -1, 0, 1, 2, 3, 4], [-3, -2, -1, 0, 1, 2, 3]), 13);
    const pick = (k: number) => {
      const wanted = at(TRUE_ONES, i + k * (1 + (i % 2) * 2));
      const start = i * 7 + k * 5;
      return grid.map((_, n) => at(grid, start + n)).find((p) => test(p) === wanted) ?? grid[k];
    };
    const points = [pick(0), pick(1), pick(2)];
    return q(
      `Inequality 1 is ${lin([a, "x"], [b, "y"])} ${s1} ${num(r1)}. Inequality 2 is ${lin([c, "x"], [d, "y"])} ${s2} ${num(r2)}. Test the points ${points.map(point).join(", ")}. A solution of the system must make both inequalities true.`,
      points.map((p): Field => [`${point(p)} makes these true`, test(p), TRUE_ONES]),
      "Calculate both left sides for each point. Compare each one with its right side.",
    );
  },
);

// ---------- 251: feasible set from the boundaries ----------

const NONE = "No points";
const ONE_LINE = "One line";
const STRIP = "A strip between two parallel lines";
const HALF = "A half-plane";
const CORNER = "A region with one corner";
const SETS = [NONE, ONE_LINE, STRIP, HALF, CORNER];
type Side = { m: number; b: number; s: Sym };
const feasible = (p: Side, r: Side) => {
  if (p.m !== r.m) return CORNER;
  if (isAbove(p.s) === isAbove(r.s)) return HALF;
  const [low, high] = isAbove(p.s) ? [p, r] : [r, p];
  if (low.b < high.b) return STRIP;
  return low.b === high.b && !isStrict(p.s) && !isStrict(r.s) ? ONE_LINE : NONE;
};
const setSides = (i: number, kind: string): [Side, Side] => {
  const m = at([3, -2, 1, 5, -1, 2, -4], i);
  const b = at([4, -1, 6, 0, -5, 2], i * 5 + 1);
  const gap = 2 + ((i * 3) % 5);
  const top = i % 2 === 0;
  const loose = i % 3 === 0;
  const up: Sym = loose ? "≥" : ">";
  const down: Sym = i % 4 < 2 ? "≤" : "<";
  if (kind === CORNER)
    return [
      { m, b, s: top ? up : down },
      { m: at([-1, 2, -3, 4], i), b: b - gap, s: i % 4 < 2 ? down : up },
    ];
  if (kind === HALF)
    return [
      { m, b, s: top ? up : down },
      { m, b: b - gap, s: top ? ">" : "≤" },
    ];
  if (kind === ONE_LINE)
    return [
      { m, b, s: top ? "≥" : "≤" },
      { m, b, s: top ? "≤" : "≥" },
    ];
  const empty = kind === NONE;
  return top
    ? [
        { m, b, s: up },
        { m, b: b + (empty ? -gap : gap), s: down },
      ]
    : [
        { m, b, s: down },
        { m, b: b + (empty ? gap : -gap), s: up },
      ];
};
const CLAIMS: [string, "Always" | "Sometimes" | "Never"][] = [
  ["A system of two inequalities with parallel boundaries has no solution.", "Sometimes"],
  ["A system of two inequalities with intersecting boundaries has no solution.", "Never"],
  ["The system y < mx + b and y > mx + c has no solution when c is greater than b.", "Always"],
  ["A system of two inequalities with intersecting boundaries has solutions.", "Always"],
  ["A system of two inequalities with parallel boundaries has exactly one corner.", "Never"],
  ["A system of two inequalities with the same boundary line has no solution.", "Sometimes"],
];

const feasibleSets = rotate(
  (i) => {
    const [p, r] = setSides(i, [CORNER, STRIP, NONE, HALF, CORNER][i % 5]);
    const k = at([1, 2, -1, 3, -2], i * 2);
    return q(
      `Compare the boundary lines of ${slopeForm(p.m, p.s, p.b)} and ${standard(r.m, r.s, r.b, k)}. Then describe the points that satisfy both inequalities.`,
      [
        ["Slope of the first boundary line", p.m],
        ["Slope of the second boundary line", r.m],
        ["Solution set of the system", feasible(p, r), SETS],
      ],
      "Write the second boundary line as y = mx + b. Equal slopes give parallel lines or the same line. Then find the correct side of each line.",
    );
  },
  (i) => {
    const m = at([2, -3, 4, -1, 5], i);
    const b = at([3, -2, 7, 1, -4, 6, -5], i);
    const up = i % 2 === 0;
    const loose = at([true, false, false, true], i);
    const s1: Sym = up ? (loose ? "≥" : ">") : loose ? "≤" : "<";
    const s2: Sym = up ? (loose ? "≤" : "<") : loose ? "≥" : ">";
    const gap = 1 + ((i * 2) % 5);
    const first: Side = { m, b, s: s1 };
    const setAt = (k: number) => feasible(first, { m, b: k, s: s2 });
    const strip = (i - Math.floor(i / 3)) % 2 === 0;
    const other = b + (strip === up ? gap : -gap);
    const check = (k: number): Field => [`Solution set for k = ${num(k)}`, setAt(k), SETS];
    return q(
      `The system is ${slopeForm(m, s1, b)} and y ${s2} ${lin([m, "x"])} + k. The number k can change. The solution set is empty on one side of a special value of k. It is a strip on the other side.`,
      [
        ["Special value of k", b],
        i % 3 === 2 ? check(b - gap) : ["Solution set at the special value of k", setAt(b), SETS],
        i % 3 === 2 ? check(b + gap) : check(other),
      ],
      "The two boundary lines are parallel for each k. Find the value of k that gives only one line. Then check if the symbols include this line.",
    );
  },
  (i) => {
    const m = at([1, -2, 3, 2, -1], i);
    const low = at([-3, -1, 0, 2, -5, 1, -4], i);
    const gap = 3 + (i % 5);
    const kinds: [Sym, Sym][] = [
      [">", ">"],
      ["≤", "≥"],
      ["≥", "≤"],
      ["<", "<"],
      ["<", ">"],
      [">", "<"],
    ];
    const [a, b] = [at(kinds, i), at(kinds, i + 1 + (i % 4))];
    const setOf = ([high, below]: [Sym, Sym]) =>
      feasible({ m, b: low + gap, s: high }, { m, b: low, s: below });
    const text = ([high, below]: [Sym, Sym]) =>
      `${slopeForm(m, high, low + gap)} and ${slopeForm(m, below, low)}`;
    const [claim, truth] = at(CLAIMS, i);
    return q(
      `System A is ${text(a)}. System B is ${text(b)}. Describe the solution set of each system. Then decide if this claim is always, sometimes or never true. Claim: ${claim}`,
      [
        ["Solution set of system A", setOf(a), SETS],
        ["Solution set of system B", setOf(b), SETS],
        ["The claim is true", truth, ["Always", "Sometimes", "Never"]],
      ],
      "Draw the two parallel lines. Mark the correct side of each line. For the claim, try to find one system that agrees and one system that does not agree.",
    );
  },
  (i) => {
    const [p, r] = setSides(i + 3, [ONE_LINE, STRIP, NONE, ONE_LINE, HALF][i % 5]);
    const strictSame = i % 5 === 2;
    const second: Side = strictSame ? { ...r, b: p.b, s: p.s === "≥" ? "<" : r.s } : r;
    const first: Side = strictSame ? { ...p, s: isAbove(second.s) ? "<" : ">" } : p;
    const [k1, k2] = [at([1, 2, 3], i), at([-2, 4, -1, 5], i)];
    return q(
      `Use the boundary lines to describe the solution set of the system ${standard(first.m, first.s, first.b, k1)} and ${standard(second.m, second.s, second.b, k2)}.`,
      [
        ["y-intercept of the first boundary line", first.b],
        ["y-intercept of the second boundary line", second.b],
        ["Solution set of the system", feasible(first, second), SETS],
      ],
      "Put x = 0 into each boundary equation. Compare the slopes. Then test which side of each line satisfies the inequality.",
    );
  },
);

// ---------- 252: construct a system with no solution ----------

const emptySystem = rotate(
  (i) => {
    const m = at([3, -2, 4, 1, -5, 2, -1], i);
    const b = at([-4, 3, 5, -1, 2, -6, 7, 1], i);
    const s = at(SYMBOLS, i * 3 + 2);
    const k = at([1, 2, -1, 3, -2], i);
    return q(
      `One inequality in a system is ${standard(m, s, b, k)}. The second inequality is y > mx + k or y < mx + k. Its boundary has the same slope. Choose it so that the system can have no solution. The system has no solution at a limit value of k and on one side of this value. It has solutions on the other side.`,
      [
        [
          "Second inequality",
          isAbove(s) ? "y < mx + k" : "y > mx + k",
          ["y < mx + k", "y > mx + k"],
        ],
        ["m", m],
        ["Limit value of k", b],
      ],
      "Write the first inequality with y alone on the left side. Then use the region on the other side of the same line.",
    );
  },
  (i) => {
    const m = at([2, -3, 1, 4, -2], i);
    const b = at([1, -4, 6, 3, -2, 5, -1], i);
    const s = at(SYMBOLS, i + 2);
    const gap = 2 + ((i * 3) % 7);
    const away = isAbove(s) ? -gap : gap;
    const other = at([flip(s), isAbove(s) ? "<" : ">"] as Sym[], i);
    const steep = m + (i % 3 === 0 ? 1 : -1) || 2 * m;
    const inSlope = i % 2 === 1;
    const text = (slope: number, sym: Sym, c: number) =>
      inSlope ? slopeForm(slope, sym, c) : standard(slope, sym, c);
    return q(
      `One inequality in a system is ${inSlope ? standard(m, s, b) : slopeForm(m, s, b)}. Choose the second inequality that gives a system with no solution. Then compare the two boundary lines.`,
      [
        choice(
          "Second inequality",
          text(m, other, b + away),
          text(m, flip(other), b - away),
          text(steep, flip(other), b + away),
          text(steep, other, b - away),
        ),
        ["Vertical distance between the two boundary lines", gap],
      ],
      "The boundary lines must be parallel, and the two regions must not have a common point. Write both inequalities in the same form first.",
    );
  },
  (i) => {
    const up = i % 2 === 0;
    const b = at([4, -3, 7, 2, -6, 5, -1, 9], i);
    const m = at([3, -1, 2, -4, 5], i);
    const expr = i % 3 === 1 ? "x" : lin([2 + (i % 5), "x"], [at([5, 7], i), "y"]);
    const [one, two] = [
      i % 3 === 0 ? slopeForm(m, up ? "≥" : "≤", b) : `${expr} ${up ? "≥" : "≤"} ${num(b)}`,
      i % 3 === 0 ? `y ${up ? "≤" : "≥"} ${lin([m, "x"])} + k` : `${expr} ${up ? "≤" : "≥"} k`,
    ];
    const test = b + at([3, -2, 0, -4, 5, 0, 2], i);
    const set = test === b ? ONE_LINE : up === test > b ? STRIP : NONE;
    return q(
      `You want to write a system. The first inequality is ${one}. The second inequality is ${two}, and k is an integer. Choose k so that the system has no solution. Then examine two other cases.`,
      [
        [`${up ? "Greatest" : "Smallest"} integer k that gives no solution`, up ? b - 1 : b + 1],
        ["Value of k that gives exactly one line of solutions", b],
        [`Solution set for k = ${num(test)}`, set, [NONE, ONE_LINE, STRIP, HALF]],
      ],
      "Both symbols include the boundary line. Think about the case when the two boundary lines are the same line.",
    );
  },
  (i) => {
    const [a, b] = at(
      [
        [2, 3],
        [3, -1],
        [1, 4],
        [5, 2],
        [4, -3],
        [2, -5],
        [3, 7],
      ],
      i,
    );
    const c = at([6, -4, 10, 3, -5], i);
    const k = at([2, -2, 3, -1, -3, 4], i);
    const s = at(SYMBOLS, i * 3 + 1);
    // ax + by (opposite) c, multiplied by k.
    const opposite: Sym = isAbove(s) ? "<" : ">";
    const s2 = k > 0 ? opposite : flip(opposite);
    return q(
      `The first inequality is ${lin([a, "x"], [b, "y"])} ${s} ${num(c)}. The second inequality is ${lin([k * a, "x"])} + By ${s2} C. Find B so that the boundary lines are parallel. Then find the limit value of C. At this value, both boundaries are the same line and the system has no solution.`,
      [
        ["B", k * b],
        ["Limit value of C", k * c],
        [
          "Other values of C that also give no solution",
          isAbove(s2) ? "All greater values" : "All smaller values",
          ["All greater values", "All smaller values"],
        ],
      ],
      "Compare the x-coefficients to find the multiplier. Use the same multiplier for each term. Then think about the direction in which the second region moves away.",
    );
  },
);

// ---------- 253: viable solutions in context ----------

const JOBS: [name: string, x: string, rx: number, y: string, ry: number][] = [
  ["LaShawn", "builds websites", 25, "updates websites", 15],
  ["Maria", "works at a cafe", 10, "works as a tutor", 15],
  ["Omar", "mows lawns", 20, "walks dogs", 12],
  ["Priya", "teaches swimming", 18, "works at a store", 14],
  ["Ben", "paints fences", 16, "washes cars", 11],
];
const STORE: [string, string, number, string, number][] = [
  ["A club", "apples", 1, "snack bars", 3],
  ["A teacher", "pencils", 2, "notebooks", 5],
  ["Emiliana", "small stones", 4, "large stones", 6],
  ["A team", "bottles of water", 2, "bottles of juice", 4],
  ["A class", "paper flags", 3, "cloth flags", 8],
];
const VENUES: [string, string, number, string, number][] = [
  ["A theater", "student tickets", 4, "adult tickets", 7],
  ["A museum", "child tickets", 5, "adult tickets", 12],
  ["A stadium", "upper seats", 8, "lower seats", 15],
  ["A music hall", "balcony seats", 9, "floor seats", 20],
];

const viablePlans = rotate(
  (i) => {
    const [name, jobX, rx, jobY, ry] = at(JOBS, i);
    const hours = 8 + ((i * 3) % 7);
    const x = 2 + (i % 3);
    const least = 1 + ((i * 2) % 4);
    const earn = Math.ceil((rx * x + ry * least - 1) / 5) * 5;
    const minY = Math.ceil((earn - rx * x) / ry);
    const ok = (a: number, b: number) => [a + b <= hours, rx * a + ry * b >= earn];
    const steps = Array.from({ length: hours + 1 }, (_, k) => k + 1);
    const cells = pairs(
      steps.filter((v) => v !== x),
      steps,
    );
    const find = (time: boolean, pay: boolean, from: number) => {
      const fits = cells.filter(([a, b]) => ok(a, b)[0] === time && ok(a, b)[1] === pay);
      return `(${at(fits, from).join(", ")})`;
    };
    const far = `(${hours}, ${1 + (i % 3)})`;
    return q(
      `${name} ${jobX} for $${rx} per hour and ${jobY} for $${ry} per hour. ${name} can work at most ${hours} hours in a week. The goal is at least $${earn} in a week. Let x be the hours of the first job. Let y be the hours of the second job.`,
      [
        [`Smallest whole number of hours y when x = ${x}`, minY],
        [`Greatest number of hours y when x = ${x}`, hours - x],
        choice(
          "Plan (x, y) that is possible",
          find(true, true, i * 17 + 5),
          find(true, false, i * 5 + 2),
          ...[find(false, true, i * 11 + 3), far].filter((t, k, all) => all.indexOf(t) === k),
        ),
      ],
      "Write one inequality for the hours and one inequality for the money. A possible plan must satisfy both.",
    );
  },
  (i) => {
    const [who, small, c1, large, c2] = at(STORE, i);
    const count = 8 + ((i * 5) % 9);
    const most = 3 + ((i * 2) % 5);
    const extra = i % 2 === 0 ? 0 : 1;
    const budget = c1 * count + (c2 - c1) * most + Math.min(extra, c2 - c1 - 1, c1 - 1);
    const x = count - most + 1 + (i % 2);
    return q(
      `${who} buys ${small} for $${c1} each and ${large} for $${c2} each. The order must have at least ${count} items. It can cost at most $${budget}. Let x be the number of ${small} and y be the number of ${large}.`,
      [
        [`Greatest number of ${large} in a possible order`, most],
        [`Number of ${small} that this order must have`, count - most],
        [
          `Greatest number of ${large} if the order has ${x} ${small}`,
          Math.floor((budget - c1 * x) / c2),
        ],
      ],
      `To buy the most ${large}, use exactly the smallest number of items. Then check the money.`,
    );
  },
  (i) => {
    const [who, first, p1, second, p2] = at(VENUES, i);
    const people = 300 + 50 * ((i * 3) % 8);
    const [fits, pays] = [i % 4 < 2, i % 2 === 0];
    const x = 100 + 10 * ((i * 7) % 9);
    const y = people - x + (fits ? -30 : 20);
    const income = p1 * x + p2 * y;
    const other = fits ? x : 50;
    const goal = Math.floor(income / 100) * 100 + (pays ? -100 : 200);
    const VERDICTS = [
      "The plan satisfies both limits",
      "The plan has too many people",
      "The plan earns too little money",
      "The plan has too many people and earns too little money",
    ];
    return q(
      `${who} has room for at most ${people} people. It sells ${first} for $${p1} and ${second} for $${p2}. It must earn at least ${money(goal)}. A manager plans to sell ${x} ${first} and ${y} ${second}.`,
      [
        ["Number of people in the plan", x + y],
        ["Money from the plan, in dollars", income],
        ["Result", VERDICTS[(fits ? 0 : 1) + (pays ? 0 : 2)], VERDICTS],
        [
          `Smallest number of ${second} that reaches the money goal with ${other} ${first}`,
          Math.ceil((goal - p1 * other) / p2),
        ],
      ],
      "Compare the number of people with the room limit. Compare the money with the goal. The number of tickets must be a whole number.",
    );
  },
  (i) => {
    const [place, unit] = at(
      [
        ["A factory", "lamps"],
        ["A bakery", "cakes"],
        ["A print shop", "posters"],
        ["A toy company", "puzzles"],
        ["A farm", "boxes of fruit"],
      ],
      i,
    );
    const low = 20 + 10 * (i % 5);
    const high = low + 40 + 10 * (i % 3);
    const rate = at([30, 12, 25, 8, 15, 40, 18], i);
    const n = low + 7 + (i % 6);
    const total = rate * (low + 11 + (i % 7)) + (rate >> 1);
    const state = (i * 3) % 4;
    const x = [low + 9, high + 5, low + 14, low + 10.5][state];
    const y = Math.ceil(rate * x) + (state === 2 ? -5 : 20);
    const VERDICTS = [
      "The plan is possible",
      "The number of workers is outside the limits",
      `The number of ${unit} is too small`,
      "The number of workers is not a whole number",
    ];
    return q(
      `${place} must have at least ${low} workers and at most ${high} workers on a shift. A shift must make at least ${rate} ${unit} per worker. Let x be the number of workers and y be the number of ${unit}.`,
      [
        [`Smallest possible y for x = ${n}`, rate * n],
        [`Greatest possible x for y = ${total}`, Math.min(high, Math.floor(total / rate))],
        [`Result for the plan (${x}, ${y})`, VERDICTS[state], VERDICTS],
      ],
      `Write the limits for x. Write y with x for the smallest production. Then think about the values that make sense for people.`,
    );
  },
);

// ---------- 254: area of a feasible region ----------

const regionArea = rotate(
  (i) => {
    const up = i % 2 === 0;
    const [m1, m2] = at(
      [
        [1, 1],
        [2, 1],
        [1, 2],
        [2, 2],
        [3, 1],
      ],
      i,
    );
    // The top is a multiple of m1 and m2 above the base.
    const h = m1 * m2 * (2 + (i % 3)) * (m1 * m2 === 4 ? 0.5 : 1);
    const peak: Point = [at([0, 1, -1, 2], i), at([5, 4, 6, 3, 7], i) * (up ? 1 : -1)];
    const base = peak[1] - (up ? h : -h);
    const s: Sym = up ? "≤" : "≥";
    const d = up ? 1 : -1;
    const width = h / m1 + h / m2;
    return q(
      `Graph the system y ${up ? "≥" : "≤"} ${num(base)}, ${slopeForm(d * m1, s, peak[1] - d * m1 * peak[0])} and ${slopeForm(-d * m2, s, peak[1] + d * m2 * peak[0])}. The solution region is a triangle. Find its area.`,
      [
        ["Length of the horizontal side, in units", width],
        ["Height of the triangle, in units", h],
        ["Area, in square units", (width * h) / 2],
      ],
      "Find the points where the lines cross. The horizontal side is the base of the triangle.",
    );
  },
  (i) => {
    const [x, y] = at(answers, i * 2 + 1);
    const m = at([1, 2, 3], i);
    const w = 2 + ((i * 3) % 5);
    const h = m * w;
    // Right triangle with the right angle at (x, y).
    return q(
      `The solution region of the system x ≥ ${num(x)}, y ≥ ${num(y)} and ${lin([m, "x"], [1, "y"])} ≤ ${num(m * x + y + h)} is a triangle. Graph the region. Find its corner points and its area.`,
      [
        [`x-coordinate of the corner on the right, where y = ${num(y)}`, x + w],
        [`y-coordinate of the corner at the top, where x = ${num(x)}`, y + h],
        ["Area, in square units", (w * h) / 2],
      ],
      "Put the value of x or y into the equation of the third line. The vertical side and the horizontal side meet at a right angle.",
    );
  },
  (i) => {
    const left = at([-2, 0, 1, -3, 2], i);
    const w = 2 + (i % 4);
    const m = at([1, 2, -1, 3, -2, 0.5], i);
    const start = m < 0 ? 3 - m * w : 3 + (i % 3);
    const bottom = at([-1, 0, 1, -2, 2, -3, 3], i);
    const x0 = m === 0.5 ? 2 * Math.round(left / 2) : left;
    const wide = m === 0.5 ? 4 : w;
    const b = bottom + start - m * x0;
    const right = start + m * wide;
    return q(
      `Graph the system x ≥ ${num(x0)}, x ≤ ${num(x0 + wide)}, y ≥ ${num(bottom)} and y ≤ ${m === 0.5 ? `(1/2)x${b ? ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}` : ""}` : line(m, b)}. The solution region has four sides. Two sides are vertical. Find the area.`,
      [
        [`Length of the side on x = ${num(x0)}, in units`, start],
        [`Length of the side on x = ${num(x0 + wide)}, in units`, right],
        ["Area, in square units", ((start + right) / 2) * wide],
      ],
      "The two vertical sides are parallel. Use the area of a trapezoid, or divide the region into a rectangle and a triangle.",
    );
  },
  (i) => {
    const m = at([1, -2, 2, -1, 3], i);
    const b = at([-3, 1, 0, 2, -5, 4, -1], i);
    const gap = 3 + ((i * 2) % 7);
    const x0 = at([-1, 0, 2, -4], i);
    const w = 2 + ((i * 3) % 5);
    return q(
      `Graph the system ${slopeForm(m, "≥", b)}, ${slopeForm(m, "≤", b + gap)}, x ≥ ${num(x0)} and x ≤ ${num(x0 + w)}. The solution region is a parallelogram. Find its area.`,
      [
        ["Length of each vertical side, in units", gap],
        ["Horizontal distance between the vertical sides, in units", w],
        ["Area, in square units", gap * w],
      ],
      "Use a vertical side as the base of the parallelogram. The height is perpendicular to this side.",
    );
  },
  (i) => {
    const m = at([1, 2], i);
    const h = 2 * (1 + (i % 3));
    const top = 1 + ((i * 2) % 5);
    const x = at([-4, 0, -2, 1, 3, -1, 2], i);
    const y = at([1, -2, 0, 3, -1], i);
    const run = h / m;
    const long = top + 2 * run;
    // Corners (x, y), (x + run, y + h), (x + run + top, y + h) and (x + long, y).
    return q(
      `Graph the system y ≥ ${num(y)}, y ≤ ${num(y + h)}, ${slopeForm(m, "≤", y - m * x)} and ${slopeForm(-m, "≤", y + m * (x + long))}. The solution region is a trapezoid. Find its area.`,
      [
        ["Length of the lower horizontal side, in units", long],
        ["Length of the upper horizontal side, in units", top],
        ["Area, in square units", ((long + top) / 2) * h],
      ],
      "Find the two points where each horizontal line meets the sloped lines. Then use the area of a trapezoid.",
    );
  },
);

// ---------- 255: graph a system ----------

const STYLES = [
  "Both lines are solid",
  "Only the first line is solid",
  "Only the second line is solid",
  "Both lines are dashed",
];
const styles = (s1: Sym, s2: Sym): Field => [
  "Boundary lines",
  STYLES[(isStrict(s1) ? 2 : 0) + (isStrict(s2) ? 1 : 0)],
  STYLES,
];
const REGIONS = [
  "Above both lines",
  "Below both lines",
  "Above the first line and below the second line",
  "Below the first line and above the second line",
];
const region = (s1: Sym, s2: Sym) =>
  REGIONS[isAbove(s1) ? (isAbove(s2) ? 0 : 2) : isAbove(s2) ? 3 : 1];
const signPairs = mixed(pairs(SYMBOLS, SYMBOLS), 5);

const crossingLines = (i: number) => {
  const [m1, m2] = at(
    [
      [1, -1],
      [2, -1],
      [-3, 1],
      [1, 3],
      [-2, 2],
      [-1, 1],
      [4, 1],
    ],
    i,
  );
  const p = at(answers, i * 3 + 4);
  const [s1, s2] = at(signPairs, i);
  return q(
    `Graph the system ${slopeForm(m1, s1, p[1] - m1 * p[0])} and ${slopeForm(m2, s2, p[1] - m2 * p[0])} on paper. Shade the common region.`,
    [
      ["x-coordinate of the point where the lines cross", p[0]],
      ["y-coordinate of the point where the lines cross", p[1]],
      styles(s1, s2),
      ["Position of the common region", region(s1, s2), REGIONS],
    ],
    "Start at each y-intercept and use the slope. Then find the side of each line that satisfies its inequality.",
  );
};

const graphSystem = rotate(
  crossingLines,
  (i) => {
    const vertical = i % 2 === 0;
    const m = at([1, 2, -1, -2, 3], i);
    const p = at(answers, i * 4 + 3);
    const [s1, s2] = at(signPairs, i + 6);
    const first = `${vertical ? "x" : "y"} ${s1} ${num(p[vertical ? 0 : 1])}`;
    const b = p[1] - m * p[0];
    const second = `${lin([1, "y"], [-m, "x"])} ${s2} ${num(b)}`;
    const names = vertical ? ["Right of", "Left of"] : ["Above", "Below"];
    const firstLine = vertical ? "vertical" : "horizontal";
    const text = (a: boolean, c: boolean) =>
      `${names[a ? 0 : 1]} the ${firstLine} line and ${c ? "above" : "below"} the sloped line`;
    return q(
      `Solve the system by graphing: ${first} and ${second}. Draw both boundary lines on paper. Shade the common region.`,
      [
        ["x-coordinate of the point where the lines cross", p[0]],
        ["y-coordinate of the point where the lines cross", p[1]],
        styles(s1, s2),
        [
          "Position of the common region",
          text(isAbove(s1), isAbove(s2)),
          [text(true, true), text(true, false), text(false, true), text(false, false)],
        ],
      ],
      "One inequality has only one variable. Its boundary is horizontal or vertical. Write the other inequality with y alone on the left side.",
    );
  },
  (i) => crossingLines(i + 12),
  (i) => {
    const p = at(answers, i * 2 + 1);
    const [a, b] = at(
      [
        [1, 2],
        [2, 3],
        [1, 1],
        [3, 2],
        [1, 4],
        [2, 5],
        [4, 3],
      ],
      i,
    );
    const [d, e] = at(
      [
        [1, -1],
        [2, -1],
        [3, -2],
        [1, -3],
        [2, -5],
      ],
      i,
    );
    const [s1, s2] = at(signPairs, i + 9);
    return q(
      `Graph the system ${lin([a, "x"], [b, "y"])} ${s1} ${num(a * p[0] + b * p[1])} and ${lin([d, "x"], [e, "y"])} ${s2} ${num(d * p[0] + e * p[1])} on paper. Shade the common region.`,
      [
        ["x-coordinate of the point where the lines cross", p[0]],
        ["y-coordinate of the point where the lines cross", p[1]],
        styles(s1, s2),
        ["Position of the common region", region(s1, flip(s2)), REGIONS],
      ],
      "Draw each boundary line. Read the point where the lines cross. Then use a test point for each inequality.",
    );
  },
  (i) => crossingLines(i + 24),
);

// ---------- 256: model constraints ----------

const WHOLE = "Whole numbers, 0 or greater";
const REAL = "All real numbers, 0 or greater";
const VALUES: Field["2"] = [WHOLE, REAL, "All integers", "All real numbers"];
const itemsToBuy: [who: string, x: string, cx: number, y: string, cy: number][] = [
  ["A team", "popcorn tins", 3, "peanut tins", 4],
  ["A school", "tablets", 120, "headphones", 25],
  ["A club", "shirts", 9, "hats", 6],
  ["A library", "novels", 14, "comics", 8],
  ["A garden group", "rose plants", 11, "bean plants", 2],
];
/** A comparison of two counts, the correct inequality and three wrong ones. */
const comparison = (type: number, i: number, x: string, y: string): [string, string[]] => {
  const k = 2 + (i % 3);
  const d = 5 * (1 + (i % 4));
  return (
    [
      [`at least as many ${x} as ${y}`, ["x ≥ y", "x ≤ y", "x > y", "y > x"]],
      [
        `at least ${k} times as many ${y} as ${x}`,
        [`y ≥ ${k}x`, `x ≥ ${k}y`, `y ≤ ${k}x`, `x ≤ ${k}y + ${k}`],
      ],
      [
        `at least ${d} more ${x} than ${y}`,
        [`x ≥ y + ${d}`, `y ≥ x + ${d}`, `x ≤ y + ${d}`, `x ≥ ${d}y`],
      ],
      [
        `at most ${k} times as many ${x} as ${y}`,
        [`x ≤ ${k}y`, `y ≤ ${k}x`, `x ≥ ${k}y`, `x ≤ y + ${k}`],
      ],
      [`fewer ${x} than ${y}`, ["x < y", "x > y", "x ≤ y", "x ≥ y"]],
    ] as [string, string[]][]
  )[type];
};
const options = (label: string, [correct, ...others]: string[]) =>
  choice(label, correct, ...others);

const modelConstraints = rotate(
  (i) => {
    const [who, x, cx, y, cy] = at(itemsToBuy, i);
    const count = 40 + 10 * ((i * 7) % 11);
    const total = Math.round((count * (cx + cy)) / 100) * 50;
    const [compare, rules] = comparison(i % 5, i, x, y);
    const [words, a, not] = at(
      [
        ["at most", "≤", "≥"],
        ["at least", "≥", "≤"],
        ["fewer than", "<", "≤"],
      ],
      i,
    );
    const cost = lin([cx, "x"], [cy, "y"]);
    return q(
      `${who} orders ${x} for $${cx} each and ${y} for $${cy} each. ${who.replace("A ", "The ")} can spend up to ${money(total)}. The order must have ${words} ${count} items. The order must have ${compare}. Let x be the number of ${x} and y be the number of ${y}. Write a system.`,
      [
        choice(
          "Money",
          `${cost} ≤ ${num(total)}`,
          `${cost} ≥ ${count}`,
          `${lin([cy, "x"], [cx, "y"])} ≥ ${num(total)}`,
          `${lin([cy, "x"], [cx, "y"])} ≤ ${count}`,
        ),
        choice(
          "Number of items",
          `x + y ${a} ${count}`,
          `x + y ${not} ${num(total)}`,
          `${cost} ${not} ${count}`,
          `${cost} ${a} ${num(total)}`,
        ),
        options("Comparison of the two items", rules),
        ["Values that x and y can have", WHOLE, VALUES],
      ],
      "Write one inequality for each limit. Test the comparison with an example, such as 10 of one item and 3 of the other item.",
    );
  },
  (i) => {
    const [name, jobX, rx, jobY, ry] = at(JOBS, i);
    const hours = 6 + ((i * 5) % 13);
    const earn = 20 * Math.round((hours * Math.min(rx, ry)) / 25);
    const n = 2 + (i % 3);
    const more = i % 2 === 0;
    const [plan, sign] = at(
      [
        ["works fewer than", "<"],
        ["works no more than", "≤"],
        ["wants to work at least", "≥"],
      ],
      i,
    );
    const [part, rule4] = at(
      [
        ["The second job takes at least", `y ≥ ${n}`],
        ["The first job takes at most", `x ≤ ${n}`],
        ["The first job takes at least", `x ≥ ${n}`],
        ["The second job takes at most", `y ≤ ${n}`],
      ],
      i * 3,
    );
    const pay = lin([rx, "x"], [ry, "y"]);
    return q(
      `${name} ${jobX} for $${rx} per hour and ${jobY} for $${ry} per hour. ${name} wants to earn ${more ? "at least" : "more than"} $${earn} each week. ${name} ${plan} ${hours} hours each week. ${part} ${n} hours. Let x be the hours of the first job. Let y be the hours of the second job.`,
      [
        choice(
          "Money",
          `${pay} ${more ? "≥" : ">"} ${earn}`,
          `${pay} ${more ? "<" : "≤"} ${earn}`,
          `${lin([ry, "x"], [rx, "y"])} ${more ? ">" : "≥"} ${earn}`,
          `${lin([ry, "x"], [rx, "y"])} ${more ? "≤" : "<"} ${earn}`,
        ),
        ["Total time", `x + y ${sign} ${hours}`, SYMBOLS.map((s) => `x + y ${s} ${hours}`)],
        ["Limit for one job", rule4, [`x ≥ ${n}`, `x ≤ ${n}`, `y ≥ ${n}`, `y ≤ ${n}`]],
        ["Values that x and y can have", REAL, VALUES],
      ],
      "Find the words that show the direction of each limit. Decide if the limit itself is possible. Time can be a part of an hour.",
    );
  },
  (i) => {
    const [place, unit] = at(
      [
        ["A factory", "lamps"],
        ["A bakery", "cakes"],
        ["A print shop", "posters"],
        ["A toy company", "puzzles"],
      ],
      i,
    );
    const low = 10 * (2 + (i % 7));
    const high = low + 10 * (3 + (i % 4));
    const rate = at([30, 12, 25, 8, 15], i);
    const [startOpen, endOpen] = at(
      [
        [false, false],
        [false, true],
        [true, false],
        [true, true],
      ],
      i * 3 + 1,
    );
    const range = (a: boolean, b: boolean) => `${low} ${a ? "<" : "≤"} x ${b ? "<" : "≤"} ${high}`;
    const [words, s] = at(
      [
        ["at least", "≥"],
        ["at most", "≤"],
        ["more than", ">"],
      ] as [string, Sym][],
      i,
    );
    const n = low + 5 + (i % 4);
    return q(
      `${place} has ${startOpen ? "more than" : "at least"} ${low} workers and ${endOpen ? "fewer than" : "no more than"} ${high} workers on a shift. A shift makes ${words} ${rate} ${unit} per worker. Let x be the number of workers and y be the number of ${unit}.`,
      [
        [
          "Number of workers",
          range(startOpen, endOpen),
          [range(false, false), range(false, true), range(true, false), range(true, true)],
        ],
        [
          "Production",
          `y ${s} ${rate}x`,
          [`y ≥ ${rate}x`, `y ≤ ${rate}x`, `y > ${rate}x`, `x ${s} ${rate}y`, `y ${s} x + ${rate}`],
        ],
        [
          `${isAbove(s) ? "Smallest" : "Greatest"} possible y for ${n} workers`,
          rate * n + (isStrict(s) ? 1 : 0),
        ],
      ],
      "First find the production for 10 workers. Use it to test the inequality for y. The number of products is a whole number.",
    );
  },
  (i) => {
    const [x, y] = at(
      [
        ["tables", "chairs"],
        ["shelves", "boxes"],
        ["desks", "lamps"],
        ["bags", "belts"],
      ],
      i,
    );
    const [a, b, c, d] = at(
      [
        [2, 3, 1, 2],
        [4, 1, 3, 2],
        [3, 2, 1, 5],
        [5, 2, 4, 3],
        [2, 4, 3, 1],
        [6, 5, 2, 3],
        [1, 3, 2, 5],
      ],
      i,
    );
    const [cut, finish] = [40 + 5 * (i % 6), 70 + 5 * (i % 5)];
    const [compare, rules] = comparison([1, 4, 0, 3][i % 4], i, x, y);
    const [m, n] = [2 + (i % 4), 3 + (i % 3)];
    const [cutting, finishing] = [lin([a, "x"], [c, "y"]), lin([b, "x"], [d, "y"])];
    const one = x === "shelves" ? "shelf" : x.slice(0, -1);
    const other = y === "boxes" ? "box" : y.slice(0, -1);
    const time = (h: number) => `${h} hour${h === 1 ? "" : "s"}`;
    return q(
      `A workshop makes x ${x} and y ${y} each week. One ${one} needs ${time(a)} of cutting and ${time(b)} of finishing. One ${other} needs ${time(c)} of cutting and ${time(d)} of finishing. Each week there are at most ${cut} hours of cutting and at most ${finish} hours of finishing. The workshop must make ${compare}.`,
      [
        choice(
          "Cutting",
          `${cutting} ≤ ${cut}`,
          `${cutting} ≥ ${finish}`,
          `${lin([a, "x"], [b, "y"])} ≥ ${cut}`,
          `${lin([a, "x"], [b, "y"])} ≤ ${finish}`,
        ),
        choice(
          "Finishing",
          `${finishing} ≤ ${finish}`,
          `${finishing} ≥ ${cut}`,
          `${lin([c, "x"], [d, "y"])} ≥ ${finish}`,
          `${lin([c, "x"], [d, "y"])} ≤ ${cut}`,
        ),
        options("Comparison of the two products", rules),
        [`Hours of cutting for ${m} ${x} and ${n} ${y}`, a * m + c * n],
      ],
      "Make a table with one row for each product. Put the cutting hours in one column. Put the finishing hours in the other column.",
    );
  },
);

// ---------- 257 and 258: write a system from a graph ----------

/** The y-intercept and one more grid point on y = mx + b. The slope can be a fraction. */
type Slope = [rise: number, run: number];
const SLOPES: Slope[] = [
  [1, 1],
  [2, 1],
  [-1, 1],
  [1, 2],
  [-2, 1],
  [3, 1],
  [-1, 2],
  [3, 2],
  [-3, 1],
  [2, 3],
];
const slopeValue = ([rise, run]: Slope) => rise / run;
const slopeText = ([rise, run]: Slope, b: number) => {
  if (run === 1) return line(rise, b);
  const tail = b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
  return `${rise < 0 ? "−" : ""}(${Math.abs(rise)}/${run})x${tail}`;
};
const through = (m: Slope, b: number, side: number) => {
  const other: Point = [side * m[1], b + side * m[0]];
  const start: Point = [0, b];
  return (side < 0 ? [other, start] : [start, other]).map(point).join(" and ");
};
const kind = (s: Sym) => (isStrict(s) ? "dashed" : "solid");
const symbol = (label: string, s: Sym): Field => [label, `y ${s}`, SYMBOLS.map((t) => `y ${t}`)];
const mField = (label: string, m: Slope): Field => [label, slopeValue(m)];

const writeSystem = rotate(
  (i) => {
    const m = at(SLOPES, i);
    const b = at([1, -2, 3, 0, -4, 2, -1], i);
    const [s1, s2] = at(signPairs, i + 1);
    const vertical = i % 3 === 0;
    const c = at([4, -3, 5, -2, 2], i) + (vertical ? 0 : b);
    const v = vertical ? "x" : "y";
    const side = vertical
      ? isAbove(s2)
        ? "to the right of"
        : "to the left of"
      : isAbove(s2)
        ? "above"
        : "below";
    return q(
      `A graph has two boundary lines. A ${kind(s1)} line goes through ${through(m, b, i % 2 ? 1 : -1)}. A ${kind(s2)} ${vertical ? "vertical" : "horizontal"} line goes through ${point(vertical ? [c, 0] : [0, c])}. The shaded region is ${isAbove(s1) ? "above" : "below"} the sloped line and ${side} the ${vertical ? "vertical" : "horizontal"} line. Write the system. ${FRACTION}`,
      [
        mField("Sloped line: slope m", m),
        ["Sloped line: y-intercept b", b],
        symbol("Sloped line: start of the inequality with mx + b", s1),
        [
          "Inequality for the other line",
          `${v} ${s2} ${num(c)}`,
          SYMBOLS.map((t) => `${v} ${t} ${num(c)}`),
        ],
      ],
      "Find the slope from the two points. Use ≤ or ≥ only for a solid line.",
    );
  },
  (i) => {
    const m = at(SLOPES, i * 3 + 1);
    const low = at([-3, 1, -5, 0, -2, 2], i);
    const gap = 2 + ((i * 3) % 7);
    const between = i % 2 === 0;
    const above = i % 4 === 1;
    const [t1, t2] = at(
      [
        [true, true],
        [true, false],
        [false, true],
        [false, false],
      ],
      i * 3 + Math.floor(i / 4),
    );
    const up = (open: boolean): Sym => (open ? ">" : "≥");
    const down = (open: boolean): Sym => (open ? "<" : "≤");
    const sLow = between || above ? up(t1) : down(t1);
    const sHigh = between || !above ? down(t2) : up(t2);
    const c = at([4, -3, 6, -5, 2, 7, -1], i);
    const s3 = at(SYMBOLS, i * 3 + 1);
    return q(
      `A graph has two parallel lines. The upper line is ${kind(sHigh)} and goes through ${through(m, low + gap, 1)}. The lower line is ${kind(sLow)} and goes through ${through(m, low, -1)}. A third line is vertical and ${kind(s3)}. It goes through ${point([c, 0])}. The shaded region is ${between ? "between the parallel lines" : `${above ? "above" : "below"} the two parallel lines`} and to the ${isAbove(s3) ? "right" : "left"} of the vertical line. Write one inequality for each line. ${FRACTION}`,
      [
        mField("Slope m of both lines", m),
        ["Upper line: y-intercept", low + gap],
        symbol("Upper line: start of the inequality with mx + b", sHigh),
        ["Lower line: y-intercept", low],
        symbol("Lower line: start of the inequality with mx + b", sLow),
        ["Vertical line", `x ${s3} ${num(c)}`, SYMBOLS.map((t) => `x ${t} ${num(c)}`)],
      ],
      "The y-intercept is the point with x = 0. For each line, decide if the shaded points have greater or smaller y-values.",
    );
  },
  (i) => {
    const m1 = at(SLOPES, i);
    const m2 = at(SLOPES, i + 2 + (i % 3));
    const b1 = at([0, 2, -1, 3, -2], i);
    const b2 = at([0, -3, 4, 1], i);
    const [s1, s2] = at(signPairs, i + 7);
    const inside = [
      ...mixed(pairs([-6, -4, -3, -1, 1, 2, 5, 6, 3], [-9, -6, -5, -2, -1, 1, 3, 4, 7, 10]), 7),
      ...pairs([-10, 10, -20, 20], [-30, -20, -15, -12, 12, 15, 20, 30]),
    ].find(
      ([x, y]) =>
        holds(y, isAbove(s1) ? ">" : "<", slopeValue(m1) * x + b1) &&
        holds(y, isAbove(s2) ? ">" : "<", slopeValue(m2) * x + b2),
    ) as Point;
    const s3 = at(SYMBOLS, i * 3 + 2);
    const c = inside[1] + (isAbove(s3) ? -2 : 2);
    const text = (a: Sym, b: Sym) => `First line: y ${a}. Second line: y ${b}`;
    const swap = (s: Sym): Sym => ({ "<": "≤", "≤": "<", ">": "≥", "≥": ">" })[s] as Sym;
    return q(
      `Two lines cross on a graph. The first line is ${kind(s1)} and goes through ${through(m1, b1, 1)}. The second line is ${kind(s2)} and goes through ${through(m2, b2, -1)}. A third line is horizontal and ${kind(s3)}. It goes through ${point([0, c])}. The region that contains ${point(inside)} is shaded. Write each inequality of the first two lines as y, a symbol and mx + b. ${FRACTION}`,
      [
        mField("First line: slope", m1),
        ["First line: y-intercept", b1],
        mField("Second line: slope", m2),
        ["Second line: y-intercept", b2],
        choice(
          "Symbols of the two inequalities",
          text(s1, s2),
          text(swap(s1), flip(s2)),
          text(flip(swap(s1)), swap(s2)),
          text(flip(s1), flip(swap(s2))),
        ),
        ["Horizontal line", `y ${s3} ${num(c)}`, SYMBOLS.map((t) => `y ${t} ${num(c)}`)],
      ],
      "Write the equation of each line first. Then put the shaded point into each equation and compare the two sides.",
    );
  },
  (i) => {
    const [x, y] = at(answers, i * 2);
    const [w, h] = at(
      [
        [4, 4],
        [2, 4],
        [3, 6],
        [4, 2],
        [5, 5],
        [2, 6],
        [6, 3],
      ],
      i,
    );
    const [right, up] = [i % 2 === 0, i % 4 < 2];
    const [cx, cy] = [x + (right ? w : -w), y + (up ? h : -h)];
    const m = (cy - y) / (x - cx);
    const b = cy - m * x;
    const open = (i + Math.floor(i / 4)) % 4;
    const sx: Sym = right ? (open === 1 ? ">" : "≥") : open === 1 ? "<" : "≤";
    const sy: Sym = up ? (open === 2 ? ">" : "≥") : open === 2 ? "<" : "≤";
    const sides = [
      "All three sides are solid",
      "The vertical side is dashed. The other sides are solid",
      "The horizontal side is dashed. The other sides are solid",
      "The sloped side is dashed. The other sides are solid",
    ][open];
    const top: Sym = open === 3 ? "<" : "≤";
    return q(
      `A graph shows a shaded triangle with corners ${point([x, y])}, ${point([cx, y])} and ${point([x, cy])}. ${sides}. Write one inequality for each side. ${FRACTION}`,
      [
        ["Vertical side", `x ${sx} ${num(x)}`, SYMBOLS.map((t) => `x ${t} ${num(x)}`)],
        ["Horizontal side", `y ${sy} ${num(y)}`, SYMBOLS.map((t) => `y ${t} ${num(y)}`)],
        ["Sloped side: slope m", m],
        ["Sloped side: y-intercept b", b],
        symbol("Sloped side: start of the inequality with mx + b", up ? top : flip(top)),
      ],
      "Two corners give each side. The shaded points are on the inner side of each line.",
    );
  },
);

const FAILS = [
  "Both inequalities are true",
  "Only the first inequality is true",
  "Only the second inequality is true",
  "Both inequalities are false",
];
/** Writes both inequalities from the lines and tests one point. */
const writeAndTest = (
  shape: string,
  lines: { m: Slope; b: number; s: Sym }[],
  p: Point,
): Question => {
  const value = lines.map(({ m, b }) => (m[0] * p[0]) / m[1] + b);
  const true_ = lines.map(({ s }, k) => holds(p[1], s, value[k]));
  const swap = (s: Sym): Sym => ({ "<": "≤", "≤": "<", ">": "≥", "≥": ">" })[s] as Sym;
  const inequality = (k: number) => {
    const { m, b, s } = lines[k];
    // Each part of the correct option is also in one wrong option. A horizontal line keeps its slope.
    const other: Slope = m[0] === 0 ? m : [-m[0], m[1]];
    return choice(
      `${k ? "Second" : "First"} inequality`,
      `y ${s} ${slopeText(m, b)}`,
      `y ${m[0] === 0 ? flip(s) : flip(swap(s))} ${slopeText(m, b)}`,
      `y ${swap(s)} ${slopeText(other, b)}`,
      `y ${m[0] === 0 ? flip(swap(s)) : flip(s)} ${slopeText(other, b)}`,
    );
  };
  return q(
    `${shape} Write the system of inequalities. Then test the point ${point(p)}. Do not use the graph for the test.`,
    [
      inequality(0),
      inequality(1),
      [`Right side of the first inequality at x = ${num(p[0])}`, value[0]],
      [`Right side of the second inequality at x = ${num(p[0])}`, value[1]],
      ["Result of the test", FAILS[(true_[0] ? 0 : 2) + (true_[1] ? 0 : 1)], FAILS],
    ],
    "Find the slope and the y-intercept of each line. A solid line includes its points. For the test, put both coordinates into each inequality.",
  );
};
/** A point with x = px that makes the two inequalities true or false as wanted, if possible. */
const testFor = (lines: { m: Slope; b: number; s: Sym }[], wanted: number, i: number): Point => {
  const grid = pairs(
    [2, 4, -2, 6, -4, 1.5, 3, -6],
    [1, 3, -1, 5, -3, 0, 2, 7, -5, -8, 10, 14, -13],
  );
  const state = ([x, y]: Point) => {
    const [a, b] = lines.map(({ m, b: c, s }) => holds(y, s, (m[0] * x) / m[1] + c));
    return (a ? 0 : 2) + (b ? 0 : 1);
  };
  const neat = grid.filter(([x]) =>
    lines.every(({ m }) => Number.isInteger((m[0] * x * 4) / m[1])),
  );
  const start = (i * 13) % neat.length;
  const turned = neat.map((_, k) => at(neat, start + k));
  return turned.find((p) => state(p) === wanted) ?? turned[0];
};

const writeThenTest = rotate(
  (i) => {
    const m = at(SLOPES, i * 7);
    const low = at([-3, 0, -5, 1, -2], i);
    const gap = 3 + ((i * 2) % 5);
    const lines = [
      { m, b: low + gap, s: at(["≤", "<"] as Sym[], i) },
      { m, b: low, s: at(["≥", "≥", ">", ">"] as Sym[], i) },
    ];
    return writeAndTest(
      `The first line is ${kind(lines[0].s)} and goes through ${through(m, low + gap, -1)}. The second line is ${kind(lines[1].s)} and goes through ${through(m, low, 1)}. The strip between the parallel lines is shaded.`,
      lines,
      testFor(lines, i % 3, i),
    );
  },
  (i) => {
    const m = at(SLOPES, i * 3 + 2);
    const b = at([1, -2, 4, 0, 3, -1, 2], i);
    const [s1, s2] = at(signPairs, i + 2);
    const c = b + at([2, -3, 1, 0, -4, 3], i);
    const lines = [
      { m, b, s: s1 },
      { m: [0, 1] as Slope, b: c, s: s2 },
    ];
    return writeAndTest(
      `The first line is ${kind(s1)} and goes through ${through(m, b, i % 2 ? 1 : -1)}. The region ${isAbove(s1) ? "above" : "below"} it is shaded. The second line is ${kind(s2)} and horizontal through ${point([0, c])}. The region ${isAbove(s2) ? "above" : "below"} it is shaded.`,
      lines,
      testFor(lines, i % 4, i),
    );
  },
  (i) => {
    const [m1, m2] = [at(SLOPES, i * 9 + 4), at(SLOPES, i * 9 + 7)];
    const [b1, b2] = [at([2, -1, 0, 3, -4], i), at([-2, 1, 5, -3], i)];
    const [s1, s2] = at(signPairs, i + 11);
    const lines = [
      { m: m1, b: b1, s: s1 },
      { m: m2, b: b2, s: s2 },
    ];
    return writeAndTest(
      `Two lines cross. The first line is ${kind(s1)} and goes through ${through(m1, b1, 1)}. The second line is ${kind(s2)} and goes through ${through(m2, b2, 1)}. The shaded region is ${region(s1, s2).toLowerCase()}.`,
      lines,
      testFor(lines, (i + 1) % 4, i + 5),
    );
  },
);

// ---------- 259: growth or decay ----------

const FACTORS = [0.95, 1.2, 0.5, 1.05, 0.8, 1.5, 0.9, 1.1, 0.75, 2, 0.6, 1.25, 0.85];
const ORIGINS: [string, string][] = [
  ["the value of an investment in dollars", "years"],
  ["the number of fish in a lake", "years"],
  ["the mass of a sample in grams", "hours"],
  ["the number of members of a website", "months"],
  ["the value of a car in dollars", "years"],
  ["the number of cells in a dish", "hours"],
];
const power = (b: number | string, x = "x") => `(${b})^${x}`;
const DIRECTIONS = [
  "It decreases, because the factor is between 0 and 1",
  "It decreases, because the factor is less than the initial value",
  "It increases, because the factor is greater than 0",
  "It increases, because the factor is greater than 1",
  "It increases, because the initial value is greater than 1",
];
const explain = (up: boolean): Field => [
  "Direction and reason",
  DIRECTIONS[up ? 3 : 0],
  DIRECTIONS,
];

const growthOrDecay = rotate(
  (i) => {
    const b = at(FACTORS, i);
    const a = at([2400, 800, 4000, 1200, 2000, 3600, 1600], i);
    const [thing, time] = at(ORIGINS, i);
    return q(
      `The function y = ${a}${power(b)} models ${thing} after x ${time}. Calculate y for x = 1 and x = 2. Then explain the direction of change.`,
      [["y for x = 1", round(a * b, 6)], ["y for x = 2", round(a * b * b, 6)], explain(b > 1)],
      "Multiply the initial value by the factor. Then multiply the result by the factor again. Compare the values.",
    );
  },
  (i) => {
    const grow = [
      ["5^x", 5],
      ["(4/3)^x", 4 / 3],
      ["1.05^x", 1.05],
      ["(9/5)^x", 1.8],
      ["2.5^x", 2.5],
      ["(7/6)^x", 7 / 6],
      ["1.008^x", 1.008],
    ] as [string, number][];
    const decay = [
      ["(2/7)^x", 2 / 7],
      ["0.85^x", 0.85],
      ["(5/8)^x", 5 / 8],
      ["0.3^x", 0.3],
      ["(9/10)^x", 0.9],
      ["0.992^x", 0.992],
      ["(1/4)^x", 0.25],
    ] as [string, number][];
    const count = 1 + ((i * 3) % 4);
    const chosen = [0, 1, 2, 3, 4].map((k) => (k < count ? at(grow, i + k) : at(decay, i * 2 + k)));
    const order = chosen.map((_, k) => at(chosen, k * 2 + i));
    const largest = order.reduce((p, r) => (r[1] > p[1] ? r : p));
    const downs = order.filter(([, b]) => b < 1);
    const fastest = downs.reduce((p, r) => (r[1] < p[1] ? r : p));
    const texts = order.map(([t]) => t);
    const [tested, base] = at(order, i);
    return q(
      `Look at the functions y = ${texts.join(", y = ")}. Decide if each function is exponential growth or exponential decay. Then compare the factors. You can enter a fraction such as 3/4.`,
      [
        ["Number of growth functions", count],
        ["Growth function that increases by the greatest factor", largest[0], texts],
        [
          "Decay function that keeps the smallest part of its value in each step",
          fastest[0],
          texts,
        ],
        [`Exact value of y = ${tested} for x = 2`, base * base],
      ],
      "Compare each base with 1. For decay, find the base that leaves the smallest part after each step.",
    );
  },
  (i) => {
    const [b1, b2] = [at(FACTORS, i * 2), at(FACTORS, i * 2 + 1 + (i % 3))];
    const [a1, a2] = [at([500, 200, 1000, 400], i), at([900, 300, 600, 1200, 700], i)];
    const [thing, time] = at(ORIGINS, i + 1);
    const text = b1 > 1 ? (b2 > 1 ? 0 : 1) : b2 > 1 ? 2 : 3;
    const ways = [
      "Both quantities increase",
      "A increases and B decreases",
      "A decreases and B increases",
      "Both quantities decrease",
    ];
    return q(
      `Two functions model ${thing} in two places after x ${time}. Place A: y = ${a1}${power(b1)}. Place B: y = ${a2}${power(b2)}. Find each change in the first step, from x = 0 to x = 1. An increase is positive. A decrease is negative.`,
      [
        ["Change of A from x = 0 to x = 1", round(a1 * b1 - a1, 6)],
        ["Change of B from x = 0 to x = 1", round(a2 * b2 - a2, 6)],
        ["Direction for all x", ways[text], ways],
      ],
      "Find y for x = 0 and for x = 1. Subtract the first value from the second value. Then compare the factor with 1.",
    );
  },
  (i) => {
    const up = i % 2 === 0;
    const step = at([8, 5, 3, 12, 20, 6, 4], i);
    const base = up ? at([2, 3], i / 2) : 0;
    const part = at([2, 3, 4], (i - 1) / 2);
    const a = up ? at([50, 20, 15, 40, 100], i) : part * part * at([5, 8, 3, 10, 6], i);
    const factor = up ? String(base) : `1/${part}`;
    const f = up ? base : 1 / part;
    const [thing, time] = at(ORIGINS, i + 2);
    return q(
      `The function y = ${a}(${factor})^(x/${step}) models ${thing} after x ${time}. Find y after ${step} and after ${2 * step} ${time}. Then explain the direction of change.`,
      [
        [`y for x = ${step}`, round(a * f, 6)],
        [`y for x = ${2 * step}`, round(a * f * f, 6)],
        explain(up),
      ],
      `Calculate the exponent first. For x = ${step}, divide ${step} by ${step}.`,
    );
  },
  (i) => {
    const up = i % 2 === 1;
    const r = at([0.12, 0.04, 0.3, 0.15, 0.08, 0.25, 0.4, 0.02, 0.35, 0.1, 0.05], i);
    const a = at([300, 1500, 700, 2500, 400], i);
    const [thing, time] = at(ORIGINS, i + 4);
    return q(
      `The function A(t) = ${a}(1 ${up ? "+" : "−"} ${r})^t models ${thing} after t ${time}. Write the factor as one number. Then find A(1) and explain the direction of change.`,
      [
        ["Factor as one number", round(up ? 1 + r : 1 - r, 6)],
        ["A(1)", round(a * (up ? 1 + r : 1 - r), 6)],
        explain(up),
      ],
      "Do the operation in the parentheses first. Compare the result with 1.",
    );
  },
);

// ---------- 260: context domain and range ----------

const EXPAND: [string, string][] = [
  ["the waste of a town, in tons, after x days", "days"],
  ["the mass of bacteria, in milligrams, after x hours", "hours"],
  ["the value of a painting, in dollars, x years after its sale", "years"],
  ["the area of a plant in a lake, in square meters, after x weeks", "weeks"],
];
const SHRINK: [string, string][] = [
  ["the iodine that is left, in milligrams, after x days", "days"],
  ["the medicine in the blood, in milligrams, x hours after the dose", "hours"],
  ["the value of a machine, in dollars, x years after its purchase", "years"],
  ["the light in water, in units, at a depth of x meters", "meters"],
];
const BASE_UP = [2, 3, 1.5, 4];
const domains = (correct: string, low: number, high: number) =>
  choice(
    "Relevant domain",
    correct,
    ...[
      `x ≥ ${low}`,
      "All real numbers",
      `x ≤ ${high}`,
      `${low} ≤ x ≤ ${high}`,
      `${low} < x < ${high}`,
    ]
      .filter((t) => t !== correct)
      .slice(0, 3),
  );

const contextDomain = rotate(
  (i) => {
    const grow = i % 2 === 0;
    const [thing, time] = at(grow ? EXPAND : SHRINK, i >> 1);
    const step = at([4, 5, 8, 10, 3], i);
    const n = 2 + (i % 2);
    const base = at([2, 3, 2, 4], i >> 1);
    const start = grow ? at([1000, 60, 250], i >> 1) : base ** n * at([5, 3, 10], i >> 1);
    const factor = grow ? String(base) : `1/${base}`;
    const good = grow ? `y ≥ ${start}` : `0 < y ≤ ${start}`;
    return q(
      `The function y = ${start}(${factor})^(x/${step}) gives ${thing}. The model starts at x = 0 and has no last value of x. Find the domain and range that make sense for the situation.`,
      [
        domains("x ≥ 0", 0, start),
        [
          "Relevant range",
          good,
          [`y ≥ ${start}`, `0 < y ≤ ${start}`, "y > 0", `0 ≤ y ≤ ${start}`, "All real numbers"],
        ],
        [`y for x = ${n * step}`, round(start * (grow ? base ** n : 1 / base ** n), 6)],
      ],
      `The number of ${time} starts at 0. Find y at the start. Then decide if y goes up or down, and if it can become 0.`,
    );
  },
  (i) => {
    const grow = i % 2 === 1;
    const [thing, time] = at(grow ? EXPAND : SHRINK, (i >> 1) + 1);
    const first = i % 3 === 0 ? 0 : 1 + (i % 2);
    const last = first + 2 + (i % 2);
    const base = grow ? at(BASE_UP, i >> 1) : at([0.5, 0.8, 0.9, 0.6], i >> 1);
    const start = at([400, 1000, 200, 800, 2000], i);
    const f = (x: number) => round(start * base ** x, 6);
    const [low, high] = grow ? [f(first), f(last)] : [f(last), f(first)];
    return q(
      `The function y = ${start}${power(base)} gives ${thing}. The model is correct only from ${first === 0 ? "the start" : `x = ${first}`} until x = ${last}. Find the relevant domain and the smallest and greatest output.`,
      [
        domains(`${first} ≤ x ≤ ${last}`, first, last),
        ["Smallest y in the relevant range", low],
        ["Greatest y in the relevant range", high],
      ],
      `The limits of the domain are numbers of ${time}. Find y at the two ends. Compare the base with 1.`,
    );
  },
  (i) => {
    const b = at([2, 3, 2, 2, 3], i);
    const n = b === 3 ? 2 + (i % 3) : 3 + ((i * 2) % 5);
    const teams = b ** n;
    const stay = b === 2 ? "one half" : "one third";
    const whole = i % 2 === 0;
    const powers = `Powers of ${b} from 1 to ${teams}`;
    const [who, place] = at(
      whole
        ? [
            ["teams", "A tournament"],
            ["players", "A chess event"],
            ["songs", "A music contest"],
          ]
        : [
            ["units of pressure", "A gas tank"],
            ["milligrams of a chemical", "A water sample"],
            ["units of charge", "A small battery"],
          ],
      i >> 1,
    );
    return q(
      whole
        ? `${place} starts with ${teams} ${who}. After each round, ${stay} of the ${who} stay. The event stops when 1 stays. The function y = ${teams}(1/${b})^x gives the number of ${who} after x rounds. Find the domain and range for this situation.`
        : `${place} starts with ${teams} ${who}. The amount changes all the time. After each hour, ${stay} is left. The measurement stops when 1 unit is left. The function y = ${teams}(1/${b})^x gives the amount after x hours. Find the domain and range for this situation.`,
      [
        ["Greatest x in the domain", n],
        [
          "Values of x that make sense",
          `${whole ? "Whole" : "All real"} numbers from 0 to ${n}`,
          [
            `Whole numbers from 0 to ${n}`,
            `All real numbers from 0 to ${n}`,
            `Whole numbers from 1 to ${teams}`,
            "All real numbers",
          ],
        ],
        [
          "Relevant range",
          whole ? powers : `All real numbers from 1 to ${teams}`,
          [powers, `All real numbers from 1 to ${teams}`, `All real numbers from 0 to ${teams}`],
        ],
      ],
      `Divide by ${b} for each step until 1 is left. Then decide if a part of a step makes sense.`,
    );
  },
  (i) => {
    const a = at([1, 2, 5, 3, 4, 10, 6], i);
    const b = at([2, 3, 2, 4, 2], i);
    const n = 3 + ((i >> 1) % 3);
    const [text, event] = at(
      [
        [
          `A machine starts with ${a} sheet${a === 1 ? "" : "s"} of paper. Each cut makes ${b} sheets from each sheet`,
          "cuts",
        ],
        [
          `At the start, ${a} ${a === 1 ? "person knows" : "people know"} a message. After each round, the number of people who know it is ${b} times the number before`,
          "rounds",
        ],
        [
          `A computer starts with ${a} file${a === 1 ? "" : "s"}. Each step makes the number of files ${b} times the number before`,
          "steps",
        ],
      ],
      i,
    );
    const list = Array.from({ length: n + 1 }, (_, k) => a * b ** k);
    const show = (l: number[]) => `{${l.join(", ")}}`;
    return q(
      `${text}. The function y = ${a === 1 ? "" : a}${a === 1 ? `${b}^x` : power(b)} gives the total number after x ${event}. The process stops after ${n} ${event}. Only complete ${event} count.`,
      [
        ["Greatest y in the relevant range", list[n]],
        choice(
          "Relevant range",
          show(list),
          show(list.slice(1)),
          `${list[0]} ≤ y ≤ ${list[n]}`,
          show(list.map((_, k) => a + k * b)),
        ),
        choice(
          "Relevant domain",
          show(list.map((_, k) => k)),
          show(list.slice(1).map((_, k) => k + 1)),
          `0 ≤ x ≤ ${n}`,
          "All whole numbers",
        ),
      ],
      `Make a table that starts at x = 0, before the ${event}. Decide if x can be a number that is not whole.`,
    );
  },
);

// ---------- 261 and 262: range and asymptote ----------

const rule = (a: number, b: string, k: number) => {
  const front =
    a === 1
      ? `${b}^x`
      : a === -1
        ? `−${b.includes(".") ? `(${b})` : b}^x`
        : `${num(a)}(${b.replace(/[()]/g, "")})^x`;
  return `${front}${k === 0 ? "" : ` ${k < 0 ? "−" : "+"} ${Math.abs(k)}`}`;
};
const BASES: [string, number][] = [
  ["4", 4],
  ["(1/2)", 1 / 2],
  ["3", 3],
  ["(1/3)", 1 / 3],
  ["2", 2],
  ["(1/4)", 1 / 4],
  ["5", 5],
  ["0.8", 0.8],
  ["1.5", 1.5],
];
const STARTS = [1, -3, 2, -1, 5, -4, 3, -2];
const SHIFTS = [3, -5, 6, 0, -2, 4, -7, 1, -1, 8, -4];
const domainRange = (a: number, k: number, wrong = a + k): Field => {
  const [good, bad] = a > 0 ? [">", "<"] : ["<", ">"];
  const all = "Domain: all real numbers. Range:";
  const options = [
    `${all} y ${good} ${num(k)}`,
    `${all} y ${bad} ${num(k)}`,
    `${all} y ${good} ${num(wrong)}`,
    `${all} y ${bad} ${num(wrong)}`,
    `Domain: x > ${num(k)}. Range: all real numbers`,
  ];
  // The correct option must not always have the same position.
  const turn = Math.abs(a + 2 * k);
  return ["Domain and range", options[0], options.map((_, n) => at(options, n + turn))];
};
const curve = (a: number, grow: boolean, k: number, wide = 1.1) => {
  const f = (x: number) => a * 2 ** (grow ? x : -x) + k;
  const [d, e] = grow ? [-4, wide] : [-wide, 4];
  return {
    kind: "curve" as const,
    points: samples(d, e, 51, f),
    // Four points from left to right. The text does not say where the curve becomes flat.
    description: `An exponential curve through ${(grow ? [-4, -2, 0, 1] : [-1, 0, 2, 4])
      .map((x) => point([x, f(x)]))
      .join(", ")}. It continues in both directions.`,
  };
};

const rangeOf = rotate(
  (i) => {
    const [b] = at(BASES, i);
    const a = at(STARTS, i);
    const k = at(SHIFTS, i);
    const s = at([-6, 0, 2, 5], i);
    const list = [k, k + a, k - 2, s * 2 + 1, k + 9, -k - 3].filter(
      (v, n, all) => all.indexOf(v) === n,
    );
    const order = list.map((_, n) => at(list, n + i));
    return q(
      `State the domain and range of y = ${rule(a, b, k)}. Then use the range to test the numbers ${order.map(num).join(", ")}.`,
      [
        domainRange(a, k),
        [
          "How many of these numbers are outputs of the function?",
          order.filter((v) => (a > 0 ? v > k : v < k)).length,
        ],
      ],
      "Each power is positive for all x. Look at the sign of its coefficient. Then add the constant.",
    );
  },
  (i) => {
    const a = at([-2, 4, -1, 2, -4, 1], i);
    const k = at([-3, 2, 0, 5, -1, 3, -4], i);
    const grow = i % 4 < 2;
    return q(
      "Use the graph of this exponential function. Both ends of the curve continue. State the domain and range.",
      [["Height that the curve approaches but does not reach", k], domainRange(a, k)],
      "Look at the part where the curve becomes flat. Then decide if the curve is above or below this height.",
      curve(a, grow, k),
    );
  },
  (i) => {
    const [b] = at(BASES, i * 2 + 1);
    const a = at(STARTS, i * 3 + 1);
    const k = at(SHIFTS, i * 2 + 2);
    return q(
      `The range of the function y = a(${b.replace(/[()]/g, "")})^x + k is y ${a > 0 ? ">" : "<"} ${num(k)}. Use the range to find k and the sign of a. Then find the integer in the range that is closest to ${num(k)}.`,
      [
        ["k", k],
        choice("Sign of a", a > 0 ? "Positive" : "Negative", a > 0 ? "Negative" : "Positive"),
        [`Integer in the range that is closest to ${num(k)}`, a > 0 ? k + 1 : k - 1],
      ],
      "The graph gets close to its asymptote but does not reach it. The sign of a shows if the graph is above or below the asymptote.",
    );
  },
  (i) => {
    const [[b1], [b2]] = [at(BASES, i + 2), at(BASES, i + 6)];
    const [k1, k2] = [at(SHIFTS, i + 1), at(SHIFTS, i * 3 + 5)];
    const [a1, a2] = [at([2, 1, 6, 3], i), at([-2, -5, -1], i)];
    const swap = i % 2 === 1;
    const [f, g] = swap
      ? [rule(a2, b2, k2), rule(a1, b1, k1)]
      : [rule(a1, b1, k1), rule(a2, b2, k2)];
    const [down, up] = swap ? ["f", "g"] : ["g", "f"];
    return q(
      `Let f(x) = ${f} and g(x) = ${g}. Find the range of each function. Then answer the questions about integers.`,
      [
        [`Greatest integer that is an output of ${down}`, k2 - 1],
        [`Greatest integer that is not an output of ${up}`, k1],
        swap ? domainRange(a2, k2) : domainRange(a1, k1),
      ].map((field, n) => (n === 2 ? [`${field[0]} of f`, field[1], field[2]] : field)) as Field[],
      "Find the asymptote of each graph. The function does not reach this height. Then decide if the outputs are above or below it.",
    );
  },
);

const SIDES = ["On the left, as x decreases", "On the right, as x increases", "On both sides"];

const asymptotes = rotate(
  (i) => {
    const [b, value] = at(BASES, i);
    const a = at(STARTS, i * 3);
    const k = at(SHIFTS, i * 4 + 1);
    const c = Math.abs(a);
    const constantFirst = i % 3 === 1 && k !== 0;
    const base = b.replace(/[()]/g, "");
    const text = constantFirst
      ? `${num(k)} ${a < 0 ? "−" : "+"} ${c === 1 ? `${b}^x` : `${c}(${base})^x`}`
      : rule(a, b, k);
    const wrong = [`x = ${num(k)}`, `y = ${num(a + k)}`, `y = ${num(k === 0 ? a * 2 : -k)}`];
    return q(
      `Find the horizontal asymptote of the graph of y = ${text}. Then find the vertical distance from the y-intercept to the asymptote.`,
      [
        choice("Equation of the asymptote", `y = ${num(k)}`, ...wrong),
        ["Vertical distance from the y-intercept to the asymptote", c],
        ["Side where the graph approaches the asymptote", SIDES[value > 1 ? 0 : 1], SIDES],
      ],
      "Think about very large and very small values of x. The power gets close to 0 on one side. See what is left.",
    );
  },
  (i) => {
    const [[b1, v1], [b2, v2]] = [at(BASES, i + 3), at(BASES, i * 2 + 4)];
    const [a1, a2] = [at(STARTS, i * 3 + 2), at(STARTS, i + Math.floor(i / 4) + 1)];
    const k1 = at(SHIFTS, i * 3 + 2);
    const k2 = at(SHIFTS, i * 3 + 6 + (i % 3));
    const ways = ["Only f", "Only g", "Both f and g", "Neither f nor g"];
    const which = (one: boolean, two: boolean) => ways[one ? (two ? 2 : 0) : two ? 1 : 3];
    return q(
      `Compare the graphs of f(x) = ${rule(a1, b1, k1)} and g(x) = ${rule(a2, b2, k2)}. Find the horizontal asymptote of each graph. Then compare each graph with its asymptote.`,
      [
        ["Asymptote of f: y =", k1],
        ["Asymptote of g: y =", k2],
        ["Graphs that are above their asymptote", which(a1 > 0, a2 > 0), ways],
        ["Graphs that approach their asymptote on the right", which(v1 < 1, v2 < 1), ways],
        ["Vertical distance from the y-intercept of f to the asymptote of f", Math.abs(a1)],
      ],
      "The power gets close to 0 on one side of the graph. See what is left there. Then use the sign of the coefficient.",
    );
  },
  (i) => {
    const a = at([2, -1, 4, 1, -4, -2], i);
    const k = at([-2, 4, 0, 3, -5, 1, -1], i);
    const grow = i % 2 === 1;
    return q(
      "Use the graph of this exponential function. Find the horizontal asymptote. Then find how far the y-intercept is from it.",
      [
        ["Asymptote: y =", k],
        ["Vertical distance from the y-intercept to the asymptote", Math.abs(a)],
        ["Side where the graph approaches the asymptote", SIDES[grow ? 0 : 1], SIDES],
      ],
      "Follow the curve to the side where it becomes flat. Read the height that it gets close to. Find the y-intercept at x = 0.",
      curve(a, grow, k),
    );
  },
  (i) => {
    const [b, value] = at(BASES, i * 4 + 2);
    const a = at(STARTS, i + 1);
    const k = at(SHIFTS, i * 5 + 6);
    const move = at([4, -3, 2, -6, 5], i);
    return q(
      `The graph of y = ${rule(a, b, 0)} + k has the asymptote y = ${num(k)}. Find k and the y-intercept. Then change the constant from k to k ${move < 0 ? "−" : "+"} ${Math.abs(move)}. Find the new asymptote.`,
      [
        ["y-coordinate of the first y-intercept", a + k],
        ["New asymptote: y =", k + move],
        ["y-coordinate of the new y-intercept", a + k + move],
        ["Side where the graph approaches the asymptote", SIDES[value > 1 ? 0 : 1], SIDES],
      ],
      "The power gets close to 0, so only the constant is left at the flat end. At x = 0, the power is 1.",
    );
  },
);

// ---------- 265: graph an exponential function ----------

const SHAPES = [
  "It rises and becomes steeper",
  "It rises and becomes flatter",
  "It falls and becomes steeper",
  "It falls and becomes flatter",
];
const shape = (a: number, b: number): Field => [
  "Shape of the graph from left to right",
  SHAPES[(a > 0 === b > 1 ? 0 : 2) + (b > 1 ? 0 : 1)],
  SHAPES,
];
/** [text of the base, value of the base]. */
const GROW: [string, number][] = [
  ["2", 2],
  ["3", 3],
  ["4", 4],
  ["1.5", 1.5],
  ["10", 10],
  ["(5/2)", 2.5],
];
const DROP: [string, number, number][] = [
  ["(1/2)", 1, 2],
  ["(1/6)", 1, 6],
  ["(1/3)", 1, 3],
  ["(2/5)", 2, 5],
  ["(1/4)", 1, 4],
];
/** The first question type: heights at chosen inputs, the asymptote and the shape. */
const keyPoints = (
  text: string,
  f: (x: number) => number,
  xs: number[],
  k: number,
  form: Field,
): Question =>
  q(
    `Graph the function y = ${text} on paper. Make a table of points. Draw the asymptote. Then draw a smooth curve through the points. If a height is not a whole number, enter a fraction such as 7/3 or an exact decimal.`,
    [
      ...xs.map((x): Field => [`Height of the graph at x = ${num(x)}`, f(x)]),
      ["Asymptote: y =", k],
      form,
    ],
    "Put each x into the exponent and calculate the power first. A negative exponent gives a power of the reciprocal of the base. Then use the sequence of the heights to find the shape.",
  );

/** Heights, asymptote and shape for growth (up) or for decay. */
const graphExponential =
  (up: boolean) =>
  (seed: number): Question => {
    const i = seed >> 1;
    if (seed % 2 === 0) {
      const [b, top, bottom] = up
        ? ([at(GROW, i)[0], at(GROW, i)[1], 1] as const)
        : ([at(DROP, i)[0], at(DROP, i)[1], at(DROP, i)[2]] as const);
      const a = up ? at([1, 2, 3, 6, 5], i) : at([2, 1, 4, 3, 5, 6, 10], i);
      const k = up ? at([3, 0, -2, 0, 4, -5, 1], i) : at([0, 1, 0, -3, 2, -1], i);
      return keyPoints(
        rule(a, b, k),
        (x) => (x < 0 ? (a * bottom ** -x) / top ** -x : (a * top ** x) / bottom ** x) + k,
        up ? [at([-1, 0], i), 1, 2] : [at([-2, -1], i), 0, 1],
        k,
        shape(a, up ? 2 : 0.5),
      );
    }
    const n = at([4, 3, 2, 5], i);
    const h = at([4, -3, 2, -1, 3, -4, 1], i);
    const a = at(up ? [3, 5, 1, 4, 2, 6] : [2, 4, 1, 6, 3, 5], i);
    const k = at([3, -2, 1, 6, -4], i);
    const inside = `(x ${h > 0 ? "−" : "+"} ${Math.abs(h)})`;
    const base = up ? (a === 1 ? `${n}` : `(${n})`) : `(1/${n})`;
    return keyPoints(
      `${a === 1 ? "" : a}${base}^${inside} ${k < 0 ? "−" : "+"} ${Math.abs(k)}`,
      (x) => a * n ** (up ? x - h : h - x) + k,
      up ? [h, h + 1, h + 2] : [h - 2, h - 1, h],
      k,
      shape(a, up ? 2 : 0.5),
    );
  };

// ---------- 266: common ratios ----------

const EXPONENTIAL = "Exponential: the ratios are equal";
const EQUAL_DIFFERENCES = "Not exponential: the differences are equal";
const NEITHER = "Not exponential: the ratios and the differences change";
const PATTERNS = [EXPONENTIAL, EQUAL_DIFFERENCES, NEITHER];
const table = (xs: number[], ys: number[]) =>
  `x: ${xs.map(num).join(", ")}. y: ${ys.map(num).join(", ")}.`;
/** Four outputs of one of the three patterns. */
const outputs = (i: number, kindOf: number): number[] => {
  const [n0, n1, n2, n3] = [0, 1, 2, 3];
  if (kindOf === 0) {
    const [a, r] = at(
      [
        [20, 2],
        [80, 0.5],
        [5, 3],
        [54, 1 / 3],
        [16, 1.5],
        [250, 0.2],
        [3, 4],
        [64, 0.75],
        [7, 2],
        [400, 0.1],
      ],
      i,
    );
    return [n0, n1, n2, n3].map((n) => round(a * r ** n, 6));
  }
  if (kindOf === 1) {
    const [a, d] = at(
      [
        [9, 3],
        [30, 20],
        [40, -8],
        [5, 10],
        [12, 6],
        [90, -20],
        [8, 4],
      ],
      i,
    );
    return [n0, n1, n2, n3].map((n) => a + d * n);
  }
  const [a, d, e] = at(
    [
      [6, 6, 2],
      [2, 3, 2],
      [20, 8, -2],
      [4, 5, 4],
      [50, -20, 5],
      [10, 5, 5],
      [3, 1, 6],
    ],
    i,
  );
  return [n0, n1, n2, n3].map((n) => a + d * n + (e * n * (n - 1)) / 2);
};
const inputs = (i: number) => {
  const [x, step] = at(
    [
      [4, 4],
      [0, 5],
      [-3, 1],
      [50, -20],
      [0, 2],
      [10, 10],
      [-6, 3],
    ],
    i,
  );
  return [0, 1, 2, 3].map((n) => x + step * n);
};
const TIMES: [string, string][] = [
  ["The value of a phone in dollars", "year"],
  ["The number of cells in a dish", "hour"],
  ["The number of visitors to a park", "week"],
  ["The mass of a sample in grams", "day"],
  ["The number of trees on a farm", "year"],
];

const commonRatio = rotate(
  (i) => {
    const type = i % 3;
    const ys = outputs(i, type);
    return q(
      `Do these data show exponential behavior? ${table(inputs(i), ys)} Divide each output by the output before it. Round each ratio to two decimal places.`,
      [
        ...[1, 2, 3].map((n): Field => [
          `Ratio ${num(ys[n])} ÷ ${num(ys[n - 1])}`,
          round(ys[n] / ys[n - 1]),
        ]),
        ["Type of pattern", PATTERNS[type], PATTERNS],
      ],
      "The inputs have equal steps, so you can compare the ratios. If the ratios are different, subtract the outputs.",
    );
  },
  (i) => {
    const [a, r] = at(
      [
        [6, 3],
        [5, 2],
        [200, 0.5],
        [8, 1.5],
        [2, 5],
        [625, 0.2],
        [3, 4],
        [100, 0.6],
      ],
      i,
    );
    const xs = inputs(i + 2);
    const ys = [0, 1, 2, 3].map((n) => round(a * r ** n, 6));
    const gap = 1 + (i % 2);
    const shown = ys.map((y, n) => (n === gap ? "?" : num(y)));
    const step = xs[1] - xs[0];
    const lines = outputs(i, 1);
    const first = i % 3 === 1;
    const [A, B] = first ? [shown, lines.map(num)] : [lines.map(num), shown];
    return q(
      `Two tables have the same inputs. x: ${xs.map(num).join(", ")}. Table A: ${A.join(", ")}. Table B: ${B.join(", ")}. One table is linear and the other table is exponential with a positive ratio. One output is missing. Find the exponential table. Then find its ratio, the missing output and the next output.`,
      [
        ["Exponential table", first ? "Table A" : "Table B", ["Table A", "Table B"]],
        ["Ratio of each output to the output before it", r],
        ["Missing output", ys[gap]],
        [`Exponential table: y for x = ${num(xs[3] + step)}`, round(a * r ** 4, 6)],
      ],
      "Subtract neighboring outputs to find the linear table. In the other table, divide an output by the output before it.",
    );
  },
  (i) => {
    const [t1, t2] = at(
      [
        [0, 1],
        [2, 0],
        [0, 0],
        [1, 2],
        [0, 2],
        [1, 0],
        [1, 1],
        [0, 0],
      ],
      i,
    );
    const [a, b] = [outputs(i + 3, t1), outputs(i * 2 + 7, t2)];
    const [thing, time] = at(TIMES, i);
    const which = ["Both A and B", "Only A", "Only B", "Neither A nor B"];
    return q(
      `${thing} is measured once each ${time} in two places. A: ${a.map(num).join(", ")}. B: ${b.map(num).join(", ")}. Compare the ratios. Round each ratio to two decimal places.`,
      [
        ["A: second value ÷ first value", round(a[1] / a[0])],
        ["A: fourth value ÷ third value", round(a[3] / a[2])],
        ["B: second value ÷ first value", round(b[1] / b[0])],
        ["B: fourth value ÷ third value", round(b[3] / b[2])],
        ["Exponential data", which[(t1 === 0 ? 0 : 2) + (t2 === 0 ? 0 : 1)], which],
      ],
      "The times have equal steps. The data are exponential only if all the ratios of one list are equal.",
    );
  },
  (i) => {
    const [a, r] = at(
      [
        [4, 2],
        [2, 3],
        [160, 0.5],
        [3, 2],
        [5, 4],
        [1000, 0.4],
        [32, 1.5],
      ],
      i,
    );
    const ys = [0, 1, 2, 3, 4].map((n) => round(a * r ** n, 6));
    const wrong = 1 + ((i * 3 + 1) % 4);
    const change = at([2, 3, -1, 4, 5], i);
    const shown = ys.map((y, n) => (n === wrong ? round(y + change, 6) : y));
    const xs = [0, 1, 2, 3, 4].map((n) => n * at([1, 2, 5, 10], i));
    const [start, d] = at(
      [
        [7, 4],
        [30, -5],
        [2, 9],
        [50, 12],
        [18, -3],
        [6, 15],
        [40, 8],
        [90, -11],
        [13, 6],
      ],
      i,
    );
    const lines = [0, 1, 2, 3, 4].map((n) => start + d * n);
    const slip = 1 + ((i * 3) % 4);
    const copied = lines.map((y, n) => (n === slip ? y + at([1, -2, 3], i) : y));
    return q(
      `A student copied two tables with the same inputs. x: ${xs.map(num).join(", ")}. Table A is linear: ${copied.map(num).join(", ")}. Table B is exponential: ${shown.map(num).join(", ")}. Exactly one output in each table is wrong. The first output of each table is correct. Find the errors.`,
      [
        ["Table A: correct difference between neighboring outputs", d],
        ["Table A: correct value of the wrong output", lines[slip]],
        ["Table B: correct ratio of neighboring outputs", r],
        ["Table B: correct value of the wrong output", ys[wrong]],
      ],
      "A linear table has equal differences. An exponential table has equal ratios. One wrong output changes the differences or the ratios on its two sides.",
    );
  },
);

// ---------- 267: no x-intercept ----------

const STATEMENTS: [string, "Always" | "Sometimes" | "Never"][] = [
  ["The graph has an x-intercept.", "Never"],
  ["The graph is above the x-axis.", "Sometimes"],
  ["The graph has a y-intercept.", "Always"],
  ["The graph approaches the x-axis as x increases.", "Sometimes"],
  ["All the outputs have the same sign as a.", "Always"],
  ["The function has positive and negative outputs.", "Never"],
  ["One of the outputs is equal to a.", "Always"],
  ["The output for x = 0 is 0.", "Never"],
  ["The graph is below the x-axis.", "Sometimes"],
];
const ERRORS: [string, string][] = [
  [
    "A calculator shows 0.00 for a large x. So the output is 0 there.",
    "The student uses a rounded value as the exact output",
  ],
  [
    "The graph starts at the point on the y-axis. So this point is the x-intercept.",
    "The student uses the y-intercept as the x-intercept",
  ],
  [
    "For a negative x, the power is negative. So the graph crosses the x-axis.",
    "The student thinks that a power of a positive base can be negative",
  ],
  [
    "The outputs get closer to 0. So one output must be equal to 0.",
    "The student thinks that outputs that get close to a number must reach it",
  ],
];
const VALUES_FOR = ["Always", "Sometimes", "Never"];

const noIntercept = rotate(
  (i) => {
    const a = at([3, -2, 5, -4, 6, -1, 2, -7], i);
    const b = at([2, 3, 4, 5, 10], i);
    const small = i % 4 > 1;
    const x = 2 + (i % 2);
    const base = small ? `(1/${b})` : String(b);
    const value = small ? a / b ** x : a * b ** x;
    const plus = a > 0;
    const p = `${base}^x`;
    const word = plus ? "positive" : "negative";
    const wrongWord = plus ? "negative" : "positive";
    return q(
      `Justify why the graph of y = ${rule(a, base, 0)} has no x-intercept. Calculate one output. Then choose the correct reason. ${FRACTION}`,
      [
        [`y for x = ${x}`, value],
        choice(
          "Reason for all x",
          `${p} is positive and ${num(a)} is ${word}, so each output is ${word}`,
          `${p} is positive and ${num(a)} is ${word}, so each output is ${wrongWord}`,
          `${p} is negative for x < 0, so some outputs are ${wrongWord}`,
          `${p} is 0 for x = 0, so only that output is 0`,
        ),
      ],
      "At an x-intercept, y is 0. A product is 0 only if one factor is 0. Look at the sign of each factor.",
    );
  },
  (i) => {
    const b = at([2, 3, 4, 5, 10], i);
    const a = at([1, 5, 3, 2, 8, 4, 6], i);
    const n = b > 4 ? 2 : 3 + (i % 2);
    const target = at([100, 1000, 50, 200], i);
    let first = 0;
    while (a / b ** first >= 1 / target) first += 1;
    const [claim, answer] = at(ERRORS, i);
    return q(
      `A student says that the graph of y = ${rule(a, `(1/${b})`, 0)} has an x-intercept. The student gives this reason: "${claim}" Calculate exact outputs. Then find the error. ${FRACTION}`,
      [
        [`Exact y for x = ${n}`, a / b ** n],
        [`Smallest whole number x with y < 1/${target}`, first],
        ["Error in the reason", answer, ERRORS.map(([, t]) => t)],
      ],
      `Each step in x divides the output by ${b}. Continue the list of outputs and compare the denominators.`,
    );
  },
  (i) => {
    const b = at([2, 3, 2, 5, 4], i);
    const n = b === 2 ? 3 - (i % 2) : b === 3 ? 1 + (i % 2) : 1;
    const a = at([1, 3, 2, 4, 5, 6, 7], i) * (i % 2 ? -1 : 1);
    const crosses = i % 3 !== 2;
    // The shifted graph is 0 at x = n, or it moves away from the x-axis.
    const shift = crosses ? -a * b ** n : a * 2;
    const firstPlain = i % 3 === 0;
    const plain = rule(a, String(b), 0);
    const moved = rule(a, String(b), shift);
    const [p, r] = firstPlain ? [plain, moved] : [moved, plain];
    const ways = ["Only p", "Only r", "Both p and r", "Neither p nor r"];
    const f = (c: number) => a * b ** n + c;
    return q(
      `Compare p(x) = ${p} and r(x) = ${r}. Calculate the outputs for x = ${n}. Then use the sign of all outputs to decide which graph has an x-intercept.`,
      [
        [`p(${n})`, f(firstPlain ? 0 : shift)],
        [`r(${n})`, f(firstPlain ? shift : 0)],
        ["Functions with an x-intercept", crosses ? ways[firstPlain ? 1 : 0] : ways[3], ways],
      ],
      "An x-intercept needs an output of 0. Find the asymptote and the range of each function. Then see if 0 is in the range.",
    );
  },
  (i) => {
    const [b, c] = [at([2, 3, 4, 5], i), at([2, 5, 3], i)];
    const [a, d] = [at([4, 7, 3, 2, 9], i), at([-6, -1, -8, -5], i)];
    const x = 1 + (i % 2);
    const picks = [at(STATEMENTS, i * 2), at(STATEMENTS, i * 2 + 1), at(STATEMENTS, i * 2 + 5)];
    return q(
      `Test two examples of y = ab^x: y = ${a}(${b})^x and y = ${rule(d, `(1/${c})`, 0)}. Then decide if each statement is always, sometimes or never true for y = ab^x. In all cases, a is not 0, b is positive and b is not 1. ${FRACTION}`,
      [
        [`y = ${a}(${b})^x for x = ${x}`, a * b ** x],
        [`y = ${rule(d, `(1/${c})`, 0)} for x = ${x}`, d / c ** x],
        ...picks.map(([text, truth]): Field => [text, truth, VALUES_FOR]),
      ],
      "The power b^x is positive for each x. The number a can be positive or negative. Think about growth and decay.",
    );
  },
);

// ---------- 268: horizontal dilations ----------

const DILATIONS = [
  "Horizontal compression",
  "Horizontal stretch",
  "Vertical compression",
  "Vertical stretch",
];
const FACTOR_NOTE =
  "Enter a factor less than 1 as a fraction, such as 1/7, or as an exact decimal.";
const tail = (k: number) => (k === 0 ? "" : ` ${k < 0 ? "−" : "+"} ${Math.abs(k)}`);
const DILATE_BASES = ["3", "2", "5", "(1/2)", "6", "4", "(2/3)"];

const horizontalDilation = rotate(
  (i) => {
    const b = at(DILATE_BASES, i);
    const c = at([2, 4, 3, 5, 10, 8], i);
    const k = at([1, 0, -4, 6, -2], i);
    const x = c * at([1, 2, -1, 3], i);
    return q(
      `Let f(x) = ${b}^x${tail(k)} and g(x) = ${b}^(${c}x)${tail(k)}. Describe how the graph of g relates to the graph of f. The graph of f has a point P at x = ${num(x)}. Another graph has the rule h(x) = ${b}^(${c * 2}x)${tail(k)}. ${FACTOR_NOTE}`,
      [
        ["Change from f to g", DILATIONS[0], DILATIONS],
        ["Factor of the change from f to g", 1 / c],
        ["x-coordinate of the point on g with the same height as P", x / c],
        ["Factor of the change from f to h", 1 / (c * 2)],
      ],
      "Two points have the same height when their exponents are equal. Compare the x-values of these points.",
    );
  },
  (i) => {
    const b = at(DILATE_BASES, i + 2);
    const c = at([2, 3, 4, 5, 10], i);
    const k = at([-1, 3, 0, 5, -6, 2], i);
    const x = at([2, -1, 4, 3, -5], i + 1);
    return q(
      `The function f(x) = ${b}^x${tail(k)} becomes g(x) = ${b}^(x/${c})${tail(k)}. Describe the change of the graph. Then follow two points. One point of f has x = ${num(x)}. One point of g has x = ${num(c * (x + 3))}.`,
      [
        ["Change from f to g", DILATIONS[1], DILATIONS],
        ["Factor of the change", c],
        [`x-coordinate on g for the height of f at x = ${num(x)}`, x * c],
        [`x-coordinate on f for the height of g at x = ${num(c * (x + 3))}`, x + 3],
      ],
      "Two points have the same height when their exponents are equal. Write an equation for the two exponents.",
    );
  },
  (i) => {
    const b = at(["2", "3", "5", "7"], i);
    const n = at([2, 3, 4, 5, 6], i);
    const [inside, outside] = [i % 4 < 2, i % 2 === 0];
    const g = inside ? `${b}^(${n}x)` : `${b}^(x/${n})`;
    const m = at([4, 2, 5, 3, 10, 8], i);
    const h = outside ? `${m}(${b})^x` : `(1/${m})(${b})^x`;
    const swap = i % 3 === 0;
    const G: Field[] = [
      [`Change from f to ${swap ? "h" : "g"}`, DILATIONS[inside ? 0 : 1], DILATIONS],
      [`Factor of the change from f to ${swap ? "h" : "g"}`, inside ? 1 / n : n],
    ];
    const H: Field[] = [
      [`Change from f to ${swap ? "g" : "h"}`, DILATIONS[outside ? 3 : 2], DILATIONS],
      [`Factor of the change from f to ${swap ? "g" : "h"}`, outside ? m : 1 / m],
    ];
    const [one, two] = swap ? [h, g] : [g, h];
    return q(
      `Compare g(x) = ${one} and h(x) = ${two} with f(x) = ${b}^x. One change is horizontal. The other change is vertical. ${FACTOR_NOTE}`,
      swap ? [...H, ...G] : [...G, ...H],
      "Find the number that changes the input and the number that changes the output. An input that is multiplied makes the graph reach each height at a different x.",
    );
  },
  (i) => {
    const [p, r] = at(
      [
        [4, 8],
        [6, 2],
        [5, 15],
        [12, 3],
        [2, 10],
        [10, 5],
        [3, 12],
        [20, 4],
      ],
      i,
    );
    const start = at([80, 50, 200, 120, 60], i);
    const n = 1 + (i % 3);
    const factor = r / p;
    const grow = i % 4 > 1;
    return q(
      `Two samples start with ${start} ${grow ? "cells" : "milligrams"}. After t hours, the first sample has f(t) = ${start}(${grow ? "2" : "1/2"})^(t/${p}). The second sample has g(t) = ${start}(${grow ? "2" : "1/2"})^(t/${r}). Describe the graph of g as a change of the graph of f. ${FACTOR_NOTE}`,
      [
        ["Change from f to g", DILATIONS[factor < 1 ? 0 : 1], DILATIONS],
        ["Factor of the change", factor],
        [`Time t when g has the value that f has at t = ${n * p}, in hours`, n * r],
      ],
      `Find the time when each exponent is 1. Compare the two times.`,
    );
  },
);

const skills: [string, (seed: number) => Question][] = [
  ["solve-systems-of-linear-equations-using-elimination-when-mul", elimination],
  ["check-an-ordered-pair-against-a-system-of-inequalities", checkPair],
  ["classify-a-system-feasible-set-from-boundary-relationships", feasibleSets],
  ["construct-a-system-of-linear-inequalities-with-no-solution", emptySystem],
  ["find-and-interpret-viable-solutions-to-a-contextual-system", viablePlans],
  ["find-the-area-of-a-bounded-feasible-region", regionArea],
  ["graph-systems-of-linear-inequalities-and-identify-the-overla", graphSystem],
  ["model-contextual-constraints-with-a-system-of-linear-inequalities", modelConstraints],
  ["write-a-system-of-linear-inequalities-from-a-shaded-region", writeSystem],
  ["write-systems-of-inequalities-that-correspond-to-a-given-gra", writeThenTest],
  ["classify-growth-or-decay-in-an-exponential-model", growthOrDecay],
  ["determine-a-context-relevant-domain-and-range-for-an-exponential-model", contextDomain],
  ["determine-the-domain-and-range-of-an-exponential-function", rangeOf],
  ["determine-the-horizontal-asymptote-of-an-exponential-function", asymptotes],
  ["graph-an-exponential-function-from-its-equation", graphExponential(true)],
  ["graph-an-exponential-decay-function-from-its-equation", graphExponential(false)],
  ["identify-exponential-behavior-from-data-using-common-ratios", commonRatio],
  ["justify-why-a-nonzero-exponential-function-has-no-x-intercept", noIntercept],
  ["describe-horizontal-dilations-of-exponential-functions-from-equations", horizontalDilation],
];
export const b31: SkillQuestions[] = skills.map(([name, make]) => ({
  id: `math.us-hs.skill.${name}`,
  make,
}));
