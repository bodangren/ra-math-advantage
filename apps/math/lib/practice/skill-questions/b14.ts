import { choice, q, round, type Chart, type Field } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const num = (x: number) => String(x).replace("-", "−");
/** " + 3" or " − 3". A zero gives no text. */
const plus = (n: number) => (n === 0 ? "" : n > 0 ? ` + ${n}` : ` − ${-n}`);
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
/** A coefficient in front of a name: 2f, −f, (1/3)f. A size less than 1 is 1/n. */
const lead = (a: number, name: string) => {
  const size = Math.abs(a);
  const text = size === 1 ? "" : size < 1 ? `(1/${Math.round(1 / size)})` : `${size}`;
  return `${a < 0 ? "−" : ""}${text}${name}`;
};
/** The product bx, with x/2 for a half. */
const inside = (b: number) =>
  Math.abs(b) === 0.5 ? `${b < 0 ? "−" : ""}x/2` : `${b < 0 ? "−" : ""}${lead(Math.abs(b), "x")}`;
const clean = (x: number) => round(x, 9) + 0;

// ---------- 918: change in rate and concavity ----------

const SHAPES = [
  "Rises and is concave up",
  "Rises and is concave down",
  "Falls and is concave up",
  "Falls and is concave down",
];
/** [a, distance of the first input from the vertex] for y = a(x − h)² + k, in the order of SHAPES. */
const PARTS: [number, number][][] = [
  [
    [1, 0],
    [2, 1],
    [3, 0],
    [1, 2],
  ],
  [
    [-1, -3],
    [-2, -4],
    [-1, -5],
    [-3, -3],
  ],
  [
    [1, -3],
    [2, -3],
    [1, -4],
    [3, -4],
  ],
  [
    [-1, 0],
    [-2, 0],
    [-1, 1],
    [-3, 1],
  ],
];
const parabolaPart = (i: number) => {
  const shape = (i * 3) % 4;
  const [a, start] = at(PARTS[shape], Math.floor(i / 4));
  const first = at([0, -2, 1, 3, -4, 2, 5, -1, -6, 4, 7, -3, 6, 1, -5], i);
  const low = at([-3, 4, 0, -10, 7, 12, -5, 2, 20, -8, 1, 9, -1, 15, 6], i);
  const points = [0, 1, 2, 3].map((j): Point => [first + j, a * (start + j) ** 2 + low]);
  const changes = [0, 1, 2].map((j) => points[j + 1][1] - points[j][1]);
  return q(
    `Sketch the part of a parabola through ${points.map(pt).join(", ")}. The part starts at the first point and stops at the last point. Compare the output changes. Then describe this part of the graph from left to right.`,
    [
      ...changes.map((c, j): Field => [
        `Change in y from x = ${num(first + j)} to x = ${num(first + j + 1)}`,
        c,
      ]),
      ["Shape of this part of the graph", SHAPES[shape], SHAPES],
    ],
    "Subtract each y-value from the next y-value. Keep the signs. Then see if these changes become larger or smaller numbers. Remember that −5 is smaller than −3.",
  );
};

/** The four arcs of a wave in order. [direction, bend], 1 for rises and for concave up. */
const ARCS = [
  [1, -1],
  [-1, -1],
  [-1, 1],
  [1, 1],
];
const same = (a: number[], b: number[]) => a[0] === b[0] && a[1] === b[1];
const arcOrder = (start: number) => [0, 1, 2, 3].map((j) => ARCS[(start + j) % 4]);

/** A smooth curve of four arcs. The two arcs at a change of concavity have equal widths. */
const smoothCurve = (start: number, left: number, w: Point, mid: number, size: number) => {
  const order = arcOrder(start);
  const widths = start % 2 === 0 ? [w[0], w[1], w[1], w[0]] : [w[0], w[0], w[1], w[1]];
  const knots = [left];
  widths.forEach((width) => knots.push(knots[knots.length - 1] + width));
  const points: Point[] = [];
  order.forEach(([rises, bend], j) => {
    // An arc that is concave down is above the middle height.
    const extreme = -bend * size;
    const towardExtreme = rises === -bend;
    for (let k = j === 0 ? 0 : 1; k <= 20; k++) {
      const turn = ((k / 20) * Math.PI) / 2;
      const height = mid + extreme * (towardExtreme ? Math.sin(turn) : Math.cos(turn));
      points.push([round(knots[j] + (widths[j] * k) / 20, 4), round(height, 4)]);
    }
  });
  return { order, knots, points };
};
const list = (xs: number[]) => xs.map((x) => `x = ${num(x)}`).join(" and ");
const curveIntervals = (i: number) => {
  const start = i % 4;
  const left = at([-4, -6, 0, -5, -2, -7, 1, -3, -8, 2, -1, -6, 0, -4, -9], i);
  const w = at<Point>(
    [
      [2, 3],
      [3, 1],
      [1, 2],
      [2, 1],
      [3, 2],
      [1, 3],
      [2, 2],
    ],
    i,
  );
  const mid = at([0, 1, -1, 2, -2], i);
  const { order, knots, points } = smoothCurve(start, left, w, mid, at([3, 2, 4], i));
  const highs: number[] = [];
  const lows: number[] = [];
  const bends: number[] = [];
  // A knot between two arcs is a turning point when the direction changes.
  order.slice(1).forEach(([rises, bend], j) => {
    if (rises !== order[j][0]) (bend < 0 ? highs : lows).push(knots[j + 1]);
    else bends.push(knots[j + 1]);
  });
  const first = ARCS[(i * 3 + Math.floor(i / 4)) % 4];
  const second = ARCS[(ARCS.indexOf(first) + 1 + (i % 3)) % 4];
  const end = (arc: number[], side: number) => knots[order.findIndex((o) => same(o, arc)) + side];
  const chart: Chart = {
    kind: "curve",
    points,
    description: `A smooth curve that starts at ${pt(points[0])}. It goes through ${[1, 2, 3].map((j) => pt(points[20 * j])).join(", ")}. It stops at ${pt(points[80])}.`,
  };
  return q(
    `The graph shows a smooth function k from x = ${num(knots[0])} to x = ${num(knots[4])}. Between the ends, the graph turns only at ${list([...highs, ...lows].sort((a, b) => a - b))}. The concavity changes only at ${list(bends)}.\nInterval A: the graph ${first[0] > 0 ? "rises" : "falls"} and is concave ${first[1] > 0 ? "up" : "down"}.\nInterval B: the rate of change of k is ${second[0] > 0 ? "positive" : "negative"} and ${second[1] > 0 ? "increases" : "decreases"}.\nFind the ends of each full interval.`,
    [
      ["Interval A: left end x", end(first, 0)],
      ["Interval A: right end x", end(first, 1)],
      ["Interval B: left end x", end(second, 0)],
      ["Interval B: right end x", end(second, 1)],
    ],
    "Mark the turns and the changes of concavity on the x-axis. They cut the graph into parts. For each part, find the direction and the bend. A graph that bends up has an increasing rate.",
    chart,
  );
};

