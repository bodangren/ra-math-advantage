import { choice, q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];
type Line = [slope: number, intercept: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Puts a list in a mixed order. The step must have no common factor with the length. */
const mixed = <T>(list: readonly T[], step: number) =>
  list.map((_, i) => list[(i * step) % list.length]);
const pairs = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b): [A, B] => [a, b]));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const num = (x: number) => String(round(x, 6)).replace("-", "−");
/** A fraction in lowest terms, such as −3/4. */
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
/** A mixed number, such as 8 1/3. */
const mixedNumber = (whole: number, top: number, bottom: number) =>
  `${whole} ${ratio(top, bottom)}`;
/** An amount of money, such as $4 or $2.50. */
const money = (x: number) => `$${Number.isInteger(x) ? x : x.toFixed(2)}`;
const point = ([x, y]: readonly number[]) => `(${num(x)}, ${num(y)})`;
/** A sum such as 3x − 2. A coefficient of 1 is not shown and a zero term is left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${num(Math.abs(c))}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
const line = ([m, b]: Line) => sum([m, "x"], [b, ""]);

type Sign = "<" | "≤" | ">" | "≥";
const SIGNS: Sign[] = ["<", "≤", ">", "≥"];
const MIXED_SIGNS: Sign[] = ["<", "≥", "≤", ">", "≥", "<", ">", "≤", ">", "≤", "≥", "<"];
const REVERSED: Record<Sign, Sign> = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const OPPOSITE: Record<Sign, Sign> = { "<": "≥", "≥": "<", "≤": ">", ">": "≤" };
const holds = (a: number, s: Sign, b: number) =>
  s === "<" ? a < b : s === "≤" ? a <= b : s === ">" ? a > b : a >= b;
/** The direction of the solution after a division by the coefficient. */
const direction = (s: Sign, coefficient: number) => (coefficient < 0 ? REVERSED[s] : s);
const symbol = (label: string, s: Sign): Field => [label, s, SIGNS];
const LETTERS = ["x", "n", "a", "m", "y", "p", "w", "t"];
/** Each exact answer that can be a fraction uses this text, also if the answer is an integer. */
const EXACT = "exact, a fraction such as 1/20 is possible";
const solution = (v: string, s: Sign, boundary: number): Field[] => [
  symbol(`Symbol in the solution (${v} ? number)`, s),
  [`Number in the solution (${EXACT})`, boundary],
];
const solve = (left: string, s: Sign, right: string, v: string) =>
  `Solve ${left} ${s} ${right}. Write the solution with ${v} on the left side.`;

// ---------- 156: domain and range of an inverse ----------

const INVERSE_HINT =
  "Find the domain and the range of the original function first. The inverse exchanges the inputs and the outputs.";
const interval = (domain: Point, range: Point): Field[] => [
  ["Least value in the domain of the inverse", domain[0]],
  ["Greatest value in the domain of the inverse", domain[1]],
  ["Least value in the range of the inverse", range[0]],
  ["Greatest value in the range of the inverse", range[1]],
];
const ordered = (a: number, b: number): Point => (a < b ? [a, b] : [b, a]);
const listOf = (values: number[]) =>
  `{${[...values]
    .sort((a, b) => a - b)
    .map(num)
    .join(", ")}}`;
const inverseContexts: {
  text: (rate: number, start: number, end: number) => string;
  sign: number;
  input: string;
  output: string;
  rows: [rate: number, start: number, end: number][];
}[] = [
  {
    text: (r, s, e) =>
      `A tank holds V(t) = ${s} − ${r}t liters after t minutes, for 0 ≤ t ≤ ${e}. The inverse function gives the time for a volume.`,
    sign: -1,
    input: "Time in minutes",
    output: "Volume in liters",
    rows: [
      [4, 60, 11],
      [3, 75, 18],
      [5, 90, 14],
    ],
  },
  {
    text: (r, s, e) =>
      `A gym costs C(m) = ${s} + ${r}m dollars for m months, for 1 ≤ m ≤ ${e}. The inverse function gives the number of months for a cost.`,
    sign: 1,
    input: "Number of months",
    output: "Cost in dollars",
    rows: [
      [25, 40, 12],
      [18, 30, 24],
      [32, 15, 10],
    ],
  },
  {
    text: (r, s, e) =>
      `A candle has a height of h(t) = ${s} − ${r}t centimeters after t hours, for 1 ≤ t ≤ ${e}. The inverse function gives the time for a height.`,
    sign: -1,
    input: "Time in hours",
    output: "Height in centimeters",
    rows: [
      [2, 24, 9],
      [1.5, 20, 12],
      [3, 28, 8],
    ],
  },
  {
    text: (r, s, e) =>
      `A plant has a height of H(d) = ${s} + ${r}d centimeters after d days, for 0 ≤ d ≤ ${e}. The inverse function gives the day for a height.`,
    sign: 1,
    input: "Time in days",
    output: "Height in centimeters",
    rows: [
      [0.5, 6, 30],
      [2, 9, 21],
      [1.5, 4, 16],
    ],
  },
];
const rayRules: Line[] = mixed(
  pairs([1, -2, 3, -1, 2, -4], [5, -6]).map(([m, b]): Line => [m, b]),
  5,
);
const relations = Array.from({ length: 12 }, (_, i) => {
  const xs = [i - 8, i - 5, i, i + 2];
  const ys = [i + 3, 2 * i - 9, 10 - i, 2 * i + 14];
  return xs.map((x, k): Point => [x, ys[k]]);
});

const inverseDomain = rotate(
  (i) => {
    const c = at(inverseContexts, i);
    const [r, s, e] = at(c.rows, Math.floor(i / 4));
    const first = c.text(r, s, e).includes("for 1 ≤") ? 1 : 0;
    const value = (x: number) => s + c.sign * r * x;
    return q(
      `${c.text(r, s, e)} Find the domain and the range of the inverse function.`,
      [
        ...interval(ordered(value(first), value(e)), [first, e]),
        choice(
          "Quantity in the domain of the inverse",
          c.output,
          c.input,
          c.output === "Cost in dollars" ? "Cost for each month" : "Rate of change",
        ),
      ],
      INVERSE_HINT,
    );
  },
  (i) => {
    const [m, b] = at(rayRules, i);
    const a = ((i * 5) % 11) - 4;
    const s = at(MIXED_SIGNS, i);
    return q(
      `The function f(x) = ${line([m, b])} has the restricted domain x ${s} ${num(a)}. Find the domain and the range of f⁻¹. Write each one as an inequality.`,
      [
        symbol("Domain of f⁻¹, symbol (x ? number)", direction(s, m)),
        ["Domain of f⁻¹, number", m * a + b],
        symbol("Range of f⁻¹, symbol (y ? number)", s),
        ["Range of f⁻¹, number", a],
      ],
      INVERSE_HINT,
    );
  },
  (i) => {
    const r = at(relations, i);
    const xs = r.map(([x]) => x);
    const ys = r.map(([, y]) => y);
    const minus = (list: number[]) => list.map((v) => -v || 0);
    return q(
      `A relation contains the points ${r.map(point).join(", ")}. Find the domain and the range of its inverse.`,
      [
        choice(
          "Domain of the inverse",
          listOf(ys),
          listOf(xs),
          listOf(minus(ys)),
          listOf(minus(xs)),
        ),
        choice(
          "Range of the inverse",
          listOf(xs),
          listOf(ys),
          listOf(minus(ys)),
          listOf(minus(xs)),
        ),
        ["Input of the inverse that gives the output " + num(xs[i % 4]), ys[i % 4]],
      ],
      INVERSE_HINT,
    );
  },
  (i) => {
    const [x1, x2] = [((i * 3) % 7) - 6, ((i * 5) % 8) + 2];
    const [y1, y2] = i % 2 ? [i + 4, -i - 2] : [-i - 5, 2 * i + 3];
    return q(
      `The graph of a function is a straight segment from ${point([x1, y1])} to ${point([x2, y2])}. The two endpoints belong to the graph. Find the domain and the range of the inverse.`,
      interval(ordered(y1, y2), [x1, x2]),
      INVERSE_HINT,
    );
  },
  (i) => {
    const m = at([2, -3, 4, -2, 3, -1], i);
    const b = ((i * 7) % 13) - 5;
    const [low, high] = [((i * 3) % 5) - 4, ((i * 5) % 6) + 3];
    const [d1, d2] = ordered(m * low + b, m * high + b);
    return q(
      `The inverse of f(x) = ${line([m, b])} has the domain ${num(d1)} ≤ x ≤ ${num(d2)} and the range ${num(low)} ≤ y ≤ ${num(high)}. Find the domain of f, the range of f and the value of f at the left end of its domain.`,
      [
        ["Least value in the domain of f", low],
        ["Greatest value in the domain of f", high],
        ["Least value in the range of f", d1],
        ["Greatest value in the range of f", d2],
        [`f(${num(low)})`, m * low + b],
      ],
      "The function and its inverse exchange their inputs and outputs. For the last answer, use the rule of f.",
    );
  },
);

// ---------- 165: check values ----------

const subset = (values: number[]) => (values.length ? values.map(num).join(", ") : "None");
const satisfying = (label: string, values: number[], test: (x: number) => boolean): Field => [
  label,
  subset(values.filter(test)),
  Array.from({ length: 2 ** values.length }, (_, k) =>
    subset(values.filter((_, j) => k & (1 << j))),
  ),
];
const CLAIMS = [
  "The claimed solution is correct",
  "The boundary number is not correct",
  "The direction of the symbol is not correct",
];

