import { choice, q, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const num = (x: number) => String(x).replace("-", "−");
const big = (x: number) => x.toLocaleString("en-US", { maximumFractionDigits: 6 });
const plus = (x: number) => `${x < 0 ? "−" : "+"} ${Math.abs(x)}`;
const point = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const set = (xs: readonly number[]) => `{${xs.map(num).join(", ")}}`;
const unique = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);
const both = (name: string, [x, y]: Point): Field[] => [
  [`${name}: x-coordinate`, x],
  [`${name}: y-coordinate`, y],
];

// ---------- 264: evaluate and interpret an exponential model ----------

/** [noun, start of the time, time unit, output unit, initial value, factor, input] */
const models: [string, string, string, string, number, number, number][] = [
  ["value of a computer", "the purchase", "years", "dollars", 4000, 0.87, 5],
  ["population of a town", "2020", "years", "people", 8200, 1.03, 6],
  ["amount of caffeine in the blood", "the drink", "hours", "milligrams", 180, 0.89, 4],
  ["balance of an account", "the deposit", "years", "dollars", 2500, 1.045, 7],
  ["value of a truck", "the purchase", "years", "dollars", 32500, 0.88, 3],
  ["number of cells in a dish", "the start of a test", "hours", "cells", 300, 1.4, 6],
  ["amount of medicine in the body", "the injection", "hours", "milligrams", 500, 0.76, 5],
  ["number of users of an app", "the launch", "months", "users", 1200, 1.15, 8],
  ["value of a tractor", "the purchase", "years", "dollars", 61000, 0.91, 6],
  ["mass of a fungus", "the first measurement", "days", "milligrams", 250, 1.22, 4],
  ["amount of chlorine in a pool", "the treatment", "days", "grams", 900, 0.82, 7],
  ["number of fish in a lake", "2018", "years", "fish", 1600, 1.08, 9],
];
/** [sentence, output unit, input unit, a, base text, base, exponent text, exponent, two inputs] */
const scaled: [
  string,
  string,
  string,
  number,
  string,
  number,
  string,
  (x: number) => number,
  Point,
][] = [
  [
    "The waste from paper products is y tons after x days",
    "tons",
    "days",
    1000,
    "2",
    2,
    "0.3x",
    (x) => 0.3 * x,
    [4, 9],
  ],
  [
    "The mass of iodine 131 in a sample is y milligrams after x days",
    "milligrams",
    "days",
    50,
    "1/2",
    0.5,
    "x/8.02",
    (x) => x / 8.02,
    [5, 20],
  ],
  [
    "The air pressure is y millibars at x meters above the sea",
    "millibars",
    "meters",
    1038,
    "1.000134",
    1.000134,
    "−x",
    (x) => -x,
    [2000, 4500],
  ],
  [
    "The amount of a drug in the blood is y milligrams after x hours",
    "milligrams",
    "hours",
    240,
    "1/2",
    0.5,
    "x/5",
    (x) => x / 5,
    [3, 12],
  ],
  [
    "A culture has y bacteria after x minutes",
    "bacteria",
    "minutes",
    50,
    "2",
    2,
    "x/30",
    (x) => x / 30,
    [45, 100],
  ],
  [
    "The number of views of a video is y after x minutes",
    "views",
    "minutes",
    500,
    "1.03",
    1.03,
    "2x",
    (x) => 2 * x,
    [15, 40],
  ],
  [
    "The mass of a radioactive sample is y grams after x years",
    "grams",
    "years",
    80,
    "1/2",
    0.5,
    "x/12",
    (x) => x / 12,
    [7, 30],
  ],
  [
    "The number of insects in a field is y after x weeks",
    "insects",
    "weeks",
    640,
    "3",
    3,
    "x/6",
    (x) => x / 6,
    [4, 11],
  ],
  [
    "The brightness of a lamp is y units at x meters below the water",
    "units",
    "meters",
    400,
    "0.9",
    0.9,
    "2x",
    (x) => 2 * x,
    [3, 8],
  ],
  [
    "The number of trout in a river is y after x months",
    "trout",
    "months",
    350,
    "1.2",
    1.2,
    "x/12",
    (x) => x / 12,
    [5, 30],
  ],
  [
    "The amount of dye in a tank is y grams after x minutes",
    "grams",
    "minutes",
    75,
    "0.7",
    0.7,
    "x/4",
    (x) => x / 4,
    [6, 18],
  ],
  [
    "The number of followers of a page is y after x days",
    "followers",
    "days",
    900,
    "1.5",
    1.5,
    "0.1x",
    (x) => 0.1 * x,
    [7, 25],
  ],
];
/** [initial value, top and bottom of the factor] */
const decays: [number, number, number][] = [
  [16, 1, 2],
  [27, 1, 3],
  [64, 3, 4],
  [128, 1, 4],
  [81, 2, 3],
  [250, 2, 5],
  [40, 1, 2],
  [54, 1, 3],
  [192, 1, 4],
  [125, 3, 5],
  [135, 2, 3],
  [500, 1, 5],
];
/** [two things, initial values, factors, time unit, input] */
const twoModels: [string, string, number, number, number, number, number][] = [
  ["a small car", "a large car", 12000, 0.85, 20000, 0.85, 5],
  ["a laptop", "a camera", 1500, 0.75, 1100, 0.8, 3],
  ["account A", "account B", 3000, 1.04, 2600, 1.06, 8],
  ["a boat", "a trailer", 18000, 0.9, 7000, 0.93, 6],
  ["a painting", "a coin", 5200, 1.05, 3900, 1.08, 4],
  ["a bus", "a van", 95000, 0.82, 41000, 0.88, 7],
  ["account C", "account D", 1000, 1.025, 4000, 1.025, 10],
  ["a printer", "a scanner", 620, 0.75, 480, 0.75, 4],
  ["a house", "a lot", 210000, 1.03, 90000, 1.05, 5],
  ["a drone", "a phone", 900, 0.65, 1200, 0.6, 2],
  ["a motorcycle", "a scooter", 9400, 0.86, 3500, 0.9, 5],
  ["a stamp", "a watch", 700, 1.1, 1600, 1.04, 9],
];
/** [first sentence, noun, first term, ratio text, ratio, term number] with exact values. */
const sequences: [string, string, number, string, number, number][] = [
  ["A ball bounces many times.", "height of bounce n in centimeters", 162, "2/3", 2 / 3, 4],
  ["A museum opened last year.", "number of visitors in year n in millions", 4, "3/2", 1.5, 5],
  ["A pendulum swings.", "length of swing n in centimeters", 250, "4/5", 0.8, 4],
  ["A news story spreads.", "number of readers on day n", 7, "3", 3, 6],
  ["A machine loses value.", "value in year n in dollars", 6400, "3/4", 0.75, 4],
  ["A student folds paper.", "number of layers after fold n", 2, "2", 2, 9],
  ["A pump removes air.", "volume of air in stroke n in milliliters", 640, "1/2", 0.5, 7],
  ["A club calls its members.", "number of calls in round n", 5, "4", 4, 5],
  ["A light gets weaker.", "brightness at step n in units", 1000, "2/5", 0.4, 4],
  ["A company has a sale.", "price in week n in dollars", 2000, "9/10", 0.9, 4],
  ["Water leaves a tank.", "volume at minute n in liters", 486, "1/3", 1 / 3, 5],
  ["A plant spreads in a pond.", "area in week n in square meters", 16, "5/4", 1.25, 4],
];

const evaluateModel = rotate(
  (i) => {
    const [noun, start, time, unit, a, b, t] = at(models, i);
    const v = (x: number) => a * b ** x;
    const one = time.slice(0, -1);
    const meanings = [
      `The ${noun} ${t} ${time} after ${start}`,
      `The total change in the first ${t} ${time}`,
      `The change in ${one} ${t} only`,
      `The percent change in each ${one}`,
    ];
    const kind = i % 3;
    const order = b < 1 ? [0, 1] : [1, 0];
    const text = (x: number, y: number) => (order[0] ? `V(${y}) − V(${x})` : `V(${x}) − V(${y})`);
    const change = (x: number, y: number) => Math.abs(v(x) - v(y));
    const expression = [`V(${t})`, text(0, t), text(t - 1, t)][kind];
    const fields: Field[] = [
      [`V(${t}), to the nearest whole number`, round(v(t), 0)],
      [`Meaning of ${expression}`, meanings[kind], [...meanings].sort()],
    ];
    if (kind)
      fields.splice(1, 0, [
        `${expression}, to the nearest whole number`,
        round(kind === 1 ? change(0, t) : change(t - 1, t), 0),
      ]);
    return q(
      `V(x) = ${big(a)}(${b})^x gives the ${noun}, in ${unit}, x ${time} after ${start}. Find the values with a calculator. Round only at the end. Then choose the meaning of ${expression}.`,
      fields,
      "Substitute the input for x. Calculate the power before you multiply. For the meaning, read what x and V(x) represent.",
    );
  },
  (i) => {
    const [text, unit, input, a, baseText, base, exponentText, exponent, xs] = at(scaled, i);
    return q(
      `${text}. The model is y = ${big(a)}(${baseText})^(${exponentText}). Use the model with a calculator. Round only at the end.`,
      xs.map((x): Field => [
        `Number of ${unit} at x = ${big(x)} ${input}, to the nearest tenth`,
        round(a * base ** exponent(x), 1),
      ]),
      "Substitute the input in the exponent first. Put the complete exponent in parentheses on the calculator.",
    );
  },
  (i) => {
    const [a, top, bottom] = at(decays, i);
    const [text, unit] = at(
      [
        ["A patient takes a medicine.", "milligrams"],
        ["Water leaks from a tank.", "liters"],
        ["A battery loses its charge.", "units of charge"],
        ["A block of ice melts.", "grams"],
        ["A sample is radioactive.", "micrograms"],
      ],
      i,
    );
    const xs = i % 2 ? [0, 1, 3] : [0, 2, 3];
    return q(
      `${text} After x hours, f(x) = ${a}(${top}/${bottom})^x ${unit} are left. Find the exact values. You can enter a fraction such as 5/4.`,
      xs.map((x): Field => [
        x === 0
          ? `Number of ${unit} at the start`
          : `Number of ${unit} that are left after ${x} ${x === 1 ? "hour" : "hours"}`,
        (a * top ** x) / bottom ** x,
      ]),
      "At the start, x is 0. A power with exponent 0 is equal to 1. Calculate the power before you multiply.",
    );
  },
  (i) => {
    const [first, second, a, b, c, d, t] = at(twoModels, i);
    const [f, g] = [a * b ** t, c * d ** t];
    return q(
      `After x years, the value of ${first} is f(x) = ${big(a)}(${b})^x dollars. The value of ${second} is g(x) = ${big(c)}(${d})^x dollars. Compare the values after ${t} years. Round only at the end.`,
      [
        [`Value of ${first} after ${t} years, to the nearest dollar`, round(f, 0)],
        [`Value of ${second} after ${t} years, to the nearest dollar`, round(g, 0)],
        ["Larger value − smaller value, to the nearest dollar", round(Math.abs(f - g), 0)],
      ],
      "Use the same input in both models. Keep all the calculator digits until you subtract.",
    );
  },
  (i) => {
    const [text, noun, first, ratio, r, n] = at(sequences, i);
    const term = (k: number) => round(first * r ** (k - 1), 9);
    return q(
      `${text} The model a(n) = ${big(first)}(${ratio})^(n − 1) gives the ${noun}. Find the exact values. You can enter a decimal or a fraction.`,
      [
        ["a(1)", first],
        [`a(${n})`, term(n)],
        [`Change from a(${n - 1}) to a(${n}), with its sign`, round(term(n) - term(n - 1), 9)],
      ],
      "Substitute the number of the term for n. Subtract 1 in the exponent before you calculate the power.",
    );
  },
);

// ---------- 280: solve an exponential model for time with technology ----------

const NUMBER_HINT =
  "Graph the model and the horizontal line for the target value. Find the intersection. You can also make a table and use smaller steps near the target.";
/** [sentence, unit, time unit, a, period of one half, target] */
const halfLives: [string, string, string, number, number, number][] = [
  ["the vaccine left in the body", "micrograms", "days", 20, 6, 1],
  ["the iodine left in a sample", "milligrams", "days", 50, 8, 15],
  ["the caffeine left in the blood", "milligrams", "hours", 160, 5, 30],
  ["the radon left in a room", "units", "days", 400, 3.8, 45],
  ["the medicine left in the blood", "milligrams", "hours", 250, 4, 20],
  ["the cobalt left in a machine", "grams", "years", 90, 5.3, 25],
  ["the drug left in a patient", "milligrams", "hours", 600, 7, 100],
  ["the salt left in a pipe", "grams", "minutes", 36, 9, 7],
  ["the tritium left in a sign", "units", "years", 80, 12.3, 30],
  ["the pain medicine left in the body", "milligrams", "hours", 400, 2, 12],
  ["the dye left in a river", "kilograms", "hours", 80, 11, 8],
  ["the gas left in a bottle", "liters", "weeks", 48, 3, 5],
];
/** [thing, a, factor, share name, share] */
const shares: [string, number, number, string, number][] = [
  ["an investment", 2400, 0.95, "half", 1 / 2],
  ["a truck", 32500, 0.88, "one-fourth", 1 / 4],
  ["an account", 1800, 1.06, "two times", 2],
  ["a computer", 4000, 0.87, "one-fifth", 1 / 5],
  ["a painting", 6000, 1.08, "three times", 3],
  ["a machine", 60000, 0.9, "one-third", 1 / 3],
  ["a piece of land", 45000, 1.04, "two times", 2],
  ["a boat", 24000, 0.93, "three-fourths", 3 / 4],
  ["a collection", 750, 1.12, "four times", 4],
  ["a camera", 1600, 0.78, "one-eighth", 1 / 8],
  ["a house", 180000, 1.04, "one and a half times", 1.5],
  ["a motorcycle", 9000, 0.85, "two-thirds", 2 / 3],
];
/** [sentence with the model, unit, a, factor, target] */
const growths: [string, string, number, number, number][] = [
  ["The cost of an advertisement", "million dollars", 0.058, 1.099, 1],
  ["The population of a city", "thousand people", 120, 1.021, 150],
  ["The number of wolves in a park", "wolves", 35, 1.17, 200],
  ["The balance of an account", "dollars", 1500, 1.048, 2200],
  ["The number of subscribers", "thousand subscribers", 14, 1.23, 90],
  ["The price of a ticket", "dollars", 48, 1.055, 100],
  ["The mass of a coral", "kilograms", 6, 1.13, 25],
  ["The number of electric cars", "thousand cars", 9, 1.31, 400],
  ["The cost of a year at a college", "dollars", 21000, 1.037, 30000],
  ["The number of deer in a forest", "deer", 50, 1.13, 320],
  ["The energy from solar panels", "gigawatts", 2.5, 1.26, 60],
  ["The number of cell phone users", "million users", 43, 1.23, 300],
];
/** [a, factor, c, factor, whole year after the crossing] The first starts lower and grows faster. */
const crossings: [number, number, number, number][] = [
  [400, 1.08, 650, 1.03],
  [1200, 1.12, 5000, 1.02],
  [90, 1.2, 300, 1.05],
  [2500, 1.06, 3100, 1.035],
  [700, 1.15, 4200, 0.95],
  [60, 1.3, 850, 1.1],
  [3000, 1.045, 4000, 1.01],
  [150, 1.25, 900, 0.9],
  [820, 1.07, 1900, 1.025],
  [5000, 1.09, 12500, 0.98],
  [36, 1.4, 510, 1.15],
  [1750, 1.1, 2600, 1.06],
];
/** [sentence, unit, time unit, a, factor, high target, low target] */
const windows: [string, string, string, number, number, number, number][] = [
  ["The caffeine in the blood", "milligrams", "hours", 200, 0.87, 150, 50],
  ["The air pressure in a tank", "units", "minutes", 90, 0.94, 70, 30],
  ["The amount of medicine in the blood", "milligrams", "hours", 500, 0.8, 300, 120],
  ["The value of a car", "dollars", "years", 28000, 0.86, 20000, 9000],
  ["The brightness of a glow stick", "units", "hours", 1000, 0.75, 600, 100],
  ["The sound level in a room", "units", "seconds", 64, 0.7, 40, 10],
  ["The mass of an ice block", "kilograms", "hours", 35, 0.91, 25, 13],
  ["The number of birds on an island", "birds", "years", 2600, 0.93, 2000, 1100],
  ["The chlorine in a pool", "grams", "days", 720, 0.83, 500, 200],
  ["The charge of a battery", "units", "days", 100, 0.96, 80, 45],
  ["The amount of dye in a tank", "grams", "minutes", 48, 0.78, 36, 6],
  ["The price of an old phone", "dollars", "months", 850, 0.9, 700, 260],
];