const TRENDS = [
  "It increases faster and faster",
  "It increases more and more slowly",
  "It decreases faster and faster",
  "It decreases more and more slowly",
  "It changes at a constant rate",
];
const BENDS = ["Concave up", "Concave down", "A straight line"];
/** [quantity, output unit, input unit, start value, step of the input] */
const AMOUNTS: [string, string, string, number, number][] = [
  ["The volume of water in a tank", "liters", "minutes", 400, 2],
  ["The height of a drone", "meters", "seconds", 300, 5],
  ["The temperature of an oven", "degrees Celsius", "minutes", 210, 4],
  ["The money in a club account", "dollars", "weeks", 900, 3],
  ["The number of people in a stadium", "people", "minutes", 800, 10],
];
const contextRates = (i: number) => {
  const [what, unit, per, begin, step] = at(AMOUNTS, i);
  const trend = i % 4;
  const small = at([2, 1, 3, 6, 2, 5, 1, 3, 7, 4, 1, 6, 3, 8, 5, 7], i);
  const steady = i % 5 === 4;
  const next = small + at([2, 3, 1], i);
  const sizes = steady ? [small, small, small] : [small, next, next + at([3, 1, 2, 4], i)];
  if (trend % 2 === 1) sizes.reverse();
  const rates = sizes.map((r) => (trend < 2 ? r : -r));
  const table: Point[] = [[0, begin]];
  rates.forEach((r, j) => table.push([step * (j + 1), table[j][1] + r * step]));
  const bend = steady ? 2 : rates[1] > rates[0] ? 0 : 1;
  return q(
    `${what} changes smoothly. The table gives the time in ${per} and the value in ${unit}.\n${table.map(([t, y]) => `Time ${t}: ${y}`).join("\n")}\nThe graph has the same type of shape during all this time. Find the average rate of change on each interval. Then describe the change and the graph.`,
    [
      ...[0, 1, 2].map((j): Field => [
        `Rate from ${step * j} to ${step * (j + 1)} (${unit} per ${per.slice(0, -1)})`,
        rates[j],
      ]),
      ["How the quantity changes", TRENDS[steady ? 4 : trend], TRENDS],
      ["Shape of the graph", BENDS[bend], BENDS],
    ],
    "Divide the change in value by the change in time for each interval. Compare the sizes of the rates for the speed. Compare the signed rates for the concavity.",
  );
};

const NAMES = ["P to Q", "Q to R", "R to S", "S to T"];
const rateDescription = (i: number) => {
  const start = (i * 3 + 1) % 4;
  const order = arcOrder(start);
  const xs = [at([-5, 0, 2, -8, 1, -3, 4], i)];
  [2, 3, 1, 4].forEach((_, j) => xs.push(xs[j] + at([2, 3, 1, 4, 5], i + 2 * j)));
  const first = ARCS[(i + Math.floor(i / 4)) % 4];
  const second = ARCS[(ARCS.indexOf(first) + 1 + (Math.floor(i / 2) % 3)) % 4];
  const words = ([rises, bend]: number[]) =>
    `${rises > 0 ? "rises" : "falls"} and is concave ${bend > 0 ? "up" : "down"}`;
  const turns = [1, 2, 3].filter((j) => order[j][0] !== order[j - 1][0]);
  const turn = i % 2 ? turns[turns.length - 1] : turns[0];
  return q(
    `A smooth graph of h goes through the points P, Q, R, S and T. Their x-coordinates are ${xs.map(num).join(", ")}, in this order. The list describes the rate of change of h between the points.\n${order.map(([rises, bend], j) => `${NAMES[j]}: ${rises > 0 ? "positive" : "negative"} and ${bend > 0 ? "increasing" : "decreasing"}`).join("\n")}\nUse the rates to describe the graph.`,
    [
      [`Interval where the graph ${words(first)}`, at(NAMES, order.indexOf(first)), NAMES],
      [`Interval where the graph ${words(second)}`, at(NAMES, order.indexOf(second)), NAMES],
      [
        `x-coordinate where the graph changes from ${order[turn][0] < 0 ? "rising to falling" : "falling to rising"}`,
        xs[turn],
      ],
    ],
    "The sign of the rate gives the direction of the graph. The change in the rate gives the concavity. A turn occurs where the sign of the rate changes.",
  );
};

// ---------- 922: average rate of change ----------

const ONE: Record<string, string> = {
  feet: "foot",
  seconds: "second",
  liters: "liter",
  minutes: "minute",
  points: "point",
  weeks: "week",
  hours: "hour",
  people: "person",
  "cubic inches": "cubic inch",
  inches: "inch",
};

