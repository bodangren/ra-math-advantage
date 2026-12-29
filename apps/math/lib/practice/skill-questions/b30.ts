import { q, round, type Chart, type Field } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
/** The equation px + qy = c. */
type Line = [p: number, q: number, c: number];

/** Only the first rows stay in memory. */
const firstRows = <T>(make: () => T[]) => later(() => make().slice(0, 240));
type Later<T> = () => T[];
const at = <T>(list: readonly T[] | Later<T>, i: number): T => {
  const rows = typeof list === "function" ? list() : list;
  return rows[i % rows.length];
};
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);
/** Puts a list in a mixed order that is always the same. */
const mixed = <T>(list: T[]) => {
  const result = [...list];
  let state = 7;
  for (let i = result.length - 1; i > 0; i--) {
    state = (state * 48271) % 2147483647;
    const j = state % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
/** Starts a list at another place, so that the correct option has no fixed position. */
const turn = <T>(list: T[], start: number) => list.map((_, i) => list[(i + start) % list.length]);
/** Each combination of one value from each list. */
const combine = (...lists: (readonly number[])[]) =>
  lists.reduce<number[][]>(
    (rows, list) => rows.flatMap((row) => list.map((v) => [...row, v])),
    [[]],
  );
type Pass = (...values: number[]) => boolean;
const allRows = (lists: (readonly number[])[], pass: Pass) =>
  mixed(combine(...lists).filter((row) => pass(...row)));
const chosen = (lists: (readonly number[])[], pass: Pass) => firstRows(() => allRows(lists, pass));
/** Removes the binary error of a short decimal, and negative zero. */
const tidy = (x: number) => round(x, 9) + 0;
const isWhole = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;
const num = (x: number) => String(tidy(x)).replace("-", "−");
const usd = (x: number) => `$${isWhole(x) ? num(x) : x.toFixed(2)}`;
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
const standard = ([p, r, c]: Line, x = "x", y = "y") => `${sum([p, x], [r, y])} = ${num(c)}`;
const solved = (m: number, b: number, x = "x", y = "y") => `${y} = ${sum([m, x], [b, ""])}`;
/** The equation y = (top/bottom)x + b. */
const sloped = (top: number, bottom: number, b: number) =>
  bottom === 1
    ? solved(top, b)
    : `y = ${top < 0 ? "−" : ""}(${Math.abs(top)}/${bottom})x${b ? (b < 0 ? " − " : " + ") + Math.abs(b) : ""}`;
/** The line through (x, y) with the coefficients p and r. */
const through = (p: number, r: number, x: number, y: number): Line => [p, r, tidy(p * x + r * y)];
/** The options stay in one order, so the position of the correct one gives no information. */
const pick = (label: string, options: string[], correct: string): Field => [
  label,
  correct,
  options,
];
const sorted = (label: string, correct: string, ...others: string[]): Field => [
  label,
  correct,
  [correct, ...others].sort(),
];

const FRACTION = "You can enter a fraction such as −3/4.";
const VARIABLES = [
  ["x", "y"],
  ["a", "b"],
  ["r", "t"],
  ["m", "n"],
];
const NAMES = ["Abhijit", "Lena", "Marcus", "Priya", "Tomas", "Aisha", "Ben", "Carla"];
const NONZERO = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];

// ---------- 228: an intersection outside the viewing window ----------

const WINDOW = [
  "Agree. The lines are parallel, so there is no common point",
  "Disagree. Only the x-value of the common point is outside the window",
  "Disagree. Only the y-value of the common point is outside the window",
  "Disagree. The x-value and the y-value of the common point are outside the window",
];
/** Line 1 is y = m1·x + b1. Line 2 has the slope top/bottom and the y-intercept b2. */
type Screen = { m1: number; b1: number; top: number; bottom: number; b2: number; x: number };
const screen = (top: number, bottom: number, gap: number, x: number, b2: number): Screen => ({
  m1: tidy(top / bottom + gap),
  b1: tidy(b2 - gap * x),
  top,
  bottom,
  b2,
  x,
});
const STEEP = [
  [6, 5],
  [5, 4],
  [3, 2],
  [4, 5],
  [7, 5],
  [3, 4],
  [8, 5],
  [1, 2],
];
const screenList = (
  slopes: number[][],
  gaps: number[],
  xs: number[],
  pass: (s: Screen, y: number) => boolean,
) =>
  firstRows(() =>
    mixed(
      combine(
        slopes.map((_, i) => i),
        gaps,
        xs,
        [-4, -3, -2, -1, 1, 2, 3, 4],
      )
        .map(([s, gap, x, b2]) => screen(slopes[s][0], slopes[s][1], gap, x, b2))
        .filter((s) => {
          const y = (s.top / s.bottom) * s.x + s.b2;
          return isWhole(y) && isWhole(s.b1) && s.b1 !== 0 && Math.abs(s.b1) < 10 && pass(s, y);
        }),
    ),
  );
const farBoth = screenList(
  STEEP,
  [0.01, -0.01, 0.02, -0.02, 0.04, -0.05],
  [40, 50, 80, 100, 150, 200, 300, 400, -50, -100, -200],
  (s, y) => Math.abs(y) > 20 && s.b1 !== s.b2,
);
const nearParallel = mixed(
  combine(
    STEEP.map((_, i) => i),
    [-3, -2, 2, 3, 4],
    [-4, -1, 1, 5],
    [40, 60, 100],
  )
    .filter(([, b1, b2]) => b1 !== b2)
    .map(([s, b1, b2, x]) => ({ ...screen(STEEP[s][0], STEEP[s][1], 0, x, b2), b1 })),
);
const farY = screenList(
  [
    [4, 2],
    [6, 2],
    [9, 3],
    [8, 2],
    [-4, 2],
    [-9, 3],
    [15, 3],
    [-8, 2],
  ],
  [1, -1, 2, -2],
  [3, 4, 5, 6, 7, 8, -4, -5, -6, -7],
  (s, y) => Math.abs(y) > 12 && s.b1 !== s.b2 && s.m1 !== 0,
);
const farX = screenList(
  [
    [1, 5],
    [1, 4],
    [3, 10],
    [-1, 5],
    [-1, 4],
    [2, 5],
  ],
  [0.1, -0.1, 0.05, -0.05, 0.2, -0.2],
  [15, 20, 25, 30, 40, -15, -20, -30, -40],
  (s, y) => Math.abs(y) < 9 && s.b1 !== s.b2 && s.m1 !== 0,
);

const windowClaim = (list: Later<Screen> | Screen[], verdict: number) => (i: number) => {
  const s = at(list, i);
  const f = (x: number) => tidy(s.m1 * x + s.b1);
  const g = (x: number) => tidy((s.top / s.bottom) * x + s.b2);
  const name = at(NAMES, i + 2 * verdict);
  const none = "There is no common point";
  const points = [pt(s.x, g(s.x)), pt(-s.x, g(-s.x)), pt(2 * s.x, f(2 * s.x))];
  return q(
    `${name} graphs ${solved(s.m1, s.b1)} and ${sum([s.bottom, "y"], [-s.bottom * s.b2, ""])} = ${sum([s.top, "x"])} on a calculator. The window shows x from −10 to 10 and y from −10 to 10. The lines do not cross on the screen. ${name} says that the system has no solution. Use the equations to test this claim.`,
    [
      ["Slope of the second line", tidy(s.top / s.bottom)],
      ["y-intercept of the second line", s.b2],
      [
        "Common point of the two lines in the full plane",
        verdict ? points[0] : none,
        [...turn(points, i), none],
      ],
      pick("Do you agree with the claim?", WINDOW, WINDOW[verdict]),
    ],
    "Solve the second equation for y. Compare the two slopes exactly. A common point must make the two equations true.",
  );
};
const outsideWindow = rotate(
  windowClaim(farBoth, 3),
  windowClaim(nearParallel, 0),
  windowClaim(farY, 2),
  windowClaim(farX, 1),
);

// ---------- 229: limits of graphing ----------

const READINGS = [
  "The exact point, because two grid lines cross there",
  "Only an estimate, because the point is between grid lines",
  "No point, because the lines cross outside the window",
  "No point, because the lines are parallel",
];
const crossings = () =>
  combine([-4, -3, -2, -1, 1, 2, 3, 4], NONZERO, [-4, -3, -2, 1, 2, 3], NONZERO)
    .filter(([m, b, n, c]) => Math.abs(m - n) > 1 && b !== c)
    .map(([m, b, n, c]) => ({ m, b, n, c, x: (c - b) / (m - n), y: (m * c - n * b) / (m - n) }));
type Crossing = ReturnType<typeof crossings>[number];
const onGrid = (v: number, grid: number) => isWhole(v / grid);
const readingList = (grids: number[], pass: (s: Crossing, grid: number) => boolean) =>
  firstRows(() => {
    const all = crossings();
    return mixed(
      grids.flatMap((grid) => all.filter((s) => pass(s, grid)).map((s) => ({ ...s, grid }))),
    );
  });
const inWindow = (s: Crossing) => Math.abs(s.x) < 7 && Math.abs(s.y) < 7;
const readings = [
  readingList([0.5, 1, 2], (s, g) => inWindow(s) && onGrid(s.x, g) && onGrid(s.y, g)),
  readingList(
    [0.5, 1, 2],
    (s, g) => inWindow(s) && !onGrid(s.x, g) && !onGrid(s.y, g) && !onGrid(s.x, 1),
  ),
  readingList([0.5, 1, 2], (s) => Math.abs(s.y) > 9 && Math.abs(s.x) < 6),
];
const readable = firstRows(() =>
  mixed(
    crossings().filter(({ x, y }) => {
      const near = (v: number) => Math.abs(v - Math.round(v)) < 0.35;
      return Math.abs(x) < 4 && Math.abs(y) < 4 && !isWhole(x) && near(x) && near(y);
    }),
  ),
);
/** The part of y = mx + b between −5 and 5 on the two axes. */
const segment = (m: number, b: number): [number, number][] => {
  const ends = [(-5 - b) / m, (5 - b) / m].sort((u, v) => u - v);
  return [Math.max(-5, ends[0]), Math.min(5, ends[1])].map((x) => [
    round(x, 4),
    round(m * x + b, 4),
  ]);
};
const twoLines = (s: Crossing): Chart => ({
  kind: "curve",
  points: segment(s.m, s.b),
  comparison: segment(s.n, s.c),
  description: `The solid line is ${solved(s.m, s.b)}. The dashed line is ${solved(s.n, s.c)}. The grid has a line at each unit.`,
});

const graphingLimits = rotate(
  (i) => {
    const kind = i % 3;
    const s = at(readings[kind], Math.floor(i / 3));
    return q(
      `You solve the system ${solved(s.m, s.b)} and ${solved(s.n, s.c)} with a graph on paper. The window shows x from −8 to 8 and y from −8 to 8. The grid lines are ${s.grid} ${s.grid === 1 ? "unit" : "units"} apart. Find the exact common point with algebra. Then decide what a student can read from this graph. ${FRACTION}`,
      [
        ["Exact x-value", s.x + 0],
        ["Exact y-value", s.y + 0],
        pick("What can a student read from the graph?", READINGS, READINGS[kind]),
      ],
      "The two expressions for y are equal at the common point. Solve that equation. Then compare the point with the window and the grid lines.",
    );
  },
  (i) => {
    const s = at(readable, i);
    const x = Math.round(s.x);
    return q(
      `The graph shows ${solved(s.m, s.b)} (solid) and ${solved(s.n, s.c)} (dashed). Read the common point to the nearest whole numbers. Then put your x-value into the two equations to test the reading. Then find the exact x-value with algebra. ${FRACTION}`,
      [
        ["x-value that you read (whole number)", x + 0],
        ["y-value that you read (whole number)", Math.round(s.y) + 0],
        ["y on the solid line at the x-value that you read", s.m * x + s.b],
        ["y on the dashed line at the x-value that you read", s.n * x + s.c],
        ["Exact x-value of the solution", s.x],
      ],
      "Find the grid point that is nearest to the crossing. If a reading is exact, the two equations give the same y-value.",
      twoLines(s),
    );
  },
);

// ---------- 230: graph and classify a system ----------

const KINDS = ["Consistent and independent", "Consistent and dependent", "Inconsistent"];
const NO_SOLUTION = "No solution";
const INFINITE = "Infinitely many solutions";
const SLOPES = [
  [1, 1],
  [2, 1],
  [3, 1],
  [-1, 1],
  [-2, 1],
  [-3, 1],
  [4, 1],
  [1, 2],
  [-1, 2],
  [3, 2],
  [-3, 2],
  [2, 3],
  [-2, 3],
  [0, 1],
];
/** The same line in one of three forms: solved for y, in standard form, or a multiple of it. */
const written = ([top, bottom]: number[], b: number, form: number) => {
  if (form === 0) return sloped(top, bottom, b);
  const k = [1, -1, 2, -2, 3][form - 1];
  return standard([-top * k, bottom * k, bottom * b * k]);
};
const slopeIndex = SLOPES.map((_, i) => i);
const oneSolution = chosen(
  [slopeIndex, slopeIndex, [-4, -3, -2, -1, 0, 1, 2, 3, 4], [-4, -3, -2, 1, 2, 3, 4]],
  (s, t, x, y) => {
    const b = [s, t].map((k) => y - (SLOPES[k][0] / SLOPES[k][1]) * x);
    return s !== t && x !== 0 && b.every((v) => isWhole(v) && Math.abs(v) <= 6) && b[0] !== b[1];
  },
);
const sameSlope = chosen(
  [slopeIndex.slice(0, 13), [-5, -4, -3, -2, 1, 2, 3, 4], [-5, -3, -2, -1, 1, 3, 4, 6]],
  (_, b, c) => b !== c,
);
const drawAndClassify = (kind: number, offset: number) => (step: number) => {
  const i = 2 * step + offset;
  let s: number, t: number, b: number, c: number, x: number;
  if (kind === 0) {
    let y: number;
    [s, t, x, y] = at(oneSolution, i);
    b = tidy(y - (SLOPES[s][0] / SLOPES[s][1]) * x);
    c = tidy(y - (SLOPES[t][0] / SLOPES[t][1]) * x);
  } else {
    [s, b, c] = at(sameSlope, i + 40 * kind);
    t = s;
    x = SLOPES[s][1] * (i % 2 ? 1 : -1);
    if (kind === 1) c = b;
  }
  const first = (v: number) => (SLOPES[s][0] / SLOPES[s][1]) * v + b;
  const second = (v: number) => (SLOPES[t][0] / SLOPES[t][1]) * v + c;
  // The points on one line are the usual wrong readings.
  const only = (v: number, y: number) => `Only ${pt(v, y)}`;
  // The two sets of wrong points occur with each type, so the options do not show the type.
  const other = b !== c && step % 2 ? only(0, c) : only(2 * x, second(2 * x));
  const points = [only(x, first(x)), only(0, b), other];
  const answer = [points[0], INFINITE, NO_SOLUTION][kind];
  const forms = [
    [0, 1],
    [2, 3],
    [1, 0],
    [4, 0],
    [1, 5],
    [3, 2],
  ][step % 6];
  const slopes: Field[] = [
    ["Slope of the graph of the first equation", SLOPES[s][0] / SLOPES[s][1]],
    ["Slope of the graph of the second equation", SLOPES[t][0] / SLOPES[t][1]],
  ];
  const heights: Field[] = [
    ["y-intercept of the graph of the first equation", b],
    ["y-intercept of the graph of the second equation", c],
  ];
  return q(
    `Graph the system ${written(SLOPES[s], b, forms[0])} and ${written(SLOPES[t], c, forms[1])} on paper. Give the features of your graph. Then give the solution set and classify the system. ${FRACTION}`,
    [
      ...((step + offset) % 2 ? slopes : heights),
      ["Solution set", answer, [...turn(points, i), NO_SOLUTION, INFINITE]],
      pick("Type of system", KINDS, KINDS[kind]),
    ],
    "Solve each equation for y. Mark the y-intercept of each line. Then use the slope to mark a second point. Look at how the two lines meet.",
  );
};
const graphAndClassify = rotate(
  drawAndClassify(0, 0),
  drawAndClassify(2, 0),
  drawAndClassify(1, 0),
  drawAndClassify(0, 1),
  (i) => (i % 2 ? drawAndClassify(2, 1)(i) : drawAndClassify(1, 1)(i)),
);

// ---------- 231: common solutions of three equations ----------

const SOLUTION_COUNTS = [
  "No common solution",
  "Exactly one common solution",
  "Exactly two common solutions",
  "Infinitely many common solutions",
];
const WHOLE_SLOPES = [-3, -2, -1, 1, 2, 3];
const triples = chosen(
  [WHOLE_SLOPES, WHOLE_SLOPES, WHOLE_SLOPES, [-3, -2, -1, 1, 2, 3], [-4, -2, -1, 1, 3, 4]],
  (m, n, k, x, y) =>
    m !== n && n !== k && m !== k && [m, n, k].every((s) => y - s * x && Math.abs(y - s * x) < 10),
);
const CLAIMS = [
  "says that a system of three linear equations can have exactly two solutions",
  "says that each crossing point of two lines is a solution of the system",
  "says that three different lines always give three solutions",
];
const threeLines =
  (kind: "one point" | "triangle" | "same line" | "parallel") =>
  (i: number): Question => {
    const offset = { "one point": 0, triangle: 25, "same line": 50, parallel: 75 }[kind];
    const [m, n, k, x, y] = at(triples, i + offset);
    const b = y - m * x;
    const c = y - n * x;
    const move = at([2, -3, 4, -2, 3, -4], i);
    // In two cases the third line repeats a direction. It takes turns between lines 1 and 2.
    const withFirst = i % 2 === 0;
    const slope =
      kind === "one point" || kind === "triangle" ? k : withFirst ? m : kind === "parallel" ? n : m;
    const height =
      kind === "one point" ? y - k * x : kind === "same line" ? b : y - slope * x + move;
    const third =
      kind === "same line" || i % 3 === 0
        ? `${2 + (i % 2)}y = ${sum([slope * (2 + (i % 2)), "x"], [height * (2 + (i % 2)), ""])}`
        : solved(slope, height);
    const meets = kind === "triangle" || (kind === "parallel" && withFirst) ? 2 : 1;
    const one = kind === "one point" || kind === "same line";
    return q(
      `A system has three equations. Line 1 is ${solved(m, b)}. Line 2 is ${solved(n, c)}. Line 3 is ${third}. ${at(NAMES, i + offset)} ${at(CLAIMS, i)}. Graph the lines on paper. Find the solutions that all three equations have in common.`,
      [
        ["x-value where lines 1 and 2 cross", x],
        ["y-value where lines 1 and 2 cross", y],
        ["y-value on line 3 at the same x-value", slope * x + height],
        ["Number of different points where line 2 crosses line 1 or line 3", meets],
        pick("Solutions of the system", SOLUTION_COUNTS, SOLUTION_COUNTS[one ? 1 : 0]),
      ],
      "Find the common point of lines 1 and 2 first. A solution of the system must be on all three lines.",
    );
  };
const equalSlopes = mixed(
  combine([-3, -2, -1, 1, 2, 3], [-4, -3, -2, 1, 2, 3, 5]).map(([m, b]) => ({ m, b })),
);
const threeLinesWithOneSlope = (i: number) => {
  const { m, b } = at(equalSlopes, i);
  const same = i % 3 !== 1;
  const c = same ? b : b + at([2, -3, 4], i);
  return q(
    `A system has three equations: ${standard([-m, 1, b])}, ${standard([-2 * m, 2, 2 * b])} and ${standard([3 * m, -3, -3 * c])}. Find the y-intercept of each line. Then find how many solutions all three equations have in common.`,
    [
      ["y-intercept of the first line", b],
      ["y-intercept of the second line", b],
      ["y-intercept of the third line", c],
      pick("Solutions of the system", SOLUTION_COUNTS, SOLUTION_COUNTS[same ? 3 : 0]),
    ],
    "Solve each equation for y. Then compare the slopes and the y-intercepts of the three lines.",
  );
};
const threeEquations = rotate(
  threeLines("one point"),
  threeLines("parallel"),
  threeLines("same line"),
  threeLines("triangle"),
  threeLinesWithOneSlope,
);

// ---------- 232: approximate solutions ----------

/** The rounded value does not change with a small calculation error, and it is not the exact value. */
const roundsWell = (v: number, places: number) => {
  const part = Math.abs(v * 10 ** places) % 1;
  return (part > 0.08 && part < 0.42) || (part > 0.58 && part < 0.92);
};
const meet = ([p, r, c]: Line, [s, t, d]: Line): [number, number] => [
  (c * t - r * d) / (p * t - r * s),
  (p * d - c * s) / (p * t - r * s),
];
const visible = (p: [number, number], places: number, low: number, high: number) =>
  p.every((v) => Math.abs(v) > low && Math.abs(v) < high && roundsWell(v, places));
const decimalPairs = chosen(
  [
    [2.2, 1.5, -3.4, 0.8],
    [1.8, -2.6, 3.75],
    [-3.6, 10.5, 7.2, 4.9],
    [-4.8, 1.25, 2.7],
    [12.4, -8.5, 5.3],
    [10.6, -5.25, 6.4],
  ],
  (p, r, c, s, t, d) =>
    Math.abs(p * t - r * s) > 2 && visible(meet([p, r, c], [s, t, d]), 2, 0.2, 9),
);
const solvedPairs = chosen(
  [
    [1.4, 0.65, -0.8, 2.3],
    [-3.2, 1.7, 4.15],
    [-1.9, 0.35, 3.1, -0.45],
    [5.6, -2.4, 0.9, 6.35],
  ],
  (m, b, n, c) =>
    Math.abs(m - n) > 0.6 && b !== c && visible(meet([-m, 1, b], [-n, 1, c]), 1, 0.3, 9),
);
const SCENES = [
  {
    text: (h: number, d: number, u: number) =>
      `An elevator starts ${h} feet above the ground and goes down at ${d} feet per second. A second elevator starts at the ground and goes up at ${u} feet per second. The heights are y = ${h} − ${d}x and y = ${u}x after x seconds.`,
    x: "Time when the heights are equal, to the nearest tenth of a second",
    y: "Height at this time, to the nearest tenth of a foot",
    starts: [35, 42, 48, 55],
    downs: [2.2, 3.1, 2.7],
    ups: [1.7, 2.4, 1.9],
  },
  {
    text: (h: number, d: number, u: number) =>
      `Tank A contains ${h} gallons and loses ${d} gallons each minute. Tank B is empty and gets ${u} gallons each minute. The amounts are y = ${h} − ${d}x and y = ${u}x after x minutes.`,
    x: "Time when the amounts are equal, to the nearest tenth of a minute",
    y: "Amount in each tank at this time, to the nearest tenth of a gallon",
    starts: [80, 95, 120, 150],
    downs: [3.4, 4.3, 5.6],
    ups: [2.9, 4.8, 3.7],
  },
];
const scenes = SCENES.map((scene, k) =>
  chosen([[k], scene.starts, scene.downs, scene.ups], (_, h, d, u) =>
    visible([h / (d + u), (u * h) / (d + u)], 1, 1, 200),
  ),
);
const KEEP = "Do not round before the last step.";
const approximate = rotate(
  (i) => {
    const [p, r, c, s, t, d] = at(decimalPairs, i);
    const [x, y] = meet([p, r, c], [s, t, d]);
    return q(
      `Use a graphing calculator to solve the system ${standard([p, r, c])} and ${standard([s, t, d])}. Give each coordinate to the nearest hundredth. ${KEEP}`,
      [
        ["x to the nearest hundredth", round(x)],
        ["y to the nearest hundredth", round(y)],
      ],
      "Solve each equation for y, so that you can enter it in the calculator. Then use the intersection tool.",
    );
  },
  (i) => {
    const [m, b, n, c] = at(solvedPairs, i);
    const [x, y] = meet([-m, 1, b], [-n, 1, c]);
    return q(
      `Use a graphing calculator to find the common point of ${solved(m, b)} and ${solved(n, c)}. Give each coordinate to the nearest tenth. ${KEEP}`,
      [
        ["x to the nearest tenth", round(x, 1)],
        ["y to the nearest tenth", round(y, 1)],
      ],
      "Enter the two equations. Set a window that shows the crossing. Then use the intersection tool and look at the digit after the tenths.",
    );
  },
  (i) => {
    const [k, h, d, u] = at(scenes[i % 2], Math.floor(i / 2));
    const x = h / (d + u);
    return q(
      `${SCENES[k].text(h, d, u)} Graph the system on a calculator and find the common point. ${KEEP}`,
      [
        [SCENES[k].x, round(x, 1)],
        [SCENES[k].y, round(u * x, 1)],
      ],
      "Set a window that shows the crossing of the two lines. Keep all digits of the first coordinate when you calculate the second one.",
    );
  },
);

// ---------- 234: contextual systems ----------

const METHOD =
  "Write a system of two equations. Graph the system and find the common point. Check the point in the two equations.";
const flights = chosen(
  [
    [200, 300, 400, 500],
    [100, 250, 300, 350],
    [600, 1000, 1500],
    [4, 5, 7, 8, 9, 11],
  ],
  (up, down) => up !== down,
);
const bills = chosen(
  [
    [0, 1, 2, 3, 4],
    [2, 3, 4, 5, 7],
    [4, 6, 8, 9],
  ],
  (_, x, y) => x !== y,
);
const BILLS = [
  [1, 5],
  [5, 10],
  [5, 20],
  [10, 20],
  [1, 10],
];
const tables = chosen(
  [
    [6, 8, 4],
    [10, 12],
    [2, 3, 4, 5],
    [3, 5, 6, 7],
  ],
  () => true,
);
const orders = chosen(
  [
    [4, 6, 2],
    [3, 5, 7],
    [2.5, 3, 3.5, 4, 5],
    [1.5, 2, 3.5, 4.5],
  ],
  (_a, _b, p, n) => p !== n,
);
const mixtures = chosen(
  [
    [70, 60, 80, 50],
    [20, 10, 30],
    [40, 50, 30, 25, 65],
    [5, 10, 20, 12],
  ],
  (high, low, goal, total) => {
    const a = (total * (goal - low)) / (high - low);
    return goal < high && goal > low && isWhole(a * 2) && a > 2 && a < total - 1;
  },
);
const plans = chosen(
  [
    [10, 20, 25, 40],
    [6, 8, 9],
    [3, 4, 5],
    [4, 5, 6, 8, 10],
  ],
  () => true,
);
const contextual = rotate(
  (i) => {
    const [up, down, start, x] = at(flights, i);
    const top = start + (up + down) * x;
    const late = x + (i % 2 ? 2 : -2);
    return q(
      `Plane A is at ${start} meters and climbs ${up} meters each minute. Plane B is at ${top} meters and goes down ${down} meters each minute. Let x be the time in minutes and y the height in meters. ${METHOD}`,
      [
        ["y on the graph of plane A when x = 2", start + 2 * up],
        ["Time when the planes have the same height, in minutes", x],
        ["Height at this time, in meters", start + up * x],
        pick(
          `Higher plane after ${late} minutes`,
          ["Plane A", "Plane B", "The heights are equal"],
          late > x ? "Plane A" : "Plane B",
        ),
      ],
      "Each equation has the form height = start height ± rate × time. The solution is the point that the two lines have in common.",
    );
  },
  (i) => {
    const [k, x, y] = at(bills, i);
    const [low, high] = BILLS[k];
    return q(
      `${at(NAMES, i)} has some $${low} bills and some $${high} bills. There are ${x + y} bills in total. They have a value of $${low * x + high * y}. Let x be the number of $${low} bills and y the number of $${high} bills. ${METHOD}`,
      [
        ["y on the graph of the equation for the number of bills when x = 1", x + y - 1],
        [`Number of $${low} bills`, x],
        [`Number of $${high} bills`, y],
        [`Value of all the $${high} bills, in dollars`, high * y],
      ],
      "Write one equation for the number of bills. Write a second equation for the value of the bills.",
    );
  },
  (i) => {
    const [round8, long, more, t] = at(tables, i);
    const r = t + more;
    return q(
      `A round table has ${round8} seats. A long table has ${long} seats. A caterer needs ${round8 * r + long * t} seats. The caterer uses ${more} more round tables than long tables. Let t be the number of long tables and r the number of round tables. ${METHOD}`,
      [
        ["r on the graph of the equation for the difference when t = 1", more + 1],
        ["Number of long tables", t],
        ["Number of round tables", r],
        ["Number of people at the round tables", round8 * r],
      ],
      "Write one equation for the number of seats. Write a second equation that compares the two numbers of tables.",
    );
  },
  (i) => {
    const [a, b, p, n] = at(orders, i);
    const [first, second] = [a * p + 2 * n, b * p + 2 * n];
    return q(
      `${a} bags of popcorn and 2 plates of nachos cost ${usd(first)}. ${b} bags of popcorn and 2 plates of nachos cost ${usd(second)}. Let p be the price of a bag and n the price of a plate, in dollars. ${METHOD}`,
      [
        ["n on the graph of the first equation when p = 2", (first - 2 * a) / 2],
        ["Price of one bag of popcorn, in dollars", p],
        ["Price of one plate of nachos, in dollars", n],
        ["Cost of 3 bags and 4 plates, in dollars", 3 * p + 4 * n],
      ],
      "Each order gives one equation. The number of items times the price gives the cost.",
    );
  },
  (i) => {
    const [high, low, goal, total] = at(mixtures, i);
    const a = (total * (goal - low)) / (high - low);
    return q(
      `Drink A is ${high}% juice. Drink B is ${low}% juice. You mix them to make ${total} liters of a drink that is ${goal}% juice. Let a and b be the liters of drinks A and B. ${METHOD}`,
      [
        ["b on the graph of the equation for the total amount when a = 2", total - 2],
        ["Liters of drink A", tidy(a)],
        ["Liters of drink B", tidy(total - a)],
        ["Liters of juice that come from drink A", tidy((a * high) / 100)],
      ],
      "Write one equation for the total liters. Write a second equation for the liters of juice. Change each percent to a decimal.",
    );
  },
  (i) => {
    const [fee, rate, less, x] = at(plans, i);
    const other = fee + less * x;
    const rateB = rate - less;
    const visits = x + (i % 2 ? 3 : -2);
    return q(
      `Gym A has a fee of $${fee} and a price of $${rate} for each visit. Gym B has a fee of $${other} and a price of $${rateB} for each visit. Let x be the number of visits and y the total cost in dollars. ${METHOD}`,
      [
        ["y on the graph of gym A when x = 1", fee + rate],
        ["Number of visits with equal total costs", x],
        ["Total cost at this number of visits, in dollars", fee + rate * x],
        pick(
          `Lower total cost for ${visits} visits`,
          ["Gym A", "Gym B", "The costs are equal"],
          visits > x ? "Gym B" : "Gym A",
        ),
      ],
      "Each equation has the form cost = fee + price × visits. The solution is the point that the two lines have in common.",
    );
  },
);

// ---------- 236: an efficient substitution expression ----------

/** The numbers after a variable is isolated are whole numbers. */
const noFractions = (own: number, other: number, c: number) =>
  isWhole(other / own) && isWhole(c / own);
const PLACES = [
  "x in the first equation",
  "y in the first equation",
  "x in the second equation",
  "y in the second equation",
];
const REASONS = [
  "Its coefficient is 1, but it is not alone on one side",
  "Its coefficient is −1",
  "Its coefficient is not 1 or −1, but it divides the other numbers in the equation",
  "It is already alone on one side",
];
const easy = (kind: number) =>
  firstRows(() =>
    mixed(
      combine(
        kind === 1 ? [-1] : kind === 2 ? [2, 3, 4, -2, -3] : [1],
        [-4, -3, -2, 2, 3, 4, 5],
        [-3, -2, -1, 1, 2, 4],
        [-2, -1, 1, 3, 5],
        [3, 5, 7, -4, 2],
        [3, 4, -3, 6, 5],
      )
        .map(([own, times, x, y, p, r]) => ({
          own,
          other: own * times,
          c: own * x + own * times * y,
          p,
          r,
          d: p * x + r * y,
        }))
        .filter(
          ({ own, other, c, p, r, d }) =>
            c !== 0 &&
            !noFractions(other, own, c) &&
            !noFractions(p, r, d) &&
            !noFractions(r, p, d) &&
            r - (p * other) / own !== 0,
        ),
    ),
  );
const easyLists = [0, 1, 2, 3].map(easy);
const efficientExpression = rotate(
  ...[0, 1, 2, 3].map((kind) => (i: number) => {
    const s = at(easyLists[kind], i + 29 * kind);
    const place = (i + kind) % 4;
    const isX = place % 2 === 0;
    const [v, w] = isX ? ["x", "y"] : ["y", "x"];
    const [a, b] = [-s.other / s.own, s.c / s.own];
    const line = (own: number, other: number, c: number): string =>
      standard(isX ? [own, other, c] : [other, own, c]);
    const good = kind === 3 ? solved(a, b, w, v) : line(s.own, s.other, s.c);
    const equations = [good, line(s.p, s.r, s.d)];
    if (place > 1) equations.reverse();
    return q(
      `Look at the system ${equations[0]} and ${equations[1]}. For one variable in one equation, you can write an expression that has no fractions. Find this variable. Write the expression that replaces it. Then substitute the expression into the other equation.`,
      [
        pick("Variable that you isolate", PLACES, PLACES[place]),
        pick("Reason for the choice", REASONS, REASONS[kind]),
        ["Coefficient of the other variable in the expression", a],
        ["Constant in the expression", b],
        [
          "Coefficient of the variable that stays, after you substitute and combine like terms",
          s.p * a + s.r,
        ],
      ],
      "Think about each of the four possible variables. If you divide by its coefficient, do you get whole numbers?",
    );
  }),
);

// ---------- 237: substitution errors ----------

const WORK_LINES = ["Line 1", "Line 2", "Line 3", "Line 4", "Line 5"];
const NO_ERROR = "No line has an error";
/** The errors: 0 none, 1 rewrite, 2 second product, 3 sign of a product, 4 combine, 5 last step. */
const workList = (error: number) =>
  chosen(
    [
      [-3, -2, -1, 1, 2, 3],
      [2, 3, 4, 5, 6],
      error === 3 ? [-5, -4, -3, -2] : [-3, -2, 2, 3, 4],
      [-3, -2, -1, 1, 2, 3, 4],
      [-3, -1, 2, 3, 5],
    ],
    (k, p, r, x, y) => {
      const s = k * x + y;
      const right = p - r * k;
      const wrong = [right, p + r * k, p + -k, p + r * k, right, right][error];
      return (
        s !== 0 &&
        right !== 0 &&
        Math.abs(wrong) > 1 &&
        Math.abs(wrong) <= 12 &&
        Math.abs(right) !== 1
      );
    },
  );
const workLists = [0, 1, 2, 3, 4, 5].map(workList);
const substitutionWork = (error: number) => (i: number) => {
  const [k, p, r, x, y] = at(workLists[error], i + 31 * error);
  const [v, w] = at(VARIABLES, i);
  // Some systems have decimal coefficients in the second equation.
  const z = i % 3 === 2 ? 0.1 : 1;
  const s = k * x + y;
  const t = p * x + r * y;
  // The student writes w = s + e·v. The correct value of e is −k.
  const e = error === 1 ? k : -k;
  const product = error === 2 ? e : error === 3 ? -r * e : r * e;
  const left = p + product;
  const right = error === 4 ? t + r * s : t - r * s;
  const last = error === 5 ? -e : e;
  const inner = `(${sum([s, ""], [e, v])})`;
  const lines = [
    `${w} = ${sum([s, ""], [e, v])}`,
    `${sum([p * z, v], [r * z, inner])} = ${num(t * z)}`,
    `${sum([p * z, v], [r * s * z, ""], [product * z, v])} = ${num(t * z)}`,
    `${sum([left * z, v])} = ${num(right * z)}, so ${v} = ${ratio(right, left)}`,
    `${w} = ${ratio(s * left + last * right, left)}`,
  ];
  return q(
    `A student solves ${standard([k, 1, s], v, w)} and ${standard([p * z, r * z, t * z], v, w)} by substitution. ${lines.map((text, j) => `Line ${j + 1}: ${text}.`).join(" ")} Find the first line with an error, if there is one. Then give the correct solution.`,
    [
      pick(
        "First line with an error",
        [...WORK_LINES, NO_ERROR],
        error === 0 ? NO_ERROR : WORK_LINES[[0, 0, 2, 2, 3, 4][error]],
      ),
      [`Correct value of ${v}`, x],
      [`Correct value of ${w}`, y],
    ],
    "Do each step yourself and compare it with the same line. Put the pair of the student into the two original equations.",
  );
};
const substitutionErrors = rotate(...[1, 2, 5, 0, 3, 4].map(substitutionWork));

// ---------- 238: complementary angles ----------

const differences = mixed([
  6, 8, 14, 18, 22, 25, 26, 28, 32, 34, 36, 40, 44, 46, 50, 54, 15, 35, 58, 62,
]);
const growing = chosen(
  [
    [2, 4, 6, 8, 10, 12],
    [3, 4, 5, 6],
  ],
  (c, t) => c * t < 80,
);
const FORMULAS = ["(90 + d)/2", "(90 − d)/2", "90 + d/2", "90 − d/2", "2(90 − d)"];
const BOTH = "The measures of complementary angles have a sum of 90°.";
const complementary = rotate(
  (i) => {
    const d = at(differences, i);
    const step = at([10, 4, 6, 12, 8], i);
    return q(
      `Angles A and B are complementary. ${BOTH} The measures differ by ${d}°. Write a system and find the measures. Then think about other differences: how does the larger angle change if the difference becomes ${step}° larger?`,
      [
        ["Measure of the larger angle, in degrees", (90 + d) / 2],
        ["Measure of the smaller angle, in degrees", (90 - d) / 2],
        ["Change of the larger angle, in degrees", step / 2],
      ],
      "Write one equation for the sum and one equation for the difference. Isolate one angle and substitute.",
    );
  },
  (i) => {
    const [c, t] = at(growing, i);
    return q(
      `Angles A and B are complementary. ${BOTH} Angle A is larger. The difference of the measures is ${c}t degrees. Solve the system for A and B in terms of t. Then use your result for t = ${t}.`,
      [
        ["Constant in the expression for A", 45],
        ["Coefficient of t in the expression for A", c / 2],
        ["Coefficient of t in the expression for B", -c / 2],
        [`Measure of angle B when t = ${t}, in degrees`, 45 - (c * t) / 2],
      ],
      "Isolate A in the equation for the difference. Put this expression into the equation for the sum. Treat t as a number.",
    );
  },
  (i) => {
    const larger = i % 2 === 0;
    const d = at(differences, i + 7);
    const known = (90 + (larger ? -1 : 1) * at(differences, i + 3)) / 2;
    const other = 90 - known;
    return q(
      `Angles A and B are complementary. ${BOTH} The measures differ by d degrees. Find a rule for the ${larger ? "larger" : "smaller"} angle for each d from 0 to 90. Use the rule for d = ${d}. Then find d if the ${larger ? "smaller" : "larger"} angle is ${known}°.`,
      [
        pick("Rule for the angle", FORMULAS, FORMULAS[larger ? 0 : 1]),
        [`Measure of this angle when d = ${d}, in degrees`, (90 + (larger ? d : -d)) / 2],
        ["Difference d in the last part, in degrees", Math.abs(other - known)],
      ],
      "Write the sum equation and the difference equation with the letter d. Substitute, then solve for the angle. Do not give d a value.",
    );
  },
);

// ---------- 239: special cases during substitution ----------

const specials = chosen(
  [
    [-4, -3, -2, -1, 1, 2, 3, 5],
    [-5, -4, -2, 1, 3, 4],
    [-4, -3, -2, 2, 3, 4],
    [-6, -4, 3, 5, 8],
  ],
  (m, b, r, miss) => r * b + miss !== 0 && m * r !== miss,
);
const specialCase = (kind: "none" | "all" | "one") => (i: number) => {
  const [m, b, r, miss] = at(specials, i + { none: 0, all: 31, one: 67 }[kind]);
  // Some systems isolate x, for example x = y − 1.
  const [v, w] = i % 4 === 3 ? ["y", "x"] : ["x", "y"];
  const p = -m * r + (kind === "one" ? at([2, -3, 4, 1, -2], i) : 0);
  const c = r * b + (kind === "all" ? 0 : miss);
  const show = (own: number, other: number, right: number) =>
    v === "x" ? standard([other, own, right]) : standard([own, other, right]);
  const rule = solved(m, b, v, w);
  const first = [rule, show(1, -m, b), show(-1, m, -b)][i % 3];
  return q(
    `Solve the system ${first} and ${show(r, p, c)} by substitution. ${i % 3 ? `Solve the first equation for ${w}. ` : ""}Put the expression for ${w} into the second equation. Combine like terms on the left side. Keep the number on the right side in its place.`,
    [
      [`Coefficient of ${v} on the left side after you combine`, p + m * r],
      ["Constant on the left side", r * b],
      ["Number on the right side", c],
      sorted(
        "Pairs of numbers that solve the system",
        { none: "No pair", all: `Each pair with ${rule}`, one: "Exactly one pair" }[kind],
        ...["No pair", `Each pair with ${rule}`, "Exactly one pair"].filter(
          (_, k) => k !== { none: 0, all: 1, one: 2 }[kind],
        ),
        "Each pair of real numbers",
      ),
    ],
    `Write parentheses around the expression that replaces ${w}. Then ask if the new equation is always true, never true, or true for one value.`,
  );
};
const specialSystems = rotate(specialCase("none"), specialCase("all"), specialCase("one"));

// ---------- 240: a number and its digit reversal ----------

type Digits = { t: number; u: number; fact: string; equation: string; wrong: string[] };
const more = (c: number, k: number, name: string) =>
  `${Math.abs(c)} ${c > 0 ? "more" : "less"} than ${k} times the ${name} digit`;
/** Each pair of digits with each fact that has one, except the facts about the difference. */
const digitFacts: Digits[] = [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((t) =>
  [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((u) => {
    const facts: Digits[] = [];
    if (t === u) return facts;
    for (const k of [2, 3, 4])
      for (const [own, other, name, from, a, b] of [
        [t, u, "tens", "units", "t", "u"],
        [u, t, "units", "tens", "u", "t"],
      ] as const) {
        const c = own - k * other;
        if (own > other && c !== 0 && Math.abs(c) < 4)
          facts.push({
            t,
            u,
            fact: `The ${name} digit is ${more(c, k, from)}.`,
            equation: solved(k, c, b, a),
            wrong: [
              solved(k, c, a, b),
              `${a} = ${k}(${sum([1, b], [c, ""])})`,
              `${a} + ${k}${b} = ${Math.abs(c)}`,
            ],
          });
      }
    return facts;
  }),
);
const digitSums: Digits[] = [3, 4, 5, 6, 7, 8, 9].flatMap((t) =>
  [1, 2, 4, 5, 7, 9]
    .filter((u) => u !== t)
    .map((u) => ({
      t,
      u,
      fact: `The sum of the digits is ${t + u}.`,
      equation: `t + u = ${t + u}`,
      wrong: [`t − u = ${t + u}`, `10t + u = ${t + u}`, `tu = ${t + u}`],
    })),
);
const falls = ({ t, u }: Digits) => t > u;
const digitLists = {
  down: [mixed(digitFacts.filter(falls)), mixed(digitSums.filter(falls))],
  up: [mixed(digitFacts.filter((d) => !falls(d))), mixed(digitSums.filter((d) => !falls(d)))],
  sum: [mixed(digitFacts), mixed(digitFacts).reverse()],
};
const reversal = (kind: "down" | "up" | "sum") => (i: number) => {
  const d = at(digitLists[kind][i % 4 === 3 ? 1 : 0], i % 4 === 3 ? Math.floor(i / 4) : i);
  const size = kind === "sum" ? 11 * (d.t + d.u) : 9 * Math.abs(d.t - d.u);
  const text = {
    down: `The number becomes ${size} smaller when you reverse its digits.`,
    up: `The number becomes ${size} larger when you reverse its digits.`,
    sum: `You reverse the digits and add the new number to the original number. The sum is ${size}.`,
  }[kind];
  const equations = {
    down: `(10t + u) − (10u + t) = ${size}`,
    up: `(10u + t) − (10t + u) = ${size}`,
    sum: `(10t + u) + (10u + t) = ${size}`,
  };
  return q(
    `A two-digit number has the tens digit t and the units digit u. ${text} ${d.fact} Write a system for the digits. Then find the original number.`,
    [
      pick(
        "Equation for the number and its reversal",
        [equations.down, equations.up, equations.sum, `(t + u) − (u + t) = ${size}`],
        equations[kind],
      ),
      sorted("Equation for the other fact about the digits", d.equation, ...d.wrong),
      ["Original number", 10 * d.t + d.u],
    ],
    "The tens digit has the place value 10. Write the original number and the reversed number with t and u first.",
  );
};
const digitReversal = rotate(reversal("down"), reversal("up"), reversal("sum"));

// ---------- 242 and 243: elimination by addition or subtraction ----------

const OPERATIONS = [
  "Add. This eliminates x",
  "Add. This eliminates y",
  "Subtract. This eliminates x",
  "Subtract. This eliminates y",
  "Neither operation eliminates a variable",
];
const operations = (x: string, y: string) =>
  OPERATIONS.map((text) => text.replace(/x$/, x).replace(/y$/, y));
/** The numbers p1, q1, p2, q2, x and y for each operation. */
const COEFFICIENTS = [-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 7];
const allDirect = (kind: number) => {
  const sign = kind < 2 ? -1 : 1;
  const rows = allRows(
    [
      COEFFICIENTS,
      [-9, -6, -5, -2, 2, 3, 4, 8],
      [-8, -4, -3, 1, 3, 5, 6],
      [-4, -3, -1, 0, 2, 3, 5],
      [-5, -2, 1, 2, 4, 6],
    ],
    (same, r1, r2) => Math.abs(r1) !== Math.abs(r2) && Math.abs(same) > 0 && same !== r1,
  );
  return rows.map(([same, r1, r2, u, v]) =>
    kind % 2 === 0 ? [same, r1, sign * same, r2, u, v] : [r1, same, r2, sign * same, u, v],
  );
};
const direct = [0, 1, 2, 3].map((kind) => firstRows(() => allDirect(kind)));
const unequal = chosen(
  [
    [2, 3, -4, 5],
    [3, -5, 7, 4],
    [3, 4, 6, -2, 1],
    [2, -6, 5, 8],
    [-2, 1, 3],
    [-1, 2, 4],
  ],
  (p1, q1, p2, q2) =>
    Math.abs(p1) !== Math.abs(p2) && Math.abs(q1) !== Math.abs(q2) && p1 * q2 !== p2 * q1,
);
const firstStep = (kind: number) => (i: number) => {
  const [p1, q1, p2, q2, x, y] = at(kind === 4 ? unequal : direct[kind], i + 23 * kind);
  const [v, w] = at(VARIABLES, i + kind);
  const z = i % 3 === 2 ? 0.1 : 1;
  const [a, b, c, d] = [p1, q1, p2, q2].map((n) => tidy(n * z));
  return q(
    `Look at the system ${standard(through(a, b, x, y), v, w)} and ${standard(through(c, d, x, y), v, w)}. Do not solve it. Test the two operations on the equations as they are. Then choose the first step for elimination.`,
    [
      [`Coefficient of ${v} when you add the equations`, tidy(a + c)],
      [`Coefficient of ${w} when you add the equations`, tidy(b + d)],
      [`Coefficient of ${v} when you subtract the second equation from the first`, tidy(a - c)],
      [`Coefficient of ${w} when you subtract the second equation from the first`, tidy(b - d)],
      pick("Best conclusion", operations(v, w), operations(v, w)[kind]),
    ],
    "A variable is eliminated when its new coefficient is 0. Be careful with the signs when you subtract.",
  );
};
const chooseOperation = rotate(...[2, 1, 4, 3, 0].map(firstStep));

const factored = [0, 1, 2, 3].map((kind) =>
  firstRows(() => allDirect(kind).filter(([p, r]) => gcd(p, r) > 1 && p > 0)),
);
const eliminate = (kind: number) => (i: number) => {
  const style = i % 3;
  const [v, w] = at(VARIABLES, Math.floor(i / 3) + kind);
  const [p1, q1, p2, q2, x, y] = at((style === 1 ? factored : direct)[kind], i + 20 + 41 * kind);
  const z = style === 2 ? at([0.1, 0.5], Math.floor(i / 3)) : 1;
  const one = through(p1 * z, q1 * z, x, y);
  const g = gcd(p1, q1);
  const first =
    style === 1
      ? `${g}(${sum([p1 / g, v], [q1 / g, w])}) = ${num(one[2])}`
      : standard([tidy(one[0]), tidy(one[1]), one[2]], v, w);
  return q(
    `Solve the system ${first} and ${standard(through(p2 * z, q2 * z, x, y), v, w)} by elimination. Use addition or subtraction. You do not need to multiply a full equation.`,
    [
      pick(
        "First step that eliminates a variable",
        operations(v, w).slice(0, 4),
        operations(v, w)[kind],
      ),
      [`Value of ${v}`, x],
      [`Value of ${w}`, y],
    ],
    `${style === 1 ? "Remove the parentheses first. " : ""}Look for two coefficients that are equal or opposite. Then combine the left sides and the right sides.`,
  );
};
const addElimination = rotate(...[1, 0].map(eliminate));
const subtractElimination = rotate(...[2, 3].map(eliminate));

// ---------- 244: substitution or elimination ----------

const METHODS = [
  "Substitution. One variable is already alone",
  "Elimination by addition. One variable has opposite coefficients",
  "Elimination by subtraction. One variable has equal coefficients",
  "Elimination after multiplication. No coefficients are equal or opposite",
];
/** Division by a whole number does not make the equation easier. */
const reduced = (p: number, r: number, x: number, y: number) => gcd(gcd(p, r), p * x + r * y) === 1;
const alone = chosen(
  [
    [-3, -2, 2, 3, 4],
    [2, 3, 4, 5, -3],
    [2, 3, 4, -2, 5],
    [-3, -2, 1, 2, 4],
    [-4, -1, 2, 3, 5],
  ],
  (m, p, r, x, y) =>
    p + r * m !== 0 && y !== m * x && Math.abs(p) !== Math.abs(m) && reduced(p, r, x, y),
);
const notDirect = chosen(
  [
    [2, 3, 5, 4, 8],
    [3, -2, 4, 5, -6],
    [3, 6, -4, 5, 7],
    [2, -5, 6, -3, 8],
    [-3, -2, 1, 2, 4],
    [-4, -1, 2, 3, 5],
  ],
  (p1, q1, p2, q2, x, y) =>
    reduced(p1, q1, x, y) &&
    reduced(p2, q2, x, y) &&
    Math.abs(p1) !== Math.abs(p2) &&
    Math.abs(q1) !== Math.abs(q2) &&
    p1 * q2 !== p2 * q1,
);
const large = (list: number[][]) =>
  list.filter(
    (s) =>
      s.slice(0, 4).every((n) => Math.abs(n) > 1 && Math.abs(n) < 9) &&
      s[4] !== 0 &&
      reduced(s[0], s[1], s[4], s[5]) &&
      reduced(s[2], s[3], s[4], s[5]),
  );
const largeDirect = [0, 1, 2, 3].map((kind) => firstRows(() => large(allDirect(kind))));
const bestMethod = (kind: number) => (i: number) => {
  let row: number[];
  let first: string;
  if (kind === 0) {
    const [m, p, r, x, y] = at(alone, i);
    row = [-m, 1, p, r, x, y];
    first = solved(m, y - m * x);
  } else {
    // Addition and subtraction eliminate x and y in turn.
    row =
      kind === 3
        ? at(notDirect, i)
        : at(largeDirect[(kind - 1) * 2 + (i % 2)], Math.floor(i / 2) + 60 + 31 * kind);
    first = standard(through(row[0], row[1], row[4], row[5]));
  }
  const [, q1, p2, q2, x, y] = row;
  const second = standard(through(p2, q2, x, y));
  const m = lcm(q1, q2);
  // The order of the equations gives no information about the method.
  const turned = i % 4 > 1;
  const factors = [m / Math.abs(q1), m / Math.abs(q2)];
  if (turned) factors.reverse();
  return q(
    `Look at the system ${turned ? `${second} and ${first}` : `${first} and ${second}`}. Choose the method that needs the least work before you can combine or substitute. For comparison, write the two equations in standard form and plan an elimination of y. Then solve the system.`,
    [
      pick("Method and reason", METHODS, METHODS[kind]),
      [
        "To eliminate y: smallest positive whole number that multiplies the first equation",
        factors[0],
      ],
      [
        "To eliminate y: smallest positive whole number that multiplies the second equation",
        factors[1],
      ],
      ["Value of x", x],
      ["Value of y", y],
    ],
    "First look for a variable that is alone. Then look for coefficients that are equal or opposite. A factor of 1 means that the equation does not change.",
  );
};
const chooseMethod = rotate(...[0, 3, 2, 1].map(bestMethod));

// ---------- 245: a system for a given multiplier ----------

const MULTIPLIERS = [-5, -4, -3, -2, 2, 3, 4];
const plansFor = chosen(
  [
    MULTIPLIERS,
    [-3, -2, 1, 2, 3, 4],
    [-5, -2, 1, 3, 5],
    [-4, 2, 3, 7],
    [-2, 1, 2, 3],
    [-3, -1, 2, 4],
  ],
  (k, p, r, s) => k * r + s !== 0 && r - k * s !== 0 && Math.abs(k * p) > 1,
);
const twoMultipliers = chosen(
  [
    [2, 3, 4, 5],
    [-3, -2, -5, 3, 4],
    [1, 2, -1, -2],
    [-5, 2, 3, 7],
    [-3, 1, 4, 5],
    [-2, 1, 3],
    [-1, 2, 4],
  ],
  (a, b, f, r, s) => gcd(a, b) === 1 && a * r + b * s !== 0 && Math.abs(b * f) > 1,
);
/** An equation text with the coefficient own for the variable that goes away. */
const oriented = (isX: boolean, own: number, other: number, c: number) =>
  standard(isX ? [own, other, c] : [other, own, c]);
const goal = (isX: boolean, u: number, v: number) => (isX ? pt(u, v) : pt(v, u));
const buildSystem = rotate(
  (i) => {
    const [k, p, r, s, u, v] = at(plansFor, i);
    const isX = i % 2 === 0;
    const [gone, stays] = isX ? ["x", "y"] : ["y", "x"];
    return q(
      `Make a system that you can solve in this way: multiply the first equation by ${num(k)}, then add the equations to eliminate ${gone}. The first equation is ${oriented(isX, p, r, p * u + r * v)}. The coefficient of ${stays} in the second equation is ${num(s)}. The solution is ${goal(isX, u, v)}.`,
      [
        [`Coefficient of ${gone} in the second equation`, -k * p],
        ["Number on the right side of the second equation", -k * p * u + s * v],
        [`Coefficient of ${stays} after you add the equations`, k * r + s],
      ],
      `Multiply the first equation. The two coefficients of ${gone} must have a sum of 0. The solution must make the second equation true.`,
    );
  },
  (i) => {
    const [k, p, r, s, u, v] = at(plansFor, i + 40);
    const isX = i % 2 === 1;
    const [gone, stays] = isX ? ["x", "y"] : ["y", "x"];
    return q(
      `Make a system that you can solve in this way: multiply the second equation by ${num(k)}, then subtract the new equation from the first equation to eliminate ${gone}. The second equation is ${oriented(isX, p, s, p * u + s * v)}. The coefficient of ${stays} in the first equation is ${num(r)}. The solution is ${goal(isX, u, v)}.`,
      [
        [`Coefficient of ${gone} in the first equation`, k * p],
        ["Number on the right side of the first equation", k * p * u + r * v],
        [`Coefficient of ${stays} after you subtract`, r - k * s],
      ],
      `Multiply the second equation. Subtraction eliminates ${gone} only if its two coefficients are equal.`,
    );
  },
  (i) => {
    const [a, b, f, r, s, u, v] = at(twoMultipliers, i);
    const isX = i % 2 === 0;
    const [gone, stays] = isX ? ["x", "y"] : ["y", "x"];
    return q(
      `Make a system that needs two multipliers. You multiply the first equation by ${num(a)} and the second equation by ${num(b)}. Then you add the equations to eliminate ${gone}. The first equation is ${oriented(isX, b * f, r, b * f * u + r * v)}. The coefficient of ${stays} in the second equation is ${num(s)}. The solution is ${goal(isX, u, v)}.`,
      [
        [`Coefficient of ${gone} in the second equation`, -a * f],
        ["Number on the right side of the second equation", -a * f * u + s * v],
        [`Coefficient of ${stays} after you add the equations`, a * r + b * s],
      ],
      `Multiply the coefficient of ${gone} in the first equation. Then find the coefficient that gives the opposite product in the second equation.`,
    );
  },
  (i) => {
    const [k, p, r, s, u, v] = at(plansFor, i + 90);
    const isX = i % 2 === 1;
    const [gone, stays] = isX ? ["x", "y"] : ["y", "x"];
    const right = (own: number, other: number) => own * u + other * v;
    const second = (own: number, other: number) => oriented(isX, own, other, right(own, other));
    return q(
      `The first equation of a system is ${second(p, r)}. You want to multiply this equation by ${num(k)} and then add the equations to eliminate ${gone}. Find the second equation that permits this. Then do these two steps.`,
      [
        sorted(
          "Second equation",
          second(-k * p, s),
          second(k * p, s),
          second(-2 * k * p, s),
          second(k * p, -s),
        ),
        [`Coefficient of ${stays} after the two steps`, k * r + s],
        ["Number on the right side after the two steps", k * right(p, r) + right(-k * p, s)],
      ],
      `Multiply the first equation by ${num(k)}. Then look for a second equation with the opposite coefficient of ${gone}.`,
    );
  },
);

// ---------- 246: errors in elimination ----------

const STEPS = ["Line 1", "Line 2", "Line 3", "Line 4"];
/**
 * The errors: 0 none, 1 subtract before the multiplication, 2 incomplete multiplication,
 * 3 sign of a coefficient, 4 sign of the right side, 5 last step.
 */
const eliminationList = (error: number) =>
  chosen(
    [
      [1, 2, 3, -1, -2],
      [2, 3, 4, -2],
      [2, 3, 4, 5, 7, -3, -4],
      [-9, -5, -4, -3, -2, 2, 3, 5],
      [-3, -2, 1, 2, 4],
      [-4, -2, -1, 1, 2, 3],
    ],
    (p, k, r, s, x, y) => {
      const c = p * k * x + r * y;
      const d = p * x + s * y;
      const wrong = [r - k * s, r - s, r - (y % 2 ? s : k * s), r + k * s, r - k * s, r - k * s];
      const size = Math.abs(wrong[error]);
      return (
        Math.abs(p * k) > 1 &&
        c !== 0 &&
        d !== 0 &&
        r !== k * s &&
        size > 1 &&
        size <= 25 &&
        r !== s
      );
    },
  );
const errorLists = [0, 1, 2, 3, 4, 5].map(eliminationList);
const eliminationWork = (error: number) => (i: number) => {
  const [p, k, r, s, x, y] = at(errorLists[error], i + 31 * error);
  const [v, w] = at(VARIABLES, i + 1);
  const c = p * k * x + r * y;
  const d = p * x + s * y;
  // An incomplete multiplication leaves out the second term or the right side.
  const half = error === 2 && y % 2 !== 0;
  const s2 = half ? s : k * s;
  const d2 = error === 2 && !half ? d : k * d;
  let [top, bottom] = [c - d2, r - s2];
  if (error === 3) bottom = r + s2;
  if (error === 4) top = c + d2;
  if (error === 1) [top, bottom] = [c - d, r - s];
  const value = ratio(top, bottom);
  // The first equation gives p·k·v = c − r·w.
  const back = error === 5 ? c * bottom + r * top : c * bottom - r * top;
  const other = ratio(back, p * k * bottom);
  const combined = `${sum([bottom, w])} = ${num(top)}`;
  const pair = [`${w} = ${value}`, `The first equation then gives ${v} = ${other}`];
  const lines =
    error === 1
      ? [
          `Subtract the second equation from the first equation: ${combined}`,
          ...pair,
          `The solution is ${v} = ${other} and ${w} = ${value}`,
        ]
      : [
          `The second equation times ${num(k)} is ${standard([p * k, s2, d2], v, w)}`,
          `Subtract this from the first equation: ${combined}`,
          ...pair,
        ];
  return q(
    `A student solves ${standard([p * k, r, c], v, w)} and ${standard([p, s, d], v, w)} by elimination. ${lines.map((text, j) => `Line ${j + 1}: ${text}.`).join(" ")} Find the first line with an error, if there is one. Then give the correct solution.`,
    [
      pick(
        "First line with an error",
        [...STEPS, NO_ERROR],
        error === 0 ? NO_ERROR : STEPS[[0, 0, 0, 1, 1, 3][error]],
      ),
      [`Correct value of ${v}`, x],
      [`Correct value of ${w}`, y],
    ],
    "Check that each term is multiplied. Check that the operation really gives the coefficient 0 for one variable. Then check each sign.",
  );
};
const eliminationErrors = rotate(...[1, 3, 0, 2, 5, 4].map(eliminationWork));

// ---------- 247: a missing coordinate and a parameter ----------

const partial = chosen(
  [
    [2, 3, 4, 5, -3],
    [-4, -2, 2, 3, 5],
    [-5, 2, 6, 7],
    [-3, -2, 3, 4],
    [-3, -2, 2, 3, 4],
    [-4, -2, -1, 1, 2, 3],
  ],
  (p1, q1, p2, q2, x, y) => p1 * q2 !== p2 * q1 && x !== y && p1 * x + q1 * y !== 0,
);
const parameters = rotate(
  ...[0, 1, 2, 3].map((kind) => (i: number) => {
    const [p1, q1, p2, q2, x, y] = at(partial, i + 25 * kind);
    const c = p1 * x + q1 * y;
    const d = p2 * x + q2 * y;
    const first = kind === 3 ? solved(p1, y - p1 * x) : standard([p1, q1, c]);
    const tail = (n: number, name: string) => `${n < 0 ? "−" : "+"} ${Math.abs(n)}${name}`;
    const second =
      kind < 2
        ? `${sum([p2, "x"], [q2, "y"])} = b`
        : kind === 2
          ? `bx ${tail(q2, "y")} = ${num(d)}`
          : `${sum([p2, "x"])} + by = ${num(d)}`;
    const point = kind === 1 ? `(a, ${num(y)})` : `(${num(x)}, a)`;
    return q(
      `The solution of the system ${first} and ${second} is ${point}. Find a and b.`,
      [
        ["a", kind === 1 ? x : y],
        ["b", kind < 2 ? d : kind === 2 ? p2 : q2],
      ],
      "The solution makes the two equations true. Start with the equation that has only one unknown after you put in the known coordinate.",
    );
  }),
);

// ---------- 248: scale factors ----------

const OUTCOMES = ["x is eliminated", "y is eliminated", "No variable is eliminated"];
const scalable = () =>
  allRows(
    [
      [2, 3, 4, 5, -2, -3, 6],
      [3, -4, 5, 7, -2],
      [3, 4, 6, -5, 8, 9],
      [5, 2, -3, -6, 4],
      [-2, 1, 3],
      [-1, 2, 4],
    ],
    (p1, q1, p2, q2) =>
      Math.abs(p1) !== Math.abs(p2) && Math.abs(q1) !== Math.abs(q2) && p1 * q2 !== p2 * q1,
  );
/** The smallest positive factor of the first equation, and the factor that gives opposite terms. */
const factorsFor = (a: number, b: number) => {
  const m = lcm(a, b);
  return [m / Math.abs(a), (-Math.sign(a) * m) / b];
};
const oneFactor = firstRows(() => scalable().filter(([p1, , p2]) => p2 % p1 === 0));
const twoFactors = firstRows(() =>
  scalable().filter(([p1, q1, p2, q2]) => p2 % p1 && p1 % p2 && q2 % q1 && q1 % q2),
);
const equationsOf = ([p1, q1, p2, q2, x, y]: number[]) =>
  `${standard(through(p1, q1, x, y))} and ${standard(through(p2, q2, x, y))}`;
const SMALLEST =
  "Use the smallest possible positive whole number for the first equation. The factor for the second equation can be negative.";
const scaleFactors = rotate(
  (i) => {
    // One equation needs a factor. The roles of x and y change.
    const [a1, b1, a2, b2, u, v] = at(oneFactor, i);
    const isX = i % 2 === 0;
    const row = isX ? [a1, b1, a2, b2, u, v] : [b1, a1, b2, a2, v, u];
    const k = -a2 / a1;
    const [gone, stays] = isX ? ["x", "y"] : ["y", "x"];
    return q(
      `Look at the system ${equationsOf(row)}. You multiply only the first equation. Then you add the equations to eliminate ${gone}. Find the factor and the new equation.`,
      [
        ["Factor for the first equation", k],
        [`Coefficient of ${stays} after you add`, k * b1 + b2],
        ["Number on the right side after you add", k * (a1 * u + b1 * v) + a2 * u + b2 * v],
      ],
      `The two coefficients of ${gone} must be opposite after the multiplication. Multiply each term of the equation.`,
    );
  },
  (i) => {
    const row = at(twoFactors, i);
    const [p1, q1, p2, q2] = row;
    const [a, b] = factorsFor(p1, p2);
    const [c, d] = factorsFor(q1, q2);
    return q(
      `Look at the system ${equationsOf(row)}. Describe two ways to solve it by elimination. In each way you multiply the two equations and then add them. ${SMALLEST}`,
      [
        ["To eliminate x: factor for the first equation", a],
        ["To eliminate x: factor for the second equation", b],
        ["To eliminate y: factor for the first equation", c],
        ["To eliminate y: factor for the second equation", d],
      ],
      "Find the least common multiple of the two coefficients of the variable. The products must be opposite numbers.",
    );
  },
  (i) => {
    const row = at(twoFactors, i + 30);
    const [p1, q1, p2, q2] = row;
    const kind = i % 3;
    const [a, b] = kind === 0 ? factorsFor(p1, p2) : kind === 1 ? factorsFor(q1, q2) : [q2, p1];
    const useful = kind === 2 && (a * p1 + b * p2 === 0 || a * q1 + b * q2 === 0);
    // The third plan is a usual mistake: the factors come from different variables.
    const plan = useful ? [a + 1, b] : [a, b];
    const x = plan[0] * p1 + plan[1] * p2;
    const y = plan[0] * q1 + plan[1] * q2;
    return q(
      `Look at the system ${equationsOf(row)}. A student multiplies the first equation by ${num(plan[0])} and the second equation by ${num(plan[1])}. Then the student adds the equations. Test this plan.`,
      [
        ["Coefficient of x after the student adds", x],
        ["Coefficient of y after the student adds", y],
        pick("Result of the plan", OUTCOMES, OUTCOMES[x === 0 ? 0 : y === 0 ? 1 : 2]),
      ],
      "Multiply the coefficients of each equation by its factor. Then add the coefficients of the same variable.",
    );
  },
  (i) => {
    // The first factor is given. It is not always the smallest one.
    const row = at(twoFactors, i + 60);
    const [p1, q1, p2, q2, x, y] = row;
    const isX = i % 2 === 1;
    const [own1, own2, stay1, stay2] = isX ? [p1, p2, q1, q2] : [q1, q2, p1, p2];
    const times = 1 + (i % 3 === 0 ? 1 : 0);
    const [a, b] = factorsFor(own1, own2).map((n) => n * times * (i % 4 > 1 ? -1 : 1));
    const [gone, stays] = isX ? ["x", "y"] : ["y", "x"];
    return q(
      `Look at the system ${equationsOf(row)}. You multiply the first equation by ${num(a)}. By which number do you multiply the second equation, so that ${gone} is eliminated when you add? Then find the new equation.`,
      [
        ["Factor for the second equation", b],
        [`Coefficient of ${stays} after you add`, a * stay1 + b * stay2],
        ["Number on the right side after you add", a * (p1 * x + q1 * y) + b * (p2 * x + q2 * y)],
      ],
      `Find the new coefficient of ${gone} in the first equation. The second equation must give the opposite number.`,
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;
/** The keys have no binary rounding errors and no negative zero. A key such as 1/3 stays exact. */
const clean =
  (make: (seed: number) => Question) =>
  (seed: number): Question => {
    const { fields, ...question } = make(seed);
    return {
      ...question,
      fields: fields.map(([label, key, ...options]): Field => [
        label,
        typeof key === "number" ? Number(key.toPrecision(14)) + 0 : key,
        ...options,
      ]),
    };
  };
const makers: [name: string, make: (seed: number) => Question][] = [
  ["evaluate-a-graphical-claim-when-an-intersection-is-outside-the-viewing-window", outsideWindow],
  ["explain-the-limits-of-graphing-as-a-system-solving-method", graphingLimits],
  ["graph-systems-of-linear-equations-and-determine-the-number-o", graphAndClassify],
  ["reason-about-common-solutions-of-three-linear-equations", threeEquations],
  ["report-an-approximate-system-solution-to-a-specified-precision", approximate],
  ["solve-and-interpret-a-contextual-system", contextual],
  ["choose-an-efficient-substitution-expression-and-justify-the", efficientExpression],
  ["diagnose-and-correct-an-algebraic-substitution-error", substitutionErrors],
  ["generalize-a-complementary-angle-sum-and-difference-system", complementary],
  ["recognize-no-solution-or-infinitely-many-solutions-during-su", specialSystems],
  ["represent-a-two-digit-number-and-its-digit-reversal-with-lin", digitReversal],
  ["choose-addition-or-subtraction-for-direct-elimination", chooseOperation],
  ["solve-systems-of-linear-equations-using-elimination-by-addit", addElimination],
  ["solve-systems-of-linear-equations-by-subtracting-the-equations", subtractElimination],
  ["choose-between-substitution-and-elimination", chooseMethod],
  ["construct-a-system-for-a-specified-elimination-multiplier", buildSystem],
  ["diagnose-equation-combination-errors-in-elimination", eliminationErrors],
  ["find-a-missing-solution-coordinate-and-equation-parameter", parameters],
  ["select-equation-scale-factors-for-elimination", scaleFactors],
];
export const b30: SkillQuestions[] = makers.map(([name, make]) => ({
  id: id(name),
  make: clean(make),
}));
