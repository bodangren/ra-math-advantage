import { q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];
/** A fraction in lowest terms with a positive denominator. */
type Slope = [top: number, bottom: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Moves a list so that the correct option does not stay in one place. */
const turn = <T>(list: readonly T[], k: number) => list.map((_, i) => list[(i + k) % list.length]);
const pick = (label: string, correct: string, others: string[], k: number): Field => [
  label,
  correct,
  turn([correct, ...others], k),
];

const num = (x: number) => String(x === 0 ? 0 : x).replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const reduce = (top: number, bottom: number): Slope => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return [top / g, bottom / g];
};
const ratio = (top: number, bottom = 1) => {
  const [t, b] = reduce(top, bottom);
  return b === 1 ? num(t) : `${num(t)}/${b}`;
};
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const set = (points: Point[]) => `{${points.map(pt).join(", ")}}`;
/** A product such as −(2/3)x or 4x. */
const term = ([top, bottom]: Slope, name = "x") =>
  bottom === 1
    ? `${top === 1 ? "" : top === -1 ? "−" : num(top)}${name}`
    : `${top < 0 ? "−" : ""}(${Math.abs(top)}/${bottom})${name}`;
/** A signed number after another term. It is empty for 0. */
const plus = (x: number) => (x === 0 ? "" : x > 0 ? ` + ${num(x)}` : ` − ${num(-x)}`);
const plusText = (text: string) =>
  text.startsWith("−") ? ` − ${text.slice(1)}` : text === "0" ? "" : ` + ${text}`;
/** mx + b, with b as a fraction when it needs one. */
const linear = (m: Slope, b: number, bottom = 1, name = "x") =>
  m[0] === 0 ? ratio(b, bottom) : term(m, name) + plusText(ratio(b, bottom));
/** b + mx */
const reversed = (m: Slope, b: number, name = "x") => {
  const x = term(m, name);
  return `${num(b)}${x.startsWith("−") ? ` − ${x.slice(1)}` : ` + ${x}`}`;
};
const standard = (a: number, b: number, c: number) =>
  `${term([a, 1])} ${b < 0 ? "−" : "+"} ${term([Math.abs(b), 1], "y")} = ${num(c)}`;
const height = ([top, bottom]: Slope, b: number, x: number) => (top * x) / bottom + b;
const FRACTION = "You can enter a fraction such as −3/4.";

const WHOLE: Slope[] = [2, -3, 4, -1, 5, -2, 3, -4, 1, -5, 6].map((n) => [n, 1]);
const PARTS: Slope[] = [
  [1, 2],
  [-2, 3],
  [3, 4],
  [-1, 3],
  [5, 2],
  [-3, 2],
  [2, 5],
  [-3, 4],
  [4, 3],
  [-5, 3],
  [1, 4],
  [-7, 2],
  [2, 3],
  [-2, 5],
  [3, 2],
  [-5, 4],
];
const lineChart = (points: Point[]): Chart => ({
  kind: "curve",
  points,
  description: `A straight line through ${points.map(pt).join(" and ")}. It continues beyond the window.`,
});

// ---------- 53: graph a line ----------

const DIRECTIONS = ["It rises", "It falls", "It is horizontal"];
const direction = (top: number) => DIRECTIONS[top > 0 ? 0 : top < 0 ? 1 : 2];
/** [slope, y-intercept, number of slope steps to the asked point] */
const slopeGraphs: [Slope, number, number][] = [
  [[2, 3], -4, 2],
  [[-3, 1], 5, 3],
  [[0, 1], 7, 4],
  [[5, 2], 1, -2],
  [[-1, 4], 3, 2],
  [[4, 1], -6, -2],
  [[-5, 3], 2, -1],
  [[1, 5], -2, -3],
  [[0, 1], -3, -5],
  [[-2, 1], -1, 4],
  [[3, 4], 6, -2],
  [[-7, 2], 4, 2],
  [[5, 1], 8, -3],
  [[0, 1], 4, 6],
  [[-4, 3], -5, -3],
];
const standardGraphs: [Slope, number, number, number][] = [
  [[-5, 2], 4, 1, 2],
  [[2, 3], -2, 2, -2],
  [[-3, 1], 6, 2, -1],
  [[3, 4], 1, -1, 2],
  [[-1, 2], -5, 3, 3],
  [[4, 1], -3, -1, 2],
  [[-2, 5], 3, 1, -2],
  [[5, 3], 2, -1, -1],
  [[-3, 4], -1, 2, 2],
  [[1, 3], 5, -2, -3],
  [[-6, 1], -2, 1, -1],
  [[7, 2], -4, -1, 2],
  [[-4, 3], 6, 1, 1],
  [[1, 4], -3, -3, 3],
  [[-5, 1], 7, 3, 2],
];
/** [slope, y-intercept, half of the window] */
const drawn: [Slope, number, number][] = [
  [[1, 2], 3, 4],
  [[-2, 1], 1, 2],
  [[2, 3], -4, 3],
  [[-3, 2], 2, 2],
  [[1, 3], -2, 3],
  [[2, 1], -3, 2],
  [[-3, 4], -1, 4],
  [[3, 2], 4, 2],
  [[-1, 2], 4, 4],
  [[-4, 3], 1, 3],
  [[1, 1], 2, 3],
  [[-1, 3], 3, 3],
  [[3, 4], -2, 4],
  [[-2, 3], -3, 3],
  [[-1, 1], -4, 3],
];
const CHECKS = [
  "Only the y-intercept is correct",
  "Only the slope is correct",
  "Both are correct",
  "Neither is correct",
];
const segments: [Slope, number, number, number][] = [
  [[5, 1], 8, -2, 1],
  [[-2, 3], 1, -3, 6],
  [[3, 2], -5, -2, 4],
  [[-4, 1], 3, -1, 3],
  [[1, 4], 2, -8, 4],
  [[-5, 2], -1, -2, 2],
  [[0, 1], -6, -3, 5],
  [[2, 1], -7, -4, 5],
  [[-3, 5], 4, -5, 10],
  [[4, 3], -2, -6, 3],
  [[-6, 1], 5, -1, 2],
  [[3, 1], 0, -3, 4],
  [[-1, 2], -3, -6, 8],
  [[7, 4], 1, -4, 4],
  [[-3, 1], -2, -4, 2],
];

const graphLines = rotate(
  (i) => {
    const [m, b, k] = at(slopeGraphs, i);
    const run = m[1] * (2 + (i % 2));
    const x = m[1] * k;
    return q(
      `Draw the graph of y = ${linear(m, b)}. Start at the point on the y-axis. Use the slope to find more points. Then describe your graph.`,
      [
        ["y-coordinate of the point on the y-axis", b],
        [`Change in y when you move ${run} units right`, (m[0] * run) / m[1]],
        [`y-coordinate of the graph at x = ${num(x)}`, height(m, b, x)],
        ["Direction of the graph from left to right", direction(m[0]), DIRECTIONS],
      ],
      "Compare the equation with y = mx + b. The number b gives the first point. The slope m is the change in y divided by the change in x.",
    );
  },
  (i) => {
    const [m, b, s, k] = at(standardGraphs, i);
    const B = m[1] * s;
    const x = m[1] * k;
    return q(
      `Draw the graph of ${standard(-m[0] * s, B, b * B)}. Give the key features of your graph. ${FRACTION}`,
      [
        ["y-coordinate of the point on the y-axis", b],
        ["Slope of the graph", m[0] / m[1]],
        [`y-coordinate of the graph at x = ${num(x)}`, height(m, b, x)],
      ],
      "Write the equation in slope-intercept form. You can also find the two intercepts first. Then count the change in y and the change in x between two points.",
    );
  },
  (i) => {
    const [m, b, w] = at(drawn, i);
    const check = at([1, 3, 0, 2], i);
    const shown: Slope = [check === 0 || check === 3 ? -m[0] : m[0], m[1]];
    const start = check === 1 || check === 3 ? -b : b;
    const s = m[1] === 1 ? 2 + (i % 3) : 1 + (i % 2);
    const B = m[1] * s;
    const rule = i % 2 ? `y = ${linear(m, b)}` : standard(-m[0] * s, B, b * B);
    return q(
      `A student draws this line as the graph of ${rule}. Find the correct y-intercept and slope from the equation. Then check the y-intercept and the slope of the drawn line. ${FRACTION}`,
      [
        ["Correct y-intercept (y-coordinate)", b],
        ["Correct slope", m[0] / m[1]],
        ["Check of the drawn line", CHECKS[check], CHECKS],
      ],
      "Write the equation as y = mx + b. On the drawn line, find the point on the y-axis. Then count from this point to one end of the line.",
      lineChart([-w, w].map((x) => [x, height(shown, start, x)])),
    );
  },
  (i) => {
    const [m, b, left, right] = at(segments, i);
    return q(
      `Draw the line with slope ${ratio(...m)} and y-intercept ${num(b)}. Draw it from x = ${num(left)} to x = ${right}. Find the two ends of your drawing.`,
      [
        [`y-coordinate of the left end, at x = ${num(left)}`, height(m, b, left)],
        [`y-coordinate of the right end, at x = ${right}`, height(m, b, right)],
      ],
      "Draw the point on the y-axis first. Move right with the slope. To move left, use the opposite changes in x and y.",
    );
  },
);

// ---------- 55: standard form to slope-intercept form ----------

/** [slope top, slope bottom, b top, b bottom, factor of the equation] */
const wholeRewrites = [
  [3, -5, -2],
  [5, 6, 2],
  [-3, 7, 4],
  [2, -4, 5],
  [-4, -3, 3],
  [-1, 8, 6],
  [6, 1, -3],
  [-5, 2, -4],
  [1, -9, 7],
  [-2, -6, -5],
  [4, 10, -2],
  [-7, 3, 2],
  [8, -2, 3],
  [-6, -8, 4],
  [7, 5, -3],
];
const RIGHT =
  "Move the x term to the right side first. Then divide each term by the coefficient of y.";
const rewriteFields = (m: number, b: number): Field[] => [
  ["m", m],
  ["b", b],
];
const rewrite = (equation: string, m: number, b: number) =>
  q(
    `Write ${equation} in the form y = mx + b. Find m and b. Give exact values. ${FRACTION}`,
    rewriteFields(m, b),
    RIGHT,
  );