/** One rule in a context, with the interval from a to b. */
type Situation = {
  text: string;
  name: (x: number) => string;
  f: (x: number) => number;
  noun: string;
  unit: string;
  per: string;
  a: number;
  b: number;
};
const quadraticRule = (i: number): Situation => {
  const [top, c] = [at([4, 7, 5, 8, 6, 9, 3], i), at([12, 30, 8, 25, 15], i)];
  const falls = i % 2 === 0;
  const s = falls ? -1 : 1;
  const [a, b] = at<Point>(
    [
      [1, 4],
      [0, 3],
      [2, 6],
      [1, 6],
      [0, 5],
      [3, 5],
    ],
    i,
  );
  const thing = at(["drone", "kite", "camera crane"], i);
  const base = c + (falls ? 60 : top * top);
  return {
    text: `The height of a ${thing} is h(t) = ${falls ? "−" : ""}t² ${falls ? "+" : "−"} ${2 * top}t${plus(base)} feet after t seconds.`,
    name: (x) => `h(${x})`,
    f: (t) => s * t * t - 2 * s * top * t + base,
    noun: "height",
    unit: "feet",
    per: "seconds",
    a,
    b,
  };
};
const linearRule = (i: number): Situation => {
  const m = at([6, -4, 9, -7, 12, -3, 5, -11], i);
  const start = at([140, 95, 210, 180, 60, 125, 75], i);
  const a = at([2, 1, 4, 3, 0], i);
  const b = a + at([5, 3, 4], i);
  return {
    text: `The volume of water in a tank is V(t) = ${start} ${m > 0 ? "+" : "−"} ${Math.abs(m)}t liters after t minutes.`,
    name: (x) => `V(${x})`,
    f: (t) => start + m * t,
    noun: "volume",
    unit: "liters",
    per: "minutes",
    a,
    b,
  };
};
const sequenceRule = (i: number): Situation => {
  const [start, ratio, last] = at(
    [
      [3, "2", 4],
      [81, "1/3", 3],
      [5, "2", 5],
      [64, "1/2", 4],
      [2, "3", 3],
      [160, "1/2", 3],
      [4, "3", 4],
      [162, "1/3", 4],
      [7, "2", 3],
      [96, "1/2", 5],
      [10, "3", 2],
      [250, "1/5", 3],
    ] as const,
    i,
  );
  const [top, bottom] = ratio.split("/").map(Number);
  return {
    text: `The number of points in week n of a game follows the sequence aₙ = ${start}(${ratio})ⁿ.`,
    name: (n) => `Term of the sequence at n = ${n}`,
    f: (n) => clean(start * (top / (bottom || 1)) ** n),
    noun: "number of points",
    unit: "points",
    per: "weeks",
    a: i % 2,
    b: last,
  };
};
const quotientRule = (i: number): Situation => {
  const total = at([24, 60, 36, 48, 120, 72, 90], i);
  const [a, b] = at<Point>(
    [
      [2, 6],
      [1, 4],
      [3, 6],
      [2, 3],
      [1, 6],
    ],
    i,
  );
  return {
    text: `When n people do a job together, the time for the job is T(n) = ${total}/n hours.`,
    name: (x) => `T(${x})`,
    f: (n) => total / n,
    noun: "time",
    unit: "hours",
    per: "people",
    a,
    b,
  };
};
const cubicRule = (i: number): Situation => {
  const k = at([1, 2, 3, 0.5], i);
  const [a, b] = at<Point>(
    [
      [2, 4],
      [0, 2],
      [2, 6],
    ],
    i,
  );
  return {
    text: `A box has a width of x inches. Its volume is V(x) = ${k === 1 ? "" : k}x³ cubic inches.`,
    name: (x) => `V(${x})`,
    f: (x) => k * x ** 3,
    noun: "volume",
    unit: "cubic inches",
    per: "inches",
    a,
    b,
  };
};
const averageRate = (make: (i: number) => Situation) => (i: number) => {
  const { text, name, f, noun, unit, per, a, b } = make(i);
  const [ya, yb] = [f(a), f(b)];
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const meanings = [
    `On average, the ${noun} increases on this interval`,
    `On average, the ${noun} decreases on this interval`,
    `The ${noun} has no net change on this interval`,
  ];
  const units = [`${cap(unit)} per ${ONE[per]}`, `${cap(per)} per ${ONE[unit]}`, cap(unit)];
  const variable = /\(([a-z])\)/.exec(text)?.[1] ?? "n";
  return q(
    `${text} Find the average rate of change from ${variable} = ${a} to ${variable} = ${b}. Then explain what it means. You can enter a fraction such as −3/4.`,
    [
      [name(a), ya],
      [name(b), yb],
      ["Average rate of change", clean((yb - ya) / (b - a))],
      ["Unit of the average rate", units[0], [0, 1, 2].map((j) => units[(i + j) % 3])],
      ["Meaning of the average rate", meanings[yb > ya ? 0 : yb < ya ? 1 : 2], meanings],
    ],
    "Use the rule to calculate the output at each end of the interval. Divide the change in output by the change in input. The sign shows the direction of the change.",
  );
};

const ratesFromRules = rotate(
  averageRate(quadraticRule),
  averageRate(sequenceRule),
  averageRate(linearRule),
  averageRate(quotientRule),
  averageRate(cubicRule),
);

const consecutiveRates = (i: number) => {
  const start = at([1, 3, 4, 2], i);
  const middle = start + 2 + (i % 3);
  const end = middle + 2 + (i % 4);
  const given = at([4, -3, 6, -8, 5], i);
  const rate = at([-5, 7, 2, -4, -6, 9, 3], i);
  const volume = 100 + 7 * i;
  const initial = volume - given * (middle - start);
  const final = volume + rate * (end - middle);
  const change = ["A net increase", "A net decrease", "No net change"];
  return q(
    `At minute ${start}, a tank holds ${initial} liters. From minute ${start} to minute ${middle}, the average rate of change in volume is ${num(given)} liters per minute. At minute ${end}, the tank holds ${final} liters. Find the missing volume. Then calculate and interpret the average rate on the second interval.`,
    [
      [`Volume at minute ${middle} in liters`, volume],
      [`Average rate from minute ${middle} to minute ${end} in liters per minute`, rate],
      ["Change in volume on the second interval", change[rate > 0 ? 0 : 1], change],
    ],
    "Multiply the first rate by the elapsed time. Add this change to the initial volume. Use the result as the starting volume for the second interval.",
  );
};

// ---------- 941 and 942: transformations ----------

/** g(x) = a f(bx + c) + d */
type Change = [a: number, b: number, c: number, d: number];
const CHANGES: Change[] = [
  [2, 1, -1, 3],
  [-2, 1, -3, 1],
  [0.5, 1, 2, 5],
  [-1, 2, 4, 1],
  [3, 2, 4, -2],
  [-2, -1, 5, 4],
  [2, 0.5, 1, -3],
  [-0.5, 2, -6, 3],
  [2, -2, 6, -5],
  [-3, 1, 4, 2],
  [4, -1, -2, -1],
  [-1, 0.5, 3, 6],
  [3, 3, -6, 2],
  [-2, 2, 2, -7],
  [0.5, -1, 3, -4],
  [5, 1, -4, -6],
  [-4, 1, 6, 2],
  [2, -2, -4, 1],
  [-3, -1, 3, -1],
  [1, 3, 9, 8],
  [-0.5, 1, -5, -2],
  [2, 2, -8, 5],
  [-5, 0.5, -1, 3],
  [3, -0.5, 2, -4],
];
const ruleText = ([a, b, c, d]: Change, f = "f", g = "g") =>
  `${g}(x) = ${lead(a, f)}(${inside(b)}${plus(c)})${plus(d)}`;
/** The input of f for the point of g with the input x. */
const source = ([, b, c]: Change, x: number) => b * x + c;
const output = ([a, , , d]: Change, y: number) => a * y + d;

