import { q, choice, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Point = [number, number];
/** A slope p/d and a y-intercept b. */
type Line = [p: number, d: number, b: number];

const num = (x: number) => String(x === 0 ? 0 : x).replace("-", "−");
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const list = (ps: Point[]) => ps.slice(0, -1).map(pt).join(", ") + " and " + pt(ps[ps.length - 1]);
const plus = (b: number) => (b === 0 ? "" : b > 0 ? ` + ${num(b)}` : ` − ${num(-b)}`);
const coef = (a: number) => (a === 1 ? "" : a === -1 ? "−" : num(a));
const frac = (p: number, d: number) => (d === 1 ? num(p) : `${num(p)}/${d}`);
const xTerm = (p: number, d: number) =>
  d === 1 ? `${coef(p)}x` : `${p < 0 ? "−" : ""}(${Math.abs(p)}/${d})x`;
const lineRule = ([p, d, b]: Line) => `y = ${xTerm(p, d)}${plus(b)}`;
const standard = (a: number, b: number, c: number) =>
  `${coef(a)}x ${b < 0 ? "−" : "+"} ${coef(Math.abs(b))}y = ${num(c)}`;
const at = ([p, d, b]: Line, x: number) => (p * x + b * d) / d;
const slope = ([a, b]: Point, [c, d]: Point) => (d - b) / (c - a);
const FRACTION = "You can type a fraction such as 2/7.";

const joined = (points: Point[]): Chart => ({
  kind: "curve",
  points,
  description: `The graph joins ${list(points)} with segments in this order.`,
});

// Function values in context: prompt, name of the value, value, units, statements. The first choice is correct.
const contexts: [string, string, number, string[], string[]][] = [
  [
    "A phone plan costs C(x) = 30x + 150 dollars each month for x phones. Find and interpret C(4).",
    "C(4)",
    270,
    ["dollars", "phones", "dollars per phone"],
    [
      "The total monthly cost of 4 phones",
      "The monthly cost of each phone in a plan with 4 phones",
      "The number of phones that cost 4 dollars each month",
    ],
  ],
  [
    "Water drains from a tank. The tank holds W(t) = 500 − 35t liters after t minutes. Find and interpret W(6).",
    "W(6)",
    290,
    ["liters", "minutes", "liters per minute"],
    [
      "The volume of water that is in the tank after 6 minutes",
      "The volume of water that drains in 6 minutes",
      "The time when 6 liters are in the tank",
    ],
  ],
  [
    "The air temperature is T(h) = 5 − 3h degrees Celsius h hours after sunset. Find and interpret T(4).",
    "T(4)",
    -7,
    ["degrees Celsius", "hours", "degrees Celsius per hour"],
    [
      "The temperature 4 hours after sunset",
      "The change in temperature during the 4 hours after sunset",
      "The time when the temperature is 4 degrees Celsius",
    ],
  ],
  [
    "A gym charges a fee to join and a monthly price. The total cost after m months is G(m) = 25m + 60 dollars. Find and interpret G(0).",
    "G(0)",
    60,
    ["dollars", "months", "dollars per month"],
    [
      "The total cost at the start, before any monthly price",
      "The price of each month",
      "The number of months that cost 0 dollars",
    ],
  ],
  [
    "A student throws a ball. Its height is h(t) = −5t² + 20t + 1 meters t seconds after the throw. Find and interpret h(3).",
    "h(3)",
    16,
    ["meters", "seconds", "meters per second"],
    [
      "The height of the ball 3 seconds after the throw",
      "The speed of the ball 3 seconds after the throw",
      "The time when the ball is 3 meters high",
    ],
  ],
  [
    "A taxi ride of d kilometers costs F(d) = 2.5d + 3 dollars. Find and interpret F(8).",
    "F(8)",
    23,
    ["dollars", "kilometers", "dollars per kilometer"],
    [
      "The total cost of a ride of 8 kilometers",
      "The cost of the eighth kilometer only",
      "The length of a ride that costs 8 dollars",
    ],
  ],
  [
    "A car is worth V(n) = 24000 − 1800n dollars n years after its purchase. Find and interpret V(5).",
    "V(5)",
    15000,
    ["dollars", "years", "dollars per year"],
    [
      "The value of the car 5 years after its purchase",
      "The value that the car loses in 5 years",
      "The number of years until the car is worth 5 dollars",
    ],
  ],
  [
    "A baker sells n cakes. The profit is P(n) = 4n − 120 dollars. A negative profit is a loss. Find and interpret P(18).",
    "P(18)",
    -48,
    ["dollars", "cakes", "dollars per cake"],
    [
      "The profit or loss from the sale of 18 cakes",
      "The profit or loss from each cake in a sale of 18 cakes",
      "The number of cakes that give a profit of 18 dollars",
    ],
  ],
  [
    "The function A(s) = s² gives the area, in square centimeters, of a square with a side of s centimeters. Find and interpret A(14).",
    "A(14)",
    196,
    ["square centimeters", "centimeters", "cubic centimeters"],
    [
      "The area of a square with a side of 14 centimeters",
      "The side of a square with an area of 14 square centimeters",
      "The perimeter of a square with a side of 14 centimeters",
    ],
  ],
  [
    "The elevation of a submarine is E(t) = −12t − 30 meters after t minutes. Sea level is 0 meters. Find and interpret E(7).",
    "E(7)",
    -114,
    ["meters", "minutes", "meters per minute"],
    [
      "The elevation of the submarine after 7 minutes",
      "The change in elevation during the first 7 minutes",
      "The time when the elevation is 7 meters",
    ],
  ],
  [
    "A candle burns. Its length is L(h) = 22 − 1.5h centimeters after h hours. Find and interpret L(10).",
    "L(10)",
    7,
    ["centimeters", "hours", "centimeters per hour"],
    [
      "The length of the candle after 10 hours",
      "The length of candle that burns away in 10 hours",
      "The time when the candle is 10 centimeters long",
    ],
  ],
  [
    "A dish contains B(d) = 50 × 2ᵈ cells after d days. Find and interpret B(5).",
    "B(5)",
    1600,
    ["cells", "days", "cells per day"],
    [
      "The number of cells in the dish after 5 days",
      "The number of cells that the dish gains on day 5",
      "The number of days until the dish contains 5 cells",
    ],
  ],
];

const KINDS = ["Discrete", "Continuous", "Neither"];
const kind = (label: string, k: number) =>
  choice(label, KINDS[k], ...KINDS.filter((_, j) => j !== k));
const separate = (points: Point[]): Chart => ({
  kind: "scatter",
  points,
  description: `The graph contains only ${list(points)}.`,
});
const pieces = (a: Point, b: Point, c: Point, d: Point): Chart => ({
  kind: "curve",
  points: [a, b, c, d],
  split: 2,
  description: `One segment joins ${pt(a)} and ${pt(b)}. One segment joins ${pt(c)} and ${pt(d)}.`,
});
// Each number is an index in KINDS.
const continuity: [Chart, number, string, number, string, number][] = [
  [
    separate([
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 6],
      [4, 5],
    ]),
    0,
    "Water fills a pool for 40 minutes. B(t) is the volume of water at each time t.",
    1,
    "C(x) = x for 0 ≤ x ≤ 4, and C(x) = x + 3 for 4 < x ≤ 9",
    2,
  ],
  [
    pieces([0, 1], [3, 4], [5, 2], [8, 2]),
    2,
    "A bus ticket costs $3. B(n) is the cost of n tickets.",
    0,
    "C(x) = 3x − 2 for all real numbers x",
    1,
  ],
  [
    joined([
      [-3, 1],
      [0, 5],
      [4, 5],
      [7, 2],
    ]),
    1,
    "A garage charges $4 for each hour or part of an hour. B(t) is the cost to park for t hours. The time t can be any positive number.",
    2,
    "C(x) = 2x + 1 with the domain {0, 1, 2, 3}",
    0,
  ],
  [
    {
      kind: "curve",
      points: samples(-2, 4, 60, (x) => (x - 1) ** 2 - 2),
      description:
        "The graph is a parabola from (−2, 7) through (1, −2) to (4, 7). It contains a point for each input from −2 to 4.",
    },
    1,
    "A worker sells handmade lamps. B(n) is the profit from the sale of n lamps.",
    0,
    "C(x) = 2 for x < 1, and C(x) = 5 for x ≥ 1",
    2,
  ],
  [
    separate([
      [-4, 1],
      [-2, 2],
      [0, 3],
      [2, 4],
      [4, 5],
    ]),
    0,
    "The function B(h) is the air temperature at each moment h hours after midnight.",
    1,
    "C(x) = x² for the whole numbers x from 0 to 8",
    0,
  ],
  [
    pieces([-5, 3], [-1, 3], [1, -2], [4, 1]),
    2,
    "A phone company charges $20 for data use up to 3 gigabytes. It charges $35 for data use above 3 gigabytes. B(g) is the cost for g gigabytes. The use g can be any positive number.",
    2,
    "C(x) = x² − 4 for −3 ≤ x ≤ 3",
    1,
  ],
  [
    pieces([-3, -2], [0, 4], [2, 6], [6, 3]),
    2,
    "A candle burns for 5 hours. B(t) is its length at each time t.",
    1,
    "The complete table of C has the inputs 1, 4, 6, 9 and the outputs 3, 3, 5, 8.",
    0,
  ],
  [
    separate([
      [1, 5],
      [3, 5],
      [5, 5],
      [7, 5],
    ]),
    0,
    "It costs $6 to mail a package of 1 kilogram or less. It costs $9 to mail a heavier package. B(w) is the cost for a weight of w kilograms. The weight w can be any positive number.",
    2,
    "C(x) = 7 for all real numbers x",
    1,
  ],
  [
    joined([
      [0, 6],
      [2, 1],
      [5, 4],
      [9, 0],
    ]),
    1,
    "A theater has 14 chairs in each row. B(n) is the number of chairs in n full rows.",
    0,
    "C(x) = x² for x ≤ 2, and C(x) = 10 − x for x > 2",
    2,
  ],
  [
    separate([
      [-3, 6],
      [-1, 2],
      [0, 1],
      [2, 3],
      [5, 4],
    ]),
    0,
    "A car moves at a steady speed for 3 hours. B(t) is its distance from the start at each time t.",
    1,
    "C(n) = 50 − 4n for the integers n from 1 to 12",
    0,
  ],
  [
    joined([
      [-5, -3],
      [5, 3],
    ]),
    1,
    "A taxi charges $2 for each kilometer or part of a kilometer. B(d) is the cost of a ride of d kilometers. The distance d can be any positive number.",
    2,
    "C(x) = |x| for all real numbers x",
    1,
  ],
  [
    pieces([0, 5], [4, 1], [5, 6], [9, 6]),
    2,
    "Each box holds 6 eggs. B(n) is the number of eggs in n full boxes.",
    0,
    "C(x) = −x for x < 0, and C(x) = 6 for x ≥ 0",
    2,
  ],
];