const checkValues = rotate(
  (i) => {
    const low = ((i * 7) % 11) - 7;
    const values = [low, low + 2 + (i % 2), low + 5 + (i % 3)];
    // Each boundary is one of the values, or it is between two of them.
    const near = (k: number) =>
      at([values[1], values[0], values[1] + 1, values[2], values[0] + 1], k);
    const [a, m, p, b] = [(i % 9) + 2, at([4, -3, 6, -5, 2], i), at([-2, 3, 5, -4], i), 7 - i || 9];
    const [s1, s2, s3] = [at(MIXED_SIGNS, i), at(MIXED_SIGNS, i + 5), at(MIXED_SIGNS, i + 3)];
    const [r1, r2, r3] = [near(i) + (i % 2 ? a : -a), m * near(i + 2), p * near(i + 1) + b];
    const last = values[(i * 2) % 3];
    return q(
      `Check the values ${subset(values)} in three inequalities. Do not solve the inequalities.\nA: ${sum([1, "x"], [i % 2 ? a : -a, ""])} ${s1} ${num(r1)}\nB: ${sum([m, "x"])} ${s2} ${num(r2)}\nC: ${sum([p, "x"], [b, ""])} ${s3} ${num(r3)}`,
      [
        satisfying("Values that satisfy inequality A", values, (x) =>
          holds(x + (i % 2 ? a : -a), s1, r1),
        ),
        satisfying("Values that satisfy inequality B", values, (x) => holds(m * x, s2, r2)),
        [`Value of the left side of C for x = ${num(last)}`, p * last + b],
        satisfying("Values that satisfy inequality C", values, (x) => holds(p * x + b, s3, r3)),
      ],
      "Substitute each value for x. Simplify the left side. Then decide if the statement is true.",
    );
  },
  (i) => {
    const m = at([4, -3, 5, -2, 6, -7, 3], i);
    const b = ((i * 5) % 19) - 9 || 10;
    const x0 = ((i * 3) % 11) - 5;
    const s = at(MIXED_SIGNS, i + 2);
    const result = (i * 2 + Math.floor(i / 3)) % 3;
    const claimed = result === 1 ? x0 + (i % 2 ? 2 : -2) : x0;
    const correct = direction(s, m);
    const shown = result === 2 ? REVERSED[correct] : correct;
    const test = claimed + (shown === "<" || shown === "≤" ? -4 : 4);
    return q(
      `A student solves ${sum([m, "x"], [b, ""])} ${s} ${num(m * x0 + b)}. The student claims that the solution is x ${shown} ${num(claimed)}. Check the claim. First substitute the boundary number ${num(claimed)}. Then substitute ${num(test)}, which is in the claimed solution.`,
      [
        [`Value of the left side for x = ${num(claimed)}`, m * claimed + b],
        [`Value of the left side for x = ${num(test)}`, m * test + b],
        ["Result of the check", CLAIMS[result], CLAIMS],
      ],
      "The boundary number must make the two sides equal. Each number in the correct solution must make the inequality true.",
    );
  },
  (i) => {
    const [m, k] = at(
      [
        [5, 2],
        [-3, 1],
        [2, 6],
        [4, -1],
        [-2, -5],
        [1, 3],
        [7, 4],
      ] as Line[],
      i,
    );
    const b = ((i * 4) % 15) - 6 || 5;
    const x0 = ((i * 5) % 9) - 3;
    const s = at(MIXED_SIGNS, i + 7);
    const right = (m - k) * x0 + b;
    const [u, v] = at(
      [
        [x0, x0 + 2],
        [x0 - 3, x0],
        [x0 - 1, x0 + 3],
        [x0 + 1, x0 + 4],
        [x0 - 4, x0 - 2],
      ],
      i,
    );
    const works = (x: number) => holds(m * x + b, s, k * x + right);
    const names = [`Only ${num(u)}`, `Only ${num(v)}`, "Both numbers", "Neither number"];
    return q(
      `Check the numbers ${num(u)} and ${num(v)} in the inequality ${line([m, b])} ${s} ${line([k, right])}. Do not solve the inequality.`,
      [
        [`Value of the left side for x = ${num(u)}`, m * u + b],
        [`Value of the right side for x = ${num(u)}`, k * u + right],
        [
          "Numbers that satisfy the inequality",
          names[works(u) ? (works(v) ? 2 : 0) : works(v) ? 1 : 3],
          names,
        ],
      ],
      "Substitute the number on both sides. Simplify each side. Then compare the two values.",
    );
  },
);

// ---------- 168: graph on a number line ----------

const fractionBoundaries: Point[] = [
  [5, 2],
  [-7, 2],
  [10, 3],
  [-5, 4],
  [-9, 4],
  [17, 5],
  [-11, 3],
  [3, 4],
  [13, 2],
  [-2, 3],
  [-13, 5],
  [19, 4],
  [-1, 2],
  [23, 3],
  [-17, 4],
];
const numberLine = (boundary: number, text: string, s: Sign, turned: boolean, i: number) => {
  const v = at(LETTERS, i);
  const greater = s === ">" || s === "≥";
  const nearest = [-1, 0, 1]
    .map((d) => Math.round(boundary) + d)
    .filter((x) => holds(x, s, boundary))
    .reduce((a, b) => (Math.abs(a - boundary) < Math.abs(b - boundary) ? a : b));
  return q(
    `Draw the graph of ${turned ? `${text} ${REVERSED[s]} ${v}` : `${v} ${s} ${text}`} on a number line. Describe your graph.`,
    [
      [`Position of the circle (${EXACT})`, boundary],
      choice(
        "Type of circle",
        s === "≤" || s === "≥" ? "Closed" : "Open",
        s === "≤" || s === "≥" ? "Open" : "Closed",
      ),
      choice("Shaded side of the circle", greater ? "Right" : "Left", greater ? "Left" : "Right"),
      ["Integer in the solution set that is nearest to the circle", nearest],
    ],
    "Decide which numbers make the inequality true. Test one number on each side of the boundary. Then test the boundary.",
  );
};
const integerBoundary = (i: number) => ((i * 7) % 19) - 9;
/** An odd number of tenths from −9.5 to 9.7. */
const tenths = (i: number) => round((((i * 37) % 97) - 48) / 5 + 0.1, 1);
const graphOnLine = rotate(
  (i) => numberLine(integerBoundary(i), num(integerBoundary(i)), at(MIXED_SIGNS, i), false, i),
  (i) => {
    const [top, bottom] = at(fractionBoundaries, i);
    return numberLine(top / bottom, ratio(top, bottom), at(MIXED_SIGNS, i + 4), i % 3 === 2, i + 3);
  },
  (i) =>
    numberLine(
      integerBoundary(i + 6),
      num(integerBoundary(i + 6)),
      at(MIXED_SIGNS, i + 7),
      true,
      i + 5,
    ),
  (i) => {
    const b = tenths(i);
    return numberLine(b, num(b), at(MIXED_SIGNS, i + 1), i % 3 !== 1, i + 1);
  },
);

// ---------- 170: interpret in context ----------