const mapPoints = (i: number) => {
  const change = at(CHANGES, 2 * i + (i % 2));
  const xs = at<Point>(
    [
      [2, -4],
      [-2, 6],
      [4, 0],
      [-6, 2],
      [8, -2],
    ],
    i,
  );
  const ys = at<Point>(
    [
      [6, -2],
      [4, 0],
      [-4, 8],
      [2, -6],
      [0, 10],
      [-8, 4],
      [12, -2],
    ],
    i,
  );
  const old = [0, 1].map((j): Point => [source(change, xs[j]), ys[j]]);
  return q(
    `The graph of f contains A${pt(old[0])} and B${pt(old[1])}. Let ${ruleText(change)}. Find the image of each point on the graph of g.`,
    ["A", "B"].flatMap((name, j): Field[] => [
      [`Image of ${name}: x-coordinate`, xs[j]],
      [`Image of ${name}: y-coordinate`, output(change, ys[j])],
    ]),
    "The expression inside the parentheses must be equal to the x-coordinate on f. Solve for x. Then use the numbers outside f to change the y-coordinate.",
  );
};

const SCALE_X: Record<number, string> = {
  2: "Divide each x-coordinate by 2.",
  3: "Divide each x-coordinate by 3.",
  0.5: "Multiply each x-coordinate by 2.",
};
const scaleY = (a: number) =>
  Math.abs(a) === 1
    ? ""
    : `Multiply each y-coordinate by ${Math.abs(a) === 0.5 ? "1/2" : Math.abs(a)}.`;
const slide = (h: number, k: number) => [
  `Move the graph ${Math.abs(h)} ${h > 0 ? "right" : "left"}.`,
  `Move the graph ${Math.abs(k)} ${k > 0 ? "up" : "down"}.`,
];
const steps = (items: string[]) =>
  items
    .filter(Boolean)
    .map((s, j) => `${j + 1}. ${s}`)
    .join("\n");
/** [power, p, q of (x − p)ⁿ + q, x-scale b, a, move right, move up] */
const POWERS = [
  [2, 3, 4, 2, -3, 5, 2],
  [3, -1, 4, 2, 2, 3, -5],
  [2, 3, -1, 3, 2, -1, 4],
  [2, -2, 3, 0.5, -2, 6, 1],
  [3, 2, -3, 0.5, -1, -4, 5],
  [2, -3, -4, 2, 3, -2, 6],
  [3, 6, 1, 3, -2, 2, 8],
  [2, 5, 6, 2, -0.5, -3, -2],
  [2, -3, -5, 3, -1, 2, -3],
  [3, -4, -2, 2, 4, 1, 3],
  [2, 2, 5, 0.5, 3, -2, -9],
  [3, 3, 2, 2, -5, -6, 4],
];
const powerRule = (i: number) => {
  const [n, p, k0, b, a, h, k] = at(POWERS, i);
  const power = n === 2 ? "²" : "³";
  const rule = (lead0: number, c: number, d: number) =>
    `${lead(lead0, "")}(${inside(b)}${plus(-c)})${power}${plus(d)}`;
  const [good, bad] = [b * h + p, h + p];
  const [end, badEnd] = [a * k0 + k, k0 + k];
  const image = (x: number, y: number): Point => [x / b + h, a * y + k];
  const t = b === 3 ? 3 : 2;
  const [u, v] = [image(p, k0), image(p + t, t ** n + k0)];
  const start = `(x${plus(-p)})${power}${plus(k0)}`;
  const center = n === 2 ? "vertex" : "point of symmetry";
  return q(
    `Let f(x) = ${start}. The ${center} is ${pt([p, k0])}. The point ${pt([p + t, t ** n + k0])} is also on the graph. Do these steps in order to get the graph of g.\n${steps([SCALE_X[b], a < 0 ? "Reflect the graph over the x-axis." : "", scaleY(a), ...slide(h, k)])}\nFind the rule of g and the images of the two points. You can enter a fraction such as 3/2.`,
    [
      choice(
        "Rule of g",
        `g(x) = ${rule(a, good, end)}`,
        `g(x) = ${rule(a, bad, end)}`,
        `g(x) = ${rule(a, good, badEnd)}`,
        `g(x) = ${rule(a, bad, badEnd)}`,
      ),
      [`Image of the ${center}: x-coordinate`, u[0]],
      [`Image of the ${center}: y-coordinate`, u[1]],
      ["Image of the other point: x-coordinate", v[0]],
      ["Image of the other point: y-coordinate", v[1]],
    ],
    "Do the steps on the coordinates of each point first. In the rule, the first step replaces x with 2x, 3x or x/2. A move to the right by h then replaces x with x − h. Put the image points into your rule to check it.",
  );
};

const tableValues = (i: number) => {
  const change = at<Change>(
    [
      [-3, 1, 5, 0],
      [2, 2, 2, 0],
      [-2, 1, -2, 0],
      [4, 0.5, 1, 0],
      [-1, -1, 4, 0],
      [5, 1, 3, 0],
      [-4, 2, 4, 0],
      [3, -1, 2, 0],
      [-5, 0.5, 2, 0],
      [2, 3, 3, 0],
      [-2, -2, 2, 0],
      [6, 1, -1, 0],
    ],
    i,
  );
  const [a, b] = change;
  // The inputs of m for the table of p.
  const ms = Math.abs(b) === 0.5 ? [-4, 0, 4, 8, 12] : [-2, 0, 2, 4, 6];
  const table = ms
    .map((x, j): Point => [
      source(change, x),
      at(
        [
          [-7, -3, 0, 4, 9],
          [-6, 0, 2, 5, 4],
          [9, 5, 2, 0, -3],
          [-2, -5, -1, 0, 8],
          [4, 3, 0, -6, -7],
        ],
        i,
      )[j],
    ])
    .sort((u, v) => u[0] - v[0]);
  const outputOf = (x: number) => a * (table.find(([u]) => u === source(change, x)) ?? [0, 0])[1];
  const zero = ms.find((x) => outputOf(x) === 0) ?? 0;
  const others = ms.filter((x) => x !== zero);
  const [x1, x2] = [at(others, i), at(others, i + 2)].sort((u, v) => u - v);
  return q(
    `A polynomial function p has only one zero. The table gives some of its values.\n${table.map(([x, y]) => `p(${num(x)}) = ${num(y)}`).join(", ")}\nLet ${ruleText(change, "p", "m")}. Use the table to find values of m and the zero of m.`,
    [
      [`m(${num(x1)})`, outputOf(x1) + 0],
      [`m(${num(x2)})`, outputOf(x2) + 0],
      ["Zero of m", zero],
    ],
    "Put the input of m into the expression inside the parentheses. This gives the input of p. For the zero, find the x that makes this expression equal to the zero of p.",
  );
};