const mixedRewrites = [
  [2, 4, 7],
  [5, 3, -4],
  [-3, 6, 10],
  [7, 5, 12],
  [-4, 3, 8],
  [6, 4, -9],
  [1, 2, 5],
  [-5, 6, -8],
  [8, 5, 3],
  [3, 9, 5],
  [-7, 4, 6],
  [9, 6, 4],
  [2, 7, -3],
  [-1, 4, -10],
  [4, 10, 15],
];
const rewriteStandard = rotate(
  (i) => {
    const [m, b, B] = at(wholeRewrites, i);
    return rewrite(standard(-m * B, B, b * B), m, b);
  },
  (i) => {
    const [top, bottom] = at(PARTS, i);
    const s = 1 + (i % 3);
    const b = at([4, -2, 5, 3, -6, 1, -3], i);
    const B = bottom * s;
    return rewrite(standard(-top * s, B, b * B), top / bottom, b);
  },
  (i) => {
    const [a, b, c] = at(mixedRewrites, i);
    return rewrite(standard(a, b, c), -a / b, c / b);
  },
  (i) => {
    const [a, b, c] = at(mixedRewrites, i + 4);
    const [A, B] = [Math.abs(a) + 1, i % 3 === 2 ? 1 : b + 1];
    const C = i % 2 ? c + 1 : -c;
    return rewrite(standard(A, -B, C), A / B, -C / B);
  },
);

// ---------- 57: slope and y-intercept to an equation ----------

const starts = [9, -7, 3, -2, 8, -5, 10, -6, 7, -9, 12, -8, 11];
const equationField = (label: string, m: Slope, b: number, k: number, back = false) => {
  const opposite: Slope = [-m[0], m[1]];
  const rule = (s: Slope, c: number) => `y = ${back ? reversed(s, c) : linear(s, c)}`;
  // With m = b, the exchanged numbers give the correct equation again.
  const swapped =
    m[1] === 1 && m[0] === b ? `y = x${plus(b)}` : `y = ${term([b, 1])}${plusText(ratio(...m))}`;
  return pick(label, rule(m, b), [rule(opposite, b), rule(m, -b), swapped], k);
};
const slopeIntercept = rotate(
  (i) => {
    const [m1, b1] = [at(PARTS, 3 * i), at(starts, i)];
    const [m2, b2] = [at(WHOLE, 2 * i + 3), at(starts, 5 * i + 4)];
    return q(
      `Line p has slope ${ratio(...m1)} and y-intercept ${num(b1)}. Line q has slope ${ratio(...m2)} and crosses the y-axis at ${pt([0, b2])}. Select the equation of each line.`,
      [
        equationField("Equation of line p", m1, b1, (7 * i) % 4),
        equationField("Equation of line q", m2, b2, (3 * i + 1) % 4, true),
      ],
      "In y = mx + b, m is the slope and b is the y-intercept. The two terms on the right can be in the opposite order.",
    );
  },
  (i) => {
    const [m, b] = [at(i % 2 ? PARTS : WHOLE, i), at(starts, 3 * i + 1)];
    const move = 2 + ((i * 4) % 7);
    const up = i % 4 < 2;
    return q(
      `Line p has slope ${ratio(...m)} and y-intercept ${num(b)}. Line q has the same slope. Its y-intercept is ${move} units ${up ? "above" : "below"} the y-intercept of line p. Write line q in the form y = mx + b. ${FRACTION}`,
      [
        ["Line q: m", m[0] / m[1]],
        ["Line q: b", up ? b + move : b - move],
        equationField("Equation of line p", m, b, (3 * i + 2) % 4),
      ],
      "The slope takes the place of m. Find the y-intercept of line q. It takes the place of b.",
    );
  },
  (i) => {
    const [m, b] = [at(i % 2 ? WHOLE : PARTS, i + 5), at(starts, i + 2)];
    const flat = pick(
      "Equation of line p",
      `y = ${num(b)}`,
      [`x = ${num(b)}`, `y = ${term([b, 1])}`, `y = x${plus(b)}`],
      (3 * i) % 4,
    );
    const slanted = pick(
      "Equation of line q",
      `y = ${term(m)}`,
      [`y = ${ratio(...m)}`, `x = ${ratio(...m)}`, `y = x${plusText(ratio(...m))}`],
      (i + 1) % 4,
    );
    return q(
      `Line p has slope 0 and y-intercept ${num(b)}. Line q has slope ${ratio(...m)} and y-intercept 0. Select the equation of each line.`,
      [flat, slanted],
      "Write y = mx + b for each line. Replace m and b with the given numbers. Then simplify.",
    );
  },
  (i) => {
    const [m, b] = [at(WHOLE, i), at(starts, 2 * i + 5)];
    const other = at(PARTS, 5 * i + 1);
    const c = at(starts, 2 * i + 8);
    const keepsStart = i % 2 === 0;
    return q(
      `Line r has the equation y = ${reversed(m, b)}. Line s has ${keepsStart ? `the same y-intercept as line r. The slope of line s is ${ratio(...other)}` : `the same slope as line r. The y-intercept of line s is ${num(c)}`}. Write line s in the form y = mx + b. ${FRACTION}`,
      [
        ["Slope of line r", m[0]],
        ["Line s: m", keepsStart ? other[0] / other[1] : m[0]],
        ["Line s: b", keepsStart ? b : c],
      ],
      "The slope is the number that multiplies x. The y-intercept is the number without x. Include the signs.",
    );
  },
);

// ---------- 62: vertical and horizontal changes ----------

const KINDS = [
  "Vertical translation",
  "Horizontal translation",
  "Vertical dilation",
  "Horizontal dilation",
  "Reflection across the x-axis",
  "Reflection across the y-axis",
];
const parentRule = (kind: number, n: number, sign: number) =>
  [`x${plus(sign * n)}`, `(x${plus(sign * n)})`, `${n}(x)`, `(${n}x)`, "−(x)", "(−x)"][kind];
const PARENT =
  "The parent function is f(x) = x. In each rule, the parentheses contain the input of f. A number outside the parentheses acts on the output.";
/** The orders of the kinds. No kind is always in one place. */
const kindRows = [
  [0, 1, 2, 3],
  [3, 5, 0, 4],
  [1, 4, 3, 2],
  [2, 0, 5, 1],
  [5, 3, 1, 0],
  [4, 2, 0, 3],
  [1, 0, 4, 5],
  [3, 2, 1, 0],
  [0, 5, 2, 4],
  [2, 1, 3, 5],
];
const PAIRS = [
  "Horizontal translation and vertical translation",
  "Horizontal dilation and vertical translation",
  "Horizontal translation and vertical dilation",
  "Horizontal dilation and vertical dilation",
];
const MIRRORS = [
  "Reflection across the x-axis",
  "Reflection across the y-axis",
  "Reflections across both axes",
  "No reflection",
];
/** [reflection, change from the number] */
const mirrorRows: [number, number][] = [
  [0, 1],
  [1, 0],
  [3, 3],
  [2, 0],
  [1, 2],
  [0, 3],
  [2, 3],
  [3, 1],
  [0, 0],
  [1, 3],
  [3, 2],
  [2, 0],
  [0, 1],
  [1, 2],
  [3, 0],
];
const insideOut = rotate(
  (i) => {
    const row = at(kindRows, i);
    const rules = row.map((kind, j) =>
      parentRule(kind, 2 + ((3 * i + 5 * j) % 11), (i + j) % 2 ? -1 : 1),
    );
    return q(
      `${PARENT} The rules are g(x) = ${rules[0]}, h(x) = ${rules[1]}, j(x) = ${rules[2]} and k(x) = ${rules[3]}. Name the change that each rule makes.`,
      row.map((kind, j): Field => [`Change in ${"ghjk"[j]}`, KINDS[kind], KINDS]),
      "First find if the number or the negative sign is inside or outside the parentheses. Then find if it adds, multiplies or changes the sign.",
    );
  },
  (i) => {
    const mode = i % 4;
    const [n, k] = [2 + ((i * 3) % 10), 3 + ((i * 5) % 9)];
    const [a, c] = [(i >> 1) % 2 ? -n : n, i % 3 === 0 ? -k : k];
    const inner = mode % 2 === 0 ? `x${plus(a)}` : `${n}x`;
    const asParent = i % 3 !== 1;
    const call = asParent ? `(${inner})` : `f(${inner})`;
    const rule = mode < 2 ? `${call}${plus(c)}` : `${k}${call}`;
    return q(
      `${asParent ? `${PARENT} The new rule is` : "The graph of a function f changes to the graph of"} g(x) = ${rule}. Find the number that makes the horizontal change. Find the number that makes the vertical change. Include a negative sign if the rule subtracts the number.`,
      [
        ["Number that makes the horizontal change", mode % 2 === 0 ? a : n],
        ["Number that makes the vertical change", mode < 2 ? c : k],
        ["Types of the two changes", PAIRS[mode], PAIRS],
      ],
      "A number that acts on x before f makes a horizontal change. A number that acts on the output of f makes a vertical change.",
    );
  },
  (i) => {
    const n = 2 + i;
    const rules = [`f(x) + ${n}`, `f(x + ${n})`, `${n}f(x)`, `f(${n}x)`];
    const asked = at(
      [
        [0, 3],
        [1, 2],
        [3, 0],
        [2, 1],
        [1, 3],
        [2, 0],
        [3, 1],
        [0, 2],
      ],
      i,
    );
    const options = turn(rules, (3 * i) % 4);
    return q(
      `Four functions use the number ${n} to change the graph of f. Their rules are ${options.join(", ")}. Select the rule for each change.`,
      asked.map((kind): Field => [KINDS[kind], rules[kind], options]),
      "Look at the place of the number. Decide if it changes the input or the output of f. Then decide if it adds or multiplies.",
    );
  },
  (i) => {
    const n = 2 + ((i * 7) % 13);
    const [mirror, kind] = at(mirrorRows, i);
    const x = mirror === 1 || mirror === 2 ? "−" : "";
    const inner = [`${x}x`, `${x}x + ${n}`, `${x}x`, `${x}${n}x`][kind];
    const outer = mirror === 0 || mirror === 2 ? "−" : "";
    const rule = `${outer}${kind === 2 ? n : ""}f(${inner})${kind === 0 ? ` + ${n}` : ""}`;
    return q(
      `The graph of a function f changes to the graph of g(x) = ${rule}. Look for negative signs with x and with f. Then look at the number ${n}. Name the changes.`,
      [
        ["Reflection in this rule", MIRRORS[mirror], MIRRORS],
        [`Change from the number ${n}`, KINDS[kind], KINDS],
      ],
      "Find what each symbol acts on. A symbol inside the parentheses acts on the input. A symbol outside acts on the output.",
    );
  },
);

