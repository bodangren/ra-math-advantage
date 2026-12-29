import { choice, q, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Puts a list in a mixed order, so that nearby items are different. */
const spread = <T>(list: T[]): T[] => {
  let step = Math.max(1, Math.round(list.length * 0.38));
  while (gcd(step, list.length) > 1) step++;
  return list.map((_, i) => list[(i * step) % list.length]);
};
const pairs = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b): [A, B] => [a, b]));
const num = (x: number) => String(x).replace("-", "−");
const signed = (x: number) => (x < 0 ? ` − ${-x}` : x > 0 ? ` + ${x}` : "");
/** A term such as 5x, x or −x. */
const term = (a: number, v: string) => (a === 1 ? v : a === -1 ? `−${v}` : `${num(a)}${v}`);
/** An expression such as 5x − 3. */
const lin = (a: number, v: string, b: number) => (a === 0 ? num(b) : term(a, v) + signed(b));
/** The same expression with the constant first, such as 9 − 2x. */
const back = (b: number, a: number, v: string) =>
  b === 0 ? term(a, v) : `${num(b)} ${a < 0 ? "−" : "+"} ${term(Math.abs(a), v)}`;
/** An expression such as 2x − 3y. */
const two = (a: number, x: string, b: number, y: string) =>
  `${term(a, x)} ${b < 0 ? "−" : "+"} ${term(Math.abs(b), y)}`;
/** A coefficient that can be a fraction, such as (2/3)x or −x. */
const part = (p: number, d: number, v: string) =>
  d === 1 ? term(p, v) : `${p < 0 ? "−" : ""}(${Math.abs(p)}/${d})${v}`;
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const money = (x: number) => `$${Number.isInteger(x) ? x : x.toFixed(2)}`;
const oneOf = (label: string, correct: string, all: readonly string[]): Field =>
  choice(label, correct, ...all.filter((c) => c !== correct));
const FRACTION = "Give exact values. You can enter a fraction such as −3/4.";

// ---------- 18: number of solutions and geometry ----------

const COUNTS = [
  "No solution",
  "Every real number is a solution (identity)",
  "Exactly one solution",
];
const VARIABLES = ["x", "n", "p", "t", "k", "w"];
const shapes = spread(pairs([2, 3, 4, 5, 6, 7, 8, 9], [-6, -5, -3, -2, 1, 2, 4, 5, 7]));
/** An equation with no solution (0), all solutions (1) or one solution (2). */
const equation = (kind: number, i: number, v: string) => {
  const [a, c] = at(shapes, i);
  const e = [3, -4, 7, 5, -2, 8, -1][i % 7];
  const change = [5, -3, 2, -7, 4, 9][i % 6];
  if (kind === 2) {
    const s = [4, -2, 6, -5, 3, 0, 7, -1][i % 8];
    const d = a + [2, -4, 3, -1][i % 4] || -3;
    return [
      `${a}(${lin(1, v, c)}) = ${lin(d, v, a * (s + c) - d * s)}`,
      `${lin(a, v, c)} = ${back(-c, -a, v)}`,
      `(1/2)(${lin(2 * a, v, 2 * c)}) = ${lin(d, v, a * s + c - d * s)}`,
      `${back(e, a, v)} − ${term(2 * a + 1, v)} = ${lin(a, v, e - (2 * a + 1) * s)}`,
    ][i % 4];
  }
  const r = kind ? 0 : change;
  return [
    `${lin(a, v, a * c + e + r)} = ${a}(${lin(1, v, c)})${signed(e)}`,
    `${a + 2}(${lin(1, v, c)}) − ${term(2, v)} = ${lin(a, v, (a + 2) * c + r)}`,
    `(1/2)(${lin(2 * a, v, 2 * c)}) = ${lin(a, v, c + r)}`,
    `${back(e, -a, v)} = −${a}(${lin(1, v, c)})${signed(a * c + e + r)}`,
    `${lin(a, v, e)} + ${term(3, v)} = ${back(e + r, a + 3, v)}`,
  ][i % 5];
};
const supplements = spread(
  pairs([2, 3, 4, 5, 6, 7], [-60, -50, -45, -30, -20, -15, -10, 0, 10, 15, 20, 30, 40]).filter(
    ([k, d]) => {
      const x = (90 * k + d - 180) / (k - 1);
      return Number.isInteger(2 * x) && x > 5 && x < 88;
    },
  ),
);
const POLYGONS: [string, number][] = [
  ["an equilateral triangle", 3],
  ["a square", 4],
  ["a regular pentagon", 5],
  ["a regular hexagon", 6],
];
const sideNumbers = [1, 2, 3, 4, 5, 7, 8];
const perimeters = spread(
  pairs(pairs(POLYGONS, POLYGONS), pairs(pairs([1, 2, 3], sideNumbers), sideNumbers)).flatMap(
    ([[one, other], [[p, r], s]]) => {
      const x = (other[1] * s - one[1] * r) / (one[1] * p - other[1]);
      return one[1] !== other[1] && x >= 2 && x <= 20 && Number.isInteger(2 * x)
        ? [{ one, other, p, r, s, x }]
        : [];
    },
  ),
);
const equalAngles = spread(
  pairs(pairs([4, 5, 6, 7], [2, 3]), pairs([-14, -8, -5, 4, 10], [16, 20, 26, 35])).flatMap(
    ([[a, c], [b, d]]) => {
      const x = (d - b) / (a - c);
      const angle = a * x + b;
      return Number.isInteger(x) && angle >= 25 && angle <= 80 ? [{ a, b, c, d, angle }] : [];
    },
  ),
);
const areas = spread(
  pairs(pairs([3, 4, 5, 6], [2, 3, 5, 7]), pairs([14, 16, 18, 20], [1, 2, 4, 5])).flatMap(
    ([[w, a], [h, b]]) => {
      const x = ((h / 2) * b - w * a) / (w - h / 2);
      return x > 1 && x <= 25 && Number.isInteger(2 * x) ? [{ w, a, h, b, x }] : [];
    },
  ),
);
const geometry = (i: number): [string, Field] =>
  [
    (j: number): [string, Field] => {
      const [k, d] = at(supplements, j);
      const compare = d === 0 ? "" : `${Math.abs(d)}° ${d > 0 ? "more" : "less"} than `;
      return [
        `The supplement of an angle is ${compare}${k === 2 ? "twice" : `${k} times`} its complement.`,
        ["Measure of the angle (degrees)", (90 * k + d - 180) / (k - 1)],
      ];
    },
    (j: number): [string, Field] => {
      const { one, other, p, r, s, x } = at(perimeters, j);
      return [
        `The sides of ${one[0]} are (${lin(p, "x", r)}) cm long. The sides of ${other[0]} are (${lin(1, "x", s)}) cm long. The two perimeters are equal.`,
        ["Value of x in the geometry problem", x],
      ];
    },
    (j: number): [string, Field] => {
      const { a, b, c, d, angle } = at(equalAngles, j);
      return [
        `Two angles of a triangle have equal measures. The measures are (${lin(a, "x", b)})° and (${lin(c, "x", d)})°.`,
        ["Measure of one of the two equal angles (degrees)", angle],
      ];
    },
    (j: number): [string, Field] => {
      const { w, a, h, b, x } = at(areas, j);
      return [
        `A rectangle has a width of ${w} cm and a length of (x + ${a}) cm. A triangle has a height of ${h} cm and a base of (x + ${b}) cm. The two areas are equal.`,
        ["Value of x in the geometry problem", x],
      ];
    },
  ][i % 4](Math.floor(i / 4));
const solutionCounts = (seed: number) => {
  const first = seed % 3;
  const second = (seed + Math.floor(seed / 3)) % 3;
  const [text, field] = geometry(seed);
  return q(
    `Find the number of solutions of each equation. Equation A: ${equation(first, seed, at(VARIABLES, seed))}. Equation B: ${equation(second, seed + 31, at(VARIABLES, seed + 2))}. Then write and solve an equation for this geometry problem. ${text}`,
    [
      oneOf("Solutions of equation A", COUNTS[first], COUNTS),
      oneOf("Solutions of equation B", COUNTS[second], COUNTS),
      field,
    ],
    "Simplify each side of an equation. If the variable terms cancel, decide if the statement that is left is true or false. For an angle of x°, the complement is (90 − x)° and the supplement is (180 − x)°.",
  );
};

// ---------- 44: intercepts in context ----------

const NO_VALUE = "No meaning, because this value of x is not possible here";
/** Text, x-intercept, y-intercept, meaning of each, and two other statements. */
type Intercepts = [string, number, number, string, string, string, string];
/** Contexts with number sets. Each context has the same quantity of number sets. */
const contexts = <R>(...rows: [(a: number, b: number) => R, [number, number][]][]) =>
  spread(
    rows.flatMap(([make, sets]) =>
      sets.map(
        ([a, b]) =>
          () =>
            make(a, b),
      ),
    ),
  );
const emptying = contexts<Intercepts>(
  [
    (r, x) => [
      `The equation y = ${r * x} − ${r}x gives the money in a lunch account, in dollars, after x weeks (x ≥ 0).`,
      x,
      r * x,
      "The number of weeks until the account is empty",
      "The money in the account at the start",
      "The money that leaves the account each week",
      "The money in the account after one week",
    ],
    [
      [22.5, 8],
      [35, 5],
      [16, 12],
    ],
  ],
  [
    (r, x) => [
      `A person lights a candle. The equation y = ${r * x} − ${r}x gives its height, in centimeters, after x hours (x ≥ 0).`,
      x,
      r * x,
      "The number of hours until the candle has no height left",
      "The height when the person lights the candle",
      "The height that burns away each hour",
      "The height after one hour",
    ],
    [
      [1.5, 14],
      [2, 9.5],
      [2.5, 10],
    ],
  ],
  [
    (r, x) => [
      `The equation y = ${r * x} − ${r}x gives the height of an airplane, in meters, x minutes after it starts to descend (x ≥ 0).`,
      x,
      r * x,
      "The number of minutes until the airplane is on the ground",
      "The height when the airplane starts to descend",
      "The height that the airplane loses each minute",
      "The height after one minute",
    ],
    [
      [450, 20],
      [380, 25],
      [500, 18],
    ],
  ],
  [
    (r, x) => [
      `A theater finds that y = ${r * x} − ${r}x gives the number of tickets it sells when the price is x dollars (x ≥ 0).`,
      x,
      r * x,
      "The price at which the theater sells no tickets",
      "The number of tickets if the tickets are free",
      "The number of tickets that the theater loses for each $1 increase in price",
      "The number of tickets if the price is $1",
    ],
    [
      [6, 80],
      [8, 45],
      [12, 35],
    ],
  ],
);
const filling = contexts<Intercepts>(
  [
    (r, b) => [
      `The equation y = ${r}x + ${b} gives the water in a tank, in liters, x minutes after a worker opens a valve (x ≥ 0).`,
      -b / r,
      b,
      NO_VALUE,
      "The water in the tank when the worker opens the valve",
      "The water that flows into the tank each minute",
      "The number of minutes until the tank is full",
    ],
    [
      [12, 60],
      [8, 100],
      [15, 90],
    ],
  ],
  [
    (r, b) => [
      `A student plants a young tree. The equation y = ${r}x + ${b} gives its height, in centimeters, after x weeks (x ≥ 0).`,
      -b / r,
      b,
      NO_VALUE,
      "The height when the student plants the tree",
      "The growth of the tree each week",
      "The number of weeks until the tree stops growing",
    ],
    [
      [1.5, 6],
      [2, 13],
      [0.5, 11],
    ],
  ],
  [
    (r, b) => [
      `The equation y = ${r}x + ${b} gives the cost of a taxi ride, in dollars, for a distance of x kilometers (x ≥ 0).`,
      -b / r,
      b,
      NO_VALUE,
      "The cost before the taxi moves",
      "The cost of each kilometer",
      "The distance of a ride for $1",
    ],
    [
      [2.5, 10],
      [1.25, 5],
      [2, 7],
    ],
  ],
  [
    (r, b) => [
      `A worker opens a bank account today. The equation y = ${r}x + ${b} gives the money in the account, in dollars, after x weeks (x ≥ 0).`,
      -b / r,
      b,
      NO_VALUE,
      "The money that the worker puts in the account today",
      "The money that the worker adds each week",
      "The number of weeks until the account is empty",
    ],
    [
      [35, 140],
      [20, 250],
      [48, 120],
    ],
  ],
);
const budgets = spread(
  (
    [
      [6, 10, 30],
      [5, 8, 40],
      [3, 4, 24],
    ] as [number, number, number][]
  ).flatMap(([m, n, base], k) => {
    const c = base * [2, 3, 5][k];
    const equationText = (scale: number) =>
      `The equation is ${m * scale}x + ${n * scale}y = ${c * scale} (x ≥ 0, y ≥ 0).`;
    return [
      (): Intercepts => [
        `A student spends exactly ${money(c / 2)} on x pens and y notebooks. A pen costs ${money(m / 2)} and a notebook costs ${money(n / 2)}. ${equationText(0.5)}`,
        c / m,
        c / n,
        "The number of pens if the student buys no notebooks",
        "The number of notebooks if the student buys no pens",
        "The cost of one pen in dollars",
        "The total number of pens and notebooks",
      ],
      (): Intercepts => [
        `A cyclist rides for x hours at ${2 * m} km/h on hills and for y hours at ${2 * n} km/h on flat roads. The total distance is ${c / 2} km. The equation is ${2 * m}x + ${2 * n}y = ${c / 2} (x ≥ 0, y ≥ 0).`,
        c / (4 * m),
        c / (4 * n),
        "The number of hours if the cyclist rides only on hills",
        "The number of hours if the cyclist rides only on flat roads",
        "The speed of the cyclist on hills",
        "The number of hours if the two times are equal",
      ],
      (): Intercepts => [
        `A play sells x student tickets for ${money(m)} each and y adult tickets for ${money(n)} each. The total is exactly ${money(6 * c)}. The equation is ${m}x + ${n}y = ${6 * c} (x ≥ 0, y ≥ 0).`,
        (6 * c) / m,
        (6 * c) / n,
        "The number of student tickets if the play sells no adult tickets",
        "The number of adult tickets if the play sells no student tickets",
        "The price of one student ticket in dollars",
        "The total number of tickets",
      ],
      (): Intercepts => [
        `A truck carries exactly ${10 * c} kg in x small boxes and y large boxes. A small box is ${m} kg and a large box is ${n} kg. The equation is ${m}x + ${n}y = ${10 * c} (x ≥ 0, y ≥ 0).`,
        (10 * c) / m,
        (10 * c) / n,
        "The number of small boxes if the truck carries no large boxes",
        "The number of large boxes if the truck carries no small boxes",
        "The mass of one small box in kilograms",
        "The total number of boxes",
      ],
    ];
  }),
);
const rising = contexts<Intercepts>(
  [
    (r, x) => [
      `A diver swims up. The equation y = ${r}x − ${r * x} gives the position of the diver, in meters relative to sea level, after x minutes (x ≥ 0).`,
      x,
      -r * x,
      "The number of minutes until the diver is at the surface",
      "The position of the diver at the start",
      "The distance that the diver rises each minute",
      "The position of the diver after one minute",
    ],
    [
      [4, 9],
      [6, 7],
      [5, 6.5],
    ],
  ],
  [
    (r, x) => [
      `A club makes and sells shirts. The equation y = ${r}x − ${r * x} gives the profit, in dollars, when the club sells x shirts (x ≥ 0).`,
      x,
      -r * x,
      "The number of shirts that the club must sell to have a profit of $0",
      "The profit if the club sells no shirts",
      "The profit from each additional shirt",
      "The profit if the club sells one shirt",
    ],
    [
      [8, 25],
      [12, 40],
      [7, 30],
    ],
  ],
  [
    (r, x) => [
      `The equation y = ${r}x − ${r * x} gives the temperature in °C, x hours after 6 a.m. (x ≥ 0).`,
      x,
      -r * x,
      "The number of hours after 6 a.m. when the temperature is 0 °C",
      "The temperature at 6 a.m.",
      "The change in temperature each hour",
      "The highest temperature of the day",
    ],
    [
      [3, 4],
      [2, 5.5],
      [1.5, 6],
    ],
  ],
  [
    (r, x) => [
      `A worker owes money to a friend and pays the same amount each week. The equation y = ${r}x − ${r * x} gives the balance, in dollars, after x weeks (x ≥ 0). A debt is a negative balance.`,
      x,
      -r * x,
      "The number of weeks until the worker owes nothing",
      "The balance before the first payment",
      "The payment each week",
      "The balance after one week",
    ],
    [
      [40, 8],
      [25, 14],
      [60, 11],
    ],
  ],
);
const farFromZero = contexts<Intercepts>(
  [
    (r, b) => [
      `The equation y = ${r}x + ${b} estimates the height of an adult, in centimeters. The foot of the adult is x centimeters long (22 ≤ x ≤ 30).`,
      -b / r,
      b,
      NO_VALUE,
      NO_VALUE,
      "The change in height for each centimeter of foot length",
      "The height of the shortest adult",
    ],
    [
      [4, 70],
      [5, 45],
      [3.2, 88],
    ],
  ],
  [
    (r, b) => [
      `The equation y = ${r}x + ${b} estimates the price of a house, in thousands of dollars. The floor area is x square meters (80 ≤ x ≤ 200).`,
      -b / r,
      b,
      NO_VALUE,
      NO_VALUE,
      "The change in price for each square meter",
      "The price of the smallest house",
    ],
    [
      [1.5, 42],
      [2, 35],
      [1.25, 50],
    ],
  ],
  [
    (r, b) => [
      `The equation y = ${r}x − ${b} estimates the mass of an adult dog, in kilograms. The dog is x centimeters tall (30 ≤ x ≤ 70).`,
      b / r,
      -b,
      NO_VALUE,
      NO_VALUE,
      "The change in mass for each centimeter of height",
      "The mass of the smallest dog",
    ],
    [
      [0.8, 16],
      [0.75, 12],
      [1.25, 25],
    ],
  ],
  [
    (r, b) => [
      `The equation y = ${r}x − ${b} estimates the arm span of a student, in centimeters. The student is x centimeters tall (120 ≤ x ≤ 190).`,
      b / r,
      -b,
      NO_VALUE,
      NO_VALUE,
      "The change in arm span for each centimeter of height",
      "The arm span of the shortest student",
    ],
    [
      [1.2, 24],
      [1.1, 11],
      [1.25, 40],
    ],
  ],
);
const intercepts = (list: (() => Intercepts)[]) => (i: number) => {
  const [text, x, y, xMeans, yMeans, slope, other] = at(list, i)();
  const noStart =
    yMeans === NO_VALUE ? ["The smallest possible value of x", "The mean value of y"] : [];
  const all = [...new Set([xMeans, yMeans, slope, other, NO_VALUE, ...noStart])];
  return q(
    `${text} Find both intercepts of the graph and interpret them. You can enter a fraction such as −3/4.`,
    [
      ["x-intercept (x-value)", x],
      oneOf("Meaning of the x-intercept", xMeans, all),
      ["y-intercept (y-value)", y],
      oneOf("Meaning of the y-intercept", yMeans, all),
    ],
    "Put 0 in place of y to find the x-intercept. Put 0 in place of x to find the y-intercept. Then check if the value of x is possible in the situation.",
  );
};
const interceptsInContext = rotate(
  ...[emptying, filling, budgets, rising, farFromZero].map(intercepts),
);