/** [lead, double zero r, other zero s, e, u, h] for g(x) = e f(u(x − h)). */
const CUBICS = [
  [-2, -5, 2, 1, -1, 3],
  [1, 2, -1, -1, 1, 3],
  [3, 1, 4, 1, 1, -2],
  [-1, 4, -2, 1, -1, -1],
  [2, -1, 3, -1, 1, -4],
  [-4, 5, 2, 1, 1, 1],
];
/** [canceled zero, zero, vertical asymptote] of r(x) = (x − p)(x − z)/((x − p)(x − v)). */
const RATIONALS: [number[], Change][] = [
  [
    [3, -1, 1],
    [-4, 1, 2, 3],
  ],
  [
    [2, -4, 1],
    [2, 0.5, -1, 0],
  ],
  [
    [-1, 5, 1],
    [-2, -1, 3, 5],
  ],
  [
    [4, -2, 1],
    [3, 2, -4, -1],
  ],
  [
    [1, -5, 3],
    [-1, 0.5, 2, 4],
  ],
  [
    [-2, 4, -1],
    [0.5, -1, -2, 1],
  ],
];
const factor = (r: number) => (r === 0 ? "x" : `(x${plus(-r)})`);
const cubicText = (a: number, r: number, s: number) => `${lead(a, "")}${factor(r)}²${factor(s)}`;
const knownFeatures = (i: number) => {
  const j = Math.floor(i / 2);
  if (i % 2 === 0) {
    const [a, r, s, e, u, h] = at(CUBICS, j);
    const [r1, s1] = [h + u * r, h + u * s];
    const [r2, s2] = u < 0 ? [r + h, s + h] : [r - h, s - h];
    const top = e * a * u;
    const g = `g(x) = ${lead(e, "f")}(${u < 0 ? `−x${plus(h)}` : `x${plus(-h)}`})`;
    return q(
      `The graph of f(x) = ${cubicText(a, r, s)} touches the x-axis at x = ${num(r)} and crosses it at x = ${num(s)}. Let ${g}. Find the zeros of g. Then select the rule of g in factored form.`,
      [
        ["The graph of g touches the x-axis at x =", r1],
        ["The graph of g crosses the x-axis at x =", s1],
        choice(
          "Rule of g",
          `g(x) = ${cubicText(top, r1, s1)}`,
          `g(x) = ${cubicText(-top, r1, s1)}`,
          `g(x) = ${cubicText(top, r2, s2)}`,
          `g(x) = ${cubicText(-top, r2, s2)}`,
        ),
      ],
      "Replace x in the rule of f with the expression inside the parentheses. Find the x that makes each factor zero. If you take −1 out of a factor, remember its power.",
    );
  }
  const [[p, z, v], change] = at(RATIONALS, j);
  const [, b, c] = change;
  const hole = (p - z) / (p - v);
  const x = (old: number) => (old - c) / b + 0;
  return q(
    `The function r(x) = ${factor(p)}${factor(z)}/[${factor(p)}${factor(v)}] has the vertical asymptote x = ${num(v)}, the horizontal asymptote y = 1 and a hole at ${pt([p, hole])}. Let ${ruleText(change, "r", "k")}. Find the same features of k. You can enter a fraction such as 3/2.`,
    [
      ["Vertical asymptote of k: x =", x(v)],
      ["Horizontal asymptote of k: y =", output(change, 1)],
      ["Hole of k: x-coordinate", x(p)],
      ["Hole of k: y-coordinate", output(change, hole)],
    ],
    "A vertical asymptote changes like an x-coordinate. A horizontal asymptote changes like a y-coordinate. Set the expression inside the parentheses equal to each old x-value and solve.",
  );
};

/** [a, b, right move, up move, move before the x-scale, move before the y-scale] */
const WORDS = [
  [3, 2, 4, 5, 0, 0],
  [-2, 2, 6, -1, 1, 0],
  [4, 3, -6, 2, 1, 1],
  [-3, 0.5, 2, 7, 0, 1],
  [0.5, 3, 1, -4, 0, 0],
  [-5, 0.5, -3, 2, 1, 0],
  [2, 2, -8, -3, 1, 1],
  [-4, 3, 5, 1, 0, 1],
  [3, 0.5, -1, -6, 0, 0],
  [-0.5, 2, -4, 8, 1, 0],
  [5, 3, 9, -2, 1, 1],
  [-2, 0.5, 4, 3, 1, 1],
];
const writeRule = (i: number) => {
  const [a, b, h, k, moveFirst, upFirst] = at(WORDS, i);
  const [right, up] = slide(h, k);
  const flip = a < 0 ? "Reflect the graph over the x-axis." : "";
  return q(
    `You change the graph of a function f. Do these steps in order.\n${steps([
      ...(moveFirst ? [right, SCALE_X[b]] : [SCALE_X[b], right]),
      ...(upFirst ? [up, flip, scaleY(a)] : [flip, scaleY(a), up]),
    ])}\nThe rule of the new function is g(x) = a · f(b(x − h)) + k. Find the four numbers. You can enter a fraction such as 1/2.`,
    [
      ["a", a],
      ["b", b],
      ["h", moveFirst ? h / b : h],
      ["k", upFirst ? a * k : k],
    ],
    "Follow one point (p, q) of f through all the steps. Write its new coordinates. In the rule, the new x-coordinate is p/b + h and the new y-coordinate is aq + k.",
  );
};

const interval = (left: string, a: number, b: number, right: string) =>
  `${left}${num(a)}, ${num(b)}${right}`;
/** The domain of g first. The domain of f follows from it, so all ends are clean. */
const DOMAINS: Point[] = [
  [-3, 5],
  [-4, 6],
  [2, 8],
  [-10, -2],
  [0, 6],
  [-6, 4],
  [-2, 12],
  [-8, 0],
];
const RANGES: Point[] = [
  [0, 8],
  [-2, 6],
  [-8, 10],
  [-6, -2],
  [2, 12],
  [-4, 0],
  [4, 10],
];
const both = (change: Change, [l, r]: Point, [lo, hi]: Point) => {
  const old = [source(change, l), source(change, r)].sort((x, y) => x - y) as Point;
  const out = [output(change, lo), output(change, hi)].sort((x, y) => x - y) as Point;
  return { old, out };
};
const DOMAIN_HINT =
  "The expression inside the parentheses must be in the domain of f. Use this to find the domain of g. For the range, change the two ends of the range of f. Then put the smaller number first.";