// ---------- 95: point on a line ----------

const PLACES = ["On the line", "Above the line", "Below the line"];
const PLACE = "Position of the point";
const BOTH = ["Both points", "Only point P", "Only point Q", "Neither point"];
/** The place of a point that is `gap` units above the line. */
const place = (gap: number) => PLACES[gap === 0 ? 0 : gap > 0 ? 1 : 2];
const gaps = [0, 2, -3, 1, 0, -1, -4, 0, 5];
const pointChecks = rotate(
  (i) => {
    const m = i % 3 === 2 ? at(WHOLE, i) : at(PARTS, i);
    const b = at([-5, 1, 4, -2, 3, 0, -7], i);
    const x = m[1] * at([2, -3, 4, -1, 3, -2], i);
    const y = height(m, b, x);
    const gap = at(gaps, i);
    return q(
      `Find whether the point ${pt([x, y + gap])} is on the line y = ${linear(m, b)}. First find the y-coordinate of the line at x = ${num(x)}.`,
      [
        [`y-coordinate of the line at x = ${num(x)}`, y],
        [PLACE, place(gap), PLACES],
      ],
      "Substitute the x-coordinate of the point into the equation. Compare the result with the y-coordinate of the point.",
    );
  },
  (i) => {
    const m = i % 2 ? at(PARTS, i + 4) : at(WHOLE, i + 1);
    const x = m[1] * at([-2, 3, 2, -4, 5], i);
    const b = at([6, -4, 2, -9, 7, -1], i);
    const gap = at([-2, 0, 3, 0, -5, 4, 0, 1, -1], i);
    const y = height(m, b, x);
    return q(
      `The task is to write the equation of the line with slope ${ratio(...m)} that passes through ${pt([x, y + gap])}. A student writes y = ${linear(m, b)}. Check the equation with the point.`,
      [
        [`y-coordinate of the student’s line at x = ${num(x)}`, y],
        [PLACE, place(gap), PLACES],
      ],
      "Substitute the x-coordinate of the given point into the student’s equation. The equation is correct only if the result is the y-coordinate of the point.",
    );
  },
  (i) => {
    const m = i % 2 ? at(WHOLE, i + 2) : at(PARTS, i + 7);
    const b = at([3, -6, 1, 8, -2, 5, -4], i);
    const xs = [m[1] * at([-2, 1, -3, 2], i), m[1] * at([3, 4, 7, 5, 6], i)];
    const kind = at([1, 0, 2, 3, 2, 0, 1], i);
    const ys = xs.map((x) => height(m, b, x));
    const p: Point = [xs[0], ys[0] + (kind === 2 || kind === 3 ? 2 : 0)];
    const r: Point = [xs[1], ys[1] - (kind === 1 || kind === 3 ? 4 : 0)];
    return q(
      `The task is to write the equation of the line through P${pt(p)} and Q${pt(r)}. A student writes y = ${linear(m, b)}. Check the equation with the two points.`,
      [
        [`y-coordinate of the student’s line at x = ${num(p[0])}`, ys[0]],
        [`y-coordinate of the student’s line at x = ${num(r[0])}`, ys[1]],
        ["Points that are on the student’s line", BOTH[kind], BOTH],
      ],
      "Check each point independently. Substitute its x-coordinate into the student’s equation. Then compare the y-coordinates.",
    );
  },
  (i) => {
    const [A, B] = at(
      [
        [2, 3],
        [4, -5],
        [-3, 2],
        [5, 4],
        [1, -6],
        [7, 2],
        [-2, 5],
        [6, -1],
      ],
      i,
    );
    const p: Point = [at([3, -2, 4, 1, -5], i), at([2, 5, -1, -3], i)];
    const total = A * p[0] + B * p[1];
    const kind = at([2, 0, 1, 3, 0, 2, 1], i);
    const r: Point = kind === 1 || kind === 3 ? [p[0] + B, p[1] - A + 1] : [p[0] - B, p[1] + A];
    const C = kind === 2 ? total : total + (kind === 3 ? (B === 2 ? 3 : 2) : 0);
    // For "Only point Q", point P moves away from the line.
    const s: Point = kind === 2 ? [p[0], p[1] + 2] : p;
    const value = ([x, y]: Point) => A * x + B * y;
    return q(
      `The equation of a line is ${standard(A, B, C)}. Find whether the points P${pt(s)} and Q${pt(r)} are on the line.`,
      [
        ["Value of the left side at P", value(s)],
        ["Value of the left side at Q", value(r)],
        ["Points that are on the line", BOTH[kind], BOTH],
      ],
      "Substitute both coordinates of a point into the left side. Compare the value with the number on the right side.",
    );
  },
);

// ---------- 96: another point on a line ----------

/** [first point, run, rise, steps to the new point] */
const steps: [Point, number, number, number][] = [
  [[2, -4], 2, 2, 3],
  [[-1, 5], 3, -6, 4],
  [[4, 1], 2, 3, -4],
  [[-6, 2], 4, 1, 5],
  [[3, 7], 1, -4, -2],
  [[-2, -3], 5, 10, 2],
  [[6, 0], 3, -2, 3],
  [[5, 8], 5, 4, -3],
  [[-3, 6], 1, 5, 4],
  [[8, -1], 4, -3, -4],
  [[-5, -7], 4, 3, 3],
  [[1, 9], 1, -6, 3],
  [[-4, 4], 2, 5, 5],
  [[9, 3], 3, 1, -5],
  [[-8, 6], 4, -5, 3],
];
const onLine = ([x, y]: Point, run: number, rise: number, to: number) =>
  y + ((to - x) * rise) / run;
const AT_ZERO = "y-coordinate at x = 0 (the y-intercept)";
const anotherPoint = rotate(
  (i) => {
    const [p, run, rise, k] = at(steps, i);
    const r: Point = [p[0] + run, p[1] + rise];
    const x = p[0] + run * k;
    return q(
      `A line passes through ${pt(p)} and ${pt(r)}. Use the slope to find two other points on this line. ${FRACTION}`,
      [
        ["Slope of the line", rise / run],
        [`y-coordinate at x = ${num(x)}`, onLine(p, run, rise, x)],
        [AT_ZERO, onLine(p, run, rise, 0)],
      ],
      "Divide the change in y by the change in x. Then find the change in x from a known point to the new point.",
    );
  },
  (i) => {
    const [p, run, rise, k] = at(steps, 4 * i + 3);
    const start: Point = [p[0] + 7, p[1] - 2];
    const x = start[0] + run * (k + 1);
    return q(
      `A line has slope ${ratio(rise, run)} and passes through ${pt(start)}. Find two other points on this line. ${FRACTION}`,
      [
        [`y-coordinate at x = ${num(x)}`, onLine(start, run, rise, x)],
        [AT_ZERO, onLine(start, run, rise, 0)],
      ],
      "Find the change in x from the given point. Multiply it by the slope to find the change in y.",
    );
  },
  (i) => {
    const [p, run, rise, k] = at(steps, 2 * i + 1);
    const [a, b]: Point[] = [
      [p[0] - 2, p[1] + 1],
      [p[0] - 2 + 2 * run, p[1] + 1 + 2 * rise],
    ];
    // The question asks for the point at x = 0 in its own field.
    const away = (t: number, step: number) => (t === 0 ? t + step : t);
    const x = away(a[0] + run * (k === 2 ? 5 : k), 6 * run);
    const other = away(a[0] - run * (1 + (i % 3)), -run);
    return q(
      `A line contains the points ${pt(a)} and ${pt(b)}. Find the missing coordinate of each of these other points on the line: (A, ${num(onLine(a, run, rise, x))}) and (${num(other)}, B). Then find the y-intercept. ${FRACTION}`,
      [
        ["A", x],
        ["B", onLine(a, run, rise, other)],
        [AT_ZERO, onLine(a, run, rise, 0)],
      ],
      "Find the slope from the two known points. For A, find the change in y first. For B, find the change in x first.",
    );
  },
  (i) => {
    const [p, run, rise, k] = at(steps, 7 * i + 2);
    const a: Point = [p[0] + 3, p[1] + 2];
    const b: Point = [a[0] + run * 3, a[1] + rise * 3];
    const far = a[0] + run * (k > 0 ? k + 2 : k);
    const x = far === 0 ? far - 2 * run : far;
    const y = onLine(a, run, rise, x);
    const good: Point = [a[0] - run, a[1] - rise];
    return q(
      `A line passes through ${pt(a)} and ${pt(b)}. Select another point on the line. Then find the points at x = ${num(x)} and at x = 0. ${FRACTION}`,
      [
        pick(
          "Another point on the line",
          pt(good),
          [
            pt([a[0] - run, a[1] + rise]),
            pt([a[0] + run, a[1] - rise]),
            pt([a[0] - rise, a[1] - run]),
          ].map((text, j) =>
            Math.abs(rise) === Math.abs(run) && j === 2 ? pt([a[0], a[1] + 1]) : text,
          ),
          (3 * i + 1) % 4,
        ),
        [`y-coordinate at x = ${num(x)}`, y],
        [AT_ZERO, onLine(a, run, rise, 0)],
      ],
      "Simplify the slope between the two points. The slope from a known point to each other point must be the same.",
    );
  },
);

// ---------- 100: horizontal and vertical lines ----------