// ---------- 45: equivalent forms ----------

/** The line Ax + By = C as an equation, and its slope and intercepts. */
const rewrite = (text: string, a: number, b: number, c: number) =>
  q(
    `Rewrite ${text} in equivalent forms. Identify the slope and both intercepts of its graph. ${FRACTION}`,
    [
      ["Slope", -a / b],
      ["x-intercept (x-value)", c / a],
      ["y-intercept (y-value)", c / b],
    ],
    "Isolate y to get y = mx + b. The coefficient m is the slope. To find the x-intercept, put 0 in place of y.",
  );
const standardForms = spread(
  pairs([-5, -4, -3, 2, 3, 5, 6, 7], [-6, -4, -2, 2, 3, 5]).filter(([a, b]) => gcd(a, b) === 1),
);
const equivalentForms = rotate(
  (i) => {
    const [a, b] = at(standardForms, i);
    const c = [20, 12, -18, 15, -10, 24, 9, -14][i % 8];
    return rewrite(`${two(a, "x", b, "y")} = ${num(c)}`, a, b, c);
  },
  (i) => {
    const [a, b] = at(standardForms, i + 5);
    const [e, f] = at(pairs([4, -3, 7, -8], [6, -5, 9, -2]), i * 7);
    return i % 2
      ? rewrite(`${lin(a, "x", e)} = ${lin(-b, "y", f)}`, a, b, f - e)
      : rewrite(`${lin(b, "y", e)} = ${lin(-a, "x", f)}`, a, b, f - e);
  },
  (i) => {
    const [a, b] = at(standardForms, i + 11);
    const [extra, c] = [
      [2, 24],
      [-3, 18],
      [4, -20],
      [1, 30],
      [-5, 12],
    ][i % 5];
    return rewrite(
      `${two(b, "y", a - extra || a + 1, "x")} = ${lin(-(a - extra ? extra : -1), "x", c)}`,
      a,
      b,
      c,
    );
  },
  (i) => {
    const [p, d] = at(
      [
        [4, 6],
        [3, 5],
        [2, 7],
        [5, 4],
        [6, 9],
        [8, 3],
        [10, 4],
        [9, 2],
        [7, 3],
        [3, 8],
        [5, 2],
        [12, 5],
      ],
      i,
    );
    const s = i % 3 === 1 ? -1 : 1;
    const k = [1, 2, -1, 3, 1, -2, 2][i % 7];
    return rewrite(`x/${p} ${s > 0 ? "+" : "−"} y/${d} = ${num(k)}`, d, s * p, k * p * d);
  },
  (i) => {
    const m = [3, -2, 5, -4, 6, -3, 2, 8, -5, 4, -6, 7][i % 12];
    const k = [-6, 8, 10, -4, 9, 12, -5, 2, 15, -10, 3, 14][i % 12];
    const half = [2, 4, 3][i % 3];
    return i % 2
      ? rewrite(`x = ${lin(m, "y", k)}`, 1, -m, k)
      : rewrite(`(1/${half})y${signed(-k)} = ${term(m, "x")}`, -m * half, 1, k * half);
  },
);

// ---------- 97: slope and y-intercept in context ----------

/** A quantity y = mx + b, the unit of x, and a phrase for x = 0. */
type Story = {
  text: string;
  quantity: string;
  unit: string;
  per: string;
  start: string;
  m: number;
  b: number;
};
const amount = (x: number, unit: string) =>
  unit === "dollars" ? `${x < 0 ? "−" : ""}${money(Math.abs(x))}` : `${num(x)} ${unit}`;
const slopeMeaning = (s: Story): Field => {
  const change = (up: boolean, x: number) =>
    `The ${s.quantity} ${up ? "increases" : "decreases"} by ${amount(Math.abs(x), s.unit)} for each additional ${s.per}`;
  return choice(
    "Meaning of the slope",
    change(s.m > 0, s.m),
    change(s.m < 0, s.m),
    change(s.m > 0, s.b),
    `The ${s.quantity} is ${amount(Math.abs(s.m), s.unit)} ${s.start}`,
  );
};
const story = (
  text: string,
  quantity: string,
  unit: string,
  per: string,
  start: string,
  m: number,
  b: number,
): Story => ({ text, quantity, unit, per, start, m, b });
const modelText = (m: number, b: number, i: number) =>
  i % 2 ? `y = ${back(b, m, "x")}` : `y = ${lin(m, "x", b)}`;
const givenModels = spread(
  [0, 1, 2].flatMap((k) => [
    story(
      "The model gives the weight of a young pig, in pounds, at an age of x months (x ≥ 0).",
      "weight",
      "pounds",
      "month",
      "at birth",
      [5, 7.5, 6][k],
      [3, 2, 2.5][k],
    ),
    story(
      "The model gives the height of a candle, in centimeters, x hours after a person lights it (x ≥ 0).",
      "height",
      "centimeters",
      "hour",
      "when the person lights the candle",
      [-2.5, -1.5, -3][k],
      [30, 21, 27][k],
    ),
    story(
      "The model gives the cost of a taxi ride, in dollars, for x kilometers (x ≥ 0).",
      "cost",
      "dollars",
      "kilometer",
      "before the taxi moves",
      [1.75, 2.5, 3][k],
      [4, 6, 5.5][k],
    ),
    story(
      "The model gives the water in a tank, in liters, x minutes after a valve opens (x ≥ 0).",
      "volume",
      "liters",
      "minute",
      "when the valve opens",
      [-7, -12, -4.5][k],
      [140, 300, 90][k],
    ),
    story(
      "The model gives the temperature in °C, x hours after 6 p.m. (x ≥ 0).",
      "temperature",
      "degrees",
      "hour",
      "at 6 p.m.",
      [-2, -1.5, -3][k],
      [9, 4, -4][k],
    ),
  ]),
);
/** Text with the given fact, x and y of the fact, m, b, meaning of b, three other meanings. */
type Fact = [string, number, number, string, string[]];
const facts = spread(
  [0, 1, 2].flatMap((k): Fact[] => {
    const grow = [15, 24, 18][k];
    const pay = [45, 60, 38][k];
    const melt = [-0.75, -1.25, -0.5][k];
    const climb = [8, 12, 9][k];
    const debt = [35, 50, 20][k];
    return [
      [
        `A pump adds ${grow} liters of water to a pool each minute. After ${[8, 5, 10][k]} minutes, the pool has ${grow * [8, 5, 10][k] + [80, 200, 145][k]} liters. Let y be the water in the pool, in liters, after x minutes.`,
        grow,
        [80, 200, 145][k],
        "The water in the pool when the pump starts",
        [
          "The water that the pump adds each minute",
          "The minutes until the pool is full",
          "The water that the pump adds in total",
        ],
      ],
      [
        `A plumber charges ${money(pay)} for each hour and one fixed fee for the visit. A visit of ${[3, 2, 4][k]} hours costs ${money(pay * [3, 2, 4][k] + [40, 55, 72][k])}. Let y be the cost in dollars for x hours.`,
        pay,
        [40, 55, 72][k],
        "The fixed fee for the visit",
        [
          "The cost of each hour of work",
          "The cost of a visit of one hour",
          "The hours that the plumber works",
        ],
      ],
      [
        `Snow melts at a constant rate of ${-melt} centimeters each hour. At ${[8, 4, 6][k]} a.m., the snow is ${[14, 11, 9][k] + melt * [8, 4, 6][k]} centimeters deep. Let y be the depth in centimeters, x hours after midnight.`,
        melt,
        [14, 11, 9][k],
        "The depth of the snow at midnight",
        [
          "The change in depth each hour",
          "The number of hours until the snow is gone",
          "The depth of the snow at 1 a.m.",
        ],
      ],
      [
        `A submarine rises ${climb} meters each minute. After ${[4, 3, 5][k]} minutes, its position is −${[90, 100, 73][k] - climb * [4, 3, 5][k]} meters. Sea level is 0. Let y be the position in meters after x minutes.`,
        climb,
        -[90, 100, 73][k],
        "The position when the submarine starts to rise",
        [
          "The change in position each minute",
          "The number of minutes until it is at the surface",
          "The position after one minute",
        ],
      ],
      [
        `A student pays back ${money(debt)} of a debt each week. After ${[6, 3, 7][k]} weeks, the balance is −${money([330, 420, 215][k] - debt * [6, 3, 7][k])}. A debt is a negative balance. Let y be the balance in dollars after x weeks.`,
        debt,
        -[330, 420, 215][k],
        "The balance before the first payment",
        [
          "The payment each week",
          "The number of weeks until the debt is paid",
          "The total of all the payments",
        ],
      ],
    ];
  }),
);
const outsideModels = spread(
  [0, 1, 2].flatMap((k) => [
    story(
      "The model estimates the price of a house, in thousands of dollars. The floor area x is from 80 to 200 square meters.",
      "price",
      "thousand dollars",
      "square meter",
      "for the smallest house",
      [1.5, 2, 1.25][k],
      [40, 35, 60][k],
    ),
    story(
      "The model estimates the height of an adult, in centimeters. The foot length x is from 22 to 30 centimeters.",
      "height",
      "centimeters",
      "centimeter of foot length",
      "for the shortest adult",
      [4, 5, 3.5][k],
      [70, 45, 82][k],
    ),
    story(
      "The model estimates the mass of an adult dog, in kilograms. The height x of the dog is from 30 to 70 centimeters.",
      "mass",
      "kilograms",
      "centimeter of height",
      "for the smallest dog",
      [0.8, 0.75, 1.2][k],
      [-14, -11, -26][k],
    ),
    story(
      "The model estimates the time to fall asleep, in minutes. The age x of the adult is from 20 to 80 years.",
      "time",
      "minutes",
      "year of age",
      "for the youngest adult",
      [0.2, 0.25, 0.3][k],
      [8, 6, 5][k],
    ),
    story(
      "The model estimates the fuel that a loaded truck uses for a trip, in liters. The mass x of the truck is from 8 to 30 tons.",
      "fuel use",
      "liters",
      "ton",
      "for the lightest truck",
      [2.5, 3, 1.5][k],
      [12, 9, 20][k],
    ),
  ]),
);
const NO_ZERO = "No meaning, because x = 0 is not possible in this situation";
const twoStories: [string, string, string, string, string][] = [
  ["the water in tank", "in liters, after x minutes", "liters", "Tank", "minute"],
  ["the money in account", "in dollars, after x weeks", "dollars", "Account", "week"],
  ["the height of plant", "in centimeters, after x weeks", "centimeters", "Plant", "week"],
  ["the cost of plan", "in dollars, for x months", "dollars", "Plan", "month"],
  ["the number of members in club", "after x months", "members", "Club", "month"],
];
const slopeInContext = rotate(
  (i) => {
    const s = at(givenModels, i);
    const from = 2 + (i % 4);
    const step = [4, 5, 6, 8, 10][i % 5];
    return q(
      `${s.text} The model is ${modelText(s.m, s.b, i)}. Interpret the slope and the y-intercept in this situation. Give the correct sign for a change.`,
      [
        slopeMeaning(s),
        choice(
          "Meaning of the y-intercept",
          `The ${s.quantity} is ${amount(s.b, s.unit)} ${s.start}`,
          `The ${s.quantity} is ${amount(s.m, s.unit)} ${s.start}`,
          `The ${s.quantity} changes by ${amount(s.b, s.unit)} for each additional ${s.per}`,
          NO_ZERO,
        ),
        [
          `Change in the ${s.quantity} from x = ${from} to x = ${from + step} (${s.unit})`,
          s.m * step,
        ],
      ],
      "Compare the model with y = mx + b. The slope tells you how y changes when x increases by 1. The y-intercept is the value of y when x = 0.",
    );
  },
  (i) => {
    const [text, m, b, meaning, others] = at(facts, i);
    return q(
      `${text} The model is y = mx + b. Find the slope m and the y-intercept b. Then interpret b.`,
      [
        ["Slope m", m],
        ["y-intercept b", b],
        choice("Meaning of b in this situation", meaning, ...others),
      ],
      "The rate of change is the slope. Check its sign. Put m and the known pair of values in y = mx + b. Then find b.",
    );
  },
  (i) => {
    const s = at(outsideModels, i);
    const step = [10, 6, 8, 4, 2][i % 5];
    return q(
      `${s.text} The model is ${modelText(s.m, s.b, i)}. Interpret the slope and the y-intercept in this situation.`,
      [
        slopeMeaning(s),
        choice(
          "Meaning of the y-intercept",
          NO_ZERO,
          `The ${s.quantity} is ${amount(s.b, s.unit)} ${s.start}`,
          `The ${s.quantity} is ${amount(s.m, s.unit)} ${s.start}`,
          `The ${s.quantity} changes by ${amount(s.b, s.unit)} for each additional ${s.per}`,
        ),
        [`Change in the ${s.quantity} if x increases by ${step} (${s.unit})`, s.m * step],
      ],
      "The slope tells you how y changes when x increases by 1. The y-intercept is the value of y when x = 0. Check if x can be 0.",
    );
  },
  (i) => {
    const [what, when, unit, name, per] = at(twoStories, i);
    const [m1, b1, m2, b2] = [
      [12, 85, 18, 40],
      [25, 60, 15, 130],
      [3, 14, 5, 20],
      [30, 75, 22, 75],
      [9, 48, 14, 31],
      [16, 90, 11, 145],
      [40, 35, 55, 110],
      [6, 25, 4, 9],
      [28, 50, 35, 20],
      [13, 64, 8, 64],
      [21, 32, 17, 51],
      [7, 18, 10, 26],
      [45, 20, 38, 95],
      [32, 100, 26, 70],
      [19, 55, 24, 38],
    ][i % 15];
    const names = [`${name} A`, `${name} B`, "They are equal"];
    const known = [4, 6, 3, 5, 10, 8, 7][i % 7];
    return q(
      `Two linear models give ${what} A and ${what} B, ${when} (x ≥ 0). ${name} A: ${modelText(m1, b1, i)}. ${name} B: y increases by ${amount(m2, unit)} each ${per}, and y is ${amount(m2 * known + b2, unit)} when x = ${known}. Find the y-intercept of the model for ${name} B. Then compare the slopes and the y-intercepts.`,
      [
        [`y-intercept of the model for ${name} B`, b2],
        oneOf(
          "Which one has the larger value at x = 0?",
          names[b1 > b2 ? 0 : b1 < b2 ? 1 : 2],
          names,
        ),
        [`Difference between the two values at x = 0 (${unit})`, Math.abs(b1 - b2)],
        oneOf("Which one increases faster?", names[m1 > m2 ? 0 : 1], names),
        [`Difference between the increases when x increases by 1 (${unit})`, Math.abs(m1 - m2)],
      ],
      "The rate of change is the slope. For B, put the slope and the known pair of values in y = mx + b. Then find b. Compare the two values of b and the two slopes.",
    );
  },
);

// ---------- 98 and 99: linear models ----------

