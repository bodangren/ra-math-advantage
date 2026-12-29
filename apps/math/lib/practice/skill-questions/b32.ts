import { choice, q, round, samples, yes, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Case = (i: number) => Question;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: Case[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Puts a list in a mixed order. The step must have no common factor with the length. */
const mixed = <T>(list: T[], step: number) => list.map((_, i) => list[(i * step) % list.length]);
/** Turns the order of the options, so that the correct option is not always in the same position. */
const turned = ([label, key, options = []]: Field, by: number): Field => {
  const start = by % options.length;
  return [label, key, [...options.slice(start), ...options.slice(0, start)]];
};
const pairs = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b): [A, B] => [a, b]));

/** A number with a real minus sign and commas for thousands. */
const num = (x: number) => {
  const [whole, part] = String(round(Math.abs(x), 8)).split(".");
  return `${x < 0 ? "−" : ""}${whole.replace(/\B(?=(\d{3})+$)/g, ",")}${part ? `.${part}` : ""}`;
};
/** A number as an integer or a fraction with a small denominator. */
const frac = (x: number) => {
  const d = Array.from({ length: 1100 }, (_, i) => i + 1).find(
    (n) => Math.abs(x * n - Math.round(x * n)) < 1e-9,
  );
  return !d || d === 1 ? num(x) : `${num(Math.round(x * d))}/${d}`;
};
const valueOf = (base: string) => {
  const [top, bottom = "1"] = base.split("/");
  return Number(top) / Number(bottom);
};
const plus = (k: number) => (k ? `${k > 0 ? " + " : " − "}${num(Math.abs(k))}` : "");
/** The input x − h, for example x + 3 for h = −3. */
const input = (h: number) => `x${plus(-h)}`;
/** The rule a(base)^(exponent) + k. A factor of 1 is not shown. */
const rule = (a: number, base: string, exponent = "x", k = 0) => {
  const up = exponent === "x" ? "^x" : `^(${exponent})`;
  const alone = base.includes("/") ? `(${base})${up}` : `${base}${up}`;
  const size = Math.abs(a);
  const body =
    size === 1
      ? a < 0
        ? `(${alone})`
        : alone
      : `${Number.isInteger(size) ? num(size) : `(${frac(size)})`}(${base})${up}`;
  return `${a < 0 ? "−" : ""}${body}${plus(k)}`;
};
const point = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const units = (n: number) => `${num(Math.abs(n))} unit${Math.abs(n) === 1 ? "" : "s"}`;
const FRACTION = "You can enter a fraction such as 3/4.";

const MOVES = ["Left", "Right", "Up", "Down"];
const sideways = (h: number) => (h > 0 ? "Right" : "Left");
const upDown = (k: number) => (k > 0 ? "Up" : "Down");

// ---------- 269: horizontal translations ----------

const MATCH = "Each point of f moves to one matching point of g.";
/** Growing amounts that start again at a different time. */
const delays: [text: string, unit: string, a: number, b: number, later: string][] = [
  ["The balance of an account is f(x) dollars", "years", 500, 1.04, "a second account"],
  ["The number of cells in a dish is f(x)", "hours", 60, 2, "a second dish"],
  ["The value of a stamp is f(x) dollars", "years", 80, 1.1, "a second stamp"],
  ["The value of a bus is f(x) dollars", "years", 90000, 0.85, "a second bus"],
  ["The number of users of a game is f(x)", "weeks", 300, 1.5, "a second game"],
  ["The mass of a sample is f(x) grams", "days", 640, 0.5, "a second sample"],
];
const horizontalTranslation = rotate(
  (i) => {
    const h = at([3, -2, 1, -4, 5, -1, 2, -6, 4, -3, 7, -5], i);
    const base = at(["4", "2", "5", "3", "6"], i);
    const [a, k] = at(
      [
        [1, 0],
        [1, 5],
        [-1, 0],
        [3, 0],
        [1, -3],
        [-1, 2],
        [2, 1],
      ],
      i,
    );
    const p = at([2, 1, 0], i);
    const y = a * valueOf(base) ** p + k;
    return q(
      `Compare the graph of g(x) = ${rule(a, base, input(h), k)} with the graph of f(x) = ${rule(a, base, "x", k)}. Describe the translation from f to g. ${MATCH} The point ${point(p, y)} is on f. Find its matching point on g.`,
      [
        ["Direction", sideways(h), MOVES],
        ["Number of units", Math.abs(h)],
        ["x-coordinate of the matching point", p + h],
        ["y-coordinate of the matching point", y],
      ],
      "Find the part of the rule that is different. Decide if it changes the input or the output. Then write the input in the form x − h.",
    );
  },
  (i) => {
    const m = at([2, -1, 4, -3, 1, -5, 3, -2, 6, -4, 5, 1], i);
    const h = at([-3, 4, 2, -5, 6, -2, 5, -1, -4, 3, -6, 7], i);
    const base = at(["3", "2", "10", "1/2", "4", "5", "1.5"], i);
    // f has the input x + m. g has the input x + m − h.
    const second = m - h === 0 ? "x" : input(h - m);
    const x = 3 + (i % 4);
    return q(
      `The graph of g(x) = ${rule(1, base, second)} is a translation of the graph of f(x) = ${rule(1, base, input(-m))}. Describe the translation from f to g. ${MATCH} One point of f has the x-coordinate ${x}.`,
      [
        ["Direction", sideways(h), MOVES],
        ["Number of units", Math.abs(h)],
        [`x-coordinate of the matching point on g`, x + h],
      ],
      "For each function, find the x-value that makes the exponent equal to 0. Compare the two x-values.",
    );
  },
  (i) => {
    const h = at([-4, 3, 6, -5, 2, -7, -2, 5, 8, -3, 4, -6], i);
    const base = at(["8", "5", "3", "2", "7", "6", "9"], i);
    const n = Math.abs(h);
    const right = rule(1, base, input(h));
    const h2 = at([5, 2, -3, 4, -6, 1, -8, -2, 7, 3, -1, -9], i);
    const other = at(["4", "1/3", "2.3", "10", "1.4"], i);
    return q(
      `Part 1: Move the graph of f(x) = ${rule(1, base)} to the ${h > 0 ? "right" : "left"} by ${units(n)}. Choose the rule of the new graph. Part 2: Describe the translation from the graph of p(x) = ${rule(1, other)} to the graph of r(x) = ${rule(1, other, input(h2))}.`,
      [
        choice(
          "Part 1: new rule",
          right,
          ...[
            rule(1, base, input(-h)),
            rule(1, base, "x", n),
            rule(1, base, "x", -n),
            rule(1, base, input(h)),
          ].filter((r) => r !== right),
        ),
        ["Part 2: direction", sideways(h2), MOVES],
        ["Part 2: number of units", Math.abs(h2)],
      ],
      "A change of the input is in the exponent. Test the rule: find the x-value that makes the exponent 0. Compare it with 0.",
    );
  },
  (i) => {
    const [b, p] = at(
      [
        [2, 3],
        [3, 2],
        [5, 2],
        [2, 4],
        [10, 2],
        [4, 3],
        [6, 2],
        [2, 5],
        [3, 3],
        [7, 2],
        [2, 6],
        [5, 3],
      ],
      i,
    );
    const h = at([-5, 4, -1, 2, -4, 5, 3, -6, 1, -3, 7, -2], i);
    return q(
      `The graphs of f(x) = ${rule(1, String(b))} and g(x) = ${rule(1, String(b), input(h))} each have one point with the height ${num(b ** p)}. Note that ${b}^${p} = ${num(b ** p)}. Find the two points. Use them to describe the translation from f to g.`,
      [
        [`x-coordinate on f at height ${num(b ** p)}`, p],
        [`x-coordinate on g at height ${num(b ** p)}`, p + h],
        ["Direction", sideways(h), MOVES],
        ["Number of units", Math.abs(h)],
      ],
      "At the given height, the complete exponent of each function is the same number. Find the x-value for each function.",
    );
  },
  (i) => {
    const [text, time, a, b, second] = at(delays, i);
    const h = at([3, -2, 4, -5, 2, -3, -4, 5, -1, 6, -6, 1], i);
    const t = 7 + (i % 5);
    return q(
      `${text} after x ${time}. The rule is f(x) = ${rule(a, String(b))}. For ${second}, the rule is g(x) = ${rule(a, String(b), input(h))}. Describe the translation from the graph of f to the graph of g. The value g(${t}) is equal to f(n) for one number n. Find n.`,
      [
        ["Direction", sideways(h), MOVES],
        ["Number of units", Math.abs(h)],
        ["n", t - h],
      ],
      `Put ${t} in the exponent of g. Find the input that gives f the same exponent. For the direction, find where the exponent of g is 0.`,
    );
  },
);

// ---------- 270: reflections ----------

const AXES = [
  "Across the x-axis",
  "Across the y-axis",
  "Across both axes",
  "There is no reflection",
];
type Mirror = 0 | 1 | 2;
const flip = (kind: Mirror, base: string, k: number) =>
  rule(kind === 1 ? 1 : -1, base, kind === 0 ? "x" : "−x", kind === 1 ? k : -k);
const image = (kind: Mirror, x: number, y: number) => [kind === 0 ? x : -x, kind === 1 ? y : -y];
const mirrorTables = mixed(pairs([0, 1, 2] as Mirror[], [2, 3, 4, 5, 10]), 4);
const reflections = rotate(
  (i) => {
    const kind = at([0, 1, 2, 1, 0] as Mirror[], i);
    const base = at(["5", "2", "4", "3", "6", "7", "2"], i);
    const k = at([0, 0, 0, -3, 1, 2, 4, -2], i);
    const p = at([2, 3, 1], i);
    const y = valueOf(base) ** p + k;
    const [x2, y2] = image(kind, p, y);
    return q(
      `The graph of g(x) = ${flip(kind, base, k)} is a reflection of the graph of f(x) = ${rule(1, base, "x", k)}. Describe the reflection. The point ${point(p, y)} is on f. Find its matching point on g.`,
      [
        ["Reflection from f to g", AXES[kind], AXES],
        ["x-coordinate of the matching point", x2],
        ["y-coordinate of the matching point", y2],
      ],
      "Decide which has the opposite sign in g: each output of f, the input x, or the two of them.",
    );
  },
  (i) => {
    const kind = at([1, 0, 0, 1, 0, 1, 1, 0] as Mirror[], i);
    const base = at(["3", "8", "2", "5", "4", "1.4", "6"], i);
    const k = at([1, 2, -4, 5, 3, -1, -6, 7], i);
    const options = [
      rule(-1, base, "x", -k),
      rule(-1, base, "x", k),
      rule(1, base, "−x", k),
      rule(1, base, "−x", -k),
    ];
    const [x, y] = [at([2, -3, 4, 1, -1], i), at([12, 9, 20, 7], i)];
    const [x2, y2] = image(kind, x, y);
    return q(
      `Part 1: Reflect the graph of f(x) = ${rule(1, base, "x", k)} across the ${kind ? "y" : "x"}-axis. Choose the rule of the new graph. Part 2: The same reflection moves the point ${point(x, y)} of a different graph. Find the new point.`,
      [
        ["Part 1: new rule", options[kind ? 2 : 0], [...options].sort()],
        ["Part 2: new x-coordinate", x2],
        ["Part 2: new y-coordinate", y2],
      ],
      "Think about one point. Decide which coordinate gets the opposite sign. Make the same change in the complete rule.",
    );
  },
  (i) => {
    const base = at(["2", "7", "3", "10", "4", "6", "5", "9"], i);
    const n = 1 + ((i * 3) % 7);
    const rules = [
      rule(-1, base),
      rule(1, base, "−x"),
      rule(-1, base, "−x"),
      i % 2 ? rule(1, base, "x", -n) : rule(1, base, `x − ${n}`),
    ];
    // Three different kinds in an order that changes.
    const kinds = [i, i + 1 + (i % 3), i + 2 + (i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2)].map(
      (v) => v % 4,
    );
    const order = new Set([...kinds, 0, 1, 2, 3]);
    const shown = [...order].slice(0, 3);
    return q(
      `Compare three graphs with the graph of f(x) = ${rule(1, base)}. The rules are p(x) = ${rules[shown[0]]}, r(x) = ${rules[shown[1]]} and s(x) = ${rules[shown[2]]}. Find the reflection in each rule. A rule can also have no reflection.`,
      shown.map((kind, j): Field => [`Reflection from f to ${"prs"[j]}`, AXES[kind], AXES]),
      "A minus sign can change the output, change the input or subtract a number. Look at the position of each minus sign.",
    );
  },
  (i) => {
    const [kind, b] = at(mirrorTables, i);
    const table = [-2, -1, 0, 1, 2];
    const u = 1 + (i % 2);
    const f = (x: number) => b ** x;
    const g = (x: number) => (kind === 1 ? 1 : -1) * f(kind === 0 ? x : -x);
    return q(
      `The table gives points on the graph of f(x) = ${b}^x. For x = −2, −1, 0, 1, 2, the outputs are ${table.map((x) => frac(f(x))).join(", ")}. The new function is g(x) = ${flip(kind, String(b), 0)}. Describe the reflection. Use the table to find two outputs of g. You can enter a fraction such as −1/9.`,
      [
        ["Reflection from f to g", AXES[kind], AXES],
        [`g(${u})`, g(u)],
        [`g(${num(-u)})`, g(-u)],
      ],
      "First decide which input of f you need. Then decide if the output keeps its sign.",
    );
  },
);

// ---------- 272: vertical dilations ----------