const LEVELS = ["Zero", "Undefined (no value)", "Positive", "Negative"];
const across = [-4, 7, 3, -8, 5, -2, 9, -6, 2, -9, 6];
const upright = [-6, 4, 8, -3, -7, 1, 10, -5];
const levelField = (label: string, axis: "x" | "y", value: number, near: number, k: number) => {
  const other = near === value ? value + 1 : near;
  const swap = axis === "x" ? "y" : "x";
  return pick(
    label,
    `${axis} = ${num(value)}`,
    [`${swap} = ${num(value)}`, `${axis} = ${num(other)}`, `${swap} = ${num(other)}`],
    k,
  );
};
const flatLines = rotate(
  (i) => {
    const [h, v] = [at(across, i), at(upright, i)];
    const [a, c] = [at([0, -3, 2, -5], i), at([5, 6, 8], i)];
    const [d, e] = [at([5, 3, -1], i + 1), at([-4, -7, 11, -2], i)];
    const flat: [Point, Point] = [
      [a, h],
      [c, h],
    ];
    const tall: [Point, Point] = [
      [v, d],
      [v, e],
    ];
    const first = at([0, 1, 1, 0, 1, 0], i);
    const names = first ? ["q", "p"] : ["p", "q"];
    const fields: [string, Field[]][] = [
      [
        names[0],
        [
          [`Slope of line ${names[0]}`, "Zero", LEVELS],
          levelField(`Equation of line ${names[0]}`, "y", h, c, (3 * i) % 4),
        ],
      ],
      [
        names[1],
        [
          [`Slope of line ${names[1]}`, "Undefined (no value)", LEVELS],
          levelField(`Equation of line ${names[1]}`, "x", v, d, (i + 2) % 4),
        ],
      ],
    ];
    const [one, two] = first ? [tall, flat] : [flat, tall];
    return q(
      `Line p passes through ${pt(one[0])} and ${pt(one[1])}. Line q passes through ${pt(two[0])} and ${pt(two[1])}. Find the slope and the equation of each line.`,
      fields.sort((x, y) => (x[0] < y[0] ? -1 : 1)).flatMap(([, f]) => f),
      "Find the coordinate that is the same in both points of a line. If the change in x is 0, the slope has no value.",
    );
  },
  (i) => {
    const [l, w] = [at(upright, i), 3 + (i % 5)];
    const [t, h] = [at(across, 2 * i + 1), 2 + ((i * 3) % 7)];
    const corners: Point[] = [
      [l, t],
      [l + w, t],
      [l + w, t - h],
      [l, t - h],
    ];
    const named = turn(corners, at([0, 1, 3, 2, 1], i));
    const field = (a: number, b: number, k: number) => {
      const [p, r] = [named[a], named[b]];
      const axis = p[0] === r[0] ? "x" : "y";
      const [same, other] = axis === "x" ? [p[0], p[1]] : [p[1], p[0]];
      return levelField(`Equation of line ${"ABCD"[a]}${"ABCD"[b]}`, axis, same, other, k);
    };
    return q(
      `A rectangle has the corners ${named.map((p, j) => "ABCD"[j] + pt(p)).join(", ")}. Write an equation of the line through each pair of points.`,
      [field(0, 1, i % 4), field(1, 2, (3 * i + 1) % 4), field(3, 0, (i + 3) % 4)],
      "Compare the coordinates of the two points. The equation tells which coordinate stays the same.",
    );
  },
  (i) => {
    const [h, v] = [at(across, 3 * i + 2), at(upright, 3 * i + 1)];
    const [a, c] = [at([3, -2, 6, -7], i), at([-1, 4, 0], i)];
    const [d, e] = [at([9, -5, 1], i), at([-3, 8, 2, 12], i)];
    return q(
      `A horizontal line passes through (${num(a)}, ${num(h)}) and (${num(a + c + 8)}, A). A vertical line passes through (${num(v)}, ${num(d)}) and (B, ${num(e - 20)}). Find A and B. Then write an equation of each line.`,
      [
        ["A", h],
        ["B", v],
        levelField("Equation of the horizontal line", "y", h, a, (3 * i + 2) % 4),
        levelField("Equation of the vertical line", "x", v, d, i % 4),
      ],
      "All points on a horizontal line have the same height. Think about the coordinate that is the same on a vertical line.",
    );
  },
  (i) => {
    const [x, y] = [at(upright, 5 * i + 3), at(across, 4 * i + 3)];
    const corner: Point = [x, y];
    const side: Point = [x + at([4, -5, 7, -3], i), y];
    const top: Point = [x, y + at([-6, 3, 5], i)];
    const flatFirst = at([true, false, false, true, false], i);
    const [p, r] = flatFirst ? [side, top] : [top, side];
    return q(
      `The points are P${pt(p)}, Q${pt(corner)} and R${pt(r)}. Write an equation of line PQ and of line QR. Only one of these lines has an equation in the form y = mx + b. Find m and b for that line.`,
      [
        levelField(
          "Equation of line PQ",
          flatFirst ? "y" : "x",
          flatFirst ? y : x,
          p[flatFirst ? 0 : 1],
          (i * 3) % 4,
        ),
        levelField(
          "Equation of line QR",
          flatFirst ? "x" : "y",
          flatFirst ? x : y,
          r[flatFirst ? 1 : 0],
          (i + 1) % 4,
        ),
        ["m", 0],
        ["b", y],
      ],
      "Find the coordinate that is the same in each pair of points. A line that has no slope value has no slope-intercept form.",
    );
  },
);

// ---------- 104: point and slope to slope-intercept form ----------

/** [slope, point]. The y-intercept is a fraction. */
const splitPoints: [Slope, Point][] = [
  [
    [3, 4],
    [2, 1],
  ],
  [
    [-1, 2],
    [3, 4],
  ],
  [
    [2, 3],
    [-2, 5],
  ],
  [
    [-5, 4],
    [-2, 3],
  ],
  [
    [1, 3],
    [4, -2],
  ],
  [
    [-3, 5],
    [-4, 1],
  ],
  [
    [5, 2],
    [1, 6],
  ],
  [
    [-2, 3],
    [5, -1],
  ],
  [
    [3, 5],
    [2, -4],
  ],
  [
    [-7, 4],
    [2, 0],
  ],
  [
    [4, 3],
    [1, -3],
  ],
  [
    [-1, 6],
    [3, 2],
  ],
  [
    [5, 6],
    [-3, 7],
  ],
  [
    [-3, 2],
    [-5, -6],
  ],
  [
    [1, 4],
    [-6, 9],
  ],
];
const START = "b (the y-intercept)";
const FIND_B =
  "Write y = mx + b with the given slope. Replace x and y with the coordinates of the point. Then solve for b.";
const fromPointSlope = (text: string, m: Slope, [x, y]: Point, to: number, more = "") => {
  const value = (t: number) => y + (m[0] * (t - x)) / m[1];
  return q(
    `${text} Write its equation in the form y = mx + b.${more} Use your equation to find y at x = ${num(to)}.`,
    [
      [START, value(0)],
      [`y at x = ${num(to)}`, value(to)],
    ],
    FIND_B,
  );
};
const pointSlopeLines = rotate(
  (i) => {
    const m = at(WHOLE, i);
    const p: Point = [at([4, 3, -2, 5, -6, 2, -3], i), at([5, -8, 7, -1, 9], i)];
    return fromPointSlope(
      `A line has slope ${num(m[0])} and passes through ${pt(p)}.`,
      m,
      p,
      at([10, -5, 7, -4], i),
    );
  },
  (i) => {
    const m = at(PARTS, i);
    const p: Point = [m[1] * at([2, -1, 3, -2, 1], i), at([2, -5, 6, -3, 8, 1, -7], i)];
    return fromPointSlope(
      `A line passes through ${pt(p)}. Its slope is ${ratio(...m)}.`,
      m,
      p,
      m[1] * at([4, -3, 5, -4], i),
    );
  },
  (i) => {
    const [m, p] = at(splitPoints, i);
    return fromPointSlope(
      `A line has slope ${ratio(...m)} and passes through ${pt(p)}.`,
      m,
      p,
      p[0] + m[1] * at([2, -2, 1], i),
      ` ${FRACTION}`,
    );
  },
  (i) => {
    const tenths = at([25, -15, 5, -35, 12, -8, 45, -24], i);
    const x = at([4, -2, 6, -5, 10, -10, 8], i);
    const onAxis = i % 3 === 1;
    const y = onAxis ? 0 : at([3, -6, 11, 8, -4], i);
    const text = onAxis
      ? `A line has slope ${num(tenths / 10)}. It crosses the x-axis at x = ${num(x)}.`
      : `The graph of a linear function has slope ${num(tenths / 10)}. The value of y is ${num(y)} when x = ${num(x)}.`;
    const far = x + 10 * at([1, -1, 2], i);
    const to = far === 0 ? x + 30 : far;
    const b = round(y - (tenths * x) / 10, 5);
    return q(
      `${text} Write the equation in the form y = mx + b. Use your equation to find y at x = ${num(to)}.`,
      [
        [START, b],
        [`y at x = ${num(to)}`, y + (tenths * (to - x)) / 10],
      ],
      "Write the coordinates of the known point first. Substitute them and the slope into y = mx + b. Then solve for b.",
    );
  },
);

// ---------- 105: two points to slope-intercept form ----------

const FIND_LINE =
  "Divide the change in y by the change in x to find m. Then substitute one point into y = mx + b to find b.";
const lineFields = (m: number, b: number): Field[] => [
  ["m (the slope)", m],
  [START, b],
];
const halves: [number, number, number, number, number][] = [
  [5, 4, -1, 3, 4],
  [1, 3, 5, 9, 2],
  [-3, 1, 1, 5, 2],
  [7, 2, 3, 6, 4],
  [-5, 0, 3, 4, 4],
  [3, 8, 5, 1, 2],
  [-1, 6, 7, 2, 4],
  [9, 1, 1, 9, 4],
  [-7, 5, 1, 1, 2],
  [11, 10, 5, 7, 4],
  [-3, 4, 3, 7, 2],
  [5, 3, 1, 5, 2],
  [-9, 2, -1, 8, 4],
  [13, 7, 5, 1, 4],
  [1, 6, 3, 1, 2],
];
const twoPointLines = rotate(
  (i) => {
    const m = at(WHOLE, i + 3)[0];
    const b = at([5, -1, 3, 9, -4, 0, 7], i);
    const [x1, x2] = [at([-2, -1, 1, -4, 2], i), at([4, 3, 6], i)];
    return q(
      `Write the equation of the line through ${pt([x1, m * x1 + b])} and ${pt([x2, m * x2 + b])} in the form y = mx + b.`,
      lineFields(m, b),
      FIND_LINE,
    );
  },
  (i) => {
    const m = at(PARTS, i + 2);
    const b = at([-1, 4, 2, -6, 7, -3], i);
    const [x1, x2] = [m[1] * at([-1, 1, -2, 2], i), m[1] * at([3, 4, 5], i)];
    const points: Point[] = [x2, x1].map((x) => [x, height(m, b, x)]);
    return q(
      `A line passes through ${pt(points[i % 2])} and ${pt(points[1 - (i % 2)])}. Write its equation in the form y = mx + b. ${FRACTION}`,
      lineFields(m[0] / m[1], b),
      FIND_LINE,
    );
  },
  (i) => {
    const [a, b, c, d, bottom] = at(halves, i);
    const name = (x: number, y: number) => `(${ratio(x, bottom)}, ${ratio(y, bottom)})`;
    const m = (d - b) / (c - a);
    return q(
      `Write the equation of the line through ${name(a, b)} and ${name(c, d)} in the form y = mx + b. Give exact values. ${FRACTION}`,
      lineFields(m, (b * (c - a) - a * (d - b)) / (bottom * (c - a))),
      FIND_LINE,
    );
  },
  (i) => {
    const [m, p] = at(splitPoints, i + 6);
    const r: Point = [p[0] + 2 * m[1], p[1] + 2 * m[0]];
    return q(
      `In a linear function, y = ${num(p[1])} when x = ${num(p[0])}, and y = ${num(r[1])} when x = ${num(r[0])}. Write the function in the form y = mx + b. Give exact values. ${FRACTION}`,
      lineFields(m[0] / m[1], p[1] - (m[0] * p[0]) / m[1]),
      "Write each pair of values as a point (x, y). Then find the slope between the two points.",
    );
  },
);

