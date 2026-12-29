import { choice, q, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Whole numbers that look random but are always the same for one case and one index. */
const dice = (salt: number, i: number) => {
  const k = i % 100000;
  let state = (salt * 100003 + k * k * 7927 + k * 1299709 + 17) % 2147483647;
  const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
  next();
  next();
  return (low: number, high: number) => low + Math.floor(next() * (high - low + 1));
};
/** Removes the binary error of a short decimal, and negative zero. */
const tidy = (x: number) => Number(x.toFixed(10)) + 0;
/** Rounds to a number of decimals. */
const places = (x: number, n: number) => Number(x.toFixed(n)) + 0;
const num = (x: number) => String(tidy(x)).replace("-", "−");
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const points = (list: Point[]) =>
  `${list.slice(0, -1).map(pt).join(", ")} and ${pt(list[list.length - 1])}`;
const row = (name: string, list: number[]) => `${name}: ${list.map(num).join(", ")}`;
const table = (x: string, xs: number[], y: string, ys: number[]) =>
  `\n${row(x, xs)}\n${row(y, ys)}\n`;
const open = (a: number, b: number) => `(${num(a)}, ${num(b)})`;
const closed = (a: number, b: number) => `[${num(a)}, ${num(b)}]`;
const raised = (n: number) =>
  String(n)
    .split("")
    .map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)])
    .join("");
const lowered = (n: number) =>
  String(n)
    .split("")
    .map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)])
    .join("");
/** A sum such as 3x² − 2x. A coefficient of 1 is not shown. Zero terms are left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${num(Math.abs(c))}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
const power = (n: number, x = "x") => (n === 0 ? "" : n === 1 ? x : `${x}${raised(n)}`);
/** A polynomial from pairs of coefficient and exponent. */
const poly = (...terms: [coefficient: number, exponent: number][]) =>
  sum(...terms.map(([c, n]): [number, string] => [c, power(n)]));
const value = (terms: [number, number][], x: number) =>
  terms.reduce((total, [c, n]) => total + c * x ** n, 0);
/** The square a(x − h)² + k. */
const vertexForm = (a: number, h: number, k: number) =>
  sum([a, h === 0 ? "x²" : `(${sum([1, "x"], [-h, ""])})²`], [k, ""]);
const curve = (
  low: number,
  high: number,
  f: (x: number) => number,
  description: string,
): Chart => ({ kind: "curve", points: samples(low, high, 60, f), description });
const SEGMENTS = "Straight segments join the points that the question gives.";
const segments = (list: Point[]): Chart => ({
  kind: "curve",
  points: list,
  description: SEGMENTS,
});
/** A fixed list of options. */
const pick = (label: string, correct: string, options: readonly string[]): Field => [
  label,
  correct,
  [...options],
];
const FRACTION = "You can type a fraction such as 3/4.";
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

// ---------- Geometric sequences and series ----------

/** The note about fractions, when a ratio with this denominator needs it. */
const ifFraction = (bottom: number) => (bottom === 1 ? "" : ` ${FRACTION}`);
/** A common ratio as text and as number. */
type Ratio = [text: string, top: number, bottom: number];
const HALF: Ratio = ["1/2", 1, 2];
const whole = (r: number): Ratio => [num(r), r, 1];
const rule = (a: number, r: string, exponent = "n − 1") =>
  `${num(a)}(${r})^${exponent.length > 1 ? `(${exponent})` : exponent}`;
const total = (a: number, r: number, n: number) => {
  let result = 0;
  for (let k = 0; k < n; k++) result += a * r ** k;
  return result;
};

/** Situations with a decimal ratio. The text gives the rule in the number n. */
const TOTALS: [story: (f: string) => string, name: string][] = [
  [(f) => `An athlete runs aₙ = ${f} miles in week n.`, "Total distance in miles"],
  [(f) => `A worker saves aₙ = ${f} dollars in month n.`, "Total savings in dollars"],
  [(f) => `A pump removes aₙ = ${f} liters of water in hour n.`, "Total volume in liters"],
  [(f) => `A plant grows aₙ = ${f} centimeters in week n.`, "Total growth in centimeters"],
  [(f) => `A machine makes aₙ = ${f} kilograms of paper on day n.`, "Total mass in kilograms"],
];
const SERIES_RATIOS: Ratio[] = [
  whole(3),
  whole(-2),
  HALF,
  whole(2),
  whole(-3),
  ["−1/2", -1, 2],
  whole(4),
  ["1/3", 1, 3],
];
/** A first term, so that all the terms are whole numbers. */
const firstTerm = (roll: ReturnType<typeof dice>, bottom: number, n: number) =>
  roll(2, 7) * (bottom === 1 ? 1 : bottom ** (n - 1)) * (roll(0, 3) === 0 ? -1 : 1);

const seriesSums = rotate(
  (i) => {
    const roll = dice(1, i);
    const [story, name] = at(TOTALS, i);
    const a = 10 * roll(2, 9);
    const r = at([1.1, 0.8, 1.2, 1.05, 0.9, 1.5, 0.75], i);
    const n = roll(6, 12);
    return q(
      `${story(rule(a, num(r)))} Find the total for n = 1 to n = ${n}. Use the formula for a finite geometric sum.`,
      [
        ["Common ratio", r],
        ["Number of terms", n],
        [`${name}, to the nearest hundredth`, places(total(a, r, n), 2)],
      ],
      "Read the first term and the common ratio from the rule. Then use Sₙ = (a₁ − a₁rⁿ)/(1 − r). Do not round before the last step.",
    );
  },
  (i) => {
    const roll = dice(2, i);
    const [, top, bottom] = at(SERIES_RATIOS, i);
    const n = bottom === 3 ? 5 : roll(6, 9);
    const a = firstTerm(roll, bottom, n);
    const terms = Array.from({ length: n }, (_, k) => (a * top ** k) / bottom ** k);
    return q(
      `Find the sum of the finite geometric series ${sum(...terms.slice(0, 3).map((t): [number, string] => [t, ""]))} + … ${terms[n - 1] < 0 ? "−" : "+"} ${num(Math.abs(terms[n - 1]))}.${ifFraction(bottom)}`,
      [
        ["Common ratio", top / bottom],
        ["Number of terms", n],
        ["Sum of the series", total(a, top / bottom, n)],
      ],
      "Divide a term by the term before it. Then count how many terms you need to reach the last term.",
    );
  },
  (i) => {
    const roll = dice(3, i);
    const [text, top, bottom] = at(SERIES_RATIOS, i + 3);
    const n = bottom === 3 ? 4 : roll(5, 8);
    const a = firstTerm(roll, bottom, n);
    return q(
      `Evaluate the sum Σ ${rule(a, text, "k − 1")} for the integers k from 1 through ${n}.`,
      [
        ["First term", a],
        ["Number of terms", n],
        ["Sum", total(a, top / bottom, n)],
      ],
      "Put the lower index in the rule to get the first term. The base of the power is the common ratio.",
    );
  },
  (i) => {
    const roll = dice(4, i);
    const [text, top, bottom] = at(SERIES_RATIOS, i + 5);
    const n = bottom === 3 ? 5 : roll(5, 8);
    const a = firstTerm(roll, bottom, n);
    const last = (a * top ** (n - 1)) / bottom ** (n - 1);
    return q(
      `A finite geometric series has first term ${num(a)}, common ratio ${text} and last term ${num(last)}. Find the number of terms and the sum.`,
      [
        ["Number of terms", n],
        ["Sum of the series", total(a, top / bottom, n)],
      ],
      "Multiply by the ratio until you reach the last term. You can also use Sₙ = (a₁ − aₙr)/(1 − r).",
    );
  },
);

/** The correct option has another place for each index. */
const turned = (i: number, label: string, correct: string, ...others: string[]): Field => {
  const place = i % (others.length + 1);
  return [label, correct, [...others.slice(0, place), correct, ...others.slice(place)]];
};
/** The correct rule and three typical errors. */
const ruleChoice = (i: number, a: number, [text, top, bottom]: Ratio) => {
  const opposite = top < 0 ? text.slice(1) : `−${text}`;
  const correct = `aₙ = ${rule(a, text)}`;
  const wrong = [
    `aₙ = ${rule(a, text, "n")}`,
    `aₙ = ${rule(a, opposite)}`,
    a * bottom === top
      ? `aₙ = ${rule(a + 1, text)}`
      : `aₙ = ${bottom === 1 ? text : `(${text})`}(${num(a)})^(n − 1)`,
  ];
  return turned(i, "Explicit rule", correct, ...wrong);
};
const RULE_RATIOS: Ratio[] = [
  whole(-2),
  whole(3),
  HALF,
  whole(-3),
  whole(4),
  ["−1/2", -1, 2],
  whole(5),
  ["1/3", 1, 3],
];
/** [text, first term from the given number, ratio] for a start number s. */
const GROWTH: ((s: number, n: number) => { text: string; a: number; r: number; name: string })[] = [
  (s, n) => ({
    text: `A chocolate bar has a mass of ${s * 32} grams. Each day a student eats half of the part that remains. Let aₙ be the mass that the student eats on day n.`,
    a: s * 16,
    r: 0.5,
    name: `Mass that the student eats on day ${n}, in grams`,
  }),
  (s, n) => ({
    text: `${s} students each send a message to 3 new people in round 1. Each person who gets a message sends it to 3 new people in the next round. Let aₙ be the number of people who get the message in round n.`,
    a: 3 * s,
    r: 3,
    name: `Number of people who get the message in round ${n}`,
  }),
  (s, n) => ({
    text: `A ball falls from a height of ${s * 64} centimeters. After each bounce, it rises to 1/2 of its earlier height. Let aₙ be the height after bounce n.`,
    a: s * 32,
    r: 0.5,
    name: `Height after bounce ${n}, in centimeters`,
  }),
  (s, n) => ({
    text: `A culture has ${s * 50} cells at the start. The number of cells doubles each hour. Let aₙ be the number of cells after n hours.`,
    a: s * 100,
    r: 2,
    name: `Number of cells after ${n} hours`,
  }),
  (s, n) => ({
    text: `A theater company sells ${s * 10} tickets in week 1. Each week it sells twice as many tickets as in the week before. Let aₙ be the number of tickets in week n.`,
    a: s * 10,
    r: 2,
    name: `Number of tickets in week ${n}`,
  }),
];