const SCALES = [
  "Vertical stretch",
  "Vertical compression",
  "Horizontal stretch",
  "Horizontal compression",
];
const scale = (a: number) => SCALES[a > 1 ? 0 : 1];
const FACTOR = `The factor is the number that multiplies each y-coordinate. ${FRACTION}`;
const amounts: [text: string, b: number, from: number, to: number, seen: number][] = [
  ["caffeine in the blood after x hours, in milligrams, for coffee and tea", 0.89, 100, 25, 60],
  ["value after x years, in dollars, of a small car and a large car", 0.85, 12000, 20000, 9000],
  ["number of visitors after x months at two parks", 2, 20, 60, 160],
  ["balance after x years, in dollars, of two accounts", 1.0125, 2000, 500, 2400],
  ["number of cells after x hours in two dishes", 3, 40, 100, 360],
  ["mass after x days, in grams, of two samples", 0.5, 80, 16, 20],
  ["value after x years, in dollars, of two computers", 0.8, 900, 1500, 720],
  ["number of fish after x years in two lakes", 1.2, 600, 450, 720],
  ["number of views after x days of two videos", 1.5, 200, 700, 300],
  ["amount of medicine after x hours, in milligrams, in two patients", 0.75, 240, 80, 180],
  ["value after x years, in dollars, of two houses", 1.03, 150000, 270000, 160000],
  ["number of bees after x months in two hives", 1.4, 5000, 2000, 7000],
  ["height of bounce x, in centimeters, for two balls", 0.6, 150, 250, 90],
  ["number of plants after x years in two fields", 1.1, 1000, 100, 1100],
  ["light x meters below the surface, in lux, in two lakes", 0.7, 400, 1000, 280],
];
const verticalDilation = rotate(
  (i) => {
    const a = at(
      [3, 1 / 2, 5, 1 / 4, 7, 2 / 3, 3 / 2, 1 / 5, 4, 3 / 4, 6, 1 / 3, 8, 3 / 8, 1 / 8],
      i,
    );
    const b = at([2, 4, 3, 2, 5, 3, 4, 5, 10, 8, 3, 6, 7, 2, 4], i);
    const p = i % 3 === 2 && Number.isInteger(a) ? 1 : 2;
    return q(
      `Describe the dilation from the graph of f(x) = ${rule(1, String(b))} to the graph of g(x) = ${rule(a, String(b))}. ${FACTOR} The point ${point(p, b ** p)} is on f. Find the height of g at the same x-coordinate.`,
      [
        ["Type of dilation", scale(a), SCALES],
        ["Factor", a],
        [`y-coordinate of g at x = ${p}`, a * b ** p],
      ],
      "Compare the outputs of f and g for the same input. Find the number that multiplies the output of f.",
    );
  },
  (i) => {
    const a = at(
      [2, 1 / 3, 4, 1 / 2, 3, 1 / 5, 1 / 4, 5, 2 / 3, 6, 1 / 6, 10, 3 / 2, 3 / 4, 5 / 6],
      i,
    );
    // The constant is a multiple of the denominator of a.
    const d = [1, 2, 3, 4, 5, 6].find((n) => Number.isInteger(round(a * n, 9))) ?? 1;
    const m = d * at([1, -2, 3, -1, 2], i);
    const base = at(["3", "2", "5", "4", "7", "6", "8"], i);
    const f = rule(1, base, "x", m);
    const size = Number.isInteger(a) ? num(a) : `(${frac(a)})`;
    const g = i % 2 ? rule(a, base, "x", round(a * m, 9)) : `${size}(${f})`;
    const y = d * at([8, 11, 14, 10], i);
    return q(
      `Describe the dilation from the graph of f(x) = ${f} to the graph of g(x) = ${g}. ${FACTOR} At one x-coordinate, the height of f is ${y}. Find the height of g there.`,
      [
        ["Type of dilation", scale(a), SCALES],
        ["Factor", a],
        ["Height of g", a * y],
      ],
      "Check if one number multiplies the complete rule of f. If g has no parentheses, compare the two terms of g with the two terms of f.",
    );
  },
  (i) => {
    const [text, b, from, to, seen] = amounts[i % amounts.length];
    const a = to / from;
    return q(
      `Two models give the ${text}. The first model is f(x) = ${num(from)}(${b})^x. The second model is g(x) = ${num(to)}(${b})^x. Describe the dilation from the graph of f to the graph of g. ${FACTOR} At one time, f(x) = ${num(seen)}. Find g(x) at that time.`,
      [
        ["Type of dilation", scale(a), SCALES],
        ["Factor", a],
        ["g(x) at that time", a * seen],
      ],
      "The two powers are equal for the same x. Compare the numbers in front of the powers. Divide the number for g by the number for f.",
    );
  },
  (i) => {
    const n = 2 + ((i * 3) % 8);
    const plain = at([3, 2, 5, 4, 10, 6, 7], i);
    // Equal numbers give two wrong rules for one function.
    const b = plain === n ? plain + 1 : plain;
    const large = i % 2 === 0;
    const a = large ? n : 1 / n;
    const right = rule(a, String(b));
    const options = large
      ? [right, rule(1, String(b), `${n}x`), rule(1, String(b), "x", n), rule(1, String(b * n))]
      : [right, rule(1, String(b), `x/${n}`), `${b}^x − 1/${n}`, `(${b}/${n})^x`];
    const c = at([1 / 2, 4, 1 / 3, 6, 1 / 10, 3, 1 / 7, 9, 5], i + (i > 8 ? 1 : 0));
    const start = at([6, 2, 12, 5, 30, 4, 14, 3, 7], i);
    return q(
      `Part 1: ${large ? "Stretch" : "Compress"} the graph of f(x) = ${rule(1, String(b))} vertically by a factor of ${frac(a)}. Choose the new rule. Part 2: Describe the dilation from p(x) = ${start}(1.3)^x to r(x) = ${frac(round(start * c, 12)).includes("/") ? `(${frac(start * c)})` : num(start * c)}(1.3)^x. ${FACTOR}`,
      [
        turned(choice("Part 1: new rule", options[0], ...options.slice(1)), i),
        ["Part 2: type of dilation", scale(c), SCALES],
        ["Part 2: factor", c],
      ],
      "A vertical dilation multiplies the complete output. The power does not change. In part 2, divide the number in front of r by the number in front of p.",
    );
  },
);

// ---------- 273: vertical translations ----------

const extras: [first: string, a: number, b: number, second: string, seen: number, time: string][] =
  [
    ["the money of Rebecca in a bank account", 1000, 1.015, "the money of Thomas", 1160, "years"],
    ["the users of a free app", 400, 1.2, "the users of a second app", 691, "weeks"],
    [
      "the water in a small tank, in liters,",
      900,
      0.9,
      "the water in a large tank, in liters,",
      656,
      "hours",
    ],
    ["the trees in a park", 250, 1.08, "the trees in a second park", 340, "years"],
    ["the cells in dish 1", 50, 2, "the cells in dish 2", 800, "hours"],
    ["the value of a van, in dollars,", 20000, 0.85, "the value of a second van", 14450, "years"],
    ["the fans of a team", 3000, 1.1, "the fans of a second team", 3993, "months"],
    [
      "the light in a room, in lux,",
      700,
      0.8,
      "the light in a second room, in lux,",
      448,
      "minutes",
    ],
    ["the fish in a pond", 120, 1.5, "the fish in a second pond", 405, "years"],
    [
      "the savings of Ana, in dollars,",
      1500,
      1.03,
      "the savings of Ben, in dollars,",
      1739,
      "years",
    ],
    ["the mass of sample 1, in grams,", 640, 0.5, "the mass of sample 2, in grams,", 160, "days"],
    ["the birds on an island", 2000, 0.95, "the birds on a second island", 1629, "years"],
  ];
const verticalTranslation = rotate(
  (i) => {
    const k = at([8, -3, 5, -6, 2, -9, 4, -1, 7, -5, 3, -4], i);
    const base = at(["6", "2", "4", "3", "5"], i);
    const a = at([1, 1, -1, 3, 1, 2, -2], i);
    const p = at([1, 2, 0], i);
    const y = a * valueOf(base) ** p;
    const f = rule(a, base);
    const g =
      i % 4 === 1 || i % 4 === 2
        ? `${num(k)} ${a < 0 ? "−" : "+"} ${rule(-Math.abs(a), base).slice(1)}`
        : f + plus(k);
    return q(
      `Compare the graph of g(x) = ${g} with the graph of f(x) = ${f}. Describe the translation from f to g. ${MATCH} The point ${point(p, y)} is on f. Find its matching point on g.`,
      [
        ["Direction", upDown(k), MOVES],
        ["Number of units", Math.abs(k)],
        ["x-coordinate of the matching point", p],
        ["y-coordinate of the matching point", y + k],
      ],
      "Find the part of the rule that is different. Decide if it changes the input or the output of f.",
    );
  },
  (i) => {
    const m = at([5, 7, -3, 1, -6, 2, -4, 9, -1, 6, -8, 4], i);
    const k = at([-5, 3, 8, -4, 2, -7, -3, -12, 6, 4, 11, -9], i);
    const base = at(["1/2", "6", "1.4", "10", "2/3", "3", "7"], i);
    const y = at([14, 9, 21, 6, 17], i);
    return q(
      `The graph of g(x) = ${rule(1, base, "x", m + k)} is a translation of the graph of f(x) = ${rule(1, base, "x", m)}. Describe the translation from f to g. At one x-coordinate, the height of f is ${y}. Find the height of g there.`,
      [
        ["Direction", upDown(k), MOVES],
        ["Number of units", Math.abs(k)],
        ["Height of g", y + k],
      ],
      "Compare the added numbers in the two rules. Find the change from the number in f to the number in g. If a rule has no added number, use 0.",
    );
  },
  (i) => {
    const k = at([-1, 3, -2, 5, -4, 6, 7, -8, 9, -3, 2, -6], i);
    const base = at(["8", "2", "5", "9", "3", "4", "7"], i);
    const right = rule(1, base, "x", k);
    const k2 = at([4, -7, 6, -2, -5, 3, -9, 1, 8, -4, -6, 5], i);
    const other = at(["2.3", "1/4", "10", "1.1", "3/5"], i);
    return q(
      `Part 1: Move the graph of f(x) = ${rule(1, base)} ${k > 0 ? "up" : "down"} by ${units(k)}. Choose the rule of the new graph. Part 2: Describe the translation from the graph of p(x) = ${rule(1, other)} to the graph of r(x) = ${rule(1, other, "x", k2)}.`,
      [
        choice(
          "Part 1: new rule",
          right,
          rule(1, base, "x", -k),
          rule(1, base, input(k)),
          rule(1, base, input(-k)),
        ),
        ["Part 2: direction", upDown(k2), MOVES],
        ["Part 2: number of units", Math.abs(k2)],
      ],
      "A vertical move adds the same number to each output. The exponent does not change.",
    );
  },
  (i) => {
    const [b, p] = at(
      [
        [2, 3],
        [3, 2],
        [5, 1],
        [4, 2],
        [10, 1],
        [2, 4],
        [6, 1],
        [3, 3],
        [7, 1],
        [2, 5],
        [9, 1],
        [5, 2],
      ],
      i,
    );
    const k = at([-6, 4, -8, 9, 3, -10, 5, -7, -2, 11, 6, -5], i);
    return q(
      `Use points to describe the translation from f(x) = ${b}^x to g(x) = ${rule(1, String(b), "x", k)}. Calculate the height of each graph at x = 0 and at x = ${p}. The change must be the same at the two x-values.`,
      [
        ["g(0)", 1 + k],
        [`g(${p})`, b ** p + k],
        ["Direction", upDown(k), MOVES],
        ["Number of units", Math.abs(k)],
      ],
      `Calculate f(0) and f(${p}) first. A base to the power 0 is 1. Then use the rule of g and compare the heights.`,
    );
  },
  (i) => {
    const [first, a, b, second, seen, time] = at(extras, i);
    const k = at([500, -60, 350, -40, -25, 900, -750, 120, -80, -400, 45, 600], i);
    return q(
      `The model f(x) = ${num(a)}(${b})^x gives ${first} after x ${time}. The model g(x) = ${num(a)}(${b})^x${plus(k)} gives ${second} after x ${time}. Describe the translation from the graph of f to the graph of g. At one time, f(x) is about ${num(seen)}. Find g(x) at that time.`,
      [
        ["Direction", upDown(k), MOVES],
        ["Number of units", Math.abs(k)],
        ["g(x) at that time", seen + k],
      ],
      "The two rules have the same power. Find the number that you add to f(x) to get g(x).",
    );
  },
);

// ---------- 271: combined transformations ----------

const PLACE = "Use a negative number for a move to the left or down. Use 0 if there is no move.";
const words = (a: number, h: number, k: number) =>
  [
    a < 0 ? "reflect across the x-axis" : "",
    Math.abs(a) === 1
      ? ""
      : `${Math.abs(a) > 1 ? "stretch" : "compress"} vertically by ${frac(Math.abs(a))}`,
    h ? `move ${h > 0 ? "right" : "left"} ${Math.abs(h)}` : "",
    k ? `move ${k > 0 ? "up" : "down"} ${Math.abs(k)}` : "",
  ]
    .filter(Boolean)
    .join(", ")
    .replace(/^./, (c) => c.toUpperCase());