const solveForTime = rotate(
  (i) => {
    const [thing, unit, time, a, period, target] = at(halfLives, i);
    const t = (period * Math.log(target / a)) / Math.log(0.5);
    const before = Math.floor(t);
    const goal = `${target} ${target === 1 ? unit.slice(0, -1) : unit}`;
    return q(
      `y = ${a}(0.5)^(x/${period}) gives ${thing}, in ${unit}, after x ${time}. Use technology to find when the amount becomes less than ${goal}.`,
      [
        [
          `Amount after ${before} ${time}, to the nearest hundredth`,
          round(a * 0.5 ** (before / period), 2),
        ],
        [`Time x when the amount is ${goal}, in ${time} to the nearest tenth`, round(t, 1)],
        [`First whole number of ${time} with less than ${goal}`, before + 1],
      ],
      NUMBER_HINT,
    );
  },
  (i) => {
    const [thing, a, b, share, k] = at(shares, i);
    return q(
      `The value of ${thing} after x years is y = ${big(a)}(${b})^x dollars. Use technology to find when it will be worth ${share}${k > 1 ? "" : " of"} its starting value.`,
      [
        ["Target value in dollars", round(a * k, 6)],
        ["Time in years, to the nearest tenth", round(Math.log(k) / Math.log(b), 1)],
      ],
      "Find the starting value at x = 0. Use it to find the target value. Then find the intersection of the model and the line for the target.",
    );
  },
  (i) => {
    const [noun, unit, a, b, target] = at(growths, i);
    const t = Math.log(target / a) / Math.log(b);
    return q(
      `${noun} is y = ${big(a)}(${b})^x, in ${unit}, x years after the first record. Use technology to find when y is first greater than ${big(target)}.`,
      [
        [`Solution of y = ${big(target)}, to the nearest hundredth of a year`, round(t, 2)],
        ["Last whole number of years before y passes the target", Math.floor(t)],
        [
          "Value of y at the next whole number of years, to the nearest hundredth",
          round(a * b ** Math.ceil(t), 2),
        ],
      ],
      NUMBER_HINT,
    );
  },
  (i) => {
    const [a, b, c, d] = at(crossings, i);
    const t = Math.log(c / a) / Math.log(b / d);
    const after = Math.ceil(t);
    return q(
      `After x years, town A has f(x) = ${big(a)}(${b})^x trees. Town B has g(x) = ${big(c)}(${d})^x trees. Use technology to find when the two numbers of trees are equal.`,
      [
        ["Time when the numbers are equal, in years to the nearest tenth", round(t, 1)],
        ["First whole number of years when town A has more trees than town B", after],
        [
          `f(${after}) − g(${after}), to the nearest whole number`,
          round(a * b ** after - c * d ** after, 0),
        ],
      ],
      "Graph both models in one window. The x-coordinate of the intersection is the time. Then check the whole numbers on each side of it.",
    );
  },
  (i) => {
    const [noun, unit, time, a, b, high, low] = at(windows, i);
    const t = (y: number) => Math.log(y / a) / Math.log(b);
    return q(
      `${noun} after x ${time} is y = ${big(a)}(${b})^x, in ${unit}. Use technology to find how long y stays between ${big(high)} and ${big(low)}. Do not round before you subtract the times.`,
      [
        [`Time when y = ${big(high)}, in ${time} to the nearest tenth`, round(t(high), 1)],
        [`Time when y = ${big(low)}, in ${time} to the nearest tenth`, round(t(low), 1)],
        [
          `Time between the two values, in ${time} to the nearest tenth`,
          round(t(low) - t(high), 1),
        ],
      ],
      "Graph the model and a horizontal line for each value. Find the two intersections. Then subtract the x-coordinates.",
    );
  },
);

// ---------- 284: write an exponential model from context ----------

/** [sentence, initial value, percent, growth or decay, time unit] */
const percentModels: [string, number, number, 1 | -1, string][] = [
  ["Amrita buys a van for $32,500. The value decreases by 12% each year.", 32500, 12, -1, "years"],
  ["A town has 8,190 people. The population increases by 0.9% each year.", 8190, 0.9, 1, "years"],
  [
    "A company buys a loom for $60,000. It loses 10% of its value each year.",
    60000,
    10,
    -1,
    "years",
  ],
  ["Mr. Lopez invests $50 million. The amount grows by 5% each year.", 50, 5, 1, "years"],
  [
    "A cup of coffee has 100 milligrams of caffeine. The body removes 11% each hour.",
    100,
    11,
    -1,
    "hours",
  ],
  [
    "The world has 7.3 billion people. The number increases by 1.167% each year.",
    7.3,
    1.167,
    1,
    "years",
  ],
  ["A lake has 1,450 fish. The number decreases by 6.5% each month.", 1450, 6.5, -1, "months"],
  ["A city has 43 million phone users. The number grows by 23% each year.", 43, 23, 1, "years"],
  ["A pool has 720 grams of chlorine. It loses 17% of the chlorine each day.", 720, 17, -1, "days"],
  ["Celia saves $2,000. The account earns 1.25% interest each year.", 2000, 1.25, 1, "years"],
  [
    "A block of dry ice has a mass of 25 kilograms. It loses 4.2% of its mass each hour.",
    25,
    4.2,
    -1,
    "hours",
  ],
  ["A video has 640 views. The number of views increases by 30% each day.", 640, 30, 1, "days"],
];
const SHAPES = [
  "It rises, and each rise is larger than the last one",
  "It rises, and each rise is smaller than the last one",
  "It falls, and each fall is larger than the last one",
  "It falls, and each fall is smaller than the last one",
];
/** [noun, unit, initial value, percent, growth or decay] */
const graphModels: [string, string, number, number, 1 | -1][] = [
  ["The number of bees in a hive", "bees", 4000, 15, 1],
  ["The value of a robot", "dollars", 8000, 25, -1],
  ["The number of members of a club", "members", 60, 20, 1],
  ["The water in a leaking tank", "liters", 500, 8, -1],
  ["The balance of an account", "dollars", 1200, 5, 1],
  ["The mass of a sample", "grams", 90, 30, -1],
  ["The number of visitors to a park", "visitors", 250, 60, 1],
  ["The value of a tablet", "dollars", 750, 40, -1],
  ["The area of a plant in a pond", "square meters", 35, 80, 1],
  ["The number of lions in a park", "lions", 320, 15, -1],
  ["The price of a stock", "dollars", 48, 25, 1],
  ["The number of trees with a disease", "trees", 1500, 6, -1],
];
/** [sentence, initial value, factor for one period, period, x unit, periods in one x unit] */
const periodModels: [string, number, number, string, number][] = [
  ["A culture starts with 50 cells. The number doubles every 30 minutes.", 50, 2, "hours", 2],
  [
    "A sample has 80 grams. One half of the mass is left after every 5 days.",
    80,
    1 / 2,
    "days",
    1 / 5,
  ],
  ["A page has 12 followers. The number triples every 4 weeks.", 12, 3, "weeks", 1 / 4],
  ["A dish has 300 bacteria. The number doubles every 20 minutes.", 300, 2, "hours", 3],
  [
    "A patient gets 240 milligrams. One half is left after every 6 hours.",
    240,
    1 / 2,
    "hours",
    1 / 6,
  ],
  ["A field has 45 insects. The number triples every 6 months.", 45, 3, "years", 2],
  ["A tank has 900 liters. One third is left after every 8 minutes.", 900, 1 / 3, "minutes", 1 / 8],
  ["A town has 4,000 people. The number doubles every 25 years.", 4000, 2, "years", 1 / 25],
  ["A gas has a mass of 64 grams. One half is left after every 15 minutes.", 64, 1 / 2, "hours", 4],
  ["A colony has 7 ants. The number quadruples every 3 months.", 7, 4, "years", 4],
  [
    "A light has 500 units. One fourth is left after every 10 meters of water.",
    500,
    1 / 4,
    "meters",
    1 / 10,
  ],
  ["A rumor starts with 5 people. The number triples every 12 hours.", 5, 3, "days", 2],
];
/** [sentence, first term, ratio] The exact third term is easy to calculate. */
const yearModels: [string, string, number, number][] = [
  [
    "A museum had 4 million visitors in year 1. Each year, the number increases by one half.",
    "millions of visitors",
    4,
    1.5,
  ],
  [
    "A computer system is worth $5,000 in year 1. Each year, it loses one-fifth of its value.",
    "dollars",
    5000,
    0.8,
  ],
  [
    "A ball rises to 180 centimeters on bounce 1. Each bounce is two-thirds as high as the one before.",
    "centimeters",
    180,
    2 / 3,
  ],
  ["A worker earns $40,000 in year 1. The pay increases by 5% each year.", "dollars", 40000, 1.05],
  [
    "A swing moves 320 centimeters on swing 1. Each swing is 25% shorter than the one before.",
    "centimeters",
    320,
    0.75,
  ],
  [
    "A shop sells 90 bikes in month 1. The number increases by one third each month.",
    "bikes",
    90,
    4 / 3,
  ],
  [
    "A mine produces 2,000 tons in year 1. The amount decreases by 30% each year.",
    "tons",
    2000,
    0.7,
  ],
  ["A choir has 50 singers in year 1. The number increases by 20% each year.", "singers", 50, 1.2],
  [
    "A printer makes 6,400 pages in week 1. The number decreases by one-eighth each week.",
    "pages",
    6400,
    0.875,
  ],
  [
    "A game has 500 players in month 1. The number is 140% of the last number each month.",
    "players",
    500,
    1.4,
  ],
  [
    "A pump moves 625 liters in minute 1. Each minute, it moves 60% of the last amount.",
    "liters",
    625,
    0.6,
  ],
  [
    "A tree grows 160 millimeters in year 1. Each year, it grows one-fourth more than the year before.",
    "millimeters",
    160,
    1.25,
  ],
];
/** [thing, initial value, percent, growth or decay] */
const chooseModels: [string, number, number, 1 | -1][] = [
  ["The value of a bike", 1400, 18, -1],
  ["The value of a coin", 350, 7, 1],
  ["The number of frogs in a pond", 260, 35, -1],
  ["The number of players of a game", 5200, 14, 1],
  ["The value of a sofa", 900, 22, -1],
  ["The number of rabbits on a farm", 48, 45, 1],
  ["The mass of a candle", 640, 9, -1],
  ["The value of a guitar", 1100, 4, 1],
  ["The number of books in a store", 7500, 13, -1],
  ["The number of robots in a factory", 85, 28, 1],
  ["The value of a sewing machine", 480, 16, -1],
  ["The rent of an apartment", 1250, 3, 1],
];
const second: [string, number][] = [
  ["The amount after each hour is 85% of the amount before.", 0.85],
  ["The number after each day is 108% of the number before.", 1.08],
  ["The value goes up by one-fourth each year.", 1.25],
  ["The mass goes down by three-eighths each week.", 0.625],
  ["Each month, 2.4% of the water evaporates.", 0.976],
  ["The price goes up by 100% every ten years.", 2],
  ["Each hour, 70% of the medicine leaves the body.", 0.3],
];

const writeModel = rotate(
  (i) => {
    const [text, a, percent, sign, time] = at(percentModels, i);
    return q(
      `${text} Write a model y = a(b)^x for the amount after x ${time}.${a === 50 || a === 43 ? " Give a in millions." : a === 7.3 ? " Give a in billions." : ""}`,
      [
        ["a", a],
        ["b, as an exact decimal", round(1 + (sign * percent) / 100, 6)],
      ],
      "The number a is the amount at x = 0. Start with 100% of the amount. Add or subtract the percent. Then write the result as a decimal.",
    );
  },
  (i) => {
    const [noun, unit, a, percent, sign] = at(graphModels, i);
    const b = 1 + (sign * percent) / 100;
    return q(
      `${noun} is ${big(a)}${noun.startsWith("The number") ? "" : ` ${unit}`} at the start. It ${sign > 0 ? "increases" : "decreases"} by ${percent}% each year. Write a model y = a(b)^x for the value after x years. Then use it to describe the graph for x ≥ 0.`,
      [
        ["y-intercept of the graph", a],
        ["b, as an exact decimal", round(b, 6)],
        ["Exact height of the graph at x = 1", round(a * b, 6)],
        ["Shape of the graph from one year to the next", SHAPES[sign > 0 ? 0 : 3], SHAPES],
      ],
      "The y-intercept is the initial value. Multiply by b for each step of 1 year. Compare the sizes of two steps.",
    );
  },
  (i) => {
    const [text, a, b, time, k] = at(periodModels, i);
    return q(
      `${text} Write a model y = a(b)^(kx). In the model, x is the ${time === "meters" ? "depth in meters" : `time in ${time}`} and b is the factor for one period. You can enter a fraction such as 3/4.`,
      [
        ["a", a],
        ["b", b],
        ["k", k],
      ],
      "Find the number that multiplies the amount in one period. The exponent must count the periods. Find how many periods are in one unit of x.",
    );
  },
  (i) => {
    const [text, unit, first, r] = at(yearModels, i);
    return q(
      `${text} The sequence a(n) = c(r)^(n − 1) gives the number for n = 1, 2, 3 and so on, in ${unit}. You can enter a decimal or a fraction such as 3/4.`,
      [
        ["c", first],
        ["r", r],
        ["Exact value of a(3)", round(first * r * r, 9)],
      ],
      "The first term has the exponent 0. Find the factor from each term to the next term. Multiply by this factor for each step.",
    );
  },
  (i) => {
    const [noun, a, percent, sign] = at(chooseModels, i);
    const rule = (b: number) => `y = ${big(a)}(${round(b, 2)})^x`;
    const p = percent / 100;
    const [text, factor] = at(second, i);
    return q(
      `Part 1: ${noun} is ${big(a)}${/value|rent/.test(noun) ? " dollars" : noun.includes("mass") ? " grams" : ""} at the start. It ${sign > 0 ? "increases" : "decreases"} by ${percent}% each year. Choose the model for x years. Part 2: For a different situation, find the factor b. ${text}`,
      [
        choice(
          "Part 1: model",
          rule(1 + sign * p),
          rule(1 - sign * p),
          rule(p),
          `y = ${big(a)} ${sign > 0 ? "+" : "−"} ${p}x`,
        ),
        ["Part 2: b, as an exact decimal", factor],
      ],
      "Find the percent that is present after one step. A factor multiplies the amount. It is not the amount of change.",
    );
  },
);