const geometricRules = rotate(
  (i) => {
    const roll = dice(5, i);
    const ratio = at(RULE_RATIOS, i);
    const [, top, bottom] = ratio;
    const a = firstTerm(roll, bottom, 4);
    const n = roll(5, 7);
    const term = (k: number) => (a * top ** (k - 1)) / bottom ** (k - 1);
    return q(
      `A geometric sequence starts with ${[1, 2, 3].map((k) => num(term(k))).join(", ")}, …. The first index is 1. Find the common ratio and the explicit rule. Then find a${lowered(n)}.${ifFraction(bottom)}`,
      [["Common ratio", top / bottom], ruleChoice(i, a, ratio), [`Term a${lowered(n)}`, term(n)]],
      "Divide the second term by the first term. In the rule, the exponent is 0 for the first term.",
    );
  },
  (i) => {
    const roll = dice(6, i);
    const ratio = at(RULE_RATIOS, i + 3);
    const [text, top, bottom] = ratio;
    const given = bottom === 3 ? 4 : roll(4, 6);
    const a = firstTerm(roll, bottom, given + 1);
    const term = (k: number) => (a * top ** (k - 1)) / bottom ** (k - 1);
    return q(
      `A geometric sequence has a${lowered(given)} = ${num(term(given))} and common ratio r = ${text}. The first index is 1. Find the first term and the explicit rule. Then find a${lowered(given + 1)}.`,
      [
        ["First term a₁", a],
        ruleChoice(i, a, ratio),
        [`Term a${lowered(given + 1)}`, term(given + 1)],
      ],
      "Put the known term, its index and the ratio in aₙ = a₁rⁿ⁻¹. Then solve for a₁.",
    );
  },
  (i) => {
    const roll = dice(107, i);
    const ratio = at(RULE_RATIOS, i + 6);
    const [, top, bottom] = ratio;
    const from = roll(2, 3);
    const size = 2 + 3 * (Math.floor(i / 8) % 2) + roll(0, 2);
    const a = size * (bottom === 1 ? 1 : bottom ** 5) * (i % 4 === 1 ? -1 : 1);
    const term = (k: number) => (a * top ** (k - 1)) / bottom ** (k - 1);
    const shown = [from, from + 1, from + 2]
      .map((k) => `a${lowered(k)} = ${num(term(k))}`)
      .join(", ");
    return q(
      `Three terms of a geometric sequence are ${shown}. The first index is 1. Find the common ratio, the first term and the explicit rule.${ifFraction(bottom)}`,
      [["Common ratio", top / bottom], ["First term a₁", a], ruleChoice(i, a, ratio)],
      `Find the ratio from two consecutive terms. Then go back from a${lowered(from)} to a₁. Look at the index of each term.`,
    );
  },
  (i) => {
    const roll = dice(8, i);
    const n = roll(4, 6);
    const { text, a, r, name } = at(GROWTH, i)(roll(2, 9), n);
    return q(
      `${text} The numbers aₙ form a geometric sequence. Find a₁, the common ratio and a${lowered(n)}.`,
      [
        ["First term a₁", a],
        ["Common ratio", r],
        [name, a * r ** (n - 1)],
      ],
      "Find the amount for n = 1 first. Read what aₙ counts. Then decide what you multiply by at each step.",
    );
  },
);

/** The number that multiplies the first term in the sum formula. */
const sumFactor = ([, top, bottom]: Ratio, n: number) => {
  let result = 0;
  for (let k = 0; k < n; k++) result += top ** k * bottom ** (n - 1 - k);
  return { top: result, bottom: bottom ** (n - 1) };
};
const FACTOR = "Factor that multiplies a₁ in the sum formula";
const STARTS: [story: (n: number, s: string, r: string) => string, name: string][] = [
  [
    (n, s, r) =>
      `A runner trains for ${n} weeks and runs ${s} miles in total. After week 1, the distance in each week is ${r} times the distance in the week before.`,
    "Distance in week 1, in miles",
  ],
  [
    (n, s, r) =>
      `A contest gives ${n} prizes with a total value of ${s} dollars. After the smallest prize, each prize is ${r} times the prize before it.`,
    "Smallest prize, in dollars",
  ],
  [
    (n, s, r) =>
      `A video gets ${s} views in its first ${n} days. After day 1, the number of views on each day is ${r} times the number on the day before.`,
    "Number of views on day 1",
  ],
];

const firstTermFrom =
  (salt: number, ratios: Ratio[], hint: string) =>
  (i: number): Question => {
    const roll = dice(salt, i);
    const ratio = at(ratios, i);
    const n = roll(4, 6);
    const factor = sumFactor(ratio, n);
    const a = roll(2, 25) * (ratio[2] === 1 ? 1 : ratio[2]) * (i % 4 === 3 ? -1 : 1);
    const s = (a * factor.top) / factor.bottom;
    // A long decimal is shown as a fraction.
    const short = Math.abs(s * 10000 - Math.round(s * 10000)) < 1e-9;
    const g = gcd(a * factor.top, factor.bottom);
    const text = short ? num(s) : `${num((a * factor.top) / g)}/${factor.bottom / g}`;
    return q(
      `A geometric series has ${n} terms, common ratio ${ratio[0]} and sum S${lowered(n)} = ${text}. Use the sum formula to find the first term.${ifFraction(ratio[2])}`,
      [
        [FACTOR, factor.top / factor.bottom],
        ["First term a₁", a],
      ],
      hint,
    );
  };
const firstTermFromSum = rotate(
  firstTermFrom(
    9,
    [6, 2, 3, 4, 5].map(whole),
    "Write the formula as Sₙ = a₁ · (1 − rⁿ)/(1 − r). Calculate the fraction first.",
  ),
  firstTermFrom(
    10,
    [-2, -3, -4, -5].map(whole),
    "Write the formula as Sₙ = a₁ · (1 − rⁿ)/(1 − r). Keep the negative ratio in parentheses.",
  ),
  firstTermFrom(
    11,
    [HALF, ["3/2", 3, 2], ["−1/2", -1, 2], ["1/3", 1, 3]],
    "Write the formula as Sₙ = a₁ · (1 − rⁿ)/(1 − r). Calculate the power of the fraction first.",
  ),
  (i) => {
    const roll = dice(12, i);
    const [story, name] = at(STARTS, i);
    const ratio = at([2, 3, 4], Math.floor(i / 3) + i);
    const n = roll(4, 6);
    const factor = sumFactor(whole(ratio), n).top;
    const a = roll(3, 20);
    return q(
      `${story(n, num(a * factor), num(ratio))} The amounts form a geometric sequence.`,
      [
        [FACTOR, factor],
        [name, a],
      ],
      "The total is a finite geometric sum. The unknown is the first term. Put the ratio and the number of terms in the formula.",
    );
  },
);

const LATER_FIRST = "First term of this sum";
const laterSum =
  (salt: number, ratios: Ratio[], hint: string) =>
  (i: number): Question => {
    const roll = dice(salt, i);
    const [text, top, bottom] = at(ratios, i);
    const start = roll(2, 5);
    const end = start + roll(3, 5);
    const a =
      (2 + (Math.floor(i / ratios.length) % 8)) *
      (bottom === 1 ? 1 : bottom ** (end - 1)) *
      (i % 5 === 4 ? -1 : 1);
    const first = (a * top ** (start - 1)) / bottom ** (start - 1);
    return q(
      `Evaluate the sum Σ ${rule(a, text, "k − 1")} for the integers k from ${start} through ${end}.`,
      [
        [LATER_FIRST, first],
        ["Number of terms", end - start + 1],
        ["Sum", total(first, top / bottom, end - start + 1)],
      ],
      hint,
    );
  };
const LATER_STORIES: [story: (f: string) => string, name: string][] = [
  [(f) => `A student reads aₙ = ${f} pages in week n.`, "Pages"],
  [(f) => `A website gets aₙ = ${f} visits on day n.`, "Visits"],
  [(f) => `A factory makes aₙ = ${f} parts in month n.`, "Parts"],
];
const laterIndexSums = rotate(
  laterSum(
    13,
    [3, 2, 4, 5].map(whole),
    "Put the lower index in the rule. The result is the first term of this sum. Count both end indices.",
  ),
  laterSum(
    14,
    [-2, -3].map(whole),
    "Put the lower index in the rule. Find the sign of that term first. Count both end indices.",
  ),
  laterSum(
    15,
    [HALF, ["−1/2", -1, 2]],
    "Put the lower index in the rule and simplify the power. That term is the first term of this sum.",
  ),
  (i) => {
    const roll = dice(16, i);
    const [story, name] = at(LATER_STORIES, i);
    const r = at([2, 3, 2, 1.5], i);
    const start = roll(3, 4);
    const end = start + roll(2, 4);
    const a = roll(1, 9) * (r === 1.5 ? 2 ** (end - 1) : 2);
    const first = a * r ** (start - 1);
    return q(
      `${story(rule(a, num(r)))} Find the total for n = ${start} through n = ${end}.`,
      [
        [`${name} for n = ${start}`, first],
        ["Number of terms", end - start + 1],
        [`${name} in total for n = ${start} through n = ${end}`, total(first, r, end - start + 1)],
      ],
      "The sum does not start at n = 1. Find the term for the first index of the sum. Then count the terms.",
    );
  },
);

// ---------- Models for data ----------

const FAMILIES = ["Linear", "Quadratic", "Exponential"];
const FEATURES = [
  "The points stay near one straight line.",
  "The points change direction one time.",
  "The points level off on one side and get steeper on the other side.",
];
/** Small differences from the exact model, in tenths. */
const SCATTER = [1, -2, 0, 2, -1, 1, -1, 2, 0, -2, 1];

const chooseModel = rotate(
  (i) => {
    const roll = dice(17, i);
    const type = i % 3;
    const up = roll(0, 1) ? 1 : -1;
    const k = roll(-4, 6);
    const start = roll(-5, -3);
    const xs = Array.from({ length: 9 }, (_, j) => start + j);
    const [m, h, right] = [up * roll(3, 8) * 0.5, start + roll(3, 5), roll(0, 1)];
    const base = [
      (x: number) => m * x + k,
      (x: number) => up * (x - h) ** 2 * 0.5 + k,
      // The data level off near k at one end.
      (x: number) => 0.1 * up * 2 ** (right ? x - start : start + 8 - x) + k,
    ][type];
    const data = xs.map((x, j): Point => {
      const noise = type === 2 ? 0 : at(SCATTER, j + i) / 10;
      return [x, places(base(x) + noise, 1)];
    });
    const order = [4, 0, 7, 2, 8, 5, 1, 6, 3].map((j) => data[j]);
    return q(
      `The scatter plot shows nine observations: ${points(order)}. Find the average rate of change at each end of the plot. Then select the best type of model.`,
      [
        ["Average rate between the two points on the far left", tidy(data[1][1] - data[0][1])],
        ["Average rate between the two points on the far right", tidy(data[8][1] - data[7][1])],
        pick("Best type of model", FAMILIES[type], FAMILIES),
        pick("Feature that supports the model", FEATURES[type], FEATURES),
      ],
      "Look at the shape from left to right. Compare the direction and the steepness at the two ends.",
      { kind: "scatter", points: data, description: "Scatter plot of the nine observations." },
    );
  },
  (i) => {
    const roll = dice(18, i);
    const type = (i + 1) % 3;
    const width = at([1, 2, 5, 10], i);
    const xs = [0, 1, 2, 3, 4].map((j) => j * width);
    const [first, step, b, k] = [roll(2, 6), roll(2, 5), roll(2, 3), roll(1, 30)];
    const f = [
      (j: number) => k + 30 + (i % 2 ? first : -first) * j,
      (j: number) => k + first * j + ((i % 2 ? step : -step) * j * (j - 1)) / 2 + 20,
      (j: number) => k + first * b ** j,
    ][type];
    const ys = xs.map((_, j) => f(j));
    return q(
      `An experiment gives these data.${table("x", xs, "y", ys)}The pattern continues. Select the type of model that fits all five points. Then use the pattern to find the output at x = ${num(5 * width)}.`,
      [
        ["Change in y between the last two points", ys[4] - ys[3]],
        pick("Type of model", FAMILIES[type], FAMILIES),
        [`Output at x = ${num(5 * width)}`, f(5)],
      ],
      "Find the four changes in y. Decide if they stay equal, change by an equal amount, or change by an equal factor.",
    );
  },
  (i) => {
    const roll = dice(19, i);
    const up = i % 2 ? 1 : -1;
    const turn = roll(2, 4);
    const base = roll(10, 24);
    const [m, c] = [roll(2, 5) * (roll(0, 1) ? 1 : -1), roll(1, 3)];
    const grows = roll(0, 1);
    const sets = [
      [0, 1, 2, 3, 4, 5, 6].map((x) => base + 20 + m * x + at(SCATTER, x + i) / 10),
      [0, 1, 2, 3, 4, 5, 6].map((x) => base + up * 2 * (x - turn) ** 2 + at(SCATTER, x + i) / 10),
      [0, 1, 2, 3, 4, 5, 6].map((x) => base + c * 2 ** (grows ? x : 6 - x)),
    ];
    const order = at(
      [
        [0, 1, 2],
        [2, 0, 1],
        [1, 2, 0],
        [0, 2, 1],
        [1, 0, 2],
        [2, 1, 0],
      ],
      i,
    );
    return q(
      `Three data sets use the inputs x = 0, 1, 2, 3, 4, 5, 6.\n${order.map((s, j) => row(`Data set ${"PQR"[j]}`, sets[s].map(tidy))).join("\n")}\nPlot each data set. Select one type of model for each data set. Use each type one time.`,
      [
        ...order.map((s, j) => pick(`Model for data set ${"PQR"[j]}`, FAMILIES[s], FAMILIES)),
        ["Input x at the turning point of the quadratic data", turn],
      ],
      "Look for a set with almost equal changes. Then look for a set that changes direction. Then look for a set that levels off on one side.",
    );
  },
);

