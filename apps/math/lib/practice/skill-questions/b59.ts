import { q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Removes the binary error of a short decimal, and negative zero. */
const tidy = (x: number) => round(x, 9) + 0;
const num = (x: number) => String(tidy(x)).replace("-", "−");
const comma = (x: number) => x.toLocaleString("en-US");
const usd = (x: number) => `$${comma(x)}`;
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
/** A sum such as 3x − 2. A coefficient of 1 is not shown. Zero terms are left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${num(Math.abs(c))}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
const line = (m: number, b: number, x = "x") => sum([m, x], [b, ""]);
const inside = (h: number, x = "x") => (h === 0 ? x : line(1, -h, x));
const sqrt = (body: string) => (body.length === 1 ? `√${body}` : `√(${body})`);
const cbrt = (body: string) => (body.length === 1 ? `∛${body}` : `∛(${body})`);
const sub = (n: number) => [...String(n)].map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("");
const log = (b: number, body: string) =>
  `log${sub(b)}${body.length === 1 ? ` ${body}` : `(${body})`}`;
const FRACTION = "You can enter a fraction such as −3/4.";
const list = (items: string[]) => `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
/** Puts the correct option at a place that changes with i. */
const place = (i: number, right: string, others: string[]) => [
  ...others.slice(0, i % (others.length + 1)),
  right,
  ...others.slice(i % (others.length + 1)),
];
/** Compares two numbers and names the function with the greater one. */
const greater = (label: string, f: string, g: string, a: number, b: number): Field => [
  label,
  a > b + 1e-9 ? f : b > a + 1e-9 ? g : "They are equal",
  [f, g, "They are equal"],
];
const curve = (points: [number, number][], description: string, split?: number): Chart => ({
  kind: "curve",
  points,
  description,
  ...(split === undefined ? {} : { split }),
});

// ---------- 1009: inverse pair with a physical domain ----------

const YES = "Inverses: both compositions give the input";
const NO = "Not inverses: no composition gives the input";
const ONE = "Not inverses: only one composition gives the input";
const pair = (key: string): Field => ["Conclusion on the stated domains", key, [YES, NO, ONE]];

const inversePair = rotate(
  (i) => {
    // [height, largest radius, candidate]
    const [h, top, kind] = at(
      [
        [5, 4, 0],
        [3, 6, 1],
        [2, 5, 2],
        [7, 3, 0],
        [4, 7, 1],
        [6, 4, 2],
        [9, 2, 0],
        [8, 5, 0],
        [10, 3, 2],
        [11, 6, 0],
      ],
      i,
    );
    const rule = [`√(V/(${h}π))`, `√(${h}V/π)`, `2√(V/(${h}π))`][kind];
    const b = [1, h, 2][kind];
    return q(
      `A cylinder has a height of ${h} cm. Its radius r is from 0 cm to ${top} cm. Its volume in cubic centimeters is V(r) = ${h}πr². A student proposes the inverse R(V) = ${rule}. Simplify both compositions. Then decide whether V and R are inverse functions.`,
      [
        ["V(R(V)) = a · V. Enter a", b * b],
        ["R(V(r)) = b · r for r ≥ 0. Enter b", b],
        ["The greatest volume of this model is nπ cubic centimeters. Enter n", h * top * top],
        pair(kind ? NO : YES),
      ],
      "Put the full rule of one function in the place of the input of the other function. The square applies to the full radius.",
    );
  },
  (i) => {
    const [h, kind] = at(
      [
        [2, 0],
        [4, 1],
        [5, 0],
        [7, 2],
        [8, 1],
        [10, 0],
        [14, 0],
        [11, 2],
        [13, 0],
        [16, 2],
      ],
      i,
    );
    const rule = [`√(3V/(${h}π))`, `√(${h}V/(3π))`, `√(3V/(${h}π))/2`][kind];
    const b = [1, h / 3, 1 / 2][kind];
    return q(
      `A right circular cone has a height of ${h} feet. Its volume in cubic feet is C(r) = (${h}/3)πr², where r ≥ 0 is the radius in feet. A student proposes the inverse R(V) = ${rule} for V ≥ 0. Simplify both compositions. Then decide whether C and R are inverse functions. ${FRACTION}`,
      [
        ["C(R(V)) = a · V. Enter a", b * b],
        ["R(C(r)) = b · r for r ≥ 0. Enter b", b],
        pair(kind ? NO : YES),
      ],
      "Write the full radius rule in place of r in the cone formula. Square it before you multiply. Then start again in the other order.",
    );
  },
  (i) => {
    // y = x²/s² and X = m·√y, on a part of the horizontal line
    const [s, side, m, x] = at(
      [
        [2, 0, 2, -6],
        [3, 1, 3, 12],
        [4, 0, 4, -8],
        [5, 1, 25, 10],
        [2, -1, -4, -10],
        [3, -1, -3, -6],
        [6, 0, 6, -18],
        [4, 1, 16, 12],
        [5, -1, -5, -15],
        [7, 0, 7, -21],
      ],
      i,
    );
    const domain = [
      "The model uses only the left half of the cable, so x ≤ 0.",
      "The model uses the full cable, so x can be negative, zero or positive.",
      "The model uses only the right half of the cable, so x ≥ 0.",
    ][side + 1];
    const back = (m * Math.abs(x)) / s;
    const first = (m * m) / (s * s) === 1;
    return q(
      `A cable hangs above a bridge. Its lowest point is at x = 0. At x meters from this point, the cable is y(x) = x²/${s * s} meters above the lowest point. A negative x is a position on the left. ${domain} A student proposes the inverse X(y) = ${sum([m, "√y"])} for y ≥ 0. Test both compositions.`,
      [
        ["y(X(y)) = a · y. Enter a", (m * m) / (s * s)],
        [`X(y(${num(x)}))`, back],
        pair(first ? (side === 0 ? ONE : YES) : NO),
      ],
      `A square root symbol gives a result that is not negative. Compare the last result with the position x = ${num(x)} where you started.`,
    );
  },
  (i) => {
    const [name, unit, p, f, kind] = at(
      [
        ["A plumber", "hour", 40, 80, 0],
        ["A bicycle shop", "hour", 6, 18, 1],
        ["A tutor", "hour", 25, 50, 2],
        ["A printer", "poster", 3, 24, 1],
        ["A boat owner", "hour", 15, 45, 0],
        ["A garden center", "plant", 4, 12, 2],
        ["A taxi company", "kilometer", 2, 6, 0],
        ["A piano teacher", "lesson", 30, 90, 0],
        ["A tool store", "day", 12, 36, 0],
        ["A sports center", "visit", 5, 35, 1],
      ] as [string, string, number, number, number][],
      i,
    );
    const rule = [`(C − ${f})/${p}`, `C/${p} − ${f}`, `(C + ${f})/${p}`][kind];
    return q(
      `${name} charges a fixed fee of $${f} and $${p} for each ${unit}. For n ≥ 0, the cost in dollars is C(n) = ${p}n + ${f}. A student proposes the inverse N(C) = ${rule}. Simplify both compositions. Then decide whether C and N are inverse functions. ${FRACTION}`,
      [
        ["C(N(C)) = C + c. Enter c", [0, f - p * f, 2 * f][kind]],
        ["N(C(n)) = n + d. Enter d", [0, f / p - f, (2 * f) / p][kind]],
        ["Smallest possible cost, in dollars", f],
        pair(kind ? NO : YES),
      ],
      "Multiply the full rule for N by the price. Then add the fixed fee. For the other order, put the full cost rule in N.",
    );
  },
  (i) => {
    const [L, r, kind] = at(
      [
        [24, 3, 0],
        [30, 5, 1],
        [18, 2, 2],
        [28, 4, 1],
        [20, 2, 0],
        [36, 3, 2],
        [16, 2, 1],
        [35, 5, 0],
        [40, 4, 0],
        [27, 3, 0],
      ],
      i,
    );
    const rule = [`(${L} − H)/${r}`, `(H − ${L})/${r}`, `${L} − H/${r}`][kind];
    return q(
      `A candle is ${L} cm high. It burns down ${r} cm each hour until nothing is left. Its height after t hours is H(t) = ${L} − ${r}t. A student proposes the inverse T(H) = ${rule}. Simplify the compositions and find the physical domain. Then decide whether H and T are inverse functions.`,
      [
        ["H(T(H)) = a · H + b. Enter a", [1, -1, 1][kind]],
        ["H(T(H)) = a · H + b. Enter b", [0, 2 * L, L - r * L][kind]],
        ["T(H(2)), in hours", [2, -2, L - L / r + 2][kind]],
        ["Greatest time in the physical domain, in hours", L / r],
        pair(kind ? NO : YES),
      ],
      "Put the full rule for T in place of t. Multiply each term by the burn rate. The candle stops when its height is zero.",
    );
  },
  (i) => {
    const [a, b, kind] = at(
      [
        [3, 5, 1],
        [4, 6, 0],
        [2, 4, 2],
        [5, 7, 1],
        [6, 8, 0],
        [3, 9, 0],
        [7, 9, 1],
        [2, 3, 0],
        [8, 10, 2],
        [4, 5, 1],
      ],
      i,
    );
    const B = a + b;
    const rule = [`2A/${B}`, `2A − ${B}`, `A/${2 * B}`][kind];
    return q(
      `A trapezoid has bases of ${a} m and ${b} m. For a height h ≥ 0 in meters, its area is A(h) = ${ratio(B, 2)} · h square meters. A student proposes the inverse H(A) = ${rule}. Simplify one composition and test the other one. Then find the correct inverse. ${FRACTION}`,
      [
        ["A(H(A)) = p · A + c. Enter p", [1, B, 1 / 4][kind]],
        ["A(H(A)) = p · A + c. Enter c", [0, (-B * B) / 2, 0][kind]],
        ["H(A(4)), in meters", [4, 4 * B - B, 1][kind]],
        ["The correct inverse is H(A) = k · A. Enter k", 2 / B],
        pair(kind ? NO : YES),
      ],
      "Multiply the full rule for H by the coefficient in A(h). To find the correct inverse, solve the area formula for h.",
    );
  },
);

// ---------- 1010: square root models ----------

const SHAPES = [
  "It rises and gets steeper",
  "It rises and gets flatter",
  "It falls and gets steeper",
  "It falls and gets flatter",
];
const shape = (key: number): Field => [
  "Shape of the graph from left to right",
  SHAPES[key],
  SHAPES,
];

const rootModel = rotate(
  (i) => {
    const [what, output, input, n, s, t, m] = at(
      [
        [
          "A ruler falls d inches before a student catches it. The catch time",
          "seconds",
          "inches",
          4,
          2,
          6,
          9,
        ],
        ["A ball falls d feet. The fall time", "seconds", "feet", 4, 4, 12, 4],
        [
          "A test wave travels in water that is d meters deep. The travel time",
          "seconds",
          "meters",
          2,
          3,
          5,
          16,
        ],
        [
          "A ruler falls d centimeters before a student catches it. The catch time",
          "tenths of a second",
          "centimeters",
          2,
          4,
          7,
          4,
        ],
        ["A coin falls d meters in a slow tank. The fall time", "seconds", "meters", 5, 5, 10, 9],
        [
          "A pendulum has a length of d centimeters. Its swing time",
          "seconds",
          "centimeters",
          5,
          4,
          15,
          25,
        ],
        ["A stone slides d meters on ice. The slide time", "seconds", "meters", 3, 6, 9, 4],
        ["A drone drops d meters. The drop time", "seconds", "meters", 2, 6, 10, 9],
        ["A sled moves d feet down a hill. The travel time", "seconds", "feet", 3, 3, 12, 16],
        ["An elevator moves d feet from rest. The travel time", "seconds", "feet", 2, 5, 8, 25],
        [
          "A seed falls d inches in still air. The fall time",
          "tenths of a second",
          "inches",
          8,
          4,
          12,
          4,
        ],
        ["A rope of d inches swings. Its swing time", "seconds", "inches", 3, 9, 15, 9],
      ] as [string, string, string, number, number, number, number][],
      i,
    );
    const right = `t(d) = (1/${n})√d`;
    return q(
      `${what} t is 1/${n} of the square root of d. The time is in ${output}. Write the model and find values for its graph. ${FRACTION}`,
      [
        [
          "Rule of the model",
          right,
          place(i, right, [`t(d) = ${n}√d`, `t(d) = √(d/${n})`, `t(d) = √d + 1/${n}`]),
        ],
        [`t(${s * s}), in ${output}`, s / n],
        [`t(${t * t}), in ${output}`, t / n],
        [
          `The input changes from ${s * s} to ${s * s * m} ${input}. The output becomes how many times as large?`,
          Math.sqrt(m),
        ],
      ],
      "The word “of” tells you to multiply. Take the square root of the input before you multiply.",
    );
  },
  (i) => {
    const [c, g, k] = at(
      [
        [104.23, 400, 4],
        [94.6, 900, 9],
        [81.4, 1600, 4],
        [120.7, 100, 16],
        [77.3, 2500, 4],
        [99.4, 225, 9],
        [110.6, 625, 4],
        [68.2, 1225, 4],
        [88.3, 144, 25],
        [115.4, 49, 9],
        [72.8, 256, 16],
        [102.9, 324, 4],
      ],
      i,
    );
    const root = Math.sqrt(g);
    return q(
      `A centrifuge spins samples. Its speed in RPM (rotations per minute) is the product of ${c} and the square root of the g-force. Let g be the g-force and r(g) the speed. Write the rule. Then analyze the graph for g ≥ 0.`,
      [
        [`r(${comma(g)}), in RPM, to the nearest whole number`, Math.round(tidy(c * root))],
        ["Smallest value in the range, in RPM", 0],
        [`The g-force that gives ${Math.sqrt(k)} times the speed of g = ${comma(g)}`, g * k],
        shape(1),
      ],
      "Write the product as a rule first. Compare the speeds at g = 0, 100, 200 and 300 to see the shape.",
    );
  },
  (i) => {
    // The legs of a right triangle: road distance and side distance
    const [side, speed, top, bottom, d] = at(
      [
        [3, 6, 2, 3, 5],
        [5, 6, 2, 1, 13],
        [8, 10, 3, 2, 17],
        [12, 10, 1, 2, 13],
        [6, 4, 2, 1, 10],
        [9, 8, 3, 2, 15],
        [15, 16, 1, 2, 17],
        [7, 12, 2, 1, 25],
        [12, 8, 2, 1, 20],
        [20, 14, 3, 2, 29],
        [10, 16, 3, 2, 26],
        [16, 20, 3, 2, 34],
      ],
      i,
    );
    const right = `d(t) = √(${side * side} + ${speed * speed}t²)`;
    const who = at(["cyclist", "runner", "skater", "horse"], i);
    return q(
      `Mina stands ${side} feet from the side of a straight road. A ${who} passes the nearest point at t = 0 seconds and moves at ${speed} feet per second. The distance from Mina is the square root of the sum of ${side * side} and ${speed * speed} times the square of the time. Write the model for t ≥ 0. Then analyze its graph.`,
      [
        [
          "Rule of the model",
          right,
          place(i, right, [
            `d(t) = ${side} + ${speed}t`,
            `d(t) = √(${side} + ${speed}t²)`,
            `d(t) = √(${speed * speed} + ${side * side}t²)`,
          ]),
        ],
        ["Smallest value in the range, in feet", side],
        [`Distance at t = ${ratio(top, bottom)} s, in feet`, d],
        ["Number of points where the graph meets the horizontal axis", 0],
        shape(0),
      ],
      "Follow the words from the inside: square the time, multiply, add, and then take the square root. Then use t = 0.",
    );
  },
  (i) => {
    const [who, unit, h, k, a, s] = at(
      [
        ["A plant", "cm", 4, 6, 3, 5],
        ["A mold spot", "mm", 2, 0, 4, 3],
        ["A vine", "cm", 5, 10, 2, 6],
        ["A crystal", "mm", 3, 0, 5, 4],
        ["A coral", "mm", 7, 12, 6, 2],
        ["A rust spot", "mm", 6, 0, 2, 7],
        ["A bean plant", "cm", 1, 4, 7, 3],
        ["A mushroom", "mm", 8, 9, 5, 5],
        ["A frost layer", "mm", 9, 0, 3, 6],
        ["A tree branch", "cm", 10, 20, 4, 4],
        ["A salt crust", "mm", 12, 0, 6, 5],
        ["A grass plant", "cm", 11, 8, 3, 8],
      ] as [string, string, number, number, number, number][],
      i,
    );
    const rule = (x: number, y: number) =>
      `y = ${sum([a, `√(x ${x < 0 ? "+" : "−"} ${Math.abs(x)})`], [y, ""])}`;
    const right = rule(h, k);
    const others = k
      ? [rule(-h, k), rule(h, -k), rule(k, h)]
      : [rule(-h, k), `y = ${a}√x − ${h}`, `y = √(${a}x − ${h})`];
    return q(
      `${who} starts to grow on day ${h} of a test. Its size on that day is ${k} ${unit}. After that, the size increases by ${a} times the square root of the number of days since day ${h}. Let x be the day of the test and y the size in ${unit}. Write the model. Then find its features.`,
      [
        ["Rule of the model", right, place(i, right, others)],
        ["Smallest x in the domain", h],
        ["Smallest y in the range", k],
        [`Size on day ${h + s * s}, in ${unit}`, a * s + k],
        ["Number of points where the graph meets the horizontal axis", k ? 0 : 1],
      ],
      "The square root uses the days after the start, not the day number. Find the end point of the graph first.",
    );
  },
  (i) => {
    const [L, a, s] = at(
      [
        [9, 2, 2],
        [16, 1.5, 3],
        [25, 1, 4],
        [36, 0.5, 5],
        [16, 0.5, 2],
        [25, 0.6, 3],
        [9, 1.2, 1],
        [49, 0.4, 5],
        [36, 1.5, 4],
        [64, 0.5, 6],
        [4, 3, 1],
        [49, 1.1, 2],
      ],
      i,
    );
    return q(
      `The deck of a boat is ${L} m long. At x meters from the back, the half-width of the deck is w(x) = ${sum([a, `√(${L} − x)`])} meters. At the front of the boat, the half-width is zero. Analyze this model on its physical domain. You can enter a decimal.`,
      [
        ["Greatest x in the domain, in meters", L],
        ["Greatest half-width in the range, in meters", tidy(a * Math.sqrt(L))],
        [`Half-width at x = ${L - s * s}, in meters`, tidy(a * s)],
        shape(2),
      ],
      "The number under the square root cannot be negative. Calculate the half-width at the back, near the middle and at the front.",
    );
  },
);

// ---------- 1011: two radical functions ----------

const ALL = ["Only p", "Only q", "Both p and q", "Neither p nor q"];
const allInputs = (key: number): Field => [
  "Which functions have all real numbers as their domain?",
  ALL[key],
  ALL,
];
const ENDS = [
  "p(x) → ∞ and q(x) → ∞",
  "p(x) → ∞ and q(x) → −∞",
  "p(x) → −∞ and q(x) → ∞",
  "p(x) → −∞ and q(x) → −∞",
];
const ends = (place: string, p: number, r: number): Field => [
  `End behavior of the two functions as ${place}`,
  ENDS[(p > 0 ? 0 : 2) + (r > 0 ? 0 : 1)],
  ENDS,
];
const FAR = "x → ∞";
type Root = [a: number, h: number, k: number];
const rootRule = (kind: "√" | "∛", [a, h, k]: Root) =>
  sum([a, (kind === "√" ? sqrt : cbrt)(inside(h))], [k, ""]);
const cube = ([a, h, k]: Root, x: number) => tidy(a * Math.cbrt(x - h) + k);
const square = ([a, h, k]: Root, x: number) => tidy(a * Math.sqrt(x - h) + k);

const twoRadicals = rotate(
  (i) => {
    // p is a cube root rule. q is a square root graph.
    const [p, r] = at(
      [
        [
          [1, 0, -2],
          [1, 0, -2],
        ],
        [
          [-2, 6, 4],
          [-2, 3, 4],
        ],
        [
          [2, -1, 2],
          [1, -4, -1],
        ],
        [
          [1, 3, 2],
          [-1, -3, 2],
        ],
        [
          [-1, 2, 1],
          [2, -1, -4],
        ],
        [
          [3, -2, 3],
          [-1, 2, 1],
        ],
        [
          [-2, 0, -4],
          [1, -6, -2],
        ],
        [
          [1, 5, -1],
          [2, 2, -4],
        ],
        [
          [-1, -4, 2],
          [-3, 0, 6],
        ],
        [
          [2, 1, -4],
          [-2, 5, 4],
        ],
        [
          [-3, 4, 6],
          [1, 3, -3],
        ],
        [
          [1, -3, 1],
          [-1, -5, 1],
        ],
      ] as [Root, Root][],
      i,
    );
    const zero = r[1] + (r[2] / r[0]) ** 2;
    const stop = Math.max(zero, r[1] + 4) + 3;
    const side = i % 2 ? 8 : -8;
    // The question must not give the x-intercept.
    const x = p[1] + (cube(p, p[1] + side) ? side : -side);
    const marks = `It starts at ${pt(r[1], r[2])} and goes through ${pt(zero, 0)}`;
    return q(
      `Compare two radical functions. The rule of p is p(x) = ${rootRule("∛", p)}. The graph shows q. ${marks}. It continues to the right without end.`,
      [
        [`p(${num(x)})`, cube(p, x)],
        ["x-intercept of p", p[1] + (-p[2] / p[0]) ** 3],
        greater(
          "Which function has the greater x-intercept?",
          "p",
          "q",
          p[1] + (-p[2] / p[0]) ** 3,
          zero,
        ),
        allInputs(0),
        ends(FAR, p[0], r[0]),
      ],
      "To find the x-intercept of p, make the output zero. Isolate the cube root and cube both sides. For q, look for the start of the graph.",
      curve(
        samples(r[1], stop, 60, (v) => square(r, v)),
        `The graph of q. ${marks}.`,
      ),
    );
  },
  (i) => {
    // p is a square root rule. q is a table of a cube root function.
    const [p, r, s] = at(
      [
        [[1, 2, 5], [1, 3, 2], 3],
        [[2, -1, -3], [-1, 0, 4], 3],
        [[-1, 1, 6], [2, 2, 0], 3],
        [[3, -3, -2], [1, 0, 1], 2],
        [[-2, 0, 7], [-1, 3, 5], 2],
        [[1, -5, -4], [-2, 3, 1], 4],
        [[2, 4, 1], [3, 5, 2], 3],
        [[-3, 2, 8], [1, 3, -1], 1],
        [[1, 6, -2], [-1, 2, 3], 2],
        [[-1, -4, 3], [2, -3, -2], 3],
        [[4, -2, -5], [1, -1, 6], 1],
        [[-2, 5, 4], [-3, 6, 1], 1],
      ] as [Root, Root, number][],
      i,
    );
    const x = p[1] + s * s;
    // The table shows the center and the points 1 and 8 units from it.
    const xs = [-8, -1, 0, 1, 8].map((d) => r[1] + d);
    return q(
      `Compare two radical functions. The rule of p is p(x) = ${rootRule("√", p)}. The function q is a cube root function. The graph of q goes through ${list(xs.map((v) => pt(v, cube(r, v))))}.`,
      [
        ["Smallest x in the domain of p", p[1]],
        [`The range of p has one end value. Enter this value`, p[2]],
        [`p(${num(x)})`, square(p, x)],
        greater(`Which output is greater at x = ${num(x)}?`, "p", "q", square(p, x), cube(r, x)),
        ends(FAR, p[0], r[0]),
      ],
      "The number under the square root cannot be negative. This gives the end point of p. Then use the points to see how q changes.",
    );
  },
  (i) => {
    // Two cube root functions. q is a graph.
    const [p, r] = at(
      [
        [
          [1, 8, 3],
          [2, 0, 2],
        ],
        [
          [-2, 1, 0],
          [-1, 0, 1],
        ],
        [
          [3, -1, -6],
          [-1, 2, -1],
        ],
        [
          [-1, -8, 4],
          [1, -1, 1],
        ],
        [
          [2, 1, 4],
          [1, -2, 3],
        ],
        [
          [-3, -1, 6],
          [2, 1, 4],
        ],
        [
          [1, -8, -1],
          [-2, 1, -2],
        ],
        [
          [-1, 8, 1],
          [-1, 3, 2],
        ],
        [
          [2, -1, -4],
          [-1, -3, -1],
        ],
        [
          [-2, 8, -2],
          [1, 4, -1],
        ],
        [
          [4, 1, 8],
          [-2, 0, 4],
        ],
        [
          [-1, -1, -3],
          [2, 3, 2],
        ],
      ] as [Root, Root][],
      i,
    );
    const marks = [-1, 0, 1].map((d) => pt(r[1] + d, cube(r, r[1] + d)));
    const zero = p[1] + (-p[2] / p[0]) ** 3;
    const zeroQ = r[1] + (-r[2] / r[0]) ** 3;
    const [from, to] = [Math.min(r[1] - 8, zeroQ - 1), Math.max(r[1] + 8, zeroQ + 1)];
    return q(
      `Compare two radical functions. The rule of p is p(x) = ${rootRule("∛", p)}. The graph shows the cube root function q. It is symmetric about its center point ${marks[1]}. It also goes through ${marks[0]} and ${marks[2]}.`,
      [
        ["y-intercept of p", cube(p, 0)],
        ["x-intercept of p", zero],
        ["x-intercept of q", zeroQ],
        ends(FAR, p[0], r[0]),
        allInputs(2),
      ],
      "Use x = 0 for the first intercept and output 0 for the second. For q, use the points to write a rule from the parent graph ∛x.",
      curve(
        samples(from, to, 4 * (to - from), (v) => cube(r, v)), // The points include the center.
        `The graph of q. It goes through ${list(marks)}. Both arms continue beyond the window.`,
      ),
    );
  },
  (i) => {
    // p is a square root rule that opens to the left. q is described in words.
    const [a, h, k, r, s] = at(
      [
        [1, 2, 5, [1, 1, -2], 3],
        [-2, 3, 4, [-1, 2, 5], 2],
        [2, 0, -1, [-1, -1, 3], 2],
        [-1, 4, 2, [1, 3, 6], 3],
        [3, 1, -7, [1, -2, 4], 3],
        [-3, 5, 9, [-1, 4, -1], 1],
        [1, 6, -4, [-1, 5, 2], 3],
        [-1, -1, 3, [1, -2, -5], 1],
        [2, 7, -6, [1, 6, 1], 3],
        [-2, 2, 1, [-1, 0, -3], 2],
        [4, -3, 2, [-1, -5, 7], 1],
        [-4, 8, 6, [1, 7, 3], 3],
      ] as [number, number, number, Root, number][],
      i,
    );
    const x = h - s * s;
    const units = (n: number) => `${Math.abs(n)} ${Math.abs(n) === 1 ? "unit" : "units"}`;
    const move = `${units(r[1])} ${r[1] > 0 ? "right" : "left"}`;
    const shift = `${r[1] ? `${move} and ` : ""}${units(r[2])} ${r[2] > 0 ? "up" : "down"}`;
    return q(
      `Compare two radical functions. The rule of p is p(x) = ${sum([a, `√(${h ? `${num(h)} ` : ""}−${h ? " " : ""}x)`], [k, ""])}. To get the graph of q, start with the graph of y = ∛x. ${r[0] < 0 ? "Reflect it across the x-axis. Then move" : "Move"} it ${shift}.`,
      [
        ["Greatest x in the domain of p", h],
        [`p(${num(x)})`, tidy(a * s + k)],
        [`q(${num(r[1] - 8)})`, cube(r, r[1] - 8)],
        ends("x → −∞", a, -r[0]),
        allInputs(1),
      ],
      "Solve the inequality for the number under the square root. Then write a rule for q from the changes of the parent graph.",
    );
  },
  (i) => {
    // Signs. p is a cube root rule. q is a square root table.
    const [p, r] = at(
      [
        [
          [1, 0, -3],
          [1, 1, -2],
        ],
        [
          [2, 5, 4],
          [2, -2, -6],
        ],
        [
          [1, -2, -1],
          [3, 4, -6],
        ],
        [
          [3, 1, 6],
          [1, -8, -3],
        ],
        [
          [2, -3, -6],
          [1, -1, -4],
        ],
        [
          [1, 4, 2],
          [2, -5, -4],
        ],
        [
          [4, 2, 8],
          [1, -6, -1],
        ],
        [
          [1, -6, -2],
          [2, 0, -2],
        ],
        [
          [2, 3, 2],
          [4, -3, -8],
        ],
        [
          [5, 0, -10],
          [1, 4, -1],
        ],
        [
          [1, 7, 3],
          [1, -9, -5],
        ],
        [
          [2, -5, -4],
          [3, -4, -3],
        ],
      ] as [Root, Root][],
      i,
    );
    const x = p[1] + (cube(p, p[1] + 8) ? 8 : 27);
    const zeroP = p[1] + (-p[2] / p[0]) ** 3;
    const zeroQ = r[1] + (r[2] / r[0]) ** 2;
    // Points around the zero of q
    const roots = [0, 1, -r[2] / r[0], -r[2] / r[0] + 1, -r[2] / r[0] + 2];
    const xs = [...new Set(roots)].sort((a, b) => a - b).map((v) => r[1] + v * v);
    return q(
      `Compare the signs of two radical functions. The rule of p is p(x) = ${rootRule("∛", p)}. The function q is an increasing square root function. Its graph starts at the first of these points: ${list(xs.map((v) => pt(v, square(r, v))))}.`,
      [
        ["p is positive for x > n. Enter n", zeroP],
        ["q is positive for x > m. Enter m", zeroQ],
        [`p(${num(x)})`, cube(p, x)],
        greater("Which function has the smaller x-intercept?", "p", "q", -zeroP, -zeroQ),
        allInputs(0),
      ],
      "A function can change its sign at an x-intercept. Solve p(x) = 0. For q, look for an output of 0.",
    );
  },
);

// ---------- 1012: piecewise functions with an exponential part ----------

const power = (n: number, d: number, x: number) => Math.pow(d / n, -x);
const base = (n: number, d: number) => `(${n}/${d})ˣ`;
const JOIN = ["The two parts meet", "The graph jumps up", "The graph jumps down"];
const join = (c: number, left: number, right: number): Field => [
  `Graph at x = ${num(c)}, from left to right`,
  JOIN[Math.abs(left - right) < 1e-9 ? 0 : right > left ? 1 : 2],
  JOIN,
];
const END = ["Increases without bound", "Decreases without bound", "Approaches one number"];
const WAYS = [
  "Decreases, then increases",
  "Increases, then decreases",
  "Decreases on both parts",
  "Increases on both parts",
];
const HAS = ["Only f", "Only g", "Both f and g", "Neither f nor g"];

const piecewise = rotate(
  (i) => {
    const [n, d, c, m, b, e] = at(
      [
        [1, 2, -1, 2, 4, -4],
        [1, 3, 0, 3, 4, -2],
        [3, 4, 0, 3, 1, -2],
        [1, 2, -2, 1, 1, -5],
        [1, 4, -1, 2, 6, -3],
        [1, 2, 0, 4, 3, -3],
        [2, 3, 0, 1, -2, -2],
        [1, 3, -1, 5, 8, -3],
        [1, 2, 1, 2, -3, -2],
        [2, 5, 0, 2, 1, -1],
        [1, 4, 0, 1, 5, -2],
        [1, 3, -2, 3, 6, -4],
      ],
      i,
    );
    const left = power(n, d, c);
    const right = m * c + b;
    return q(
      `Analyze the piecewise function f. For x < ${num(c)}, f(x) = ${base(n, d)}. For x ≥ ${num(c)}, f(x) = ${line(m, b)}. ${FRACTION}`,
      [
        [`f(${num(e)})`, power(n, d, e)],
        [`Number that the exponential part approaches at x = ${num(c)}`, left],
        [`f(${num(c)})`, right],
        join(c, left, right),
        [
          "Lower end of the range of f (f can reach it or only come near it)",
          Math.min(left, right),
        ],
      ],
      "Select the rule from the inequality before you calculate. At the boundary, calculate both rules. One gives an open point and one gives a closed point.",
    );
  },
  (i) => {
    const [n, d, k, c, m, b, e] = at(
      [
        [1, 2, 3, -1, -1, 2, -3],
        [1, 3, 4, 0, -2, 3, -2],
        [1, 2, 6, -2, -1, 0, -4],
        [1, 4, 5, 0, -3, 6, -1],
        [1, 2, 8, -1, -2, 1, -4],
        [1, 3, 10, -1, -3, 4, -3],
        [1, 2, 5, 0, -4, 2, -2],
        [1, 4, 9, -1, -2, 3, -2],
        [1, 3, 2, 0, -1, 4, -1],
        [1, 2, 9, -3, -5, -10, -5],
        [1, 5, 7, 0, -2, 5, -1],
        [1, 2, 4, -1, -4, 2, -2],
      ],
      i,
    );
    const left = k - power(n, d, c);
    const right = m * c + b;
    return q(
      `Analyze the piecewise function f. For x < ${num(c)}, f(x) = −${base(n, d)} + ${k}. The minus sign is outside the power. For x ≥ ${num(c)}, f(x) = ${line(m, b)}. ${FRACTION}`,
      [
        [`f(${num(e)})`, k - power(n, d, e)],
        [`Number that the exponential part approaches at x = ${num(c)}`, left],
        [`f(${num(c)})`, right],
        ["x-intercept of the linear part", -b / m],
        join(c, left, right),
      ],
      "Calculate the power first. Then change its sign and add the constant. The rule with ≥ gives the output at the boundary.",
    );
  },
  (i) => {
    const [n, d, k, c, m, b, e] = at(
      [
        [1, 2, 3, 0, 2, 4, 2],
        [1, 3, -2, -1, -1, 0, 1],
        [1, 2, -4, -2, 3, 6, 1],
        [1, 4, 1, 0, -2, 5, 1],
        [1, 2, 5, -1, 1, 3, 3],
        [2, 3, -1, 0, -3, -2, 2],
        [1, 5, 2, -1, 4, 11, 1],
        [1, 3, 6, 0, -5, 7, 2],
        [3, 4, -3, 0, 2, -2, 2],
        [1, 2, 0, -3, -2, 1, 2],
        [1, 10, 4, 0, 6, 1, 1],
        [2, 5, -5, 0, -4, -1, 2],
      ],
      i,
    );
    const left = m * c + b;
    const right = power(n, d, c) + k;
    return q(
      `Analyze the piecewise function f. For x < ${num(c)}, f(x) = ${line(m, b)}. For x ≥ ${num(c)}, f(x) = ${sum([1, base(n, d)], [k, ""])}. ${FRACTION}`,
      [
        [`f(${num(c)})`, right],
        [`f(${num(e)})`, power(n, d, e) + k],
        ["Number that f(x) approaches as x increases without bound", k],
        ["f(x) as x decreases without bound", END[m > 0 ? 1 : 0], END],
        join(c, left, right),
      ],
      "Use the linear rule for the left end and the exponential rule for the right end. Think about a power of a fraction when the exponent becomes large.",
    );
  },
  (i) => {
    // [n, d, c, m, b] for f. g is an exponential graph, or a parabola (last number is 1).
    const [n, d, c, m, b, k, g] = at(
      [
        [1, 2, -1, 2, 4, 2, 0],
        [1, 3, 0, 2, 5, 1, 1],
        [1, 2, 0, 3, 1, -1, 1],
        [1, 4, 0, 1, 3, 0, 0],
        [1, 3, -1, 1, 4, -3, 1],
        [1, 2, -2, 4, 9, 3, 0],
        [1, 4, -1, 3, 8, -2, 1],
        [1, 2, 0, 2, 0, -2, 0],
        [3, 4, 0, 1, 6, 4, 1],
        [1, 2, -1, 5, 9, 1, 0],
        [1, 3, 0, 4, 1, -4, 0],
        [2, 3, 0, 2, 3, 2, 1],
      ],
      i,
    );
    const left = power(n, d, c);
    const right = m * c + b;
    const least = right <= left + 1e-9;
    const rule = (x: number) => (g ? (x - 1) ** 2 + k : 2 ** x + k);
    const marks = g
      ? `It is a parabola with its lowest point at ${pt(1, k)}. It goes through ${pt(0, k + 1)} and ${pt(3, k + 4)}`
      : `It goes through ${pt(0, k + 1)}, ${pt(1, k + 2)} and ${pt(2, k + 4)}. To the left, it comes near the line y = ${num(k)} but does not touch it`;
    return q(
      `Compare f and g. For x < ${num(c)}, f(x) = ${base(n, d)}. For x ≥ ${num(c)}, f(x) = ${line(m, b)}. The graph shows g. ${marks}. ${FRACTION}`,
      [
        ["f(0) − g(0)", b - (k + 1)],
        [`f(${num(c - 2)})`, power(n, d, c - 2)],
        [`f(${num(c)})`, right],
        [
          "Which functions have a least output that they reach?",
          HAS[least ? (g ? 2 : 0) : g ? 1 : 3],
          HAS,
        ],
        ["g(x) as x decreases without bound", END[g ? 0 : 2], END],
      ],
      "Find the output of f at zero from the correct rule. For the least output of f, check if the lowest point is closed or open.",
      curve(samples(g ? -2 : -5, g ? 4 : 3, 60, rule), `The graph of g. ${marks}.`),
    );
  },
  (i) => {
    // Both parts give the output v. [base, sign, shift, boundary, slope, constant, left input]
    const [d, s, k, c, m, b, e] = at(
      [
        [2, 1, 0, -1, 2, 4, -3],
        [3, -1, 5, 0, -2, 6, -2],
        [2, 1, 1, 0, 3, 2, -2],
        [2, -1, 4, -1, -3, 1, -4],
        [3, 1, -2, -1, 4, 5, -2],
        [4, -1, 3, 0, -1, 2, -1],
        [4, 1, 0, 0, 5, 1, -2],
        [5, -1, 6, 0, -1, 5, -1],
        [2, 1, -3, -2, 1, 3, -5],
        [2, -1, 1, 0, -2, 0, -4],
        [3, 1, 2, 0, 2, 5, -3],
        [3, -1, 7, -1, -4, 0, -2],
      ],
      i,
    );
    const v = s * d ** -e + k;
    const right = m * c + b;
    const limit = s * d ** -c + k;
    // The line continues in its direction, so it reaches v only on one side of the boundary.
    const x = (v - b) / m;
    return q(
      `Analyze the piecewise function f. For x < ${num(c)}, f(x) = ${s < 0 ? "−" : ""}${base(1, d)}${k ? (k > 0 ? ` + ${k}` : ` − ${-k}`) : ""}. For x ≥ ${num(c)}, f(x) = ${line(m, b)}. Two inputs have the output ${num(v)}. ${FRACTION}`,
      [
        [`Input on the exponential part with output ${num(v)}`, e],
        [`Input on the linear part with output ${num(v)}`, x],
        ["Behavior of f from left to right", WAYS[s > 0 ? 0 : 1], WAYS],
        join(c, limit, right),
      ],
      "Make a table for the exponential part with whole-number inputs. For the linear part, solve an equation. Check that each input belongs to its part.",
    );
  },
);

// ---------- 1013: logarithmic rule from a graph ----------

const logAt = (b: number, x: number) => Math.log(x) / Math.log(b);
type Log = [a: number, b: number, h: number, k: number];
const logRule = ([a, b, h, k]: Log) =>
  sum([a, `${Math.abs(a) === 1 ? "" : " "}${log(b, inside(h))}`], [k, ""]);
const logValue = ([a, b, h, k]: Log, x: number) => tidy(a * logAt(b, x - h) + k);
const logCurve = (r: Log, stop: number, name: string, marks: string) => {
  const start = Math.max(r[1] ** -3, 0.03);
  // More points near the asymptote, where the curve is steep
  const points = Array.from({ length: 81 }, (_, j): [number, number] => {
    const x = start * (stop / start) ** (j / 80);
    return [round(r[2] + x, 4), round(logValue(r, r[2] + x), 4)];
  });
  return curve(points, `The graph of ${name}. ${marks}.`);
};
const NEAR = (h: number) =>
  h === 0
    ? "It comes near the y-axis but does not touch it"
    : `It comes near the line x = ${num(h)} but does not touch it`;

const logFromGraph = rotate(
  (i) => {
    const [b, k, e] = at(
      [
        [4, 5, 2],
        [5, 3, -1],
        [5, -2, 2],
        [2, 4, 3],
        [3, -4, 2],
        [6, 2, -1],
        [2, -3, 5],
        [10, 1, 2],
        [3, 6, -2],
        [8, -5, 2],
        [4, -1, 3],
        [7, 4, 2],
      ],
      i,
    );
    const rule: Log = [1, b, 0, k];
    const right = logRule(rule);
    const x = b ** e;
    const marks = `It goes through ${pt(1, k)} and ${pt(b, k + 1)}. ${NEAR(0)}`;
    return q(
      `The graph shows g. It is a vertical shift of y = ${log(b, "x")}. ${marks}. Write the rule of g. Then use it.`,
      [
        [
          "Rule of g: g(x) =",
          right,
          place(i, right, [logRule([1, b, 0, -k]), logRule([1, b, -k, 0]), logRule([k, b, 0, 0])]),
        ],
        [`g(${e < 0 ? `1/${b ** -e}` : comma(x)})`, k + e],
        [`Input that gives the output ${num(k - 2)}. You can enter a fraction`, b ** -2],
      ],
      "Compare the graph with the parent graph at x = 1. The parent graph has the output 0 there.",
      logCurve(rule, b + 2, "g", marks),
    );
  },
  (i) => {
    const [b, h] = at(
      [
        [3, 2],
        [4, -1],
        [2, 3],
        [5, -2],
        [6, 1],
        [3, -4],
        [10, 2],
        [2, -5],
        [7, -3],
        [4, 5],
        [8, -6],
        [5, 4],
      ],
      i,
    );
    const rule: Log = [1, b, h, 0];
    const marks = `It goes through ${pt(h + 1, 0)} and ${pt(h + b, 1)}. ${NEAR(h)}`;
    return q(
      `The graph shows g(x) = log_b(x − h), where b is the base. ${marks}. Find b and h. Then use the rule.`,
      [
        ["Value of h", h],
        ["Base b", b],
        [`g(${num(h + b * b)})`, 2],
        [`Input that gives the output −1. You can enter a fraction or a decimal`, h + 1 / b],
      ],
      "The vertical asymptote of a parent graph is x = 0. Find how far it moved. Then write the second point as a power equation.",
      logCurve(rule, b + 2, "g", marks),
    );
  },
  (i) => {
    const [a, b, k, m, e] = at(
      [
        [2, 3, 1, 1, 2],
        [-1, 2, 3, 2, 3],
        [3, 2, -4, 2, 4],
        [-2, 4, 5, 1, 2],
        [4, 5, -3, 1, 2],
        [-3, 3, 2, 1, 2],
        [2, 2, -5, 3, 5],
        [-4, 10, 6, 1, 2],
        [5, 4, -2, 1, 3],
        [-2, 2, -1, 3, 4],
        [3, 6, 4, 1, 2],
        [-5, 3, 7, 2, 3],
      ],
      i,
    );
    const rule: Log = [a, b, 0, k];
    const marks = `It goes through ${pt(1, k)} and ${pt(b ** m, a * m + k)}. ${NEAR(0)}`;
    return q(
      `The graph shows g(x) = a ${log(b, "x")} + k. ${marks}. Find a and k. Then use the rule.`,
      [
        ["Value of k", k],
        ["Value of a", a],
        [`g(${comma(b ** e)})`, a * e + k],
      ],
      `Start with the point where x = 1, because the logarithm of 1 is 0. Then find ${log(b, String(b ** m))} for the other point.`,
      logCurve(rule, b ** m + 2, "g", marks),
    );
  },
  (i) => {
    const [b, m, k] = at(
      [
        [3, 2, -1],
        [2, 3, 2],
        [4, 2, -2],
        [5, 1, 1],
        [2, 4, -3],
        [6, 1, -2],
        [3, 1, 3],
        [10, 1, -1],
        [4, 1, 2],
        [7, 1, -1],
        [5, 2, -2],
        [2, 2, 4],
      ],
      i,
    );
    const rule: Log = [1, b, 0, k];
    const marks = `It goes through ${pt(1, k)} and ${pt(b ** m, k + m)}. ${NEAR(0)}`;
    return q(
      `The graph shows g(x) = log_b(x) + k, where b is the base. ${marks}. Find the rule and the x-intercept. ${FRACTION}`,
      [
        ["Value of k", k],
        ["Base b", b],
        ["x-intercept of g", b ** -k],
      ],
      "Use the point where x = 1 to find k. Subtract k from the other output. Then write an equation with a power of b.",
      logCurve(rule, b ** m + 2, "g", marks),
    );
  },
  (i) => {
    const [a, b, h] = at(
      [
        [2, 3, 1],
        [-1, 4, -2],
        [3, 2, -4],
        [-2, 5, 3],
        [4, 3, -1],
        [-3, 2, 2],
        [2, 6, -5],
        [-4, 3, 4],
        [5, 2, 6],
        [-1, 10, -3],
        [3, 5, 5],
        [-2, 7, -6],
      ],
      i,
    );
    const rule: Log = [a, b, h, 0];
    const marks = `It goes through ${pt(h + 1, 0)} and ${pt(h + b, a)}. ${NEAR(h)}`;
    const right = logRule(rule);
    return q(
      `The graph shows a stretched and shifted logarithmic function g with the base ${b}. ${marks}. The graph has no vertical shift. Write the rule of g. Then use it.`,
      [
        [
          "Rule of g: g(x) =",
          right,
          place(i, right, [
            logRule([a, b, -h, 0]),
            logRule([-a, b, h, 0]),
            logRule([-a, b, -h, 0]),
          ]),
        ],
        [`g(${num(h + b * b)})`, 2 * a],
        ["The domain is x > n. Enter n", h],
        [
          `Input that gives the output ${num(-a)}. You can enter a fraction or a decimal`,
          h + 1 / b,
        ],
      ],
      "The asymptote shows the horizontal shift. At one base unit to the right of the asymptote, the parent output is 1. Compare the given output with 1.",
      logCurve(rule, b + 2, "g", marks),
    );
  },
);

// ---------- 1014: two logarithmic functions ----------

const MOVE = [
  "f(x) → ∞ and g(x) → ∞",
  "f(x) → ∞ and g(x) → −∞",
  "f(x) → −∞ and g(x) → ∞",
  "f(x) → −∞ and g(x) → −∞",
];
const moves = (label: string, f: number, g: number): Field => [
  label,
  MOVE[(f > 0 ? 0 : 2) + (g > 0 ? 0 : 1)],
  MOVE,
];
const TOWARD = "Outputs near the vertical asymptote of each function, from the right";
const RIGHT = "End behavior of the two functions as x → ∞";

const twoLogs = rotate(
  (i) => {
    const [f, g] = at(
      [
        [
          [1, 10, 4, 0],
          [-1, 10, 0, 0],
        ],
        [
          [-1, 3, -2, 0],
          [1, 2, 0, 0],
        ],
        [
          [-2, 5, 1, 0],
          [-1, 4, 3, 0],
        ],
        [
          [1, 2, -3, 0],
          [2, 3, -1, 0],
        ],
        [
          [3, 4, 2, 0],
          [-2, 2, 1, 0],
        ],
        [
          [-1, 6, 5, 0],
          [1, 5, -2, 0],
        ],
        [
          [-1, 2, 3, 0],
          [-3, 3, 2, 0],
        ],
        [
          [1, 3, -4, 0],
          [1, 6, -4, 0],
        ],
        [
          [2, 10, -1, 0],
          [-1, 3, -3, 0],
        ],
        [
          [-2, 4, 6, 0],
          [1, 10, 1, 0],
        ],
        [
          [-3, 2, 0, 0],
          [-1, 5, -1, 0],
        ],
        [
          [1, 5, 2, 0],
          [2, 2, 3, 0],
        ],
      ] as [Log, Log][],
      i,
    );
    const marks = `It goes through ${pt(g[2] + 1, 0)} and ${pt(g[2] + g[1], g[0])}. ${NEAR(g[2])}`;
    return q(
      `Compare two logarithmic functions. The rule of f is f(x) = ${logRule(f)}. The graph shows g. ${marks}.`,
      [
        ["Vertical asymptote of f: x =", f[2]],
        ["x-intercept of f", f[2] + 1],
        greater("Which function has the greater x-intercept?", "f", "g", f[2], g[2]),
        moves(TOWARD, -f[0], -g[0]),
        moves(RIGHT, f[0], g[0]),
      ],
      "Find where the argument of the logarithm is 0 and where it is 1. Then look at the sign in front of the logarithm.",
      logCurve(g, g[1] + 2, "g", marks),
    );
  },
  (i) => {
    // The input x gives a simple value for both functions.
    const [f, c, x] = at(
      [
        [[1, 10, -7, 0], 3, 3],
        [[1, 2, 1, 3], 5, 5],
        [[1, 3, -5, 1], 2, 4],
        [[2, 5, 3, -1], 2, 8],
        [[1, 2, -7, -2], 3, 9],
        [[3, 4, 2, 0], 6, 6],
        [[1, 6, 0, 2], 36, 6],
        [[2, 3, 4, 1], 13, 13],
        [[1, 4, -12, 3], 2, 4],
        [[2, 2, 0, -4], 16, 4],
        [[1, 5, -9, 0], 4, 16],
        [[2, 10, 6, 5], 2, 16],
      ] as [Log, number, number][],
      i,
    );
    const shown = c > 10 ? [-1, 0, 1] : [-1, 0, 1, 3];
    const cells = shown.map((v) => `(${v < 0 ? `1/${c}` : comma(c ** v)}, ${num(v)})`);
    return q(
      `Compare two logarithmic functions. The rule of f is f(x) = ${logRule(f)}. The table of g(x) = log_b(x) gives the points ${list(cells)}. Find the base b and compare the functions.`,
      [
        ["Base b of g", c],
        ["Vertical asymptote of f: x =", f[2]],
        [`f(${num(x)})`, logValue(f, x)],
        [`g(${num(x)})`, tidy(logAt(c, x))],
        [
          "Which function has an output for more inputs?",
          f[2] < 0 ? "f" : f[2] > 0 ? "g" : "The domains are equal",
          ["f", "g", "The domains are equal"],
        ],
      ],
      "In the table, find the input that has the output 1. For f, solve the inequality argument > 0.",
    );
  },
  (i) => {
    const [b, k, s, g] = at(
      [
        [3, -2, 1, [1, 2, 0, -2]],
        [2, 3, 1, [1, 3, 0, 1]],
        [4, 1, 1, [-1, 2, 0, 1]],
        [2, -4, 1, [1, 4, 0, -2]],
        [5, 2, -1, [-1, 5, 0, 1]],
        [10, -1, 1, [2, 3, 0, -4]],
        [3, 1, -1, [1, 2, 0, 1]],
        [6, -1, -1, [-1, 3, 0, -1]],
        [2, 5, -1, [1, 5, 0, -2]],
        [7, -1, 1, [1, 7, 0, -1]],
        [5, -2, -1, [-2, 2, 0, -4]],
        [2, 3, -1, [-1, 8, 0, 1]],
      ] as [number, number, number, Log][],
      i,
    );
    const f: Log = [s, b, 0, k];
    const zero = b ** (-k / s);
    const x = zero === b * b ? b ** 3 : b * b;
    const zeroG = g[1] ** (-g[3] / g[0]);
    const marks = `It goes through ${pt(1, g[3])} and (${zeroG < 1 ? `1/${round(1 / zeroG, 0)}` : num(zeroG)}, 0). ${NEAR(0)}`;
    return q(
      `Compare two logarithmic functions. The rule of f is f(x) = ${logRule(f)}. The graph shows g. ${marks}. ${FRACTION}`,
      [
        ["x-intercept of f", zero],
        [`f(${x})`, logValue(f, x)],
        greater("Which function has the greater x-intercept?", "f", "g", zero, zeroG),
        greater("Which function has the greater output at x = 1?", "f", "g", k, g[3]),
        moves(RIGHT, f[0], g[0]),
      ],
      "Make f(x) equal to 0 and isolate the logarithm. Then write the equation in exponential form.",
      logCurve(g, Math.max(zeroG, g[1], 4) + 2, "g", marks),
    );
  },
  (i) => {
    // f is a rule. g is described by its features.
    const [f, e, h, p] = at(
      [
        [[2, 3, 1, -1], 2, -2, 4],
        [[-1, 2, -3, 5], 3, 1, 1],
        [[3, 2, 4, 2], 2, 0, 8],
        [[-2, 5, 0, 6], 1, -4, 4],
        [[1, 4, -6, -3], 2, -8, 2],
        [[-3, 3, 2, 1], 1, 4, -6],
        [[4, 10, -5, -7], 1, -5, -1],
        [[-1, 6, 3, 0], 2, 1, -2],
        [[2, 7, -1, 4], 1, 2, 9],
        [[-2, 4, 5, 3], 2, 3, -1],
        [[5, 2, 6, -9], 3, 4, 6],
        [[-4, 3, -2, 8], 2, -7, -3],
      ] as [Log, number, number, number][],
      i,
    );
    const x = f[2] + f[1] ** e;
    const value = logValue(f, x);
    // Two of three functions g do not change like f.
    const up = i % 3 === 2 ? f[0] > 0 : f[0] < 0;
    return q(
      `Compare two logarithmic functions. The rule of f is f(x) = ${logRule(f)}. The function g has the domain x > ${num(h)}. It ${up ? "increases" : "decreases"} on its full domain, and g(${num(x)}) = ${num(p)}.`,
      [
        [`f(${num(x)})`, value],
        [`f(${num(x)}) − g(${num(x)})`, value - p],
        ["Distance between the two vertical asymptotes, in units", Math.abs(f[2] - h)],
        moves(TOWARD, -f[0], up ? -1 : 1),
      ],
      "Put the input in the argument first. Then write the argument as a power of the base. The domain tells you the asymptote of g.",
    );
  },
  (i) => {
    const [b, m, k, s, g] = at(
      [
        [2, 2, 1, 1, [1, 3, -9, 0]],
        [3, 1, -2, 1, [-1, 2, -4, 1]],
        [5, 1, 4, -1, [2, 2, -2, 1]],
        [2, 3, -5, 1, [1, 4, -4, -3]],
        [10, 1, 3, 1, [-2, 3, -3, 4]],
        [4, 2, 0, -1, [1, 2, -16, -7]],
        [3, 2, 1, 1, [2, 4, -4, 1]],
        [6, 1, -3, -1, [-1, 3, -9, -1]],
        [2, 4, 2, -1, [-2, 2, -8, 5]],
        [7, 1, 5, 1, [1, 7, -7, 4]],
        [4, 1, -1, 1, [-1, 5, -5, 1]],
        [3, 3, 2, -1, [3, 3, -3, -5]],
      ] as [number, number, number, number, Log][],
      i,
    );
    const f: Log = [s, b, -(b ** m), k];
    const y = logValue(g, 0);
    const marks = `It goes through ${pt(g[2] + 1, g[3])} and ${pt(0, y)}. ${NEAR(g[2])}`;
    return q(
      `Compare two logarithmic functions. The rule of f is f(x) = ${logRule(f)}. The graph shows g. ${marks}.`,
      [
        ["Vertical asymptote of f: x =", f[2]],
        ["y-intercept of f", s * m + k],
        greater("Which function has the greater y-intercept?", "f", "g", s * m + k, y),
        [
          "Which vertical asymptote is farther to the left?",
          f[2] < g[2]
            ? "Asymptote of f"
            : f[2] > g[2]
              ? "Asymptote of g"
              : "They are the same line",
          ["Asymptote of f", "Asymptote of g", "They are the same line"],
        ],
        moves(RIGHT, f[0], g[0]),
      ],
      "Use x = 0 in the rule of f and write the argument as a power of the base. Read the same point on the graph of g.",
      logCurve(g, -g[2] + 3, "g", marks),
    );
  },
);

// ---------- 1015: natural logarithmic and exponential form ----------

const FOUR = "to four decimal places";
const sup = (text: string) =>
  [...text].map((c) => ({ "−": "⁻", x: "ˣ" })[c] ?? "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]).join("");
const e = (exponent: string) =>
  /^−?[\dx]+$/.test(exponent) ? `e${sup(exponent)}` : `e^(${exponent})`;

const convert = rotate(
  (i) => {
    const [a, n, k] = at(
      [
        [14, 1.7347, 7],
        [3, 0.3345, -4],
        [50, 2.115, 12],
        [0.2, 1.286, -9],
        [25, 0.804, 5],
        [8, 3.142, -2],
        [0.05, 2.631, 15],
        [120, 0.517, -6],
        [36, 1.908, 20],
        [0.7, 2.449, -11],
        [500, 1.063, 8],
        [72, 0.926, -3],
      ],
      i,
    );
    const forms = [`x = ln ${a}`, `${a} = ln x`, `x = e^${a}`, `x = ln(${a}e)`];
    return q(
      `Convert each equation. First write eˣ = ${a} in logarithmic form. Then solve ln x = ${n} by a change to exponential form. Last, use the same relationship to simplify ln(${e(num(k))}).`,
      [
        [`Logarithmic form of eˣ = ${a}`, forms[0], place(i, forms[0], forms.slice(1))],
        [`x for ln x = ${n}, ${FOUR}`, round(Math.exp(n), 4)],
        [`ln(${e(num(k))}) =`, k],
      ],
      "The natural logarithm has the base e. A logarithm is the exponent. Use this fact to change each form.",
    );
  },
  (i) => {
    const [c, k, m, r, n, s] = at(
      [
        [5, 8, 3, 6, 1, 7],
        [4, 9, 2, 5, 1, 12],
        [2, 15, 5, 15, -1, 4],
        [6, 7, 4, 2, 1, 30],
        [3, 14, 2, -3, 1, 9],
        [7, 5, 10, 4, -1, 25],
        [8, 12, 4, 7, 1, 16],
        [9, 4, 2, -7, 1, 40],
        [10, 2.5, 5, 9, -1, 18],
        [12, 6, 3, -6, 1, 11],
        [15, 3, 8, 6, 1, 45],
        [11, 13, 5, -8, -1, 60],
      ],
      i,
    );
    return q(
      `Convert each equation. First write ${c}eˣ = ${tidy(c * k)} as x = ln M. Then write ${m} ln x = ${num(r)} as x = eᴺ. Last, simplify ${e(`${n < 0 ? "−" : ""}ln ${s}`)}. ${FRACTION}`,
      [
        ["Number M", k],
        ["Exponent N", r / m],
        [`Value of x for ${m} ln x = ${num(r)}, ${FOUR}`, round(Math.exp(r / m), 4)],
        [`${e(`${n < 0 ? "−" : ""}ln ${s}`)} =`, s ** n],
      ],
      "Divide by the coefficient first. The power or the logarithm must be alone before you change the form.",
    );
  },
  (i) => {
    const [n, a, b, k, turn] = at(
      [
        [4, 1, 3, 6, 0],
        [7, 2, -5, -8, 1],
        [2, 4, 9, 10, 0],
        [-3, 3, 4, 5, 1],
        [5, 5, -2, -7, 0],
        [9, 1, -6, 13, 1],
        [-2, 6, 7, -5, 0],
        [3, 8, -1, 17, 1],
        [6, 2, 11, -10, 0],
        [-4, 7, -3, 4, 1],
        [8, 4, 1, 21, 0],
        [-5, 10, 3, -14, 1],
      ],
      i,
    );
    const body = line(a, -b);
    // The first form is correct.
    const forms = [
      `ln(${body}) = ${num(n)}`,
      `ln(${num(n)}) = ${body}`,
      `ln(${line(a, 0)}) ${b > 0 ? "−" : "+"} ${Math.abs(b)} = ${num(n)}`,
      `ln(${body}) = e${sup(num(n))}`,
    ];
    return q(
      `Write ${turn ? `${body} = ${e(num(n))}` : `${e(num(n))} = ${body}`} in logarithmic form. Then find the numbers that are possible for x in the logarithm. Last, simplify ln(1/${e(String(Math.abs(k)))}) ${k > 0 ? "+" : "−"} ln(${e("2")}). ${FRACTION}`,
      [
        ["Logarithmic form", forms[0], place(i, forms[0], forms.slice(1))],
        ["The logarithm is defined for x > c. Enter c", b / a],
        ["Value of the last expression", -Math.abs(k) + (k > 0 ? 2 : -2)],
      ],
      "The full result of the power becomes the argument of the logarithm. Then make this argument greater than 0. A fraction 1/eⁿ is a power with a negative exponent.",
    );
  },
  (i) => {
    const [a, b, c, k] = at(
      [
        [2, 1, 9, 3],
        [3, -4, 20, 5],
        [5, 2, 0.4, 2],
        [4, -7, 60, 7],
        [-1, 6, 12, 4],
        [2, -9, 0.3, 6],
        [6, 5, 35, 8],
        [-3, 8, 2, 9],
        [7, -1, 90, 11],
        [-2, 3, 0.6, 10],
        [8, 9, 150, 12],
        [-5, 4, 75, 13],
      ],
      i,
    );
    const body = line(a, b);
    const s = i % 2 ? 1 / 2 : 1 / 3;
    return q(
      `Write ${e(body)} = ${c} in logarithmic form as ln M = Ax + B. Do not solve for x. Then simplify ln(${i % 2 ? "√" : "∛"}e) and ${e(`ln ${k}`)}. ${FRACTION}`,
      [
        ["Number M", c],
        ["Coefficient A", a],
        ["Constant B", b],
        [`ln(${i % 2 ? "√" : "∛"}e) =`, s],
        [`${e(`ln ${k}`)} =`, k],
      ],
      "The full exponent is the value of the logarithm. A root of e is e with a fraction exponent.",
    );
  },
  (i) => {
    const [a, b, c, k, r] = at(
      [
        [3, 0, 2, 4, 8],
        [1, 5, 1.5, 3, -6],
        [2, 0, -1, 5, 10],
        [1, -4, 2.2, 2, 14],
        [5, 0, 3, 6, -12],
        [1, 7, 0.6, 7, 21],
        [4, 0, 1.8, 3, -15],
        [1, -9, 2.7, 4, 20],
        [8, 0, -0.5, 9, 27],
        [1, 2, 3.1, 2, -18],
        [10, 0, 4, 5, 35],
        [1, -6, 1.2, 8, 16],
      ],
      i,
    );
    const body = line(a, b);
    const right = `${body} = e^${num(c)}`;
    const others = [`${body} = ${num(c)}e`, `e^(${body}) = ${num(c)}`, `${body} = ln(${num(c)})`];
    const x = (Math.exp(c) - b) / a;
    return q(
      `Write ln(${body}) = ${num(c)} in exponential form. Then find x with a calculator. Last, simplify (ln(e${sup(num(r))}))/${k}. ${FRACTION}`,
      [
        ["Exponential form", right, place(i, right, others)],
        [`Value of x, ${FOUR}`, round(x, 4)],
        ["Value of the last expression", r / k],
      ],
      "The value of the logarithm is the exponent of e. The full argument is the result of the power.",
    );
  },
);

// ---------- 1016: natural logarithmic equations ----------

const VALID = [
  "Only the smaller candidate",
  "Only the larger candidate",
  "Both candidates",
  "No candidate",
];
const ln = (body: string) => (body === "x" ? "ln x" : `ln(${body})`);
const lnEquation = rotate(
  (i) => {
    const [n, a, c] = at(
      [
        [6, 7, 2],
        [2, 3, 4],
        [4, 7, 0.5],
        [3, 2, -1],
        [5, 4, 1],
        [2, 9, 3],
        [8, 6, 0.25],
        [3, 8, 2],
        [10, 3, -0.2],
        [4, 11, 1.5],
      ],
      i,
    );
    const front = i % 2 ? `${n} ln(${a}x) = ${num(c * n * n)}` : `(1/${n}) ln(${a}x) = ${num(c)}`;
    const value = c * n;
    return q(
      `Solve ${front}. Isolate the logarithm before you change the equation to exponential form.`,
      [
        [`ln(${a}x) =`, tidy(value)],
        [`x, ${FOUR}`, round(Math.exp(value) / a, 4)],
        [`Argument ${a}x at the solution, ${FOUR}`, round(Math.exp(value), 4)],
      ],
      "Remove the number in front of the logarithm with the inverse operation. Keep all digits in the calculator until the end.",
    );
  },
  (i) => {
    const [a, b, k, m, c] = at(
      [
        [1, -5, 1, 0, 3],
        [2, 5, 3, 4, 10],
        [3, -4, 2, -1, 5],
        [1, 9, 4, 3, 7],
        [5, 2, 1, 6, 8.5],
        [4, -7, 5, -2, 3],
        [2, -1, 2, 9, 4],
        [6, 11, 3, 0, 9],
        [1, -12, 2, 5, 8],
        [7, 3, 4, -6, 6],
      ],
      i,
    );
    const v = (c - m) / k;
    return q(
      `Solve ${sum([k, `${k === 1 ? "" : " "}ln(${line(a, b)})`], [m, ""])} = ${num(c)}. Find the domain of the logarithm and check your solution. ${FRACTION}`,
      [
        ["Domain of the logarithm: x > n. Enter n", -b / a],
        [`ln(${line(a, b)}) =`, v],
        [`x, ${FOUR}`, round((Math.exp(v) - b) / a, 4)],
      ],
      "Isolate the logarithm. Then use the value of the logarithm as an exponent of e. The argument must be greater than 0.",
    );
  },
  (i) => {
    const [a, b, c, left] = at(
      [
        [2, 11, 9, 0],
        [5, 1, 4, 0],
        [2, 7, 6, 1],
        [4, 3, 5, 0],
        [6, 5, 3, 1],
        [8, 1, 7, 0],
        [2, 9, 2, 1],
        [3, 5, 8, 0],
        [7, 4, 1, 1],
        [1, 10, 3, 1],
      ],
      i,
    );
    const x = Math.exp(c / 2) / Math.sqrt(a * b);
    const s = left ? -1 : 1;
    const arg = (n: number) => sum([s * n, "x"]);
    return q(
      `Solve ${ln(arg(a))} + ${ln(arg(b))} = ${c}. Combine the logarithms and find both algebraic candidates. Then test each candidate in the original equation.`,
      [
        ["The combined equation is ln(Kx²) = C. Enter K", a * b],
        [`Larger candidate, ${FOUR}`, round(x, 4)],
        ["Which candidates are solutions?", VALID[left ? 0 : 1], VALID],
        [`Solution, ${FOUR}`, round(s * x, 4)],
      ],
      "Multiply the arguments to combine the logarithms. After you take square roots, check the sign of each original argument.",
    );
  },
  (i) => {
    // kind 0: ln x + ln(x + p). kind 1: ln(−x) + ln(p − x). kind 2: ln x + ln(p − x).
    const [kind, u, p] = at(
      [
        [0, 6, -4],
        [1, 2, 5],
        [2, 3, 10],
        [0, 3, 7],
        [1, 4, 6],
        [2, 5, 12],
        [0, 8, -3],
        [1, 1, 8],
        [2, 4, 11],
        [1, 5, 9],
      ],
      i,
    );
    const m = u * (kind === 2 ? p - u : u + p);
    const first = kind === 1 ? "−x" : "x";
    const second = kind ? `${p} − x` : line(1, p);
    const [low, high] = [
      [-(u + p), u],
      [-u, u + p],
      [u, p - u],
    ][kind];
    return q(
      `Solve ${ln(first)} + ln(${second}) = ln ${m}. Write one logarithm on each side. Solve the quadratic equation. Then test both candidates in the original equation.`,
      [
        ["Smaller candidate", low],
        ["Larger candidate", high],
        ["Which candidates are solutions?", VALID[[1, 0, 2][kind]], VALID],
      ],
      "Equal natural logarithms have equal arguments. Each argument in the original equation must be greater than 0.",
    );
  },
  (i) => {
    // ln(ax + b) = ln(cx + d) with one candidate
    const [a, b, c, d] = at(
      [
        [5, -3, 2, 9],
        [2, -9, 4, -5],
        [7, 4, 3, 24],
        [3, -10, 5, -4],
        [1, 8, 4, -7],
        [2, 1, 6, 13],
        [9, -2, 4, 13],
        [4, 3, 1, -6],
        [6, -11, 2, 9],
        [2, -7, 3, -5],
      ],
      i,
    );
    const x = (d - b) / (a - c);
    const arg = a * x + b;
    return q(
      `Solve ln(${line(a, b)}) − ln(${line(c, d)}) = 0. Find the algebraic candidate. Then test it in the original equation. ${FRACTION}`,
      [
        ["Algebraic candidate for x", x],
        [`Value of ${line(a, b)} at the candidate`, arg],
        [
          "Conclusion",
          arg > 0 ? "The candidate is the only solution" : "The equation has no solution",
          [
            "The candidate is the only solution",
            "The equation has no solution",
            "Each real number is a solution",
          ],
        ],
      ],
      "Move one logarithm to the other side. Equal logarithms have equal arguments. Then calculate the arguments at the candidate.",
    );
  },
  (i) => {
    // ln(ax) − ln b = c, or n ln x − ln b = c
    const [a, b, c, n] = at(
      [
        [6, 2, 3, 0],
        [1, 5, 3.5, 2],
        [10, 4, 1, 0],
        [1, 3, 5, 3],
        [9, 12, 2, 0],
        [1, 8, 3, 2],
        [4, 14, -1, 0],
        [1, 2, 7, 4],
        [15, 6, 0.5, 0],
        [1, 11, 6, 3],
      ],
      i,
    );
    const x = n ? (b * Math.exp(c)) ** (1 / n) : (b * Math.exp(c)) / a;
    return q(
      `Solve ${n ? `${n} ln x` : `ln(${a}x)`} − ln ${b} = ${num(c)}. Write the left side as one logarithm. Then change the equation to exponential form. ${FRACTION}`,
      [
        [`The combined equation is ln(Kx${n ? sup(String(n)) : ""}) = ${num(c)}. Enter K`, a / b],
        [`x, ${FOUR}`, round(x, 4)],
        [`Argument of the combined logarithm at the solution, ${FOUR}`, round(Math.exp(c), 4)],
      ],
      n
        ? "Move the coefficient to the exponent first. A difference of logarithms becomes the logarithm of a quotient."
        : "A difference of logarithms becomes the logarithm of a quotient. Simplify this quotient.",
    );
  },
);

// ---------- 1017: continuous compounding ----------

const MODEL = "Use A = Pe^(rt), with t in years.";
const TIME = "to the nearest hundredth of a year";
/** The time in years to change one balance to another at a rate in percent. */
const years = (from: number, to: number, r: number) => (Math.log(to / from) * 100) / r;
/** The deposit that gives a balance after a time in years. */
const deposit = (balance: number, r: number, t: number) => balance * Math.exp((-r * t) / 100);
const cents = (x: number) => Math.ceil(x * 100) / 100;

const compounding = rotate(
  (i) => {
    const [P, r, A, B, t] = at(
      [
        [4000, 3.4, 6000, 10000, 10],
        [750, 2.7, 2000, 1000, 5],
        [2500, 4.2, 4000, 8000, 6],
        [1200, 3.1, 1800, 5000, 8],
        [6000, 5.3, 9500, 20000, 12],
        [900, 2.4, 1500, 3000, 7],
        [3200, 4.8, 5000, 7500, 9],
        [15000, 3.6, 21000, 30000, 11],
        [500, 6.1, 1300, 2500, 4],
        [8400, 2.9, 10000, 12000, 3],
        [1750, 5.7, 4200, 9000, 15],
        [5600, 3.8, 7000, 16000, 14],
      ],
      i,
    );
    return q(
      `An account earns ${r}% interest per year, compounded continuously. ${MODEL} First, you deposit ${usd(P)} and want a balance of ${usd(A)}. Then find the least deposit that gives a balance of at least ${usd(B)} after ${t} years.`,
      [
        [`Time for the balance of ${usd(A)}, ${TIME}`, round(years(P, A, r), 2)],
        [
          `Least deposit for ${usd(B)}, in dollars. Round up to the next cent`,
          cents(deposit(B, r, t)),
        ],
      ],
      "Write the rate as a decimal. To find time, divide by the deposit first. To find a deposit, divide by the power of e.",
    );
  },
  (i) => {
    const [r, m, P, A] = at(
      [
        [4, 2, 3000, 4500],
        [2.5, 3, 800, 1000],
        [6, 2, 2200, 5000],
        [3.2, 4, 7000, 9100],
        [5.5, 3, 1600, 2700],
        [1.8, 2, 950, 1150],
        [7, 5, 4300, 9900],
        [4.6, 4, 12000, 17000],
        [3.9, 2, 640, 1000],
        [2.2, 3, 5100, 6400],
        [6.4, 4, 2750, 6000],
        [5.1, 5, 3900, 8800],
      ],
      i,
    );
    const name = { 2: "two", 3: "three", 4: "four", 5: "five" }[m];
    return q(
      `An account earns ${r}% interest per year, compounded continuously. ${MODEL} First, find how long a deposit takes to become ${name} times as large. Then find how long a deposit of ${usd(P)} takes to become ${usd(A)}. Also give its balance after the exact time from the first part.`,
      [
        [`Time to become ${name} times as large, ${TIME}`, round(years(1, m, r), 2)],
        [`Time from ${usd(P)} to ${usd(A)}, ${TIME}`, round(years(P, A, r), 2)],
        [
          `Balance of ${usd(P)} after the exact time (not rounded) of the first part, in dollars`,
          m * P,
        ],
      ],
      "The first time does not depend on the deposit. Write the final balance as a multiple of P and divide by P.",
    );
  },
  (i) => {
    const [P, r, A] = at(
      [
        [3500, 4.4, 5000],
        [1000, 2.6, 1500],
        [7200, 5.2, 12000],
        [450, 3.7, 1000],
        [9800, 6.3, 24000],
        [2600, 1.9, 3000],
        [5400, 4.9, 8000],
        [1300, 7.2, 5000],
        [620, 3.3, 900],
        [18000, 2.8, 24000],
        [2900, 5.8, 7700],
        [4100, 3.5, 6600],
      ],
      i,
    );
    const t = years(P, A, r);
    const n = Math.ceil(t);
    const wait = 4 + ((7 * i) % 12);
    return q(
      `Lina deposits ${usd(P)} in an account that earns ${r}% interest per year, compounded continuously. ${MODEL} The bank pays money only at the end of a full year. Lina wants at least ${usd(A)}. She also asks what deposit gives exactly this balance after ${wait} years.`,
      [
        [`Solution of A = ${usd(A)} for t, ${TIME}`, round(t, 2)],
        ["Smallest number of full years that Lina must wait", n],
        [
          `Deposit that becomes ${usd(A)} after ${wait} years, in dollars, to the nearest cent`,
          round(deposit(A, r, wait), 2),
        ],
      ],
      "Solve the equation for t with a natural logarithm. Then decide which whole number of years gives enough money.",
    );
  },
  (i) => {
    const [P, r, Q, s, A] = at(
      [
        [2000, 5, 2500, 3.5, 4000],
        [1200, 6.2, 1500, 4.5, 3000],
        [6000, 2.9, 5000, 4.1, 8000],
        [800, 6.6, 1100, 3.9, 2000],
        [3600, 5.4, 4500, 3.3, 7000],
        [10000, 2.1, 9000, 3.4, 13000],
        [700, 5.9, 900, 4.3, 1600],
        [3300, 4.7, 2700, 5.6, 5500],
        [5200, 3.1, 5900, 2.3, 7400],
        [1900, 6.8, 2400, 5.2, 6000],
        [8500, 2.6, 7700, 3.8, 11000],
        [1250, 4.9, 1000, 7.3, 2800],
      ],
      i,
    );
    const a = years(P, A, r);
    const b = years(Q, A, s);
    return q(
      `Two accounts use continuous compounding. Account 1 starts with ${usd(P)} and earns ${r}% per year. Account 2 starts with ${usd(Q)} and earns ${s}% per year. ${MODEL} The goal for each account is ${usd(A)}.`,
      [
        [`Time for Account 1, ${TIME}`, round(a, 2)],
        [`Time for Account 2, ${TIME}`, round(b, 2)],
        [
          "Which account gets to the goal first?",
          a < b ? "Account 1" : "Account 2",
          ["Account 1", "Account 2", "Both at the same time"],
        ],
      ],
      "Write one equation for each account. Divide by the start amount and take the natural logarithm of both sides.",
    );
  },
  (i) => {
    const [B, r, t, A] = at(
      [
        [5200, 4.1, 6, 8000],
        [1840, 3.2, 9, 2500],
        [9700, 5.6, 4, 15000],
        [3050, 2.3, 12, 4000],
        [760, 6.7, 5, 1900],
        [12400, 3.4, 8, 20000],
        [2150, 4.8, 10, 3300],
        [6900, 2.9, 7, 9000],
        [4480, 5.1, 3, 7600],
        [1320, 7.4, 11, 4000],
        [8250, 1.7, 14, 9500],
        [550, 6.2, 13, 1400],
      ],
      i,
    );
    return q(
      `Omar deposited money ${t} years ago. The account earns ${r}% interest per year, compounded continuously. The balance is now ${usd(B)}. ${MODEL} Omar makes no other deposit. He waits until the balance is ${usd(A)}.`,
      [
        ["First deposit, in dollars, to the nearest cent", round(deposit(B, r, t), 2)],
        [`Time from now until the balance is ${usd(A)}, ${TIME}`, round(years(B, A, r), 2)],
      ],
      "The present balance is the result of the first model. It is also the start amount of the second model.",
    );
  },
);

// ---------- 1018: complex fractions with two rational expressions ----------

/** The product (x + a)(x + b) as a polynomial. */
const quad = (a: number, b: number) => sum([1, "x²"], [a + b, "x"], [a * b, ""]);
const group = (part: string) => (part.includes(" ") ? `(${part})` : part);
const over = (top: string, bottom: string, under: string, base: string) =>
  `[${group(top)}/(${bottom})] / [${group(under)}/(${base})]`;
const NEG = "A number in the form can be negative.";
/** The full set of excluded values. The wrong sets have a wrong sign or a missing value. */
const excluded = (i: number, ...xs: number[]): Field => {
  const text = (values: number[]) => list([...new Set(values)].sort((a, b) => a - b).map(num));
  const right = text(xs);
  const flip = (k: number) => xs.map((x, j) => (j === k ? -x : x));
  const drop = (k: number) => xs.filter((_, j) => j !== k);
  const signs = [xs.map((x) => -x), ...xs.map((_, k) => flip((k + i) % xs.length))].map(text);
  const gaps = xs.map((_, k) => text(drop((k + i) % xs.length)));
  const other = (options: string[], used: string[]) =>
    options.filter((t, k) => t !== right && !used.includes(t) && options.indexOf(t) === k);
  const near = other(signs, []).slice(0, 2);
  const others = [...near, ...other(gaps, near)].slice(0, 3);
  return ["All excluded values of x", right, place(i, right, others)];
};

const complexFraction = rotate(
  (i) => {
    // ((x − a)(x + a)/(m(x − p))) / ((x + a)(x + s)/((x − p)(x + u)))
    const [a, m, p, s, u] = at(
      [
        [3, 6, 2, 7, 1],
        [5, 2, 4, 1, 3],
        [2, 3, 5, -6, 4],
        [4, 5, 1, 9, -7],
        [6, 4, 3, 2, 8],
        [7, 3, -2, 4, 5],
        [1, 7, 6, 8, -3],
        [8, 2, 5, -4, 6],
        [9, 6, -1, 3, 2],
        [10, 5, 7, -8, 4],
        [5, 8, -3, 6, 9],
        [3, 9, 8, -5, 2],
      ],
      i,
    );
    return q(
      `Simplify the complex fraction ${over(`x² − ${a * a}`, line(m, -m * p), quad(a, s), quad(-p, u))}. Write the result as (x + A)(x + B)/[${m}(x + C)], where A < B. Then use the original fraction to find the excluded values. ${NEG}`,
      [["A", Math.min(-a, u)], ["B", Math.max(-a, u)], ["C", s], excluded(i, p, -u, -a, -s)],
      "Write the fraction as a division. Multiply by the reciprocal of the lower fraction. Factor each polynomial before you cancel.",
    );
  },
  (i) => {
    // (αx/(x − ny)) / (βxy/(γ(x² − n²y²)))
    const [a, n, b, c, y] = at(
      [
        [4, 1, 6, 3, 5],
        [2, 3, 8, 2, 4],
        [5, 1, 10, 6, 7],
        [3, 2, 9, 5, 3],
        [7, 4, 14, 3, 2],
        [6, 1, 4, 5, 8],
        [8, 3, 12, 2, 2],
        [2, 5, 6, 4, 3],
        [9, 2, 6, 7, 5],
        [10, 1, 15, 8, 6],
        [4, 6, 10, 3, 1],
        [3, 4, 12, 2, 5],
      ],
      i,
    );
    const ny = sum([n, "y"]);
    return q(
      `Simplify the complex fraction ${over(`${a}x`, `x − ${ny}`, `${b}xy`, `${c === 1 ? "" : c}x² − ${c * n * n}y²`)}. Write the result as N(x + My)/y. Then find the excluded values of x when y = ${y}. ${FRACTION}`,
      [["N", (a * c) / b], ["M", n], excluded(i, n * y, 0, -n * y)],
      "Factor the common number and the difference of squares. The three original denominators cannot be zero. The numerator of the lower fraction is one of them.",
    );
  },
  (i) => {
    // (a·xᵖ/(b·yʳ)) / (c·xˢ/(d·yᵗ))
    const [a, b, c, d, p, r, s, t] = at(
      [
        [6, 5, 9, 10, 4, 2, 1, 5],
        [8, 3, 4, 9, 5, 1, 2, 4],
        [10, 7, 15, 14, 3, 3, 1, 4],
        [12, 5, 8, 15, 6, 2, 4, 3],
        [9, 4, 6, 8, 7, 1, 3, 6],
        [14, 9, 21, 12, 5, 4, 4, 6],
        [4, 11, 6, 22, 8, 2, 5, 3],
        [15, 8, 20, 6, 3, 5, 2, 7],
        [16, 3, 24, 5, 9, 1, 7, 5],
        [18, 7, 27, 4, 4, 3, 2, 8],
        [20, 9, 8, 15, 6, 6, 1, 7],
        [25, 6, 10, 9, 7, 3, 6, 8],
      ],
      i,
    );
    const v = (name: string, n: number) => (n === 1 ? name : name + sup(String(n)));
    return q(
      `Simplify the complex fraction [${a}${v("x", p)}/(${b}${v("y", r)})] / [${c}${v("x", s)}/(${d}${v("y", t)})]. Assume that x ≠ 0 and y ≠ 0. Write the result as N · xᵐ · yⁿ. ${FRACTION}`,
      [
        ["Number N", (a * d) / (b * c)],
        ["Exponent m of x", p - s],
        ["Exponent n of y", t - r],
      ],
      "Write the fraction as a division. Multiply by the reciprocal of the lower fraction. Then subtract the exponents of equal variables.",
    );
  },
  (i) => {
    // ((x + a)(x + b)/((x + c)(x + d))) / ((x + b)(x + f)/((x + c)(x + d)))
    const [a, b, c, d, f] = at(
      [
        [2, 5, -3, 4, -1],
        [-4, 3, 6, -2, 1],
        [7, -1, 2, -5, 3],
        [-6, 4, -3, 8, 2],
        [5, -7, 1, 3, -2],
        [-3, 6, 5, -8, -4],
        [8, 2, -6, 7, 1],
        [-5, 9, -1, 4, 3],
        [1, -8, 6, -3, 5],
        [-7, 3, 9, 2, -4],
        [4, -6, -9, 1, 7],
        [-2, 7, 3, -4, 8],
      ],
      i,
    );
    // An odd form has only x + c as its last denominator.
    const short = i % 2 === 1;
    return q(
      short
        ? `Simplify the complex fraction ${over(quad(a, b), quad(c, d), quad(b, f), line(1, c))}. Write the result as (x + A)/[(x + B)(x + C)], where B < C. Then use the original fraction to find the excluded values. ${NEG}`
        : `Simplify the complex fraction ${over(quad(a, b), quad(c, d), quad(b, f), quad(c, d))}. Write the result as (x + A)/(x + B). Then use the original fraction to find the excluded values. ${NEG}`,
      short
        ? [["A", a], ["B", Math.min(d, f)], ["C", Math.max(d, f)], excluded(i, -c, -d, -b, -f)]
        : [["A", a], ["B", f], excluded(i, -c, -d, -b, -f)],
      "Factor each trinomial first. Multiply by the reciprocal of the lower fraction. For the excluded values, use the factors before you cancel them.",
    );
  },
  (i) => {
    // ((x − a)/(m(x + c))) / ((a² − x²)/((x + c)(x + d))) = −(x + d)/(m(x + a))
    const [a, m, c, d] = at(
      [
        [4, 3, 2, 7],
        [6, 5, -1, 3],
        [3, 2, 5, -8],
        [7, 4, 1, 9],
        [2, 6, -5, 4],
        [9, 3, 6, -2],
        [5, 7, -3, 8],
        [8, 2, 4, -1],
        [1, 5, 3, 6],
        [10, 4, -7, 2],
        [11, 3, 5, -4],
        [12, 8, -9, 7],
      ],
      i,
    );
    return q(
      `Simplify the complex fraction ${over(`x − ${a}`, line(m, m * c), `${a * a} − x²`, quad(c, d))}. Write the result as K(x + A)/(x + B). Then use the original fraction to find the excluded values. ${FRACTION}`,
      [["K", -1 / m], ["A", d], ["B", a], excluded(i, -c, -d, a, -a)],
      `Factor ${a * a} − x². One of its factors is the opposite of x − ${a}. The quotient of opposite factors is −1.`,
    );
  },
);

// ---------- 1019: two rational functions ----------

type Fraction = [a: number, h: number, k: number];
/** The graph of a/(x − h) + k, cut at 8 units from its horizontal asymptote. */
const branches = ([a, h, k]: Fraction, marks: string): Chart => {
  const start = Math.abs(a) / 8;
  const side = (s: number) =>
    Array.from({ length: 41 }, (_, j): [number, number] => {
      const x = start * (8 / start) ** (j / 40);
      return [round(h + s * x, 4), round((s * a) / x + k, 4)];
    });
  return curve([...side(-1).reverse(), ...side(1)], `The graph of g. ${marks}.`, 41);
};
const lines = (h: number, k: number) =>
  `Its two branches come near the lines x = ${num(h)} and y = ${num(k)}`;
const leftmost = (f: number, g: number): Field => [
  "Which function has the vertical asymptote farther to the left?",
  f < g - 1e-9 ? "f" : f > g + 1e-9 ? "g" : "They are the same line",
  ["f", "g", "They are the same line"],
];
const higher = (f: number, g: number): Field => [
  "Which function has the higher horizontal asymptote?",
  f > g + 1e-9 ? "f" : f < g - 1e-9 ? "g" : "They are the same line",
  ["f", "g", "They are the same line"],
];

const twoRationals = rotate(
  (i) => {
    // f = (px + r)/(sx + t). g is a graph.
    const [p, r, s, t, g] = at(
      [
        [1, -2, 2, 2, [3, 1, 1]],
        [1, 1, 4, -4, [2, -1, 2]],
        [1, -3, 2, 7, [4, -4, -1]],
        [-6, 4, 2, -3, [-6, 2, -4]],
        [3, 6, 1, 4, [-2, -4, 1]],
        [2, -5, 1, -3, [6, 3, 3]],
        [5, 10, 2, 1, [8, -2, 6]],
        [4, -8, 3, 6, [-4, 4, -3]],
        [1, 6, 5, 10, [6, -3, -2]],
        [-2, 9, 1, 5, [3, -5, 1]],
        [3, -12, 4, -2, [2, 1, 8]],
        [2, 7, 3, -9, [-5, 5, -1]],
      ] as [number, number, number, number, Fraction][],
      i,
    );
    const y = tidy(-g[0] / g[1] + g[2]);
    const marks = `${lines(g[1], g[2])}. It goes through ${pt(0, y)}`;
    return q(
      `Compare two rational functions. The rule of f is f(x) = (${line(p, r)})/(${line(s, t)}). The graph shows g. ${marks}. ${FRACTION}`,
      [
        ["Zero of f: x =", -r / p],
        ["y-intercept of f", r / t],
        ["Vertical asymptote of f: x =", -t / s],
        greater("Which function has the greater y-intercept?", "f", "g", r / t, y),
        leftmost(-t / s, g[1]),
      ],
      "A fraction is zero when only its numerator is zero. It is not defined when its denominator is zero. Use x = 0 for the y-intercept.",
      branches(g, marks),
    );
  },
  (i) => {
    // f = a/(x − h) + k. g is a table.
    const [f, g, x] = at(
      [
        [[6, 2, 1], [4, -1, 3], 5],
        [[-8, -3, 2], [6, 1, -1], -1],
        [[5, 4, -1], [-10, 4, 2], 5],
        [[12, -1, -4], [3, 2, -4], 3],
        [[-4, 1, 3], [8, -3, 1], 5],
        [[10, -5, -2], [-6, -5, 5], -3],
        [[-9, 3, -3], [2, 0, -5], 4],
        [[15, 0, 5], [-12, -2, 5], 1],
        [[7, 6, -7], [5, 3, -2], 8],
        [[-14, -4, 7], [9, -6, 4], 3],
        [[8, 5, 4], [-3, 7, 6], 6],
        [[-18, 2, -6], [16, -1, -8], 3],
      ] as [Fraction, Fraction, number][],
      i,
    );
    const value = ([a, h, k]: Fraction, v: number) => tidy(a / (v - h) + k);
    const near = [1, 0.1, 0.01].map((d) => pt(g[1] + d, value(g, g[1] + d)));
    const far = [1000, 100000].map((d) => pt(g[1] + d, value(g, g[1] + d)));
    return q(
      `Compare two rational functions. The rule of f is f(x) = ${num(f[0])}/${f[1] ? `(${inside(f[1])})` : "x"} ${f[2] > 0 ? "+" : "−"} ${Math.abs(f[2])}. A table of g has the points ${list(near)}. It also has the points ${list(far)}. ${FRACTION}`,
      [
        ["Zero of f: x =", f[1] - f[0] / f[2]],
        [`f(${num(x)})`, value(f, x)],
        ["Vertical asymptote of g: x =", g[1]],
        leftmost(f[1], g[1]),
        higher(f[2], g[2]),
      ],
      "In the table, look for the input near which the outputs move very far from 0. Then look at the outputs for very large inputs.",
    );
  },
  (i) => {
    // f = a/(bx + c) + k. g is a graph.
    const [a, b, c, k, g] = at(
      [
        [6, 2, 3, -1, [4, -1, 2]],
        [-5, 2, -5, 3, [-6, 3, 1]],
        [8, 4, 6, 2, [3, 1, -2]],
        [-12, 5, 8, 4, [2, -2, 4]],
        [9, 2, -9, -3, [-8, 4, -5]],
        [-10, 4, -10, -2, [5, 2, 3]],
        [14, 5, 7, 5, [-4, -4, 1]],
        [-3, 2, 1, -4, [6, 1, -4]],
        [20, 4, -5, 6, [4, 2, 1]],
        [-16, 5, -8, 1, [-3, 1, 5]],
        [10, 2, 5, -5, [7, -2, -3]],
        [-18, 4, 9, 3, [2, -4, 3]],
      ] as [number, number, number, number, Fraction][],
      i,
    );
    const y = tidy(-g[0] / g[1] + g[2]);
    const marks = `${lines(g[1], g[2])}. It goes through ${pt(g[1] + 1, g[0] + g[2])} and ${pt(g[1] - 1, g[2] - g[0])}`;
    return q(
      `Compare two rational functions. The rule of f is f(x) = ${num(a)}/(${line(b, c)}) ${k > 0 ? "+" : "−"} ${Math.abs(k)}. The graph shows g. ${marks}. ${FRACTION}`,
      [
        ["Vertical asymptote of f: x =", -c / b],
        ["y-intercept of f", a / c + k],
        greater("Which function has the greater y-intercept?", "f", "g", a / c + k, y),
        leftmost(-c / b, g[1]),
        higher(k, g[2]),
      ],
      "Find the input that makes the denominator zero. For very large inputs, the fraction in the rule of f comes near 0.",
      branches(g, marks),
    );
  },
  (i) => {
    // Average cost of two companies
    const [item, F, v, G, w, n] = at(
      [
        ["computer", 5000, 435, 8000, 410, 200],
        ["bicycle", 1200, 165, 2400, 150, 40],
        ["guitar", 1800, 90, 3000, 75, 120],
        ["desk", 3600, 120, 2000, 130, 100],
        ["phone", 9000, 210, 6000, 225, 100],
        ["camera", 4000, 180, 4000, 195, 20],
        ["tent", 1500, 64, 2100, 52, 30],
        ["chair", 800, 35, 1600, 25, 50],
        ["drone", 7200, 310, 3600, 340, 90],
        ["skateboard", 960, 28, 640, 32, 80],
        ["speaker", 2700, 85, 4500, 80, 90],
        ["clock", 6400, 140, 4800, 155, 80],
      ] as [string, number, number, number, number, number][],
      i,
    );
    const f = v + F / n;
    const g = w + G / n;
    return q(
      `Two companies make ${item}s. For n ${item}s, the average cost of Company A in dollars is A(n) = ${v} + ${F}/n. Company B has average costs of ${list([1, 10, 100, 1000].map((m) => `$${(w + G / m).toFixed(2)} for n = ${comma(m)}`))}. For very large n, the average cost of Company B comes near $${w}. Compare the companies.`,
      [
        [`A(${n}), in dollars`, f],
        ["Horizontal asymptote of the graph of A(n): y =", v],
        [`The rule of Company B is B(n) = ${w} + F/n. Enter F`, G],
        [
          `Company with the lower average cost at n = ${n}`,
          f < g ? "Company A" : f > g ? "Company B" : "They are equal",
          ["Company A", "Company B", "They are equal"],
        ],
        [
          "Company with the lower average cost for very large n",
          v < w ? "Company A" : "Company B",
          ["Company A", "Company B", "They are equal"],
        ],
      ],
      "Use one value of Company B to find its fixed cost F. A fraction with a constant numerator becomes very small when n becomes large.",
    );
  },
  (i) => {
    // f = (px + r)/(sx + t) with values for large inputs. g is described in words.
    const [p, r, s, t, h, k, y] = at(
      [
        [1, 3, 2, -4, -1, 1, 2],
        [3, -6, 4, 4, -3, 0.5, -2],
        [2, 5, 5, -10, 4, 0.3, 1],
        [-1, 4, 2, 6, -3, -0.5, 3],
        [7, -14, 2, 5, 1, 3, -4],
        [3, 11, 5, 15, 2, 0.6, 0],
        [-3, 9, 4, -8, 5, -1, -2],
        [9, 3, 2, -6, 0.5, 5, 4],
        [1, -7, 4, 10, -2.5, 0.2, -1],
        [6, 11, 5, -20, 6, 1.2, 1],
        [-5, 10, 2, 8, -6, -2, 2],
        [4, -10, 5, 5, -2, 0.9, -3],
      ],
      i,
    );
    const f = (x: number) => (p * x + r) / (s * x + t);
    const show = (x: number) => `f(${num(x)}) ≈ ${num(round(f(x), 4))}`;
    return q(
      `Compare two rational functions. The rule of f is f(x) = (${line(p, r)})/(${line(s, t)}). A calculator gives ${show(10000)} and ${show(1000000)}. The function g has the asymptotes x = ${num(h)} and y = ${num(k)}. Its y-intercept is ${num(y)}. ${FRACTION}`,
      [
        ["Zero of f: x =", -r / p],
        ["Horizontal asymptote of f: y =", p / s],
        ["y-intercept of f", r / t],
        greater("Which function has the greater y-intercept?", "f", "g", r / t, y),
        higher(p / s, k),
      ],
      "The outputs for very large inputs come near one number. Use x = 0 for the y-intercept. Use the numerator for the zero.",
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;
export const b59: SkillQuestions[] = [
  { id: id("verify-an-inverse-pair-from-a-formula-with-a-physical-doma"), make: inversePair },
  { id: id("model-with-a-square-root-function-and-interpret-its-featur"), make: rootModel },
  { id: id("compare-two-radical-functions-in-different-forms"), make: twoRadicals },
  { id: id("analyze-a-piecewise-function-with-an-exponential-part"), make: piecewise },
  { id: id("write-a-logarithmic-rule-from-a-graph"), make: logFromGraph },
  { id: id("compare-two-logarithmic-functions-in-different-forms"), make: twoLogs },
  { id: id("convert-between-natural-logarithmic-and-base-e-exponential"), make: convert },
  { id: id("solve-natural-logarithmic-equations"), make: lnEquation },
  { id: id("solve-a-continuous-compounding-model-for-time-or-principal"), make: compounding },
  { id: id("simplify-a-complex-fraction-with-two-rational-expressions"), make: complexFraction },
  { id: id("compare-two-rational-functions-in-different-forms"), make: twoRationals },
];
