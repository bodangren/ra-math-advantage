import { q, choice, round, graphInputs, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

const n = (x: number) => String(x).replace("-", "−");
const list = (xs: number[]) => xs.map(n).join(", ");
const SYMBOLS = ["<", "≤", ">", "≥"];
const oneOf = (label: string, correct: string, all: string[]): Field =>
  choice(label, correct, ...all.filter((c) => c !== correct));
const symbol = (label: string, correct: string) => oneOf(label, correct, SYMBOLS);
/** The solution of a linear inequality: a symbol and a boundary. */
const solution = (v: string, s: string, k: number): Field[] => [
  symbol(`Symbol in the solution (${v} ? number)`, s),
  ["Number in the solution", k],
];
/** x − 3 or x + 3. A zero term does not print. */
const less = (v: string, k: number) => (k === 0 ? v : k > 0 ? `${v} − ${k}` : `${v} + ${-k}`);
const pointSlope = (x: number, y: number, m: string) =>
  `${less("y", y)} = ${m.includes("/") ? `(${m})` : m}(${less("x", x)})`;

// Line 1: x, y, slope as text. Line 2: x, y, slope as text, slope.
const pointSlopeRows: [number, number, string, number, number, string, number][] = [
  [-4, -9, "−2", 2, 7, "4", 4],
  [3, -7, "2", -3, 5, "−2", -2],
  [-5, 6, "−3", 6, -1, "1/3", 1 / 3],
  [8, 1, "1/2", -8, -4, "3", 3],
  [-2, -11, "5", 0, 9, "−5", -5],
  [7, 4, "−2/3", 5, -10, "6", 6],
  [1, -12, "−4", -7, 3, "−3/4", -3 / 4],
  [-9, 2, "3/4", 11, 2, "−1", -1],
  [10, -5, "−6", -1, -6, "9", 9],
  [-3, -8, "7", 4, 0, "−7", -7],
  [6, 13, "−5/2", -10, 8, "5/2", 5 / 2],
  [-12, 5, "8", 9, -3, "−8", -8],
];

// Text, horizontal quantity, vertical quantity, inputs in order, outputs, interval of the scale.
const scatterRows: [string, string, string, number[], number[], number][] = [
  [
    "Groups of 9, 16, 5 and 12 workers cleaned equal parks. In the same order, they took 84, 45, 96 and 62 minutes.",
    "workers",
    "minutes",
    [5, 9, 12, 16],
    [96, 84, 62, 45],
    10,
  ],
  [
    "Four students scored 14, 9, 18 and 11 points on a quiz. In the same order, they studied for 3, 1, 5 and 2 hours.",
    "hours",
    "points",
    [1, 2, 3, 5],
    [9, 11, 14, 18],
    2,
  ],
  [
    "Cars that are 7, 2, 10 and 4 years old sell for 16, 38, 8 and 27 thousand dollars, in the same order.",
    "years",
    "thousands of dollars",
    [2, 4, 7, 10],
    [38, 27, 16, 8],
    5,
  ],
  [
    "Four trips took 3, 1, 3 and 6 hours. In the same order, the distances were 190, 60, 150 and 410 kilometers.",
    "hours",
    "kilometers",
    [1, 3, 3, 6],
    [60, 150, 190, 410],
    50,
  ],
  [
    "A stand sold 61, 88, 43 and 75 cups of soup on four days. In the same order, the temperatures were 2, −4, 7 and −1 °C.",
    "temperature",
    "cups",
    [-4, -1, 2, 7],
    [88, 75, 61, 43],
    10,
  ],
  [
    "Typists with 6, 1, 9 and 3 weeks of practice made 4, 8, 3 and 6 errors, in the same order.",
    "weeks",
    "errors",
    [1, 3, 6, 9],
    [8, 6, 4, 3],
    1,
  ],
  [
    "Four plants are 19, 33, 12 and 15 cm tall. In the same order, they get 4, 7, 2 and 4 hours of light each day.",
    "hours",
    "centimeters",
    [2, 4, 4, 7],
    [12, 15, 19, 33],
    5,
  ],
  [
    "A table lists four towns as (population in thousands, number of libraries): (40, 3), (15, 1), (95, 8), (60, 4).",
    "libraries",
    "population in thousands",
    [1, 3, 4, 8],
    [15, 40, 60, 95],
    10,
  ],
  [
    "A store sold 130, 85, 170 and 110 umbrellas in four months. In the same order, the months had 12, 6, 15 and 9 rainy days.",
    "rainy days",
    "umbrellas",
    [6, 9, 12, 15],
    [85, 110, 130, 170],
    20,
  ],
  [
    "Four phones were in use for 2.5, 1, 4 and 3 hours. In the same order, the batteries then had 55, 82, 24 and 46 percent charge.",
    "hours",
    "percent",
    [1, 2.5, 3, 4],
    [82, 55, 46, 24],
    10,
  ],
  [
    "Runs of 5, 8, 3 and 5 kilometers took 31, 46, 17 and 27 minutes, in the same order.",
    "kilometers",
    "minutes",
    [3, 5, 5, 8],
    [17, 27, 31, 46],
    5,
  ],
  [
    "Four packages cost 5.5, 2, 8 and 3.5 dollars to send. In the same order, their masses are 4, 1, 6 and 2 kilograms.",
    "kilograms",
    "dollars",
    [1, 2, 4, 6],
    [2, 3.5, 5.5, 8],
    1,
  ],
];

const RANGE = [
  "Inside the data range",
  "Outside the data range, and the value is possible",
  "Outside the data range, and the value is impossible",
];
const TREND = {
  in: "The linear trend holds between the data inputs",
  above: "The linear trend continues above the largest data input",
  below: "The linear trend continues below the smallest data input",
};
// Text, input for the prediction, prediction, class, assumption, three inputs, input with most risk.
const riskRows: [string, string, number, number, keyof typeof TREND, number[], number][] = [
  [
    "A nursery fits h = 4w + 6 to plant heights. h is the height in cm and w is the week. The data are for weeks 1 through 6.",
    "w = 15",
    66,
    1,
    "above",
    [3, 8, 20],
    20,
  ],
  [
    "A shop fits p = −40x + 260 to the prices of used bikes. p is the price in dollars and x is the age in years. The data are for ages 1 through 5.",
    "x = 8",
    -60,
    2,
    "above",
    [2, 6, 12],
    12,
  ],
  [
    "A clinic fits h = 6a + 78 to the heights of children. h is the height in cm and a is the age in years. The data are for ages 4 through 12.",
    "a = 1",
    84,
    1,
    "below",
    [0, 8, 13],
    0,
  ],
  [
    "A driver fits d = 55t + 10 to the distances on a trip. d is the distance in km and t is the time in hours. The data are for hours 2 through 9.",
    "t = 6",
    340,
    0,
    "in",
    [1, 5, 20],
    20,
  ],
  [
    "A student fits h = −2t + 30 to the height of a candle. h is the height in cm and t is the time in hours. The data are for hours 1 through 10.",
    "t = 7",
    16,
    0,
    "in",
    [0, 4, 14],
    14,
  ],
  [
    "A farmer fits p = 5t + 20 to seed data. p is the percent of the seeds that grow and t is the soil temperature in °C. The data are for 6 °C through 14 °C.",
    "t = 18",
    110,
    2,
    "above",
    [1, 12, 16],
    1,
  ],
  [
    "A beach fits s = 12t − 180 to the number of swimmers. s is the number of swimmers and t is the air temperature in °C. The data are for 20 °C through 32 °C.",
    "t = 10",
    -60,
    2,
    "below",
    [5, 19, 35],
    5,
  ],
  [
    "A shop fits s = −3p + 95 to its sales. s is the number of hats sold each week and p is the price in dollars. The data are for prices 10 through 25.",
    "p = 20",
    35,
    0,
    "in",
    [2, 18, 27],
    2,
  ],
  [
    "A family fits c = −3t + 140 to its energy bills. c is the monthly cost in dollars and t is the mean temperature in °C. The data are for 10 °C through 25 °C.",
    "t = −5",
    155,
    1,
    "below",
    [-12, 15, 30],
    -12,
  ],
  [
    "A town fits p = 2x + 31 to its population. p is the population in thousands and x is the number of years since 2000. The data are for x = 5 through x = 15.",
    "x = 40",
    111,
    1,
    "above",
    [0, 10, 60],
    60,
  ],
  [
    "A teacher fits s = 7h + 52 to test scores. s is the score out of 100 and h is the study time in hours. The data are for 1 through 5 hours.",
    "h = 3",
    73,
    0,
    "in",
    [2, 6, 9],
    9,
  ],
  [
    "An engineer fits v = −6t + 90 to the water in a tank. v is the volume in liters and t is the time in minutes. The data are for minutes 2 through 10.",
    "t = 18",
    -18,
    2,
    "above",
    [1, 7, 25],
    25,
  ],
];

const predictRows: [string, ...Field[]][] = [
  [
    "The line of fit for used bikes is y = −35x + 290. x is the age in years and y is the price in dollars. Predict the prices.",
    ["Price of a 4-year-old bike (dollars)", 150],
    ["Price of a 6-year-old bike (dollars)", 80],
  ],
  [
    "The line of fit for plant heights is y = 2.5x + 14. x is the number of weeks and y is the height in centimeters. Predict the heights.",
    ["Height at week 8 (cm)", 34],
    ["Height at week 3 (cm)", 21.5],
  ],
  [
    "The line of fit for house prices is y = 16x + 210. x is the number of years since 2010 and y is the price in thousands of dollars. Predict the price in 2019.",
    ["Value of x for 2019", 9],
    ["Predicted price (dollars, not thousands)", 354000],
  ],
  [
    "The line of fit for the rent of rooms is y = −12.5x + 300. x is the distance from the city center in kilometers and y is the weekly rent in dollars. Predict the rents.",
    ["Rent at 10 km (dollars)", 175],
    ["Rent at the city center (dollars)", 300],
  ],
  [
    "The line of fit for a greenhouse is y = (3/4)x + 9. x is the outside temperature in °C and y is the inside temperature in °C. Predict the inside temperatures.",
    ["Inside temperature when it is 20 °C outside", 24],
    ["Inside temperature when it is −8 °C outside", 3],
  ],
  [
    "The line of fit for homes with a landline telephone is y = −2x + 75. x is the number of years since 1995 and y is the percent of homes. Predict the percent in 2012.",
    ["Value of x for 2012", 17],
    ["Predicted percent of homes", 41],
  ],
  [
    "The line of fit for a football player is y = 140x + 25. x is the number of games and y is the total yards. Predict the totals.",
    ["Total yards after 7 games", 1005],
    ["Total yards after 11 games", 1565],
  ],
  [
    "The line of fit for the fuel in a truck is y = −0.8x + 64. x is the distance in kilometers and y is the fuel in liters. Predict the amounts of fuel.",
    ["Fuel after 35 km (liters)", 36],
    ["Fuel after 80 km (liters)", 0],
  ],
  [
    "The line of fit for ice cream sales is y = 1.6x − 22. x is the temperature in °F and y is the number of cones sold in an hour. Predict the sales.",
    ["Cones sold at 45 °F", 50],
    ["Cones sold at 80 °F", 106],
  ],
  [
    "The line of fit for a wood stove is y = −(2/5)x + 18. x is the outside temperature in °C and y is the wood used each day in kilograms. Predict the amounts of wood.",
    ["Wood used at 15 °C (kg)", 12],
    ["Wood used at −10 °C (kg)", 22],
  ],
  [
    "The line of fit for CD sales is y = −45x + 820. x is the number of years since 2005 and y is the number of CDs in millions. Predict the sales in 2018.",
    ["Value of x for 2018", 13],
    ["Predicted sales (millions of CDs)", 235],
  ],
  [
    "The line of fit for a food truck is y = 320x − 150. x is the number of hours open and y is the profit in dollars. Predict the profits.",
    ["Profit for 2.5 hours (dollars)", 650],
    ["Profit for 6 hours (dollars)", 1770],
  ],
];

const fitRows: [string, number, number][] = [
  [
    "A scatter plot shows plant height y in cm after x weeks. The line of fit passes through (2, 14) and (6, 30).",
    4,
    6,
  ],
  [
    "A scatter plot shows the price y of a video game in dollars after x months. The line of fit passes through (3, 41) and (8, 26).",
    -3,
    50,
  ],
  [
    "A company had sales of 18.4 million dollars in 2012 and 26.8 million dollars in 2016. Use these two points for the line of fit. Let x be the number of years since 2010 and y be the sales in millions of dollars.",
    2.1,
    14.2,
  ],
  [
    "A scatter plot shows the profit y of a club in dollars from x tickets. The line of fit passes through (4, −3) and (10, 6).",
    1.5,
    -9,
  ],
  [
    "A scatter plot shows the water level y of a lake in cm after x months. The line of fit passes through (1, 226.5) and (5, 162.5).",
    -16,
    242.5,
  ],
  [
    "A scatter plot shows the mass y of a suitcase in kg with x items. The line of fit passes through (10, 12) and (25, 18).",
    0.4,
    8,
  ],
  [
    "A school had 340 students in 2005 and 265 students in 2015. Use these two points for the line of fit. Let x be the number of years since 2000 and y be the number of students.",
    -7.5,
    377.5,
  ],
  [
    "A scatter plot shows the heating cost y in dollars at an outside temperature of x °C. The line of fit passes through (−4, 39) and (6, 14).",
    -2.5,
    29,
  ],
  [
    "A scatter plot shows the length y of a spring in cm with a mass of x kg. The line of fit passes through (3, 5) and (9, 9).",
    2 / 3,
    3,
  ],
  [
    "A scatter plot shows the battery charge y in percent after x minutes. The line of fit passes through (20, 71) and (50, 32).",
    -1.3,
    97,
  ],
  [
    "A website had 1,250 members in 2018 and 2,210 members in 2022. Use these two points for the line of fit. Let x be the number of years since 2015 and y be the number of members.",
    240,
    530,
  ],
  [
    "A scatter plot shows the change y in the depth of a river in cm at a temperature of x °C. The line of fit passes through (−6, −20) and (4, 15).",
    3.5,
    1,
  ],
];

const regressionRows: [number[], number[]][] = [
  [
    [1, 2, 3, 4, 5],
    [4, 5, 9, 11, 12],
  ],
  [
    [1, 2, 3, 4, 5],
    [20, 17, 15, 10, 8],
  ],
  [
    [0, 1, 2, 3, 4, 5],
    [48, 51, 55, 54, 60, 63],
  ],
  [
    [2, 4, 5, 7, 9],
    [30, 26, 27, 19, 14],
  ],
  [
    [1, 3, 6, 9, 12],
    [18, 43, 80, 126, 170],
  ],
  [
    [10, 15, 20, 25, 30],
    [62, 55, 41, 36, 22],
  ],
  [
    [-4, -1, 2, 5, 6],
    [-9, -2, 1, 9, 10],
  ],
  [
    [1, 2, 4, 7, 8, 10],
    [2.5, 3.1, 4.8, 7.9, 8.2, 10.6],
  ],
  [
    [0, 3, 4, 8, 10],
    [95, 88, 81, 66, 60],
  ],
  [
    [3, 5, 6, 8, 11],
    [2, 9, 10, 19, 27],
  ],
  [
    [-3, -2, 0, 1, 4],
    [12, 11, 6, 5, -3],
  ],
  [
    [5, 6, 8, 9, 12],
    [41, 39, 44, 47, 46],
  ],
];
function regression(xs: number[], ys: number[]) {
  const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
  const N = xs.length,
    sx = sum(xs),
    sy = sum(ys),
    sxx = sum(xs.map((x) => x * x)),
    sxy = sum(xs.map((x, i) => x * ys[i])),
    d = N * sxx - sx * sx;
  return { a: (N * sxy - sx * sy) / d, b: (sy * sxx - sx * sxy) / d };
}

// Line, observed point, predicted value, residual.
const residualRows: [string, string, number, number][] = [
  ["y = 3x + 8", "(6, 29)", 26, 3],
  ["y = −2x + 40", "(9, 17)", 22, -5],
  ["y = 5x − 12", "(4, 8)", 8, 0],
  ["y = 1.5x + 20", "(10, 31)", 35, -4],
  ["y = −4x + 15", "(−3, 31)", 27, 4],
  ["y = (1/2)x − 6", "(20, 1.5)", 4, -2.5],
  ["y = −0.6x + 50", "(25, 41)", 35, 6],
  ["y = 12x + 100", "(7, 171)", 184, -13],
  ["y = 7x − 30", "(2, −9)", -16, 7],
  ["y = −(2/3)x + 25", "(12, 16.5)", 17, -0.5],
  ["y = 2.4x + 3", "(5, 24.5)", 15, 9.5],
  ["y = −9x + 200", "(15, 44)", 65, -21],
];

// Pairs, then for each pair of the inverse: the source pair and the blank coordinate (1 or 2).
const inverseRows: { pairs: [number, number][]; blanks: [number, 1 | 2][]; table?: boolean }[] = [
  {
    pairs: [
      [-5, 3],
      [-2, 7],
      [1, 11],
      [4, 15],
    ],
    blanks: [
      [1, 2],
      [3, 1],
      [0, 1],
      [2, 2],
    ],
  },
  {
    pairs: [
      [6, -4],
      [3, -10],
      [0, -16],
      [-3, -22],
    ],
    blanks: [
      [2, 2],
      [0, 1],
      [3, 2],
      [1, 1],
    ],
  },
  {
    pairs: [
      [2, 5],
      [5, 2],
      [7, -1],
      [-1, 8],
    ],
    blanks: [
      [3, 2],
      [2, 2],
      [0, 1],
      [1, 1],
    ],
  },
  {
    pairs: [
      [-4, 0],
      [0, 6],
      [6, -4],
      [9, 3],
    ],
    blanks: [
      [1, 1],
      [2, 2],
      [0, 2],
      [3, 1],
    ],
  },
  {
    pairs: [
      [-8, 9],
      [-6, 5],
      [-4, 1],
      [-2, -3],
    ],
    blanks: [
      [3, 1],
      [1, 2],
      [2, 1],
      [0, 2],
    ],
    table: true,
  },
  {
    pairs: [
      [1, 4],
      [3, 4],
      [4, 1],
      [8, -2],
    ],
    blanks: [
      [2, 2],
      [0, 1],
      [3, 2],
      [1, 1],
    ],
  },
  {
    pairs: [
      [1.5, 10],
      [2.5, 14],
      [10, 2.5],
      [14, -6],
    ],
    blanks: [
      [2, 2],
      [1, 1],
      [3, 1],
      [0, 2],
    ],
  },
  {
    pairs: [
      [0, 100],
      [10, 80],
      [20, 60],
      [30, 40],
    ],
    blanks: [
      [2, 2],
      [0, 2],
      [1, 1],
      [3, 1],
    ],
    table: true,
  },
  {
    pairs: [
      [-7, -2],
      [-2, 7],
      [2, -7],
      [7, 2],
    ],
    blanks: [
      [1, 2],
      [0, 1],
      [2, 2],
      [3, 1],
    ],
  },
  {
    pairs: [
      [-9, 0.5],
      [0.5, 6],
      [4, 8],
      [8, -1],
    ],
    blanks: [
      [2, 2],
      [1, 1],
      [0, 2],
      [3, 1],
    ],
  },
  {
    pairs: [
      [-3, -1],
      [-1, 3],
      [3, 5],
      [5, -3],
    ],
    blanks: [
      [3, 2],
      [0, 1],
      [1, 2],
      [2, 1],
    ],
    table: true,
  },
  {
    pairs: [
      [11, -6],
      [-6, 13],
      [13, 0],
      [0, -11],
    ],
    blanks: [
      [1, 2],
      [2, 1],
      [0, 2],
      [3, 1],
    ],
  },
];

// Rule, slope of the inverse, constant of the inverse.
const linearInverseRows: [string, number, number][] = [
  ["5x − 7", 1 / 5, 7 / 5],
  ["(1/3)x + 4", 3, -12],
  ["−2x + 9", -1 / 2, 9 / 2],
  ["6(x + 5)", 1 / 6, -5],
  ["(3/4)x − 9", 4 / 3, 12],
  ["(3x + 8)/2", 2 / 3, -8 / 3],
  ["−14 − (2/7)x", -7 / 2, -49],
  ["−x + 11", -1, 11],
  ["(−4x + 3)/5", -5 / 4, 3 / 4],
  ["−3(x − 2)", -1 / 3, 2],
  ["4x + 10", 1 / 4, -5 / 2],
  ["(x − 8)/6", 6, 8],
];

const TILT = [
  "Rises from left to right, steeper than the original line",
  "Rises from left to right, less steep than the original line",
  "Falls from left to right, steeper than the original line",
  "Falls from left to right, less steep than the original line",
];
const path = (points: [number, number][], description: string): Chart => ({
  kind: "curve",
  points,
  description,
});
type Reflection =
  | {
      /** An equation, or two endpoints of the line on the graph. */
      line: string | [number, number][];
      y0: number;
      x0: number;
      at: [number, number];
      tilt: number;
    }
  | { path: [number, number][]; left: [number, number]; right: [number, number] };
const reflectionRows: Reflection[] = [
  {
    line: [
      [-6, -1],
      [4, 4],
    ],
    y0: -4,
    x0: 2,
    at: [3, 2],
    tilt: 0,
  },
  { line: "y = −2x + 6", y0: 3, x0: 6, at: [-4, 5], tilt: 3 },
  {
    path: [
      [-3, 1],
      [0, 4],
      [5, 2],
    ],
    left: [1, -3],
    right: [4, 0],
  },
  { line: "y = (3/4)x − 3", y0: 4, x0: -3, at: [6, 12], tilt: 0 },
  {
    line: [
      [-1, -6],
      [2, 3],
    ],
    y0: 1,
    x0: -3,
    at: [6, 3],
    tilt: 1,
  },
  { line: "y = −(1/3)x − 2", y0: -6, x0: -2, at: [-5, 9], tilt: 2 },
  {
    path: [
      [-4, -2],
      [1, 3],
      [3, -5],
    ],
    left: [-5, 3],
    right: [3, 1],
  },
  {
    line: [
      [-3, 6],
      [6, 0],
    ],
    y0: 6,
    x0: 4,
    at: [2, 3],
    tilt: 2,
  },
  { line: "y = 5x + 10", y0: -2, x0: 10, at: [-15, -5], tilt: 1 },
  {
    line: [
      [-2, 4],
      [0.5, -6],
    ],
    y0: -1,
    x0: -4,
    at: [8, -3],
    tilt: 3,
  },
  { line: "y = (2/5)x + 4", y0: -10, x0: 4, at: [2, -5], tilt: 0 },
  {
    path: [
      [-5, 0],
      [-1, 6],
      [4, -2],
    ],
    left: [-2, 4],
    right: [6, -1],
  },
];

type DomainRow =
  | { text: string; domain: [number, number]; range: [number, number]; input?: string[] }
  | { text: string; domain: [string, number]; range: [string, number]; ray: true };
const domainRows: DomainRow[] = [
  {
    text: "A tank holds V(t) = 60 − 4t liters after t minutes, for 0 ≤ t ≤ 15.",
    domain: [0, 60],
    range: [0, 15],
    input: ["Volume in liters", "Time in minutes", "Flow in liters per minute"],
  },
  { text: "f(x) = x − 6 for x ≥ 10.", domain: ["≥", 4], range: ["≥", 10], ray: true },
  { text: "f(x) = 2x + 3 for −1 ≤ x ≤ 5.", domain: [1, 13], range: [-1, 5] },
  { text: "f(x) = −3x + 7 for x ≥ 2.", domain: ["≤", 1], range: ["≥", 2], ray: true },
  {
    text: "A season pass costs C(p) = 70p + 50 dollars for p people. A family can include 1 through 6 people.",
    domain: [120, 470],
    range: [1, 6],
    input: ["Cost in dollars", "Number of people", "Cost in dollars per person"],
  },
  {
    text: "The relation f is {(−3, 8), (0, −2), (4, 5), (9, 1)}.",
    domain: [-2, 8],
    range: [-3, 9],
  },
  { text: "f(x) = (1/2)x + 5 for x < 6.", domain: ["<", 8], range: ["<", 6], ray: true },
  {
    text: "A candle has height h(t) = 24 − 1.5t centimeters after t hours. Use only 2 ≤ t ≤ 10.",
    domain: [9, 21],
    range: [2, 10],
    input: ["Height in centimeters", "Time in hours", "Rate in centimeters per hour"],
  },
  { text: "f(x) = −4x − 1 for −3 ≤ x ≤ 2.", domain: [-9, 11], range: [-3, 2] },
  { text: "f(x) = −(1/3)x + 2 for x > 9.", domain: ["<", -1], range: [">", 9], ray: true },
  {
    text: "The rock at a depth of d kilometers has temperature T(d) = 25d + 15 degrees Celsius, for 0 ≤ d ≤ 4.",
    domain: [15, 115],
    range: [0, 4],
    input: [
      "Temperature in degrees Celsius",
      "Depth in kilometers",
      "Rate in degrees Celsius per kilometer",
    ],
  },
  { text: "f(x) = 5x − 20 for x ≤ 3.", domain: ["≤", -5], range: ["≤", 3], ray: true },
];

const subset = (v: number[]) =>
  v.length === 0
    ? "None of the values"
    : v.length === 1
      ? `${n(v[0])} only`
      : `${list(v.slice(0, -1))} and ${n(v[v.length - 1])}`;
// Inequality, values to test, values that satisfy it, two side values.
const checkRows: [string, number[], number[], Field, Field][] = [
  ["12c > 60", [4, 5, 6], [6], ["Value of 12c when c = 5", 60], ["Value of 12c when c = 4", 48]],
  [
    "−3x ≤ 12",
    [-5, -4, 0],
    [-4, 0],
    ["Value of −3x when x = −5", 15],
    ["Value of −3x when x = −4", 12],
  ],
  [
    "x/2 − 3 ≥ 1",
    [-8, 8, 10],
    [8, 10],
    ["Value of x/2 − 3 when x = −8", -7],
    ["Value of x/2 − 3 when x = 10", 2],
  ],
  [
    "5 − 2x < 11",
    [-6, -4, -3],
    [],
    ["Value of 5 − 2x when x = −6", 17],
    ["Value of 5 − 2x when x = −3", 11],
  ],
  [
    "4n + 1 ≤ 9",
    [-3, 0, 2],
    [-3, 0, 2],
    ["Value of 4n + 1 when n = −3", -11],
    ["Value of 4n + 1 when n = 2", 9],
  ],
  [
    "−x + 7 > 2",
    [-5, 5, 9],
    [-5],
    ["Value of −x + 7 when x = −5", 12],
    ["Value of −x + 7 when x = 9", -2],
  ],
  [
    "3(y − 2) < 2y",
    [4, 6, 7],
    [4],
    ["Value of 3(y − 2) when y = 7", 15],
    ["Value of 2y when y = 7", 14],
  ],
  [
    "7 − 4p ≥ −5",
    [-2, 3, 4],
    [-2, 3],
    ["Value of 7 − 4p when p = −2", 15],
    ["Value of 7 − 4p when p = 4", -9],
  ],
  [
    "2x + 5 > 3x − 1",
    [-6, 5, 6],
    [-6, 5],
    ["Value of 2x + 5 when x = −6", -7],
    ["Value of 3x − 1 when x = −6", -19],
  ],
  [
    "−(1/2)k < 3",
    [-10, -8, -6],
    [],
    ["Value of −(1/2)k when k = −10", 5],
    ["Value of −(1/2)k when k = −6", 3],
  ],
  [
    "6a − 4 ≥ 2a + 8",
    [3, 5, 9],
    [3, 5, 9],
    ["Value of 6a − 4 when a = 5", 26],
    ["Value of 2a + 8 when a = 5", 18],
  ],
  [
    "10 − 3m ≤ 1",
    [-3, 2, 3],
    [3],
    ["Value of 10 − 3m when m = −3", 19],
    ["Value of 10 − 3m when m = 2", 4],
  ],
];

// Inequality, boundary, closed circle, shading to the right, nearest integer in the solution set.
const numberLineRows: [string, number, boolean, boolean, number][] = [
  ["x ≤ −4", -4, true, false, -4],
  ["y > −2", -2, false, true, -1],
  ["5 > g", 5, false, false, 4],
  ["−6 ≤ h", -6, true, true, -6],
  ["a < 7.5", 7.5, false, false, 7],
  ["b ≥ 3", 3, true, true, 3],
  ["−1 > k", -1, false, false, -2],
  ["n ≤ 5/2", 5 / 2, true, false, 2],
  ["8 < w", 8, false, true, 9],
  ["0 ≥ p", 0, true, false, 0],
  ["c > −3.5", -3.5, false, true, -3],
  ["−9/2 ≤ d", -9 / 2, true, true, -4],
];

const others = (larger: boolean) =>
  oneOf(
    "Other whole numbers that fit the situation",
    larger ? "Larger numbers only" : "Smaller numbers only",
    [
      "Larger numbers only",
      "Smaller numbers only",
      "Larger and smaller numbers",
      "No other number",
    ],
  );
const contextRows: [string, ...Field[]][] = [
  [
    "One egg has 6 grams of protein. An athlete needs at least 40 grams, so 6e ≥ 40 and e ≥ 6 2/3. The athlete eats only whole eggs.",
    ["Whole number of eggs that fits the situation and is nearest to 6 2/3", 7],
    others(true),
    ["Protein in that number of eggs (grams)", 42],
  ],
  [
    "A fair costs $9 to enter and $4 for each ride. Mia has $50, so 9 + 4r ≤ 50 and r ≤ 10.25.",
    ["Whole number of rides that fits the situation and is nearest to 10.25", 10],
    others(false),
    ["Money that is left after that number of rides (dollars)", 1],
  ],
  [
    "Sam lost fewer than 21 points from 100, so his score s satisfies s > 79. Scores are whole numbers. The grades are A for 90–100, B for 80–89, C for 70–79 and D for 60–69.",
    ["Score that fits the situation and is nearest to 79", 80],
    others(true),
    choice("Grade for that score", "B", "A", "C", "D"),
  ],
  [
    "Each box has a mass of 45 kg. The boxes in an elevator must have a total mass of less than 900 kg, so 45b < 900 and b < 20.",
    ["Whole number of boxes that fits the situation and is nearest to 20", 19],
    others(false),
    ["Total mass of that number of boxes (kg)", 855],
  ],
  [
    "One bus has 48 seats. A school must carry 310 students, so 48b ≥ 310 and b ≥ 6 11/24.",
    ["Whole number of buses that fits the situation and is nearest to 6 11/24", 7],
    others(true),
    ["Empty seats with that number of buses", 26],
  ],
  [
    "A machine starts at 20 °C and gets 5 °C hotter each minute. It must stay below 80 °C, so 20 + 5m < 80 and m < 12. The timer uses only whole minutes.",
    ["Whole number of minutes that fits the situation and is nearest to 12", 11],
    others(false),
    ["Temperature after that number of minutes (°C)", 75],
  ],
  [
    "Lena has $120 and saves $35 at the end of each week. She wants more than $400, so 120 + 35w > 400 and w > 8.",
    ["Whole number of weeks that fits the situation and is nearest to 8", 9],
    others(true),
    ["Money that Lena has after that number of weeks (dollars)", 435],
  ],
  [
    "A worker cuts pieces that are 4 meters long from a rope that is 30 meters long, so 4p ≤ 30 and p ≤ 7.5.",
    ["Whole number of pieces that fits the situation and is nearest to 7.5", 7],
    others(false),
    ["Rope that is left after that number of pieces (meters)", 2],
  ],
  [
    "A phone plan costs $25 plus $6 for each extra gigabyte. You buy only whole gigabytes. Omar can pay at most $43, so 25 + 6g ≤ 43 and g ≤ 3.",
    ["Whole number of extra gigabytes that fits the situation and is nearest to 3", 3],
    others(false),
    ["Cost with that number of extra gigabytes (dollars)", 43],
  ],
  [
    "A team has $140 and earns $8 for each car that it washes. It needs at least $500, so 140 + 8c ≥ 500 and c ≥ 45.",
    ["Whole number of cars that fits the situation and is nearest to 45", 45],
    others(true),
    ["Money that the team has after that number of cars (dollars)", 500],
  ],
  [
    "A tank holds 200 liters and loses 15 liters each minute. More than 60 liters must stay in the tank, so 200 − 15m > 60 and m < 9 1/3. The timer uses only whole minutes.",
    ["Whole number of minutes that fits the situation and is nearest to 9 1/3", 9],
    others(false),
    ["Water in the tank after that number of minutes (liters)", 65],
  ],
  [
    "Kai has a total of 244 points on three tests. He wants a mean of at least 82 on four tests, so (244 + s)/4 ≥ 82 and s ≥ 84. Each score is a whole number from 0 to 100.",
    ["Score on test 4 that fits the situation and is nearest to 84", 84],
    others(true),
    ["Mean of the four tests with that score", 82],
  ],
];

type InequalityRow = [text: string, variable: string, symbol: string, boundary: number];
const bothSidesRows: InequalityRow[] = [
  ["5x − 3 < 2x + 9", "x", "<", 4],
  ["2a ≤ −6 + a", "a", "≤", -6],
  ["−7 + 3n > 5n", "n", "<", -7 / 2],
  ["4y + 10 ≥ 9y", "y", "≤", 2],
  ["20 − x < 3x", "x", ">", 5],
  ["6k + 1 ≥ 2k − 11", "k", "≥", -3],
  ["−2m + 7 ≤ m − 2", "m", "≥", 3],
  ["3p − 8 > 7p + 12", "p", "<", -5],
  ["(1/2)w + 9 ≥ 2w", "w", "≤", 6],
  ["10 − 4c < 3 − 2c", "c", ">", 7 / 2],
  ["9t + 4 ≤ 6t + 4", "t", "≤", 0],
  ["−5z − 1 > −8z + 2", "z", ">", 1],
];
const addRows: InequalityRow[] = [
  ["m − 4 < 5", "m", "<", 9],
  ["x + 7 ≥ 3", "x", "≥", -4],
  ["12 > y + 5", "y", "<", 7],
  ["−8 ≤ k − 3", "k", "≥", -5],
  ["p + 2.5 ≤ 6", "p", "≤", 3.5],
  ["a − 9 > −15", "a", ">", -6],
  ["1/2 + b < 3/4", "b", "<", 1 / 4],
  ["−6 + t ≥ −6", "t", "≥", 0],
  ["20 < c − 14", "c", ">", 34],
  ["r + 11 ≤ −2", "r", "≤", -13],
  ["4.2 ≥ d − 1.3", "d", "≤", 5.5],
  ["w + 16 > 13", "w", ">", -3],
];
const negativeRows: InequalityRow[] = [
  ["−6x < 42", "x", ">", -7],
  ["−4n ≥ 20", "n", "≤", -5],
  ["y/(−3) ≤ 5", "y", "≥", -15],
  ["−k > 8", "k", "<", -8],
  ["−9a ≥ −54", "a", "≤", 6],
  ["−(2/3)c < 8", "c", ">", -12],
  ["28 < −7t", "t", "<", -4],
  ["−35 ≥ −5p", "p", "≥", 7],
  ["−m/4 > −3", "m", "<", 12],
  ["−8w ≤ 6", "w", "≥", -3 / 4],
  ["−0.5b ≥ 9", "b", "≤", -18],
  ["−12r < −6", "r", ">", 1 / 2],
];
const positiveRows: InequalityRow[] = [
  ["6p ≤ 84", "p", "≤", 14],
  ["20b ≥ −140", "b", "≥", -7],
  ["x/5 < −3", "x", "<", -15],
  ["9 > 3k", "k", "<", 3],
  ["(3/4)n > 12", "n", ">", 16],
  ["−48 ≤ 8a", "a", "≥", -6],
  ["c/7 ≤ 4", "c", "≤", 28],
  ["10m < −25", "m", "<", -5 / 2],
  ["12 < y/2", "y", ">", 24],
  ["0.4t ≥ 6", "t", "≥", 15],
  ["−8 ≥ (2/3)w", "w", "≤", -12],
  ["15d > 9", "d", ">", 3 / 5],
];
const solve =
  (rows: InequalityRow[], hint: string): SkillQuestions["make"] =>
  (form) => {
    const [text, v, s, k] = rows[form];
    return q(
      `Solve ${text}. Write the solution with ${v} on the left side.`,
      solution(v, s, k),
      hint,
    );
  };

// Sentence 1 with its choices (the first is correct). Sentence 2 with a, b, symbol and right side.
const translateRows: [string, string[], string, number, number, string, number][] = [
  [
    "Six more than a number is less than or equal to −14.",
    ["n + 6 ≤ −14", "n + 6 < −14", "n + 6 ≥ −14", "6n ≤ −14"],
    "Three less than four times a number is greater than 17.",
    4,
    -3,
    ">",
    17,
  ],
  [
    "A number decreased by 9 is at least 5.",
    ["n − 9 ≥ 5", "9 − n ≥ 5", "n − 9 ≤ 5", "n − 9 > 5"],
    "The sum of 8 and twice a number is no more than 30.",
    2,
    8,
    "≤",
    30,
  ],
  [
    "Twelve is greater than the product of 5 and a number.",
    ["12 > 5n", "12 < 5n", "12 ≥ 5n", "12 > n + 5"],
    "−9 is less than the sum of three times a number and 1.",
    3,
    1,
    ">",
    -9,
  ],
  [
    "The quotient of a number and 4 is at most −2.",
    ["n/4 ≤ −2", "4/n ≤ −2", "n/4 ≥ −2", "4n ≤ −2"],
    "Ten less than six times a number is no less than 8.",
    6,
    -10,
    "≥",
    8,
  ],
  [
    "The difference of 3 and a number is greater than 11.",
    ["3 − n > 11", "n − 3 > 11", "3 − n < 11", "3 − n ≥ 11"],
    "The sum of half of a number and 7 is less than 12.",
    1 / 2,
    7,
    "<",
    12,
  ],
  [
    "Half of a number is no less than 10.",
    ["(1/2)n ≥ 10", "(1/2)n ≤ 10", "(1/2)n > 10", "2n ≥ 10"],
    "The difference of 5 and twice a number is at most −1.",
    -2,
    5,
    "≤",
    -1,
  ],
  [
    "Seven less than a number is less than 20.",
    ["n − 7 < 20", "7 − n < 20", "n − 7 ≤ 20", "7n < 20"],
    "15 is at least the difference of four times a number and 9.",
    4,
    -9,
    "≤",
    15,
  ],
  [
    "Three times the sum of a number and 2 is at least 24.",
    ["3(n + 2) ≥ 24", "3n + 2 ≥ 24", "3(n + 2) ≤ 24", "3(n + 2) > 24"],
    "Eight more than the opposite of a number is greater than 3.",
    -1,
    8,
    ">",
    3,
  ],
  [
    "−5 is no more than twice a number.",
    ["−5 ≤ 2n", "−5 ≥ 2n", "−5 < 2n", "−5 ≤ n + 2"],
    "One less than the product of 10 and a number is less than −31.",
    10,
    -1,
    "<",
    -31,
  ],
  [
    "Twice the difference of a number and 5 is less than 16.",
    ["2(n − 5) < 16", "2n − 5 < 16", "2(5 − n) < 16", "2(n − 5) ≤ 16"],
    "20 is no more than the sum of 6 and seven times a number.",
    7,
    6,
    "≥",
    20,
  ],
  [
    "The sum of a number and 13 is more than −1.",
    ["n + 13 > −1", "n + 13 < −1", "n + 13 ≥ −1", "13n > −1"],
    "The difference of 12 and five times a number is at least −3.",
    -5,
    12,
    "≥",
    -3,
  ],
  [
    "The product of −4 and a number is no more than 18.",
    ["−4n ≤ 18", "−4n ≥ 18", "n − 4 ≤ 18", "−4n < 18"],
    "Two more than one third of a number is less than 9.",
    1 / 3,
    2,
    "<",
    9,
  ],
];

// Situation, meaning of x, meaning of the left side, a, b, symbol, c.
const modelRows: [string, string, string, number, number, string, number][] = [
  [
    "A trip costs $42 plus $9 for each rider. The budget is $150.",
    "number of riders",
    "total cost in dollars",
    9,
    42,
    "≤",
    150,
  ],
  [
    "Jay has $30. He saves $12 each week. He wants to have at least $200.",
    "number of weeks",
    "total money in dollars",
    12,
    30,
    "≥",
    200,
  ],
  [
    "A tank holds 180 liters of water. A pump removes 6 liters each minute. More than 45 liters must stay in the tank.",
    "number of minutes",
    "amount of water in the tank in liters",
    -6,
    180,
    ">",
    45,
  ],
  [
    "Each crate has a mass of 75 kg. An empty truck has a mass of 2,400 kg. The total mass on a bridge must be less than 5,000 kg.",
    "number of crates",
    "total mass in kilograms",
    75,
    2400,
    "<",
    5000,
  ],
  [
    "A cook charges $18 for each guest. The cook then subtracts a $50 discount from the total. The client can pay no more than $600.",
    "number of guests",
    "final price in dollars",
    18,
    -50,
    "≤",
    600,
  ],
  [
    "Ana must solve more than 120 problems to win a prize. She solves 8 problems each day. She already has 35 solved problems.",
    "number of days",
    "total number of solved problems",
    8,
    35,
    ">",
    120,
  ],
  [
    "A battery has a charge of 96 units. It loses 7 units each hour. The charge must not go below 10 units.",
    "number of hours",
    "charge in units",
    -7,
    96,
    "≥",
    10,
  ],
  [
    "The temperature in a freezer is 4 °C. It falls 3 °C each hour. The temperature must become colder than −15 °C.",
    "number of hours",
    "temperature in °C",
    -3,
    4,
    "<",
    -15,
  ],
  [
    "A club pays $260 for a machine that prints shirts. It earns $14 for each shirt. It wants a profit of $500 or more.",
    "number of shirts",
    "profit in dollars",
    14,
    -260,
    "≥",
    500,
  ],
  [
    "A gym charges $25 to join and $15 each month. Luis has a coupon that takes $10 off the price to join. He can spend at most $190.",
    "number of months",
    "total cost in dollars",
    15,
    15,
    "≤",
    190,
  ],
  [
    "A balloon is at a height of 900 meters. It moves down 40 meters each minute. It must stay above 300 meters.",
    "number of minutes",
    "height in meters",
    -40,
    900,
    ">",
    300,
  ],
  [
    "An elevator carries one worker and some boxes. The worker has a mass of 70 kg. Each box has a mass of 22 kg. The total mass must stay under 500 kg.",
    "number of boxes",
    "total mass in kilograms",
    22,
    70,
    "<",
    500,
  ],
];

// Inequality, variable, simplified left side (coefficient, constant), symbol, boundary.
const distributeRows: [string, string, number, number, string, number][] = [
  ["−3(2n + 5) < 9", "n", -6, -15, ">", -4],
  ["5 − 2(x + 4) ≥ 7", "x", -2, -3, "≤", -5],
  ["9y − 4(y − 3) > 2", "y", 5, 12, ">", -2],
  ["−2(3k − 1) ≤ 4k + 12", "k", -6, 2, "≥", -1],
  ["8 − (h − 3) < 5", "h", -1, 11, ">", 6],
  ["9p − 3(p + 4) ≥ −6", "p", 6, -12, "≥", 1],
  ["−5(m − 2) > 3m − 6", "m", -5, 10, "<", 2],
  ["−3(c + 4) ≤ 5c + 8", "c", -3, -12, "≥", -5 / 2],
  ["−2(w − 7) − 2w < 10", "w", -4, 14, ">", 1],
  ["10 − 4(2t − 3) ≥ −2", "t", -8, 22, "≤", 3],
  ["5z − (1/2)(6z − 8) ≤ 16", "z", 2, 4, "≤", 6],
  ["−(5r + 2) > 2r + 5", "r", -5, -2, "<", -1],
];

const SETS = ["No solution", "All real numbers", "Some real numbers, but not all"];
// Inequality, constants after simplification, class, change, class after the change.
const cancelRows: [string, number, number, number, string, number][] = [
  ["2y + 5 > 2(4 + y)", 5, 8, 0, "replace > with <", 1],
  ["3(2x − 3) + 4 ≤ 6x − 5", -5, -5, 1, "replace ≤ with <", 0],
  ["4(n + 1) ≥ 4n − 3", 4, -3, 1, "replace ≥ with >", 1],
  ["5 − 2(k − 3) < −2k + 7", 11, 7, 0, "replace < with ≤", 0],
  ["−3(a − 2) > −3a + 6", 6, 6, 0, "replace > with ≥", 1],
  ["7m − (m + 8) ≤ 6m + 1", -8, 1, 1, "replace 6m with 5m", 2],
  ["2(5p − 1) ≥ 10p + 3", -2, 3, 0, "replace 10p with 8p", 2],
  ["9 + 4(c − 2) < 4c + 1", 1, 1, 0, "replace < with ≤", 1],
  ["−(2w − 7) ≥ 5 − 2w", 7, 5, 1, "replace ≥ with ≤", 0],
  ["3t + 2(t − 6) > 5t − 9", -12, -9, 0, "replace > with ≥", 0],
  ["6 − (z + 4) ≤ 2 − z", 2, 2, 1, "replace ≤ with ≥", 1],
  ["8(r + 1) − 3r > 5r + 3", 8, 3, 1, "replace 5r with 2r", 2],
];

export const set03: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.write-point-slope-equations-from-a-point-and-slope",
    make: (form) => {
      const [x, y, m, u, v, slope, k] = pointSlopeRows[form];
      const plus = form % 2 === 0;
      return q(
        `Line 1 has slope ${m} and passes through (${n(x)}, ${n(y)}). Line 2 has slope ${slope} and passes through (${n(u)}, ${n(v)}). Write each equation in point-slope form with the given point. Write line 2 as ${plus ? "y + A = B(x + C)" : "y − A = B(x − C)"}. A, B and C can be negative.`,
        [
          choice(
            "Equation of line 1",
            pointSlope(x, y, m),
            pointSlope(-x, -y, m),
            pointSlope(y, x, m),
            pointSlope(-x, y, m),
            pointSlope(x, -y, m),
          ),
          ["Line 2, A", plus ? 0 - v : v],
          ["Line 2, B", k],
          ["Line 2, C", plus ? 0 - u : u],
        ],
        "Start with y − y₁ = m(x − x₁). Subtract each coordinate. To subtract a negative number, add its opposite.",
      );
    },
  },
  {
    id: "math.us-hs.skill.construct-scatter-plots-from-paired-data",
    make: (form) => {
      const [text, across, up, xs, ys, step] = scatterRows[form];
      return q(
        `${text} Make a scatter plot. Put ${across} on the horizontal axis and ${up} on the vertical axis. Type the height of each point to plot it.`,
        [
          ...xs.map((x, j): Field => {
            const place =
              x === xs[j + 1]
                ? "the lower point"
                : x === xs[j - 1]
                  ? "the higher point"
                  : "the point";
            return [`Height of ${place} at ${n(x)} on the horizontal axis`, ys[j]];
          }),
          oneOf(
            "On paper, the vertical axis starts at 0 and has 10 equal intervals. Which is the smallest interval that lets all points fit?",
            String(step),
            ["1", "2", "5", "10", "20", "50"],
          ),
        ],
        "Match each horizontal value with its own vertical value. For the scale, compare the greatest height with 10 intervals.",
        graphInputs(
          xs,
          ys,
          "Each point shows one pair of data. A point appears when you type its height.",
        ),
      );
    },
  },
  {
    id: "math.us-hs.skill.evaluate-extrapolation-reliability-and-assumptions",
    make: (form) => {
      const [text, input, value, kind, trend, inputs, worst] = riskRows[form];
      return q(
        `${text} Use the line to make a prediction for ${input}. Then evaluate the prediction.`,
        [
          [`Prediction for ${input}`, value],
          oneOf("Type of prediction", RANGE[kind], RANGE),
          oneOf("Assumption that this prediction needs", TREND[trend], [
            ...Object.values(TREND),
            "All data points are exactly on the line",
          ]),
          oneOf(
            `Another input: which value of ${input[0]} needs the most caution?`,
            n(worst),
            inputs.map(n),
          ),
        ],
        "Compare the input with the smallest and largest data inputs. Then ask if the predicted value can occur.",
      );
    },
  },
  {
    id: "math.us-hs.skill.predict-response-values-with-lines-of-fit",
    make: (form) => {
      const [prompt, ...fields] = predictRows[form];
      return q(
        prompt,
        fields,
        "Find the value of x first. Substitute it into the equation. Multiply before you add or subtract. Check the units of y.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-line-of-fit-equations-from-specified-points",
    make: (form) => {
      const [text, m, b] = fitRows[form];
      return q(
        `${text} Write the equation of the line of fit as y = mx + b. Give exact values.`,
        [
          ["m", m],
          ["b", b],
        ],
        "Divide the change in y by the change in x. Then substitute one point to find b.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-linear-regression-equations-with-technology",
    make: (form) => {
      const [xs, ys] = regressionRows[form];
      const { a, b } = regression(xs, ys);
      return q(
        `Use a calculator or a spreadsheet to find the linear regression line y = ax + b. The x-values are ${list(xs)}. The y-values, in the same order, are ${list(ys)}. Round a and b to the nearest hundredth.`,
        [
          ["a (nearest hundredth)", round(a)],
          ["b (nearest hundredth)", round(b)],
        ],
        "Enter the x-values in list 1 and the y-values in list 2. Then select linear regression.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-residuals-from-observed-and-predicted-values",
    make: (form) => {
      const [line, point, predicted, residual] = residualRows[form];
      return q(
        `A regression line is ${line}. An observed data point is ${point}. Find the residual of this point.`,
        [
          ["Predicted value of y", predicted],
          ["Residual", residual],
          oneOf(
            "Position of the observed point",
            residual > 0 ? "Above the line" : residual < 0 ? "Below the line" : "On the line",
            ["Above the line", "Below the line", "On the line"],
          ),
        ],
        "Substitute the x-coordinate into the equation. Then subtract the predicted value from the observed value.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-inverse-relations-from-ordered-pairs",
    make: (form) => {
      const { pairs, blanks, table } = inverseRows[form];
      const relation = table
        ? `A table shows a relation. The x-values are ${list(pairs.map(([x]) => x))}. The y-values, in the same order, are ${list(pairs.map(([, y]) => y))}.`
        : `A relation is {${pairs.map(([x, y]) => `(${n(x)}, ${n(y)})`).join(", ")}}.`;
      const inverse = blanks.map(([j, side], i) => {
        const [x, y] = pairs[j];
        return side === 1 ? `(${"ABCD"[i]}, ${n(x)})` : `(${n(y)}, ${"ABCD"[i]})`;
      });
      return q(
        `${relation} The pairs of the inverse relation are in a different order: {${inverse.join(", ")}}. Find A, B, C and D.`,
        blanks.map(([j, side], i): Field => ["ABCD"[i], pairs[j][side === 1 ? 1 : 0]]),
        "Exchange the two coordinates of each pair. Then match each pair with the given coordinate.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-inverses-of-nonconstant-linear-functions-algebraically",
    make: (form) => {
      const [rule, m, b] = linearInverseRows[form];
      return q(
        `Find the inverse of f(x) = ${rule}. Write it as f⁻¹(x) = mx + b. Give exact values.`,
        [
          ["m", m],
          ["b", b],
        ],
        "Write y for f(x). Exchange x and y. Then solve for y.",
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-inverse-relations-by-reflecting-across-y-equals-x",
    make: (form) => {
      const row = reflectionRows[form];
      if ("path" in row) {
        return q(
          "The graph shows a relation made of two line segments. Reflect the graph across the line y = x to draw the inverse relation. Find the farthest left point and the farthest right point of the inverse graph.",
          [
            ["Farthest left point, x-coordinate", row.left[0]],
            ["Farthest left point, y-coordinate", row.left[1]],
            ["Farthest right point, x-coordinate", row.right[0]],
            ["Farthest right point, y-coordinate", row.right[1]],
          ],
          "Reflect the three corner points first. A reflection across y = x exchanges the coordinates.",
          path(
            row.path,
            `Two line segments connect ${row.path.map(([x, y]) => `(${n(x)}, ${n(y)})`).join(", ")} in this order.`,
          ),
        );
      }
      const drawn = typeof row.line !== "string";
      const chart =
        typeof row.line === "string"
          ? undefined
          : path(
              row.line,
              `A straight line through ${row.line.map(([x, y]) => `(${n(x)}, ${n(y)})`).join(" and ")}. It continues beyond the window.`,
            );
      return q(
        `${drawn ? "The graph shows a line." : `A line has the equation ${row.line}.`} Reflect the line across y = x to draw the graph of the inverse. Describe the graph of the inverse.`,
        [
          ["y-intercept of the inverse", row.y0],
          ["x-intercept of the inverse", row.x0],
          [`y-coordinate of the inverse at x = ${n(row.at[0])}`, row.at[1]],
          oneOf("Direction of the inverse line", TILT[row.tilt], TILT),
        ],
        "Find two points on the original line. Exchange the coordinates of each point. Then draw the line through the new points.",
        chart,
      );
    },
  },
  {
    id: "math.us-hs.skill.relate-domain-and-range-under-inversion",
    make: (form) => {
      const row = domainRows[form];
      const hint =
        "Find the outputs of the original function first. The inverse exchanges the inputs and the outputs.";
      if ("ray" in row) {
        return q(
          `${row.text} Find the domain and the range of f⁻¹. Write each one as an inequality with one symbol and one number.`,
          [
            symbol("Domain of f⁻¹, symbol (x ? number)", row.domain[0]),
            ["Domain of f⁻¹, number", row.domain[1]],
            symbol("Range of f⁻¹, symbol (y ? number)", row.range[0]),
            ["Range of f⁻¹, number", row.range[1]],
          ],
          hint,
        );
      }
      return q(
        `${row.text} Find the domain and the range of the inverse.`,
        [
          ["Least value in the domain of the inverse", row.domain[0]],
          ["Greatest value in the domain of the inverse", row.domain[1]],
          ["Least value in the range of the inverse", row.range[0]],
          ["Greatest value in the range of the inverse", row.range[1]],
          ...(row.input
            ? [oneOf("Quantity in the domain of the inverse", row.input[0], row.input)]
            : []),
        ],
        hint,
      );
    },
  },
  {
    id: "math.us-hs.skill.check-whether-values-satisfy-inequalities",
    make: (form) => {
      const [text, values, good, first, second] = checkRows[form];
      const [a, b, c] = values;
      return q(
        `Check the values ${subset(values)} in the inequality ${text}. Which of these values satisfy it?`,
        [
          first,
          second,
          oneOf(
            "Values that satisfy the inequality",
            subset(good),
            [[], [a], [b], [c], [a, b], [a, c], [b, c], values].map(subset),
          ),
        ],
        "Substitute each value for the variable. Simplify each side. Then decide if the statement is true.",
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-symbolic-inequalities-on-number-lines",
    make: (form) => {
      const [text, boundary, closed, right, nearest] = numberLineRows[form];
      return q(
        `Draw the graph of ${text} on a number line. Describe your graph.`,
        [
          ["Position of the circle", boundary],
          oneOf("Type of circle", closed ? "Closed circle" : "Open circle", [
            "Closed circle",
            "Open circle",
            "No circle",
          ]),
          oneOf("Shaded part", right ? "Right of the circle" : "Left of the circle", [
            "Right of the circle",
            "Left of the circle",
            "Both sides of the circle",
          ]),
          ["Integer in the solution set that is nearest to the circle", nearest],
        ],
        "Read the inequality with the variable first. Then test one number on each side of the boundary, and test the boundary.",
      );
    },
  },
  {
    id: "math.us-hs.skill.interpret-inequality-solutions-in-context",
    make: (form) => {
      const [text, ...fields] = contextRows[form];
      return q(
        `${text} Interpret the solution.`,
        fields,
        "Decide which whole numbers make the inequality true. Test the whole numbers on each side of the boundary in the situation.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-inequalities-with-variable-terms-on-both-sides",
    make: solve(
      bothSidesRows,
      "Add or subtract to get the variable terms on one side and the constants on the other side.",
    ),
  },
  {
    id: "math.us-hs.skill.solve-one-step-inequalities-by-addition-or-subtraction",
    make: solve(
      addRows,
      "Use the inverse operation on both sides. If the variable is on the right side, read the inequality from right to left.",
    ),
  },
  {
    id: "math.us-hs.skill.solve-one-step-inequalities-with-negative-factors",
    make: solve(
      negativeRows,
      "Multiply or divide both sides by the same number to get the variable alone. Think about what a negative number does to the symbol.",
    ),
  },
  {
    id: "math.us-hs.skill.solve-one-step-inequalities-with-positive-factors",
    make: solve(
      positiveRows,
      "Multiply or divide both sides by the same number to get the variable alone. Test one value to check the direction.",
    ),
  },
  {
    id: "math.us-hs.skill.translate-comparative-statements-into-symbolic-inequalities",
    make: (form) => {
      const [first, [correct, ...wrong], second, a, b, s, c] = translateRows[form];
      return q(
        `Let n be the number. Write an inequality for each sentence. Sentence 1: ${first} Sentence 2: ${second} Write sentence 2 as a · n + b ? ${n(c)}, with ${n(c)} on the right side.`,
        [
          choice("Inequality for sentence 1", correct, ...wrong),
          ["Sentence 2, a", a],
          ["Sentence 2, b", b],
          symbol("Sentence 2, symbol", s),
        ],
        "Find the words that compare the two quantities. Then find the operations and their order.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-inequalities-from-contextual-statements",
    make: (form) => {
      const [text, input, left, a, b, s, c] = modelRows[form];
      return q(
        `${text} Let x be the ${input}. Write an inequality ax + b ? c. The left side is the ${left}. Do not solve the inequality.`,
        [["a", a], ["b", b], symbol("Symbol", s), ["c", c]],
        "Find the quantity that repeats for each unit of x. Then find the fixed amount and the limit.",
      );
    },
  },
  {
    id: "math.us-hs.skill.apply-the-distributive-property-in-linear-inequalities",
    make: (form) => {
      const [text, v, a, b, s, k] = distributeRows[form];
      return q(
        `Solve ${text}. First remove the parentheses and combine like terms on the left side. Write the left side as A${v} + B. Then write the solution with ${v} on the left side.`,
        [["A", a], ["B", b], ...solution(v, s, k)],
        "Multiply each term in the parentheses by the factor in front of them. Include the sign of the factor.",
      );
    },
  },
  {
    id: "math.us-hs.skill.classify-no-solution-and-all-real-number-inequalities",
    make: (form) => {
      const [text, left, right, first, change, second] = cancelRows[form];
      return q(
        `Solve ${text}. Simplify each side before you compare them. Then change the inequality: ${change}. Solve the new inequality.`,
        [
          ["Constant term on the left side after you simplify", left],
          ["Constant term on the right side after you simplify", right],
          oneOf("Solution of the original inequality", SETS[first], SETS),
          oneOf("Solution of the new inequality", SETS[second], SETS),
        ],
        "Remove the parentheses and combine like terms. If the variable terms cancel, decide if the statement about the constants is true.",
      );
    },
  },
];