// ---------- 433: distance formula ----------

const SIGNS: Point[] = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
];
const starts: Point[] = [
  [2, -3],
  [-4, 1],
  [5, 6],
  [-7, -2],
  [0, 8],
  [3, -9],
  [-1, -5],
  [-6, 4],
  [10, 0],
  [1, 7],
  [-8, 3],
];
const triples: [number, number, number][] = [
  [7, 24, 25],
  [6, 8, 10],
  [12, 5, 13],
  [15, 8, 17],
  [9, 12, 15],
  [20, 21, 29],
  [3, 4, 5],
  [12, 16, 20],
  [24, 10, 26],
  [8, 6, 10],
  [12, 35, 37],
  [21, 28, 35],
];
const steps: Point[] = [
  [6, 4],
  [3, 7],
  [6, 2],
  [9, 5],
  [2, 8],
  [7, 5],
  [1, 6],
  [8, 3],
  [10, 7],
  [4, 10],
  [11, 3],
  [5, 8],
];
const move = ([x, y]: Point, [dx, dy]: Point, i = 0): Point => {
  const [sx, sy] = at(SIGNS, i);
  return [x + sx * dx, y + sy * dy];
};

const distance = rotate(
  (i) => {
    const [dx, dy, d] = at(triples, i);
    const a = at(starts, i);
    return q(
      `Find the distance between the points ${point(a)} and ${point(move(a, [dx, dy], i))}.`,
      [["Distance, exact", d]],
      "Find the change in x and the change in y. Subtract carefully when a coordinate is negative. Then use the Distance Formula.",
    );
  },
  (i) => {
    const s = at(steps, i);
    const a = at(starts, 2 * i + 3);
    const b = move(a, s, i + 1);
    const k = s[0] ** 2 + s[1] ** 2;
    return q(
      `Segment PQ has endpoints P${point(a)} and Q${point(b)}. Its length is √k. Find k. Then find the length with a calculator.`,
      [
        ["k", k],
        ["Length of PQ, to the nearest tenth", round(Math.sqrt(k), 1)],
      ],
      "Square the change in x and the change in y. Add the squares. A square is never negative.",
    );
  },
  (i) => {
    const [dx, dy, d] = at(triples, 5 * i + 1);
    const a = at(starts, i + 5);
    const s = at(steps, i + 6);
    const b = move(a, [dy, dx], i + 2);
    const c = move(a, s, i + 1);
    const other = Math.hypot(...s);
    return q(
      `Triangle ABC has vertices A${point(a)}, B${point(b)} and C${point(c)}. Find the lengths of the sides AB and AC. Use the lengths to compare the sides.`,
      [
        ["Length of AB, exact", d],
        ["Length of AC, to the nearest tenth", round(other, 1)],
        ["Longer length − shorter length, to the nearest tenth", round(Math.abs(d - other), 1)],
      ],
      "Use the Distance Formula one time for each side. Do not round before you subtract.",
    );
  },
  (i) => {
    const [dx, dy, d] = at(triples, 7 * i + 2);
    const [x, y] = at(starts, 3 * i + 1);
    const a: Point = [x + 0.5, y - 1.5];
    const b = move(a, [dx / 2, dy / 2], i + 3);
    return q(
      `A drone flies in a straight line from D${point(a)} to E${point(b)}. One unit on the grid is 1 kilometer. Find the changes and the distance.`,
      [
        ["Change in x from D to E, with its sign", b[0] - a[0]],
        ["Change in y from D to E, with its sign", b[1] - a[1]],
        ["Distance in kilometers, exact", d / 2],
      ],
      "Subtract the coordinates of D from the coordinates of E. Then square the changes, add them and take the square root.",
    );
  },
  (i) => {
    const s = at(steps, 5 * i + 4);
    const a = at(starts, 4 * i + 2);
    const b = move(a, s, i);
    const [m, n] = [2 + (i % 3), 3 + (i % 4)];
    const c = move(b, [m * 4, m * 3], i + 1);
    return q(
      `A path goes in straight lines from A${point(a)} to B${point(b)} and then to C${point(c)}. Each unit is 1 meter. A person walks the path ${n} times. Find the lengths.`,
      [
        ["Length of AB in meters, to the nearest hundredth", round(Math.hypot(...s), 2)],
        ["Length of BC in meters, exact", 5 * m],
        [
          "Total distance walked in meters, to the nearest tenth",
          round(n * (Math.hypot(...s) + 5 * m), 1),
        ],
      ],
      "Use the Distance Formula for each part of the path. Keep all the calculator digits until the end.",
    );
  },
);

// ---------- 437: midpoint formula ----------

const mid = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const ends: [Point, Point][] = [
  [
    [-3, 8],
    [11, -2],
  ],
  [
    [4, -7],
    [-10, 1],
  ],
  [
    [-6, -5],
    [2, 9],
  ],
  [
    [12, 3],
    [-4, -11],
  ],
  [
    [-9, 0],
    [5, 14],
  ],
  [
    [7, -8],
    [-1, -12],
  ],
  [
    [-13, 6],
    [-5, -10],
  ],
  [
    [0, -15],
    [18, 5],
  ],
  [
    [-2, 13],
    [-16, 7],
  ],
  [
    [10, -4],
    [8, 16],
  ],
  [
    [-11, -9],
    [15, 3],
  ],
  [
    [6, 17],
    [-14, -1],
  ],
];
const oddEnds: [Point, Point][] = [
  [
    [2, 9],
    [13, 4],
  ],
  [
    [-5, 6],
    [4, -3],
  ],
  [
    [-8, -1],
    [3, 10],
  ],
  [
    [7, -6],
    [-2, -5],
  ],
  [
    [0, 11],
    [-9, -4],
  ],
  [
    [-12, 5],
    [-1, -8],
  ],
  [
    [1, -3],
    [10, 14],
  ],
  [
    [-7, 2],
    [6, -15],
  ],
  [
    [14, 0],
    [-3, 7],
  ],
  [
    [-4, -13],
    [9, 8],
  ],
  [
    [5, 12],
    [-16, 1],
  ],
  [
    [-10, -2],
    [-3, 15],
  ],
];
const places: [string, string, string][] = [
  ["bus stop", "house", "school"],
  ["rest area", "town", "bridge"],
  ["water tap", "gate", "barn"],
  ["radio tower", "farm", "lake"],
  ["bench", "tree", "fountain"],
  ["snack table", "stage", "door"],
];

const midpoint = rotate(
  (i) => {
    const [a, b] = at(ends, i);
    return q(
      `A segment has endpoints ${point(a)} and ${point(b)}. Find the midpoint of the segment.`,
      both("Midpoint", mid(a, b)),
      "Find the mean of the two x-coordinates. Then find the mean of the two y-coordinates.",
    );
  },
  (i) => {
    const [a, b] = at(oddEnds, i);
    const [thing, from, to] = at(places, i);
    return q(
      `On a map, a ${from} is at ${point(a)} and a ${to} is at ${point(b)}. A ${thing} is on the straight line between them, exactly halfway. Find the position of the ${thing}. Use a decimal if necessary.`,
      both(`Position of the ${thing}`, mid(a, b)),
      "Halfway means the midpoint. Add the x-coordinates and divide by 2. Do the same with the y-coordinates.",
    );
  },
  (i) => {
    const [a, b] = at(ends, i + 5);
    const [c] = at(oddEnds, 5 * i + 2);
    return q(
      `Triangle ABC has vertices A${point(a)}, B${point(b)} and C${point(c)}. M is the midpoint of side AC. N is the midpoint of side BC. Find M and N. Use a decimal if necessary.`,
      [...both("M", mid(a, c)), ...both("N", mid(b, c))],
      "Use only the endpoints of the side. Point C is an endpoint of both sides.",
    );
  },
  (i) => {
    const [a, b] = at(ends, 7 * i + 3);
    const p: Point = [a[0] / 4, a[1] + 0.5];
    const r: Point = [b[0] / 4, b[1] + 1];
    return q(
      `Line n bisects segment PR at point M. The endpoints are P${point(p)} and R${point(r)}. Find the exact coordinates of M. You can enter a decimal or a fraction such as −3/8.`,
      both("M", mid(p, r)),
      "A line that bisects a segment goes through its midpoint. Add the matching coordinates before you divide by 2.",
    );
  },
  (i) => {
    const [a, c] = at(oddEnds, 5 * i + 1);
    const [mx, my] = mid(a, c);
    const [dx, dy] = at(steps, i);
    const same = i % 2 === 0;
    const b: Point = [mx - dx - 0.5, my + dy + 0.5];
    const d: Point = same ? [2 * mx - b[0], 2 * my - b[1]] : [2 * mx - b[0] + 2, 2 * my - b[1]];
    return q(
      `Quadrilateral ABCD has vertices A${point(a)}, B${point(b)}, C${point(c)} and D${point(d)}. Find the midpoint of each diagonal. Then decide if the diagonals bisect each other.`,
      [
        ...both("Midpoint of AC", mid(a, c)),
        ...both("Midpoint of BD", mid(b, d)),
        ["Do the diagonals bisect each other?", same ? "Yes" : "No", ["Yes", "No"]],
      ],
      "Find the two midpoints. Two segments bisect each other when they have the same midpoint.",
    );
  },
);

// ---------- 444, 445: rigid motions ----------

type Triangle = [Point, Point, Point];
const triangles: Triangle[] = [
  [
    [2, 1],
    [-1, 5],
    [4, 3],
  ],
  [
    [1, 2],
    [3, 6],
    [5, 2],
  ],
  [
    [4, -6],
    [1, -2],
    [6, -3],
  ],
  [
    [-5, 3],
    [-2, 6],
    [-1, 1],
  ],
  [
    [-4, -1],
    [-6, -5],
    [-2, -4],
  ],
  [
    [3, -2],
    [5, 4],
    [1, 3],
  ],
  [
    [-3, 2],
    [2, 5],
    [1, -1],
  ],
  [
    [-6, -2],
    [-3, 4],
    [1, -3],
  ],
  [
    [2, 6],
    [5, 1],
    [-1, 2],
  ],
  [
    [-2, -6],
    [3, -1],
    [4, -5],
  ],
  [
    [6, 3],
    [2, -4],
    [1, 1],
  ],
  [
    [-1, 4],
    [-5, -3],
    [2, -2],
  ],
];
const vectors: Point[] = [
  [3, -4],
  [-5, 2],
  [-3, -7],
  [6, 1],
  [4, 5],
  [-2, -3],
  [7, -1],
  [-6, 4],
  [1, -5],
  [-4, 3],
  [2, 8],
  [5, -6],
];
type Motion = { name: string; apply: (p: Point) => Point };
const zero = (x: number) => (x === 0 ? 0 : x);
const MOTIONS: Motion[] = [
  { name: "Reflection in the x-axis", apply: ([x, y]) => [x, zero(-y)] },
  { name: "Rotation of 90° counterclockwise about the origin", apply: ([x, y]) => [zero(-y), x] },
  { name: "Reflection in the y-axis", apply: ([x, y]) => [zero(-x), y] },
  { name: "Rotation of 180° about the origin", apply: ([x, y]) => [zero(-x), zero(-y)] },
  { name: "Rotation of 90° clockwise about the origin", apply: ([x, y]) => [y, zero(-x)] },
];
const [IN_X, COUNTER, IN_Y, HALF, CLOCK] = MOTIONS;
const slide = ([a, b]: Point): Motion => ({
  name: `Translation along ⟨${num(a)}, ${num(b)}⟩`,
  apply: ([x, y]) => [x + a, y + b],
});
const vertices = (t: Point[], names: string[]) =>
  t.map((p, k) => `${names[k]}${point(p)}`).join(", ");
const closed = (t: Point[]): Point[] => [...t, t[0]];
const drawing = (t: Triangle, image?: Triangle): Chart => ({
  kind: "curve",
  points: closed(t),
  description: `Triangle ABC on a grid with vertices ${vertices(t, ["A", "B", "C"])}.${
    image ? ` A dashed triangle with vertices ${vertices(image, ["A′", "B′", "C′"])}.` : ""
  }`,
  ...(image && { comparison: closed(image) }),
});
/** The instruction and the image of two vertices. */
const applied = (t: Triangle, motion: Motion, instruction: string, hint: string) =>
  q(
    `Triangle ABC has vertices ${vertices(t, ["A", "B", "C"])}. ${instruction} Find the image.`,
    [
      ...both("A′", motion.apply(t[0])),
      ...both("B′", motion.apply(t[1])),
      ["C′: x-coordinate", motion.apply(t[2])[0]],
    ],
    hint,
    drawing(t),
  );

const applyMotion = rotate(
  (i) => {
    const v = at(vectors, i);
    return applied(
      at(triangles, i),
      slide(v),
      `Translate the triangle along the vector ⟨${num(v[0])}, ${num(v[1])}⟩.`,
      "The first number of the vector is the horizontal move. The second number is the vertical move. All the vertices move the same way.",
    );
  },
  (i) =>
    applied(
      at(triangles, i + 1),
      i % 2 ? IN_Y : IN_X,
      `Reflect the triangle in the ${i % 2 ? "y" : "x"}-axis.`,
      "The image is on the opposite side of the axis, at the same distance. Decide which coordinate changes its sign.",
    ),
  (i) =>
    applied(
      at(triangles, i + 2),
      COUNTER,
      "Rotate the triangle 90° counterclockwise about the origin.",
      "Test the turn with the point (1, 0). It moves to (0, 1). A quarter turn exchanges the two coordinates and changes one sign.",
    ),
  (i) =>
    applied(
      at(triangles, i + 3),
      i % 2 ? IN_X : HALF,
      i % 2 ? "Reflect the triangle in the x-axis." : "Rotate the triangle 180° about the origin.",
      "Draw the first vertex and its image. Compare the signs of the coordinates before and after the motion.",
    ),
  (i) =>
    applied(
      at(triangles, i + 4),
      CLOCK,
      i % 2
        ? "Rotate the triangle 270° counterclockwise about the origin."
        : "Rotate the triangle 90° clockwise about the origin.",
      "Test the turn with the point (0, 1). Turn it on your drawing. Then use the same change for each vertex.",
    ),
);