/** Text of a situation. The solution has the boundary `whole` plus `top`/`rate`. */
type Situation = [
  text: (rate: number, fixed: number, limit: number) => string,
  item: string,
  total: string,
  rows: [rate: number, fixed: number, whole: number, top: number][],
];
const budgets: Situation[] = [
  [
    (r, f, l) => `A trip costs $${f} plus $${r} for each rider. A club can pay at most $${l}.`,
    "riders",
    "Cost in dollars",
    [
      [8, 35, 9, 3],
      [12, 50, 14, 8],
      [15, 40, 11, 5],
    ],
  ],
  [
    (r, f, l) =>
      `An empty crate has a mass of ${f} kg. Each part has a mass of ${r} kg. The full crate can have a mass of at most ${l} kg.`,
    "parts",
    "Total mass in kilograms",
    [
      [6, 11, 13, 4],
      [9, 14, 7, 6],
      [4, 7, 17, 3],
    ],
  ],
  [
    (r, f, l) =>
      `A video file uses ${f} MB. Each photo uses ${r} MB. A memory card can hold at most ${l} MB.`,
    "photos",
    "Memory in megabytes",
    [
      [14, 120, 16, 7],
      [5, 210, 23, 2],
      [10, 95, 18, 4],
    ],
  ],
  [
    (r, f, l) =>
      `A cook uses ${f} minutes to prepare the kitchen. Each cake then takes ${r} minutes. The cook has at most ${l} minutes.`,
    "cakes",
    "Time in minutes",
    [
      [25, 30, 6, 10],
      [18, 20, 8, 12],
      [16, 45, 5, 12],
    ],
  ],
];
const goals: Situation[] = [
  [
    (r, f, l) =>
      `A class has $${f}. The class earns $${r} for each car that it washes. The class needs at least $${l}.`,
    "cars",
    "Money in dollars",
    [
      [9, 40, 21, 5],
      [12, 65, 15, 9],
      [7, 24, 31, 2],
    ],
  ],
  [
    (r, f, l) =>
      `A student has ${f} points. Each correct answer gives ${r} points. The student needs at least ${l} points.`,
    "correct answers",
    "Points",
    [
      [6, 32, 9, 3],
      [15, 110, 12, 10],
      [4, 18, 14, 1],
    ],
  ],
  [
    (r, f, l) =>
      `A runner ran ${f} km this month. The runner now runs ${r} km each day. The goal is at least ${l} km.`,
    "days",
    "Distance in kilometers",
    [
      [6, 28, 10, 2],
      [8, 15, 13, 6],
      [5, 42, 16, 4],
    ],
  ],
  [
    (r, f, l) =>
      `A meal has ${f} mg of vitamin C. Each apple adds ${r} mg. A person wants at least ${l} mg.`,
    "apples",
    "Vitamin C in milligrams",
    [
      [6, 14, 7, 4],
      [8, 21, 5, 2],
      [9, 17, 6, 3],
    ],
  ],
];
const strictLimits: Situation[] = [
  [
    (r, f, l) =>
      `A parking lot charges $${f} plus $${r} for each hour. A driver wants to pay less than $${l}.`,
    "hours",
    "Cost in dollars",
    [
      [3, 8, 9, 0],
      [4, 5, 12, 0],
      [6, 10, 7, 0],
    ],
  ],
  [
    (r, f, l) =>
      `A truck already carries ${f} kg. Each box has a mass of ${r} kg. The total mass must be less than ${l} kg.`,
    "boxes",
    "Total mass in kilograms",
    [
      [20, 300, 25, 0],
      [35, 180, 16, 0],
      [15, 240, 32, 0],
    ],
  ],
];
const strictGoals: Situation[] = [
  [
    (r, f, l) =>
      `A player has ${f} points. Each level gives ${r} points. The player needs more than ${l} points to win.`,
    "levels",
    "Points",
    [
      [50, 120, 8, 0],
      [30, 75, 11, 0],
      [25, 60, 14, 0],
    ],
  ],
  [
    (r, f, l) =>
      `A team has $${f} for a new screen. The team saves $${r} each week. The team needs more than $${l}.`,
    "weeks",
    "Money in dollars",
    [
      [22, 45, 13, 0],
      [18, 90, 17, 0],
      [40, 35, 6, 0],
    ],
  ],
];
const drains: [text: (r: number, s: number, m: number) => string, unit: string][] = [
  [
    (r, s, m) =>
      `A tank contains ${s} liters of water. It loses ${r} liters each minute. A pump works while the tank contains at least ${m} liters.`,
    "minute",
  ],
  [
    (r, s, m) =>
      `A phone has a charge of ${s}%. It loses ${r} percentage points each hour. The camera works while the charge is at least ${m}%.`,
    "hour",
  ],
];
const interpret = (rows: Situation[], s: Sign, i: number) => {
  const [text, item, total, numbers] = at(rows, i);
  const [r, f, whole, top] = at(numbers, Math.floor(i / rows.length));
  const limit = f + r * whole + top;
  const upper = s === "<" || s === "≤";
  const best = upper ? (s === "<" ? whole - 1 : whole) : whole + 1;
  const next = upper ? best + 1 : best - 1;
  return q(
    `${text(r, f, limit)} The variable n is the number of ${item}. The inequality is ${sum([r, "n"], [f, ""])} ${s} ${limit}. Its solution is n ${s} ${top ? mixedNumber(whole, top, r) : whole}. Only a whole number of ${item} is possible. Interpret the solution.`,
    [
      [`${upper ? "Greatest" : "Least"} possible number of ${item}`, best],
      [`${total} for this number`, r * best + f],
      [`${total} for ${next} ${item}`, r * next + f],
    ],
    "Test the whole numbers next to the boundary in the inequality. Decide which of them agree with the situation.",
  );
};
const GRADES = ["A", "B", "C", "D", "F"];
const gradeOf = (score: number) => (score < 60 ? 4 : score >= 90 ? 0 : 9 - Math.floor(score / 10));
const scoreLimits: [number, Sign][] = [
  [73, ">"],
  [79, ">"],
  [70, "<"],
  [59, ">"],
  [90, "≥"],
  [84, "≤"],
  [80, "<"],
  [69, ">"],
  [60, "≤"],
  [89, ">"],
  [90, "<"],
  [66, "≥"],
];
const interpretSolutions = rotate(
  (i) => interpret(budgets, "≤", i),
  (i) => interpret(goals, "≥", i),
  (i) => {
    const [limit, s] = at(scoreLimits, i);
    const greater = s === ">" || s === "≥";
    const edge = s === ">" ? limit + 1 : s === "<" ? limit - 1 : limit;
    const grade = gradeOf(edge);
    return q(
      `Grades depend on the score s, which is a whole number from 0 to 100. A: 90 to 100. B: 80 to 89. C: 70 to 79. D: 60 to 69. F: 0 to 59. Michelle's score satisfies s ${s} ${limit}. What do you know about her grade?`,
      [
        [`${greater ? "Least" : "Greatest"} possible score`, edge],
        [`${greater ? "Lowest" : "Highest"} possible grade`, GRADES[grade], GRADES],
        ["Number of different grades that are possible", greater ? grade + 1 : 5 - grade],
      ],
      "Find the whole numbers that satisfy the inequality. Decide if the boundary number is one of them. Then use the grade list.",
    );
  },
  (i) => {
    const [text, unit] = at(drains, i);
    const [r, stop, whole, top] = at(
      [
        [7, 12, 9, 3],
        [6, 20, 11, 2],
        [8, 25, 7, 6],
        [9, 15, 8, 6],
        [5, 30, 12, 4],
        [12, 10, 6, 9],
        [15, 22, 4, 5],
        [4, 35, 14, 3],
        [11, 18, 6, 7],
        [10, 14, 7, 5],
        [16, 26, 3, 12],
        [3, 40, 18, 2],
      ],
      i,
    );
    const start = stop + r * whole + top;
    return q(
      `${text(r, start, stop)} The variable t is the time in ${unit}s from now. The inequality is ${start} − ${r}t ≥ ${stop}. Its solution is t ≤ ${mixedNumber(whole, top, r)}. A person reads the value now, at t = 0, and then at the end of each full ${unit}. Interpret the solution.`,
      [
        ["Greatest whole number t in the solution", whole],
        [`Amount at this time (${unit === "minute" ? "liters" : "percent"})`, start - r * whole],
        ["Number of readings that satisfy the inequality", whole + 1],
      ],
      "Time starts at 0. Find each whole number that agrees with the solution and with the situation. Then count them.",
    );
  },
  (i) =>
    i % 2
      ? interpret(strictLimits, "<", Math.floor(i / 2))
      : interpret(strictGoals, ">", Math.floor(i / 2)),
);

// ---------- 172: variable terms on both sides ----------

const COLLECT_HINT =
  "Add or subtract a variable term on both sides. Put the variable on one side and the numbers on the other side.";
const bothSides = rotate(
  (i) => {
    const [v, m, c, s] = [
      at(LETTERS, i + 2),
      (i % 6) + 1,
      integerBoundary(i + 2) || 11,
      at(MIXED_SIGNS, i),
    ];
    return q(solve(sum([m + 1, v]), s, sum([c, ""], [m, v]), v), solution(v, s, c), COLLECT_HINT);
  },
  (i) => {
    const [v, m, s] = [at(LETTERS, i), (i % 5) + 2, at(MIXED_SIGNS, i + 5)];
    const [a, b] = [((i * 4) % 13) - 6 || 8, ((i * 7) % 17) - 8 || 9];
    return q(
      solve(sum([m + 1, v], [a, ""]), s, sum([m, v], [b, ""]), v),
      solution(v, s, b - a),
      COLLECT_HINT,
    );
  },
  (i) => {
    const [v, m, c, s] = [
      at(LETTERS, i + 5),
      (i % 7) + 2,
      integerBoundary(i + 9) || -12,
      at(MIXED_SIGNS, i + 2),
    ];
    return q(
      solve(sum([c, ""], [m, v]), s, sum([m + 1, v]), v),
      solution(v, REVERSED[s], c),
      COLLECT_HINT,
    );
  },
  (i) => {
    const [v, m, s] = [at(LETTERS, i + 1), (i % 5) + 2, at(MIXED_SIGNS, i + 9)];
    const [a, b] = [((i * 5) % 14) - 5 || 6, ((i * 3) % 16) - 9 || 7];
    return q(
      solve(sum([-m, v], [a, ""]), s, sum([b, ""], [-m - 1, v]), v),
      solution(v, s, b - a),
      COLLECT_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 4), at(MIXED_SIGNS, i + 6)];
    const c = ((i * 5) % 23) / 2 - 5 || 4.5;
    const [left, right] = at(
      [
        [sum([1.4, v]), sum([0.4, v], [c, ""])],
        [sum([1, `(1/3)${v}`]), sum([c, ""], [-1, `(2/3)${v}`])],
        [sum([2.5, v]), sum([c, ""], [1.5, v])],
        [sum([1, `(3/4)${v}`]), sum([-1, `(1/4)${v}`], [c, ""])],
      ],
      i,
    );
    return q(solve(left, s, right, v), solution(v, s, c), COLLECT_HINT);
  },
);

// ---------- 174, 175, 176: one-step inequalities ----------

const ADD_HINT =
  "Use the inverse operation on both sides. If the variable is on the right side, read the solution from right to left.";
const addOrSubtract = rotate(
  (i) => {
    const [v, a, x, s] = [
      at(LETTERS, i),
      ((i * 5) % 12) + 2,
      integerBoundary(i),
      at(MIXED_SIGNS, i),
    ];
    return q(solve(sum([1, v], [-a, ""]), s, num(x - a), v), solution(v, s, x), ADD_HINT);
  },
  (i) => {
    const [v, a, x, s] = [
      at(LETTERS, i + 3),
      ((i * 7) % 15) + 3,
      integerBoundary(i + 8),
      at(MIXED_SIGNS, i + 6),
    ];
    return q(solve(num(x + a), s, sum([1, v], [a, ""]), v), solution(v, REVERSED[s], x), ADD_HINT);
  },
  (i) => {
    const v = at(LETTERS, i + 6);
    const [a, x] = [round(((i * 7) % 9) + 1.3 + (i % 3) / 5, 1), round(((i * 5) % 11) - 5.6, 1)];
    const [s, c] = [at(MIXED_SIGNS, i + 3), i % 2 ? a : -a];
    return q(solve(sum([1, v], [c, ""]), s, num(x + c), v), solution(v, s, x), ADD_HINT);
  },
  (i) => {
    const [v, a, x, s] = [
      at(LETTERS, i + 1),
      ((i * 5) % 14) + 4,
      integerBoundary(i + 5),
      at(MIXED_SIGNS, i + 10),
    ];
    return q(
      solve(sum([i % 2 ? a : -a, ""], [1, v]), s, num(x + (i % 2 ? a : -a)), v),
      solution(v, s, x),
      ADD_HINT,
    );
  },
  (i) => {
    const [v, s, bottom] = [at(LETTERS, i + 5), at(MIXED_SIGNS, i + 8), at([3, 4, 5, 6, 8], i)];
    const [a, b] = [(i % (bottom - 1)) + 1, ((i * 5) % 17) - 8];
    const top = b === 0 ? 9 : b;
    const c = i % 2 ? a : -a;
    return q(
      `${solve(sum([1, v], [Math.sign(c), ratio(a, bottom)]), s, ratio(top, bottom), v)} Give the exact number.`,
      solution(v, s, (top - c) / bottom),
      ADD_HINT,
    );
  },
);

const FACTOR_HINT =
  "Use the inverse operation on both sides. Decide if you multiply or divide by a positive or a negative number. Test one value in the original inequality.";