// ---------- 114: point-slope form ----------

const spots: Point[] = [
  [-6, -3],
  [4, -1],
  [-2, 7],
  [5, 8],
  [3, -8],
  [-7, 2],
  [-4, -5],
  [9, 6],
  [8, -7],
  [-1, 10],
  [-8, -6],
  [2, 11],
];
const fillForm = (m: Slope, [x, y]: Point, i: number) => {
  const [left, right] = at(
    [
      ["+", "+"],
      ["−", "+"],
      ["+", "−"],
      ["−", "−"],
      ["+", "+"],
    ],
    i,
  );
  return q(
    `A line has slope ${ratio(...m)} and passes through ${pt([x, y])}. Write its point-slope equation in the form y ${left} A = M(x ${right} B). Use the given point. A and B can be negative. ${FRACTION}`,
    [
      ["A", left === "+" ? -y : y],
      ["M", m[0] / m[1]],
      ["B", right === "+" ? -x : x],
    ],
    "Start with y − y₁ = m(x − x₁). Substitute the point and the slope. Then compare each sign with the requested form.",
  );
};
const pointSlopeText = (m: Slope, x: number, y: number) =>
  `y${plus(-y)} = ${m[0] === 0 ? "0" : `${term(m, "")}(x${plus(-x)})`}`;
const formField = (label: string, m: Slope, [x, y]: Point, k: number) =>
  pick(
    label,
    pointSlopeText(m, x, y),
    [pointSlopeText(m, -x, -y), pointSlopeText(m, -x, y), pointSlopeText(m, y, x)],
    k,
  );
const pointSlopeForm = rotate(
  (i) => fillForm(at(WHOLE, i + 3), at(spots, i), i),
  (i) => {
    const m1 = at(
      WHOLE.filter(([n]) => n !== -1),
      4 * i + 1,
    );
    const m2 = at(PARTS, 3 * i + 2);
    const [p, r] = [at(spots, 5 * i + 2), at(spots, 5 * i + 5)];
    return q(
      `Line p has slope ${ratio(...m1)} and passes through ${pt(p)}. Line q has slope ${ratio(...m2)} and passes through ${pt(r)}. Select the point-slope equation that uses the given point of each line.`,
      [
        formField("Equation of line p", m1, p, (3 * i) % 4),
        formField("Equation of line q", m2, r, (i + 2) % 4),
      ],
      "Start with y − y₁ = m(x − x₁). Subtract each coordinate of the point. Subtraction of a negative number is an addition.",
    );
  },
  (i) => fillForm(i % 5 === 3 ? [0, 1] : at(PARTS, i + 1), at(spots, 7 * i + 3), i + 2),
);

// ---------- 125 to 129: lines of fit ----------

type Context = {
  text: string;
  /** Names of the input and the output in the equation. */
  names: [string, string];
  unit: string;
  m: number;
  b: number;
  data: [number, number];
  /** Inputs that are inside the data, outside with a possible value, and outside with an impossible value. */
  inputs: [number, number, number];
};
const contexts: Context[] = [
  {
    text: "A shop compares the age a of used bikes in years with the price p in dollars.",
    names: ["a", "p"],
    unit: "dollars",
    m: -30,
    b: 240,
    data: [1, 5],
    inputs: [3, 6, 10],
  },
  {
    text: "A student compares the study time t in hours with the test score s in percent. The highest possible score is 100%.",
    names: ["t", "s"],
    unit: "percent",
    m: 6,
    b: 52,
    data: [2, 6],
    inputs: [4, 7, 11],
  },
  {
    text: "A scientist measures the thickness c of lake ice in centimeters d days after 1 March.",
    names: ["d", "c"],
    unit: "centimeters",
    m: -2,
    b: 34,
    data: [3, 10],
    inputs: [8, 13, 20],
  },
  {
    text: "A town records the percentage h of homes with solar panels n years after 2010.",
    names: ["n", "h"],
    unit: "percent",
    m: 4,
    b: 12,
    data: [2, 9],
    inputs: [5, 14, 25],
  },
  {
    text: "A stand compares the air temperature t in °C with the number of cold drinks c that it sells.",
    names: ["t", "c"],
    unit: "drinks",
    m: 5,
    b: -40,
    data: [15, 30],
    inputs: [22, 12, 4],
  },
  {
    text: "A technician measures the battery charge c in percent after t hours of use.",
    names: ["t", "c"],
    unit: "percent",
    m: -9,
    b: 98,
    data: [1, 6],
    inputs: [5, 8, 12],
  },
  {
    text: "A student measures the length L of a candle in centimeters after t hours.",
    names: ["t", "L"],
    unit: "centimeters",
    m: -1.5,
    b: 24,
    data: [2, 8],
    inputs: [6, 12, 18],
  },
  {
    text: "A farm compares the rain r in centimeters with the yield y in bushels per acre.",
    names: ["r", "y"],
    unit: "bushels per acre",
    m: 7,
    b: -35,
    data: [10, 22],
    inputs: [16, 8, 3],
  },
];
/** The same context with other numbers. All the inputs keep their meaning. */
const vary = (c: Context, k: number): Context => ({
  ...c,
  // A small change of b. The impossible values stay impossible.
  b: c.b + (c.m > 0 ? 1 : -1) * k,
});
const modelText = (c: Context) =>
  `${c.text} The line of fit is ${c.names[1]} = ${num(c.m)}${c.names[0]}${plus(c.b)}.`;
const RANGE = ["Inside the data range", "Above the data range", "Below the data range"];
const TRENDS = [
  "The trend is the same between the data inputs",
  "The trend continues after the largest data input",
  "The trend was the same before the smallest data input",
  "Every data point is exactly on the line",
];
const JUDGEMENTS = [
  "It is inside the data range, so the data support it",
  "Its value is possible, but the data do not support it directly",
  "Its value is impossible for this quantity",
];
const STUDIES = ["Only study A", "Only study B", "Both studies", "Neither study"];
const judge = rotate(
  (i) => {
    const c = vary(at(contexts, i), i % 5);
    const [low, high] = c.data;
    const where = at([1, 0, 2, 1, 2], i);
    const x = where === 1 ? high + 1 : where === 2 ? low - 1 : low + 1 + (i % 2);
    const other = where === 0 ? high + 9 : Math.floor((low + high) / 2);
    const name = c.names[0];
    return q(
      `${modelText(c)} The data have inputs from ${name} = ${low} to ${name} = ${high}. Make a prediction for ${name} = ${x}. Then judge the prediction.`,
      [
        [`Prediction for ${name} = ${x} (${c.unit})`, c.m * x + c.b],
        [`Place of ${name} = ${x}`, RANGE[where], RANGE],
        ["Assumption that this prediction needs", TRENDS[where], TRENDS],
        pick(
          "Prediction that needs more caution",
          where === 0 ? `${name} = ${other}` : `${name} = ${x}`,
          [where === 0 ? `${name} = ${x}` : `${name} = ${other}`, "Both need the same caution"],
          i % 3,
        ),
      ],
      "Substitute the input into the equation. Compare the input with the smallest and largest data inputs. More distance outside the data means more risk.",
    );
  },
  (i) => {
    const c = vary(at(contexts, 3 * i + 1), 1 + (i % 4));
    const [low, high] = [c.data[0] + (i % 2), c.data[1]];
    const below = low > 5 && i % 2 === 0;
    const inside = low + 1 + (i % 3);
    const near = below ? low - 2 : high + 2;
    const far = below ? low - 5 : high + 6 + (i % 5);
    const name = c.names[0];
    const label = (x: number) => `${name} = ${x}`;
    const options = turn([inside, near, far].sort((a, b) => a - b).map(label), i % 3);
    return q(
      `${modelText(c)} The data have inputs from ${name} = ${low} to ${name} = ${high}. The model gives predictions for ${options.join(", ")}. Compare the reliability of these predictions.`,
      [
        ["Prediction with the best support from the data", label(inside), options],
        ["Prediction that needs the most caution", label(far), options],
        [
          `Distance from ${name} = ${far} to the nearest end of the data range`,
          below ? low - far : far - high,
        ],
        [`Prediction for ${name} = ${inside} (${c.unit})`, c.m * inside + c.b],
      ],
      "Mark the data range on a number line. Find the inputs that are outside the range. Then find how far they are from the nearest end.",
    );
  },
  (i) => {
    const c = vary(at(contexts, 5 * i + 2), i % 3);
    const kind = at([2, 0, 1, 2, 1], i);
    const x = c.inputs[kind];
    const [low, high] = c.data;
    const name = c.names[0];
    return q(
      `${modelText(c)} The data have inputs from ${name} = ${low} to ${name} = ${high}. Use the model for ${name} = ${x}. Does the prediction make sense in this situation?`,
      [
        [`Prediction for ${name} = ${x} (${c.unit})`, c.m * x + c.b],
        ["Best description of the prediction", JUDGEMENTS[kind], JUDGEMENTS],
      ],
      "Calculate the prediction first. Decide if the quantity can have this value. Then compare the input with the data range.",
    );
  },
  (i) => {
    const c = vary(at(contexts, 7 * i + 4), 2 + (i % 3));
    const kind = at([1, 3, 0, 2, 0, 1, 3], i);
    const [low, high] = c.data;
    const x = kind === 3 ? high + 1 : high - 1;
    const wide: [number, number] = [low, high];
    const short: [number, number] = [Math.max(0, low - 2), high - 2];
    const a = kind === 0 || kind === 2 ? wide : short;
    const b: [number, number] = kind === 1 ? wide : kind === 2 ? [low + 1, high + 2] : short;
    const second: [number, number] = kind === 3 ? [low + 1, high] : b;
    const name = c.names[0];
    return q(
      `${modelText(c)} Two studies give the same line. In study A, the data go from ${name} = ${a[0]} to ${name} = ${a[1]}. In study B, the data go from ${name} = ${second[0]} to ${name} = ${second[1]}. You want a prediction for ${name} = ${x}.`,
      [
        [`Prediction for ${name} = ${x} (${c.unit})`, c.m * x + c.b],
        [`Studies with ${name} = ${x} inside the data range`, STUDIES[kind], STUDIES],
        [
          "Studies that must assume that the trend continues after the data",
          STUDIES[[1, 0, 3, 2][kind]],
          STUDIES,
        ],
      ],
      "Substitute the input into the equation. Then compare the input with the ends of each data range.",
    );
  },
);