const FIT = ["Linear", "Exponential"];
const SQUARES =
  "The error is the observed output minus the output of the model. Square each error. Then add the squares.";
const BETTER = "Model with the better fit on the original scale";
/** Least squares for a line, with the coefficient of determination. */
const lineFit = (data: Point[]) => {
  const n = data.length;
  const [mx, my] = [0, 1].map((k) => data.reduce((t, p) => t + p[k], 0) / n);
  const m =
    data.reduce((t, [x, y]) => t + (x - mx) * (y - my), 0) /
    data.reduce((t, [x]) => t + (x - mx) ** 2, 0);
  return { m, b: my - m * mx };
};
const determination = (data: Point[], f: (x: number) => number) => {
  const mean = data.reduce((t, p) => t + p[1], 0) / data.length;
  return (
    1 -
    data.reduce((t, [x, y]) => t + (y - f(x)) ** 2, 0) /
      data.reduce((t, p) => t + (p[1] - mean) ** 2, 0)
  );
};

const compareFits = rotate(
  (i) => {
    const roll = dice(20, i);
    const c = roll(3, 9);
    // The line goes through the first and third outputs of the exponential model, with a small shift.
    const [m, b] = [Math.floor((c * 7) / 3) + roll(0, 1), c - roll(0, 3)];
    const best = i % 2;
    const f = [(x: number) => m * x + b, (x: number) => c * 2 ** x];
    const data = [0, 1, 2, 3].map((x, j): Point => [x, f[best](x) + at([1, 0, -1, 2, -2], j + i)]);
    const records = i % 3 === 2 ? [...data, data[2]] : data;
    const errors = f.map((g) => records.reduce((t, [x, y]) => t + (y - g(x)) ** 2, 0));
    return q(
      `The data are ${points(records)}.${i % 3 === 2 ? " Two observations are equal. Use both of them." : ""} A linear fit is y = ${sum([m, "x"], [b, ""])}. An exponential fit is y = ${c}(2)^x. Compare the fits on the original scale of y. ${SQUARES}`,
      [
        ["Sum of the squared errors for the linear fit", errors[0]],
        ["Sum of the squared errors for the exponential fit", errors[1]],
        pick(BETTER, FIT[errors[0] < errors[1] ? 0 : 1], FIT),
      ],
      "Put each input in both equations. The fit with the smaller sum has the greater R² on the original scale.",
    );
  },
  (i) => {
    const roll = dice(21, i);
    const spread = at([200, 400, 500, 800, 1000, 2000], i);
    const [small, large] = [roll(2, 9), roll(12, 24)];
    const [first, second] = i % 2 ? [large, small] : [small, large];
    const other = at(["Linear", "Quadratic"], Math.floor(i / 2));
    const logs = (at([985, 991, 978, 996, 989], i) + roll(0, 3)) / 1000;
    return q(
      `Two regressions use the same data. The total sum of squares of the outputs is ${num(spread)}.\n${other} fit: the sum of the squared errors in the original units is ${num((first * spread) / 100)}.\nExponential fit: the sum of the squared errors in the original units is ${num((second * spread) / 100)}. A calculator also shows R² = ${logs} for the logarithms of the outputs.\nUse R² = 1 − (sum of squared errors)/(total sum of squares) to compare both fits on the original scale.`,
      [
        [`R² for the ${other.toLowerCase()} fit on the original scale`, tidy(1 - first / 100)],
        ["R² for the exponential fit on the original scale", tidy(1 - second / 100)],
        pick(BETTER, first < second ? other : "Exponential", [other, "Exponential"]),
      ],
      "Use the errors in the original units for both fits. A value for logarithms is on a different scale.",
    );
  },
  (i) => {
    const roll = dice(22, i);
    const curved = i % 2;
    const [m, b] = [roll(8, 13), roll(3, 12)];
    const data = [1, 2, 3, 4, 5, 6].map((x, j): Point => {
      const y = curved ? (b + 1) * at([1.6, 1.8, 1.5], Math.floor(i / 2)) ** x : m * x + b;
      return [x, Math.round(y) + at([1, -1, 2, -2, 0, 1, -1], j + i)];
    });
    const logs = lineFit(data.map(([x, y]) => [x, Math.log(y)]));
    const [a, r] = [places(Math.exp(logs.b), 2), places(Math.exp(logs.m), 3)];
    const line = lineFit(data);
    const straight = determination(data, (x) => line.m * x + line.b);
    const exponential = determination(data, (x) => a * r ** x);
    return q(
      `Six students give their study time x in hours and their score y in a game: ${points(data)}. An exponential regression gives y = ${a.toFixed(2)}(${r.toFixed(3)})^x. On the original score scale, it has R² = ${exponential.toFixed(4)}. Use technology to run a linear regression. Then compare the two fits.`,
      [
        ["Slope of the linear regression, to the nearest hundredth", places(line.m, 2)],
        ["R² of the linear regression, to the nearest thousandth", places(straight, 3)],
        pick(BETTER, straight > exponential ? "Linear" : "Exponential", FIT),
      ],
      "Enter the x-values and the y-values in two lists. Run the linear regression. Read R², not r. A value nearer to 1 shows a better fit.",
    );
  },
);

// ---------- 1.1 Change in tandem ----------

const SIGNS = ["Negative", "Zero", "Positive"];
const signName = (x: number) => SIGNS[Math.sign(x) + 1];
/** A cubic with turning points at p and q. The height difference is |c|(q − p)³. */
const cubic = (c: number, p: number, r: number, d: number) => (x: number) =>
  c * (2 * x ** 3 - 3 * (p + r) * x ** 2 + 6 * p * r * x) + d;

const rateSigns = rotate(
  (i) => {
    const roll = dice(23, i);
    // The digits in base 3 go through the patterns of signs.
    const code = (i * 7 + 5) % 27;
    const signs = [code % 3, Math.floor(code / 3) % 3, Math.floor(code / 9)].map((d) => d - 1);
    const xs = [roll(-6, -3)];
    const ys = [0];
    for (const s of signs) {
      xs.push(xs[xs.length - 1] + roll(2, 4));
      ys.push(ys[ys.length - 1] + s * roll(2, 6));
    }
    const shift = i % 2 ? -Math.max(...ys) - roll(1, 3) : roll(-4, 4);
    const list = xs.map((x, j): Point => [x, ys[j] + shift]);
    return q(
      `Straight segments join ${points(list)}. Find the sign of the rate of change inside each segment. Then find the change in height from the first point to the last point.`,
      [
        ...signs.map((s, j) =>
          pick(`Rate for ${num(xs[j])} < x < ${num(xs[j + 1])}`, signName(s), SIGNS),
        ),
        ["Change in height from the first point to the last point", ys[3]],
      ],
      "Read the graph from left to right. Ask if the height goes up, goes down or stays the same. Do not use the sign of the height.",
      segments(list),
    );
  },
  (i) => {
    const p = (Math.floor(i / 6) % 4) - 3;
    const gap = (i % 3) + 2;
    const c = (i % 2 ? 1 : -1) * at([1, 0.5, 0.2], gap - 2);
    const r = p + gap;
    const middle = at([-c * gap ** 3 * 0.5, c * gap ** 3, 0], Math.floor(i / 2));
    const g = cubic(c, p, r, 0);
    const f = (x: number) => g(x) - (g(p) + g(r)) / 2 + middle;
    const inputs = [p - 1, i % 3 === 0 ? p : p + 1, i % 3 === 1 ? r : r + 1];
    const slope = (x: number) => tidy(c * (x - p) * (x - r));
    return q(
      `The graph shows a smooth function f from x = ${num(p - 2)} to x = ${num(r + 2)}. It has two turning points. Find the sign of the rate of change at each input. Then find the input where the rate changes from positive to negative.`,
      [
        ...inputs.map((x) => pick(`Rate at x = ${num(x)}`, signName(slope(x)), SIGNS)),
        ["Input where the rate changes from positive to negative", c > 0 ? p : r],
      ],
      "Follow the graph from left to right near each input. At a turning point of this smooth graph, the graph is level.",
      curve(p - 2, r + 2, f, "A smooth curve with two turning points. Read them on the x-axis."),
    );
  },
  (i) => {
    const roll = dice(25, i);
    const wanted = i % 2 ? 1 : -1;
    // Each pattern has one longest run of the wanted sign, which is written as 1 here.
    const signs = at(
      [
        [-1, 1, 1, 1, -1],
        [1, 1, -1, -1, -1],
        [1, -1, 1, 1, 0],
        [0, 1, 1, -1, 1],
        [1, 1, 0, 1, -1],
      ],
      Math.floor(i / 2),
    ).map((s) => s * wanted);
    const xs = [roll(-7, -3)];
    const ys = [roll(-9, 9)];
    signs.forEach((s, j) => {
      // A single segment of the wanted sign is short, so that it is never the longest interval.
      const single = s === wanted && signs[j - 1] !== wanted && signs[j + 1] !== wanted;
      xs.push(xs[j] + (single ? 1 : 1 + roll(0, 1)));
      ys.push(ys[j] + s * roll(1, 5));
    });
    // The longest run of consecutive segments with the wanted sign.
    let [left, right] = [0, 0];
    for (let a = 0; a < 5; a++)
      for (let b = a; b < 5 && signs[b] === wanted; b++)
        if (xs[b + 1] - xs[a] > right - left) [left, right] = [xs[a], xs[b + 1]];
    const list = xs.map((x, j): Point => [x, ys[j]]);
    const after = signs[xs.indexOf(right)] ?? 0;
    const before = xs.indexOf(left) > 0 ? signs[xs.indexOf(left) - 1] : 0;
    const useAfter = right !== xs[5];
    return q(
      `Straight segments join ${points(list)}. Find the longest interval on which the rate of change is ${wanted > 0 ? "positive" : "negative"} inside each segment. Consecutive segments can have different rates. Then look at the segment next to this interval.`,
      [
        ["Left end of the interval", left],
        ["Right end of the interval", right],
        pick(
          `Rate just to the ${useAfter ? "right" : "left"} of this interval`,
          signName(useAfter ? after : before),
          SIGNS,
        ),
      ],
      `Mark each segment as up, down or level. Then join the neighbors that go ${wanted > 0 ? "up" : "down"}.`,
      segments(list),
    );
  },
);