/** The five forms of a one-step inequality with a factor of the given sign. */
const factor = (g: 1 | -1) => {
  const o = g > 0 ? 0 : 3;
  const task = (left: string, s: Sign, right: string, v: string, x: number, turned = false) =>
    q(
      turned ? solve(right, REVERSED[s], left, v) : solve(left, s, right, v),
      solution(v, direction(s, g), x),
      FACTOR_HINT,
    );
  return rotate(
    (i) => {
      const [v, m, x] = [at(LETTERS, i + o), ((i * 5) % 11) + 2, integerBoundary(i + o) || 12];
      return task(sum([g * m, v]), at(MIXED_SIGNS, i + o), num(g * m * x), v, x);
    },
    (i) => {
      const [v, m, x] = [at(LETTERS, i + 2), ((i * 3) % 8) + 2, integerBoundary(i + 7 + o) || -10];
      return task(
        sum([g, `${v}/${m}`]),
        at(MIXED_SIGNS, i + 5 + o),
        num(g * x),
        v,
        m * x,
        i % 3 === 1,
      );
    },
    (i) => {
      const [v, [p, r]] = [
        at(LETTERS, i + 5),
        at(
          [
            [2, 3],
            [3, 4],
            [5, 2],
            [4, 5],
            [3, 8],
            [7, 3],
          ],
          i,
        ),
      ];
      const k = ((i * 5) % 13) - 6 || 7;
      return task(
        sum([g, `(${p}/${r})${v}`]),
        at(MIXED_SIGNS, i + 2 + o),
        num(g * p * k),
        v,
        r * k,
      );
    },
    (i) => {
      const [v, m] = [at(LETTERS, i + 4), at([0.4, 1.5, 0.6, 2.5, 0.8, 1.2], i)];
      const x = integerBoundary(i + 4 + o) || 11;
      return task(sum([g * m, v]), at(MIXED_SIGNS, i + 9 + o), num(g * m * x), v, x, i % 3 === 2);
    },
    (i) => {
      const [v, m] = [at(LETTERS, i + 7), at([4, 6, 8, 9, 10, 12], i)];
      const top = [3, -10, 14, -15, 5, -9, 18, -21, 20, -8, 7, -30][i % 12];
      return task(
        sum([g * m, v]),
        at(MIXED_SIGNS, i + 7 + o),
        num(g * top),
        v,
        top / m,
        i % 4 === 1,
      );
    },
  );
};

// ---------- 177: sentences ----------

const PHRASES: Record<Sign, string[]> = {
  "<": ["is less than", "is smaller than", "is below"],
  "≤": ["is at most", "is no more than", "is less than or equal to"],
  ">": ["is greater than", "is more than", "is above"],
  "≥": ["is at least", "is no less than", "is greater than or equal to"],
};
const phrase = (s: Sign, i: number) => at(PHRASES[s], i);
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
const WORDS = ["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const parts: [text: string, value: number][] = [
  ["one third of a number", 1 / 3],
  ["the quotient of a number and 8", 1 / 8],
  ["twice a number", 2],
  ["three fourths of a number", 3 / 4],
  ["the product of −6 and a number", -6],
  ["a number divided by 5", 1 / 5],
  ["nine times a number", 9],
  ["one half of a number", 1 / 2],
  ["the product of a number and 7", 7],
  ["two fifths of a number", 2 / 5],
  ["the opposite of a number", -1],
  ["a number multiplied by 12", 12],
];
const SENTENCE_HINT =
  "Write the expression for the number first. Then decide which symbol has the same meaning as the comparison words.";
const sentences = rotate(
  (i) => {
    const [a, c, s] = [((i * 5) % 13) + 2, ((i * 7) % 31) - 18, at(MIXED_SIGNS, i)];
    const [text, b] = at<[string, number]>(
      [
        [`${a} more than a number`, a],
        [`${a} less than a number`, -a],
        [`the sum of a number and ${a}`, a],
        [`a number decreased by ${a}`, -a],
      ],
      i,
    );
    return q(
      `Let n be the number. Write an inequality for this sentence: “${capital(text)} ${phrase(s, i)} ${num(c)}.” Use the form n + b ? c.`,
      [["b", b], symbol("Symbol in place of ?", s), ["c", c]],
      SENTENCE_HINT,
    );
  },
  (i) => {
    const [text, a] = at(parts, i);
    const [c, s] = [((i * 11) % 29) - 9, at(MIXED_SIGNS, i + 5)];
    return q(
      `Let n be the number. Write an inequality for this sentence: “${capital(text)} ${phrase(s, i + 1)} ${num(c)}.” Use the form a · n ? c. A fraction such as 2/7 is possible.`,
      [["a", a], symbol("Symbol in place of ?", s), ["c", c]],
      SENTENCE_HINT,
    );
  },
  (i) => {
    const [a, b, c, s] = [
      (i % 7) + 2,
      ((i * 5) % 9) + 1,
      ((i * 9) % 37) - 14,
      at(MIXED_SIGNS, i + 2),
    ];
    const [text, k, d] = at<[string, number, number]>(
      [
        [`${WORDS[a]} times a number minus ${b}`, a, -b],
        [`${b} more than ${WORDS[a]} times a number`, a, b],
        [`${b} decreased by ${WORDS[a]} times a number`, -a, b],
        [`${b} less than ${WORDS[a]} times a number`, a, -b],
      ],
      i,
    );
    return q(
      `Let n be the number. Write an inequality for this sentence: “${capital(text)} ${phrase(s, i + 2)} ${num(c)}.” Use the form a · n + b ? c.`,
      [["a", k], ["b", d], symbol("Symbol in place of ?", s), ["c", c]],
      SENTENCE_HINT,
    );
  },
  (i) => {
    const [a, b] = [((i * 3) % 5) + 2, ((i * 4) % 7) + 5 + (i % 2)];
    const [c, s, minus] = [((i * 13) % 41) - 11, at(MIXED_SIGNS, i + 8), i % 4 > 1];
    const [name, o] = minus ? ["difference of", "−"] : ["sum of", "+"];
    const all = [
      [`${WORDS[a]} times the ${name} a number and ${b}`, `${a}(n ${o} ${b})`],
      [`the ${name} ${WORDS[a]} times a number and ${b}`, `${a}n ${o} ${b}`],
    ];
    const [text, correct] = all[i % 2];
    return q(
      `Let n be the number. Write an inequality for this sentence: “${capital(text)} ${phrase(s, i)} ${num(c)}.” Put the expression with n on the left side.`,
      [
        choice("Left side", correct, all[1 - (i % 2)][1], `${b}n ${o} ${a}`, `${b}(n ${o} ${a})`),
        symbol("Symbol", s),
        ["Right side", c],
      ],
      SENTENCE_HINT,
    );
  },
  (i) => {
    const [a, b] = [(i % 6) + 2, ((i * 7) % 12) + 3];
    const [c, s] = [((i * 10) % 43) - 15, at(MIXED_SIGNS, i + 10)];
    return q(
      `Let n be the number. Write an inequality for this sentence: “The number ${num(c)} ${phrase(s, i)} the ${i % 2 ? "sum of" : "difference of"} ${WORDS[a]} times a number and ${b}.” Use the form a · n + b ? c, with ${num(c)} on the right side.`,
      [["a", a], ["b", i % 2 ? b : -b], symbol("Symbol in place of ?", REVERSED[s])],
      "Write the inequality in the order of the sentence first. Then exchange the two sides. Keep the same meaning.",
    );
  },
);

// ---------- 178: contexts ----------