/** [text, first year, slope, start, unit, number of units in one, name of the single unit] */
const yearly: [string, number, number, number, string, number, string][] = [
  ["the price y of a house", 2010, 16.1, 210.8, "thousands of dollars", 1000, "dollars"],
  ["the number y of sold CDs", 2010, -28.5, 642.5, "millions", 1000000, "CDs"],
  ["the number y of visitors to a park", 2005, 3.2, 41.5, "thousands", 1000, "visitors"],
  ["the population y of a town", 2000, 1.4, 86.2, "thousands", 1000, "people"],
  ["the income y of a company", 2012, 2.75, 18.5, "millions of dollars", 1000000, "dollars"],
  ["the number y of students in a district", 2008, -0.6, 23.4, "thousands", 1000, "students"],
  ["the number y of printed newspapers", 2004, -4.5, 118, "thousands", 1000, "newspapers"],
];

type Fit = { text: string; unit: string; m: number; b: number; xs: [number, number] };
const fits: Fit[] = [
  { text: "hours of practice x and points y in a game", unit: "points", m: 3, b: 3, xs: [2, 6] },
  {
    text: "age x of a car in years and price y in dollars",
    unit: "dollars",
    m: -2100,
    b: 23600,
    xs: [1, 5],
  },
  {
    text: "time x in minutes and volume y of water in a tank in liters",
    unit: "liters",
    m: -2.5,
    b: 42,
    xs: [2, 8],
  },
  {
    text: "time x in weeks and height y of a plant in centimeters",
    unit: "centimeters",
    m: 3.5,
    b: 4.5,
    xs: [2, 7],
  },
  {
    text: "altitude x in kilometers and air temperature y in °C",
    unit: "°C",
    m: -6.2,
    b: 18,
    xs: [1, 4],
  },
  {
    text: "mass x of a letter in ounces and cost y in dollars",
    unit: "dollars",
    m: 0.25,
    b: 0.75,
    xs: [2, 6],
  },
  {
    text: "distance x of a trip in miles and time y in minutes",
    unit: "minutes",
    m: 1.8,
    b: 6.4,
    xs: [5, 15],
  },
];
const changeFit = (i: number): Fit => {
  const f = at(fits, i);
  const k = Math.floor(i / fits.length) + 1;
  return { ...f, b: round(f.b + k * (Math.abs(f.m) > 100 ? 150 : 1.5), 4) };
};
const exact = (x: number) => round(x, 6);
const fitHeight = (f: Fit, x: number) => exact(f.m * x + f.b);

const predictWithFit = rotate(
  (i) => {
    const c = vary(at(contexts, i), i % 7);
    const name = c.names[0];
    const first = at([c.inputs[0], c.data[1]], i);
    const second = i % 3 === 0 ? c.data[0] : c.inputs[1];
    return q(
      `${modelText(c)} Use the line of fit to predict the output for ${name} = ${first} and for ${name} = ${second}.`,
      [
        [`Prediction for ${name} = ${first} (${c.unit})`, c.m * first + c.b],
        [`Prediction for ${name} = ${second} (${c.unit})`, c.m * second + c.b],
      ],
      `Replace ${name} with the given number. Multiply before you add or subtract.`,
    );
  },
  (i) => {
    const [text, year, m, start, unit, size, single] = at(yearly, i);
    const b = round(start + 0.5 * Math.floor(i / 7), 2);
    const x = 9 + ((i * 5) % 9);
    const value = exact(m * x + b);
    return q(
      `A line of fit for ${text} is y = ${num(m)}x${plus(b)}. Here x is the number of years since ${year} and y is in ${unit}. Predict the value for the year ${year + x}.`,
      [
        ["Value of x to substitute", x],
        [`Predicted y (in ${unit})`, value],
        [`Predicted number of ${single}`, Math.round(value * size)],
      ],
      `Subtract ${year} from the year to find x. Substitute it into the equation. Then use the unit of y to write the complete number.`,
    );
  },
  (i) => {
    const f = changeFit(2 * i + 1);
    const [x1, x2] = f.xs;
    const inside = x1 + 1 + (i % 2);
    const later = x2 + 2 + (i % 4);
    return q(
      `Data show the ${f.text}. The line of fit is y = ${num(f.m)}x${plus(f.b)}. Predict y at x = ${inside} and at x = ${later}. Then find the change in the predicted value from x = ${inside} to x = ${later}. Use a negative number for a decrease.`,
      [
        [`Predicted y at x = ${inside} (${f.unit})`, fitHeight(f, inside)],
        [`Predicted y at x = ${later} (${f.unit})`, fitHeight(f, later)],
        [`Change in the predicted value (${f.unit})`, exact(f.m * (later - inside))],
      ],
      "Substitute each input into the equation. Then subtract the first prediction from the second prediction.",
    );
  },
);

const fitFields = (f: Fit, x: number): Field[] => [
  ["m", f.m],
  ["b", f.b],
  [`Predicted y at x = ${x} (${f.unit})`, fitHeight(f, x)],
];
const FIT_HINT =
  "Find the slope from the two given points. Substitute one of these points into y = mx + b to find b. Then use the equation for the prediction.";
const writeFit = rotate(
  (i) => {
    const f = changeFit(i);
    const [x1, x2] = f.xs;
    return q(
      `Data show the ${f.text}. Use the points (${x1}, ${num(fitHeight(f, x1))}) and (${x2}, ${num(fitHeight(f, x2))}) to write a line of fit in the form y = mx + b. Then use it to predict y at x = ${x2 + 3}. Give exact values.`,
      fitFields(f, x2 + 3),
      FIT_HINT,
    );
  },
  (i) => {
    const [text, year, m, start, unit] = at(yearly, i);
    const b = round(start + 1.5 * Math.floor(i / 7), 2);
    const [x1, x2, x3] = [1 + (i % 3), 5 + (i % 4), 10 + (i % 5)];
    const f: Fit = { text, unit, m, b, xs: [x1, x2] };
    return q(
      `Data show ${text} in different years. The value was ${num(fitHeight(f, x1))} in ${year + x1} and ${num(fitHeight(f, x2))} in ${year + x2}. The values are in ${unit}. Let x be the number of years since ${year}. Use these two data points to write a line of fit in the form y = mx + b. Then predict y for the year ${year + x3}. Give exact values.`,
      [
        ["m", m],
        ["b", b],
        [`Predicted y for ${year + x3} (in ${unit})`, fitHeight(f, x3)],
      ],
      `Write each data point as (years since ${year}, value). Find the slope and b from these two points. Then substitute the new value of x.`,
    );
  },
  (i) => {
    const m = at([2, -1, 1.5, -0.5, 1, -2, 0.5, -1.5], i);
    const [lo, hi] = i % 2 ? [2, 6] : [1, 5];
    const b = (m > 0 ? 1 : 14) + (i % 5) * 0.5;
    const f: Fit = { text: "", unit: "units", m, b, xs: [lo, hi] };
    const shift = [0, 1.5, -1, 0.5, 0, -1.5, 1];
    const points = [1, 2, 3, 4, 5, 6].map((x): Point => {
      const onFit = x === lo || x === hi;
      return [x, fitHeight(f, x) + (onFit ? 0 : at([1.5, -1, 0.5, -1.5, 1], x + i) || shift[0])];
    });
    const x3 = 8 + (i % 4);
    return q(
      `The scatter plot shows these data: ${points.map(pt).join(", ")}. A line of fit passes through the data points at x = ${lo} and x = ${hi}. Write its equation in the form y = mx + b. Then predict y at x = ${x3}. Give exact values.`,
      [
        ["m", m],
        ["b", b],
        [`Predicted y at x = ${x3}`, fitHeight(f, x3)],
      ],
      FIT_HINT,
      {
        kind: "scatter",
        points,
        description: `A scatter plot with the points ${points.map(pt).join(", ")}.`,
      },
    );
  },
);

// ---------- 137: linear regression with technology ----------

const regression = (points: Point[]) => {
  const n = points.length;
  const mean = (f: (p: Point) => number) => points.reduce((sum, p) => sum + f(p), 0) / n;
  const [mx, my] = [mean((p) => p[0]), mean((p) => p[1])];
  const a = mean((p) => (p[0] - mx) * (p[1] - my)) / mean((p) => (p[0] - mx) ** 2);
  return { a, b: my - a * mx };
};
const inputLists = [
  [1, 2, 3, 4, 5],
  [0, 2, 3, 5, 8],
  [1, 3, 4, 6, 7, 9],
  [2, 4, 5, 7, 10],
  [0, 1, 3, 4, 6, 8],
  [3, 5, 6, 8, 9, 12],
  [1, 2, 4, 7, 8],
];
const scatter = [2, -1, 1, -3, 0, 3, -2, 1, 0, -1, 4];
const dataSet = (i: number, m: number, b: number, scale = 1) =>
  at(inputLists, i).map((x, j): Point => [
    x,
    round(m * x + b + scale * at(scatter, 3 * i + 5 * j + Math.floor(i / 7)), 2),
  ]);
