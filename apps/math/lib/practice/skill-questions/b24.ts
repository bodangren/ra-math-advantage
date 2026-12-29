import { graphInputs, q, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];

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
/** A number as an integer or a fraction with a denominator up to 60. */
const frac = (x: number) => {
  let bottom = 1;
  while (bottom < 60 && Math.abs(x * bottom - Math.round(x * bottom)) > 1e-9) bottom += 1;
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
const point = (x: number, y: number) => `(${frac(x)}, ${frac(y)})`;
/** A choice field. The options have a fixed order, and equal options are removed. */
const pick = (label: string, correct: string, ...others: string[]): Field => [
  label,
  correct,
  [...new Set([correct, ...others])].sort(),
];
const units = (n: number) => `${frac(n)} unit${n === 1 ? "" : "s"}`;
/** A number of hours with the correct noun, such as 1 hour or 3 hours. */
const hours = (n: number) => `${num(n)} hour${n === 1 ? "" : "s"}`;
const FRACTION_NOTE = "You can enter a fraction such as −3/4.";
const FLOOR_NOTE = "The symbol ⌊x⌋ means the greatest integer that is less than or equal to x.";

// ---------- 79: model with step functions ----------

const LEFT_CLOSED = "The left end is closed and the right end is open";
const RIGHT_CLOSED = "The left end is open and the right end is closed";
const endPoints = (correct: string) =>
  pick(
    "End points of each step on the graph",
    correct,
    LEFT_CLOSED,
    RIGHT_CLOSED,
    "Both ends are closed",
    "Both ends are open",
  );

const stepModels = rotate(
  (i) => {
    const [who, job] = at(
      [
        ["Ariel", "repairs bicycles"],
        ["Marco", "cuts grass"],
        ["Dana", "cleans pools"],
        ["Omar", "paints fences"],
        ["Lina", "teaches piano"],
      ],
      i,
    );
    const block = at([30, 15, 20], i);
    const price = at([4, 6, 5, 7, 3, 8, 9], i);
    const full = at([2, 3, 4, 5], i);
    const x = block * full + at([4, 11, 7, 2, 13], i);
    const paid = full + at([3, 2, 4], i + 1);
    return q(
      `${who} ${job} for $${(price * 60) / block} per hour. ${who} rounds each time up to the next full period of ${block} minutes. Let f(x) be the price in dollars for x minutes, with x > 0. Graph this step function. Then use the graph.`,
      [
        [`Price for ${x} minutes, in dollars`, price * (full + 1)],
        [`Price for exactly ${block * full} minutes, in dollars`, price * full],
        [`Longest time that costs ${money(price * paid)}, in minutes`, block * paid],
        endPoints(RIGHT_CLOSED),
      ],
      `Find the price of one period of ${block} minutes. Then count the periods that start.`,
    );
  },
  (i) => {
    const place = at(["museum", "skate park", "climbing hall", "swimming pool", "game room"], i);
    const [b1, b2, b3] = at(
      [
        [2, 4, 7],
        [1, 3, 6],
        [2, 5, 8],
        [3, 5, 9],
      ],
      i,
    );
    const p1 = at([5, 7, 4, 9, 6, 8, 10], i);
    const p2 = p1 + at([3, 4, 2, 5, 6], i);
    const p3 = p2 + at([4, 3, 5], i);
    const upTo = i % 2 === 0;
    const rule = upTo
      ? `$${p1} for a visit of up to ${hours(b1)}, $${p2} for more than ${b1} and up to ${b2} hours, and $${p3} for more than ${b2} and up to ${b3} hours`
      : `$${p1} for a visit of less than ${hours(b1)}, $${p2} for at least ${b1} but less than ${b2} hours, and $${p3} for at least ${b2} but less than ${b3} hours`;
    return q(
      `A ${place} charges ${rule}. Let C(x) be the price in dollars for x hours, with x > 0. Graph this step function. Then use the model.`,
      [
        [`Price for exactly ${hours(b1)}, in dollars`, upTo ? p1 : p2],
        [`Height of the open point at x = ${b1}`, upTo ? p2 : p1],
        [
          `Total for one visit of ${hours(b1 / 2)} and one visit of exactly ${b2} hours, in dollars`,
          p1 + (upTo ? p2 : p3),
        ],
        pick(
          `Times x that cost $${p2}`,
          upTo ? `${b1} < x ≤ ${b2}` : `${b1} ≤ x < ${b2}`,
          `${b1} < x ≤ ${b2}`,
          `${b1} ≤ x < ${b2}`,
          `${b1} ≤ x ≤ ${b2}`,
          `${b1} < x < ${b2}`,
        ),
      ],
      "Draw one horizontal step for each price. At each boundary, read which price includes the exact time.",
    );
  },
  (i) => {
    const [thing, group, verb] = at(
      [
        ["boxes", "cases", "holds"],
        ["students", "vans", "carries"],
        ["eggs", "cartons", "holds"],
        ["guests", "tables", "seats"],
        ["books", "crates", "holds"],
      ],
      i,
    );
    const size = at([12, 8, 6, 10, 15, 9, 14], i);
    const full = at([3, 5, 2, 4], i);
    const n = size * full + 1 + (i % 5);
    const k = at([6, 4, 7], i);
    return q(
      `Each of the ${group} ${verb} at most ${size} ${thing}. Let f(n) be the least number of ${group} for n ${thing}. The inputs are whole numbers, so the graph has separate points. Graph the model for n = 0, 1, 2 and so on.`,
      [
        [`Number of ${group} for ${n} ${thing}`, full + 1],
        [`Number of ${group} for ${size * full} ${thing}`, full],
        [`Least number of ${thing} with f(n) = ${k}`, size * (k - 1) + 1],
        [`Greatest number of ${thing} with f(n) = ${k}`, size * k],
      ],
      `Think about the inputs that need one group, and then two groups. A small part of a group needs one more group.`,
    );
  },
  (i) => {
    const [who, action, unit] = at(
      [
        ["A shop", "spend", "dollars"],
        ["A running club", "run", "kilometers"],
        ["A reading app", "read for", "minutes"],
      ],
      i,
    );
    const d = at([20, 5, 30, 25, 10, 15], i);
    const a = at([5, 3, 8, 4, 6], i);
    const start = at([10, 25, 15, 40], i);
    const full = at([3, 4, 6, 2, 5], i);
    const x = d * full + at([2.5, 4, 1.5, 3], i);
    const want = full + at([2, 3, 4], i);
    return q(
      `${who} gives you ${start} points when you join. You also get ${a} points for each full ${d} ${unit} that you ${action}. A part of ${d} ${unit} gives no points. Let P(x) be your total points for x ${unit}. Graph this step function for x ≥ 0. Then use the model.`,
      [
        [`Points for ${x} ${unit}`, start + a * full],
        [`Least x that gives ${start + a * want} points`, d * want],
        [`Height of the open point at x = ${d * (full + 1)}`, start + a * full],
        endPoints(LEFT_CLOSED),
      ],
      `Count the full groups of ${d} ${unit}. Then add the points for joining.`,
    );
  },
  (i) => {
    const first = at([6, 5, 8, 7, 9], i);
    const more = at([3, 4, 2, 5], i);
    const steps = at([6, 5, 7, 8], i + Math.floor(i / 4));
    const top = first + more * steps;
    const t = at([2, 3, 4], i);
    const part = at([0.5, 0.25, 0.1, 0.75], i);
    return q(
      `A garage charges $${first} for the first hour and $${more} for each additional hour. A part of an hour costs the same as a full hour. The greatest price for one day is $${top}. Let f(x) be the price in dollars for x hours in one day. Graph this step function. Then use the model.`,
      [
        [`Price for ${num(t + part)} hours, in dollars`, first + more * t],
        [`Price for exactly ${t} hours, in dollars`, first + more * (t - 1)],
        [`Longest time that costs $${top - more}, in hours`, steps],
        [`Price for ${steps + 4} hours, in dollars`, top],
      ],
      "Write the price for 1 hour, 2 hours and 3 hours. Count each part of an hour as a full hour. Compare each price with the greatest price.",
    );
  },
);

// ---------- 80: piecewise rules from graphs ----------

type Pieces = { c: number; yL: number; m1: number; yR: number; m2: number };
const run = (m: number) => (Math.abs(m) === 2 ? 2 : Math.abs(m) === 1 ? 3 : 4);
/** Two pieces that are easy to read: whole points, at most 10 units high and 10 units wide. */
const readable: Pieces[] = [
  { c: 2, yL: 5, m1: 2, yR: 0, m2: 1 },
  { c: 1, yL: -2, m1: -1, yR: 3, m2: -2 },
  { c: -2, yL: 4, m1: 1, yR: -1, m2: 0.5 },
  { c: 2, yL: 1, m1: -0.5, yR: 4, m2: -1 },
  { c: -1, yL: -3, m1: -2, yR: 2, m2: 1 },
  { c: 3, yL: 2, m1: 1, yR: 5, m2: -2 },
  { c: 0, yL: -1, m1: 2, yR: 3, m2: -0.5 },
  { c: 4, yL: -2, m1: -0.5, yR: 1, m2: 2 },
  { c: 1, yL: 4, m1: 1, yR: -2, m2: -1 },
  { c: -2, yL: -1, m1: -2, yR: 1, m2: 0.5 },
  { c: 2, yL: 3, m1: 0.5, yR: -3, m2: 2 },
  { c: 3, yL: -4, m1: -2, yR: -1, m2: 1 },
  { c: -1, yL: 5, m1: 2, yR: 1, m2: -1 },
  { c: 1, yL: 0, m1: -1, yR: -4, m2: 2 },
  { c: 2, yL: -3, m1: 1, yR: 2, m2: -0.5 },
];
const conditions = (c: number) => [
  `x < ${num(c)}`,
  `x ≤ ${num(c)}`,
  `x > ${num(c)}`,
  `x ≥ ${num(c)}`,
];
const middle = (p: number, r: number, left: boolean, right: boolean) =>
  `${num(p)} ${left ? "≤" : "<"} x ${right ? "≤" : "<"} ${num(r)}`;
const middles = (p: number, r: number) => [0, 1, 2, 3].map((k) => middle(p, r, k % 2 === 1, k > 1));

const piecewiseFromGraphs = rotate(
  (i) => {
    const { c, yL, m1, yR, m2 } = at(readable, i);
    const leftClosed = i % 2 === 0;
    const askLeft = i % 4 < 2;
    const points: Point[] = [
      [c - run(m1), yL - m1 * run(m1)],
      [c, yL],
      [c, yR],
      [c + run(m2), yR + m2 * run(m2)],
    ];
    const text = points.map(([x, y]) => point(x, y));
    const chart: Chart = {
      kind: "curve",
      points,
      split: 2,
      description: `The left piece goes through ${text[0]} and ends at ${text[1]}. The right piece starts at ${text[2]} and goes through ${text[3]}.`,
    };
    const side = askLeft ? 0 : 2;
    return q(
      `The picture shows a graph with two straight pieces. The pieces end at x = ${num(c)}. The left piece ends with ${leftClosed ? "a closed" : "an open"} circle. The right piece starts with ${leftClosed ? "an open" : "a closed"} circle. Both pieces continue outside the picture. Write a rule y = mx + b for each piece. ${FRACTION_NOTE}`,
      [
        ["Left piece: m", m1],
        ["Left piece: b", yL - m1 * c],
        ["Right piece: m", m2],
        ["Right piece: b", yR - m2 * c],
        pick(
          `Condition for the rule of the ${askLeft ? "left" : "right"} piece`,
          conditions(c)[side + (leftClosed === askLeft ? 1 : 0)],
          ...conditions(c),
        ),
      ],
      "Read two exact points on each piece and find the slope. Then put one point into y = mx + b to find b.",
      chart,
    );
  },
  (i) => {
    const h = at([6, -2, 3, 4, -5], i);
    const k = at([0, 5, -4, 2], i + 1);
    const m = at([1 / 2, 2, -1, 3, -1 / 2, 1, -2], i);
    const d = at([4, 2, 6], i);
    return q(
      `The graph of a function has the shape of the letter V${m < 0 ? ", but upside down" : ""}. It passes through ${point(h - d, k + m * d)} and ${point(h + d, k + m * d)}. The two rays meet at ${point(h, k)}. Write a piecewise rule: y = mx + b for x ≤ ${num(h)} and y = mx + b for x > ${num(h)}. ${FRACTION_NOTE}`,
      [
        [`Rule for x ≤ ${num(h)}: m`, -m],
        [`Rule for x ≤ ${num(h)}: b`, k + m * h],
        [`Rule for x > ${num(h)}: m`, m],
        [`Rule for x > ${num(h)}: b`, k - m * h],
      ],
      "Each ray has two known points. Find its slope. Then use one point to find b.",
    );
  },
  (i) => {
    const p = at([-2, 0, 1, -1, -3], i);
    const wide = at([2, 4, 3], i);
    const r = p + wide;
    const m = at([2, -1, 3, -2, 1, -3, 4], i);
    const v = at([1, 6, -4, 5], i);
    const w = v + m * wide;
    const left = v + at([3, -2, -5, 4], i);
    const right = w + at([-4, 5, 2], i);
    const inLeft = i % 4 < 2;
    const inRight = i % 2 === 0;
    const circle = (closed: boolean) => (closed ? "a closed" : "an open");
    return q(
      `A graph has three pieces. Piece 1 is a horizontal ray from ${circle(!inLeft)} circle at ${point(p, left)} to the left. Piece 2 is a segment from ${circle(inLeft)} circle at ${point(p, v)} to ${circle(inRight)} circle at ${point(r, w)}. Piece 3 is a horizontal ray from ${circle(!inRight)} circle at ${point(r, right)} to the right. Write a rule for each piece.`,
      [
        ["Constant output of piece 1", left],
        ["Piece 2, y = mx + b: m", m],
        ["Piece 2, y = mx + b: b", v - m * p],
        ["Constant output of piece 3", right],
        pick("Condition for piece 2", middle(p, r, inLeft, inRight), ...middles(p, r)),
      ],
      "A horizontal ray has the same output for each input. For piece 2, use its two end points. A closed circle includes the input.",
    );
  },
  (i) => {
    const [thing, unit] = at(
      [
        ["The volume of water in a tank", "liters"],
        ["The height of a drone", "meters"],
        ["The charge of a battery", "percent"],
      ],
      i,
    );
    const start = at([0, 10, 5, 20], i);
    const t1 = at([4, 5, 3, 6], i);
    const m1 = at([7, 6, 9, 5, 8], i);
    const t2 = t1 + at([5, 4, 6], i + 1);
    const m2 = at([3, -2, 2, -4, 4, -3, 1], i);
    const y1 = start + m1 * t1;
    const y2 = y1 + m2 * (t2 - t1);
    const x = t2 - at([1, 2], i);
    return q(
      `A graph shows a model. ${thing} is y ${unit} after x minutes. The graph is a segment from (0, ${start}) to (${t1}, ${y1}) and a segment from (${t1}, ${y1}) to (${t2}, ${y2}). Write a piecewise function f for this graph. Write each rule as y = mx + b.`,
      [
        [`Rule for 0 ≤ x ≤ ${t1}: m`, m1],
        [`Rule for 0 ≤ x ≤ ${t1}: b`, start],
        [`Rule for ${t1} < x ≤ ${t2}: m`, m2],
        [`Rule for ${t1} < x ≤ ${t2}: b`, y1 - m2 * t1],
        [`f(${x}), in ${unit}`, y1 + m2 * (x - t1)],
      ],
      "Find the slope of each segment from its two end points. The second line does not start at x = 0, so calculate its b.",
    );
  },
);

// ---------- 81: piecewise rules from tables ----------

const piecewiseFromTables = rotate(
  (i) => {
    const goods = at(["chocolate chips", "nuts", "coffee beans", "rice", "dried fruit"], i);
    const c = at([3, 5, 4, 6], i);
    const p1 = at([4, 6, 5, 8, 7], i);
    const p2 = at([1.5, 2, 2.5, 3, 3.5, 1.25, 4], i);
    const x = c + at([2, 5, 4], i);
    return q(
      `A store sells ${goods}. The price table has two rows. Row 1: up to ${c} pounds, ${money(p1)} per pound. Row 2: each pound over ${c} pounds, ${money(p2)} per pound. Row 2 applies only to the pounds after the first ${c}. Let f(x) be the cost in dollars of x pounds. Write each rule in the form mx + b.`,
      [
        [`Rule for 0 ≤ x ≤ ${c}: m`, p1],
        [`Rule for x > ${c}: m`, p2],
        [`Rule for x > ${c}: b`, p1 * c - p2 * c],
        [`Cost of ${x} pounds, in dollars`, p1 * c + p2 * (x - c)],
      ],
      `Find the cost of the first ${c} pounds. Then add the cost of the other pounds, which are x − ${c}.`,
    );
  },
  (i) => {
    const m1 = at([3, -2, 1, 4, -1], i);
    const m2 = at([-1, 2, 5, -3, 3, 1, -4], i);
    const b1 = at([2, 7, -3, 10], i);
    const turn = at([2, 3, 4], i);
    const far = m1 === m2 ? m2 + 1 : m2;
    const f = (x: number) => (x <= turn ? m1 * x + b1 : m1 * turn + b1 + far * (x - turn));
    const rows = [0, 1, 2, 3, 4, 5, 6].map((x) => `f(${x}) = ${num(f(x))}`);
    const b2 = m1 * turn + b1 - far * turn;
    return q(
      `The table of a function gives these values: ${rows.join(", ")}. The graph has two straight pieces. The two pieces meet at one point of the table, at x = c. Find c. Then write a rule y = mx + b for each piece.`,
      [
        ["Input c where the pieces meet", turn],
        ["Rule for x ≤ c: m", m1],
        ["Rule for x ≤ c: b", b1],
        ["Rule for x > c: m", far],
        ["Rule for x > c: b", b2],
      ],
      "Find the change in output for each increase of 1 in x. Look for the place where this change becomes different.",
    );
  },
  (i) => {
    const [what, unit, one] = at(
      [
        ["to ship a parcel", "kilograms", "kilogram"],
        ["to rent a boat", "hours", "hour"],
        ["for a taxi ride", "miles", "mile"],
      ],
      i,
    );
    const c = at([5, 2, 4, 3], i);
    const flat = at([8, 12, 9, 15, 11], i);
    const rate = at([2, 1.5, 3, 0.75, 2.5, 4], i);
    const x = c + at([4, 6, 2, 8], i + Math.floor(i / 4));
    return q(
      `A table gives the price ${what}. Row 1: up to ${c} ${unit}, a fixed price of ${money(flat)}. Row 2: more than ${c} ${unit}, ${money(flat)} plus ${money(rate)} for each ${one} over ${c}. Let f(x) be the price in dollars for x ${unit}. Write the piecewise function. Write the second rule in the form mx + b.`,
      [
        [`Constant output for 0 < x ≤ ${c}`, flat],
        [`Rule for x > ${c}: m`, rate],
        [`Rule for x > ${c}: b`, flat - rate * c],
        [`Price for ${x} ${unit}, in dollars`, flat + rate * (x - c)],
      ],
      `The extra price is for x − ${c} ${unit} only. Write the sum and simplify it.`,
    );
  },
  (i) => {
    const goods = at(["shirts", "mugs", "posters", "caps"], i);
    const last = at([10, 20, 12, 15, 25], i);
    const p1 = at([12, 9, 15, 8, 14, 11], i);
    const p2 = p1 - at([2, 1.5, 3], i);
    const fee = at([8, 10, 6, 12, 5, 9, 7], i);
    const n = last + at([5, 10, 8], i);
    return q(
      `A company prints ${goods}. The table has two rows. Row 1: 1 to ${last} ${goods}, ${money(p1)} each, delivery $${fee}. Row 2: more than ${last} ${goods}, ${money(p2)} each, delivery $0. The price in a row applies to all the ${goods} in the order. Let C(n) be the total cost in dollars of n ${goods}. Write each rule in the form mn + b.`,
      [
        [`Rule for 1 ≤ n ≤ ${last}: m`, p1],
        [`Rule for 1 ≤ n ≤ ${last}: b`, fee],
        [`Rule for n > ${last}: m`, p2],
        [`C(${last}), in dollars`, p1 * last + fee],
        [`C(${n}), in dollars`, p2 * n],
      ],
      "Select one row for the full order. The price of one item is the rate. The delivery price is a fixed amount.",
    );
  },
);

// ---------- 82: piecewise rules from words ----------

const WORD_PAIRS: { text: string; m: number; b: number }[] = [
  { text: "3 more than twice the input", m: 2, b: 3 },
  { text: "5 less than the input", m: 1, b: -5 },
  { text: "the difference of 8 and the input", m: -1, b: 8 },
  { text: "1 less than four times the input", m: 4, b: -1 },
  { text: "6 more than half the input", m: 0.5, b: 6 },
  { text: "the difference of 10 and three times the input", m: -3, b: 10 },
  { text: "7 more than the opposite of the input", m: -1, b: 7 },
];
const LIMITS = [
  { words: (c: string) => `less than ${c}`, first: 0, other: 3 },
  { words: (c: string) => `at most ${c}`, first: 1, other: 2 },
  { words: (c: string) => `greater than ${c}`, first: 2, other: 1 },
  { words: (c: string) => `at least ${c}`, first: 3, other: 0 },
];

const piecewiseFromWords = rotate(
  (i) => {
    const [plan, unit, one] = at(
      [
        ["phone plan", "minutes", "minute"],
        ["data plan", "gigabytes", "gigabyte"],
        ["printing plan", "pages", "page"],
      ],
      i,
    );
    const cents = plan !== "data plan";
    const c = cents ? at([50, 100, 80, 60], i) : at([5, 8, 10, 4], i);
    const r1 = cents ? at([0.1, 0.12, 0.25, 0.2, 0.15], i) : at([3, 4, 2.5, 5, 3.5], i);
    const r2 = cents ? at([0.05, 0.04, 0.08], Math.floor(i / 3)) : at([1, 2, 1.5, 0.5], i);
    const x = c + (cents ? at([30, 50, 25], Math.floor(i / 2)) : at([4, 6, 2], Math.floor(i / 3)));
    return q(
      `A ${plan} costs ${money(r1)} per ${one} for the first ${c} ${unit}. Each ${one} after that costs ${money(r2)}. Let f(x) be the cost in dollars of x ${unit}. Write the piecewise function. Write each rule in the form mx + b.`,
      [
        [`Rule for 0 ≤ x ≤ ${c}: m`, r1],
        [`Rule for x > ${c}: m`, r2],
        [`Rule for x > ${c}: b`, r1 * c - r2 * c],
        [`f(${x}), in dollars`, r1 * c + r2 * (x - c)],
      ],
      `Find the cost of the first ${c} ${unit}. Then write the cost of the other x − ${c} ${unit}.`,
    );
  },
  (i) => {
    const one = at(WORD_PAIRS, i);
    const two = at(WORD_PAIRS, i + 2 + (i % 3));
    const c = at([4, -2, 6, 0, -4], i);
    const limit = LIMITS[i % 4];
    const askOther = i % 8 >= 4;
    // The first rule includes the boundary for "at most" and "at least".
    const included = i % 2 === 1 ? one : two;
    return q(
      `When the input is ${limit.words(num(c))}, the output is ${one.text}. For all other inputs, the output is ${two.text}. Write a piecewise function f. Write each rule in the form mx + b. ${FRACTION_NOTE}`,
      [
        ["First rule: m", one.m],
        ["First rule: b", one.b],
        ["Second rule: m", two.m],
        pick(
          `Condition for the ${askOther ? "second" : "first"} rule`,
          conditions(c)[askOther ? limit.other : limit.first],
          ...conditions(c),
        ),
        [`f(${num(c)})`, included.m * c + included.b],
      ],
      "Change each sentence into an expression with x. Then decide which rule includes the boundary.",
    );
  },
  (i) => {
    const [place, unit, one] = at(
      [
        ["A garage charges", "hours", "hour"],
        ["A bike shop charges", "hours", "hour"],
        ["A bus card costs", "rides", "ride"],
        ["A tool shop charges", "days", "day"],
      ],
      i,
    );
    const rate = at([3, 4, 2.5, 5, 6], i);
    const most = at([8, 6, 10], i);
    const x = most - at([3, 2, 5], i + 1);
    return q(
      `${place} ${money(rate)} per ${one}, but never more than ${money(rate * most)}. Let f(x) be the price in dollars for x ${unit}. Write a piecewise function with two rules. The first rule is mx. The second rule is a constant. The rule changes at x = c.`,
      [
        ["Input c where the rule changes", most],
        ["Rule for 0 ≤ x ≤ c: m", rate],
        ["Constant output for x > c", rate * most],
        [`f(${x}) + f(${most + 3}), in dollars`, rate * x + rate * most],
      ],
      `Find the number of ${unit} when the price first reaches the limit.`,
    );
  },
  (i) => {
    const who = at(["Kelly", "Marco", "Dana", "Ravi", "Lina"], i);
    const c = at([8, 6, 7], i);
    const r1 = at([8, 10, 12, 9], i);
    const r2 = r1 + at([3.5, 4, 5, 2.5, 6], i);
    const bonus = at([0, 15, 20, 10], i + Math.floor(i / 4));
    const x = c + at([2, 3], i);
    return q(
      `${who} earns $${r1} per hour for the first ${c} hours in a day and ${money(r2)} per hour for each hour after that. ${bonus ? `${who} also gets $${bonus} for travel on each work day.` : "There is no other payment."} Let f(x) be the daily earnings in dollars for x hours, with x > 0. Write each rule in the form mx + b.`,
      [
        [`Rule for 0 < x ≤ ${c}: m`, r1],
        [`Rule for 0 < x ≤ ${c}: b`, bonus],
        [`Rule for x > ${c}: m`, r2],
        [`Rule for x > ${c}: b`, bonus + r1 * c - r2 * c],
        [`Earnings for ${x} hours, in dollars`, bonus + r1 * c + r2 * (x - c)],
      ],
      `Find the total earnings at x = ${c}. After that point, the higher rate applies to x − ${c} hours.`,
    );
  },
  (i) => {
    const start = at([10, 25, 5, 40], i);
    const up = at([6, 8, 5, 9, 7], i);
    const t1 = at([5, 4, 6], i);
    const wait = at([3, 2, 4, 5], i);
    const down = at([4, 3, 5], Math.floor(i / 3));
    const top = start + up * t1;
    const t2 = t1 + wait;
    return q(
      `A tank contains ${start} liters of water. A pump adds ${up} liters per minute for ${t1} minutes. Then the pump stops for ${wait} minutes. After that, ${down} liters per minute flow out until the tank is empty. Let V(x) be the volume in liters after x minutes. Write a piecewise function with three rules. Write the third rule in the form mx + b.`,
      [
        [`Rule for 0 ≤ x ≤ ${t1}: m`, up],
        [`Constant output for ${t1} < x ≤ ${t2}`, top],
        [`Rule for x > ${t2}: m`, -down],
        [`Rule for x > ${t2}: b`, top + down * t2],
        [`V(${t2 + 4}), in liters`, top - 4 * down],
      ],
      `Find the volume at x = ${t1}. For the last rule, the water flows out for x − ${t2} minutes.`,
    );
  },
);

// ---------- 83: step rules from graphs ----------

const floorRule = (w: number) => (w === 1 ? "a⌊x⌋ + k" : `a⌊x/${w}⌋ + k`);
const floorAt = (a: number, w: number, k: number, x: number) => a * Math.floor(x / w + 1e-9) + k;
const stepPiece = (p: number, r: number, y: number, left: boolean, right: boolean) =>
  `${left ? "a closed" : "an open"} circle at ${point(p, y)} to ${right ? "a closed" : "an open"} circle at ${point(r, y)}`;

const stepsFromGraphs = rotate(
  (i) => {
    const w = at([1, 2, 3, 2], i);
    const a = at([2, -3, 4, 1, -2, 3, -1], i);
    const k = at([3, 1, -2, 5, -4], i);
    const n = at([0, 1, -1], i);
    const ys = [a * n + k, a * (n + 1) + k];
    const x = at([5, 7, 4, 9], i) * w + (w === 1 ? 0.5 : 1);
    const points: Point[] = [
      [n * w, ys[0]],
      [n * w + w, ys[0]],
      [n * w + w, ys[1]],
      [n * w + 2 * w, ys[1]],
    ];
    const chart: Chart = {
      kind: "curve",
      points,
      split: 2,
      description: `Two horizontal steps: from ${point(...points[0])} to ${point(...points[1])}, and from ${point(...points[2])} to ${point(...points[3])}.`,
    };
    return q(
      `The picture shows two steps of a step function f. The same pattern continues on the two sides. The left end of each step is closed and the right end is open. Write the rule in the form f(x) = ${floorRule(w)}. ${FLOOR_NOTE}`,
      [
        ["a", a],
        ["k", k],
        [`f(${num(x)})`, floorAt(a, w, k, x)],
      ],
      "Find the change in height from one step to the next step. Then find the height of the step that starts at x = 0.",
      chart,
    );
  },
  (i) => {
    const a = at([1, -1, 3, 0.5, -2, 5, 2], i);
    const k = at([2, 7, -3, 4], i);
    const s = at([0, -1, -2, 1, 2], i);
    const y = (n: number) => a * n + k;
    const x = at([6.5, -3.5, 8.2, -4.4], i);
    const steps = [s, s + 1, s + 2].map(
      (n) => `y = ${frac(y(n))} for ${num(n)} ≤ x < ${num(n + 1)}`,
    );
    return q(
      `A graph has horizontal steps: ${steps.join(", ")}. Each left end is closed and each right end is open. The pattern continues on the two sides. Write the rule in the form f(x) = ${floorRule(1)}. ${FLOOR_NOTE} ${FRACTION_NOTE}`,
      [
        ["a", a],
        ["k", k],
        [`f(${num(x)})`, floorAt(a, 1, k, x)],
        [`f(${num(s + 5)})`, y(s + 5)],
      ],
      "Compare the heights of two steps that are next to each other. Then find the height for x = 0. Check your rule with one more step.",
    );
  },
  (i) => {
    const site = at(["gaming site", "music site", "video site", "storage site"], i);
    const p = at([5, 6, 4, 8, 7], i);
    const d = at([2.5, 3, 1.5], i);
    const [b1, b2, b3] = at(
      [
        [1, 2, 3],
        [2, 4, 7],
        [1, 3, 6],
        [3, 6, 12],
        [2, 5, 10],
      ],
      i + 2 * Math.floor(i / 5),
    );
    const right = i % 2 === 0;
    const ys = [p, p + d, p + 2 * d];
    const part = (from: number, to: number, y: number) =>
      `from ${right ? "an open" : "a closed"} circle at (${from}, ${num(y)}) to ${right ? "a closed" : "an open"} circle at (${to}, ${num(y)})`;
    const cond = (from: number, to: number) => middle(from, to, !right, right);
    return q(
      `A graph shows the monthly fee y, in dollars, of a ${site} for x hours of use. Step 1 goes ${part(0, b1, ys[0])}. Step 2 goes ${part(b1, b2, ys[1])}. Step 3 goes ${part(b2, b3, ys[2])}. Write the step function f with three rules.`,
      [
        [`Output of the rule for step 2, in dollars`, ys[1]],
        pick("Condition for step 2", cond(b1, b2), ...middles(b1, b2)),
        [`f(${b1}), in dollars`, right ? ys[0] : ys[1]],
        [`f(${b2}), in dollars`, right ? ys[1] : ys[2]],
        [`f(${num((b2 + b3) / 2)}), in dollars`, ys[2]],
      ],
      "The height of a step is the constant output of its rule. A closed circle includes the input and an open circle does not.",
    );
  },
  (i) => {
    const w = at([5, 10, 4, 20, 2], i);
    const a = at([-3, 4, 6, -5, 2, 7], i);
    const k = at([30, 12, 8, 45], i);
    const ys = [0, 1, 2].map((n) => a * n + k);
    const steps = ys.map((y, n) => stepPiece(n * w, n * w + w, y, true, false));
    const n = at([5, 4, 6], i);
    return q(
      `A graph for x ≥ 0 has horizontal steps. The first three steps go from ${steps.join(", then from ")}. The pattern continues to the right. Write the rule in the form f(x) = a⌊x/w⌋ + k. ${FLOOR_NOTE}`,
      [
        ["w", w],
        ["a", a],
        ["k", k],
        [`f(${n * w + 1})`, a * n + k],
      ],
      "The number w is the width of one step. The number a is the change in height between two steps.",
    );
  },
);

// ---------- 84: step rules from tables ----------

const stepsFromTables = rotate(
  (i) => {
    const first = at([16.2, 9.5, 12.4, 7.25, 14.8], i);
    const d = at([3.1, 2.25, 1.8, 2.75], i);
    const cost = (n: number) => first + d * (n - 1);
    const whole = at([2, 3, 1, 4], i + Math.floor(i / 4));
    const part = at([0.3, 0.6, 0.2], i);
    const n = at([4, 3, 5, 2], i);
    return q(
      `An express company rounds each part of a pound up to the next pound. The table gives the rates. ${[1, 2, 3, 4, 5].map((k) => `${k} lb: $${cost(k).toFixed(2)}`).join(", ")}. Write a step function for the cost C, in dollars, of p pounds. For the step with n − 1 < p ≤ n, write the output as an + b.`,
      [
        ["a", d],
        ["b", first - d],
        [`Cost of ${num(whole + part)} pounds, in dollars`, cost(whole + 1)],
        pick(
          `Condition for the output ${round(cost(n), 2).toFixed(2)}`,
          `${n - 1} < p ≤ ${n}`,
          `${n - 1} ≤ p < ${n}`,
          `${n} < p ≤ ${n + 1}`,
          `${n} ≤ p < ${n + 1}`,
        ),
      ],
      "Find the increase in cost from one row to the next. Then write the cost for n pounds. A weight between two rows uses the next row.",
    );
  },
  (i) => {
    const a = at([2, -3, 5, 1.5, -2, 4, -0.5], i);
    const k = at([3, 8, -1, 6, 10], i);
    const s = at([0, -1, 1], i);
    const f = (x: number) => floorAt(a, 1, k, x);
    const xs = [s, s + 0.4, s + 0.9, s + 1, s + 1.7, s + 2, s + 2.5];
    const x = at([5.8, -2.3, 7.5, -4.6], i);
    return q(
      `The table gives some values of a step function: ${xs.map((v) => `f(${num(v)}) = ${num(f(v))}`).join(", ")}. The output changes only when x is an integer. The same change occurs at each integer. Write the rule in the form f(x) = ${floorRule(1)}. ${FLOOR_NOTE}`,
      [
        ["a", a],
        ["k", k],
        [`f(${num(x)})`, f(x)],
      ],
      "Find the change in output from one integer to the next. Then find the output for x = 0.",
    );
  },
  (i) => {
    const place = at(["parking garage", "boat rental", "bike rental", "locker room"], i);
    const [b1, b2, b3] = at(
      [
        [1, 2, 5],
        [2, 4, 8],
        [1, 3, 6],
        [2, 5, 10],
        [1, 4, 9],
      ],
      i,
    );
    const p1 = at([3, 5, 4, 6], i);
    const p2 = p1 + at([2, 4, 3], i);
    const p3 = p2 + at([4, 5, 7], i + 1);
    const right = i % 2 === 0;
    const text = right
      ? `more than 0 and up to ${hours(b1)}, $${p1}; more than ${b1} and up to ${b2} hours, $${p2}; more than ${b2} and up to ${b3} hours, $${p3}`
      : `less than ${hours(b1)}, $${p1}; at least ${b1} but less than ${b2} hours, $${p2}; at least ${b2} but less than ${b3} hours, $${p3}`;
    return q(
      `The price table of a ${place} has three rows: ${text}. Let f(x) be the price in dollars for x hours, with x > 0. Write the step function.`,
      [
        pick(`Condition for the output ${p2}`, middle(b1, b2, !right, right), ...middles(b1, b2)),
        pick(`Condition for the output ${p3}`, middle(b2, b3, !right, right), ...middles(b2, b3)),
        [`f(${b1})`, right ? p1 : p2],
        [`f(${b2})`, right ? p2 : p3],
      ],
      "Each row gives one constant rule. The words in the row show if the boundary is included.",
    );
  },
  (i) => {
    const goods = at(["tomatoes", "apples", "beans", "grapes", "peppers"], i);
    const p = at([3.5, 2.5, 4.25, 1.75, 5.5, 2.4, 3.2], i);
    const bag = at([0, 0.5, 1, 0.25], i);
    const whole = at([2, 4, 3], i);
    const part = at([0.4, 0.1, 0.7, 0.5], i + 1);
    const cost = (n: number) => p * n + bag;
    const n = at([5, 3, 4], i + 1);
    return q(
      `A market sells ${goods}. The table gives the cost C for a weight of p pounds. ${[1, 2, 3, 4, 5].map((k) => `${k} lb: $${cost(k).toFixed(2)}`).join(", ")}. The market rounds each part of a pound up to the next pound. Write a step function for 0 < p ≤ 5. Use n for the rounded weight.`,
      [
        ["Rule for the cost, C = an + b: a", p],
        ["Rule for the cost, C = an + b: b", bag],
        [`Cost of ${num(whole + part)} pounds, in dollars`, cost(whole + 1)],
        [`Greatest weight with a cost of $${cost(n).toFixed(2)}, in pounds`, n],
      ],
      "Compare the cost in two rows that are next to each other. Then check if the cost for 1 pound contains an extra amount.",
    );
  },
);

// ---------- 85: step rules from words ----------

const stepsFromWords = rotate(
  (i) => {
    const [shop, one, unit] = at(
      [
        ["A repair shop", "hour", "hours"],
        ["A tutor", "hour", "hours"],
        ["A tool rental shop", "day", "days"],
      ],
      i,
    );
    const first = at([25, 40, 30, 55], i);
    const more = at([50, 15, 35, 20, 45], i);
    const full = at([2, 3, 4, 1], i + Math.floor(i / 4));
    const part = at([0.25, 0.5, 0.1], i);
    return q(
      `${shop} charges $${first} for a time of up to one ${one} and $${more} for each additional ${one}. Any part of ${one === "hour" ? "an hour" : "a day"} counts as a full ${one}. Let n be the number of ${unit} after you round up. For n − 1 < x ≤ n, the cost in dollars for x ${unit} is an + b. Write this step function.`,
      [
        ["a", more],
        ["b", first - more],
        [`Cost for ${num(full + part)} ${unit}, in dollars`, first + more * full],
        [
          `Cost for exactly ${full} ${full === 1 ? one : unit}, in dollars`,
          first + more * (full - 1),
        ],
      ],
      `Write the cost for n = 1, n = 2 and n = 3. The first ${one} has a different price.`,
    );
  },
  (i) => {
    const [text, unit, width] = at(
      [
        ["A club gives 5 points for each full 20 dollars that you spend", "dollars", 20],
        ["A reader gets 5 stars for each full 30 minutes of reading", "minutes", 30],
        ["A walker gets 5 coins for each full 2 miles", "miles", 2],
        ["A driver gets 5 tokens for each full 50 kilometers", "kilometers", 50],
      ] as const,
      i,
    );
    const a = at([5, 3, 8, 4, 6], i);
    const k = at([10, 25, 0], i);
    const n = at([4, 7, 3], i + 1);
    const x = width * n + width / 4;
    return q(
      `${text.replace("5", String(a))}. A part of this amount gives nothing. The starting total is ${k}. Let f(x) be the total for x ${unit}. Write the step function in the form f(x) = a⌊x/w⌋ + k. ${FLOOR_NOTE}`,
      [
        ["a", a],
        ["w", width],
        ["k", k],
        [`f(${num(x)})`, a * n + k],
      ],
      "The number w is the amount that gives one new reward. Decide what is added each time and what is there at the start.",
    );
  },
  (i) => {
    const [thing, start, unit, one] = at(
      [
        ["A tank contains", 60, "liters", "minute"],
        ["A game gives you", 90, "points", "minute"],
        ["A store has", 75, "bags of rice", "hour"],
        ["A theater has", 120, "free seats", "hour"],
      ] as const,
      i,
    );
    const total = start + at([0, 12, 30], i);
    const a = at([4, 6, 5, 3, 7], i);
    const n = at([6, 8, 5], i + 1);
    const part = at([0.5, 0.9, 0.2], i);
    return q(
      `${thing} ${total} ${unit} at the start. At the end of each full ${one}, the amount decreases by ${a}. It does not change at other times. Let f(x) be the amount after x ${one}s. Write the step function in the form f(x) = a⌊x⌋ + k. ${FLOOR_NOTE}`,
      [
        ["a", -a],
        ["k", total],
        [`f(${num(n + part)})`, total - a * n],
        [`f(${n + 2})`, total - a * (n + 2)],
      ],
      "The value of ⌊x⌋ is the number of full time periods. A decrease needs a negative number.",
    );
  },
  (i) => {
    const [shop, thing] = at(
      [
        ["A printer", "pages"],
        ["A photo shop", "photos"],
        ["A translator", "words"],
      ],
      i,
    );
    const size = at([10, 25, 100, 20], i);
    const price = at([2, 3, 5, 4, 6], i);
    const n = at([3, 2, 4], i + 1);
    const right = `${size * (n - 1) + 1} ≤ x ≤ ${size * n}`;
    const count = size * n + 1;
    const options = [
      right,
      `${size * (n - 1)} ≤ x ≤ ${size * n - 1}`,
      `${size * n + 1} ≤ x ≤ ${size * (n + 1)}`,
      `${size * n} ≤ x ≤ ${size * (n + 1) - 1}`,
    ];
    return q(
      `${shop} charges $${price} for each group of ${size} ${thing} that you start. For example, the price for 1 to ${size} ${thing} is $${price}. Let f(x) be the price in dollars for x ${thing}. The input is a whole number. Write the step function.`,
      [
        pick(`Condition for the output ${price * n}`, right, ...options),
        [`Output for ${size * 4 + 1} ≤ x ≤ ${size * 5}`, price * 5],
        [`f(${count})`, price * (n + 1)],
        [`f(${size * 6})`, price * 6],
      ],
      `Write the first and the last number of ${thing} in group 1, group 2 and group 3.`,
    );
  },
  (i) => {
    const [p1, p2, p3] = at(
      [
        [6, 10, 15],
        [4, 7, 12],
        [5, 9, 11],
        [8, 13, 20],
        [3, 8, 14],
      ],
      i,
    );
    const [b1, b2] = at(
      [
        [5, 12],
        [2, 6],
        [3, 10],
        [4, 9],
      ],
      i,
    );
    const right = i % 2 === 0;
    const text = right
      ? `A parcel of up to ${b1} kg costs $${p1}. A parcel of more than ${b1} kg and up to ${b2} kg costs $${p2}. A heavier parcel costs $${p3}`
      : `A parcel of less than ${b1} kg costs $${p1}. A parcel of at least ${b1} kg but less than ${b2} kg costs $${p2}. All other parcels cost $${p3}`;
    return q(
      `${text}. Let f(x) be the price in dollars for a mass of x kg, with x > 0. Write the step function with three rules.`,
      [
        pick(`Condition for the output ${p2}`, middle(b1, b2, !right, right), ...middles(b1, b2)),
        pick(
          `Condition for the output ${p3}`,
          right ? `x > ${b2}` : `x ≥ ${b2}`,
          ...conditions(b2),
        ),
        [`f(${b1})`, right ? p1 : p2],
        [`f(${b2}) + f(${b2 + 0.5})`, (right ? p2 : p3) + p3],
      ],
      "Change the words into inequality symbols. Read carefully if each boundary mass is included.",
    );
  },
);

// ---------- Absolute value functions ----------

const bars = (h: number, b = 1) => `|${times(b)}${plus(-h)}|`;
const absRule = (a: number, h: number, k: number, show = frac) => times(a, bars(h), show) + plus(k);
/** The same rule with the constant first, such as 5 − 2|x + 1|. */
const turnedRule = (a: number, h: number, k: number) =>
  `${frac(k)} ${a < 0 ? "−" : "+"} ${times(Math.abs(a), bars(h))}`;
const PARENT = "The parent function is f(x) = |x|.";
const sideways = (h: number) => `${units(Math.abs(h))} ${h > 0 ? "right" : "left"}`;
const upright = (k: number) => `${units(Math.abs(k))} ${k > 0 ? "up" : "down"}`;
const shiftWords = (h: number, k: number) => `${sideways(h)} and ${upright(k)}`;
const shiftChoice = (label: string, h: number, k: number) =>
  pick(label, shiftWords(h, k), shiftWords(-h, k), shiftWords(h, -k), shiftWords(-h, -k));
const REFLECTIONS = ["Across the x-axis", "Across the y-axis", "No reflection"];
const DILATIONS = [
  "Vertical stretch",
  "Vertical compression",
  "Horizontal stretch",
  "Horizontal compression",
  "No dilation",
];
const reflection = (a: number, label = "Reflection") =>
  pick(label, a < 0 ? REFLECTIONS[0] : REFLECTIONS[2], ...REFLECTIONS);
const vertical = (a: number) => {
  const size = Math.abs(a);
  return pick("Dilation", DILATIONS[size === 1 ? 4 : size > 1 ? 0 : 1], ...DILATIONS);
};
const horizontal = (b: number) => pick("Dilation", DILATIONS[b > 1 ? 3 : 2], ...DILATIONS);
const RIGHT_SHIFT = "Horizontal shift (right is positive, left is negative)";
const UP_SHIFT = "Vertical shift (up is positive, down is negative)";
const ORDER_NOTE = "First describe the dilation and the reflection. Then describe the shifts.";

// ---------- 86: combined transformations ----------

const combined = rotate(
  (i) => {
    const a = (i % 2 ? 1 : -1) * at([4, 1 / 2, 3, 2 / 3, 5, 1 / 4, 7, 3 / 2], i);
    const h = at([2, -5, 7, -1, 4], i);
    const k = at([3, -6, -2, 8, -4, 1, 9], i);
    return q(
      `${PARENT} Describe how the graph of g(x) = ${absRule(a, h, k)} is related to the parent graph. ${ORDER_NOTE} ${FRACTION_NOTE}`,
      [
        reflection(a),
        vertical(a),
        ["Factor of the vertical dilation (a positive number)", Math.abs(a)],
        [RIGHT_SHIFT, h],
        [UP_SHIFT, k],
      ],
      "Compare the rule with a|x − h| + k. Look at the sign and the size of a. Then find h and k.",
    );
  },
  (i) => {
    const a = (i % 2 ? -1 : 1) * at([2, 3, 1 / 2, 5, 4], i);
    const h = at([-1, 6, -3, 8, 5, -7], i);
    const k = at([5, 9, 4, 7, 2, 12, 10], i);
    const p = 2 * at([-2, 3, 1, -3], i);
    return q(
      `${PARENT} The new function is g(x) = ${turnedRule(a, h, k)}. ${ORDER_NOTE} The point ${point(p, Math.abs(p))} is on the parent graph. Find its new position after all the changes. ${FRACTION_NOTE}`,
      [
        reflection(a),
        shiftChoice("Shift", h, k),
        ["x-coordinate of the new point", p + h],
        ["y-coordinate of the new point", a * Math.abs(p) + k],
      ],
      "You can write the constant at the end of the rule. First change the height of the point with the dilation and the reflection. Then shift the point.",
    );
  },
  (i) => {
    const b = at([3, 1 / 2, 4, 1 / 5, 2, 1 / 3, 5, 1 / 4], i);
    const s = i % 2 ? 1 : -1;
    const flip = Math.floor(i / 2) % 2 ? s : -s;
    const k = at([2, -4, 6, -1, -7], i);
    const n = at([-2, 1, -1], i);
    const p = b > 1 ? n * b : n * 4;
    return q(
      `${PARENT} The new function is g(x) = ${times(flip, `|${times(b)}|`)}${plus(k)}. Describe the number that multiplies x as a horizontal dilation. ${ORDER_NOTE} The point ${point(p, Math.abs(p))} is on the parent graph. Find its new x-coordinate. ${FRACTION_NOTE}`,
      [
        reflection(flip),
        horizontal(b),
        ["Factor of the horizontal dilation (a positive number)", 1 / b],
        [UP_SHIFT, k],
        ["x-coordinate of the new point", p / b],
      ],
      "The number inside the bars changes the horizontal distances. The sign in front of the bars changes the direction of the V.",
    );
  },
  (i) => {
    const a = (i % 2 ? -1 : 1) * at([1, 1, 6, 1, 1, 1 / 3, 1], i);
    const h = at([7, -4, 3, -9, 5], i);
    const k = at([3, -5, 1, -8, 6, -2, 4], i);
    return q(
      `${PARENT} Describe how the graph of g(x) = ${absRule(a, h, k)} is related to the parent graph. The vertex of the parent graph is (0, 0). Find the new vertex.`,
      [
        reflection(a),
        vertical(a),
        ["x-coordinate of the new vertex", h],
        ["y-coordinate of the new vertex", k],
      ],
      "Check each part of the rule. A dilation occurs only if the size of the number in front of the bars is not 1.",
    );
  },
  (i) => {
    const a = at([2, 3, 4, 5, 1 / 2, 6], i);
    const h = at([3, -2, 5, -6, 1], i);
    const k = at([4, -3, 7, -5], i);
    const s = i % 2 ? 1 : -1;
    const p = 2 * at([1, 2, 3, -1], i);
    const words = `${a > 1 ? "vertical stretch" : "vertical compression"} by the factor ${frac(a)}`;
    const rules = [
      absRule(s * a, h, k),
      absRule(s * a, -h, k),
      absRule(-s * a, h, k),
      absRule(s / a, h, k),
    ];
    return q(
      `${PARENT} The graph of g has these changes from the parent graph, in this order: a ${words}, ${s < 0 ? "a reflection across the x-axis" : "no reflection"}, and a shift ${shiftWords(h, k)}. Select the rule that has this description. Then check it with the point ${point(p, Math.abs(p))} of the parent graph. ${FRACTION_NOTE}`,
      [
        pick("Rule for g", rules[0], ...rules.slice(1)),
        ["Height of this point after the dilation and the reflection step", s * a * Math.abs(p)],
        ["x-coordinate of the final point", p + h],
        ["y-coordinate of the final point", s * a * Math.abs(p) + k],
      ],
      "Describe each rule in the list: its reflection, its dilation and its shifts. Compare this with the given description.",
    );
  },
);

// ---------- 87: dilations ----------

const OUTSIDE = [3, 2 / 5, 1.3, 1 / 4, 6, 3 / 4, 5 / 2, 1 / 3, 1.8, 0.6, 7, 2 / 3, 4, 0.2, 3 / 2];
const INSIDE = [3, 1 / 6, 5, 2 / 3, 2, 1 / 4, 5 / 2, 3 / 5, 8, 1 / 2, 4, 3 / 4, 7, 2 / 5, 3 / 2];
const showSize = (x: number) => (Math.abs(x * 10 - Math.round(x * 10)) < 1e-9 ? num(x) : frac(x));
const fractionTop = (b: number) => {
  let bottom = 1;
  while (Math.abs(b * bottom - Math.round(b * bottom)) > 1e-9) bottom += 1;
  return Math.round(b * bottom);
};
const fractionBottom = (b: number) => Math.round(fractionTop(b) / b);

const absDilations = rotate(
  (i) => {
    const a = at(OUTSIDE, i);
    const p = fractionBottom(a) * at([-2, 3, -1, -4], i);
    return q(
      `${PARENT} Describe the dilation in g(x) = ${times(a, "|x|", i % 2 ? frac : showSize)}. The point ${point(p, Math.abs(p))} is on the parent graph. Find its new height when x stays the same. ${FRACTION_NOTE}`,
      [vertical(a), ["Factor of the dilation", a], ["Height of the new point", a * Math.abs(p)]],
      "The number is outside the bars, so it multiplies the outputs. Compare the number with 1.",
    );
  },
  (i) => {
    const b = at(INSIDE, i);
    const p = fractionTop(b) * at([2, -1, 3, -2], i);
    return q(
      `${PARENT} The new function is g(x) = |${times(b)}|. Describe the number that multiplies x as a horizontal dilation. The point ${point(p, Math.abs(p))} is on the parent graph. Find its new position when the height stays the same. ${FRACTION_NOTE}`,
      [
        horizontal(b),
        ["Factor of the horizontal dilation", 1 / b],
        ["x-coordinate of the new point", p / b],
      ],
      "The number is inside the bars, so it changes the horizontal distances. Find the x that makes the inside equal to the old x.",
    );
  },
  (i) => {
    const b = at([2, 4, 1 / 2, 3, 1 / 3, 5, 1 / 4, 3 / 2], i);
    const c = i % 3 === 0 ? b : at([3, 2, 4, 1 / 2, 6], i);
    const x = -12 * at([1, 2], i);
    const answer = b === c ? "They are equally wide" : b > c ? "The graph of g" : "The graph of r";
    return q(
      `Compare two dilations of f(x) = |x|: g(x) = |${times(b)}| and r(x) = ${times(c, "|x|")}. Each graph is a V with vertex (0, 0). ${FRACTION_NOTE}`,
      [
        ["Factor of the horizontal dilation for g", 1 / b],
        ["Factor of the vertical dilation for r", c],
        [`g(${num(x)})`, b * Math.abs(x)],
        pick("Narrower graph", answer, "The graph of g", "The graph of r", "They are equally wide"),
      ],
      "Calculate the outputs of the two functions for the same input. A narrower V has greater outputs.",
    );
  },
  (i) => {
    const inside = i % 2 === 0;
    const m = at([4, 1 / 5, 2, 1 / 2, 6, 1 / 3, 5, 3 / 4, 1.5, 0.4], i + Math.floor(i / 10));
    if (inside) {
      const y = fractionTop(m) * at([2, 3, 4], i);
      return q(
        `${PARENT} The new function is g(x) = |${times(m)}|. Describe the number as a horizontal dilation. The parent points ${point(-y, y)} and ${point(y, y)} move, and their height stays the same. Find the two new x-coordinates. ${FRACTION_NOTE}`,
        [
          horizontal(m),
          ["Factor of this dilation", 1 / m],
          ["Negative x-coordinate", -y / m],
          ["Positive x-coordinate", y / m],
        ],
        "The number is inside the bars, so it changes the horizontal distances. The two new points have opposite x-coordinates.",
      );
    }
    const near = -fractionBottom(m) * at([2, 3, 4], i);
    const far = fractionBottom(m) * at([5, 1, 6], i);
    return q(
      `${PARENT} The new function is g(x) = ${times(m, "|x|")}. Describe the number as a vertical dilation. The parent points ${point(near, -near)} and ${point(far, far)} move, and their x-coordinates stay the same. Find the two new heights. ${FRACTION_NOTE}`,
      [
        vertical(m),
        ["Factor of this dilation", m],
        [`New height at x = ${num(near)}`, -near * m],
        [`New height at x = ${num(far)}`, far * m],
      ],
      "The number is outside the bars, so it multiplies the outputs. Compare the number with 1.",
    );
  },
);

// ---------- 88: reflections ----------

const TURNED = "It is the reflection of this graph across the x-axis";
const SAME = "It is the same graph";
const MOVED = "It is this graph after a shift";
const absReflections = rotate(
  (i) => {
    const c = at([3, 1 / 2, 2, 1, 5, 3 / 4, 4], i);
    const kind = i % 3;
    const rule = [times(-c, "|x|"), `|${times(-c)}|`, times(c, "|x|")][kind];
    const a = kind === 0 ? -c : c;
    const p = 4 * at([-1, 2, -3, 1], i);
    const r = 4 * at([3, -2, 4, -5, 1], i);
    return q(
      `${PARENT} The new function is g(x) = ${rule}. Look for a negative sign in the rule. Which reflection does it show? Then find two outputs of g. ${FRACTION_NOTE}`,
      [
        pick("Reflection", REFLECTIONS[kind], ...REFLECTIONS),
        [`g(${num(p)})`, a * Math.abs(p)],
        [`g(${num(p === r ? 5 * r : r)})`, a * Math.abs(p === r ? 5 * r : r)],
      ],
      "A negative sign outside the bars changes the outputs. A negative sign inside the bars changes the inputs.",
    );
  },
  (i) => {
    const b = at([1, 2, 5, 1 / 2, 3, 4, 3 / 2], i);
    const kind = i % 3;
    const s = kind === 1 ? -1 : 1;
    const k = kind === 2 ? at([3, -4, 6, -2], i) : 0;
    const x = 2 * at([3, -4, 5, -1], i);
    const output = s * b * Math.abs(x) + k;
    return q(
      `Compare g(x) = ${times(s, `|${times(-b)}|`)}${plus(k)} with y = |${times(b)}|. The negative sign inside the bars changes each input to its opposite. ${FRACTION_NOTE}`,
      [
        [`g(${num(x)})`, output],
        [`g(${num(-x)})`, output],
        pick(
          "Compare the graph of g with this graph",
          [SAME, TURNED, MOVED][kind],
          TURNED,
          SAME,
          MOVED,
        ),
      ],
      "Calculate the two outputs. Then calculate the outputs of the other function for the same inputs.",
    );
  },
  (i) => {
    const h = at([3, -2, 5, -6, 4], i);
    const kind = i % 3;
    const x = h + at([4, -5, 7, -3], i);
    const y = Math.abs(x - h);
    const rule = [`−|x${plus(-h)}|`, `|−x${plus(-h)}|`, `−|−x${plus(-h)}|`][kind];
    return q(
      `The graph of r(x) = |x${plus(-h)}| contains the point ${point(x, y)}. The new function is g(x) = ${rule}. Find the reflection that changes the graph of r into the graph of g. Then find the new position of the point.`,
      [
        pick(
          "Change from r to g",
          ["Reflection across the x-axis", "Reflection across the y-axis", "Both reflections"][
            kind
          ],
          "Reflection across the x-axis",
          "Reflection across the y-axis",
          "Both reflections",
        ),
        ["x-coordinate of the new point", kind === 0 ? x : -x],
        ["y-coordinate of the new point", kind === 1 ? y : -y],
      ],
      "A negative sign outside the bars changes the outputs. A negative sign in front of x changes the inputs.",
    );
  },
  (i) => {
    const c = at([4, 2, 6, 3, 5], i);
    const x = at([-2, 3, -4, 1], i);
    const rules: [string, number, number][] = [
      [`−${c}|x|`, 0, -c],
      [`|−${c}x|`, 1, c],
      [`${c}|x|`, 2, c],
    ];
    const order = [0, 1, 2].map((k) => rules[(k * (i % 2 ? 2 : 1) + i) % 3]);
    const words = [
      "A reflection across the x-axis",
      "A reflection that does not change the graph",
      "No negative sign, so no reflection",
    ];
    return q(
      `Three functions are g(x) = ${order[0][0]}, p(x) = ${order[1][0]} and r(x) = ${order[2][0]}. Describe the reflection in the rule of g and in the rule of p. The parent graph is y = |x|.`,
      [
        pick("Reflection in g", words[order[0][1]], ...words),
        pick("Reflection in p", words[order[1][1]], ...words),
        [`g(${num(x)}) + p(${num(x)}) + r(${num(x)})`, c * Math.abs(x)],
      ],
      "Find the place of each negative sign. The parent graph is the same on the two sides of the y-axis.",
    );
  },
);

// ---------- 89: describe and graph ----------

/** a, h, k with whole x-intercepts h ± d, because k = −a·d. */
const crossing = (i: number) => {
  const a = at([-2, 3, -1, 2, -4, 1], i);
  const d = at([3, 2, 5, 4, 1], i);
  const h = at([2, -3, 1, -5, 4, 6, -1], i);
  return { a, d, h, k: -a * d };
};
const ranges = (h: number, k: number) => [
  `y ≥ ${frac(k)}`,
  `y ≤ ${frac(k)}`,
  `y ≥ ${frac(h)}`,
  `y ≤ ${frac(h)}`,
  "All real numbers",
];
const range = (a: number, h: number, k: number) =>
  pick("Range", ranges(h, k)[a > 0 ? 0 : 1], ...ranges(h, k));

const describeAndGraph = rotate(
  (i) => {
    const { a, d, h, k } = crossing(i);
    return q(
      `Describe how the graph of f(x) = ${absRule(a, h, k)} is related to the graph of y = |x|. Then graph f and find its x-intercepts.`,
      [
        reflection(a),
        [RIGHT_SHIFT, h],
        [UP_SHIFT, k],
        ["Smaller x-intercept", h - d],
        ["Larger x-intercept", h + d],
      ],
      "The shifts give the vertex. From the vertex, the height changes by the same amount for each unit to the left or right.",
    );
  },
  (i) => {
    const a = (i % 2 ? 1 : -1) * at([3 / 4, 1 / 2, 5 / 2, 2 / 3, 1 / 4], i);
    const h = at([8, -4, 1, -6, 3, 5, -2], i);
    const k = at([1, -2, 6, -5], i);
    const x = h + fractionBottom(a) * at([1, -2, 2], i);
    return q(
      `Describe how the graph of f(x) = ${absRule(a, h, k)} is related to the graph of y = |x|. Then graph f. Plot the vertex and the point at x = ${num(x)}. ${FRACTION_NOTE}`,
      [
        vertical(a),
        ["Factor of the vertical dilation (a positive number)", Math.abs(a)],
        shiftChoice("Shift", h, k),
        [`Height of the graph at x = ${num(x)}`, a * Math.abs(x - h) + k],
        range(a, h, k),
      ],
      "Compare the rule with a|x − h| + k. The size of a gives the dilation. Put the input into the rule to find the second point.",
    );
  },
  (i) => {
    const a = at([2, -1, -3, 1, 4, -2], i);
    const h = at([1, -2, 3, 0, -1], i);
    const k = at([-4, 5, 2, -1], i);
    const xs = [h - 2, h, h + 1];
    return q(
      `Graph f(x) = ${absRule(a, h, k)}. Find the heights at x = ${xs.map(num).join(", ")}. The picture shows the points that you enter. Then compare the graph with y = |x|.`,
      [
        ...xs.map((x): Field => [`Height at x = ${num(x)}`, a * Math.abs(x - h) + k]),
        reflection(a),
        vertical(a),
      ],
      "Do the subtraction or addition inside the bars first. Then use the number in front of the bars.",
      graphInputs(xs, [0, 0, 0], "The points that you enter, with the inputs of the question."),
    );
  },
  (i) => {
    const b = at([3, 1 / 2, 2, 1 / 3, 4, 1 / 4], i);
    const d = at([2, 4, 1, 3, 5], i) * (b < 1 ? 1 / b : 1);
    const s = i % 4 < 2 ? 1 : -1;
    const k = -s * b * d;
    return q(
      `Describe how the graph of f(x) = ${times(s, `|${times(b)}|`)}${plus(k)} is related to the graph of y = |x|. Describe the number that multiplies x as a horizontal dilation. Then graph f. ${FRACTION_NOTE}`,
      [
        horizontal(b),
        ["Factor of the horizontal dilation (a positive number)", 1 / b],
        [UP_SHIFT, k],
        ["Positive x-intercept", d],
        range(s, 0, k),
      ],
      "The number inside the bars changes horizontal distances. For the x-intercepts, find the inputs with height 0.",
    );
  },
  (i) => {
    const a = at([-1, 2, -2, 1, 3, -3], i);
    const h = at([4, -1, -6, 2, 5], i);
    const sign = [1, -1, 0][i % 3];
    const k = sign * at([3, 6, 4, 9], i);
    const count = k === 0 ? 1 : a * k < 0 ? 2 : 0;
    return q(
      `Describe how the graph of f(x) = ${absRule(a, h, k)} is related to the graph of y = |x|. Graph f. Count the points where the graph meets the x-axis.`,
      [
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
        reflection(a),
        ["Number of x-intercepts", count],
        range(a, h, k),
      ],
      "Find the vertex and the direction of the rays. Decide if the rays go toward the x-axis or away from it.",
    );
  },
);

// ---------- 90: translations ----------

const MOVES = ["Up", "Down", "Left", "Right"];
const absTranslations = rotate(
  (i) => {
    const h = (i % 2 ? 1 : -1) * at([6, 3, 9, 4, 1, 7, 12], i);
    const x = h + at([-3, 5, 2, -4], i);
    return q(
      `${PARENT} How does the graph move to become the graph of g(x) = ${bars(h)}?`,
      [
        pick("Direction of the move", h > 0 ? "Right" : "Left", ...MOVES),
        ["Number of units", Math.abs(h)],
        ["x-coordinate of the new vertex", h],
        [`g(${num(x)})`, Math.abs(x - h)],
      ],
      "The number is inside the bars. Find the x that makes the inside equal to 0.",
    );
  },
  (i) => {
    const k = (i % 2 ? 1 : -1) * at([5, 8, 2, 11, 7, 1 / 2, 4], i);
    const p = at([-6, 3, -2, 9], i);
    return q(
      `${PARENT} How does the graph move to become the graph of g(x) = |x|${plus(k)}? The point ${point(p, Math.abs(p))} is on the parent graph. Find its new position. ${FRACTION_NOTE}`,
      [
        pick("Direction of the move", k > 0 ? "Up" : "Down", ...MOVES),
        ["Number of units", Math.abs(k)],
        ["x-coordinate of the new point", p],
        ["y-coordinate of the new point", Math.abs(p) + k],
      ],
      "The number is outside the bars. It changes each output by the same amount.",
    );
  },
  (i) => {
    const h = at([-1, 2, -7, 5, 10], i);
    const k = at([-3, 7, 4, -6], i);
    return q(
      `Describe the translation in g(x) = ${absRule(1, h, k)} as it relates to the graph of the parent function f(x) = |x|. Then find the output of g for x = 0.`,
      [
        shiftChoice("Translation", h, k),
        ["x-coordinate of the new vertex", h],
        ["y-coordinate of the new vertex", k],
        ["g(0)", Math.abs(h) + k],
      ],
      "Rewrite the inside as x − h. The number h gives the horizontal move. The number outside the bars gives the vertical move.",
    );
  },
  (i) => {
    const h = at([4, -8, 3, -2, 6, -5, 9], i);
    const k = at([6, 2, 9, 5, 3], i);
    const p = at([-3, 5, -1, 4], i);
    return q(
      `${PARENT} The new function is g(x) = ${turnedRule(1, h, k)}. The point ${point(p, Math.abs(p))} is on the parent graph. Describe the translation as two signed numbers. Then find the new position of the point.`,
      [
        [RIGHT_SHIFT, h],
        [UP_SHIFT, k],
        ["x-coordinate of the new point", p + h],
        ["y-coordinate of the new point", Math.abs(p) + k],
      ],
      "You can write the constant at the end of the rule. Then find the number that makes the inside of the bars equal to 0.",
    );
  },
  (i) => {
    const h = at([-4, 7, -9, 3, 5], i);
    const k = at([-2, 4, -8, 10, -5, 1], i);
    const p = at([3, -6, 2, -5], i);
    return q(
      `The graph of g(x) = ${absRule(1, h, k)} is a translation of the graph of f(x) = |x|. The point ${point(p + h, Math.abs(p) + k)} is on the graph of g. Describe the translation from f to g. Then find the point on the graph of f that moved to this position.`,
      [
        shiftChoice("Translation from f to g", h, k),
        ["x-coordinate of the point on f", p],
        ["y-coordinate of the point on f", Math.abs(p)],
      ],
      "Find the translation from the rule. Then move the given point in the opposite directions.",
    );
  },
);

// ---------- 91: graphs ----------

const absGraphs = rotate(
  (i) => {
    const a = at([1, -2, 3, -1, 2, -3], i);
    const h = at([-2, 1, 3, 0, 2], i);
    const k = at([3, 2, -4, 5], i);
    const from = h - at([1, 2, 3, 0], i);
    const xs = [0, 1, 2, 3].map((d) => from + d);
    return q(
      `Graph f(x) = ${absRule(a, h, k)}. Find the four heights. The picture shows the points that you enter. Then find the vertex.`,
      [
        ...xs.map((x): Field => [`Height at x = ${num(x)}`, a * Math.abs(x - h) + k]),
        ["x-coordinate of the vertex", h],
      ],
      "Do the operation inside the bars. Find the absolute value. Then multiply and add. The vertex is the point where the graph changes direction.",
      graphInputs(xs, [0, 0, 0, 0], "The points that you enter, with the inputs of the question."),
    );
  },
  (i) => {
    const a = (i % 2 ? 1 : -1) * at([2, 4, 1 / 2, 1, 3], i);
    const h = at([3, -2, 5, -4], i);
    const k = at([2, -3, 6, -1, 4, -5, 7], i);
    const d = 2 * at([1, 2, 3], i);
    return q(
      `Graph f(x) = ${absRule(a, h, k)}. Plot the vertex. Then plot one point on the right side at x = ${num(h + d)} and one point on the left side at x = ${num(h - 2)}. ${FRACTION_NOTE}`,
      [
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
        [`Height at x = ${num(h + d)}`, a * d + k],
        [`Height at x = ${num(h - 2)}`, a * 2 + k],
        pick(
          "The vertex is",
          a > 0 ? "The lowest point of the graph" : "The highest point of the graph",
          "The lowest point of the graph",
          "The highest point of the graph",
          "Not the lowest or the highest point",
        ),
      ],
      "The vertex is at the input that makes the inside of the bars equal to 0. Put each other input into the rule.",
    );
  },
  (i) => {
    const b = at([2, 3, 4], i);
    const h = at([3, -1, 2, -4, 1], i);
    const s = at([1, -1, 2, -2], i);
    const k = at([1, 4, -2, -5, 6], i + 1);
    const x = h + at([2, -3, 1, -2], i);
    return q(
      `Graph f(x) = ${times(s, `|${b}(x${plus(-h)})|`)}${plus(k)}. Find the vertex and two more points.`,
      [
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
        [`Height at x = ${num(x)}`, s * b * Math.abs(x - h) + k],
        [`Height at x = ${num(h + 5)}`, s * b * 5 + k],
      ],
      "To find the vertex, find the x that makes the expression inside the bars equal to 0.",
    );
  },
  (i) => {
    const a = at([2, -1 / 2, 3, -4, 3 / 2, -2, 5], i);
    const h = at([1, -3, 4, -5, 2], i);
    const k = at([-6, 8, 0, 3], i);
    const d = 2 * at([2, 1, 3], i);
    return q(
      `The graph of f(x) = ${absRule(a, h, k)} has two rays that start at the vertex. It contains a point at x = ${num(h - d)}. Find the height of this point. Then find the other point with the same height and the slope of each ray. ${FRACTION_NOTE}`,
      [
        [`Height at x = ${num(h - d)}`, a * d + k],
        ["x-coordinate of the other point with this height", h + d],
        ["Slope of the left ray", -a],
        ["Slope of the right ray", a],
      ],
      "The left side is a mirror image of the right side. For the slopes, calculate the heights at two inputs on the same side of the vertex.",
    );
  },
  (i) => {
    const [who, place] = at(
      [
        ["A cyclist", "bridge"],
        ["A bus", "station"],
        ["A scooter", "tree"],
        ["A boat", "lighthouse"],
      ],
      i,
    );
    const a = at([6, 5, 8, 4, 9], i);
    const h = at([9, 12, 7], i);
    const t = h + at([3, 5, 2, 6], i + Math.floor(i / 4));
    return q(
      `${who} moves toward a ${place} at a constant speed, passes it and continues. The function d(t) = ${times(a, `|t − ${h}|`)} gives the distance to the ${place}, in meters, after t seconds. Graph the model for t ≥ 0.`,
      [
        ["Height of the graph at t = 0, in meters", a * h],
        ["t-coordinate of the vertex, in seconds", h],
        ["Height of the vertex, in meters", 0],
        [`Height of the graph at t = ${t}, in meters`, a * (t - h)],
      ],
      "Put t = 0 into the rule. At the vertex, the expression inside the bars is equal to 0.",
    );
  },
);

// ---------- 92: domain and range ----------

const absDomainRange = rotate(
  (i) => {
    const a = (i % 2 ? 1 : -1) * at([2, 4, 1 / 2, 1, 3], i);
    const h = at([3, -2, 5, -6], i);
    const k = at([2, -3, 7, -1, 4, -8, 6], i);
    return q(
      `Graph f(x) = ${absRule(a, h, k)}. There is no limit for x. State the domain and range.`,
      [
        pick(
          "Domain",
          "All real numbers",
          `All real numbers except ${num(h)}`,
          `x ≥ ${num(h)}`,
          `x ≤ ${num(h)}`,
        ),
        ["Output at the vertex", k],
        range(a, h, k),
      ],
      "Find the vertex. Then look at the sign of the number in front of the bars. It shows the direction of the rays.",
    );
  },
  (i) => {
    const a = at([1, 2, 3], i);
    const h = at([1, -2, 4, 0], i);
    const k = at([-3, 2, 5, -6, 0], i);
    const [l, r] = at(
      [
        [2, 5],
        [4, 1],
        [3, 6],
      ],
      i + Math.floor(i / 3),
    );
    const [p, s] = [h - l, h + r];
    const closed = i % 2 === 0;
    const most = a * Math.max(l, r) + k;
    const cond = `${num(p)} ${closed ? "≤" : "<"} x ${closed ? "≤" : "<"} ${num(s)}`;
    const out = (low: number, high: number, end: string, start = "≤") =>
      `${num(low)} ${start} y ${end} ${num(high)}`;
    return q(
      `Graph f(x) = ${absRule(a, h, k)} only for ${cond}. State the range of this part of the graph.`,
      [
        ["Least output", k],
        [`Height of the ${closed ? "" : "open "}end point at x = ${num(p)}`, a * l + k],
        [`Height of the ${closed ? "" : "open "}end point at x = ${num(s)}`, a * r + k],
        pick(
          "Range",
          out(k, most, closed ? "≤" : "<"),
          out(k, most, closed ? "<" : "≤"),
          out(a * Math.min(l, r) + k, most, closed ? "≤" : "<"),
          out(p, s, "≤"),
        ),
      ],
      "Check if the vertex is in the given part. Compare the height of the vertex with the heights at the two ends.",
    );
  },
  (i) => {
    const a = -at([2, 1, 3, 4], i);
    const h = at([2, -1, 3, -4, 0], i);
    const k = at([6, 9, 1, 4, -2, 8, 3], i);
    const right = i % 2 === 0;
    const inside = i % 4 < 2;
    const c = h + (right === inside ? -1 : 1) * at([2, 3, 1], i);
    const top = inside ? k : a * Math.abs(c - h) + k;
    const cond = `x ${right ? "≥" : "≤"} ${num(c)}`;
    return q(
      `Graph f(x) = ${absRule(a, h, k)} only for ${cond}. State the domain and range of this part of the graph.`,
      [
        pick(
          "Domain",
          cond,
          "All real numbers",
          ...conditions(c).filter((s) => s.includes(right ? "≤" : "≥")),
          `x ${right ? "≥" : "≤"} ${num(h)}`,
        ),
        ["Height of the graph at the end point", a * Math.abs(c - h) + k],
        pick(
          "Range",
          `y ≤ ${num(top)}`,
          `y ≤ ${num(inside ? a * Math.abs(c - h) + k : k)}`,
          `y ≥ ${num(top)}`,
          "All real numbers",
        ),
      ],
      "Find the vertex first. Decide if its x-coordinate is in the given part. Then find the greatest output that the graph reaches.",
    );
  },
  (i) => {
    const [who, place] = at(
      [
        ["A cyclist", "bridge"],
        ["A bus", "station"],
        ["A skater", "gate"],
      ],
      i,
    );
    const a = at([6, 5, 4, 3], i);
    const h = at([8, 5, 10, 7, 6], i);
    const end = h + at([4, 9, 3, 12], i);
    const top = a * Math.max(h, end - h);
    return q(
      `${who} moves toward a ${place}, passes it and continues. The distance to the ${place} is d(t) = ${times(a, `|t − ${h}|`)} meters after t seconds. The trip starts at t = 0 and ends at t = ${end}. State the domain and range of this model.`,
      [
        pick(
          "Domain",
          `0 ≤ t ≤ ${end}`,
          "All real numbers",
          `t ≥ ${h}`,
          `${h} ≤ t ≤ ${end}`,
          `0 ≤ t ≤ ${top}`,
        ),
        ["Least distance, in meters", 0],
        ["Greatest distance, in meters", top],
      ],
      "The domain contains the times of the trip. Calculate the distance at the start, at the vertex and at the end.",
    );
  },
  (i) => {
    const up = i % 2 === 0;
    const h = at([4, -3, 0, 6, -5], i);
    const k = at([-2, 5, 3, -7], i);
    const m = at([2, 1, 3, 1 / 2, 5], i + Math.floor(i / 5));
    const value = k + (up ? -1 : 1) * at([4, 1, 3], i);
    const other = k + (up ? 1 : -1) * 2 * at([1, 2, 3], i);
    const counts: [y: number, inputs: number][] = [
      [value, 0],
      [k, 1],
      [other, 2],
    ];
    const orders = [
      [0, 1, 2],
      [2, 0, 1],
      [1, 2, 0],
      [2, 1, 0],
      [0, 2, 1],
      [1, 0, 2],
    ];
    const turn = at(orders, i).map((n) => counts[n]);
    return q(
      `The graph of an absolute value function has the vertex ${point(h, k)}. The slopes of its rays are ${frac(up ? -m : m)} on the left and ${frac(up ? m : -m)} on the right. The rays have no end. Find the range. Then decide how many inputs give each output.`,
      [
        range(up ? 1 : -1, h, k),
        ...turn.map(([y, n]): Field => [`Number of inputs with output ${num(y)}`, n]),
      ],
      "Make a sketch from the vertex and the slopes. Draw a horizontal line at each output.",
    );
  },
);

// ---------- 93: absolute value models ----------

const MEANINGS = [
  "The least distance",
  "The greatest height",
  "The least error",
  "The least travel time",
];
const meaning = (k: number) => pick("The vertex shows", MEANINGS[k], ...MEANINGS);

const absModels = rotate(
  (i) => {
    const h = -at([20, 12, 15, 8, 30], i);
    const a = at([1 / 10, 1 / 4, 1 / 5, 1 / 2, 1 / 3, 1 / 6], i);
    const x = at([10, 20, 30], i) - (i % 2) * 40;
    const floors = `${frac(-a * h)}`;
    return q(
      `A graph shows the distance y of an escalator step from the second floor, in meters, x seconds after a clock starts. A negative x is a time before the clock starts. The graph is a V with vertex ${point(h, 0)}. It passes through (0, ${floors}). Write a model y = a|x − h|. ${FRACTION_NOTE}`,
      [
        ["a", a],
        ["h", h],
        [`Distance at x = ${num(x)}, in meters`, a * Math.abs(x - h)],
        meaning(0),
      ],
      "Read h from the vertex. Then put the other point into the model and solve for a.",
    );
  },
  (i) => {
    const [thing, unit] = at(
      [
        ["A bag of rice", "grams"],
        ["A steel rod", "millimeters"],
        ["A bottle of juice", "milliliters"],
        ["A box of cereal", "grams"],
      ],
      i,
    );
    const target = at([75, 120, 500, 340, 250], i);
    const limit = at([4, 2.5, 6, 3, 1.5, 5, 8], i);
    const x = target - at([7, 9, 12], i);
    return q(
      `${thing} must measure ${target} ${unit}. A machine accepts an error of at most ${num(limit)} ${unit}. The error is the positive difference between the measure x and ${target}. Write the error as E(x) = |x − h|. Then use the model.`,
      [
        ["h", target],
        [`Error for x = ${x}, in ${unit}`, target - x],
        [`Least measure that is accepted, in ${unit}`, target - limit],
        [`Greatest measure that is accepted, in ${unit}`, target + limit],
        meaning(2),
      ],
      "The error is a distance on the number line. Find the two measures at the greatest accepted distance from the target.",
    );
  },
  (i) => {
    const who = at(["Garvey", "Nora", "Theo", "Aisha"], i);
    const h = at([200, 150, 320, 180, 260], i);
    const v = at([50, 60, 40], i);
    const t = at([2, 1.5, 3, 0.5], i);
    const x = h - v * at([1, 2, 0.5], i + Math.floor(i / 3));
    return q(
      `${who} is at mile marker ${h} on a straight road. A car at mile marker x travels toward ${who} at ${v} miles per hour. Write T(x) = a|x − h|, the time in hours to reach ${who}. Then use the model. ${FRACTION_NOTE}`,
      [
        ["a", 1 / v],
        ["h", h],
        [`T(${num(x)}), in hours`, (h - x) / v],
        [`Greater mile marker with a time of ${num(t)} hours`, h + v * t],
        meaning(3),
      ],
      "The distance is the positive difference of the two mile markers. Divide the distance by the speed to get the time.",
    );
  },
  (i) => {
    const [who, place] = at(
      [
        ["A cyclist", "bridge"],
        ["A bus", "station"],
        ["A scooter", "gate"],
      ],
      i,
    );
    const v = at([6, 12, 4, 8, 5], i);
    const h = at([9, 15, 12, 20], i);
    const d = at([4, 6, 3, 5, 7], i + 1);
    return q(
      `${who} is ${v * h} meters from a ${place} at t = 0. It moves toward the ${place} at ${v} meters per second, passes it and continues at the same speed. Write the distance to the ${place}, in meters, as d(t) = a|t − h|, with t in seconds.`,
      [
        ["a", v],
        ["h", h],
        [`Earlier time when the distance is ${v * d} meters, in seconds`, h - d],
        [`Later time when the distance is ${v * d} meters, in seconds`, h + d],
      ],
      `Find the time when the distance is 0. Then solve the equation for a distance of ${v * d} meters. It has two cases.`,
    );
  },
  (i) => {
    const h = at([8, 6, 10, 12], i);
    const rate = at([3 / 4, 1 / 2, 3 / 2, 1, 2], i);
    const wall = at([3, 4, 2.5], i);
    const top = wall + rate * h;
    const x = h + h / 2;
    return q(
      `The front of a roof has the shape of an upside-down V. The wall on the left is at x = 0, where the roof is ${num(wall)} feet high. The highest point is at ${`(${h}, ${num(top)})`}. The roof has the same shape on the two sides. All distances are in feet. Write the height as y = a|x − ${h}| + k. ${FRACTION_NOTE}`,
      [
        ["a", -rate],
        ["k", top],
        [`Height of the roof at x = ${num(x)}, in feet`, top - rate * (x - h)],
        ["Greater x where the roof is at the height of the left wall", 2 * h],
        meaning(1),
      ],
      "The highest point gives k. Put the point at the left wall into the model to find a. Check the sign of a.",
    );
  },
);

// ---------- 94: absolute value rules from graphs ----------

const vChart = (a: number, h: number, k: number, d: number): Chart => ({
  kind: "curve",
  points: [
    [h - d, k + a * d],
    [h, k],
    [h + d, k + a * d],
  ],
  description: `Two rays that meet. The graph contains ${point(h - d, k + a * d)}, ${point(h, k)} and ${point(h + d, k + a * d)}.`,
});
const steep: [a: number, h: number, k: number, d: number][] = [
  [2, 1, -3, 4],
  [-2, -1, 4, 3],
  [3, 2, 1, 2],
  [-1, 3, 5, 4],
  [2, -3, -2, 3],
  [-3, 1, 6, 3],
  [1, -2, 2, 5],
  [-2, 4, 3, 4],
  [3, -1, -4, 3],
  [-1, -3, 2, 5],
  [2, 4, 0, 4],
  [-3, -2, 5, 3],
  [1, 5, -2, 5],
  [-2, 2, 1, 4],
  [3, -4, -1, 3],
];
const flat: [a: number, h: number, k: number, d: number][] = [
  [1 / 2, 2, -1, 4],
  [-1 / 2, -1, 3, 4],
  [3 / 2, 1, -4, 4],
  [-3 / 2, 3, 6, 4],
  [1 / 3, -2, 1, 3],
  [-1 / 3, 1, 4, 3],
  [1 / 2, -3, 2, 4],
  [-3 / 2, -2, 5, 4],
  [2 / 3, 3, -2, 3],
  [-1 / 2, 4, 2, 4],
  [3 / 2, -1, -5, 4],
  [-2 / 3, 2, 4, 6],
  [1 / 3, 4, -3, 6],
  [-1 / 2, 1, -1, 4],
  [2 / 3, -4, 1, 3],
];
const FORM = "y = a|x − h| + k";
const absRules = (a: number, h: number, k: number) =>
  pick(
    "Rule of the function",
    `y = ${absRule(a, h, k)}`,
    `y = ${absRule(a, -h, k)}`,
    `y = ${absRule(-a, h, k)}`,
    `y = ${absRule(a, h, -k)}`,
  );

const absFromGraphs = rotate(
  (i) => {
    const [a, h, k, d] = at(steep, i);
    return q(
      `Write an equation for the graph in the picture. Use the form ${FORM}. The two rays continue outside the picture.`,
      [
        ["h", h],
        ["k", k],
        ["a", a],
      ],
      "Read the point where the two rays meet. Then read one more exact point and put it into the equation to find a.",
      vChart(a, h, k, d),
    );
  },
  (i) => {
    const a = at([-2, 3, -4, 1, 5, -1, 2], i);
    const h = at([2, -3, 4, -1, 6], i);
    const k = at([7, -2, 3, -5], i);
    const d = at([3, -2, 1], i);
    return q(
      `An absolute value graph has vertex ${point(h, k)} and passes through ${point(h + d, a * Math.abs(d) + k)}. Write a rule in the form ${FORM}. Then use the rule to find where the graph crosses the y-axis.`,
      [["a", a], absRules(a, h, k), ["y-coordinate of the y-axis crossing", a * Math.abs(h) + k]],
      "The vertex gives h and k. Put the coordinates of the other point into the equation. Then solve for a.",
    );
  },
  (i) => {
    const [a, h, k, d] = at(flat, i);
    const x = h - 2 * d;
    return q(
      `Write an equation for the graph in the picture. Use the form ${FORM}. Then use your equation to find a height outside the picture. ${FRACTION_NOTE}`,
      [
        ["h", h],
        ["k", k],
        ["a", a],
        [`y for x = ${num(x)}`, k + 2 * a * d],
      ],
      "Find the vertex. Then go to another exact point on the same ray. Compare the vertical change with the horizontal change.",
      vChart(a, h, k, d),
    );
  },
  (i) => {
    const h = at([4, -2, 3, -6, 5], i);
    const a = at([1 / 2, -3, 2, -1 / 2, 4, -2, 1], i);
    const k = at([-5, 8, 1], i);
    const c = a * Math.abs(h) + k;
    const step = 2 * at([-1, 1, 2, -2], i);
    // The prompt gives the output for x = 0.
    const x = h + step === 0 ? h - step : h + step;
    return q(
      `The graph of an absolute value function has its ${a > 0 ? "lowest" : "highest"} point at ${point(h, k)}. The graph crosses the y-axis at ${point(0, c)}. Write the function in the form ${FORM}. ${FRACTION_NOTE}`,
      [["a", a], absRules(a, h, k), [`y for x = ${num(x)}`, a * Math.abs(x - h) + k]],
      "At the y-axis, x is 0. Put this point and the vertex into the equation. Then solve for a.",
    );
  },
);

// ---------- 101: linear equations from graphs ----------

const lineChart = (m: number, b: number, from: number, to: number): Chart => ({
  kind: "curve",
  points: [
    [from, m * from + b],
    [to, m * to + b],
  ],
  description: `A straight line through ${point(from, m * from + b)} and ${point(to, m * to + b)}. It continues outside the window.`,
});
/** m, b and the two ends of the line in the picture. */
const crossingLines: [number, number, number, number][] = [
  [2, 1, -2, 2],
  [-1, 3, -3, 4],
  [1 / 2, -2, -4, 4],
  [-3, 2, -1, 2],
  [2 / 3, 1, -3, 6],
  [-1 / 2, 4, -4, 6],
  [3, -4, -1, 2],
  [-2, -1, -3, 1],
  [3 / 4, 2, -4, 4],
  [1, -3, -2, 6],
  [-3 / 2, 5, -2, 4],
  [-1 / 3, -1, -6, 3],
  [4, 1, -1, 1],
  [-2 / 3, 3, -3, 6],
  [3 / 2, -5, -2, 4],
];
const sideLines: [number, number, number, number][] = [
  [2, -7, 2, 6],
  [-1, 9, 2, 8],
  [1 / 2, 3, -8, -2],
  [-2, 11, 2, 6],
  [3, -8, 1, 4],
  [-1 / 2, -6, -10, -2],
  [2 / 3, -5, 3, 9],
  [-3, 14, 2, 5],
  [1, 9, -8, -1],
  [-3 / 2, 10, 2, 8],
  [4, 9, -4, -2],
  [-2 / 3, 8, 3, 9],
  [2, 12, -7, -3],
  [3 / 4, -4, 4, 8],
  [-1 / 3, 7, 3, 9],
];
const M = "Slope m";
const B = "Constant b";

const linesFromGraphs = rotate(
  (i) => {
    const [m, b, from, to] = at(crossingLines, i);
    const x = at([10, -9, 12, -15], i) * fractionBottom(m);
    return q(
      `Write an equation of the line in the picture. Use the form y = mx + b. Then use the equation for a point outside the picture. ${FRACTION_NOTE}`,
      [
        [M, m],
        [B, b],
        [`y for x = ${num(x)}`, m * x + b],
      ],
      "Read the point where the line crosses the y-axis. Read one more exact point. Divide the vertical change by the horizontal change.",
      lineChart(m, b, from, to),
    );
  },
  (i) => {
    const m = at([-1, 2, -1 / 2, 3, 1 / 2, -3, 3 / 2], i);
    const b = at([7, -4, 5, 1, -6], i);
    const x1 = 2 * at([2, 1, 3, -2], i);
    const end = x1 + 2 * at([3, 2, 4], i);
    const x2 = end === 0 ? 2 : end;
    return q(
      `A graph shows a line with two labeled points: ${point(x1, m * x1 + b)} and ${point(x2, m * x2 + b)}. The line crosses the y-axis at y = ${num(b)}. Write an equation of the line in the form y = mx + b. Then find where the line has height ${frac(m * (x2 + 6) + b)}. ${FRACTION_NOTE}`,
      [
        [M, m],
        [B, b],
        [`x for y = ${frac(m * (x2 + 6) + b)}`, x2 + 6],
      ],
      "Use the two labeled points to find the slope. The crossing point gives the constant.",
    );
  },
  (i) => {
    const [m, b, from, to] = at(sideLines, i);
    return q(
      `The picture shows a part of a line. This part does not reach the y-axis. Find the equation of the line in the form y = mx + b. ${FRACTION_NOTE}`,
      [
        [M, m],
        [B, b],
      ],
      "Read the two end points of the line. Find the slope. Then put one point into y = mx + b and solve for b.",
      lineChart(m, b, from, to),
    );
  },
  (i) => {
    const m = at([-1, 2, -3 / 2, 4, -1 / 3, 3 / 4, -2, 5], i);
    const k = fractionBottom(m);
    const x1 = at([-2, 3, -4, 1, -5], i);
    const y1 = at([5, -1, 2, 6, -3, 4, -2], i);
    const x2 = x1 + k * at([7, 3, 2, 4], i);
    const x3 = x1 === k ? -k : x1 - k;
    return q(
      `The line in a graph passes through ${point(x1, y1)} and ${point(x2, y1 + m * (x2 - x1))}. Write an equation of the line in the form y = mx + b. Then find the height of the line at x = ${num(x3)}. ${FRACTION_NOTE}`,
      [
        [M, m],
        [B, y1 - m * x1],
        [`y for x = ${num(x3)}`, y1 + m * (x3 - x1)],
      ],
      "Find the change in y and the change in x between the points. Then use one point to find b.",
    );
  },
);

// ---------- 102: linear equations from tables ----------

const row = (x: number, y: number) => `x = ${frac(x)}, y = ${frac(y)}`;
const linesFromTables = rotate(
  (i) => {
    const m = at([-1 / 2, 3, -2 / 3, 2, 5 / 2, -4, 1 / 3, -1], i);
    const k = fractionBottom(m);
    const x1 = at([-2, 1, 3, -5, 4], i) * (i % 3 === 0 ? k : 1);
    const y1 = at([2, -3, 6, 1, -4, 5, 8], i);
    const x2 = x1 + k * at([3, 2, 4], i);
    const x3 = x2 + (x2 === -2 * k ? 3 : 2) * k;
    return q(
      `The table shows two points of a linear function: ${row(x1, y1)}; ${row(x2, y1 + m * (x2 - x1))}. Write an equation in the form y = mx + b that describes the function. ${FRACTION_NOTE}`,
      [
        [M, m],
        [B, y1 - m * x1],
        [`y for x = ${num(x3)}`, y1 + m * (x3 - x1)],
      ],
      "Divide the change in y by the change in x. Then put one row of the table into y = mx + b.",
    );
  },
  (i) => {
    const m = at([4, -3, 2.5, -1.5, 6, -5, 0.5], i);
    const b = at([-7, 12, 3, -2], i);
    const s = at([2, 3, 4, 5], i + Math.floor(i / 4));
    const from = at([2, -8, 4, -14, 6], i);
    const xs = [0, 1, 2, 3].map((n) => from + s * n);
    const lost = at([2, 1, 3], i);
    const cells = xs.map((x, n) =>
      n === lost ? `x = ${num(x)}, y = ?` : `x = ${num(x)}, y = ${num(m * x + b)}`,
    );
    return q(
      `The table of a linear function has four rows, but one output is missing: ${cells.join("; ")}. Write an equation in the form y = mx + b. Then find the missing output. ${FRACTION_NOTE}`,
      [
        [M, m],
        [B, b],
        ["Missing output", m * xs[lost] + b],
      ],
      "Use two complete rows. Find the changes in y and x between these rows. Take care with the step between the inputs.",
    );
  },
  (i) => {
    const [text, unit, one, sign] = at(
      [
        ["the amount that Rosa still owes, in dollars", "weeks", "week", -1],
        ["the mass of a puppy, in ounces", "months", "month", 1],
        ["the savings of Leo, in dollars", "weeks", "week", 1],
        ["the length of a candle, in millimeters", "hours", "hour", -1],
      ] as const,
      i,
    );
    const m = sign * at([15, 12, 25, 8, 20], i);
    const b = sign < 0 ? at([300, 330, 375], i) : at([40, 65, 28], i);
    const xs = at(
      [
        [2, 5, 9],
        [3, 4, 8],
        [1, 6, 7],
        [2, 4, 7],
      ],
      i + Math.floor(i / 4),
    );
    return q(
      `A table shows ${text}, after x ${unit}. The rate of change is constant. ${xs.map((x) => `${x} ${x === 1 ? one : unit}: ${m * x + b}`).join("; ")}. Write an equation y = mx + b for the table.`,
      [
        [`Change for each ${one}, m`, m],
        ["Value at the start, b", b],
        [`Value after 12 ${unit}`, 12 * m + b],
      ],
      "Select two rows. Find the change in the value and the change in time. The start is the row for time 0, which is not in the table.",
    );
  },
  (i) => {
    const m = at([1 / 2, -3 / 4, 5 / 3, -2, 3 / 2, -1 / 4, 3], i);
    const k = fractionBottom(m);
    const b = at([4, -1, 7, -6, 2], i);
    const steps = at(
      [
        [-3, -1, 4],
        [1, 2, 5],
        [-4, -2, -1],
        [-2, 1, 3],
      ],
      i,
    );
    const xs = steps.map((n) => n * k);
    const y = (steps[2] + 3) * k * m + b;
    return q(
      `The table shows three points of a linear function: ${xs.map((x) => row(x, m * x + b)).join("; ")}. The steps between the inputs are not equal. Write an equation in the form y = mx + b. Then find the input for the output ${num(y)}. ${FRACTION_NOTE}`,
      [
        [M, m],
        [B, b],
        [`x for y = ${num(y)}`, (steps[2] + 3) * k],
      ],
      "Find the slope from two rows. Check it with the third row. Then find b.",
    );
  },
);

const entry = (id: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${id}`,
  make,
});

export const b24: SkillQuestions[] = [
  entry("model-real-world-situations-with-step-functions", stepModels),
  entry("write-piecewise-functions-from-graphs", piecewiseFromGraphs),
  entry("write-piecewise-functions-from-tables", piecewiseFromTables),
  entry("write-piecewise-functions-from-verbal-descriptions", piecewiseFromWords),
  entry("write-step-functions-from-graphs", stepsFromGraphs),
  entry("write-step-functions-from-tables", stepsFromTables),
  entry("write-step-functions-from-verbal-descriptions", stepsFromWords),
  entry("describe-combined-transformations-of-absolute-value-functions", combined),
  entry("describe-dilations-of-absolute-value-functions-from-equations", absDilations),
  entry("describe-reflections-of-absolute-value-functions-from-equations", absReflections),
  entry("describe-translations-dilations-and-reflections-of-absolute", describeAndGraph),
  entry("describe-translations-of-absolute-value-functions-from-equations", absTranslations),
  entry("graph-absolute-value-functions", absGraphs),
  entry("identify-the-domain-and-range-of-absolute-value-functions", absDomainRange),
  entry("model-real-world-situations-with-absolute-value-functions", absModels),
  entry("write-absolute-value-equations-from-graphs", absFromGraphs),
  entry("write-linear-equations-from-graphs", linesFromGraphs),
  entry("write-linear-equations-from-tables", linesFromTables),
];
