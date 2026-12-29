import { choice, q, round, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const pick = (label: string, options: string[], correct: string): Field => [
  label,
  correct,
  options,
];
const num = (x: number) => String(x).replace("-", "−");
const fixed = (x: number, places: number) => x.toFixed(places).replace("-", "−");
/** Removes the binary error of a short decimal. */
const tidy = (x: number) => round(x, 9);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
/** The angle top·π/bottom as text. */
const angle = (top: number, bottom = 1) => {
  if (top === 0) return "0";
  const g = gcd(top, bottom);
  const n = Math.abs(top / g);
  return `${top < 0 ? "−" : ""}${n === 1 ? "" : n}π${bottom === g ? "" : `/${bottom / g}`}`;
};
/** A sum such as 3t² − 2. A coefficient of 1 is not shown. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
/** The first whole number from start that passes the test. */
const settle = (start: number, pass: (n: number) => boolean) => {
  let n = start;
  while (!pass(n)) n++;
  return n;
};
/** True if the number is not close to a rounding tie. */
const clear = (x: number, places: number) => {
  const part = Math.abs(x) * 10 ** places;
  return Math.abs(part - Math.floor(part) - 0.5) > 0.04;
};
const FRACTION_NOTE = "You can enter a fraction such as −3/4.";

// ---------- z-values and the normal table ----------

/** The area to the left of z, to four decimal places, as in a printed table. */
const leftArea = (z: number) => {
  const steps = 400;
  const h = z / steps;
  const f = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
  let total = f(0) + f(z);
  for (let k = 1; k < steps; k++) total += f(k * h) * (k % 2 ? 4 : 2);
  return round(0.5 + (total * h) / 3, 4);
};
/** Five neighboring table entries. One of them is the entry for z. */
const tableRow = (z: number) => {
  const hundredths = Math.round(Math.abs(z) * 100);
  const column = hundredths % 10;
  const first = Math.min(5, Math.max(0, column - ((hundredths * 3) % 5)));
  const row = (hundredths - column) / 100;
  const sign = z < 0 ? -1 : 1;
  const areas = [0, 1, 2, 3, 4].map((k) => leftArea(sign * (row + (first + k) / 100)).toFixed(4));
  return `Row ${z < 0 ? "−" : ""}${row.toFixed(1)}, columns 0.0${first} to 0.0${first + 4}: ${areas.join(", ")}.`;
};
const TABLE_NOTE =
  "The table gives the area to the left of z. The row gives z to the tenth. The column gives the hundredths digit.";
/** 270 different sizes from 0.15 to 2.84. */
const size = (k: number) => (15 + ((k * 47) % 270)) / 100;
const zText = (z: number) => fixed(z, 2);

const tableAreas = rotate(
  (i) => {
    const z = (i % 2 ? -1 : 1) * size(4 * i + 3);
    return q(
      `Use this part of a standard normal table. ${TABLE_NOTE} ${tableRow(z)} Find the area to the right of z = ${zText(z)}. Do not round the areas.`,
      [
        [`Table entry for z = ${zText(z)}`, leftArea(z)],
        [`Area to the right of z = ${zText(z)}`, tidy(1 - leftArea(z))],
      ],
      "Find the correct column first. Then decide which side of z the table entry describes. The total area is 1.",
    );
  },
  (i) => {
    const [s, t] = [size(4 * i), size(4 * i + 101)];
    const [low, high] = [s, t].sort((x, y) => x - y);
    const [a, b] = [
      [-s, t],
      [low, high],
      [-high, -low],
    ][i % 3];
    return q(
      `Use these parts of a standard normal table. ${TABLE_NOTE} ${tableRow(a)} ${tableRow(b)} Find the area between z = ${zText(a)} and z = ${zText(b)}. Do not round the areas.`,
      [
        [`Table entry for z = ${zText(a)}`, leftArea(a)],
        [`Table entry for z = ${zText(b)}`, leftArea(b)],
        ["Area between the two z-values", tidy(leftArea(b) - leftArea(a))],
      ],
      "Each table entry starts at the far left of the curve. Shade the region between the two z-values. Remove the part that you do not need.",
    );
  },
  (i) => {
    const [a, b] = [-size(4 * i + 1), size(4 * i + 60)];
    return q(
      `Use these parts of a standard normal table. ${TABLE_NOTE} ${tableRow(a)} ${tableRow(b)} Find P(z < ${zText(a)} or z > ${zText(b)}). Do not round the areas.`,
      [
        [`P(z < ${zText(a)})`, leftArea(a)],
        [`P(z > ${zText(b)})`, tidy(1 - leftArea(b))],
        [`P(z < ${zText(a)} or z > ${zText(b)})`, tidy(1 - leftArea(b) + leftArea(a))],
      ],
      "Shade the two tails. The table gives the left tail directly. It does not give the right tail directly.",
    );
  },
  (i) => {
    const [s, t] = [size(4 * i + 2), size(4 * i + 150)];
    const [low, high] = [s, t].sort((x, y) => x - y);
    const [a, b] = i % 2 ? [-s, t] : i % 4 ? [-high, -low] : [low, high];
    return q(
      `Use these parts of a standard normal table. ${TABLE_NOTE} ${tableRow(a)} ${tableRow(b)} The values z = ${zText(a)} and z = ${zText(b)} divide the area below the curve into three regions. Find the area of each region. Do not round the areas.`,
      [
        ["Area of the left region", leftArea(a)],
        ["Area of the middle region", tidy(leftArea(b) - leftArea(a))],
        ["Area of the right region", tidy(1 - leftArea(b))],
      ],
      "Find the two table entries. Decide which regions each entry includes. The three areas must have a total of 1.",
    );
  },
);

/** [values, unit, mean, standard deviation, decimal places] */
const normals: [string, string, number, number, number][] = [
  ["Masses of parcels", "kg", 72, 5.2, 1],
  ["Test scores", "points", 100, 12.3, 0],
  ["Travel times", "minutes", 40, 8.6, 1],
  ["Heights of students", "cm", 165, 9.4, 0],
  ["Battery lives", "hours", 20, 2.7, 1],
  ["Speeds of cars", "km/h", 64, 11.5, 0],
  ["Masses of apples", "g", 150, 21, 0],
  ["Drink volumes", "mL", 355, 4.2, 1],
  ["Waiting times", "seconds", 250, 32, 0],
  ["Night temperatures", "°C", -4, 3.3, 1],
  ["Daily visits to a website", "visits", 9850, 1030, 0],
  ["Lengths of fish", "cm", 31, 4.8, 1],
  ["Monthly costs", "dollars", 480, 76, 0],
];
/** A value whose z-value is close to the target and is not close to a rounding tie. */
const nearValue = ([, , mean, sd, places]: (typeof normals)[number], target: number) => {
  const unit = 10 ** -places;
  const start = Math.round((mean + target * sd) / unit);
  const n = settle(start, (k) => {
    const z = (k * unit - mean) / sd;
    return clear(z, 2) && Math.abs(z) > 0.15;
  });
  return tidy(n * unit);
};
const normalTask = (region: "right" | "between" | "left" | "outside", i: number) => {
  const shift = { right: 0, between: 4, left: 8, outside: 11 }[region];
  const data = at(normals, i + shift);
  const [name, unit, mean, sd] = data;
  const k = 4 * i + shift;
  const one = region === "left" || region === "right";
  const targets = one
    ? [(i % 2 ? -1 : 1) * (0.3 + size(k) * 0.75)]
    : region === "outside" || i % 3 === 0
      ? [-0.3 - size(k) * 0.7, 0.3 + size(k + 77) * 0.7]
      : i % 3 === 1
        ? [0.2 + size(k) * 0.3, 1.3 + size(k + 77) * 0.4]
        : [-1.3 - size(k) * 0.4, -0.2 - size(k + 77) * 0.3];
  const xs = targets.map((t) => nearValue(data, t));
  const zs = xs.map((x) => round((x - mean) / sd, 2));
  const [a, b] = zs.map(leftArea);
  const area = {
    left: a,
    right: 1 - a,
    between: b - a,
    outside: 1 - b + a,
  }[region];
  const words = {
    left: `less than ${num(xs[0])}`,
    right: `greater than ${num(xs[0])}`,
    between: `between ${num(xs[0])} and ${num(xs[1])}`,
    outside: `less than ${num(xs[0])} or greater than ${num(xs[1])}`,
  }[region];
  const percent = i % 2 === 1;
  return q(
    `${name} have a normal distribution. The mean is ${num(mean)} and the standard deviation is ${sd}. The unit is ${unit}. Find the ${percent ? "percent of the values that are" : "probability of a value"} ${words}. Round each z-value to the nearest hundredth. Then use this part of the standard normal table. ${TABLE_NOTE} ${zs.map(tableRow).join(" ")} Do not round the result.`,
    [
      ...xs.map((x, j): Field => [`z-value for ${num(x)}, to the nearest hundredth`, zs[j]]),
      percent
        ? ["Percent of the values, without the % sign", tidy(100 * area)]
        : ["Probability as a decimal", tidy(area)],
    ],
    "Change each value to a z-value first. Shade the region that you need. Then decide if the table entry is the region or if you must subtract.",
  );
};
const standardizedData = rotate(
  (i) => normalTask("right", i),
  (i) => normalTask("between", i),
  (i) => normalTask("left", i),
  (i) => normalTask("outside", i),
);

const DISTANCES = [
  "More than 1 standard deviation above the mean",
  "Less than 1 standard deviation above the mean",
  "Less than 1 standard deviation below the mean",
  "More than 1 standard deviation below the mean",
];
const distance = (z: number) => DISTANCES[z > 1 ? 0 : z > 0 ? 1 : z > -1 ? 2 : 3];
const deviations = [-1.93, 0.61, -0.42, 1.37, -1.21, 0.27, -2.64, 2.18, -0.77, 0.88, -1.58];
/** [quantity, unit, mean, standard deviation, observation] */
const observations: [string, string, number, number, number][] = [
  ["The race time of one runner", "minutes", 31.9, 5.2, 27.4],
  ["The price of one house", "thousand dollars", 350, 83, 412],
  ["The temperature of one night", "°C", -3.5, 2.4, -9.1],
  ["The mass of one package", "kg", 5.8, 0.7, 6.9],
  ["The project time of one student", "hours", 11.3, 3.1, 13.6],
  ["The height of one plant", "cm", 38.6, 6.5, 23.2],
  ["The low temperature of one day", "°C", -1.8, 3.4, 2.5],
  ["The length of one bolt", "mm", 42.15, 0.36, 41.98],
  ["The reaction time of one driver", "milliseconds", 284, 37, 251],
  ["The volume in one bottle", "mL", 502.4, 3.8, 511.3],
  ["The rain in a town in one month", "mm", 64.7, 18.9, 29.5],
  ["The energy bill of one family", "dollars", 128.4, 27.6, 141.2],
  ["The depth of a lake at one place", "m", 14.2, 4.6, 5.3],
  ["The length of one call", "minutes", 6.35, 2.85, 13.1],
  ["The temperature of one winter morning", "°C", -12.6, 4.3, -10.4],
];
const COMPARED = ["Result A", "Result B", "Both have the same position"];

const zScores = rotate(
  (i) => {
    const mean = round(24.6 + ((i * 37) % 150) * 0.9, 1);
    const sd = round(3.4 + ((i * 5) % 13) * 1.3, 1);
    const unit = i % 3 === 0 ? 0.01 : 0.1;
    const x = tidy(
      unit *
        settle(Math.round((mean + at(deviations, i) * sd) / unit), (n) =>
          clear((n * unit - mean) / sd, 3),
        ),
    );
    const z = (x - mean) / sd;
    return q(
      `Find the z-value when X = ${num(x)}, μ = ${num(mean)} and σ = ${sd}. Round to the nearest thousandth. Then describe the position of X.`,
      [
        ["z-value, to the nearest thousandth", round(z, 3)],
        pick("Position of X", DISTANCES, distance(z)),
      ],
      "Subtract the mean from X. Keep the sign. Then divide by the standard deviation.",
    );
  },
  (i) => {
    const [text, unit, mean, sd, x] = at(observations, i);
    const z = (x - mean) / sd;
    return q(
      `${text} is ${num(x)} ${unit}. In the full data set, the mean is ${num(mean)} ${unit} and the standard deviation is ${sd} ${unit}. Find the z-value of this observation. Round to the nearest thousandth. Then describe its position.`,
      [
        ["z-value, to the nearest thousandth", round(z, 3)],
        pick("Position of the observation", DISTANCES, distance(z)),
      ],
      "Find how far the observation is from the mean. A value below the mean has a negative difference. Compare the difference with one standard deviation.",
    );
  },
  (i) => {
    const m1 = 62 + ((i * 7) % 19);
    const s1 = 4 + ((i * 3) % 7);
    const m2 = 480 + ((i * 35) % 110);
    const s2 = 40 + ((i * 9) % 37);
    const winner = i % 3;
    const [d1, x2] =
      winner === 2
        ? // The two z-values are equal: d1/s1 = (x2 − m2)/s2.
          [((i % 2 ? -1 : 1) * s1) / 2, m2 + ((i % 2 ? -1 : 1) * s2) / 2]
        : [
            (winner === 0 ? 1 : -1) * (3 + ((i * 5) % 6)),
            m2 + (i % 2 ? 1 : -1) * Math.round(s2 * 0.31) - (winner === 0 ? 9 : -14),
          ];
    const x1 = m1 + d1;
    const [za, zb] = [d1 / s1, (x2 - m2) / s2];
    return q(
      `A student has two test results. Result A is ${x1}. The mean of test A is ${m1} and the standard deviation is ${s1}. Result B is ${x2}. The mean of test B is ${m2} and the standard deviation is ${s2}. Find the z-value of each result. Round to the nearest thousandth. Then compare the positions in the two groups.`,
      [
        ["z-value of result A, to the nearest thousandth", round(za, 3)],
        ["z-value of result B, to the nearest thousandth", round(zb, 3)],
        pick(
          "Result with the higher position in its group",
          COMPARED,
          COMPARED[Math.abs(za - zb) < 1e-9 ? 2 : za > zb ? 0 : 1],
        ),
      ],
      "Use the mean and the standard deviation of the same test. A greater z-value is a higher position in the group.",
    );
  },
  (i) => {
    const mean = 30 + ((i * 29) % 170);
    const sd = 7 + ((i * 4) % 15);
    const zs = [at(deviations, i), at(deviations, i + 3), at(deviations, i + 7)];
    const xs = zs.map((z) => settle(Math.round(mean + z * sd), (n) => clear((n - mean) / sd, 3)));
    const exact = xs.map((x) => (x - mean) / sd);
    const far = exact.map(Math.abs).indexOf(Math.max(...exact.map(Math.abs)));
    const names = xs.map((x) => `The value ${num(x)}`);
    return q(
      `A data set has mean ${mean} and standard deviation ${sd}. Three of its values are ${xs.map(num).join(", ")}. Find the z-value of each one. Round to the nearest thousandth. Then find the most unusual value. It is the value that is the most standard deviations from the mean.`,
      [
        ...xs.map((x, j): Field => [
          `z-value of ${num(x)}, to the nearest thousandth`,
          round(exact[j], 3),
        ]),
        pick("Most unusual value", names, names[far]),
      ],
      "Subtract the mean from each value and divide by the standard deviation. The sign gives the side. The size gives the distance.",
    );
  },
);

// ---------- random variables ----------

const KINDS = [
  "Discrete. Its possible values are separate whole numbers",
  "Discrete. Its possible values are separate, but some are not whole numbers",
  "Continuous. It can have each value in an interval",
];
/**
 * [situation, random variable, wrong variable, wrong variable, index in KINDS].
 * The word "exact" is not a clue. It occurs with discrete and with continuous variables.
 */
const recorded: [string, string, string, string, number][] = [
  [
    "A phone company records the exact number of texts that each customer receives in a week.",
    "The exact number of texts of a customer in a week",
    "The number of customers of the company",
    "The number of days in a week",
    0,
  ],
  [
    "A gardener has 40 young trees. The gardener measures the height of each tree.",
    "The height of a tree",
    "The number of trees in the garden",
    "The number of gardeners",
    2,
  ],
  [
    "A judge gives each dive a score from 0 to 10 in steps of 0.5.",
    "The score of a dive",
    "The number of judges",
    "The greatest permitted score",
    1,
  ],
  [
    "A swimmer has 25 practice days. A sensor measures the exact time of the first lap each day.",
    "The exact time of the first lap",
    "The number of practice days",
    "The length of the pool",
    2,
  ],
  [
    "An airline asks each passenger for an age in completed years.",
    "The age of a passenger in completed years",
    "The number of seats in the airplane",
    "The exact time since the passenger was born",
    0,
  ],
  [
    "A factory fills 500 bottles. A laboratory finds the volume of water in each bottle.",
    "The volume of water in a bottle",
    "The number of bottles that the factory fills",
    "The number of tests in the laboratory",
    2,
  ],
  [
    "A store records the shoe size of each customer. The sizes go up in steps of one half.",
    "The shoe size of a customer",
    "The exact length of a foot of a customer",
    "The number of shoes in the store",
    1,
  ],
  [
    "A coach measures the exact distance of 6 throws for each athlete.",
    "The exact distance of a throw",
    "The number of throws for each athlete",
    "The number of coaches",
    2,
  ],
  [
    "A player rolls two number cubes 30 times and records the exact total each time.",
    "The exact total of the two cubes",
    "The number of cubes",
    "The number of rolls that the player plans",
    0,
  ],
  [
    "A weather station records the air temperature at noon for 90 days.",
    "The air temperature at noon",
    "The number of days",
    "The hour of the measurement",
    2,
  ],
  [
    "A cashier records the exact price of the first item that each of 80 customers buys, in dollars and cents.",
    "The exact price of the first item",
    "The number of customers in the study",
    "The number of cents in a dollar",
    1,
  ],
  [
    "A scientist finds the exact mass of each of 12 stones.",
    "The exact mass of a stone",
    "The number of stones in the study",
    "The number of scientists",
    2,
  ],
];
const TYPES = [
  "A is discrete and B is continuous",
  "A is continuous and B is discrete",
  "A and B are discrete",
  "A and B are continuous",
];
/** Puts the counted variable first or second. The result is an index in TYPES. */
const twoVariables = (i: number, counted: string, exact: string, alsoCounted: string) => {
  const kind = i % 3;
  const [a, b] = [
    [counted, exact],
    [exact, counted],
    [counted, alsoCounted],
  ][kind];
  return { text: `Variable A is ${a}. Variable B is ${b}.`, type: TYPES[kind] };
};
/** [number of trials, points for each success, start points, text, exact variable, counted variable] */
const scores: [number, number, number, string, string, string][] = [
  [8, 5, 10, "question", "the exact time for the quiz", "the number of blank answers"],
  [6, 2.5, 0, "throw", "the distance of the first throw", "the exact number of throws that miss"],
  [12, 3, 20, "task", "the exact time for the first task", "the number of tasks not done"],
  [9, 0.5, 4, "jump", "the height of the first jump", "the exact number of good jumps"],
  [15, 2, 0, "puzzle", "the exact time for all puzzles", "the number of puzzles not solved"],
  [7, 4, 6, "round", "the length of the first round", "the exact number of rounds lost"],
  [10, 1.5, 3, "goal shot", "the exact speed of the first shot", "the number of shots that miss"],
  [20, 5, 0, "card", "the time for the first card", "the exact number of wrong cards"],
  [5, 8, 12, "level", "the exact time in the last level", "the number of levels not completed"],
  [14, 0.25, 1, "word", "the time for all words", "the exact number of words with an error"],
  [11, 6, 0, "target", "the exact distance to the last target", "the number of missed targets"],
  [16, 2, 5, "race", "the time of the last race", "the exact number of races lost"],
];
/** [measured quantity, unit, least display, greatest display, step, exact value] */
const displays: [string, string, number, number, number, number][] = [
  ["mass", "g", 0, 200, 5, 113.4],
  ["length", "cm", 10, 40, 0.5, 26.68],
  ["temperature", "°C", -10, 30, 2, 17.3],
  ["time", "minutes", 0, 90, 15, 50.2],
  ["volume", "mL", 100, 500, 25, 341.6],
  ["speed", "km/h", 20, 120, 10, 86.2],
  ["mass", "kg", 40, 60, 0.2, 51.67],
  ["height", "m", 0, 12, 0.25, 7.44],
  ["pressure", "kPa", 80, 120, 4, 101.1],
  ["distance", "km", 5, 45, 2.5, 23.4],
  ["temperature", "°C", 34, 42, 0.1, 37.83],
  ["depth", "m", 0, 60, 3, 40.9],
];
const EXACT_ITEMS = [
  "the length of a leaf",
  "the exact time to run 100 m",
  "the mass of a baby",
  "the exact volume of water in a glass",
  "the speed of a car at noon",
  "the exact temperature of a room",
  "the distance between two boats",
];
const WHOLE_ITEMS = [
  "the exact number of seats in a bus",
  "the number of goals in a game",
  "the exact number of pages in a book",
  "the number of children in a family",
  "the total of three number cubes",
  "the exact number of errors on a page",
  "the number of calls in one hour",
];
const PART_ITEMS = [
  "the exact price of a ticket in dollars and cents",
  "a shoe size with half sizes",
  "a score from 0 to 10 in steps of 0.5",
];
const LETTERS = ["A", "B", "C", "D", "E"];
/** [variable X, greatest value, step or 0 for an interval, list of numbers]. The least value is 0. */
const candidates: [string, number, number, number[]][] = [
  ["the exact number of damaged parts in a box of 6 parts", 6, 1, [-1, 0, 2.5, 4, 5.75, 6, 7]],
  ["the length in meters of a piece of a 5 m rope", 5, 0, [-0.5, 0.8, 2, 3.14, 4.5, 5.2, 8]],
  ["a dive score in steps of 0.5", 10, 0.5, [-0.5, 1.5, 3.25, 6, 8.5, 9.9, 10]],
  ["the exact time in minutes to do a 20-minute test", 20, 0, [-2, 0.3, 7.25, 11, 19.99, 20.4, 26]],
  ["the number of correct answers in a quiz with 9 questions", 9, 1, [-3, 1, 3, 4.5, 8, 8.9, 11]],
  [
    "the exact refund in dollars from coins of 25 cents",
    4,
    0.25,
    [0.1, 0.75, 1.4, 2, 2.5, 3.33, 4.25],
  ],
  ["the volume in liters of water in a 3 L jug", 3, 0, [-1, 0.05, 1.5, 2, 2.718, 3, 3.6]],
  ["the number of rainy days in a week", 7, 1, [0, 1.75, 3, 5, 6.5, 7, 8]],
  [
    "the exact depth in meters below the surface of a 12 m lake",
    12,
    0,
    [-3, 4.4, 9, 12.5, 13, 15, 20],
  ],
  ["the hours on a time card in steps of 0.2 hours", 8, 0.2, [0.1, 0.4, 2.5, 3.6, 5, 7.7, 8.2]],
  ["the distance in km from the start of a 15 km path", 15, 0, [0.01, 3, 6.6, 9.75, 14, 15.1, 18]],
  ["the exact number of heads in 10 tosses of a coin", 10, 1, [-2, 0.5, 1.5, 2.2, 7, 9.5, 12]],
];

const classifyVariable = rotate(
  (i) => {
    const [text, variable, wrong, other, kind] = at(recorded, i);
    const options = [0, 1, 2].map((k) => [variable, wrong, other][(k + i) % 3]);
    return q(
      `${text} Identify the random variable. Its value can change from one observation to the next. Then find its type.`,
      [
        pick("Random variable", options, variable),
        pick("Type of the random variable", KINDS, KINDS[kind]),
      ],
      "Decide what is recorded for each person, object or trial. Then name two close values. Decide if each value between them is possible.",
    );
  },
  (i) => {
    const [n, value, start, thing, exact, counted] = at(scores, i);
    const { text, type } = twoVariables(i, "the final score", exact, counted);
    return q(
      `A game has ${n} parts. Each part has one ${thing}. A player starts with ${start} points and gets ${value} points for each success. There are no other points. ${text} Find the possible values of the final score. Then classify the two variables.`,
      [
        ["Greatest possible final score", start + n * value],
        ["Number of different possible final scores", n + 1],
        pick("Types of the two variables", TYPES, type),
      ],
      "List the score for 0 successes, for 1 success and for 2 successes. Continue the pattern. Include the score for 0 successes in the count.",
    );
  },
  (i) => {
    const [name, unit, least, most, step, exact] = at(displays, i);
    const { text, type } = twoVariables(
      i + 1,
      `the ${name} on the display`,
      `the exact ${name}`,
      `the ${i % 2 ? "exact " : ""}number of objects that a person measures in one day`,
    );
    return q(
      `A digital instrument measures ${name}. The display shows only the values ${num(least)}, ${num(tidy(least + step))}, ${num(tidy(least + 2 * step))} and so on, up to ${most} ${unit}. It shows the value that is nearest to the exact ${name}. ${text}`,
      [
        [
          "Number of different values that the display can show",
          Math.round((most - least) / step) + 1,
        ],
        [
          `Value on the display for an exact ${name} of ${exact} ${unit}`,
          tidy(least + Math.round((exact - least) / step) * step),
        ],
        pick("Types of the two variables", TYPES, type),
      ],
      "A discrete variable has separate possible values, also when some are not whole numbers. Count the steps from the least value. Include the least value.",
    );
  },
  (i) => {
    const exact = 1 + ((i * 2 + (i > 5 ? 1 : 0)) % 4);
    const part = i % 4 === 3 ? 0 : 1;
    const items = [
      ...Array.from({ length: exact }, (_, k) => at(EXACT_ITEMS, i * 3 + k)),
      ...Array.from({ length: part }, () => at(PART_ITEMS, i)),
      ...Array.from({ length: 5 - exact - part }, (_, k) => at(WHOLE_ITEMS, i * 2 + k)),
    ];
    const order = [0, 1, 2, 3, 4].map((k) => (k * 2 + i) % 5);
    return q(
      `Classify each random variable. ${order.map((k, j) => `${LETTERS[j]}: ${items[k]}.`).join(" ")}`,
      [
        ...order.map((k, j) =>
          pick(
            `Variable ${LETTERS[j]}`,
            ["Discrete", "Continuous"],
            k < exact ? "Continuous" : "Discrete",
          ),
        ),
      ],
      "A continuous variable can have each value in an interval. A discrete variable has separate values. The separate values can include decimals.",
    );
  },
  (i) => {
    const [variable, most, step, list] = at(candidates, i);
    const possible = list.filter(
      (v) =>
        v >= 0 && v <= most && (step === 0 || Math.abs(v / step - Math.round(v / step)) < 1e-9),
    );
    const text = (values: number[]) => values.map(num).join(", ");
    const inside = list.filter((v) => v >= 0 && v <= most);
    const options = [
      ...new Set([
        text(possible),
        text(inside),
        text(list.filter((v) => v >= 0)),
        text(inside.filter((v) => Number.isInteger(v))),
        text(inside.filter((v) => v > 0 && v < most)),
        text(possible.slice(1)),
        text(possible.slice(0, -1)),
      ]),
    ]
      .filter((option) => option)
      .slice(0, 4);
    return q(
      `Random variable X is ${variable}. Its least possible value is 0 and its greatest possible value is ${most}. Look at this list: ${list.map(num).join(", ")}. Decide which numbers are possible values of X.`,
      [
        choice(
          "Numbers in the list that are possible values of X",
          options[0],
          ...options.slice(1),
        ),
        ["Greatest number in the list that is a possible value of X", Math.max(...possible)],
        pick("Type of X", KINDS, KINDS[step === 0 ? 2 : step === 1 ? 0 : 1]),
      ],
      "Remove the numbers that are outside the limits. Then decide if X can have each value between the limits or only separate values.",
    );
  },
);

/** [group, counted variable, exact variable, second counted variable] */
const groups: [string, string, string, string][] = [
  ["deliveries", "the number of stops", "the exact travel time", "the exact number of parcels"],
  ["games", "the number of goals", "the playing time", "the number of players used"],
  [
    "families",
    "the number of pets",
    "the exact mass of the oldest pet",
    "the exact number of bicycles",
  ],
  [
    "bus trips",
    "the number of empty rows",
    "the distance traveled",
    "the exact number of passengers",
  ],
  ["pages", "the number of errors", "the exact mass of the page", "the number of words"],
  ["customers", "the number of returns", "the time in the store", "the number of coupons"],
  ["plants", "the number of flowers", "the exact height", "the exact number of leaves"],
];
/** [first value, three frequencies]. The three totals divide a power of 10. */
const frequencies: [number, number, number, number][] = [
  [1, 5, 12, 8],
  [0, 9, 7, 4],
  [1, 14, 16, 10],
  [0, 21, 18, 11],
  [2, 6, 10, 9],
  [1, 28, 32, 20],
  [0, 3, 11, 6],
  [1, 23, 16, 11],
  [2, 6, 22, 12],
  [0, 37, 45, 18],
  [1, 50, 45, 30],
  [0, 11, 8, 6],
  [1, 64, 86, 50],
  [0, 12, 44, 24],
  [2, 7, 29, 14],
];
/** [prizes, frequencies] */
const prizes: [number[], number[]][] = [
  [
    [0, 2, 5, 20],
    [410, 50, 30, 10],
  ],
  [
    [0, 1, 4, 10],
    [60, 25, 10, 5],
  ],
  [
    [1, 2, 5, 25],
    [120, 50, 20, 10],
  ],
  [
    [0, 5, 10, 50],
    [900, 60, 30, 10],
  ],
  [
    [0, 3, 6, 12],
    [25, 10, 3, 2],
  ],
  [
    [2, 4, 8, 40],
    [140, 80, 25, 5],
  ],
  [
    [0, 1, 5, 100],
    [350, 100, 45, 5],
  ],
  [
    [0, 2, 10, 30],
    [52, 18, 6, 4],
  ],
  [
    [1, 3, 7, 15],
    [48, 30, 16, 6],
  ],
  [
    [0, 10, 20, 60],
    [170, 16, 10, 4],
  ],
  [
    [0, 4, 9, 25],
    [30, 12, 5, 3],
  ],
  [
    [5, 6, 10, 80],
    [700, 200, 80, 20],
  ],
  [
    [0, 2, 3, 8],
    [9, 5, 4, 2],
  ],
  [
    [1, 5, 20, 50],
    [300, 150, 40, 10],
  ],
  [
    [0, 6, 15, 35],
    [88, 24, 8, 5],
  ],
];
/** [first value, four probabilities in hundredths] */
const distributions: [number, number[]][] = [
  [0, [12, 33, 40, 15]],
  [1, [25, 35, 22, 18]],
  [0, [41, 27, 19, 13]],
  [2, [8, 24, 38, 30]],
  [0, [5, 16, 28, 51]],
  [1, [36, 29, 21, 14]],
  [0, [22, 31, 26, 21]],
  [3, [17, 43, 32, 8]],
  [1, [9, 37, 34, 20]],
  [0, [48, 23, 11, 18]],
  [2, [14, 26, 45, 15]],
  [0, [30, 12, 42, 16]],
  [1, [19, 28, 6, 47]],
  [0, [7, 39, 44, 10]],
  [4, [24, 32, 27, 17]],
];
const TABLES = ["Table 1", "Table 2", "Table 3"];
const row = (start: number, hundredths: number[]) =>
  hundredths.map((p, k) => `P(${start + k}) = ${num(tidy(p / 100))}`).join(", ");
const mean = (values: number[], weights: number[]) =>
  tidy(values.reduce((t, v, k) => t + v * weights[k], 0) / weights.reduce((t, w) => t + w, 0));

const probabilityDistributions = rotate(
  (i) => {
    const [start, ...counts] = at(frequencies, i);
    const [group, counted, exact, other] = at(groups, i);
    const total = counts.reduce((t, c) => t + c, 0);
    const { text, type } = twoVariables(i, counted, exact, other);
    return q(
      `A study has ${total} past ${group}. It records ${counted} for each one. The value was ${start} for ${counts[0]} of them, ${start + 1} for ${counts[1]} and ${start + 2} for ${counts[2]}. Make the probability distribution of ${counted} from these data. Find the mean of the distribution. Give exact values. Fractions such as 3/25 are correct too. ${text} Classify the two variables.`,
      [
        ...counts.map((c, k): Field => [`P(${start + k})`, c / total]),
        ["Mean of the distribution", mean([start, start + 1, start + 2], counts)],
        pick("Types of variables A and B", TYPES, type),
      ],
      "Divide each frequency by the total. Check that the probabilities have a sum of 1. Then multiply each value by its probability and add.",
    );
  },
  (i) => {
    const [values, counts] = at(prizes, i);
    const total = counts.reduce((t, c) => t + c, 0);
    return q(
      `A box has ${total} tokens. ${values.map((v, k) => `${counts[k]} tokens have a prize of $${v}`).join(". ")}. A person takes one token at random. Make the probability distribution of the prize. Then find the expected prize. Give exact values. Fractions such as 3/25 are correct too.`,
      [
        ...values.map((v, k): Field => [`P($${v})`, counts[k] / total]),
        ["Expected prize, in dollars", mean(values, counts)],
      ],
      "Divide the number of tokens for each prize by the total. Then multiply each prize by its probability and add the products.",
    );
  },
  (i) => {
    const [start, ps] = at(distributions, i);
    const missing = (i * 3 + 1) % 4;
    const [, counted] = at(groups, i + 3);
    const from = 1 + (i % 2);
    const known = ps
      .map((p, k) => (k === missing ? "" : `P(${start + k}) = ${p / 100}`))
      .filter(Boolean)
      .join(", ");
    return q(
      `Random variable X is ${counted}. Its only possible values are ${start}, ${start + 1}, ${start + 2} and ${start + 3}. A probability distribution of X has ${known}. One probability is missing. Give exact decimals.`,
      [
        [`P(${start + missing})`, ps[missing] / 100],
        [
          `Probability that X is at least ${start + from}`,
          tidy(ps.slice(from).reduce((t, p) => t + p, 0) / 100),
        ],
        [
          "Expected value of X",
          mean(
            ps.map((_, k) => start + k),
            ps,
          ),
        ],
      ],
      "All probabilities of a distribution have a sum of 1. For the expected value, multiply each value by its probability and add.",
    );
  },
  (i) => {
    const [start, ps] = at(distributions, i + 7);
    const good = (i * 2) % 3;
    const change = 3 + ((i * 5) % 9);
    // One table has a wrong sum. One table has a sum of 1 but a negative probability.
    const wrongSum = ps.map((p, k) => (k === i % 4 ? p + change : p));
    const negative = [ps[0] + ps[1] + 4, ps[2], -4, ps[3]];
    const tables = [0, 1, 2].map((k) =>
      k === good ? ps : (k + 3 - good) % 3 === 1 ? wrongSum : negative,
    );
    const sumTable = (good + 1 + Math.floor(i / 2)) % 3;
    return q(
      `Three students make a table for random variable X. ${tables.map((t, k) => `${TABLES[k]}: ${row(start, t)}.`).join(" ")} Only one table is a probability distribution. Give exact decimals.`,
      [
        [
          `Sum of the numbers in ${TABLES[sumTable]}`,
          tidy(tables[sumTable].reduce((t, p) => t + p, 0) / 100),
        ],
        pick("Table that is a probability distribution", TABLES, TABLES[good]),
        [
          "Expected value of X for the correct table",
          mean(
            ps.map((_, k) => start + k),
            ps,
          ),
        ],
      ],
      "Test two conditions for each table. Each probability must be from 0 to 1. The sum must be 1.",
    );
  },
);

// ---------- estimates from samples ----------

const LEVELS = [95, 90, 99];
const CRITICAL: Record<number, number> = { 90: 1.645, 95: 1.96, 99: 2.576 };
const CALCULATOR: Record<number, number> = { 90: 1.644854, 95: 1.959964, 99: 2.575829 };
const LEVEL_NOTE = "Use z = 1.645 for 90%, z = 1.960 for 95% and z = 2.576 for 99% confidence.";
const meanError = (level: number, sd: number, n: number) => (CRITICAL[level] * sd) / Math.sqrt(n);
/** True if each usual order of rounding gives the same margin to the nearest hundredth. */
const steadyMean = (level: number, sd: number, n: number) => {
  const e = meanError(level, sd, n);
  return (
    clear(e, 2) &&
    clear(sd / Math.sqrt(n), 3) &&
    [
      (CALCULATOR[level] * sd) / Math.sqrt(n),
      CRITICAL[level] * round(sd / Math.sqrt(n), 3),
      CRITICAL[level] * round(sd / Math.sqrt(n), 2 + (sd < 5 ? 1 : 0)),
    ].every((x) => round(x, 2) === round(e, 2))
  );
};
/** [people or things, quantity, unit, mean, standard deviation] */
const surveys: [string, string, string, number, number][] = [
  ["athletes", "practice time in a week", "hours", 10.25, 2.3],
  ["passengers", "rating of a flight", "points", 5.5, 1.5],
  ["students", "screen time in a week", "hours", 8.6, 2.6],
  ["packages", "mass", "kg", 5.4, 2.1],
  ["workers", "travel time", "minutes", 26.8, 9.5],
  ["batteries", "operation time", "hours", 14.6, 1.7],
  ["oranges", "mass", "g", 152, 11],
  ["adults", "sleep time in a night", "hours", 7.1, 1.3],
  ["winter nights", "temperature", "°C", -4.2, 3.1],
  ["drivers", "reaction time", "milliseconds", 284, 36],
  ["club members", "time on chess in a week", "hours", 4.6, 1.2],
  ["households", "cost of water in a month", "dollars", 47.3, 14.8],
  ["phone calls", "length", "minutes", 6.45, 3.2],
];
const EFFECTS = [
  "It is divided by 2",
  "It is divided by 3",
  "It is divided by 4",
  "It is divided by 9",
  "It is divided by 16",
];
const SAMPLES = ["Sample A", "Sample B", "Sample C"];
const surveyText = (n: number, [who, what, unit, m, sd]: (typeof surveys)[number]) =>
  `A random sample has ${n} ${who}. The mean ${what} is ${num(m)} ${unit}. The standard deviation is ${sd} ${unit}.`;

const marginOfError = rotate(
  (i) => {
    const survey = at(surveys, i);
    const level = at(LEVELS, i);
    const n = settle(45 + ((i * 83) % 610), (k) => steadyMean(level, survey[4], k));
    return q(
      `${surveyText(n, survey)} Find the maximum error of the estimate of the population mean for ${level}% confidence. ${LEVEL_NOTE}`,
      [
        [
          `Standard error (${survey[2]}), to the nearest thousandth`,
          round(survey[4] / Math.sqrt(n), 3),
        ],
        [
          `Maximum error (${survey[2]}), to the nearest hundredth`,
          round(meanError(level, survey[4], n), 2),
        ],
      ],
      "Divide the standard deviation by the square root of the sample size. Then multiply by the z-value for the confidence level.",
    );
  },
  (i) => {
    const survey = at(surveys, i + 4);
    const [low, high] = [
      [90, 95],
      [95, 99],
      [90, 99],
    ][i % 3];
    const n = settle(
      52 + ((i * 67) % 480),
      (k) => steadyMean(low, survey[4], k) && steadyMean(high, survey[4], k),
    );
    const [first, second] = i % 2 ? [high, low] : [low, high];
    return q(
      `${surveyText(n, survey)} Find the maximum error of the estimate of the population mean for two confidence levels. ${LEVEL_NOTE}`,
      [first, second].map((level): Field => [
        `Maximum error for ${level}% confidence (${survey[2]}), to the nearest hundredth`,
        round(meanError(level, survey[4], n), 2),
      ]),
      "The sample size and the standard deviation do not change. Only the z-value changes with the confidence level.",
    );
  },
  (i) => {
    const survey = at(surveys, i + 8);
    const level = at(LEVELS, i + 1);
    const factor = 2 + (i % 3);
    const n = settle(
      36 + ((i * 41) % 190),
      (k) => steadyMean(level, survey[4], k) && steadyMean(level, survey[4], k * factor ** 2),
    );
    const big = n * factor ** 2;
    return q(
      `${surveyText(n, survey)} A second random sample has ${big} ${survey[0]} and the same standard deviation. Find the maximum error of the estimate of the population mean for each sample. Use ${level}% confidence. ${LEVEL_NOTE} Then find the exact effect of the larger sample.`,
      [
        [
          `Maximum error for n = ${n} (${survey[2]}), to the nearest hundredth`,
          round(meanError(level, survey[4], n), 2),
        ],
        [
          `Maximum error for n = ${big} (${survey[2]}), to the nearest hundredth`,
          round(meanError(level, survey[4], big), 2),
        ],
        pick("Effect on the maximum error before rounding", EFFECTS, EFFECTS[factor - 2]),
      ],
      "Compare the square roots of the two sample sizes. The sample size is in the denominator of the formula.",
    );
  },
  (i) => {
    const level = at(LEVELS, i + 2);
    const base = 3 + ((i * 7) % 11);
    const sds = [base, base + 2.5, base + 5].map((s, k) => tidy(s + 0.3 * ((i + k) % 3)));
    const order = [0, 1, 2].map((k) => (k + i) % 3);
    const rows = order.map((k, j) => {
      const sd = sds[k];
      const start = Math.round((40 + ((i * 31) % 90)) * [1, 1.9, 2.4][(k + (i % 2)) % 3]);
      return { sd, n: settle(start + j, (m) => steadyMean(level, sd, m)) };
    });
    const errors = rows.map(({ sd, n }) => round(meanError(level, sd, n), 2));
    return q(
      `Three random samples measure the time of a task in minutes. ${rows.map(({ sd, n }, k) => `${SAMPLES[k]}: n = ${n}, s = ${sd}.`).join(" ")} Use ${level}% confidence and E = zs/√n. ${LEVEL_NOTE} Find the maximum error of the estimate of the population mean for each sample.`,
      [
        ...errors.map((e, k): Field => [
          `Maximum error for sample ${LETTERS[k]} (minutes), to the nearest hundredth`,
          e,
        ]),
        pick(
          "Sample with the most precise estimate",
          SAMPLES,
          SAMPLES[errors.indexOf(Math.min(...errors))],
        ),
      ],
      "Use the formula one time for each sample. The most precise estimate has the smallest maximum error.",
    );
  },
);

const REVIEWS = [
  "Correct",
  "Wrong. It describes the individual values",
  "Wrong. It describes the sample mean",
  "Wrong. It says that the result is certain",
];
const CLAIMS = ["Inside the interval", "Above the interval", "Below the interval"];
const TWO_CLAIMS = [
  "It is in the two intervals",
  "It is only in the 99% interval",
  "It is in no interval",
];
const meanInterval = rotate(
  (i) => {
    const survey = at(surveys, i + 1);
    const [, , unit, m, sd] = survey;
    const level = at([99, 95, 90], i);
    const n = settle(64 + ((i * 59) % 640), (k) => steadyMean(level, sd, k));
    const e = round(meanError(level, sd, n), 2);
    const [low, high] = [round(m - e, 2), round(m + e, 2)];
    const claim = round(m + at([0.5, 1.7, -1.6, -0.6, -2.1, 1.4], i) * e, 2);
    return q(
      `${surveyText(n, survey)} Estimate the population mean with ${level}% confidence. Round the maximum error and the bounds to the nearest hundredth. A report says that the population mean is ${num(claim)} ${unit}. Compare this number with your interval.`,
      [
        [`Positive z-value for ${level}% confidence, to three decimal places`, CRITICAL[level]],
        [`Maximum error (${unit})`, e],
        [`Lower bound (${unit})`, low],
        [`Upper bound (${unit})`, high],
        pick("Number in the report", CLAIMS, CLAIMS[claim > high ? 1 : claim < low ? 2 : 0]),
      ],
      "Find the z-value for the confidence level. Use it to find the maximum error. The interval has the sample mean in the middle.",
    );
  },
  (i) => {
    const survey = at(surveys, i + 6);
    const [who, , unit, m, sd] = survey;
    const level = at([95, 90, 99, 95], i);
    const n = settle(58 + ((i * 97) % 530), (k) => steadyMean(level, sd, k));
    const e = round(meanError(level, sd, n), 2);
    const statement = [
      `I am ${level}% confident that the population mean is in this interval.`,
      `${level}% of all ${who} have a value in this interval.`,
      `I am ${level}% confident that the mean of this sample is in this interval.`,
      `The population mean must be in this interval.`,
    ];
    const kind = (i + Math.floor(i / 4)) % 4;
    return q(
      `${surveyText(n, survey)} Find the ${level}% confidence interval for the population mean. Round the maximum error and the bounds to the nearest hundredth. A reporter writes about your interval: “${statement[kind]}” Is this statement correct?`,
      [
        [`Lower bound (${unit})`, round(m - e, 2)],
        [`Upper bound (${unit})`, round(m + e, 2)],
        pick("The statement of the reporter", REVIEWS, REVIEWS[kind]),
      ],
      "Find the maximum error first. Subtract it from the sample mean and add it to the sample mean. For the statement, ask which unknown number the interval estimates.",
    );
  },
  (i) => {
    const survey = at(surveys, i + 11);
    const [, , unit, m, sd] = survey;
    const other = i % 2 ? 90 : 95;
    const n = settle(
      70 + ((i * 73) % 420),
      (k) => steadyMean(other, sd, k) && steadyMean(99, sd, k),
    );
    const [small, large] = [other, 99].map((level) => round(meanError(level, sd, n), 2));
    const middle = (small + large) / 2;
    const side = i % 4 < 2 ? 1 : -1;
    const claim = round(m + side * [small * 0.6, middle, large * 1.4][i % 3], i % 3 === 1 ? 3 : 2);
    return q(
      `${surveyText(n, survey)} Estimate the population mean with ${other}% confidence and with 99% confidence. Round each maximum error and each bound to the nearest hundredth. A newspaper says that the population mean is ${num(claim)} ${unit}.`,
      [
        [`Lower bound for ${other}% confidence (${unit})`, round(m - small, 2)],
        [`Upper bound for ${other}% confidence (${unit})`, round(m + small, 2)],
        [`Lower bound for 99% confidence (${unit})`, round(m - large, 2)],
        [`Upper bound for 99% confidence (${unit})`, round(m + large, 2)],
        pick("Number in the newspaper", TWO_CLAIMS, TWO_CLAIMS[i % 3]),
      ],
      "Each confidence level has its own z-value and its own maximum error. The sample mean is in the middle of the two intervals.",
    );
  },
);

const proportionError = (level: number, p: number, n: number) =>
  CRITICAL[level] * Math.sqrt((p * (1 - p)) / n);
/** True if each usual order of rounding gives the same margin and the same bounds. */
const steadyProportion = (level: number, x: number, n: number) => {
  const p = x / n;
  const e = proportionError(level, p, n);
  const [p3, e3] = [round(p, 3), round(e, 3)];
  return (
    clear(p, 3) &&
    clear(e, 3) &&
    clear(p - e, 3) &&
    clear(p + e, 3) &&
    round(p - e, 3) === round(p3 - e3, 3) &&
    round(p + e, 3) === round(p3 + e3, 3) &&
    round((CALCULATOR[level] / CRITICAL[level]) * e, 3) === e3 &&
    round(proportionError(level, p3, n), 3) === e3
  );
};
const proportionSample = (level: number, n0: number, p: number) => {
  const n = settle(n0, (k) => steadyProportion(level, Math.round(p * k), k));
  const x = Math.round(p * n);
  const e = round(proportionError(level, x / n, n), 3);
  const share = round(x / n, 3);
  return { x, n, share, e, low: round(share - e, 3), high: round(share + e, 3) };
};
const subjects = [
  "students who ride the bus",
  "voters who support a new park",
  "shoppers who bring a bag",
  "phones that pass a test",
  "passengers who are satisfied",
  "seeds that grow",
  "adults who play an instrument",
  "residents who own a pet",
  "workers who walk to work",
  "visitors who buy a ticket online",
  "families that recycle",
];
const LARGE_COUNT = "The large-count condition needs at least 5 successes and at least 5 failures.";
const PROPORTION_NOTE = `Use E = z√(p̂q̂/n). ${LEVEL_NOTE} Use decimals. Round the proportion, the maximum error and the bounds to the nearest thousandth.`;
const MAJORITY = [
  "The interval supports it. All its values are greater than 0.5",
  "The interval does not decide it. The interval contains 0.5",
  "The interval is against it. All its values are less than 0.5",
];
const proportionInterval = rotate(
  (i) => {
    const level = at(LEVELS, i);
    const s = proportionSample(level, 80 + ((i * 47) % 390), 0.12 + ((i * 17) % 75) / 100);
    return q(
      `In a random sample, ${s.x} of ${s.n} are ${at(subjects, i)}. ${LARGE_COUNT} Check this condition. Then estimate the population proportion with ${level}% confidence. ${PROPORTION_NOTE}`,
      [
        ["Number of failures", s.n - s.x],
        ["Sample proportion p̂", s.share],
        ["Maximum error", s.e],
        ["Lower bound", s.low],
        ["Upper bound", s.high],
      ],
      "A member that is not in the group is a failure. Find p̂ and q̂ = 1 − p̂ before you use the formula.",
    );
  },
  (i) => {
    const level = at(LEVELS, i + 1);
    const s = proportionSample(level, 110 + ((i * 61) % 320), 0.15 + ((i * 29) % 70) / 100);
    const few = 1 + (i % 4);
    const [n1, n2] = [60 + ((i * 13) % 90), 45 + ((i * 19) % 110)];
    const good = (i * 2 + 1) % 3;
    const bad = [`${few} of ${n1}`, `${n2 - 1 - ((i + 2) % 4)} of ${n2}`];
    const texts = [0, 1, 2].map((k) => (k === good ? `${s.x} of ${s.n}` : (bad.shift() ?? "")));
    return q(
      `Three random samples count the ${at(subjects, i + 4)}. ${texts.map((t, k) => `${SAMPLES[k]}: ${t}.`).join(" ")} ${LARGE_COUNT} Only one sample meets it. Use that sample. Estimate the population proportion with ${level}% confidence. ${PROPORTION_NOTE}`,
      [
        pick("Sample that meets the condition", SAMPLES, SAMPLES[good]),
        ["Sample proportion p̂", s.share],
        ["Maximum error", s.e],
        ["Lower bound", s.low],
        ["Upper bound", s.high],
      ],
      "Find the number of successes and the number of failures for each sample. Then use p̂ and q̂ = 1 − p̂.",
    );
  },
  (i) => {
    const level = at(LEVELS, i + 2);
    const kind = i % 3;
    const p = [0.61, 0.52, 0.38][kind] + ((i * 3) % 7) / 100 - (kind === 1 ? 0.04 : 0);
    const n0 = 250 + ((i * 43) % 280);
    const s = proportionSample(level, kind === 1 ? n0 : n0 + 300, p);
    return q(
      `A random sample of ${s.n} people counts the ${at(["voters who support a new school", "residents who want a later bus", "adults who read a newspaper"], Math.floor(i / 3))}. The count is ${s.x}. Estimate the population proportion with ${level}% confidence. ${PROPORTION_NOTE} A headline says: “More than half of the population.” Use your interval to examine the headline.`,
      [
        ["Sample proportion p̂", s.share],
        ["Maximum error", s.e],
        ["Lower bound", s.low],
        ["Upper bound", s.high],
        pick(
          "Conclusion about the headline",
          MAJORITY,
          MAJORITY[s.low > 0.5 ? 0 : s.high < 0.5 ? 2 : 1],
        ),
      ],
      "Find the interval first. Then find the position of 0.5. It can be below, in or above the interval.",
    );
  },
);

const COUNT_RESULTS = [
  "The two checks pass",
  "Only the whole-number check passes",
  "Only the large-count check passes",
  "The two checks fail",
];
const LARGE_MIDDLES = [44, 62.5, 35, 71, 48, 56, 27.5, 83, 39, 65, 52.5, 74];
const SMALL_MIDDLES = [90, 87.5, 8, 94, 92.5, 12, 96, 95, 15, 6, 88];
const MARGINS = [2.5, 3, 4, 2, 3.5];
const verdict = (middle: number, n: number) => {
  const yes = (middle * n) / 100;
  const whole = Math.abs(yes - Math.round(yes)) < 1e-9;
  return (whole ? 0 : 2) + (Math.min(yes, n - yes) >= 5 - 1e-9 ? 0 : 1);
};
const reportTask = (style: 0 | 1 | 2 | 3) => (i: number) => {
  const result = (i + style) % 4;
  const small = result % 2 === 1;
  const middle = at(small ? SMALL_MIDDLES : LARGE_MIDDLES, i + 3 * style);
  const n = settle(
    small ? 7 + ((i * 7) % 11) : 40 + ((i * 13 + style * 9) % 60),
    (k) => verdict(middle, k) === result,
  );
  const margin = at(MARGINS, i + style);
  const [low, high] = [middle - margin, middle + margin];
  const yes = tidy((middle * n) / 100);
  const subject = at(subjects, i + 2 * style);
  const [text, first]: [string, Field[]] = [
    [
      `A report gives a confidence interval for the proportion of ${subject}. The interval is from ${low}% to ${high}%.`,
      [
        ["Midpoint of the interval (%)", middle],
        ["Margin of error (percentage points)", margin],
      ],
    ],
    [
      `A report says that the proportion of ${subject} is between ${tidy(low / 100)} and ${tidy(high / 100)}. The two numbers are the bounds of a confidence interval.`,
      [
        ["Midpoint of the interval (decimal)", tidy(middle / 100)],
        ["Margin of error (decimal)", tidy(margin / 100)],
      ],
    ],
    [
      `A report gives the proportion of ${subject} as ${middle}% ± ${margin} percentage points.`,
      [
        ["Lower bound of the interval (%)", low],
        ["Upper bound of the interval (%)", high],
      ],
    ],
    [
      `A group writes about the ${subject}. It says: “The proportion is ${high}%, but it can be as low as ${low}%.” The group gives the upper bound of its confidence interval as the result.`,
      [
        ["Sample proportion that the group must report (%)", middle],
        ["Margin of error (percentage points)", margin],
      ],
    ],
  ][style] as [string, Field[]];
  return q(
    `${text} The sample size is ${n}. The bounds are exact. The sample proportion is the midpoint. A member of this group is a success. Find the numbers of successes and failures that the report implies. Then do two checks. Whole-number check: the two counts are whole numbers. Large-count check: each count is at least 5.`,
    [
      ...first,
      ["Implied number of successes (exact decimal)", yes],
      ["Implied number of failures (exact decimal)", tidy(n - yes)],
      pick("Result of the two checks", COUNT_RESULTS, COUNT_RESULTS[result]),
    ],
    "Find the number that is halfway between the two bounds. Multiply the sample size by this proportion to get the number of successes.",
  );
};
const impliedCounts = rotate(reportTask(0), reportTask(1), reportTask(2), reportTask(3));

// ---------- angles in standard position ----------

const DIRECTIONS = ["Clockwise", "Counterclockwise"];
const PLACES = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV", "On an axis"];
const firstTurn = (d: number) => ((d % 360) + 360) % 360;
const place = (d: number) => PLACES[d % 90 === 0 ? 4 : Math.floor(firstTurn(d) / 90)];
/** Angles of more than one turn. Each fifth angle ends on an axis. No angle is a multiple of 360°. */
const longTurn = (k: number) =>
  (k % 2 ? 1 : -1) *
  (k % 5 === 4
    ? [450, 630, 900, 540, 810, 990][Math.floor(k / 5) % 6]
    : 365 + ((k * 97) % 143) * 5 + (k % 3) * 2);
const turnFields = (d: number): Field[] => [
  pick("Direction of the rotation", DIRECTIONS, DIRECTIONS[d > 0 ? 1 : 0]),
  ["Number of complete turns", Math.floor(Math.abs(d) / 360)],
  ["Rotation after the complete turns, in degrees (no sign)", Math.abs(d) % 360],
];
const DRAWING = {
  kind: "angle" as const,
  points: [],
  description: "The directed rotation that you enter. It starts at the positive x-axis.",
};
const DRAW_NOTE = "The drawing follows your first three answers.";
const RAYS = [
  "They are the same ray, so the angles are coterminal",
  "They are opposite rays on one line",
  "They are perpendicular rays",
];
const standardPosition = rotate(
  (i) => {
    const d = longTurn(i + 1);
    const wanted = [-360, 0, 360, -720][(i * 3 + (d > 0 ? 0 : 1)) % 4];
    // The answer must be different from the given angle.
    const from = wanted + firstTurn(d) === d ? 0 : wanted;
    return q(
      `Draw ${num(d)}° in standard position. ${DRAW_NOTE} Then find the location of the terminal side. Find the coterminal angle that is greater than ${num(from)}° and less than ${num(from + 360)}°.`,
      [
        ...turnFields(d),
        pick("Location of the terminal side", PLACES, place(d)),
        ["Coterminal angle in the given interval, in degrees", firstTurn(d) + from],
      ],
      "The sign gives the direction. Remove complete turns of 360° to find the last part of the rotation. Coterminal angles are different by complete turns.",
      DRAWING,
    );
  },
  (i) => {
    const d = longTurn(7 * i + 28);
    return q(
      `Draw ${num(d)}° in standard position. ${DRAW_NOTE} Then find two angles that are coterminal with ${num(d)}°.`,
      [
        ...turnFields(d),
        ["Smallest positive coterminal angle, in degrees", firstTurn(d)],
        ["Negative coterminal angle that is nearest to 0°, in degrees", firstTurn(d) - 360],
      ],
      "Start at the positive x-axis. Turn in the direction of the sign. To get a coterminal angle, add or subtract 360° again and again.",
      DRAWING,
    );
  },
  (i) => {
    const turns = 1 + (i % 3);
    const rest = 20 + ((i * 113) % 335);
    const sign = i % 2 ? 1 : -1;
    const d = sign * (360 * turns + rest);
    return q(
      `A ray starts on the positive x-axis. It makes ${turns} complete ${turns === 1 ? "turn" : "turns"} ${sign > 0 ? "counterclockwise" : "clockwise"}. Then it turns ${rest}° more in the same direction and stops. Find the measure of the angle in standard position. Then find two coterminal angles.`,
      [
        ["Measure of the angle, in degrees", d],
        pick("Location of the terminal side", PLACES, place(d)),
        ["Smallest positive coterminal angle, in degrees", firstTurn(d)],
        ["Negative coterminal angle that is nearest to 0°, in degrees", firstTurn(d) - 360],
      ],
      "One complete turn is 360°. The direction gives the sign of the measure. Then remove complete turns to find the terminal side.",
    );
  },
  (i) => {
    const a = longTurn(2 * i + 61);
    const kind = i % 3;
    const step = [
      360 * (2 + (i % 2)),
      180 + 360 * (1 + (i % 3)),
      90 + 360 * (i % 4) + 180 * (i % 2),
    ][kind];
    const b = a - Math.sign(a) * (Math.abs(a) > step ? step : step + 360);
    return q(
      `Two angles are in standard position. Their measures are ${num(a)}° and ${num(b)}°. For each one, find the coterminal angle that is at least 0° and less than 360°. Then compare the two terminal sides.`,
      [
        [`Coterminal angle for ${num(a)}°, in degrees`, firstTurn(a)],
        [`Coterminal angle for ${num(b)}°, in degrees`, firstTurn(b)],
        pick("Position of the two terminal sides", RAYS, RAYS[kind]),
      ],
      "Add or subtract 360° until each angle is in the first turn. Then sketch the two terminal sides.",
    );
  },
);

// ---------- trigonometric functions of acute angles ----------

type Ratio = "sin" | "cos" | "tan" | "csc" | "sec" | "cot";
/** The two sides in each ratio: 0 is opposite, 1 is adjacent and 2 is the hypotenuse. */
const SIDES: Record<Ratio, [number, number]> = {
  sin: [0, 2],
  cos: [1, 2],
  tan: [0, 1],
  csc: [2, 0],
  sec: [2, 1],
  cot: [1, 0],
};
const RATIOS: Ratio[] = ["sin", "sec", "tan", "csc", "cos", "cot"];
const SIDE_NAMES = ["side opposite angle A", "side adjacent to angle A", "hypotenuse"];
const TRIPLES = [
  [3, 4, 5],
  [12, 5, 13],
  [8, 15, 17],
  [24, 7, 25],
  [20, 21, 29],
  [40, 9, 41],
  [12, 35, 37],
  [60, 11, 61],
  [28, 45, 53],
  [56, 33, 65],
  [16, 63, 65],
  [55, 48, 73],
  [13, 84, 85],
  [77, 36, 85],
  [39, 80, 89],
];
const EXACT_NOTE = "Give exact values. You can enter a fraction such as 3/4.";
/** The square root of n as a√b with the smallest b. */
const simplest = (n: number): [number, number] => {
  let a = Math.floor(Math.sqrt(n));
  while (n % (a * a)) a--;
  return [a, n / (a * a)];
};
/** [a, b] for each side a√b. The side at position `missing` comes from the Pythagorean Theorem. */
const triangle = (missing: number, p: number, r: number): [number, number][] => {
  const known: [number, number][] = [
    [p, 1],
    [r, 1],
  ];
  const last = simplest(missing === 2 ? p * p + r * r : r * r - p * p);
  known.splice(missing, 0, last);
  return known;
};
/** A field for one ratio. An irrational value is k√b with a rational denominator. */
const ratioField = (sides: [number, number][], f: Ratio): Field => {
  const [[a, b], [c, d]] = SIDES[f].map((s) => sides[s]);
  if (b === d) return [`${f} A`, a / c];
  return [`${f} A = k√b. Value of k`, d > 1 ? a / (c * d) : a / c];
};
/** [position of the missing side, first known side, second known side] */
const radicalSides: [number, number, number][] = [
  [0, 9, 13],
  [2, 4, 8],
  [1, 5, 11],
  [2, 3, 6],
  [0, 5, 9],
  [1, 2, 12],
  [2, 1, 5],
  [0, 7, 11],
  [1, 4, 10],
  [2, 2, 3],
  [0, 4, 7],
  [1, 3, 9],
  [2, 6, 10],
  [0, 8, 12],
  [1, 6, 14],
];
const given: [Ratio, number, number][] = [
  ["cos", 7, 13],
  ["sin", 5, 7],
  ["tan", 4, 7],
  ["sec", 9, 4],
  ["csc", 8, 3],
  ["cot", 5, 2],
  ["sin", 3, 8],
  ["cos", 2, 9],
  ["tan", 5, 3],
  ["csc", 7, 5],
  ["sec", 6, 5],
  ["cot", 3, 7],
  ["cos", 3, 10],
  ["sin", 7, 9],
  ["tan", 8, 5],
];
const ROOT_NOTE =
  "Write the missing side as a√b in simplest form. Write an irrational value as k√b with the same b and no radical in a denominator.";
const others = (skip: (f: Ratio) => boolean, i: number, count: number) => {
  const left = RATIOS.filter((f) => !skip(f));
  return Array.from({ length: count }, (_, k) => left[(i + k) % left.length]);
};
const acuteRatios = rotate(
  (i) => {
    const scale = 2 + (i % 2);
    const sides = at(TRIPLES, i).map((s) => s * scale);
    const missing = (i + Math.floor(i / 3)) % 3;
    const known = [0, 1, 2].filter((s) => s !== missing);
    const direct = (f: Ratio) => !SIDES[f].includes(missing);
    return q(
      `In a right triangle, angle A is acute. The ${SIDE_NAMES[known[0]]} is ${sides[known[0]]} units. The ${SIDE_NAMES[known[1]]} is ${sides[known[1]]} units. Find the missing side and the trigonometric values. ${EXACT_NOTE}`,
      [
        [`Length of the ${SIDE_NAMES[missing]} (units)`, sides[missing]],
        ...others(direct, i, 4).map((f): Field => {
          const [t, b] = SIDES[f];
          return [`${f} A`, sides[t] / sides[b]];
        }),
      ],
      "Sketch the triangle. Put angle A and the two known sides on it. Use the Pythagorean Theorem to find the missing side.",
    );
  },
  (i) => {
    const sides = at(TRIPLES, i + 4);
    const f = at(RATIOS, i);
    const [t, b] = SIDES[f];
    const missing = 3 - t - b;
    const known = i % 2 ? t : b;
    return q(
      `In a right triangle, angle A is acute and ${f} A = ${sides[t]}/${sides[b]}. The ${SIDE_NAMES[known]} is ${sides[known]} units. Find the ${SIDE_NAMES[missing]} and the other trigonometric values. ${EXACT_NOTE}`,
      [
        [`Length of the ${SIDE_NAMES[missing]} (units)`, sides[missing]],
        ...others((g) => g === f, i + 1, 4).map((g): Field => {
          const [m, n] = SIDES[g];
          return [`${g} A`, sides[m] / sides[n]];
        }),
      ],
      "Decide which two sides the given ratio compares. Sketch the triangle with these sides. Then find the third side.",
    );
  },
  (i) => {
    const [missing, p, r] = at(radicalSides, i);
    const sides = triangle(missing, p, r);
    const known = [0, 1, 2].filter((s) => s !== missing);
    return q(
      `In a right triangle, angle A is acute. The ${SIDE_NAMES[known[0]]} is ${p} units. The ${SIDE_NAMES[known[1]]} is ${r} units. Find the ${SIDE_NAMES[missing]} and the trigonometric values. ${ROOT_NOTE} ${EXACT_NOTE}`,
      [
        ["Missing side a√b. Value of a", sides[missing][0]],
        ["Missing side a√b. Value of b", sides[missing][1]],
        ...others(() => false, i, 3).map((f) => ratioField(sides, f)),
      ],
      "Use the Pythagorean Theorem to find the square of the missing side. Take out the largest square factor. Then write each ratio and remove radicals from the denominators.",
    );
  },
  (i) => {
    const [f, top, bottom] = at(given, i);
    const [t, b] = SIDES[f];
    const missing = 3 - t - b;
    const [p, r] = t < b ? [top, bottom] : [bottom, top];
    const sides = triangle(missing, p, r);
    return q(
      `Angle A is an acute angle of a right triangle and ${f} A = ${top}/${bottom}. Use a triangle with sides ${top} and ${bottom} for this ratio. Find the third side and the other trigonometric values. ${ROOT_NOTE} ${EXACT_NOTE}`,
      [
        ["Third side a√b. Value of a", sides[missing][0]],
        ["Third side a√b. Value of b", sides[missing][1]],
        ...others((g) => g === f, i + 2, 3).map((g) => ratioField(sides, g)),
      ],
      "Decide which two sides the given ratio compares. Put the two numbers on a sketch. Then use the Pythagorean Theorem.",
    );
  },
);

// ---------- the unit circle ----------

const SIGNS = [
  [1, -1],
  [-1, 1],
  [-1, -1],
  [1, 1],
];
const COORDINATES = ["0", "1", "−1", "1/2", "−1/2", "√2/2", "−√2/2", "√3/2", "−√3/2"];
const SLOPES = ["0", "1", "−1", "√3", "−√3", "√3/3", "−√3/3", "Undefined"];
const RECIPROCALS = ["1", "−1", "2", "−2", "√2", "−√2", "2√3/3", "−2√3/3", "Undefined"];
const NUMBERS: Record<string, number> = {
  "0": 0,
  "1": 1,
  "2": 2,
  "1/2": 0.5,
  "√2": Math.SQRT2,
  "√3": Math.sqrt(3),
  "√2/2": Math.SQRT1_2,
  "√3/2": Math.sqrt(3) / 2,
  "√3/3": Math.sqrt(3) / 3,
  "2√3/3": 2 / Math.sqrt(3),
};
const exactText = (x: number, options: string[]) =>
  options.find((text) => {
    const n = NUMBERS[text.replace("−", "")];
    return n !== undefined && Math.abs((text.startsWith("−") ? -n : n) - x) < 1e-9;
  }) ?? "Undefined";
const circleValue = (f: Ratio, x: number, y: number) => {
  const [top, bottom] = SIDES[f].map((s) => [y, x, 1][s]);
  return Math.abs(bottom) < 1e-9 ? Infinity : top / bottom;
};
/** Special angles in twelfths of π. */
const SPECIAL = [10, 16, 3, 22, 6, 8, 15, 2, 18, 20, 9, 4, 14, 21, 12];
const DERIVED: Ratio[] = ["tan", "csc", "sec", "cot"];
const specialAngle = (t: number, text: string, i: number) => {
  const [x, y] = [Math.cos((t * Math.PI) / 12), Math.sin((t * Math.PI) / 12)];
  const asked = [0, 1, 2].map((k) => DERIVED[(i + k) % 4]);
  return q(
    `Let θ = ${text} in standard position. Its terminal side meets the unit circle at P(x, y). Find P and the exact trigonometric values.`,
    [
      pick("x-coordinate of P", COORDINATES, exactText(x, COORDINATES)),
      pick("y-coordinate of P", COORDINATES, exactText(y, COORDINATES)),
      ...asked.map((f) => {
        const options = f === "tan" || f === "cot" ? SLOPES : RECIPROCALS;
        return pick(`${f} θ`, options, exactText(circleValue(f, x, y), options));
      }),
    ],
    "Find the quadrant or axis of the terminal side. Find the reference angle and the signs of x and y. A ratio with a zero denominator has no value.",
  );
};
/** [p, q, r] for a unit circle point with coordinates p/r and √q/r. */
const radicalPoints: [number, number, number][] = [
  [2, 5, 3],
  [3, 7, 4],
  [1, 15, 4],
  [2, 21, 5],
  [1, 35, 6],
  [5, 11, 6],
  [4, 33, 7],
  [3, 55, 8],
  [5, 39, 8],
  [7, 15, 8],
  [6, 13, 7],
  [8, 17, 9],
  [4, 65, 9],
  [3, 91, 10],
  [7, 51, 10],
];
const unitCircle = rotate(
  (i) => {
    const [y0, x0, h] = at(TRIPLES, i);
    const [sx, sy] = at(SIGNS, i);
    const [x, y] = [(sx * x0) / h, (sy * y0) / h];
    return q(
      `The terminal side of θ in standard position meets the unit circle at P(${ratio(sx * x0, h)}, ${ratio(sy * y0, h)}). Find the trigonometric values. ${EXACT_NOTE}`,
      others((f) => f === (i % 2 ? "sin" : "cos"), i, 5).map((f): Field => [
        `${f} θ`,
        circleValue(f, x, y),
      ]),
      "On the unit circle, one coordinate is the cosine and the other coordinate is the sine. Write each other function with these two values.",
    );
  },
  (i) => specialAngle(at(SPECIAL, i), angle(at(SPECIAL, i), 12), i),
  (i) => {
    const [p, root, h] = at(radicalPoints, i);
    const [sx, sy] = at(SIGNS, i + 1);
    const rootFirst = i % 2 === 0;
    const rational = (positive: number) => `${positive < 0 ? "−" : ""}${p}/${h}`;
    const radical = (positive: number) => `${positive < 0 ? "−" : ""}√${root}/${h}`;
    const [xText, yText] = rootFirst ? [radical(sx), rational(sy)] : [rational(sx), radical(sy)];
    const [x, y] = rootFirst
      ? [(sx * Math.sqrt(root)) / h, (sy * p) / h]
      : [(sx * p) / h, (sy * Math.sqrt(root)) / h];
    return q(
      `The terminal side of θ in standard position meets the unit circle at P(${xText}, ${yText}). Find the trigonometric values. Write an irrational value as k√${root}. ${EXACT_NOTE}`,
      DERIVED.map((f): Field => {
        const value = circleValue(f, x, y);
        const plain = f === (rootFirst ? "csc" : "sec");
        // Each other value has exactly one √ in it, so k is the value divided by √.
        return plain
          ? [`${f} θ`, value]
          : [`${f} θ = k√${root}. Value of k`, value / Math.sqrt(root)];
      }),
      "Name the coordinate that is sin θ and the coordinate that is cos θ. Write each function as a quotient. Then remove the radical from the denominator.",
    );
  },
  (i) => {
    const t = at(SPECIAL, i + 5);
    // The function that the radian question does not ask is always in this question.
    return specialAngle(t, `${t * 15}°`, i + 5 + 2);
  },
);

// ---------- distance models ----------

const DOMAINS = ["0° < x < 90°", "0° < x ≤ 90°", "0° ≤ x < 90°", "−90° < x < 90°", "0° < x < 180°"];
const LEAST = ["At x = 0°", "At x = 90°", "At x = 45°", "There is no least distance"];
type Scene = {
  text: (h: number) => string;
  unit: string;
  f: "csc" | "sec" | "cot";
  domain: number;
  /** Index in LEAST. */
  least: number;
  heights: number[];
  angles: number[];
};
const scenes: Scene[] = [
  {
    text: (h) =>
      `A drone flies at a constant height of ${h} m toward a sensor on level ground. It stops directly above the sensor. Let x be the angle of elevation from the sensor to the drone. Let d be the straight distance from the sensor to the drone.`,
    unit: "m",
    f: "csc",
    domain: 1,
    least: 1,
    heights: [60, 85, 140, 72, 95, 110],
    angles: [25, 70],
  },
  {
    text: (h) =>
      `A searchlight is ${h} m from the nearest point N of a long straight wall. The light can turn in the two directions from N. Let x be the signed angle between the beam and the line from the light to N. Let d be the length of the beam from the light to the wall.`,
    unit: "m",
    f: "sec",
    domain: 3,
    least: 0,
    heights: [40, 28, 65, 18, 52, 34],
    angles: [-35, -65],
  },
  {
    text: (h) =>
      `The Sun rises until it is directly overhead. A tower on level ground is ${h} m tall. Let x be the angle of elevation of the Sun. Let d be the length of the shadow of the tower on the ground.`,
    unit: "m",
    f: "cot",
    domain: 1,
    least: 1,
    heights: [90, 45, 120, 33, 76, 58],
    angles: [20, 65],
  },
  {
    text: (h) =>
      `A straight ramp must rise ${h} ft from level ground. The ramp cannot be vertical. Let x be the angle between the ramp and the ground. Let d be the length of the ramp.`,
    unit: "ft",
    f: "csc",
    domain: 0,
    least: 3,
    heights: [3, 5, 8, 12, 7, 10],
    angles: [12, 35],
  },
  {
    text: (h) =>
      `A camera is ${h} m from the nearest point S of a straight track. A runner starts at S and runs in one direction. Let x be the angle at the camera between the line to S and the line to the runner. Let d be the straight distance from the camera to the runner.`,
    unit: "m",
    f: "sec",
    domain: 2,
    least: 0,
    heights: [12, 20, 16, 31, 9, 25],
    angles: [40, 75],
  },
  {
    text: (h) =>
      `A plane flies in a straight line at a constant height of ${h} km. It comes from the east, passes directly above a radar station and continues to the west. Let x be the angle at the station from the level ground in the east up to the line of sight to the plane. Let d be the straight distance from the station to the plane.`,
    unit: "km",
    f: "csc",
    domain: 4,
    least: 1,
    heights: [6, 9, 4, 11, 7, 5],
    angles: [130, 155],
  },
  {
    text: (h) =>
      `A lamp is ${h} m above the sea at the top of a vertical cliff. A boat moves toward the cliff, but it never reaches the point P directly below the lamp. Let x be the angle of depression from the lamp to the boat. Let d be the horizontal distance from the boat to P.`,
    unit: "m",
    f: "cot",
    domain: 0,
    least: 3,
    heights: [16, 48, 27, 35, 58, 42],
    angles: [15, 55],
  },
  {
    text: (h) =>
      `The foot of a ladder is on level ground, ${h} ft from a vertical wall. The top of the ladder touches the wall above the ground. Let x be the angle between the ladder and the ground. Let d be the length of the ladder.`,
    unit: "ft",
    f: "sec",
    domain: 0,
    least: 3,
    heights: [5, 4, 9, 6, 11, 7],
    angles: [55, 72],
  },
  {
    text: (h) =>
      `A bird flies at a constant height of ${h} m toward the point directly above a person on level ground. It stops at that point. Let x be the angle of elevation from the person to the bird. Let d be the horizontal distance from the person to the bird.`,
    unit: "m",
    f: "cot",
    domain: 1,
    least: 1,
    heights: [30, 22, 54, 41, 17, 64],
    angles: [28, 74],
  },
  {
    text: (h) =>
      `A balloon starts directly above an observer. It moves away horizontally in one direction at a constant height of ${h} m. Let x be the angle between the vertical line above the observer and the line of sight to the balloon. Let d be the straight distance from the observer to the balloon.`,
    unit: "m",
    f: "sec",
    domain: 2,
    least: 0,
    heights: [120, 75, 180, 96, 210, 150],
    angles: [22, 68],
  },
];
const RANGES = ["d ≥ h", "d > h", "d ≥ 0", "d > 0"];
/** Each group of 10 seeds uses each situation one time. Seeds rotate the questions too. */
const distanceModel = (seed: number) => {
  const scene = at(scenes, seed);
  const lap = Math.floor(seed / scenes.length);
  const mode = (seed + lap) % 3;
  const h = at(scene.heights, lap);
  const { unit, f } = scene;
  const value = (degrees: number) => {
    const a = (degrees * Math.PI) / 180;
    return h * { csc: 1 / Math.sin(a), sec: 1 / Math.cos(a), cot: 1 / Math.tan(a) }[f];
  };
  const [first, second] = scene.angles.map((a) => settle(a + 2 * lap, (k) => clear(value(k), 1)));
  const at1 = (a: number): Field => [
    `Distance d at x = ${num(a)}° (${unit}), to the nearest tenth`,
    round(value(a), 1),
  ];
  const model = pick(
    "Model",
    ["sin", "cos", "csc", "sec", "cot"].map((name) => `d = ${h} ${name} x`),
    `d = ${h} ${f} x`,
  );
  const domain = pick("Domain", DOMAINS, DOMAINS[scene.domain]);
  const least = pick("Position of the least distance", LEAST, LEAST[scene.least]);
  const range = pick(
    "Range",
    RANGES.map((r) => r.replace("h", String(h))),
    RANGES[(f === "cot" ? 2 : 0) + (scene.least === 3 ? 1 : 0)].replace("h", String(h)),
  );
  return q(
    `${scene.text(h)} There is no upper limit for d. Write d as a function of x. Use all angles that are possible in this situation.`,
    [
      [model, domain, at1(second)],
      [model, range, least, at1(first)],
      [model, domain, at1(first), at1(second)],
    ][mode],
    "Sketch the right triangle. Decide if the known side is opposite or adjacent to x. Then examine the two ends of the motion.",
  );
};

// ---------- parametric functions ----------

const PATHS = ["Right and up", "Right and down", "Left and up", "Left and down"];
const heading = (dx: number, dy: number) => PATHS[(dx > 0 ? 0 : 2) + (dy > 0 ? 0 : 1)];
const CURVES = [
  "Counterclockwise on a closed curve",
  "Clockwise on a closed curve",
  "Back and forth on one segment",
];
const quarterSin = (h: number) => [0, 1, 0, -1][((h % 4) + 4) % 4];
const quarterCos = (h: number) => quarterSin(h + 1);
/** Rules of degree 1 to 3 as coefficients [t³, t², t, 1]. */
type Rule = [number, number, number, number];
const ruleText = ([a, b, c, d]: Rule) => sum([a, "t³"], [b, "t²"], [c, "t"], [d, ""]);
const value = ([a, b, c, d]: Rule, t: number) => tidy(((a * t + b) * t + c) * t + d);
/** [rule for x, rule for y, first t, second t, third t] */
const tablesOfPoints: [Rule, Rule, number, number, number][] = [
  [[0, 0, 2, 1], [0, 1, 0, -3], -3, -1, 2],
  [[0, 0, -1, 3], [0, 1, 0, 1], -2, 1, 4],
  [[0, 1, 0, -4], [0, 0, 3, -2], -3, 0, 2],
  [[0, 0, 4, -5], [0, -1, 2, 6], -1, 3, 5],
  [[0, 0, -2, 5], [1, 0, -1, 0], -2, -1, 2],
  [[0, -1, 0, 7], [0, 0, -3, 1], -1, 2, 4],
  [[1, 0, -3, 0], [0, 1, 0, -2], -1, 1, 3],
  [[0, 0, 3, -7], [0, -2, 0, 9], -2, 1, 3],
  [[0, 1, -4, 0], [0, 0, -2, 3], 0, 2, 5],
  [[0, 0, -3, 4], [0, 2, 1, -5], -3, -2, 1],
  [[0, 2, 0, -1], [0, 0, 5, 2], -4, -2, 1],
  [[0, 0, 1, 6], [-1, 0, 0, 4], -2, 1, 2],
];
/** [half width, half height, first multiple of π/2, form] */
const ovals: [number, number, number, number][] = [
  [3, 5, 1, 0],
  [6, 2, 2, 1],
  [4, 4, 0, 2],
  [2, 7, 3, 1],
  [8, 3, 1, 2],
  [5, 5, 2, 0],
  [7, 4, 0, 1],
  [9, 6, 3, 2],
  [1, 8, 0, 0],
  [4, 9, 1, 1],
  [2, 6, 2, 2],
  [10, 3, 3, 0],
];
/** [a, b, c, d, first t, last t] for x = at + b and y = ct² + d */
const parabolas: number[][] = [
  [1, -4, 1, 0, -1, 2],
  [2, 1, 1, -3, -1, 3],
  [-1, 3, 1, 1, -2, 3],
  [1, 2, -2, 5, -3, 1],
  [-2, 4, 1, -6, -1, 2],
  [1, -1, 3, -4, -2, 2],
  [2, -5, -1, 8, 0, 4],
  [-1, -2, 2, 1, -3, 0],
  [-2, 1, -1, 7, -4, 1],
  [1, 6, -1, -2, -5, 2],
  [2, 3, 3, 2, -3, 1],
  [-1, 5, -3, 9, -1, 4],
];
/** [p, q, r, s, last t] for x = p + qt and y = r + st */
const slantedLines: number[][] = [
  [5, -2, 1, 3, 4],
  [-1, 4, 6, -3, 2],
  [2, 5, -4, 1, 3],
  [3, -4, 7, -5, 2],
  [-6, 2, 0, 5, 5],
  [4, -5, -2, 4, 3],
  [0, 4, 9, -1, 6],
  [8, -1, 3, -2, 5],
  [-3, 5, 2, 3, 4],
  [1, -2, -5, 7, 3],
  [-7, 4, 4, -5, 2],
  [6, -5, 8, -2, 4],
];
/** [sign, c, a, b, first t, last t, tested t] for x = ±t² + c and y = at + b */
const sideways: [number, number, number, number, number, number, number][] = [
  [1, -4, 1, 0, -3, 3, 2],
  [-1, 5, 2, 1, 0, 4, 3],
  [1, 2, -1, 3, -4, 0, 1],
  [-1, 9, 3, -2, -2, 2, 1],
  [1, -1, 2, 5, 0, 3, 2],
  [-1, 0, -2, 4, -4, 4, 3],
  [1, 6, -3, 1, -3, 0, 2],
  [-1, 7, 1, -5, -1, 3, 1],
  [1, -8, 4, 2, 0, 5, 4],
  [-1, 3, -1, 6, -5, 0, 4],
  [1, 0, 5, -3, -2, 4, 2],
  [-1, -2, 2, 7, -3, 3, 3],
];
const parametricCurves = rotate(
  (i) => {
    const [fx, fy, a, b, c] = at(tablesOfPoints, i);
    const [t1, t2] = [
      [a, b],
      [b, c],
    ][i % 2];
    const [p, r] = [t1, t2].map((t) => [value(fx, t), value(fy, t)]);
    return q(
      `A curve has x = ${ruleText(fx)} and y = ${ruleText(fy)}. Make a table for t = ${num(a)}, ${num(b)} and ${num(c)}. Plot the points in the order of t. Enter the points for t = ${num(t1)} and t = ${num(t2)}. Then compare their positions.`,
      [
        [`x at t = ${num(t1)}`, p[0]],
        [`y at t = ${num(t1)}`, p[1]],
        [`x at t = ${num(t2)}`, r[0]],
        [`y at t = ${num(t2)}`, r[1]],
        pick(
          "Position of the second point from the first point",
          [...PATHS, "Directly above or below", "Directly to the left or right"],
          r[0] === p[0]
            ? "Directly above or below"
            : r[1] === p[1]
              ? "Directly to the left or right"
              : heading(r[0] - p[0], r[1] - p[1]),
        ),
      ],
      "Substitute each value of t in the two rules. Each value of t gives one point (x, y).",
    );
  },
  (i) => {
    const [a, b, h, form] = at(ovals, i);
    const [xText, yText] = [
      [sum([a, " cos t"]), sum([b, " sin t"])],
      [sum([a, " sin t"]), sum([b, " cos t"])],
      [sum([a, " cos t"]), sum([-b, " cos t"])],
    ][form].map((text) => text.trim());
    const point = (k: number) => [
      a * (form === 1 ? quarterSin(k) : quarterCos(k)),
      [b * quarterSin(k), b * quarterCos(k), -b * quarterCos(k)][form],
    ];
    const [p, r] = [point(h), point(h + 1)].map((v) => v.map((n) => n + 0));
    return q(
      `A point moves with x = ${xText} and y = ${yText} for 0 ≤ t ≤ 2π. Make a table for t = 0, π/2, π, 3π/2 and 2π. Plot the points in the order of t. Enter two points of the table. Then describe the motion.`,
      [
        [`x at t = ${angle(h, 2)}`, p[0]],
        [`y at t = ${angle(h, 2)}`, p[1]],
        [`x at t = ${angle(h + 1, 2)}`, r[0]],
        [`y at t = ${angle(h + 1, 2)}`, r[1]],
        pick("Motion of the point as t increases", CURVES, CURVES[form]),
      ],
      "Use the unit circle to find sine and cosine at each quarter turn. Draw the points in order. Then follow them with your finger.",
    );
  },
  (i) => {
    const [a, b, c, d, t0, t1] = at(parabolas, i);
    const ends = [a * t0 + b, a * t1 + b];
    return q(
      `A curve has x = ${sum([a, "t"], [b, ""])} and y = ${sum([c, "t²"], [d, ""])} for ${num(t0)} ≤ t ≤ ${num(t1)}. Make a table with whole-number values of t and draw the curve. Find the first point and the last point of the curve as t increases. Then find the ${c > 0 ? "least" : "greatest"} height of the curve.`,
      [
        ["First point: x-coordinate", ends[0]],
        ["First point: y-coordinate", c * t0 * t0 + d],
        ["Last point: x-coordinate", ends[1]],
        ["Last point: y-coordinate", c * t1 * t1 + d],
        [`${c > 0 ? "Least" : "Greatest"} y-coordinate on the curve`, d],
      ],
      "The interval gives the first and the last value of t. Substitute each value in the two rules. Then compare all heights in the table.",
    );
  },
  (i) => {
    const [p, m, r, s, end] = at(slantedLines, i);
    return q(
      `A point moves with x = ${sum([p, ""], [m, "t"])} and y = ${sum([r, ""], [s, "t"])} for 0 ≤ t ≤ ${end}. Make a table for t = 0, 1 and ${end}. Plot the points in the order of t. Find the start point and the end point of the path. Then find the direction of the motion.`,
      [
        ["x-coordinate of the start point", p],
        ["y-coordinate of the start point", r],
        ["x-coordinate of the end point", p + m * end],
        ["y-coordinate of the end point", r + s * end],
        pick("Direction of the motion", PATHS, heading(m, s)),
      ],
      "Substitute the first and the last value of t in the two rules. For the direction, compare the two points.",
    );
  },
  (i) => {
    const [side, c, a, b, t0, t1, t] = at(sideways, i);
    const x = side * t * t + c;
    const inside = [t, -t].filter((s) => s >= t0 && s <= t1);
    const twice = t0 < 0 && t1 > 0;
    return q(
      `A curve has x = ${side > 0 ? sum([1, "t²"], [c, ""]) : c ? `${num(c)} − t²` : "−t²"} and y = ${sum([a, "t"], [b, ""])} for ${num(t0)} ≤ t ≤ ${num(t1)}. Make a table with whole-number values of t and draw the curve. Then examine the graph.`,
      [
        [`${side > 0 ? "Least" : "Greatest"} x-coordinate on the curve`, c],
        ["y-coordinate at that point", b],
        [`Number of points on the curve with x = ${num(x)}`, inside.length],
        [
          `Greatest y-coordinate of a point with x = ${num(x)}`,
          Math.max(...inside.map((s) => a * s + b)),
        ],
        pick(
          "Is y a function of x on this curve?",
          [
            "Yes. Each x-value has one y-value",
            "No. Some x-values have two y-values",
            "No. Some y-values have two x-values",
          ],
          twice ? "No. Some x-values have two y-values" : "Yes. Each x-value has one y-value",
        ),
      ],
      "Use all whole numbers t in the interval. Plot the points in the order of t. Then move a vertical line across the graph.",
    );
  },
);

// ---------- planar motion ----------

/** [horizontal speed, landing time] */
const launches: [number, number][] = [
  [6, 3],
  [12, 1.25],
  [8, 1.5],
  [15, 2],
  [20, 2.5],
  [9, 4],
  [14, 3.5],
  [25, 1],
  [11, 5],
  [16, 1.75],
  [7, 4.5],
  [30, 2.25],
  [18, 5.5],
  [13, 6],
  [10, 2.75],
];
/** [horizontal speed, landing time, s, time at the y-axis] for y = −16(t − T)(t + s) */
const throws: [number, number, number, number][] = [
  [10, 3, 1, 1],
  [6, 2, 0.5, 0.5],
  [12, 4, 1, 2],
  [8, 2.5, 0.5, 1.5],
  [20, 3, 2, 0.5],
  [5, 5, 1, 3],
  [14, 3.5, 0.5, 1],
  [9, 4, 2, 1],
  [16, 1.5, 0.5, 0.5],
  [7, 5, 3, 2],
  [22, 2, 1, 1.5],
  [4, 4.5, 0.5, 2.5],
  [18, 3, 0.5, 2],
  [11, 6, 1, 2],
  [24, 2.5, 1.5, 0.5],
];
/** [r, s, last t, a, b] for x = (t − r)(t − s) and y = at + b */
const bends: number[][] = [
  [1, 5, 6, 2, -4],
  [2, 4, 7, -3, 3],
  [1, 3, 6, 4, -4],
  [2, 6, 7, -1, 5],
  [3, 5, 6, 2, -4],
  [1, 7, 8, -2, 8],
  [2, 8, 9, 3, -9],
  [4, 6, 8, -5, 15],
  [1, 5, 8, -2, 14],
  [3, 7, 8, 1, -2],
  [2, 4, 5, 6, -6],
  [1, 9, 10, -1, 7],
  [3, 5, 9, -4, 12],
  [2, 6, 9, 5, -20],
  [1, 3, 5, -3, 6],
];
const UNITS_NOTE = "The unit of time is the second and the unit of distance is the foot.";
const planarMotion = rotate(
  (i) => {
    const [v, land] = at(launches, i);
    return q(
      `A model rocket has x(t) = ${v}t and y(t) = −16t² + ${16 * land}t. ${UNITS_NOTE} The motion starts at t = 0 and stops when the rocket lands at y = 0. Find the key features of the flight.`,
      [
        ["Landing time (seconds)", land],
        ["Horizontal distance at landing (feet)", v * land],
        ["Time of the maximum height (seconds)", land / 2],
        ["Maximum height (feet)", 4 * land * land],
      ],
      "At landing, the vertical position is 0. The graph of y(t) is a parabola, so the vertex gives the maximum height.",
    );
  },
  (i) => {
    const [v, land, s, cross] = at(throws, i);
    const height = (t: number) => -16 * (t - land) * (t + s);
    return q(
      `A ball has x(t) = ${v}t − ${v * cross} and y(t) = ${sum([-16, "t²"], [16 * (land - s), "t"], [16 * land * s, ""])}. ${UNITS_NOTE} The motion starts at t = 0 and stops when the ball lands at y = 0. Find the key features of the path.`,
      [
        ["Landing time (seconds)", land],
        ["x-coordinate of the landing point (feet)", v * (land - cross)],
        ["Time of the maximum height (seconds)", (land - s) / 2],
        ["Maximum height (feet)", height((land - s) / 2)],
        ["Height when the path crosses the y-axis (feet)", height(cross)],
      ],
      "For the landing, solve y(t) = 0 and keep the time that is possible. On the y-axis, the horizontal position is 0.",
    );
  },
  (i) => {
    const [r, s, end, a, b] = at(bends, i + 7);
    const y = (t: number) => (t - r) * (t - s);
    const xs = [a * r + b, a * s + b];
    return q(
      `A toy boat has x(t) = ${sum([a, "t"], [b, ""])} and y(t) = ${sum([1, "t²"], [-(r + s), "t"], [r * s, ""])} for 0 ≤ t ≤ ${end}. ${UNITS_NOTE} Find the lowest and the highest positions of its path. Then find where the path crosses each axis. Check the two ends of the time interval.`,
      [
        ["Least y-coordinate (feet)", y((r + s) / 2)],
        ["Greatest y-coordinate (feet)", Math.max(y(0), y(end))],
        ["y-coordinate where the path crosses the y-axis (feet)", y(-b / a)],
        ["Left x-coordinate on the x-axis (feet)", Math.min(...xs)],
        ["Right x-coordinate on the x-axis (feet)", Math.max(...xs)],
      ],
      "y(t) is a quadratic function of t. Use its vertex and the two end times. On the x-axis, y = 0. On the y-axis, x = 0.",
    );
  },
  (i) => {
    const [r, s, end, a, b] = at(bends, i);
    const x = (t: number) => (t - r) * (t - s);
    const ys = [a * r + b, a * s + b];
    return q(
      `A particle has x(t) = ${sum([1, "t²"], [-(r + s), "t"], [r * s, ""])} and y(t) = ${sum([a, "t"], [b, ""])} for 0 ≤ t ≤ ${end}. Find the horizontal extremes and the intercepts of its path. Check the two ends of the time interval.`,
      [
        ["Least x-coordinate", x((r + s) / 2)],
        ["Greatest x-coordinate", Math.max(x(0), x(end))],
        ["x-coordinate where the path crosses the x-axis", x(-b / a)],
        ["Lower y-coordinate on the y-axis", Math.min(...ys)],
        ["Upper y-coordinate on the y-axis", Math.max(...ys)],
      ],
      "x(t) is a quadratic function of t. Use its vertex and the two end times. A path crosses the x-axis when y = 0. It crosses the y-axis when x = 0.",
    );
  },
);

/** [rule for x, rule for y, first t, last t] */
const particles: [Rule, Rule, number, number][] = [
  [[0, 1, 0, 0], [0, 0, 2, 1], 1, 3],
  [[0, 0, 3, -1], [0, -1, 0, 6], 0, 2],
  [[1, 0, -1, 0], [0, 1, 0, 0], 1.5, 2],
  [[0, -1, 2, 5], [1, 0, 0, -4], 1, 3],
  [[0, 0, -4, 7], [0, 1, 3, 0], 2, 5],
  [[0, 2, 0, -3], [0, 1, -8, 2], 1, 2],
  [[1, 0, 0, 0], [0, -1, 6, 0], -1, 1],
  [[0, 0, -5, 1], [0, -2, 1, 4], -1, 3],
  [[0, 1, -6, 0], [0, 0, 7, -2], 0, 2],
  [[0, -1, 9, 0], [0, 3, 0, -10], 2, 2.5],
  [[-1, 0, 2, 0], [0, 1, -10, 1], 0, 3],
  [[0, 1, 4, -6], [-1, 0, 5, 0], 1, 1.5],
  [[0, -2, 0, 11], [0, 1, 1, 0], 2, 4],
  [[0, 0, 6, 2], [1, 0, -4, 3], -2, 1],
  [[1, -2, 0, 0], [0, -1, 1, 8], 2, 3],
];
/** [center x, center y, half width, half height, first quarter, number of quarters] */
const orbits: number[][] = [
  [0, 0, 1, 1, 0, 1],
  [0, 0, 3, 3, 1, 1],
  [2, 0, 4, 6, 2, 1],
  [0, 5, 2, 7, 3, 1],
  [0, 0, 5, 2, 0, 3],
  [1, 3, 6, 4, 1, 3],
  [0, 0, 8, 3, 2, 3],
  [4, 0, 3, 9, 3, 3],
  [0, 0, 7, 5, 4, 1],
  [0, 2, 9, 6, 1, 1],
  [3, 1, 2, 8, 2, 1],
  [0, 0, 4, 10, 3, 1],
  [5, 0, 6, 3, 4, 3],
  [0, 4, 5, 8, 1, 3],
  [2, 6, 3, 2, 2, 3],
];
const SECANTS = [
  "It goes up from left to right",
  "It goes down from left to right",
  "It is horizontal",
  "It is vertical",
  "There is no secant line, because the two points are equal",
];
/** [times, x-coordinates, y-coordinates, first index, last index] */
const positions: [number[], number[], number[], number, number][] = [
  [[0, 2, 5, 9], [3, 7, 7, -5], [4, 4, -2, 1], 1, 2],
  [[1, 3, 4, 8], [-2, 6, 0, 2], [5, 1, 1, 9], 1, 2],
  [[0, 1, 3, 7], [4, 0, 8, 4], [-3, 6, 2, -3], 0, 3],
  [[2, 4, 7, 9], [1, 5, 11, 3], [-6, 0, 12, 8], 1, 2],
  [[0, 3, 5, 6], [9, 2, 8, 1], [7, 10, 1, 4], 1, 2],
  [[1, 2, 6, 10], [5, -3, 9, -3], [0, 4, 6, -8], 1, 3],
  [[0, 4, 5, 8], [-7, 1, 6, 9], [2, 5, -4, 2], 0, 3],
  [[3, 5, 6, 9], [2, 8, 4, 2], [6, 1, 3, 6], 0, 3],
  [[0, 2, 3, 6], [10, 4, 1, -5], [3, 9, 0, -9], 0, 2],
  [[1, 4, 6, 7], [0, 6, -4, 3], [8, -1, 5, 7], 1, 2],
  [[0, 5, 7, 9], [-1, 4, 8, 4], [2, 11, 3, -7], 1, 3],
  [[2, 3, 7, 8], [6, 1, -7, 5], [-2, 4, 4, 0], 1, 2],
  [[0, 1, 5, 6], [7, 3, 0, 3], [9, -5, 2, -5], 1, 3],
  [[1, 5, 6, 9], [-4, 2, 7, 10], [1, 8, 3, 13], 0, 3],
  [[0, 3, 4, 8], [2, 9, 5, -3], [-8, 7, 0, -5], 1, 3],
];
/** [c, step] for the point that the curve passes at t = −c and at t = c */
const returns: [number, number][] = [
  [2, 0.1],
  [1, 0.2],
  [3, 0.5],
  [2, 0.5],
  [4, 1],
  [1, 0.1],
  [3, 0.1],
  [2, 1],
  [4, 0.5],
  [3, 0.2],
  [1, 0.5],
  [5, 1],
  [2, 0.2],
  [4, 0.1],
  [3, 1],
];
const QUOTIENT_NOTE = "Give exact values. You can enter a quotient such as 3/4 or 1.5/4.";
const parametricRates = rotate(
  (i) => {
    const [fx, fy, a, b] = at(particles, i);
    const [dx, dy] = [fx, fy].map((f) => tidy(value(f, b) - value(f, a)));
    const time = tidy(b - a);
    return q(
      `A particle has x(t) = ${ruleText(fx)} and y(t) = ${ruleText(fy)}. Find the average rates of change from t = ${num(a)} to t = ${num(b)}. Then use the two points of the path at these times. ${QUOTIENT_NOTE}`,
      [
        ["Average rate of change of x", tidy(dx / time)],
        ["Average rate of change of y", tidy(dy / time)],
        ["Slope of the secant line through the two points", dy / dx],
        pick("Direction of the net movement", PATHS, heading(dx, dy)),
      ],
      "Find the two points first. Divide the change of each coordinate by the change of t. The secant slope compares the change of y with the change of x.",
    );
  },
  (i) => {
    const [h, k, a, b, first, count] = at(orbits, i);
    const point = (n: number) => [a * quarterCos(n), b * quarterSin(n)];
    const [p, r] = [point(first), point(first + count)];
    const [dx, dy] = [r[0] - p[0], r[1] - p[1]];
    const rule = (c: number, size: number, f: string) =>
      `${c ? `${c} + ` : ""}${size === 1 ? "" : `${size} `}${f} t`;
    return q(
      `A particle has x(t) = ${rule(h, a, "cos")} and y(t) = ${rule(k, b, "sin")}. Use the interval from t = ${angle(first, 2)} to t = ${angle(first + count, 2)}. Write each average rate of change as k/π. Then find the slope of the secant line. ${FRACTION_NOTE}`,
      [
        ["Average rate of change of x is k/π. Value of k", (2 * dx) / count],
        ["Average rate of change of y is k/π. Value of k", (2 * dy) / count],
        ["Slope of the secant line", dy / dx],
        pick("Direction of the net movement", PATHS, heading(dx, dy)),
      ],
      "Find the two points with the unit circle. Then divide each change by the length of the interval. The length contains π.",
    );
  },
  (i) => {
    const [ts, xs, ys, a, b] = at(positions, i);
    const [dt, dx, dy] = [ts, xs, ys].map((v) => v[b] - v[a]);
    const type = dx === 0 ? (dy === 0 ? 4 : 3) : dy === 0 ? 2 : dy / dx > 0 ? 0 : 1;
    return q(
      `A particle has these positions. ${ts.map((t, k) => `At t = ${t}, it is at (${num(xs[k])}, ${num(ys[k])}).`).join(" ")} Use the interval from t = ${ts[a]} to t = ${ts[b]}. ${QUOTIENT_NOTE}`,
      [
        ["Average rate of change of x", dx / dt],
        ["Average rate of change of y", dy / dt],
        pick("Secant line through the two points", SECANTS, SECANTS[type]),
      ],
      "Use only the first and the last point of the interval. A slope needs a change of x that is not zero.",
    );
  },
  (i) => {
    const [c, step] = at(returns, i);
    const [sx, sy] = at(SIGNS, i);
    const shift = ((i * 3) % 7) - 3;
    const x = (t: number) => sx * t * t + shift;
    const y = (t: number) => sy * (t ** 3 - c * c * t);
    const late = i % 2 === 1;
    const [t1, t2] = late ? [c, c + step] : [-c, tidy(-c + step)];
    const [dx, dy] = [tidy(x(t2) - x(t1)), tidy(y(t2) - y(t1))];
    const [u1, u2] = late ? [-c, tidy(-c + step)] : [c, tidy(c + step)];
    return q(
      `A particle has x(t) = ${sum([sx, "t²"], [shift, ""])} and y(t) = ${sy < 0 ? sum([-1, "t³"], [c * c, "t"]) : sum([1, "t³"], [-c * c, "t"])}. It passes the same point at t = ${num(-c)} and at t = ${c}. Examine the motion immediately after each of these times. ${QUOTIENT_NOTE}`,
      [
        [`Average rate of change of x from t = ${num(t1)} to t = ${num(t2)}`, tidy(dx / step)],
        [`Average rate of change of y from t = ${num(t1)} to t = ${num(t2)}`, tidy(dy / step)],
        pick(`Direction from t = ${num(t1)} to t = ${num(t2)}`, PATHS, heading(dx, dy)),
        pick(
          `Direction from t = ${num(u1)} to t = ${num(u2)}`,
          PATHS,
          heading(x(u2) - x(u1), y(u2) - y(u1)),
        ),
      ],
      "Find the points at the start and at the end of each interval. The signs of the two changes give the direction.",
    );
  },
);

// ---------- segments and arcs ----------

/** [first x, first y, last x, last y, number of seconds, tested time] */
const segments: number[][] = [
  [3, -2, -9, 6, 4, 1],
  [-4, 5, 8, -3, 4, 3],
  [2, 3, -1, 15, 3, 2],
  [0, 7, 10, 2, 5, 3],
  [-6, -1, 6, 8, 6, 2],
  [5, 1, 8, 7, 2, 1],
  [9, -4, 1, -8, 4, 3],
  [-3, 10, 7, -5, 5, 2],
  [1, -6, -13, 1, 7, 3],
  [12, 0, 3, 12, 6, 5],
  [-8, 4, -2, -14, 3, 1],
  [6, 9, -10, -7, 8, 5],
  [-5, -5, 13, 7, 6, 4],
  [4, 11, 14, -9, 4, 1],
  [-2, -7, 8, 9, 8, 5],
];
/** [center x, center y, radius, start in quarter turns, quarter turns with sign, seconds] */
const arcs: number[][] = [
  [1, 2, 5, 0, -1, 3],
  [-2, 4, 3, 1, 1, 2],
  [0, -1, 6, 2, 2, 4],
  [3, 0, 4, 3, -2, 5],
  [-5, -3, 2, 0, 3, 6],
  [2, 6, 7, 1, -1, 4],
  [0, 0, 8, 2, 1, 5],
  [4, -4, 9, 3, 1, 3],
  [-1, 5, 6, 0, 2, 3],
  [6, 1, 5, 2, -3, 9],
  [-3, -2, 4, 1, 2, 8],
  [5, 3, 10, 3, -1, 6],
  [-4, 0, 3, 2, -1, 2],
  [0, 7, 2, 1, -3, 4],
  [7, -5, 8, 0, 1, 4],
];
const STARTS = ["Right", "Top", "Left", "Bottom"];
const TURNS = ["Counterclockwise", "Clockwise"];
/** [sign and function for x, sign and function for y, start, index in TURNS] */
const forms: [number, "cos" | "sin", number, "cos" | "sin", number, number][] = [
  [1, "cos", 1, "sin", 0, 0],
  [1, "sin", 1, "cos", 1, 1],
  [-1, "cos", 1, "sin", 2, 1],
  [1, "sin", -1, "cos", 3, 0],
  [1, "cos", -1, "sin", 0, 1],
  [-1, "sin", 1, "cos", 1, 0],
  [-1, "cos", -1, "sin", 2, 0],
  [-1, "sin", -1, "cos", 3, 1],
];
const wave = (center: number, sign: number, radius: number, f: string) =>
  center
    ? `${num(center)} ${sign < 0 ? "−" : "+"} ${radius} ${f} t`
    : `${sign < 0 ? "−" : ""}${radius} ${f} t`;
/** After the first use of the list, the two coordinates change places. */
const segment = (i: number) => {
  const [x0, y0, x1, y1, time, t] = at(segments, i);
  return Math.floor(i / segments.length) % 2
    ? [y0, x0, y1, x1, time, t]
    : [x0, y0, x1, y1, time, t];
};
const lineSegments = rotate(
  (i) => {
    const [x0, y0, x1, y1, time, t] = segment(i);
    const [a, b] = [(x1 - x0) / time, (y1 - y0) / time];
    return q(
      `A cart moves at constant speed on the segment from (${num(x0)}, ${num(y0)}) to (${num(x1)}, ${num(y1)}) in ${time} seconds. Let t be the number of seconds after the start. Write x = A + Bt and y = C + Dt for 0 ≤ t ≤ ${time}. Check the two ends. ${FRACTION_NOTE}`,
      [
        ["A", x0],
        ["B", a],
        ["C", y0],
        ["D", b],
        [`x-coordinate of the cart at t = ${t}`, x0 + a * t],
      ],
      "At t = 0, the cart is at the first point. Divide the change of each coordinate by the number of seconds.",
    );
  },
  (i) => {
    const [x0, y0, x1, y1, time] = segment(i + 8);
    const [a, b] = [(x1 - x0) / time, (y1 - y0) / time];
    const back = 2 + ((i * 3 + time) % 5) * 2;
    return q(
      `Cart 1 moves with x = ${sum([x0, ""], [a, "t"])} and y = ${sum([y0, ""], [b, "t"])} for 0 ≤ t ≤ ${time}. Cart 2 moves at constant speed on the same segment in the opposite direction. It uses ${back} seconds. Write x = A + Bt and y = C + Dt for cart 2, for 0 ≤ t ≤ ${back}. ${FRACTION_NOTE}`,
      [
        ["A", x1],
        ["B", (x0 - x1) / back],
        ["C", y1],
        ["D", (y0 - y1) / back],
      ],
      "Find the two ends of the segment from the rules of cart 1. Cart 2 starts at the last point of cart 1.",
    );
  },
);
const circles = rotate(
  (i) => {
    const [h0, k0, r0, start, quarters, time] = at(arcs, i);
    const more = Math.floor(i / arcs.length);
    const [h, k, r] = [h0 + more, k0 - 2 * more, r0 + more];
    const point = (n: number) => [h + r * quarterCos(n), k + r * quarterSin(n)];
    const [p, e] = [point(start), point(start + quarters)];
    const amount = ["a quarter turn", "a half turn", "three quarters of a turn"][
      Math.abs(quarters) - 1
    ];
    return q(
      `A point moves at constant speed on a circle with center (${num(h)}, ${num(k)}). It starts at (${num(p[0])}, ${num(p[1])}). It makes ${amount} ${quarters > 0 ? "counterclockwise" : "clockwise"} in ${time} seconds. Write x = ${h ? `${num(h)} + ` : ""}R cos(S + Kt) and y = ${k ? `${num(k)} + ` : ""}R sin(S + Kt) for 0 ≤ t ≤ ${time}. Use R > 0 and 0 ≤ S < 2π. ${FRACTION_NOTE}`,
      [
        ["R", r],
        ["S as a multiple of π (the number before π)", start / 2],
        ["K as a multiple of π (the number before π)", quarters / (2 * time)],
        ["x-coordinate of the end point", e[0]],
        ["y-coordinate of the end point", e[1]],
      ],
      "S is the direction from the center to the start point. For K, divide the directed angle by the number of seconds. A clockwise turn has a negative angle.",
    );
  },
  (i) => {
    const [sx, fx, sy, fy, start, turn] = at(forms, i);
    const [h, k, r] = [((i * 5) % 11) - 5, ((i * 4 + 2) % 9) - 3, 2 + ((i * 3) % 10)];
    return q(
      `A point moves with x = ${wave(h, sx, r, fx)} and y = ${wave(k, sy, r, fy)} for 0 ≤ t ≤ 2π. The path is a circle. Find the key features of the motion.`,
      [
        ["x-coordinate of the center", h],
        ["y-coordinate of the center", k],
        ["Radius", r],
        pick("Position of the start point on the circle", STARTS, STARTS[start]),
        pick("Direction of the motion", TURNS, TURNS[turn]),
      ],
      "Find the points at t = 0 and at t = π/2. Compare the two points with the center of the circle.",
    );
  },
);

// ---------- implicit equations ----------

/** [a, b, c, x of the point, x of the near point] for ax² + by² = c */
const ellipses: number[][] = [
  [4, 1, 100, 3, 4],
  [1, 1, 25, 3, 4],
  [9, 1, 225, 3, 4],
  [1, 4, 100, 6, 8],
  [4, 1, 400, 6, 8],
  [1, 1, 169, 5, 12],
  [1, 1, 100, 6, 8],
  [1, 9, 225, 9, 12],
  [1, 1, 289, 8, 15],
  [16, 1, 400, 3, 4],
  [1, 1, 625, 7, 15],
  [1, 4, 400, 12, 16],
  [1, 1, 841, 20, 21],
  [9, 1, 900, 6, 8],
  [25, 1, 2500, 6, 8],
];
/** [c, x of the point, y of the point, other axis] for x² − y² = c or y² − x² = c */
const hyperbolas: [number, number, number, boolean][] = [
  [9, 5, 4, false],
  [16, 3, 5, true],
  [16, 5, 3, false],
  [9, 4, 5, true],
  [25, 13, 12, false],
  [25, 12, 13, true],
  [36, 10, 8, false],
  [64, 6, 10, true],
  [144, 13, 5, false],
  [144, 5, 13, true],
  [64, 17, 15, false],
  [36, 8, 10, true],
  [49, 25, 24, false],
  [49, 24, 25, true],
  [100, 26, 24, false],
];
/** [product, x of the point] for xy = product */
const products: [number, number][] = [
  [6, 2],
  [-12, 3],
  [20, -4],
  [-8, -2],
  [15, 5],
  [-30, 5],
  [24, -3],
  [-18, -6],
  [10, 4],
  [-21, 3],
  [36, -9],
  [-45, -5],
  [28, 7],
  [-16, 2],
  [54, -6],
];
const TOGETHER = ["y increases", "y decreases", "y decreases and then increases"];
const ALL_OR_PART = (a: number) => [
  `${num(-a)} ≤ x ≤ ${a}`,
  `x ≤ ${num(-a)} or x ≥ ${a}`,
  "All real numbers",
  `Only x ≥ ${a}`,
];
/** [equation, number of y-values for x, tested x-values, function index] */
const relations: [string, (x: number) => number, number[], number][] = [
  ["x² + y² = 49", (x) => 1 + Math.sign(49 - x * x), [7, 8, -3], 0],
  ["x² + y = 9", () => 1, [-3, 0, 5], 1],
  ["x² + y² = −4", () => 0, [0, 2, -2], 2],
  ["x² − y² = 36", (x) => 1 + Math.sign(x * x - 36), [-6, 4, 10], 0],
  ["xy = 14", (x) => (x === 0 ? 0 : 1), [-7, 0, 2], 1],
  ["4x² + y² = 64", (x) => 1 + Math.sign(64 - 4 * x * x), [5, 3, -4], 0],
  ["2x² + 3y² = −6", () => 0, [-1, 1, 3], 2],
  ["x − y² = 5", (x) => 1 + Math.sign(x - 5), [9, 5, 1], 0],
  ["3x² − y = 7", () => 1, [2, -4, 0], 1],
  ["y² − x² = 9", () => 2, [0, 4, -4], 0],
  ["xy = −10", (x) => (x === 0 ? 0 : 1), [0, -5, 4], 1],
  ["x² + y² + 1 = 0", () => 0, [1, 0, -1], 2],
  ["x² + y² = 64", (x) => 1 + Math.sign(64 - x * x), [8, -9, 5], 0],
  ["y + 2x² = 3", () => 1, [1, -2, 0], 1],
  ["x + y² = 4", (x) => 1 + Math.sign(4 - x), [4, 5, 0], 0],
];
const FUNCTION_TEST = [
  "No. Some x-values have two y-values",
  "Yes. No x-value has more than one y-value",
  "There is no graph. The equation has no real points",
];
const TANGENTS = ["Vertical", "Horizontal", "Neither vertical nor horizontal"];
/** [radius, x of the point, y of the point, x of the two near points] */
const circlePoints: number[][] = [
  [2, 2, 0, 1.98, 1.98],
  [5, 0, 5, -1, 1],
  [5, 3, 4, 2.9, 3.1],
  [4, -4, 0, -3.9, -3.9],
  [7, 0, -7, -0.5, 0.5],
  [13, 5, -12, 4.8, 5.2],
  [10, 10, 0, 9.99, 9.99],
  [3, 0, 3, -0.2, 0.2],
  [10, -6, 8, -6.1, -5.9],
  [6, -6, 0, -5.98, -5.98],
  [9, 0, -9, -1, 1],
  [17, -8, -15, -8.1, -7.9],
  [8, 8, 0, 7.97, 7.97],
  [25, 7, 24, 6.8, 7.2],
  [11, 0, 11, -0.5, 0.5],
];
const implicitGraphs = rotate(
  (i) => {
    const [a, b, c, x1, x2] = at(ellipses, i);
    const y = (x: number) => Math.sqrt((c - a * x * x) / b);
    const end = Math.sqrt(c / a);
    return q(
      `Solve ${sum([a, "x²"], [b, "y²"])} = ${c} for y. Write the two branches as y = √(M − Nx²) and y = −√(M − Nx²). Then sketch the full curve. Find the domain and two points of the curve. ${FRACTION_NOTE}`,
      [
        ["M", c / b],
        ["N", a / b],
        ["Least x-value on the curve", -end],
        ["Greatest x-value on the curve", end],
        [`y-coordinate on the upper branch at x = ${x1}`, y(x1)],
        [`y-coordinate on the lower branch at x = ${num(-x2)}`, -y(x2)],
      ],
      "Get y² alone on one side. Then take the two square roots. The number below the root cannot be negative.",
    );
  },
  (i) => {
    const [c, x0, y0, other] = at(hyperbolas, i);
    const near = x0 + 1 + (i % 3);
    const value = round(Math.sqrt(near * near + (other ? c : -c)), 2);
    return q(
      `Solve ${other ? "y² − x²" : "x² − y²"} = ${c} for y. Then sketch the two branches of the curve. Find the x-values of the curve. Find the points with x = ${num(-x0)} and the points with x = ${near}.`,
      [
        pick(
          "Values of x that have a point on the curve",
          ALL_OR_PART(Math.sqrt(c)),
          ALL_OR_PART(Math.sqrt(c))[other ? 2 : 1],
        ),
        [`Greater y-coordinate at x = ${num(-x0)}`, y0],
        [`Smaller y-coordinate at x = ${num(-x0)}`, -y0],
        [`Greater y-coordinate at x = ${near}, to the nearest hundredth`, value],
        [`Smaller y-coordinate at x = ${near}, to the nearest hundredth`, -value],
      ],
      "Get y² alone on one side. Then take the two square roots. The number below the root cannot be negative.",
    );
  },
  (i) => {
    const [k, x] = at(products, i);
    const xs = [x, -x, 2 * x];
    return q(
      `Make a table for the curve xy = ${num(k)}. Use x = ${xs
        .map(num)
        .join(", ")
        .replace(
          /, ([^,]*)$/,
          " and $1",
        )}. Plot the points and sketch the two branches. ${FRACTION_NOTE}`,
      [
        ...xs.map((v): Field => [`y-coordinate at x = ${num(v)}`, k / v]),
        pick(
          "Quadrants that contain the curve",
          ["I and III", "II and IV", "I and II", "III and IV"],
          k > 0 ? "I and III" : "II and IV",
        ),
        ["x-value that has no point on the curve", 0],
      ],
      "Divide the product by each value of x. Division by zero is not possible.",
    );
  },
  (i) => {
    const [equation, count, xs, kind] = at(relations, i);
    return q(
      `Examine the equation ${equation}. For each given value of x, find how many real values of y are possible. Then decide if the graph shows y as a function of x.`,
      [
        ...xs.map((x): Field => [`Number of points with x = ${num(x)}`, count(x)]),
        pick("Is y a function of x?", FUNCTION_TEST, FUNCTION_TEST[kind]),
      ],
      "Substitute each value of x. Solve for y. A square of a real number cannot be negative.",
    );
  },
);
const changeTogether = rotate(
  (i) => {
    const [a, b, c, x1, x2] = at(ellipses, i);
    const lower = i % 2 === 0;
    const sign = lower ? -1 : 1;
    const y = (x: number) => sign * Math.sqrt((c - a * x * x) / b);
    const branch = lower ? "lower" : "upper";
    return q(
      `Solve ${sum([a, "x²"], [b, "y²"])} = ${c} for y. Use the ${branch} branch for the two points with x = ${x1} and x = ${x2}. Then find the secant slope between the two points. It shows how y changes on this part of the curve. ${FRACTION_NOTE}`,
      [
        [`y-coordinate on the ${branch} branch at x = ${x1}`, y(x1)],
        [`y-coordinate on the ${branch} branch at x = ${x2}`, y(x2)],
        [`Secant slope from x = ${x1} to x = ${x2}`, (y(x2) - y(x1)) / (x2 - x1)],
        pick("Change on this part when x increases", TOGETHER, TOGETHER[lower ? 0 : 1]),
      ],
      "Take the square root and choose the sign of the branch. Divide the change of y by the change of x.",
    );
  },
  (i) => {
    const [c, x0, y0, other] = at(hyperbolas, i);
    const [sx, sy] = at(SIGNS, i + Math.floor(i / 4));
    const near = x0 + 0.5;
    const value = Math.sqrt(near * near + (other ? c : -c));
    const [x, y, xn, yn] = [sx * x0, sy * y0, sx * near, sy * value];
    const slope = (round(yn, 3) - y) / (xn - x);
    return q(
      `The curve ${other ? "y² − x²" : "x² − y²"} = ${c} contains the point (${num(x)}, ${num(y)}). Solve the equation for y near this point. Find the ${sy > 0 ? "positive" : "negative"} y-value at x = ${num(xn)}. Round it to the nearest thousandth. Then use it to estimate the slope at (${num(x)}, ${num(y)}).`,
      [
        [`y-coordinate at x = ${num(xn)}, to the nearest thousandth`, round(yn, 3)],
        ["Estimate of the slope, to the nearest hundredth", round(slope, 2)],
        pick("Change near the point when x increases", TOGETHER, TOGETHER[slope > 0 ? 0 : 1]),
      ],
      "Get y² alone on one side. Use the sign of the y-coordinate of the point. Divide the change of y by the change of x.",
    );
  },
  (i) => {
    const [k, x] = at(products, i);
    const near = tidy(x + (i % 2 ? -0.1 : 0.1) * (1 + (i % 3)));
    const yn = k / near;
    const slope = (yn - k / x) / (near - x);
    return q(
      `The curve xy = ${num(k)} contains one point with x = ${num(x)}. Find this point. Use the near point at x = ${num(near)} to estimate the slope. Do not round before the last step. Then describe how y changes.`,
      [
        [`y-coordinate at x = ${num(x)} (exact)`, k / x],
        [`y-coordinate at x = ${num(near)}, to the nearest hundredth`, round(yn, 2)],
        ["Estimate of the slope, to the nearest hundredth", round(slope, 2)],
        pick("Change near the point when x increases", TOGETHER, TOGETHER[slope > 0 ? 0 : 1]),
      ],
      "Divide the product by x to find y. The slope is the change of y divided by the change of x.",
    );
  },
  (i) => {
    const [r, x, y, a, b] = at(circlePoints, i);
    const end = y === 0;
    const branch = y < 0 ? -1 : 1;
    const height = (v: number) => Math.sqrt(r * r - v * v);
    const slopes = end
      ? [height(a) / (a - x), -height(a) / (a - x)]
      : [a, b].map((v) => (branch * height(v) - y) / (v - x));
    const labels = end
      ? [
          `Secant slope to the upper point at x = ${num(a)}`,
          `Secant slope to the lower point at x = ${num(a)}`,
        ]
      : [
          `Secant slope to the point at x = ${num(a)}`,
          `Secant slope to the point at x = ${num(b)}`,
        ];
    return q(
      `The circle x² + y² = ${r * r} contains the point (${num(x)}, ${num(y)}). Find two near points on the circle ${end ? `at x = ${num(a)}. Use the two signs of the square root` : `at x = ${num(a)} and x = ${num(b)}. Use the ${branch > 0 ? "upper" : "lower"} branch`}. Find the secant slope from (${num(x)}, ${num(y)}) to each near point. Round to the nearest hundredth only at the end. Then describe the tangent line at the point.`,
      [
        ...slopes.map((s, k): Field => [`${labels[k]}, to the nearest hundredth`, round(s, 2)]),
        pick(
          `Tangent line at (${num(x)}, ${num(y)})`,
          TANGENTS,
          TANGENTS[end ? 0 : x === 0 ? 1 : 2],
        ),
      ],
      "Solve the equation for y at each near x-value. Compare the two secant slopes. Then think about nearer points.",
    );
  },
);

export const b20: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.analyze-standardized-data-and-distributions-by-using-z-value",
    make: standardizedData,
  },
  { id: "math.us-hs.skill.calculate-a-signed-z-score", make: zScores },
  { id: "math.us-hs.skill.classify-a-random-variable", make: classifyVariable },
  {
    id: "math.us-hs.skill.classify-variables-and-analyze-probability-distributions-to",
    make: probabilityDistributions,
  },
  { id: "math.us-hs.skill.read-areas-from-a-cumulative-normal-table", make: tableAreas },
  {
    id: "math.us-hs.skill.calculate-the-margin-of-error-for-a-population-mean",
    make: marginOfError,
  },
  {
    id: "math.us-hs.skill.check-the-counts-behind-a-proportion-interval",
    make: impliedCounts,
  },
  {
    id: "math.us-hs.skill.use-sample-data-to-infer-a-population-mean-by-using-confiden",
    make: meanInterval,
  },
  {
    id: "math.us-hs.skill.use-sample-data-to-infer-a-population-proportion-by-using-co",
    make: proportionInterval,
  },
  {
    id: "math.us-hs.skill.draw-angles-in-standard-position-and-identify-coterminal-ang",
    make: standardPosition,
  },
  {
    id: "math.us-hs.skill.find-values-of-trigonometric-functions-for-acute-angles",
    make: acuteRatios,
  },
  {
    id: "math.us-hs.skill.find-values-of-trigonometric-functions-given-a-point-on-a-un",
    make: unitCircle,
  },
  {
    id: "math.us-hs.skill.model-distance-with-a-reciprocal-trigonometric-function",
    make: distanceModel,
  },
  { id: "math.us-hs.skill.represent-curves-using-parametric-functions", make: parametricCurves },
  { id: "math.us-hs.skill.model-planar-motion-with-parametric-functions", make: planarMotion },
  {
    id: "math.us-hs.skill.compute-rates-of-change-for-parametric-functions",
    make: parametricRates,
  },
  { id: "math.us-hs.skill.parametrize-lines-and-circles", make: circles },
  { id: "math.us-hs.skill.parametrize-motion-along-a-line-segment", make: lineSegments },
  { id: "math.us-hs.skill.work-with-implicitly-defined-functions", make: implicitGraphs },
  {
    id: "math.us-hs.skill.describe-how-x-and-y-change-together-on-an-implicit-curve",
    make: changeTogether,
  },
];