type Story = [
  text: (a: number, b: number, c: number) => string,
  variable: string,
  sign: Sign,
  /** a · x + b ? c */
  numbers: [a: number, b: number, c: number][],
];
const twoPartStories: Story[] = [
  [
    (a, b, c) =>
      `A company charges $${b} plus $${a} for each hour to rent a metal detector. Jay has only $${c}.`,
    "x is the number of hours",
    "≤",
    [
      [2, 15, 35],
      [4, 18, 60],
      [3, 22, 52],
    ],
  ],
  [
    (a, b, c) =>
      `Ana has $${b} in a savings account. She adds $${a} each week. She wants to have at least $${c}.`,
    "x is the number of weeks",
    "≥",
    [
      [25, 140, 500],
      [18, 65, 300],
      [40, 210, 900],
    ],
  ],
  [
    (a, b, c) =>
      `A taxi ride costs ${money(b)} plus ${money(a)} for each kilometer. Leo wants to pay less than ${money(c)}.`,
    "x is the number of kilometers",
    "<",
    [
      [2.5, 4, 30],
      [1.75, 6, 25],
      [3, 5.5, 40],
    ],
  ],
  [
    (a, b, c) =>
      `A hiker is at a height of ${b} m. The hiker climbs ${a} m each minute. The hiker wants to go above ${c} m.`,
    "x is the time in minutes",
    ">",
    [
      [12, 850, 1500],
      [9, 420, 1000],
      [15, 1130, 2000],
    ],
  ],
];
const lossStories: Story[] = [
  [
    (a, b, c) =>
      `A lake has a depth of ${b} m. The depth decreases by ${-a} m each month. Boats can sail while the depth is at least ${c} m.`,
    "x is the time in months",
    "≥",
    [
      [-0.5, 14, 6],
      [-0.8, 21, 9],
      [-1.2, 30, 12],
    ],
  ],
  [
    (a, b, c) =>
      `A gift card has $${b}. Each lunch uses $${-a}. The card gives a warning when less than $${c} remains.`,
    "x is the number of lunches",
    "<",
    [
      [-9, 100, 20],
      [-12, 150, 25],
      [-7, 80, 10],
    ],
  ],
  [
    (a, b, c) =>
      `The temperature is ${b} °C. It decreases by ${-a} °C each hour. A plant is safe while the temperature is above ${c} °C.`,
    "x is the time in hours",
    ">",
    [
      [-2, 17, 3],
      [-1.5, 22, 5],
      [-3, 28, 4],
    ],
  ],
  [
    (a, b, c) =>
      `A printer has ${b} sheets of paper. Each report uses ${-a} sheets. The office orders paper when ${c} sheets or fewer remain.`,
    "x is the number of reports",
    "≤",
    [
      [-14, 500, 80],
      [-22, 750, 100],
      [-9, 300, 45],
    ],
  ],
];
const oneFactorStories: Story[] = [
  [
    (a, _, c) => `Each bus holds ${a} students. A school needs seats for at least ${c} students.`,
    "x is the number of buses",
    "≥",
    [
      [48, 0, 310],
      [36, 0, 250],
      [52, 0, 400],
    ],
  ],
  [
    (a, _, c) => `A box has a mass of ${a} kg. A shelf can hold no more than ${c} kg.`,
    "x is the number of boxes",
    "≤",
    [
      [7, 0, 90],
      [4.5, 0, 60],
      [12, 0, 175],
    ],
  ],
  [
    (a, _, c) => `A cyclist rides ${a} km each hour. The cyclist wants to ride more than ${c} km.`,
    "x is the number of hours",
    ">",
    [
      [18, 0, 60],
      [22, 0, 95],
      [16, 0, 72],
    ],
  ],
  [
    (a, _, c) =>
      `A cook uses ${a} cups of flour for each cake. The cook wants to use fewer than ${c} cups.`,
    "x is the number of cakes",
    "<",
    [
      [2.5, 0, 24],
      [3, 0, 40],
      [1.75, 0, 18],
    ],
  ],
];
const oneTermStories: Story[] = [
  [
    (_, b, c) =>
      `An elevator already carries ${b} kg. A worker adds a machine. The total mass must not be greater than ${c} kg.`,
    "x is the mass of the machine in kilograms",
    "≤",
    [
      [1, 240, 600],
      [1, 315, 750],
      [1, 180, 500],
    ],
  ],
  [
    (_, b, c) =>
      `Tia spends $${-b} from her account. The balance after this must be at least $${c}.`,
    "x is the balance in dollars before she spends the money",
    "≥",
    [
      [1, -45, 100],
      [1, -72, 150],
      [1, -38, 60],
    ],
  ],
  [
    (_, b, c) =>
      `A diver is at a height of ${num(b)} m. This is ${-b} m below sea level. The diver goes up and stays below ${num(c)} m.`,
    "x is the change in height in meters",
    "<",
    [
      [1, -30, -5],
      [1, -26, -8],
      [1, -41, -12],
    ],
  ],
  [
    (_, b, c) =>
      `A team already has ${b} points. The team needs a total of more than ${c} points to win.`,
    "x is the number of points that the team still gets",
    ">",
    [
      [1, 57, 80],
      [1, 34, 65],
      [1, 112, 150],
    ],
  ],
];
const joinedStories: Story[] = [
  [
    (a, b, c) =>
      `One ticket costs $${a - 5} and one lunch costs $5. Each student gets one ticket and one lunch. The bus costs $${b} for the class. The class can spend at most $${c}.`,
    "x is the number of students",
    "≤",
    [
      [14, 70, 250],
      [17, 95, 420],
      [13, 110, 365],
    ],
  ],
  [
    (a, b, c) =>
      `A club sells shirts for $${a + 6} each. Each shirt costs the club $6. The club also pays $${-b} for a machine. The profit must be more than $${c}.`,
    "x is the number of shirts that the club sells",
    ">",
    [
      [9, -80, 200],
      [11, -140, 350],
      [8, -65, 175],
    ],
  ],
  [
    (a, b, c) =>
      `A bottle machine fills ${a + 3} bottles each minute, and 3 of them break. There are ${b} good bottles now. A store needs at least ${c} good bottles.`,
    "x is the time in minutes",
    "≥",
    [
      [22, 60, 500],
      [37, 85, 900],
      [15, 40, 350],
    ],
  ],
  [
    (a, b, c) =>
      `Rosa reads ${a - 4} pages each morning and 4 pages each evening. She has already read ${b} pages of a book. Her total after x more days is still fewer than ${c} pages.`,
    "x is the number of days from now",
    "<",
    [
      [16, 48, 220],
      [19, 35, 180],
      [13, 72, 260],
    ],
  ],
];
const story = (rows: Story[], i: number, turn = 0) => {
  const [text, variable, s, numbers] = at(rows, i + turn);
  const [a, b, c] = at(numbers, Math.floor(i / rows.length));
  const form = b === 0 ? "a · x ? c" : a === 1 ? "x + b ? c" : "a · x + b ? c";
  const fields: Field[] = [];
  if (a !== 1) fields.push(["a", a]);
  if (b !== 0) fields.push(["b", b]);
  fields.push(symbol("Symbol in place of ?", s), ["c", c]);
  return q(
    `${text(a, b, c)} The variable ${variable}. Write an inequality for this situation. Use the form ${form}.`,
    fields,
    "Write an expression for the total or for the amount that remains. A decrease gives a negative number. Then find the words that compare this expression with a limit.",
  );
};
const contexts = rotate(
  (i) => story(twoPartStories, i),
  (i) => story(oneFactorStories, i, 1),
  (i) => story(lossStories, i, 2),
  (i) => story(oneTermStories, i, 3),
  (i) => story(joinedStories, i),
);

// ---------- 181: Distributive Property ----------

const products = (inside: string, x: number, constant: number, v: string): Field[] => [
  [`Coefficient of ${v} when you write ${inside} without parentheses`, x],
  [`Constant when you write ${inside} without parentheses`, constant],
];
const DISTRIBUTE_HINT =
  "Multiply each term in the parentheses by the factor. Use the sign of the factor for each product. Then solve the inequality.";
const distribute = rotate(
  (i) => {
    const [v, s] = [at(LETTERS, i + 1), at(MIXED_SIGNS, i)];
    const [a, b, c] = [(i % 4) + 2, ((i * 3) % 5) + 2, ((i * 5) % 11) - 5 || 6];
    const e = ((i * 7) % 5) + 1;
    const inside = `−${a}(${sum([b, v], [c, ""])})`;
    return q(
      solve(inside, s, sum([e, v]), v),
      [...products(inside, -a * b, -a * c, v), ...solution(v, REVERSED[s], (-a * c) / (e + a * b))],
      DISTRIBUTE_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i), at(MIXED_SIGNS, i + 4)];
    const [a, c, d, x] = [(i % 5) + 2, ((i * 4) % 9) - 4 || 5, (i % 7) + 3, integerBoundary(i + 3)];
    const inside = `−${a}(${sum([1, v], [c, ""])})`;
    return q(
      solve(`${d} − ${a}(${sum([1, v], [c, ""])})`, s, num(d - a * (x + c)), v),
      [...products(inside, -a, -a * c, v), ...solution(v, REVERSED[s], x)],
      DISTRIBUTE_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 6), at(MIXED_SIGNS, i + 9)];
    const [a, b, c, d] = [(i % 4) + 3, (i % 3) + 2, ((i * 7) % 13) - 6 || 8, ((i * 5) % 9) + 2];
    const x = integerBoundary(i + 11);
    const inside = `${a}(${sum([b, v], [c, ""])})`;
    return q(
      solve(`${inside} − ${d}`, s, num(a * (b * x + c) - d), v),
      [...products(inside, a * b, a * c, v), ...solution(v, s, x)],
      DISTRIBUTE_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 3), at(MIXED_SIGNS, i + 7)];
    const [p, r] = at(
      [
        [2, 3],
        [1, 2],
        [3, 4],
        [4, 5],
        [3, 2],
      ],
      i,
    );
    const [k, c, x] = [(i % 3) + 1, ((i * 5) % 7) - 3 || 4, integerBoundary(i + 6)];
    const inside = `−(${p}/${r})(${sum([k * r, v], [c * r, ""])})`;
    return q(
      solve(inside, s, num(-p * (k * x + c)), v),
      [...products(inside, -p * k, -p * c, v), ...solution(v, REVERSED[s], x)],
      DISTRIBUTE_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 5), at(MIXED_SIGNS, i + 2)];
    const [b, c, d, x] = [
      (i % 5) + 2,
      ((i * 3) % 11) + 2,
      ((i * 7) % 10) + 3,
      integerBoundary(i + 14),
    ];
    const inside = `−(${sum([c, ""], [-b, v])})`;
    return q(
      solve(`${d} − (${sum([c, ""], [-b, v])})`, s, num(d - c + b * x), v),
      [...products(inside, b, -c, v), ...solution(v, s, x)],
      DISTRIBUTE_HINT,
    );
  },
);

// ---------- 182: no solution or all real numbers ----------

const SETS = ["No solution", "All real numbers", "Some numbers, but not all numbers"];
const CANCEL_HINT =
  "Simplify each side. Then move the variable terms to one side. If they cancel, decide if the statement with the two numbers is true.";