const closedSets = (pick: (i: number) => Change) => (i: number) => {
  const change = pick(i);
  const domain = at(DOMAINS, i).map((x) => (Math.abs(change[1]) === 0.5 ? 2 * x : x)) as Point;
  const range = at(RANGES, i);
  const { old, out } = both(change, domain, range);
  return q(
    `The function f has the domain [${num(old[0])}, ${num(old[1])}] and the range [${num(range[0])}, ${num(range[1])}]. Find the domain and the range of ${ruleText(change)}.`,
    [
      ["Domain of g: smaller end", domain[0]],
      ["Domain of g: larger end", domain[1]],
      ["Range of g: smaller end", out[0]],
      ["Range of g: larger end", out[1]],
    ],
    DOMAIN_HINT,
  );
};
const MOVED = CHANGES.filter(([, b]) => b === 1).concat([
  [-1, 1, 7, -3],
  [0.5, 1, -6, -1],
  [-2, 1, 5, 9],
  [3, 1, -8, 4],
  [-0.5, 1, 1, 6],
]);
const SCALED = CHANGES.filter(([, b]) => b !== 1);

/** The domain and the range are given. The student constructs the rule. */
const ruleFromSets = (i: number) => {
  const change = at(MOVED, i);
  const [a, , c, d] = change;
  const range = at(RANGES, i);
  const { old, out } = both(change, at(DOMAINS, i), range);
  const domain = at(DOMAINS, i);
  return q(
    `The function f has the domain [${num(old[0])}, ${num(old[1])}] and the range [${num(range[0])}, ${num(range[1])}]. The function g(x) = a · f(x − h) + k has the domain [${num(domain[0])}, ${num(domain[1])}] and the range [${num(out[0])}, ${num(out[1])}]. The number a is ${a > 0 ? "positive" : "negative"}. Find a, h and k. You can enter a fraction such as 1/2.`,
    [
      ["a", a],
      ["h", -c + 0],
      ["k", d],
    ],
    "Compare the two domains to find the horizontal move. Compare the lengths of the two ranges to find the size of a. If a is negative, the largest output of f gives the smallest output of g.",
  );
};

const ENDS = [
  "Includes both ends",
  "Includes only the smaller end",
  "Includes only the larger end",
  "Includes neither end",
];
const openSets = (i: number) => {
  const change = at(SCALED, 5 * i + 2);
  const [a, b, c] = change;
  const domain = at(DOMAINS, i + 3).map((x) => (Math.abs(b) === 0.5 ? 2 * x : x)) as Point;
  const range = at(RANGES, 2 * i + 1);
  const { old, out } = both(change, domain, range);
  const [lowIn, highIn] = at(
    [
      [true, false],
      [false, true],
      [true, true],
      [false, true],
      [false, false],
      [true, false],
    ],
    i,
  );
  const leftIn = i % 2 === 0;
  // A negative factor exchanges the ends.
  const newLeftIn = b > 0 ? leftIn : !leftIn;
  const [newLow, newHigh] = a > 0 ? [lowIn, highIn] : [highIn, lowIn];
  const open = (ends: number[], first: boolean) =>
    interval(first ? "[" : "(", ends[0], ends[1], first ? ")" : "]");
  const wrong = domain.map((x) => x + (2 * c) / b);
  return q(
    `The function f has the domain ${open(old, leftIn)} and the range ${interval(lowIn ? "[" : "(", range[0], range[1], highIn ? "]" : ")")}. A bracket shows that the end is included. Find the domain and the range of ${ruleText(change)}.`,
    [
      choice(
        "Domain of g",
        open(domain, newLeftIn),
        open(domain, !newLeftIn),
        open(wrong, newLeftIn),
        open(wrong, !newLeftIn),
      ),
      ["Range of g: smaller end", out[0]],
      ["Range of g: larger end", out[1]],
      ["Ends of the range of g", ENDS[newLow ? (newHigh ? 0 : 1) : newHigh ? 2 : 3], ENDS],
    ],
    "Change each end of the domain and of the range separately. Keep the bracket or parenthesis with its end. Then put the smaller end first. A negative factor exchanges the ends.",
  );
};

const AT_LEAST = "Greater than or equal to the boundary";
const AT_MOST = "Less than or equal to the boundary";
const unboundedSets = (i: number) => {
  const change = at(CHANGES, 7 * i + 1);
  const [a, b] = change;
  const scale = Math.abs(b) === 0.5 ? 2 : 1;
  if (i % 2 === 0) {
    const edge = scale * at([3, -2, 5, -4, 0, 1], i / 2);
    const base = at([4, -2, 0, 6, -8, 2], i / 2);
    const right = i % 4 === 0;
    const up = i % 3 !== 0;
    const ways = (label: string, more: boolean): Field =>
      choice(label, more ? AT_LEAST : AT_MOST, more ? AT_MOST : AT_LEAST, "All real numbers");
    return q(
      `The domain of f is all numbers x ${right ? "≥" : "≤"} ${num(source(change, edge))}. The range of f is all numbers y ${up ? "≥" : "≤"} ${num(base)}. Find the domain and the range of ${ruleText(change)}.`,
      [
        ["Boundary of the domain of g", edge],
        ways("The domain of g is all numbers x that are", right === b > 0),
        ["Boundary of the range of g", output(change, base)],
        ways("The range of g is all numbers y that are", up === a > 0),
      ],
      "Write the inequality for the expression inside the parentheses and solve it for x. Then change the range in the same way with the numbers outside f. A negative factor changes the direction of an inequality.",
    );
  }
  const hole = scale * at([-3, 5, 2, -4, 6, 1], (i - 1) / 2);
  const gap = at([4, -2, 6, 0, -4, 8], (i - 1) / 2);
  return q(
    `The domain of a rational function f is all real numbers except ${num(source(change, hole))}. The range of f is all real numbers except ${num(gap)}. Let ${ruleText(change)}. Find the number that is not in the domain of g and the number that is not in the range of g.`,
    [
      ["Number that is not in the domain of g", hole],
      ["Number that is not in the range of g", output(change, gap)],
    ],
    "The function g has no value when the expression inside the parentheses is the excluded input of f. Solve for x. Then change the excluded output with the numbers outside f.",
  );
};