// Equations (the first is the answer), linear table with one missing output, second table and its class.
type LinearityCase = {
  ask: "linear" | "nonlinear";
  equations: string[];
  xs: number[];
  rate: number;
  start: number;
  missing: number;
  b: Point[];
  bLinear: boolean;
};
const linearity: LinearityCase[] = [
  {
    ask: "linear",
    equations: ["4x − 3y = 12", "xy = 12", "y = 4/x", "y = x² − 3"],
    xs: [0, 2, 5, 6],
    rate: 3,
    start: 4,
    missing: 2,
    b: [
      [1, 2],
      [2, 4],
      [3, 8],
      [4, 16],
    ],
    bLinear: false,
  },
  {
    ask: "nonlinear",
    equations: ["y = 6/x + 1", "y = x/6 + 1", "6x + y = 1", "y − 6 = x"],
    xs: [-2, 1, 3, 7],
    rate: -2,
    start: 9,
    missing: 3,
    b: [
      [0, 1],
      [2, 7],
      [3, 10],
      [6, 19],
    ],
    bLinear: true,
  },
  {
    ask: "linear",
    equations: ["2y + x/3 = −6", "2y + 3/x = −6", "y² + x = −6", "y = √x − 6"],
    xs: [1, 3, 4, 8],
    rate: 5,
    start: -7,
    missing: 1,
    b: [
      [0, 10],
      [1, 8],
      [3, 4],
      [7, -4],
    ],
    bLinear: true,
  },
  {
    ask: "nonlinear",
    equations: ["y = x(x + 2)", "y = 2(x + 5)", "y = 2x − (x + 5)", "x = 2y + 5"],
    xs: [-6, -3, 0, 5],
    rate: -4,
    start: 20,
    missing: 0,
    b: [
      [1, 3],
      [2, 6],
      [4, 9],
      [8, 12],
    ],
    bLinear: false,
  },
  {
    ask: "linear",
    equations: ["y = (x + 8)/2", "y = 2/(x + 8)", "y = 2ˣ + 8", "y = x³ + 8"],
    xs: [0, 4, 6, 10],
    rate: -3,
    start: 11,
    missing: 2,
    b: [
      [-2, 4],
      [-1, 1],
      [0, 0],
      [1, 1],
    ],
    bLinear: false,
  },
  {
    ask: "nonlinear",
    equations: ["3xy = 15", "3x = 15 − y", "3x + 5y = 15", "y = 3 + 15x"],
    xs: [2, 5, 9, 10],
    rate: 2,
    start: -8,
    missing: 1,
    b: [
      [-3, 5],
      [0, 5],
      [4, 5],
      [6, 5],
    ],
    bLinear: true,
  },
  {
    ask: "linear",
    equations: ["y = x² − x(x − 4)", "y = x² − 4x", "y = x(x − 4)", "y = 4 − x²"],
    xs: [-4, 0, 1, 3],
    rate: 6,
    start: 2,
    missing: 0,
    b: [
      [1, 12],
      [2, 6],
      [3, 4],
      [4, 3],
    ],
    bLinear: false,
  },
  {
    ask: "nonlinear",
    equations: ["y = |x| − 7", "y = −7x", "x − y = 7", "y = 7"],
    xs: [3, 4, 7, 12],
    rate: -1,
    start: 15,
    missing: 3,
    b: [
      [-4, -9],
      [-2, -4],
      [2, 6],
      [4, 11],
    ],
    bLinear: true,
  },
  {
    ask: "linear",
    equations: ["y − 5 = 2(x + 1)", "y − 5 = 2(x + 1)²", "y(x + 1) = 5", "y = 5ˣ + 1"],
    xs: [-5, -1, 2, 4],
    rate: 7,
    start: 0,
    missing: 2,
    b: [
      [0, 0],
      [3, 9],
      [5, 15],
      [6, 20],
    ],
    bLinear: false,
  },
  {
    ask: "nonlinear",
    equations: ["y = −x³ + 2x", "y = −3x + 2x", "y = 2 − 3x", "2x + 3y = 0"],
    xs: [1, 2, 6, 9],
    rate: -5,
    start: 30,
    missing: 2,
    b: [
      [2, 1],
      [6, 3],
      [8, 4],
      [14, 7],
    ],
    bLinear: true,
  },
  {
    ask: "linear",
    equations: ["x = 9 − 2y", "x² = 9 − 2y", "xy = 9 − 2y", "y = √x + 9"],
    xs: [-3, 2, 3, 8],
    rate: 4,
    start: -1,
    missing: 1,
    b: [
      [-1, 6],
      [1, 5],
      [5, 3],
      [11, 0],
    ],
    bLinear: true,
  },
  {
    ask: "nonlinear",
    equations: ["x² + y = 10", "2x + y = 10", "x + y/2 = 10", "y = 10 − x"],
    xs: [0, 3, 5, 11],
    rate: -6,
    start: 13,
    missing: 3,
    b: [
      [0, 3],
      [1, 5],
      [2, 9],
      [3, 15],
    ],
    bLinear: false,
  },
];

const WHERE = ["Before the x-intercept", "After the x-intercept", "At no time on the graph"];
// Lines in context: start value, zero, last input, prompt, x-intercept meanings, y-intercept meanings, negative part.
const interceptContexts: [number, number, number, string, string[], string[], number][] = [
  [
    16,
    8,
    8,
    "The graph shows the liters of fuel in a generator after x hours.",
    [
      "The time when the fuel is gone",
      "The fuel at the start",
      "The fuel that the generator uses each hour",
    ],
    [
      "The fuel at the start",
      "The time when the fuel is gone",
      "The fuel that the generator uses each hour",
    ],
    2,
  ],
  [
    -12,
    6,
    9,
    "The graph shows the elevation of a submarine, in meters, after x minutes. Sea level is 0 meters.",
    [
      "The time when the submarine is at sea level",
      "The elevation of the submarine at the start",
      "The time when the submarine starts to move",
    ],
    [
      "The elevation of the submarine at the start",
      "The time when the submarine is at sea level",
      "The distance that the submarine moves each minute",
    ],
    0,
  ],
  [
    6,
    3,
    6,
    "The graph shows the air temperature, in degrees Celsius, x hours after sunset.",
    [
      "The time when the temperature is 0 degrees Celsius",
      "The temperature at sunset",
      "The change in temperature each hour",
    ],
    [
      "The temperature at sunset",
      "The time when the temperature is 0 degrees Celsius",
      "The change in temperature each hour",
    ],
    1,
  ],
  [
    20,
    5,
    5,
    "The graph shows the liters of water in a tub x minutes after a person opens the drain.",
    [
      "The time when the tub is empty",
      "The volume of water when the drain opens",
      "The volume of water that drains each minute",
    ],
    [
      "The volume of water when the drain opens",
      "The time when the tub is empty",
      "The volume of water that drains each minute",
    ],
    2,
  ],
  [
    -8,
    4,
    8,
    "A student opens a juice stand. The graph shows the profit in dollars after x hours. A negative profit is a loss.",
    [
      "The time when the stand has no profit and no loss",
      "The loss at the start",
      "The time when the stand closes",
    ],
    [
      "The loss at the start",
      "The profit in each hour",
      "The time when the stand has no profit and no loss",
    ],
    0,
  ],
  [
    10,
    2,
    4,
    "The graph shows the money in a bank account, in dollars, after x days. A negative amount is a debt.",
    [
      "The time when the account has 0 dollars",
      "The money in the account at the start",
      "The money that leaves the account each day",
    ],
    [
      "The money in the account at the start",
      "The time when the account has 0 dollars",
      "The money that leaves the account each day",
    ],
    1,
  ],
];
// Parabolas with zeros r and s and opening direction.
const parabolas: [number, number, number][] = [
  [-3, 1, 1],
  [-2, 4, -1],
  [1, 4, 1],
  [-4, -1, -1],
];
const interceptLines: [Line, number, number][] = [
  [[3, 2, -6], -2, 8],
  [[-2, 1, -6], -6, 1],
];