/** Text, m, b, label of the prediction, x of the prediction. */
type Model = [string, number, number, string, number];
const upward = [0, 1, 2].flatMap((k): Model[] => {
  const n = (...xs: number[]) => xs[k];
  return [
    [
      `In ${n(2010, 2006, 2014)}, a museum ticket cost ${money(n(48.5, 62.25, 23))}. Since then, the cost has increased by ${money(n(1.75, 2.5, 1.2))} each year. Let y be the cost in dollars, x years after ${n(2010, 2006, 2014)}.`,
      n(1.75, 2.5, 1.2),
      n(48.5, 62.25, 23),
      `Cost in ${n(2018, 2016, 2024)} (dollars)`,
      n(8, 10, 10),
    ],
    [
      `An electrician charges ${money(n(60, 72, 55))} for each hour of work and ${money(n(45, 38, 64))} one time for the visit. Let y be the total cost in dollars for x hours of work.`,
      n(60, 72, 55),
      n(45, 38, 64),
      `Total cost for ${n(3.5, 2.5, 4)} hours (dollars)`,
      n(3.5, 2.5, 4),
    ],
    [
      `A student types ${n(38, 45, 52)} words each minute. The document already has ${n(210, 165, 340)} words. Let y be the number of words after x more minutes.`,
      n(38, 45, 52),
      n(210, 165, 340),
      `Words after ${n(15, 12, 20)} minutes`,
      n(15, 12, 20),
    ],
    [
      `A seller earns ${money(n(420, 500, 380))} each week and ${money(n(18, 25, 32))} for each phone sold. Let y be the pay in dollars for a week with x phones sold.`,
      n(18, 25, 32),
      n(420, 500, 380),
      `Pay for a week with ${n(14, 9, 11)} phones (dollars)`,
      n(14, 9, 11),
    ],
    [
      `A runner is ${n(12, 20, 35)} meters past a sign and runs away from it at ${n(4, 3.5, 6)} meters per second. Let y be the distance from the sign, in meters, after x seconds.`,
      n(4, 3.5, 6),
      n(12, 20, 35),
      `Distance after ${n(9, 8, 15)} seconds (m)`,
      n(9, 8, 15),
    ],
  ];
});
const downward = [0, 1, 2].flatMap((k): Model[] => {
  const n = (...xs: number[]) => xs[k];
  return [
    [
      `A pool holds ${n(9000, 6400, 12000)} liters of water. A pump removes ${n(150, 80, 250)} liters each minute. Let y be the water in the pool, in liters, after x minutes.`,
      -n(150, 80, 250),
      n(9000, 6400, 12000),
      `Water after ${n(24, 35, 18)} minutes (liters)`,
      n(24, 35, 18),
    ],
    [
      `The population of a town decreases by ${n(230, 145, 90)} people each year. In ${n(2015, 2012, 2018)}, it was ${n(12400, 8800, 5300)}. Let y be the population x years after ${n(2015, 2012, 2018)}.`,
      -n(230, 145, 90),
      n(12400, 8800, 5300),
      `Population in ${n(2025, 2020, 2024)}`,
      n(10, 8, 6),
    ],
    [
      `A gift card has a value of ${money(n(75, 60, 90))}. Each coffee costs ${money(n(4.5, 3.75, 5.25))}. Let y be the value left on the card, in dollars, after x coffees.`,
      -n(4.5, 3.75, 5.25),
      n(75, 60, 90),
      `Value left after ${n(8, 12, 14)} coffees (dollars)`,
      n(8, 12, 14),
    ],
    [
      `A hiker is ${n(14, 18, 11)} kilometers from a camp and walks toward it at ${n(4, 5, 3)} kilometers per hour. Let y be the distance from the camp, in kilometers, after x hours.`,
      -n(4, 5, 3),
      n(14, 18, 11),
      `Distance after ${n(2.5, 1.5, 3)} hours (km)`,
      n(2.5, 1.5, 3),
    ],
    [
      `An elevator starts ${n(96, 72, 120)} meters above the ground. It goes down ${n(3, 2.5, 4)} meters each second. Let y be its height in meters after x seconds.`,
      -n(3, 2.5, 4),
      n(96, 72, 120),
      `Height after ${n(12, 16, 21)} seconds (m)`,
      n(12, 16, 21),
    ],
  ];
});
const slowRates = [0, 1, 2].flatMap((k): Model[] => {
  const n = (...xs: number[]) => xs[k];
  return [
    [
      `A candle is ${n(24, 30, 19)} centimeters tall. It loses ${n(3, 5, 2)} centimeters of height every ${n(2, 4, 5)} hours at a constant rate. Let y be the height in centimeters after x hours.`,
      -n(1.5, 1.25, 0.4),
      n(24, 30, 19),
      `Height after ${n(5, 8, 10)} hours (cm)`,
      n(5, 8, 10),
    ],
    [
      `A plant is ${n(18, 7, 12)} centimeters tall now. It grows ${n(6, 9, 7)} centimeters every ${n(4, 6, 5)} weeks at a constant rate. Let y be the height in centimeters, x weeks from now.`,
      n(1.5, 1.5, 1.4),
      n(18, 7, 12),
      `Height after ${n(10, 14, 15)} weeks (cm)`,
      n(10, 14, 15),
    ],
    [
      `A machine has already made ${n(260, 140, 75)} parts. It makes ${n(90, 50, 126)} more parts every ${n(4, 8, 12)} minutes at a constant rate. Let y be the number of parts after x more minutes.`,
      n(22.5, 6.25, 10.5),
      n(260, 140, 75),
      `Parts after ${n(20, 32, 40)} minutes`,
      n(20, 32, 40),
    ],
    [
      `A lake is ${n(16, 21, 13)} meters deep. Its depth decreases by ${n(1, 3, 2)} meters every ${n(4, 5, 8)} years at a constant rate. Let y be the depth in meters after x years.`,
      -n(0.25, 0.6, 0.25),
      n(16, 21, 13),
      `Depth after ${n(20, 15, 12)} years (m)`,
      n(20, 15, 12),
    ],
    [
      `A music service charges ${money(n(25, 40, 15))} one time to join. Then it charges ${money(n(36, 45, 58))} every ${n(3, 6, 4)} months. Use the constant monthly rate. Let y be the total cost in dollars after x months.`,
      n(12, 7.5, 14.5),
      n(25, 40, 15),
      `Total cost after ${n(12, 18, 20)} months (dollars)`,
      n(12, 18, 20),
    ],
  ];
});
const belowZero = [0, 1, 2].flatMap((k): Model[] => {
  const n = (...xs: number[]) => xs[k];
  return [
    [
      `A submarine is ${n(35, 20, 48)} meters below sea level. It goes down ${n(12, 15, 9)} more meters each minute. Let y be its position in meters after x minutes. Positions below sea level are negative.`,
      -n(12, 15, 9),
      -n(35, 20, 48),
      `Position after ${n(5, 6, 8)} minutes (m)`,
      n(5, 6, 8),
    ],
    [
      `At 6 a.m., the temperature is ${n(8, 11, 5)} degrees below 0 °C. It rises ${n(2.5, 3, 1.5)} °C each hour. Let y be the temperature in °C, x hours after 6 a.m.`,
      n(2.5, 3, 1.5),
      -n(8, 11, 5),
      `Temperature at ${["noon", "11 a.m.", "2 p.m."][k]} (°C)`,
      n(6, 5, 8),
    ],
    [
      `A worker owes a friend ${money(n(320, 450, 275))}. The worker pays back ${money(n(40, 65, 25))} each week. Let y be the balance in dollars after x weeks. A debt is a negative balance.`,
      n(40, 65, 25),
      -n(320, 450, 275),
      `Balance after ${n(5, 4, 9)} weeks (dollars)`,
      n(5, 4, 9),
    ],
    [
      `A band pays ${money(n(180, 240, 95))} to rent a hall. It earns ${money(n(12, 15, 9.5))} for each ticket. Let y be the profit in dollars for x tickets. A loss is a negative profit.`,
      n(12, 15, 9.5),
      -n(180, 240, 95),
      `Profit for ${n(40, 11, 24)} tickets (dollars)`,
      n(40, 11, 24),
    ],
    [
      `A valley floor is ${n(60, 45, 85)} meters below sea level. A path from the floor rises ${n(8, 14, 12)} meters for each kilometer. Let y be the position in meters after x kilometers of the path. Positions below sea level are negative.`,
      n(8, 14, 12),
      -n(60, 45, 85),
      `Position after ${n(5, 2.5, 9)} kilometers (m)`,
      n(5, 2.5, 9),
    ],
  ];
});
const rateModels = [upward, downward, slowRates, belowZero].map(spread);
const rateAndStart = rotate(
  ...rateModels.map((list) => (i: number) => {
    const [text, m, b, label, x] = at(list, i);
    return q(
      `${text} Write a model y = mx + b. Then use the model.`,
      [
        ["m", m],
        ["b", b],
        [label, round(m * x + b, 6)],
      ],
      "Find the value of y when x = 0. This is b. Then find the change in y when x increases by 1. This is m. Check the sign of each number.",
    );
  }),
);

/** The two data points of a model as text. */
type DataContext = (y: (x: number) => number, a: number, b: number) => string;
/** Context, label of the prediction, and sets of m, b, first x, second x, x of the prediction. */
const dataContexts: [
  DataContext,
  (x: number) => string,
  [number, number, number, number, number][],
][] = [
  [
    (y, a, b) =>
      `A music school charges ${money(y(a))} for ${a} lessons and ${money(y(b))} for ${b} lessons. Let y be the total cost in dollars for x lessons.`,
    (x) => `Cost of ${x} lessons (dollars)`,
    [
      [21, 25, 5, 9, 12],
      [10, 12, 7, 11, 15],
      [18, 30, 4, 10, 16],
      [24, 15, 3, 8, 11],
      [16.5, 20, 6, 12, 20],
    ],
  ],
  [
    (y, a, b) =>
      `A candle is ${num(y(a))} centimeters tall after it burns for ${a} hours. It is ${num(y(b))} centimeters tall after ${b} hours. Let y be the height in centimeters after x hours.`,
    (x) => `Height after ${x} hours (cm)`,
    [
      [-2, 21, 2, 6, 8],
      [-1.5, 26, 4, 10, 14],
      [-2.5, 30, 2, 8, 10],
      [-0.75, 18, 4, 12, 20],
      [-3, 28, 3, 5, 7],
    ],
  ],
  [
    (y, a, b) =>
      `A town had ${num(y(a))} people in ${2000 + a} and ${num(y(b))} people in ${2000 + b}. The change each year is constant. Let y be the population x years after 2000.`,
    (x) => `Population in ${2000 + x}`,
    [
      [120, 2440, 8, 14, 20],
      [-85, 6200, 5, 11, 18],
      [240, 3150, 4, 12, 22],
      [-130, 9700, 10, 15, 24],
      [75, 1860, 6, 16, 25],
    ],
  ],
  [
    (y, a, b) =>
      `Water flows out of a tank at a constant rate. The tank has ${num(y(a))} liters after ${a} minutes and ${num(y(b))} liters after ${b} minutes. Let y be the volume in liters after x minutes.`,
    (x) => `Volume after ${x} minutes (liters)`,
    [
      [-7.5, 160, 4, 10, 16],
      [-12, 300, 5, 13, 21],
      [-4, 95, 3, 8, 15],
      [-6.5, 210, 6, 14, 24],
      [-15, 480, 8, 12, 26],
    ],
  ],
  [
    (y, a, b) =>
      `The temperature rises at a constant rate. It is ${num(y(a))} °C at ${a} hours after sunrise and ${num(y(b))} °C at ${b} hours after sunrise. Let y be the temperature in °C, x hours after sunrise.`,
    (x) => `Temperature ${x} hours after sunrise (°C)`,
    [
      [3, -11, 2, 7, 9],
      [2.5, -14, 2, 4, 8],
      [1.5, -9, 2, 8, 10],
      [2, -13, 3, 7, 9],
      [3.5, -20, 2, 6, 8],
    ],
  ],
  [
    (y, a, b) =>
      `A print shop charges ${money(y(a))} for ${a} cards and ${money(y(b))} for ${b} cards. The cost of each card is constant. Let y be the cost in dollars for x cards.`,
    (x) => `Cost of ${x} cards (dollars)`,
    [
      [0.45, 10, 40, 100, 160],
      [0.3, 18, 50, 120, 200],
      [0.25, 14, 80, 200, 320],
      [0.6, 9, 30, 90, 150],
      [0.35, 22, 60, 140, 240],
    ],
  ],
  [
    (y, a, b) =>
      `An airplane descends at a constant rate. Its height is ${num(y(a))} meters after ${a} minutes and ${num(y(b))} meters after ${b} minutes. Let y be the height in meters after x minutes.`,
    (x) => `Height after ${x} minutes (m)`,
    [
      [-400, 10400, 5, 12, 20],
      [-350, 9100, 4, 10, 18],
      [-520, 11800, 3, 8, 15],
      [-280, 7600, 5, 15, 22],
      [-450, 9900, 6, 11, 17],
    ],
  ],
  [
    (y, a, b) =>
      `A school play has a profit of ${num(y(a))} dollars for ${a} tickets and ${num(y(b))} dollars for ${b} tickets. A loss is a negative profit. Each ticket has the same price. Let y be the profit in dollars for x tickets.`,
    (x) => `Profit for ${x} tickets (dollars)`,
    [
      [5, -160, 20, 50, 64],
      [8, -350, 25, 60, 90],
      [6, -270, 30, 70, 85],
      [7.5, -300, 20, 80, 110],
      [9, -410, 40, 65, 100],
    ],
  ],
  [
    (y, a, b) =>
      `A spring is ${num(y(a))} centimeters long when it holds ${a} kilograms. It is ${num(y(b))} centimeters long when it holds ${b} kilograms. The length changes at a constant rate. Let y be the length in centimeters for x kilograms.`,
    (x) => `Length for ${x} kilograms (cm)`,
    [
      [0.5, 12.5, 3, 8, 11],
      [0.8, 9, 5, 10, 15],
      [1.25, 14, 4, 12, 18],
      [0.6, 17, 5, 15, 22],
      [1.5, 8, 2, 7, 11],
    ],
  ],
  [
    (y, a, b) =>
      `A cyclist rides toward home at a constant speed. The cyclist is ${num(y(a))} kilometers from home after ${a} hours and ${num(y(b))} kilometers from home after ${b} hours. Let y be the distance from home, in kilometers, after x hours.`,
    (x) => `Distance from home after ${x} hours (km)`,
    [
      [-4, 25, 1.5, 4, 5],
      [-12, 45, 0.5, 2, 3],
      [-14, 52, 0.5, 2.5, 3],
      [-16, 60, 1.5, 3, 3.5],
      [-10, 38, 0.5, 3, 3.5],
    ],
  ],
  [
    (y, a, b) =>
      `The air temperature changes at a constant rate with height. It is ${num(y(a))} °C at a height of ${a} kilometers and ${num(y(b))} °C at ${b} kilometers. Let y be the temperature in °C at a height of x kilometers.`,
    (x) => `Temperature at ${x} kilometers (°C)`,
    [
      [-6.5, 20, 2, 4, 5],
      [-6, 15, 2, 4, 6],
      [-5.5, 24, 2, 4, 7],
      [-6.25, 18, 2, 6, 8],
      [-7, 31, 3, 5, 8],
    ],
  ],
  [
    (y, a, b) =>
      `A student council earns money from a car wash. It has ${num(y(a))} dollars after ${a} cars and ${num(y(b))} dollars after ${b} cars. Each car pays the same price. Let y be the money in dollars after x cars.`,
    (x) => `Money after ${x} cars (dollars)`,
    [
      [8, 45, 5, 12, 30],
      [12, 80, 4, 9, 25],
      [9.5, 60, 6, 14, 20],
      [11, 35, 7, 16, 32],
      [7.5, 90, 8, 20, 34],
    ],
  ],
];
const dataModels = [0, 1, 2, 3, 4].flatMap((set) =>
  dataContexts.map(([make, label, sets], j) => {
    const [m, b, x1, x2, x3] = sets[(set + j) % 5];
    const y = (x: number) => round(m * x + b, 6);
    return { text: make(y, x1, x2), m, b, label: label(x3), answer: y(x3) };
  }),
);
const twoDataPoints = (seed: number) => {
  const { text, m, b, label, answer } = at(dataModels, seed);
  return q(
    `${text} Write a linear model y = mx + b. Then use the model.`,
    [
      ["m", m],
      ["b", b],
      [label, answer],
    ],
    "Write the data as two ordered pairs (x, y). Find the slope from the two pairs. Then put the slope and one pair in y = mx + b to find b.",
  );
};

// ---------- 109: graphs from a point and a slope ----------