/** A fourth point that is not on a special line. */
const extra: Point[] = [
  [5, -2],
  [-3, 7],
  [8, 1],
  [-6, -4],
  [2, 9],
  [-7, 3],
  [4, -8],
];
const identifyMotion = (seed: number) => {
  const i = Math.floor(seed / 6);
  const kind = seed % 6;
  const v = at(vectors, seed + i);
  const motion = kind === 5 ? slide(v) : MOTIONS[kind];
  const t = at(triangles, seed + 5 * i);
  const image = t.map(motion.apply) as Triangle;
  const p = at(extra, seed + 2 * i);
  return q(
    `The solid triangle ABC has vertices ${vertices(t, ["A", "B", "C"])}. A rigid motion gives the dashed triangle with vertices ${vertices(image, ["A′", "B′", "C′"])}. Identify the rigid motion. Then use it to find the image of P${point(p)}.`,
    [
      [
        "Rigid motion",
        kind === 5 ? "Translation" : motion.name,
        ["Translation", ...MOTIONS.map((m) => m.name)].sort(),
      ],
      ...both("P′", motion.apply(p)),
    ],
    "Compare each vertex with its image. Check if all the moves are equal, if a sign changes, or if the coordinates change places.",
    drawing(t, image),
  );
};

// ---------- 480: reflection in a horizontal or vertical line ----------

const mirrored: [Point, number][] = [
  [[8, -5], 2],
  [[-7, 1], 3],
  [[4, 6], -1],
  [[-3, -8], -2],
  [[5, 0], 4],
  [[-6, 9], 5],
  [[2, -4], -6],
  [[0, 7], -3],
  [[-9, -1], 6],
  [[10, 3], 1],
  [[1, -7], -4],
  [[-2, 5], 7],
];
/** Reflects in x = c or y = c. */
const mirror = ([x, y]: Point, vertical: boolean, c: number): Point =>
  vertical ? [2 * c - x, y] : [x, 2 * c - y];
const line = (vertical: boolean, c: number) => `${vertical ? "x" : "y"} = ${num(c)}`;
const mirrorPlaces: [string, string][] = [
  ["bench", "path"],
  ["lamp", "wall"],
  ["tree", "road"],
  ["goal", "center line"],
  ["window", "fold line"],
  ["buoy", "rope"],
];
const MIRROR_HINT =
  "Decide if the line is horizontal or vertical. Count the units from the point to the line. Go the same distance on the other side.";

const reflectInLine = rotate(
  (i) => {
    const [p, c] = at(mirrored, i);
    return q(
      `Reflect the point K${point(p)} in the line ${line(false, c)}. Find the distance from K to the line. Then find the image.`,
      [["Distance from K to the line", Math.abs(p[1] - c)], ...both("K′", mirror(p, false, c))],
      MIRROR_HINT,
    );
  },
  (i) => {
    const [p, c] = at(mirrored, i + 3);
    return q(
      `Reflect the point S${point(p)} in the line ${line(true, c)}. Find the distance from S to the line. Then find the image.`,
      [["Distance from S to the line", Math.abs(p[0] - c)], ...both("S′", mirror(p, true, c))],
      MIRROR_HINT,
    );
  },
  (i) => {
    const t = at(triangles, i);
    const vertical = i % 2 === 1;
    const c = [2, -1, -3, 1, 4, -2, 3, 5, -4, -5, 6, -6][i % 12];
    return q(
      `Triangle ABC has vertices ${vertices(t, ["A", "B", "C"])}. Reflect the triangle in the line ${line(vertical, c)}. Find the images of A and B.`,
      [...both("A′", mirror(t[0], vertical, c)), ...both("B′", mirror(t[1], vertical, c))],
      "Reflect one vertex at a time. The line stays halfway between each vertex and its image. A vertex can cross the line in each direction.",
      drawing(t),
    );
  },
  (i) => {
    const [p, c] = at(mirrored, 5 * i + 4);
    const [thing, border] = at(mirrorPlaces, i);
    const vertical = i % 2 === 0;
    const at0 = c + 0.5;
    return q(
      `On a map, a straight ${border} is the line ${line(vertical, at0)}. A ${thing} is at ${point(p)}. A second ${thing} is the mirror image across the ${border}. Find the position of the second ${thing} and the distance between the two.`,
      [
        ...both(`Second ${thing}`, mirror(p, vertical, at0)),
        ["Distance between the two", 2 * Math.abs(p[vertical ? 0 : 1] - at0)],
      ],
      MIRROR_HINT,
    );
  },
  (i) => {
    const [p, c] = at(mirrored, 7 * i + 2);
    const [r, other] = at(mirrored, 5 * i + 1);
    const vertical = i % 2 === 1;
    return q(
      `After a reflection in the line ${line(vertical, c)}, the image of a point P is P′${point(mirror(p, vertical, c))}. Find P. Then reflect the point R${point(r)} in the line ${line(!vertical, other)}.`,
      [...both("P", p), ...both("R′", mirror(r, !vertical, other))],
      "A second reflection in the same line moves the image back. Use the new line for R.",
    );
  },
);

// ---------- 495: rotational symmetry ----------

const ORDER = "Order of symmetry (enter 1 if there is no rotational symmetry)";
const polygonSides = [5, 8, 6, 9, 12, 10, 3, 15, 18, 20, 4, 24];
const turnSizes: [string, number][] = [
  ["A regular polygon", 20],
  ["A regular polygon", 36],
  ["A snowflake", 60],
  ["A regular polygon", 24],
  ["A flower", 45],
  ["A regular polygon", 40],
  ["A gear", 15],
  ["A regular polygon", 72],
  ["A star", 30],
  ["A wheel cover", 12],
  ["A regular polygon", 10],
  ["A window", 18],
];
/** [object, part, number of parts] */
const parts: [string, string, number][] = [
  ["A fan", "curved blades", 4],
  ["A Ferris wheel", "seats", 12],
  ["A flower", "petals", 6],
  ["A propeller", "blades", 3],
  ["A gear", "teeth", 18],
  ["A round table", "chairs", 10],
  ["A ceiling fan", "blades", 5],
  ["A bicycle wheel", "spokes", 36],
  ["A pinwheel", "paper arms", 8],
  ["A turbine", "blades", 15],
  ["A clock face", "marks", 24],
  ["A round logo", "arrows", 20],
];
const REASONS = [
  "Yes, because a turn of less than 360° matches all parts and colors",
  "No, because only a full turn matches all parts and colors",
  "Yes, because all the parts have the same shape",
];
/** Quadrilaterals with the origin as center, or with no rotational symmetry. */
const quads: [Point[], number][] = [
  [
    [
      [4, 1],
      [-1, 4],
      [-4, -1],
      [1, -4],
    ],
    4,
  ],
  [
    [
      [5, 2],
      [-1, 2],
      [-5, -2],
      [1, -2],
    ],
    2,
  ],
  [
    [
      [0, 3],
      [-2, 0],
      [0, -6],
      [2, 0],
    ],
    1,
  ],
  [
    [
      [3, 5],
      [-3, 5],
      [-3, -5],
      [3, -5],
    ],
    2,
  ],
  [
    [
      [3, 3],
      [-3, 3],
      [-6, -2],
      [6, -2],
    ],
    1,
  ],
  [
    [
      [2, 5],
      [-5, 2],
      [-2, -5],
      [5, -2],
    ],
    4,
  ],
  [
    [
      [6, 3],
      [-2, 5],
      [-6, -3],
      [2, -5],
    ],
    2,
  ],
  [
    [
      [6, 1],
      [-1, 6],
      [-6, -1],
      [1, -6],
    ],
    4,
  ],
  [
    [
      [5, 0],
      [0, 4],
      [-2, 0],
      [0, -4],
    ],
    1,
  ],
  [
    [
      [3, 0],
      [0, 5],
      [-3, 0],
      [0, -5],
    ],
    2,
  ],
  [
    [
      [5, 4],
      [-4, 5],
      [-5, -4],
      [4, -5],
    ],
    4,
  ],
  [
    [
      [2, 4],
      [-2, 4],
      [-5, -3],
      [5, -3],
    ],
    1,
  ],
];
const figures: [string, number][] = [
  ["a rectangle with sides of 4 cm and 9 cm", 2],
  ["an equilateral triangle", 3],
  ["a triangle with sides of 5 cm, 5 cm and 8 cm", 1],
  ["a square", 4],
  ["a parallelogram with sides of 4 cm and 9 cm and no right angles", 2],
  ["a regular pentagon", 5],
  ["a trapezoid with exactly two equal sides", 1],
  ["a regular hexagon", 6],
  ["a rhombus with angles of 60° and 120°", 2],
  ["a kite with sides of 3 cm, 3 cm, 5 cm and 5 cm", 1],
  ["a regular octagon", 8],
];
const smallest = (order: number) =>
  order === 1
    ? "No turn of less than 360° maps it onto itself"
    : `The smallest turn that maps it onto itself is ${360 / order}°`;

const rotationalSymmetry = rotate(
  (i) => {
    const n = at(polygonSides, i);
    const a = 360 / n;
    const good = a * (2 + (i % Math.max(1, n - 2)));
    const wrong = [good - a / 2, good + a / 3, good + a / 2].map((x) => `${round(x, 1)}°`);
    return q(
      `A regular polygon has ${n} equal sides and ${n} equal angles. It turns about its center. Describe its rotational symmetry.`,
      [
        ["Order of symmetry", n],
        ["Smallest turn that maps it onto itself, in degrees", a],
        choice("Another turn that maps it onto itself", `${good}°`, ...wrong),
      ],
      "Count the positions that look the same in one full turn. Equal turns divide 360° into equal parts.",
    );
  },
  (i) => {
    const [thing, a] = at(turnSizes, i);
    const k = 3 + (i % 3);
    return q(
      `${thing} has rotational symmetry. The smallest turn that maps it onto itself is ${a}°. Find the order of symmetry. Then find other turns that map it onto itself.`,
      [
        ["Order of symmetry", 360 / a],
        ["Number of different turns greater than 0° and less than 360°", 360 / a - 1],
        [`Turn number ${k} in this list, from small to large, in degrees`, a * k],
      ],
      "Find how many smallest turns make one full turn. Each turn in the list is a multiple of the smallest turn.",
    );
  },
  (i) => {
    const [thing, part, n] = at(parts, i);
    const kind = [0, 2, 1, 2, 1, 2][i % 6];
    const third = i % 6 === 4;
    const color = [
      "All the parts have the same color.",
      third
        ? "Every third part is red. The other parts are white."
        : "The parts are red and white in turn.",
      "One part is red. All the other parts are white.",
    ][kind];
    const order = kind === 0 ? n : kind === 2 ? 1 : third ? n / 3 : n / 2;
    return q(
      `${thing} has ${n} ${part} with the same size and shape. They have equal spaces around the center and point in the same direction around it. ${color} The colors must also match after a turn.`,
      [
        [ORDER, order],
        ["Smallest turn that matches everything, in degrees (a full turn is 360)", 360 / order],
        [
          "Does it have rotational symmetry?",
          order > 1 ? REASONS[0] : REASONS[1],
          [...REASONS].sort(),
        ],
      ],
      "Turn one part onto the next part. Check the shapes and the colors of all the parts. If they do not match, turn more.",
    );
  },
  (i) => {
    const [t, order] = at(quads, i);
    return q(
      `Quadrilateral ABCD has vertices ${vertices(t, ["A", "B", "C", "D"])}. Turn it about the origin. Find the image of A after each turn. Check the other vertices too. Then find the order of symmetry of the quadrilateral.`,
      [
        ...both("Image of A after 90° counterclockwise", COUNTER.apply(t[0])),
        ...both("Image of A after 180°", HALF.apply(t[0])),
        [ORDER, order],
      ],
      "A turn maps the figure onto itself only if each image is a vertex of the figure. Plot the vertices and the images.",
    );
  },
  (i) => {
    const [first, m] = at(figures, i);
    const [other, n] = at(figures, i + 3 + (i > 10 ? 1 : 0));
    const others = [2, 3, 4, 5, 6, 8].map((_, k, all) => at(all, k + i));
    const options = [...new Set([m, 1, ...others])].slice(0, 4).map(smallest);
    return q(
      `Figure 1 is ${first}. Figure 2 is ${other}. Turn each figure about its center. Find the order of symmetry of each figure. Then choose the statement that justifies the answer for figure 1.`,
      [
        ["Figure 1: order (enter 1 if there is no rotational symmetry)", m],
        ["Figure 2: order (enter 1 if there is no rotational symmetry)", n],
        ["Reason for figure 1", smallest(m), options.sort()],
      ],
      "Draw each figure. Turn the drawing and count the positions that look the same before the full turn is complete.",
    );
  },
);

// ---------- 563: Pythagorean Theorem ----------

const legs: [number, number][] = [
  [5, 7],
  [4, 9],
  [6, 11],
  [3, 8],
  [10, 7],
  [12, 5.5],
  [2.5, 6],
  [9, 13],
  [15, 4],
  [8, 10.5],
  [7, 16],
  [14, 11],
];
/** [leg, hypotenuse] */
const slants: [number, number][] = [
  [10, 11],
  [5, 9],
  [7, 12],
  [4, 15],
  [6.5, 10],
  [8, 13],
  [11, 20],
  [3, 7],
  [9, 14.5],
  [12, 17],
  [2.4, 6],
  [16, 21],
];
/** [altitude, base part, slanted side] */
const altitudes: [number, number, number, number, number][] = [
  [12, 9, 15, 5, 13],
  [8, 6, 10, 15, 17],
  [24, 7, 25, 18, 30],
  [15, 8, 17, 20, 25],
  [12, 16, 20, 35, 37],
  [24, 10, 26, 32, 40],
  [21, 20, 29, 28, 35],
  [12, 5, 13, 16, 20],
  [24, 45, 51, 7, 25],
  [15, 36, 39, 8, 17],
  [20, 21, 29, 15, 25],
  [40, 9, 41, 30, 50],
];
/** [sentence, question, leg, hypotenuse] Units are in the question. */
const leaning: [(a: number, c: number) => string, string][] = [
  [
    (a, c) =>
      `A ladder is ${c} m long. It leans against a vertical wall. Its foot is ${a} m from the wall on level ground.`,
    "Height of the top of the ladder in meters",
  ],
  [
    (a, c) =>
      `A straight ramp is ${c} ft long. Its low end is ${a} ft from a vertical wall, measured along level ground.`,
    "Height of the high end of the ramp in feet",
  ],
  [
    (a, c) =>
      `A straight wire is ${c} m long. It goes from the top of a vertical pole to a point on level ground ${a} m from the pole.`,
    "Height of the pole in meters",
  ],
  [
    (a, c) => `A rectangle has a width of ${a} in. and a diagonal of ${c} in.`,
    "Length of the rectangle in inches",
  ],
];
const walking: [(a: number, b: number) => string, string][] = [
  [
    (a, b) => `A cyclist rides ${a} km east and then ${b} km north.`,
    "Straight distance from the start in kilometers",
  ],
  [
    (a, b) =>
      `A rectangular field is ${Math.max(a, b)} m long and ${Math.min(a, b)} m wide. A straight path joins two opposite corners.`,
    "Length of the path in meters",
  ],
  [
    (a, b) => `A right triangle has legs of ${a} cm and ${b} cm.`,
    "Length of the hypotenuse in centimeters",
  ],
];