const UP = "f(x) → ∞",
  DOWN = "f(x) → −∞";
// Rule, window, inputs for the description, left end, right end, the constant that the choices show.
const ends: [(x: number) => number, number, number, number[], string, string, number][] = [
  [(x) => (x - 1) ** 2 - 3, -2, 4, [-2, 0, 1, 2, 4], UP, UP, -3],
  [(x) => 4 * x - x ** 3, -2.5, 2.5, [-2.5, -2, -1, 0, 1, 2, 2.5], UP, DOWN, 0],
  [(x) => 2 ** -x + 1, -3, 6, [-3, -1, 0, 2, 4, 6], UP, "f(x) → 1", 1],
  [(x) => x ** 3 - 3 * x + 1, -2.4, 2.4, [-2.4, -1, 0, 1, 2.4], DOWN, UP, 1],
  [(x) => 2 ** x - 3, -6, 3, [-6, -4, -2, 0, 1, 3], "f(x) → −3", UP, -3],
  [(x) => 2 * x ** 2 - x ** 4 / 4 - 1, -3.2, 3.2, [-3.2, -2, 0, 2, 3.2], DOWN, DOWN, 3],
  [(x) => 2 - x, -4, 5, [-4, 0, 5], UP, DOWN, 2],
  [(x) => 6 / (1 + x * x) + 1, -9, 9, [-9, -5, -1, 0, 1, 5, 9], "f(x) → 1", "f(x) → 1", 1],
  [(x) => 4 - 2 ** x, -6, 3, [-6, -4, -2, 0, 1, 3], "f(x) → 4", DOWN, 4],
  [(x) => x / 2 + 1, -6, 6, [-6, 0, 6], DOWN, UP, 1],
  [(x) => 3 - 2 ** -x, -3, 6, [-3, -1, 0, 2, 4, 6], DOWN, "f(x) → 3", 3],
  [(x) => x ** 4 / 4 - 2 * x ** 2 + 2, -3.2, 3.2, [-3.2, -2, 0, 2, 3.2], UP, UP, -2],
];

// Points, symmetry choices (the first is correct), then two intervals: words, start, end.
type Interval = [words: string, start: number, end: number];
const NONE = "No line of symmetry";
const shapes: [Point[], string[], Interval, Interval][] = [
  [
    [
      [-5, 6],
      [-1, -2],
      [3, 6],
    ],
    ["x = −1", "x = 0", "y = −1", NONE],
    ["decreases", -5, -1],
    ["increases", -1, 3],
  ],
  [
    [
      [-3, 1],
      [0, 5],
      [4, 5],
      [7, 1],
    ],
    ["x = 2", "x = 0", "y = 5", NONE],
    ["increases", -3, 0],
    ["is constant", 0, 4],
  ],
  [
    [
      [-4, 2],
      [-1, 6],
      [5, 0],
    ],
    [NONE, "x = −1", "x = 0", "x = 5"],
    ["increases", -4, -1],
    ["decreases", -1, 5],
  ],
  [
    [
      [-4, 5],
      [-2, 0],
      [1, 3],
      [4, 0],
      [6, 5],
    ],
    ["x = 1", "x = 0", "x = 4", NONE],
    ["first increases", -2, 1],
    ["last decreases", 1, 4],
  ],
  [
    [
      [-6, -1],
      [-2, -1],
      [1, 4],
      [5, 2],
    ],
    [NONE, "x = 1", "x = −2", "y = −1"],
    ["is constant", -6, -2],
    ["increases", -2, 1],
  ],
  [
    [
      [0, 0],
      [4, 6],
      [8, 0],
    ],
    ["x = 4", "x = 6", "y = 4", NONE],
    ["increases", 0, 4],
    ["decreases", 4, 8],
  ],
  [
    [
      [-7, 3],
      [-5, -2],
      [-1, -2],
      [1, 3],
    ],
    ["x = −3", "x = −2", "x = −5", NONE],
    ["decreases", -7, -5],
    ["increases", -1, 1],
  ],
  [
    [
      [-3, 4],
      [0, -1],
      [6, 4],
    ],
    [NONE, "x = 0", "x = 3", "y = 4"],
    ["decreases", -3, 0],
    ["increases", 0, 6],
  ],
  [
    [
      [-2, 0],
      [1, 5],
      [3, 2],
      [5, 5],
      [8, 0],
    ],
    ["x = 3", "x = 5", "y = 2", NONE],
    ["first decreases", 1, 3],
    ["last increases", 3, 5],
  ],
  [
    [
      [-5, -3],
      [-2, 3],
      [2, 3],
      [4, 6],
    ],
    [NONE, "x = 0", "x = 2", "y = 3"],
    ["first increases", -5, -2],
    ["is constant", -2, 2],
  ],
  [
    [
      [-4, 1],
      [-1, 4],
      [2, 4],
      [5, 1],
    ],
    ["x = 0.5", "x = 0", "x = 1", NONE],
    ["is constant", -1, 2],
    ["decreases", 2, 5],
  ],
  [
    [
      [-6, -4],
      [-4, 2],
      [-2, 4],
      [0, 2],
      [2, -4],
    ],
    ["x = −2", "x = 0", "y = 4", NONE],
    ["increases", -6, -2],
    ["decreases", -2, 2],
  ],
];

type ExtremaCase = {
  about: string;
  units?: [x: string, y: string];
  points: Point[];
  asks: [label: string, index: number][];
  last: Field;
};
const extrema: ExtremaCase[] = [
  {
    about: "The graph shows the height of a drone, in meters, after x minutes.",
    units: ["minute", "meters"],
    points: [
      [0, 0],
      [3, 30],
      [5, 12],
      [8, 24],
      [10, 0],
    ],
    asks: [
      ["Relative minimum", 2],
      ["Higher relative maximum", 1],
    ],
    last: choice(
      "What does the drone do at the relative minimum?",
      "It stops its descent and starts to climb",
      "It stops its climb and starts to descend",
      "It lands on the ground",
    ),
  },
  {
    about: "The graph shows a function f.",
    points: [
      [-5, 1],
      [-2, 6],
      [1, -3],
      [4, 2],
    ],
    asks: [
      ["Relative maximum", 1],
      ["Relative minimum", 2],
    ],
    last: ["Number of relative maxima", 1],
  },
  {
    about: "The graph shows the temperature, in degrees Celsius, after x hours.",
    units: ["hour", "°C"],
    points: [
      [0, 4],
      [2, -2],
      [6, 7],
      [9, 1],
    ],
    asks: [
      ["Relative minimum", 1],
      ["Relative maximum", 2],
    ],
    last: choice(
      "What occurs at the relative maximum?",
      "The temperature stops its rise and starts to fall",
      "The temperature stops its fall and starts to rise",
      "The temperature is 0 °C",
    ),
  },
  {
    about: "The graph shows a function f.",
    points: [
      [-4, 3],
      [-3, -2],
      [0, 4],
      [2, -5],
      [5, 1],
    ],
    asks: [
      ["Relative maximum", 2],
      ["Lower relative minimum", 3],
    ],
    last: ["Number of relative minima", 2],
  },
  {
    about: "The graph shows the depth of water in a tank, in centimeters, after x hours.",
    units: ["hour", "centimeters"],
    points: [
      [0, 20],
      [3, 8],
      [6, 16],
      [10, 4],
    ],
    asks: [
      ["Relative minimum", 1],
      ["Relative maximum", 2],
    ],
    last: choice(
      "What occurs at the relative minimum?",
      "The water stops its fall and starts to rise",
      "The water stops its rise and starts to fall",
      "The tank is empty",
    ),
  },
  {
    about: "The graph shows a function f.",
    points: [
      [-3, -4],
      [1, 5],
      [6, -1],
    ],
    asks: [["Relative maximum", 1]],
    last: ["Number of relative minima", 0],
  },
  {
    about: "The graph shows the price of a stock, in dollars, after x days.",
    units: ["day", "dollars"],
    points: [
      [0, 10],
      [2, 14],
      [5, 6],
      [7, 12],
      [9, 2],
    ],
    asks: [
      ["Higher relative maximum", 1],
      ["Relative minimum", 2],
    ],
    last: choice(
      "What occurs at each relative maximum?",
      "The price stops its rise and starts to fall",
      "The price stops its fall and starts to rise",
      "The price does not change for a day",
    ),
  },
  {
    about: "The graph shows a function f.",
    points: [
      [-6, 5],
      [-2, -4],
      [3, 2],
    ],
    asks: [["Relative minimum", 1]],
    last: ["Number of relative maxima", 0],
  },
  {
    about:
      "The graph shows the height of a roller coaster, in meters, at x seconds after the start.",
    units: ["second", "meters"],
    points: [
      [0, 16],
      [2, 40],
      [4, 8],
      [7, 24],
      [10, 0],
    ],
    asks: [
      ["Lower relative maximum", 3],
      ["Relative minimum", 2],
    ],
    last: choice(
      "What does the roller coaster do at each relative maximum?",
      "It reaches the top of a hill",
      "It reaches the bottom of a valley",
      "It returns to its start height",
    ),
  },
  {
    about: "The graph shows a function f.",
    points: [
      [-5, -1],
      [-3, -4],
      [-1, 0],
      [2, -3],
      [4, 6],
    ],
    asks: [
      ["Relative maximum", 2],
      ["Higher relative minimum", 3],
    ],
    last: ["Number of relative minima", 2],
  },
  {
    about:
      "The graph shows the elevation of a submarine, in meters, after x minutes. Sea level is 0 meters.",
    units: ["minute", "meters"],
    points: [
      [0, 0],
      [3, -18],
      [5, -9],
      [9, -21],
    ],
    asks: [
      ["Relative minimum", 1],
      ["Relative maximum", 2],
    ],
    last: choice(
      "What does the submarine do at the relative maximum?",
      "It stops its rise and starts to go down",
      "It stops its descent and starts to rise",
      "It reaches sea level",
    ),
  },
  {
    about: "The graph shows a function f.",
    points: [
      [-4, 0],
      [-2, 5],
      [0, 1],
      [3, 7],
      [5, -2],
    ],
    asks: [
      ["Higher relative maximum", 3],
      ["Relative minimum", 2],
    ],
    last: ["Number of relative maxima", 2],
  },
];