const FIRST = [
  "Reflect across the x-axis",
  "Reflect across the y-axis",
  "Stretch vertically by a factor of 2",
  "Compress horizontally by a factor of 1/2",
];
const notation = (a: number, h: number, k: number) => {
  const size = Math.abs(a);
  return `g(x) = ${a < 0 ? "−" : ""}${size === 1 ? "" : Number.isInteger(size) ? size : `(${frac(size)})`}f(${input(h)})${plus(k)}`;
};
const combined = rotate(
  (i) => {
    const a = at([5, -3, 1 / 2, -6, 4, -1 / 4, 2, -2, 1 / 3, -5, 3, -2 / 3], i);
    const h = at([-2, 4, 3, -1, -5, 2, 6, -3, 1, 5, -4, 7], i);
    const k = at([-4, 1, 3, 6, -2, 5, -7, 2, -1, 8, 4, -3], i);
    const base = at(["3", "2", "4", "5", "1/2"], i);
    return q(
      `Describe the graph of g(x) = ${rule(a, base, input(h), k)} as a transformation of f(x) = ${rule(1, base)}. Read the changes directly from the rule. Do the reflection and the dilation first. Then do the translations. ${PLACE} ${FRACTION}`,
      [
        ["Reflection", AXES[a < 0 ? 0 : 3], AXES],
        ["Factor of the vertical dilation (positive number)", Math.abs(a)],
        ["Horizontal translation, in units", h],
        ["Vertical translation, in units", k],
      ],
      "Compare g with the form a(b)^(x − h) + k. Read the sign and the size of a separately.",
    );
  },
  (i) => {
    const a = at([-3, 2, -1, 4, 1 / 2, -2, 5, -1 / 3, 6, -4, 3, -5], i);
    const c = at([-1, -1, 2, 1 / 2, -1, 3, 4, -1, -1, 1 / 3, 1 / 4, -1], i);
    const k = at([1, -5, 3, -2, 6, -1, 4, 2, -3, 7, -6, 5], i);
    const base = at(["2", "3", "5", "4", "6"], i);
    const text = c === -1 ? "−x" : c > 1 ? `${c}x` : `x/${Math.round(1 / c)}`;
    const kind = a < 0 ? (c < 0 ? 2 : 0) : c < 0 ? 1 : 3;
    return q(
      `Describe the graph of g(x) = ${rule(a, base, text, k)} as a transformation of f(x) = ${rule(1, base)}. Do the reflections and the dilations first. For a factor, enter the positive number that multiplies each coordinate. Enter 1 if there is no dilation. ${PLACE} ${FRACTION}`,
      [
        ["Reflection", AXES[kind], AXES],
        ["Factor of the vertical dilation", Math.abs(a)],
        ["Factor of the horizontal dilation", c === -1 ? 1 : 1 / c],
        ["Vertical translation, in units", k],
      ],
      "A number in front of the power changes heights. A number in the exponent changes x-coordinates in the opposite way. A minus sign in each place gives a different reflection.",
    );
  },
  (i) => {
    const a = at([5, -2, 3, 1 / 2, -6, 4, -3, 2, -4, 1 / 4, 6, -5], i);
    const h = at([-2, 3, 1, -4, 2, 5, -1, -3, 4, 6, -5, 7], i);
    const k = at([-4, 6, 2, -1, 5, -3, 7, 1, -2, 3, -6, 4], i);
    const b = at([3, 2, 5, 4, 10, 2, 3], i);
    const p = 2;
    const right = notation(a, h, k);
    const other = [notation(a, -h, k), notation(a, h, -k), notation(a, -h, -k)];
    return q(
      `Let f(x) = ${b}^x. Write g(x) = ${rule(a, String(b), input(h), k)} with function notation. Then use the transformations. The point ${point(p, b ** p)} is on f. Find its matching point on g.`,
      [
        choice("g in function notation", right, ...other),
        ["x-coordinate of the matching point", p + h],
        ["y-coordinate of the matching point", a * b ** p + k],
      ],
      "Replace the complete power by f with the same input. Then move the point: change the x-coordinate for the input, and change the y-coordinate for the output.",
    );
  },
  (i) => {
    const a = at([2, -5, 1 / 2, -3, 3, -2, 1 / 3, 4, -1 / 2, 5, -4, -6], i);
    const h = at([3, -2, -5, 1, -4, 6, 2, -1, 4, -3, 5, -6], i);
    const k = at([-5, 4, 1, -2, 7, 3, -6, 2, 9, -8, 6, -1], i);
    const x = at([4, 1, 6, 3, 2], i);
    const y = at([10, 6, 18, 12], i) * (Math.abs(a) === 1 / 3 ? 3 : 1);
    return q(
      `The graph of an exponential function f passes through ${point(x, y)}. A new function is ${notation(a, h, k)}. Choose the correct description of the change from f to g. Then find the point of g that matches ${point(x, y)}.`,
      [
        choice(
          "Description, in this order",
          words(a, h, k),
          words(a, -h, k),
          words(a, h, -k),
          words(a, -h, -k),
        ),
        ["x-coordinate of the matching point", x + h],
        ["y-coordinate of the matching point", a * y + k],
      ],
      "The change in parentheses acts on the x-coordinate. The number in front multiplies the y-coordinate. Then add the last number.",
    );
  },
  (i) => {
    const kind = at([2, 3, 3, 2, 2, 3, 2, 3, 3, 2, 2, 3], i);
    const m = at([2, -1, 1, 3, 4, -2, -3, 5, -4, 6, 1, 7], i);
    const move = at([4, 5, -3, 2, -6, 3, 7, -5, 1, -2, -4, -8], i);
    const base = at(["5", "1.4", "3", "2", "6"], i);
    const g = kind === 2 ? rule(2, base, "x", 2 * m + move) : rule(1, base, "2x", m + move);
    return q(
      `Two steps change the graph of f(x) = ${rule(1, base, "x", m)} to the graph of g(x) = ${g}. The first step changes the complete graph of f. The second step is a vertical translation. Find the two steps.`,
      [
        ["First step", FIRST[kind], FIRST],
        ["Number added to the power, after the first step only", kind === 2 ? 2 * m : m],
        ["Second step: vertical translation, in units (negative for down)", move],
      ],
      "First compare the two exponential parts. Then do this step for the complete rule of f, with its added number. Compare the result with g.",
    );
  },
);

// ---------- 274: common point ----------

const twoBases = mixed(pairs(["2", "3", "4", "1/2"], ["5", "7", "10"]), 5);
const commonPoint = rotate(
  (i) => {
    const [b, c] = at(twoBases, i);
    const a = at([1, 1, 4, 1, -1, 3, 1, 5, -2, 1, 6, 1], i);
    const k = at([3, -4, 2, 6, 5, -7, -1, 1, 8, -9, -2, 10], i);
    return q(
      `The graphs of g(x) = ${rule(a, b, "x", k)} and h(x) = ${rule(a, c, "x", k)} meet at one point. Find the value of each power at that point. Then give the coordinates of the point.`,
      [
        [`Value of ${rule(1, b)} at the common point`, 1],
        ["x-coordinate", 0],
        ["y-coordinate", a + k],
      ],
      "The bases are different. Find the exponent that gives the same power for each positive base. Then calculate the height.",
    );
  },
  (i) => {
    const [b, c] = at(twoBases, i + 5);
    const h = at([2, -3, 5, -1, 4, -6, 1, -2, 3, -5, 7, -4], i);
    const a = at([1, 3, 1, 1, -1, 2, 1, 1, 4, 1, -3, 1], i);
    const k = at([4, -2, 7, 1, 3, -5, -6, 9, -1, 2, 8, -8], i);
    return q(
      `The graphs of g(x) = ${rule(a, b, input(h), k)} and h(x) = ${rule(a, c, input(h), k)} meet at one point. Each function has the same exponent. Give the coordinates of the common point.`,
      [
        ["x-coordinate", h],
        ["y-coordinate", a + k],
      ],
      "Different positive bases have the same power for one exponent only. Find the x-value that gives this exponent.",
    );
  },
  (i) => {
    const [b, c] = at(twoBases, i + 9);
    const a = at([1, 2, 1, -1, 5, 1, 3, 1, -4, 1, 2, 6], i);
    const a2 = at([4, 1, -2, 3, 2, 5, 1, 7, 1, -1, 6, 3], i);
    const k = at([3, 5, -2, 8, -6, 1, 4, -3, 9, 2, -7, -1], i);
    return q(
      `The graph of g(x) = ${rule(a, b, "x", k)} and the graph of h(x) = ${rule(a2, c)} + n meet on the y-axis. Find the common point and the number n.`,
      [
        ["y-coordinate of the common point", a + k],
        ["n", a + k - a2],
      ],
      "Each point on the y-axis has the x-coordinate 0. Find the height of g there. The height of h must be the same.",
    );
  },
  (i) => {
    const [small, large] = at(mixed(pairs([2, 3, 4], [5, 6, 7, 8]), 5), i);
    const swap = i % 2 === 1;
    const [b, c] = swap ? [large, small] : [small, large];
    const k = at([3, -2, 5, 1, -4, 6, 4, -1, 2, -3, 7, 8], i);
    const down = i % 3 === 2;
    const a = down ? -1 : 1;
    const side = i % 4 < 2 ? 1 : -1;
    // For x > 0, the greater base has the greater power. A reflection reverses the heights.
    const gHigh = (b > c ? 1 : -1) * a * side > 0;
    const NAMES = ["The graph of g", "The graph of h", "The two graphs have the same height"];
    return q(
      `Justify that the graphs of g(x) = ${rule(a, String(b), "x", k)} and h(x) = ${rule(a, String(c), "x", k)} have only one common point. Calculate the heights at x = 0 and at x = 2. Then compare the graphs for each x ${side > 0 ? ">" : "<"} 0.`,
      [
        ["Common height at x = 0", a + k],
        ["g(2)", a * b * b + k],
        ["h(2)", a * c * c + k],
        [`Higher graph for each x ${side > 0 ? ">" : "<"} 0`, NAMES[gHigh ? 0 : 1], NAMES],
      ],
      `The two rules are different only in the base. Decide which power is greater${side > 0 ? "" : ". For a negative input such as −1, compare the unit fractions"}. Check the sign in front of the power.`,
    );
  },
  (i) => {
    const [b, c] = at(twoBases, i + 3);
    const meet = at([true, false, false, true, false, true], i);
    const a = at([2, 1, 3, 1, 4, -1, 5], i);
    const a2 = at([1, 4, 2, 5, 1], i);
    const k = at([1, 3, -2, 6, -5, 4, 2, -1, 7, -3, 5, 8], i);
    const k2 = a + k - a2 + (meet ? 0 : at([a2 - a || 2, -3, 1, a2 - a || -1], i));
    return q(
      `Do the graphs of g(x) = ${rule(a, b, "x", k)} and h(x) = ${rule(a2, c, "x", k2)} meet on the y-axis? Find the y-intercept of each graph to justify your answer.`,
      [
        ["y-coordinate of the y-intercept of g", a + k],
        ["y-coordinate of the y-intercept of h", a2 + k2],
        yes("Do the graphs meet on the y-axis?", a + k === a2 + k2),
      ],
      "Use the input 0 in each rule. Each power is then the same number. Do the multiplication and the addition.",
    );
  },
);

// ---------- 275: equivalent transformations ----------

const STATEMENTS = ["Only Jennifer", "Only James", "Both students", "Neither student"];
const equivalents = rotate(
  (i) => {
    const [b, n] = at(
      [
        [4, 2],
        [3, -2],
        [2, 5],
        [5, -1],
        [3, 3],
        [2, -3],
        [10, 2],
        [4, -3],
        [5, 2],
        [6, -2],
        [7, 1],
        [2, -4],
      ],
      i,
    );
    const A = b ** n;
    return q(
      `The functions f(x) = ${rule(1, String(b), input(-n))} and g(x) = A(${b})^x have the same graph. Use a property of exponents to find A. Then describe the same graph in two ways as a transformation of y = ${b}^x. ${FRACTION}`,
      [
        ["A", A],
        ["Translation: direction", sideways(-n), MOVES],
        ["Translation: number of units", Math.abs(n)],
        ["Dilation", scale(A), SCALES],
      ],
      n > 0
        ? `Write the power as a product. Use ${b}^(m + n) = ${b}^m × ${b}^n.`
        : `The product ${b}^${-n} × ${rule(1, String(b), input(-n))} is equal to ${b}^x. Use this to compare the heights.`,
    );
  },
  (i) => {
    const [b, n] = at(
      [
        [3, 3],
        [2, -2],
        [4, 2],
        [5, -2],
        [2, 6],
        [3, -1],
        [10, 3],
        [7, -2],
        [6, 2],
        [2, -3],
        [5, 3],
        [4, -1],
      ],
      i,
    );
    const at3 = b ** (3 + n);
    const showAll = b ** (3 + n) <= 100000;
    return q(
      `A graph has the rule g(x) = ${rule(b ** n, String(b))}. Write the rule as g(x) = ${b}^(x + n). Then describe the same graph as a dilation and as a translation of y = ${b}^x. The number n can be negative. Use the two forms to calculate and check g(${showAll ? 3 : 1}).`,
      [
        ["n", n],
        ["Type of the dilation", scale(b ** n), SCALES],
        ["Direction of the translation", sideways(-n), MOVES],
        [`g(${showAll ? 3 : 1})`, showAll ? at3 : b ** (1 + n)],
      ],
      `Write the number in front as a power of ${b}. A unit fraction means that you divide by a power of ${b}. Then combine the two powers.`,
    );
  },
  (i) => {
    const [b, n] = at(
      [
        [2, 1],
        [3, 2],
        [4, 2],
        [2, 3],
        [5, 2],
        [2, 2],
        [3, 3],
        [10, 2],
        [2, 4],
        [6, 2],
        [4, 3],
        [7, 2],
      ],
      i,
    );
    const A = b ** n;
    const kind = at([0, 2, 1, 3], i + Math.floor(i / 4));
    const jenniferRight = kind === 0 || kind === 2;
    const jamesRight = kind === 1 || kind === 2;
    const stretch = jenniferRight ? A : b * n === A ? A + 1 : b * n;
    const left = jamesRight ? n : i % 2 || A > 30 ? n + 1 : A;
    return q(
      `Compare g(x) = ${rule(1, String(b), `x + ${n}`)} with the parent function f(x) = ${b}^x. Jennifer says that g is a vertical stretch of f by a factor of ${stretch}. James says that g is a translation of f ${units(left)} to the left. Use properties of exponents to check the two statements.`,
      [
        ["Correct factor of the vertical stretch", A],
        ["Correct number of units to the left", n],
        ["Correct statement", STATEMENTS[kind], STATEMENTS],
      ],
      "One graph can be a dilation and also a translation. Write the power as a product to find the factor.",
    );
  },
  (i) => {
    const [a, b, n] = at(
      [
        [5, 2, 3],
        [3, 4, 2],
        [2, 5, 1],
        [-1, 3, 2],
        [7, 2, 2],
        [4, 3, 1],
        [-2, 2, 4],
        [6, 10, 1],
        [3, 5, 2],
        [2, 3, 3],
        [-4, 2, 1],
        [9, 2, 3],
      ],
      i,
    );
    const k = at([1, -6, 4, 10, -3, 5, 7, -8, 2, -5, 12, -2], i);
    return q(
      `The functions f(x) = ${rule(a, String(b), `x + ${n}`, k)} and g(x) = A(${b})^x${plus(k)} have the same graph. Use a property of exponents to find A. Then find the horizontal move that gives this graph from the graph of y = ${rule(a, String(b), "x", k)}.`,
      [
        ["A", a * b ** n],
        ["Direction of the horizontal move", sideways(-n), MOVES],
        ["Number of units", n],
      ],
      `Write ${b}^(x + ${n}) as ${b}^x times one number. Then multiply this number by the number in front.`,
    );
  },
  (i) => {
    const [b, n] = at(
      [
        [4, 2],
        [3, 2],
        [2, 3],
        [5, 2],
        [2, 5],
        [3, 4],
        [6, 2],
        [2, 4],
        [10, 2],
        [4, 3],
        [3, 3],
        [7, 2],
      ],
      i,
    );
    const A = b ** n;
    const kind = i % 3;
    const C = [A, b * n, A * b][kind];
    const NAMES = [
      "The graphs are the same",
      "The graph of g is lower at each x",
      "The graph of g is higher at each x",
    ];
    return q(
      `Compare the graphs of f(x) = ${rule(1, String(b), `x + ${n}`)} and g(x) = ${C}(${b})^x. Write f(x) as a number times ${b}^x. Compare the graphs. Then describe f as a translation of y = ${b}^x.`,
      [
        [`Exponent p in ${b}^(x + ${n}) = ${b}^x × ${b}^p`, n],
        [`Number that multiplies ${b}^x in f`, A],
        ["Comparison", NAMES[kind], NAMES],
        [`Direction of the translation from y = ${b}^x to f`, sideways(-n), MOVES],
      ],
      "When you multiply powers with the same base, you add the exponents. Use this rule from right to left.",
    );
  },
);