/** A line through (x, y) with the slope rise/run. */
type Line = { x: number; y: number; rise: number; run: number };
const heightAt = (l: Line, x: number) => (l.y * l.run + l.rise * (x - l.x)) / l.run;
const slopes: [number, number][] = [
  [-1, 1],
  [4, 3],
  [2, 1],
  [-1, 2],
  [-3, 1],
  [2, 3],
  [5, 2],
  [-4, 1],
  [1, 3],
  [-3, 2],
  [3, 1],
  [-2, 5],
  [3, 4],
  [-5, 3],
];
const anchors: [number, number][] = [
  [-6, -3],
  [-2, 5],
  [3, -4],
  [4, 1],
  [-1, 6],
  [-5, -1],
  [5, -2],
  [-3, 4],
  [2, 3],
  [1, -5],
  [-4, 2],
];
/** A line through the origin also passes through (−x, −y), so an error in the signs gives the same line. */
const lines = spread(
  pairs(slopes, anchors)
    .map(([[rise, run], [x, y]]): Line => ({ x, y, rise, run }))
    .filter((l) => heightAt(l, 0) !== 0),
);
const slopeText = (l: Line) => (l.run === 1 ? num(l.rise) : `${num(l.rise)}/${l.run}`);
const pointSlope = (x: number, y: number, rise: number, run: number) => {
  const size =
    run === 1 ? (Math.abs(rise) === 1 ? "" : `${Math.abs(rise)}`) : `(${Math.abs(rise)}/${run})`;
  const inside = lin(1, "x", -x);
  return `${lin(1, "y", -y)} = ${rise < 0 ? "−" : ""}${size}${size || rise < 0 ? `(${inside})` : inside}`;
};
/** The part of a line in the window from −8 to 8 on both axes. */
const inWindow = (l: Line): [number, number][] => {
  const ends = [-8, 8].map((y) => l.x + ((y - l.y) * l.run) / l.rise).sort((a, b) => a - b);
  return [Math.max(-8, ends[0]), Math.min(8, ends[1])].map((x) => [
    round(x, 5),
    round(heightAt(l, x), 5),
  ]);
};
const onLine = (l: Line) => `${pt(l.x, l.y)} and ${pt(l.x + l.run, l.y + l.rise)}`;
/** The correct line (0) and lines with common errors. */
const drawn = (l: Line, error: number): Line =>
  [
    l,
    { ...l, rise: -l.rise },
    { ...l, x: -l.x, y: -l.y },
    { ...l, rise: l.rise < 0 ? -l.run : l.run, run: Math.abs(l.rise) },
  ][error];
const STYLES = ["The solid line", "The dashed line", "Neither line"];
/** Lines for which each wrong graph is a different line. */
const graphLines = lines.filter(
  (l) => Math.abs(l.rise) !== l.run && Math.abs(l.x) + Math.abs(l.y) < 8,
);
const graphFromPoint = rotate(
  (i) => {
    const l = at(lines, i);
    const [right, left] = [l.x + l.run * (1 + (i % 3)), l.x - l.run * (1 + ((i + 1) % 2))];
    return q(
      `A line passes through ${pt(l.x, l.y)} with slope ${slopeText(l)}. Write its equation in point-slope form. Then use the slope to find two more points for the graph.`,
      [
        choice(
          "Equation in point-slope form",
          pointSlope(l.x, l.y, l.rise, l.run),
          pointSlope(-l.x, -l.y, l.rise, l.run),
          pointSlope(l.x, l.y, -l.rise, l.run),
          pointSlope(-l.x, l.y, l.rise, l.run),
        ),
        [`y-coordinate of the point on the line with x = ${num(right)}`, heightAt(l, right)],
        [`y-coordinate of the point on the line with x = ${num(left)}`, heightAt(l, left)],
      ],
      "Use y − y₁ = m(x − x₁). To graph, start at the given point. The numerator of the slope is the vertical change. The denominator is the horizontal change.",
    );
  },
  (i) => {
    const l = at(lines, i + 40);
    const [right, left] = [l.x + l.run * (1 + ((i + 1) % 3)), l.x - l.run * (1 + (i % 2))];
    return q(
      `Graph the line ${pointSlope(l.x, l.y, l.rise, l.run)}. First read one point directly from the equation. Then use the slope to find two more points.`,
      [
        ["Point from the equation: x-coordinate", l.x],
        ["Point from the equation: y-coordinate", l.y],
        [`y-coordinate of the point on the line with x = ${num(right)}`, heightAt(l, right)],
        [`y-coordinate of the point on the line with x = ${num(left)}`, heightAt(l, left)],
      ],
      "Compare the equation with y − y₁ = m(x − x₁). Check the sign of each coordinate. Then move from this point with the vertical change and the horizontal change.",
    );
  },
  (i) => {
    const l = at(graphLines, i + 9);
    const wrong = 1 + (Math.floor(i / 3) % 3);
    const [solid, dashed] = [
      [0, wrong],
      [wrong, 0],
      [wrong, 1 + (wrong % 3)],
    ][i % 3].map((error) => drawn(l, error));
    const far = l.x + 2 * l.run * (l.x > 0 ? -1 : 1);
    return q(
      `A line ${i % 2 ? `has the equation ${pointSlope(l.x, l.y, l.rise, l.run)}` : `passes through ${pt(l.x, l.y)} with slope ${slopeText(l)}`}. Draw this line on paper. Then compare your graph with the two lines in the figure.`,
      [
        [`y-coordinate of the point on your line with x = ${num(l.x + l.run)}`, l.y + l.rise],
        [`y-coordinate of the point on your line with x = ${num(far)}`, heightAt(l, far)],
        oneOf("Which line in the figure is your line?", STYLES[i % 3], STYLES),
      ],
      "Start at the known point. Use the slope to find the next point. A line in the figure is correct only if it passes through both points.",
      {
        kind: "curve",
        points: inWindow(solid),
        comparison: inWindow(dashed),
        description: `Coordinate plane with two lines. The solid line passes through ${onLine(solid)}. The dashed line passes through ${onLine(dashed)}.`,
      },
    );
  },
);

// ---------- 133: correlation and causation ----------

const WHY = {
  third: "One other factor can change both quantities",
  reverse: "The second quantity can cause the first quantity",
  chance: "The two quantities can match by coincidence",
};
/** Report, claim, one true and three other statements, one explanation and three other facts, kind. */
const causeRows: [string, string, string[], string[], keyof typeof WHY][] = [
  [
    "A beach town records data each month. In months with more ice cream sales, more people have sunburn.",
    "Ice cream causes sunburn.",
    [
      "Sunburn is more common in months with more ice cream sales.",
      "Ice cream sales make sunburn more common.",
      "If the shops sell less ice cream, fewer people will have sunburn.",
      "Sunburn is less common in months with more ice cream sales.",
    ],
    [
      "On sunny days, people buy more ice cream and stay longer in the sun.",
      "Sunscreen helps to prevent sunburn.",
      "Many people prefer chocolate ice cream.",
      "The shops sell ice cream in every month.",
    ],
    "third",
  ],
  [
    "A survey finds that homes with more mouse traps have more mice.",
    "Mouse traps bring mice into homes.",
    [
      "Homes with more traps tend to have more mice.",
      "Each new trap brings more mice into a home.",
      "If a family removes its traps, it will have fewer mice.",
      "Homes with more traps tend to have fewer mice.",
    ],
    [
      "People buy more traps after they see mice in the home.",
      "Some traps are made of wood and some are made of plastic.",
      "Mice can enter a home through small holes.",
      "The survey includes homes in many towns.",
    ],
    "reverse",
  ],
  [
    "For five years, a town records the number of new films and the number of beehives. In years with more new films, the town has more beehives.",
    "New films cause people to keep bees.",
    [
      "In these five years, the number of beehives was higher when there were more new films.",
      "New films increased the number of beehives.",
      "If studios make more films next year, the town will have more beehives.",
      "In these five years, the number of beehives was lower when there were more new films.",
    ],
    [
      "A person compared the films with thousands of lists and reported only the best match.",
      "Bees make honey from the nectar of flowers.",
      "Some of the new films are longer than two hours.",
      "The town counts its beehives each spring.",
    ],
    "chance",
  ],
  [
    "In a primary school, children with larger shoes read more difficult books.",
    "Large feet make children better readers.",
    [
      "Children with larger shoes tend to read more difficult books.",
      "Larger feet improve the reading of a child.",
      "If a child gets larger shoes, the child will read better.",
      "Children with larger shoes tend to read easier books.",
    ],
    [
      "Older children have larger feet and more years of reading lessons.",
      "Some children read on a tablet.",
      "Shoes are sold in many colors.",
      "The school library has books for each level.",
    ],
    "third",
  ],
  [
    "A clinic finds that people who use a walking stick have more knee pain than other people.",
    "Walking sticks cause knee pain.",
    [
      "Knee pain is more common among people who use a walking stick.",
      "Walking sticks increase knee pain.",
      "If people stop using walking sticks, they will have less knee pain.",
      "Knee pain is less common among people who use a walking stick.",
    ],
    [
      "Most of these people started to use a stick because their knees hurt.",
      "Some walking sticks are made of metal.",
      "The clinic also treats back pain.",
      "The clinic asked each person the same questions.",
    ],
    "reverse",
  ],
  [
    "A café sells hot soup near a lake. On days with more soup sales, fewer people swim in the lake.",
    "Hot soup stops people from swimming.",
    [
      "Fewer people tend to swim on days with more soup sales.",
      "Soup sales reduce the number of swimmers.",
      "If the café stops its soup sales, more people will swim.",
      "More people tend to swim on days with more soup sales.",
    ],
    [
      "On cold days, more people want soup and fewer people want to swim.",
      "The café sells three kinds of soup.",
      "Some people swim to stay healthy.",
      "The café is open on each day of the week.",
    ],
    "third",
  ],
  [
    "A website compares two numbers for six years. In years when the winning word of a spelling contest was longer, fewer people had spider bites.",
    "Long words prevent spider bites.",
    [
      "In these six years, spider bites were fewer when the winning word was longer.",
      "Longer winning words reduced the number of spider bites.",
      "If the next winning word is long, fewer people will have spider bites.",
      "In these six years, spider bites were more frequent when the winning word was longer.",
    ],
    [
      "The website searched a very large number of pairs of lists until it found two that match.",
      "Most spiders do not bite people.",
      "Students prepare for the contest for many months.",
      "The contest takes place once each year.",
    ],
    "chance",
  ],
  [
    "A school finds that students who get more hours of tutoring have lower math grades.",
    "Tutoring lowers math grades.",
    [
      "Students with more hours of tutoring tend to have lower math grades.",
      "Tutoring makes math grades go down.",
      "If a student stops the tutoring, the grade of the student will go up.",
      "Students with more hours of tutoring tend to have higher math grades.",
    ],
    [
      "Teachers give more tutoring to students after the students get low grades.",
      "Some tutors are college students.",
      "The school also teaches science.",
      "The tutoring takes place in the library.",
    ],
    "reverse",
  ],
  [
    "A report on 80 cities finds that cities with more buses have more libraries.",
    "Buses cause cities to build libraries.",
    [
      "Cities with more buses tend to have more libraries.",
      "New buses increase the number of libraries.",
      "If a city buys 50 buses, the city will get more libraries.",
      "Cities with more buses tend to have fewer libraries.",
    ],
    [
      "Cities with more people need more buses and more libraries.",
      "Some buses use electricity.",
      "Many libraries lend films and music.",
      "The report uses the data of one year.",
    ],
    "third",
  ],
  [
    "At a public race, runners with more gray hair are slower.",
    "Gray hair makes people slow.",
    [
      "Runners with more gray hair tend to be slower.",
      "Gray hair reduces the speed of a runner.",
      "If a runner colors the gray hair, the runner will be faster.",
      "Runners with more gray hair tend to be faster.",
    ],
    [
      "As people get older, their hair becomes gray and they run more slowly.",
      "Some runners wear hats.",
      "Good shoes help a runner to run faster.",
      "The race is 10 kilometers long.",
    ],
    "third",
  ],
  [
    "Ladybugs eat aphids, which are small insects. A gardener finds that gardens with more ladybugs have more aphids.",
    "Ladybugs cause aphids to come to a garden.",
    [
      "Gardens with more ladybugs tend to have more aphids.",
      "Ladybugs increase the number of aphids.",
      "If a gardener removes the ladybugs, the garden will have fewer aphids.",
      "Gardens with more ladybugs tend to have fewer aphids.",
    ],
    [
      "Ladybugs move to gardens where there are already many aphids to eat.",
      "Many ladybugs are red with black spots.",
      "Aphids damage the leaves of roses.",
      "The gardener counts the insects in the morning.",
    ],
    "reverse",
  ],
  [
    "A fan writes down the color of her socks for five games. Her team scored more points in the games when she wore green socks.",
    "Her green socks help the team to score.",
    [
      "In these five games, the team scored more points when she wore green socks.",
      "Her green socks increased the number of points.",
      "If she wears green socks to the next game, the team will score more points.",
      "In these five games, the team scored fewer points when she wore green socks.",
    ],
    [
      "The fan tested many colors, and in only five games one color can fit the scores by luck.",
      "The team has green and white shirts.",
      "The fan sits near the front at each game.",
      "The team practices on four days each week.",
    ],
    "chance",
  ],
  [
    "In a hospital, patients who take more kinds of medicine feel more ill.",
    "Medicine makes these patients ill.",
    [
      "Patients who take more kinds of medicine tend to feel more ill.",
      "More kinds of medicine make a patient feel more ill.",
      "If a patient stops all medicine, the patient will feel better.",
      "Patients who take more kinds of medicine tend to feel less ill.",
    ],
    [
      "Doctors give more kinds of medicine to patients who are already more ill.",
      "Some medicine is a liquid and some is a tablet.",
      "Nurses write down the time of each medicine.",
      "The hospital has patients from many towns.",
    ],
    "reverse",
  ],
  [
    "A student compares two lists for seven years. In years with more rainy days in Peru, more people in Norway bought a piano.",
    "Rain in Peru causes piano sales in Norway.",
    [
      "In these seven years, piano sales in Norway were higher when Peru had more rainy days.",
      "Rainy days in Peru increased piano sales in Norway.",
      "If Peru has more rain next year, Norway will buy more pianos.",
      "In these seven years, piano sales in Norway were lower when Peru had more rainy days.",
    ],
    [
      "The student searched hundreds of unrelated lists and showed only the two that match.",
      "A piano is heavier than most tables.",
      "Rain is important for many crops.",
      "Norway and Peru both have mountains.",
    ],
    "chance",
  ],
  [
    "A city finds that streets with more police patrols have more crime.",
    "Police patrols cause crime.",
    [
      "Crime tends to be more frequent on streets with more patrols.",
      "Patrols increase the crime on a street.",
      "If the city stops the patrols, there will be less crime.",
      "Crime tends to be less frequent on streets with more patrols.",
    ],
    [
      "The city sends more patrols to a street after the crime there increases.",
      "Some police officers ride bicycles.",
      "The city has streets with one lane and streets with four lanes.",
      "The city records the patrols on a computer.",
    ],
    "reverse",
  ],
  [
    "In a group of 60 adults, those who drink more coffee sleep fewer hours.",
    "Coffee is the only reason for the short sleep.",
    [
      "In this group, adults who drink more coffee tend to sleep fewer hours.",
      "Coffee reduced the sleep of each adult in the group.",
      "If an adult drinks no coffee, the adult will sleep longer.",
      "In this group, adults who drink more coffee tend to sleep more hours.",
    ],
    [
      "Adults with long workdays drink more coffee at work and have less time to sleep.",
      "Some adults add milk to the coffee.",
      "A cup can hold 250 milliliters.",
      "The adults live in different houses.",
    ],
    "third",
  ],
  [
    "A coin collector writes down the date of a coin and the high temperature of the day. In six days, newer coins came on warmer days.",
    "New coins make the weather warmer.",
    [
      "In these six days, the temperature was higher on days with newer coins.",
      "Newer coins raised the temperature.",
      "If the collector finds a new coin tomorrow, the day will be warm.",
      "In these six days, the temperature was lower on days with newer coins.",
    ],
    [
      "Six days are few, so two unrelated lists can match by luck.",
      "Old coins often contain copper.",
      "The collector keeps the coins in a box.",
      "Most coins show the year when they were made.",
    ],
    "chance",
  ],
  [
    "A survey of towns finds that towns with more dentists sell more bicycles.",
    "Dentists cause people to buy bicycles.",
    [
      "Towns with more dentists tend to sell more bicycles.",
      "New dentists increase the bicycle sales of a town.",
      "If two dentists leave a town, the town will sell fewer bicycles.",
      "Towns with more dentists tend to sell fewer bicycles.",
    ],
    [
      "Towns with more people have more dentists and more bicycle buyers.",
      "Many dentists work four days each week.",
      "Some bicycles have an electric motor.",
      "The survey uses the data of one year.",
    ],
    "third",
  ],
  [
    "A study finds that people who wear glasses all day have weaker eyes without glasses than other people.",
    "Glasses make eyes weak.",
    [
      "People who wear glasses all day tend to have weaker eyes without glasses.",
      "Glasses reduce the strength of the eyes.",
      "If people stop wearing glasses, their eyes will get stronger.",
      "People who wear glasses all day tend to have stronger eyes without glasses.",
    ],
    [
      "Most of these people started to wear glasses because their eyes were already weak.",
      "Glasses can have metal or plastic frames.",
      "Some people wear contact lenses for sport.",
      "The study tested each person in the same room.",
    ],
    "reverse",
  ],
  [
    "For six months, a cook records the number of broken plates and the score of the local hockey team. The team had more points in months with more broken plates.",
    "Broken plates help the hockey team.",
    [
      "In these six months, the team had more points when there were more broken plates.",
      "Broken plates increased the points of the team.",
      "If the cook breaks plates next month, the team will get more points.",
      "In these six months, the team had fewer points when there were more broken plates.",
    ],
    [
      "The cook compared many kitchen records with the scores, and one of them can match by luck.",
      "The team plays its games on ice.",
      "New plates cost four dollars each.",
      "The kitchen opens at ten in the morning.",
    ],
    "chance",
  ],
];
const mixedCauses = spread(causeRows);
/** Groups to compare, claim, outcome, other factor, its two levels, first mean, difference between the levels. */
const groupStudies: [string, string, string, string, string, string, string, number][] = [
  [
    "children with large shoes",
    "children with small shoes",
    "Large shoes improve reading",
    "reading score",
    "age",
    "children of age 7",
    "children of age 11",
    41,
  ],
  [
    "students who eat breakfast",
    "students who do not eat breakfast",
    "Breakfast raises test scores",
    "test score",
    "sleep time",
    "students who sleep less than 7 hours",
    "students who sleep 7 hours or more",
    58,
  ],
  [
    "students who take music lessons",
    "students who take no music lessons",
    "Music lessons raise math scores",
    "math score",
    "study time",
    "students who study less than 3 hours a week",
    "students who study 3 hours or more a week",
    55,
  ],
  [
    "adults who own a dog",
    "adults who own no dog",
    "A dog makes adults walk faster",
    "walking speed score",
    "age",
    "adults who are 60 or older",
    "adults who are less than 60",
    46,
  ],
  [
    "workers who use a paper calendar",
    "workers who use no paper calendar",
    "Paper calendars raise sales",
    "sales score",
    "experience",
    "workers with less than 5 years of experience",
    "workers with 5 or more years of experience",
    38,
  ],
];
const groupNumbers: [number, number][] = spread(
  pairs([15, 20, 25, 30], [0, 3, -4]).filter(([gap, d]) => gap > 15 || d === 0 || d === 3),
);
/** Action, outcome that rises, other factor that people bring, unit of the outcome. */
const trials: [string, string, string, string][] = [
  ["a daily walk", "memory score", "health", "points"],
  ["a new vocabulary app", "vocabulary score", "interest in reading", "points"],
  ["a stretching program", "jump height", "earlier training", "centimeters"],
  ["a quiet study room", "quiz score", "study time", "points"],
  ["a new plant food", "growth of tomato plants", "amount of sunlight", "centimeters"],
  ["a breathing exercise", "sleep time", "stress level", "minutes"],
  ["a typing course", "typing speed", "computer use at home", "words per minute"],
];
const GROUPS = [
  "The researcher used a random method to form the groups",
  "Each group existed before the study or formed by choice",
  "There were no groups. The researcher only measured two quantities",
];
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const correlationCausation = rotate(
  (i) => {
    const [report, claim, statements, facts, why] = at(mixedCauses, i);
    return q(
      `${report} A person claims: “${claim}” The report shows only a relationship. It does not prove a cause. Find another possible explanation. The report cannot show if that explanation is the true one.`,
      [
        choice("Statement that the report supports", statements[0], ...statements.slice(1)),
        choice(
          "Statement that, if it is true, can explain the pattern without the claim",
          facts[0],
          ...facts.slice(1),
        ),
        oneOf("Type of this possible explanation", WHY[why], Object.values(WHY)),
      ],
      "First state only what the data show. Then ask what else can produce the same pattern. Do not assume that the first quantity causes the second.",
    );
  },
  (i) => {
    const [yes, no, claim, outcome, factor, lowLevel, highLevel, base] = at(groupStudies, i);
    const [gap, d] = at(groupNumbers, i);
    const low = base + (i % 4);
    const high = low + gap;
    // In each second study, the two groups are equal in the other factor. It then explains nothing.
    const equal = i % 2 === 1;
    const [share, extra] = equal ? [0.5, [6, 9, 4, 8, 12, 7, 5][i % 7]] : [0.8, d];
    const mean = (share: number, extra: number) => round(low + share * gap + extra, 4);
    const all = `In groups with equal ${factor}, `;
    const results = [
      `${all}the difference disappears`,
      `${all}a smaller difference remains`,
      `${all}the difference has the opposite direction`,
      `${all}the difference stays the same`,
    ];
    const why = [
      `Not proved. The two groups also differ in ${factor}`,
      `Not proved. ${capital(factor)} explains none of the difference, but another factor can`,
      "Proved. The difference for all people is large",
      `Proved. The groups with equal ${factor} also have a difference`,
    ];
    return q(
      `A survey finds these means for the ${outcome}. All ${yes}: ${mean(share, extra)}. All ${no}: ${mean(1 - share, 0)}. Only ${lowLevel}: ${low + extra} for the first group and ${low} for the second group. Only ${highLevel}: ${high + extra} and ${high}. A person claims: “${claim}.” Calculate each difference as first group − second group.`,
      [
        ["Difference for all people in the survey", round((2 * share - 1) * gap + extra, 4)],
        [`Difference for only ${lowLevel}`, extra],
        oneOf(
          "What happens when you compare people who are more similar?",
          results[equal ? 3 : d === 0 ? 0 : d > 0 ? 1 : 2],
          results,
        ),
        oneOf("Conclusion about the claim", why[equal ? 1 : 0], why),
      ],
      `Compare the two groups first for all people. Then compare only people with a similar ${factor}. If the difference changes, this factor explains a part of it. A survey does not control all other factors.`,
    );
  },
  (i) => {
    const [action, outcome, factor, unit] = at(trials, i);
    const kind = [0, 1, 0, 2][i % 4];
    const n = [80, 120, 60, 200, 150][i % 5];
    const [a, b] = [46 + ((i * 5) % 17), 34 + ((i * 3) % 11)];
    const r = [0.72, 0.85, 0.64, 0.91, 0.78][i % 5];
    const plant = unit === "centimeters" && outcome.startsWith("growth");
    const subject = plant ? "plants" : "people";
    const text = [
      `A computer divides ${n} ${subject} into two groups at random. Only the first group ${plant ? "gets" : "has"} ${action}. All other conditions are the same.`,
      plant
        ? `A researcher finds ${n} plants in gardens. In some gardens, the owners already use ${action}.`
        : `A researcher finds ${n} people. Some of them already chose ${action}. The others chose not to have it.`,
      `A researcher asks ${n} ${plant ? "gardeners how much of" : "people how often they have"} ${action}${plant ? " they use" : ""}. The correlation coefficient with the ${outcome} is r = ${r}.`,
    ][kind];
    const data =
      kind === 2
        ? ""
        : ` The mean ${outcome} is ${a} ${unit} with ${action} and ${b} ${unit} without it. This difference is too large to be a likely result of chance.`;
    const conclusions = [
      `The study gives good evidence that ${action} increases the ${outcome}`,
      `The two are related, but the study does not show the cause`,
      `The study shows that ${action} has no relation to the ${outcome}`,
      `The study proves that a high ${outcome} causes ${action}`,
    ];
    return q(
      `${text}${data} Decide what the study shows about ${action} and the ${outcome}.`,
      [
        ...(kind === 2 ? [] : [[`Difference between the two means (${unit})`, a - b] as Field]),
        oneOf("How did the study make its groups?", GROUPS[kind], GROUPS),
        oneOf(
          "Strongest conclusion that the study supports",
          conclusions[kind ? 1 : 0],
          conclusions,
        ),
        choice(
          `Role of another factor, such as ${factor}`,
          kind
            ? "It can change both quantities, because the study did not control it"
            : "Random groups make it similar in both groups",
          kind
            ? "Random groups make it similar in both groups"
            : "It can change both quantities, because the study did not control it",
          "It is not important, because the study has numbers",
        ),
      ],
      "Ask who decided which person or plant is in each group. A random method makes the groups similar in all other factors. Without it, another factor can explain the pattern.",
    );
  },
);