const describedSets = (i: number) => {
  const a = at([-2, 3, 0.5, -3, 4, -0.5], i);
  const h = at([3, -4, 5, -1, 2, -6, 7], i);
  const k = at([4, -2, 1, 6, -5], i);
  const [domain, range] = [at(DOMAINS, 3 * i), at(RANGES, 2 * i)];
  const rule = (a0: number, h0: number) => ruleText([a0, 1, -h0, k]);
  const out = [a * range[0] + k, a * range[1] + k].sort((x, y) => x - y);
  return q(
    `The function f has the domain [${num(domain[0])}, ${num(domain[1])}] and the range [${num(range[0])}, ${num(range[1])}]. Do these steps in order to get the graph of g.\n${steps([a < 0 ? "Reflect the graph over the x-axis." : "", scaleY(a), ...slide(h, k)])}\nSelect the rule of g. Then find its domain and its range.`,
    [
      choice("Rule of g", rule(a, h), rule(a, -h), rule(1 / a, h), rule(1 / a, -h)),
      ["Domain of g: smaller end", domain[0] + h],
      ["Domain of g: larger end", domain[1] + h],
      ["Range of g: smaller end", out[0]],
      ["Range of g: larger end", out[1]],
    ],
    "Follow the ends of the domain and the range through the steps. A horizontal move changes only the domain. Steps on y-coordinates change only the range.",
  );
};

// ---------- 957: inverse functions ----------

const PAIRS: Point[][] = [
  [
    [-4, 7],
    [-2, 5],
    [0, 3],
    [3, -2],
    [5, -3],
    [7, -8],
  ],
  [
    [-5, -2],
    [-2, 0],
    [1, 4],
    [3, 5],
    [4, 7],
    [7, 9],
  ],
  [
    [-4, 2],
    [-1, 8],
    [2, -6],
    [3, 0],
    [5, 3],
    [8, -1],
  ],
  [
    [-6, 10],
    [-3, 8],
    [-1, 2],
    [2, -1],
    [5, -3],
    [10, -4],
  ],
  [
    [-7, 4],
    [-4, -7],
    [0, 5],
    [4, 11],
    [6, 0],
    [9, 1],
  ],
  [
    [-2, -5],
    [0, -2],
    [3, 0],
    [5, 6],
    [6, 12],
    [11, 14],
  ],
];
/** Pairs of a function that repeats one output, and the largest input to keep. */
const REPEATED: [Point[], number][] = [
  [
    [
      [1, -6],
      [2, 4],
      [5, 0],
      [8, 4],
    ],
    5,
  ],
  [
    [
      [-2, 5],
      [0, 3],
      [2, 1],
      [7, 5],
    ],
    2,
  ],
  [
    [
      [-5, 4],
      [-1, 9],
      [3, 4],
      [8, -6],
    ],
    1,
  ],
  [
    [
      [0, -3],
      [2, 7],
      [5, 8],
      [9, 7],
    ],
    6,
  ],
  [
    [
      [-4, -2],
      [1, 0],
      [6, -2],
      [10, 3],
    ],
    2,
  ],
  [
    [
      [-8, 12],
      [-3, 6],
      [2, 11],
      [4, 6],
    ],
    3,
  ],
];
/** Each table gives four functions: the same pairs, the exchanged pairs, and these two with opposite signs. */
const variant = (pairs: Point[], turn: number): Point[] =>
  pairs
    .map(([x, y]): Point => (turn % 2 ? [y, x] : [x, y]))
    .map(([x, y]): Point => (turn > 1 ? [0 - x, 0 - y] : [x, y]))
    .sort((p, r) => p[0] - r[0]);
const inversePairs = (j: number) => {
  const pairs = variant(at(PAIRS, j), Math.floor(j / 6) % 4);
  const inputs = pairs.map(([x]) => x);
  // First ask for a number that is also an input of f.
  const [a, ya] = pairs.find(([x, y]) => x !== y && inputs.includes(y)) ?? pairs[0];
  const rest = pairs.filter(([x]) => x !== a);
  const [b, yb] = at(rest, j + 1);
  const [c] = at(rest, j + 3);
  return q(
    `A function f has exactly these pairs: ${pairs.map(pt).join(", ")}. Let g be the inverse function of f. Find each value.`,
    [
      [`g(${num(ya)})`, a],
      [`g(${num(yb)})`, b],
      [`g(f(${num(c)}))`, c],
      ["Smallest number in the domain of g", Math.min(...pairs.map(([, y]) => y))],
      ["Largest number in the range of g", Math.max(...inputs)],
    ],
    "Exchange the two coordinates of each pair of f. The new pairs belong to g. The first coordinate is the input of g.",
  );
};
const repeatedOutput = (j: number) => {
  const [table, limit] = at(REPEATED, j);
  const turn = Math.floor(j / 6) % 4;
  const pairs = table.map(([x, y]): Point => [x, [y, 0 - y, y + 5, 4 - y][turn]]);
  const value = pairs.find(([x, y]) => pairs.some(([u, v]) => u !== x && v === y))?.[1] ?? 0;
  const [first, second] = pairs.filter(([, y]) => y === value).map(([x]) => x);
  return q(
    `A function f has exactly these pairs: ${pairs.map(pt).join(", ")}. The inverse relation of f is not a function. One input of this relation has two outputs. Find this input and its outputs. Then keep only the pairs of f with x ≤ ${limit}. Now f has an inverse function f⁻¹. Find its value at the same input.`,
    [
      ["Input of the inverse relation that has two outputs", value],
      ["Smaller output for this input", first],
      ["Larger output for this input", second],
      ["Value of the inverse function at the same input after the restriction", first],
    ],
    "Exchange the two coordinates of each pair. Look for two new pairs with the same first coordinate. Then remove the pairs of f that you do not keep.",
  );
};

/** f(x) = (ax + b)/(cx + d) */
const FRACTIONS = later(() => {
  const list: number[][] = [];
  for (const c of [1, 2, 3])
    for (const d of [3, -3, 4, 1, -5, -1, 2, -2, -4])
      for (const a of [1, 2, -1, 4, 3, 5, -3, -2, 6])
        for (const b of [-5, 1, 4, 2, 5, 6, -2, -4, 7, -7, 3, 9]) {
          const common = [2, 3, 4, 5].some((n) => [a, b, c, d].every((x) => x % n === 0));
          if (a * d === b * c || common || checkInput([a, b, c, d]) === undefined) continue;
          list.push([a, b, c, d]);
        }
  return list;
});
/** An input of f with a whole output that is not 0. */
const checkInput = ([a, b, c, d]: number[]) =>
  [1, 2, -1, 3, -2, 4, -4, 5, -5, 6, -6].find((x) => {
    const [top, bottom] = [a * x + b, c * x + d];
    return bottom !== 0 && top !== 0 && top % bottom === 0;
  });
