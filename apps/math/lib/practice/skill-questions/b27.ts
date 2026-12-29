import { q, type Chart, type Field } from "../im3-questions";
import { FORMS, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [number, number];
/** A fraction as [top, bottom]. The bottom is positive. */
type Ratio = [number, number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor((seed % FORMS) / cases.length));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Puts a list in a mixed order. */
const mixed = <T>(list: readonly T[], start: number) => {
  let step = start;
  while (gcd(step, list.length) !== 1) step++;
  return list.map((_, i) => list[(i * step) % list.length]);
};
const pairs = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b): [A, B] => [a, b]));
/** Turns the list to the left. The options then do not have a fixed order. */
const turn = <T>(list: readonly T[], k: number) => list.map((_, i) => at(list, i + k));
/** A choice. The place of the correct option changes with i. */
const select = (i: number, label: string, correct: string, ...others: string[]): Field => [
  label,
  correct,
  turn([correct, ...others], i),
];
const whole = (x: number) => Number.isInteger(x);

const num = (x: number) => String(x === 0 ? 0 : x).replace("-", "−");
/** A fraction in lowest terms, for example −3/4. */
const fr = (top: number, bottom = 1) => {
  const g = gcd(top, bottom) * (bottom < 0 ? -1 : 1);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
/** A term such as 3x, −x or (3/4)x. */
const term = (top: number, bottom = 1, name = "x") => {
  const size = fr(Math.abs(top), Math.abs(bottom));
  const minus = top * bottom < 0 ? "−" : "";
  return minus + (size === "1" ? name : size.includes("/") ? `(${size})${name}` : size + name);
};
/** Joins signed terms. A term 0 is not shown. */
const join = (...terms: string[]) => {
  const shown = terms.filter((t) => t !== "0" && !/^−?0\D/.test(t));
  return shown.length === 0
    ? "0"
    : shown.reduce((s, t) => (t[0] === "−" ? `${s} − ${t.slice(1)}` : `${s} + ${t}`));
};
/** The rule (p/q)x + b. */
const line = ([p, r]: Ratio, b: number, name = "x") => join(term(p, r, name), num(b));
/** The product k(x + h). A factor 1 is not shown. */
const bracket = ([k, h]: readonly number[]) => {
  const sum = `x ${h < 0 ? "−" : "+"} ${Math.abs(h)}`;
  return k === 1 ? sum : `${num(k)}(${sum})`;
};
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;

const SYMBOLS = ["<", "≤", ">", "≥"];
const reversed = (s: string) => at(SYMBOLS, SYMBOLS.indexOf(s) + 2);
const symbolField = (label: string, s: string): Field => [label, s, SYMBOLS];
const FRACTION = "(exact, a fraction such as 3/4 is possible)";
const side = (s: string) => (s === "<" || s === "≤" ? "left" : "right");
const circle = (s: string) => (s === "<" || s === ">" ? "open" : "closed");
const graphText = (s: string, t: string) =>
  `${circle(s)} circle at ${t} and shading to the ${side(s)}`;

// ---------- 155: match linear functions with graphs of their inverses ----------

const NEAR = [1, -2, 3, -4, 5, -1, 2, -3, 4, -5];
/** x-intercept a and y-intercept b of a line that is not symmetric across y = x. */
const crossings = mixed(
  pairs(NEAR, NEAR).filter(([a, b]) => Math.abs(a) !== Math.abs(b)),
  27,
);
const matchSlopes: Ratio[] = [
  [1, 2],
  [-3, 1],
  [2, 3],
  [2, 1],
  [-1, 2],
  [1, 3],
  [-2, 1],
  [3, 2],
  [-1, 3],
  [3, 1],
];
const matches = mixed(pairs(matchSlopes, [1, 2, -1]), 13);
const plainLines = mixed(pairs(matchSlopes, [3, -5, 1, -2, 4]), 13);
const ORDERS = [
  [0, 1, 2, 3],
  [2, 0, 3, 1],
  [3, 2, 1, 0],
  [1, 3, 0, 2],
  [0, 3, 2, 1],
  [3, 1, 0, 2],
  [2, 3, 1, 0],
];
const LETTERS = ["A", "B", "C", "D"].map((x) => `Graph ${x}`);

const matchInverseGraphs = rotate(
  (i) => {
    const [a, b] = at(crossings, i);
    return q(
      "The graph shows the inverse of a linear function f. Select the function f. Then find the x-intercept of f.",
      [
        select(
          i,
          "Function f",
          `f(x) = ${line([-b, a], b)}`,
          `f(x) = ${line([-a, b], a)}`,
          `f(x) = ${line([b, a], b)}`,
          `f(x) = ${line([-b, a], -b)}`,
        ),
        ["x-intercept of f (x-coordinate)", a],
      ],
      "Read two points on the line. Exchange the coordinates of each point. The new points are on the graph of f.",
      {
        kind: "curve",
        points: [
          [1.5 * b, -0.5 * a],
          [-0.5 * b, 1.5 * a],
        ],
        description: `A straight line through ${pt([b, 0])} and ${pt([0, a])}. It continues beyond the window.`,
      },
    );
  },
  (i) => {
    const [[p, r], k] = at(matches, i);
    const b = k * Math.abs(p * r);
    const rules = [line([p, r], b), line([p, r], -b), line([r, p], b)];
    const graphs: [Point, Point][] = [
      [
        [b, 0],
        [0, (-b * r) / p],
      ],
      [
        [-b, 0],
        [0, (b * r) / p],
      ],
      [
        [b, 0],
        [0, (-b * p) / r],
      ],
      [
        [b, 0],
        [0, (b * r) / p],
      ],
    ];
    const order = at(ORDERS, i);
    return q(
      `Match each function with the graph of its inverse. One graph is extra. The functions are f(x) = ${rules[0]}, g(x) = ${rules[1]} and h(x) = ${rules[2]}. Each graph is a straight line.\n${order.map((n, j) => `${LETTERS[j]}: through ${graphs[n].map(pt).join(" and ")}`).join("\n")}`,
      ["f", "g", "h"].map((name, n): Field => [
        `Graph of the inverse of ${name}`,
        LETTERS[order.indexOf(n)],
        LETTERS,
      ]),
      "Find the two intercepts of each function. Exchange the coordinates of these points. Then look for the graph that contains the new points.",
    );
  },
  (i) => {
    const [[p, r], b] = at(plainLines, i);
    const k = [1, -1, 2][i % 3];
    const f = (n: number): Point => [r * n, p * n + b];
    const [first, second, third] = [f(k), f(k + 2), f(k - 1 - (i % 3))];
    const through = (change: (p: Point) => Point) =>
      `The line through ${pt(change(first))} and ${pt(change(second))}`;
    return q(
      `Let f(x) = ${line([p, r], b)}. Select the line that is the graph of f⁻¹. Then find one more point on this line.`,
      [
        select(
          i,
          "Graph of f⁻¹",
          through(([x, y]) => [y, x]),
          through((point) => point),
          through(([x, y]) => [x, -y]),
          through(([x, y]) => [-y, -x]),
        ),
        [`y-coordinate on the graph of f⁻¹ at x = ${num(third[1])}`, third[0]],
      ],
      "Take a point from a line and exchange its coordinates. Then check if the new point agrees with the rule of f.",
    );
  },
);

// ---------- 157: intercepts of a linear relation and its inverse ----------

/** The equation Ax + By = C of the line with x-intercept a and y-intercept b, in lowest terms. */
const fromIntercepts = (a: number, b: number): [number, number, number] => {
  const g = gcd(a, b) * (b < 0 ? -1 : 1);
  return [b / g, a / g, (a * b) / g];
};
const standard = ([A, B, C]: readonly number[]) => `${join(term(A), term(B, 1, "y"))} = ${num(C)}`;
const WIDE = [2, -3, 4, 6, -5, 8, -9, 10, 3, -4, 5, -6];
const wideCrossings = mixed(
  pairs(WIDE, WIDE).filter(([a, b]) => Math.abs(a) !== Math.abs(b)),
  37,
);
const slopeLines = mixed(
  pairs(
    [
      [4, 1],
      [-2, 1],
      [1, 3],
      [-3, 4],
      [5, 1],
      [2, 5],
    ] as Ratio[],
    [6, -3, 10, -8],
  ),
  7,
);
const ONLY = ["Only an x-intercept", "Only a y-intercept", "Both an x-intercept and a y-intercept"];
const VERDICT_LINES = [
  "Line 2 is the inverse of line 1",
  "Line 2 is the same line as line 1",
  "Line 2 is neither line 1 nor its inverse",
];
const swapNote =
  "The inverse contains the point (b, a) for each point (a, b) of the original line. Use this for each intercept.";

const interceptsOfInverses = rotate(
  (i) => {
    const [a, b] = at(wideCrossings, i);
    return q(
      `A line has the equation ${standard(fromIntercepts(a, b))}. Find the intercepts of this line. Then use them to find the intercepts of its inverse.`,
      [
        ["x-intercept of the inverse (x-coordinate)", b],
        ["y-intercept of the inverse (y-coordinate)", a],
      ],
      swapNote,
    );
  },
  (i) => {
    const [[p, r], b] = at(slopeLines, i);
    return q(
      `The function f(x) = ${line([p, r], b)} has an inverse. Find the intercepts of f⁻¹ without its rule.`,
      [
        [`x-intercept of f⁻¹ (x-coordinate)`, b],
        [`y-intercept of f⁻¹ (y-coordinate) ${FRACTION}`, (-b * r) / p],
      ],
      swapNote,
    );
  },
  (i) => {
    const [a, b] = at(wideCrossings, i + 17);
    const C = ((i % 2) + 1) * Math.abs((a * b) / gcd(a, b));
    return q(
      `The inverse of a line has the x-intercept ${num(b)} and the y-intercept ${num(a)}. The original line has the equation Ax + By = ${C}. Find the intercepts of the original line. Then find A and B.`,
      [
        ["x-intercept of the original line (x-coordinate)", a],
        ["A", C / a],
        ["B", C / b],
      ],
      "Exchange the coordinates of each intercept first. Then substitute each new point in the equation.",
    );
  },
  (i) => {
    const flat = i % 2 === 0;
    const c = at([5, -3, 7, 4, -6, -8, 9, -2, 11, 10, -12, 6], i);
    const [a, b] = at(wideCrossings, i + 40);
    return q(
      `Line 1 has the equation ${flat ? "y" : "x"} = ${num(c)}. Line 2 has the equation ${standard(fromIntercepts(a, b))}. Find the intercepts of the inverse relation of each line.`,
      [
        ["Intercepts of the inverse of line 1", ONLY[flat ? 0 : 1], ONLY],
        ["Coordinate of this intercept that is not 0", c],
        ["x-intercept of the inverse of line 2 (x-coordinate)", b],
        ["y-intercept of the inverse of line 2 (y-coordinate)", a],
      ],
      "A horizontal line crosses only the y-axis. A vertical line crosses only the x-axis. Exchange the coordinates of each intercept.",
    );
  },
  (i) => {
    const [a, b] = at(wideCrossings, i + 61);
    const kind = i % 3;
    const [c, d] = kind === 0 ? [b, a] : kind === 1 ? [a, b] : i % 2 ? [b, -a] : [-b, a];
    const second = fromIntercepts(c, d).map((n) => n * (kind === 1 ? -2 : 1));
    return q(
      `Line 1 has the equation ${standard(fromIntercepts(a, b))}. Line 2 has the equation ${standard(second)}. Find the intercepts of the two lines. Then compare the lines.`,
      [
        ["x-intercept of line 1 (x-coordinate)", a],
        ["y-intercept of line 1 (y-coordinate)", b],
        ["x-intercept of line 2 (x-coordinate)", c],
        ["y-intercept of line 2 (y-coordinate)", d],
        ["Comparison", VERDICT_LINES[kind], VERDICT_LINES],
      ],
      "Set y = 0 for the x-intercept. Set x = 0 for the y-intercept. For inverse lines, each intercept point has its coordinates exchanged. The signs stay the same.",
    );
  },
);

// ---------- 158: slopes of a linear function and its inverse ----------

const coefficients = mixed(
  pairs([2, 3, 4, 5, 6, 7, 8, 1], [-3, 5, -8, 1, 9, -2, 7, -4, 6]).filter(
    ([a, b]) => a !== Math.abs(b),
  ),
  29,
);
const CONSTANTS = [12, -7, 20, 5, -18, 9, 30, -4, 11, -24, 16, 3, -10];
const RELATIONS = [
  "Reciprocals with the same sign, so line 2 can be the inverse",
  "Reciprocals with opposite signs, so line 2 cannot be the inverse",
  "Equal numbers, so line 2 cannot be the inverse",
  "Opposite numbers, so line 2 cannot be the inverse",
];
const slopeRates = mixed(
  pairs(
    [
      [2, 5],
      [-3, 4],
      [5, 2],
      [-4, 3],
      [3, 7],
      [-5, 6],
      [7, 2],
      [-2, 3],
    ] as Ratio[],
    [1, 2, 3],
  ),
  5,
);

const slopesOfInverses = rotate(
  (i) => {
    const [A, B] = at(coefficients, i);
    return q(
      `The equation ${standard([A, B, at(CONSTANTS, i)])} describes a linear function f. Find the slope of the graph of f. Then find the slope of the graph of f⁻¹.`,
      [
        [`Slope of the graph of f ${FRACTION}`, -A / B],
        [`Slope of the graph of f⁻¹ ${FRACTION}`, -B / A],
      ],
      "Solve the equation for y to see the slope of f. For the inverse, x and y change places. Think about the change of y divided by the change of x.",
    );
  },
  (i) => {
    const [A, B] = at(coefficients, i + 20);
    const k = (i % 3) + 1;
    const kind = i % 4;
    const [C, D] = [
      [B, A],
      [B, -A],
      [A * (k + 1), B * (k + 1)],
      [A * k, -B * k],
    ][kind];
    const s = C < 0 ? -1 : 1;
    return q(
      `Line 1 has the equation ${standard([A, B, at(CONSTANTS, i + 3)])}. Line 2 has the equation ${standard([s * C, s * D, at(CONSTANTS, i + 8)])}. Find the two slopes and compare them. Then use the slopes to decide if line 2 can be the inverse of line 1.`,
      [
        [`Slope of line 1 ${FRACTION}`, -A / B],
        [`Slope of line 2 ${FRACTION}`, -C / D],
        ["Comparison and conclusion", RELATIONS[kind], RELATIONS],
      ],
      "Solve each equation for y. Then multiply the two slopes. Compare the result with the product for a function and its inverse.",
    );
  },
  (i) => {
    const [A, B] = at(coefficients, i + 41);
    const c = at(CONSTANTS, i + 5);
    const y = ([p, r]: number[]) => `y = ${join(term(p, r), num(c))}`;
    return q(
      `The graph of f⁻¹ has the equation ${standard([A, B, at(CONSTANTS, i + 1)])}. Find the slope of f⁻¹. Then select the line that has the same slope as the graph of f.`,
      [
        [`Slope of the graph of f⁻¹ ${FRACTION}`, -A / B],
        select(i, "Line with the same slope as f", y([-B, A]), y([B, A]), y([-A, B]), y([A, B])),
      ],
      "The function f is the inverse of f⁻¹. Compare the slopes of the two graphs.",
    );
  },
  (i) => {
    const [[p, r], k] = at(slopeRates, i);
    const step = k * Math.abs(p) * r;
    return q(
      `Let f(x) = ${line([p, r], at(CONSTANTS, i))}. The input of f increases by ${step}. Then the input of f⁻¹ also increases by ${step}. Use the slope of each function to find the changes of the outputs. A negative number shows a decrease.`,
      [
        ["Change of the output of f", (p / r) * step],
        [`Slope of the graph of f⁻¹ ${FRACTION}`, r / p],
        ["Change of the output of f⁻¹", (r / p) * step],
      ],
      "Multiply the change of the input by the slope. First find the slope of the inverse from the slope of f.",
    );
  },
);

// ---------- 159: unknown parameters from inverse conditions ----------

const factors = [5, -2, 3, -4, 7, 6, -3, 2, 8, -5];
const outputs = [-1, 4, -3, 2, 6, -5, 3];
const conditions = mixed(pairs(factors, outputs), 23);
const inverseHint =
  "The equation f⁻¹(c) = d means that f(d) = c. Write this equation for f. Then substitute the numbers and solve.";

const unknownParameters = rotate(
  (i) => {
    const [m, d] = at(conditions, i);
    const c = at([10, 4, -6, 15, -9, 21, 1, -14], i);
    return q(
      `Let f(x) = ${term(m)} + a. The inverse function has the value f⁻¹(${num(c)}) = ${num(d)}. Find a.`,
      [
        [`Value of f(${num(d)})`, c],
        ["a", c - m * d],
      ],
      inverseHint,
    );
  },
  (i) => {
    const [a, d] = at(conditions, i + 19);
    const b = at([4, -7, 11, -2, 9, -5], i);
    return q(
      `Let f(x) = ax ${b < 0 ? "−" : "+"} ${Math.abs(b)}. The inverse function has the value f⁻¹(${num(a * d + b)}) = ${num(d)}. Find a.`,
      [
        [`Value of f(${num(d)})`, a * d + b],
        ["a", a],
      ],
      inverseHint,
    );
  },
  (i) => {
    const [n, d] = at(conditions, i + 38);
    const k = Math.abs(n);
    const c = at([3, -2, 5, 1, -4, 6, -1], i);
    return q(
      `Let f(x) = (x + a)/${k}. The inverse function has the value f⁻¹(${num(c)}) = ${num(d)}. Find a. Then find f⁻¹(0).`,
      [
        ["a", k * c - d],
        ["f⁻¹(0)", d - k * c],
      ],
      inverseHint,
    );
  },
  (i) => {
    const [a, d] = at(conditions, i + 51);
    const b = at([14, -3, 8, -10, 5, 2, -6, 17], i);
    return q(
      `Let f(x) = ax + b. The inverse function has the values f⁻¹(${num(b)}) = 0 and f⁻¹(${num(a * d + b)}) = ${num(d)}. Find a and b.`,
      [
        ["a", a],
        ["b", b],
      ],
      "Write each value of f⁻¹ as a value of f. The input 0 gives b immediately. Use b in the second equation.",
    );
  },
);

// ---------- 160: inverse functions in context ----------

/** [text, fixed amount, amount for each item, items, one item] */
const costs: [string, number, number, string, string][] = [
  ["the cost of a season pass for x family members", 50, 70, "family members", "family member"],
  ["the cost of a garden bed with x pieces of wood", 125, 16, "pieces of wood", "piece of wood"],
  ["the cost of a party in a hall for x guests", 200, 12, "guests", "guest"],
  ["the cost of a gym membership for x months", 40, 25, "months", "month"],
  ["the cost of a print order for x posters", 15, 2.5, "posters", "poster"],
];
const profits: [string, number, number, string, string][] = [
  ["the profit from x glasses of lemonade", 15, 1.25, "glasses", "glass"],
  ["the profit from x dozen brownies", 36, 7.5, "dozens", "dozen"],
  ["the profit from x candles", 60, 4, "candles", "candle"],
  ["the profit from x concert tickets", 450, 18, "tickets", "ticket"],
  ["the profit from x car washes", 80, 9.5, "car washes", "car wash"],
];
const tanks: [string, number, number, string, string, string][] = [
  ["the volume of water in liters in a tank", 480, 12, "Volume in liters", "minutes", "liters"],
  [
    "the height in centimeters of a candle",
    30,
    1.5,
    "Height in centimeters",
    "hours",
    "centimeters",
  ],
  ["the battery charge in percent of a tablet", 95, 7.5, "Charge in percent", "hours", "percent"],
  [
    "the distance in kilometers from a train to its last station",
    360,
    90,
    "Distance in kilometers",
    "hours",
    "kilometers",
  ],
  [
    "the mass of sand in kilograms in a truck",
    900,
    45,
    "Mass in kilograms",
    "minutes",
    "kilograms",
  ],
];
const conversions: [string, string, Ratio, number, string][] = [
  [
    "T(x) gives the temperature in degrees Celsius for x degrees Fahrenheit",
    "T",
    [5, 9],
    32,
    "Temperature in degrees Fahrenheit for a temperature of # degrees Celsius",
  ],
  [
    "P(x) gives the final price in dollars of a jacket with a regular price of x dollars",
    "P",
    [3, 4],
    20,
    "Regular price in dollars for a final price of $#",
  ],
  [
    "B(x) gives the bonus in dollars for sales of x dollars",
    "B",
    [2, 25],
    500,
    "Sales in dollars for a bonus of $#",
  ],
];
/** Alternate questions about the input and about the output of the inverse. */
const meaning = (i: number, name: string, input: string, output: string, other: string): Field => [
  `Quantity that is the ${i % 2 ? "output" : "input"} of ${name}⁻¹`,
  i % 2 ? output : input,
  turn([input, output, other], Math.floor(i / 2)),
];

const money = (list: typeof costs, name: string, plus: boolean) => (i: number) => {
  const [text, fixed, each, items, item] = at(list, i);
  const n = [6, 14, 20, 9, 32, 26, 40, 12, 18, 34, 28, 10, 16, 44, 22][i % 15] + (plus ? 0 : 20);
  const s = plus ? -1 : 1;
  const total = each * n - s * fixed;
  const shown = `$${whole(total) ? total : total.toFixed(2)}`;
  const kind = plus ? "Cost" : "Profit";
  return q(
    `The function ${name}(x) = ${join(term(1).replace("x", `${each}x`), num(-s * fixed))} gives ${text}. The amounts are in dollars. Find the inverse function. Then use it for a total ${kind.toLowerCase()} of ${shown}.`,
    [
      select(
        i,
        `Rule for ${name}⁻¹(x)`,
        `(x ${plus ? "−" : "+"} ${fixed})/${each}`,
        `(x ${plus ? "+" : "−"} ${fixed})/${each}`,
        `x/${each} ${plus ? "−" : "+"} ${fixed}`,
        `${each}x ${plus ? "−" : "+"} ${fixed}`,
      ),
      [`Number of ${items} for a total ${kind.toLowerCase()} of ${shown}`, n],
      meaning(
        i + Math.floor(i / 5),
        name,
        `Total ${kind.toLowerCase()} in dollars`,
        `Number of ${items}`,
        `${kind} in dollars for one ${item}`,
      ),
    ],
    `Write y = ${name}(x). Exchange x and y and solve for y. The inverse starts with the dollars.`,
  );
};

const inverseContexts = rotate(
  money(costs, "C", true),
  money(profits, "P", false),
  (i) => {
    const [text, start, each, quantity, time, unit] = at(tanks, i);
    const n = [
      [5, 10, 25],
      [4, 12, 18],
      [2, 6, 10],
      [1.5, 2.5, 3],
      [4, 8, 14],
    ][i % 5][Math.floor(i / 5) % 3];
    return q(
      `The function V(x) = ${start} − ${each}x gives ${text} after x ${time}. Find the inverse function. Then find the value of x for V(x) = ${start - each * n}, that is ${start - each * n} ${unit}.`,
      [
        select(
          i,
          "Rule for V⁻¹(x)",
          `(${start} − x)/${each}`,
          `(x − ${start})/${each}`,
          `(${start} + x)/${each}`,
          `${start} − x/${each}`,
        ),
        [`Time in ${time} for ${start - each * n} ${unit}`, n],
        meaning(
          i + Math.floor(i / 5) + 1,
          "V",
          quantity,
          `Time in ${time}`,
          `Change of the amount in one ${time.slice(0, -1)}`,
        ),
      ],
      "Write y = V(x). Exchange x and y and solve for y. Be careful with the negative coefficient.",
    );
  },
  (i) => {
    const [text, name, [p, r], c, result] = at(conversions, i);
    const n = [
      [20, 35, -10, 100, 15],
      [60, 45, 90, 27, 72],
      [40, 120, 66, 200, 154],
    ][i % 3][Math.floor(i / 3) % 5];
    return q(
      `The function ${name}(x) = (${p}/${r})(x − ${c}) is a model. ${text}. Write the inverse function in the form ${name}⁻¹(x) = mx + b. Then find the ${result.replace("#", num(n)).replace(/^./, (first) => first.toLowerCase())}.`,
      [
        [`m ${FRACTION}`, r / p],
        ["b", c],
        [result.replace("#", num(n)), (n * r) / p + c],
      ],
      "Exchange x and y. Multiply both sides by the reciprocal of the fraction. Then add the number in the parentheses.",
    );
  },
);

// ---------- 161: verify inverses on a graph with y = x ----------

const graphSlopes: Ratio[] = [
  [2, 1],
  [-1, 2],
  [3, 1],
  [1, 3],
  [-2, 1],
  [1, 2],
  [-3, 1],
  [3, 2],
  [-1, 3],
  [2, 3],
  [4, 1],
  [1, 4],
  [-3, 2],
  [-2, 3],
];
type GraphPair = { f: string; g: string; b: number; zero: number; c: number; meet: number };
/** f has the slope m and crosses y = x at (c, c). The kind says how g is related to f. */
const graphPairs = [0, 1, 2].map((kind) =>
  mixed(
    pairs(graphSlopes, [2, -3, 4, 3, -2, 6, -4, -6]).flatMap(([m, c]): GraphPair[] => {
      const b = c - (c * m[0]) / m[1];
      if (!whole(b) || Math.abs(b) > 12) return [];
      for (const s of turn(graphSlopes, Math.abs(c) + m[0] + 3)) {
        const slope = s[0] / s[1];
        const inverse = s[0] * m[0] === s[1] * m[1];
        if (inverse !== (kind === 0) || (s[0] === m[0] && s[1] === m[1])) continue;
        const start = kind === 1 ? -slope * b : c - slope * c;
        const zero = -start / slope;
        const meet = start / (1 - slope);
        if (![start, zero, meet].every(whole) || Math.abs(zero) > 12 || Math.abs(meet) > 12)
          continue;
        if ((kind === 1 && meet === c) || (kind === 2 && zero === b)) continue;
        return [{ f: line(m, b), g: line(s, start), b, zero: zero + 0, c, meet }];
      }
      return [];
    }),
    11,
  ),
);
const MIRROR = [
  "The graphs are mirror images across y = x",
  "The graphs cross the line y = x at different points",
  "They cross y = x at one common point, but they are not mirror images",
];
const MIRROR_LINES = [
  "The line y = x, so g is the inverse of f",
  "The x-axis, so g is not the inverse of f",
  "The y-axis, so g is not the inverse of f",
];
/** The two ends of the graph of f and one grid point between them. */
const segments: [Point, Point, Point][] = [
  [
    [-1, -3],
    [3, 5],
    [2, 3],
  ],
  [
    [-4, 1],
    [2, 4],
    [-2, 2],
  ],
  [
    [-2, 5],
    [1, -1],
    [-1, 3],
  ],
  [
    [-3, 3],
    [5, -1],
    [-1, 2],
  ],
  [
    [0, -4],
    [3, 5],
    [1, -1],
  ],
  [
    [-5, -2],
    [4, 1],
    [-2, -1],
  ],
  [
    [-1, 4],
    [2, -5],
    [1, -2],
  ],
  [
    [1, -2],
    [4, 4],
    [3, 2],
  ],
  [
    [-4, -4],
    [4, 0],
    [-2, -3],
  ],
  [
    [-5, 3],
    [1, 1],
    [-2, 2],
  ],
];
const reflections: ((p: Point) => Point)[] = [
  ([x, y]) => [y, x],
  ([x, y]) => [x, 0 - y],
  ([x, y]) => [0 - x, y],
];

const verifyWithMirrorLine = rotate(
  (i) => {
    const kind = i % 3;
    const { f, g, b, zero, c, meet } = at(graphPairs[kind], Math.floor(i / 3));
    return q(
      `Draw the graphs of f(x) = ${f}, g(x) = ${g} and y = x on one coordinate plane. Use the graphs to decide if f and g are inverse functions.`,
      [
        ["y-intercept of f (y-coordinate)", b],
        ["x-intercept of g (x-coordinate)", zero],
        ["x-coordinate of the point where f crosses y = x", c],
        ["x-coordinate of the point where g crosses y = x", meet],
        ["Conclusion", MIRROR[kind], MIRROR],
      ],
      "Draw each line from its y-intercept and its slope. A point on the line y = x is its own mirror image. The mirror image of (0, b) is (b, 0).",
    );
  },
  (i) => {
    // The third round uses the mirror images of the segments, so that each picture is new.
    const [P, Q, R] = at(segments, i).map(([x, y]): Point => [
      x,
      i < 2 * segments.length ? y : 0 - y,
    ]);
    const kind = i % 3;
    const image = reflections[kind];
    const [P2, Q2, R2] = [image(P), image(Q), image(R)];
    const show: Chart = {
      kind: "curve",
      points: [P, Q],
      comparison: [P2, Q2],
      description: `The solid straight line goes from ${pt(P)} to ${pt(Q)}. The dashed straight line goes from ${pt(P2)} to ${pt(Q2)}.`,
    };
    return q(
      `The solid line is the graph of f. The dashed line is the graph of g. Both functions are linear. Read the graph. Find the mirror line between the two graphs. Use it to decide if g is the inverse of f.`,
      [
        [`y-coordinate on the solid line at x = ${num(R[0])}`, R[1]],
        [`y-coordinate on the dashed line at x = ${num(R2[0])}`, R2[1]],
        ["Mirror line and conclusion", MIRROR_LINES[kind], MIRROR_LINES],
      ],
      "Compare the end points of the two lines. For the mirror line y = x, the two coordinates of each point change places.",
      show,
    );
  },
);

// ---------- 162: verify an inverse with reversed ordered pairs ----------

const pairSlopes: Ratio[] = [
  [2, 1],
  [-3, 1],
  [1, 2],
  [4, 1],
  [-1, 3],
  [5, 1],
  [-2, 1],
  [2, 3],
  [-3, 2],
];
const pairRules = mixed(pairs(pairSlopes, [6, -5, 9, -8, 3]), 13);
const REVERSED = [
  "g reverses both pairs, so g is the inverse of f",
  "g reverses only one pair, so g is not the inverse of f",
  "g reverses neither pair, so g is not the inverse of f",
];
const relations: Point[][] = [
  [
    [-3, 2],
    [-1, 8],
    [1, 14],
    [3, 20],
  ],
  [
    [5, -3],
    [2, -9],
    [-1, -15],
    [-4, -21],
  ],
  [
    [4, 6],
    [3, 1],
    [2, -4],
    [1, -9],
  ],
  [
    [-5, 13],
    [6, 10],
    [3, 11],
    [-10, 14],
  ],
  [
    [-4, -49],
    [8, 35],
    [-1, -28],
    [4, 7],
  ],
];
const strips: [string, number][] = [
  ["A machine cuts # cm from each strip of paper", 6],
  ["A shop takes $# off each price", 15],
  ["A clerk subtracts # minutes from each time", 25],
];

const verifyWithPairs = rotate(
  (i) => {
    const [[p, r], b] = at(pairRules, i);
    const kind = i % 3;
    const f = (x: number) => (p * x) / r + b;
    const [x1, x2] = [0, r * (2 + (i % 4))];
    const [y1, y2] = [f(x1), f(x2)];
    // The three rules pass through both, one or none of the reversed pairs.
    const start = kind === 0 ? [-b * r, p] : kind === 1 ? [b * r, p] : [b * r, p];
    const slope: Ratio = kind === 1 ? [-r, p] : [r, p];
    const g = (x: number) => (slope[0] * x + start[0]) / p;
    return q(
      `Let f(x) = ${line([p, r], b)} and g(x) = ${join(term(slope[0], slope[1]), fr(start[0], start[1]))}. Use the ordered pairs of f with x = ${num(x1)} and x = ${num(x2)} to check if g is the inverse of f. You can enter a fraction such as −3/4.`,
      [
        [`f(${num(x1)})`, y1],
        [`g(x) for x = f(${num(x1)})`, g(y1) + 0],
        [`f(${num(x2)})`, y2],
        [`g(x) for x = f(${num(x2)})`, g(y2) + 0],
        ["Result of the check", REVERSED[kind], REVERSED],
      ],
      "Find the output of f for the first input. Use this output as the input of g. Compare the result with the first input. Then do the same for the second input.",
    );
  },
  (i) => {
    const points = at(relations, i);
    const bad = (i * 3 + Math.floor(i / 5)) % 4;
    const [x, y] = points[bad];
    const wrong: Point = [
      [y, 0 - x],
      [x, y],
      [0 - y, x],
    ][i % 3] as Point;
    const inverse = points.map(([a, b], j): Point => (j === bad ? wrong : [b, a]));
    const shown = turn(inverse, 1 + (i % 3)).map(pt);
    return q(
      `Relation R is {${points.map(pt).join(", ")}}. A student writes {${shown.join(", ")}} for the inverse of R. One pair is not correct. Find this pair and correct it.`,
      [
        ["Pair that is not correct", pt(wrong), shown],
        ["First coordinate of the correct pair", y],
        ["Second coordinate of the correct pair", x],
      ],
      "For each pair (a, b) of R, look for the pair (b, a) in the answer of the student.",
    );
  },
  (i) => {
    const [[p, r], b] = at(pairRules, i + 22);
    const inputs = [-1, 2, 3, 5].map((n) => r * (n + (i % 3)));
    const bad = (i + Math.floor(i / 4)) % 4;
    const extra = [1, -2, 3][i % 3];
    const real = inputs.map((x): Point => [(p * x) / r + b, x]);
    const shown = real.map(([y, x], j) => pt([j === bad ? y + extra : y, x]));
    return q(
      `Let f(x) = ${line([p, r], b)}. A student writes four pairs of f⁻¹: ${shown.join(", ")}. Use the rule of f to check each pair. One pair is not correct. Its second coordinate is correct, but its first coordinate is not.`,
      [
        ["Pair that is not correct", shown[bad], shown],
        ["Correct first coordinate of this pair", real[bad][0]],
      ],
      "A pair (c, d) of f⁻¹ is correct when f(d) = c. Substitute each second coordinate in the rule of f.",
    );
  },
  (i) => {
    const [text, base] = at(strips, i);
    const c = base + 2 * Math.floor(i / 3);
    const start = [20, 48, 90][i % 3] + 7 * Math.floor(i / 3);
    const kind = (i + Math.floor(i / 3)) % 3;
    const rule = [`x + ${c}`, `x − ${c}`, `x + ${2 * c}`][kind];
    const back = start - c + [c, -c, 2 * c][kind];
    return q(
      `${text.replace("#", String(c))}. The function is f(x) = x − ${c}. A student writes the rule g(x) = ${rule} for the inverse function. Check the student's rule with the start value ${start}.`,
      [
        [`f(${start})`, start - c],
        [`Value of g for this result`, back],
        [
          "Result of the check",
          [
            "g returns the start value",
            "The value of g is too small",
            "The value of g is too large",
          ][kind],
          [
            "g returns the start value",
            "The value of g is too small",
            "The value of g is too large",
          ],
        ],
      ],
      "Use f first. Then use the result as the input of g. An inverse function must return the start value.",
    );
  },
);

// ---------- 163: inverse functions from equations in two variables ----------

const twoVariables = mixed(
  pairs([-12, 2, 5, -3, 8, -4, 6], [3, -2, 1, 4, -5]).filter(
    ([a, b]) => Math.abs(a) !== Math.abs(b),
  ),
  17,
);
const intercepts = [6, -4, 3, -7, 5, 9, -2, 8, -10];
const inverseFields = (m: number, b: number): Field[] => [
  [`m in f⁻¹(x) = mx + b ${FRACTION}`, m + 0],
  [`b in f⁻¹(x) = mx + b ${FRACTION}`, b + 0],
];
const inverseEquationHint =
  "Solve the equation for y to write f(x). Then exchange x and y. Solve for y again.";

const inversesFromEquations = rotate(
  (i) => {
    const [A, B] = at(twoVariables, i);
    const C = A * at(intercepts, i);
    return q(
      `The equation ${join(term(B, 1, "y"), term(A))} = ${num(C)} describes a function y = f(x). Write the inverse function in the form f⁻¹(x) = mx + b.`,
      inverseFields(-B / A, C / A),
      inverseEquationHint,
    );
  },
  (i) => {
    const [A, B] = at(twoVariables, i + 9);
    const C = at([7, -9, 10, 15, -4, 21, -6, 1, 12, -14, 5, 18, -20, 3, 24], i);
    return q(
      `The equation ${join(term(A), num(C))} = ${term(B, 1, "y")} describes a function y = f(x). Write the inverse function in the form f⁻¹(x) = mx + b.`,
      inverseFields(B / A, -C / A),
      inverseEquationHint,
    );
  },
  (i) => {
    const [A, n] = at(twoVariables, i + 17);
    const k = Math.abs(n) + 1;
    const C = at(intercepts, i + 4);
    return q(
      `The equation y/${k} ${A < 0 ? "+" : "−"} ${term(Math.abs(A))} = ${num(C)} describes a function y = f(x). Write the inverse function in the form f⁻¹(x) = mx + b.`,
      inverseFields(1 / (k * A), -C / A),
      inverseEquationHint,
    );
  },
  (i) => {
    const [A, B] = at(twoVariables, i + 23);
    const h = at([4, -6, 2, -1, 7, -3, 5], i);
    return q(
      `The equation ${bracket([B, h]).replace("x", "y")} = ${term(A)} describes a function y = f(x). Write the inverse function in the form f⁻¹(x) = mx + b.`,
      inverseFields(B / A, (B * h) / A),
      inverseEquationHint,
    );
  },
);

// ---------- 164: order of reciprocals ----------

const bothPositive: Point[] = [
  [5, 2],
  [8, 3],
  [10, 4],
  [4, 2.5],
];
const bothNegative: Point[] = [
  [-2, -5],
  [-4, -10],
  [-2.5, -8],
  [-1.6, -4],
];
const oppositeSigns: Point[] = [
  [8, -5],
  [2, -10],
  [4, -2.5],
  [6, -8],
  [1.25, -4],
  [3, -2],
  [10, -16],
];
const COMPARE = ["1/a > 1/b", "1/a < 1/b", "1/a = 1/b"];
const TRUTH = ["Always true", "Sometimes true", "Never true"];
/** [condition, truth of 1/a > 1/b] for real numbers a > b that are not 0. */
const signCases: [string, number][] = [
  ["b > 0", 2],
  ["a < 0", 2],
  ["a > 0 and b < 0", 0],
  ["a > 0", 1],
  ["b < 0", 1],
  ["ab > 0", 2],
  ["ab < 0", 0],
  ["a > 3 and b < −3", 0],
  ["a + b > 0", 1],
  ["a + b = 0", 0],
];
const triples = mixed(
  signCases.flatMap((_, a) =>
    signCases.flatMap((_, b) =>
      signCases.flatMap((_, c) => {
        const kinds = [a, b, c].map((n) => signCases[n][1]);
        return a !== b && b !== c && a !== c && new Set(kinds).size > 1 ? [[a, b, c]] : [];
      }),
    ),
  ),
  101,
);
const reciprocalRanges = mixed(
  pairs(
    [
      [2, 8],
      [4, 5],
      [1, 10],
      [3, 20],
      [5, 16],
    ],
    [1, -1, 0],
  ),
  4,
);

const reciprocalOrder = rotate(
  (i) => {
    const half = Math.floor(i / 2);
    const [a, b] =
      i % 2 ? at(oppositeSigns, half) : at(half % 2 ? bothNegative : bothPositive, half >> 1);
    const signs =
      a < 0
        ? "a and b are negative"
        : b > 0
          ? "a and b are positive"
          : "a is positive and b is negative";
    const opposite = a * b < 0;
    return q(
      `Let a = ${num(a)} and b = ${num(b)}. Then a > b. Find the two reciprocals and compare them. Then think about all pairs with a > b where ${signs}.`,
      [
        [`1/a ${FRACTION}`, 1 / a],
        [`1/b ${FRACTION}`, 1 / b],
        ["Order for these two numbers", COMPARE[opposite ? 0 : 1], COMPARE],
        [`1/a > 1/b for all pairs with these signs`, TRUTH[opposite ? 0 : 2], TRUTH],
      ],
      "Write each reciprocal as a fraction. A positive number is always greater than a negative number. For two numbers with the same sign, look at the positions on a number line.",
    );
  },
  (i) => {
    const [[low, high], s] = at(reciprocalRanges, i);
    if (s === 0) {
      const up = i % 2 === 0;
      return q(
        `Compare the reciprocals for two groups of numbers. Group 1 contains all numbers x with 0 < x ≤ ${high}. Group 2 contains all numbers x with −${low + 1} ≤ x < 0.`,
        [
          [`Least value of 1/x in group 1 ${FRACTION}`, 1 / high],
          [`Greatest value of 1/x in group 2 ${FRACTION}`, -1 / (low + 1)],
          [
            up ? "Values of 1/x in group 1 for x near 0" : "Values of 1/x in group 2 for x near 0",
            up ? "They increase without a limit" : "They decrease without a limit",
            ["They increase without a limit", "They decrease without a limit", "They approach 0"],
          ],
        ],
        "Find 1/x at the end of the interval. Then try some numbers that are nearer to 0.",
      );
    }
    const ends = s > 0 ? [low, high] : [-high, -low];
    return q(
      `The number x can have each value from ${num(ends[0])} to ${num(ends[1])}, and the two ends are included. Find the least value and the greatest value of 1/x, and the position of the least value.`,
      [
        [`Least value of 1/x ${FRACTION}`, 1 / ends[1]],
        [`Greatest value of 1/x ${FRACTION}`, 1 / ends[0]],
        ["Value of x that gives the least value of 1/x", ends[1]],
      ],
      "Find the reciprocal of each end and of one number between them. Then order the three results.",
    );
  },
  (i) => {
    const cases = at(triples, i).map((n) => signCases[n]);
    const less = i % 2 === 1;
    return q(
      `The numbers a and b are not 0, and a > b. Decide if the statement 1/a ${less ? "<" : ">"} 1/b is always, sometimes or never true for each extra condition.\n${cases.map(([text], n) => `Condition ${n + 1}: ${text}`).join("\n")}`,
      cases.map(([, truth], n): Field => [
        `Statement with condition ${n + 1}`,
        TRUTH[less ? 2 - truth : truth],
        TRUTH,
      ]),
      "Write the possible signs of a and b for each condition. Test one pair of numbers for each possible sign case.",
    );
  },
  (i) => {
    const a = [5, -3, 4, -2, 7][i % 5];
    const n = Math.abs(a) + 2 + ((i * 2) % 7);
    return q(
      `Let a = ${num(a)}. The number b is an integer from −${n} to ${n}. It is not 0, and it is less than a. Compare 1/a with 1/b for each possible value of b.`,
      [
        ["Number of values of b with 1/a > 1/b", a > 0 ? n : 0],
        ["Number of values of b with 1/a < 1/b", a > 0 ? a - 1 : n + a],
      ],
      "List the possible values of b. Divide them into positive and negative numbers. Then compare the reciprocals in each group.",
    );
  },
);

// ---------- 166: errors in the solution of an inequality ----------

/** An inequality with one multiplication or division and an integer solution: [text, operation, reverse the symbol?, wrong number]. */
type Step = { text: string; s: string; answer: number; reverses: boolean; wrong: number };
const oneStep = (i: number, name: string): Step => {
  const kind = i % 4;
  const m = [3, 4, 2, 5, 6, 7][Math.floor(i / 4) % 6];
  const n = [-7, 5, -4, 8, -9, 6, -3][i % 7];
  const s = SYMBOLS[(i + Math.floor(i / 4)) % 4];
  const step = (left: string, right: number, answer: number, wrong: number, reverses = false) => ({
    text: `${left} ${s} ${num(right)}`,
    s: reverses ? reversed(s) : s,
    answer,
    reverses,
    wrong,
  });
  return [
    step(term(m, 1, name), m * n, n, m * n - m),
    step(term(-m, 1, name), -m * n, n, -m * n + m, true),
    step(`${name}/${m}`, n, m * n, n + m),
    step(`${name}/(−${m})`, n, -m * n, n + m, true),
  ][kind];
};
const FOUND = [
  "The student reversed the symbol, but the symbol must stay the same",
  "The student kept the symbol, but the symbol must reverse",
  "The student used the wrong operation to find the number",
  "There is no error",
];
const NAMES = [
  ["Marty", "Heath"],
  ["Ana", "Luis"],
  ["Priya", "Tom"],
  ["Omar", "Jade"],
  ["Nina", "Carl"],
];

const diagnoseErrors = rotate(
  (i) => {
    const v = at(["m", "x", "t", "n", "w"], i);
    const { text, s, answer, reverses, wrong } = oneStep(i, v);
    const kind =
      [0, 2, 3, 0, 2, 3, 3][i % 7] === 0 ? (reverses ? 1 : 0) : [0, 2, 3, 0, 2, 3, 3][i % 7];
    const written = `${v} ${kind < 2 ? reversed(s) : s} ${num(kind === 2 ? wrong : answer)}`;
    return q(
      `A student solves ${text} and writes ${written}. Check the work. Describe the error, if there is one. Then give the correct solution with ${v} on the left side.`,
      [
        ["Result of your check", FOUND[kind], FOUND],
        symbolField(`Symbol in the correct solution (${v} ? number)`, s),
        ["Number in the correct solution", answer],
      ],
      "Solve the inequality yourself. The symbol reverses only when you multiply or divide both sides by a negative number. Test one number.",
    );
  },
  (i) => {
    const v = at(["y", "a", "p", "c", "k"], i);
    const { text, s, answer, wrong } = oneStep(i * 5 + 3 + Math.floor(i / 6), v);
    const [first, second] = at(NAMES, i);
    const ok = `${v} ${s} ${num(answer)}`;
    const errors = [`${v} ${reversed(s)} ${num(answer)}`, `${v} ${s} ${num(wrong)}`];
    const kind = [0, 1, 2, 1, 0, 2][i % 6];
    const said =
      kind === 0
        ? [ok, errors[i % 2]]
        : kind === 1
          ? [errors[(i + 1) % 2], ok]
          : [errors[0], errors[1]];
    return q(
      `${first} and ${second} solve ${text} in different ways. ${first} gets ${said[0]}. ${second} gets ${said[1]}. Decide who is correct. Then give the correct solution with ${v} on the left side.`,
      [
        [
          "Correct student",
          [`Only ${first}`, `Only ${second}`, "Neither student"][kind],
          [`Only ${first}`, `Only ${second}`, "Neither student"],
        ],
        symbolField(`Symbol in the correct solution (${v} ? number)`, s),
        ["Number in the correct solution", answer],
      ],
      "Solve the inequality yourself first. Then test a number from the solution of each student in the original inequality.",
    );
  },
);

// ---------- 167: solve and graph one-step inequalities ----------

const DECIMALS = [3.7, 1.4, 2.6, 0.8, 5.3];
/** [text, symbol in the solution, boundary as a fraction] */
const toGraph = (i: number, v: string): [string, string, Ratio] => {
  const s = SYMBOLS[(i + Math.floor(i / 5)) % 4];
  const n = [-5, 4, -8, 7, 3, -2, 9, -6][i % 8];
  const m = [2, 5, 3, 4, 6][Math.floor(i / 2) % 5];
  const back = reversed(s);
  const d = at(DECIMALS, i + Math.floor(i / 6));
  const tenths = Math.round(10 * d);
  return (
    [
      [`${v} + ${d} ${s} ${num((10 * n + tenths) / 10)}`, s, [n, 1]],
      [`${term(m, 1, v)} ${s} ${num(m * n)}`, s, [n, 1]],
      [`${num(-m * n)} ${s} ${term(-m, 1, v)}`, s, [n, 1]],
      [`${v} − ${m} ${s} ${num(n + 0.5)}`, s, [2 * (n + m) + 1, 2]],
      [`${v}/(−${m}) ${s} ${num(n)}`, back, [-m * n, 1]],
      [`${term(2 * m, 1, v)} ${s} ${num(m * (2 * n + 1))}`, s, [2 * n + 1, 2]],
    ] as [string, string, Ratio][]
  )[i % 6];
};
const integerField = (s: string, [p, r]: Ratio): Field => {
  const b = p / r;
  return side(s) === "left"
    ? ["Greatest integer in the graph", s === "<" ? Math.ceil(b) - 1 : Math.floor(b)]
    : ["Least integer in the graph", s === ">" ? Math.floor(b) + 1 : Math.ceil(b) + 0];
};

const solveAndGraph = (i: number) => {
  const v = at(["m", "c", "y", "x", "h", "z", "b"], i);
  const [text, s, boundary] = toGraph(i, v);
  return q(
    `Solve ${text}. Draw the graph of the solution on a number line. Describe your graph.`,
    [
      [`Position of the circle ${FRACTION}`, boundary[0] / boundary[1]],
      ["Type of circle", circle(s) === "open" ? "Open" : "Closed", ["Open", "Closed"]],
      ["Shaded side of the circle", side(s) === "left" ? "Left" : "Right", ["Left", "Right"]],
      integerField(s, boundary),
    ],
    "Isolate the variable first. Decide if the symbol must reverse. Then decide if the boundary number is a solution.",
  );
};

// ---------- 179: inequalities from number-line graphs ----------

const lineVariables = ["x", "n", "t", "y", "k"];
/** A circle that is some marks away from a labeled integer. The marks divide each unit in r parts. */
const markedBoundary = (i: number) => {
  const r = [2, 4, 5, 10, 3][i % 5];
  const from = [-2, 3, -5, 0, 1, -1, 4][i % 7];
  const away = (1 + (i % (r + 2))) * (i % 2 ? -1 : 1);
  return { r, from, away, boundary: [from * r + away, r] as Ratio };
};
const PARTS: Record<number, string> = {
  2: "two equal parts",
  3: "three equal parts",
  4: "four equal parts",
  5: "five equal parts",
  10: "ten equal parts",
};
const bothForms = (v: string, s: string, boundary: Ratio): Field[] => [
  [`Boundary number ${FRACTION}`, boundary[0] / boundary[1]],
  symbolField(`Symbol for the form ${v} ? number`, s),
  symbolField(`Symbol for the form number ? ${v}`, reversed(s)),
];
const graphHint =
  "Find the position of the circle. An open circle does not belong to the solution. Compare the shaded numbers with the boundary number.";

const inequalitiesFromGraphs = rotate(
  (i) => {
    const v = at(lineVariables, i);
    const s = SYMBOLS[(3 * i + Math.floor(i / 4)) % 4];
    const { r, from, away, boundary } = markedBoundary(i);
    const steps = Math.abs(away);
    return q(
      `A number line has a label at each integer. Small marks divide each unit into ${PARTS[r]}. The graph has an ${circle(s)} circle ${steps} ${steps === 1 ? "mark" : "marks"} to the ${away < 0 ? "left" : "right"} of ${num(from)}. The shading goes to the ${side(s)}. Write the inequality with the variable ${v} in two forms.`.replace(
        "an closed",
        "a closed",
      ),
      bothForms(v, s, boundary),
      graphHint,
    );
  },
  (i) => {
    const v = at(lineVariables, i + 2);
    const s = SYMBOLS[(i + Math.floor(i / 4) + 2) % 4];
    const n = [-3, 5, -6, 1, 8, -1, -10, 12, 0, 4, -7][i % 11];
    const inner = side(s) === "left" ? n - 1 : n + 1;
    return q(
      `The graph of an inequality is one shaded part of a number line. The shading starts at a circle at ${num(n)}. The circle is ${circle(s) === "open" ? "open" : "filled"}. The number ${num(inner - (inner - n) * -(i % 3))} is in the shaded part. Write the inequality with the variable ${v} in two forms.`,
      bothForms(v, s, [n, 1]),
      graphHint,
    );
  },
);

// ---------- 169: from an inequality to its graph and back ----------

const GRAPHS = SYMBOLS.map(
  (s) => `${circle(s) === "open" ? "Open" : "Closed"} circle, shading to the ${side(s)}`,
);

const graphsBothWays = (i: number) => {
  const v = at(["x", "a", "n", "r", "w"], i);
  const [text, s, boundary] = toGraph(i + 25 + 3 * Math.floor(i / 30), v);
  const s2 = SYMBOLS[(i + Math.floor(i / 7) + 1) % 4];
  const { r, from, away, boundary: other } = markedBoundary(i + 9);
  const steps = Math.abs(away);
  const place =
    i % 2 === 0
      ? `at ${num(from * 3 + 1)}`
      : `${steps} ${steps === 1 ? "mark" : "marks"} to the ${away < 0 ? "left" : "right"} of ${num(from)}. Small marks divide each unit into ${PARTS[r]}`;
  return q(
    `Part 1: Solve ${text} and graph the solution on a number line. Part 2: Another graph has ${circle(s2) === "open" ? "an open" : "a closed"} circle ${place}. The shading goes to the ${side(s2)}. Write the inequality for this graph with x on the left side.`,
    [
      [`Part 1: position of the circle ${FRACTION}`, boundary[0] / boundary[1]],
      ["Part 1: graph", GRAPHS[SYMBOLS.indexOf(s)], GRAPHS],
      symbolField("Part 2: symbol (x ? number)", s2),
      [`Part 2: number ${FRACTION}`, i % 2 === 0 ? from * 3 + 1 : other[0] / other[1]],
    ],
    "In part 1, isolate the variable and write the solution. In part 2, decide if the boundary number is a solution. Then compare the shaded numbers with it.",
  );
};

// ---------- 171: contextual inequalities ----------

/** [text, symbol, number, meaning of x] */
const addContexts: ((i: number) => [string, string, number])[] = [
  (i) => {
    const [now, goal] = [162 - 4 * i, 207 + (i % 2)];
    return [
      `A tornado has winds of ${now} miles per hour. The next category starts at ${goal} miles per hour, and this speed is included. The wind speed increases by x miles per hour. For which values of x does the tornado reach the next category?`,
      "≥",
      goal - now,
    ];
  },
  (i) => {
    const [now, goal] = [31.5 + 2 * i, 50];
    return [
      `A suitcase has a mass of ${now} pounds. An airline accepts at most ${goal} pounds. You put x more pounds in the suitcase. For which values of x does the airline accept it?`,
      "≤",
      goal - now,
    ];
  },
  (i) => {
    const [a, b] = [2079 + 100 * i, 10463];
    return [
      `The first dog in a story worked for ${a} days. A second dog worked for ${b.toLocaleString("en-US")} days more than the first dog. A third dog works for x days. For which values of x does it work longer than the second dog?`,
      ">",
      a + b,
    ];
  },
  (i) => {
    const [loss, floor] = [27 + 3 * i, 100];
    return [
      `The temperature in an oven is x degrees. After a decrease of ${loss} degrees, the temperature is less than ${floor} degrees. Which start temperatures x are possible?`,
      "<",
      floor + loss,
    ];
  },
  (i) => {
    const [now, full] = [140 + 15 * i, 400 + 20 * (i % 3)];
    return [
      `A tank contains ${now} liters of water. It can hold at most ${full} liters. You add x liters. For which values of x is there no overflow?`,
      "≤",
      full - now,
    ];
  },
  (i) => {
    const [used, rest] = [18 + 3 * i, 25 + 5 * (i % 4)];
    return [
      `A phone battery has a charge of x percent. A film uses ${used} percent. After the film, the charge must be more than ${rest} percent. Which start values x are possible?`,
      ">",
      rest + used,
    ];
  },
  (i) => {
    const [price, rest] = [14.5 + 2 * i, 30 + 6 * (i % 3)];
    return [
      `Mia has x dollars. She buys a book for $${price.toFixed(2)}. After that, she needs at least $${rest} for a ticket. Which start amounts x are possible?`,
      "≥",
      rest + price,
    ];
  },
  (i) => {
    const [done, plan] = [12.5 + 3 * i, 48 + 4 * (i % 3)];
    return [
      `A training plan permits less than ${plan} kilometers in one week. A runner already has ${done} kilometers this week. The runner runs x more kilometers. For which values of x does the runner follow the plan?`,
      "<",
      plan - done,
    ];
  },
];
/** [text with #a for the number of parts and #b for the limit of one part, symbol] */
const divideContexts: [string, string][] = [
  [
    "#a friends share the cost of a gift equally. The gift costs x dollars. Each friend can pay at most $#b.",
    "≤",
  ],
  [
    "A teacher divides x sheets of paper equally among #a groups. Each group needs at least #b sheets.",
    "≥",
  ],
  [
    "A worker cuts a rope of x centimeters into #a equal pieces. Each piece must be longer than #b centimeters.",
    ">",
  ],
  [
    "A machine puts x grams of rice into #a equal bags. The rice in each bag must have a mass of less than #b grams.",
    "<",
  ],
];
/** [text with #a for the amount and #b for the limit, items, amounts, "at most" or not] */
const multiplyContexts: [string, string, number[], number[], boolean][] = [
  [
    "A bag of apples has a mass of #a pounds. A family needs at least #b pounds of apples.",
    "bags",
    [6, 4, 7],
    [50, 45, 60],
    false,
  ],
  [
    "Each box has a mass of #a kilograms. An elevator can carry at most #b kilograms.",
    "boxes",
    [35, 24, 18],
    [300, 250, 200],
    true,
  ],
  [
    "A club earns $#a for each car that it washes. The club needs at least $#b.",
    "cars",
    [8, 9, 12],
    [250, 310, 400],
    false,
  ],
  [
    "A ticket costs $#a. A group can pay at most $#b for tickets.",
    "tickets",
    [14, 16, 11],
    [150, 230, 175],
    true,
  ],
];
/** [text, items, fixed amount, amount for each item, limit, "at most" or not] */
const twoStepContexts: [string, string, number[], number[], number[], boolean][] = [
  [
    "A dinner costs $#f for the table plus $#a for each person. Nathaniel does not want to spend more than $#b.",
    "people",
    [100, 60, 80],
    [40, 35, 45],
    [250, 320, 410],
    true,
  ],
  [
    "Leah has $#f. She saves $#a each week. She needs at least $#b for a guitar.",
    "weeks",
    [75, 120, 48],
    [20, 35, 25],
    [260, 400, 310],
    false,
  ],
  [
    "A bus costs $#f. A lunch costs $#a for each student. A class can spend at most $#b.",
    "students",
    [70, 95, 130],
    [9, 12, 7],
    [250, 400, 300],
    true,
  ],
  [
    "A game starts with #f points. A player gets #a points for each star. The next level needs at least #b points.",
    "stars",
    [30, 55, 18],
    [12, 15, 8],
    [200, 300, 130],
    false,
  ],
];
const contextFields = (limit: number, start: number, each: number, top: boolean, items: string) => {
  const boundary = (limit - start) / each;
  const n = top ? Math.floor(boundary) : Math.ceil(boundary);
  return [
    symbolField("Symbol in the solution (x ? number)", top ? "≤" : "≥"),
    [`Number in the solution ${FRACTION}`, boundary],
    [`${top ? "Greatest" : "Least"} possible number of ${items}`, n],
  ] as Field[];
};
const contextHint =
  "Write an expression with x for the total. Compare it with the limit. Solve the inequality. Then choose a whole number that agrees with the situation.";
const fill = (text: string, f: number, a: number, b: number) =>
  text.replace("#f", String(f)).replace("#a", String(a)).replace("#b", String(b));

const addContextInequalities = (seed: number) => {
  const i = seed % FORMS;
  const [text, s, n] = addContexts[i % addContexts.length](Math.floor(i / addContexts.length));
  return q(
    `${text} Write and solve an inequality.`,
    [symbolField("Symbol in the solution (x ? number)", s), ["Number in the solution", n]],
    "Write an expression with x for the final quantity. Compare it with the limit. Then solve for x.",
  );
};

const multiplyContextInequalities = rotate(
  (i) => {
    const [text, items, each, limits, top] = at(multiplyContexts, i);
    const j = Math.floor(i / 4);
    const [a, b] = [at(each, j), at(limits, j) + 5 * Math.floor(j / 3)];
    return q(
      `${fill(text, 0, a, b)} Let x be the number of ${items}. Write and solve an inequality.`,
      contextFields(b, 0, a, top, items),
      contextHint,
    );
  },
  (i) => {
    const [text, s] = at(divideContexts, i);
    const j = Math.floor(i / 4);
    const [a, b] = [[3, 4, 6, 5, 8, 7, 9, 12][j], [15, 24, 18, 35, 22, 40, 26, 32][(j + i) % 8]];
    return q(
      `${fill(text, 0, a, b)} Write and solve an inequality.`,
      [
        select(
          i,
          "Inequality for the situation",
          `x/${a} ${s} ${b}`,
          `${a}x ${s} ${b}`,
          `x/${a} ${reversed(s)} ${b}`,
          `${a}/x ${s} ${b}`,
        ),
        symbolField("Symbol in the solution (x ? number)", s),
        ["Number in the solution", a * b],
      ],
      "Write an expression with x for one equal part. Compare it with the limit. Then solve for x.",
    );
  },
);

const contextualInequalities = rotate(
  (i) => {
    const [text, items, starts, each, limits, top] = at(twoStepContexts, i);
    const j = Math.floor(i / 4);
    const [f, a, b] = [at(starts, j), at(each, j), at(limits, j) + 5 * Math.floor(j / 3)];
    return q(
      `${fill(text, f, a, b)} Let x be the number of ${items}. Write and solve an inequality.`,
      contextFields(b, f, a, top, items),
      contextHint,
    );
  },
  (i) => {
    const scores = [
      [86, 88, 78],
      [76, 80, 78],
      [91, 84, 89],
      [70, 82, 75],
      [68, 77, 80],
    ][i % 5];
    const mean = [83, 82, 90, 78, 80][i % 5] - Math.floor(i / 5);
    const more = i % 3 === 1;
    return q(
      `A student has the scores ${scores.join(", ")} on three tests. The student wants a mean score of ${more ? "more than" : "at least"} ${mean} for four tests. Let x be the score on the fourth test. Write and solve an inequality.`,
      [
        symbolField("Symbol in the solution (x ? number)", more ? ">" : "≥"),
        ["Number in the solution", 4 * mean - scores[0] - scores[1] - scores[2]],
        [
          "Least possible whole-number score on the fourth test",
          4 * mean - scores[0] - scores[1] - scores[2] + (more ? 1 : 0),
        ],
      ],
      "The mean is the sum of the four scores divided by 4. Multiply both sides by 4 first.",
    );
  },
);

// ---------- 173: inequalities with a letter as the coefficient ----------

const literalNumbers = [7, -12, 5, 18, -9, 4, -20, 15, -6, 11, -8, 24, 3, -14, 10];
const literalValues = [-2, 4, -5, -4, 8, -10, 5];
const literalFields = (s: string, right: string, wrong: string): Field[] => {
  const options = [right, wrong].flatMap((r) => [`x ${s} ${r}`, `x ${reversed(s)} ${r}`]).sort();
  return [
    ["Solution for a > 0", `x ${s} ${right}`, options],
    ["Solution for a < 0", `x ${reversed(s)} ${right}`, options],
  ];
};
const literalHint =
  "The operation that isolates x uses the letter a. Decide what happens to the symbol for a positive number a. Then decide for a negative number a.";
const withValue = (i: number, s: string, boundary: (a: number) => number): Field[] => {
  const a = at(literalValues, i);
  return [
    symbolField(`Symbol in the solution for a = ${num(a)} (x ? number)`, a < 0 ? reversed(s) : s),
    [`Number in the solution for a = ${num(a)} ${FRACTION}`, boundary(a)],
  ];
};

const literalInequalities = rotate(
  (i) => {
    const c = at(literalNumbers, i);
    const s = SYMBOLS[(i + Math.floor(i / 4)) % 4];
    return q(
      `Solve ax ${s} ${num(c)} for x. The number a is not 0. Give the solution in terms of a for each sign of a. Then use a = ${num(at(literalValues, i))}.`,
      [
        ...literalFields(s, `${num(c)}/a`, i % 2 ? `${num(c)}a` : `${num(-c)}/a`),
        ...withValue(i, s, (a) => c / a),
      ],
      literalHint,
    );
  },
  (i) => {
    const c = at(literalNumbers, i + 7);
    const s = SYMBOLS[(i + Math.floor(i / 4) + 1) % 4];
    return q(
      `Solve x/a ${s} ${num(c)} for x. The number a is not 0. Give the solution in terms of a for each sign of a. Then use a = ${num(at(literalValues, i + 3))}.`,
      [
        ...literalFields(s, `${num(c)}a`, i % 2 ? `${num(c)}/a` : `${num(-c)}a`),
        ...withValue(i + 3, s, (a) => c * a),
      ],
      literalHint,
    );
  },
  (i) => {
    const k = [3, 2, 5, 4][i % 4];
    const c = at([4, -7, 6, 9, -5, 8, -3], i);
    const s = SYMBOLS[(i + Math.floor(i / 4) + 2) % 4];
    return q(
      `Solve ${k}ax ${s} ${num(k * c)} for x. The number a is not 0. Give the solution in terms of a for each sign of a. Then use a = ${num(at(literalValues, i + 5))}.`,
      [
        ...literalFields(s, `${num(c)}/a`, i % 2 ? `${num(k * c)}/a` : `${num(-c)}/a`),
        ...withValue(i + 5, s, (a) => c / a),
      ],
      literalHint,
    );
  },
  (i) => {
    const a = [-3, 4, -6, 2, 5, -2, 8, -5, 3, -4, 6, 10, -8, 7, -7][i % 15];
    const t = [-4, 5, 2, -9, -6, 7, 3][i % 7];
    const s = SYMBOLS[(3 * i + Math.floor(i / 4)) % 4];
    return q(
      `The inequality ax ${s} ${num(a * t)} has the solution x ${a < 0 ? reversed(s) : s} ${num(t)}. Find the sign of a from the two symbols. Find the value of a. Then solve the inequality again with the opposite of this value in place of a.`,
      [
        ["Value of a", a],
        symbolField("New symbol (x ? number)", a < 0 ? s : reversed(s)),
        ["New number", -t],
      ],
      "Compare the two symbols first. The boundary number makes the two sides of the inequality equal.",
    );
  },
);

// ---------- 180: dependent lengths in triangles and rectangles ----------

const TRIANGLE_RULE =
  "In each triangle, the sum of the lengths of two sides is greater than the length of the third side.";
const triangles = mixed(pairs([14, 18, 21, 24, 30, 17, 26], [5, 6, 4]), 8);
/** The perimeter is large enough for an integer length in each type of triangle. */
const sideSteps = mixed(
  pairs([2, 3, 5, 4, 1], [20, 28, 31, 40, 47]).filter(([d, M]) => M >= 6 * d + 7),
  7,
);
const rectangles = mixed(pairs([2, 5, 8, 3], [40, 52, 60, 66, 70]), 7);

const dependentLengths = rotate(
  (i) => {
    const [P, s] = at(triangles, i);
    const [low, high] = [P / 2 - s, P / 2];
    return q(
      `A triangle has a perimeter of ${P} m. One side has a length of ${s} m. Another side has a length of x m. ${TRIANGLE_RULE} Write the length of the third side with x. Then find all possible values of x.`,
      [
        ["Number k in the length of the third side, k − x", P - s],
        ["x is greater than (exact)", low],
        ["x is less than (exact)", high],
        ["Number of possible integer values of x", Math.ceil(high) - Math.floor(low) - 1],
      ],
      "Write one inequality with x plus the known side. Write another inequality with the known side plus the third side. Solve each one.",
    );
  },
  (i) => {
    const [d, M] = at(sideSteps, i);
    const [second, third] = [
      [d, 2 * d],
      [0, d],
      [d, 2 * d + 1],
    ][i % 3];
    const top = (M - second - third) / 3;
    const n = Math.floor(top);
    return q(
      `A triangular ${at(["carpet", "garden", "flag"], Math.floor(i / 3))} has sides with the lengths ${second ? `a, a + ${second}` : "a, a"} and a + ${third} feet. The perimeter is at most ${M} feet. ${TRIANGLE_RULE} Find the possible values of a.`,
      [
        ["a is greater than", third - second],
        [`a is at most ${FRACTION}`, top],
        ["Greatest possible integer value of a", n],
        ["Length of the longest side in feet for this integer", n + third],
      ],
      "Write one inequality for the perimeter. Write another inequality for the two shorter sides and the longest side. Both must be true.",
    );
  },
  (i) => {
    const [d, P] = at(rectangles, i);
    const top = (P / 2 - d) / 2;
    const w = Math.max(1, Math.floor(top) - 2 - (i % 4));
    return q(
      `A rectangle has the width w cm. Its length must be at least ${d} cm more than its width. Its perimeter must be at most ${P} cm. Find the possible widths. Then find the possible lengths for a width of ${w} cm.`,
      [
        ["Greatest possible width w in cm (exact)", top],
        [`Least possible length in cm for w = ${w}`, w + d],
        [`Greatest possible length in cm for w = ${w}`, P / 2 - w],
      ],
      `Use the shortest permitted length, w + ${d}, in the perimeter inequality. For a known width, use the two conditions again to find the length.`,
    );
  },
);

// ---------- 183: construct inequalities with a given solution set ----------

const targets = mixed(pairs([3, -2, 5, -4, 1, -6], SYMBOLS), 7);
const builders: [number, number, number][] = [
  [2, 4, 3],
  [-3, 1, 5],
  [4, -2, -7],
  [-2, 6, 1],
  [5, 2, -4],
  [-4, -3, 6],
  [3, 7, 8],
  [-5, 4, -9],
  [-6, -1, 2],
];
const FOUR = ["Inequality 1", "Inequality 2", "Inequality 3", "Inequality 4"];

const constructInequalities = rotate(
  (i) => {
    const [t, s] = at(targets, i);
    const [k, h, c] = at(builders, i);
    return q(
      `A graph on a number line has ${circle(s) === "open" ? "an" : "a"} ${graphText(s, num(t))}. Construct an inequality with this solution set. The left side must be ${join(bracket([k, h]), num(c))}. Then the solution needs the Distributive Property, the Addition or Subtraction Property and the Division Property. Complete the inequality.`,
      [
        symbolField(`Symbol after ${join(bracket([k, h]), num(c))}`, k < 0 ? reversed(s) : s),
        ["Number on the right side", k * (t + h) + c],
      ],
      "The boundary number must make the two sides equal. The sign of the factor before the parentheses decides the direction of the symbol.",
    );
  },
  (i) => {
    const [t, s] = at(targets, i + 13);
    const [k, h0, c] = at(builders, i + 4);
    const h = t + h0 === 0 ? h0 + 1 : h0;
    return q(
      `Construct an inequality with the solution x ${s} ${num(t)}. Use the form k(x ${h < 0 ? "−" : "+"} ${Math.abs(h)}) ${c < 0 ? "−" : "+"} ${Math.abs(c)} ${k < 0 ? reversed(s) : s} ${num(k * (t + h) + c)}. Find the number k. Then find the constant term on the left side after you use the Distributive Property and combine like terms.`,
      [
        ["k", k],
        ["Constant term on the left side", k * h + c],
      ],
      "The boundary number makes the two sides equal. Substitute it for x and find k. Then check the direction of the symbol.",
    );
  },
  (i) => {
    const [t, s] = at(targets, i + 5);
    const [k, h, c] = at(builders, i + 2);
    const sk = k < 0 ? reversed(s) : s;
    const right = k * (t + h);
    const p = Math.abs(k) + 1;
    const shift = [2, -1, 3, -2, 1, -3, 4][i % 7];
    const wrongRight = right + shift * k;
    const list = [
      `${join(bracket([k, h]), num(c))} ${sk} ${num(right + c)}`,
      `${join(term(p), num(c))} ${s} ${num(p * t + c)}`,
      `${join(bracket([k, h]), num(c))} ${reversed(sk)} ${num(right + c)}`,
      `${join(bracket([k, h]), num(c))} ${sk} ${num(wrongRight + c)}`,
    ];
    const order = at(ORDERS, i + 1);
    const place = (n: number) => FOUR[order.indexOf(n)];
    return q(
      `A graph on a number line has ${circle(s) === "open" ? "an" : "a"} ${graphText(s, num(t))}. Compare these inequalities with the graph.\n${order.map((n, j) => `${FOUR[j]}: ${list[n]}`).join("\n")}`,
      [
        ["Correct solution set, and the solution uses the Distributive Property", place(0), FOUR],
        ["Correct solution set, but there are no parentheses to remove", place(1), FOUR],
        [`Boundary number in the solution of ${place(3).toLowerCase()}`, t + shift],
      ],
      "Test the boundary number of the graph in each inequality. Then test one shaded number.",
    );
  },
);

// ---------- 184: explain each step of a solution ----------

type Work = { a: number; k: number; h: number; c: number; d: number; A: number; t: number };
/** an + k(n + h) ? cn + d with the solution n ? t. */
const allWorks: Work[] = mixed(
  pairs(
    [
      [10, -7, 2, 5],
      [4, 3, -2, 2],
      [2, -5, 3, -7],
      [9, -4, -3, 8],
      [-3, 6, 2, 7],
      [7, 2, 5, 4],
      [5, -3, 4, 6],
      [3, -8, -2, -2],
      [-6, 4, 3, 3],
      [8, -2, -6, 3],
      [6, 5, -1, 14],
      [-4, 9, 2, -3],
    ],
    [-1, 3, -4, 5, 2, -6],
  ).map(([[a, k, h, c], t]) => {
    const A = a + k - c;
    return { a, k, h, c, d: A * t + k * h, A, t };
  }),
  31,
);
/** Negative and positive coefficients in turn: −, +, +, −. */
const works = allWorks.flatMap((_, i) =>
  allWorks.filter((w) => w.A < 0 === (i % 4 === 0 || i % 4 === 3)).slice(i >> 1, (i >> 1) + 1),
);
const REASONS = [
  "Distributive Property",
  "Combine like terms",
  "Addition or Subtraction Property of Inequality",
  "Division Property of Inequality",
];
const LAST = [
  "Both sides are divided by a positive number, so the symbol stays the same",
  "Both sides are divided by a negative number, so the symbol reverses",
  "The number on the right side is negative, so the symbol reverses",
];
const LINES = [1, 2, 3, 4, 5].map((n) => `Line ${n}`);
const start = ({ a, k, h, c, d }: Work, s: string) =>
  `${join(term(a, 1, "n"), bracket([k, h]).replace("x", "n"))} ${s} ${join(term(c, 1, "n"), num(d))}`;

const explainSteps = rotate(
  (i) => {
    const w = at(works, i);
    const { a, k, h, c, d, A, t } = w;
    const s = SYMBOLS[(i + Math.floor(i / 4)) % 4];
    const right = join(term(c, 1, "n"), num(d));
    const asked = [1, 2, 3, 1, 2, 4][i % 6];
    return q(
      `Explain the solution of ${start(w, s)}. The letters P and Q are numbers. The sign ? is a symbol.\nLine 1: ${join(term(a, 1, "n"), term(k, 1, "n"))} + P ${s} ${right}\nLine 2: ${term(a + k, 1, "n")} + P ${s} ${right}\nLine 3: ${term(A, 1, "n")} + P ${s} ${num(d)}\nLine 4: ${term(A, 1, "n")} ${s} ${num(A * t)}\nLine 5: n ? Q`,
      [
        ["Number P", k * h],
        [`Reason for line ${asked}`, REASONS[[0, 1, 2, 2][asked - 1]], REASONS],
        symbolField("Symbol in line 5", A < 0 ? reversed(s) : s),
        ["Number Q", t],
        ["Reason for the symbol in line 5", LAST[A < 0 ? 1 : 0], LAST],
      ],
      "Compare each line with the line before it. Find the terms that changed. Then name the property that permits this change.",
    );
  },
  (i) => {
    const w = at(works, i + 35);
    const { a, k, h, c, d, A, t } = w;
    const s = SYMBOLS[(3 * i + Math.floor(i / 4)) % 4];
    const bad = (i + Math.floor(i / 5)) % 5;
    const constant = bad === 0 ? (i % 2 ? h : -k * h) : k * h;
    const sum = bad === 1 ? a - k : a + k;
    const left = bad === 2 ? sum + c : sum - c;
    const total = bad === 3 ? d + constant : d - constant;
    const kept = bad === 4 ? s : reversed(s);
    const last = left < 0 ? kept : bad === 4 ? reversed(s) : s;
    const right = join(term(c, 1, "n"), num(d));
    return q(
      `A student solves ${start(w, s)}. One line has an error. The lines after it follow from this error.\nLine 1: ${join(term(a, 1, "n"), term(k, 1, "n"), num(constant))} ${s} ${right}\nLine 2: ${join(term(sum, 1, "n"), num(constant))} ${s} ${right}\nLine 3: ${join(term(left, 1, "n"), num(constant))} ${s} ${num(d)}\nLine 4: ${term(left, 1, "n")} ${s} ${num(total)}\nLine 5: n ${last} ${fr(total, left)}\nFind the line with the error. Then give the correct solution.`,
      [
        ["Line with the error", LINES[bad], LINES],
        symbolField("Symbol in the correct solution (n ? number)", A < 0 ? reversed(s) : s),
        ["Number in the correct solution", t],
      ],
      "Do each step yourself. Compare your line with the line of the student. Stop at the first difference.",
    );
  },
);

const skill = (name: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${name}`,
  make,
});

export const b27: SkillQuestions[] = [
  skill("match-linear-functions-with-graphs-of-their-inverses", matchInverseGraphs),
  skill("relate-intercepts-of-linear-relations-and-their-inverses", interceptsOfInverses),
  skill("relate-slopes-of-nonconstant-linear-functions-and-their-inverses", slopesOfInverses),
  skill("solve-unknown-parameters-from-inverse-function-conditions", unknownParameters),
  skill("use-inverse-functions-to-solve-contextual-problems", inverseContexts),
  skill("verify-inverse-functions-by-graphing-with-y-equals-x", verifyWithMirrorLine),
  skill("verify-inverse-relations-by-reversing-ordered-pairs", verifyWithPairs),
  skill("write-inverse-functions-from-linear-equations-in-two-variables", inversesFromEquations),
  skill("analyze-reciprocal-inequality-order-across-sign-cases", reciprocalOrder),
  skill("diagnose-inequality-solving-errors", diagnoseErrors),
  skill("graph-solved-one-step-inequalities-on-number-lines", solveAndGraph),
  skill("graph-the-solution-set-of-a-one-step-inequality-on-a-number", graphsBothWays),
  skill("solve-contextual-inequalities", contextualInequalities),
  skill("solve-contextual-inequalities-with-addition-or-subtraction", addContextInequalities),
  skill(
    "solve-contextual-inequalities-with-multiplication-or-division",
    multiplyContextInequalities,
  ),
  skill("solve-literal-inequalities-with-unknown-coefficient-signs", literalInequalities),
  skill("write-inequalities-from-number-line-graphs", inequalitiesFromGraphs),
  skill("analyze-dependent-geometric-constraints-with-linear-inequalities", dependentLengths),
  skill("construct-multi-step-inequalities-with-specified-solution-sets", constructInequalities),
  skill("explain-and-justify-multi-step-inequality-transformations", explainSteps),
];