// ---------- 134: lurking variables ----------

/** Relationship, two quantities, common cause, its two effects, factors for one quantity only, unrelated factor. */
type Lurking = [string, string, string, string, number, number, string, string, string];
const lurking: Lurking[] = [
  [
    "Cities with more schools also have more restaurants.",
    "number of schools",
    "number of restaurants",
    "The number of people in the city",
    1,
    1,
    "The number of students that one school can hold",
    "The number of tourists who visit the city",
    "The height of the city above sea level",
  ],
  [
    "In weeks when a town uses more heating fuel, fewer people ride bicycles.",
    "use of heating fuel",
    "number of bicycle riders",
    "The outdoor temperature",
    -1,
    1,
    "The number of air leaks in the houses",
    "The number of bicycle lanes in the town",
    "The number of letters in the name of the town",
  ],
  [
    "In a primary school, children with larger shoes read more difficult books.",
    "shoe size",
    "difficulty of the books",
    "The age of the child",
    1,
    1,
    "The thickness of the child's socks",
    "The number of books in the child's home",
    "The house number of the child's home",
  ],
  [
    "Fires with more fire trucks at the scene have a higher cost of damage.",
    "number of fire trucks at the scene",
    "cost of the damage",
    "The size of the fire",
    1,
    1,
    "The number of firefighters that fit in one truck",
    "The price of the furniture in the building",
    "The house number of the building",
  ],
  [
    "On days when shops sell more umbrellas, fewer people sit at outdoor cafés.",
    "number of umbrellas sold",
    "number of people at outdoor cafés",
    "The amount of rain",
    1,
    -1,
    "The number of shops that have umbrellas",
    "The number of outdoor tables",
    "The number of pages in the town newspaper",
  ],
  [
    "Houses with more bathrooms need more paint for the outside walls.",
    "number of bathrooms",
    "amount of paint",
    "The size of the house",
    1,
    1,
    "The number of bedrooms with a private bathroom",
    "The number of coats of paint on the walls",
    "The number of books in the house",
  ],
  [
    "In months when a beach town sells more ice cream, more people have sunburn.",
    "ice cream sales",
    "number of people with sunburn",
    "The number of hours of sunshine",
    1,
    1,
    "The number of ice cream flavors",
    "The use of sunscreen",
    "The number of letters in the name of the month",
  ],
  [
    "On days when a store sells more hot chocolate, it sells fewer electric fans.",
    "sales of hot chocolate",
    "sales of electric fans",
    "The outdoor temperature",
    -1,
    1,
    "The price of hot chocolate",
    "The number of fan models in the store",
    "The height of the ceiling in the store",
  ],
  [
    "Adults with more gray hair need more time to finish a race.",
    "amount of gray hair",
    "race time",
    "The age of the adult",
    1,
    1,
    "The use of hair color",
    "The number of hills on the running route",
    "The number of letters in the adult's name",
  ],
  [
    "On days with more soup sales at a lake café, fewer people swim in the lake.",
    "soup sales",
    "number of swimmers",
    "The outdoor temperature",
    -1,
    1,
    "The number of soups on the menu",
    "The price of a ticket to swim",
    "The number of pages in the café's phone book",
  ],
  [
    "At times when more streetlights are on, more bats fly in a park.",
    "number of streetlights that are on",
    "number of bats that fly",
    "The amount of daylight",
    -1,
    -1,
    "The number of streetlights with a broken wire",
    "The number of trees where bats live",
    "The number of letters in the name of the park",
  ],
  [
    "Schools with more teachers have more sports teams.",
    "number of teachers",
    "number of sports teams",
    "The number of students in the school",
    1,
    1,
    "The number of students in each class",
    "The number of sports fields",
    "The number of the street where the school is",
  ],
  [
    "In months when a town buys more swimsuits, it uses more electricity for air conditioning.",
    "swimsuit sales",
    "electricity for air conditioning",
    "The outdoor temperature",
    1,
    1,
    "The price of a swimsuit",
    "The number of homes with air conditioning",
    "The number of letters in the name of the month",
  ],
  [
    "In months when a store sells more sandals, it sells fewer snow boots.",
    "sandal sales",
    "snow boot sales",
    "The outdoor temperature",
    1,
    -1,
    "The number of sandal styles in the store",
    "The price of snow boots",
    "The height of the ceiling in the store",
  ],
  [
    "Families that own more cars also take longer vacations.",
    "number of cars",
    "length of the vacation",
    "The income of the family",
    1,
    1,
    "The number of family members who can drive",
    "The number of vacation days from work",
    "The number of letters in the family name",
  ],
  [
    "Corn fields with taller corn also have more weeds.",
    "height of the corn",
    "number of weeds",
    "The amount of rain",
    1,
    1,
    "The natural height of the type of corn",
    "The use of weed killer that does not harm corn",
    "The distance from the field to the farmer's bank",
  ],
  [
    "Cars with more scratches have more engine problems.",
    "number of scratches",
    "number of engine problems",
    "The age of the car",
    1,
    1,
    "The number of small stones on the roads",
    "The time between oil changes",
    "The last digit of the license plate",
  ],
  [
    "On days when more boats are on a lake, hikers near the lake drink more water.",
    "number of boats",
    "amount of water that hikers drink",
    "The outdoor temperature",
    1,
    1,
    "The number of boats for rent",
    "The length of the hiking trail",
    "The number of letters in the name of the lake",
  ],
  [
    "Packages that cost more to send also need more time to go from the door to the truck.",
    "cost to send the package",
    "time from the door to the truck",
    "The mass of the package",
    1,
    1,
    "The distance to the delivery address",
    "The distance from the door to the truck",
    "The number of letters in the sender's name",
  ],
  [
    "In autumn weeks when more leaves are on the ground, people see fewer mosquitoes.",
    "number of leaves on the ground",
    "number of mosquitoes",
    "The outdoor temperature",
    -1,
    1,
    "The number of trees on the street",
    "The number of ponds in the town",
    "The number of the house on the corner",
  ],
];
const mixedLurking = spread(lurking);
const DIRECTIONS = ["Increases", "Decreases", "Does not change"];
const ROLES = [
  "It changes both quantities",
  "It changes only the first quantity",
  "It changes only the second quantity",
  "It changes neither quantity",
];
/** Rows, first quantity, second quantity, signs of the changes, two factors, and sizes of the first row and the steps. */
const factorTables: [
  string,
  string,
  string,
  number,
  number,
  [string, number, number],
  [string, number, number],
][] = [
  [
    "days",
    "ice creams sold",
    "people with sunburn",
    1,
    1,
    ["temperature (°C)", 18, 3],
    ["hours of sunshine", 3, 2],
  ],
  ["towns", "schools", "restaurants", 1, 1, ["people (thousands)", 15, 12], ["area (km²)", 20, 9]],
  [
    "weeks",
    "liters of heating fuel",
    "bicycle trips",
    -1,
    1,
    ["temperature (°C)", 2, 4],
    ["rain (mm)", 3, 6],
  ],
  [
    "children",
    "seconds to run 100 m",
    "pages read each week",
    -1,
    1,
    ["age (years)", 6, 2],
    ["hours each week in a sports and reading club", 0, 1],
  ],
  [
    "stores",
    "parking spaces",
    "shopping carts",
    1,
    1,
    ["floor area (hundreds of m²)", 10, 6],
    ["customers each week (hundreds)", 14, 5],
  ],
];
const ORDERS = [
  [2, 0, 3, 1],
  [1, 3, 0, 2],
  [3, 1, 2, 0],
  [0, 2, 1, 3],
];
/** Whether the lurking variable gets larger (1) or smaller (0), so that both answers are equally frequent. */
const LARGER = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0];
const lurkingVariables = rotate(
  (i) => {
    const [text, first, second, cause, up1, up2, only1, only2, none] = at(mixedLurking, i);
    const turn = LARGER[i % 20] ? 1 : -1;
    const effect = (s: number) => DIRECTIONS[s * turn > 0 ? 0 : 1];
    return q(
      `${text} The first quantity does not cause the second. Identify the lurking variable. Then decide what happens to each quantity when the lurking variable gets ${turn > 0 ? "larger" : "smaller"}.`,
      [
        choice("Lurking variable that best explains the relationship", cause, only1, only2, none),
        oneOf(`Change in the first quantity (${first})`, effect(up1), DIRECTIONS),
        oneOf(`Change in the second quantity (${second})`, effect(up2), DIRECTIONS),
      ],
      "A lurking variable must change both quantities. Test each factor against the first quantity. Then test it against the second quantity.",
    );
  },
  (i) => {
    const [text, first, second, cause, , , only1, only2, none] = at(mixedLurking, i + 7);
    const factors = [cause, only1, only2, none];
    const skip = [3, 1, 0, 2][i % 4];
    const used = [0, 1, 2, 3].filter((k) => k !== skip);
    const order = [0, 1, 2].map((k) => used[(k + i) % 3]);
    return q(
      `${text} The first quantity is the ${first}. The second quantity is the ${second}. Decide how each factor directly affects the two quantities. Only a factor that changes both can be a lurking variable for this relationship.`,
      order.map((k) => oneOf(factors[k], ROLES[k], ROLES)),
      "For each factor, imagine that only this factor gets larger. Ask if the first quantity changes. Then ask if the second quantity changes.",
    );
  },
  (i) => {
    const [rows, first, second, s1, s2, ...factors] = at(factorTables, i);
    const correct = (i + Math.floor(i / 5)) % 2;
    const order = at(ORDERS, i + Math.floor(i / 4));
    const other = [
      [1, 3, 0, 2],
      [2, 0, 3, 1],
    ][Math.floor(i / 3) % 2];
    const rank = (factor: number, k: number) => (factor === correct ? k : other[k]);
    const value = (factor: number, k: number) =>
      factors[factor][1] + factors[factor][2] * rank(factor, k);
    const wave = (start: number, step: number, s: number, k: number) =>
      start + step * (s > 0 ? k : 3 - k) + [0, 1, -1, 2][k];
    const [a, b] = [12 + ((i * 7) % 11), 20 + ((i * 5) % 13)];
    const [stepA, stepB] = [5 + (i % 4), 7 + ((i * 3) % 5)];
    const x = (k: number) => wave(a, stepA, s1, k);
    const y = (k: number) => wave(b, stepB, s2, k);
    const names = factors.map(([name]) => capital(name));
    const table = order
      .map(
        (k, row) =>
          `${row + 1}) ${names[0]} ${value(0, k)}, ${names[1]} ${value(1, k)}, ${first} ${x(k)}, ${second} ${y(k)}.`,
      )
      .join(" ");
    return q(
      `The data are for four ${rows}. ${table} One factor can be the common cause of the change in ${first} and in ${second}. Put the ${rows} in order for each factor and look for a constant direction. Then compare the row with the smallest value of this factor to the row with its largest value. Give a decrease as a negative number.`,
      [
        choice(
          "Factor that can be the common cause",
          names[correct],
          names[1 - correct],
          "Both factors",
          "Neither factor",
        ),
        [`Change in ${first}`, x(3) - x(0)],
        [`Change in ${second}`, y(3) - y(0)],
      ],
      "Write the rows again from the smallest to the largest value of one factor. A common cause gives a pattern for both quantities. Then repeat with the other factor.",
    );
  },
);