// ---------- 276: equation from a description ----------

const FORM = (base: string, power: string) =>
  `Write the new rule as g(x) = a(${base})^(${power}) + k.`;
const stretchWords = (s: number) =>
  `${s > 1 ? "Stretch" : "Compress"} it vertically by a factor of ${frac(s)}.`;
const writeRule = rotate(
  (i) => {
    const s = at([4, 1 / 2, 3, 5, 1 / 3, 2, 6, 1 / 4, 7, 3 / 2, 2 / 3, 8], i);
    const sign = i % 2 ? 1 : -1;
    const h = at([2, -3, -1, 4, 5, -2, 1, 3, -4, 6, -5, -6], i);
    const k = at([7, -5, 2, -1, -3, 6, 4, -8, 1, -2, 9, 3], i);
    const base = at(["3", "2", "5", "8", "4"], i);
    return q(
      `Start with the graph of f(x) = ${rule(1, base)}. ${stretchWords(s)} ${sign < 0 ? "Reflect it across the x-axis. " : ""}Then move it ${units(h)} ${h > 0 ? "right" : "left"} and ${units(k)} ${k > 0 ? "up" : "down"}. ${FORM(base, "x − h")} ${FRACTION}`,
      [
        ["a", sign * s],
        ["h", h],
        ["k", k],
      ],
      "The changes of height go in front of the power and after the power. The horizontal move goes in the exponent. Compare its sign with x − h.",
    );
  },
  (i) => {
    const c = at([3, 1 / 4, 2, 1 / 2, 5, 1 / 3, 4, 1 / 5, 6, 1 / 6, 10, 1 / 8], i);
    const k = at([6, -3, -5, 3, 1, -2, 7, 4, -1, -6, 2, 5], i);
    const base = at(["2", "5", "3", "6", "7"], i);
    return q(
      `${c > 1 ? "Compress" : "Stretch"} the graph of f(x) = ${rule(1, base)} horizontally by a factor of ${frac(1 / c)}. Then move it ${units(k)} ${k > 0 ? "up" : "down"}. Write the new rule as g(x) = (${base})^(cx) + k. ${FRACTION}`,
      [
        ["c", c],
        ["k", k],
      ],
      "The factor multiplies each x-coordinate. Think about the point with x = 1. Find its new x-coordinate. The exponent at the new x-coordinate must still be 1.",
    );
  },
  (i) => {
    const m = at([7, 3, 1, -2, 4, -6, 5, 2, -4, 6, -1, 8], i);
    const base = at(["6", "2", "3", "5", "4", "1/2"], i);
    const n = at([2, 5, 3, 4, 6], i);
    const [text, a, h, k] = [
      [
        `Stretch it vertically by a factor of ${n}. Then move it ${n} units down and ${n + 1} units left.`,
        n,
        -(n + 1),
        n * m - n,
      ],
      [`Stretch it vertically by a factor of ${n}. Then move it ${n} units right.`, n, n, n * m],
      [
        `Compress it vertically by a factor of 1/2. Then move it ${n} units right.`,
        1 / 2,
        n,
        m / 2,
      ],
      [
        `Move it ${n} units left and ${n} units up. Then stretch it vertically by a factor of 2.`,
        2,
        -n,
        2 * (m + n),
      ],
    ][i % 4] as [string, number, number, number];
    return q(
      `Start with the graph of f(x) = ${rule(1, base, "x", m)}. ${text} A vertical dilation multiplies each height by its factor. ${FORM(base, "x − h")} ${FRACTION}`,
      [
        ["a", a],
        ["h", h],
        ["k", k],
      ],
      "Do the steps in the given order. A vertical dilation changes each term of the rule at that time.",
    );
  },
  (i) => {
    const base = at(["2", "4", "5", "3", "7", "6", "9"], i);
    const n = 2 + ((i * 3) % 7);
    const base2 = at(["3", "8", "2", "10", "5"], i);
    const n2 = 2 + ((i * 5) % 6);
    const all = (b: string, v: number) =>
      [
        [`moved ${v} units left`, rule(1, b, `x + ${v}`)],
        [`moved ${v} units right`, rule(1, b, `x − ${v}`)],
        [`moved ${v} units up`, rule(1, b, "x", v)],
        [`moved ${v} units down`, rule(1, b, "x", -v)],
        [`stretched vertically by a factor of ${v}`, rule(v, b)],
        [`compressed vertically by a factor of 1/${v}`, rule(1 / v, b)],
        [`stretched horizontally by a factor of ${v}`, rule(1, b, `x/${v}`)],
        [`compressed horizontally by a factor of 1/${v}`, rule(1, b, `${v}x`)],
      ] as const;
    // The wrong rules use the same number in a different position.
    const wrong = [
      [1, 2, 3],
      [0, 3, 2],
      [0, 3, 4],
      [1, 2, 5],
      [7, 2, 5],
      [6, 3, 4],
      [7, 5, 4],
      [6, 4, 5],
    ];
    const pick = (label: string, b: string, v: number, kind: number) => {
      const rules = all(b, v);
      return choice(label, rules[kind][1], ...wrong[kind].map((w) => rules[w][1]));
    };
    // Part 1 is a translation. Part 2 is a dilation.
    const [one, two] = [i % 4, 4 + ((i + Math.floor(i / 4)) % 4)];
    return q(
      `Part 1: The graph of f(x) = ${rule(1, base)} is ${all(base, n)[one][0]}. Choose the new rule. Part 2: The graph of p(x) = ${rule(1, base2)} is ${all(base2, n2)[two][0]}. Choose the new rule.`,
      [pick("Part 1: new rule", base, n, one), pick("Part 2: new rule", base2, n2, two)],
      "First decide if the change acts on the output or on the input. A change of the input is in the exponent and has the opposite effect.",
    );
  },
  (i) => {
    const mirror = at([1, 2, 0], i);
    const s = at([2, 3 / 2, 5, 1 / 2, 3, 4, 8, 1 / 4, 6, 1 / 3, 7, 3], i);
    const k = at([-3, 4, 1, 6, -2, -5, 8, 3, -1, 2, -7, 5], i);
    const base = at(["3", "2", "6", "4", "5"], i);
    const [a, c] = [mirror === 1 ? s : -s, mirror === 0 ? 1 : -1];
    return q(
      `Start with the graph of f(x) = ${rule(1, base)}. Reflect it across ${["the x-axis", "the y-axis", "the x-axis and across the y-axis"][mirror]}. ${stretchWords(s)} Then move it ${units(k)} ${k > 0 ? "up" : "down"}. ${FORM(base, "cx")} ${FRACTION}`,
      [
        ["a", a],
        ["c", c],
        ["k", k],
      ],
      "One reflection changes the sign of each output. The other reflection changes the sign of the input. Decide where each minus sign goes.",
    );
  },
);

// ---------- 277: equation from a graph ----------

const TOP = 11;
/** The curve and its dashed asymptote. The labelled points have integer coordinates. */
const curve = (
  f: (x: number) => number,
  from: number,
  to: number,
  k: number,
  shown: number[],
): Chart => ({
  kind: "curve",
  points: samples(from, to, 60, f),
  comparison: [
    [from, k],
    [to, k],
  ],
  description: `An exponential curve through ${shown.map((x) => point(x, f(x))).join(" and ")}. One end of the curve gets nearer and nearer to a dashed horizontal line. The dashed line passes through ${point(from, k)} and ${point(to, k)}.`,
});
/** Keeps the rows with a graph that is not too high to read. */
const fits = (heights: number[]) => Math.max(0, 1, ...heights) - Math.min(0, ...heights) <= TOP;
const scaled = mixed(
  pairs(
    [
      [1, 2],
      [-1, 2],
      [2, 2],
      [3, 2],
      [-2, 2],
      [-3, 2],
      [1, 3],
      [-1, 3],
      [2, 3],
      [-2, 3],
      [1, 5],
      [-1, 5],
    ],
    [-3, 2, -1, 4, 1, 3, -4, 5, -2],
  ).filter(([[a, b], k]) => fits([k, a * b ** 1.1 + k])),
  17,
);
const moved = mixed(
  pairs(
    [
      [2, 3],
      [2, -2],
      [3, 1],
      [2, -3],
      [5, 2],
      [3, -1],
      [2, 1],
      [5, -2],
      [3, 2],
      [2, -1],
      [2, 2],
      [5, 4],
    ],
    [0, 4, -2, 1, -3, 3, -5, 2],
  ).filter(([[b], k]) => fits([k, b ** (b === 2 ? 2.1 : 1.1) + k])),
  19,
);
const LINE = "The dashed line is the horizontal asymptote.";
const graphRule = rotate(
  (i) => {
    const [[a, b], k] = at(scaled, i);
    return q(
      `The graph is a transformation of y = ${b}^x. ${LINE} There is no horizontal translation. Write the rule as g(x) = a(${b})^x + k.`,
      [
        ["a", a],
        ["k", k],
      ],
      "The asymptote of the parent function is y = 0. Its graph is 1 unit above the asymptote at x = 0. Measure the same distance on the new graph.",
      curve((x) => a * b ** x + k, -4, 1.1, k, [0, 1]),
    );
  },
  (i) => {
    const [[b, h], k] = at(moved, i);
    const end = h + (b === 2 ? 2.1 : 1.1);
    return q(
      `The graph is a translation of y = ${b}^x. ${LINE} There is no reflection and no dilation. Write the rule as g(x) = (${b})^(x − h) + k.`,
      [
        ["h", h],
        ["k", k],
      ],
      "Find the point of the parent function that is 1 unit above its asymptote. Find the point of the new graph with the same distance from the dashed line.",
      curve((x) => b ** (x - h) + k, h - 4, end, k, [h, h + 1]),
    );
  },
  (i) => {
    const [[a, b], k] = at(scaled, i * 3 + 20);
    const c = i % 2 ? 1 : -1;
    const f = (x: number) => a * b ** (c * x) + k;
    return q(
      `The graph is a transformation of y = ${b}^x. ${LINE} There is no horizontal translation. The rule is g(x) = a(${b})^E + k. The exponent E is x or −x. Find the three parts of the rule.`,
      [
        ["a", a],
        ["E", c > 0 ? "x" : "−x", ["x", "−x"]],
        ["k", k],
      ],
      "See on which side the curve comes near to the dashed line. The parent function does this on the left. Then measure the distance from the dashed line at x = 0.",
      c > 0 ? curve(f, -4, 1.1, k, [0, 1]) : curve(f, -1.1, 4, k, [0, -1]),
    );
  },
  (i) => {
    const [[b, h], up] = at(moved, i * 2 + 25);
    if (i % 2) {
      const from = h - (b === 2 ? 2.1 : 1.1);
      return q(
        `The graph is a transformation of y = ${b}^x. ${LINE} There is no dilation. Write the rule as g(x) = (${b})^(n − x) + k.`,
        [
          ["n", h],
          ["k", up],
        ],
        "The exponent is 0 at the point that is 1 unit from the dashed line. Find the x-coordinate of this point. Then find n.",
        curve((x) => b ** (h - x) + up, round(from, 1), h + 4, up, [h, h - 1]),
      );
    }
    const k = -up;
    return q(
      `The graph is a transformation of y = ${b}^x. ${LINE} The graph has a reflection and no dilation. Write the rule as g(x) = −(${b})^(x − h) + k.`,
      [
        ["h", h],
        ["k", k],
      ],
      "The exponent is 0 at the point that is 1 unit from the dashed line. Find the x-coordinate of this point. Then find h.",
      curve((x) => -(b ** (x - h)) + k, h - 4, round(h + (b === 2 ? 2.1 : 1.1), 1), k, [h, h + 1]),
    );
  },
);

// ---------- compound interest ----------

type Frequency = [word: string, perYear: number, period: string];
const YEARLY: Frequency = ["annually", 1, "year"];
const HALF: Frequency = ["semiannually", 2, "half year"];
const QUARTERLY: Frequency = ["quarterly", 4, "quarter"];
const MONTHLY: Frequency = ["monthly", 12, "month"];
const WEEKLY: Frequency = ["weekly", 52, "week"];
const DAILY: Frequency = ["daily", 365, "day"];
const PERIODS = [YEARLY, HALF, QUARTERLY, MONTHLY, WEEKLY, DAILY];
/** The number of compounding periods in a year, as text. */
const inYear = ([, n]: Frequency) =>
  n === 52 ? " Use 52 weeks in a year." : n === 365 ? " Use 365 days in a year." : "";