const TWO_SIGNS = ["Negative", "Positive"];
const sideName = (x: number) => TWO_SIGNS[x > 0 ? 1 : 0];

const functionSigns = rotate(
  (i) => {
    const roll = dice(26, i);
    const side = i % 2 ? 1 : -1;
    const z1 = roll(-5, 0);
    const [p, r] = at(
      [
        [2, 2],
        [1, 2],
        [2, 1],
        [3, 1],
        [1, 3],
        [3, 3],
      ],
      i,
    );
    const scale = p === r ? 1 / p : 1;
    const z2 = z1 + p + r;
    const [a, c] = [roll(1, 3), roll(1, 3)];
    const list: Point[] = [
      [z1 - a, side * r * scale * a],
      [z1 + p, -side * r * scale * p],
      [z2 + c, side * p * scale * c],
    ];
    const outside = `${closed(z1 - a, z1).slice(0, -1)}) ∪ (${closed(z2, z2 + c).slice(1)}`;
    const wantsOutside = roll(0, 1) === 1;
    const wanted = wantsOutside ? side : -side;
    return q(
      `Straight segments join ${points(list)}. The domain is ${closed(z1 - a, z2 + c)}. Find the zeros of the function f. Then select the set of all inputs where f(x) ${wanted > 0 ? ">" : "<"} 0.`,
      [
        ["Smaller zero", z1],
        ["Larger zero", z2],
        choice(
          `Set where f(x) ${wanted > 0 ? ">" : "<"} 0`,
          wantsOutside ? outside : open(z1, z2),
          wantsOutside ? open(z1, z2) : outside,
          closed(z1, z2),
          `${closed(z1 - a, z1)} ∪ ${closed(z2, z2 + c)}`,
        ),
      ],
      "Find where the graph meets the x-axis. The function is positive above the axis and negative below it. A zero is not positive and not negative.",
      segments(list),
    );
  },
  (i) => {
    const roll = dice(27, i);
    const side = at([1, -1, -1, 1], i);
    const a = (i % 7) - 6;
    const b = a + roll(1, 3);
    const c = b + roll(1, 3);
    const size = at([1, 0.5, 0.25, 0.2, 0.2], c - a - 2);
    const f = (x: number) => side * size * (x - a) * (x - b) * (x - c);
    return q(
      `The graph shows a smooth function f from x = ${num(a - 1)} to x = ${num(c + 1)}. It crosses the x-axis at three whole numbers. Read the zeros. Then find the sign of f(x) on two intervals.`,
      [
        ["Smallest zero", a],
        ["Middle zero", b],
        ["Largest zero", c],
        i % 2
          ? pick("Sign of f(x) between the two smaller zeros", sideName(side), TWO_SIGNS)
          : pick("Sign of f(x) to the left of the smallest zero", sideName(-side), TWO_SIGNS),
        Math.floor(i / 2) % 2
          ? pick("Sign of f(x) between the two larger zeros", sideName(-side), TWO_SIGNS)
          : pick("Sign of f(x) to the right of the largest zero", sideName(side), TWO_SIGNS),
      ],
      "At a zero, the graph is on the x-axis. Between two zeros, look if the graph is above or below the axis.",
      curve(a - 1, c + 1, f, "A smooth curve that crosses the x-axis three times."),
    );
  },
  (i) => {
    const roll = dice(28, i);
    const side = at([1, 1, -1, -1], i);
    const touch = ((Math.floor(i / 4) + 3 * i) % 8) - 4;
    const gap = roll(2, 3);
    const cross = i % 2 ? touch + gap : touch - gap;
    const f = (x: number) => 0.5 * side * (x - touch) ** 2 * (x - cross);
    const [low, high] = [Math.min(touch, cross) - 1, Math.max(touch, cross) + 1];
    const between = side * Math.sign((touch + cross) / 2 - cross);
    return q(
      `The graph shows a smooth function f from x = ${num(low)} to x = ${num(high)}. It has two zeros. It crosses the x-axis at one zero. It only touches the x-axis at the other zero. Read the zeros. Then find the sign of f(x) in different parts of the graph.`,
      [
        ["Zero where the sign of f(x) changes", cross],
        ["Zero where the sign of f(x) does not change", touch],
        pick("Sign of f(x) between the two zeros", sideName(between), TWO_SIGNS),
        pick("Sign of f(x) near the left end of the graph", sideName(f(low)), TWO_SIGNS),
      ],
      "Compare the two sides of each zero. The sign changes only if the graph goes from one side of the x-axis to the other side.",
      curve(
        low,
        high,
        f,
        "A smooth curve that crosses the x-axis at one point and touches it at one point.",
      ),
    );
  },
);

const WIDTHS = [10, 20, 30, 60];
const STEEP = ["Gentle", "Medium", "Steep"];
const ORDERS = [
  [0, 1, 2],
  [2, 0, 1],
  [1, 2, 0],
  [0, 2, 1],
  [1, 0, 2],
  [2, 1, 0],
];
const steepText = (order: number[]) =>
  order.map((s, j) => (j ? STEEP[s].toLowerCase() : STEEP[s])).join(", then ");
const WALLS = [
  "stays equally wide",
  "gets wider from its bottom to its top",
  "gets narrower from its bottom to its top",
];
const LINES = [
  "Rises along a straight line",
  "Rises and gets steeper",
  "Rises and gets flatter",
  "Falls along a straight line",
  "Falls and gets steeper",
  "Falls and gets flatter",
];
const TRIPS = [
  "Rises, stays level, then falls more steeply than it rises",
  "Rises, stays level, then falls less steeply than it rises",
  "Rises, stays level, then rises more steeply",
  "Rises, stays level, then rises less steeply",
];
/** [situation, input, output] for each of the four shapes. */
const CHANGES: [string, string, string][][] = [
  [
    ["A runner moves away from a sign faster and faster", "time in seconds", "distance in meters"],
    ["A colony of cells grows faster and faster", "time in hours", "number of cells"],
    ["Interest makes an account grow faster and faster", "time in years", "balance in dollars"],
  ],
  [
    [
      "Water on a stove warms quickly at first and then slowly",
      "time in minutes",
      "temperature in °C",
    ],
    ["A battery charges quickly at first and then slowly", "time in minutes", "charge in percent"],
    ["A plant grows quickly at first and then slowly", "time in days", "height in centimeters"],
  ],
  [
    ["A balloon goes down faster and faster", "time in seconds", "height in meters"],
    [
      "A train goes to a station faster and faster",
      "time in minutes",
      "distance to go in kilometers",
    ],
    ["A pump empties a tank faster and faster", "time in minutes", "volume in liters"],
  ],
  [
    [
      "A bottle in a freezer cools quickly at first and then slowly",
      "time in minutes",
      "temperature in °C",
    ],
    [
      "A car loses value quickly at first and then slowly",
      "age in years",
      "value in thousands of dollars",
    ],
    [
      "A body removes a drug quickly at first and then slowly",
      "time in hours",
      "mass in milligrams",
    ],
  ],
];

const contextGraphs = rotate(
  (i) => {
    const roll = dice(29, i);
    const flow = i % 2 ? 60 : 120;
    const skip = roll(0, 3);
    const areas = WIDTHS.filter((_, j) => j !== skip);
    const order = at(ORDERS, i);
    // Rank 2 is the steepest graph, which belongs to the smallest area.
    const parts = order.map((rank) => areas[2 - rank]);
    const times = parts.map(() => roll(2, 7));
    const heights = parts.map((a, j) => (flow / a) * times[j]);
    const opposite = order.map((rank) => 2 - rank);
    const others = ORDERS.map(steepText).filter(
      (t) => t !== steepText(order) && t !== steepText(opposite),
    );
    return q(
      `A vessel has three sections with vertical walls. From the bottom to the top, the base areas are ${parts.join(" cm², ")} cm². The heights of the sections are ${heights.map(num).join(" cm, ")} cm. Water enters at ${flow} cm³ each second until the vessel is full. Sketch the graph of the water height against time.`,
      [
        ["Rate of the water height in the second section, in cm per second", flow / parts[1]],
        ["Time when the second section is full, in seconds", times[0] + times[1]],
        ["Time when the vessel is full, in seconds", times[0] + times[1] + times[2]],
        choice(
          "Steepness of the three parts of the graph",
          steepText(order),
          steepText(opposite),
          at(others, i),
          at(others, i + 1),
        ),
      ],
      "Divide the volume that enters each second by the base area. The result is the rate of the height. Do this for each section.",
    );
  },
  (i) => {
    // The two parts are never both equally wide.
    const [low, high] = [((i * 5) % 8) + 1].map((c) => [Math.floor(c / 3), c % 3])[0];
    const fill = i < 8 ? i % 2 === 0 : i % 2 === 1;
    // While the vessel fills, a wider part makes the graph flatter.
    const rises = (wall: number) => LINES[[0, 2, 1][wall]];
    const falls = (wall: number) => LINES[[3, 4, 5][wall]];
    return q(
      `A vessel has a lower part and an upper part. The lower part ${WALLS[low]}. The upper part ${WALLS[high]}. A pump ${fill ? "adds a constant volume of water each second to the empty vessel" : "removes a constant volume of water each second from the full vessel"}. Sketch the graph of the water height against time. Describe the two parts of your graph from left to right.`,
      [
        pick("First part of the graph", fill ? rises(low) : falls(high), LINES),
        pick("Second part of the graph", fill ? rises(high) : falls(low), LINES),
      ],
      `Decide which part of the vessel ${fill ? "fills" : "empties"} first. A wide layer of water changes the height slowly. A narrow layer changes the height quickly.`,
    );
  },
  (i) => {
    const roll = dice(30, i);
    const type = at([1, 2, 0, 3], i);
    const faster = type % 2 === 0;
    const back = type < 2;
    const v1 = roll(3, 6);
    const v2 = faster ? v1 + roll(1, 3) : v1 - roll(1, 2);
    const t1 = 4 * roll(4, 8);
    const stop = roll(3, 9);
    const t3 = roll(5, Math.floor((v1 * t1) / v2) - 1);
    const far = v1 * t1;
    const end = far + (back ? -1 : 1) * v2 * t3;
    return q(
      `A cyclist leaves home on a straight road. She rides away from home at ${v1} meters per second for ${t1} seconds. She stops for ${stop} seconds. She then rides ${back ? "toward home" : "farther away from home"} at ${v2} meters per second for ${t3} seconds. Sketch the graph of her distance from home against time. Find its key points and its shape.`,
      [
        ["Distance from home during the stop, in meters", far],
        ["Time at the end of the stop, in seconds", t1 + stop],
        ["Distance from home at the last point, in meters", end],
        pick("Shape of the graph", TRIPS[type], TRIPS),
      ],
      "Find the time and the distance at the end of each part. The speed gives the steepness. The direction of the ride tells you if the distance increases.",
    );
  },
  (i) => {
    const roll = dice(31, i);
    const type = at([3, 0, 2, 1], i);
    const [story, input, output] = at(CHANGES[type], Math.floor(i / 4));
    const step = at([2, 5, 10], i);
    const small = roll(1, 4);
    const changes = [small, small + roll(2, 4), small + roll(5, 9)];
    const start = changes[0] + changes[1] + changes[2] + roll(4, 20);
    const graph = (kind: number): Point[] => {
      const list = kind % 2 ? [...changes].reverse() : changes;
      let y = start;
      return [[0, y], ...list.map((d, j): Point => [(j + 1) * step, (y += kind < 2 ? d : -d)])];
    };
    const text = (kind: number) => graph(kind).map(pt).join(", ");
    const [a, b, c, d] = graph(type);
    return q(
      `${story}. The input is the ${input}. The output is the ${output}. The output at the input 0 is ${start}. Each option gives four points on a graph. Select the graph that can model this situation. Then use the points of your graph.`,
      [
        pick("Graph that can model the situation", text(type), [0, 1, 2, 3].map(text).sort()),
        [`Change in the output from the input 0 to the input ${step}`, b[1] - a[1]],
        [`Average rate from the input ${2 * step} to the input ${3 * step}`, (d[1] - c[1]) / step],
      ],
      `First decide if the output goes up or down. Then compare the sizes of the three changes in each option. ${FRACTION}`,
    );
  },
);