/** The solution set of (slope · x + gap ? 0). */
const setOf = (slope: number, gap: number, s: Sign) => (slope ? 2 : holds(gap, s, 0) ? 1 : 0);
const GAPS = [0, 4, -3, 0, 5, -6, 0, 2, -1, 7, -4];
const TRUE_STATEMENTS = [
  true,
  false,
  false,
  true,
  false,
  true,
  true,
  false,
  false,
  true,
  true,
  false,
];
/** A difference of the two numbers that makes the last statement true or false. */
const gapFor = (s: Sign, i: number, turn = 0) => {
  const pass = at(TRUE_STATEMENTS, i + turn);
  return at(
    GAPS.filter((g) => holds(g, s, 0) === pass),
    i,
  );
};
const classify = rotate(
  (i) => {
    const [v, s] = [at(LETTERS, i), at(MIXED_SIGNS, i + (i > 7 ? 2 : 0))];
    const kind = (i * 2 + Math.floor(i / 3)) % 3;
    const [a, b, c, d] = [(i % 4) + 2, ((i * 3) % 5) + 1, ((i * 5) % 9) - 4 || 6, (i % 6) + 3];
    // Kind 2 keeps a variable term. The terms cancel in the other kinds.
    const slope = kind === 2 ? a * b + (i % 2 ? 1 : -1) : a * b;
    const gap = gapFor(s, i);
    const constant = a * c + d;
    return q(
      `Solve ${a}(${sum([b, v], [c, ""])}) + ${d} ${s} ${sum([slope, v], [constant - gap, ""])}. Classify the solution set.`,
      [
        ["Constant on the left side after you simplify", constant],
        [`Coefficient of ${v} after you move all terms with ${v} to the left side`, a * b - slope],
        ["Solution set", SETS[setOf(a * b - slope, gap, s)], SETS],
      ],
      CANCEL_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 3), at(MIXED_SIGNS, i + 1)];
    const [a, b, c] = [(i % 5) + 2, ((i * 3) % 4) + 1, ((i * 7) % 11) - 5 || 7];
    const gap = gapFor(s, i, 5);
    const left = sum([a * b, v], [a * c + gap, ""]);
    const right = `${a}(${sum([c, ""], [b, v])})`;
    const names = SETS.slice(0, 2).concat("One number");
    return q(
      `Solve ${left} ${s} ${right}. Then replace ${s} with ${OPPOSITE[s]} and solve the new inequality.`,
      [
        ["Constant on the right side after you simplify", a * c],
        [`Solution set with ${s}`, names[setOf(0, gap, s)], names],
        [`Solution set with ${OPPOSITE[s]}`, names[setOf(0, gap, OPPOSITE[s])], names],
      ],
      CANCEL_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 5), at(MIXED_SIGNS, i + 4)];
    const [a, b, c] = [(i % 6) + 2, ((i * 3) % 5) + 2, ((i * 5) % 13) - 6 || 9];
    const gap = gapFor(s, i, 2);
    const names = SETS.slice(0, 2).concat("One number");
    const end = -a * c - gap;
    const right = `k${v}${end ? (end > 0 ? " + " : " − ") + Math.abs(end) : ""}`;
    return q(
      `In the inequality −${a}(${sum([b, v], [c, ""])}) ${s} ${right}, k is a number. Find the value of k that makes the variable terms cancel. Then find the solution set for this value of k.`,
      [
        ["k", -a * b],
        ["Constant on the left side after you simplify", -a * c],
        ["Solution set", names[setOf(0, gap, s)], names],
      ],
      CANCEL_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 2), at(["<", "≥", ">", "≤", "≥", "<", "≤", ">"] as Sign[], i)];
    const [a, b, d] = [(i % 5) + 2, ((i * 3) % 7) + 1, ((i * 5) % 8) + 1];
    const limit = a * b + d;
    // Left side: product + d. Right side: a·v + c.
    const greater = s === ">" || s === "≥";
    const strict = s === "<" || s === ">";
    const all = greater ? (strict ? limit - 1 : limit) : strict ? limit + 1 : limit;
    const none = greater ? all + 1 : all - 1;
    const text = (g: boolean, set: string) => `${g ? "Greatest" : "Least"} integer c for ${set}`;
    return q(
      `In the inequality ${a}(${v} + ${b}) + ${d} ${s} ${a}${v} + c, c is an integer. The solution set depends on c.`,
      [
        ["Constant on the left side after you simplify", limit],
        [text(greater, "the solution set “all real numbers”"), all],
        [text(!greater, "the result “no solution”"), none],
      ],
      "Simplify the left side and cancel the variable terms. Then find the integers c that make the remaining statement true.",
    );
  },
);

// ---------- 186: collect terms ----------

const SIMPLIFY_HINT =
  "Combine like terms on each side. Then put the variable terms on one side and the numbers on the other side. Check the sign of the number that you divide by.";
const collect = rotate(
  (i) => {
    const [v, s] = [at(LETTERS, i), at(MIXED_SIGNS, i)];
    const [m, gap, b, x] = [
      (i % 6) + 2,
      (i % 4) + 2,
      ((i * 5) % 17) - 8 || 9,
      integerBoundary(i + 1),
    ];
    return q(
      solve(sum([m, v], [b, ""]), s, sum([m + gap, v], [b - gap * x, ""]), v),
      solution(v, REVERSED[s], x),
      SIMPLIFY_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 2), at(MIXED_SIGNS, i + 5)];
    const [m, k, b, x] = [
      (i % 5) + 2,
      (i % 4) + 4 + (i % 5) + 2,
      ((i * 3) % 13) + 1,
      integerBoundary(i + 8),
    ];
    return q(
      solve(sum([m, v], [b, ""], [-k, v]), s, num((m - k) * x + b), v),
      solution(v, REVERSED[s], x),
      SIMPLIFY_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 4), at(MIXED_SIGNS, i + 9)];
    const [m, k] = [5.6 + (i % 4) * 0.7, 2.5 - (i % 3) * 0.4];
    const [b, x] = [1.5 + ((i * 3) % 7), ((i * 5) % 11) - 5 || 6];
    return q(
      solve(
        sum([round(m, 1), v], [b, ""]),
        s,
        sum([round(k, 1), v], [round((m - k) * x + b, 1), ""]),
        v,
      ),
      solution(v, s, x),
      SIMPLIFY_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 6), at(MIXED_SIGNS, i + 2)];
    const [a, b, c] = [(i % 4) + 2, (i % 3) + 1, ((i * 5) % 4) + 1];
    const [d, e, x] = [((i * 7) % 12) + 2, ((i * 5) % 9) + 1, integerBoundary(i + 15)];
    const k = a + b + c;
    return q(
      solve(sum([a, v], [d, ""], [b, v]), s, sum([k * x + d + e, ""], [-c, v], [-e, ""]), v),
      solution(v, s, x),
      SIMPLIFY_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 1), at(MIXED_SIGNS, i + 7)];
    const [m, r] = at(
      [
        [-1, 2],
        [2, 3],
        [-3, 4],
        [1, 5],
        [-5, 2],
        [3, 5],
      ],
      i,
    );
    const [b, x] = [((i * 3) % 14) - 6 || 8, r * (((i * 5) % 9) - 4 || 5)];
    // Seeds alternate between a positive and a negative variable term on the right side.
    const k = ((i % 3) + 1) * (i % 2 ? -1 : 1);
    const slope = m / r - k;
    return q(
      solve(
        sum([Math.sign(m), `(${Math.abs(m)}/${r})${v}`], [b, ""]),
        s,
        sum([k, v], [Math.round((m * x) / r - k * x + b), ""]),
        v,
      ),
      solution(v, direction(s, slope), x),
      SIMPLIFY_HINT,
    );
  },
);

// ---------- 187: all steps ----------

const FULL_HINT =
  "Use the Distributive Property first. Combine like terms on each side. Then collect the variable terms and use inverse operations.";
const fullSolution = rotate(
  (i) => {
    const [v, s] = [at(LETTERS, i + 1), at(MIXED_SIGNS, i)];
    const [m, a, b, k] = [(i % 4) + 8, (i % 5) + 3, ((i * 3) % 7) + 1, (i % 3) + 6 + (i % 4)];
    const [slope, x] = [m - a - k, ((i * 5) % 11) - 5];
    return q(
      solve(`${sum([m, v])} − ${a}(${v} + ${b})`, s, sum([k, v], [slope * x - a * b, ""]), v),
      solution(v, direction(s, slope), x),
      FULL_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 3), at(MIXED_SIGNS, i + 5)];
    const [a, b, c, d] = [(i % 3) + 2, (i % 4) + 2, (i % 5) + 2, ((i * 3) % 4) + 1];
    const slope = a * b + c * d;
    const [e, x] = [((i * 5) % 9) - 4 || 5, ((i * 4) % 9) - 4];
    // a(bx + e) ? −c(dx + r) + t, where t makes the solution x.
    const r = ((i * 7) % 8) - 3 || 6;
    return q(
      solve(
        `${a}(${sum([b, v], [e, ""])})`,
        s,
        `${num(slope * x + a * e + c * r)} − ${c}(${sum([d, v], [r, ""])})`,
        v,
      ),
      solution(v, s, x),
      FULL_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 5), at(MIXED_SIGNS, i + 9)];
    const [r, m, k] = [at([6, 4, 3, 5, 2], i), (i % 3) + 2, (i % 4) + 2];
    const [b, d] = [((i * 7) % 15) - 7 || 8, ((i * 3) % 8) + 1];
    // (mx + b)/r ? −kx + d
    return q(
      `${solve(`(${sum([m, v], [b, ""])})/${r}`, s, sum([-k, v], [d, ""]), v)} Give the exact number.`,
      solution(v, s, (r * d - b) / (m + r * k)),
      "Multiply both sides by the denominator. Use the Distributive Property on the right side. Then collect the variable terms.",
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 7), at(MIXED_SIGNS, i + 3)];
    const [a, b, c, rate] = [
      at([0.5, 1.5, 0.2, 2.5], i),
      (i % 3) + 2,
      2 * (((i * 5) % 7) + 1),
      (i % 5) + 3,
    ];
    const e = rate === a * b ? rate + 1 : rate;
    const slope = a * b - e;
    const x = 2 * (((i * 3) % 7) - 3) || 8;
    return q(
      solve(`${a}(${sum([b, v], [-c, ""])})`, s, sum([e, v], [round(slope * x - a * c, 4), ""]), v),
      solution(v, direction(s, slope), x),
      FULL_HINT,
    );
  },
  (i) => {
    const [v, s] = [at(LETTERS, i + 2), at(MIXED_SIGNS, i + 7)];
    const [d, a, b, c] = [(i % 7) + 2, (i % 4) + 2, ((i * 5) % 9) + 1, ((i * 3) % 5) + 1];
    const [m, x] = [a + 2 + (i % 4), integerBoundary(i + 12)];
    // d − a(b − x) + cx ? (a + c + 1 or more)x + number
    const slope = a - m;
    return q(
      solve(
        `${d} − ${a}(${b} − ${v}) ${"+"} ${sum([c, v])}`,
        s,
        sum([m + c, v], [slope * x + d - a * b, ""]),
        v,
      ),
      solution(v, direction(s, slope), x),
      FULL_HINT,
    );
  },
);

// ---------- 225, 226, 233: graphs of lines ----------

/** The part of the line through (px, py) that is inside the square from −5 to 5. */
function segment([px, py]: Point, [dx, dy]: Point): Point[] {
  const limits = [
    dx ? [(-5 - px) / dx, (5 - px) / dx] : [],
    dy ? [(-5 - py) / dy, (5 - py) / dy] : [],
  ].filter((pair) => pair.length);
  const start = Math.max(...limits.map((pair) => Math.min(...pair)));
  const stop = Math.min(...limits.map((pair) => Math.max(...pair)));
  return [start, stop].map((t): Point => [round(px + t * dx, 5), round(py + t * dy, 5)]);
}
/** Two grid points of a line. They are not the common point. */
const gridPoints = ([px, py]: Point, [dx, dy]: Point) =>
  [1, -1, 2, -2, 3, -3]
    .map((k): Point => [px + k * dx, py + k * dy])
    .filter(([x, y]) => Math.abs(x) <= 5 && Math.abs(y) <= 5)
    .slice(0, 2)
    .map(point)
    .join(" and ");