const balance = (P: number, percent: number, n: number, t: number) =>
  P * (1 + percent / 100 / n) ** (n * t);
const CENT = "to the nearest cent";
const CALCULATOR = "Use a calculator. Round only at the end.";
const savers = ["Robyn", "Santos", "Hans", "Luciana", "Aeryn", "Omar", "Mei", "Celia"];

// ---------- 278: compound-interest balance ----------

const compoundBalance = rotate(
  (i) => {
    const [P, r, when, t] = at(
      [
        [1000, 8, QUARTERLY, 5],
        [5000, 10, HALF, 2],
        [1200, 0.2, WEEKLY, 10],
        [1700, 1.8, MONTHLY, 5],
        [2000, 1.25, YEARLY, 8],
        [15000, 4.5, MONTHLY, 15],
        [2500, 3.6, DAILY, 4],
        [800, 6, QUARTERLY, 7],
        [3200, 2.5, HALF, 9],
        [950, 5, MONTHLY, 3],
        [12000, 4.85, QUARTERLY, 6],
        [640, 7, YEARLY, 12],
        [4400, 2.6, WEEKLY, 5],
        [7400, 3, HALF, 11],
        [1900, 9, MONTHLY, 2],
      ] as [number, number, Frequency, number][],
      i,
    );
    return q(
      `${at(savers, i)} puts $${num(P)} in an account. The annual interest rate is ${r}%, compounded ${when[0]}.${inYear(when)} Find the balance after ${t} years. ${CALCULATOR}`,
      [
        [`Number of times that the account gets interest in ${t} years`, when[1] * t],
        [`Balance after ${t} years, in dollars, ${CENT}`, round(balance(P, r, when[1], t))],
      ],
      "Write the rate as a decimal. Divide it by the number of periods in a year. The exponent is the total number of periods.",
    );
  },
  (i) => {
    const [P, r, when, t] = at(
      [
        [3100, 4, QUARTERLY, 3],
        [1400, 6, MONTHLY, 4],
        [9000, 2, HALF, 6],
        [2200, 5.2, WEEKLY, 2],
        [650, 3.5, YEARLY, 9],
        [5600, 7.3, DAILY, 3],
        [18000, 3.2, QUARTERLY, 10],
        [750, 9.6, MONTHLY, 1],
        [4800, 5.5, HALF, 4],
        [2750, 1.5, MONTHLY, 8],
        [1100, 8, YEARLY, 6],
        [6400, 2.4, QUARTERLY, 12],
        [3900, 4.2, MONTHLY, 7],
        [980, 12, HALF, 5],
        [25000, 1.9, YEARLY, 7],
      ] as [number, number, Frequency, number][],
      i,
    );
    const key = round(balance(P, r, when[1], t));
    return q(
      `${at(savers, i + 3)} invests $${num(P)} at ${r}% annual interest, compounded ${when[0]}.${inYear(when)} There are no other deposits. Find the balance after ${t} year${t === 1 ? "" : "s"}. Then find the interest. The interest is the money that the account adds to the first deposit. ${CALCULATOR}`,
      [
        [`Balance in dollars, ${CENT}`, key],
        [`Interest in dollars, ${CENT}`, round(key - P)],
      ],
      "Use the compound-interest formula to find the full balance. The balance includes the first deposit.",
    );
  },
  (i) => {
    const [P, r, t] = at(
      [
        [2000, 6, 4],
        [5200, 3, 10],
        [1500, 8, 3],
        [10000, 4, 5],
        [800, 9, 6],
        [3600, 5, 8],
        [7000, 2, 12],
        [1250, 7, 5],
        [4300, 10, 2],
        [900, 4.5, 7],
        [6200, 3.5, 9],
        [2400, 6.5, 6],
        [16000, 2.5, 4],
        [550, 12, 3],
        [3300, 5.4, 11],
      ],
      i,
    );
    const [one, two] = at(
      [
        [YEARLY, MONTHLY],
        [HALF, DAILY],
        [QUARTERLY, YEARLY],
        [MONTHLY, HALF],
        [YEARLY, QUARTERLY],
      ],
      i,
    );
    return q(
      `Two accounts start with $${num(P)}. Each account has an annual interest rate of ${r}%. Account A compounds the interest ${one[0]}. Account B compounds the interest ${two[0]}.${inYear(one)}${inYear(two)} Find each balance after ${t} years. ${CALCULATOR}`,
      [
        [`Balance of account A, in dollars, ${CENT}`, round(balance(P, r, one[1], t))],
        [`Balance of account B, in dollars, ${CENT}`, round(balance(P, r, two[1], t))],
      ],
      "Only the number of periods in a year is different. It changes the rate for one period and the exponent.",
    );
  },
  (i) => {
    const [P, r, when, months] = at(
      [
        [1800, 6, MONTHLY, 18],
        [2600, 4, QUARTERLY, 30],
        [5200, 5, HALF, 42],
        [700, 9, MONTHLY, 27],
        [3400, 8, QUARTERLY, 15],
        [8000, 3, HALF, 66],
        [1350, 2.4, MONTHLY, 40],
        [4100, 6.4, QUARTERLY, 21],
        [960, 7, HALF, 30],
        [2900, 10, MONTHLY, 9],
        [12500, 3.2, QUARTERLY, 51],
        [6600, 4.4, HALF, 18],
        [1950, 5.4, MONTHLY, 50],
        [840, 11, QUARTERLY, 33],
        [3750, 2.8, HALF, 54],
      ] as [number, number, Frequency, number][],
      i,
    );
    return q(
      `An account starts with $${num(P)}. The annual interest rate is ${r}%, compounded ${when[0]}. Find the balance after ${months} months. ${CALCULATOR}`,
      [
        ["Time in years, as an exact decimal or a fraction", months / 12],
        [`Number of compounding periods in ${months} months`, (when[1] * months) / 12],
        [`Balance in dollars, ${CENT}`, round(balance(P, r, when[1], months / 12))],
      ],
      "The formula uses the time in years. Change the months to years first. Then find the rate for one period.",
    );
  },
);

// ---------- 281: compound-interest model ----------

const exact: [number, number, Frequency][] = [
  [1500, 4.85, QUARTERLY],
  [2400, 6, MONTHLY],
  [900, 3.5, HALF],
  [5000, 5.2, WEEKLY],
  [1300, 7.3, DAILY],
  [3800, 2.6, QUARTERLY],
  [700, 2.4, MONTHLY],
  [11000, 4.25, YEARLY],
  [2050, 9, MONTHLY],
  [4600, 1.7, HALF],
  [8200, 2.6, WEEKLY],
  [650, 3.65, DAILY],
];
const compoundModel = rotate(
  (i) => {
    const [P, r, when] = at(exact, i);
    return q(
      `${at(savers, i)} invests $${num(P)} at ${r}% annual interest, compounded ${when[0]}.${inYear(when)} Write the balance after t years as A = P(B)^(kt). B is the factor for one compounding period.`,
      [
        ["P", P],
        ["B, as an exact decimal", round(1 + r / 100 / when[1], 9)],
        ["k", when[1]],
      ],
      "Write the percent as a decimal. Find the part of the rate for one period. Then add it to 1.",
    );
  },
  (i) => {
    const r = at([8, 0.2, 4.5, 1.25, 12, 0.75, 3.9, 10, 6.8, 2.05, 5, 0.6], i);
    const when = at([MONTHLY, WEEKLY, DAILY, HALF, QUARTERLY], i);
    const P = 400 + ((i * 7) % 12) * 350;
    const t = 2 + ((i * 5) % 11);
    return q(
      `An account starts with $${num(P)}. The annual interest rate is ${r}%, compounded ${when[0]}.${inYear(when)} The model is A = P(1 + r/n)^(nt). Find the numbers for the model. Then find the exponent for ${t} years.`,
      [
        ["r, as a decimal", round(r / 100, 9)],
        ["n", when[1]],
        [`Exponent for t = ${t}`, when[1] * t],
      ],
      "The letter r is the annual rate, but not as a percent. The letter n counts the periods in one year.",
    );
  },
  (i) => {
    const when = at([MONTHLY, QUARTERLY, YEARLY, DAILY, HALF, WEEKLY, QUARTERLY], i);
    const r = at([6, 3.2, 0.9, 11, 4.75, 7.5, 1.4, 0.5, 9.1], i);
    const P = 250 * (3 + ((i * 5) % 12));
    const names = PERIODS.map(([word]) => word.replace(/^./, (c) => c.toUpperCase()));
    const [word, n] = when;
    return q(
      `The model A = ${num(P)}(1 + ${round(r / 100, 6)}${n === 1 ? "" : `/${n}`})^${n === 1 ? "t" : `(${n}t)`} gives a bank balance after t years, in dollars. Find the financial terms in the model.`,
      [
        ["First deposit, in dollars", P],
        ["Annual interest rate, as a percent", r],
        ["Compounding", names[PERIODS.findIndex((p) => p[0] === word)], names],
      ],
      "The number in front is the amount at t = 0. Compare the parentheses with 1 + r/n. Change r from a decimal to a percent.",
    );
  },
  (i) => {
    const [percent, when] = at(
      [
        [0.95, QUARTERLY],
        [0.5, MONTHLY],
        [2.1, HALF],
        [0.03, WEEKLY],
        [1.13, QUARTERLY],
        [0.33, MONTHLY],
        [0.01, DAILY],
        [1.6, HALF],
        [0.8, QUARTERLY],
        [0.07, WEEKLY],
        [0.25, MONTHLY],
        [3.4, YEARLY],
      ] as [number, Frequency][],
      i,
    );
    const P = 600 + ((i * 5) % 12) * 450;
    return q(
      `A bank adds ${percent}% interest at the end of each ${when[2]}. The first deposit is $${num(P)}.${inYear(when)} Write the balance after t years as A = P(B)^(kt). Then find the exponent for 3 years.`,
      [
        ["P", P],
        ["B, as an exact decimal", round(1 + percent / 100, 9)],
        ["k", when[1]],
        ["Exponent for t = 3", 3 * when[1]],
      ],
      `The given rate is the rate for one ${when[2]}. It is not an annual rate. Decide if you must divide it.`,
    );
  },
  (i) => {
    const r = at([4.85, 6, 1.5, 9, 3.2, 7, 2.75], i);
    const [word, n] = at([QUARTERLY, MONTHLY, HALF, WEEKLY, DAILY], i);
    const P = 1000 + ((i * 7) % 12) * 275;
    const d = round(r / 100, 6);
    const t = 4 + ((i * 3) % 7);
    const model = (inside: string, power: string) => `A = ${num(P)}(1 + ${inside})^${power}`;
    return q(
      `An account starts with $${num(P)} and has ${r}% annual interest, compounded ${word}.${inYear([word, n, ""])} Choose the model for the balance after t years. Then find the number of compounding periods in ${t} years.`,
      [
        turned(
          choice(
            "Model",
            model(`${d}/${n}`, `(${n}t)`),
            model(String(d), `(${n}t)`),
            model(`${d}/${n}`, "t"),
            model(`${r}/${n}`, `(${n}t)`),
          ),
          i * 3,
        ),
        [`Number of compounding periods in ${t} years`, n * t],
      ],
      "Check three things in each model: the rate as a decimal, the rate for one period, and the number of periods in t years.",
    );
  },
);

// ---------- 279: percent rate from a factor ----------

const SIGNED = "Use a positive number for growth and a negative number for decay.";
const wordFactors: [string, number][] = [
  ["quadruples", 4],
  ["is multiplied by 1.5", 1.5],
  ["becomes one half of the number before", 0.5],
  ["triples", 3],
  ["is multiplied by 0.9", 0.9],
  ["becomes 5 times as large", 5],
  ["doubles", 2],
  ["becomes one fourth of the number before", 0.25],
  ["is multiplied by 2.2", 2.2],
  ["becomes 10 times as large", 10],
  ["is multiplied by 0.65", 0.65],
  ["becomes 1.08 times as large", 1.08],
  ["becomes one fifth of the number before", 0.2],
  ["is multiplied by 3.5", 3.5],
  ["becomes 6 times as large", 6],
];
const things = ["The population of a town", "The number of cells", "The number of users"];
const percentRate = rotate(
  (i) => {
    const [text, b] = at(wordFactors, i);
    const time = at(["year", "hour", "month", "week"], i);
    return q(
      `${at(things, i)} ${text} every ${time}. Find the percent rate of change for one ${time}. ${SIGNED} To justify the rate, start with 100.`,
      [
        [`Number after one ${time}, if the number is 100 now`, round(100 * b, 6)],
        [`Percent rate of change for one ${time}`, round(100 * b - 100, 6)],
      ],
      "Find the change from 100 to the new number. The new number includes the 100 that you had before.",
    );
  },
  (i) => {
    const b = at(
      [1.045, 0.88, 1.23, 0.93, 2.4, 1.007, 0.6, 1.35, 0.955, 3.1, 1.0125, 0.78, 1.9, 0.04, 1.5],
      i,
    );
    const c = at(
      [0.97, 1.6, 0.815, 1.09, 0.5, 4, 1.018, 0.991, 7, 0.86, 0.3, 1.0005, 0.725, 2.05, 0.999],
      i,
    );
    const a = 200 + ((i * 7) % 15) * 150;
    return q(
      `Two models give amounts after t years: f(t) = ${num(a)}(${b})^t and g(t) = ${num(a + 100)}(${c})^t. Find the annual percent rate of change of each amount. ${SIGNED}`,
      [
        ["Annual percent rate for f", round(100 * (b - 1), 6)],
        ["Annual percent rate for g", round(100 * (c - 1), 6)],
      ],
      "The factor is the number with the exponent t. It is 1 plus the rate as a decimal. Solve for the rate. Then write it as a percent.",
    );
  },
  (i) => {
    const [top, bottom] = at(
      [
        [5, 4],
        [4, 5],
        [3, 2],
        [7, 10],
        [9, 4],
        [3, 8],
        [6, 5],
        [1, 10],
        [11, 5],
        [19, 20],
        [7, 4],
        [3, 5],
        [13, 8],
        [21, 25],
        [9, 2],
      ],
      i,
    );
    const a = 120 * (2 + (i % 6));
    return q(
      `The model y = ${num(a)}(${top}/${bottom})^x gives an amount after x hours. Write the amount after each hour as a percent of the amount before. Then find the percent rate of change. ${SIGNED}`,
      [
        ["New amount, as a percent of the amount before", round((100 * top) / bottom, 6)],
        ["Percent rate of change for one hour", round((100 * top) / bottom - 100, 6)],
      ],
      "Write the fraction as a decimal and then as a percent. An amount that does not change is 100% of the amount before.",
    );
  },
  (i) => {
    const k = at([4, 2, 3, 5, 1.5, 8, 2.5, 6, 1.2, 10, 1.75, 7, 3.5, 1.1, 9], i);
    const N = at([50, 300, 80, 120, 400, 25, 60, 200, 900, 35], i);
    return q(
      `A quantity becomes ${k} times as large every year. A student says that the growth rate is ${num(round(100 * k, 6))}% per year. Check this statement with a quantity of ${N}.`,
      [
        ["Quantity after one year", round(k * N, 6)],
        ["Increase in the first year", round(k * N - N, 6)],
        ["Correct growth rate, as a percent per year", round(100 * k - 100, 6)],
      ],
      "The growth rate compares the increase with the old quantity. It does not compare the complete new quantity with the old quantity.",
    );
  },
);

