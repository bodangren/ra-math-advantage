import { q, choice, round, samples, parabola, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Pt = [number, number];

const num = (n: number) => String(n).replace("-", "−");
const pt = ([x, y]: Pt) => `(${num(x)}, ${num(y)})`;

type Symbol = "<" | ">" | "≤" | "≥";
/** The fields for a solution "letter symbol number", with the integer nearest to the boundary. */
function solution(letter: string, symbol: Symbol, n: number): Field[] {
  const integer = {
    "<": Math.ceil(n) - 1,
    "≤": Math.floor(n),
    ">": Math.floor(n) + 1,
    "≥": Math.ceil(n),
  }[symbol];
  const all: Symbol[] = ["<", ">", "≤", "≥"];
  return [
    choice(
      `Symbol, with ${letter} on the left side`,
      symbol,
      ...all.filter((other) => other !== symbol),
    ),
    ["Number on the right side", n],
    [
      // The label is the same for all symbols, so it does not show the direction.
      "Integer solution nearest to the number on the right side (it can be equal to that number)",
      integer,
    ],
  ];
}

/** The part of a line inside the window −5 ≤ y ≤ 5 and −width ≤ x ≤ width. */
function segment([px, py]: Pt, [dx, dy]: Pt, width = 5): Pt[] {
  const limits = [
    dx ? [(-width - px) / dx, (width - px) / dx] : [],
    dy ? [(-5 - py) / dy, (5 - py) / dy] : [],
  ].filter((pair) => pair.length);
  const start = Math.max(...limits.map((pair) => Math.min(...pair)));
  const stop = Math.min(...limits.map((pair) => Math.max(...pair)));
  return [start, stop].map((t): Pt => [round(px + t * dx, 5), round(py + t * dy, 5)]);
}

/** Two points of a line, for the chart description. They are not the start point. */
function twoPoints([px, py]: Pt, [dx, dy]: Pt) {
  return [1, 2, -1, -2, 3, -3]
    .map((k): Pt => [px + k * dx, py + k * dy])
    .filter(([x, y]) => Math.abs(x) <= 5 && Math.abs(y) <= 5)
    .slice(0, 2)
    .map(pt)
    .join(" and ");
}

function twoLines(meet: Pt, solid: Pt, dashed: Pt): Chart {
  return {
    kind: "curve",
    points: segment(meet, solid),
    comparison: segment(meet, dashed),
    description: `A solid line through ${twoPoints(meet, solid)}. A dashed line through ${twoPoints(meet, dashed)}.`,
  };
}

const motions: [name: string, map: (p: Pt) => Pt][] = [
  ["Reflection in the x-axis", ([x, y]) => [x, 0 - y]],
  ["Reflection in the y-axis", ([x, y]) => [0 - x, y]],
  ["Rotation of 90° counterclockwise about the origin", ([x, y]) => [0 - y, x]],
  ["Rotation of 180° about the origin", ([x, y]) => [0 - x, 0 - y]],
  ["Rotation of 90° clockwise about the origin", ([x, y]) => [y, 0 - x]],
];

const set = (values: number[]) =>
  `{${[...new Set(values)]
    .sort((a, b) => a - b)
    .map(num)
    .join(", ")}}`;
/** Domain and range of a finite relation. */
function finite(pairs: Pt[]): Field[] {
  const xs = pairs.map(([x]) => x),
    ys = pairs.map(([, y]) => y),
    without = (values: number[]) => {
      const all = [...new Set(values)].sort((a, b) => a - b);
      return all.length > 1 ? all.filter((_, j) => j !== 1) : [0];
    };
  return [
    choice("Domain", set(xs), set(ys), set([...xs, ...ys]), set(without(xs))),
    choice("Range", set(ys), set(xs), set([...xs, ...ys]), set(without(ys))),
    ["How many different numbers are in the range?", new Set(ys).size],
  ];
}

export const set04: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.solve-multi-step-linear-inequalities-by-simplifying-and-collecting-terms",
    make: (form) => {
      const [text, letter, symbol, n] = (
        [
          ["3x − 5 > 8x + 10", "x", "<", -3],
          ["4.6z + 1.5 < 2.1z + 11.5", "z", "<", 4],
          ["7n + 4 − 2n ≥ 29", "n", "≥", 5],
          ["6 − 3a + 8 ≤ 2a + 44", "a", "≥", -6],
          ["−2w + 9 − 5w > −5", "w", "<", 2],
          ["10 − 4y ≤ 3y − 11 + 5y", "y", "≥", 7 / 4],
          ["5k − 12 + 3k < 2k + 30", "k", "<", 7],
          ["0.5x + 7 ≥ 2x − 8", "x", "≤", 10],
          ["0.8m − 2.4 − 0.3m > 2.1", "m", ">", 9],
          ["9 − 6p + 2p ≥ p + 44", "p", "≤", -7],
          ["15t + 4 − 9t < 12t + 1", "t", ">", 1 / 2],
          ["2c − 18 ≤ 7c + 6 − 3c", "c", "≥", -12],
        ] as [string, string, Symbol, number][]
      )[form];
      return q(
        `Solve ${text}. Write the solution with ${letter} alone on the left side.`,
        solution(letter, symbol, n),
        "Combine like terms on each side. Then collect the variable terms on one side. Check the direction of the symbol when you divide by a negative number.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-multi-step-linear-inequalities-using-the-distributive",
    make: (form) => {
      const [text, letter, symbol, n] = (
        [
          ["7 − 2(x + 4) ≥ 11", "x", "≤", -6],
          ["9n − 4(n + 3) > 8n − 6", "n", "<", -2],
          ["3(2y − 5) + 4 < 4y + 1", "y", "<", 6],
          ["−5(a − 3) ≤ 2(a + 4)", "a", "≥", 1],
          ["½(6k + 10) − 8 > k + 3", "k", ">", 3],
          ["4(3 − p) + 6p ≥ 2", "p", "≥", -5],
          ["6 − (2m − 7) < 3m + 33", "m", ">", -4],
          ["2(w − 6) − 5(w + 1) ≤ 4", "w", "≥", -7],
          ["0.4(5t − 10) + 1 ≤ 0.5t + 9", "t", "≤", 8],
          ["−3(2c + 1) + 2c > 5 − 2(c − 7)", "c", "<", -11],
          ["8(b + 1) − 3(2b − 5) < 28", "b", "<", 5 / 2],
          ["5(z − 2) ≤ 3(4 − z) + 2z + 2", "z", "≤", 4],
        ] as [string, string, Symbol, number][]
      )[form];
      return q(
        `Solve ${text}. Write the solution with ${letter} alone on the left side.`,
        solution(letter, symbol, n),
        "Multiply each term inside the parentheses by the factor in front, with its sign. Then combine like terms.",
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-a-system-solution-from-a-graph",
    make: (form) => {
      const [meet, solid, dashed, test, count] = (
        [
          [[2, 1], [1, 1], [1, -1], [4, 3], 1],
          [[-1, 3], [1, 2], [1, -1], [2, 0], 1],
          [[3, -2], [1, -2], [2, 1], [0, 0], 0],
          [[-2, -3], [1, 3], [1, 0], [-2, -3], 2],
          [[0, 4], [1, -1], [1, -3], [3, 3], 0],
          [[4, 0], [2, -1], [1, 1], [4, 0], 2],
          [[-3, 2], [0, 1], [3, -1], [0, 1], 1],
          [[1, -4], [1, 1], [1, 4], [0, -5], 1],
          [[-4, -1], [2, 1], [1, -1], [1, 3], 0],
          [[3, 3], [3, 1], [1, 2], [3, 3], 2],
          [[-1, -2], [1, -2], [3, 1], [2, -1], 1],
          [[-2, 0], [2, 3], [1, -2], [0, 3], 1],
        ] as [Pt, Pt, Pt, Pt, number][]
      )[form];
      return q(
        `The graph shows a system of two linear equations. The solid line is the graph of one equation. The dashed line is the graph of the other equation. Use the graph to find the solution of the system. Then test the point ${pt(test)}.`,
        [
          ["Solution, x-coordinate", meet[0]],
          ["Solution, y-coordinate", meet[1]],
          choice(
            `How many of the two equations does ${pt(test)} make true?`,
            String(count),
            ...["0", "1", "2"].filter((n) => n !== String(count)),
          ),
        ],
        "A point on a line makes the equation of that line true. A solution must make both equations true.",
        twoLines(meet, solid, dashed),
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-the-number-of-solutions-from-a-graph",
    make: (form) => {
      // Each line is [slope, y-intercept]. The last three numbers count the solutions (2 = infinitely many).
      const [a, b, c, ab, ac, bc] = (
        [
          [[1, 3], [1, -2], [-1, 1], 0, 1, 1],
          [[-1, 2], [-1, -3], [-1, 2], 0, 2, 0],
          [[1, 2], [-2, -1], [1, 2], 1, 2, 1],
          [[0.5, 4], [0.5, -1], [0.5, -1], 0, 0, 2],
          [[-2, 3], [1, 0], [1, 0], 1, 1, 2],
          [[1, -4], [-1, 2], [1, 1], 1, 0, 1],
          [[-0.5, 3], [2, -1], [2, -4], 1, 1, 0],
          [[0, 4], [0, -2], [0, 1], 0, 0, 0],
          [[1, 4], [0.5, -3], [-1, 0], 1, 1, 1],
          [[1, 2], [1, -1], [0.5, -4], 0, 1, 1],
          [[1, 1], [0.5, 4], [1, 1], 1, 2, 1],
          [[-1, -1], [-1, 3], [-1, 1], 0, 0, 0],
        ] as [Pt, Pt, Pt, number, number, number][]
      )[form];
      const names = ["No solution", "One solution", "Infinitely many solutions"];
      const count = (label: string, n: number) =>
        choice(label, names[n], ...names.filter((_, j) => j !== n));
      const line = ([m, k]: Pt, width: number) => segment([0, k], [1, m], width);
      const through = ([m, k]: Pt) => `${pt([-2, k - 2 * m])} and ${pt([2, k + 2 * m])}`;
      return q(
        `The graph shows parts of three lines. All three lines continue in both directions. Line A is solid and crosses the y-axis at ${num(a[1])}. Line B is solid and crosses the y-axis at ${num(b[1])}. Line C is dashed. A solid line can cover a part of a dashed line. How many solutions does each system have?`,
        [
          count("System of line A and line B", ab),
          count("System of line A and line C", ac),
          count("System of line B and line C", bc),
        ],
        "Each common point is one solution. Compare the steepness of the lines. Lines can meet outside the picture.",
        {
          kind: "curve",
          points: [...line(a, 3), ...line(b, 3)],
          split: 2,
          comparison: line(c, 5),
          description: `Solid line A goes through ${through(a)}. Solid line B goes through ${through(b)}. Dashed line C goes through ${through(c)}.`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-a-linear-equation-by-graphing-its-two-sides-as-a-system",
    make: (form) => {
      const hint =
        "Graph y = left side and y = right side. The two sides are equal where the lines have a common point.";
      if (form < 4) {
        const [left, right, a, b, x, y] = (
          [
            ["2x − 9", "3 − x", -1, 3, 4, -1],
            ["3x + 8", "−2 + x", 1, -2, -5, -7],
            ["−2x + 1", "10 + x", 1, 10, -3, 7],
            ["½x + 4", "2x − 5", 2, -5, 6, 7],
          ] as [string, string, number, number, number, number][]
        )[form];
        return q(
          `Solve ${left} = ${right} with a graph. The first line is y = ${left}. Write the second line as y = ax + b. Graph the two lines on paper and find their common point.`,
          [
            ["a", a],
            ["b", b],
            ["y-coordinate of the common point", y],
            ["Solution of the equation, x =", x],
          ],
          hint,
        );
      }
      if (form < 7) {
        const [left, right, meet, solid, dashed] = (
          [
            ["x + 2", "−2x − 1", [-1, 1], [1, 1], [1, -2]],
            ["1 − x", "½x + 4", [-2, 3], [1, -1], [2, 1]],
            ["2x − 3", "3 − x", [2, 1], [1, 2], [1, -1]],
          ] as [string, string, Pt, Pt, Pt][]
        )[form - 4];
        return q(
          `The graph shows a system for the equation ${left} = ${right}. The solid line is y = ${left}. The dashed line is y = ${right}. Use the graph to solve the equation.`,
          [
            ["Solution of the equation, x =", meet[0]],
            ["Value of each side of the equation at the solution", meet[1]],
          ],
          hint,
          twoLines(meet, solid, dashed),
        );
      }
      const [left, right, a, b, kind] = (
        [
          ["2x + 5", "2(x − 3)", 2, -6, 0],
          ["3x − 4", "−(x − 4)", -1, 4, 1],
          ["4x + 6", "2(2x + 3)", 4, 6, 2],
          ["x + 7", "3(x + 1)", 3, 3, 1],
          ["−x + 4", "5 − (x + 3)", -1, 2, 0],
        ] as [string, string, number, number, number][]
      )[form - 7];
      const meet = ["At no point", "At exactly one point", "At all points of one line"];
      const result = ["No solution", "Exactly one solution", "All real numbers are solutions"];
      return q(
        `Use a system of two lines to study the equation ${left} = ${right}. The first line is y = ${left}. Write the second line as y = ax + b. Graph the two lines on paper.`,
        [
          ["a", a],
          ["b", b],
          choice("Where do the lines meet?", meet[kind], ...meet.filter((_, j) => j !== kind)),
          choice("Solutions of the equation", result[kind], ...result.filter((_, j) => j !== kind)),
        ],
        hint,
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-the-initial-value-or-y-intercept-of-an-exponential-function",
    make: (form) => {
      const hint =
        "The y-intercept is the output for x = 0. Each nonzero base to the power 0 equals 1.";
      if (form < 4) {
        const [f, g, a, b] = (
          [
            ["4^x + 5", "−2(3^x)", 6, -2],
            ["7(½)^x − 3", "5^x − 9", 4, -8],
            ["−(6^x) + 2", "0.5(8^x)", 1, 0.5],
            ["3^(x + 2)", "10(0.9)^x + 1", 9, 11],
          ] as [string, string, number, number][]
        )[form];
        return q(
          `Find the y-intercept of the graph of each function. f(x) = ${f} and g(x) = ${g}.`,
          [
            ["y-intercept of f", a],
            ["y-intercept of g", b],
          ],
          hint,
        );
      }
      if (form === 4)
        return q(
          "An exponential function has the form y = a(b)^x. Its table shows y = 12 at x = 1, y = 36 at x = 2 and y = 108 at x = 3. Find its initial value, the output at x = 0.",
          [["Initial value", 4]],
          "Find the factor for one step to the right. Then go back one step from x = 1.",
        );
      if (form === 5)
        return q(
          "Use the graph of this exponential function to find its y-intercept.",
          [["y-intercept", 3]],
          "Find the point of the curve on the vertical axis.",
          {
            kind: "curve",
            points: samples(-3, 1.5, 45, (x) => 3 * 2 ** x),
            description:
              "An increasing exponential curve through (−1, 1.5) and (1, 6). It approaches y = 0 on the left.",
          },
        );
      if (form === 6)
        return q(
          "Use the graph of this shifted exponential function to find its y-intercept.",
          [["y-intercept", -3]],
          "Find the point of the curve on the vertical axis.",
          {
            kind: "curve",
            points: samples(-4, 3, 70, (x) => 2 ** x - 4),
            description:
              "An increasing exponential curve through (1, −2), (2, 0) and (3, 4). It approaches y = −4 on the left.",
          },
        );
      const [text, value, unit, right, ...wrong] = (
        [
          [
            "V(t) = 26,500(0.85)^t gives the value of a car in dollars, t years after a person buys it.",
            26500,
            "dollars",
            "The value of the car when the person buys it",
            "The value of the car after 1 year",
            "The value that the car loses each year",
          ],
          [
            "B(h) = 350(2^h) gives the number of bacteria in a dish, h hours after noon.",
            350,
            "bacteria",
            "The number of bacteria at noon",
            "The number of bacteria added each hour",
            "The number of bacteria at 1 p.m.",
          ],
          [
            "T(m) = 68(0.94)^m + 21 gives the temperature of a drink in °C, m minutes after a person pours it.",
            89,
            "°C",
            "The temperature of the drink when the person pours it",
            "The temperature of the room",
            "The temperature that the drink loses each minute",
          ],
          [
            "A(t) = 1,200(1.04)^t gives the balance of an account in dollars, t years after the first deposit.",
            1200,
            "dollars",
            "The amount of the first deposit",
            "The interest for the first year",
            "The balance after 1 year",
          ],
          [
            "P(y) = 900(1.5)^y + 100 gives the number of fish in a lake, y years after 2020.",
            1000,
            "fish",
            "The number of fish in 2020",
            "The number of fish in 2021",
            "The number of fish added each year",
          ],
        ] as [string, number, string, string, string, string][]
      )[form - 7];
      return q(
        `${text} Find and interpret the initial value.`,
        [
          [`Initial value (${unit})`, value],
          choice("Meaning of the initial value", right, ...wrong),
        ],
        hint,
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-an-exponential-model-for-time-with-technology",
    make: (form) => {
      const [text, fields] = (
        [
          [
            "y = 40(0.5)^(x/8) gives the milligrams of a substance left after x days.",
            [
              ["Time until 3 mg is left (days, to the nearest tenth)", 29.9],
              ["First whole number of days with less than 3 mg left", 30],
            ],
          ],
          [
            "The value of an investment after x years is y = 2,400(0.95)^x dollars.",
            [
              [
                "Time until the value is half of its starting value (years, to the nearest tenth)",
                13.5,
              ],
            ],
          ],
          [
            "The balance of an account after t years is A = 850(1.06)^t dollars.",
            [
              ["Time until the balance is $2,000 (years, to the nearest tenth)", 14.7],
              ["First whole number of years with a balance above $2,000", 15],
            ],
          ],
          [
            "N = 120(2)^(h/3) gives the number of bacteria after h hours.",
            [["Time until there are 5,000 bacteria (hours, to the nearest tenth)", 16.1]],
          ],
          [
            "The population of a town t years from now is P = 15,000(1.025)^t.",
            [
              [
                "Time until the population is three times its present size (years, to the nearest tenth)",
                44.5,
              ],
            ],
          ],
          [
            "T = 70(0.92)^m + 20 gives the temperature of a drink in °C after m minutes.",
            [["Time until the temperature is 45 °C (minutes, to the nearest tenth)", 12.3]],
          ],
          [
            "After t years, account A has 500(1.08)^t dollars and account B has 800(1.03)^t dollars.",
            [
              ["Time until the balances are equal (years, to the nearest tenth)", 9.9],
              ["First whole number of years when account A has more than account B", 10],
            ],
          ],
          [
            "M = 300(0.82)^h gives the milligrams of a medicine left in the body after h hours.",
            [
              ["Time until 50 mg is left (hours, to the nearest tenth)", 9],
              ["First whole number of hours with less than 50 mg left", 10],
            ],
          ],
          [
            "A = 5,000(1.005)^(12t) gives the balance of an account in dollars after t years.",
            [["Time until the balance is $8,000 (years, to the nearest tenth)", 7.9]],
          ],
          [
            "P = 100(0.5)^(t/5,730) gives the percent of carbon-14 left in a bone after t years.",
            [["Age of a bone with 30% of its carbon-14 left (to the nearest year)", 9953]],
          ],
          [
            "F = 640(1.35)^w gives the number of followers of a page after w weeks.",
            [
              ["Time until the page has 10,000 followers (weeks, to the nearest tenth)", 9.2],
              ["First whole number of weeks with more than 10,000 followers", 10],
            ],
          ],
          [
            "V = 32,000(0.87)^t gives the value of a truck in dollars after t years.",
            [
              ["Time until the value is $12,000 (years, to the nearest tenth)", 7],
              ["First whole number of years with a value below $12,000", 8],
            ],
          ],
        ] as [string, Field[]][]
      )[form];
      return q(
        `${text} Use a graphing tool or a calculator to solve for time.`,
        fields,
        "Graph the model and a second curve for the target. Read the input at the intersection. Check the output on each side of that input.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-an-exponential-growth-or-decay-model-from-context",
    make: (form) => {
      const [text, model, a, b, c] = (
        [
          [
            "Noah buys a van for $28,500. Its value decreases by 14% each year. Let y be the value in dollars after x years.",
            "a(b)^x",
            28500,
            86 / 100,
          ],
          [
            "A town has 6,400 people. Its population increases by 2.5% each year. Let y be the population after x years.",
            "a(b)^x",
            6400,
            1025 / 1000,
          ],
          [
            "A dish starts with 75 bacteria. The number of bacteria triples each hour. Let y be the number after x hours.",
            "a(b)^x",
            75,
            3,
          ],
          [
            "A patient takes 480 mg of a medicine. The body removes one quarter of the remaining medicine each hour. Let y be the milligrams left after x hours.",
            "a(b)^x",
            480,
            3 / 4,
          ],
          [
            "Mia deposits $1,500. The account pays 4% interest per year, compounded quarterly. Let y be the balance in dollars after x years.",
            "a(b)^(cx)",
            1500,
            101 / 100,
            4,
          ],
          [
            "A sample has 60 grams of a radioactive substance. One half of the substance decays every 12 days. Let y be the grams left after x days.",
            "a(b)^(x/c)",
            60,
            1 / 2,
            12,
          ],
          [
            "A club has 200 members now. After 1 year it has 230 members. The number of members increases by the same percent each year. Let y be the number of members after x years.",
            "a(b)^x",
            200,
            115 / 100,
          ],
          [
            "A city has 52,000 people. Its population decreases by 0.6% each year. Let y be the population after x years.",
            "a(b)^x",
            52000,
            994 / 1000,
          ],
          [
            "A laptop loses 20% of its value each year. One year after its purchase it is worth $720. Let y be the value in dollars x years after the purchase.",
            "a(b)^x",
            900,
            8 / 10,
          ],
          [
            "A video has 40 views. The number of views increases by 150% each week. Let y be the number of views after x weeks.",
            "a(b)^x",
            40,
            25 / 10,
          ],
          [
            "A ball falls from a height of 10 feet. After each bounce it rises to 70% of its previous height. Let y be the height in feet that it reaches after bounce number x.",
            "a(b)^x",
            10,
            7 / 10,
          ],
          [
            "Ava owes $3,200 on a credit card and makes no payments. The card charges 18% interest per year, compounded monthly. Let y be the debt in dollars after x years.",
            "a(b)^(cx)",
            3200,
            1015 / 1000,
            12,
          ],
        ] as [string, string, number, number, number?][]
      )[form];
      return q(
        `${text} Write the model y = ${model}.${model === "a(b)^(x/c)" ? " Use b for the factor for one full period of c days." : ""}${model === "a(b)^(cx)" ? " Use c for the number of interest periods in one year." : ""}`,
        [["a", a], ["b", b], ...(c ? [["c", c] as Field] : [])],
        "Find the starting amount. Then find the factor that multiplies the amount in each period. Start from 100% for a percent change.",
      );
    },
  },
  {
    id: "math.us-hs.skill.use-the-distance-formula-to-find-the-distance-between-two-po",
    make: (form) => {
      const [text, fields] = (
        [
          ["Find the distance between the points (3, −2) and (8, 10).", [["Distance (units)", 13]]],
          ["Find the distance between the points (−4, 5) and (2, −3).", [["Distance (units)", 10]]],
          [
            "Find the length of the segment with endpoints (−6, −7) and (9, 1).",
            [["Length (units)", 17]],
          ],
          [
            "Find the distance between the points (1.5, 2) and (−1, −4).",
            [["Distance (units)", 6.5]],
          ],
          [
            "Find the distance between the points (−3, 4) and (4, −20).",
            [["Distance (units)", 25]],
          ],
          [
            "Find the distance between the points (2, 7) and (5, 1). Write the distance as a√b in simplest form.",
            [
              ["a", 3],
              ["b", 5],
            ],
          ],
          [
            "Find the length of the segment with endpoints (−5, 3) and (1, −3). Write the length as a√b in simplest form.",
            [
              ["a", 6],
              ["b", 2],
            ],
          ],
          [
            "Find the distance between the points (0, −4) and (7, 1).",
            [["Distance (units, to the nearest tenth)", 8.6]],
          ],
          [
            "On a map grid, a school is at (−2, −1) and a library is at (7, 11). One grid unit represents 50 meters. Find the straight distance.",
            [
              ["Distance in grid units", 15],
              ["Distance in meters", 750],
            ],
          ],
          [
            "A drone is at P(1, −2). It can fly to Q(7, 6) or to R(−8, 10). Find each distance.",
            [
              ["Distance from P to Q (units)", 10],
              ["Distance from P to R (units)", 15],
            ],
          ],
          [
            "Find the distance between the points (1/2, −1) and (2, 1).",
            [["Distance (units)", 5 / 2]],
          ],
          [
            "Find the length of the segment with endpoints (−10, −3) and (10, 18).",
            [["Length (units)", 29]],
          ],
        ] as [string, Field[]][]
      )[form];
      return q(
        text,
        fields,
        "Subtract the x-coordinates and subtract the y-coordinates. Square both differences, add them and take the square root.",
      );
    },
  },
  {
    id: "math.us-hs.skill.use-the-midpoint-formula-to-find-the-coordinates-of-the-midp",
    make: (form) => {
      const ask = (what: string, x: number, y: number): Field[] => [
        [`${what}, x-coordinate`, x],
        [`${what}, y-coordinate`, y],
      ];
      const [text, fields] = (
        [
          [
            "A segment has endpoints (−5, 7) and (9, −1). Find its midpoint.",
            ask("Midpoint", 2, 3),
          ],
          [
            "A segment has endpoints (4, −6) and (−10, −8). Find its midpoint.",
            ask("Midpoint", -3, -7),
          ],
          [
            "Find the midpoint of the segment from (3, 5) to (8, −2).",
            ask("Midpoint", 11 / 2, 3 / 2),
          ],
          [
            "Find the midpoint of the segment from (−7, 1) to (−2, −6).",
            ask("Midpoint", -9 / 2, -5 / 2),
          ],
          [
            "The segment from C(−12, 4) to D(6, −14) is a diameter of a circle. The center is the midpoint of the diameter. Find the center.",
            ask("Center", -3, -5),
          ],
          [
            "A straight fence goes from (15, 40) to (85, −10) on a plan in meters. A gate is at the middle of the fence. Find the position of the gate.",
            ask("Gate", 50, 15),
          ],
          [
            "Find the midpoint of the segment from (1.2, −3.4) to (2.8, 5).",
            ask("Midpoint", 2, 8 / 10),
          ],
          [
            "Find the midpoint of the segment from (1/2, −2) to (5/2, 7).",
            ask("Midpoint", 3 / 2, 5 / 2),
          ],
          [
            "A segment has endpoints (0, −9) and (−11, 0). Find its midpoint.",
            ask("Midpoint", -11 / 2, -9 / 2),
          ],
          [
            "A segment has endpoints A(−8, 6) and B(4, −10). M is the midpoint of segment AB. N is the midpoint of segment AM. Find M and N.",
            [...ask("M", -2, -2), ...ask("N", -5, 2)],
          ],
          [
            "Triangle ABC has vertices A(2, 9), B(−6, −1) and C(10, −5). A segment from A goes to the midpoint of side BC. Find that midpoint.",
            ask("Midpoint of BC", 2, -3),
          ],
          [
            "A segment has endpoints (100, −35) and (−64, −85). Find its midpoint.",
            ask("Midpoint", 18, -60),
          ],
        ] as [string, Field[]][]
      )[form];
      return q(
        text,
        fields,
        "Add the two x-coordinates and divide by 2. Do the same with the two y-coordinates.",
      );
    },
  },
  {
    id: "math.us-hs.skill.apply-reflections-translations-and-rotations-to-figures-on-t",
    make: (form) => {
      const [a, b, c, text, map] = (
        [
          [[2, 1], [-3, 4], [5, 6], "a reflection in the x-axis", motions[0][1]],
          [
            [-4, 3],
            [1, 7],
            [2, -5],
            "a rotation of 90° counterclockwise about the origin",
            motions[2][1],
          ],
          [
            [0, 5],
            [6, 2],
            [3, -1],
            "a translation along the vector ⟨−4, 3⟩",
            ([x, y]: Pt) => [x - 4, y + 3],
          ],
          [[-7, 2], [-1, 6], [3, -8], "a reflection in the y-axis", motions[1][1]],
          [[5, -2], [8, 4], [-1, 9], "a rotation of 180° about the origin", motions[3][1]],
          [
            [-6, -3],
            [-2, 1],
            [4, -7],
            "a rotation of 90° clockwise about the origin",
            motions[4][1],
          ],
          [
            [1, -4],
            [7, 0],
            [-3, 8],
            "a translation of 6 units to the left and 5 units down",
            ([x, y]: Pt) => [x - 6, y - 5],
          ],
          [[3, -9], [-5, -1], [0, -6], "a reflection in the x-axis", motions[0][1]],
          [
            [7, 3],
            [2, -6],
            [9, -4],
            "a rotation of 270° counterclockwise about the origin",
            motions[4][1],
          ],
          [[4, 8], [-9, 5], [6, -2], "a reflection in the y-axis", motions[1][1]],
          [
            [-8, -5],
            [-3, 2],
            [0, 4],
            "a translation along the vector ⟨7, −2⟩",
            ([x, y]: Pt) => [x + 7, y - 2],
          ],
          [
            [6, -7],
            [-2, -9],
            [10, 1],
            "a rotation of 90° counterclockwise about the origin",
            motions[2][1],
          ],
        ] as [Pt, Pt, Pt, string, (p: Pt) => Pt][]
      )[form];
      const imageA = map(a),
        imageC = map(c);
      return q(
        `Triangle ABC has vertices A${pt(a)}, B${pt(b)} and C${pt(c)}. Triangle A′B′C′ is its image after ${text}. Find A′ and C′.`,
        [
          ["x-coordinate of A′", imageA[0]],
          ["y-coordinate of A′", imageA[1]],
          ["x-coordinate of C′", imageC[0]],
          ["y-coordinate of C′", imageC[1]],
        ],
        "Sketch the triangle first. Apply the same rule to each vertex. Check the position of the image in your sketch.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-rigid-motions-reflection-translation-rotation-from",
    make: (form) => {
      const shift = (h: number, k: number): [string, (p: Pt) => Pt] => [
        "Translation",
        ([x, y]) => [x + h, y + k],
      ];
      const [a, b, c, d, [name, map]] = (
        [
          [[1, 2], [3, 5], [4, 1], [6, -3], motions[1]],
          [[-4, 1], [-2, 4], [0, 2], [3, 7], shift(4, -5)],
          [[1, 1], [4, 2], [2, 5], [-6, 2], motions[2]],
          [[-3, 1], [-1, 5], [2, 2], [4, -8], motions[0]],
          [[1, 1], [5, 2], [2, 4], [-7, 3], motions[3]],
          [[-4, 1], [-1, 2], [-2, 5], [8, 3], motions[4]],
          [[1, -4], [4, -1], [5, -3], [-2, 6], shift(-5, 4)],
          [[-2, 1], [-5, 2], [-3, 4], [5, 9], motions[3]],
          [[-4, -3], [-1, -1], [-2, -5], [7, 4], motions[1]],
          [[1, -2], [5, -1], [3, -4], [4, 6], motions[4]],
          [[0, -1], [3, -4], [5, -2], [-9, 5], motions[0]],
          [[-1, -3], [-4, -1], [-2, -5], [2, -7], motions[2]],
        ] as [Pt, Pt, Pt, Pt, [string, (p: Pt) => Pt]][]
      )[form];
      const [ia, ib, ic, id] = [a, b, c, d].map(map);
      const names = [...motions.map(([other]) => other), "Translation"];
      const corners = `A${pt(a)}, B${pt(b)} and C${pt(c)}`,
        image = `A′${pt(ia)}, B′${pt(ib)} and C′${pt(ic)}`;
      return q(
        `The solid triangle has vertices ${corners}. One rigid motion maps it to the dashed triangle with vertices ${image}. The two axes can have different scales, so use the coordinates. Identify the rigid motion. Then apply the same motion to the point D${pt(d)}.`,
        [
          choice("Rigid motion", name, ...names.filter((other) => other !== name)),
          ["x-coordinate of D′", id[0]],
          ["y-coordinate of D′", id[1]],
        ],
        "Compare the coordinates of each vertex with the coordinates of its image. One rule must fit all three vertices.",
        {
          kind: "curve",
          points: [a, b, c, a],
          comparison: [ia, ib, ic, ia],
          description: `A solid triangle with vertices ${corners}. A dashed triangle with vertices ${image}.`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-the-coordinates-of-the-image-of-a-point-after-a-re",
    make: (form) => {
      const [points, line, images] = (
        [
          [[["K", 8, -3]], "the line y = 2", [[8, 7]]],
          [[["S", -7, 1]], "the line x = 3", [[13, 1]]],
          [[["P", 4, 9]], "the line y = −1", [[4, -11]]],
          [[["T", -5, -6]], "the line x = −2", [[1, -6]]],
          [[["R", 0, -4]], "the line y = −7", [[0, -10]]],
          [[["B", 11, 2]], "the vertical line through (4, −9)", [[-3, 2]]],
          [
            [
              ["P", -3, 5],
              ["Q", 2, -1],
            ],
            "the line x = 1",
            [
              [5, 5],
              [0, -1],
            ],
          ],
          [[["G", 6, 0.5]], "the line y = 3", [[6, 5.5]]],
          [[["H", -9, -8]], "the horizontal line 3 units below the x-axis", [[-9, 2]]],
          [
            [
              ["M", -4, 0],
              ["N", 3, 6],
            ],
            "the line y = 4",
            [
              [-4, 8],
              [3, 2],
            ],
          ],
          [[["W", -1, 10]], "the line x = −6", [[-11, 10]]],
          [[["C", 2, 7]], "the line x = 2.5", [[3, 7]]],
        ] as [[string, number, number][], string, Pt[]][]
      )[form];
      const list = points.map(([name, x, y]) => `${name}${pt([x, y])}`).join(" and ");
      return q(
        `Reflect the ${points.length > 1 ? "points" : "point"} ${list} in ${line}. Find the coordinates of ${points.length > 1 ? "each image" : "the image"}.`,
        points.flatMap(([name], j): Field[] => [
          [`x-coordinate of ${name}′`, images[j][0]],
          [`y-coordinate of ${name}′`, images[j][1]],
        ]),
        "Find the distance from the point to the line. The image is the same distance from the line on the opposite side.",
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-whether-a-figure-has-rotational-symmetry-and-justi",
    make: (form) => {
      // The angles are a turn that works (if there is one) and turns that do not work.
      const hexagon =
        "A regular hexagon is divided into 6 equal triangles by segments from its center to its vertices.";
      const [text, order, works, ...fails] = (
        [
          [
            "A fan has 4 identical curved blades with equal spaces between them. All blades curve in the same direction.",
            4,
            180,
            120,
          ],
          [
            "An isosceles trapezoid has parallel sides of 6 cm and 10 cm. Its other two sides are 5 cm each.",
            1,
            0,
            180,
            90,
          ],
          ["A parallelogram has sides of 5 cm and 8 cm. Its angles are 60° and 120°.", 2, 180, 90],
          [
            "A kite has two sides of 4 cm that meet at one vertex. Its other two sides are 7 cm and meet at the opposite vertex.",
            1,
            0,
            180,
            90,
          ],
          ["A regular pentagon has no marks on it.", 5, 144, 90],
          [`${hexagon} One triangle is red. The other 5 triangles are white.`, 1, 0, 60, 180],
          [
            `${hexagon} The triangles are red, white, red, white, red and white in order around the center.`,
            3,
            240,
            60,
          ],
          ["A regular polygon has 12 sides and no marks on it.", 12, 90, 45],
          [
            "A wheel has 9 identical straight spokes. The angles between neighboring spokes are equal.",
            9,
            120,
            90,
          ],
          [
            "A pinwheel has 5 blades with equal spaces between them. Four blades are 10 cm long. One blade is 14 cm long.",
            1,
            0,
            72,
            180,
          ],
          ["A plain regular octagon has sides of 3 cm.", 8, 135, 60],
          ["A paper snowflake has 6 identical arms with equal spaces between them.", 6, 120, 90],
        ] as [string, number, number, ...number[]][]
      )[form];
      const yes = (angle: number) =>
        `Yes, because a turn of ${angle}° about its center maps it onto itself`;
      const no = "No, because only a full turn of 360° maps it onto itself";
      return q(
        `${text} Does the figure have rotational symmetry? Choose the answer with a correct reason. Then find the order and the smallest turn.`,
        [
          choice(
            "Answer and reason",
            order > 1 ? yes(works) : no,
            ...(order > 1 ? [no] : []),
            ...fails.map(yes),
            "Yes, because each figure with a line of symmetry has rotational symmetry",
          ),
          [
            "Order: the number of different turns, more than 0° and up to and including 360°, that map the figure onto itself",
            order,
          ],
          ["Smallest turn of more than 0° that maps the figure onto itself (degrees)", 360 / order],
        ],
        "Imagine that you turn a copy of the figure on top of the original. Count each position where the two match during one full turn.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-unknown-side-lengths-in-right-triangles-using-the-pytha",
    make: (form) => {
      const [text, fields] = (
        [
          [
            "A right triangle has one leg of 20 cm and a hypotenuse of 29 cm. Find the other leg.",
            [["Other leg (cm)", 21]],
          ],
          [
            "The legs of a right triangle are 9 m and 40 m. Find the hypotenuse.",
            [["Hypotenuse (m)", 41]],
          ],
          [
            "A ladder is 17 feet long. It leans against a vertical wall. Its foot is on level ground, 8 feet from the wall. How high does the ladder reach?",
            [["Height on the wall (feet)", 15]],
          ],
          [
            "The legs of a right triangle are 7 cm and 9 cm. Find the hypotenuse.",
            [["Hypotenuse (cm, to the nearest tenth)", 11.4]],
          ],
          [
            "The longest side of a right triangle is 15 in. One of the shorter sides is 10 in. Find the third side.",
            [["Third side (in., to the nearest tenth)", 11.2]],
          ],
          [
            "A rectangular screen is 48 inches wide and 36 inches tall. Find the length of its diagonal.",
            [["Diagonal (inches)", 60]],
          ],
          [
            "An isosceles triangle has two sides of 25 cm and a base of 14 cm. The height to the base divides the base into two equal parts. Find that height.",
            [["Height (cm)", 24]],
          ],
          [
            "The legs of a right triangle are 1.5 m and 2 m. Find the hypotenuse.",
            [["Hypotenuse (m)", 2.5]],
          ],
          [
            "A right triangle has a hypotenuse of 6.5 cm and a leg of 2.5 cm. Find the other leg.",
            [["Other leg (cm)", 6]],
          ],
          [
            "The legs of a right triangle are 4 cm and 8 cm. Write the hypotenuse as a√b in simplest form.",
            [
              ["a", 4],
              ["b", 5],
            ],
          ],
          [
            "A boat travels 24 km due east. Then it travels 45 km due north. Find its straight distance from the start.",
            [["Distance from the start (km)", 51]],
          ],
          [
            "In triangle PQR, angle Q is a right angle. PR = 12 cm and PQ = 7 cm. Find QR.",
            [["QR (cm, to the nearest tenth)", 9.7]],
          ],
        ] as [string, Field[]][]
      )[form];
      return q(
        text,
        fields,
        "Decide first if the unknown side is a leg or the hypotenuse. The hypotenuse is opposite the right angle.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-missing-side-lengths-in-45-45-90-and-30-60-90-triangles",
    make: (form) => {
      const [text, sides] = (
        [
          [
            "A 45°-45°-90° triangle has a leg of 7 cm. Find the hypotenuse.",
            [["Hypotenuse", 7, 2]],
          ],
          [
            "A 30°-60°-90° triangle has a hypotenuse of 18 cm. Find both legs.",
            [
              ["Shorter leg", 9, 1],
              ["Longer leg", 9, 3],
            ],
          ],
          [
            "The hypotenuse of a 45°-45°-90° triangle is 16 cm. Find the length of one leg.",
            [["Leg", 8, 2]],
          ],
          [
            "The shorter leg of a 30°-60°-90° triangle is 5 cm. Find the other two sides.",
            [
              ["Longer leg", 5, 3],
              ["Hypotenuse", 10, 1],
            ],
          ],
          [
            "The side opposite the 60° angle of a 30°-60°-90° triangle is 12 cm. Find the other two sides.",
            [
              ["Shorter leg", 4, 3],
              ["Hypotenuse", 8, 3],
            ],
          ],
          [
            "The hypotenuse of a 45°-45°-90° triangle is 10√2 cm. Find the length of one leg.",
            [["Leg", 10, 1]],
          ],
          [
            "A 45°-45°-90° triangle has a leg of 3√2 cm. Find the hypotenuse.",
            [["Hypotenuse", 6, 1]],
          ],
          [
            "The longer leg of a 30°-60°-90° triangle is 6√3 cm. Find the other two sides.",
            [
              ["Shorter leg", 6, 1],
              ["Hypotenuse", 12, 1],
            ],
          ],
          [
            "A square has sides of 11 cm. Its diagonal divides it into two 45°-45°-90° triangles. Find the diagonal.",
            [["Diagonal", 11, 2]],
          ],
          [
            "An equilateral triangle has sides of 14 cm. Its height divides it into two 30°-60°-90° triangles. Find the height.",
            [["Height", 7, 3]],
          ],
          [
            "The hypotenuse of a 45°-45°-90° triangle is 9 cm. Find the length of one leg.",
            [["Leg", 9 / 2, 2]],
          ],
          [
            "The longer leg of a 30°-60°-90° triangle is 10 cm. Find the other two sides.",
            [
              ["Shorter leg", 10 / 3, 3],
              ["Hypotenuse", 20 / 3, 3],
            ],
          ],
        ] as [string, [string, number, number][]][]
      )[form];
      return q(
        `${text} Write each length in centimeters as a√b in simplest form. The number a can be an integer or a fraction. For a length with no radical, use b = 1.`,
        sides.flatMap(([side, a, b]): Field[] => [
          [`${side}, a`, a],
          [`${side}, b`, b],
        ]),
        "Mark the known side in a sketch. Decide which angle is opposite it. Then use the ratio of the sides for that type of triangle.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-trigonometric-ratios-sine-cosine-tangent-for-acute-angl",
    make: (form) => {
      const three = (
        name: string,
        opposite: number,
        adjacent: number,
        hypotenuse: number,
      ): Field[] => [
        [`sin ${name}`, opposite / hypotenuse],
        [`cos ${name}`, adjacent / hypotenuse],
        [`tan ${name}`, opposite / adjacent],
      ];
      const [text, fields] = (
        [
          [
            "Triangle ABC has a right angle at C. AC = 15 cm and BC = 8 cm. Find sin A, cos A and tan A.",
            three("A", 8, 15, 17),
          ],
          [
            "Triangle ABC has a right angle at C. AB = 25 cm and AC = 7 cm. Find sin A, cos A and tan A.",
            three("A", 24, 7, 25),
          ],
          [
            "Triangle ABC has a right angle at C. AC = 20 cm and BC = 21 cm. Find sin B, cos B and tan B.",
            three("B", 20, 21, 29),
          ],
          [
            "Angle A is an acute angle of a right triangle, and sin A = 5/13. Find cos A and tan A.",
            [
              ["cos A", 12 / 13],
              ["tan A", 5 / 12],
            ],
          ],
          [
            "Angle θ is an acute angle of a right triangle, and tan θ = 9/40. Find sin θ and cos θ.",
            [
              ["sin θ", 9 / 41],
              ["cos θ", 40 / 41],
            ],
          ],
          [
            "Angle B is an acute angle of a right triangle, and cos B = 3/5. Find sin B and tan B.",
            [
              ["sin B", 4 / 5],
              ["tan B", 4 / 3],
            ],
          ],
          [
            "Triangle DEF has a right angle at E. DE = 6 m and EF = 8 m. Find sin F, cos F and tan F.",
            three("F", 6, 8, 10),
          ],
          [
            "In a right triangle, the leg opposite angle θ is 12 cm and the hypotenuse is 37 cm. Find sin θ, cos θ and tan θ.",
            three("θ", 12, 35, 37),
          ],
          [
            "A right triangle has sides of 11 cm, 60 cm and 61 cm. Angle θ is its smallest angle. Find sin θ, cos θ and tan θ.",
            three("θ", 11, 60, 61),
          ],
          [
            "The legs of a right triangle are 10 cm and 24 cm. Angle θ is the larger acute angle. Find sin θ, cos θ and tan θ.",
            three("θ", 24, 10, 26),
          ],
          [
            "Triangle ABC has a right angle at C. AC = 2 m and BC = 1.5 m. Find sin A, sin B and tan B.",
            [
              ["sin A", 3 / 5],
              ["sin B", 4 / 5],
              ["tan B", 4 / 3],
            ],
          ],
          [
            "In a right triangle, the leg adjacent to angle θ is 16 cm and the hypotenuse is 34 cm. Find sin θ, cos θ and tan θ.",
            three("θ", 30, 16, 34),
          ],
        ] as [string, Field[]][]
      )[form];
      return q(
        `${text} Give each ratio as an exact fraction.`,
        fields,
        "Sketch the triangle. Mark the opposite leg, the adjacent leg and the hypotenuse for the named angle. Find the missing side first.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-and-name-circles-radii-chords-and-diameters-use-the",
    make: (form) => {
      const [center, places, segments, diameter, chord, radii, fact, label, length] = (
        [
          [
            "R",
            "Points A, B and Y lie on the circle.",
            ["AB", "RY", "AY", "RA"],
            "AB",
            "AY",
            2,
            "AB passes through R and is 18 mm long.",
            "Radius (mm)",
            9,
          ],
          [
            "K",
            "Points C, D, E and F lie on the circle.",
            ["KC", "CD", "EF", "KE", "KF"],
            "EF",
            "CD",
            3,
            "EF passes through K. KC is 7 cm long.",
            "Diameter (cm)",
            14,
          ],
          [
            "P",
            "Points M, N and Q lie on the circle. Point T lies outside the circle.",
            ["PM", "PT", "NQ", "MQ"],
            "MQ",
            "NQ",
            1,
            "MQ passes through P and is 25 m long.",
            "Radius (m)",
            12.5,
          ],
          [
            "O",
            "Points G, H and J lie on the circle.",
            ["GH", "OJ", "OG", "OH", "HJ"],
            "HJ",
            "GH",
            3,
            "HJ passes through O. OG is 4.5 in. long.",
            "Length of HJ (in.)",
            9,
          ],
          [
            "S",
            "Points U, V, W and X lie on the circle.",
            ["UV", "SW", "WX", "SU"],
            "WX",
            "UV",
            2,
            "WX passes through S. The radius is 3x + 1 cm and the diameter is 8x − 6 cm.",
            "Radius (cm)",
            13,
          ],
          [
            "C",
            "Points D, E and F lie on the circle. Point B lies inside the circle, but it is not the center.",
            ["CB", "DE", "CF", "EF"],
            "DE",
            "EF",
            1,
            "DE passes through C. CF is 11 ft long.",
            "Length of DE (ft)",
            22,
          ],
          [
            "T",
            "Points A, B, L and N lie on the circle.",
            ["TL", "LN", "AB", "TB", "TN"],
            "LN",
            "AB",
            3,
            "LN passes through T. TB is x + 9 mm long and LN is 5x mm long.",
            "Diameter (mm)",
            30,
          ],
          [
            "Q",
            "Points E, H and Z lie on the circle.",
            ["EZ", "QH", "EH", "QZ"],
            "EH",
            "EZ",
            2,
            "EH passes through Q and is 7/2 km long.",
            "Radius (km)",
            7 / 4,
          ],
          [
            "M",
            "Points J, K and P lie on the circle. Point S lies outside the circle.",
            ["MS", "JK", "MP", "KP"],
            "KP",
            "JK",
            1,
            "KP passes through M. MP is 2x − 3 cm long and KP is 26 cm long.",
            "Value of x",
            8,
          ],
          [
            "G",
            "Points A, D, H and W lie on the circle.",
            ["AD", "GD", "GH", "HW"],
            "AD",
            "HW",
            2,
            "AD passes through G. GH is 0.8 m long.",
            "Length of AD (m)",
            1.6,
          ],
          [
            "N",
            "Points B, F, R and V lie on the circle.",
            ["FR", "NB", "BV", "NV", "NR"],
            "BV",
            "FR",
            3,
            "BV passes through N. The radius is 4x cm and the diameter is 6x + 10 cm.",
            "Diameter (cm)",
            40,
          ],
          [
            "E",
            "Points K, L and W lie on the circle. Point D lies inside the circle, but it is not the center.",
            ["ED", "KW", "EL", "KL"],
            "KL",
            "KW",
            1,
            "KL passes through E. The diameter is 15 cm longer than the radius.",
            "Diameter (cm)",
            30,
          ],
        ] as [string, string, string[], string, string, number, string, string, number][]
      )[form];
      const last = segments[segments.length - 1];
      return q(
        `A circle has center ${center}. ${places} A drawing shows the segments ${segments.slice(0, -1).join(", ")} and ${last}. ${fact}`,
        [
          choice(
            "Name of the circle",
            `Circle ${center}`,
            ...segments.slice(0, 2).map((s) => `Circle ${s}`),
          ),
          choice("Diameter", diameter, ...segments.filter((s) => s !== diameter)),
          choice("Chord that is not a diameter", chord, ...segments.filter((s) => s !== chord)),
          ["How many of the drawn segments are radii?", radii],
          [label, length],
        ],
        "Make a sketch. Check if each endpoint of a segment is the center or a point on the circle. A diameter is two times as long as a radius.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-the-equation-of-a-circle-in-standard-form-given-center",
    make: (form) => {
      const [text, h, k, n] = (
        [
          ["center (−2, 6) and radius 5", -2, 6, 25],
          ["center (4, −1) and diameter 12", 4, -1, 36],
          ["center (1, 2) and the point (7, 10) on the circle", 1, 2, 100],
          ["center (−3, −8) and radius √11", -3, -8, 11],
          ["center (0, 5) and diameter 7", 0, 5, 49 / 4],
          ["center (−4, 3) and the point (1, 1) on the circle", -4, 3, 29],
          ["a diameter with endpoints (−4, 1) and (8, 7)", 2, 4, 45],
          ["center (9, 0) and radius 2√3", 9, 0, 12],
          ["center (6, −5) and the point (6, 4) on the circle", 6, -5, 81],
          ["center (−7, −2) and diameter 2√10", -7, -2, 10],
          ["center (0, 0) and the point (−8, 15) on the circle", 0, 0, 289],
          ["center (−5, 10) and the point (−1, 7) on the circle", -5, 10, 25],
        ] as [string, number, number, number][]
      )[form];
      return q(
        `A circle has ${text}. Write its equation in the form (x − h)² + (y − k)² = n.`,
        [
          ["h", h],
          ["k", k],
          ["n", n],
        ],
        "Find the center and the radius first. Compare the sign in x − h with the x-coordinate of the center. The right side is the square of the radius.",
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-domain-and-range-restrictions-in-terms-of-real-worl",
    make: (form) => {
      const kinds = [
        "Only the whole numbers from the least x to the greatest x",
        "All real numbers from the least x to the greatest x",
        "Only the even numbers from the least x to the greatest x",
      ];
      const [text, x0, x1, y0, y1, kind] = (
        [
          [
            "A ferry trip costs $7 per person. Each trip carries from 1 to 35 people. Let x be the number of people on one trip and y the money collected in dollars.",
            1,
            35,
            7,
            245,
            0,
          ],
          [
            "A candle is 30 cm tall. It burns 4 cm each hour until nothing is left. Let x be the time in hours and y the height in centimeters.",
            0,
            7.5,
            0,
            30,
            1,
          ],
          [
            "A tank contains 900 liters of water. A pump removes 60 liters each minute until the tank is empty. Let x be the time in minutes and y the water left in liters.",
            0,
            15,
            0,
            900,
            1,
          ],
          [
            "A bus for a school trip has 48 seats and costs $90. The club sells seats for $6 each. Let x be the number of seats sold and y the profit in dollars, y = 6x − 90. The club can sell none, some or all of the seats.",
            0,
            48,
            -90,
            198,
            0,
          ],
          [
            "A theater has 40 seats left. It sells these seats only in pairs. It can sell none, some or all of them. Each seat costs $12. Let x be the number of seats sold from now and y the money collected in dollars.",
            0,
            40,
            0,
            480,
            2,
          ],
          [
            "A phone battery is at 20%. Its charge increases by 1.6 percentage points each minute until it reaches 100%. Let x be the charging time in minutes and y the charge in percent.",
            0,
            50,
            20,
            100,
            1,
          ],
          [
            "Leo has $30. Notebooks cost $4 each. Let x be the number of notebooks that he buys and y the dollars that he has left. He can decide to buy none. He cannot borrow money.",
            0,
            7,
            2,
            30,
            0,
          ],
          [
            "A ball leaves the ground. Its height is y = 20x − 5x² meters after x seconds. Use only the time from the launch until the ball lands.",
            0,
            4,
            0,
            20,
            1,
          ],
          [
            "A shop sells loose coffee for $9 per kilogram. A scale measures each amount from 0.5 kg to 6 kg. Let x be the kilograms in one order and y the cost in dollars.",
            0.5,
            6,
            4.5,
            54,
            1,
          ],
          [
            "A hall has chairs in rows of 14. The staff sets up from 5 to 20 full rows. Let x be the number of rows and y the number of chairs.",
            5,
            20,
            70,
            280,
            0,
          ],
          [
            "Dancers enter a contest only in teams of 2. The contest accepts from 2 to 26 dancers. Let x be the number of dancers and y the number of teams.",
            2,
            26,
            1,
            13,
            2,
          ],
          [
            "An empty elevator has a mass of 140 kg. Workers can load boxes of 18 kg each or leave the elevator empty. The total mass must not be more than 500 kg. Let x be the number of boxes and y the total mass in kilograms.",
            0,
            20,
            140,
            500,
            0,
          ],
        ] as [string, number, number, number, number, number][]
      )[form];
      return q(
        `${text} Describe the domain and the range for this situation.`,
        [
          ["Least x", x0],
          ["Greatest x", x1],
          ["Least y", y0],
          ["Greatest y", y1],
          choice("Possible values of x", kinds[kind], ...kinds.filter((_, j) => j !== kind)),
        ],
        "Ask which inputs can occur in the situation. Ask if a part of a unit makes sense. Then find the outputs for those inputs.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-domain-and-range-from-graphs-tables-equations-and-word",
    make: (form) => {
      const hint =
        "The domain is the set of all inputs. The range is the set of all outputs. Check for a lowest or highest output, also between the ends of a graph.";
      const describe = (label: string, letter: string, kind: number) => {
        const names = [
          `All real numbers`,
          `${letter} ≥ a boundary number`,
          `${letter} ≤ a boundary number`,
        ];
        return choice(label, names[kind], ...names.filter((_, j) => j !== kind));
      };
      const root = (rule: string, x: number, dx: number, y: number, dy: number) =>
        q(
          `Find the domain and the range of y = ${rule}. Use real inputs and real outputs.`,
          [
            describe("Domain", "x", dx),
            ["Boundary number of the domain", x],
            describe("Range", "y", dy),
            ["Boundary number of the range", y],
          ],
          "A square root needs a number that is not negative. A square root is never negative.",
        );
      const wide = (text: string, y: number, dy: number, chart?: Chart) =>
        q(
          text,
          [
            describe("Domain", "x", 0),
            describe("Range", "y", dy),
            ["Boundary number of the range", y],
          ],
          hint,
          chart && { ...chart, description: chart.description.replaceAll("-", "−") },
        );
      const limits = (
        text: string,
        x0: number,
        x1: number,
        y0: number,
        y1: number,
        chart?: Chart,
      ) =>
        q(
          text,
          [
            ["Least number in the domain", x0],
            ["Greatest number in the domain", x1],
            ["Least number in the range", y0],
            ["Greatest number in the range", y1],
          ],
          hint,
          chart,
        );
      const arrows =
        "The graph shows a part of a parabola. Both arms continue beyond the picture. Find the domain and the range of the function.";
      return [
        () => root("√(x − 5)", 5, 1, 0, 1),
        () => wide(arrows, 4, 2, parabola(1, 4, -1)),
        () =>
          limits(
            "The graph is one straight segment. Its two endpoints are included. Find the domain and the range.",
            -3,
            5,
            -2,
            4,
            {
              kind: "curve",
              points: [
                [-3, 4],
                [5, -2],
              ],
              description:
                "A straight segment from (−3, 4) to (5, −2). It includes both endpoints.",
            },
          ),
        () => root("√(6 − x) − 3", 6, 2, -3, 1),
        () =>
          q(
            "A table gives all pairs of a function. The inputs x are −4, −1, 2 and 7. The outputs y are 5, 0, 5 and −3 in the same order. Find the domain and the range.",
            [
              ["How many different numbers are in the domain?", 4],
              ["How many different numbers are in the range?", 3],
              ["Greatest number in the domain", 7],
              ["Least number in the range", -3],
            ],
            "List the inputs for the domain and the outputs for the range. List a repeated number only one time.",
          ),
        () =>
          limits(
            "The function y = −2x + 7 has only the inputs −1 ≤ x ≤ 5. Find the domain and the range.",
            -1,
            5,
            -3,
            9,
          ),
        () => wide(arrows, -2, 1, parabola(-1, -2, 1)),
        () =>
          limits(
            "A tank contains 40 liters of water. A pipe adds 8 liters each minute until the tank contains 100 liters. The input is the time in minutes from the start. The output is the water in the tank in liters. Find the domain and the range.",
            0,
            7.5,
            40,
            100,
          ),
        () => wide("Find the domain and the range of y = −|x + 1| − 4. Use real inputs.", -4, 2),
        () => root("−√(x + 4) + 1", -4, 1, 1, 2),
        () =>
          limits(
            "The graph is a path of two straight segments. All points of the path are included. Find the domain and the range.",
            -4,
            3,
            -3,
            5,
            {
              kind: "curve",
              points: [
                [-4, 2],
                [-1, -3],
                [3, 5],
              ],
              description:
                "A path from (−4, 2) to (−1, −3) and then to (3, 5). It includes both endpoints.",
            },
          ),
        () =>
          limits(
            "A company prints shirts for $14 each. An order must have at least 8 shirts and at most 25 shirts. The input is the number of shirts in one order. The output is the cost in dollars. Find the domain and the range.",
            8,
            25,
            112,
            350,
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.identify-domain-and-range-from-various-representations",
    make: (form) => {
      const hint =
        "The domain contains the inputs, or x-values. The range contains the outputs, or y-values. List a repeated number only one time.";
      const dots = (pairs: Pt[]): Chart => ({
        kind: "scatter",
        points: pairs,
        description: `Separate points at ${pairs.map(pt).join(", ")}.`,
      });
      const curve = (points: Pt[], description: string): Chart => ({
        kind: "curve",
        points,
        description,
      });
      const list = (pairs: Pt[]) =>
        `${pairs.slice(0, -1).map(pt).join(", ")} and ${pt(pairs[pairs.length - 1])}`;
      const table = (pairs: Pt[]) =>
        `The first row shows x: ${pairs.map(([x]) => num(x)).join(", ")}. The second row shows y: ${pairs.map(([, y]) => num(y)).join(", ")}.`;
      const arrows = (pairs: Pt[]) => pairs.map(([x, y]) => `${num(x)} → ${num(y)}`).join(", ");
      const data = (
        [
          [
            [-3, 8],
            [0, 2],
            [4, 8],
            [5, 6],
          ],
          [
            [-2, 1],
            [1, -4],
            [3, 7],
            [6, 1],
            [9, -4],
          ],
          [
            [-5, 0],
            [-1, 3],
            [2, 3],
            [4, 3],
          ],
          [
            [-4, 2],
            [-2, 5],
            [0, -1],
            [3, 5],
            [5, 2],
          ],
          [],
          [
            [-2, 3],
            [0, -1],
            [1, 0],
            [2, 3],
          ],
          [
            [4, 1],
            [4, 6],
            [7, -2],
            [10, 1],
          ],
          [],
          [
            [-1, 5],
            [2, 5],
            [6, 5],
          ],
          [
            [1, 3],
            [2, 6],
            [3, 9],
            [4, 12],
          ],
          [
            [-3, 4],
            [-3, -2],
            [1, 0],
            [2, 4],
            [2, 1],
          ],
          [
            [-10, 20],
            [-5, 15],
            [0, 10],
            [5, 15],
            [10, 20],
          ],
        ] as Pt[][]
      )[form];
      if (form === 4)
        return q(
          "The graph is one straight segment. It includes both endpoints. Identify the domain and the range.",
          [
            choice("Domain", "−2 ≤ x ≤ 4", "−3 ≤ x ≤ 5", "{−2, 4}", "All real numbers"),
            choice("Range", "−3 ≤ y ≤ 5", "−2 ≤ y ≤ 4", "{−3, 5}", "All real numbers"),
            ["Greatest number in the range", 5],
          ],
          "Read the graph from left to right for the domain. Read it from bottom to top for the range.",
          curve(
            [
              [-2, 5],
              [4, -3],
            ],
            "A straight segment from (−2, 5) to (4, −3). It includes both endpoints.",
          ),
        );
      if (form === 7)
        return q(
          "The graph is one curved arc. It includes both endpoints. Identify the domain and the range.",
          [
            choice("Domain", "−2 ≤ x ≤ 3", "−4 ≤ x ≤ 5", "0 ≤ x ≤ 3", "All real numbers"),
            choice("Range", "−4 ≤ y ≤ 5", "0 ≤ y ≤ 5", "−2 ≤ y ≤ 3", "All real numbers"),
            ["Least number in the range", -4],
          ],
          "Read the graph from left to right for the domain. Read it from bottom to top for the range.",
          curve(
            samples(-2, 3, 50, (x) => x * x - 4),
            "A curved arc from (−2, 0) down through (0, −4) and up to (3, 5). It includes both endpoints.",
          ),
        );
      const text = {
        0: `A function has exactly the pairs ${list(data)}.`,
        1: `A table shows all pairs of a function. ${table(data)}`,
        2: `A mapping diagram shows all pairs of a function: ${arrows(data)}.`,
        3: "The graph shows all points of a function.",
        5: "The function f(x) = x² − 1 has only the inputs −2, 0, 1 and 2.",
        6: `A relation has exactly the pairs ${list(data)}.`,
        8: `A mapping diagram shows all pairs of a function: ${arrows(data)}.`,
        9: "One pack contains 3 batteries. A store sells from 1 to 4 whole packs to each customer. The input is the number of packs. The output is the number of batteries.",
        10: "The graph shows all points of a relation.",
        11: `A table shows all pairs of a function. ${table(data)}`,
      }[form];
      return q(
        `${text} Identify the domain and the range.`,
        finite(data),
        hint,
        form === 3 || form === 10 ? dots(data) : undefined,
      );
    },
  },
];