const twoLines = (meet: Point, solid: Point, dashed: Point): Chart => ({
  kind: "curve",
  points: segment(meet, solid),
  comparison: segment(meet, dashed),
  description: `A solid line through ${gridPoints(meet, solid)}. A dashed line through ${gridPoints(meet, dashed)}.`,
});
const steps: [Point, Point][] = [
  [
    [1, 1],
    [1, -1],
  ],
  [
    [1, 2],
    [2, -1],
  ],
  [
    [2, 1],
    [1, -2],
  ],
  [
    [1, 0],
    [1, 2],
  ],
  [
    [1, -1],
    [2, 1],
  ],
  [
    [1, -3],
    [1, 1],
  ],
  [
    [2, -1],
    [1, 1],
  ],
  [
    [1, 2],
    [1, -1],
  ],
];
const meetings: Point[] = [
  [2, 1],
  [-1, 3],
  [3, -2],
  [-2, -3],
  [1, 2],
  [-3, 1],
  [0, -2],
  [2, 3],
  [-1, -1],
  [1, -3],
  [-2, 2],
  [3, 0],
  [-3, -2],
  [0, 3],
  [2, -1],
];
const plane = (l: Line) => `y = ${line(l)}`;
/** Slope-intercept text for a line through a point, with an integer intercept. */
const slopeForm = ([px, py]: Point, [dx, dy]: Point) => {
  const b = py - (dy * px) / dx;
  const m =
    dx === 1 ? sum([dy, "x"], [b, ""]) : sum([Math.sign(dy), `(${Math.abs(dy)}/${dx})x`], [b, ""]);
  return `y = ${m}`;
};
const GRAPH_HINT =
  "Draw each line on the same coordinate plane. The solution is the point that belongs to both lines.";
const systemGraph = rotate(
  (i) => {
    const meet = at(meetings, i);
    const [solid, dashed] = at(steps, i);
    const kind = (i * 2) % 3;
    const move = (d: Point, k: number): Point => [meet[0] + k * d[0], meet[1] + k * d[1]];
    const test = kind === 2 ? move(solid, 1) : kind === 1 ? [meet[0], meet[1] + 1] : meet;
    return q(
      `The graph shows a system of two linear equations. The solid line is the graph of one equation. The dashed line is the graph of the other equation. Find the solution of the system. Then test the point ${kind ? point(test) : "that you found"}.`,
      [
        ["Solution, x-coordinate", meet[0]],
        ["Solution, y-coordinate", meet[1]],
        [
          "Number of equations that the test point makes true",
          ["2", "0", "1"][kind],
          ["0", "1", "2"],
        ],
      ],
      "A point on a line makes the equation of that line true. A solution must make both equations true.",
      twoLines(meet, solid, dashed),
    );
  },
  (i) => {
    const meet = at(meetings, i + 4);
    const [m, k] = at(
      [
        [2, -1],
        [1, -2],
        [-1, 3],
        [-3, 1],
        [0, 2],
        [3, -1],
        [1, -1],
        [-2, 2],
      ] as Line[],
      i,
    );
    const [x, y]: Point = [meet[0] + (i % 2), meet[1]];
    return q(
      `Graph ${plane([m, y - m * x])} and ${plane([k, y - k * x])} on paper. Find the solution of the system.`,
      [
        ["Solution, x-coordinate", x],
        ["Solution, y-coordinate", y],
      ],
      GRAPH_HINT,
    );
  },
  (i) => {
    const [x, y] = at(meetings, i + 9);
    const [a, b] = at(
      [
        [1, 1],
        [2, 1],
        [1, -1],
        [3, 1],
        [1, 2],
        [2, -1],
        [1, -2],
      ],
      i,
    );
    const m = a * b > 0 ? 1 : -2;
    return q(
      `Graph ${sum([a, "x"], [b, "y"])} = ${num(a * x + b * y)} and ${plane([m, y - m * x])} on paper. Find the solution of the system.`,
      [
        ["Solution, x-coordinate", x],
        ["Solution, y-coordinate", y],
      ],
      "For the first line, find its two intercepts or solve the equation for y. Draw the two lines. Then read their common point.",
    );
  },
  (i) => {
    // Lines with a fraction slope, through a point with an even x-coordinate.
    const [x, y]: Point = [2 * (((i * 3) % 5) - 2), ((i * 5) % 7) - 3];
    const [a, b]: Point[] = [
      [2, i % 2 ? 1 : -1],
      at(
        [
          [1, 2],
          [1, -1],
          [2, 3],
          [1, 1],
          [1, -3],
        ] as Point[],
        i,
      ),
    ];
    return q(
      `Graph ${slopeForm([x, y], a)} and ${slopeForm([x, y], b)} on paper. Find the solution of the system.`,
      [
        ["Solution, x-coordinate", x],
        ["Solution, y-coordinate", y],
      ],
      GRAPH_HINT,
    );
  },
);

const COUNTS = ["No solution", "One solution", "Infinitely many solutions"];
const count = (label: string, n: number): Field => [label, COUNTS[n], COUNTS];
const common = ([m, b]: Line, [n, c]: Line) => (m !== n ? 1 : b === c ? 2 : 0);
const lineSets: [Line, Line, Line][] = [
  [
    [1, 2],
    [1, -1],
    [-1, 1],
  ],
  [
    [-1, 2],
    [-1, -2],
    [-1, 2],
  ],
  [
    [1, 1],
    [-2, -2],
    [1, 1],
  ],
  [
    [0.5, 3],
    [0.5, -2],
    [0.5, -2],
  ],
  [
    [-2, 3],
    [1, 0],
    [1, 0],
  ],
  [
    [1, -2],
    [-1, 2],
    [1, 1],
  ],
  [
    [2, -1],
    [2, -4],
    [-0.5, 2],
  ],
  [
    [0, 3],
    [0, -2],
    [0, 1],
  ],
  [
    [-1, 0],
    [0.5, 1.5],
    [-1, 3],
  ],
  [
    [2, 2],
    [0, -1],
    [2, -2],
  ],
  [
    [-0.5, 1],
    [1, 2],
    [1, -2],
  ],
  [
    [-1, -2],
    [-1, 3],
    [-1, 1],
  ],
  [
    [3, 0],
    [3, -3],
    [3, -3],
  ],
  [
    [1, 3],
    [1, 0],
    [1, 3],
  ],
  [
    [0, 2],
    [2, 0],
    [0, 2],
  ],
  [
    [-2, 0],
    [1, 3],
    [1, -3],
  ],
  [
    [-1, 1],
    [1, -1],
    [1, -1],
  ],
  [
    [0.5, 0],
    [-1, 3],
    [0.5, 2],
  ],
  [
    [2, 1],
    [2, -3],
    [-1, 1],
  ],
  [
    [-3, 2],
    [-3, -1],
    [-3, -1],
  ],
];
const rows = (l: Line) => [-2, 2].map((x) => point([x, l[0] * x + l[1]])).join(" and ");
const cut = (l: Line) => segment([0, l[1]], [1, l[0]]);
const solutionCount = rotate(
  (i) => {
    const [a, b, c] = at(lineSets, i);
    return q(
      `The graph shows parts of three lines. Each line continues in both directions. Line A is solid and crosses the y-axis at ${num(a[1])}. Line B is solid and crosses the y-axis at ${num(b[1])}. Line C is dashed. If line C is the same line as A or B, the picture shows only the solid line. How many solutions does each system have?`,
      [
        count("System of line A and line B", common(a, b)),
        count("System of line A and line C", common(a, c)),
        count("System of line B and line C", common(b, c)),
      ],
      "Each common point is one solution. Follow the two lines of one system. Compare their directions.",
      {
        kind: "curve",
        points: [...cut(a), ...cut(b)],
        split: 2,
        comparison: cut(c),
        description: `Solid line A goes through ${rows(a)}. Solid line B goes through ${rows(b)}. Dashed line C goes through ${rows(c)}.`,
      },
    );
  },
  (i) => {
    const kind = (i * 2) % 3;
    const m = at([2, -1, 3, 1, -2], i);
    const b = ((i * 3) % 7) - 3;
    const n = kind === 1 ? m + (i % 2 ? 1 : -1) || 3 : m;
    const c = kind === 2 ? b : b + (i % 2 ? 4 : -3) || 5;
    const k = (i % 3) + 1;
    return q(
      `Graph ${plane([m, b])} and ${sum([k * n, "x"], [-k, "y"])} = ${num(-k * c)} on paper. Use your graph to find the number of solutions of the system.`,
      [
        ["y-coordinate where the second line crosses the y-axis", c],
        ["y-coordinate of the second line at x = 1", n + c],
        count("Number of solutions", kind),
      ],
      "Find two points of the second line and draw it. Then decide if the lines meet at one point, never meet or are the same line.",
    );
  },
  (i) => {
    const kind = (i + Math.floor(i / 6)) % 3;
    const m = at([1, -1, 2, 0, -2, 1], i);
    const [b, x1] = [((i * 2) % 5) - 2, at([1, -1, 2, -2], i)];
    const n = kind === 1 ? m + (m > 0 ? -2 : 2) : m;
    // The common point and the points at x = −1 and x = 1 stay inside the picture.
    const x0 =
      [x1, -x1, 1].find((x) => {
        const y = m * x + b;
        return Math.abs(y) <= 4 && [-1, 1].every((t) => Math.abs(y + n * (t - x)) <= 5);
      }) ?? -1;
    const c = kind === 2 ? b : kind === 1 ? b - (n - m) * x0 : b + (b > 0 ? -3 : 2);
    const [solid, dashed]: Line[] = [
      [m, b],
      [n, c],
    ];
    const gap = (x: number) => Math.abs((n - m) * x + c - b);
    return q(
      `The graph shows a system of two linear equations as a solid line and a dashed line. If the two lines are the same line, the picture shows only the solid line. Read the vertical distance between the lines at x = −1 and at x = 1. Then find the number of solutions.`,
      [
        ["Vertical distance at x = −1", gap(-1)],
        ["Vertical distance at x = 1", gap(1)],
        count("Number of solutions", kind),
      ],
      "Count the units from one line to the other line at each value of x. Then follow both lines through the whole picture.",
      {
        kind: "curve",
        points: cut(solid),
        comparison: cut(dashed),
        description: `The solid line goes through ${rows(solid)}. The dashed line goes through ${rows(dashed)}.`,
      },
    );
  },
);