// ---------- 282: function from a table ----------

const list = (values: number[]) => values.map((v) => num(v)).join(", ");
const tableTopics: [text: string, start: string][] = [
  ["The number of deer in a forest", "year of study"],
  ["The value of a machine, in dollars,", "year"],
  ["The number of views of a video", "day"],
  ["The mass of a medicine in the blood, in milligrams,", "hour"],
  ["The number of cells in a dish", "hour"],
  ["The number of members of a club", "month"],
];
const GROWTH = [
  "The area of some algae is y square meters",
  "The mass of the bacteria in a dish is y milligrams",
  "The volume of a foam is y liters",
  "The area of a mold spot is y square centimeters",
];
const DECAY = [
  "The mass of a sample is y milligrams",
  "The pressure in a tank is y units",
  "The medicine in a patient is y milligrams",
  "The volume of a balloon is y liters",
];
/** A situation with the time x. A negative x is a time before noon. */
const situation = (b: number, i: number, before: boolean) =>
  `${at(b > 1 ? GROWTH : DECAY, i)} at x hours after noon. ${before ? "A negative x is a time before noon. " : ""}The amount changes by the same factor each hour.`;
const fromTable = rotate(
  (i) => {
    const [a, b, topic] = at(
      [
        [128, 1.25, 0],
        [6400, 0.5, 1],
        [5, 3, 2],
        [625, 0.4, 3],
        [16, 2.5, 4],
        [250, 1.2, 5],
        [8000, 0.75, 1],
        [40, 1.5, 2],
        [1000, 0.7, 3],
        [7, 4, 4],
        [500, 1.4, 0],
        [81, 4 / 3, 5],
        [2000, 0.9, 1],
        [12, 2, 4],
        [243, 2 / 3, 3],
      ],
      i,
    );
    const [text, unit] = tableTopics[topic];
    return q(
      `The table shows data. ${unit.replace(/^./, (c) => c.toUpperCase())} x: 0, 1, 2, 3. ${text} is y: ${list([0, 1, 2, 3].map((x) => a * b ** x))}. Write an exponential function y = a(b)^x that fits the data. ${FRACTION}`,
      [
        ["a", a],
        ["b", b],
      ],
      "Find the output at x = 0. Then divide each output by the output before it.",
    );
  },
  (i) => {
    const [a, b, first] = at(
      [
        [4, 3, 1],
        [48, 0.5, 1],
        [6, 2, -1],
        [2.5, 4, 1],
        [3, 2, 2],
        [96, 0.25, -1],
        [8, 1.5, 1],
        [9, 3, 1],
        [80, 0.5, 2],
        [10, 5, 1],
        [15, 2, 1],
        [0.5, 6, 1],
        [27, 1 / 3, -1],
        [7, 10, -1],
        [20, 0.1, 1],
      ],
      i,
    );
    const xs = [0, 1, 2, 3].map((j) => first + j);
    const outputs = xs.map((x) => frac(a * b ** x)).join(", ");
    return q(
      `${situation(b, i, first < 0)} The table has these values. x: ${xs.map(num).join(", ")}. y: ${outputs}. Write the model as y = a(b)^x. ${FRACTION}`,
      [
        ["b", b],
        ["a", a],
      ],
      first > 0
        ? "Divide each output by the output before it. The table does not show x = 0. Go back in the table with division."
        : "Divide each output by the output before it. Then find the row that gives the initial value.",
    );
  },
  (i) => {
    const [a, b] = at(
      [
        [8000, 1.06],
        [9500, 1.05],
        [11400, 0.97],
        [7200, 1.08],
        [15000, 0.92],
        [6300, 1.13],
        [24000, 0.88],
        [5100, 1.21],
        [18600, 1.03],
        [9900, 0.84],
        [4700, 1.17],
        [31000, 0.95],
        [12800, 1.11],
        [20500, 0.79],
        [3900, 1.34],
      ],
      i,
    );
    const year = 2012 + (i % 9);
    const [thing, unit] = at(
      [
        ["population of a town", "people"],
        ["number of birds on an island", "birds"],
        ["number of visitors to a park", "visitors"],
      ],
      i,
    );
    return q(
      `The table shows the ${thing}. Years: ${[0, 1, 2, 3].map((t) => year + t).join(", ")}. Number of ${unit}: ${list([0, 1, 2, 3].map((t) => Math.round(a * b ** t)))}. The numbers are rounded, so the ratios are not exactly equal. Write a model P(t) = a(b)^t for t years after ${year}.`,
      [
        ["a", a],
        ["b, to the nearest hundredth", b],
      ],
      `The year ${year} is t = 0. Divide the numbers of two consecutive years. Check that the other ratios are near the same decimal.`,
    );
  },
  (i) => {
    const [a, b] = at(
      [
        [3, 2],
        [2, 3],
        [160, 0.5],
        [5, 4],
        [90, 1 / 3],
        [4, 5],
        [64, 1.5],
        [320, 0.25],
        [6, 3],
        [50, 0.2],
        [10, 2],
        [27, 5 / 3],
        [500, 0.6],
        [7, 3],
        [36, 1.5],
      ],
      i,
    );
    const size = b < 1 || !Number.isInteger(b) ? `(${frac(b)})` : `(${b})`;
    const model = (start: number, base: string) => `y = ${num(start)}${base}^x`;
    const step = round(a * b - a, 6);
    const line = `y = ${step < 0 ? `${num(a)} − ${num(-step)}x` : `${num(step)}x + ${num(a)}`}`;
    const wrongStart = a * b === b || Math.abs(a * b - Math.round(a * b)) > 1e-9 ? 2 * a : a * b;
    return q(
      `${situation(b, i + 1, false)} A table has these values. x: 0, 1, 2. y: ${list([0, 1, 2].map((x) => a * b ** x))}. Choose the function that fits all the values. Then find the amount at x = 3. ${FRACTION}`,
      [
        choice(
          "Function",
          model(a, size),
          model(Math.round(wrongStart), size),
          `y = ${size}(${a})^x`,
          line,
        ),
        ["Common ratio", b],
        ["y at x = 3", a * b ** 3],
      ],
      "Test each function at x = 0, x = 1 and x = 2. A function must agree with each value of the table.",
    );
  },
);

// ---------- 283: function from two points ----------

/** A short decimal, or a fraction when the decimal is long. */
const exactText = (y: number) => (Math.abs(round(y, 4) - y) < 1e-12 ? num(y) : frac(y));
const twoPoints = (rows: [a: number, b: number, x1: number, x2: number][]) => (i: number) => {
  const [a, b, x1, x2] = at(rows, i);
  const f = (x: number) => a * b ** x;
  return q(
    `${situation(b, i, x1 < 0)} The graph of y passes through (${num(x1)}, ${exactText(f(x1))}) and (${num(x2)}, ${exactText(f(x2))}). Write the model y = a(b)^x with b > 0. ${FRACTION}`,
    [
      ["b", b],
      ["a", a],
    ],
    `Substitute each point in y = a(b)^x. Divide the two equations to remove a. The quotient is a power of b with the exponent ${x1 < 0 ? `${x2} − (${num(x1)})` : `${x2} − ${x1}`}.`,
  );
};
const graphPoints: [number, number, number][] = [
  [3, 2, 1],
  [1, 3, 2],
  [4, 0.5, -1],
  [1, 4, 1],
  [2, 2, 2],
  [1, 0.25, -1],
  [2, 5, 1],
  [2, 3, 1],
  [3, 1 / 3, -1],
  [1, 2, 3],
  [1, 0.5, -3],
  [2, 0.5, -2],
  [4, 1.5, 2],
  [4, 2, 1],
  [2, 0.2, -1],
];
const fromPoints = rotate(
  twoPoints([
    [10, 3, 2, 4],
    [4, 2, 2, 3],
    [3, 4, 1, 3],
    [2, 0.5, 1, 3],
    [9, 2, 1, 3],
    [6, 5, 1, 2],
    [100, 0.2, 1, 3],
    [0.35, 2, 2, 4],
    [5, 3, 1, 3],
    [32, 1.5, 1, 3],
    [7, 3, 1, 3],
    [7, 2, 3, 5],
    [48, 0.25, 1, 2],
    [2, 6, 1, 3],
    [4, 5, 2, 3],
  ]),
  twoPoints([
    [1, 0.5, -2, 1],
    [2.6, 4, 1, 4],
    [6, 2, -1, 2],
    [27, 1 / 3, 1, 4],
    [5, 2, 1, 5],
    [4, 0.5, -3, 1],
    [2, 3, -1, 2],
    [8, 1.5, 0, 3],
    [40, 0.5, -1, 3],
    [3, 5, 0, 3],
    [1, 4, -1, 2],
    [9, 2, 2, 5],
    [0.5, 10, 1, 4],
    [32, 0.25, -1, 2],
    [12, 2, -2, 2],
  ]),
  (i) => {
    const [text, unit, a, b, x1, x2] = at(
      [
        ["The number of cells in a dish", "hour", 50, 2, 2, 5],
        ["The value of a computer, in dollars,", "year", 1600, 0.5, 1, 3],
        ["The number of users of an app", "month", 200, 3, 1, 3],
        ["The mass of a sample, in grams,", "day", 640, 0.5, 2, 5],
        ["The number of fish in a lake", "year", 400, 1.5, 1, 3],
        ["The number of bees in a hive", "month", 250, 2, 3, 5],
        ["The value of a car, in dollars,", "year", 20000, 0.8, 1, 3],
        ["The number of views of a video", "day", 30, 4, 1, 3],
        ["The medicine in the blood, in milligrams,", "hour", 500, 0.6, 1, 3],
        ["The number of ants in a nest", "week", 80, 2.5, 1, 3],
        ["The light in the water, in lux,", "meter", 1000, 0.7, 1, 3],
        ["The number of plants in a field", "year", 125, 1.2, 1, 3],
        ["The number of bacteria on a plate", "hour", 6, 10, 2, 4],
        ["The height of a bounce, in centimeters,", "bounce", 250, 0.8, 1, 3],
        ["The number of members of a club", "year", 90, 1.1, 1, 3],
      ] as [string, string, number, number, number, number][],
      i,
    );
    const f = (x: number) => round(a * b ** x, 6);
    return q(
      `${text} changes by the same factor for each ${unit}. It is ${num(f(x1))} at x = ${x1} and ${num(f(x2))} at x = ${x2}. The variable x counts each ${unit}. Write the function y = a(b)^x with b > 0.`,
      [
        ["b", b],
        ["a", a],
      ],
      "Write the data as two points. Divide the outputs to remove a. Decide how many times the factor acts between the two points.",
    );
  },
  (i) => {
    const [a, b, x] = at(graphPoints, i);
    const f = (v: number) => a * b ** v;
    const up = b > 1;
    const edge = up ? x + 0.05 : x - 0.05;
    return q(
      `${situation(b, i, true)} The graph shows y. The x-axis is its asymptote. The curve passes through grid points at x = 0 and at x = ${num(x)}. Write the model y = a(b)^x with b > 0. ${FRACTION}`,
      [
        ["a", a],
        ["b", b],
      ],
      "Read the two grid points on the curve. The point at x = 0 gives one of the numbers directly. Substitute the other point to find b.",
      {
        kind: "curve",
        points: up ? samples(-4, edge, 81, f) : samples(edge, 4, 81, f),
        description: `An exponential curve through ${point(0, f(0))} and ${point(x, round(f(x), 6))}. It gets nearer and nearer to the x-axis on the ${up ? "left" : "right"}.`,
      },
    );
  },
);

// ---------- 287: equivalent factor for a time unit ----------