// ---------- 141: samples and populations ----------

const SUPPORT = [
  "Yes. The sample is random, large enough and from the correct population",
  "No. The sample is not random, so some members have a better chance to be in it",
  "No. The sample is random, but it is from a different population",
  "No. The sample is random and from the correct population, but it is too small",
];
/** Population, its size, another population, a sample that is not random, quantity to predict, two paired quantities. */
const populations: [string, number, string, string, string, string, string][] = [
  [
    "students at Lincoln High School",
    1800,
    "students at Hill College",
    "Lincoln students who wait at the school bus stop",
    "mean time to get to school",
    "hours of study",
    "test score",
  ],
  [
    "adults in the city of Weston",
    90000,
    "adults in the village of Alta",
    "adults who leave a gym in Weston",
    "percent who want a new sports center",
    "hours of exercise",
    "resting heart rate",
  ],
  [
    "light bulbs from factory A",
    50000,
    "light bulbs from factory B",
    "light bulbs from the first box of factory A on Monday",
    "percent that do not work",
    "mass of the bulb",
    "hours until the bulb fails",
  ],
  [
    "apple trees on River Farm",
    4000,
    "apple trees on North Farm",
    "apple trees near the road on River Farm",
    "mean number of apples on a tree",
    "height of the tree",
    "number of apples",
  ],
  [
    "customers of the Miami store",
    7000,
    "customers of the Boston store",
    "customers who fill in a card at the Miami store",
    "percent who want longer hours",
    "number of visits",
    "money spent",
  ],
  [
    "fish in Clear Lake",
    9000,
    "fish in Moon Lake",
    "large fish from a contest at Clear Lake",
    "mean length",
    "length of the fish",
    "mass of the fish",
  ],
  [
    "families in the Oak school district",
    12000,
    "families in the Pine school district",
    "families at a dog park in the Oak school district",
    "percent who have a dog",
    "number of children",
    "cost of food each week",
  ],
  [
    "athletes in the East League",
    2000,
    "athletes in the West League",
    "East League athletes who ask for a test",
    "mean jump height",
    "leg length",
    "jump height",
  ],
  [
    "books in the city library",
    30000,
    "books in the city bookstore",
    "library books that readers returned today",
    "mean number of pages",
    "number of pages",
    "mass of the book",
  ],
  [
    "nurses in the state",
    25000,
    "teachers in the state",
    "nurses who answer a post on a website",
    "mean hours of sleep",
    "years of work",
    "salary",
  ],
  [
    "cars in the city",
    60000,
    "trucks in the city",
    "cars at a repair shop in the city",
    "mean age",
    "age of the car",
    "price of the car",
  ],
];
const sampleText = (p: (typeof populations)[number], kind: number, n: number) =>
  [
    `${n} ${p[0]}, selected at random`,
    `${n * 2} ${p[3]}`,
    `${n} ${p[2]}, selected at random`,
    `${3 + (n % 4)} ${p[0]}, selected at random`,
  ][kind];
const sampleSize = (i: number) => [200, 250, 341, 422, 303][i % 5];
const plans = (
  p: (typeof populations)[number],
  n: number,
  i: number,
): [string, string, string, string] => [
  `${n * [1, 4, 2][i % 3]} ${p[0]}, selected at random`,
  `${n * [4, 2, 1][i % 3]} ${p[3]}`,
  `${n * [2, 1, 4][i % 3]} ${p[2]}, selected at random`,
  `5 ${p[0]}, selected at random`,
];
const samplesAndPopulations = rotate(
  (i) => {
    const p = at(populations, i);
    const kind = (i + Math.floor(i / 4)) % 4;
    const n = sampleSize(i);
    return q(
      `A researcher wants to predict the ${p[4]} for all ${p[1]} ${p[0]}. The sample contains ${sampleText(p, kind, n)}. The researcher collects data from the full sample. Decide if the sample supports the prediction. Then select the best plan for the next study.`,
      [
        oneOf("Does the sample support the prediction?", SUPPORT[kind], SUPPORT),
        choice("Best plan for the next study", ...plans(p, 150 + 10 * (i % 7), i)),
      ],
      "Ask three questions. Is the selection random? Is each member of the sample from the population of the prediction? Is the sample large enough?",
    );
  },
  (i) => {
    const p = at(populations, i + 4);
    const n = sampleSize(i + 1);
    const start = i % 4;
    const kinds = [0, 1, 2].map((k) => (start + k * (i % 8 < 4 ? 1 : 3)) % 4);
    return q(
      `Three researchers want to predict the ${p[4]} for all ${p[1]} ${p[0]}. Sample A: ${sampleText(p, kinds[0], n)}. Sample B: ${sampleText(p, kinds[1], n + 50)}. Sample C: ${sampleText(p, kinds[2], n + 25)}. Decide if each sample supports the prediction.`,
      kinds.map((kind, k) =>
        oneOf(`Does sample ${"ABC"[k]} support the prediction?`, SUPPORT[kind], SUPPORT),
      ),
      "Check each sample for a random selection, for the correct population and for its size. A large sample does not correct a selection that is not random.",
    );
  },
  (i) => {
    const p = at(populations, i + 8);
    const kind = [0, 2, 1, 3, 2][i % 5];
    const n = sampleSize(i + 2);
    const all = (s: string) => `All ${s}`;
    const none = "No population. The sample is not sufficient for a prediction";
    return q(
      `A researcher measures two quantities: ${p[5]} (x) and ${p[6]} (y). The data are from ${sampleText(p, kind, n)}. The researcher finds the line of best fit. The researcher wants to use the line to predict y for the other ${p[0]}, from x-values in the range of the data. Decide if the data support this use.`,
      [
        oneOf(`Does the sample support predictions for the other ${p[0]}?`, SUPPORT[kind], SUPPORT),
        oneOf(
          "For which population does this sample support predictions?",
          kind === 0 ? all(p[0]) : kind === 2 ? all(p[2]) : none,
          [all(p[0]), all(p[2]), none, "Every population, because the sample contains data"],
        ),
      ],
      "A line of best fit describes the sample. To use it for other members, the sample must represent their population. Check the selection, the population and the size.",
    );
  },
);

// ---------- 190, 194 and 196: compound inequalities ----------

type Sign = "<" | "≤" | ">" | "≥";
type Simple = { text: string; sign: Sign; k: number };
const FLIP: Record<Sign, Sign> = { "<": ">", "≤": "≥", ">": "<", "≥": "≤" };
const holds = ({ sign, k }: Simple, x: number) =>
  sign === "<" ? x < k : sign === "≤" ? x <= k : sign === ">" ? x > k : x >= k;
/** A linear inequality with the solution "v sign k". */
const inequality = (v: string, sign: Sign, k: number, i: number): Simple => {
  const a = [2, 3, 5, 4, 7, 6][i % 6];
  const b = [4, -7, 11, -3, 8, -5, 1][i % 7];
  const texts = [
    () => `${lin(a, v, b)} ${sign} ${num(a * k + b)}`,
    () => `${back(b, -a, v)} ${FLIP[sign]} ${num(b - a * k)}`,
    () => `${v}/${a} ${b < 0 ? "−" : "+"} ${Math.abs(b)} ${sign} ${num(k / a + b)}`,
    () => `${lin(a + 2, v, b)} ${sign} ${lin(a, v, 2 * k + b)}`,
    () => `${lin(1, v, b)} ${sign} ${num(k + b)}`,
  ];
  const style = i % 5 === 2 && !Number.isInteger(k / a) ? 0 : i % 5;
  return { text: texts[style](), sign, k };
};
type Pair = [Simple, Simple];
const LETTERS = ["x", "h", "n", "y", "w", "c", "t", "m"];
const intervals: [number, number][] = spread(
  pairs([-8, -6, -5, -3, -2, 0, 1, 2.5, 4], [3, 4, 5, 7, 8]).map(([low, gap]) => [low, low + gap]),
);
/** Two inequalities. The letters give the direction for the smaller and the larger boundary. */
const compoundPair = (i: number, lowSign: "<" | ">", highSign: "<" | ">"): Pair => {
  const v = at(LETTERS, i);
  const [low, high] = at(intervals, i);
  const [closedLow, closedHigh] = [i % 2 === 0, Math.floor(i / 2) % 2 === 0];
  const close = (s: "<" | ">", closed: boolean): Sign => (closed ? (s === "<" ? "≤" : "≥") : s);
  const pair: Pair = [
    inequality(v, close(lowSign, closedLow), low, i),
    inequality(v, close(highSign, closedHigh), high, i * 3 + 1),
  ];
  return Math.floor(i / 3) % 2 ? [pair[1], pair[0]] : pair;
};
const SETS = [
  "Only the numbers between the two boundaries",
  "Only the numbers below the smaller boundary and the numbers above the larger boundary",
  "All numbers on the left side of one boundary",
  "All numbers on the right side of one boundary",
  "No solution",
  "All real numbers",
];
type Word = "and" | "or";
const member = ([a, b]: Pair, word: Word, x: number) =>
  word === "and" ? holds(a, x) && holds(b, x) : holds(a, x) || holds(b, x);
/** The number of the solution set in SETS. */
const setNumber = (pair: Pair, word: Word) => {
  const [low, high] = [pair[0].k, pair[1].k].sort((a, b) => a - b);
  const [left, middle, right] = [low - 1, (low + high) / 2, high + 1].map((x) =>
    member(pair, word, x),
  );
  if (left) return right ? (middle ? 5 : 1) : 2;
  return right ? 3 : middle ? 0 : 4;
};
const integers = Array.from({ length: 21 }, (_, k) => k - 10);
const solveCompound = (pair: Pair, word: Word) =>
  q(
    `Solve ${pair[0].text} ${word} ${pair[1].text}. First solve each inequality. Then find the solution set of the compound inequality.`,
    [
      ["Boundary number of the first inequality", pair[0].k],
      ["Boundary number of the second inequality", pair[1].k],
      oneOf("Solution set of the compound inequality", SETS[setNumber(pair, word)], SETS),
      [
        "How many integers from −10 to 10 (with −10 and 10) are solutions?",
        integers.filter((x) => member(pair, word, x)).length,
      ],
    ],
    word === "and"
      ? "Solve each inequality. Reverse the symbol if you multiply or divide by a negative number. A solution must make both inequalities true."
      : "Solve each inequality. Reverse the symbol if you multiply or divide by a negative number. A solution must make at least one inequality true.",
  );
const andInequalities = rotate(
  (i) => solveCompound(compoundPair(i, ">", "<"), "and"),
  (i) => solveCompound(compoundPair(i + 12, "<", "<"), "and"),
  (i) => solveCompound(compoundPair(i + 24, ">", "<"), "and"),
  (i) => solveCompound(compoundPair(i + 12, ">", ">"), "and"),
  (i) => solveCompound(compoundPair(i + 5, "<", ">"), "and"),
);
const orInequalities = rotate(
  (i) => solveCompound(compoundPair(i + 3, "<", ">"), "or"),
  (i) => solveCompound(compoundPair(i + 15, ">", ">"), "or"),
  (i) => solveCompound(compoundPair(i + 27, "<", ">"), "or"),
  (i) => solveCompound(compoundPair(i + 15, "<", "<"), "or"),
  (i) => solveCompound(compoundPair(i + 8, ">", "<"), "or"),
);
const SHADED = [
  "Only the part between the two boundaries",
  "Only the part left of the smaller boundary and the part right of the larger boundary",
  "All of the number line on the left side of one boundary",
  "All of the number line on the right side of one boundary",
  "No part of the number line",
  "The whole number line",
];
const MARKS = [
  "An open circle",
  "A closed circle",
  "No circle. The point is inside the shaded part",
  "No circle. The point is outside the shaded part",
];
/** How the graph of the solution set shows the number x. */
const mark = (pair: Pair, word: Word, x: number) => {
  const [left, right] = [member(pair, word, x - 0.01), member(pair, word, x + 0.01)];
  if (left === right) return MARKS[left ? 2 : 3];
  return MARKS[member(pair, word, x) ? 1 : 0];
};
const graphCompound = (pair: Pair, word: Word) =>
  q(
    `Solve ${pair[0].text} ${word} ${pair[1].text}. Draw the graph of the solution set of the compound inequality on a number line. Describe your final graph.`,
    [
      ["Boundary number of the first inequality", pair[0].k],
      ["Boundary number of the second inequality", pair[1].k],
      oneOf("Shaded part of the final graph", SHADED[setNumber(pair, word)], SHADED),
      oneOf(
        "Final graph at the boundary of the first inequality",
        mark(pair, word, pair[0].k),
        MARKS,
      ),
      oneOf(
        "Final graph at the boundary of the second inequality",
        mark(pair, word, pair[1].k),
        MARKS,
      ),
    ],
    `Draw each inequality above the same number line. For “${word}”, keep the numbers that are in ${word === "and" ? "both graphs" : "at least one of the graphs"}. Draw a circle only where the shaded part ends.`,
  );
const compoundGraphs = rotate(
  (i) => graphCompound(compoundPair(i + 17, ">", "<"), "and"),
  (i) => graphCompound(compoundPair(i + 6, "<", ">"), "or"),
  (i) =>
    i % 2
      ? graphCompound(compoundPair(i + 30, "<", "<"), "and")
      : graphCompound(compoundPair(i + 30, ">", ">"), "or"),
  (i) => graphCompound(compoundPair(i + 29, ">", "<"), "and"),
  (i) => graphCompound(compoundPair(i + 18, "<", ">"), "or"),
  (i) =>
    [
      () => graphCompound(compoundPair(i + 9, ">", ">"), "and"),
      () => graphCompound(compoundPair(i + 9, "<", "<"), "or"),
      () => graphCompound(compoundPair(i + 9, "<", ">"), "and"),
      () => graphCompound(compoundPair(i + 9, ">", "<"), "or"),
    ][i % 4](),
);

// ---------- 235: systems from contexts ----------

/** The equation ax + by = c. */
type Equation = [a: number, b: number, c: number];
/** The solution of two equations and three points that are not solutions. */
const crossing = (names: string, [a, b, c]: Equation, [d, e, f]: Equation) => {
  const det = a * e - b * d;
  const [x, y] = [round((c * e - b * f) / det, 6), round((a * f - c * d) / det, 6)];
  // A different point on one of the two lines.
  const move = (p: number, r: number): [number, number] => {
    const scale =
      [1, 10, 100, 1000].find((s) =>
        [p, r].every((n) => Math.abs(n * s - Math.round(n * s)) < 1e-9),
      ) ?? 1;
    const g = gcd(Math.round(p * scale), Math.round(r * scale));
    const [dx, dy] = [Math.round(r * scale) / g, -Math.round(p * scale) / g];
    const way = x + dx > 0 && y + dy > 0 ? 1 : -1;
    return [round(x + way * dx, 6), round(y + way * dy, 6)];
  };
  const wrong = [move(a, b), move(d, e), [y, x], [x + 2, y + 1], [x + 1, y + 3]]
    .filter(([p, r]) => p !== x || r !== y)
    .map(([p, r]) => pt(p, r));
  return choice(
    `Point ${names} where the graphs of the two equations cross`,
    pt(x, y),
    ...[...new Set(wrong)].slice(0, 3),
  );
};
const writeSystem = (text: string, form: string, numbers: [string, number][], point: Field) =>
  q(
    `${text} Write a system of two equations with the form ${form}. Then use your system to test the points. Find the point where the two graphs cross.`,
    [...numbers.map(([name, value]): Field => [name, value]), point],
    "Write one equation for each fact in the text. Check the units of each equation. The graphs cross at the point that makes both equations true.",
  );