const SIDES_HINT =
  "Graph y = left side and y = right side. The two sides are equal at the x-coordinate of the common point.";
const equationGraph = rotate(
  (i) => {
    const [m, k] = at(
      [
        [2, 1],
        [3, 1],
        [-1, 2],
        [1, -2],
        [4, 1],
        [-2, 1],
        [2, -1],
      ] as Line[],
      i,
    );
    const [x, y] = [((i * 5) % 13) - 5, ((i * 7) % 17) - 6];
    const [b, c] = [y - m * x, y - k * x];
    return q(
      `Write and graph a system of two equations to solve ${line([m, b])} = ${sum([c, ""], [k, "x"])}. The first equation is y = ${line([m, b])}. Write the second equation in the form y = ax + b. Use the graph to find the solution.`,
      [
        ["a", k],
        ["b", c],
        ["y-coordinate of the common point", y],
        ["Solution of the equation, x =", x],
      ],
      SIDES_HINT,
    );
  },
  (i) => {
    const meet = at(meetings, i + 6);
    const [solid, dashed] = at(steps, i + 3);
    const text = (d: Point) => slopeSide(meet, d);
    return q(
      `The graph shows a system for the equation ${text(solid)} = ${text(dashed)}. The solid line is the graph of y = ${text(solid)}. The dashed line is the graph of y = ${text(dashed)}. Use the graph to solve the equation.`,
      [
        ["Solution of the equation, x =", meet[0]],
        ["Value of each side of the equation at the solution", meet[1]],
      ],
      SIDES_HINT,
      twoLines(meet, solid, dashed),
    );
  },
  (i) => {
    const [m, x] = [at([2, -3, 1, 4, -2, 3, -1], i), ((i * 5) % 9) - 4];
    const y = ((i * 4) % 11) - 5;
    return q(
      `Solve ${line([m, y - m * x])} = ${num(y)} with a graph. Write and graph one equation for each side.`,
      [
        ["y-coordinate of the common point", y],
        ["y-coordinate where the line for the left side crosses the y-axis", y - m * x],
        ["Solution of the equation, x =", x],
      ],
      "The right side gives a line with the same y-coordinate at each point. Find where the other line meets it.",
    );
  },
  (i) => {
    const [x, y]: Point = [2 * (((i * 3) % 7) - 3), ((i * 5) % 9) - 4];
    const [a, b]: Point[] = [
      [2, i % 2 ? -1 : 1],
      at(
        [
          [1, 1],
          [1, -2],
          [2, 3],
          [1, -1],
          [1, 3],
        ] as Point[],
        i,
      ),
    ];
    return q(
      `Solve ${slopeSide([x, y], a)} = ${slopeSide([x, y], b)} with a graph. Graph one line for each side. Then read the common point.`,
      [
        ["y-coordinate of the common point", y],
        ["Solution of the equation, x =", x],
      ],
      SIDES_HINT,
    );
  },
);
function slopeSide(p: Point, d: Point) {
  return slopeForm(p, d).slice(4);
}

// ---------- 263: initial value ----------

const START_HINT =
  "Use the input 0. A positive base to the power 0 equals 1. Then do the other operations of the rule.";
type Model = [
  text: string,
  letter: string,
  unit: string,
  rows: [a: number, base: string, factor: number, k: number][],
];
const models: Model[] = [
  [
    "A phone has a value of V(t) dollars t years after its sale.",
    "V",
    "year",
    [
      [800, "0.75", 0.75, 0],
      [960, "0.6", 0.6, 0],
      [640, "0.8", 0.8, 0],
    ],
  ],
  [
    "A culture has B(t) bacteria t hours after the start.",
    "B",
    "hour",
    [
      [150, "3", 3, 0],
      [240, "2.5", 2.5, 0],
      [500, "1.4", 1.4, 0],
    ],
  ],
  [
    "A cup of tea has a temperature of T(t) °C t minutes after a person pours it.",
    "T",
    "minute",
    [
      [70, "0.9", 0.9, 20],
      [64, "0.75", 0.75, 22],
      [75, "0.8", 0.8, 18],
    ],
  ],
  [
    "A town has P(t) people t years after the first count.",
    "P",
    "year",
    [
      [4000, "1.05", 1.05, 0],
      [2500, "1.2", 1.2, 0],
      [9000, "0.9", 0.9, 0],
    ],
  ],
  [
    "A web page has U(t) users t weeks after its start.",
    "U",
    "week",
    [
      [60, "2", 2, 140],
      [45, "3", 3, 55],
      [80, "1.5", 1.5, 120],
    ],
  ],
];
const power = (a: number, base: string, k: number, v = "x") =>
  `${a === 1 ? "" : a === -1 ? "−" : num(a)}${a === 1 && !base.includes("/") ? `${base}^${v}` : `(${base})^${v}`}${k ? (k > 0 ? " + " : " − ") + Math.abs(k) : ""}`;
const growBases = ["4", "2", "9", "10", "3", "5/2", "7", "3/2"];
const decayBases = ["1/6", "1/2", "0.4", "2/3", "1/12", "0.9", "3/4"];
const meanings = (unit: string) => [
  "The value at the start",
  `The value after 1 ${unit}`,
  `The size of the change during the first ${unit}`,
];
/** Rules y = a(2)^x + k with a graph that is at most 10 units high. */
const graphRules = mixed(
  pairs([3, -2, 1, 4, -3, 2, -4, -1], [0, 1, -1, 3, -2, 2]).filter(([a, k]) => {
    const heights = [0, 1, k, Math.ceil(a * 2.2 + k), Math.floor(a * 2.2 + k)];
    return Math.max(...heights) - Math.min(...heights) <= 10;
  }),
  5,
);
const initialValue = rotate(
  (i) => {
    const [a, k] = [at([1, -3, 2, 5, -1, 6, -4], i), at([3, 0, -7, 2, 5, 0, -1, 4], i)];
    const [c, d] = [at([2, 7, -4, 3, 8, -6], i), at([-5, 1, 0, 6, -2], i)];
    const grow = { rule: power(a, at(growBases, i), k), start: a + k };
    const decay = { rule: power(c, at(decayBases, i), d), start: c + d };
    const [f, g] = i % 4 === 1 || i % 4 === 2 ? [decay, grow] : [grow, decay];
    return q(
      `Find the y-intercept of the graph of f(x) = ${f.rule} and of the graph of g(x) = ${g.rule}.`,
      [
        ["y-coordinate of the y-intercept of f", f.start],
        ["y-coordinate of the y-intercept of g", g.start],
      ],
      START_HINT,
    );
  },
  (i) => {
    const [text, f, unit, numbers] = at(models, i);
    const [a, base, factor, k] = at(numbers, Math.floor(i / models.length));
    const kind = at([0, 1, 2, 0, 1, 2, 1, 2], i);
    const values = [a + k, a * factor + k, Math.abs(a * factor - a)].map((v) => round(v, 6));
    const names = meanings(unit);
    return q(
      `${text} The model is ${f}(t) = ${power(a, base, k, "t")}. Find the initial value. Then interpret the number ${num(values[kind])} in this situation.`,
      [
        ["Initial value", values[0]],
        [`${f}(1)`, values[1]],
        [`Meaning of ${num(values[kind])}`, names[kind], names],
      ],
      "The initial value is the output for t = 0. Calculate the output for t = 1 too. Then compare the number with your results.",
    );
  },
  (i) => {
    const grow = i % 2 === 0;
    const [a, k] = at(graphRules, i);
    const f = (x: number) => a * 2 ** (grow ? x : -x) + k;
    const side = grow ? 1 : -1;
    return q(
      "Use the graph of this exponential function. Find its y-intercept. Then read one more point.",
      [
        ["y-coordinate of the y-intercept", a + k],
        [`y-coordinate at x = ${num(side)}`, f(side)],
      ],
      "The y-intercept is the point of the curve where x = 0. Follow the grid line to the vertical scale.",
      {
        kind: "curve",
        points: grow ? samples(-4, 1.1, 51, f) : samples(-1.1, 4, 51, f),
        description: `An exponential curve through ${point([-side, f(-side)])}, ${point([-2 * side, f(-2 * side)])} and ${point([1.1 * side, round(f(1.1 * side))])}. It approaches y = ${num(k)} on the ${grow ? "left" : "right"}.`,
      },
    );
  },
);

const skills: [string, (seed: number) => Question][] = [
  ["relate-domain-and-range-under-inversion", inverseDomain],
  ["check-whether-values-satisfy-inequalities", checkValues],
  ["graph-symbolic-inequalities-on-number-lines", graphOnLine],
  ["interpret-inequality-solutions-in-context", interpretSolutions],
  ["solve-inequalities-with-variable-terms-on-both-sides", bothSides],
  ["solve-one-step-inequalities-by-addition-or-subtraction", addOrSubtract],
  ["solve-one-step-inequalities-with-negative-factors", factor(-1)],
  ["solve-one-step-inequalities-with-positive-factors", factor(1)],
  ["translate-comparative-statements-into-symbolic-inequalities", sentences],
  ["write-inequalities-from-contextual-statements", contexts],
  ["apply-the-distributive-property-in-linear-inequalities", distribute],
  ["classify-no-solution-and-all-real-number-inequalities", classify],
  ["solve-multi-step-linear-inequalities-by-simplifying-and-collecting-terms", collect],
  ["solve-multi-step-linear-inequalities-using-the-distributive", fullSolution],
  ["determine-a-system-solution-from-a-graph", systemGraph],
  ["determine-the-number-of-solutions-from-a-graph", solutionCount],
  ["solve-a-linear-equation-by-graphing-its-two-sides-as-a-system", equationGraph],
  ["determine-the-initial-value-or-y-intercept-of-an-exponential-function", initialValue],
];
export const b07: SkillQuestions[] = skills.map(([name, make]) => ({
  id: `math.us-hs.skill.${name}`,
  make: (seed) => {
    const task = make(seed);
    // The key 0 has no sign.
    const fields = task.fields.map(([label, key, options]): Field => [label, key || 0, options]);
    return { ...task, fields };
  },
}));