const TEN_THOUSANDTH = "to the nearest ten-thousandth";
/** The time units. Each larger unit contains the given number of smaller units. */
const unitPairs: [large: string, small: string, count: number][] = [
  ["year", "quarter", 4],
  ["year", "month", 12],
  ["minute", "second", 60],
  ["year", "half year", 2],
  ["week", "day", 7],
  ["hour", "minute", 60],
  ["day", "hour", 24],
];
const rewriteFactor = rotate(
  (i) => {
    const [b, n] = at(
      [
        [1.1, 2],
        [0.8, 3],
        [1.05, 2],
        [2, 4],
        [0.9, 2],
        [1.2, 3],
        [0.5, 3],
        [1.3, 2],
        [0.95, 2],
        [3, 2],
        [1.1, 3],
        [0.7, 2],
      ],
      i,
    );
    const a = 100 + ((i * 5 + 6) % 12) * 50;
    const thing = at(["a population", "the value of a coin in dollars", "the number of cells"], i);
    return q(
      `P(t) = ${num(a)}(${b})^(${n}t) gives ${thing} after t years. Write the rule as P(t) = a(c)^t. Then c is the factor for one year.`,
      [
        ["a", a],
        ["c, as an exact decimal", round(b ** n, 9)],
      ],
      `In one year, the factor ${b} acts ${n} times. Use (${b})^(${n}t) = ((${b})^${n})^t.`,
    );
  },
  (i) => {
    const [c, n] = at(
      [
        [1.2, 2],
        [2, 3],
        [0.9, 2],
        [1.1, 3],
        [0.5, 4],
        [1.5, 2],
        [3, 4],
        [0.7, 2],
        [1.2, 3],
        [0.2, 3],
        [1.3, 2],
        [10, 3],
      ],
      i,
    );
    const a = 60 + ((i * 7) % 12) * 40;
    const [unit, thing] = at(
      [
        ["hour", "number of cells"],
        ["year", "value of a painting, in dollars,"],
        ["day", "mass of a sample, in grams,"],
        ["month", "number of users"],
      ],
      i,
    );
    return q(
      `The ${thing} after t ${unit}s is y = ${num(a)}(${num(c ** n)})^(t/${n}). Write the rule as y = ${num(a)}(c)^t, with c > 0. Then find y at t = 1.`,
      [
        ["c, as an exact decimal", c],
        ["y at t = 1", round(a * c, 6)],
      ],
      `The factor ${num(c ** n)} is for ${n} ${unit}s. The same factor c acts ${n} times in that time. Find the positive number whose power with exponent ${n} is ${num(c ** n)}.`,
    );
  },
  (i) => {
    const [large, small, n] = at(unitPairs, i);
    const b = at([1.021, 1.032, 1.5, 0.95, 1.3, 2, 0.8, 1.2, 0.965, 0.6, 1.08, 0.5], i);
    const a = 200 + ((i * 5) % 12) * 75;
    const t = 2 + (i % 4);
    return q(
      `A(t) = ${num(a)}(${b})^t gives an amount after t ${large}s. One ${large} has ${n} ${small}${small === "half year" ? "s (2 × 6 months)" : "s"}. Write the rule as A(t) = ${num(a)}(c)^(kt), where c is the factor for one ${small}. Use a calculator.`,
      [
        ["k", n],
        [`c, ${TEN_THOUSANDTH}`, round(b ** (1 / n), 4)],
        [`Exponent kt after ${t} ${large}s`, n * t],
      ],
      `The factor c acts ${n} times in one ${large}. Thus c^${n} = ${b}. On a calculator, use the exponent 1/${n} in parentheses.`,
    );
  },
  (i) => {
    const s = at([72, 68, 20, 25, 70, 22, 65, 18, 74, 24, 66, 21], i);
    const d = at([140, 112, 75, 60, 130, 68, 95, 80, 118, 66, 104, 77], i);
    const rate = at([0.4, 0.3, 0.05, 0.12, 0.25, 0.08, 0.5, 0.15, 0.35, 0.2, 0.6, 0.1], i);
    const unit = s > 60 ? "°F" : "°C";
    return q(
      `The temperature of water after t minutes is T(t) = ${s} + ${d}(2.72)^(−${rate}t), in ${unit}. Rewrite the function so that the coefficient of t in the exponent is 1. The new form is T(t) = m + n(c)^t. Use a calculator.`,
      [
        ["m", s],
        ["n", d],
        ["c, to the nearest thousandth", round(2.72 ** -rate, 3)],
      ],
      `Use a^(mn) = (a^m)^n. Put the number −${rate} in a power of 2.72 and keep t outside. Calculate this power with parentheses around the exponent.`,
    );
  },
  (i) => {
    const [large, small, n] = at([...unitPairs.slice(0, 2), ...unitPairs.slice(3, 5)], i);
    const toLarge = i % 8 >= 4;
    const a = 500 + ((i * 5) % 12) * 125;
    const b = toLarge
      ? at([1.008, 1.0033, 0.98, 1.015], i)
      : at([1.06, 0.92, 1.045, 1.4, 1.025, 0.85, 1.12, 0.9], i + (i > 7 ? 1 : 0));
    const correct = toLarge ? `${num(a)}(${b}^${n})^t` : `${num(a)}(${b}^(1/${n}))^(${n}t)`;
    const others = toLarge
      ? [`${num(a)}(${n} × ${b})^t`, `${num(a)}(${b}^(1/${n}))^t`, `${num(a)}(${b}^${n})^(${n}t)`]
      : [
          `${num(a)}(${b}/${n})^(${n}t)`,
          `${num(a)}(${b}^${n})^(${n}t)`,
          `${num(a)}(${b}^(1/${n}))^(t/${n})`,
        ];
    return q(
      `The model A(t) = ${num(a)}(${b})^${toLarge ? `(${n}t)` : "t"} gives an amount after t ${large}s. Choose the equal expression that has the factor for one ${toLarge ? large : small} in parentheses. Then calculate this factor. One ${large} has ${n} ${small}s.`,
      [
        turned(choice("Equal expression", correct, ...others), i + (i >> 2)),
        [
          `Factor for one ${toLarge ? large : small}, ${TEN_THOUSANDTH}`,
          round(b ** (toLarge ? n : 1 / n), 4),
        ],
      ],
      "In a power of a power, you multiply the exponents. Multiply the exponents in each expression. The product must be the exponent in the model.",
    );
  },
);

// ---------- 286: effective percent rate ----------

const HUNDREDTH = "to the nearest hundredth of a percent";
/** Fields for the factor and the percent change over the new interval. */
const effective = (f: number, interval: string): Field[] => [
  [`Factor for one ${interval}, ${TEN_THOUSANDTH}`, round(f, 4)],
  [
    `Percent ${f > 1 ? "increase" : "decrease"} for one ${interval}, ${HUNDREDTH}`,
    round(Math.abs(100 * (f - 1)), 2),
  ],
];
const AFTER = "Use a calculator. Do not round before the last step.";
const effectiveRate = rotate(
  (i) => {
    const [thing, r, small, n, large] = at(
      [
        ["The number of users of an app", 10, "quarter", 4, "year"],
        ["The balance of an account", 0.8, "quarter", 4, "year"],
        ["The value of a ring", 0.33, "month", 12, "year"],
        ["The population of a town", 2.4, "half year", 2, "year"],
        ["The number of members of a club", 5, "month", 3, "quarter"],
        ["The balance of an account", 0.13, "month", 12, "year"],
        ["The number of views of a video", 6, "day", 7, "week"],
        ["The price of a ticket", 3.5, "quarter", 4, "year"],
        ["The number of trees in a forest", 1.5, "half year", 2, "year"],
        ["The number of subscribers", 2, "month", 12, "year"],
        ["The number of cells", 0.9, "minute", 60, "hour"],
        ["The number of sales", 4, "week", 4, "four-week period"],
      ] as [string, number, string, number, string][],
      i,
    );
    return q(
      `${thing} grows by ${r}% every ${small}. One ${large} has ${n} ${small}s. Find the effective growth rate for one ${large}. ${AFTER}`,
      effective((1 + r / 100) ** n, large),
      `Write the factor for one ${small}. This factor acts ${n} times in one ${large}. Then find the change from 100%.`,
    );
  },
  (i) => {
    const [thing, r, small, n, large] = at(
      [
        ["The population of a species", 0.25, "quarter", 4, "year"],
        ["The value of a car", 1.2, "month", 12, "year"],
        ["The amount of a medicine", 9, "hour", 24, "day"],
        ["The number of hawks in a park", 3, "half year", 2, "year"],
        ["The volume of gas in a tank", 5, "day", 7, "week"],
        ["The value of a phone", 8, "quarter", 4, "year"],
        ["The number of customers", 0.7, "month", 12, "year"],
        ["The charge of a battery", 2, "minute", 60, "hour"],
        ["The value of a machine", 4.5, "half year", 2, "year"],
        ["The mass of ice", 12, "hour", 6, "six-hour period"],
        ["The number of readers", 2.6, "month", 3, "quarter"],
        ["The depth of a pond", 1.4, "week", 4, "four-week period"],
      ] as [string, number, string, number, string][],
      i,
    );
    return q(
      `${thing} decreases by ${r}% every ${small}. One ${large} has ${n} ${small}s. Find the effective rate of decrease for one ${large}. ${AFTER}`,
      effective((1 - r / 100) ** n, large),
      `Find the part that stays after one ${small}. This factor acts ${n} times. Then find how much is missing from 100%.`,
    );
  },
  (i) => {
    const [large, small, n] = at(unitPairs, i);
    const r = at([2.1, 3.2, 40, 5, 25, 60, 80, 4.6, 12, 90, 7.5, 30], i);
    const down = i % 3 === 2;
    const f = (1 + ((down ? -1 : 1) * r) / 100) ** (1 / n);
    return q(
      `${at(["The value of a collection", "The number of cells", "The amount of a chemical", "The size of a population"], i)} ${down ? "decreases" : "increases"} by ${r}% every ${large}. One ${large} has ${n} ${small}s. The percent change is the same for each ${small}. Find the effective rate for one ${small}. ${AFTER}`,
      effective(f, small),
      `Write the factor for one ${large}. The factor for one ${small} acts ${n} times to give it. Use the exponent 1/${n}.`,
    );
  },
  (i) => {
    const [word, M, T, unit] = at(
      [
        ["doubles", 2, 3, "year"],
        ["becomes one half as large", 0.5, 8, "hour"],
        ["triples", 3, 4, "month"],
        ["doubles", 2, 10, "year"],
        ["becomes one fourth as large", 0.25, 6, "day"],
        ["becomes 5 times as large", 5, 8, "week"],
        ["becomes one half as large", 0.5, 12, "year"],
        ["quadruples", 4, 7, "month"],
        ["becomes one third as large", 1 / 3, 9, "hour"],
        ["triples", 3, 20, "minute"],
        ["becomes one tenth as large", 0.1, 4, "day"],
        ["becomes 1.5 times as large", 1.5, 6, "year"],
      ] as [string, number, number, string][],
      i,
    );
    return q(
      `A quantity ${word} every ${T} ${unit}s. The percent change is the same for each ${unit}. Find the effective rate for one ${unit}. ${AFTER}`,
      effective(M ** (1 / T), unit),
      `Write the change for ${T} ${unit}s as one factor. The factor for one ${unit} acts ${T} times to give it. Use the exponent 1/${T}.`,
    );
  },
  (i) => {
    const [b, n, small] = at(
      [
        [1.02, 4, "quarter"],
        [0.97, 12, "month"],
        [1.004, 12, "month"],
        [0.9, 4, "quarter"],
        [1.06, 2, "half year"],
        [0.995, 12, "month"],
        [1.0115, 4, "quarter"],
        [1.0011, 52, "week"],
        [0.94, 2, "half year"],
        [1.03, 4, "quarter"],
        [0.998, 52, "week"],
        [1.0075, 12, "month"],
      ] as [number, number, string][],
      i,
    );
    const a = 300 + ((i * 7) % 12) * 125;
    return q(
      `The model A(t) = ${num(a)}(${b})^(${n}t) gives an amount after t years. Find the percent change for one ${small}. Then find the effective percent change for one year. ${SIGNED} ${AFTER}`,
      [
        [`Percent change for one ${small}, as an exact decimal`, round(100 * (b - 1), 6)],
        [`Effective percent change for one year, ${HUNDREDTH}`, round(100 * (b ** n - 1), 2)],
      ],
      `The number in parentheses is the factor for one ${small}. Find the factor for a complete year. Compare each factor with 1.`,
    );
  },
);

// ---------- 285: compare rates ----------

type Pair = [per: number, unit: Frequency, annual: number];
const NOTE = "Each given rate is the rate for one compounding period.";
/** Gives each name the greater rate in half of the questions. */
const firstWins = (i: number) => at([1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1], i) === 1;
/** Compares a rate for a short period with a yearly rate. */
const comparePlans =
  (
    rows: Pair[],
    sign: 1 | -1,
    text: (a: string, b: string, i: number) => string,
    question: string,
    names: (i: number) => [string, string],
  ): Case =>
  (i) => {
    const [per, unit, annual] = at(rows, i);
    const eff = 100 * sign * ((1 + (sign * per) / 100) ** unit[1] - 1);
    const swap = eff > annual !== firstWins(i);
    const [first, second] = names(i);
    const [shortName, yearName] = swap ? [second, first] : [first, second];
    const verb = sign > 0 ? "increase" : "decrease";
    const parts = [`${per}% per ${unit[2]}`, `${annual}% per year`];
    return q(
      `${text(swap ? parts[1] : parts[0], swap ? parts[0] : parts[1], i)} Find the effective annual rate for the rate that is not annual. Then compare. ${AFTER}`,
      [
        [`Effective annual rate of ${verb} of ${shortName}, ${HUNDREDTH}`, round(eff, 2)],
        [question, eff > annual ? shortName : yearName, [first, second]],
      ],
      `One year has ${unit[1]} periods of one ${unit[2]}. Use the factor for one period ${unit[1]} times. Compare only rates for the same time.`,
    );
  };