const DEVICE = "Use a graphing calculator, a spreadsheet or another regression tool.";
const regressionFields = (points: Point[]): Field[] => {
  const { a, b } = regression(points);
  return [
    ["a, to the nearest hundredth", round(a)],
    ["b, to the nearest hundredth", round(b)],
  ];
};
const ENTER =
  "Enter the inputs in one list and the outputs in a second list. Check the order of the data. Then select linear regression. Round only the final values.";
const fitWithTechnology = rotate(
  (i) => {
    const points = dataSet(
      i,
      at([3, -2, 5, 2, -4, 6, -1], i),
      at([4, 25, 1, 12, 50, -3, 18, 7], i),
    );
    return q(
      `Find the best-fit line y = ax + b for these data: ${points.map(pt).join(", ")}. ${DEVICE}`,
      regressionFields(points),
      ENTER,
    );
  },
  (i) => {
    const [text, unit, m, b, scale] = at(
      [
        ["the number of goals of a soccer team", "", -2, 52, 1],
        ["the sales of a shop", "thousands of dollars", 4.3, 21.5, 0.7],
        ["the number of members of a club", "", 7, 64, 2],
        ["the energy use of a school", "megawatt-hours", -5.2, 148, 1.3],
        ["the price of a bus ticket", "cents", 6, 125, 2],
      ] as [string, string, number, number, number][],
      i,
    );
    const year = 2008 + (i % 6);
    const points = dataSet(2 * i + 3, m, b + 3 * Math.floor(i / 5), scale);
    return q(
      `The list shows ${text} by year${unit && `, in ${unit}`}. ${points.map(([x, y]) => `${year + x}: ${num(y)}`).join("; ")}. Let x be the number of years since ${year}. Find the best-fit line y = ax + b. ${DEVICE}`,
      regressionFields(points),
      `Subtract ${year} from each year to find x. Enter the values of x in list 1 and the outputs in list 2. Then select linear regression.`,
    );
  },
  (i) => {
    const [first, second, m, b, scale] = at(
      [
        ["sunlight in hours", "plant height in inches", 0.6, 2, 0.5],
        ["golf practice in weeks", "golf score", -3, 114, 1],
        ["time in hours", "distance in miles", 48, 25, 4],
        ["altitude in kilometers", "temperature in °C", -5.5, 21, 0.7],
        ["depth in meters", "pressure in kilopascals", 9.7, 102, 0.6],
        ["age in years", "value in dollars", -350, 5200, 40],
      ] as [string, string, number, number, number][],
      i,
    );
    const points = dataSet(3 * i + 2, m, b + Math.floor(i / 6) * 2, scale);
    return q(
      `A student records the ${first} (x) and the ${second} (y). The values of x are ${points.map(([x]) => x).join(", ")}. The values of y, in the same order, are ${points.map(([, y]) => num(y)).join(", ")}. Find the best-fit line y = ax + b. ${DEVICE}`,
      regressionFields(points),
      ENTER,
    );
  },
);

// ---------- 138: residuals ----------

/** [slope, y-intercept] */
const fitted: [number, number][] = [
  [4, 7],
  [-2, 36],
  [1.5, 12],
  [-0.5, 20],
  [3, -4],
  [2.4, 9],
  [-3, 58],
  [0.8, 15],
  [-1.2, 40],
  [6, 2],
  [5, -11],
];
const errors = [-3, 7, 0, -5, 2.5, 4, -1.5, 0, 6, -8, 3, -2, 1];
const fittedRule = ([m, b]: [number, number]) => `y = ${num(m)}x${plus(b)}`;
const predicted = ([m, b]: [number, number], x: number) => exact(m * x + b);
const RESIDUAL = "A residual is the observed value minus the predicted value.";
const residuals = rotate(
  (i) => {
    const line = at(fitted, i);
    const x = at([5, 6, 4, 10, 3, 8, 7], i);
    const e = at(errors, i);
    const y = predicted(line, x);
    return q(
      `A regression line is ${fittedRule(line)}. An observed data point is ${pt([x, exact(y + e)])}. Find the residual of this point.`,
      [
        [`Predicted value of y at x = ${x}`, y],
        ["Residual", e],
        ["Position of the observed point", place(e), PLACES],
      ],
      "Substitute the x-coordinate into the equation. Then subtract the predicted value from the observed value.",
    );
  },
  (i) => {
    const line = at(fitted, 3 * i + 1);
    const xs = [2 + (i % 3), 5 + (i % 2), 9 + (i % 4)];
    const sizes = at(
      [
        [2, -5, 1],
        [-6, 3, 4],
        [1.5, -2, 5],
        [-1, 4, -7],
        [3, 0, -2],
        [-4.5, 1, 2],
        [0, 6, -3],
      ],
      i,
    );
    const points = xs.map((x, j): Point => [x, exact(predicted(line, x) + sizes[j])]);
    const far = sizes.map(Math.abs).indexOf(Math.max(...sizes.map(Math.abs)));
    return q(
      `The regression line ${fittedRule(line)} models a data set. Three data points are ${points.map(pt).join(", ")}. Calculate their residuals. Then find the point with the greatest vertical distance from the line.`,
      [
        ...xs.map((x, j): Field => [`Residual at x = ${x}`, sizes[j]]),
        ["Point with the greatest vertical distance", pt(points[far]), points.map(pt)],
      ],
      `${RESIDUAL} Find the three predicted values first. The distance from the line does not depend on the sign.`,
    );
  },
  (i) => {
    const line = at(fitted, 2 * i + 4);
    const x = at([3, 8, 5, 10, 12], i);
    const e = at([-4, 2.5, 6, -1.5, 3, -7], i);
    const [subject, unit] = at(
      [
        ["the mass of an animal", "kg"],
        ["the time of a runner", "seconds"],
        ["the height of a plant", "centimeters"],
        ["the score of a student", "points"],
      ],
      i,
    );
    const second = at([2, -5, 4.5, -1, 8, -3, 1.5, -6.5, 5], i);
    const y = predicted(line, x);
    return q(
      `The regression line ${fittedRule(line)} predicts ${subject} in ${unit}. For x = ${x}, the residual is ${num(e)} ${unit}. Find the predicted value and the observed value. Then find the residual of a second observation of ${num(exact(y + second))} ${unit} at the same x.`,
      [
        [`Predicted value (${unit})`, y],
        [`Observed value (${unit})`, exact(y + e)],
        [`Residual of the second observation (${unit})`, second],
      ],
      `${RESIDUAL} Find the predicted value first. For the first observation, work backward from the residual.`,
    );
  },
  (i) => {
    const line = at(fitted, 4 * i + 2);
    const x = at([4, 7, 2, 10, 6, 9], i);
    const e = at([5, -2.5, 0, 3.5, -6, 1, -4, 0], i);
    const sides = [
      "On the horizontal axis",
      "Above the horizontal axis",
      "Below the horizontal axis",
    ];
    return q(
      `A regression line is ${fittedRule(line)}. You make a residual plot. It shows each residual against the original x. Find the point on the residual plot for the observed data point ${pt([x, exact(predicted(line, x) + e)])}.`,
      [
        ["Horizontal coordinate on the residual plot", x],
        ["Vertical coordinate on the residual plot", e],
        ["Position on the residual plot", sides[e === 0 ? 0 : e > 0 ? 1 : 2], sides],
      ],
      "The horizontal coordinate does not change. The vertical coordinate is the observed value minus the predicted value.",
    );
  },
);

// ---------- 149: inverse relations ----------

/** Four pairs with different x-values and different y-values. */
const relation = (i: number): Point[] => {
  const xs = at(
    [
      [-3, -1, 1, 3],
      [5, 2, -1, -4],
      [4, 0, -6, 7],
      [-9, 8, 3, -2],
      [1, 6, 11, -5],
    ],
    i,
  );
  const ys = at(
    [
      [2, 8, 14, 20],
      [-7, 10, 0, 15],
      [13, 10.8, -11.4, 5.5],
      [-12, 9, -8, 16],
      [2.5, -10, 12, 18],
      [-15, 21, -13, -4.5],
      [30, 24, -16, 17],
    ],
    i,
  );
  return xs.map((x, j) => [x, ys[(j + i) % 4]]);
};
const flip = ([x, y]: Point): Point => [y, x];
const inversePairs = rotate(
  (i) => {
    const pairs = relation(i);
    const order = turn([2, 0, 3, 1], i);
    const letters = "ABCD";
    const blanks = order.map((j, k): Field => [letters[k], pairs[j][(i + k) % 2 ? 0 : 1]]);
    const text = order.map((j, k) =>
      (i + k) % 2 ? `(${num(pairs[j][1])}, ${letters[k]})` : `(${letters[k]}, ${num(pairs[j][0])})`,
    );
    return q(
      `A relation is ${set(pairs)}. The pairs of its inverse relation are in a different order: {${text.join(", ")}}. Find A, B, C and D.`,
      blanks,
      "Exchange the two coordinates of each pair. Then use the given coordinate to match the pairs.",
    );
  },
  (i) => {
    const pairs = relation(3 * i + 1).slice(0, 3);
    const inverse = pairs.map(flip);
    const given = at([1, 2, 0], i);
    return q(
      `Find the inverse of the relation ${set(pairs)}. Select the inverse. Then complete its pair with the first coordinate ${num(inverse[given][0])}.`,
      [
        pick(
          "Inverse relation",
          set(inverse),
          [
            set(pairs.map(([x, y]) => [-x, -y])),
            set(inverse.map(([x, y]) => [-x, -y])),
            set(pairs.map(([x], j) => [x, pairs[(j + 1) % 3][1]])),
          ],
          (3 * i + 2) % 4,
        ),
        [`Second coordinate: (${num(inverse[given][0])}, ?)`, inverse[given][1]],
      ],
      "In an inverse relation, the first and second coordinates of each pair change places. The numbers keep their signs.",
    );
  },
  (i) => {
    const pairs = relation(2 * i + 3);
    const [p, r, s] = turn(pairs, i);
    return q(
      `Relation R contains the pairs (${num(p[0])}, A), (B, ${num(r[1])}) and ${pt(s)}. The inverse relation of R contains the pairs ${pt(flip(p))}, ${pt(flip(r))} and (C, D). The third pairs match. Find A, B, C and D.`,
      [
        ["A", p[1]],
        ["B", r[0]],
        ["C", s[1]],
        ["D", s[0]],
      ],
      "Each pair (a, b) of R gives the pair (b, a) of the inverse. Match the pairs in the given order.",
    );
  },
);