// Line for a table, two table inputs, then a, b, c of ax + by = c.
const tablesAndIntercepts: [Line, number, number, [number, number, number]][] = [
  [[1, 2, 3], -4, 6, [3, 4, 24]],
  [[-2, 1, 5], -3, 4, [5, -2, 10]],
  [[3, 4, -2], -4, 8, [-6, 1, 12]],
  [[-1, 1, 4], -2, 7, [2, 5, -20]],
  [[-3, 2, 1], -2, 4, [4, -3, 18]],
  [[4, 1, -7], -1, 3, [1, -6, -9]],
  [[2, 3, 5], -9, 3, [7, 2, 14]],
  [[-5, 1, 0], -2, 1, [8, -4, -32]],
  [[1, 4, -3], -8, 12, [-3, 5, 15]],
  [[3, 1, 8], -5, -2, [2, 3, 7]],
  [[-4, 3, -1], -6, 3, [-1, -4, 12]],
  [[-6, 1, 11], 2, 3, [10, -3, -5]],
];

// Context, points on the graph, the two indexes, units: output, input (one), input (many).
const graphRates: [string, Point[], number, number, [string, string, string]][] = [
  [
    "the temperature, in °C, against the time x, in hours",
    [
      [0, 10],
      [2, 14],
      [6, 2],
      [8, 2],
    ],
    1,
    2,
    ["°C", "hour", "hours"],
  ],
  [
    "the volume of water in a pool, in liters, against the time x, in minutes",
    [
      [0, 5],
      [3, 20],
      [7, 40],
      [10, 50],
    ],
    1,
    2,
    ["liters", "minute", "minutes"],
  ],
  [
    "the distance of a cyclist from home, in kilometers, against the time x, in hours",
    [
      [0, 0],
      [2, 36],
      [3, 36],
      [6, 60],
    ],
    1,
    2,
    ["kilometers", "hour", "hours"],
  ],
  [
    "the length of a candle, in centimeters, against the time x, in hours",
    [
      [0, 20],
      [4, 14],
      [10, 2],
    ],
    1,
    2,
    ["centimeters", "hour", "hours"],
  ],
  [
    "the savings of a student, in dollars, against the time x, in weeks",
    [
      [0, 40],
      [5, 48],
      [8, 80],
    ],
    0,
    1,
    ["dollars", "week", "weeks"],
  ],
  [
    "the elevation of a diver, in meters, against the time x, in minutes",
    [
      [0, 0],
      [2, -12],
      [6, -18],
    ],
    1,
    2,
    ["meters", "minute", "minutes"],
  ],
  [
    "the height of a plant, in centimeters, against the time x, in days",
    [
      [0, 2],
      [6, 6],
      [10, 14],
    ],
    0,
    1,
    ["centimeters", "day", "days"],
  ],
  [
    "the charge of a phone, in percent, against the time x, in hours",
    [
      [0, 100],
      [2, 90],
      [7, 20],
      [9, 20],
    ],
    1,
    2,
    ["percent", "hour", "hours"],
  ],
  [
    "the population of a village, in people, against the time x, in years",
    [
      [0, 300],
      [4, 350],
      [10, 500],
    ],
    1,
    2,
    ["people", "year", "years"],
  ],
  [
    "the speed of a car, in kilometers per hour, against the time x, in seconds",
    [
      [0, 0],
      [4, 80],
      [8, 80],
      [10, 56],
    ],
    2,
    3,
    ["kilometers per hour", "second", "seconds"],
  ],
  [
    "the height of a kite, in meters, against the time x, in minutes",
    [
      [0, 0],
      [3, 27],
      [9, 9],
    ],
    0,
    1,
    ["meters", "minute", "minutes"],
  ],
  [
    "the air temperature, in °C, against the elevation x, in kilometers",
    [
      [0, 8],
      [4, -6],
      [8, -6],
    ],
    0,
    1,
    ["°C", "kilometer", "kilometers"],
  ],
];

// Table A, table B in context, the two rows of B, units: output, input (one), input (many).
const tableRates: [Point[], string, Point[], number, number, [string, string, string]][] = [
  [
    [
      [1, 3],
      [4, 15],
      [6, 23],
    ],
    "the number of members in a band",
    [
      [0, 30],
      [2, 38],
      [5, 53],
      [6, 50],
    ],
    1,
    2,
    ["members", "year", "years"],
  ],
  [
    [
      [-2, 10],
      [1, 1],
      [5, -11],
    ],
    "the liters of water in a tank",
    [
      [0, 120],
      [4, 96],
      [10, 66],
      [15, 51],
    ],
    1,
    2,
    ["liters", "minute", "minutes"],
  ],
  [
    [
      [0, 7],
      [4, 9],
      [10, 12],
    ],
    "the temperature in °C",
    [
      [1, 8],
      [3, 14],
      [7, 11],
      [9, 5],
    ],
    1,
    2,
    ["°C", "hour", "hours"],
  ],
  [
    [
      [3, 4],
      [6, 2],
      [12, -2],
    ],
    "the height of a plant in centimeters",
    [
      [0, 2],
      [5, 6],
      [8, 12],
      [14, 15],
    ],
    2,
    3,
    ["centimeters", "day", "days"],
  ],
  [
    [
      [-5, -20],
      [-1, 4],
      [2, 22],
    ],
    "the price of an order in dollars",
    [
      [10, 40],
      [20, 60],
      [50, 90],
    ],
    1,
    2,
    ["dollars", "poster", "posters"],
  ],
  [
    [
      [2, 8],
      [7, 3],
      [9, 1],
    ],
    "the distance of a runner from the start in meters",
    [
      [0, 0],
      [4, 30],
      [10, 72],
      [16, 108],
    ],
    1,
    2,
    ["meters", "second", "seconds"],
  ],
  [
    [
      [-8, -6],
      [0, 4],
      [4, 9],
    ],
    "the depth of snow in centimeters",
    [
      [0, 45],
      [3, 39],
      [8, 24],
      [12, 20],
    ],
    1,
    2,
    ["centimeters", "hour", "hours"],
  ],
  [
    [
      [1, 5],
      [3, 5],
      [8, 5],
    ],
    "the money in an account in dollars",
    [
      [2, 90],
      [4, 120],
      [9, 110],
      [11, 150],
    ],
    1,
    2,
    ["dollars", "week", "weeks"],
  ],
  [
    [
      [-6, 30],
      [-2, 16],
      [6, -12],
    ],
    "the charge of a battery in percent",
    [
      [0, 100],
      [2, 82],
      [5, 64],
      [9, 36],
    ],
    2,
    3,
    ["percent", "hour", "hours"],
  ],
  [
    [
      [10, 1],
      [20, 4],
      [50, 13],
    ],
    "the total number of tickets sold",
    [
      [1, 200],
      [4, 260],
      [6, 260],
      [10, 340],
    ],
    1,
    2,
    ["tickets", "day", "days"],
  ],
  [
    [
      [4, 60],
      [5, 48],
      [9, 0],
    ],
    "the elevation of a hiker in meters",
    [
      [0, 350],
      [6, 410],
      [10, 500],
      [18, 480],
    ],
    2,
    3,
    ["meters", "minute", "minutes"],
  ],
  [
    [
      [-3, -25],
      [3, 29],
      [5, 47],
    ],
    "the number of pages that a student has read",
    [
      [5, 4],
      [15, 12],
      [30, 22],
      [40, 36],
    ],
    1,
    2,
    ["pages", "minute", "minutes"],
  ],
];