const pythagorean = rotate(
  (i) => {
    const [a, b, c] = at(triples, i);
    const [known, x] = i % 2 ? [b, a] : [a, b];
    const s = 1 + (i % 2);
    return q(
      `A right triangle has one leg of ${known * s} cm and a hypotenuse of ${c * s} cm. The length of the other leg is x cm. Find x² first. Then find x.`,
      [
        ["x²", (x * s) ** 2],
        ["x", x * s],
      ],
      "The hypotenuse is opposite the right angle. Put its square alone on one side of a² + b² = c². Then subtract.",
    );
  },
  (i) => {
    const [a, b] = at(legs, i);
    const [text, label] = at(walking, i);
    return q(
      `${text(a, b)} Find the missing length.`,
      [[`${label}, to the nearest hundredth`, round(Math.hypot(a, b), 2)]],
      "Draw the right triangle. The two known lengths meet at the right angle. Decide which side is the hypotenuse.",
    );
  },
  (i) => {
    const [a, c] = at(slants, i);
    const [text, label] = at(leaning, i);
    return q(
      `${text(a, c)} Find the missing length.`,
      [[`${label}, to the nearest hundredth`, round(Math.sqrt(c * c - a * a), 2)]],
      "Draw the right triangle. Mark the right angle and the side opposite it. That side is the hypotenuse.",
    );
  },
  (i) => {
    const [h, a, side, b, other] = at(altitudes, i);
    return q(
      `In triangle ABC, point D is on side AB and CD is perpendicular to AB. AC = ${side} m, AD = ${a} m and DB = ${b} m. Use the two right triangles to find CD and BC.`,
      [
        ["CD in meters", h],
        ["BC in meters", other],
      ],
      "Start with right triangle ADC. You know two of its sides. CD is also a leg of right triangle BDC.",
    );
  },
  (i) => {
    const [a, b, c] = at(triples, 5 * i + 3);
    const s = 3 + (i % 3);
    const findLeg = i % 2 === 0;
    const k = s / 2;
    return q(
      `The numbers ${a}, ${b} and ${c} are a Pythagorean triple. A right triangle with the same shape has ${findLeg ? `a leg of ${a * k} ft and a hypotenuse of ${c * k} ft` : `legs of ${a * k} ft and ${b * k} ft`}. Find the scale factor from the triple to this triangle. Then find the missing side and the perimeter.`,
      [
        ["Scale factor", k],
        [`Missing ${findLeg ? "leg" : "hypotenuse"} in feet`, (findLeg ? b : c) * k],
        ["Perimeter in feet", (a + b + c) * k],
      ],
      "Match each given side with a number of the triple. The hypotenuse matches the largest number. Check the sides with a² + b² = c².",
    );
  },
);

// ---------- 567: special right triangles ----------

const T45 = "45°-45°-90°";
const T30 = "30°-60°-90°";
const sizes = [7, 11, 4, 9, 15, 6, 13, 5, 10, 3, 8, 12];
const units = ["cm", "m", "mm", "ft"];

const specialTriangles = rotate(
  (i) => {
    const n = at(sizes, i);
    const u = at(units, i);
    const radical = i % 3 === 2;
    return radical
      ? q(
          `Each leg of a ${T45} triangle is ${n}√2 ${u} long. Find the hypotenuse. A square has sides of ${n + 1} ${u}. Its diagonal is k√2 ${u}. Find k.`,
          [
            [`Hypotenuse in ${u}, as a whole number`, 2 * n],
            ["k", n + 1],
          ],
          "Multiply the leg by √2. Remember that √2 × √2 = 2. A diagonal divides a square into two of these triangles.",
        )
      : q(
          `One leg of a ${T45} triangle is ${n} ${u} long. Find the other leg. The hypotenuse is k√2 ${u}. Find k. Then find the hypotenuse with a calculator.`,
          [
            [`Other leg in ${u}`, n],
            ["k", n],
            [`Hypotenuse in ${u}, to the nearest tenth`, round(n * Math.SQRT2, 1)],
          ],
          "The angles of 45° are equal. Thus the legs are equal. The ratio leg : leg : hypotenuse is 1 : 1 : √2.",
        );
  },
  (i) => {
    const n = 2 * at(sizes, i) + (i % 4 === 3 ? 1 : 0);
    const u = at(units, i + 1);
    return q(
      `The hypotenuse of a ${T45} triangle is ${n} ${u} long. Each leg is k√2 ${u} long. Find k. Then find a leg with a calculator. You can enter a fraction such as 5/2.`,
      [
        ["k", n / 2],
        [`Length of a leg in ${u}, to the nearest tenth`, round(n / Math.SQRT2, 1)],
      ],
      "Leg × √2 = hypotenuse. Write the leg as k√2. Then use √2 × √2 = 2 to find k.",
    );
  },
  (i) => {
    const n = 2 * at(sizes, i + 3) + (i % 4 === 1 ? 1 : 0);
    const u = at(units, i + 2);
    return q(
      `The hypotenuse of a ${T30} triangle is ${n} ${u} long. Find the shorter leg. The longer leg is k√3 ${u}. Find k. Then find the longer leg with a calculator.`,
      [
        [`Shorter leg in ${u}`, n / 2],
        ["k", n / 2],
        [`Longer leg in ${u}, to the nearest tenth`, round((n * Math.sqrt(3)) / 2, 1)],
      ],
      "Find the side opposite 30° first. The ratio shorter leg : longer leg : hypotenuse is 1 : √3 : 2.",
    );
  },
  (i) => {
    const n = at(sizes, i + 5) + (i % 3 === 1 ? 0.5 : 0);
    const u = at(units, i + 3);
    return q(
      `In a ${T30} triangle, the side opposite the 30° angle is ${n} ${u} long. Find the hypotenuse. The side opposite the 60° angle is k√3 ${u}. Find k. Then find the perimeter.`,
      [
        [`Hypotenuse in ${u}`, 2 * n],
        ["k", n],
        [`Perimeter in ${u}, to the nearest tenth`, round(n * (3 + Math.sqrt(3)), 1)],
      ],
      "The side opposite the smallest angle is the shorter leg. Use the ratio 1 : √3 : 2.",
    );
  },
  (i) => {
    const n = at(sizes, i + 8);
    const u = at(units, i);
    const altitude = i % 2 === 1;
    return q(
      altitude
        ? `The altitude of an equilateral triangle is ${n}√3 ${u} long. It divides the triangle into two ${T30} triangles. Find the shorter leg of one small triangle. Then find a side and the perimeter of the equilateral triangle.`
        : `The longer leg of a ${T30} triangle is ${n}√3 ${u} long. Find the shorter leg and the hypotenuse. A ${T45} triangle has legs that are equal to this shorter leg. Its hypotenuse is k√2 ${u}. Find k.`,
      altitude
        ? [
            [`Shorter leg in ${u}`, n],
            [`Side of the equilateral triangle in ${u}`, 2 * n],
            [`Perimeter of the equilateral triangle in ${u}`, 6 * n],
          ]
        : [
            [`Shorter leg in ${u}`, n],
            [`Hypotenuse of the ${T30} triangle in ${u}`, 2 * n],
            ["k", n],
          ],
      "Longer leg = shorter leg × √3. Divide to find the shorter leg. Then use it to find the other sides.",
    );
  },
);

// ---------- 568: trigonometric ratios in right triangles ----------

const FRACTION = "Enter each ratio as a fraction, such as 3/5.";
const ratioTriples: [number, number, number][] = [
  [5, 12, 13],
  [15, 8, 17],
  [7, 24, 25],
  [4, 3, 5],
  [28, 45, 53],
  [20, 21, 29],
  [35, 12, 37],
  [9, 40, 41],
  [24, 7, 25],
  [8, 15, 17],
  [12, 5, 13],
  [11, 60, 61],
];
type Ratio = "sin" | "cos" | "tan";
const RATIOS: Ratio[] = ["sin", "cos", "tan"];
/** The ratio for the angle opposite the first leg. */
const ratioOf = (f: Ratio, a: number, b: number, c: number) =>
  f === "sin" ? a / c : f === "cos" ? b / c : a / b;
const ratioText = (f: Ratio, a: number, b: number, c: number) =>
  f === "sin" ? `${a}/${c}` : f === "cos" ? `${b}/${c}` : `${a}/${b}`;
const names3 = [
  ["A", "B", "C"],
  ["L", "M", "N"],
  ["P", "Q", "R"],
  ["X", "Y", "Z"],
];
/** [opposite or adjacent part of the ratio, denominator] with an irrational third side. */
const surds: [number, number][] = [
  [9, 13],
  [2, 3],
  [3, 10],
  [5, 8],
  [1, 4],
  [4, 9],
  [5, 6],
  [2, 7],
  [7, 10],
  [4, 7],
  [6, 11],
  [1, 5],
];
const EXACT: Record<number, Record<Ratio, string>> = {
  30: { sin: "1/2", cos: "√3/2", tan: "√3/3" },
  45: { sin: "√2/2", cos: "√2/2", tan: "1" },
  60: { sin: "√3/2", cos: "1/2", tan: "√3" },
};

const trigRatios = rotate(
  (i) => {
    const [a, b, c] = at(ratioTriples, i);
    const [A, B, C] = at(names3, i);
    const s = 1 + (i % 3);
    return q(
      `Triangle ${A}${B}${C} has a right angle at ${C}. ${A}${C} = ${b * s} cm and ${B}${C} = ${a * s} cm. Find the hypotenuse. Then find the ratios for angle ${A}. ${FRACTION}`,
      [
        [`${A}${B} in centimeters`, c * s],
        ...RATIOS.map((f): Field => [`${f} ${A}`, ratioOf(f, a, b, c)]),
      ],
      "Find the hypotenuse with the Pythagorean Theorem. Then name each leg as opposite or adjacent to the angle in the question.",
    );
  },
  (i) => {
    const [a, b, c] = at(ratioTriples, i + 4);
    const f = at(RATIOS, i);
    const others = RATIOS.filter((g) => g !== f);
    return q(
      `Angle A is an acute angle of a right triangle, and ${f} A = ${ratioText(f, a, b, c)}. Find the other two ratios. ${FRACTION}`,
      others.map((g): Field => [`${g} A`, ratioOf(g, a, b, c)]),
      "Draw a right triangle and label two sides from the given ratio. Use the Pythagorean Theorem to find the third side.",
    );
  },
  (i) => {
    const [a, b, c] = at(ratioTriples, i + 7);
    const [A, B, C] = at(names3, i + 1);
    const k = [2, 0.5, 3, 1.5][i % 4];
    return q(
      `Triangle ${A}${B}${C} has a right angle at ${C}. ${A}${B} = ${c * k} m and ${B}${C} = ${a * k} m. Find the third side. Then find the ratios. Look at the name of each angle. ${FRACTION}`,
      [
        [`${A}${C} in meters`, b * k],
        [`cos ${A}`, b / c],
        [`cos ${B}`, a / c],
        [`tan ${B}`, b / a],
      ],
      "The adjacent leg is next to the angle in the question. The two acute angles have different opposite legs.",
    );
  },
  (i) => {
    const degrees = [30, 45, 60][i % 3];
    const n = at(sizes, i);
    const u = at(units, i);
    const e = EXACT[degrees];
    const given =
      degrees === 45
        ? `${T45} triangle has legs of ${n} ${u}`
        : `${T30} triangle has a shorter leg of ${n} ${u}`;
    return q(
      `A ${given}. Find its other sides in exact form. Then use the sides to find the exact ratios for θ = ${degrees}°.`,
      [
        degrees === 45
          ? [`The hypotenuse is ${n}√k ${u}. Enter k`, 2]
          : [`Hypotenuse in ${u}`, 2 * n],
        ["sin θ", e.sin, ["1/2", "√2/2", "√3/2", "√3/3"]],
        ["cos θ", e.cos, ["1/2", "√2/2", "√3/2", "√3/3"]],
        ["tan θ", e.tan, ["1", "1/2", "√3", "√3/3"]],
      ],
      "Write the sides with the special ratio. The leg opposite 30° is the shorter leg. In a ratio, the common length divides out. Note that 1/√2 = √2/2 and 1/√3 = √3/3.",
    );
  },
  (i) => {
    const [a, c] = at(surds, i);
    const isCos = i % 2 === 0;
    const k = c * c - a * a;
    return q(
      `Angle A is an acute angle of a right triangle, and ${isCos ? "cos" : "sin"} A = ${a}/${c}. Then ${isCos ? "sin" : "cos"} A = √k/${c}. Find k. Then find two ratios with a calculator.`,
      [
        ["k", k],
        [`${isCos ? "sin" : "cos"} A, to the nearest thousandth`, round(Math.sqrt(k) / c, 3)],
        ["tan A, to the nearest thousandth", round(isCos ? Math.sqrt(k) / a : a / Math.sqrt(k), 3)],
      ],
      "Draw a right triangle. Use the given ratio to label one leg and the hypotenuse. Find the square of the other leg.",
    );
  },
);

// ---------- 577: parts of a circle ----------

const circleNames = [
  ["R", "A", "B", "Y"],
  ["K", "D", "E", "F"],
  ["M", "S", "T", "U"],
  ["O", "P", "Q", "W"],
  ["C", "G", "H", "J"],
];
const lengths = [18, 22, 7, 31, 9.5, 40, 12.6, 25, 64, 15, 5.4, 36];
/** [x, coefficient and constant of the radius, coefficient of the diameter] */
const algebra: [number, number, number, number][] = [
  [7, 2, 3, 5],
  [4, 3, 1, 4],
  [5, 1, 6, 3],
  [3, 5, -2, 7],
  [6, 2, -1, 3],
  [2, 4, 5, 9],
  [8, 1, 4, 5],
  [9, 3, -7, 5],
  [10, 1, -3, 1],
  [5, 4, -9, 6],
  [11, 2, 1, 3],
  [6, 3, 4, 8],
];
const linear = (m: number, b: number) =>
  `${m === 1 ? "" : m}x${b === 0 ? "" : b > 0 ? ` + ${b}` : ` − ${-b}`}`;