const totals = spread(
  [0, 1, 2, 3].flatMap((k) => {
    const n = (...xs: number[]) => xs[k];
    const item =
      (text: string, names: string, form: string, m: number, r: number, x: number, y: number) =>
      () =>
        writeSystem(
          text,
          form,
          [
            ["p", x + y],
            ["m", m],
            ["n", r],
            ["q", m * x + r * y],
          ],
          crossing(names, [1, 1, x + y], [m, r, m * x + r * y]),
        );
    const [a, c, pa, pc] = [n(50, 34, 72, 45), n(40, 56, 48, 80), n(12, 15, 9, 14), n(7, 8, 5, 6)];
    const [d, r] = [n(18, 25, 14, 31), n(16, 12, 22, 9)];
    const [five, ten] = [n(24, 35, 16, 42), n(19, 28, 33, 15)];
    const [small, large] = [n(12, 9, 15, 20), n(8, 11, 6, 7)];
    return [
      item(
        `A theater sells ${a + c} tickets for a total of $${a * pa + c * pc}. An adult ticket costs $${pa} and a child ticket costs $${pc}. Let a be the number of adult tickets and c the number of child tickets.`,
        "(a, c)",
        "a + c = p (tickets) and ma + nc = q (dollars)",
        pa,
        pc,
        a,
        c,
      ),
      item(
        `A jar has ${d + r} coins with a total value of ${money((10 * d + 25 * r) / 100)}. Each coin is a dime (10 cents) or a quarter (25 cents). Let d be the number of dimes and r the number of quarters.`,
        "(d, r)",
        "d + r = p (coins) and md + nr = q (cents)",
        10,
        25,
        d,
        r,
      ),
      item(
        `A cashier has ${five + ten} bills with a total value of $${5 * five + 10 * ten}. Each bill is a five-dollar bill or a ten-dollar bill. Let f be the number of five-dollar bills and t the number of ten-dollar bills.`,
        "(f, t)",
        "f + t = p (bills) and mf + nt = q (dollars)",
        5,
        10,
        five,
        ten,
      ),
      item(
        `A test has ${small + large} questions and a total of ${n(2, 3, 2, 4) * small + n(5, 7, 8, 10) * large} points. Each short question has ${n(2, 3, 2, 4)} points and each long question has ${n(5, 7, 8, 10)} points. Let s be the number of short questions and w the number of long questions.`,
        "(s, w)",
        "s + w = p (questions) and ms + nw = q (points)",
        n(2, 3, 2, 4),
        n(5, 7, 8, 10),
        small,
        large,
      ),
    ];
  }),
);
const times = (m: number) => ["", "", "twice", "3 times", "4 times"][m];
const comparisons = spread(
  [0, 1, 2, 3].flatMap((k) => {
    const n = (...xs: number[]) => xs[k];
    /** x is c more than m times y. */
    const compare = (x: string, y: string, m: number, c: number) =>
      `The number of ${x} is ${Math.abs(c)} ${c > 0 ? "more" : "less"} than ${times(m)}${m > 1 ? " " : ""}the number of ${y}.`;
    const item =
      (
        text: string,
        names: string,
        form: (total: number) => string,
        a: number,
        b: number,
        m: number,
        c: number,
        y: number,
      ) =>
      () => {
        const total = a * (m * y + c) + b * y;
        return writeSystem(
          text.replace("TOTAL", String(total)),
          form(total),
          [
            ["a", a],
            ["b", b],
            ["m", m],
            ["k", c],
          ],
          crossing(names, [a, b, total], [1, -m, c]),
        );
      };
    return [
      item(
        `A round table seats ${n(8, 6, 5, 7)} people and a rectangular table seats ${n(10, 9, 12, 8)} people. All tables together seat exactly TOTAL people. ${compare("round tables", "rectangular tables", n(1, 1, 2, 3), n(2, 3, -1, 4))} Let r be the number of round tables and t the number of rectangular tables.`,
        "(r, t)",
        (t) => `ar + bt = ${t} and r = mt + k`,
        n(8, 6, 5, 7),
        n(10, 9, 12, 8),
        n(1, 1, 2, 3),
        n(2, 3, -1, 4),
        n(7, 8, 5, 4),
      ),
      item(
        `A farm has chickens with 2 legs and cows with 4 legs. The animals have TOTAL legs in total. ${compare("chickens", "cows", n(2, 3, 4, 2), n(-5, 6, -8, 9))} Let c be the number of chickens and w the number of cows.`,
        "(c, w)",
        (t) => `ac + bw = ${t} and c = mw + k`,
        2,
        4,
        n(2, 3, 4, 2),
        n(-5, 6, -8, 9),
        n(20, 12, 9, 16),
      ),
      item(
        `A truck carries small boxes of ${n(4, 6, 3, 5)} kg and large boxes of ${n(9, 14, 11, 12)} kg. The total mass is TOTAL kg. ${compare("small boxes", "large boxes", n(3, 2, 4, 1), n(-7, 5, 10, 13))} Let s be the number of small boxes and g the number of large boxes.`,
        "(s, g)",
        (t) => `as + bg = ${t} and s = mg + k`,
        n(4, 6, 3, 5),
        n(9, 14, 11, 12),
        n(3, 2, 4, 1),
        n(-7, 5, 10, 13),
        n(11, 9, 7, 15),
      ),
      item(
        `A school uses cars with ${n(4, 3, 4, 5)} seats and buses with ${n(30, 24, 36, 42)} seats for a trip. The vehicles have exactly TOTAL seats. ${compare("cars", "buses", n(2, 4, 3, 2), n(1, -3, -2, 5))} Let n be the number of cars and v the number of buses.`,
        "(n, v)",
        (t) => `an + bv = ${t} and n = mv + k`,
        n(4, 3, 4, 5),
        n(30, 24, 36, 42),
        n(2, 4, 3, 2),
        n(1, -3, -2, 5),
        n(3, 4, 5, 6),
      ),
    ];
  }),
);
const equalLines = spread(
  [0, 1, 2, 3].flatMap((k) => {
    const n = (...xs: number[]) => xs[k];
    const item =
      (text: string, who: [string, string], a: number, b: number, c: number, d: number) => () =>
        writeSystem(
          text,
          `y = ax + b (${who[0]}) and y = cx + d (${who[1]})`,
          [
            ["a", a],
            ["b", b],
            ["c", c],
            ["d", d],
          ],
          crossing("(x, y)", [-a, 1, b], [-c, 1, d]),
        );
    return [
      item(
        `Gym A charges $${n(25, 32, 18, 40)} each month and $${n(40, 15, 90, 25)} one time to join. Gym B charges $${n(16, 20, 28, 35)} each month and $${n(85, 99, 30, 60)} one time to join. Let y be the total cost in dollars after x months.`,
        ["gym A", "gym B"],
        n(25, 32, 18, 40),
        n(40, 15, 90, 25),
        n(16, 20, 28, 35),
        n(85, 99, 30, 60),
      ),
      item(
        `Tank A has ${n(120, 200, 95, 150)} liters of water and loses ${n(8, 12, 5, 9)} liters each minute. Tank B has ${n(30, 20, 18, 45)} liters of water and gains ${n(7, 8, 6, 6)} liters each minute. Let y be the volume in liters after x minutes.`,
        ["tank A", "tank B"],
        -n(8, 12, 5, 9),
        n(120, 200, 95, 150),
        n(7, 8, 6, 6),
        n(30, 20, 18, 45),
      ),
      item(
        `Runner A starts at the start line and runs ${n(6, 5, 8, 7)} meters each second. Runner B starts ${n(30, 24, 45, 42)} meters in front of the start line and runs ${n(4, 3, 5, 4)} meters each second. Let y be the distance from the start line in meters after x seconds.`,
        ["runner A", "runner B"],
        n(6, 5, 8, 7),
        0,
        n(4, 3, 5, 4),
        n(30, 24, 45, 42),
      ),
      item(
        `Ana has $${n(60, 135, 80, 210)} and saves $${n(15, 20, 12, 25)} each week. Ben has $${n(180, 260, 176, 390)} and spends $${n(5, 5, 4, 20)} each week. Let y be the money in dollars after x weeks.`,
        ["Ana", "Ben"],
        n(15, 20, 12, 25),
        n(60, 135, 80, 210),
        -n(5, 5, 4, 20),
        n(180, 260, 176, 390),
      ),
    ];
  }),
);
const measures = spread(
  [0, 1, 2, 3].flatMap((k) => {
    const n = (...xs: number[]) => xs[k];
    const [m, c, w] = [n(3, 2, 4, 2), n(-4, 5, -6, 9), n(9, 11, 8, 13)];
    const total = 2 * (m * w + c) + 2 * w;
    const [am, ac] = [n(2, 3, 4, 2), n(-30, 20, -15, 24)];
    const [low, high, x, y] = [
      n(20, 10, 30, 25),
      n(50, 40, 80, 75),
      n(20, 12, 15, 24),
      n(10, 18, 10, 16),
    ];
    const acid = (low * x + high * y) / 100;
    const [b, r, t1, t2] = [n(15, 12, 20, 18), n(3, 4, 5, 2), n(2, 1.5, 3, 4), n(3, 3, 5, 5)];
    const [d1, d2] = [(b + r) * t1, (b - r) * t2];
    return [
      () =>
        writeSystem(
          `The perimeter of a rectangle is ${total} meters. The length is ${Math.abs(c)} meters ${c > 0 ? "more" : "less"} than ${times(m)} the width. Let g be the length and w the width, in meters.`,
          `ag + bw = ${total} and g = mw + k`,
          [
            ["a", 2],
            ["b", 2],
            ["m", m],
            ["k", c],
          ],
          crossing("(g, w)", [2, 2, total], [1, -m, c]),
        ),
      () =>
        writeSystem(
          `Two angles are supplementary. The measure of the first angle is ${Math.abs(ac)}° ${ac > 0 ? "more" : "less"} than ${times(am)} the measure of the second angle. Let x be the measure of the first angle and y the measure of the second angle, in degrees.`,
          "x + y = p and x = my + k",
          [
            ["p", 180],
            ["m", am],
            ["k", ac],
          ],
          crossing("(x, y)", [1, 1, 180], [1, -am, ac]),
        ),
      () =>
        writeSystem(
          `A chemist mixes a ${low}% acid solution with a ${high}% acid solution. The mixture is ${x + y} liters and contains ${acid} liters of acid. Let x be the liters of the ${low}% solution and y the liters of the ${high}% solution. Write each percent as a decimal.`,
          "x + y = p (liters of solution) and mx + ny = r (liters of acid)",
          [
            ["p", x + y],
            ["m", low / 100],
            ["n", high / 100],
            ["r", acid],
          ],
          crossing("(x, y)", [1, 1, x + y], [low / 100, high / 100, acid]),
        ),
      () =>
        writeSystem(
          `A boat goes ${d1} kilometers with the current in ${t1} hours. Then it goes ${d2} kilometers against the current in ${t2} hours. Let b be the speed of the boat in still water and c the speed of the current, in kilometers per hour.`,
          "b + c = p (speed with the current) and mb + nc = r (speed against the current), with m = 1",
          [
            ["p", b + r],
            ["n", -1],
            ["r", b - r],
          ],
          crossing("(b, c)", [1, 1, b + r], [1, -1, b - r]),
        ),
    ];
  }),
);
const systemsFromContexts = rotate(
  ...[totals, comparisons, equalLines, measures].map((list) => (i: number) => at(list, i)()),
);

// ---------- 241: substitution ----------

const solutionPoints: [number, number][] = [
  [3, 1],
  [4, -2],
  [-2, 5],
  [1, -4],
  [-3, -1],
  [2, 6],
  [5, 3],
  [-1, 4],
  [6, -3],
  [-4, 2],
  [0, 5],
  [7, -1],
  [-5, -2],
];
const substitution = (
  first: string,
  second: string,
  keep: string,
  gone: string,
  P: number,
  Q: number,
  x: number,
  y: number,
) =>
  q(
    `Use substitution to solve this system. Equation 1: ${first}. Equation 2: ${second}. Get ${gone} from equation 1. Put this expression in the left side of equation 2. Simplify the left side to P${keep} + Q. Then solve the system. ${FRACTION}`,
    [
      ["P", P + 0],
      ["Q", Q + 0],
      ["x", x],
      ["y", y],
    ],
    `Isolate ${gone} in equation 1 if it is not isolated. Put the full expression in parentheses. Then distribute the coefficient and combine like terms. Find ${gone} last.`,
  );
/** Coefficients (a, b, c, d) for the two equations. */
const coefficients: [number, number, number][] = [
  [2, 3, 4],
  [-3, 5, 2],
  [4, -2, 3],
  [5, 3, -2],
  [-2, 7, 5],
  [3, -4, 6],
  [-4, 2, -3],
  [6, 5, -4],
  [-5, 4, 7],
  [2, -6, 5],
  [3, 8, -3],
  [-6, 3, -2],
];
const bySubstitution = rotate(
  (i) => {
    const [x, y] = at(solutionPoints, i);
    const [a, c, d] = at(coefficients, i);
    const b = y - a * x;
    return substitution(
      `y = ${i % 2 ? back(b, a, "x") : lin(a, "x", b)}`,
      `${two(c, "x", d, "y")} = ${num(c * x + d * y)}`,
      "x",
      "y",
      c + d * a,
      d * b,
      x,
      y,
    );
  },
  (i) => {
    const [x, y] = at(solutionPoints, i + 4);
    const [a, c, d] = at(coefficients, i + 5);
    const b = x + a * y;
    return substitution(
      `${two(1, "x", a, "y")} = ${num(b)}`,
      `${two(c, "x", d, "y")} = ${num(c * x + d * y)}`,
      "y",
      "x",
      d - a * c,
      c * b,
      x,
      y,
    );
  },
  (i) => {
    // The coefficient of the isolated variable is −1.
    const [x, y] = at(solutionPoints, i + 8);
    const [a, c, d] = at(coefficients, i + 2);
    const b = a * x - y;
    return substitution(
      `${two(a, "x", -1, "y")} = ${num(b)}`,
      `${two(c, "x", d, "y")} = ${num(c * x + d * y)}`,
      "x",
      "y",
      c + d * a,
      0 - d * b,
      x,
      y,
    );
  },
  (i) => {
    // The equation has a common factor. The solution can have halves.
    const [half, y] = at(solutionPoints, i + 6);
    const x = half + (i % 2 ? 0.5 : 0);
    const [, c, d] = at(coefficients, i + 7);
    const m = [1, -2, 2, -1, 3][i % 5];
    const k = [2, 3, 4][i % 3];
    const b = 2 * m * x + y;
    return substitution(
      `${two(2 * m * k, "x", k, "y")} = ${num(k * b)}`,
      `${two(c, "x", d, "y")} = ${num(c * x + d * y)}`,
      "x",
      "y",
      c - 2 * m * d,
      d * b,
      x,
      y,
    );
  },
  (i) => {
    // The isolated expression has a fraction.
    const [p, r] = [
      [1, 2],
      [2, 3],
      [-3, 4],
      [-1, 3],
      [3, 2],
      [-5, 2],
    ][i % 6];
    const [b] = at(solutionPoints, i + 3);
    const y = r * [2, -1, 1, -3, 3, -2, 4][i % 7];
    const [, c, d] = at(coefficients, i + 9);
    const x = (p * y) / r + b;
    return substitution(
      `x = ${part(p, r, "y")}${signed(b)}`,
      `${two(c * r, "x", d, "y")} = ${num(c * r * x + d * y)}`,
      "y",
      "x",
      c * p + d,
      c * r * b,
      x,
      y,
    );
  },
);

// ---------- 303 and 305: mean and median ----------

/** Fixed numbers from low to high that look random. */
const numbers = (seed: number, count: number, low: number, high: number) => {
  let state = (seed * 7919 + count * 104729 + low * 31 + 12345) % 2147483647;
  return Array.from({ length: count }, () => {
    state = (Math.abs(state) * 48271 + 11) % 2147483647;
    return low + (Math.floor(state / 97) % (high - low + 1));
  });
};
const total = (xs: number[]) =>
  round(
    xs.reduce((a, b) => a + b, 0),
    6,
  );
const mean = (xs: number[]) => round(total(xs) / xs.length, 6);
const list = (xs: number[]) => {
  const text = xs.map(num);
  return `${text.slice(0, -1).join(", ")} and ${text[text.length - 1]}`;
};
/** Text around a list of values, unit, smallest and largest value, and the value scale. */
const dataSets: [(values: string) => string, string, number, number][] = [
  [(v) => `Students read ${v} pages.`, "pages", 6, 34],
  [(v) => `Packages have masses of ${v} kilograms.`, "kg", 2, 27],
  [(v) => `A team scored ${v} points in its games.`, "points", 38, 66],
  [(v) => `Runners needed ${v} seconds.`, "seconds", 52, 81],
  [(v) => `Ribbons are ${v} centimeters long.`, "cm", 3, 29],
];
const signedSets: [(values: string) => string, string, number, number, number][] = [
  [(v) => `The temperatures at noon were ${v} °C.`, "°C", -9, 8, 1],
  [
    (v) => `The daily profits of a stand were ${v} dollars. A negative profit is a loss.`,
    "dollars",
    -40,
    75,
    1,
  ],
  [(v) => `The plants grew ${v} centimeters.`, "cm", 11, 68, 10],
  [(v) => `The changes in the price of a stock were ${v} dollars.`, "dollars", -48, 52, 10],
];
const frequencySets: [string, string, string, number][] = [
  ["families", "number of pets", "pets", 0],
  ["students", "quiz score", "points", 6],
  ["games", "number of goals", "goals", 0],
  ["customers", "rating in stars", "stars", 1],
  ["buses", "delay in minutes", "minutes", 2],
];
/** Counts for four or five consecutive values with the given total. */
const countsFor = (seed: number, size: number, sum: number) => {
  const most = Math.floor((1.7 * sum) / size);
  for (let j = 0; ; j++) {
    const first = numbers(seed * 53 + j, size - 1, 1, most);
    const last = sum - total(first);
    if (last >= 1 && last <= most && new Set([...first, last]).size >= size - 1)
      return [...first, last];
  }
};
const repeat = (first: number, counts: number[]) =>
  counts.flatMap((count, k) => Array.from({ length: count }, () => first + k));
const frequencyText = ([groups, name, , first]: (typeof frequencySets)[number], counts: number[]) =>
  `A table gives the ${name} for ${total(counts)} ${groups}. ${capital(name)}, in order: ${counts.map((_, k) => first + k).join(", ")}. Number of ${groups}, in the same order: ${counts.join(", ")}.`;