// ---------- 1.2 Rates of change ----------

const letters = (order: number[]) => order.map((k) => "ABC"[k]).join(", ");

const pointRates = rotate(
  (i) => {
    const roll = dice(32, i);
    // Three different slopes. The order of the letters goes through all six orders.
    const slopes = at(
      [
        [-2, 0, 3],
        [-3, -1, 2],
        [-1.5, 0.5, 1],
        [-4, -2, 0],
        [1, 1.5, 4],
        [-0.5, 0, 2.5],
        [-5, -2.5, -1],
        [0.5, 2, 3],
      ],
      i,
    );
    const order = at(ORDERS, i);
    let x = roll(-4, 1);
    const lines = [0, 1, 2].map((k) => {
      const slope = slopes[order.indexOf(k)];
      const run = Number.isInteger(slope) ? roll(1, 3) + 1 : 2 * roll(1, 2);
      const a: Point = [x, roll(1, 9) + (slope < 0 ? 6 : 0) - (i % 3 === 0 ? 12 : 0)];
      const b: Point = [x + run, a[1] + slope * run];
      x += run + roll(1, 2);
      return { slope, a, b };
    });
    return q(
      `A smooth graph has three marked points A, B and C. A tangent segment shows the rate of change at each point.\n${lines.map(({ a, b }, k) => `At ${"ABC"[k]}, the segment joins ${pt(a)} to ${pt(b)}.`).join("\n")}\nCalculate the three rates. Then put the points in order from the least rate to the greatest rate. ${FRACTION}`,
      [
        ...lines.map(({ slope }, k): Field => [`Rate at ${"ABC"[k]}`, slope]),
        pick("Order from the least rate to the greatest rate", letters(order), ORDERS.map(letters)),
      ],
      "Divide the change in y by the change in x for each segment. A negative rate is less than zero.",
    );
  },
  (i) => {
    const roll = dice(33, i);
    const a = at([-1, 1, -2, 2, -0.5], i);
    const h = roll(4, 6);
    const k = a < 0 ? roll(20, 60) : roll(1, 9);
    // The distances from the vertex are different, so that the sizes of the rates are different.
    const [before, after] = at(
      [
        [3, 1],
        [1, 2],
        [2, 3],
        [2, 1],
        [1, 3],
        [3, 2],
      ],
      i,
    );
    const [p, last] = [h - before, h + after];
    const f = (x: number) => a * (x - h) ** 2 + k;
    const rate = (x: number) => tidy((f(x + 0.1) - f(x - 0.1)) / 0.2);
    const [one, two] = [rate(p), rate(last)];
    const near = (x: number) => `[${num(x - 0.1)}, ${num(x + 0.1)}]`;
    const names = [`At t = ${p}`, `At t = ${last}`];
    return q(
      `A platform has the height h(t) = ${vertexForm(a, h, k).replaceAll("x", "t")} meters at t seconds. Compare the rates of change at t = ${p} and t = ${last}. Use the average rates on the short intervals ${near(p)} and ${near(last)}.`,
      [
        [`Average rate on ${near(p)}, in meters per second`, one],
        [`Average rate on ${near(last)}, in meters per second`, two],
        pick("Where is the rate of change greater?", names[one > two ? 0 : 1], names),
        pick(
          "Where does the platform move faster?",
          names[Math.abs(one) > Math.abs(two) ? 0 : 1],
          names,
        ),
      ],
      "Find the heights at the two ends of each short interval. Divide each change in height by 0.2. The speed is the size of the rate.",
    );
  },
  (i) => {
    const roll = dice(34, i);
    const [first, second] = [roll(1, 4), roll(6, 9)];
    const gap = at([0.1, 0.05, 0.01], i);
    const one = roll(2, 9) * (i % 2 ? -1 : 1);
    const other = roll(-9, 8);
    // The two rates have different sizes.
    const pair = [one, Math.abs(one) === Math.abs(other) ? other + 1 : other];
    const rates = i % 4 < 2 ? pair : [pair[1], pair[0]];
    const [u, v] = [roll(20, 80), roll(20, 80)];
    const values = [u, u + rates[0] * 2 * gap, v, v + rates[1] * 2 * gap].map(tidy);
    const xs = [first - gap, first + gap, second - gap, second + gap].map(tidy);
    const names = [`At x = ${first}`, `At x = ${second}`];
    return q(
      `A sensor gives values of a smooth function f near x = ${first} and near x = ${second}.${table("x", xs, "f(x)", values)}Estimate the rate of change at x = ${first} and at x = ${second}. Use the average rate on the short interval around each input.`,
      [
        [`Estimate of the rate at x = ${first}`, rates[0]],
        [`Estimate of the rate at x = ${second}`, rates[1]],
        pick("Where is the rate of change greater?", names[rates[0] > rates[1] ? 0 : 1], names),
        pick(
          "Where does the output change faster?",
          names[Math.abs(rates[0]) > Math.abs(rates[1]) ? 0 : 1],
          names,
        ),
      ],
      "Use the two inputs around each point. Divide the change in f(x) by the change in x. A fast decrease has a negative rate with a large size.",
    );
  },
);

const TIMELINES: [string, string, string, string][] = [
  ["A sensor records the volume of water in a tank", "min", "L", "liters per minute"],
  ["A station records the depth of a river", "h", "cm", "centimeters per hour"],
  ["A shop records its number of customers", "h", "customers", "customers per hour"],
  ["A lab records the mass of a sample", "day", "g", "grams per day"],
];

const intervalRates = rotate(
  (i) => {
    const roll = dice(35, i);
    const [story, time, unit, rateUnit] = at(TIMELINES, i);
    // The longest interval has the greatest change, but not always the greatest rate.
    const place = i % 3;
    const gaps = [0, 1, 2].map((j) => (j === place ? roll(1, 2) : roll(3, 6)));
    const top = roll(8, 12);
    const rates = [0, 1, 2].map((j) => (j === place ? top : roll(-3, 7)));
    if (
      rates[(place + 1) % 3] * gaps[(place + 1) % 3] ===
      rates[(place + 2) % 3] * gaps[(place + 2) % 3]
    )
      rates[(place + 1) % 3] -= 1;
    const rises = rates.map((r, j) => r * gaps[j]);
    const best = Math.max(...rises);
    if (rises.filter((r) => r === best).length > 1) {
      // Makes the greatest increase unique.
      rates[place] += 1;
      rises[place] = rates[place] * gaps[place];
    }
    const xs = [0];
    const ys = [roll(20, 50)];
    gaps.forEach((g, j) => {
      xs.push(xs[j] + g);
      ys.push(ys[j] + rises[j]);
    });
    const names = [0, 1, 2].map((j) => `From ${xs[j]} to ${xs[j + 1]}`);
    return q(
      `${story}.${table(`Time (${time})`, xs, `Reading (${unit})`, ys)}Find the average rate of change on each interval between readings, in ${rateUnit}. Then compare the intervals.`,
      [
        ...names.map((n, j): Field => [`Average rate ${n.toLowerCase()}`, rates[j]]),
        pick("Interval with the greatest average rate", names[place], names),
        pick(
          "Interval with the greatest increase",
          names[rises.indexOf(Math.max(...rises))],
          names,
        ),
      ],
      "The time steps are not equal. Divide each change in the reading by its own time step. An increase is not yet divided by time.",
    );
  },
  (i) => {
    const roll = dice(36, i);
    const [a, b] = [at([1, -1, 2, -2, 3], i), roll(-6, 6)];
    const c = roll(-5, 9);
    const start = roll(-3, 1);
    const middle = start + roll(1, 3);
    const end = middle + roll(1, 4);
    const f = (x: number) => a * x * x + b * x + c;
    const rate = (x: number, y: number) => (f(y) - f(x)) / (y - x);
    const [one, two] = [rate(start, middle), rate(middle, end)];
    const names = [`On ${closed(start, middle)}`, `On ${closed(middle, end)}`];
    return q(
      `Let f(x) = ${poly([a, 2], [b, 1], [c, 0])}. Compare the average rate of change on ${closed(start, middle)} with the average rate of change on ${closed(middle, end)}.`,
      [
        [`Average rate on ${closed(start, middle)}`, one],
        [`Average rate on ${closed(middle, end)}`, two],
        [`Second rate minus first rate`, two - one],
        pick("Where is the average rate greater?", names[one > two ? 0 : 1], names),
      ],
      "Find the outputs at the three inputs. Then divide each change in output by the length of its interval.",
    );
  },
  (i) => {
    const roll = dice(37, i);
    const order = at(ORDERS, i);
    const levels = [-roll(4, 6), roll(-1, 1), roll(2, 3)];
    const rates = order.map((k) => levels[k]);
    const xs = [roll(-6, -2)];
    const ys = [roll(-8, 8)];
    rates.forEach((r, j) => {
      const gap = roll(1, 4);
      xs.push(xs[j] + gap);
      ys.push(ys[j] + r * gap);
    });
    const list = xs.map((x, j): Point => [x, ys[j]]);
    const names = [0, 1, 2].map((j) => `From x = ${num(xs[j])} to x = ${num(xs[j + 1])}`);
    const slow = rates.map(Math.abs).indexOf(Math.min(...rates.map(Math.abs)));
    return q(
      `Straight segments join ${points(list)}. Compare the average rates of change on the three intervals between these points.`,
      [
        ...rates.map((r, j): Field => [
          `Average rate from x = ${num(xs[j])} to x = ${num(xs[j + 1])}`,
          r,
        ]),
        pick("Interval with the least average rate", names[rates.indexOf(levels[0])], names),
        pick("Interval where the output changes most slowly", names[slow], names),
      ],
      "Divide each change in y by the change in x. The least rate can be a steep fall. The slowest change has the rate nearest to zero.",
      segments(list),
    );
  },
);

const OPENS = ["Up", "Down"];
const NEGATIVE_TASK =
  "Find the longest closed interval on which every subinterval has a negative average rate of change.";