const circleParts = rotate(
  (i) => {
    const [O, A, B, Y] = at(circleNames, i);
    const n = at(lengths, i);
    const giveDiameter = i % 3 !== 1;
    const options = [`${A}${B}`, `${B}${Y}`, `${O}${Y}`, `${O}${A}`];
    const ask = i % 2;
    return q(
      `A circle has center ${O}. Points ${A}, ${B} and ${Y} are on the circle. Segment ${A}${B} passes through ${O}. Segment ${B}${Y} does not pass through ${O}. ${giveDiameter ? `${A}${B}` : `${O}${A}`} = ${n} mm. Name the segments and find the length.`,
      [
        ["Diameter", options[0], options],
        ["Chord that is not a diameter", options[1], options],
        [
          ask
            ? `Segment that is not a chord and does not contain ${A}`
            : `Radius to the point ${A}`,
          options[ask ? 2 : 3],
          options,
        ],
        giveDiameter
          ? [`Length of ${O}${Y} in millimeters`, n / 2]
          : [`Length of ${A}${B} in millimeters`, 2 * n],
      ],
      "A chord has both endpoints on the circle. A radius has one endpoint at the center. All the radii of one circle are equal.",
    );
  },
  (i) => {
    const radii = 1 + (i % 3);
    const chords = 1 + ((i >> 1) % 3);
    const diameters = 1 + (Math.floor(i / 3) % 2);
    const r = [7, 4.5, 12, 8, 10.5, 6, 13, 3.5, 9, 11, 5, 14][i % 12];
    const names = [
      ...["OE", "OF", "OG"].slice(0, radii),
      ...["EF", "FG", "GH"].slice(0, chords),
      ...["AB", "CD"].slice(0, diameters),
      "OT",
      ...(i % 2 ? ["ET"] : []),
    ];
    const start = i % names.length;
    const list = [...names.slice(start), ...names.slice(0, start)];
    return q(
      `A circle has center O and a radius of ${r} cm. Points A, B, C, D, E, F, G and H are on the circle. Point T is inside the circle. AB and CD are the only segments between two of these points that pass through O. Use only the segments in this list: ${list.join(", ")}.`,
      [
        ["Number of radii in the list", radii],
        ["Number of chords in the list", chords + diameters],
        ["Number of diameters in the list", diameters],
        ["Length of AB in centimeters", 2 * r],
      ],
      "Check the two endpoints of each segment. Each diameter is also a chord. Point T is not on the circle.",
    );
  },
  (i) => {
    const [x, m, b, n] = at(algebra, i);
    const r = m * x + b;
    return q(
      `A circle has center M. Point T is on the circle. MT = ${linear(m, b)} feet. A diameter of the circle is ${linear(n, 2 * r - n * x)} feet long. Find x, the radius and the diameter.`,
      [
        ["x", x],
        ["Radius in feet", r],
        ["Diameter in feet", 2 * r],
      ],
      "MT joins the center to the circle. Decide what it is. Then write an equation with the diameter and two times the radius.",
    );
  },
  (i) => {
    const d = [30, 44, 26, 19, 52, 17, 38, 60, 23, 48, 34, 21][i % 12];
    const less = [3, 5, 2, 4, 6, 1.5, 7, 8, 2.5, 9, 5, 3][i % 12];
    const r = d / 2 - less;
    return q(
      `Two circles have the same center. A diameter of the large circle is ${d} cm long. The radius of the small circle is ${less} cm less than the radius of the large circle. Describe the circles.`,
      [
        ["Radius of the large circle in centimeters", d / 2],
        ["Diameter of the small circle in centimeters", 2 * r],
      ],
      "Find the two radii first. A diameter is two times a radius.",
    );
  },
  (i) => {
    const n = 3 + (i % 4);
    const r = [12, 9.5, 11, 7, 14, 8.5, 10, 6, 13, 15, 4.5, 16][i % 12];
    return q(
      `${n} identical coins lie in a straight row. Each coin touches the next coin. The centers are on one line. The row is ${big(2 * r * n)} mm long. Find the measures.`,
      [
        ["Radius of one coin in millimeters", r],
        [
          "Distance between the centers of the first and last coins in millimeters",
          2 * r * (n - 1),
        ],
      ],
      "The row contains one diameter for each coin. The distance between the centers of two coins that touch is two radii.",
    );
  },
);

// ---------- 591: equation of a circle ----------

const centers: Point[] = [
  [-2, 6],
  [1, 2],
  [-4, 3],
  [5, -1],
  [-3, -7],
  [8, -2],
  [0, 4],
  [-6, 0],
  [3, 9],
  [-1, -5],
  [7, 5],
  [2, -8],
];
const FORM = "(x − h)² + (y − k)² = r²";
const square = (name: string, c: number) => (c === 0 ? `${name}²` : `(${name} ${plus(-c)})²`);
const circle = (h: number, k: number, right: number) =>
  `${square("x", h)} + ${square("y", k)} = ${right}`;
const circleFields = ([h, k]: Point, squared: number): Field[] => [
  ["h", h],
  ["k", k],
  ["r²", squared],
];
const WRITE = `Write the equation in the form ${FORM}.`;
const circleContexts: [string, string][] = [
  ["A sprinkler waters the area inside a circle.", "meter"],
  ["A fire station serves the area inside a circle.", "kilometer"],
  ["A dog on a leash can reach the area inside a circle.", "meter"],
  ["A radio station sends signals to the area inside a circle.", "kilometer"],
];

const circleRadii = [6, 3, 5, 9, 4, 7, 10, 8, 2, 11, 12, 1.5];
const circleEquation = rotate(
  (i) => {
    const [h, k] = at(centers, i);
    const r = at(circleRadii, i + 5 * Math.floor(i / 12));
    const giveDiameter = i % 2 === 1;
    return q(
      `A circle has center ${point([h, k])} and ${giveDiameter ? `a diameter of ${2 * r}` : `a radius of ${r}`}. ${WRITE}`,
      circleFields([h, k], r * r),
      "The center gives h and k. Check that you have the radius and not the diameter. Then square the radius.",
    );
  },
  (i) => {
    const [h, k] = at(centers, 5 * i + 2);
    const r = at(circleRadii, i + 3 + 4 * Math.floor(i / 12));
    // A zero coordinate has only one sign. Use a wrong right side in its place.
    const wrong = [
      circle(-h || 1, -k || 1, r * r),
      circle(h, k, r),
      circle(k === h ? h + 1 : k, h, r * r),
    ];
    return q(
      `A circle has center ${point([h, k])} and a diameter of ${2 * r}. Find the radius. Then choose the equation of the circle.`,
      [["Radius", r], choice("Equation of the circle", circle(h, k, r * r), ...wrong)],
      "The radius is one half of the diameter. In the equation, subtract each coordinate of the center. Then check the right side.",
    );
  },
  (i) => {
    const [h, k] = at(centers, 7 * i + 3);
    const r = at(circleRadii, i + 7 + 2 * Math.floor(i / 12));
    const [text, unit] = at(circleContexts, i);
    return q(
      `${text} Each unit is 1 ${unit}. The center of the circle is at ${point([h, k])}. The ${i % 3 ? `radius is ${r}` : `diameter is ${2 * r}`} ${unit}s. Write the equation of the boundary in the form ${FORM}.`,
      circleFields([h, k], r * r),
      "The center gives h and k. Square the radius for the right side of the equation.",
    );
  },
);

/** The center or the radius comes from the coordinates of points. */
const circleFromPoints = rotate(
  (i) => {
    const c = at(centers, i + 5 * Math.floor(i / 12) + 1);
    const s = at(steps, i);
    const p = move(c, s, i);
    return q(
      `A circle has center ${point(c)} and contains the point ${point(p)}. ${WRITE}`,
      circleFields(c, s[0] ** 2 + s[1] ** 2),
      "The radius is the distance from the center to the point. You can find the square of the radius without the square root.",
    );
  },
  (i) => {
    const c = at(centers, i + 5 * Math.floor(i / 12) + 4);
    const s = at(steps, i + 5);
    const [a, b] = [move(c, s, i), move(c, s, i + 2)];
    return q(
      `The points R${point(a)} and S${point(b)} are the endpoints of a diameter of a circle. ${WRITE}`,
      circleFields(c, s[0] ** 2 + s[1] ** 2),
      "The center is the midpoint of the diameter. The radius is the distance from the center to one endpoint.",
    );
  },
  (i) => {
    const [h, k] = at(centers, 5 * i + 2 + Math.floor(i / 12));
    const [dx, dy, r] = at(triples, i + 2);
    const p = move([h, k], [dx, dy], i + 1);
    // A zero coordinate has only one sign. Use a wrong right side in its place.
    const wrong = [
      circle(-h || 1, -k || 1, r * r),
      circle(h, k, r),
      circle(k === h ? h + 1 : k, h, r * r),
    ];
    return q(
      `A circle has center ${point([h, k])} and contains the point ${point(p)}. Find the radius. Then choose the equation of the circle.`,
      [
        ["Radius", r],
        choice("Equation of the circle", circle(h, k, r * r), ...wrong),
        ["Diameter", 2 * r],
      ],
      "Use the Distance Formula for the radius. In the equation, subtract each coordinate of the center. Then check the right side.",
    );
  },
  (i) => {
    const [h, k] = at(centers, 7 * i + 3 + Math.floor(i / 12));
    const [dx, dy, r] = at(triples, 7 * i + 4);
    const [a, b] = [move([h, k], [dx, dy], i), move([h, k], [dx, dy], i + 2)];
    const [text, unit] = at(circleContexts, i);
    return q(
      `${text} Each unit is 1 ${unit}. Opposite ends of a diameter are at ${point(a)} and ${point(b)}. Find the radius. Then write the equation of the boundary in the form ${FORM}.`,
      [[`Radius in ${unit}s`, r], ...circleFields([h, k], r * r)],
      "Find the midpoint of the diameter first. Then find the distance from this midpoint to one end.",
    );
  },
);

// ---------- 633: domain and range in context ----------

const REAL = "All real numbers from the smallest to the largest input";
const WHOLE = "Only whole numbers from the smallest to the largest input";
const INPUTS = "Inputs that make sense";
const ends4 = (x: Point, y: Point, inputUnit: string, outputUnit: string): Field[] => [
  [`Smallest input in ${inputUnit}`, x[0]],
  [`Largest input in ${inputUnit}`, x[1]],
  [`Smallest output in ${outputUnit}`, y[0]],
  [`Largest output in ${outputUnit}`, y[1]],
];
/** [sentence, input unit, output, price, smallest group, largest group, fixed cost] */
const groups: [string, string, number, number, number, number][] = [
  ["Admission to a museum costs $12 for each person.", "persons", 12, 1, 50, 0],
  ["A bus trip costs $90 plus $8 for each student.", "students", 8, 10, 45, 90],
  ["A theater ticket costs $15.", "tickets", 15, 1, 6, 0],
  ["A bowling party costs $40 plus $9 for each guest.", "guests", 9, 4, 16, 40],
  ["A printed shirt costs $11. The design costs $25.", "shirts", 11, 5, 60, 25],
  ["A ferry ticket costs $7.", "tickets", 7, 2, 30, 0],
  ["A chair costs $35 to rent. Delivery costs $20.", "chairs", 35, 1, 12, 20],
  ["A concert ticket costs $48.", "tickets", 48, 1, 8, 0],
  ["A cooking class costs $22 for each person. The room costs $75.", "persons", 22, 3, 20, 75],
  ["A bicycle costs $18 to rent for one day.", "bicycles", 18, 1, 25, 0],
  ["A photo book costs $14 plus $2 for each page.", "pages", 2, 20, 80, 14],
  ["An online game costs $3 for each player.", "players", 3, 2, 64, 0],
];
/** [sentence, noun, output unit, time unit, start, change in one unit of time] */
const drains: [string, string, string, number, number][] = [
  [
    "A candle is 24 cm tall. It burns 3 cm each hour until nothing is left.",
    "centimeters",
    "hours",
    24,
    3,
  ],
  [
    "A tank has 720 liters. A pump removes 48 liters each minute until the tank is empty.",
    "liters",
    "minutes",
    720,
    48,
  ],
  [
    "A phone has 90% of its charge. It uses 6% each hour until it has 0%.",
    "percent",
    "hours",
    90,
    6,
  ],
  [
    "A pool is 210 cm deep. The depth decreases by 14 cm each hour until the pool is empty.",
    "centimeters",
    "hours",
    210,
    14,
  ],
  [
    "A balloon is at a height of 360 m. It comes down 24 m each minute until it lands.",
    "meters",
    "minutes",
    360,
    24,
  ],
  [
    "A truck has 65 gallons of fuel. It uses 10 gallons each hour until the tank is empty.",
    "gallons",
    "hours",
    65,
    10,
  ],
  [
    "A pile of salt has 84 tons. A machine takes 8 tons each hour until nothing is left.",
    "tons",
    "hours",
    84,
    8,
  ],
  [
    "A string is 45 m long. A child winds in 2 m each second until nothing is left.",
    "meters",
    "seconds",
    45,
    2,
  ],
  [
    "An ice block has a mass of 33 kg. It loses 4 kg each hour until nothing is left.",
    "kilograms",
    "hours",
    33,
    4,
  ],
  [
    "A submarine is 150 m below the surface. The depth decreases by 12 m each minute until it is 0.",
    "meters",
    "minutes",
    150,
    12,
  ],
  [
    "A roll has 95 m of tape. A machine uses 5 m each minute until nothing is left.",
    "meters",
    "minutes",
    95,
    5,
  ],
  [
    "A bag holds 700 mL of fluid. The bag loses 40 mL each minute until it is empty.",
    "milliliters",
    "minutes",
    700,
    40,
  ],
];
/** [sentence, input unit, output unit, rule, inputs, real numbers or not] */
const mixedModels: [string, string, string, number, Point, boolean][] = [
  [
    "Grapes cost $1.99 per pound. A customer buys from 0 to 10 pounds.",
    "pounds",
    "dollars",
    1.99,
    [0, 10],
    true,
  ],
  [
    "A row has 14 seats. A hall has from 1 to 30 full rows. The output is the number of seats.",
    "rows",
    "seats",
    14,
    [1, 30],
    false,
  ],
  [
    "A runner moves 4.5 meters each second. The run lasts 20 seconds. The output is the distance.",
    "seconds",
    "meters",
    4.5,
    [0, 20],
    true,
  ],
  [
    "A van holds 9 students. A school uses from 2 to 7 full vans. The output is the number of students.",
    "vans",
    "students",
    9,
    [2, 7],
    false,
  ],
  [
    "Fuel costs $3.80 per gallon. The tank takes from 0 to 15 gallons.",
    "gallons",
    "dollars",
    3.8,
    [0, 15],
    true,
  ],
  [
    "A sheet has 24 stamps. A person buys from 1 to 12 full sheets. The output is the number of stamps.",
    "sheets",
    "stamps",
    24,
    [1, 12],
    false,
  ],
  [
    "Water flows at 2.5 liters per minute for 16 minutes. The output is the volume.",
    "minutes",
    "liters",
    2.5,
    [0, 16],
    true,
  ],
  [
    "A die factory packs 5 dice in one bag. It makes from 40 to 200 bags in a day. The output is the number of dice.",
    "bags",
    "dice",
    5,
    [40, 200],
    false,
  ],
  [
    "Rope costs $0.75 per foot. A store cuts any length from 2 to 60 feet.",
    "feet",
    "dollars",
    0.75,
    [2, 60],
    true,
  ],
  [
    "A teacher gives 3 pens to each student. The class can have from 12 to 28 students. The output is the number of pens.",
    "students",
    "pens",
    3,
    [12, 28],
    false,
  ],
  [
    "Paint covers 11 square meters per liter. A worker uses any amount from 1 to 9 liters.",
    "liters",
    "square meters",
    11,
    [1, 9],
    true,
  ],
  [
    "A coach has 6 bottles in each box. The team buys from 3 to 11 full boxes. The output is the number of bottles.",
    "boxes",
    "bottles",
    6,
    [3, 11],
    false,
  ],
];
/** [sentence, output unit, time unit, k, a, start time, end time] for k + a√(t − start) */
const rootModels: [string, string, string, number, number, number, number][] = [
  ["The height of a plant", "centimeters", "days", 12, 6, 0, 25],
  ["The distance that a robot moves", "meters", "seconds", 0, 5, 3, 12],
  ["The depth of the water in a leaking tank", "meters", "minutes", 20, -4, 0, 16],
  ["The radius of an oil spot", "meters", "hours", 2, 3, 1, 50],
  ["The temperature of a cooling oven", "degrees Celsius", "minutes", 180, -15, 4, 40],
  ["The number of liters in a filter", "liters", "minutes", 8, 2, 0, 81],
  ["The height of a falling dust cloud", "meters", "minutes", 90, -9, 0, 64],
  ["The width of a crack in ice", "millimeters", "hours", 5, 7, 2, 11],
  ["The speed of a braking train", "meters per second", "seconds", 35, -5, 1, 37],
  ["The length of a frost line", "centimeters", "days", 0, 11, 5, 21],
  ["The mass of a sugar cube in tea", "grams", "seconds", 24, -3, 0, 36],
  ["The area of a stain", "square centimeters", "minutes", 14, 4, 6, 70],
];
/** [thing, number in one pack, price of one pack, largest number of packs] */
const packs: [string, number, number, number][] = [
  ["eggs", 12, 4, 6],
  ["pencils", 8, 3, 15],
  ["batteries", 4, 5, 9],
  ["plates", 25, 6, 7],
  ["muffins", 6, 9, 10],
  ["screws", 50, 2, 14],
  ["tiles", 10, 13, 20],
  ["candles", 3, 7, 16],
  ["cards", 20, 11, 5],
  ["bulbs", 2, 8, 24],
  ["straws", 100, 1.5, 8],
  ["cups", 16, 2.5, 18],
];