const dotPlot = (first: number, counts: number[], name: string): Chart => ({
  kind: "scatter",
  points: counts.flatMap((count, k) =>
    Array.from({ length: count }, (_, j): [number, number] => [first + k, j + 1]),
  ),
  description: `Dot plot of ${name}. ${counts.map((count, k) => `Dots above ${first + k}: ${count}.`).join(" ")}`,
});
const dotSets: [string, string, string, number][] = [
  ["the number of books that students read last month", "student", "books", 0],
  ["the ratings of a movie", "customer", "stars", 1],
  ["the number of brothers and sisters of students", "student", "brothers and sisters", 0],
  ["the number of goals in soccer games", "game", "goals", 0],
];
const MEAN_HINT =
  "Add all the values. Count each repeated value and each zero. Then divide the sum by the number of values.";
const arithmeticMean = rotate(
  (i) => {
    const [text, unit, low, high] = at(dataSets, i);
    const values = numbers(i + 1, [5, 8, 10, 5][i % 4], low, high);
    return q(
      `${text(list(values))} Find the mean.`,
      [
        [`Sum of all the values (${unit})`, total(values)],
        [`Mean (${unit})`, mean(values)],
      ],
      MEAN_HINT,
    );
  },
  (i) => {
    const row = at(frequencySets, i);
    const counts = countsFor(i + 5, 4, [10, 20, 16, 25][i % 4]);
    const values = repeat(row[3], counts);
    return q(
      `${frequencyText(row, counts)} Find the mean.`,
      [
        [`Sum of all the values (${row[2]})`, total(values)],
        [`Mean (${row[2]})`, mean(values)],
      ],
      "Multiply each value by its number of times. Add these products. Then divide by the number of all the data values.",
    );
  },
  (i) => {
    const [text, unit, low, high, scale] = at(signedSets, i);
    const values = numbers(i + 40, [5, 8, 4][i % 3], low, high).map((v) => v / scale);
    return q(
      `${text(list(values))} Find the mean.`,
      [
        [`Sum of all the values (${unit})`, total(values)],
        [`Mean (${unit})`, mean(values)],
      ],
      MEAN_HINT,
    );
  },
  (i) => {
    const [text, unit, low, high] = at(dataSets, i + 2);
    const values = numbers(i + 70, i % 3 ? 4 : 9, low, high);
    const extra = i % 2 ? high + 20 + 3 * i : Math.max(low - 2 - (i % 3), 1);
    return q(
      `${text(list(values))} One more value is ${num(extra)}. Find the mean before and after you include this value. Round to the nearest hundredth if necessary.`,
      [
        [
          `Mean of the first ${values.length} values (${unit}, nearest hundredth)`,
          round(total(values) / values.length + 1e-9, 2),
        ],
        [
          `Mean of all ${values.length + 1} values (${unit}, nearest hundredth)`,
          round(total([...values, extra]) / (values.length + 1) + 1e-9, 2),
        ],
        oneOf(
          "Change in the mean",
          total(values) / values.length < extra ? "It increases" : "It decreases",
          ["It increases", "It decreases", "It does not change"],
        ),
      ],
      "Find the first sum and divide by the first number of values. Add the new value to the sum. Then divide by the new number of values.",
    );
  },
  (i) => {
    const [name, who, unit, first] = at(dotSets, i);
    const counts = countsFor(i + 90, 5, [20, 16, 25][i % 3]);
    const values = repeat(first, counts);
    return q(
      `The dot plot shows ${name}. Each dot is one ${who}. Find the mean.`,
      [
        ["Number of data values", values.length],
        [`Sum of all the values (${unit})`, total(values)],
        [`Mean (${unit})`, mean(values)],
      ],
      "Each dot is one data value. Add the value below each dot, one time for each dot. Then divide by the number of dots.",
      dotPlot(first, counts, name),
    );
  },
);
const middle = (values: number[]) => {
  const v = [...values].sort((a, b) => a - b);
  const half = Math.floor(v.length / 2);
  return round(v.length % 2 ? v[half] : (v[half - 1] + v[half]) / 2, 6);
};
const MEDIAN_HINT =
  "Write all the values in order from the smallest to the largest. Find the middle of the list. If there are two middle values, find their mean.";
const medians = rotate(
  (i) => {
    const [text, unit, low, high] = at(dataSets, i + 1);
    const values = numbers(i + 110, [7, 9, 5][i % 3], low, high);
    const extra = numbers(i + 130, 1, low, high)[0];
    return q(
      `${text(list(values))} Find the median. Then include one more value, ${num(extra)}, and find the new median.`,
      [
        [`Median of the first ${values.length} values (${unit})`, middle(values)],
        [`Median of all ${values.length + 1} values (${unit})`, middle([...values, extra])],
      ],
      MEDIAN_HINT,
    );
  },
  (i) => {
    const [text, unit, low, high, scale] = at(signedSets, i + 1);
    const values = numbers(i + 150, [6, 8, 10][i % 3], low, high).map((v) => v / scale);
    return q(
      `${text(list(values))} Find the median.`,
      [
        ["Number of data values", values.length],
        [`Median (${unit})`, middle(values)],
      ],
      MEDIAN_HINT,
    );
  },
  (i) => {
    const row = at(frequencySets, i + 2);
    const counts = countsFor(i + 170, 5, [15, 20, 19, 24, 27][i % 5]);
    return q(
      `${frequencyText(row, counts)} Find the median of all the data values.`,
      [
        ["Number of data values", total(counts)],
        [`Median (${row[2]})`, middle(repeat(row[3], counts))],
      ],
      "The table shows each value and how many times it occurs. Count the data values in order until you get to the middle position.",
    );
  },
  (i) => {
    const [name, who, unit, first] = at(dotSets, i + 1);
    const counts = countsFor(i + 200, 5, [17, 20, 22, 25][i % 4]);
    return q(
      `The dot plot shows ${name}. Each dot is one ${who}. Find the median.`,
      [
        ["Number of data values", total(counts)],
        [`Median (${unit})`, middle(repeat(first, counts))],
      ],
      "Each dot is one data value. Count the dots from left to right until you get to the middle position.",
      dotPlot(first, counts, name),
    );
  },
);

// ---------- 307: conclusions from displays ----------

const PERCENT = "Enter the percent without the % sign.";
const bars = (heights: number[], names: string[]): Chart => ({
  kind: "histogram",
  points: heights.map((h, k) => [k + 1, h]),
  description: `Bar heights from left to right: ${heights.map((h, k) => `${names[k]}: ${h}`).join(", ")}.`,
});
type Claim = [text: string, supported: boolean];
/** One supported conclusion and three others. The seed selects them. */
const conclusion = (claims: Claim[], i: number, label = "Conclusion that the display supports") => {
  const [good, bad] = [true, false].map((side) =>
    claims.filter(([, ok]) => ok === side).map(([text]) => text),
  );
  const wrong = [0, 1, 2].map((k) => bad[(i + k * Math.floor(bad.length / 3)) % bad.length]);
  return choice(label, good[(i * 2 + Math.floor(i / 3)) % good.length], ...wrong);
};
const histograms: [string, string, string, number, number, string][] = [
  ["the wait times of people, in minutes", "people", "wait", 0, 10, " minutes"],
  ["the scores of students on a test", "students", "score", 50, 10, " points"],
  ["the ages of runners in a race, in years", "runners", "are", 10, 12, " years old"],
  ["the masses of packages, in kilograms", "packages", "weigh", 0, 4, " kilograms"],
  ["the heights of plants, in centimeters", "plants", "measure", 20, 5, " centimeters"],
];
const barGraphs: [string, string, string[]][] = [
  [
    "the votes for a class trip. Each student voted one time",
    "votes",
    ["zoo", "museum", "lake", "theater", "farm"],
  ],
  [
    "the favorite type of movie of students. Each student chose one type",
    "students",
    ["action", "comedy", "horror", "drama", "sci-fi"],
  ],
  ["the pets that students own", "pets", ["dogs", "cats", "fish", "birds", "rabbits"]],
  [
    "the drinks that a café sold in one hour",
    "drinks",
    ["coffee", "tea", "juice", "water", "milk"],
  ],
];
const twoYears: [string, string, string[]][] = [
  [
    "the sales of peanut butter, in thousands of dollars",
    "thousand dollars",
    ["creamy", "crunchy", "natural", "sugar-free"],
  ],
  ["the number of students in school clubs", "students", ["chess", "drama", "robotics", "art"]],
  ["the number of trees that a city planted", "trees", ["oak", "maple", "pine", "birch"]],
];
const displays = rotate(
  (i) => {
    const [name, who, verb, start, width, unit] = at(histograms, i);
    const sum = [20, 25, 50, 40][i % 4];
    const counts = countsFor(i + 230, 5, sum);
    const edge = (k: number) => start + width * k;
    const interval = (k: number) => `${edge(k)}–${edge(k + 1)}`;
    const below = (k: number) => total(counts.slice(0, k));
    const cut = 2 + (i % 3);
    const top = counts.indexOf(Math.max(...counts));
    const single = counts.filter((c) => c === counts[top]).length === 1;
    const claims: Claim[] = [
      ...[1, 2, 3, 4].flatMap((k): Claim[] => [
        [`More than half of the ${who} ${verb} less than ${edge(k)}${unit}`, below(k) > sum / 2],
        [
          `More than half of the ${who} ${verb} ${edge(k)}${unit} or more`,
          sum - below(k) > sum / 2,
        ],
        [
          `Fewer than one-fourth of the ${who} ${verb} less than ${edge(k)}${unit}`,
          below(k) < sum / 4,
        ],
      ]),
      ...[0, 1, 2, 3, 4].map((k): Claim => [
        `The interval ${interval(k)} has more ${who} than each other interval`,
        single && k === top,
      ]),
      [`At least one value in the data is exactly ${edge(2) + 1}`, false],
    ];
    return q(
      `The histogram shows ${name}. The bars are, in order: ${counts.map((_, k) => interval(k)).join(", ")}. Each interval includes its left end but not its right end. ${PERCENT}`,
      [
        [`Number of ${who} in the data set`, sum],
        [
          `Percent of the ${who} that ${verb} ${edge(cut)}${unit} or more`,
          round((100 * (sum - below(cut))) / sum, 6),
        ],
        conclusion(claims, i),
      ],
      "Read the height of each bar. Add the heights to find the total. Then divide the part by the total. Test each conclusion with the numbers.",
      bars(
        counts,
        counts.map((_, k) => interval(k)),
      ),
    );
  },
  (i) => {
    const [name, who, unit, first] = at(dotSets, i + 1);
    const sum = [25, 20, 25, 20, 25][i % 5];
    const counts = countsFor(i + 260, 5, sum);
    const value = (k: number) => first + k;
    const from = 2 + (i % 2);
    const above = (k: number) => total(counts.slice(k));
    const claims: Claim[] = [
      ...[1, 2, 3, 4].flatMap((k): Claim[] => [
        [`More than half of the values are ${value(k)} or more`, above(k) > sum / 2],
        [`Fewer than one-fourth of the values are ${value(k)} or more`, above(k) < sum / 4],
        [`More than half of the values are less than ${value(k)}`, sum - above(k) > sum / 2],
      ]),
      ...[1, 2, 3, 4].map((k): Claim => [
        `The value ${value(k)} occurs more often than the value ${value(k - 1)}`,
        counts[k] > counts[k - 1],
      ]),
    ];
    const most = counts.indexOf(Math.max(...counts));
    const unique = counts.filter((c) => c === counts[most]).length === 1;
    return q(
      `The dot plot shows ${name}. Each dot is one ${who}. ${PERCENT}`,
      [
        unique
          ? [`Most common value (${unit})`, value(most)]
          : [`Number of values that are less than ${value(2)}`, counts[0] + counts[1]],
        [
          `Percent of the values that are ${value(from)} or more`,
          round((100 * above(from)) / sum, 6),
        ],
        conclusion(claims, i),
      ],
      "Count the dots above each value. Count all the dots to find the total. Then test each conclusion with these numbers.",
      dotPlot(first, counts, name),
    );
  },
  (i) => {
    const [name, unit, all] = at(barGraphs, i);
    const names = all.map((_, k) => all[(k + i) % 5]);
    const sum = [25, 20, 40, 50][(i + Math.floor(i / 4)) % 4];
    const counts = countsFor(i + 290, 5, sum);
    const ranked = [0, 1, 2, 3, 4].sort((a, b) => counts[b] - counts[a] || a - b);
    const [a, b] = [ranked[0], ranked[3 + (i % 2)]];
    const claims: Claim[] = [
      [
        `The bars for ${names[ranked[0]]} and ${names[ranked[2]]} together are higher than for ${names[ranked[3]]} and ${names[ranked[4]]}`,
        counts[ranked[0]] + counts[ranked[2]] > counts[ranked[3]] + counts[ranked[4]],
      ],
      ...names.map((n, k): Claim => [
        `More than one-third of the ${unit} are for ${n}`,
        counts[k] > sum / 3,
      ]),
      ...names.map((n, k): Claim => [
        `The bars for ${n} and ${names[(k + 1) % 5]} together have more than half of the ${unit}`,
        counts[k] + counts[(k + 1) % 5] > sum / 2,
      ]),
      ...names.map((n, k): Claim => [
        `The bar for ${n} is at least twice as high as the bar for ${names[(k + 2) % 5]}`,
        counts[k] >= 2 * counts[(k + 2) % 5],
      ]),
    ];
    return q(
      `The bar graph shows ${name}. The bars are, in order: ${names.join(", ")}. ${PERCENT}`,
      [
        [`Difference between ${names[a]} and ${names[b]} (${unit})`, counts[a] - counts[b]],
        [
          `Percent of all the ${unit} in the bar for ${names[a]}`,
          round((100 * counts[a]) / sum, 6),
        ],
        conclusion(claims, i),
      ],
      "Read the height of each bar. Add the heights to find the total. Then divide the part by the total. Test each conclusion with the numbers.",
      bars(counts, names),
    );
  },
  (i) => {
    const [name, unit, names] = at(twoYears, i);
    const before = numbers(i + 320, 4, 8, 40).map((v) => 5 * v);
    const jumps = spread([-35, -10, 20, 45, 60, 85, -20, 30]);
    const change = [0, 1, 2, 3].map((k) => at(jumps, i + k * 3) % Math.max(before[k], 1));
    const after = before.map((v, k) => v + change[k]);
    const year = 2016 + (i % 4);
    const largest = change.indexOf(Math.max(...change));
    const [sum1, sum2] = [total(before), total(after)];
    const claims: Claim[] = [
      ...names.map((n, k): Claim => [
        `The bar for ${n} is higher in ${year + 1} than in ${year}`,
        after[k] > before[k],
      ]),
      ...names.map((n, k): Claim => [
        `In ${year + 1}, the bar for ${n} is higher than the bar for ${names[(k + 1) % 4]}`,
        after[k] > after[(k + 1) % 4],
      ]),
      [`The total for all bars is lower in ${year + 1} than in ${year}`, sum2 < sum1],
      [`Each bar is higher in ${year + 1} than in ${year}`, change.every((c) => c > 0)],
    ];
    return q(
      `A double bar graph shows ${name}, for ${year} and ${year + 1}. The bar heights are: ${names.map((n, k) => `${n} ${before[k]} and ${after[k]}`).join("; ")}. The first number is for ${year}.`,
      [
        oneOf(
          `Largest increase from ${year} to ${year + 1}`,
          capital(names[largest]),
          names.map(capital),
        ),
        [`Size of the largest increase (${unit})`, change[largest]],
        [`Change in the total of all bars (${unit}, negative for a decrease)`, sum2 - sum1],
        conclusion(claims, i),
      ],
      "Subtract the first height from the second height for each group. Add the heights for each year. Then test each conclusion with these numbers.",
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;
export const b15: SkillQuestions[] = [
  { id: id("determine-whether-an-equation-has-one-solution-no-solution-o"), make: solutionCounts },
  {
    id: id("interpret-intercepts-in-the-context-of-real-world-situations"),
    make: interceptsInContext,
  },
  { id: id("rewrite-linear-equations-in-equivalent-forms-to-identify-int"), make: equivalentForms },
  { id: id("interpret-slope-and-y-intercept-in-context"), make: slopeInContext },
  { id: id("model-contexts-from-a-rate-and-initial-value"), make: rateAndStart },
  { id: id("model-contexts-from-two-data-points"), make: twoDataPoints },
  { id: id("graph-lines-from-point-slope-information"), make: graphFromPoint },
  {
    id: id("explain-why-correlation-alone-does-not-establish-causation"),
    make: correlationCausation,
  },
  { id: id("identify-lurking-variables-or-common-causes"), make: lurkingVariables },
  { id: id("evaluate-sample-support-for-population-predictions"), make: samplesAndPopulations },
  { id: id("graph-compound-inequality-solution-sets"), make: compoundGraphs },
  { id: id("solve-and-compound-inequalities-as-intersections"), make: andInequalities },
  { id: id("solve-or-compound-inequalities-as-unions"), make: orInequalities },
  { id: id("write-a-two-equation-system-from-a-context"), make: systemsFromContexts },
  { id: id("solve-systems-of-linear-equations-using-the-substitution-met"), make: bySubstitution },
  { id: id("calculate-the-arithmetic-mean-of-a-data-set"), make: arithmeticMean },
  { id: id("determine-the-median-of-a-data-set"), make: medians },
  { id: id("analyze-data-displays-to-draw-conclusions-and-answer-questio"), make: displays },
];
