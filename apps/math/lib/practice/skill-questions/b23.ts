import { graphInputs, q, round, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Fraction = readonly [top: number, bottom: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Removes binary rounding errors and negative zero from the keys. A key such as 1/3 stays exact. */
const tidy = ({ fields, ...question }: Question): Question => ({
  ...question,
  fields: fields.map(([label, key, ...options]): Field => [
    label,
    typeof key === "number" ? Number(key.toPrecision(14)) + 0 : key,
    ...options,
  ]),
});
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    tidy(cases[seed % cases.length](Math.floor(seed / cases.length)));
const num = (x: number) => String(round(x, 4)).replace("-", "−");
const money = (x: number) => `$${Number.isInteger(x) ? x : x.toFixed(2)}`;
/** Removes binary rounding errors and negative zero from a decimal key. */
const exact = (x: number) => round(x, 6) + 0;
/** A number as an integer or a fraction with a denominator up to 8. */
const frac = (x: number) => {
  const bottom =
    [1, 2, 3, 4, 5, 6, 7, 8].find((d) => Math.abs(x * d - Math.round(x * d)) < 1e-9) ?? 1;
  return bottom === 1 ? num(Math.round(x)) : `${num(Math.round(x * bottom))}/${bottom}`;
};
/** The term m·name. A coefficient of 1 is not shown. */
const times = (m: number, name = "x", show = frac) => {
  const size = Math.abs(m);
  const text = size === 1 ? "" : show(size);
  return `${m < 0 ? "−" : ""}${text.includes("/") ? `(${text})` : text}${name}`;
};
const plus = (k: number, show = frac) =>
  k === 0 ? "" : k > 0 ? ` + ${show(k)}` : ` − ${show(-k)}`;
const line = (m: number, b: number, name = "x", show = frac) =>
  m === 0 ? show(b) : times(m, name, show) + plus(b, show);
/** A choice field. The options have a fixed order, and equal options are removed. */
const pick = (label: string, correct: string, ...others: string[]): Field => [
  label,
  correct,
  [...new Set([correct, ...others])].sort(),
];
const units = (n: number) => `${frac(n)} unit${n === 1 ? "" : "s"}`;
const FRACTION_NOTE = "You can enter a fraction such as −3/4.";

// ---------- Transformations of f(x) = x ----------

const inside = (h: number) => `(x${plus(-h)})`;
const sideways = (h: number) => `${units(Math.abs(h))} ${h > 0 ? "right" : "left"}`;
const upright = (k: number) => `${units(Math.abs(k))} ${k > 0 ? "up" : "down"}`;
const shiftWords = (h: number, k: number) => `${sideways(h)} and ${upright(k)}`;

const REFLECTIONS = ["Across the x-axis", "Across the y-axis", "No reflection"];
const DILATIONS = [
  "Vertical stretch",
  "Vertical compression",
  "Horizontal stretch",
  "Horizontal compression",
];
const reflection = (label: string, m: number, axis: "x" | "y"): Field =>
  pick(label, m < 0 ? `Across the ${axis}-axis` : "No reflection", ...REFLECTIONS);
const PLACE_NOTE = "Use the operations as the rule shows them: inside or outside the parentheses.";
const FACTORS: Fraction[] = [
  [-1, 4],
  [3, 1],
  [-5, 1],
  [2, 3],
  [-3, 2],
  [1, 2],
  [-6, 1],
  [4, 1],
  [-2, 5],
  [5, 2],
  [-3, 4],
  [1, 5],
  [-7, 1],
  [8, 1],
  [-4, 3],
];

const allTransformations = rotate(
  (i) => {
    const [top, bottom] = at(FACTORS, i);
    const a = top / bottom;
    const p = bottom * at([4, -3, 2, 5, -2], i + Math.floor(i / 5));
    const k = at([3, -5, 7, -2], i);
    return q(
      `The parent function is f(x) = x. The new function is g(x) = ${times(a, "(x)")}${plus(k)}. ${PLACE_NOTE} Describe how the graph of f changes to the graph of g. The point (${num(p)}, ${num(p)}) is on the graph of f. Find its new position. ${FRACTION_NOTE}`,
      [
        reflection("Reflection", a, "x"),
        pick("Dilation", Math.abs(a) > 1 ? DILATIONS[0] : DILATIONS[1], ...DILATIONS),
        ["Factor of the dilation (a positive number)", Math.abs(a)],
        ["Vertical shift (up is positive, down is negative)", k],
        ["x-coordinate of the new point", p],
        ["y-coordinate of the new point", a * p + k],
      ],
      "Find the number that multiplies (x). First look at its sign. Then compare its size with 1. The last number moves the graph up or down.",
    );
  },
  (i) => {
    const [top, bottom] = at(FACTORS, i * 2 + 1);
    const b = top / bottom;
    const p = Math.abs(top) * at([2, -3, 4, -2, 3], i);
    const k = at([-4, 6, -1, 9], i);
    return q(
      `The parent function is f(x) = x. The new function is g(x) = (${times(b)})${plus(k)}. ${PLACE_NOTE} Describe how the graph of f changes to the graph of g. The point (${num(p)}, ${num(p)}) is on the graph of f. Find its new position. ${FRACTION_NOTE}`,
      [
        reflection("Reflection", b, "y"),
        pick("Dilation", Math.abs(b) > 1 ? DILATIONS[3] : DILATIONS[2], ...DILATIONS),
        ["Factor of the dilation (a positive number)", Math.abs(1 / b)],
        ["Vertical shift (up is positive, down is negative)", k],
        ["x-coordinate of the new point", p / b],
        ["y-coordinate of the new point", p + k],
      ],
      "The number is inside the parentheses with x. Think about the input that gives the same output as before. The last number moves the graph up or down.",
    );
  },
  (i) => {
    const a = at([2, -3, 4, -2, 3, -5, 1 / 2, -4], i);
    const h = at([3, -4, 6, -1, -7, 2, 5], i);
    const k = at([-5, 1, 7, -2, 4, -8], i);
    const p = at([2, 4, -2, 6, -4], i);
    return q(
      `The parent function is f(x) = x. The new function is g(x) = ${times(a, inside(h))}${plus(k)}. ${PLACE_NOTE} Start inside the parentheses and work outward. Describe each change. The point (${num(p)}, ${num(p)}) is on the graph of f. Find the height of the new point. ${FRACTION_NOTE}`,
      [
        ["Horizontal shift (right is positive, left is negative)", h],
        reflection("Reflection", a, "x"),
        ["Factor of the vertical dilation (a positive number)", Math.abs(a)],
        ["Vertical shift (up is positive, down is negative)", k],
        ["y-coordinate of the new point", a * p + k],
      ],
      "The horizontal shift moves the point but keeps its height. Next multiply the height. Then add or subtract the last number.",
    );
  },
  (i) => {
    const [top, bottom] = at(FACTORS, i * 4 + 2);
    const a = top / bottom;
    const h = at([-10, 9, 4, -6, 8], i);
    const k = at([-1, 5, -3, 2, 7, -9], i);
    const p = bottom * at([2, 3, -1, 4], i);
    return q(
      `The parent function is f(x) = x. Compare two new functions with f: g(x) = ${times(a, "(x)")} and r(x) = ${inside(h)}${plus(k)}. ${PLACE_NOTE} Describe the reflection and the dilation for g, and the translation for r. The point (${num(p)}, ${num(p)}) is on the graph of f. Find its new height on each graph. ${FRACTION_NOTE}`,
      [
        reflection("Reflection for g", a, "x"),
        ["Factor of the vertical dilation for g (a positive number)", Math.abs(a)],
        ["Height of the new point on the graph of g", a * p],
        pick(
          "Translation for r",
          shiftWords(h, k),
          shiftWords(-h, k),
          shiftWords(h, -k),
          shiftWords(-h, -k),
        ),
        ["Height of the new point on the graph of r", p + k],
      ],
      "In g, a number multiplies (x). In r, one number is inside the parentheses and one number is outside.",
    );
  },
);

const MOVES = ["Up", "Down", "Left", "Right"];
const translations = rotate(
  (i) => {
    const k = at([11, -8, 5, -14, 9, -3, 16, -6, 2, -12, 7, -10, 13, -4, 18], i);
    const p = at([4, -5, 3, 10, -2, 6, -7], i);
    return q(
      `The parent function is f(x) = x. The new function is g(x) = x${plus(k)}. ${PLACE_NOTE} How does the graph of f move? The point (${num(p)}, ${num(p)}) is on the graph of f. Find its new position.`,
      [
        pick("Direction of the move", k > 0 ? "Up" : "Down", ...MOVES),
        ["Number of units", Math.abs(k)],
        ["x-coordinate of the new point", p],
        ["y-coordinate of the new point", p + k],
      ],
      "The number changes the output of f. Decide if each output becomes greater or less.",
    );
  },
  (i) => {
    const h = at([6, -12, 7, -3, 15, -9, 4, -5, 11, -2, 8, -14, 1, -7, 10], i);
    const p = at([5, 2, -4, 8, -6, 3], i);
    return q(
      `The parent function is f(x) = x. The new function is g(x) = ${inside(h)}. ${PLACE_NOTE} How does the graph of f move? The point (${num(p)}, ${num(p)}) is on the graph of f. Find its new position.`,
      [
        pick("Direction of the move", h > 0 ? "Right" : "Left", ...MOVES),
        ["Number of units", Math.abs(h)],
        ["x-coordinate of the new point", p + h],
        ["y-coordinate of the new point", p],
      ],
      "Find the new input that makes the number in the parentheses equal to the old input.",
    );
  },
  (i) => {
    const h = at([-10, 9, 4, -7, 12, -5, 2], i);
    const k = at([-1, 5, -6, 3, 8, -11], i);
    const p = at([3, -2, 7, 0, -8], i);
    return q(
      `The parent function is f(x) = x. The new function is g(x) = ${inside(h)}${plus(k)}. ${PLACE_NOTE} Describe the translation. The point (${num(p)}, ${num(p)}) is on the graph of f. Find its new position.`,
      [
        pick(
          "Translation",
          shiftWords(h, k),
          shiftWords(-h, k),
          shiftWords(h, -k),
          shiftWords(-h, -k),
        ),
        ["x-coordinate of the new point", p + h],
        ["y-coordinate of the new point", p + k],
      ],
      "Do the horizontal move first. Then do the vertical move. Each move changes one coordinate.",
    );
  },
  (i) => {
    const h = at([5, -4, -9, 6, 3, -8, 10], i);
    const k = at([2, -7, 4, 9, -3, -5], i);
    const p = at([1, 6, -3, 4, -5], i);
    return q(
      `The parent function is f(x) = x. The new function is g(x) = ${inside(h)}${plus(k)}. A point of the graph of f makes the horizontal move and then the vertical move. Its new position on the graph of g is (${num(p + h)}, ${num(p + k)}). Describe the two moves. Then find the old position on the graph of f.`,
      [
        ["Horizontal move (right is positive, left is negative)", h],
        ["Vertical move (up is positive, down is negative)", k],
        ["x-coordinate of the old point", p],
        ["y-coordinate of the old point", p],
      ],
      "Read the two moves from the rule. Then undo the two moves from the new position.",
    );
  },
);

const PRICES = [
  ["to rent a boat for x hours", "company", 6, 4, "hours"],
  ["to rent a bike for x hours", "shop", 5, 8, "hours"],
  ["to bowl x games", "bowling center", 4, 3, "games"],
  ["to print x posters", "print shop", 7, 10, "posters"],
  ["to park for x hours", "garage", 3, 5, "hours"],
  ["to send x boxes", "delivery company", 9, 6, "boxes"],
  ["to rent a tent for x days", "store", 12, 15, "days"],
  ["to download x films", "website", 2, 9, "films"],
  ["to wash x cars", "car wash", 8, 12, "cars"],
  ["to repair a computer for x hours", "repair shop", 30, 25, "hours"],
  ["to climb at a gym for x hours", "gym", 11, 7, "hours"],
  ["to frame x pictures", "art store", 14, 20, "pictures"],
  ["to rent a kayak for x hours", "club", 10, 16, "hours"],
  ["to clean x rooms", "cleaning company", 25, 18, "rooms"],
  ["to learn to drive for x lessons", "driving school", 40, 35, "lessons"],
] as const;
/** The words for a change of every price, and its factor. */
const rateWords = (i: number, what: string) =>
  at<[string, number]>(
    [
      [`doubles ${what}`, 2],
      [`triples ${what}`, 3],
      [`reduces ${what} to one half`, 1 / 2],
      [`makes ${what} 4 times as large`, 4],
    ],
    i,
  );
const dilationWords = (a: number) =>
  `${a > 1 ? "a vertical stretch" : "a vertical compression"} by the factor ${frac(a)}`;
const oldRule = (thing: string, m: number, b: number) =>
  `The price ${thing} is f(x) = ${line(m, b)} dollars.`;
const FORM_NOTE = "Write the new rule in the form g(x) = mx + b.";

const rulesFromContexts = rotate(
  (i) => {
    const [thing, owner, m, b] = at(PRICES, i * 7 + 2);
    const [words, a] = rateWords(i, "every price");
    const less = a > 1 && i % 3 === 1;
    const c = less ? at([2, 1, 3], i) : at([5, 8, 4, 6, 3, 10], i);
    const k = less ? -c : c;
    return q(
      `${oldRule(thing, m, b)} The ${owner} makes two changes. First, it ${words}. Then it ${less ? `takes $${c} off` : `adds a fee of $${c} to`} each new price. Choose the new rule in terms of f. ${FORM_NOTE} How does the graph of f change? ${FRACTION_NOTE}`,
      [
        pick(
          "New rule in terms of f",
          `g(x) = ${times(a, "f(x)")}${plus(k)}`,
          `g(x) = ${times(a, `(f(x)${plus(k)})`)}`,
          `g(x) = f(${times(a)})${plus(k)}`,
          `g(x) = ${times(a, `f(x${plus(k)})`)}`,
        ),
        ["m", a * m],
        ["b", a * b + k],
        pick(
          "Changes of the graph, in order",
          `First ${dilationWords(a)}. Then a move ${upright(k)}`,
          `First ${dilationWords(a)}. Then a move ${sideways(k)}`,
          `First a move ${upright(k)}. Then ${dilationWords(a)}`,
          `First ${dilationWords(1 / a)}. Then a move ${upright(k)}`,
        ),
      ],
      "Do the changes in the given order. Multiply the whole old rule first. Then change the result by the same amount for each x.",
    );
  },
  (i) => {
    const [thing, owner, m, b] = at(PRICES, i * 4 + 1);
    const [words, a] = rateWords(i + 1, "each result");
    const c = at([5, 4, 2, 6, 3], i);
    return q(
      `${oldRule(thing, m, b)} The ${owner} makes two changes. First, it adds a fee of $${c} to each price. Then it ${words}. Choose the new rule in terms of f. ${FORM_NOTE} How does the graph of f change? ${FRACTION_NOTE}`,
      [
        pick(
          "New rule in terms of f",
          `g(x) = ${times(a, `(f(x) + ${c})`)}`,
          `g(x) = ${times(a, "f(x)")} + ${c}`,
          `g(x) = f(${times(a)}) + ${c}`,
          `g(x) = ${times(a, `f(x + ${c})`)}`,
        ),
        ["m", a * m],
        ["b", a * (b + c)],
        pick(
          "Changes of the graph, in order",
          `First a move ${upright(c)}. Then ${dilationWords(a)}`,
          `First a move ${sideways(-c)}. Then ${dilationWords(a)}`,
          `First ${dilationWords(a)}. Then a move ${upright(c)}`,
          `First a move ${upright(c)}. Then ${dilationWords(1 / a)}`,
        ),
      ],
      "Write the result of the first change in parentheses. Then multiply the whole expression in the parentheses.",
    );
  },
  (i) => {
    const [thing, owner, m, b, items] = at(PRICES, i * 2 + 3);
    const [words, a] = rateWords(i + 2, "the result");
    const n = at([2, 3, 5, 4], i + Math.floor(i / 4));
    const free = i % 2 === 0;
    const h = free ? n : -n;
    const count = `x ${free ? "−" : "+"} ${n}`;
    return q(
      `${oldRule(thing, m, b)} The ${owner} makes two changes. First, it ${free ? `gives the first ${n} ${items} free` : `counts ${n} extra ${items} on each bill`}. So it uses the old price for ${count} ${items}${free ? ` when x ≥ ${n}` : ""}. Then it ${words}. Choose the new rule in terms of f. ${FORM_NOTE} How does the graph of f change? ${FRACTION_NOTE}`,
      [
        pick(
          "New rule in terms of f",
          `g(x) = ${times(a, `f(${count})`)}`,
          `g(x) = ${times(a, "f(x)")} ${free ? "−" : "+"} ${n}`,
          `g(x) = ${times(a, `(f(x) ${free ? "−" : "+"} ${n})`)}`,
          `g(x) = ${times(a, `f(x ${free ? "+" : "−"} ${n})`)}`,
        ),
        ["m", a * m],
        ["b", a * (b - m * h)],
        pick(
          "Changes of the graph, in order",
          `First a move ${sideways(h)}. Then ${dilationWords(a)}`,
          `First a move ${sideways(-h)}. Then ${dilationWords(a)}`,
          `First a move ${upright(-h)}. Then ${dilationWords(a)}`,
          `First a move ${sideways(h)}. Then ${dilationWords(1 / a)}`,
        ),
      ],
      `Put ${count} in the place of x in the old rule and simplify. Then multiply the whole new rule.`,
    );
  },
);

const STRETCH = [2, 3, 5, 4, 6];
const rulesFromWords = rotate(
  (i) => {
    const h = at([3, -2, 5, -4, 1, -6, 7], i);
    const a = at([2, 3, 1 / 2, 4, 5, 1 / 4], i);
    return q(
      `Start with f(x) = x. First, move the graph ${sideways(h)}. Then ${a > 1 ? "stretch" : "compress"} the new graph vertically by a factor of ${frac(a)}. Write the last rule in the form y = mx + b. ${FRACTION_NOTE}`,
      [
        ["y-intercept after the first change", -h],
        ["m in the last rule", a],
        ["b in the last rule", -a * h],
      ],
      "Change the input first. Then multiply the whole new rule by the factor.",
    );
  },
  (i) => {
    const a = at([3, 1 / 2, 4, 2, 1 / 3, 5, 3 / 2], i);
    const k = at([-5, 3, 8, -1, -7, 6], i);
    const scaleFirst = i % 2 === 0;
    const scale = `${a > 1 ? "stretch" : "compress"} the graph vertically by a factor of ${frac(a)}`;
    const move = `move the graph ${upright(k)}`;
    return q(
      `Start with f(x) = x. First, ${scaleFirst ? scale : move}. Then ${scaleFirst ? move : scale}. Write the last rule in the form y = mx + b. ${FRACTION_NOTE}`,
      [
        ["y-intercept after the first change", scaleFirst ? 0 : k],
        ["m in the last rule", a],
        ["b in the last rule", scaleFirst ? k : a * k],
      ],
      "Write the rule after each change. The second change applies to the whole rule from the first change.",
    );
  },
  (i) => {
    const s = at(STRETCH, i);
    const wide = i % 2 === 1;
    const m = wide ? s * at([2, -1, 3], i) : at([3, -2, 1, 4], i);
    const b = at([4, -3, 6, -1, 5, -2, 7], i);
    const k = at([2, -6, 5, -4], i);
    const slope = wide ? m / s : m * s;
    return q(
      `Start with f(x) = ${line(m, b)}. First, ${wide ? "stretch" : "compress"} the graph horizontally by a factor of ${wide ? s : `1/${s}`}. Then move the new graph ${upright(k)}. Write the last rule in the form y = mx + b.`,
      [
        ["y-intercept after the first change", b],
        ["m in the last rule", slope],
        ["b in the last rule", b + k],
      ],
      "A horizontal dilation changes only the input x. A graph that becomes narrower is steeper.",
    );
  },
);

// ---------- Arithmetic sequences ----------

const terms = (first: number, d: number, count = 4) =>
  Array.from({ length: count }, (_, i) => exact(first + i * d));
const listed = (values: number[], show = num) => values.map(show).join(", ");
const table = (inputs: number[], values: number[], name = "n =") =>
  inputs.map((n, i) => `${name} ${n}: ${num(values[i])}`).join("; ");

const INT_FIRST = [12, -7, 31, 5, -20, 44, 8, -3, 60, 17, -15, 26, 2, -11, 39];
const INT_STEP = [-7, 4, -6, 9, 5, -12, 3, -5, -8, 6, 11, -4, 13, -9, 7];
const DEC_FIRST = [
  0.02, 22, 5.4, -1.5, 3.25, 10.1, -4.8, 7.6, 0.9, 15.5, -2.2, 8.05, 1.7, 30, -6.5,
];
const DEC_STEP = [
  1.06, -2.5, 0.7, 0.4, -1.25, -0.3, 1.6, -0.9, 0.35, -3.2, 0.6, 1.15, -0.8, -4.5, 2.25,
];
const FRACTION_FIRST: Fraction[] = [
  [-1, 2],
  [7, 3],
  [3, 4],
  [5, 2],
  [-2, 3],
  [1, 5],
  [9, 4],
  [4, 3],
  [-3, 5],
  [11, 6],
  [1, 6],
  [-5, 4],
  [13, 5],
  [7, 2],
  [2, 3],
];
const FRACTION_STEP = [1, 1, -1, -3, 2, 3, -3, -2, 2, -5, 5, 3, -4, -5, 4];
const fractionSequence = (i: number): [number, number] => {
  const [top, bottom] = at(FRACTION_FIRST, i);
  return [top / bottom, at(FRACTION_STEP, i) / bottom];
};

const commonDifference = rotate(
  (i) => {
    const d = at(INT_STEP, i);
    return q(
      `What is the common difference of the arithmetic sequence ${listed(terms(at(INT_FIRST, i), d))}, …?`,
      [["Common difference", d]],
      "Subtract a term from the term that comes immediately after it. Use the sign of the result.",
    );
  },
  (i) => {
    const d = at(DEC_STEP, i);
    return q(
      `What is the common difference of the arithmetic sequence ${listed(terms(at(DEC_FIRST, i), d))}, …?`,
      [["Common difference", d]],
      "Subtract the first term from the second term. Then use the next two terms to check your result.",
    );
  },
  (i) => {
    const [first, d] = fractionSequence(i);
    const show = [0, 1, 2, 3].map((k) => frac(first + k * d));
    return q(
      `What is the common difference of the arithmetic sequence ${show.join(", ")}, …? ${FRACTION_NOTE}`,
      [["Common difference", d]],
      "Write the first two terms with the same denominator. Then subtract the first term from the second term.",
    );
  },
  (i) => {
    const [a, d] = [at(INT_FIRST, i * 2 + 5), at(INT_STEP, i * 4 + 1)];
    const [b, e] = [at(DEC_FIRST, i * 2 + 4), at(DEC_STEP, i * 7 + 3)];
    return q(
      `Two arithmetic sequences are in a table. Sequence A: ${table([1, 2, 3, 4], terms(a, d))}. Sequence B: ${table([1, 2, 3, 4], terms(b, e))}. The number n is the position of the term. Find the common difference of each sequence.`,
      [
        ["Common difference of A", d],
        ["Common difference of B", e],
      ],
      "Subtract the terms, not the positions. Start with the term that comes after, and subtract the term before it.",
    );
  },
);

const REASONS = [
  "Arithmetic: all the differences are equal",
  "Arithmetic: all the terms change in the same direction",
  "Not arithmetic: the differences are not all equal",
  "Not arithmetic: the differences are not whole positive numbers",
];
const differences = (values: number[]) => values.slice(1).map((v, i) => exact(v - values[i]));
const isArithmetic = (values: number[]) =>
  differences(values).every((d, _, all) => Math.abs(d - all[0]) < 1e-6);
/** Four terms. In a false sequence, one difference is not the same, or the terms are multiplied. */
const testSequence = (i: number): number[] => {
  const decimal = i % 4 >= 2;
  const first = decimal ? at(DEC_FIRST, i * 2 + 1) : at(INT_FIRST, i * 2 + 1);
  const d = decimal ? at(DEC_STEP, i * 4 + 2) : at(INT_STEP, i * 4 + 2);
  const good = terms(first, d);
  if (i % 2 === 0) return good;
  const kind = Math.floor(i / 2) % 4;
  if (kind === 3) return [2, 3, 4, 5].map((k) => exact((first * 2 ** k) / 4));
  return good.map((v, k) => (k > kind ? exact(v + (d > 0 ? 1 : -1) * (decimal ? 0.5 : 2)) : v));
};
const conclusion = (label: string, values: number[]): Field =>
  pick(label, isArithmetic(values) ? REASONS[0] : REASONS[2], ...REASONS);

const testArithmetic = rotate(
  (i) => {
    const values = testSequence(i);
    const d = differences(values);
    return q(
      `Look at the sequence ${listed(values)}, … Find the three differences between consecutive terms. Then decide if the sequence is arithmetic, and choose the reason.`,
      [
        ["Second term − first term", d[0]],
        ["Third term − second term", d[1]],
        ["Fourth term − third term", d[2]],
        conclusion("Conclusion and reason", values),
      ],
      "Subtract each term from the term that comes after it. Compare all the differences.",
    );
  },
  (i) => {
    const [first, d] = fractionSequence(i + 2);
    const values = [0, 1, 2, 3].map((k) => first + k * d + (i % 2 === 0 && k === 3 ? d : 0));
    return q(
      `Look at the sequence ${values.map(frac).join(", ")}, … Find the differences. Then decide if the sequence is arithmetic, and choose the reason. ${FRACTION_NOTE}`,
      [
        ["Second term − first term", d],
        ["Third term − second term", d],
        ["Fourth term − third term", values[3] - values[2]],
        conclusion("Conclusion and reason", values),
      ],
      "Write the terms with the same denominator. Then subtract each term from the term after it.",
    );
  },
  (i) => {
    const kind = i % 4;
    const a = testSequence(kind < 2 ? i * 2 + 4 : i * 2 + 5);
    const b = testSequence(kind % 2 ? i * 2 + 10 : i * 2 + 11);
    const both = ["Only A", "Only B", "Both A and B", "Neither A nor B"];
    const correct = isArithmetic(a) ? both[isArithmetic(b) ? 2 : 0] : both[isArithmetic(b) ? 1 : 3];
    return q(
      `Sequence A is ${listed(a)}, … Sequence B is ${listed(b)}, … Check the three differences of each sequence. Enter the first difference and the last difference. Which sequence is arithmetic?`,
      [
        ["A: second term − first term", differences(a)[0]],
        ["A: fourth term − third term", differences(a)[2]],
        ["B: second term − first term", differences(b)[0]],
        ["B: fourth term − third term", differences(b)[2]],
        pick("Arithmetic sequences", correct, ...both),
      ],
      "A sequence is arithmetic only if all its differences are equal. Check three differences for each sequence.",
    );
  },
  (i) => {
    const [first, d] = [at(INT_FIRST, i * 7 + 3), at(INT_STEP, i * 2 + 6)];
    const good = terms(first, d);
    const wrong = i % 4;
    const e = at([2, -3, 4], i);
    const values = good.map((v, k) => (k === wrong ? v + e : v));
    const place = ["first", "second", "third", "fourth"];
    const count = differences(values).filter((x) => x === d).length;
    return q(
      `A student writes the sequence ${listed(values)}, … The student wants a common difference of ${num(d)}, but one term is wrong. Check the differences. Find the wrong term and correct it.`,
      [
        [`Number of the three differences that are equal to ${num(d)}`, count],
        pick(
          "Term that is wrong",
          `The ${place[wrong]} term`,
          ...place.map((p) => `The ${p} term`),
        ),
        ["Correct value of that term", good[wrong]],
      ],
      "Subtract each term from the next term. A wrong term changes each difference that uses this term.",
    );
  },
);

const extendSequence = rotate(
  (i) => {
    const [first, d] = [at(DEC_FIRST, i), at(DEC_STEP, i)];
    const t = terms(first, d, 7);
    return q(
      `Find the common difference of the arithmetic sequence ${listed(t.slice(0, 4))}, … Then find the next three terms.`,
      [["Common difference", d], ...[4, 5, 6].map((k): Field => [`Term ${k + 1}`, t[k]])],
      "Subtract a term from the next term. Add this difference to the last term that you know.",
    );
  },
  (i) => {
    const [first, d] = [at(INT_FIRST, i * 2), at(INT_STEP, i * 7)];
    const t = terms(first, d, 6);
    return q(
      `One term of an arithmetic sequence is missing: ${num(t[0])}, ${num(t[1])}, ___, ${num(t[3])}, ${num(t[4])}, … Find the missing term. Then find the next term of the sequence.`,
      [
        ["Missing term", t[2]],
        ["Term 6", t[5]],
      ],
      "Two terms that are next to each other give the common difference.",
    );
  },
  (i) => {
    const [first, d] = fractionSequence(i);
    return q(
      `Find the next three terms of the arithmetic sequence ${[0, 1, 2, 3].map((k) => frac(first + k * d)).join(", ")}, … ${FRACTION_NOTE}`,
      [4, 5, 6].map((k): Field => [`Term ${k + 1}`, first + k * d]),
      "Write the terms with the same denominator. Find the difference and add it again and again.",
    );
  },
  (i) => {
    const [first, d] = [at(INT_FIRST, i * 4 + 3), at(INT_STEP, i * 2 + 1)];
    const t = terms(first, d, 8);
    return q(
      `Terms 3, 4 and 5 of an arithmetic sequence are ${listed(t.slice(2, 5))}. Find the terms before and after them.`,
      [
        ["Term 1", t[0]],
        ["Term 2", t[1]],
        ["Term 6", t[5]],
        ["Term 8", t[7]],
      ],
      "Add the common difference to go forward. Subtract the common difference to go back.",
    );
  },
);

const SHAPES = [
  "Separate points that rise from left to right",
  "Separate points that fall from left to right",
  "A connected line that rises from left to right",
  "A connected line that falls from left to right",
];
const PLOT = "The diagram shows the points from your answers. The horizontal axis shows n.";
const shape = (d: number) => pick("Correct graph", SHAPES[d > 0 ? 0 : 1], ...SHAPES);

const graphSequence = rotate(
  (i) => {
    const d = at([-4, 3, -7, 5, 2, -6, 8, -3, 6, -5, 4, -2, 9, -8, 7], i);
    const first = at([18, -5, 30, 1, -9, 25, 4], i);
    const t = terms(first, d, 5);
    return q(
      `An arithmetic sequence begins ${listed(t.slice(0, 3))}, … Graph the first five terms as points (n, f(n)), where n is the number of the term. The first point is (1, ${num(first)}). Enter the heights of the other points. Then choose the correct graph.`,
      [...[2, 3, 4, 5].map((n): Field => [`Height at n = ${n}`, t[n - 1]]), shape(d)],
      "The number of the term is the input. The term is the output. Decide if the graph has a point for an input such as 1.5.",
      graphInputs([2, 3, 4, 5], [0, 0, 0, 0], PLOT),
    );
  },
  (i) => {
    const d = at([5, -3, 7, -6, 4, -9, 3, -2, 8, -5, 6, -7, 2, -4, 10], i);
    const first = at([-8, 24, 3, 40, 11, 35], i);
    const last = at([9, 7, 12, 8, 10], i);
    const v = first + 2 * d;
    const p = `(3, ${num(v)})`;
    return q(
      `An arithmetic sequence begins ${listed(terms(first, d, 3))}, … You graph terms 1 to ${last} as a discrete function of the term number n. Describe the graph.`,
      [
        ["Number of points on the graph", last],
        [`Number of points on the graph from n = 2.5 to n = ${last - 1}.5`, last - 3],
        ["Height of the point at n = 5", first + 4 * d],
        pick(
          "Point on the graph",
          i % 2 ? `(4, ${num(v + d)})` : p,
          i % 2 ? `(${num(v + d)}, 4)` : `(${num(v)}, 3)`,
          `(3.5, ${num(v + d / 2)})`,
          `(0, ${num(first)})`,
        ),
      ],
      "Each point is (term number, term). Term numbers are 1, 2, 3 and so on. There is no point between two term numbers.",
    );
  },
  (i) => {
    const d = at([4, 6, 5, 8, 3, 7, 12], i);
    const n = at([9, 7, 11, 8, 6], i);
    const start = d * (n + at([6, 4, 9], i));
    const [thing, unit, item] = at(
      [
        ["cooler", "ounces of water", "cup"],
        ["tank", "liters of fuel", "trip"],
        ["roll", "meters of ribbon", "gift"],
        ["box", "grams of rice", "meal"],
      ],
      i,
    );
    return q(
      `A ${thing} contains ${start} ${unit}. Each ${item} uses ${d} ${unit}. Let f(n) be the amount that remains after n ${item}s. You graph f for n = 0 to n = ${n}. Enter the heights of the first four points. Then find the total number of points.`,
      [
        ...[0, 1, 2, 3].map((k): Field => [`Height at n = ${k}`, start - k * d]),
        ["Total number of points on the graph", n + 1],
      ],
      `The first point shows the amount before the first ${item}. Remember to count this point.`,
      graphInputs([0, 1, 2, 3], [0, 0, 0, 0], PLOT),
    );
  },
  (i) => {
    const d = at([3, -4, 6, -2, 5, -7, 8, -3, 2, -6, 4, -5, 7, -8, -9], i);
    const first = at([5, 20, -7, 12, 0, 33, -12], i);
    const n = at([6, 7, 8], i);
    return q(
      `The graph of an arithmetic sequence has the points (1, ${num(first)}), (2, ${num(first + d)}) and (3, ${num(first + 2 * d)}). All the points of the graph are on one line. Find more points of this line. Then choose the correct graph of the sequence.`,
      [
        ["Vertical change from each point to the next point", d],
        [`Height at n = ${n}`, first + (n - 1) * d],
        ["Height where the line crosses the vertical axis (n = 0)", first - d],
        shape(d),
      ],
      "Compare the heights of two points that are next to each other. Use the same change to go right or left.",
    );
  },
);

const formula = (d: number, constant: number): Field[] => [
  ["Coefficient of n", d],
  ["Constant term", constant],
];
const SIMPLE_FORM = "Simplify it to one term with n and one constant.";

const explicitEquation = rotate(
  (i) => {
    const [first, d] = [at(INT_FIRST, i * 4), at(INT_STEP, i * 2)];
    return q(
      `An arithmetic sequence is ${listed(terms(first, d))}, … Write an equation for term n. ${SIMPLE_FORM}`,
      formula(d, first - d),
      "Find the first term and the common difference. Term n contains the common difference n − 1 times.",
    );
  },
  (i) => {
    const [first, d] = [at(DEC_FIRST, i + 1), at(DEC_STEP, i * 2 + 3)];
    return q(
      `An arithmetic sequence is ${listed(terms(first, d))}, … Write an equation for term n. ${SIMPLE_FORM}`,
      formula(d, exact(first - d)),
      "Use aₙ = a₁ + (n − 1)d. Then use the Distributive Property.",
    );
  },
  (i) => {
    const [first, d] = [at(INT_FIRST, i * 2 + 1), at(INT_STEP, i * 4 + 3)];
    const t = terms(first, d);
    return q(
      `The table gives a term f(n) for each position n of an arithmetic sequence: ${table([1, 2, 3, 4], t)}. Write the rule for f(n). ${SIMPLE_FORM} Check your rule with n = 1.`,
      formula(d, first - d),
      "The change of f(n) for each step of n gives the common difference. The first term belongs to n = 1, not to n = 0.",
    );
  },
  (i) => {
    const [first, d] = fractionSequence(i);
    return q(
      `An arithmetic sequence is ${[0, 1, 2, 3].map((k) => frac(first + k * d)).join(", ")}, … Write an equation for term n. ${SIMPLE_FORM} ${FRACTION_NOTE}`,
      formula(d, first - d),
      "Use aₙ = a₁ + (n − 1)d. Write the fractions with the same denominator before you combine the constants.",
    );
  },
);

const SUBSCRIPTS = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"];
const sub = (n: number) => [...String(n)].map((c) => SUBSCRIPTS[Number(c)]).join("");

const findTerm = rotate(
  (i) => {
    const [first, d] = [at(INT_FIRST, i), at(INT_STEP, i * 2 + 1)];
    const n = at([7, 12, 20, 9, 15], i);
    return q(
      `Use the arithmetic sequence ${listed(terms(first, d))}, … Write an equation for term n. ${SIMPLE_FORM} Then use the equation to find term ${n}.`,
      [...formula(d, first - d), [`Term ${n}`, first + (n - 1) * d]],
      "Write aₙ = a₁ + (n − 1)d with your numbers. Simplify it. Then put the position in the place of n.",
    );
  },
  (i) => {
    const [first, d] = [at(INT_FIRST, i * 7 + 2), at(INT_STEP, i + 4)];
    const n = at([25, 14, 40, 18, 11], i);
    return q(
      `The table gives the first terms of an arithmetic sequence. The number n is the position of a term: ${table([1, 2, 3, 4], terms(first, d))}. Write an equation for term n. ${SIMPLE_FORM} Then use the equation to find a${sub(n)}.`,
      [...formula(d, first - d), [`a${sub(n)}`, first + (n - 1) * d]],
      "The first term belongs to n = 1. Write the equation. Then put the position in the place of n. Multiply first.",
    );
  },
  (i) => {
    const [first, d] = [at(DEC_FIRST, i * 2), at(DEC_STEP, i * 4 + 1)];
    const n = at([11, 21, 9, 16], i);
    return q(
      `Use the arithmetic sequence ${listed(terms(first, d))}, … Write an equation for term n. ${SIMPLE_FORM} Then use the equation to find a${sub(n)} and a${sub(n + 10)}. Do not round.`,
      [
        ...formula(d, exact(first - d)),
        [`a${sub(n)}`, exact(first + (n - 1) * d)],
        [`a${sub(n + 10)}`, exact(first + (n + 9) * d)],
      ],
      "Use the first term and the common difference to write the equation. Then put each position in the place of n.",
    );
  },
  (i) => {
    const [first, d] = fractionSequence(i * 2 + 1);
    const n = at([7, 10, 13, 8], i);
    return q(
      `Use the arithmetic sequence ${[0, 1, 2, 3].map((k) => frac(first + k * d)).join(", ")}, … Write an equation for term n. ${SIMPLE_FORM} Then use the equation to find term ${n}. ${FRACTION_NOTE}`,
      [...formula(d, first - d), [`Term ${n}`, first + (n - 1) * d]],
      "Use the first term and the common difference in aₙ = a₁ + (n − 1)d. Then simplify and substitute.",
    );
  },
);

const inputs = (from: number, to: number, outputs: number[]): Field => {
  const low = Math.min(...outputs);
  const high = Math.max(...outputs);
  return pick(
    "Domain of the function",
    `Whole numbers from ${from} to ${to}`,
    `All numbers from ${from} to ${to}`,
    `Whole numbers from ${1 - from} to ${to}`,
    `Whole numbers from ${num(low)} to ${num(high)}`,
  );
};
const RULE_FORM = "Write f(n) as one term with n and one constant.";

const modelSequence = rotate(
  (i) => {
    const d = at([2, 3, 4, 5, 6], i + Math.floor(i / 5));
    const first = at([20, 16, 14, 25, 18, 12, 30], i);
    const last = at([25, 18, 30, 22], i);
    const [place, item] = at(
      [
        ["theater", "seats"],
        ["stadium section", "seats"],
        ["garden", "plants"],
      ],
      i,
    );
    return q(
      `A ${place} has ${first} ${item} in the first row, ${first + d} in the second row, ${first + 2 * d} in the third row, and so on for ${last} rows. Let f(n) be the number of ${item} in row n. ${RULE_FORM} Then give the domain.`,
      [...formula(d, first - d), inputs(1, last, [first, first + (last - 1) * d])],
      "The first row belongs to n = 1. Count the increases from row 1 to row n.",
    );
  },
  (i) => {
    const first = at([88, 95, 120, 76, 104], i);
    const d = at([17, 20, 15, 24, 12, 21], i);
    const last = at([13, 10, 16], i);
    if (i % 2) {
      const [start, unit] = at(
        [
          [
            `A phone plan costs ${first} cents for a day without messages. Each message costs ${d} cents more. The limit is ${last} messages in a day.`,
            "messages",
          ],
          [
            `A cup of plain yogurt without toppings costs ${first} cents. Each topping costs ${d} cents more. The limit is ${last} toppings in a cup.`,
            "toppings",
          ],
        ] as const,
        (i - 1) / 2,
      );
      return q(
        `${start} Let f(n) be the cost, in cents, for n ${unit}. ${RULE_FORM} Then give the domain.`,
        [...formula(d, first), inputs(0, last, [first, first + last * d])],
        `Find the cost for n = 0 and for n = 1. The cost without ${unit} is a possible cost.`,
      );
    }
    return q(
      `It costs ${first} cents to send a letter that weighs 1 ounce. Each additional ounce costs ${d} cents. The weight is a whole number of ounces, and the greatest weight is ${last} ounces. Let f(n) be the cost, in cents, for n ounces. ${RULE_FORM} Then give the domain.`,
      [...formula(d, first - d), inputs(1, last, [first, first + (last - 1) * d])],
      "The first ounce is not an additional ounce. How many additional ounces are in n ounces?",
    );
  },
  (i) => {
    const d = at([4, 6, 5, 8, 3, 10, 7], i);
    const count = at([32, 15, 24, 18, 40, 12], i);
    const [thing, unit, item] = at(
      [
        ["cooler", "ounces of water", "cup"],
        ["bag", "grams of flour", "cookie"],
        ["bottle", "milliliters of paint", "sign"],
        ["roll", "meters of wire", "lamp"],
        ["tank", "liters of water", "bucket"],
      ],
      i,
    );
    const start = d * count;
    return q(
      `A full ${thing} contains ${start} ${unit}. Each ${item} uses ${d} ${unit}, and only full ${item}s count. Let f(n) be the amount that remains after n ${item}s. The model starts before the first ${item} and stops when nothing remains. ${RULE_FORM} Then give the domain.`,
      [...formula(-d, start), inputs(0, count, [start, 0])],
      `Find the amount before the first ${item}. Then think about the amount after 1 ${item} and after 2 ${item}s.`,
    );
  },
  (i) => {
    const up = i % 2 === 0;
    const d = at([5, 4, 3, 10, 6, 2, 8], i) * (up ? 1 : -1);
    const first = up ? at([25, 12, 40, 18], i) : at([180, 150, 210], i);
    const last = at([12, 9, 15, 10, 8], i);
    const [who, what] = at(
      [["Mia", "push-ups"] as const, ["Leo", "practice minutes"] as const],
      Math.floor(i / 2),
    );
    if (!up)
      return q(
        `A shop has ${first} old lamps before week 1. It counts the lamps that remain at the end of each week, for ${last} weeks: ${table([0, 1, 2], terms(first, d, 3), "after week")}. The same change continues each week. Let f(n) be the number after n weeks. ${RULE_FORM} Then give the domain.`,
        [...formula(d, first), inputs(0, last, [first + last * d, first])],
        "Find the change from one week to the next week. The first number in the table belongs to n = 0.",
      );
    return q(
      `${who} records the number of ${what} for ${last} weeks. The table gives the first weeks: ${table([1, 2, 3], terms(first, d, 3), "week")}. The same change continues each week. Let f(n) be the number for week n. ${RULE_FORM} Then give the domain.`,
      [...formula(d, first - d), inputs(1, last, [first, first + (last - 1) * d])],
      "Find the change from one week to the next week. Use the number for week 1 as the first term.",
    );
  },
);

const useSequenceModel = rotate(
  (i) => {
    const d = at([3, 2, 4, 5, 6, 3, 4], i);
    const first = at([16, 20, 15, 12, 24, 18], i);
    const n = at([18, 14, 21, 10, 25], i);
    const k = at([12, 9, 16, 23], i);
    return q(
      `A hall has ${first} seats in row 1. Each new row has ${d} more seats than the row before it. Find the number of seats in row ${n}. Then find the row that has exactly ${first + (k - 1) * d} seats.`,
      [
        [`Seats in row ${n}`, first + (n - 1) * d],
        [`Number of the row with ${first + (k - 1) * d} seats`, k],
      ],
      "Write a rule for the number of seats in row n. For the second question, the number of seats is known and n is not known.",
    );
  },
  (i) => {
    const first = at([0.88, 0.95, 1.2, 0.76, 1.04], i);
    const d = at([0.17, 0.2, 0.15, 0.24, 0.12, 0.21], i);
    const n = at([5, 4, 6], i);
    const k = at([8, 11, 9, 7], i);
    const total = exact(first + (k - 1) * d);
    return q(
      `A large envelope costs $${first.toFixed(2)} for the first ounce and $${d.toFixed(2)} for each additional ounce. How much does it cost to send ${n} ounces? A second envelope costs $${total.toFixed(2)} to send. How many ounces does it weigh?`,
      [
        [`Cost for ${n} ounces, in dollars`, exact(first + (n - 1) * d)],
        [`Weight for a cost of $${total.toFixed(2)}, in ounces`, k],
      ],
      "The first ounce has its own price. Count only the additional ounces when you use the second price.",
    );
  },
  (i) => {
    const d = at([4, 6, 5, 8, 3, 7], i);
    const count = at([32, 20, 28, 24, 26, 30, 22], i);
    const n = at([14, 9, 12, 17, 8], i);
    const k = at([18, 11, 15, 13, 19, 16, 10], i);
    const [thing, unit, item] = at(
      [
        ["cooler", "ounces of water", "cup"],
        ["tank", "liters of fuel", "trip"],
        ["bag", "grams of rice", "meal"],
      ],
      i,
    );
    const start = d * count;
    return q(
      `A ${thing} contains ${start} ${unit} before the first ${item}. Each ${item} uses ${d} ${unit}. Answer the three questions.`,
      [
        [`Amount that remains after ${item} ${n}`, start - n * d],
        [`Number of ${item}s after which ${start - k * d} ${unit.split(" ")[0]} remain`, k],
        [`Number of ${item}s after which nothing remains`, count],
      ],
      `Write a rule for the amount after n ${item}s. After 0 ${item}s, the ${thing} is full.`,
    );
  },
  (i) => {
    const d = at([5, 4, 10, 3, 6, 8], i);
    const first = at([25, 30, 12, 40, 18, 35, 22], i);
    const early = at([3, 5, 4], i);
    const late = at([12, 10, 15, 11, 14], i);
    const k = at([9, 13, 8, 16], i);
    const [who, what] = at(
      [
        ["Ana does", "push-ups"],
        ["Ravi reads", "pages"],
        ["Kim swims", "laps"],
        ["Omar practices for", "minutes"],
      ],
      i,
    );
    return q(
      `${who} ${first} ${what} in week 1, ${first + d} in week 2 and ${first + 2 * d} in week 3. The same increase continues each week. Answer the three questions about the number of ${what}.`,
      [
        [`Number in week ${late}`, first + (late - 1) * d],
        [`Week ${late} number − week ${early} number`, (late - early) * d],
        [`Week with exactly ${first + (k - 1) * d} ${what}`, k],
      ],
      "Write a rule for week n. For the last question, set the rule equal to the given number.",
    );
  },
);

// ---------- Step functions ----------

type Step = { a: number; h: number; k: number; flip?: boolean };
const stepRule = ({ a, h, k, flip }: Step) =>
  times(a, flip ? "⌊−x⌋" : h === 0 ? "⌊x⌋" : `⌊x${plus(-h)}⌋`) + plus(k);
const step = ({ a, h, k, flip }: Step, x: number) =>
  a * Math.floor(exact(flip ? -x : x - h)) + k + 0;
const FLOOR_NOTE = "The symbol ⌊x⌋ means the greatest integer that is less than or equal to x.";
const shifted: Step[] = [
  { a: 2, h: 1, k: 0 },
  { a: -1, h: -2, k: 0 },
  { a: 3, h: 2, k: 0 },
  { a: -2, h: -1, k: 0 },
  { a: 4, h: 3, k: 0 },
  { a: 5, h: -3, k: 0 },
  { a: -3, h: 1, k: 0 },
];
const raised: Step[] = [
  { a: 1, h: 0, k: -6 },
  { a: 3, h: 0, k: 1 },
  { a: 1 / 2, h: 0, k: 1 },
  { a: -2, h: 0, k: 5 },
  { a: 1, h: 0, k: 3 },
  { a: 4, h: 0, k: -3 },
  { a: 1 / 2, h: 0, k: -2 },
  { a: -1, h: 0, k: 4 },
  { a: 5, h: 0, k: 2 },
];
const flipped: Step[] = [
  { a: 1, h: 0, k: 0, flip: true },
  { a: 2, h: 0, k: 0, flip: true },
  { a: 1, h: 0, k: 4, flip: true },
  { a: 3, h: 0, k: -1, flip: true },
  { a: -2, h: 0, k: 1, flip: true },
];

const graphSteps = rotate(
  (i) => {
    const f = at(shifted, i);
    const c = at([3, -1, 2, 4, 0, -2], i);
    return q(
      `Graph f(x) = ${stepRule(f)}. ${FLOOR_NOTE} Find the two outputs. Then find the heights of the closed point and the open point at x = ${num(c)}.`,
      [
        [`f(${num(c - 0.1)})`, step(f, c - 0.1)],
        [`f(${num(c + 0.6)})`, step(f, c + 0.6)],
        [`Height of the closed point at x = ${num(c)}`, step(f, c)],
        [`Height of the open point at x = ${num(c)}`, step(f, c - 0.5)],
      ],
      "Calculate the number in the symbol ⌊ ⌋ first. Round it down to an integer. Then multiply.",
    );
  },
  (i) => {
    const f = at(raised, i);
    const c = at([-1, 2, -3, 4, 0], i);
    const x = c + at([0.8, 0.3, 0.5], i);
    return q(
      `Graph f(x) = ${stepRule(f)}. ${FLOOR_NOTE} The graph has horizontal steps. Describe the step that contains x = ${num(x)}. ${FRACTION_NOTE}`,
      [
        ["Height of this step", step(f, x)],
        ["x-coordinate of its closed end", c],
        ["x-coordinate of its open end", c + 1],
        ["Height of the next step to the right", step(f, c + 1)],
      ],
      "Find the output for the given x. Then find all other inputs that round down to the same integer.",
    );
  },
  (i) => {
    const f = at(flipped, i);
    const c = at([2, -3, 0, 5, -1, 3, -4], i);
    const x = c + at([0.4, 0.7, 0.2], i);
    return q(
      `Graph f(x) = ${stepRule(f)}. ${FLOOR_NOTE} Take care: the symbol contains −x. Describe the step that contains x = ${num(x)}.`,
      [
        ["Height of this step", step(f, x)],
        ["x-coordinate of its closed end", c + 1],
        ["x-coordinate of its open end", c],
        [`f(${num(c)})`, step(f, c)],
      ],
      "Change the sign of x first. Then round down. Test the two integers at the ends of the step.",
    );
  },
  (i) => {
    const f = at([...shifted, ...raised], i * 5 + 3);
    const p = at([-1, -2, 0, -3], i);
    const width = at([5, 4, 6], i);
    const end = p + width;
    return q(
      `Graph f(x) = ${stepRule(f)} for ${num(p)} ≤ x ≤ ${num(end)}. ${FLOOR_NOTE} The graph has steps and one separate point at the right end. ${FRACTION_NOTE}`,
      [
        ["Height of the first step on the left", step(f, p)],
        ["Number of horizontal steps (do not count the separate point)", width],
        ["Height of the last step on the right", step(f, end - 1)],
        [`Height of the separate point at x = ${num(end)}`, step(f, end)],
      ],
      "Each step has a length of 1. Calculate the output at the left end of each step.",
    );
  },
  (i) => {
    const rate = at([8, 5, 12, 20, 15, 6], i);
    const fee = at([10, 4, 25, 0, 7], i);
    const n = at([3, 5, 2, 4], i);
    const [who, item] = at(
      [
        ["A tutor", "hour"],
        ["A dog walker", "mile"],
        ["A gym", "month"],
      ],
      i,
    );
    const f = { a: rate, h: 0, k: fee };
    return q(
      `${who} gives a bonus of f(x) = ${stepRule(f)} points for x ${item}s. ${FLOOR_NOTE} So only full ${item}s count. Graph the model.`,
      [
        [`Points for ${n}.9 ${item}s`, step(f, n + 0.9)],
        [`Points for ${n + 1} ${item}s`, step(f, n + 1)],
        [`Height of the open point at x = ${n}`, step(f, n - 0.5)],
        [`Height of the closed point at x = ${n}`, step(f, n)],
      ],
      `Count the full ${item}s first. The points change only when a new full ${item} is complete.`,
    );
  },
);

// ---------- Piecewise functions ----------

type Two = {
  left: [m: number, b: number];
  right: [m: number, b: number];
  c: number;
  closed: "left" | "right" | "none";
};
const value = ([m, b]: [number, number], x: number) => m * x + b + 0;
const two = ({ left, right, c, closed }: Two) =>
  `f(x) = ${line(...left)} if x ${closed === "left" ? "≤" : "<"} ${num(c)}, and f(x) = ${line(...right)} if x ${closed === "right" ? "≥" : ">"} ${num(c)}`;
/** A line with slope m that has the height y at x = c. */
const through = (m: number, c: number, y: number): [number, number] => [m, y - m * c];
const SIDES = ["right", "left"] as const;
const JUMPS = ["The graph jumps up", "The graph jumps down", "The two pieces meet"];
const jump = (from: number, to: number) => JUMPS[to > from ? 0 : to < from ? 1 : 2];

const twoPieces = (i: number, closed: Two["closed"] = SIDES[Math.floor(i / 3) % 2]): Two => {
  const c = at([3, 1, -2, 2, 0, -1, 4], i);
  const start = at([-3, 5, 2, -4, 1], i);
  const change = at([4, -3, 0], i);
  const m1 = at([-2, 4, 1, -1, 3], i);
  const m2 = at([1, 2, -3, -1], i);
  return { left: through(m1, c, start), right: through(m2, c, start + change), c, closed };
};
const halfPieces: Two[] = [
  [3, -2, 1 / 2, 0.5, -3],
  [2, 1 / 2, -3, 3, 5],
  [-2, -1, 3 / 2, 4, -2],
  [4, 1 / 4, 2, 3, -1],
  [3, 2 / 3, -1, 4, 6],
  [-4, 3 / 4, 1 / 2, 1, 3],
  [2, -3 / 2, 2, -2, 5],
  [-3, 1 / 3, 1, 2, -4],
  [6, -1 / 2, 1 / 3, 2, 7],
  [1, 3, -2, -1, 4],
  [-1, -4, 1, 6, 2],
  [5, 2, -1 / 5, -3, 3],
].map(([c, m1, m2, y2, y1], i) => ({
  left: through(m1, c, y1),
  right: through(m2, c, y2),
  c,
  closed: SIDES[i % 2],
}));
const halfPiece = (i: number): Two => ({
  ...at(halfPieces, i),
  closed: SIDES[(i + Math.floor(i / 12)) % 2],
});

const graphPieces = rotate(
  (i) => {
    const f = twoPieces(i);
    const [y1, y2] = [value(f.left, f.c), value(f.right, f.c)];
    return q(
      `Graph ${two(f)}. Find the end height of each piece at x = ${num(f.c)}. Then find the output at this boundary.`,
      [
        [`End height of the left piece at x = ${num(f.c)}`, y1],
        [`End height of the right piece at x = ${num(f.c)}`, y2],
        [`f(${num(f.c)})`, f.closed === "left" ? y1 : y2],
        [`f(${num(f.c + 2)})`, value(f.right, f.c + 2)],
        pick(`Change at x = ${num(f.c)}, from left to right`, jump(y1, y2), ...JUMPS),
      ],
      "Put the boundary number in each rule. The sign ≤ or ≥ shows which rule includes the boundary.",
    );
  },
  (i) => {
    const f = halfPiece(i);
    const [y1, y2] = [value(f.left, f.c), value(f.right, f.c)];
    const isLeft = f.closed === "left";
    return q(
      `Graph ${two(f)}. Draw a closed point and an open point at x = ${num(f.c)}. ${FRACTION_NOTE}`,
      [
        ["Height of the closed point", isLeft ? y1 : y2],
        ["Height of the open point", isLeft ? y2 : y1],
        ["Slope of the ray to the left of the boundary", f.left[0]],
        ["Slope of the ray to the right of the boundary", f.right[0]],
        ["Height where the graph crosses the y-axis", value(f.c > 0 ? f.left : f.right, 0)],
      ],
      "For the y-axis, use x = 0. First decide which rule applies to x = 0.",
    );
  },
  (i) => {
    const p = at([0, -1, 1, -2], i);
    const w = at([3, 2, 4], i);
    const m = at([2, -1, 3, -2, 1], i);
    const y = at([0, 4, -3, 1, 6, -5, 2], i);
    const a = y + at([-1, 3, 2, -4], i);
    const b = y + m * w + at([0, 2, -3], i);
    const mid = p + 1;
    const first = i % 2 === 0;
    return q(
      `Graph this function. f(x) = ${num(a)} if x ${first ? "≤" : "<"} ${num(p)}. f(x) = ${line(...through(m, p, y))} if ${num(p)} ${first ? "<" : "≤"} x ≤ ${num(p + w)}. f(x) = ${num(b)} if x > ${num(p + w)}.`,
      [
        [`f(${num(p)})`, first ? a : y],
        [
          `Height of the ${first ? "open left end of the middle piece" : "open end of the left ray"}`,
          first ? y : a,
        ],
        [`f(${num(mid)})`, y + m],
        [`f(${num(p + w)})`, y + m * w],
        [`f(${num(p + w + 3)})`, b],
      ],
      "Mark the two boundaries on the x-axis. For each input, choose the rule with the correct condition.",
    );
  },
  (i) => {
    const t = at([4, 6, 5, 8, 3], i);
    const m1 = at([7, 9, 12, 5], i);
    const m2 = at([3, -4, 14, -2, 2, -3], i);
    const end = t + at([5, 2, 4], i);
    const start = at([0, 10, 6], i);
    const f1 = [m1, start] as [number, number];
    const f2 = through(m2, t, m1 * t + start);
    return q(
      `A pump controls the water in a tank. After x minutes, the volume in liters is V(x) = ${line(...f1)} if 0 ≤ x ≤ ${t}, and V(x) = ${line(...f2)} if ${t} < x ≤ ${end}. Graph the model.`,
      [
        ["Height of the left end point of the graph", start],
        [`Height at x = ${t}`, m1 * t + start],
        ["Slope of the second piece", m2],
        [`Height at x = ${end}`, value(f2, end)],
        pick(
          `Water volume after x = ${t}`,
          m2 < 0 ? "It decreases" : `It increases at a ${m2 < m1 ? "lower" : "higher"} rate`,
          "It increases at a higher rate",
          "It increases at a lower rate",
          "It decreases",
          "It does not change",
        ),
      ],
      "Calculate the height at the two ends of each piece. Then connect the ends with a segment.",
    );
  },
);

const domainOf = (f: Two, label = "Domain"): Field =>
  pick(
    label,
    f.closed === "none" ? `All real numbers except ${num(f.c)}` : "All real numbers",
    `All real numbers except ${num(f.c)}`,
    "All real numbers",
    `x > ${num(f.c)}`,
    `x < ${num(f.c)}`,
  );
const CLOSED = ["right", "left", "none"] as const;

/** Two rays with slopes of the same sign. The range has a gap, or it contains all real numbers. */
const sameSlope = (i: number): Two => {
  const c = at([0, 2, -1, 3, 1, -2, 4], i);
  const down = i % 4 >= 2;
  const low = at([0, -4, 1, 3, -2], i);
  const high = low + at([3, 5, 2, 4], i);
  const all = i % 3 === 1;
  const s = down ? -1 : 1;
  const m1 = s * at([2, 1, 3], i);
  const m2 = s * at([1, 4, 2, 3], i);
  const [y1, y2] = down === all ? [low, high] : [high, low];
  return {
    left: through(m1, c, y1),
    right: through(m2, c, y2),
    c,
    closed: at(CLOSED, i + Math.floor(i / 3)),
  };
};
const gapRange = (f: Two, label = "Range"): Field => {
  const [y1, y2] = [value(f.left, f.c), value(f.right, f.c)];
  const [low, high] = [Math.min(y1, y2), Math.max(y1, y2)];
  const up = f.left[0] > 0;
  const gap = up ? y1 < y2 : y1 > y2;
  const lowClosed = f.closed === (y1 < y2 ? "left" : "right");
  const highClosed = f.closed === (y1 < y2 ? "right" : "left");
  const text = (a: boolean, b: boolean) =>
    `y ${a ? "≤" : "<"} ${num(low)} or y ${b ? "≥" : ">"} ${num(high)}`;
  return pick(
    label,
    gap ? text(lowClosed, highClosed) : "All real numbers",
    text(false, true),
    text(true, false),
    text(false, false),
    "All real numbers",
  );
};
/** Two rays that both go up or both go down from the boundary. */
const oppositeSlope = (i: number): Two => {
  const c = at([3, -1, 2, 0, -3, 1, 4], i);
  const s = i % 2 === 0 ? 1 : -1;
  const m1 = -s * at([2, 1, 3], i);
  const m2 = s * at([1 / 2, 2, 1, 3], i);
  const base = at([-3, 6, 1, -2, 4], i) + (m2 % 1 && c % 2 ? 0.5 : 0);
  const other = base + at([-2, 0, 4, 3, -5], i);
  return {
    left: through(m1, c, base),
    right: through(m2, c, other),
    c,
    closed: at(CLOSED, i + Math.floor(i / 4)),
  };
};
const rayRange = (f: Two, label = "Range"): Field => {
  const [y1, y2] = [value(f.left, f.c), value(f.right, f.c)];
  const up = f.right[0] > 0;
  const edge = up ? Math.min(y1, y2) : Math.max(y1, y2);
  const other = up ? Math.max(y1, y2) : Math.min(y1, y2);
  const included =
    (f.closed === "left" && y1 === edge) || (f.closed === "right" && y2 === edge) || false;
  const [weak, strict] = up ? ["≥", ">"] : ["≤", "<"];
  return pick(
    label,
    `y ${included ? weak : strict} ${frac(edge)}`,
    `y ${weak} ${frac(edge)}`,
    `y ${strict} ${frac(edge)}`,
    ...(other === edge
      ? [`y ${up ? "≤" : "≥"} ${frac(edge)}`]
      : [`y ${weak} ${frac(other)}`, `y ${strict} ${frac(other)}`]),
    "All real numbers",
  );
};
const endHeights = (f: Two): Field[] => [
  [`End height of the left piece at x = ${num(f.c)}`, value(f.left, f.c)],
  [`End height of the right piece at x = ${num(f.c)}`, value(f.right, f.c)],
];
const RANGE_HINT =
  "Find the end height of each piece and the direction of each ray. An open point does not give an output. Combine the outputs of the two pieces.";

const piecewiseRange = rotate(
  (i) => {
    const f = sameSlope(i);
    return q(
      `Graph ${two(f)}. State the domain and the range.`,
      [...endHeights(f), domainOf(f), gapRange(f)],
      RANGE_HINT,
    );
  },
  (i) => {
    const f = oppositeSlope(i);
    return q(
      `Graph ${two(f)}. State the domain and the range.`,
      [...endHeights(f), domainOf(f), rayRange(f)],
      RANGE_HINT,
    );
  },
  (i) => {
    const s = i % 2 === 0 ? 1 : -1;
    const c = at([1, 0, 2, -1], i);
    const [w1, w2] = [at([4, 3, 5], i), at([4, 2, 3, 5], i)];
    const [m1, m2] = [at([1, 2], i), at([3, 2, 4], i)];
    const top = at([6, 4, 7, 5, 8], i);
    const drop = at([0, 1, 2], Math.floor(i / 2));
    const f1 = through(s * m1, c, s * (top - drop));
    const f2 = through(-s * m2, c, s * top);
    const [p, r] = [c - w1, c + w2];
    const open = i % 3 !== 0 && s * value(f2, r) < s * value(f1, p);
    const ends = [value(f1, p), value(f2, r), s * top];
    const [low, high] = [Math.min(...ends), Math.max(...ends)];
    return q(
      `Graph f(x) = ${line(...f1)} if ${num(p)} ${open ? "<" : "≤"} x < ${num(c)}, and f(x) = ${line(...f2)} if ${num(c)} ≤ x ≤ ${num(r)}. State the domain. Then find the least and the greatest output.`,
      [
        pick(
          "Domain",
          `${num(p)} ${open ? "<" : "≤"} x ≤ ${num(r)}`,
          `${num(p)} < x ≤ ${num(r)}`,
          `${num(p)} ≤ x ≤ ${num(r)}`,
          `${num(p)} ≤ x < ${num(c)}`,
          `${num(low)} ≤ x ≤ ${num(high)}`,
        ),
        ["Least output", low],
        ["Greatest output", high],
        [`f(${num(c)})`, s * top],
      ],
      "Find the height at each end of each piece. Compare these heights. The domain contains the inputs of the two pieces together.",
    );
  },
  (i) => {
    const p = at([0, 1, -2, -1], i);
    const w = at([3, 2, 4], i);
    const m = at([2, 1, 3], i + Math.floor(i / 3));
    const y = at([0, -1, 3, 2, -4], i);
    const top = y + m * w;
    const a = y - at([1, 3, 2], i);
    const first = i % 2 === 0;
    const text = (one: string, sign: string) =>
      `y = ${num(a)} or ${num(y)} ${one} y ${sign} ${num(top)}`;
    return q(
      `Graph this function. f(x) = ${num(a)} if x ${first ? "≤" : "<"} ${num(p)}. f(x) = ${line(...through(m, p, y))} if ${num(p)} ${first ? "<" : "≤"} x ≤ ${num(p + w)}. f(x) = ${num(top)} if x > ${num(p + w)}. Find the range.`,
      [
        ["Height of the left ray", a],
        [`Height of the left end of the middle piece, at x = ${num(p)}`, y],
        ["Greatest output", top],
        pick(
          "Range",
          text(first ? "<" : "≤", "≤"),
          text("<", "≤"),
          text("≤", "≤"),
          text("<", "<"),
          `${num(a)} ≤ y ≤ ${num(top)}`,
        ),
      ],
      "A horizontal ray gives only one output. Then find the outputs of the middle piece. Look for outputs that no piece gives.",
    );
  },
  (i) => {
    const t = at([4, 3, 5, 2], i);
    const end = t + at([6, 4, 5], i);
    const m1 = at([5, 6, 8, 7, 9], i);
    const m2 = at([3, 2, 4], i);
    const extra = i % 2 === 0 ? 0 : at([2, 3, 5, 4], Math.floor(i / 2));
    const y = m1 * t;
    const f2 = through(m2, t, y + extra);
    const last = value(f2, end);
    const broken = `0 < y ≤ ${y} or ${y + (extra || 2)} < y ≤ ${last}`;
    return q(
      `A shop rents a ${at(["boat", "drill", "tent"], i)} for more than 0 hours and at most ${end} hours. The price in dollars for x hours is f(x) = ${line(m1, 0)} if 0 < x ≤ ${t}, and f(x) = ${line(...f2)} if ${t} < x ≤ ${end}. State the domain and the range of the model.`,
      [
        [`Price for ${t} hours, in dollars`, y],
        ["Greatest price, in dollars", last],
        pick("Domain", `0 < x ≤ ${end}`, `0 < x ≤ ${t}`, `0 ≤ x ≤ ${last}`, `${t} < x ≤ ${end}`),
        pick(
          "Range",
          extra ? broken : `0 < y ≤ ${last}`,
          broken,
          `0 < y ≤ ${last}`,
          `0 < y ≤ ${y}`,
        ),
      ],
      "Find the prices at the two ends of each piece. Decide if the second piece starts at the price where the first piece ends.",
    );
  },
);

const windowText = (p: number, r: number, open: boolean) =>
  `${num(p)} ≤ x ${open ? "<" : "≤"} ${num(r)}`;
const outputs = (f: Step, p: number, r: number, open: boolean) => {
  const points = Array.from({ length: Math.round((r - p) * 10) + 1 }, (_, i) => exact(p + i / 10));
  return [...new Set((open ? points.slice(0, -1) : points).map((x) => step(f, x)))].sort(
    (a, b) => a - b,
  );
};
const setText = (values: number[]) => `{${values.map(frac).join(", ")}}`;
const windowRange = (f: Step, p: number, r: number, open: boolean): Field[] => {
  const all = outputs(f, p, r, open);
  return [
    ["Number of different outputs", all.length],
    ["Least output", all[0]],
    ["Greatest output", all[all.length - 1]],
  ];
};
/** The complete range. The other sets have one more output or one output less, or all numbers between. */
const windowSet = (f: Step, p: number, r: number, open: boolean): Field => {
  const all = outputs(f, p, r, open);
  return pick(
    "Range",
    setText(all),
    setText([...all, all[all.length - 1] + Math.abs(f.a)]),
    setText([all[0] - Math.abs(f.a), ...all]),
    `${frac(all[0])} ≤ y ≤ ${frac(all[all.length - 1])}`,
  );
};

const stepRange = rotate(
  (i) => {
    const base = at(raised, i);
    const f = { ...base, k: base.k + Math.floor(i / 9) };
    const size = Math.abs(f.a);
    if (i % 2) {
      const c = at([0, -2, 3, -1, 2], Math.floor(i / 2));
      const y = [0, 1, 2].map((n) => step(f, c + n));
      const near = [0, 1, 2].map((n) => y[0] + Math.sign(f.a) * n * (size === 1 ? 2 : 1));
      const list = (values: number[]) =>
        f.a > 0
          ? `{${values.map(frac).join(", ")}, …}`
          : `{…, ${values.map(frac).reverse().join(", ")}}`;
      return q(
        `Graph f(x) = ${stepRule(f)} for x ≥ ${num(c)}. ${FLOOR_NOTE} State the domain and the range. The symbol … means that the pattern continues without end. ${FRACTION_NOTE}`,
        [
          pick(
            "Domain",
            `x ≥ ${num(c)}`,
            "All real numbers",
            "All integers",
            `All integers from ${num(c)} upward`,
          ),
          [`Output at x = ${num(c)}`, y[0]],
          ["Vertical distance between two steps that are next to each other", size],
          pick(
            "Range",
            list(y),
            list(near),
            `{…, ${(f.a > 0 ? y : [...y].reverse()).map(frac).join(", ")}, …}`,
            `y ${f.a > 0 ? "≥" : "≤"} ${frac(y[0])}`,
          ),
        ],
        "Find the output at the left end of the domain. Then find the next outputs. Decide if they go up or down.",
      );
    }
    const target = at([10, -7, 4, 15, -12, 8, 21], i);
    const above = f.k + size * (Math.floor((target - f.k) / size) + 1);
    const all = "All integers";
    const multiples = (n: number) => `Each integer multiple of ${frac(n)}`;
    const mixed = `${num(f.k)} plus each integer multiple of ${frac(size)}`;
    const others =
      size === 1
        ? [all, multiples(2), "All integers that are not negative"]
        : f.k % size === 0
          ? [multiples(size), all, multiples(2)]
          : [mixed, all, multiples(size)];
    return q(
      `Graph f(x) = ${stepRule(f)}. ${FLOOR_NOTE} State the domain. Then describe the outputs. ${FRACTION_NOTE}`,
      [
        pick("Domain", "All real numbers", all, "All integers that are not negative", "x ≥ 0"),
        ["Vertical distance between two steps that are next to each other", size],
        [`Least output that is greater than ${num(target)}`, above],
        pick("Range", others[0], ...others, "All real numbers"),
      ],
      "Find the outputs at x = −1, x = 0, x = 1 and x = 2. Continue the pattern up and down.",
    );
  },
  (i) => {
    const f = at([{ a: 1, h: 0, k: 0 }, ...raised], i * 3);
    const p = at([-2, -4, 0, -1, -3], i);
    const r = p + at([3, 5, 4], i);
    const open = i % 2 === 0;
    return q(
      `Let f(x) = ${stepRule(f)} for ${windowText(p, r, open)}. ${FLOOR_NOTE} Graph the function. State the range. ${FRACTION_NOTE}`,
      [...windowRange(f, p, r, open), windowSet(f, p, r, open)],
      "Find the output at each integer in the domain. Check if the right end of the domain is included.",
    );
  },
  (i) => {
    const f = at(shifted, i);
    const p = at([-1.5, 0.5, -2.5, 1.5], i);
    const r = p + at([4, 3, 5, 2.5, 3.5], i);
    return q(
      `Let f(x) = ${stepRule(f)} for ${windowText(p, r, false)}. ${FLOOR_NOTE} Graph the function. State the range. ${FRACTION_NOTE}`,
      [...windowRange(f, p, r, false), windowSet(f, p, r, false)],
      "Find the outputs at the two ends of the domain. Then find the output at each integer between them.",
    );
  },
  (i) => {
    const f = at(flipped, i);
    const p = at([-2, 0, -3, 1], i);
    const r = p + at([3, 4, 2], i);
    const open = i % 2 === 1;
    return q(
      `Let f(x) = ${stepRule(f)} for ${windowText(p, r, open)}. ${FLOOR_NOTE} Take care: the symbol contains −x. Graph the function. State the range. ${FRACTION_NOTE}`,
      [...windowRange(f, p, r, open), windowSet(f, p, r, open)],
      "Change the sign of x before you round down. Find the output at each integer and at one number between each two integers.",
    );
  },
  (i) => {
    const rate = at([5, 4, 8, 6, 3], i);
    const n = at([4, 6, 5, 3], i);
    const fee = at([9, 2, 7], i);
    const thing = at(["garage", "boat rental", "skate park"], Math.floor(i / 2));
    const f: Step = { a: rate, h: 0, k: fee };
    const prices = Array.from({ length: n }, (_, k) => step(f, k));
    return q(
      `The price of a ${thing} for x hours is f(x) = ${stepRule(f)} dollars. ${FLOOR_NOTE} A visit is shorter than ${n} hours. So the rule is used for 0 ≤ x < ${n}. Graph the function. State its domain and range.`,
      [
        ["Number of different prices", n],
        ["Greatest price, in dollars", step(f, n - 1)],
        pick(
          "Domain",
          `0 ≤ x < ${n}`,
          `0 ≤ x ≤ ${n}`,
          `Whole numbers from 0 to ${n - 1}`,
          `${fee} ≤ x ≤ ${step(f, n - 1)}`,
        ),
        pick(
          "Range",
          setText(prices),
          setText([...prices.slice(1), step(f, n)]),
          setText([...prices, step(f, n)]),
          `All numbers from ${fee} to ${step(f, n - 1)}`,
        ),
      ],
      "Find the price at each whole number of hours. The price stays the same until the next full hour.",
    );
  },
);

function graphPair(
  f: Two,
  g: Step,
  c: number,
  prompt: string,
  fields: Field[],
  hint: string,
  end?: number,
) {
  const left = c - 0.5;
  const right = c + 0.5;
  return q(
    prompt,
    [
      [`Height of the left step of g at x = ${num(left)}`, step(g, left)],
      [`Height of the right step of g at x = ${num(right)}`, step(g, right)],
      pick(`Which step of g includes x = ${num(c)}?`, g.flip ? "Left" : "Right", "Left", "Right"),
      pick(
        `Which piece of f includes x = ${num(f.c)}?`,
        f.closed === "none" ? "Neither" : f.closed === "left" ? "Left" : "Right",
        "Left",
        "Right",
        "Neither",
      ),
      ...endHeights(f),
      [
        end ? "Height of the open end of f at x = 0" : `Left piece of f at x = ${num(f.c - 1)}`,
        value(f.left, end ? 0 : f.c - 1),
      ],
      [`Right piece of f at x = ${num(end ?? f.c + 1)}`, value(f.right, end ?? f.c + 1)],
      ...fields,
    ],
    hint,
    {
      kind: "steps",
      pieces: end ? { middle: f.c, end } : { middle: f.c },
      inputStart: 0,
      points: [
        [left, 0],
        [right, 0],
      ],
      description: `Two steps of g at the boundary x = ${num(c)}.`,
    },
  );
}

const bothGraphs = rotate(
  (i) => {
    const f = sameSlope(i + 4);
    const g = at(raised, i * 2 + 1);
    return graphPair(
      f,
      g,
      at([-2, 2, -1, 3, -3], i),
      `Graph the two functions. ${two(f)}. g(x) = ${stepRule(g)}. ${FLOOR_NOTE} Then answer the questions. ${FRACTION_NOTE}`,
      [
        gapRange(f, "Range of f"),
        ["Vertical distance between two steps of g that are next to each other", Math.abs(g.a)],
      ],
      "For f, calculate the two heights at the boundary and look at the direction of each ray. For g, round down before you multiply.",
    );
  },
  (i) => {
    const f = oppositeSlope(i + 5);
    const g = at([{ a: 1, h: 0, k: 0 }, ...raised], i * 7 + 2);
    const p = at([-2, 0, -3, 1], i);
    const r = p + at([3, 4, 5], i);
    const open = i % 2 === 0;
    const all = outputs(g, p, r, open);
    return graphPair(
      f,
      g,
      p + 1,
      `Graph the two functions. ${two(f)}. g(x) = ${stepRule(g)} for ${windowText(p, r, open)}. ${FLOOR_NOTE} Then answer the questions. ${FRACTION_NOTE}`,
      [
        rayRange(f, "Range of f"),
        ["Number of different outputs of g", all.length],
        ["Greatest output of g", all[all.length - 1]],
      ],
      "For f, find which end height is a limit of the outputs. For g, find the output at each integer in its domain.",
    );
  },
  (i) => {
    const f: Two = {
      ...(i % 2 ? sameSlope(i + 9) : oppositeSlope(i + 2)),
      closed: at(["none", "right", "none", "left"] as const, Math.floor(i / 2)),
    };
    const g = at([...shifted, ...flipped], i * 5 + 7);
    const c = at([2, -1, 3, 0, -2], i);
    return graphPair(
      f,
      g,
      c,
      `Graph the two functions. ${two(f)}. g(x) = ${stepRule(g)}. ${FLOOR_NOTE} Then answer the questions. ${FRACTION_NOTE}`,
      [domainOf(f, "Domain of f"), i % 2 ? gapRange(f, "Range of f") : rayRange(f, "Range of f")],
      "The closed point shows the output at the integer. The open point belongs to the step on the other side.",
    );
  },
  (i) => {
    const t = at([4, 3, 5, 2], i);
    const end = t + at([5, 6, 4], i);
    const m1 = at([6, 9, 7, 8, 10], i);
    const m2 = at([3, 2, 4], i);
    const extra = i % 2 === 0 ? 0 : at([3, 2, 4], i);
    const y = m1 * t;
    const f2 = through(m2, t, y + extra);
    const last = value(f2, end);
    const g = { a: at([5, 4, 6, 3], i), h: 0, k: at([12, 8, 15, 10, 20], i) };
    const x = t + 1.5;
    const broken = `0 < y ≤ ${y} or ${y + (extra || 2)} < y ≤ ${last}`;
    return graphPair(
      { left: [m1, 0], right: f2, c: t, closed: "left" },
      g,
      t,
      `Two shops rent the same ${at(["boat", "drill", "tent"], i)} for more than 0 hours and at most ${end} hours. For x hours, shop A charges f(x) = ${line(m1, 0)} dollars if 0 < x ≤ ${t}, and f(x) = ${line(...f2)} dollars if ${t} < x ≤ ${end}. Shop B charges g(x) = ${stepRule(g)} dollars. ${FLOOR_NOTE} Graph the two models. Then use them.`,
      [
        [`Price in shop A for ${x} hours, in dollars`, value(f2, x)],
        [`Price in shop B for ${x} hours, in dollars`, step(g, x)],
        pick(
          "Range of f",
          extra ? broken : `0 < y ≤ ${last}`,
          broken,
          `0 < y ≤ ${last}`,
          `0 < y ≤ ${y}`,
        ),
        ["Number of different prices in shop B", outputs(g, 0.1, end, false).length],
      ],
      "For shop A, find the correct rule for the time. For shop B, count only the full hours. The time can be less than 1 hour.",
      end,
    );
  },
);

const absoluteAsRays = rotate((i) => {
  const m = at([2, -1, 3, 1 / 2, -2, 1, -4], i);
  const h = at([3, -2, 1, 5, -4], i);
  const k = at([4, -5, 2, -1, 6, -3], i);
  const w = at([2, 4, 6], i);
  const up = m > 0;
  const [weak, strict, other] = up ? ["≥", ">", "≤"] : ["≤", "<", "≥"];
  return q(
    `Graph the absolute value function f(x) = ${times(m, `|x${plus(-h)}|`)}${plus(k)}. The graph has two rays that meet at x = ${num(h)}. Write the rule for each ray in the form y = ax + b. Then find one more height and the range. ${FRACTION_NOTE}`,
    [
      [`Rule for x ≥ ${num(h)}: a`, m],
      [`Rule for x ≥ ${num(h)}: b`, k - m * h],
      [`Rule for x < ${num(h)}: a`, -m],
      [`Rule for x < ${num(h)}: b`, k + m * h],
      [`Height at x = ${num(h - w)}`, m * w + k],
      pick(
        "Range of f",
        `y ${weak} ${num(k)}`,
        `y ${strict} ${num(k)}`,
        `y ${other} ${num(k)}`,
        "All real numbers",
      ),
    ],
    `For x ≥ ${num(h)}, the expression inside the bars is zero or positive. For x < ${num(h)}, use the opposite expression. Then simplify each rule.`,
    {
      kind: "rays",
      description: "The graph shows the two rays from your rules.",
      inputStart: 0,
      pieces: { middle: h },
      points: [
        [h, 0],
        [h, 0],
        [h - 1, 0],
        [h + 1, 0],
      ],
    },
  );
});

const paidWork = [
  ["Kelly", 8, 8, 11.5],
  ["Marco", 10, 6, 14],
  ["Dana", 9, 7, 13.5],
  ["Yusuf", 12, 8, 18],
  ["Priya", 14, 5, 20],
] as const;
const secondRule = (m: number, b: number): Field[] => [
  ["Second rule: coefficient of x", exact(m)],
  ["Second rule: constant term", exact(b)],
];
const modelPieces = rotate(
  (i) => {
    const [who, base, limit, more] = at(paidWork, i);
    const extra = Math.floor(i / 5);
    const [low, high] = [base + extra, more + extra];
    const x = limit + at([3, 2, 4], i);
    return q(
      `${who} earns ${money(low)} per hour for the first ${limit} hours in a day. ${who} earns ${money(high)} per hour for each hour after that. Let f(x) be the daily earnings in dollars for x hours. For 0 ≤ x ≤ ${limit}, the first rule is f(x) = ${line(low, 0, "x", num)}. Write the second rule, for x > ${limit}, in the form mx + b. Then use the model.`,
      [
        [`Height of the graph at x = ${limit}, in dollars`, exact(low * limit)],
        ...secondRule(high, (low - high) * limit),
        [`Earnings for ${x} hours, in dollars`, exact(low * limit + high * (x - limit))],
      ],
      `First find the earnings for ${limit} hours. Then add the earnings for the x − ${limit} other hours. Simplify.`,
    );
  },
  (i) => {
    const [fee, first, limit, later] = at(
      [
        [500, 17.5, 40, 14.75],
        [300, 20, 30, 15],
        [250, 12, 50, 9.5],
        [400, 18, 25, 16],
        [150, 9, 60, 7.5],
      ] as const,
      i,
    );
    const start = fee + 25 * Math.floor(i / 5);
    const x = limit + at([12, 20, 8, 30], i);
    return q(
      `A hall costs ${money(start)} plus ${money(first)} for each guest up to ${limit} guests. Each guest after guest ${limit} costs ${money(later)}. Let f(x) be the total cost in dollars for x guests. Write the rule for x > ${limit} in the form mx + b. Then use the model.`,
      [
        [`Total cost for ${limit} guests, in dollars`, exact(start + first * limit)],
        ...secondRule(later, start + (first - later) * limit),
        [
          `Total cost for ${x} guests, in dollars`,
          exact(start + first * limit + later * (x - limit)),
        ],
      ],
      `Only the guests after guest ${limit} have the lower price. Start with the total cost for ${limit} guests.`,
    );
  },
  (i) => {
    const limit = at([8, 10, 6, 12, 15], i);
    const high = at([45, 30, 52, 24], i);
    const low = high - at([3, 5, 4], i);
    const x = limit + at([4, 7, 5], i);
    return q(
      `A store sells tiles in full boxes. An order of 1 to ${limit} boxes costs $${high} per box. An order of more than ${limit} boxes costs $${low} per box for all the boxes in the order. Let C(n) be the total cost in dollars for n boxes. Write a rule for each price. Then use the model.`,
      [
        ["Rule for n > " + limit + ": coefficient of n", low],
        [`C(${limit}), in dollars`, high * limit],
        [
          `C(${limit + 1}) − C(${limit}), in dollars (a decrease is negative)`,
          low * (limit + 1) - high * limit,
        ],
        [`C(${x}), in dollars`, low * x],
      ],
      "First decide which price applies to the full order. The lower price applies to all the boxes. The total cost can decrease at the boundary.",
    );
  },
  (i) => {
    const t = at([10, 6, 8, 5, 12], i);
    const wait = at([4, 5, 3, 7], i);
    const out = at([60, 50, 80, 75, 90, 65], i);
    const back = at([40, -30, 55, -45], i);
    const far = out * t;
    const from = t + wait;
    const x = from + at([3, 4, 5], i);
    return q(
      `Jo walks away from home at ${out} meters per minute for ${t} minutes. Then Jo stops for ${wait} minutes. After that, Jo walks ${back > 0 ? "farther away from" : "back to"} home at ${Math.abs(back)} meters per minute. Let d(x) be the distance from home in meters after x minutes. Write a rule for each part of the walk.`,
      [
        [`Constant output of the rule for ${t} < x ≤ ${from}`, far],
        [`Rule for x > ${from}: coefficient of x`, back],
        [`Rule for x > ${from}: constant term`, far - back * from],
        [`d(${x}), in meters`, far + back * (x - from)],
      ],
      `The graph is horizontal while Jo stops. The third piece starts at the point where x = ${from}.`,
    );
  },
);

export const b23: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.describe-translations-dilations-and-reflections-of-linear-fu",
    make: allTransformations,
  },
  {
    id: "math.us-hs.skill.describe-translations-of-linear-functions-relative-to-the-parent-function",
    make: translations,
  },
  {
    id: "math.us-hs.skill.write-transformed-linear-functions-from-real-world-contexts",
    make: rulesFromContexts,
  },
  {
    id: "math.us-hs.skill.write-transformed-linear-functions-from-verbal-descriptions",
    make: rulesFromWords,
  },
  {
    id: "math.us-hs.skill.answer-contextual-questions-with-an-arithmetic-sequence-model",
    make: useSequenceModel,
  },
  {
    id: "math.us-hs.skill.determine-whether-a-given-sequence-is-arithmetic-and-justify",
    make: testArithmetic,
  },
  {
    id: "math.us-hs.skill.extend-an-arithmetic-sequence",
    make: extendSequence,
  },
  {
    id: "math.us-hs.skill.find-the-common-difference-of-an-arithmetic-sequence",
    make: commonDifference,
  },
  {
    id: "math.us-hs.skill.graph-an-arithmetic-sequence-as-a-discrete-function",
    make: graphSequence,
  },
  {
    id: "math.us-hs.skill.model-a-real-world-situation-with-an-arithmetic-sequence",
    make: modelSequence,
  },
  {
    id: "math.us-hs.skill.use-an-explicit-equation-to-find-a-sequence-term",
    make: findTerm,
  },
  {
    id: "math.us-hs.skill.write-an-explicit-equation-for-an-arithmetic-sequence",
    make: explicitEquation,
  },
  {
    id: "math.us-hs.skill.graph-greatest-integer-step-functions",
    make: graphSteps,
  },
  {
    id: "math.us-hs.skill.graph-piecewise-defined-functions",
    make: graphPieces,
  },
  {
    id: "math.us-hs.skill.graph-piecewise-defined-functions-and-step-functions-greates",
    make: bothGraphs,
  },
  {
    id: "math.us-hs.skill.graph-an-absolute-value-function-as-two-rays",
    make: absoluteAsRays,
  },
  {
    id: "math.us-hs.skill.identify-the-domain-and-range-of-piecewise-defined-functions",
    make: piecewiseRange,
  },
  {
    id: "math.us-hs.skill.identify-the-domain-and-range-of-step-functions",
    make: stepRange,
  },
  {
    id: "math.us-hs.skill.model-real-world-situations-with-piecewise-linear-functions",
    make: modelPieces,
  },
];
