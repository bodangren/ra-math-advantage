import { q, choice, round, graphInputs, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

/** A choice field from one shared list of options. */
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));

const show = (n: number) => String(n).replace("-", "−");
const money = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");

/** Coefficient fields for an answer of the form (ax + b)/(cx + d). */
const linear = (a: number, b: number, c: number, d: number): Field[] => [
  ["a", a],
  ["b", b],
  ["c", c],
  ["d", d],
];
const linearForm =
  "Write the answer in simplest form as (ax + b)/(cx + d). Use integers a, b, c and d with no common factor and with a > 0. A value can be 0.";

const times = ["0 ≤ t < T", "0 ≤ t ≤ T", "t > T", "t ≥ T"];
const quadrants = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV"];

/** Least-squares fit of y = a + b ln x. */
function logFit(points: [number, number][]) {
  const n = points.length;
  const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / n;
  const u = points.map(([x]) => Math.log(x));
  const y = points.map(([, v]) => v);
  const mu = mean(u);
  const my = mean(y);
  const b = mean(u.map((v, i) => (v - mu) * (y[i] - my))) / mean(u.map((v) => (v - mu) * (v - mu)));
  const a = my - b * mu;
  const r2 = 1 - mean(y.map((v, i) => (v - a - b * u[i]) ** 2)) / mean(y.map((v) => (v - my) ** 2));
  return { a, b, r2 };
}

/** One exponential model c · base^t or ce^(rate · t). */
type Model = { c: number; base?: number; rate?: number };
const power = ({ base, rate = 0 }: Model) => (base === undefined ? rate : Math.log(base));
const value = (m: Model, t: number) =>
  m.c * (m.base === undefined ? Math.exp(power(m) * t) : m.base ** t);
const rule = ({ c, base, rate = 0 }: Model) => {
  if (base === undefined) return `${money(c)}e^(${show(rate)}t)`;
  return Number.isInteger(base) ? `${c} · ${base}^t` : `${money(c)}(${base})^t`;
};