const SLOPES = ["Positive", "Negative", "Zero", "Undefined"];
const slopePairs: [Point, Point, Point, Point, Point, Point, number][] = [
  [[-3, 10], [2, 0], [1, 4], [7, 8], [5, -4], [9, -4], 2],
  [[-4, -5], [0, 7], [2, 6], [10, 0], [6, -10], [6, 14], 3],
  [[8, 3], [-2, -2], [-1, 9], [2, -6], [-3, 1], [-5, 7], 1],
  [[5, -1], [-4, 5], [0, -8], [3, 4], [-2, -9], [3, -1], 0],
  [[-7, 2], [-3, -4], [4, 4], [-6, -2], [-1, 0], [-1, 8], 3],
  [[9, 7], [6, -11], [-5, 3], [3, 1], [-7, 2], [0, 2], 2],
  [[1, -6], [-1, 8], [-8, -3], [-2, 5], [4, -5], [-4, -1], 1],
  [[0, 5], [-6, 0], [7, -2], [3, 8], [10, 6], [2, -1], 0],
  [[-2, -2], [-8, -4], [5, 12], [1, -8], [0, -3], [8, -3], 2],
  [[3, -7], [11, -10], [-4, 6], [-1, 15], [7, 1], [7, -1], 3],
  [[-9, 4], [-4, 8], [6, 0], [-1, 7], [-6, -2], [-9, -8], 0],
  [[2, 13], [5, -14], [-3, -1], [9, 8], [8, 5], [12, -1], 1],
];

const slopeContexts: [string, Field[]][] = [
  [
    "A line shows the elevation of a diver, in meters, after x minutes. Sea level is 0. The line goes through (1, −7) and (5, −27).",
    [
      ["Slope (meters per minute)", -5],
      ["Change in elevation during 3 minutes (meters)", -15],
      choice(
        "What does the slope mean?",
        "The diver goes down the same distance each minute",
        "The diver goes up the same distance each minute",
        "The diver starts at this elevation",
      ),
    ],
  ],
  [
    "A road climbs 21 meters over a horizontal distance of 300 meters. The grade of a road is its slope as a percent.",
    [
      ["Grade of the road (percent)", 7],
      ["Climb over a horizontal distance of 500 meters at this grade (meters)", 35],
      choice(
        "What does the grade tell you?",
        "The climb in meters for each 100 meters of horizontal distance",
        "The horizontal distance in meters for each 100 meters of climb",
        "The angle of the road in degrees",
      ),
    ],
  ],
  [
    "A road sign shows a 6% downgrade. The road goes down from left to right.",
    [
      ["Slope of the road as a decimal or a fraction, with its sign", -6 / 100],
      ["Change in elevation over a horizontal distance of 1500 meters (meters)", -90],
      choice(
        "What does the negative slope mean?",
        "The elevation decreases as the horizontal distance increases",
        "The road is below sea level",
        "The speed of the cars decreases",
      ),
    ],
  ],
  [
    "The slope of a wheelchair ramp must not be more than 1/12. A ramp rises 2 feet over a horizontal distance of 30 feet.",
    [
      ["Slope of this ramp as a fraction", 1 / 15],
      ["Shortest horizontal distance that the rule permits for a rise of 2 feet (feet)", 24],
      choice(
        "Compare this ramp with the limit.",
        "It is less steep than the limit",
        "It is steeper than the limit",
        "It has the same slope as the limit",
      ),
    ],
  ],
  [
    "A line shows the altitude of an airplane, in meters, after x minutes. The line goes through (4, 9000) and (10, 6000).",
    [
      ["Slope (meters per minute)", -500],
      ["Time to go down 2000 meters at this rate (minutes)", 4],
      choice(
        "What does the slope mean?",
        "The altitude decreases by the same amount each minute",
        "The altitude is the same each minute",
        "The time decreases by the same amount for each meter",
      ),
    ],
  ],
  [
    "The soil next to a house has a constant slope. At a horizontal distance of 12 feet from the wall, the soil is 9 inches lower than at the wall.",
    [
      ["Slope from the wall outward, with its sign (inches per foot)", -3 / 4],
      ["Total fall over 20 feet at this slope (inches, as a positive number)", 15],
      choice(
        "What does the slope mean for rainwater?",
        "The water moves away from the house",
        "The water moves toward the house",
        "The water does not move because the soil is level",
      ),
    ],
  ],
  [
    "A line shows the elevation of a trail, in meters, at a distance of x kilometers from its start. The line goes through (2, 350) and (6, 590).",
    [
      ["Slope (meters per kilometer)", 60],
      ["Elevation at 9 kilometers (meters)", 770],
      choice(
        "What does the slope mean?",
        "The climb in meters for each kilometer of distance",
        "The elevation in meters at the start of the trail",
        "The distance in kilometers for each meter of climb",
      ),
    ],
  ],
  [
    "A boat is at (0, 0) on the surface of the water. A diver is 20 meters to the right of the boat and 15 meters below the surface. A fish is on the line through the boat and the diver. The fish is 32 meters to the right of the boat.",
    [
      ["Slope of the line from the boat to the diver", -3 / 4],
      ["Elevation of the fish, with its sign (meters)", -24],
      choice(
        "What does the slope tell you?",
        "The change in elevation for each meter to the right",
        "The distance between the boat and the diver",
        "The change in elevation for each minute",
      ),
    ],
  ],
  [
    "A line shows the elevation of a submarine, in meters, after x minutes. Sea level is 0. The line goes through (3, −240) and (8, −140).",
    [
      ["Slope (meters per minute)", 20],
      ["Value of x when the submarine is at sea level (minutes)", 15],
      choice(
        "What does the slope mean?",
        "The submarine goes up the same distance each minute",
        "The submarine goes down the same distance each minute",
        "The submarine stays at the same elevation",
      ),
    ],
  ],
  [
    "Each step of a staircase is 18 centimeters high and 30 centimeters deep. The slope of the staircase is its rise divided by its run.",
    [
      ["Slope of the staircase", 3 / 5],
      ["Total rise over a horizontal distance of 450 centimeters (centimeters)", 270],
      choice(
        "Another staircase has a slope of 3/4. Compare it with this staircase.",
        "The other staircase is steeper",
        "The other staircase is less steep",
        "The two staircases are equally steep",
      ),
    ],
  ],
  [
    "A line shows the height of a drone, in meters, after x minutes. The line goes through (5, 40) and (12, 40).",
    [
      ["Slope (meters per minute)", 0],
      ["Height at x = 20 if the line continues (meters)", 40],
      choice(
        "What does the slope mean?",
        "The drone stays at the same height",
        "The drone is on the ground",
        "The drone climbs the same distance each minute",
      ),
    ],
  ],
  [
    "A river bed goes down at a constant slope. Its elevation is 130 meters at the start and 122 meters at a horizontal distance of 2 kilometers.",
    [
      ["Slope (meters per kilometer)", -4],
      ["Elevation at a horizontal distance of 7 kilometers (meters)", 102],
      choice(
        "What does the slope mean?",
        "The change in elevation for each kilometer",
        "The elevation at the start of the river",
        "The change in the depth of the water each hour",
      ),
    ],
  ],
];

// Line 1: known point, x of the unknown point, slope p/d. Line 2: known point, y of the unknown point, slope p/d.
const unknowns: [Point, number, [number, number], Point, number, [number, number]][] = [
  [[-4, 6], 2, [-5, 3], [1, 3], 11, [2, 1]],
  [[3, -2], 7, [5, 2], [4, 9], -3, [-3, 1]],
  [[-5, -1], 1, [1, 3], [-2, -7], 1, [4, 3]],
  [[0, 8], -3, [2, 1], [6, 2], 5, [-1, 2]],
  [[-1, 4], 5, [-2, 1], [-10, 1], 6, [5, 7]],
  [[2, -3], 9, [0, 1], [7, 10], 4, [2, 3]],
  [[-6, 0], -2, [-7, 4], [-8, 3], -5, [1, 0]],
  [[10, 4], 4, [-1, 6], [0, -6], 9, [5, 2]],
  [[-7, 12], -4, [-4, 1], [-9, -2], -10, [-2, 3]],
  [[1, -9], 6, [3, 1], [2, 7], -1, [8, 1]],
  [[8, -4], -1, [2, 9], [-5, -3], -12, [-9, 4]],
  [[4, 1], -2, [-3, 2], [12, 0], 2, [-1, 5]],
];

// The equation, its line, an input, the solid line, the dashed line, and the line that is the graph.
const graphs: [string, Line, number, Line, Line, string][] = [
  [standard(3, 2, 6), [-3, 2, 3], 4, [-3, 2, 3], [3, 2, 3], "Solid line"],
  [lineRule([2, 1, -3]), [2, 1, -3], -1, [-2, 1, -3], [2, 1, -3], "Dashed line"],
  [standard(1, -2, 4), [1, 2, -2], 6, [1, 2, 2], [-1, 2, -2], "Neither line"],
  [standard(2, -1, 1), [2, 1, -1], -2, [-1, 1, 2], [2, 1, -1], "Dashed line"],
  [lineRule([-2, 3, 4]), [-2, 3, 4], 6, [-2, 3, 4], [-3, 2, 4], "Solid line"],
  [standard(4, 3, -6), [-4, 3, -2], -3, [-3, 4, -2], [4, 3, -2], "Neither line"],
  [lineRule([-1, 1, -1]), [-1, 1, -1], 5, [1, 1, -1], [-1, 1, -1], "Dashed line"],
  [standard(-1, 4, 12), [1, 4, 3], -8, [1, 4, 3], [-1, 4, 3], "Solid line"],
  [lineRule([5, 2, 0]), [5, 2, 0], 4, [2, 5, 0], [-5, 2, 0], "Neither line"],
  [standard(5, -3, -9), [5, 3, 3], -6, [3, 5, 3], [5, 3, 3], "Dashed line"],
  [lineRule([3, 4, -4]), [3, 4, -4], 8, [-3, 4, -4], [3, 4, 4], "Neither line"],
  [standard(3, 1, 2), [-3, 1, 2], 3, [-3, 1, 2], [-1, 3, 2], "Solid line"],
];
const ENDS = 4;
const ofLine = (l: Line): Point[] => [
  [-ENDS, at(l, -ENDS)],
  [ENDS, at(l, ENDS)],
];
// Two exact points of a line that are not its y-intercept.
const named = (l: Line) => list([-l[1], l[1]].map((x) => [x, at(l, x)] as Point));