const NEGATIVE_FIELDS = (h: number, a: number, low: number, high: number): Field[] => [
  ["Input at the vertex", h],
  pick("Direction in which the parabola opens", OPENS[a > 0 ? 0 : 1], OPENS),
  ["Left end of the interval", a > 0 ? low : h],
  ["Right end of the interval", a > 0 ? h : high],
];
const NEGATIVE_HINT =
  "Find the vertex first. Decide on which side of the vertex the graph falls from left to right. Then use the end of the domain on that side.";
const negativeStandard =
  (salt: number, leads: number[], halves: boolean) =>
  (i: number): Question => {
    const roll = dice(salt, i);
    const a = at(leads, i);
    const h = roll(-4, 5) + (halves && i % 2 ? 0.5 : 0);
    const low = Math.floor(h) - roll(2, 6);
    const high = Math.ceil(h) + roll(2, 6);
    const k = roll(-9, 12);
    // For a vertex at a half, the constant must be a whole number.
    const c = a * h * h + k;
    const constant = Number.isInteger(c) ? c : Math.round(c);
    return q(
      `Let f(x) = ${poly([a, 2], [-2 * a * h, 1], [constant, 0])} for ${num(low)} ≤ x ≤ ${num(high)}. ${NEGATIVE_TASK}${halves ? ` ${FRACTION}` : ""}`,
      NEGATIVE_FIELDS(h, a, low, high),
      NEGATIVE_HINT,
    );
  };
const negativeQuadratics = rotate(
  negativeStandard(38, [1, -1], false),
  (i) => {
    const roll = dice(39, i);
    const a = at([-2, 3, -1, 0.5, 1, -3], i);
    const h = roll(-6, 6);
    const [low, high] = [h - roll(1, 7), h + roll(1, 7)];
    return q(
      `Let g(x) = ${vertexForm(a, h, roll(1, 9) * (i % 2 ? 1 : -1))} for ${num(low)} ≤ x ≤ ${num(high)}. ${NEGATIVE_TASK}`,
      NEGATIVE_FIELDS(h, a, low, high),
      NEGATIVE_HINT,
    );
  },
  negativeStandard(40, [2, -2, -4, 4, 3, -3], true),
  (i) => {
    const roll = dice(41, i);
    const falls = i % 2 === 0;
    const h = roll(2, 6);
    const high = falls ? 2 * h : h + roll(2, 6);
    const a = falls ? -at([2, 1, 3], i) : at([1, 2], i);
    const start = falls ? roll(2, 9) : a * h * h + roll(3, 20);
    return q(
      `${falls ? "The height of a toy rocket in meters" : "The depth of the water in a harbor in centimeters"} is y = ${poly([a, 2], [-2 * a * h, 1], [start, 0]).replaceAll("x", "t")} at t ${falls ? "seconds" : "hours"} for 0 ≤ t ≤ ${high}. ${NEGATIVE_TASK}`,
      NEGATIVE_FIELDS(h, a, 0, high),
      NEGATIVE_HINT,
    );
  },
);

/** [situation, y with a negative rate, three other choices for y] */
const SUPPLIES: [(t: number, r: number) => string, string, string, string, string][] = [
  [
    (t, r) =>
      `A reel holds ${t} m of cable. A machine unwinds ${r} m each minute until the reel is empty.`,
    "Length of the cable on the reel, in m",
    "Length of the cable off the reel, in m",
    "Length of cable that leaves in one minute, in m",
    "Time since the start, in seconds",
  ],
  [
    (t, r) =>
      `A tank holds ${t} L of water. A pump removes ${r} L each minute until the tank is empty.`,
    "Volume of the water in the tank, in L",
    "Volume of the water that the pump removed, in L",
    "Volume that the pump removes in one minute, in L",
    "Empty space in the tank, in L",
  ],
  [
    (t, r) =>
      `A bin holds ${t} kg of grain. A belt moves ${r} kg each minute to a truck until the bin is empty.`,
    "Mass of the grain in the bin, in kg",
    "Mass of the grain in the truck, in kg",
    "Mass of the grain in the bin and the truck, in kg",
    "Time since the start, in seconds",
  ],
  [
    (t, r) =>
      `A printer has ${t} sheets of paper. It uses ${r} sheets each minute until no paper is left.`,
    "Number of sheets that are left",
    "Number of sheets that the printer used",
    "Number of sheets that the printer uses in one minute",
    "Number of printed pages, one page on each sheet",
  ],
  [
    (t, r) =>
      `A lift is ${t} m above the ground. It goes down ${r} m each minute until it is on the ground.`,
    "Height of the lift above the ground, in m",
    "Distance that the lift moved, in m",
    "Distance that the lift moves in one minute, in m",
    "Time since the start, in seconds",
  ],
];
/** [situation, y, second input, its unit] for a total, a use for each item and a number of items each hour. */
const DOUBLE_INPUTS: {
  text: (total: number, use: number, speed: number) => string;
  output: string;
  item: string;
  each: number[];
}[] = [
  {
    text: (t, u, v) =>
      `A baker has ${t} kg of flour. Each batch of bread needs ${u} kg. The baker makes ${v} batches each hour until no flour is left.`,
    output: "mass of the flour that is left, in kg",
    item: "number of batches",
    each: [2, 3, 5],
  },
  {
    text: (t, u, v) =>
      `A bus starts with ${t} L of fuel. It uses ${u} L for each kilometer and drives ${v} km each hour until no fuel is left.`,
    output: "volume of the fuel that is left, in L",
    item: "distance in km",
    each: [0.5, 0.25, 0.4],
  },
  {
    text: (t, u, v) =>
      `A cooler holds ${t} L of water. Each bottle takes ${u} L. A worker fills ${v} bottles each hour until the cooler is empty.`,
    output: "volume of the water in the cooler, in L",
    item: "number of bottles",
    each: [0.5, 2, 1.5],
  },
  {
    text: (t, u, v) =>
      `A school has ${t} sheets of paper. Each booklet needs ${u} sheets. A printer makes ${v} booklets each hour until no paper is left.`,
    output: "number of sheets that are left",
    item: "number of booklets",
    each: [4, 6, 8],
  },
];
/** [situation from a start to an end, name of y] */
const DESCENTS: [(start: string, end: string, r: number) => string, string, sign: number][] = [
  [
    (s, e, r) =>
      `A drone is ${s} m above the ground. It goes down ${r} m each minute and stops at a height of ${e} m. Let y be the height in meters.`,
    "Height y",
    1,
  ],
  [
    (s, e, r) =>
      `A submarine is at a position of ${s} m. Sea level is 0 m. It goes down ${r} m each minute and stops at a position of ${e} m. Let y be the position in meters.`,
    "Position y",
    -1,
  ],
  [
    (s, e, r) =>
      `A tank holds ${s} L of oil. A pump removes ${r} L each minute and stops when ${e} L are left. Let y be the volume of the oil in liters.`,
    "Volume y",
    1,
  ],
];
const RATE_KINDS = ["Always negative", "Always positive", "Sometimes positive, sometimes negative"];
/** Pairs of quantities. Each list has one kind of rate. */
const PAIRS: string[][] = [
  [
    "x = pages that you read, y = pages that you still have to read in one book",
    "x = constant speed for a trip of 120 km, y = time for the trip",
    "x = width of a rectangle with area 60 cm², y = its length",
    "x = distance from the start of a 10 km race, y = distance to the finish",
    "x = number of people who share one bill equally, y = amount for each person",
  ],
  [
    "x = radius of a circle, y = area of the circle",
    "x = hours of work at a fixed hourly pay, y = total pay",
    "x = side length of a square, y = perimeter of the square",
    "x = temperature in °C, y = the same temperature in °F",
    "x = edge length of a cube, y = volume of the cube",
  ],
  [
    "x = time from the throw of a ball straight up to its landing, y = height of the ball",
    "x = time during one full turn of a Ferris wheel, y = height of one seat",
    "x = width of a rectangle with perimeter 40 cm, y = area of the rectangle",
    "x = time from one high tide to the next high tide, y = depth of the water",
    "x = time from noon to noon on the next day, y = height of the sun above the horizon",
  ],
];

const negativeContexts = rotate(
  (i) => {
    const roll = dice(42, i);
    const [text, correct, ...others] = at(SUPPLIES, i);
    const r = roll(2, 9);
    const t = roll(8, 25);
    return q(
      `${text(r * t, r)} Let x be the time in minutes since the start. Select y so that the rate of change is negative. Then write a model for your y.`,
      [
        turned(Math.floor(i / 5) + i, "Quantity y with a negative rate", correct, ...others),
        ["Rate of change of y for each minute", -r],
        ["Value of y at x = 0", r * t],
        ["Greatest x in the domain", t],
      ],
      "A rate is negative when y decreases while x increases. Then find the time when the process stops.",
    );
  },
  (i) => {
    const roll = dice(43, i);
    const { text, output, item, each } = at(DOUBLE_INPUTS, i);
    const use = at(each, Math.floor(i / 4));
    const speed = 10 * roll(1, 4);
    const hours = roll(3, 8);
    return q(
      `${text(tidy(use * speed * hours), use, speed)} Let y be the ${output}. Model y in two ways. In model 1, x is the time in hours. In model 2, x is the ${item}.`,
      [
        ["Rate of change of y in model 1", -tidy(use * speed)],
        ["Greatest x in model 1", hours],
        ["Rate of change of y in model 2", -use],
        ["Greatest x in model 2", speed * hours],
      ],
      "The rate is the change of y for one unit of x. The unit of x is different in the two models. Find when y becomes 0.",
    );
  },
  (i) => {
    const roll = dice(44, i);
    const [text, name, side] = at(DESCENTS, i);
    const r = roll(3, 12);
    const t = roll(5, 14);
    const near = 5 * roll(2, 9);
    const [start, end] = side > 0 ? [near + r * t, near] : [-near, -near - r * t];
    const x = roll(2, t - 1);
    return q(
      `${text(num(start), num(end), r)} Let x be the time in minutes since the start. Write the model y = mx + b and find its domain.`,
      [
        ["Rate of change m", -r],
        ["Value b", start],
        ["Greatest x in the domain", t],
        [`${name} at x = ${x}`, start - r * x],
      ],
      "Find how much y changes in one minute. Give the rate the correct sign. The domain ends when the motion or the pump stops.",
    );
  },
  (i) => {
    const code = (i * 7 + 5) % 27;
    const kinds = [code % 3, Math.floor(code / 3) % 3, Math.floor(code / 9)];
    const lines = kinds.map((k, j) => PAIRS[k][(i + 2 * j) % 5]);
    return q(
      `Find the sign of the rate of change of y with respect to x for each pair of quantities.\n${lines.map((l, j) => `Pair ${j + 1}: ${l}.`).join("\n")}`,
      kinds.map((k, j) => pick(`Rate for pair ${j + 1}`, RATE_KINDS[k], RATE_KINDS)),
      "Let x increase from its least value to its greatest value. Follow y during this whole change.",
    );
  },
);

// ---------- 1.3 Rate patterns ----------

const TYPES = ["Linear", "Quadratic", "Neither linear nor quadratic"];
const EQUAL_RATES = "Yes, because the average rates are equal";
const LINE_TESTS = [
  EQUAL_RATES,
  "No, because the average rates are not equal",
  "No, because the changes in f(x) are not equal",
  "Yes, because the changes in f(x) are equal",
];