export const set08: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.solve-exponential-equations-by-using-common-logarithms",
    make: (form) => {
      const log = Math.log10;
      const rows: [equation: string, x: number, exact: string, ...others: string[]][] = [
        [
          "7^(x + 1) = 85",
          log(85) / log(7) - 1,
          "log 85/log 7 − 1",
          "log 7/log 85 − 1",
          "log(85/7) − 1",
          "log 85/log 7 + 1",
        ],
        [
          "5^(3x − 4) = 210",
          (log(210) / log(5) + 4) / 3,
          "(log 210/log 5 + 4)/3",
          "(log 210/log 5 − 4)/3",
          "log 210/(3 log 5) + 4",
          "(log 5/log 210 + 4)/3",
        ],
        [
          "2 · 9^x = 37",
          log(18.5) / log(9),
          "log 18.5/log 9",
          "log 37/log 18",
          "log 37/(2 log 9)",
          "log 9/log 18.5",
        ],
        [
          "4^(1 − 2x) = 60",
          (1 - log(60) / log(4)) / 2,
          "(1 − log 60/log 4)/2",
          "(log 60/log 4 − 1)/2",
          "(1 − log 4/log 60)/2",
          "(1 + log 60/log 4)/2",
        ],
        [
          "3^(x + 2) = 5^x",
          (2 * log(3)) / (log(5) - log(3)),
          "2 log 3/(log 5 − log 3)",
          "2 log 3/(log 5 + log 3)",
          "2 log 3/(log 3 − log 5)",
          "2 log 5/(log 5 − log 3)",
        ],
        [
          "8^x − 11 = 14",
          log(25) / log(8),
          "log 25/log 8",
          "log 14/log 8 + 11",
          "log 3/log 8",
          "log 8/log 25",
        ],
        [
          "0.6^x = 0.07",
          log(0.07) / log(0.6),
          "log 0.07/log 0.6",
          "log 0.6/log 0.07",
          "log 0.07 − log 0.6",
          "log 0.07 + log 0.6",
        ],
        [
          "11^(x/3) = 40",
          (3 * log(40)) / log(11),
          "3 log 40/log 11",
          "log 40/(3 log 11)",
          "3 log 11/log 40",
          "log 40/log 11 + 3",
        ],
        [
          "7^(2x) = 4^(x + 3)",
          (3 * log(4)) / (2 * log(7) - log(4)),
          "3 log 4/(2 log 7 − log 4)",
          "3 log 4/(2 log 7 + log 4)",
          "3 log 4/(log 7 − log 4)",
          "3 log 7/(2 log 7 − log 4)",
        ],
        [
          "5 · 2^(x − 6) = 3",
          log(0.6) / log(2) + 6,
          "log 0.6/log 2 + 6",
          "log 0.6/log 2 − 6",
          "log 3/log 10 + 6",
          "log 2/log 0.6 + 6",
        ],
        [
          "10^(4x + 1) = 830",
          (log(830) - 1) / 4,
          "(log 830 − 1)/4",
          "log 830/4 − 1",
          "(log 830 + 1)/4",
          "log 829/4",
        ],
        [
          "40 − 6^(x + 5) = 37.5",
          log(2.5) / log(6) - 5,
          "log 2.5/log 6 − 5",
          "log 2.5/log 6 + 5",
          "log 6/log 2.5 − 5",
          "(log 40 − log 37.5)/log 6 − 5",
        ],
      ];
      const [equation, x, exact, ...others] = rows[form];
      return q(
        `Solve ${equation} by using common logarithms (base 10). Do not round before the last step.`,
        [choice("Exact value of x", exact, ...others), ["x, to four decimal places", round(x, 4)]],
        "Isolate each power first. Then take the common logarithm of both sides and use the Power Property.",
      );
    },
  },
  {
    id: "math.us-hs.skill.fit-a-natural-logarithmic-regression",
    make: (form) => {
      const rows: [
        story: string,
        input: string,
        output: string,
        points: [number, number][],
        at: number,
      ][] = [
        [
          "A club records its number of members",
          "Year",
          "Members",
          [
            [1, 120],
            [2, 171],
            [3, 198],
            [4, 222],
            [5, 236],
            [6, 251],
          ],
          15,
        ],
        [
          "A chemist records the mass of a compound in grams",
          "Day",
          "Mass (g)",
          [
            [1, 640],
            [2, 603],
            [4, 561],
            [6, 540],
            [9, 517],
            [12, 499],
          ],
          8,
        ],
        [
          "A gardener records the height of a plant in centimeters",
          "Week",
          "Height (cm)",
          [
            [1, 8.2],
            [2, 15.1],
            [3, 18.7],
            [5, 24.3],
            [8, 28.6],
            [10, 31.4],
          ],
          20,
        ],
        [
          "A student records the number of words that she remembers after a lesson",
          "Hours",
          "Words",
          [
            [1, 48],
            [2, 42],
            [3, 39],
            [5, 34],
            [8, 31],
            [12, 27],
          ],
          24,
        ],
        [
          "A coach records the number of free throws that a player makes in one test",
          "Week",
          "Free throws",
          [
            [1, 21],
            [2, 29],
            [4, 36],
            [5, 40],
            [7, 43],
            [9, 47],
          ],
          6,
        ],
        [
          "A bakery records its number of daily customers after an advertisement",
          "Month",
          "Customers",
          [
            [1, 310],
            [2, 352],
            [3, 371],
            [4, 392],
            [6, 410],
            [8, 429],
          ],
          30,
        ],
        [
          "A city records the depth of a lake in meters during a dry period",
          "Month",
          "Depth (m)",
          [
            [1, 14.6],
            [3, 12.1],
            [5, 11.2],
            [7, 10.3],
            [10, 9.6],
            [14, 8.7],
          ],
          12,
        ],
        [
          "A website records its number of new subscribers in each week",
          "Week",
          "Subscribers",
          [
            [1, 950],
            [2, 806],
            [3, 741],
            [4, 672],
            [5, 640],
            [7, 571],
          ],
          10,
        ],
        [
          "A scientist records the length of a fish in centimeters",
          "Age (years)",
          "Length (cm)",
          [
            [1, 12.4],
            [2, 21.9],
            [3, 26.8],
            [5, 34.1],
            [6, 35.7],
            [11, 45.3],
          ],
          8,
        ],
        [
          "A shop records the price of an old telephone model in dollars",
          "Month",
          "Price ($)",
          [
            [1, 520],
            [2, 468],
            [4, 409],
            [6, 381],
            [8, 355],
            [10, 342],
          ],
          18,
        ],
        [
          "A company records the sound level near a machine in decibels",
          "Distance (m)",
          "Level (dB)",
          [
            [1, 92],
            [2, 86.4],
            [5, 78.1],
            [8, 74.3],
            [12, 70.2],
            [20, 66.1],
          ],
          15,
        ],
        [
          "A festival records its attendance",
          "Year",
          "Attendance",
          [
            [1, 410],
            [2, 566],
            [3, 640],
            [5, 762],
            [7, 829],
            [9, 885],
          ],
          14,
        ],
      ];
      const [story, input, output, points, at] = rows[form];
      const { a, b, r2 } = logFit(points);
      const between = at < points[points.length - 1][0];
      return q(
        `${story}. Each pair is (${input}, ${output}): ${points.map((p) => `(${p.join(", ")})`).join(", ")}. Use a calculator to fit y = a + b ln x to all the data. Use the unrounded coefficients to predict y when x = ${at}.`,
        [
          ["a, to two decimal places", round(a)],
          ["b, to two decimal places", round(b)],
          ["R², to four decimal places", round(r2, 4)],
          [`Predicted y when x = ${at}, to the nearest tenth`, round(a + b * Math.log(at), 1)],
          choice(
            "Type of prediction",
            between ? "Interpolation" : "Extrapolation",
            between ? "Extrapolation" : "Interpolation",
          ),
        ],
        "Enter the pairs in two lists. Run natural logarithmic regression. Compare the new input with the smallest and largest data inputs.",
        {
          kind: "scatter",
          points,
          description: `A scatter plot of ${output} against ${input}. It shows the six data pairs from the question.`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.simplify-expressions-with-natural-logarithms",
    make: (form) => {
      const numbers = (expression: string, first: string, a: number, n: number) =>
        q(
          `Write ${expression} as a single natural logarithm ln N. Give each number as an integer or a fraction.`,
          [
            [`The Power Property changes ${first} to ln A. Value of A`, a],
            ["Value of N", n],
          ],
          "Move each number in front of a logarithm into the exponent. Then use the Product and Quotient Properties.",
        );
      const variable = (expression: string, first: string, a: number, k: number, p: number) =>
        q(
          `Let x > 0. Write ${expression} as a single natural logarithm ln(kx^p). Give each number as an integer or a fraction.`,
          [
            [`The Power Property changes ${first} to ln(Ax^m). Value of A`, a],
            ["Value of k", k],
            ["Value of p", p],
          ],
          "Apply the outside number to the coefficient and to the power of x. Then combine the logarithms.",
        );
      return [
        () => numbers("3 ln 2 + ln 5", "3 ln 2", 8, 40),
        () => numbers("2 ln 6 − ln 4", "2 ln 6", 36, 9),
        () => numbers("(1/2) ln 49 + 2 ln 3", "(1/2) ln 49", 7, 63),
        () => numbers("4 ln(1/2) + 2 ln 6", "4 ln(1/2)", 1 / 16, 9 / 4),
        () => numbers("5 ln 2 − 2 ln 8", "5 ln 2", 32, 1 / 2),
        () => variable("3 ln(2x) − ln(4x)", "3 ln(2x)", 8, 2, 2),
        () => numbers("(1/3) ln 27 − ln 12 + ln 8", "(1/3) ln 27", 3, 2),
        () => numbers("2 ln(1/3) − 3 ln(1/3)", "2 ln(1/3)", 1 / 9, 3),
        () => numbers("−2 ln 5 + ln 100", "−2 ln 5", 1 / 25, 4),
        () => variable("2 ln(3x²) + ln(5/x)", "2 ln(3x²)", 9, 45, 3),
        () => numbers("2 ln 10 − 3 ln 2 − ln 5", "2 ln 10", 100, 5 / 2),
        () => variable("(1/2) ln(16x⁶) + 3 ln(x/2)", "(1/2) ln(16x⁶)", 4, 1 / 2, 6),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.solve-exponential-equations-by-using-natural-logarithms",
    make: (form) => {
      // The exponent is mx + c. The power of e equals p.
      const rows: [equation: string, exponent: string, p: number, m: number, c: number][] = [
        ["3e^x − 4 = 17", "x", 7, 1, 0],
        ["−2e^(x + 1) + 9 = −17", "x + 1", 13, 1, 1],
        ["e^(4x) = 90", "4x", 90, 4, 0],
        ["5e^(2x) + 6 = 8", "2x", 2 / 5, 2, 0],
        ["12 − e^(x − 3) = 7", "x − 3", 5, 1, -3],
        ["4e^(−x) = 60", "−x", 15, -1, 0],
        ["20 = 8 + 6e^(3x − 2)", "3x − 2", 2, 3, -2],
        ["e^(x/2) − 5 = 14", "x/2", 19, 1 / 2, 0],
        ["10e^(−0.4x) = 3", "−0.4x", 3 / 10, -0.4, 0],
        ["7e^(x + 5) − 1 = 0", "x + 5", 1 / 7, 1, 5],
        ["−3e^(5 − 2x) = −24", "5 − 2x", 8, -2, 5],
        ["2(e^(0.5x) + 3) = 28", "0.5x", 11, 0.5, 0],
      ];
      const [equation, exponent, p, m, c] = rows[form];
      return q(
        `Solve ${equation} by using natural logarithms. Do not round before the last step.`,
        [
          [
            `Exact value of e^${exponent === "x" ? exponent : `(${exponent})`}, as an integer or a fraction`,
            p,
          ],
          ["x, to four decimal places", round((Math.log(p) - c) / m, 4)],
        ],
        "Isolate the power of e first. Then take the natural logarithm of both sides.",
      );
    },
  },
  {
    id: "math.us-hs.skill.compare-exponential-models-at-a-strict-crossing",
    make: (form) => {
      const rows: [story: string, A: Model, B: Model][] = [
        [
          "A is the balance of a savings account and B is the price of a machine, in dollars, after t years.",
          { c: 1800, rate: 0.052 },
          { c: 2100, base: 1.03 },
        ],
        [
          "A and B are the populations of two villages after t years.",
          { c: 900, base: 1.02 },
          { c: 600, base: 1.07 },
        ],
        [
          "A and B are the numbers of cells in two dishes after t hours.",
          { c: 6, base: 4 },
          { c: 48, base: 2 },
        ],
        [
          "A and B are the masses of two samples, in grams, after t days.",
          { c: 300, rate: -0.08 },
          { c: 200, rate: -0.03 },
        ],
        [
          "A and B are the numbers of two types of insect after t weeks.",
          { c: 50, rate: 0.11 },
          { c: 320, base: 0.9 },
        ],
        [
          "A and B are the numbers of views of two videos after t days.",
          { c: 64, base: 3 },
          { c: 4, base: 6 },
        ],
        [
          "A and B are the values of two computers, in dollars, after t years.",
          { c: 1200, base: 0.95 },
          { c: 2000, base: 0.85 },
        ],
        [
          "A and B are the balances of two accounts, in dollars, after t years.",
          { c: 5000, base: 1.015 },
          { c: 3500, rate: 0.04 },
        ],
        [
          "A and B are the areas of two plants on a pond, in square meters, after t weeks.",
          { c: 15, rate: 0.3 },
          { c: 100, rate: 0.12 },
        ],
        [
          "A and B are the weekly sales of an old product and a new product after t weeks.",
          { c: 750, base: 0.8 },
          { c: 90, base: 1.1 },
        ],
        [
          "A and B are the numbers of messages in two networks after t hours.",
          { c: 3, base: 10 },
          { c: 75, base: 2 },
        ],
        [
          "A and B are the numbers of fish in two lakes after t months.",
          { c: 4000, rate: -0.05 },
          { c: 2500, rate: 0.02 },
        ],
      ];
      const [story, A, B] = rows[form];
      const crossing = Math.log(B.c / A.c) / (power(A) - power(B));
      const count = Array.from({ length: 21 }, (_, t) => t).filter(
        (t) => value(A, t) > value(B, t),
      ).length;
      return q(
        `${story} The models are A(t) = ${rule(A)} and B(t) = ${rule(B)} for t ≥ 0. Let T be the time when A(t) = B(t). Find when A is strictly greater than B.`,
        [
          ["T, to four decimal places", round(crossing, 4)],
          pick("Times when A is strictly greater than B", times, times[A.c > B.c ? 0 : 2]),
          ["Number of the times t = 0, 1, 2, …, 20 at which A is strictly greater than B", count],
        ],
        "Set the models equal and take the natural logarithm of both sides. Then test one time on each side of T.",
      );
    },
  },
  {
    id: "math.us-hs.skill.fit-a-continuous-exponential-rate",
    make: (form) => {
      const rows: [story: string, ratio: number, time: number, unit: string][] = [
        [
          "A dish has 90 cells at the start and 540 cells after 25 minutes. Use N(t) = 90e^(kt), with t in minutes.",
          6,
          25,
          "minute",
        ],
        [
          "A substance has a half-life of 5.3 years. Use N(t) = N₀e^(kt), with t in years.",
          1 / 2,
          5.3,
          "year",
        ],
        [
          "A town has 12,000 people now and 15,000 people 8 years later. Use P(t) = 12,000e^(kt), with t in years.",
          5 / 4,
          8,
          "year",
        ],
        [
          "A patient has 200 mg of a medicine in the blood. After 6 hours, 75 mg is left. Use M(t) = 200e^(kt), with t in hours.",
          3 / 8,
          6,
          "hour",
        ],
        ["An investment doubles every 9 years. Use A(t) = Pe^(kt), with t in years.", 2, 9, "year"],
        [
          "A truck loses 40% of its value in 5 years. Use V(t) = V₀e^(kt), with t in years.",
          3 / 5,
          5,
          "year",
        ],
        [
          "A rabbit population is 50 in month 3 and 400 in month 10. Use P(t) = Ce^(kt), with t in months.",
          8,
          7,
          "month",
        ],
        [
          "A signal decreases from 160 units to 20 units in 90 minutes. Use S(t) = 160e^(kt), with t in hours.",
          1 / 8,
          1.5,
          "hour",
        ],
        [
          "The number of users of an app increases by 35% in 4 months. Use U(t) = U₀e^(kt), with t in months.",
          27 / 20,
          4,
          "month",
        ],
        [
          "A block of ice has a mass of 480 g at hour 2 and 300 g at hour 14. Use M(t) = Ce^(kt), with t in hours.",
          5 / 8,
          12,
          "hour",
        ],
        [
          "A yeast culture triples every 45 minutes. Use Y(t) = Y₀e^(kt), with t in hours.",
          3,
          0.75,
          "hour",
        ],
        [
          "After 18 days, only 10% of a radioactive sample is left. Use N(t) = N₀e^(kt), with t in days.",
          1 / 10,
          18,
          "day",
        ],
      ];
      const [story, ratio, time, unit] = rows[form];
      return q(
        `${story} Find the continuous rate k.`,
        [
          [
            "Exact ratio of the later amount to the earlier amount for the given time interval",
            ratio,
          ],
          [
            `k per ${unit}, with its sign, to four decimal places`,
            round(Math.log(ratio) / time, 4),
          ],
        ],
        "The ratio equals e^(k · elapsed time). Use the time unit of the model. Then take the natural logarithm.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-and-solve-exponential-decay-equations",
    make: (form) => {
      const half = (h: number) => Math.log(1 / 2) / h;
      const k = (rate: number): Field => ["k, to five decimal places", round(rate, 5)];
      const rows: [story: string, fields: Field[]][] = [
        [
          "A patient takes 80 mg of a medicine. Its half-life in the body is 6 hours. Write N(t) = ae^(kt), with t in hours. Find when 12 mg is left.",
          [
            ["a", 80],
            k(half(6)),
            ["Time in hours, to two decimal places", round(Math.log(12 / 80) / half(6))],
          ],
        ],
        [
          "A 250-gram sample has a half-life of 14 days. Write N(t) = ae^(kt), with t in days. Find the mass after 30 days.",
          [
            ["a", 250],
            k(half(14)),
            ["Mass in grams, to the nearest tenth", round(250 * Math.exp(30 * half(14)), 1)],
          ],
        ],
        [
          "A fossil has lost 88% of its Carbon-14. The decay model is N(t) = N₀e^(−0.00012t), with t in years. Let R be the fraction of the original amount that is left. Write and solve R = e^(−0.00012t) for the age of the fossil.",
          [
            ["R, as a decimal", 0.12],
            ["Age to the nearest year", round(Math.log(0.12) / -0.00012, 0)],
          ],
        ],
        [
          "A car costs $24,000. It loses 15% of its value each year. Write V(t) = a · b^t, with t in years. Find when the value is $9,000.",
          [
            ["a", 24000],
            ["b", 0.85],
            ["Time in years, to two decimal places", round(Math.log(9 / 24) / Math.log(0.85))],
          ],
        ],
        [
          "The amount of a chemical in a lake decays exponentially. It decreases from 500 units to 320 units in 4 weeks. Write N(t) = ae^(kt), with t in weeks. Find when the amount is 50 units.",
          [
            ["a", 500],
            k(Math.log(320 / 500) / 4),
            [
              "Time in weeks from the first reading, to two decimal places",
              round((4 * Math.log(50 / 500)) / Math.log(320 / 500)),
            ],
          ],
        ],
        [
          "The signal of a satellite decays exponentially. Its half-life is 22 years. Now 35% of the original strength is left. Let R be the fraction that is left. Write and solve R = e^(kt) for the age of the signal, with t in years.",
          [
            ["R, as a decimal", 0.35],
            k(half(22)),
            ["Age in years, to the nearest tenth", round(Math.log(0.35) / half(22), 1)],
          ],
        ],
        [
          "A laboratory has 18 mg of a substance now. The substance has a half-life of 16 days. It was made 40 days ago. Write 18 = ae^(40k) and find the original mass a.",
          [
            k(half(16)),
            ["Original mass a in mg, to the nearest tenth", round(18 * 2 ** (40 / 16), 1)],
          ],
        ],
        [
          "A town has 62,000 people. The population decreases by 2.4% each year. Write P(t) = a · b^t, with t in years. Find when the population is 45,000.",
          [
            ["a", 62000],
            ["b", 0.976],
            ["Time in years, to two decimal places", round(Math.log(45 / 62) / Math.log(0.976))],
          ],
        ],
        [
          "A wooden bowl has 64% of its original Carbon-14. The decay model is N(t) = N₀e^(−0.00012t), with t in years. Let R be the fraction of the original amount that is left. Write and solve R = e^(−0.00012t) for the age of the bowl.",
          [
            ["R, as a decimal", 0.64],
            ["Age to the nearest year", round(Math.log(0.64) / -0.00012, 0)],
          ],
        ],
        [
          "A 5-kilogram sample has a half-life of 30 years. Write N(t) = ae^(kt), with t in years. Find when 4.2 kilograms of the sample has decayed.",
          [
            ["Mass left at that time in kilograms", 0.8],
            k(half(30)),
            ["Time in years, to two decimal places", round(Math.log(0.8 / 5) / half(30))],
          ],
        ],
        [
          "A 400-milligram sample has a half-life of 90 minutes. Write N(t) = ae^(kt), with t in hours. Find the mass after 5 hours.",
          [
            ["a", 400],
            k(half(1.5)),
            ["Mass in milligrams, to the nearest tenth", round(400 * Math.exp(5 * half(1.5)), 1)],
          ],
        ],
        [
          "A cleaning product kills bacteria in an exponential pattern. The number decreases from 1,200 to 900 in 10 minutes. Write N(t) = ae^(kt), with t in minutes. Find when 100 bacteria are left.",
          [
            ["a", 1200],
            k(Math.log(900 / 1200) / 10),
            [
              "Time in minutes from the start, to two decimal places",
              round((10 * Math.log(100 / 1200)) / Math.log(900 / 1200)),
            ],
          ],
        ],
      ];
      const [story, fields] = rows[form];
      return q(
        `${story} Do not round before the last step.`,
        fields,
        "Write the known amounts as an equation. Find the decay rate or factor first. Use a natural logarithm when the unknown is in the exponent.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-and-solve-exponential-growth-equations-and-inequalitie",
    make: (form) => {
      const rate = (n: number): Field => ["k, to five decimal places", round(n, 5)];
      const time = (goal: number, k: number) => Math.log(goal) / k;
      const rows: [
        story: string,
        question: string,
        first: Field,
        T: number,
        unit: string,
        answer: number,
      ][] = [
        [
          "A dish has 60 bacteria at the start and 450 bacteria after 20 minutes. Write N(t) = 60e^(kt), with t in minutes.",
          "Find when the number is greater than 3,000.",
          rate(Math.log(7.5) / 20),
          time(50, Math.log(7.5) / 20),
          "minutes",
          2,
        ],
        [
          "An account starts with $3,000. It earns 4.2% per year, compounded continuously. Write A(t) = 3,000e^(kt), with t in years.",
          "Find when the balance is less than $5,000.",
          ["k, as a decimal", 0.042],
          time(5 / 3, 0.042),
          "years",
          0,
        ],
        [
          "A town has 18,000 people. The population grows by 3% each year. Write P(t) = 18,000 · b^t, with t in years.",
          "Find when the population is at least 25,000.",
          ["b", 1.03],
          time(25 / 18, Math.log(1.03)),
          "years",
          3,
        ],
        [
          "Algae cover 35 m² of a pond. The area doubles every 8 days. Write A(t) = 35e^(kt), with t in days.",
          "Find when the area is at most 500 m².",
          rate(Math.log(2) / 8),
          time(500 / 35, Math.log(2) / 8),
          "days",
          1,
        ],
        [
          "Culture A has 90 cells at the start and 240 cells after 10 hours. Write A(t) = 90e^(kt), with t in hours. Culture B follows B(t) = 400e^(0.05t).",
          "Find when A is greater than B.",
          rate(Math.log(240 / 90) / 10),
          time(400 / 90, Math.log(240 / 90) / 10 - 0.05),
          "hours",
          2,
        ],
        [
          "A video has 1,500 views at the start and 2,100 views after 3 hours. Write V(t) = 1,500e^(kt), with t in hours.",
          "Find when the video has fewer than 12,000 views.",
          rate(Math.log(1.4) / 3),
          time(8, Math.log(1.4) / 3),
          "hours",
          0,
        ],
        [
          "A deposit of $2,500 earns 5.5% per year, compounded continuously. Write A(t) = 2,500e^(kt), with t in years.",
          "Find when the balance is at least $4,000.",
          ["k, as a decimal", 0.055],
          time(1.6, 0.055),
          "years",
          3,
        ],
        [
          "A worker earns $42,000 per year. The pay grows by 4% each year. Write S(t) = 42,000 · b^t, with t in years.",
          "Find when the pay is at most $60,000.",
          ["b", 1.04],
          time(60 / 42, Math.log(1.04)),
          "years",
          1,
        ],
        [
          "A lake has 120 fish of a new species. The number doubles every 3 years. Write N(t) = 120e^(kt), with t in years.",
          "Find when the number is greater than 5,000.",
          rate(Math.log(2) / 3),
          time(5000 / 120, Math.log(2) / 3),
          "years",
          2,
        ],
        [
          "Company A has 500 customers and grows by 6% each year. Company B has 800 customers and follows B(t) = 800(1.02)^t. Write A(t) = 500 · b^t, with t in years.",
          "Find when A has fewer customers than B.",
          ["b", 1.06],
          time(8 / 5, Math.log(1.06 / 1.02)),
          "years",
          0,
        ],
        [
          "A culture has 25 cells. The number triples every 12 hours. Write N(t) = 25e^(kt), with t in hours.",
          "Find when the number is at least 1,000.",
          rate(Math.log(3) / 12),
          time(40, Math.log(3) / 12),
          "hours",
          3,
        ],
        [
          "A forest has 2,000 deer now and 2,600 deer after 5 years. Write D(t) = 2,000e^(kt), with t in years.",
          "Find when the number of deer is at most 4,000.",
          rate(Math.log(1.3) / 5),
          time(2, Math.log(1.3) / 5),
          "years",
          1,
        ],
      ];
      const [story, question, first, T, unit, answer] = rows[form];
      return q(
        `${story} ${question} Let T be the boundary time. Use t ≥ 0. Do not round before the last step.`,
        [
          first,
          [`T in ${unit}, to two decimal places`, round(T)],
          pick("Solution of the inequality", times, times[answer]),
        ],
        "Find the growth rate or factor first. Solve the matching equation for T. Then decide which side of T satisfies the inequality.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-excluded-inputs-from-original-denominators",
    make: (form) => {
      const rows: [expression: string, ...excluded: number[]][] = [
        ["(x + 4)/(x² − 2x − 15)", -3, 5],
        ["4x(x − 6)/[10x²(x² − 9x + 18)]", 0, 3, 6],
        ["(x² − 4)/(x² + 4x + 4)", -2],
        ["[(x − 1)/(x + 6)] ÷ [(x + 3)/(x − 4)]", -6, -3, 4],
        ["(x − 2)/[(x² + 9)(2x − 7)]", 7 / 2],
        ["5/(x² + 2x) + 3/(x² − 49)", -7, -2, 0, 7],
        ["(x² − x)/(2x² + 5x − 3)", -3, 1 / 2],
        ["[(x² − 25)/(x² + x)] ÷ [(x − 5)/(x + 8)]", -8, -1, 0, 5],
        ["[(x + 2)/(3x − 12)] · [(x² − 16)/(x² + 7x + 10)]", -5, -2, 4],
        ["(x + 1)/(x³ − 9x)", -3, 0, 3],
        ["[2x/(x − 1)] ÷ [(x² + 4x − 5)/(x² + 1)]", -5, 1],
        ["7/(x² − 10x) − 4/(x² − 12x + 20)", 0, 2, 10],
      ];
      const [expression, ...excluded] = rows[form];
      return q(
        `Find every real value of x that is excluded from the original expression ${expression}. Do this before you cancel a factor. If there is only one excluded value, enter it as the least value and as the greatest value.`,
        [
          ["Number of different excluded values", excluded.length],
          ["Least excluded value", excluded[0]],
          ["Greatest excluded value", excluded[excluded.length - 1]],
        ],
        "Factor each original denominator and set each factor equal to zero. For a division, also check where the divisor equals zero.",
      );
    },
  },
  {
    id: "math.us-hs.skill.simplify-complex-fractions",
    make: (form) => {
      const rows: [expression: string, a: number, b: number, c: number, d: number][] = [
        ["[1/x + 1/2] / [1/x − 3]", 1, 2, -6, 2],
        ["[3 + 1/(x − 2)] / [5/(x − 2) − 1]", 3, -5, -1, 7],
        ["[3/(x + 2) + 2/(x − 4)] / [1/(x − 4) − 5/(x + 2)]", 5, -8, -4, 22],
        ["[(x² − 25)/(x² + 2x)] / [(2x − 10)/(3x)]", 3, 15, 2, 4],
        ["[2 − 3/(x + 1)] / [1 + 4/(x + 1)]", 2, -1, 1, 5],
        ["[x/3 − 1/2] / [x/4 + 5/6]", 4, -6, 3, 10],
        ["[3/(x − 2) + 1/(x + 2)] / [2x/(x² − 4)]", 2, 2, 1, 0],
        ["[1 − 16/x²] / [1 − 1/x − 20/x²]", 1, -4, 1, -5],
        ["[4/(x − 1) + x/(x² − 1)] / [2/(x + 1) − 5x/(x² − 1)]", 5, 4, -3, -2],
        ["[(x² + 7x + 12)/(6x)] / [(x² + x − 12)/(4x)]", 2, 6, 3, -9],
        ["[6/(x + 1) − 4] / [2 + 8/(x + 1)]", 2, -1, -1, -5],
        ["[1/x + 1/(x + 3)] / [1/x − 1/(x + 3)]", 2, 3, 0, 3],
      ];
      const [expression, ...answer] = rows[form];
      return q(
        `Simplify the complex fraction ${expression}. The square brackets show the main numerator and the main denominator. ${linearForm}`,
        linear(...answer),
        "Multiply the main numerator and the main denominator by the least common denominator of all the small fractions. Then factor and cancel.",
      );
    },
  },
  {
    id: "math.us-hs.skill.simplify-rational-expressions",
    make: (form) => {
      const rows: [expression: string, a: number, b: number, c: number, d: number][] = [
        ["(x² + 2x − 15)/(x² − 9)", 1, 5, 1, 3],
        ["(x² − 3x − 10)/(15 + 2x − x²)", 1, 2, -1, -3],
        ["(6x² + 12x)/(9x² − 36)", 2, 0, 3, -6],
        ["(x − 5)(x² + 4x − 21)/[(3 − x)(x² − 25)]", 1, 7, -1, -5],
        ["(2x² + 7x + 3)/(x² − 2x − 15)", 2, 1, 1, -5],
        ["(x² − 12x + 36)/(x² − 36)", 1, -6, 1, 6],
        ["4x(x − 7)(x² + x − 6)/[10x²(x² − 9x + 14)]", 2, 6, 5, 0],
        ["(3x² − 10x − 8)/(3x² − 7x − 6)", 1, -4, 1, -3],
        ["(24 − 5x − x²)/(x² − 9)", 1, 8, -1, -3],
        ["(x³ + 4x² − 5x)/(2x² + 10x)", 1, -1, 0, 2],
        ["(4x² − 9)/(2x² − 11x + 12)", 2, 3, 1, -4],
        ["(8x² + 16x − 120)/(12x² − 24x − 36)", 2, 10, 3, 3],
      ];
      const [expression, ...answer] = rows[form];
      return q(
        `Simplify ${expression}. ${linearForm}`,
        linear(...answer),
        "Factor the numerator and the denominator completely. If two factors are opposites, factor out −1 before you cancel.",
      );
    },
  },
  {
    id: "math.us-hs.skill.simplify-rational-expressions-by-multiplying-and-dividing",
    make: (form) => {
      const quotient = (expression: string, a: number, b: number, c: number, d: number) =>
        q(
          `Simplify ${expression}. ${linearForm}`,
          linear(a, b, c, d),
          "For a division, multiply by the reciprocal. Factor each polynomial. Then cancel common factors.",
        );
      const monomial = (expression: string, k: number, x: number, y: number, z: number) =>
        q(
          `Simplify ${expression}. Write the answer as k · x^m · y^n · z^p. An exponent can be negative.`,
          [
            ["k, as an integer or a fraction", k],
            ["m", x],
            ["n", y],
            ["p", z],
          ],
          "For a division, multiply by the reciprocal. Reduce the numbers. For each variable, add the exponents in the numerator, then subtract the exponents in the denominator.",
        );
      return [
        () => quotient("[(x² − 16)/(x² + 5x)] · [3x/(x − 4)]", 3, 12, 1, 5),
        () => quotient("[(x² + 7x + 10)/(x² − 9)] ÷ [(x + 5)/(x + 3)]", 1, 2, 1, -3),
        () => monomial("[6x³y/(5z²)] · [10z⁵/(9xy⁴)]", 4 / 3, 2, -3, 3),
        () =>
          quotient("[(4x² + 12x + 9)/(x² − 3x − 10)] ÷ [(2x² + 13x + 15)/(x² − 25)]", 2, 3, 1, 2),
        () => quotient("[(x² − 2x − 24)/(x² + 8x + 16)] · [(x² − 16)/(36 − x²)]", 1, -4, -1, -6),
        () => monomial("[12x²y⁵/(7z³)] ÷ [18x⁵y²/(35z)]", 10 / 3, -3, 3, -2),
        () => quotient("[(x² − 3x)/(x² + 6x + 8)] ÷ [(5x² − 15x)/(x² − 4)]", 1, -2, 5, 20),
        () => quotient("[(2x + 10)/(x² − x − 12)] · [(x² − 16)/(4x + 20)]", 1, 4, 2, 6),
        () => quotient("[(49 − x²)/(x² + 3x)] ÷ [(x − 7)/(6x)]", 6, 42, -1, -3),
        () => monomial("[14xy²/(15z)] · [25x³z²/(21y⁵)]", 10 / 9, 4, -3, 1),
        () => quotient("[(3x² + 8x + 4)/(x² − 1)] · [(x² + 4x − 5)/(3x² + 17x + 10)]", 1, 2, 1, 1),
        () => quotient("[(x² + x − 20)/(3x²)] ÷ [(x² − 25)/(9x²)]", 3, -12, 1, -5),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.simplify-rational-expressions-by-adding-and-subtracting",
    make: (form) => {
      const hint =
        "Factor each denominator and find the least common denominator. Rewrite each fraction. Subtract every term of a numerator after a minus sign.";
      const sum = (expression: string, a: number, b: number, c: number, d: number) =>
        q(
          `Simplify ${expression}. Write the answer in simplest form as (ax + b)/(x² + cx + d). A value can be 0.`,
          linear(a, b, c, d),
          hint,
        );
      const monomial = (expression: string, a: number, b: number, c: number) =>
        q(
          `Simplify ${expression}. Write the answer in simplest form as (ax + b)/(cx²). Use integers with no common factor and with c > 0.`,
          [
            ["a", a],
            ["b", b],
            ["c", c],
          ],
          hint,
        );
      return [
        () => sum("3/(x − 2) + 5/(x + 4)", 8, 2, 2, -8),
        () => sum("4/(x + 1) − 1/(x − 6)", 3, -25, -5, -6),
        () => sum("7/(x − 5) − 3/(x² − 25)", 7, 32, 0, -25),
        () => sum("2x/(x² − x − 6) + 1/(x − 3)", 3, 2, -1, -6),
        () => sum("1/(x² − 3x + 2) + 2/(x² − 1)", 0, 3, -1, -2),
        () => sum("6/(x − 4) + x/(16 − x²)", 5, 24, 0, -16),
        () => monomial("3/(8x²) + 5/(6x)", 20, 9, 24),
        () => monomial("7/(4x²) − 5/(6x)", -10, 21, 12),
        () => sum("(x + 1)/(x − 4) − (x − 3)/(x + 2)", 10, -10, -2, -8),
        () => sum("1/(x² + 7x + 10) − 2/(x² + 10x + 16)", 0, -1, 13, 40),
        () => sum("2/x − 5/(x + 7)", -3, 14, 7, 0),
        () => sum("6/(x² − 2x) + 3/(x − 2) − 1/x", 2, 8, -2, 0),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.graph-and-write-reciprocal-functions-by-using-transformation",
    make: (form) => {
      const write = (story: string, a: number, h: number, k: number, hint: string) =>
        q(
          `${story} Write the rule as g(x) = a/(x − h) + k.`,
          [
            ["a", a],
            ["h", h],
            ["k", k],
          ],
          hint,
        );
      const point = (story: string, a: number, h: number, k: number) =>
        write(
          story,
          a,
          h,
          k,
          "The excluded input gives h. The excluded output gives k. Substitute a point to find each value that is still unknown.",
        );
      const move = (story: string, a: number, h: number, k: number) =>
        write(
          story,
          a,
          h,
          k,
          "A vertical stretch multiplies a and k by the factor. A reflection in the x-axis changes the signs of a and k. A horizontal shift changes h. A vertical shift changes k.",
        );
      const branches = ["Upper right and lower left", "Upper left and lower right"];
      const graph = (text: string, h: number, k: number, x: number, y: number, right: boolean) =>
        q(
          `You graph g(x) = ${text} by using transformations of y = 1/x. Find the key features of the graph.`,
          [
            ["Vertical asymptote: x =", h],
            ["Horizontal asymptote: y =", k],
            [`y-coordinate of the point where x = ${show(x)}`, y],
            pick(
              "Position of the two branches relative to the point where the asymptotes cross",
              [...branches, "Upper left and upper right", "Lower left and lower right"],
              branches[right ? 0 : 1],
            ),
          ],
          "Compare the rule with a/(x − h) + k. The sign of a sets the position of the branches.",
        );
      return [
        () =>
          point(
            "A reciprocal graph has the asymptotes x = 3 and y = −1. It passes through (5, 2).",
            6,
            3,
            -1,
          ),
        () =>
          move(
            "The graph of y = 1/x is stretched vertically by a factor of 4. Then it moves 3 units left and 2 units down.",
            4,
            -3,
            -2,
          ),
        () => graph("5/(x + 2) − 3", -2, -3, 3, -2, true),
        () => graph("−8/(x − 1) + 4", 1, 4, 5, 2, false),
        () =>
          point(
            "A reciprocal graph has the asymptotes x = −4 and y = 2. It passes through (−2, −3).",
            -10,
            -4,
            2,
          ),
        () =>
          move(
            "The graph of y = 1/x is reflected in the x-axis and compressed vertically by a factor of 1/2. Then it moves 6 units right and 1 unit up.",
            -1 / 2,
            6,
            1,
          ),
        () => graph("−3/(x + 6) − 2", -6, -2, -9, -1, false),
        () =>
          move(
            "The graph of f(x) = 3/(x − 2) + 1 moves 5 units left and 4 units down. The new graph is the graph of g.",
            3,
            -3,
            -3,
          ),
        () =>
          point(
            "A reciprocal function has all real numbers except 1 as its domain and all real numbers except 5 as its range. Its graph passes through (−2, 6).",
            -3,
            1,
            5,
          ),
        () => graph("7/(x − 5) + 6", 5, 6, -2, 5, true),
        () =>
          point(
            "A reciprocal graph has the vertical asymptote x = 3. It passes through (4, −2) and (6, 4).",
            -9,
            3,
            7,
          ),
        () =>
          move(
            "The graph of f(x) = 2/(x + 1) − 5 is reflected in the x-axis. Then it moves 3 units up. The new graph is the graph of g.",
            -2,
            -1,
            8,
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.graph-reciprocal-functions-by-making-tables-of-values",
    make: (form) => {
      const rows: [
        text: string,
        name: string,
        xs: [number, number, number],
        ys: [number, number, number],
        vertical: number,
        horizontal: number,
      ][] = [
        ["Graph f(x) = 1/(x + 2).", "f", [-4, -1, 0], [-1 / 2, 1, 1 / 2], -2, 0],
        ["Graph f(x) = −1/x + 3.", "f", [-1, 1, 2], [4, 2, 5 / 2], 0, 3],
        ["Graph f(x) = 4/(x − 3).", "f", [1, 2, 5], [-2, -4, 2], 3, 0],
        ["Graph f(x) = −6/(x + 1).", "f", [-4, 0, 2], [2, -6, -2], -1, 0],
        ["Graph f(x) = 5/x − 2.", "f", [-5, 1, 2], [-3, 3, 1 / 2], 0, -2],
        ["Graph f(x) = 6/(2x − 4) + 1.", "f", [1, 3, 5], [-2, 4, 2], 2, 1],
        [
          "A 600-mile train trip starts 1 hour late. To arrive t hours after the scheduled start, the train needs an average speed of s(t) = 600/(t − 1) miles per hour. Graph the rule of s.",
          "s",
          [5, 7, 11],
          [150, 100, 60],
          1,
          0,
        ],
        ["Graph f(x) = 8/(5 − x).", "f", [1, 4, 9], [2, 8, -2], 5, 0],
        [
          "A team pays $300 for a design and $20 for each shirt. The average cost for n shirts is C(n) = 20 + 300/n dollars per shirt. Graph the rule of C.",
          "C",
          [5, 10, 30],
          [80, 50, 30],
          0,
          20,
        ],
        ["Graph f(x) = −2/(x − 4) − 3.", "f", [2, 3, 6], [-2, -1, -4], 4, -3],
        ["Graph f(x) = 3/(x + 5) + 2.", "f", [-8, -4, 1], [1, 5, 5 / 2], -5, 2],
        ["Graph f(x) = −4/(3x).", "f", [-2, 1, 4], [2 / 3, -4 / 3, -1 / 3], 0, 0],
      ];
      const [text, name, xs, ys, vertical, horizontal] = rows[form];
      const letter = name === "s" ? "t" : name === "C" ? "n" : "x";
      return q(
        `${text} Complete a table of values and find both asymptotes. Give exact values. The plot shows your points.`,
        [
          ...xs.map((x, i): Field => [`${name}(${show(x)})`, ys[i]]),
          [`Vertical asymptote: ${letter} =`, vertical],
          ["Horizontal asymptote: y =", horizontal],
        ],
        "Substitute each input. The denominator is zero at the vertical asymptote. For the horizontal asymptote, think about very large inputs.",
        graphInputs(xs, ys, "The points from your table of values."),
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-and-analyze-rational-functions-with-vertical-and-horiz",
    make: (form) => {
      const hint =
        "Use the numerator for zeros and the denominator for vertical asymptotes. Use x = 0 for the y-intercept. Compare the degrees for the horizontal asymptote.";
      const intro = (rule: string, extra = "") =>
        `You graph f(x) = ${rule}.${extra} Find the key features of the graph. Give exact values.`;
      const one = (rule: string, zero: number, y: number, v: number, h: number) =>
        q(
          intro(rule),
          [
            ["Zero of f", zero],
            ["y-intercept", y],
            ["Vertical asymptote: x =", v],
            ["Horizontal asymptote: y =", h],
          ],
          hint,
        );
      const level = (options: string[], correct: string) =>
        pick("Horizontal asymptote", options, correct);
      const reverse = (rule: string, facts: string, a: number, b: number, d: number) =>
        q(
          `The graph of f(x) = ${rule} has ${facts}. Find a, b and d.`,
          [
            ["a", a],
            ["b", b],
            ["d", d],
          ],
          "Use the vertical asymptote to find d. Use the leading coefficients to find a. Then use the last fact to find b.",
        );
      return [
        () => one("(x + 6)/(3x − 9)", -6, -2 / 3, 3, 1 / 3),
        () => one("(4x − 10)/(x + 5)", 5 / 2, -2, -5, 4),
        () =>
          q(
            intro("(2x − 6)/(x² − x − 20)"),
            [
              ["Zero of f", 3],
              ["y-intercept", 3 / 10],
              ["Left vertical asymptote: x =", -4],
              ["Right vertical asymptote: x =", 5],
              level(["y = 0", "y = 2", "y = 3/10", "None"], "y = 0"),
            ],
            hint,
          ),
        () =>
          reverse(
            "(ax + b)/(x + d)",
            "a zero at x = −4, the vertical asymptote x = 3 and the horizontal asymptote y = 2",
            2,
            8,
            -3,
          ),
        () => one("(5 − 2x)/(4x + 6)", 5 / 2, 5 / 6, -3 / 2, -1 / 2),
        () => one("(3x + 8)/(x + 20)", -8 / 3, 2 / 5, -20, 3),
        () =>
          q(
            intro("(3x² − 12)/(x² + 2x − 15)"),
            [
              ["Positive zero of f", 2],
              ["y-intercept", 4 / 5],
              ["Left vertical asymptote: x =", -5],
              ["Right vertical asymptote: x =", 3],
              ["Horizontal asymptote: y =", 3],
            ],
            hint,
          ),
        () => one("(7 − x)/(2x − 1)", 7, -7, 1 / 2, -1 / 2),
        () =>
          q(
            intro("(x² − 4)/(2x − 6)"),
            [
              ["Negative zero of f", -2],
              ["y-intercept", 2 / 3],
              ["Vertical asymptote: x =", 3],
              level(["y = 0", "y = 1/2", "y = 2/3", "None"], "None"),
            ],
            hint,
          ),
        () =>
          reverse(
            "(ax + b)/(2x + d)",
            "the vertical asymptote x = 4, the horizontal asymptote y = −3 and the y-intercept 5",
            -6,
            -40,
            -8,
          ),
        () =>
          q(
            intro("(x + 2)/(x² − 2x + 1)"),
            [
              ["Zero of f", -2],
              ["y-intercept", 2],
              ["Vertical asymptote: x =", 1],
              level(["y = 0", "y = 1", "y = 2", "None"], "y = 0"),
            ],
            hint,
          ),
        () => one("(6x + 9)/(2x − 7)", -3 / 2, -9 / 7, 7 / 2, 3),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.locate-holes-in-a-rational-graph",
    make: (form) => {
      const hint =
        "Factor and cancel. A hole occurs where cancellation removes every copy of a denominator factor. Substitute that input in the reduced rule.";
      const one = (rule: string, x: number, y: number, vertical: number) =>
        q(
          `The graph of f(x) = ${rule} has one hole and one vertical asymptote. Locate them. Give exact values.`,
          [
            ["Hole, x-coordinate", x],
            ["Hole, y-coordinate", y],
            ["Vertical asymptote: x =", vertical],
          ],
          hint,
        );
      const two = (rule: string, left: [number, number], right: [number, number]) =>
        q(
          `The graph of f(x) = ${rule} has two holes. Locate them. Give exact values.`,
          [
            ["Left hole, x-coordinate", left[0]],
            ["Left hole, y-coordinate", left[1]],
            ["Right hole, x-coordinate", right[0]],
            ["Right hole, y-coordinate", right[1]],
          ],
          hint,
        );
      return [
        () => one("(x² + 3x − 10)/(x² − 4)", 2, 7 / 4, -2),
        () => two("(x − 1)(x² + x − 12)/(x² − 4x + 3)", [1, 5], [3, 7]),
        () => one("(x + 3)/(x² + 8x + 15)", -3, 1 / 2, -5),
        () => one("(2x² − 12x)/(x² − 36)", 6, 1, -6),
        () => one("(x² + x − 6)/[(x − 2)²(x + 3)]", -3, -1 / 5, 2),
        () => two("(x² − 16)(x − 2)/(x² − 16)", [-4, -6], [4, 2]),
        () => one("(3x² − 3)/(x² − 5x + 4)", 1, -2, 4),
        () => two("(x² + x)/(x³ − 2x² − 3x)", [-1, -1 / 4], [0, -1 / 3]),
        () => one("(25 − x²)/(x² − 2x − 15)", 5, -5 / 4, -3),
        () => two("(x² + 2x)(x − 7)/(x² − 5x − 14)", [-2, -2], [7, 7]),
        () => one("(2x² + x − 1)/(2x² + 5x − 3)", 1 / 2, 3 / 7, -3),
        () => one("5x²/(x² + 4x)", 0, 0, -4),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.convert-between-degrees-and-radians",
    make: (form) => {
      const rows: [degrees: number, radians: string, n: number, d: number][] = [
        [75, "7π/9", 7, 9],
        [-160, "5π/12", 5, 12],
        [240, "−5π/4", -5, 4],
        [-36, "11π/6", 11, 6],
        [315, "−3π/5", -3, 5],
        [20, "13π/6", 13, 6],
        [-270, "7π/10", 7, 10],
        [400, "−π/15", -1, 15],
        [-72, "−17π/12", -17, 12],
        [156, "5π/2", 5, 2],
        [-225, "4π/9", 4, 9],
        [54, "−8π/3", -8, 3],
      ];
      const [degrees, radians, n, d] = rows[form];
      return q(
        `Convert ${show(degrees)}° to radians. Convert ${radians} radians to degrees. Keep the signs.`,
        [
          [`${show(degrees)}° in radians: exact number that multiplies π`, degrees / 180],
          [`${radians} radians in degrees`, (180 * n) / d],
        ],
        "A half turn is 180° or π radians. Multiply by the conversion factor that cancels the old unit.",
      );
    },
  },
  {
    id: "math.us-hs.skill.draw-a-directed-angle-in-standard-position",
    make: (form) => {
      const angle = [405, -480, 860, -415, 630, -235, 1000, -900, 215, -680, 1235, -1120][form];
      const size = Math.abs(angle);
      const end = ((angle % 360) + 360) % 360;
      const places = [...quadrants, "On an axis"];
      return q(
        `Draw an angle of ${show(angle)}° in standard position. The initial side is on the positive x-axis. Enter the direction, the complete turns and the remaining rotation to draw it.`,
        [
          choice(
            "Direction",
            angle > 0 ? "Counterclockwise" : "Clockwise",
            angle > 0 ? "Clockwise" : "Counterclockwise",
          ),
          ["Number of complete turns", Math.floor(size / 360)],
          ["Remaining rotation in degrees (positive, less than 360)", size % 360],
          pick(
            "Position of the terminal side",
            places,
            places[end % 90 === 0 ? 4 : Math.floor(end / 90)],
          ),
        ],
        "The sign gives the direction. Remove as many full turns of 360° as you can. Then follow the remaining rotation.",
        {
          kind: "angle",
          points: [],
          description: "The directed rotation that you enter, from the positive x-axis.",
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.find-arc-length-from-radius-and-radian-measure",
    make: (form) => {
      const exact = "exact number that multiplies π";
      // The arc length is (n/d)π.
      const both = (n: number, d: number, unit: string): Field[] => [
        [`Arc length in ${unit}: ${exact}`, n / d],
        [`Arc length in ${unit}, to the nearest hundredth`, round((n * Math.PI) / d)],
      ];
      const rows: [story: string, fields: Field[]][] = [
        [
          "An arm is 9 meters long. It rotates through −1.6 radians. Find the distance that its tip travels.",
          [
            ["Magnitude of the rotation in radians", 1.6],
            ["Distance in meters", 72 / 5],
          ],
        ],
        [
          "A circle has a radius of 8 cm. A central angle measures 5π/6 radians. Find the length of its arc.",
          both(20, 3, "cm"),
        ],
        [
          "A wheel has a diameter of 26 inches. It turns through 3.5 radians. Find the distance that a point on the rim travels.",
          [
            ["Radius in inches", 13],
            ["Distance in inches", 91 / 2],
          ],
        ],
        [
          "A clock has a 9 cm minute hand. It moves from 4:10 p.m. to 4:45 p.m. Find the distance that its tip travels.",
          [
            [`Magnitude of the angle in radians: ${exact}`, 7 / 6],
            [`Distance in cm: ${exact}`, 21 / 2],
          ],
        ],
        [
          "A gate is 15 feet long. It rotates through −3π/5 radians. Find the distance that its free end travels.",
          both(9, 1, "feet"),
        ],
        [
          "A Ferris wheel has a radius of 20 meters. A rider moves through 0.75 radian. Find the distance that the rider travels along the circle.",
          [["Distance in meters", 15]],
        ],
        [
          "A curved path is part of a circle with a radius of 4.5 meters. Its central angle measures 2π/9 radians. Find the length of the path.",
          both(1, 1, "meters"),
        ],
        [
          "A crane arm is 12 meters long. It rotates clockwise through an angle of −2.25 radians. Find the distance that its tip travels.",
          [
            ["Magnitude of the rotation in radians", 9 / 4],
            ["Distance in meters", 27],
          ],
        ],
        [
          "Two marks on a disk are 3 cm and 7 cm from the center. The disk turns through 5π/4 radians. Find the distance that each mark travels.",
          [
            [`Distance of the inner mark in cm: ${exact}`, 15 / 4],
            [`Distance of the outer mark in cm: ${exact}`, 35 / 4],
          ],
        ],
        [
          "A clock has a 6 cm hour hand. It moves from 1:00 p.m. to 5:30 p.m. Find the distance that its tip travels.",
          [
            [`Magnitude of the angle in radians: ${exact}`, 3 / 4],
            [`Distance in cm: ${exact}`, 9 / 2],
          ],
        ],
        [
          "A runner follows a circular track with a radius of 50 meters. She moves through 7 radians. Find the distance that she runs.",
          [["Distance in meters", 350]],
        ],
        [
          "A circle has a radius of 10 inches. A central angle measures 11π/12 radians. Find the length of its arc.",
          both(55, 6, "inches"),
        ],
      ];
      const [story, fields] = rows[form];
      return q(
        story,
        fields,
        "Multiply the radius by the magnitude of the angle in radians. A full turn is 2π radians.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-positive-and-negative-coterminal-angles",
    make: (form) => {
      const task = (angle: string, positive: string, negative: string, fields: Field[]) =>
        q(
          `Find two angles that are coterminal with ${angle}. One angle is between ${positive}. The other angle is between ${negative}.`,
          fields,
          "Add or subtract full turns until the measure is in the interval. A full turn is 360° or 2π radians.",
        );
      const degrees = (
        angle: number,
        [p, from, to]: [number, number, number],
        [n, low, high]: [number, number, number],
      ) =>
        task(
          `${show(angle)}°`,
          `${show(from)}° and ${show(to)}°`,
          `${show(low)}° and ${show(high)}°`,
          [
            ["Positive angle in degrees", p],
            ["Negative angle in degrees", n],
          ],
        );
      const radians = (angle: string, positive: string, negative: string, p: number, n: number) =>
        task(`${angle} radians`, `${positive} radians`, `${negative} radians`, [
          ["Positive angle in radians: exact number that multiplies π", p],
          ["Negative angle in radians: exact number that multiplies π", n],
        ]);
      return [
        () => degrees(-125, [235, 0, 360], [-485, -720, -360]),
        () => degrees(50, [410, 360, 720], [-310, -360, 0]),
        () => degrees(760, [40, 0, 360], [-320, -360, 0]),
        () => degrees(-400, [320, 0, 360], [-40, -360, 0]),
        () => radians("5π/6", "2π and 4π", "−2π and 0", 17 / 6, -7 / 6),
        () => degrees(-280, [80, 0, 360], [-640, -720, -360]),
        () => degrees(215, [575, 360, 720], [-145, -360, 0]),
        () => radians("−3π/4", "0 and 2π", "−4π and −2π", 5 / 4, -11 / 4),
        () => degrees(1000, [280, 0, 360], [-80, -360, 0]),
        () => degrees(-930, [150, 0, 360], [-210, -360, 0]),
        () => radians("13π/3", "0 and 2π", "−2π and 0", 1 / 3, -5 / 3),
        () => degrees(305, [1025, 720, 1080], [-55, -360, 0]),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.find-a-reference-angle",
    make: (form) => {
      const task = (angle: string, quadrant: number, fields: Field[]) =>
        q(
          `Find the reference angle for ${angle}.`,
          [pick("Position of the terminal side", quadrants, quadrants[quadrant - 1]), ...fields],
          "Find the position of the terminal side first. Then find the acute angle between it and the x-axis.",
        );
      const degrees = (angle: number, quadrant: number, reference: number, turn?: number) =>
        task(`${show(angle)}°`, quadrant, [
          ...(turn === undefined
            ? []
            : [["Coterminal angle between 0° and 360°, in degrees", turn] as Field]),
          ["Reference angle in degrees", reference],
        ]);
      const radians = (angle: string, quadrant: number, reference: number) =>
        task(`${angle} radians`, quadrant, [
          ["Reference angle in radians: exact number that multiplies π", reference],
        ]);
      return [
        () => degrees(152, 2, 28),
        () => degrees(-200, 2, 20, 160),
        () => degrees(283, 4, 77),
        () => degrees(500, 2, 40, 140),
        () => radians("5π/4", 3, 1 / 4),
        () => degrees(-75, 4, 75, 285),
        () => degrees(68, 1, 68),
        () => radians("−11π/6", 1, 1 / 6),
        () => degrees(246, 3, 66),
        () => degrees(-490, 3, 50, 230),
        () => radians("11π/3", 4, 1 / 3),
        () => degrees(790, 1, 70, 70),
      ][form]();
    },
  },
];