const compareRates = rotate(
  comparePlans(
    [
      [0.95, QUARTERLY, 3.75],
      [0.8, QUARTERLY, 3.3],
      [0.05, MONTHLY, 0.5],
      [2.3, HALF, 4.7],
      [1.13, QUARTERLY, 4.5],
      [0.5, MONTHLY, 6.1],
      [0.13, MONTHLY, 1],
      [1.45, HALF, 3],
      [0.6, QUARTERLY, 2.4],
      [0.35, MONTHLY, 4.25],
      [1.52, QUARTERLY, 6.3],
      [0.41, MONTHLY, 5],
    ],
    1,
    (a, b) => `Bank A pays ${a}. Bank B pays ${b}. ${NOTE}`,
    "Better plan for a saver",
    () => ["Bank A", "Bank B"],
  ),
  comparePlans(
    [
      [0.25, QUARTERLY, 1.34],
      [0.32, MONTHLY, 3.5],
      [2.1, QUARTERLY, 8.2],
      [1.5, MONTHLY, 17],
      [4, HALF, 7.9],
      [3, QUARTERLY, 11.8],
      [0.9, MONTHLY, 10.1],
      [6.5, HALF, 12.8],
      [1.2, QUARTERLY, 4.75],
      [2, MONTHLY, 21],
      [0.7, QUARTERLY, 2.75],
      [1.1, MONTHLY, 12.6],
    ],
    -1,
    (a, b, i) =>
      i % 2
        ? `Car A loses value at a rate of ${a}. Car B loses value at a rate of ${b}.`
        : `The population of Species A decreases by ${a}. The population of Species B decreases by ${b}.`,
    "Faster decrease",
    (i) => (i % 2 ? ["Car A", "Car B"] : ["Species A", "Species B"]),
  ),
  (i) => {
    const [r, small, n, large, R] = at(
      [
        [0.018, "second", 60, "minute", 0.99],
        [0.05, "minute", 60, "hour", 3.1],
        [0.03, "second", 60, "minute", 1.79],
        [0.38, "hour", 24, "day", 9.8],
        [1.2, "day", 7, "week", 8.9],
        [0.1, "second", 60, "minute", 6.4],
        [2, "hour", 24, "day", 55],
        [0.2, "minute", 60, "hour", 12.5],
        [3, "day", 7, "week", 23.5],
        [0.015, "second", 60, "minute", 0.92],
        [0.75, "hour", 24, "day", 19.3],
        [0.5, "day", 7, "week", 3.6],
      ] as [number, string, number, string, number][],
      i,
    );
    const eff = 100 * ((1 + r / 100) ** n - 1);
    const swap = eff > R === firstWins(i);
    const [slow, quick] = swap ? ["Bacteria B", "Bacteria A"] : ["Bacteria A", "Bacteria B"];
    return q(
      `${slow} has a growth rate of ${R}% per ${large}. ${quick} has a growth rate of ${r}% per ${small}. One ${large} has ${n} ${small}s. Find the effective rate of ${quick} for one ${large}. Then compare the rates. ${AFTER}`,
      [
        [`Effective rate of ${quick} for one ${large}, ${HUNDREDTH}`, round(eff, 2)],
        ["Faster growth", eff > R ? quick : slow, ["Bacteria A", "Bacteria B"]],
      ],
      `Write the factor for one ${small}. It acts ${n} times in one ${large}. Then compare the two rates for one ${large}.`,
    );
  },
  (i) => {
    const [annual, unit, per] = at(
      [
        [2.1, QUARTERLY, 0.8],
        [3.2, MONTHLY, 0.33],
        [6, QUARTERLY, 1.45],
        [5, MONTHLY, 0.4],
        [8, HALF, 3.95],
        [4.4, QUARTERLY, 1.09],
        [9, MONTHLY, 0.73],
        [3, HALF, 1.48],
        [12, QUARTERLY, 2.9],
        [7.6, MONTHLY, 0.6],
        [10, HALF, 4.85],
        [1.8, QUARTERLY, 0.44],
      ] as [number, Frequency, number][],
      i,
    );
    const eff = 100 * ((1 + annual / 100) ** (1 / unit[1]) - 1);
    const swap = eff > per !== firstWins(i);
    const names: [string, string] =
      i % 2 ? ["The necklace", "The ring"] : ["Account A", "Account B"];
    const [year, short] = swap ? [names[1], names[0]] : names;
    const verb = i % 2 ? "increases in value by" : "grows by";
    return q(
      `${year} ${verb} ${annual}% per year. ${short} ${verb} ${per}% per ${unit[2]}. Change the annual rate to the effective rate for one ${unit[2]}. Then compare. ${AFTER}`,
      [
        [
          `Effective rate of ${year.replace("The", "the")} for one ${unit[2]}, to the nearest thousandth of a percent`,
          round(eff, 3),
        ],
        ["Faster growth", eff > per ? year : short, names],
      ],
      `One year has ${unit[1]} periods of one ${unit[2]}. Use the exponent 1/${unit[1]} on the annual factor.`,
    );
  },
  (i) => {
    const [one, unitA, two, unitB] = at(
      [
        [0.4, MONTHLY, 1.22, QUARTERLY],
        [1.5, QUARTERLY, 3, HALF],
        [2.6, HALF, 0.42, MONTHLY],
        [0.09, WEEKLY, 0.4, MONTHLY],
        [2.05, QUARTERLY, 0.67, MONTHLY],
        [1.9, HALF, 0.96, QUARTERLY],
        [0.75, MONTHLY, 2.24, QUARTERLY],
        [0.115, WEEKLY, 1.55, QUARTERLY],
        [0.55, MONTHLY, 3.4, HALF],
        [3.1, HALF, 1.52, QUARTERLY],
        [0.3, MONTHLY, 0.068, WEEKLY],
        [0.88, QUARTERLY, 0.3, MONTHLY],
      ] as [number, Frequency, number, Frequency][],
      i,
    );
    const [a, b] = [
      [one, unitA],
      [two, unitB],
    ].map(([r, u]) => 100 * ((1 + (r as number) / 100) ** (u as Frequency)[1] - 1));
    return q(
      `Plan A pays ${one}% interest per ${unitA[2]}. Plan B pays ${two}% interest per ${unitB[2]}.${inYear(unitA)}${inYear(unitB)} Find the effective annual rate of each plan. Then choose the better plan for a saver. ${AFTER}`,
      [
        [`Effective annual rate of Plan A, ${HUNDREDTH}`, round(a, 2)],
        [`Effective annual rate of Plan B, ${HUNDREDTH}`, round(b, 2)],
        ["Better plan", a > b ? "Plan A" : "Plan B", ["Plan A", "Plan B"]],
      ],
      "Find how many periods each plan has in one year. Use each factor that number of times. Then compare the yearly rates.",
    );
  },
);

// ---------- 288: initial term ----------

const lower = (n: number) => [...String(n)].map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("");
type Terms = [first: number, r: number, m: number, n: number];
const STEPS =
  "Divide the later term by the earlier term. The quotient is a power of r. Its exponent is the difference of the term numbers. Then go back to term 1.";
const twoTerms = (rows: Terms[], sign: string) => (i: number) => {
  const [first, r, m, n] = at(rows, i);
  const term = (k: number) => frac(first * r ** (k - 1));
  const s = at(["a", "b", "c"], i);
  return q(
    `A geometric sequence contains the terms ${s}${lower(m)} = ${term(m)} and ${s}${lower(n)} = ${term(n)}. ${sign}Find the common ratio r and the initial term ${s}₁. ${FRACTION}`,
    [
      ["r", r],
      [`${s}₁`, first],
    ],
    STEPS,
  );
};
const initialTerm = rotate(
  twoTerms(
    [
      [114688, 1 / 4, 3, 7],
      [5, 3, 3, 5],
      [6, 2, 4, 8],
      [2000, 1 / 5, 2, 4],
      [7, 4, 2, 5],
      [729, 1 / 3, 3, 6],
      [32, 3 / 2, 2, 4],
      [640, 1 / 2, 3, 7],
      [2, 5, 3, 5],
      [9, 10, 2, 5],
      [-4, 3, 2, 4],
      [768, 1 / 4, 2, 4],
      [11, 2, 3, 9],
      [1250, 2 / 5, 2, 4],
      [1 / 2, 6, 2, 4],
    ],
    "The common ratio is positive. ",
  ),
  twoTerms(
    [
      [3, -2, 2, 5],
      [-5, -3, 2, 5],
      [320, -1 / 2, 3, 6],
      [4, -4, 1 + 1, 5],
      [-81, -1 / 3, 2, 5],
      [7, -2, 3, 8],
      [2, -5, 3, 6],
      [-1000, -1 / 10, 1 + 1, 5],
      [6, -3, 3, 6],
      [-9, -2, 4, 7],
      [512, -1 / 4, 2, 5],
      [-3, -10, 2, 5],
      [16, -3 / 2, 2, 5],
      [5, -2, 2, 7],
      [10, -1, 3, 6],
    ],
    "",
  ),
  (i) => {
    const [text, unit, first, r, m, n] = at(
      [
        ["A ball bounces many times. The heights, in centimeters,", "bounce", 243, 2 / 3, 3, 5],
        ["The numbers of new members of a club", "month", 12, 2, 4, 7],
        ["The prizes of a contest, in dollars,", "round", 50, 3, 3, 5],
        ["The values of a machine, in dollars,", "year", 10000, 4 / 5, 2, 4],
        ["The numbers of cells", "hour", 15, 4, 3, 5],
        ["The masses of a sample, in grams,", "day", 960, 1 / 2, 3, 6],
        ["The numbers of views of a video", "day", 40, 5, 2, 4],
        ["The numbers of visitors to a museum", "year", 1600, 3 / 2, 2, 4],
        ["The brightness values of a lamp, in lux,", "hour", 2500, 3 / 5, 3, 5],
        ["The numbers of messages", "step", 3, 6, 2, 4],
        ["The areas of a pattern, in square centimeters,", "stage", 512, 3 / 4, 2, 4],
        ["The numbers of fish in a lake", "year", 80, 5 / 2, 2, 4],
        ["The payments for a job, in dollars,", "week", 1, 3, 4, 8],
        ["The amounts of water in a tank, in liters,", "hour", 1000, 9 / 10, 2, 4],
        ["The numbers of users of an app", "month", 125, 6 / 5, 2, 4],
      ] as [string, string, number, number, number, number][],
      i,
    );
    const term = (k: number) => num(first * r ** (k - 1));
    return q(
      `${text} are the terms of a geometric sequence with a positive ratio. The value for ${unit} ${m} is ${term(m)}. The value for ${unit} ${n} is ${term(n)}. Find the common ratio and the value for ${unit} 1. ${FRACTION}`,
      [
        ["Common ratio", r],
        [`Value for ${unit} 1`, first],
      ],
      STEPS,
    );
  },
  (i) => {
    const [A, s] = at(
      [
        [512, 0.5],
        [3, 2],
        [100, 0.2],
        [8, 1.5],
        [50, 0.6],
      ],
      i,
    );
    const [first, r, m, n] = at(
      [
        [8192, 1 / 4, 3, 5],
        [2, 3, 3, 6],
        [3000, 1 / 10, 2, 4],
        [48, 5 / 4, 2, 3],
        [125, 4 / 5, 2, 4],
        [448, 3 / 4, 2, 4],
        [9, 4, 2, 4],
        [1536, 1 / 8, 2, 4],
        [6, 3, 2, 5],
        [1800, 1 / 3, 2, 4],
        [32, 5 / 2, 2, 5],
        [13, 1, 2, 5],
        [4096, 3 / 8, 2, 4],
        [27, 4 / 3, 2, 4],
        [2401, 6 / 7, 2, 4],
      ] as Terms[],
      i,
    );
    const names = ["The first sequence", "The second sequence"];
    const term = (k: number) => num(first * r ** (k - 1));
    return q(
      `The first sequence is aₙ = ${A}(${s})^(n − 1) for n = 1, 2, 3 and so on. The second sequence is geometric, with a positive ratio. It contains b${lower(m)} = ${term(m)} and b${lower(n)} = ${term(n)}. Compare the two sequences. ${FRACTION}`,
      [
        ["Common ratio of the second sequence", r],
        ["b₁", first],
        ["Greater common ratio", names[r > s ? 1 : 0], names],
      ],
      STEPS,
    );
  },
);

const skills: [string, (seed: number) => Question][] = [
  [
    "describe-horizontal-translations-of-exponential-functions-from-equations",
    horizontalTranslation,
  ],
  ["describe-reflections-of-exponential-functions-from-equations", reflections],
  ["describe-transformations-of-exponential-functions-verbally-a", combined],
  ["describe-vertical-dilations-of-exponential-functions-from-equations", verticalDilation],
  ["describe-vertical-translations-of-exponential-functions-from-equations", verticalTranslation],
  ["determine-and-justify-the-common-point-of-two-exponential-functions", commonPoint],
  ["justify-equivalent-exponential-transformations-using-properties-of-exponents", equivalents],
  ["write-a-transformed-exponential-equation-from-a-verbal-description", writeRule],
  ["write-equations-for-transformed-exponential-functions-given", graphRule],
  ["apply-the-compound-interest-formula-to-investment-and-deprec", compoundBalance],
  ["determine-the-percent-growth-rate-from-an-exponential-growth-factor", percentRate],
  ["write-a-compound-interest-model-from-financial-terms", compoundModel],
  ["write-an-exponential-function-from-equally-spaced-table-data", fromTable],
  ["write-an-exponential-function-given-two-points-on-its-graph", fromPoints],
  ["compare-exponential-growth-or-decay-rates-across-different-time-units", compareRates],
  ["determine-an-effective-percent-rate-for-a-specified-time-interval", effectiveRate],
  ["rewrite-exponential-functions-so-rates-share-the-same-time-u", rewriteFactor],
  ["determine-an-initial-term-from-two-nonconsecutive-geometric-sequence-terms", initialTerm],
];
/** Removes binary noise such as 0.30000000000000004. A fraction such as 1/3 does not change. */
const clean = (key: number) => {
  const short = round(key, 9);
  return Math.abs(short - key) < 1e-12 * Math.max(1, Math.abs(key)) ? short || 0 : key;
};
export const b32: SkillQuestions[] = skills.map(([name, make]) => ({
  id: `math.us-hs.skill.${name}`,
  make: (seed) => {
    const task = make(seed);
    const fields = task.fields.map(([label, key, options]): Field => [
      label,
      typeof key === "number" ? clean(key) : key,
      options,
    ]);
    return { ...task, fields };
  },
}));