const ratePatterns = rotate(
  (i) => {
    const roll = dice(45, i);
    const type = i % 3;
    const width = at([2, 1, 3, 0.5], i);
    const start = roll(-4, 2);
    const first = roll(-6, 6);
    const step = roll(1, 4) * (i % 2 ? 1 : -1);
    const jumps = [
      [0, 0, 0],
      [step, step, step],
      [step, step, step + roll(1, 3) * Math.sign(step)],
    ][type];
    const rates = [first || 2];
    jumps.forEach((d, j) => rates.push(rates[j] + d));
    const xs = [0, 1, 2, 3, 4].map((j) => start + j * width);
    const ys = [roll(-8, 8)];
    rates.forEach((r, j) => ys.push(ys[j] + r * width));
    return q(
      `The table gives five values of a function f.${table("x", xs, "f(x)", ys)}Find the average rates of change between consecutive inputs. Then decide which type of function can give all five values.`,
      [
        ["Average rate on the first interval", rates[0]],
        ["Average rate on the second interval", rates[1]],
        ["Average rate on the last interval", rates[3]],
        pick("Type of function that can fit all five values", TYPES[type], TYPES),
      ],
      "Find all four average rates. Decide if they are equal. If they are not equal, check if they change by the same amount each time.",
    );
  },
  (i) => {
    const roll = dice(46, i);
    const gaps = at(
      [
        [1, 2, 4],
        [2, 1, 5],
        [1, 3, 2],
        [4, 1, 2],
        [2, 4, 1],
      ],
      i,
    );
    const linear = i % 2 === 0;
    const slope = roll(1, 6) * (roll(0, 1) ? 1 : -1);
    // In the other tables, equal changes in the output hide different rates.
    const common = gaps.includes(5) ? 10 : gaps.includes(3) ? 6 : 4;
    const jump = common * roll(1, 4) * (roll(0, 1) ? 1 : -1);
    const rates = gaps.map((g) => (linear ? slope : jump / g));
    const xs = [roll(-3, 2)];
    const ys = [roll(-9, 9)];
    gaps.forEach((g, j) => {
      xs.push(xs[j] + g);
      ys.push(ys[j] + rates[j] * g);
    });
    return q(
      `The table gives four values of a function f. The steps between the inputs are not equal.${table("x", xs, "f(x)", ys)}Find the average rate of change on each interval. Then decide if f can be linear.`,
      [
        ...rates.map((r, j): Field => [
          `Average rate from x = ${num(xs[j])} to x = ${num(xs[j + 1])}`,
          r,
        ]),
        pick("Can f be linear?", LINE_TESTS[linear ? 0 : 1], LINE_TESTS),
      ],
      "Divide each change in f(x) by its own change in x. For unequal steps, the changes in f(x) alone do not show the type.",
    );
  },
  (i) => {
    const roll = dice(47, i);
    const width = at([1, 2, 5, 3], i);
    const start = roll(-3, 3);
    const slope = roll(1, 6) * (i % 2 ? 1 : -1);
    const [first, step] = [roll(-6, 6), roll(1, 4) * (roll(0, 1) ? 1 : -1)];
    const xs = [0, 1, 2, 3].map((j) => start + j * width);
    const [a, b] = [roll(-9, 9), roll(-9, 9)];
    const g = xs.map((_, j) => a + slope * width * j);
    const h = [0, 1, 2, 3].map((j) => b + width * (first * j + (step * j * (j - 1)) / 2));
    const show = (list: number[]) => `${list.slice(0, 3).map(num).join(", ")}, ?`;
    return q(
      `The function g is linear. The function h is quadratic.\n${row("x", xs)}\ng(x): ${show(g)}\nh(x): ${show(h)}\nUse the average rates of change to find the missing outputs.`,
      [
        [`Output g(${num(xs[3])})`, g[3]],
        ["Change from the first average rate of h to the second", step],
        ["Average rate of h on the last interval", first + 2 * step],
        [`Output h(${num(xs[3])})`, h[3]],
      ],
      "For a linear function, the average rates are equal. For a quadratic function and equal input steps, the average rates change by the same amount each time.",
    );
  },
);

// ---------- 1.4 Behavior of the rate ----------

const BEHAVIORS = [
  "Positive and increasing",
  "Positive and decreasing",
  "Negative and increasing",
  "Negative and decreasing",
];
const behavior = (slope: number, bend: number) =>
  BEHAVIORS[(slope > 0 ? 0 : 2) + (bend > 0 ? 0 : 1)];
const BEHAVIOR_HINT =
  "The rate is positive where the graph rises. The rate increases where the graph is concave up. Decide the sign and the trend separately.";

const rateBehavior = rotate(
  (i) => {
    const roll = dice(48, i);
    const a = at([-1, 2, -2, 1, -0.5, 3], i);
    const h = roll(-5, 5);
    const [low, high] = [h - roll(2, 6), h + roll(1, 6)];
    // Side 1 is the part to the right of the vertex.
    const right = Math.floor(i / 2) % 2 === 1;
    const wanted = behavior(right ? a : -a, a).toLowerCase();
    return q(
      `Use h(x) = ${vertexForm(a, h, roll(1, 9) * (i % 3 ? 1 : -1))} on ${closed(low, high)}. Find the open interval where the rate of change is ${wanted}. Then describe the rate on the other side of the vertex.`,
      [
        ["Left end of the interval", right ? h : low],
        ["Right end of the interval", right ? high : h],
        pick(
          "Rate of change on the other side of the vertex",
          behavior(right ? -a : a, a),
          BEHAVIORS,
        ),
      ],
      BEHAVIOR_HINT,
    );
  },
  (i) => {
    const roll = dice(49, i);
    const c = i % 2 ? 1 : -1;
    const p = (i % 7) - 4;
    const r = p + roll(1, 2) * 2 - (i % 3 === 0 ? 1 : 0) + (i % 5 === 0 ? 1 : 0);
    const m = (p + r) / 2;
    const g = cubic(c, p, r, 0);
    const second = Math.floor(i / 2) % 2 === 1;
    const slope = -c;
    const outer = roll(0, 1) === 1;
    return q(
      `The graph shows g(x) = ${poly([2 * c, 3], [-3 * c * (p + r), 2], [6 * c * p * r, 1])}. Its turning points are ${pt([p, g(p)])} and ${pt([r, g(r)])}. Its concavity changes at x = ${num(m)}. Find the open interval where the rate of change is ${behavior(slope, second ? c : -c).toLowerCase()}. Then describe the rate on another interval. ${FRACTION}`,
      [
        ["Left end of the interval", second ? m : p],
        ["Right end of the interval", second ? r : m],
        pick(
          `Rate of change for x ${outer ? ">" : "<"} ${num(outer ? r : p)}`,
          behavior(c, outer ? c : -c),
          BEHAVIORS,
        ),
      ],
      BEHAVIOR_HINT,
      curve(p - 1, r + 1, g, "The graph of the cubic function near its two turning points."),
    );
  },
  (i) => {
    const roll = dice(50, i);
    const a = at([1, -1, -3, 2], i);
    const h = roll(-5, 6);
    const k = roll(1, 12) * (roll(0, 1) ? 1 : -1);
    const left = [h - roll(4, 6), h - roll(1, 2)];
    const right = [h + roll(1, 2), h + roll(4, 6)];
    const swap = Math.floor(i / 2) % 2 === 1;
    const parts = (swap ? [right, left] : [left, right]) as [number, number][];
    return q(
      `Let f(x) = ${vertexForm(a, h, k)}. Describe the rate of change on ${open(...parts[0])} and on ${open(...parts[1])}. Give the sign of the rate and tell if the rate increases or decreases.`,
      [
        ["Input where the rate of change is 0", h],
        ...parts.map((part, j) =>
          pick(
            `Rate on the ${j ? "second" : "first"} interval, ${open(...part)}`,
            behavior(part[0] < h ? -a : a, a),
            BEHAVIORS,
          ),
        ),
      ],
      BEHAVIOR_HINT,
    );
  },
);

// ---------- 1.5 Zeros and symmetry ----------

const PARITY = ["Even", "Odd", "Neither"];
type Terms = [coefficient: number, exponent: number][];
/** A polynomial of the given kind: 0 is even, 1 is odd, 2 is neither. */
const parityTerms = (kind: number, roll: ReturnType<typeof dice>): Terms => {
  const c = () => roll(1, 6) * (roll(0, 1) ? 1 : -1);
  const lead = roll(1, 3);
  const exponents = [
    [
      [4, 2, 0],
      [6, 2],
      [2, 0],
    ],
    [
      [3, 1],
      [5, 3, 1],
      [5, 1],
    ],
    // An odd polynomial with a constant, an even one with a linear term, and a mixed one.
    [
      [3, 1, 0],
      [4, 2, 1],
      [5, 2],
    ],
  ][kind][lead - 1];
  return exponents.map((n): [number, number] => [c(), n]);
};
const PARITY_HINT =
  "Replace each x with (−x). An even power removes the negative sign. An odd power keeps it. Compare the result with p(x) and with −p(x).";

const evenOdd = rotate(
  (i) => {
    const roll = dice(51, i);
    const code = (i * 7 + 5) % 27;
    const kinds = [code % 3, Math.floor(code / 3) % 3, Math.floor(code / 9)];
    const lines = kinds.map((k, j) => `${"abc"[j]}(x) = ${poly(...parityTerms(k, roll))}`);
    return q(
      `Classify each polynomial function as even, odd or neither. Compare the output for −x with the output for x.\n${lines.join("\n")}`,
      kinds.map((k, j) => pick(`Function ${"abc"[j]}`, PARITY[k], PARITY)),
      PARITY_HINT,
    );
  },
  (i) => {
    const roll = dice(52, i);
    const kind = (i + 1) % 3;
    const terms = parityTerms(kind, roll);
    return q(
      `Let p(x) = ${poly(...terms)}. Write p(−x) and simplify it. Give the ${terms.length} terms of p(−x) in the same order. Then classify p.`,
      [
        ...terms.map(([c, n], j): Field => [
          n ? `Coefficient of ${power(n)} in p(−x)` : `Constant term of p(−x)`,
          terms[j][1] % 2 ? -c : c,
        ]),
        pick("Type of function p", PARITY[kind], PARITY),
      ],
      PARITY_HINT,
    );
  },
  (i) => {
    const roll = dice(53, i);
    const kind = (i + 2) % 3;
    const terms = parityTerms(kind, roll).map(([c, n]): [number, number] => [c, n === 6 ? 4 : n]);
    const x = roll(1, 2) + (terms[0][1] < 5 ? roll(0, 1) : 0);
    return q(
      `Let p(x) = ${poly(...terms)}. Calculate p(${x}) and p(−${x}). Then use p(−x) for all inputs x to classify p.`,
      [
        [`p(${x})`, value(terms, x)],
        [`p(−${x})`, value(terms, -x)],
        pick("Type of function p", PARITY[kind], PARITY),
      ],
      "Write the negative input in parentheses before you calculate a power. Two outputs can suggest a type. The rule for p(−x) proves it.",
    );
  },
  (i) => {
    const roll = dice(54, i);
    const odd = i % 2 === 1;
    const [x1, x2] = [roll(1, 3), roll(4, 7)];
    const [y1, y2] = [roll(2, 15) * (roll(0, 1) ? 1 : -1), -roll(2, 15)];
    const s = odd ? -1 : 1;
    // The interval is outside the two points, so that they never contradict each other.
    const start = x2 + roll(1, 3);
    const end = start + roll(1, 4);
    const rises = Math.floor(i / 2) % 2 === 0;
    return q(
      `A polynomial function p is ${odd ? "odd" : "even"}. Its graph goes through ${pt([x1, y1])} and ${pt([-x2, y2])}. The function ${rises ? "increases" : "decreases"} on the interval ${closed(start, end)}. Use the symmetry of the graph.`,
      [
        [`p(−${x1})`, s * y1],
        [`p(${x2})`, s * y2],
        pick(
          `Behavior of p on ${closed(-end, -start)}`,
          odd === rises ? "Increasing" : "Decreasing",
          ["Increasing", "Decreasing", "Constant"],
        ),
      ],
      "An even function has symmetry across the y-axis. An odd function has symmetry about the origin. Sketch the point or the part of the graph on the other side.",
    );
  },
);