const standards: [number, number, number][] = [
  [8, -2, 6],
  [3, 1, 7],
  [2, 5, 15],
  [1, -3, 12],
  [-6, 4, -20],
  [5, -1, -9],
  [7, 7, -14],
  [-4, -6, 18],
  [3, -4, 10],
  [-10, 5, 8],
  [1, 2, 0],
  [-12, -3, -4],
];

// Sentence, line as [slope numerator, denominator, intercept numerator over the same denominator], input.
const slopeAndIntercept: [string, number, number, number, number][] = [
  ["A line has slope 7 and y-intercept −3.", 7, 1, -3, 2],
  ["A line has slope −2/3 and crosses the y-axis at (0, 5).", -2, 3, 15, 6],
  ["A line has y-intercept −8 and slope 1.", 1, 1, -8, 5],
  ["A line has slope −5 and passes through the origin.", -5, 1, 0, -3],
  ["A line has slope 0 and y-intercept 6.", 0, 1, 6, -4],
  ["A line crosses the y-axis at −2. Its slope is 3/4.", 3, 4, -8, 8],
  [
    "A graph shows savings in dollars against time in weeks. Its y-intercept is 40 and its slope is 15.",
    15,
    1,
    40,
    6,
  ],
  ["A line has slope −1 and crosses the y-axis at (0, −9).", -1, 1, -9, -4],
  ["A line has y-intercept 1/2 and slope 4.", 8, 2, 1, 3],
  [
    "A graph shows liters of water against time in minutes. Its slope is −12 and its y-intercept is 90.",
    -12,
    1,
    90,
    5,
  ],
  ["A line crosses the y-axis at (0, −1). Its slope is 5/2.", 5, 2, -2, -2],
  ["A line crosses the y-axis at 10. Its slope is −6.", -6, 1, 10, 4],
];

const CHANGES = {
  VT: "Vertical translation",
  HT: "Horizontal translation",
  VD: "Vertical dilation",
  HD: "Horizontal dilation",
};
type Change = [string, keyof typeof CHANGES];
// Three rules, then the horizontal and vertical translation of a combined rule.
const changes: [Change, Change, Change, number, number][] = [
  [["f(x) + 11", "VT"], ["f(3x)", "HD"], ["5f(x)", "VD"], -10, -1],
  [["f(x − 7)", "HT"], ["f(x) − 7", "VT"], ["(1/3)f(x)", "VD"], 9, 5],
  [["4f(x)", "VD"], ["f(x + 4)", "HT"], ["f(4x)", "HD"], 3, -8],
  [["f((3/4)x)", "HD"], ["(3/4)f(x)", "VD"], ["f(x) + 2", "VT"], -6, 7],
  [["f(x + 12)", "HT"], ["f(6x)", "HD"], ["f(x − 6)", "HT"], 1, 14],
  [["f(x) − 9", "VT"], ["1.5f(x)", "VD"], ["f(x + 9)", "HT"], -2, -11],
  [["f(0.4x)", "HD"], ["f(x) + 0.4", "VT"], ["f(8x)", "HD"], 12, -4],
  [["(1/2)f(x)", "VD"], ["f(x − 1)", "HT"], ["f(x) − 1", "VT"], -5, 6],
  [["f(x − 15)", "HT"], ["7f(x)", "VD"], ["f(x) + 15", "VT"], 8, 2],
  [["f((1/5)x)", "HD"], ["f(x) − 5", "VT"], ["f(x + 5)", "HT"], -13, -3],
  [["f(x) + 20", "VT"], ["f(x + 3)", "HT"], ["0.2f(x)", "VD"], 4, -15],
  [["10f(x)", "VD"], ["f(2x)", "HD"], ["f((2/3)x)", "HD"], -7, 10],
];

const SIDES = ["On the line", "Above the line", "Below the line"];
const side = (label: string, k: number) =>
  choice(label, SIDES[k], ...SIDES.filter((_, j) => j !== k));
// Equation, its line, two points, each with an index in SIDES.
const pointTests: [string, Line, Point, number, Point, number][] = [
  [lineRule([1, 2, -5]), [1, 2, -5], [8, -1], 0, [-2, -5], 1],
  [lineRule([-2, 3, 4]), [-2, 3, 4], [6, 1], 1, [-3, 6], 0],
  [lineRule([3, 1, -7]), [3, 1, -7], [2, -4], 2, [-1, -9], 1],
  [standard(2, 1, 9), [-2, 1, 9], [-1, 11], 0, [5, -3], 2],
  [lineRule([-4, 1, 1]), [-4, 1, 1], [-2, 8], 2, [3, -11], 0],
  [lineRule([3, 4, 2]), [3, 4, 2], [-4, 0], 1, [8, 7], 2],
  [standard(1, -2, 6), [1, 2, -3], [4, -1], 0, [-2, -3], 1],
  [lineRule([-1, 1, -3]), [-1, 1, -3], [-7, 5], 1, [2, -5], 0],
  [lineRule([-5, 2, 10]), [-5, 2, 10], [4, -2], 2, [6, -5], 0],
  [standard(3, 4, 12), [-3, 4, 3], [8, -3], 0, [-4, 5], 2],
  [lineRule([5, 1, 0]), [5, 1, 0], [-3, -16], 2, [4, 22], 1],
  [lineRule([1, 3, -1]), [1, 3, -1], [-6, -2], 1, [9, 1], 2],
];

// Two points, then the fields for other points on the line.
const more: [Point, Point, Field[]][] = [
  [
    [1, -5],
    [3, -1],
    [
      ["y when x = 6", 5],
      ["x when y = −9", -1],
    ],
  ],
  [
    [-2, 7],
    [2, 1],
    [
      ["y when x = 8", -8],
      ["x when y = 10", -4],
    ],
  ],
  [
    [0, 4],
    [3, 5],
    [
      ["y when x = −6", 2],
      ["x when y = 7", 9],
    ],
  ],
  [
    [-4, -3],
    [-1, 6],
    [
      ["y when x = 2", 15],
      ["x when y = −12", -7],
    ],
  ],
  [
    [5, 2],
    [9, -2],
    [
      ["y when x = −3", 10],
      ["x when y = 0", 7],
    ],
  ],
  [
    [-3, 4],
    [2, 4],
    [
      ["y when x = 9", 4],
      choice("Another point on the line", "(−10, 4)", "(4, −10)", "(−10, −4)", "(10, −4)"),
    ],
  ],
  [
    [2, -6],
    [6, -3],
    [
      ["y when x = −2", -9],
      ["x when y = 3", 14],
    ],
  ],
  [
    [-5, 1],
    [0, -9],
    [
      ["y when x = −8", 7],
      ["x when y = 5", -7],
    ],
  ],
  [
    [4, 0],
    [10, -4],
    [
      ["y when x = 1", 2],
      ["x when y = 6", -5],
    ],
  ],
  [
    [-7, 2],
    [-7, 8],
    [
      ["x when y = −5", -7],
      choice("Another point on the line", "(−7, 20)", "(20, −7)", "(7, 20)", "(20, 8)"),
    ],
  ],
  [
    [-1, -1],
    [4, 1],
    [
      ["y when x = 9", 3],
      ["x when y = −3", -6],
    ],
  ],
  [
    [3, 12],
    [5, 2],
    [
      ["y when x = 1", 22],
      ["x when y = −8", 7],
    ],
  ],
];

const straight: [Point, Point, Point, Point][] = [
  [
    [3, -2],
    [3, 6],
    [-1, 5],
    [4, 5],
  ],
  [
    [0, -7],
    [8, -7],
    [-4, 0],
    [-4, 9],
  ],
  [
    [2, -6],
    [-5, -6],
    [-2, 1],
    [6, 1],
  ],
  [
    [-9, 4],
    [-9, -4],
    [7, -3],
    [7, 0],
  ],
  [
    [5, 0],
    [-2, 0],
    [8, 8],
    [8, -1],
  ],
  [
    [-3, -8],
    [10, -8],
    [-1, 2],
    [-1, -5],
  ],
  [
    [0, 3],
    [0, -5],
    [6, -4],
    [-6, -4],
  ],
  [
    [12, -9],
    [12, 7],
    [-11, -3],
    [-11, 11],
  ],
  [
    [-7, 9],
    [1, 9],
    [4, -2],
    [-4, -2],
  ],
  [
    [-6, -6],
    [-6, 2],
    [3, -10],
    [0, -10],
  ],
  [
    [2.5, 1],
    [2.5, 4],
    [-1, 3.5],
    [5, 3.5],
  ],
  [
    [9, -1],
    [4, -1],
    [6, 5],
    [6, -5],
  ],
];
const straightFields = (name: string, a: Point, b: Point): Field[] => {
  const vertical = a[0] === b[0];
  return [
    choice(
      `Form of line ${name}`,
      vertical ? "x = c" : "y = c",
      vertical ? "y = c" : "x = c",
      "y = x + c",
    ),
    [`c for line ${name}`, vertical ? a[0] : a[1]],
  ];
};