// ---------- 151: inverse of a linear function ----------

const INVERSE_HINT = "Write y for f(x). Exchange x and y. Then solve the new equation for y.";
const inverseQuestion = (rule: string, m: number, b: number, hint = INVERSE_HINT) =>
  q(
    `Find the inverse of f(x) = ${rule}. Write it in the form f⁻¹(x) = mx + b. Give exact values. ${FRACTION}`,
    [
      ["m", m],
      ["b", b],
    ],
    hint,
  );
const linearInverses = rotate(
  (i) => {
    const m = at([8, -3, 5, -2, 4, 7, -6, 10], i);
    const b = at([-5, 12, 3, -9, 1, 14, -4], i);
    return inverseQuestion(i % 3 === 2 ? reversed([m, 1], b) : linear([m, 1], b), 1 / m, -b / m);
  },
  (i) => {
    const m = at(PARTS, i + 2);
    const b = at([9, -16, -3, 6, 12, -8, 4], i);
    return inverseQuestion(
      i % 3 === 1 ? reversed(m, b) : linear(m, b),
      m[1] / m[0],
      (-b * m[1]) / m[0],
      `${INVERSE_HINT} To remove a fraction coefficient, multiply by its reciprocal.`,
    );
  },
  (i) => {
    const m: Slope =
      i % 2
        ? at(
            [
              [5, 9],
              [2, 3],
              [-3, 4],
              [3, 5],
              [-1, 2],
              [4, 3],
              [7, 2],
            ] as Slope[],
            i >> 1,
          )
        : [at([6, -4, 3, 12, -5, 2, 9], i >> 1), 1];
    const c = at([7, -32, -6, 9, 4, -10, 15, -12], i);
    return inverseQuestion(
      `${term(m, "")}(x${plus(c)})`,
      m[1] / m[0],
      -c,
      `${INVERSE_HINT} You can remove the number in front of the parentheses first.`,
    );
  },
  (i) => {
    const [a, b, c] = at(
      [
        [3, 5, 4],
        [-4, 1, 5],
        [2, -7, 3],
        [1, 42, 6],
        [-1, 10, 3],
        [5, 8, 2],
        [7, -6, 4],
        [-3, -2, 8],
        [4, -9, 7],
        [1, 7, 12],
        [6, 11, 5],
        [-5, 4, 9],
        [2, 13, 7],
        [-7, -3, 2],
        [8, -5, 3],
      ],
      i,
    );
    return inverseQuestion(
      `(${linear([a, 1], b)})/${c}`,
      c / a,
      -b / a,
      `${INVERSE_HINT} Multiply both sides by the denominator first.`,
    );
  },
);

// ---------- 153: reflection across y = x ----------

/** [x-intercept, y-intercept] of a line that its reflection changes. */
const crossings: Point[] = [
  [3, -2],
  [-1, 3],
  [2, 1],
  [-3, -1],
  [1, -3],
  [-2, 3],
  [3, 1],
  [2, -3],
  [-3, 2],
  [1, 2],
  [-2, -1],
  [2, 3],
  [-1, -3],
  [3, -1],
  [-2, 1],
];
const paths: [Point, Point, Point][] = [
  [
    [-4, 1],
    [0, 5],
    [3, -2],
  ],
  [
    [-5, -3],
    [-1, 4],
    [2, 1],
  ],
  [
    [-2, 6],
    [1, -1],
    [5, 3],
  ],
  [
    [-3, 2],
    [2, -4],
    [4, 0],
  ],
  [
    [-6, 0],
    [-2, -5],
    [1, 4],
  ],
  [
    [-1, -4],
    [3, 2],
    [6, 5],
  ],
  [
    [-4, 4],
    [-3, -2],
    [5, 1],
  ],
  [
    [-5, 5],
    [0, 3],
    [4, -3],
  ],
  [
    [-2, -2],
    [2, 6],
    [3, 4],
  ],
  [
    [-6, 3],
    [-4, -4],
    [2, 2],
  ],
  [
    [-3, -5],
    [1, 1],
    [4, -1],
  ],
  [
    [-1, 4],
    [2, 0],
    [5, -5],
  ],
  [
    [-5, 2],
    [-3, 6],
    [0, -1],
  ],
  [
    [-4, -1],
    [1, 5],
    [6, 0],
  ],
  [
    [-2, 3],
    [4, -3],
    [5, 4],
  ],
];
/** [vertex, direction of the arm] */
const arms: [Point, 1 | -1][] = [
  [[-1, -3], 1],
  [[2, -5], -1],
  [[0, -4], 1],
  [[3, -2], -1],
  [[1, -6], 1],
  [[-2, -1], -1],
  [[4, -7], 1],
  [[-3, 0], 1],
  [[1, -2], -1],
  [[-4, -5], 1],
  [[5, -3], -1],
  [[2, 1], 1],
  [[-1, -8], -1],
  [[3, -6], 1],
  [[0, 1], -1],
];
const SWAP =
  "Find points on the original graph. Exchange the coordinates of each point. Then draw the graph through the new points.";
const reflections = rotate(
  (i) => {
    const [a, b] = at(crossings, i);
    const ends: Point[] = [
      [-a, 2 * b],
      [2 * a, -b],
    ];
    const far = i % 2;
    return q(
      "The graph shows a linear function. Reflect the line across y = x to draw the inverse. Find these points on the graph of the inverse.",
      [
        ["y-intercept of the inverse (y-coordinate)", a],
        ["x-intercept of the inverse (x-coordinate)", b],
        [`y-coordinate of the inverse at x = ${num(ends[far][1])}`, ends[far][0]],
      ],
      SWAP,
      lineChart([...ends].sort((p, r) => p[0] - r[0])),
    );
  },
  (i) => {
    const m = at(i % 2 ? WHOLE : PARTS, i);
    // The line crosses the x-axis at an integer.
    const k = at([-2, 1, 3, -1, 2, -3], i);
    const [a, b] = [-m[1] * k, m[0] * k];
    const step = at([2, -2, 3], i);
    const n = step === -k ? step + 1 : step;
    return q(
      `Draw the graph of f(x) = ${linear(m, b)}. Reflect it across the line y = x to draw the graph of f⁻¹. Find these points on the graph of f⁻¹.`,
      [
        ["y-intercept of f⁻¹ (y-coordinate)", a],
        ["x-intercept of f⁻¹ (x-coordinate)", b],
        [`y-coordinate of f⁻¹ at x = ${num(b + m[0] * n)}`, m[1] * n],
      ],
      SWAP,
    );
  },
  (i) => {
    const path = at(paths, i);
    const byHeight = [...path].sort((p, r) => p[1] - r[1]).map(flip);
    return q(
      "The graph shows a relation made of two line segments. Reflect it across the line y = x to draw the inverse relation. Find the farthest left point and the farthest right point of the inverse.",
      [
        ["Farthest left point: x-coordinate", byHeight[0][0]],
        ["Farthest left point: y-coordinate", byHeight[0][1]],
        ["Farthest right point: x-coordinate", byHeight[2][0]],
        ["Farthest right point: y-coordinate", byHeight[2][1]],
      ],
      "Reflect the three corner points first. Exchange the coordinates of each point. Then compare the new x-coordinates.",
      {
        kind: "curve",
        points: path,
        description: `Two line segments join ${path.map(pt).join(", ")} in this order.`,
      },
    );
  },
  (i) => {
    const [[h, k], side] = at(arms, i);
    const point = (n: number): Point => [h + side * n, k + n * n];
    const shape = (x: number) => k + (x - h) ** 2;
    const [from, to] = side > 0 ? [h, h + 3] : [h - 3, h];
    return q(
      `The curve is a one-to-one function f on the domain ${num(from)} ≤ x ≤ ${num(to)}. Reflect the curve across the line y = x to draw f⁻¹. Find these points on the graph of f⁻¹.`,
      [
        [`y-coordinate of f⁻¹ at x = ${num(k)}`, h],
        [`y-coordinate of f⁻¹ at x = ${num(k + (i % 2 ? 1 : 4))}`, point(i % 2 ? 1 : 2)[0]],
        [`y-coordinate of f⁻¹ at x = ${num(k + 9)}`, point(3)[0]],
      ],
      SWAP,
      {
        kind: "curve",
        points: samples(from, to, 30, shape),
        description: `A curve through ${[0, 1, 2, 3].map((n) => pt(point(n))).join(", ")}. It stops at the first and last of these points.`,
      },
    );
  },
);

const skill = (name: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${name}`,
  make,
});
export const b06: SkillQuestions[] = [
  skill("graph-linear-functions-from-slope-intercept-or-standard-form", graphLines),
  skill("rewrite-standard-form-equations-in-slope-intercept-form", rewriteStandard),
  skill("write-slope-intercept-equations-from-slope-and-y-intercept", slopeIntercept),
  skill("distinguish-vertical-and-horizontal-transformations-from-a-function-rule", insideOut),
  skill("determine-whether-a-point-lies-on-a-line", pointChecks),
  skill("find-an-additional-point-on-a-line", anotherPoint),
  skill("write-horizontal-and-vertical-line-equations-from-two-points", flatLines),
  skill("write-slope-intercept-equations-from-a-point-and-slope", pointSlopeLines),
  skill("write-slope-intercept-equations-from-two-points", twoPointLines),
  skill("write-point-slope-equations-from-a-point-and-slope", pointSlopeForm),
  skill("evaluate-extrapolation-reliability-and-assumptions", judge),
  skill("predict-response-values-with-lines-of-fit", predictWithFit),
  skill("write-line-of-fit-equations-from-specified-points", writeFit),
  skill("calculate-linear-regression-equations-with-technology", fitWithTechnology),
  skill("calculate-residuals-from-observed-and-predicted-values", residuals),
  skill("find-inverse-relations-from-ordered-pairs", inversePairs),
  skill("find-inverses-of-nonconstant-linear-functions-algebraically", linearInverses),
  skill("graph-inverse-relations-by-reflecting-across-y-equals-x", reflections),
];