/** The complex number a + bi as text. */
const complex = (a: number, b: number) => {
  const imaginary = Math.abs(b) === 1 ? "i" : `${Math.abs(b)}i`;
  return a === 0
    ? `${b < 0 ? "−" : ""}${imaginary}`
    : `${num(a)} ${b < 0 ? "−" : "+"} ${imaginary}`;
};
const times = (m: number) => (m === 1 ? "" : ` (multiplicity ${m})`);
const named = (list: string[]) => `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
const NONREAL = "Least number of nonreal zeros, counted with multiplicity";
const DEGREE_HINT =
  "The coefficients are real. Find the conjugate of each nonreal zero. Use the same multiplicity for the conjugate. Count each zero as many times as its multiplicity.";

const leastDegree = rotate(
  (i) => {
    const roll = dice(55, i);
    const real = roll(-6, 6);
    const m = roll(1, 4);
    const imaginary = roll(2, 7) * (roll(0, 1) ? 1 : -1);
    const [a, b] = [roll(1, 5) * (roll(0, 1) ? 1 : -1), roll(1, 4) * (roll(0, 1) ? 1 : -1)];
    const extra = i % 4 === 3 ? [`x = ${num(real + 8)}`] : [];
    // One, two or three nonreal zeros. No two of them are conjugates.
    const pairs = (i % 3) + 1;
    const nonreal = [
      `x = ${complex(a, b)}`,
      `x = ${complex(0, imaginary)}`,
      `x = ${complex(a + 6, b)}`,
    ];
    const zeros = [`x = ${num(real)}${times(m)}`, ...extra, ...nonreal.slice(0, pairs)];
    return q(
      `A polynomial p with real coefficients has the zeros ${named(zeros)}. Find the other nonreal zeros that p must have. Then find the least possible degree of p.`,
      [
        [`Real part of the conjugate of ${complex(a, b)}`, a],
        [`Number that multiplies i in the conjugate of ${complex(a, b)}`, -b],
        [NONREAL, 2 * pairs],
        ["Least possible degree", m + extra.length + 2 * pairs],
      ],
      DEGREE_HINT,
    );
  },
  (i) => {
    const roll = dice(56, i);
    // Case 0 gives both members of a pair. Case 1 gives a nonreal zero with a multiplicity.
    const both = i % 2 === 0;
    const [a, b] = [roll(-5, 5), roll(1, 6)];
    const c = roll(1, 6) * (roll(0, 1) ? 1 : -1);
    const n = both ? 1 : roll(2, 3);
    const m = roll(1, 3);
    const other = i % 3 !== 0;
    const zeros = [
      `x = ${complex(a, b)}${times(n)}`,
      ...(both ? [`x = ${complex(a, -b)}`] : []),
      ...(other ? [`x = ${complex(a + 1, -b)}`] : []),
      `x = ${num(c)}${times(m)}`,
    ];
    const nonreal = 2 * n + (other ? 2 : 0);
    return q(
      `A polynomial p with real coefficients has the zeros ${named(zeros)}. Find how many nonreal zeros p must have. Then find the least possible degree of p.`,
      [
        [NONREAL, nonreal],
        ["Least possible degree", nonreal + m],
      ],
      `${DEGREE_HINT} Check if the list already has the conjugate.`,
    );
  },
  (i) => {
    const roll = dice(57, i);
    const pairs = roll(1, 2);
    const [a, b, d] = [roll(-7, 7), roll(1, 5), roll(6, 9)];
    const count = roll(2, 5);
    const spare = roll(1, 3);
    const least = 2 * pairs + count;
    const zeros = [`x = ${complex(a, b)}`, ...(pairs === 2 ? [`x = ${complex(0, -d)}`] : [])].join(
      " and ",
    );
    return q(
      `A polynomial p with real coefficients has the nonreal ${pairs === 2 ? "zeros" : "zero"} ${zeros}. Its graph meets the x-axis at ${count} different points. Find the least possible degree of p. Then use the exact degree ${least + spare} to find how many zeros of p are still unknown. Count zeros with multiplicity.`,
      [
        [NONREAL, 2 * pairs],
        ["Least possible degree", least],
        [`Zeros that are still unknown if the degree is ${least + spare}`, spare],
      ],
      "Each point on the x-axis gives a real zero. A polynomial of degree n has n complex zeros, counted with multiplicity.",
    );
  },
);

/** The factor ax − b with an exponent. */
const factor = (a: number, b: number, m: number) =>
  b === 0 ? power(m) : `(${sum([a, "x"], [-b, ""])})${m === 1 ? "" : raised(m)}`;
const ZERO_HINT =
  "Set each factor equal to zero. The exponent of the factor counts how many times the zero occurs. A factor that is never zero gives no real zero.";
const lead = (c: number) => (Math.abs(c) === 1 ? (c < 0 ? "−" : "") : num(c));

const zerosWithMultiplicity = rotate(
  (i) => {
    const roll = dice(58, i);
    const a = at([2, 3, 4, 5], i);
    const top = roll(1, 2) * (roll(0, 1) ? 1 : -1);
    const b = a === 2 || a === 4 ? (top % 2 ? top : top + Math.sign(top)) : top;
    const z = roll(1, 6) * (roll(0, 1) ? 1 : -1);
    const m = roll(1, 4);
    const n = ((m + roll(0, 2)) % 4) + 1;
    const e = roll(1, 9);
    const c = roll(2, 5) * (i % 2 ? 1 : -1);
    const parts = [factor(a, b, m), factor(1, z, n), `(x² + ${e})`];
    const list = [
      [b / a, m],
      [z, n],
    ].sort((u, v) => u[0] - v[0]);
    return q(
      `Find all real zeros of p(x) = ${lead(c)}${[0, 1, 2].map((j) => parts[(j + i) % 3]).join("")}. Give the multiplicity of each zero. ${FRACTION}`,
      [
        ["Smaller real zero", list[0][0]],
        ["Multiplicity of the smaller zero", list[0][1]],
        ["Larger real zero", list[1][0]],
        ["Multiplicity of the larger zero", list[1][1]],
      ],
      ZERO_HINT,
    );
  },
  (i) => {
    const roll = dice(59, i);
    const k = roll(2, 9);
    const outer = i % 3 === 0 ? 2 : 1;
    const m = roll(1, 4);
    const side = i % 2 ? 1 : -1;
    const c = roll(2, 6) * (roll(0, 1) ? 1 : -1);
    const square = `(x² − ${k * k})${outer === 2 ? "²" : ""}`;
    const single = factor(1, side * k, m);
    return q(
      `Find all real zeros of g(x) = ${lead(c)}${i % 4 < 2 ? square + single : single + square}. Factor completely first. Then give the multiplicity of each zero.`,
      [
        ["Smaller zero", -k],
        ["Multiplicity of the smaller zero", outer + (side < 0 ? m : 0)],
        ["Larger zero", k],
        ["Multiplicity of the larger zero", outer + (side > 0 ? m : 0)],
      ],
      "Write the difference of squares as a product of two linear factors. Then collect the equal factors.",
    );
  },
  (i) => {
    const roll = dice(60, i);
    const z = [-roll(1, 7), 0, roll(1, 7)];
    const m = [roll(1, 5), roll(1, 3), roll(1, 5)];
    // The factor x is always the first factor.
    const used = at(
      [
        [1, 0, 2],
        [0, 2],
        [1, 2, 0],
        [1, 0],
      ],
      i,
    );
    const e = roll(1, 12);
    const c = roll(1, 4) * (i % 2 ? -1 : 1);
    const text = used.map((j) => factor(1, z[j], m[j])).join("");
    const sorted = [...used].sort();
    const last = sorted.length - 1;
    // The factor x stands directly after the number.
    const front = text.startsWith("x") ? "" : at(["", `(x² + ${e})`], i);
    const back = front ? "" : `(x² + ${e})`;
    return q(
      `Find all real zeros of f(x) = ${lead(c)}${front}${text}${back}. Give the multiplicities of the least zero and of the greatest zero.`,
      [
        ["Number of different real zeros", used.length],
        ["Least real zero", z[sorted[0]]],
        ["Multiplicity of the least zero", m[sorted[0]]],
        ["Greatest real zero", z[sorted[last]]],
        ["Multiplicity of the greatest zero", m[sorted[last]]],
      ],
      `${ZERO_HINT} The factor x also gives a zero.`,
    );
  },
);

export const b55: SkillQuestions[] = [
  { id: "math.us-hs.skill.find-sums-of-geometric-series", make: seriesSums },
  { id: "math.us-hs.skill.generate-geometric-sequences", make: geometricRules },
  {
    id: "math.us-hs.skill.recover-the-first-term-from-a-finite-geometric-sum",
    make: firstTermFromSum,
  },
  { id: "math.us-hs.skill.sum-a-geometric-series-from-a-later-index", make: laterIndexSums },
  {
    id: "math.us-hs.skill.choose-the-best-function-type-to-model-sets-of-data",
    make: chooseModel,
  },
  {
    id: "math.us-hs.skill.compare-regression-fits-on-the-original-response-scale",
    make: compareFits,
  },
  { id: "math.us-hs.skill.determine-rate-of-change-sign-from-graphs", make: rateSigns },
  { id: "math.us-hs.skill.identify-function-sign-on-intervals-from-graphs", make: functionSigns },
  { id: "math.us-hs.skill.select-a-graph-that-models-a-physical-context", make: contextGraphs },
  { id: "math.us-hs.skill.compare-pointwise-rates-of-change-from-graphs", make: pointRates },
  { id: "math.us-hs.skill.compare-rates-of-change-across-intervals", make: intervalRates },
  {
    id: "math.us-hs.skill.determine-negative-rate-intervals-for-quadratics",
    make: negativeQuadratics,
  },
  { id: "math.us-hs.skill.model-negative-rate-contexts", make: negativeContexts },
  { id: "math.us-hs.skill.classify-linear-vs-quadratic-from-rate-patterns", make: ratePatterns },
  { id: "math.us-hs.skill.describe-rate-of-change-behavior-on-intervals", make: rateBehavior },
  { id: "math.us-hs.skill.classify-polynomial-functions-as-even-odd-or-neither", make: evenOdd },
  {
    id: "math.us-hs.skill.determine-least-polynomial-degree-from-zeros-and-conjugate-pairs",
    make: leastDegree,
  },
  {
    id: "math.us-hs.skill.find-real-zeros-and-multiplicities-from-factored-form",
    make: zerosWithMultiplicity,
  },
];