const pointSlope: [Point, number, number][] = [
  [[2, 7], 3, 1],
  [[-4, 5], -2, 1],
  [[6, -1], 1, 2],
  [[3, 0], -5, 1],
  [[-3, -8], 4, 1],
  [[8, 2], -3, 4],
  [[-5, 6], 0, 1],
  [[2, -3], -1, 1],
  [[-6, 1], 5, 3],
  [[-1, 10], -7, 1],
  [[4, 4], 1, 3],
  [[1, -2], -5, 2],
];

const twoPoints: [Point, Point][] = [
  [
    [1, 5],
    [3, 11],
  ],
  [
    [-2, 10],
    [4, -2],
  ],
  [
    [-4, -5],
    [4, 1],
  ],
  [
    [2, 4],
    [5, -11],
  ],
  [
    [6, -3],
    [-3, 0],
  ],
  [
    [-7, 8],
    [5, 8],
  ],
  [
    [-1, -9],
    [2, 3],
  ],
  [
    [8, 1],
    [-2, -4],
  ],
  [
    [3, -7],
    [-5, 1],
  ],
  [
    [-6, 15],
    [-2, 5],
  ],
  [
    [1, 1],
    [4, 3],
  ],
  [
    [5, -1],
    [7, 13],
  ],
];

export const set02: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.interpret-function-values-in-context",
    make: (form) => {
      const [prompt, name, value, units, meanings] = contexts[form];
      return q(
        prompt,
        [
          [`Value of ${name}`, value],
          choice(`Unit of ${name}`, units[0], ...units.slice(1)),
          choice(`Meaning of ${name}`, meanings[0], ...meanings.slice(1)),
        ],
        "Put the input into the rule. Then read what the input and the output measure.",
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-whether-a-function-represented-by-a-graph-equation",
    make: (form) => {
      const [chart, a, situation, b, rule, c] = continuity[form];
      return q(
        `Classify three functions. The diagram shows the complete graph of function A. Function B: ${situation} Function C: ${rule}${rule.endsWith(".") ? "" : "."}`,
        [kind("Function A", a), kind("Function B", b), kind("Function C", c)],
        "Think about the graph of each function. Look for separate points, an unbroken line or curve, or parts with a break between them.",
        chart,
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-whether-a-function-represented-by-an-equation-grap",
    make: (form) => {
      const t = linearity[form];
      const y = (x: number) => t.start + t.rate * (x - t.xs[0]);
      const rows = t.xs.map((x, j) => (j === t.missing ? `(${num(x)}, k)` : pt([x, y(x)])));
      return q(
        `Study four equations and two tables. Table A has the points ${rows.slice(0, 3).join(", ")} and ${rows[3]}. Table B has the points ${list(t.b)}.`,
        [
          choice(
            t.ask === "linear" ? "Which equation is linear?" : "Which equation is nonlinear?",
            t.equations[0],
            ...t.equations.slice(1),
          ),
          ["Value of k that makes table A linear", y(t.xs[t.missing])],
          choice(
            "Function in table B",
            t.bLinear ? "Linear" : "Nonlinear",
            t.bLinear ? "Nonlinear" : "Linear",
          ),
        ],
        "A linear function has a constant rate of change. Divide each change in y by the change in x.",
      );
    },
  },
  {
    id: "math.us-hs.skill.estimate-and-interpret-the-x-and-y-intercepts-of-a-function",
    make: (form) => {
      if (form % 2 === 0) {
        const [y0, x0, end, about, xs, ys, part] = interceptContexts[form / 2];
        const y = (x: number) => (y0 * (x0 - x)) / x0;
        return q(
          `${about} Read the intercepts from the graph and interpret them.`,
          [
            ["x-intercept (x-value)", x0],
            ["y-intercept (y-value)", y0],
            choice("Meaning of the x-intercept", xs[0], ...xs.slice(1)),
            choice("Meaning of the y-intercept", ys[0], ...ys.slice(1)),
            choice(
              "When is the function negative?",
              WHERE[part],
              ...WHERE.filter((_, j) => j !== part),
            ),
          ],
          "The graph meets the vertical axis at the y-intercept and the horizontal axis at the x-intercept. The function is negative below the horizontal axis.",
          {
            kind: "curve",
            points: [
              [0, y0],
              [end, y(end)],
            ],
            description: `The graph is a segment from x = 0 to x = ${end}. It passes through ${pt([x0 / 2, y(x0 / 2)])} and ${pt([x0 / 4, y(x0 / 4)])}.`,
          },
        );
      }
      const k = (form - 1) / 2;
      const positive = k !== 0 && k !== 3;
      const word = positive ? "positive" : "negative";
      if (k < parabolas.length) {
        const [r, s, a] = parabolas[k];
        const f = (x: number) => a * (x - r) * (x - s);
        const mid = (r + s) / 2;
        const between = a < 0 === positive;
        const parts = [
          "Between the two x-intercepts",
          "To the left and to the right of the two x-intercepts",
          "Only to the right of the two x-intercepts",
        ];
        const correct = between ? 0 : 1;
        return q(
          "Read the intercepts of the curve. Both arms continue in the same way outside the window.",
          [
            ["y-intercept (y-value)", f(0)],
            ["Left x-intercept (x-value)", r],
            ["Right x-intercept (x-value)", s],
            choice(
              `Where is the function ${word}?`,
              parts[correct],
              ...parts.filter((_, j) => j !== correct),
            ),
          ],
          "Read where the curve meets each axis. A function is positive where its graph is above the x-axis.",
          {
            kind: "curve",
            points: samples(r - 1, s + 1, 20 * (s - r + 2), f),
            description: `The graph is a parabola through ${list([mid - 0.5, mid, mid + 0.5].map((x) => [x, f(x)] as Point))}. Both arms continue outside the window.`,
          },
        );
      }
      const [l, start, stop] = interceptLines[k - parabolas.length];
      const right = l[0] > 0 === positive;
      const parts = [
        "To the left of the x-intercept",
        "To the right of the x-intercept",
        "To the left of the y-axis only",
      ];
      const correct = right ? 1 : 0;
      return q(
        "Read the intercepts of the line. The line continues in both directions outside the window.",
        [
          ["y-intercept (y-value)", l[2]],
          ["x-intercept (x-value)", (-l[2] * l[1]) / l[0]],
          choice(
            `Where is the function ${word}?`,
            parts[correct],
            ...parts.filter((_, j) => j !== correct),
          ),
        ],
        "Read where the line meets each axis. A function is positive where its graph is above the x-axis.",
        {
          kind: "curve",
          points: [
            [start, at(l, start)],
            [stop, at(l, stop)],
          ],
          description: `The graph is a line through ${pt([start, at(l, start)])} and ${pt([stop, at(l, stop)])}.`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-left-and-right-end-behavior-from-a-function-graph",
    make: (form) => {
      const [f, start, stop, inputs, left, right, constant] = ends[form];
      const all = [UP, DOWN, `f(x) → ${num(constant)}`];
      const end = (label: string, correct: string) =>
        choice(label, correct, ...all.filter((x) => x !== correct));
      const read = inputs.map((x) => [x, Number(f(x).toFixed(2))] as Point);
      return q(
        "The diagram shows part of the graph of f. Both ends continue in the same way outside the window. Describe the end behavior of f.",
        [end("Left end: as x → −∞", left), end("Right end: as x → ∞", right)],
        "Follow the graph to the far left. Decide if the height goes up, goes down or gets close to one number. Then follow the graph to the far right.",
        {
          kind: "curve",
          points: samples(start, stop, 90, f),
          description: `The graph goes through these points, with heights to two decimal places: ${list(read)}.`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-line-symmetry-in-the-graph-of-a-function-and-determ",
    make: (form) => {
      const [points, symmetry, a, b] = shapes[form];
      return q(
        `Connect ${list(points)} with segments in this order. This is the complete graph of f.`,
        [
          choice("Line of symmetry", symmetry[0], ...symmetry.slice(1)),
          ...[a, b].flatMap(([words, start, end]): Field[] => [
            [`f ${words}: x at the start of the interval`, start],
            [`f ${words}: x at the end of the interval`, end],
          ]),
        ],
        "Imagine a fold along a vertical line. Then read the graph from left to right. Use x-values for each interval.",
        joined(points),
      );
    },
  },
  {
    id: "math.us-hs.skill.locate-relative-maxima-and-minima-on-a-graph-and-describe-th",
    make: (form) => {
      const { about, units, points, asks, last } = extrema[form];
      return q(
        `${about} Read the points from the graph. Do not count the two ends of the graph as relative maxima or minima.`,
        [
          ...asks.flatMap(([label, j]): Field[] => [
            [`${label}: x${units ? ` (${units[0]})` : ""}`, points[j][0]],
            [`${label}: y${units ? ` (${units[1]})` : ""}`, points[j][1]],
          ]),
          last,
        ],
        "A relative maximum is a peak. A relative minimum is a valley. Compare each point only with the points near it.",
        joined(points),
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-linear-equations-by-making-a-table-of-values-and-by-fi",
    make: (form) => {
      const [l, x1, x2, [a, b, c]] = tablesAndIntercepts[form];
      return q(
        `You graph two lines. For line A, ${lineRule(l)}, make a table of values. For line B, ${standard(a, b, c)}, find the intercepts. ${FRACTION}`,
        [
          [`Line A: y when x = ${num(x1)}`, at(l, x1)],
          [`Line A: y when x = ${num(x2)}`, at(l, x2)],
          ["Line B: x-value of the x-intercept", c / a],
          ["Line B: y-value of the y-intercept", c / b],
        ],
        "Put each x-value into the equation of line A. For line B, use y = 0 to find the x-intercept and x = 0 to find the y-intercept.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-the-rate-of-change-from-a-graph",
    make: (form) => {
      const [about, points, i, j, units] = graphRates[form];
      const [a, b] = [points[i], points[j]];
      return q(
        `The graph shows ${about}. Read the graph at x = ${a[0]} and x = ${b[0]}. Find the rate of change between these points. ${FRACTION}`,
        [
          [`y at x = ${a[0]}`, a[1]],
          [`y at x = ${b[0]}`, b[1]],
          ["Rate of change", slope(a, b)],
          choice("Unit of the rate of change", `${units[0]} per ${units[1]}`, units[0], units[2]),
        ],
        "Read the scale on each axis first. Then divide the change in y by the change in x. Keep the sign.",
        joined(points),
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-the-rate-of-change-from-a-table",
    make: (form) => {
      const [first, about, second, i, j, units] = tableRates[form];
      return q(
        `Table A has the x-values ${first.map((p) => num(p[0])).join(", ")} and the y-values ${first.map((p) => num(p[1])).join(", ")}. Table B shows ${about}. ${units[2][0].toUpperCase()}${units[2].slice(1)}: ${second.map((p) => p[0]).join(", ")}. Values: ${second.map((p) => p[1]).join(", ")}. Find the rates of change. ${FRACTION}`,
        [
          ["Table A: rate of change", slope(first[0], first[2])],
          [
            `Table B: rate of change from ${second[i][0]} to ${second[j][0]} ${units[2]}`,
            slope(second[i], second[j]),
          ],
          choice("Table B: unit of the rate", `${units[0]} per ${units[1]}`, units[0], units[2]),
        ],
        "Subtract the outputs. Subtract the inputs in the same order. Then divide the first difference by the second difference.",
      );
    },
  },
  {
    id: "math.us-hs.skill.compute-the-slope-of-a-line-passing-through-two-given-points",
    make: (form) => {
      const [a1, a2, b1, b2, c1, c2, k] = slopePairs[form];
      return q(
        `Line A passes through ${list([a1, a2])}. Line B passes through ${list([b1, b2])}. Line C passes through ${list([c1, c2])}. Find the slope of each line. ${FRACTION}`,
        [
          ["Slope of line A", slope(a1, a2)],
          ["Slope of line B", slope(b1, b2)],
          choice("Slope of line C", SLOPES[k], ...SLOPES.filter((_, j) => j !== k)),
        ],
        "Divide the difference of the y-values by the difference of the x-values. Subtract in the same order. You cannot divide by zero.",
      );
    },
  },
  {
    id: "math.us-hs.skill.interpret-slope-and-rate-of-change-in-real-world-contexts-in",
    make: (form) => {
      const [prompt, fields] = slopeContexts[form];
      return q(
        `${prompt} ${FRACTION}`,
        fields,
        "Divide the vertical change by the horizontal change. Use the sign and the units to give the meaning.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-for-an-unknown-coordinate-given-two-points-and-a-targe",
    make: (form) => {
      const [a, x, [p, d], b, y, [r, s]] = unknowns[form];
      const steep = s === 0 ? "an undefined slope" : `slope ${frac(r, s)}`;
      return q(
        `Line 1 passes through ${pt(a)} and (${num(x)}, k). It has slope ${frac(p, d)}. Line 2 passes through ${pt(b)} and (r, ${num(y)}). It has ${steep}. Find k and r.`,
        [
          ["k", (a[1] * d + p * (x - a[0])) / d],
          ["r", (b[0] * r + s * (y - b[1])) / r],
        ],
        "Write the slope equation with the unknown coordinate. Make it equal to the given slope and solve. Think about the direction of a line with zero or undefined slope.",
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-linear-functions-from-slope-intercept-or-standard-form",
    make: (form) => {
      const [equation, l, x, solid, dashed, correct] = graphs[form];
      const all = ["Solid line", "Dashed line", "Neither line"];
      return q(
        `You graph ${equation}. Find the slope, the y-intercept and one more point. Then compare your line with the two lines in the diagram. ${FRACTION}`,
        [
          ["Slope", l[0] / l[1]],
          ["y-intercept (y-value)", l[2]],
          [`y when x = ${num(x)}`, at(l, x)],
          choice(
            `Which line is the graph of ${equation}?`,
            correct,
            ...all.filter((c) => c !== correct),
          ),
        ],
        "Write the equation in the form y = mx + b. Start at the y-intercept. Use the slope to move to the next point.",
        {
          kind: "curve",
          points: ofLine(solid),
          comparison: ofLine(dashed),
          description: `The solid line passes through ${named(solid)}. The dashed line passes through ${named(dashed)}.`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.rewrite-standard-form-equations-in-slope-intercept-form",
    make: (form) => {
      const [a, b, c] = standards[form];
      return q(
        `Write ${standard(a, b, c)} in the form y = mx + b. ${FRACTION}`,
        [
          ["m", -a / b],
          ["b", c / b],
        ],
        "Move the x-term to the other side. Then divide each term by the coefficient of y.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-slope-intercept-equations-from-slope-and-y-intercept",
    make: (form) => {
      const [sentence, p, d, b, x] = slopeAndIntercept[form];
      return q(
        `${sentence} Write its equation in the form y = mx + b. Then use your equation to find y when x = ${num(x)}. ${FRACTION}`,
        [
          ["m", p / d],
          ["b", b / d],
          [`y when x = ${num(x)}`, (p * x + b) / d],
        ],
        "The slope multiplies x. The y-intercept is the value of y when x is zero.",
      );
    },
  },
  {
    id: "math.us-hs.skill.distinguish-vertical-and-horizontal-transformations-from-a-function-rule",
    make: (form) => {
      const [g, p, r, h, k] = changes[form];
      const names = Object.values(CHANGES);
      const field = (name: string, [, type]: Change) =>
        choice(
          `Change from f to ${name}`,
          CHANGES[type],
          ...names.filter((c) => c !== CHANGES[type]),
        );
      return q(
        `The parent function is f. Use the operation that each rule shows: g(x) = ${g[0]}, p(x) = ${p[0]}, r(x) = ${r[0]} and w(x) = f(x${plus(-h)})${plus(k)}.`,
        [
          field("g", g),
          field("p", p),
          field("r", r),
          ["Horizontal move from f to w (right is positive, left is negative)", h],
          ["Vertical move from f to w (up is positive, down is negative)", k],
        ],
        "An operation inside the parentheses acts on the input. An operation outside acts on the output.",
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-whether-a-point-lies-on-a-line",
    make: (form) => {
      const [equation, l, a, ka, b, kb] = pointTests[form];
      return q(
        `Determine whether ${pt(a)} and ${pt(b)} are on the line ${equation}.`,
        [
          [`y-value on the line at x = ${num(a[0])}`, at(l, a[0])],
          side(`Position of ${pt(a)}`, ka),
          [`y-value on the line at x = ${num(b[0])}`, at(l, b[0])],
          side(`Position of ${pt(b)}`, kb),
        ],
        "Put the x-coordinate of the point into the equation. Compare the result with the y-coordinate.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-an-additional-point-on-a-line",
    make: (form) => {
      const [a, b, fields] = more[form];
      return q(
        `A line passes through ${list([a, b])}. Find two other points on this line.`,
        fields,
        "Find how x and y change from the first point to the second point. Continue this change along the line.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-horizontal-and-vertical-line-equations-from-two-points",
    make: (form) => {
      const [a, b, c, d] = straight[form];
      return q(
        `Line A passes through ${list([a, b])}. Line B passes through ${list([c, d])}. Write the equation of each line. The letter c is a number.`,
        [...straightFields("A", a, b), ...straightFields("B", c, d)],
        "Find the coordinate that is the same in both points. The equation of the line states that value.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-slope-intercept-equations-from-a-point-and-slope",
    make: (form) => {
      const [a, p, d] = pointSlope[form];
      return q(
        `A line has slope ${frac(p, d)} and passes through ${pt(a)}. Write its equation in the form y = mx + b. ${FRACTION}`,
        [
          ["m", p / d],
          ["b", (a[1] * d - p * a[0]) / d],
        ],
        "Put the slope and the coordinates of the point into y = mx + b. Then solve for b.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-slope-intercept-equations-from-two-points",
    make: (form) => {
      const [a, b] = twoPoints[form];
      const run = b[0] - a[0];
      return q(
        `A line passes through ${list([a, b])}. Write its equation in the form y = mx + b. ${FRACTION}`,
        [
          ["m", slope(a, b)],
          ["b", (a[1] * run - (b[1] - a[1]) * a[0]) / run],
        ],
        "Find the slope first. Then put the slope and one point into y = mx + b and solve for b.",
      );
    },
  },
];