const contextDomain = rotate(
  (i) => {
    const [text, unit, price, low, high, fixed] = at(groups, i);
    const rule = `C(n) = ${fixed ? `${fixed} + ` : ""}${price}n`;
    return q(
      `${text} The number of ${unit} must be from ${low} to ${high}. The total cost in dollars for n ${unit} is ${rule}. Describe the domain and the range in this situation.`,
      [
        ...ends4([low, high], [fixed + price * low, fixed + price * high], unit, "dollars"),
        choice(INPUTS, WHOLE, REAL, `Only multiples of ${price} from the smallest input`),
      ],
      "Think about which numbers can be a group. The end of the domain comes from the limits in the text. Use the rule for the outputs.",
    );
  },
  (i) => {
    const [text, unit, time, start, rate] = at(drains, i);
    return q(
      `${text} The amount after t ${time} is f(t) = ${start} − ${rate}t. Describe the domain and the range in this situation. You can enter a decimal.`,
      [
        ...ends4([0, start / rate], [0, start], time, unit),
        choice(INPUTS, REAL, WHOLE, "All real numbers, also negative numbers"),
      ],
      "The time starts at 0. Find the time when the amount is 0. After this time, the model does not describe the situation.",
    );
  },
  (i) => {
    const [text, input, output, rate, x, real] = at(mixedModels, i);
    return q(
      `${text} The model is f(x) = ${rate}x, and x is the number of ${input}. Describe the domain and the range. Then choose the inputs that make sense.`,
      [
        ...ends4(x, [round(rate * x[0], 6), round(rate * x[1], 6)], input, output),
        choice(
          INPUTS,
          real ? REAL : WHOLE,
          real ? WHOLE : REAL,
          "All real numbers, also negative numbers",
        ),
      ],
      "Ask if a part of one unit is possible in this situation. Then use the smallest input and the largest input in the rule.",
    );
  },
  (i) => {
    const [noun, unit, time, k, a, start, end] = at(rootModels, i);
    const f = (t: number) => k + a * Math.sqrt(t - start);
    const root = start ? `√(t − ${start})` : "√t";
    const rule = k ? `${k} ${a > 0 ? "+" : "−"} ${Math.abs(a)}${root}` : `${a}${root}`;
    const [low, high] = a > 0 ? [f(start), f(end)] : [f(end), f(start)];
    return q(
      `${noun}, in ${unit}, is f(t) = ${rule}. The measurement starts at t = ${start} ${start === 1 ? time.slice(0, -1) : time} and stops at t = ${end} ${time}. Describe the domain and the range of f. They show where the graph starts and stops.`,
      ends4([start, end], [low, high], time, unit),
      "The domain comes from the start and stop times. Find the output at each end. Check if the function increases or decreases.",
    );
  },
  (i) => {
    const [thing, size, price, most] = at(packs, i);
    return q(
      `A store sells ${thing} only in packs of ${size}. One pack costs $${price % 1 ? price.toFixed(2) : price}. A customer can buy from 1 to ${most} packs. The input is the number of ${thing}. The output is the cost in dollars. Describe the domain and the range.`,
      [
        ...ends4([size, size * most], [price, price * most], thing, "dollars"),
        choice(
          INPUTS,
          `Only multiples of ${size} from the smallest to the largest input`,
          WHOLE,
          REAL,
        ),
      ],
      "The input is not the number of packs. List the first three possible inputs. Then look at the space between them.",
    );
  },
);

// ---------- 634: domain and range from graphs, tables, equations and word problems ----------

const roots: [number, number, number][] = [
  [2, 0, 1],
  [-3, 4, -2],
  [5, 1, 3],
  [-1, 2, -3],
  [4, -6, 2],
  [-7, -1, -1],
  [6, 3, -4],
  [-2, -5, 1],
  [1, -3, -2],
  [-8, 7, 4],
  [3, -2, -1],
  [-4, 5, 2],
];
/** Vertices of a graph from left to right. The last end is an open circle in odd rows. */
const graphs: Point[][] = [
  [
    [-4, 1],
    [-1, 5],
    [3, -2],
  ],
  [
    [-3, -4],
    [0, 2],
    [2, -1],
    [5, 0],
  ],
  [
    [-6, 3],
    [-2, -1],
    [1, 4],
  ],
  [
    [-5, 0],
    [-3, 6],
    [1, -3],
    [4, 2],
  ],
  [
    [-2, 7],
    [1, 2],
    [6, 5],
  ],
  [
    [0, -1],
    [2, 4],
    [5, -5],
    [7, 1],
  ],
  [
    [-7, 2],
    [-4, -6],
    [0, 0],
  ],
  [
    [-1, 3],
    [2, -2],
    [3, 8],
    [6, 4],
  ],
  [
    [1, 6],
    [4, -3],
    [8, 3],
  ],
  [
    [-8, -2],
    [-5, 5],
    [-3, -7],
    [-1, 1],
  ],
  [
    [-6, -3],
    [0, 7],
    [2, 2],
  ],
  [
    [-4, 4],
    [-2, -4],
    [1, 3],
    [3, 0],
  ],
];
const interval = (a: number, b: number, left = "[", right = "]") =>
  `${left}${num(a)}, ${num(b)}${right}`;
const inputs: number[][] = [
  [-3, -1, 1, 2],
  [-2, 0, 2, 5],
  [-4, -1, 0, 4],
  [-5, -3, 3, 6],
  [-1, 1, 3, 4],
  [-6, -2, 2, 6],
  [-4, -2, 0, 5],
];
/** [slope, constant, left end, right end] */
const pieces: [number, number, number, number][] = [
  [3, -4, -2, 5],
  [-2, 1, -3, 4],
  [5, 2, -1, 3],
  [-4, 6, 0, 5],
  [2, -7, -6, 1],
  [-1, -3, -5, 2],
  [6, 1, -2, 2],
  [-3, 8, 1, 6],
  [4, -5, -3, 0],
  [-5, -2, -4, 1],
  [1, 9, -8, 3],
  [-6, 4, -1, 4],
];
/** [sentence, input unit, output unit, start, rate, end of the time] */
const filled: [string, string, string, number, number, number][] = [
  [
    "A pool holds 400 liters. A hose adds 50 liters each minute for 12 minutes.",
    "minutes",
    "liters",
    400,
    50,
    12,
  ],
  [
    "A plane is at 9,000 m. It descends 300 m each minute for 20 minutes.",
    "minutes",
    "meters",
    9000,
    -300,
    20,
  ],
  ["A worker has $60. He earns $17 each hour for 8 hours.", "hours", "dollars", 60, 17, 8],
  [
    "An oven is at 220 °C. It cools 4 °C each minute for 45 minutes.",
    "minutes",
    "degrees Celsius",
    220,
    -4,
    45,
  ],
  [
    "A train is 15 km from a town. It moves away at 90 km each hour for 3 hours.",
    "hours",
    "kilometers",
    15,
    90,
    3,
  ],
  [
    "A tank has 640 gallons. A pump removes 35 gallons each hour for 14 hours.",
    "hours",
    "gallons",
    640,
    -35,
    14,
  ],
  [
    "A plant is 6 cm tall. It grows 1.5 cm each week for 10 weeks.",
    "weeks",
    "centimeters",
    6,
    1.5,
    10,
  ],
  [
    "A diver is at −30 m. She goes up 2 m each second for 11 seconds.",
    "seconds",
    "meters",
    -30,
    2,
    11,
  ],
  [
    "A reservoir is at 85% of its volume. It loses 3% of the full volume each week for 9 weeks.",
    "weeks",
    "percent",
    85,
    -3,
    9,
  ],
  [
    "A download has 120 megabytes. It adds 25 megabytes each second for 32 seconds.",
    "seconds",
    "megabytes",
    120,
    25,
    32,
  ],
  [
    "The temperature is 5 °C. It falls 2.5 °C each hour for 6 hours.",
    "hours",
    "degrees Celsius",
    5,
    -2.5,
    6,
  ],
  [
    "A road crew has 7 km of road. It adds 0.8 km each day for 15 days.",
    "days",
    "kilometers",
    7,
    0.8,
    15,
  ],
];

const domainRange = rotate(
  (i) => {
    const [h, k, a] = at(roots, i);
    const size = Math.abs(a) === 1 ? "" : Math.abs(a);
    const rule = `${a < 0 ? "−" : ""}${size}√(x ${plus(-h)})${k ? ` ${plus(k)}` : ""}`;
    const byInterval = i % 4 < 2;
    const [x, y] = [num(h), num(k)];
    const domain = byInterval
      ? [`[${x}, ∞)`, `(${x}, ∞)`, `(−∞, ${x}]`, `[${num(-h)}, ∞)`]
      : [`x ≥ ${x}`, `x > ${x}`, `x ≤ ${x}`, `x ≥ ${num(-h)}`];
    const range = byInterval
      ? [`[${y}, ∞)`, `(−∞, ${y}]`, `(${y}, ∞)`, "(−∞, ∞)"]
      : [`y ≥ ${y}`, `y ≤ ${y}`, `y > ${y}`, "All real numbers"];
    const x1 = h + 4 + 5 * (i % 2);
    return q(
      `Find the domain and range of f(x) = ${rule}. The inputs and outputs are real numbers. Then find a second point of the graph.`,
      [
        ["Domain", domain[0], [...domain].sort()],
        ["Range", range[a > 0 ? 0 : 1], [...range].sort()],
        [`Output at the left end of the graph, x = ${x}`, k],
        [`Output at x = ${num(x1)}`, k + a * Math.sqrt(x1 - h)],
      ],
      "The number under the square root must be 0 or more. Solve this inequality for x. The square root is never negative. Then use the number in front of it.",
    );
  },
  (i) => {
    const ps = at(graphs, i);
    const [a, b] = [ps[0][0], ps[ps.length - 1][0]];
    const ys = ps.map(([, y]) => y);
    const open = i % 2 === 1;
    const [low, high] = [Math.min(...ys), Math.max(...ys)];
    const options = [
      interval(a, b),
      interval(a, b, "[", ")"),
      interval(a, b, "(", "]"),
      interval(low, high),
    ];
    return q(
      `A graph is made of straight parts. It joins these points in order: ${ps.map(point).join(", ")}. The left end is a closed circle. The right end is ${open ? "an open" : "a closed"} circle. Find the domain and range.`,
      [
        ["Domain in interval notation", options[open ? 1 : 0], [...options].sort()],
        ["Smallest output", low],
        ["Largest output", high],
      ],
      "Move from left to right to find the inputs. Move from the bottom to the top to find the outputs. An open circle is not part of the graph.",
      {
        kind: "curve",
        points: ps,
        description: `A graph of straight parts that joins ${ps.map(point).join(", ")} in order.`,
      },
    );
  },
  (i) => {
    const xs = at(inputs, i);
    const kind = i % 3;
    const c = [3, -5, 4, -2, 6, 1, -7, 8, -4, 2, 5, -1][i % 12];
    const f = [
      (x: number) => x * x + c,
      (x: number) => c - 2 * x,
      (x: number) => 3 * Math.abs(x) + c,
    ][kind];
    const rule = [`x² ${plus(c)}`, `${num(c)} − 2x`, `3|x| ${plus(c)}`][kind];
    const range = unique(xs.map(f));
    return q(
      `A table shows the function f(x) = ${rule} for x = ${xs.map(num).join(", ")} only. Complete the table. Then describe the range.`,
      [
        ["Number of different numbers in the range", range.length],
        ["Smallest number in the range", range[0]],
        ["Largest number in the range", range[range.length - 1]],
        [`Output at x = ${num(xs[0])}`, f(xs[0])],
      ],
      "Calculate one output for each input in the table. Write equal outputs only one time in the range.",
    );
  },
  (i) => {
    const [m, b, left, right] = at(pieces, i);
    const f = (x: number) => m * x + b;
    const rule = `${m === 1 ? "" : m === -1 ? "−" : num(m)}x ${plus(b)}`;
    const openRight = i % 4 < 2;
    const [low, high] = [Math.min(f(left), f(right)), Math.max(f(left), f(right))];
    const openHigh = openRight === m > 0;
    const text = (openLow: boolean, openTop: boolean) =>
      `${num(low)} ${openLow ? "<" : "≤"} y ${openTop ? "<" : "≤"} ${num(high)}`;
    return q(
      `f(x) = ${rule}. The domain is ${num(left)} ${openRight ? "≤" : "<"} x ${openRight ? "<" : "≤"} ${num(right)}. Find the value of the rule at each end. Then find the range.`,
      [
        [`Value of the rule at x = ${num(left)}`, f(left)],
        [`Value of the rule at x = ${num(right)}`, f(right)],
        [
          "Range",
          text(!openHigh, openHigh),
          [text(true, false), text(false, true), text(false, false), text(true, true)].sort(),
        ],
      ],
      "The graph is a line segment. Find the height of each end. An end that is not in the domain does not give a value of the range.",
    );
  },
  (i) => {
    const [text, time, unit, start, rate, end] = at(filled, i);
    const last = round(start + rate * end, 6);
    return q(
      `${text} The input is the time in ${time} during this process. The output is the amount in ${unit}. Find the domain and range of the function.`,
      [
        ["Smallest input", 0],
        ["Largest input", end],
        ["Smallest output", Math.min(start, last)],
        ["Largest output", Math.max(start, last)],
      ],
      "Write a rule with the start amount and the change for each unit of time. Find the output at the start and at the end.",
    );
  },
);