const rationalInverse = (i: number) => {
  const [a, b, c, d] = at(FRACTIONS(), i * 97 + 41);
  const f = (x: number) => (a * x + b) / (c * x + d);
  const x0 = checkInput([a, b, c, d]) ?? 0;
  const top = `${lead(a, "x")}${plus(b)}`;
  return q(
    `Let f(x) = (${top})/(${lead(c, "x")}${plus(d)}). Find the inverse function. Write it in the form f⁻¹(x) = (px + q)/(${lead(c, "x")} − r). Then use the pairs of f and f⁻¹ to check your rule.`,
    [
      ["p", -d],
      ["q", b],
      ["r", a],
      [`f⁻¹(${num(f(x0))})`, x0],
    ],
    "Write y for f(x) and exchange x and y. Multiply both sides by the denominator. Put all terms with y on one side. Take out the factor y and divide.",
  );
};

const quadraticInverse = (i: number) => {
  // f(x) = a(x − h)² + k with a ≠ 1. The domain is on one side of h. The check point is t away from h.
  const a = at([2, 3, 4, 5, 6], i);
  const h = at([3, -4, 1, 5, -1, -6, 7, -2, 4, -3, 2, 6, -5], i);
  const k0 = at([-5, 8, 3, -2, 1, -7, 4, 9, -4, 6, -1], i);
  const k = k0 === h ? k0 + 10 : k0;
  const side = i % 4 < 2 ? 1 : -1;
  const t = 1 + ((i * 2) % 5);
  const rule = (s: number, inner: number) =>
    `f⁻¹(x) = ${num(h)} ${s > 0 ? "+" : "−"} √((x${plus(-inner)})/${a})`;
  const sets = ["y ≥", "y ≤"].flatMap((s) => [`${s} ${num(h)}`, `${s} ${num(k)}`]);
  const n = a * t * t + k;
  return q(
    `Let f(x) = ${lead(a, "")}(x${plus(-h)})²${plus(k)} on the domain x ${side > 0 ? "≥" : "≤"} ${num(h)}. Find the inverse function, its domain and its range. Use a point to check your rule.`,
    [
      choice("Rule of the inverse", rule(side, k), rule(-side, k), rule(side, -k), rule(-side, -k)),
      ["Domain of the inverse: all numbers x ≥", k],
      ["Range of the inverse", `y ${side > 0 ? "≥" : "≤"} ${num(h)}`, sets],
      [`f⁻¹(${num(n)})`, h + side * t],
    ],
    "Exchange x and y and solve for y. The square root gives two branches. Keep the branch with outputs in the domain of f.",
  );
};

/** The four corners of one-to-one graphs. */
const GRAPHS: Point[][] = [
  [
    [-4, -2],
    [0, 1],
    [6, 5],
    [11, 8],
  ],
  [
    [-6, 9],
    [-2, 5],
    [2, 3],
    [8, -4],
  ],
  [
    [-3, -7],
    [1, -5],
    [3, 1],
    [9, 4],
  ],
  [
    [-8, 6],
    [-4, 4],
    [2, 0],
    [5, -6],
  ],
  [
    [-5, -3],
    [-3, 3],
    [1, 5],
    [7, 10],
  ],
  [
    [-1, 10],
    [3, 8],
    [5, 2],
    [12, -1],
  ],
  [
    [-9, -6],
    [-3, -4],
    [-1, 2],
    [4, 7],
  ],
  [
    [0, 7],
    [2, 3],
    [8, 1],
    [10, -5],
  ],
  [
    [-7, -1],
    [-1, 1],
    [1, 7],
    [6, 9],
  ],
  [
    [-10, 5],
    [-6, 3],
    [-2, -3],
    [3, -8],
  ],
  [
    [-2, -9],
    [2, -3],
    [6, -1],
    [13, 6],
  ],
  [
    [1, 11],
    [5, 5],
    [7, -1],
    [9, -2],
  ],
];
const reflectGraph = (i: number) => {
  // After the first 12 graphs, the same corners have opposite y-values.
  const corners = at(GRAPHS, i).map(([x, y]): Point => [x, i < 12 ? y : 0 - y]);
  const falls = corners[3][1] < corners[0][1];
  const [l, r] = [corners[1], corners[2]];
  const middle: Point = [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2];
  const ys = corners.map(([, y]) => y);
  const corner = at([corners[1], corners[2]], Math.floor(i / 2));
  return q(
    `The graph of f joins ${corners.map(pt).join(", ")} with straight segments. Reflect the graph over the line y = x to get the graph of f⁻¹. Find these features of f⁻¹.`,
    [
      ["Smallest input in the domain of f⁻¹", Math.min(...ys)],
      ["Maximum value of f⁻¹", corners[3][0]],
      ["Input where f⁻¹ has its maximum value", corners[3][1]],
      [`f⁻¹(${num(corner[1])})`, corner[0]],
      [`f⁻¹(${num(middle[1])})`, middle[0]],
    ],
    `Exchange the coordinates of each corner. Join the new points${falls ? " from left to right" : ""}. The y-values of f are the inputs of f⁻¹. For a point between two corners, use the straight segment.`,
    {
      kind: "curve",
      points: corners,
      description: `The graph of f. It joins ${corners.map(pt).join(", ")} with straight segments.`,
    },
  );
};

export const b14: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.identify-rate-change-and-concavity-on-intervals",
    make: rotate(curveIntervals, rateDescription),
  },
  {
    id: "math.us-hs.skill.compare-successive-rates-of-change-from-values",
    make: rotate(parabolaPart, contextRates),
  },
  {
    id: "math.us-hs.skill.compute-and-interpret-average-rate-of-change",
    make: (form) =>
      form % 3 === 1 ? consecutiveRates(Math.floor(form / 3)) : ratesFromRules(form),
  },
  {
    id: "math.us-hs.skill.apply-function-transformations-to-polynomial-functions",
    make: rotate(mapPoints, powerRule, tableValues, knownFeatures, writeRule),
  },
  {
    id: "math.us-hs.skill.determine-domain-and-range-under-transformations",
    make: rotate(
      (i) => (i % 2 ? ruleFromSets(i) : closedSets((j) => at(MOVED, j))(i)),
      closedSets((i) => at(SCALED, i)),
      openSets,
      unboundedSets,
      describedSets,
    ),
  },
  {
    id: "math.us-hs.skill.find-and-verify-inverse-functions",
    make: quadraticInverse,
  },
  {
    id: "math.us-hs.skill.find-the-inverse-of-a-rational-function",
    make: rationalInverse,
  },
  {
    id: "math.us-hs.skill.find-inverse-function-values-from-tables-and-graphs",
    make: rotate(inversePairs, repeatedOutput, reflectGraph),
  },
];