// ---------- 635: domain and range from finite representations ----------

/** Four inputs and four or five outputs. Some outputs repeat. */
const relations: [number[], number[]][] = [
  [
    [-3, 0, 2, 5],
    [8, 1, 8, 6],
  ],
  [
    [-4, -1, 3, 7],
    [2, 5, 2, -6],
  ],
  [
    [1, 2, 4, 9],
    [3, 3, 3, 10],
  ],
  [
    [-8, -5, 0, 6],
    [4, -2, 7, 1],
  ],
  [
    [-2, 1, 5, 8],
    [-9, 0, -9, 0],
  ],
  [
    [0, 3, 6, 10],
    [12, -4, 5, 12],
  ],
  [
    [-7, -6, 2, 4],
    [1, 9, -3, 9],
  ],
  [
    [-1, 4, 11, 12],
    [6, 6, -5, 2],
  ],
  [
    [-10, -4, 1, 3],
    [7, -1, -8, 0],
  ],
  [
    [2, 5, 7, 13],
    [-6, 4, 4, -6],
  ],
  [
    [-9, 0, 8, 9],
    [11, 3, 11, -2],
  ],
  [
    [-5, -2, 6, 14],
    [0, 10, 10, 10],
  ],
];
const setOptions = (
  label: string,
  correct: number[],
  other: number[],
  codomain = correct,
): Field => {
  const wrong = [
    other,
    correct.slice(1),
    codomain,
    [...correct.slice(0, -1), correct[correct.length - 1] + 1],
    unique([...correct, ...other]),
  ].map(set);
  const distinct = [...new Set(wrong)].filter((s) => s !== set(correct)).slice(0, 3);
  return choice(label, set(correct), ...distinct);
};
const DIFFERENT = "How many different numbers are in the range?";
const NOT_USED = "How many numbers of the codomain are not in the range?";
/** Adds 0, 1 or 2 numbers to the range. */
const widen = (range: number[], i: number) => {
  const more = [range[range.length - 1] + 3, range[0] - 2];
  return unique([...range, ...(i % 3 === 1 ? [more[i % 2]] : more.slice(0, i % 3))]);
};

const representations = rotate(
  (i) => {
    const [xs, ys] = at(relations, i);
    const range = unique(ys);
    const order = [2, 0, 3, 1];
    const codomain = widen(range, i);
    return q(
      `A function has exactly these ordered pairs: ${order.map((k) => point([xs[k], ys[k]])).join(", ")}. The codomain is ${set(codomain)}. Identify the domain and the range. Then compare the range with the codomain.`,
      [
        setOptions("Domain", xs, range),
        setOptions("Range", range, xs, codomain),
        [DIFFERENT, range.length],
        [NOT_USED, codomain.length - range.length],
      ],
      "The first number of each pair is an input. The second number is an output. Write each number one time in a set.",
    );
  },
  (i) => {
    const [xs, ys] = at(relations, i + 2);
    const range = unique(ys);
    const codomain = widen(range, i + 1);
    return q(
      `A mapping has these arrows: ${xs.map((x, k) => `${num(x)} → ${num(ys[k])}`).join(", ")}. There are no other arrows. The codomain is ${set(codomain)}. Identify the domain and the range. Then compare the range with the codomain.`,
      [
        setOptions("Range", range, xs, codomain),
        ["Smallest number in the domain", xs[0]],
        ["Smallest number in the range", range[0]],
        [DIFFERENT, range.length],
        [NOT_USED, codomain.length - range.length],
      ],
      "An arrow starts at an input and points to an output. Two arrows can point to the same output.",
    );
  },
  (i) => {
    const [xs, ys] = at(relations, i + 4);
    // The table has one more column than the list of pairs.
    const inputsNow = [...xs, xs[3] + 2];
    const outputs = [...ys, at([ys[0], ys[1] + 1, ys[2]], i)];
    const range = unique(outputs);
    const codomain = widen(range, i + 2);
    return q(
      `A table gives all the values of a function. The x-row is ${inputsNow.map(num).join(", ")}. The y-row is ${outputs.map(num).join(", ")}, in the same order. The codomain is ${set(codomain)}. Identify the domain and the range. Then compare the range with the codomain.`,
      [
        setOptions("Domain", inputsNow, range),
        [DIFFERENT, range.length],
        ["Smallest number in the range", range[0]],
        ["Largest number in the range", range[range.length - 1]],
        [NOT_USED, codomain.length - range.length],
      ],
      "Read the inputs from the x-row and the outputs from the y-row. The outputs are not in order. Remove the repeats.",
    );
  },
  (i) => {
    const [xs, ys] = at(relations, i + 6);
    const range = unique(ys);
    const points = xs.map((x, k): Point => [x, ys[k]]);
    const codomain = widen(range, i + 3);
    return q(
      `A graph has only four separate points: ${points.map(point).join(", ")}. The points are not joined. The codomain is ${set(codomain)}. Identify the domain and the range from the graph. Then compare the range with the codomain.`,
      [
        setOptions("Domain", xs, range),
        setOptions("Range", range, xs, codomain),
        ["Largest number in the range", range[range.length - 1]],
        [NOT_USED, codomain.length - range.length],
      ],
      "Read the horizontal position of each point for the domain. Read the vertical position for the range. The numbers between the points do not belong.",
      {
        kind: "scatter",
        points,
        description: `Four separate points at ${points.map(point).join(", ")}.`,
      },
    );
  },
  (i) => {
    const [xs, ys] = at(relations, i + 8);
    const range = unique(ys);
    const extras = [range[range.length - 1] + 3, range[0] - 2].slice(0, 1 + (i % 2));
    const codomain = unique([...range, ...extras]);
    return q(
      `A function has the domain ${set(xs)} and the codomain ${set(codomain)}. The values are ${xs.map((x, k) => `f(${num(x)}) = ${num(ys[k])}`).join(", ")}. Compare the range with the codomain.`,
      [
        setOptions("Range", range, codomain),
        [DIFFERENT, range.length],
        [NOT_USED, extras.length],
        ["Largest number of the codomain that is not in the range", Math.max(...extras)],
      ],
      "The codomain lists the permitted outputs. The range contains only the outputs that the function gives.",
    );
  },
);

// ---------- 636: one-to-one and onto ----------

const CLASSES = ["Both one-to-one and onto", "One-to-one only", "Onto only", "Neither"];
const classOf = (outputs: number[], codomain: number[]) => {
  const injective = new Set(outputs).size === outputs.length;
  const surjective = codomain.every((y) => outputs.includes(y));
  return CLASSES[injective ? (surjective ? 0 : 1) : surjective ? 2 : 3];
};
/** Four different values for each row. */
const values: number[][] = [
  [12, 18, 25, 20],
  [3, 7, -2, 5],
  [-6, 0, 4, 9],
  [15, 10, 30, 45],
  [1, -1, 8, -8],
  [2, 6, 11, 13],
  [50, 40, 70, 90],
  [-3, -5, -9, -4],
  [22, 14, 17, 31],
  [0, 5, 16, 24],
  [100, 75, 60, 80],
];
/** Outputs and codomain of the wanted class: 0 both, 1 one-to-one, 2 onto, 3 neither. */
const finite = (kind: number, v: number[], i: number): [number[], number[]] => {
  const outputs = kind < 2 ? v : [v[0], v[1], v[i % 2], v[2]];
  const codomain = unique(outputs);
  const more = Math.max(...codomain) + 5;
  return [outputs, kind % 2 ? [...codomain, more, ...(i % 3 ? [] : [more + 2])] : codomain];
};
const valueList = (xs: number[], ys: number[]) =>
  xs.map((x, k) => `f(${num(x)}) = ${num(ys[k])}`).join(", ");

const oneToOneOnto = rotate(
  (i) => {
    const [ys, codomain] = finite(i % 4, at(values, i), i);
    return q(
      `A function has the domain {1, 2, 3, 4} and the codomain ${set(codomain)}. The values are ${valueList([1, 2, 3, 4], ys)}. Is the function one-to-one? Is it onto this codomain?`,
      [
        ["Number of different numbers in the range", unique(ys).length],
        ["Number of codomain values that are not outputs", codomain.length - unique(ys).length],
        ["The function is", classOf(ys, codomain), CLASSES],
      ],
      "One-to-one means that different inputs have different outputs. Onto means that each number of the codomain is an output.",
    );
  },
  (i) => {
    const kind = (i + 1) % 4;
    const c = [1, -3, 4, 0, -5, 2, 6, -1, 3, -4, 5, -2][i % 12];
    const isSquare = Math.floor(i / 4) % 2 === 0;
    const rule = `${isSquare ? "x²" : "2|x|"}${c ? ` ${plus(c)}` : ""}`;
    const f = (x: number) => (isSquare ? x * x : 2 * Math.abs(x)) + c;
    const xs = kind < 2 ? [-3, -1, 2, 4 + (i % 3)] : [-2, 0, 2, 3 + (i % 3)];
    const ys = xs.map(f);
    const codomain = unique(kind % 2 ? [...ys, Math.max(...ys) + 3] : ys);
    return q(
      `The function f(x) = ${rule} has only the inputs ${xs.map(num).join(", ")}. The codomain is ${set(codomain)}. Find the outputs. Then classify the function.`,
      [
        [`f(${num(xs[0])})`, ys[0]],
        [`f(${num(xs[2])})`, ys[2]],
        ["Number of codomain values that are not outputs", codomain.length - unique(ys).length],
        ["The function is", classOf(ys, codomain), CLASSES],
      ],
      "Calculate the output of each input in the domain. Look for equal outputs. Then compare the outputs with the codomain.",
    );
  },
  (i) => {
    const v = at(values, i + 3);
    const repeat = i % 2 === 1;
    const known = repeat ? [v[0], v[1], v[0]] : [v[0], v[1], v[2]];
    const codomain = unique([...known, v[3]]);
    const place = i % 4;
    const names = [1, 2, 3, 4];
    const list = [...known.slice(0, place), NaN, ...known.slice(place)];
    const finished = list.map((y) => (Number.isNaN(y) ? v[3] : y));
    return q(
      `A function has the domain {1, 2, 3, 4} and the codomain ${set(codomain)}. The values are ${names.map((x, k) => `f(${x}) = ${Number.isNaN(list[k]) ? "k" : num(list[k])}`).join(", ")}. Find the number k that makes the function onto. Then classify the function with this value of k.`,
      [
        ["k", v[3]],
        ["With this k, the function is", classOf(finished, codomain), CLASSES],
        [
          "How many choices of k from the codomain do not make the function onto?",
          codomain.length - 1,
        ],
      ],
      "Find the number of the codomain that is not an output yet. Then look for two inputs with the same output.",
    );
  },
  (i) => {
    const kind = i % 4;
    const c = [2, -4, 5, -1, 3, -6, 1, 7, -3, 4, -2, 6][i % 12];
    const h = 1 + (i % 3);
    const d = 2 + (i % 3);
    const m = 2 + (i % 4);
    const curved = i % 8 < 4;
    const bend = curved ? `(x − ${h})²` : `|x − ${h}|`;
    const f = [
      (x: number) => m * x + c,
      (x: number) => Math.sqrt(x) + c,
      (x: number) => (curved ? (x - h) ** 2 : Math.abs(x - h)) + c,
    ][Math.min(kind, 2)];
    const rule = [`${m}x ${plus(c)}`, `√x ${plus(c)}`, `${bend} ${plus(c)}`][Math.min(kind, 2)];
    const [p, r] = kind === 1 ? [d * d, (d + 1) ** 2] : [h - d, h + d];
    const domain = kind === 1 ? "all real numbers x ≥ 0" : "all real numbers";
    const codomain = kind === 2 ? `all real numbers y ≥ ${num(c)}` : "all real numbers";
    return q(
      `f(x) = ${rule}. The domain is ${domain}. The codomain is ${codomain}. Find the two outputs. Think about the full graph. Then classify the function.`,
      [
        [`f(${num(p)})`, f(p)],
        [`f(${num(r)})`, f(r)],
        ["The function is", CLASSES[kind], CLASSES],
      ],
      "Sketch the graph. If a horizontal line meets the graph two times, two inputs have the same output. Compare all the heights of the graph with the codomain.",
    );
  },
  (i) => {
    const v = at(values, i + 6);
    const kind = (i + 2) % 4;
    const repeats = [0, 0, 1, 2][kind];
    const missing = [1, 0, 0, 2][(i + Math.floor(i / 4)) % 4];
    const base = [v[0], v[1], v[2], v[3]];
    const ys = [...base, ...[v[1], v[1], v[2]].slice(0, repeats)];
    const xs = ys.map((_, k) => k + 1);
    const high = Math.max(...base);
    const low = Math.min(...base);
    const codomain = unique([...base, ...[high + 4, low - 3].slice(0, missing)]);
    return q(
      `A function has the domain ${set(xs)} and the codomain ${set(codomain)}. The values are ${valueList(xs, ys)}. Find how to change the function. Enter 0 if no change is necessary.`,
      [
        ["Smallest number of inputs to remove to make it one-to-one", repeats],
        ["Number of values to remove from the codomain to make it onto", missing],
        ["The original function is", classOf(ys, codomain), CLASSES],
        ["Number of different numbers in the range", base.length],
      ],
      "Find the outputs that occur more than one time. Keep one input for each output. Then find the codomain values with no input.",
    );
  },
);

const skill = (slug: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${slug}`,
  make,
});

export const b08: SkillQuestions[] = [
  skill("evaluate-and-interpret-an-exponential-model-at-a-given-input", evaluateModel),
  skill("solve-an-exponential-model-for-time-with-technology", solveForTime),
  skill("write-an-exponential-growth-or-decay-model-from-context", writeModel),
  skill("use-the-distance-formula-to-find-the-distance-between-two-po", distance),
  skill("use-the-midpoint-formula-to-find-the-coordinates-of-the-midp", midpoint),
  skill("apply-reflections-translations-and-rotations-to-figures-on-t", applyMotion),
  skill("identify-rigid-motions-reflection-translation-rotation-from", identifyMotion),
  skill("determine-the-coordinates-of-the-image-of-a-point-after-a-re", reflectInLine),
  skill("determine-whether-a-figure-has-rotational-symmetry-and-justi", rotationalSymmetry),
  skill("find-unknown-side-lengths-in-right-triangles-using-the-pytha", pythagorean),
  skill("find-missing-side-lengths-in-45-45-90-and-30-60-90-triangles", specialTriangles),
  skill("find-trigonometric-ratios-sine-cosine-tangent-for-acute-angl", trigRatios),
  skill("identify-and-name-circles-radii-chords-and-diameters-use-the", circleParts),
  skill("write-the-equation-of-a-circle-in-standard-form-given-center", circleEquation),
  skill("write-the-equation-of-a-circle-from-points", circleFromPoints),
  skill("describe-domain-and-range-restrictions-in-terms-of-real-worl", contextDomain),
  skill("find-domain-and-range-from-graphs-tables-equations-and-word", domainRange),
  skill("identify-domain-and-range-from-various-representations", representations),
  skill("test-one-to-one-and-onto", oneToOneOnto),
];
