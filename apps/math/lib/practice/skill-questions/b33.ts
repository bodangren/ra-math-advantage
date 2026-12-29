import { q, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
/** An exact number: top / bottom. */
type R = readonly [top: number, bottom: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** A choice field. The options have a fixed order. */
const pick = (label: string, correct: string, ...others: string[]): Field => [
  label,
  correct,
  [...new Set([correct, ...others])].sort(),
];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const reduce = (top: number, bottom: number): R => {
  const g = gcd(top, bottom) * (bottom < 0 ? -1 : 1);
  return [top / g + 0, bottom / g];
};
const plus = (a: R, b: R) => reduce(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const minus = (a: R, b: R) => plus(a, [-b[0], b[1]]);
const over = (a: R, b: R) => reduce(a[0] * b[1], a[1] * b[0]);
const value = ([top, bottom]: R) => top / bottom;
/** Term number k + 1 of the geometric sequence with first term a and ratio r. */
const power = (a: R, r: R, k: number) => reduce(a[0] * r[0] ** k, a[1] * r[1] ** k);
const geometric = (a: R, r: R, count: number) =>
  Array.from({ length: count }, (_, k) => power(a, r, k));
const arithmetic = (a: R, d: R, count: number) =>
  Array.from({ length: count }, (_, k) => plus(a, [k * d[0], d[1]]));
/** Term 1, and then each term = multiplier × previous term + constant. */
const repeated = (first: number, multiplier: number, constant: number, count = 5) => {
  const list = [first];
  while (list.length < count) list.push(tidy(multiplier * list[list.length - 1] + constant));
  return list;
};
/** Removes binary rounding errors and negative zero. */
const tidy = (x: number) => round(x, 8) + 0;

const num = (x: number) => String(tidy(x)).replace("-", "−");
const frac = ([top, bottom]: R) => (bottom === 1 ? num(top) : `${num(top)}/${bottom}`);
const listed = <T>(values: T[], show: (x: T) => string) => values.map(show).join(", ");
const joined = (values: string[]) =>
  values.length < 2
    ? values.join("")
    : `${values.slice(0, -1).join(", ")} and ${values[values.length - 1]}`;

const small = (digits: string, zero: number) => (n: number) =>
  [...String(n)].map((c) => digits[Number(c) + zero]).join("");
const sub = small("₀₁₂₃₄₅₆₇₈₉", 0);
const sup = small("⁰¹²³⁴⁵⁶⁷⁸⁹", 0);
const PREVIOUS = "aₙ₋₁";

/** A coefficient in front of a letter. The number 1 is not shown. */
const front = (c: R) =>
  c[1] !== 1
    ? c[0] < 0
      ? `−(${-c[0]}/${c[1]})`
      : `(${frac(c)})`
    : num(c[0]).replace(/^(−?)1$/, "$1");
const tail = (c: R) => (c[0] === 0 ? "" : c[0] > 0 ? ` + ${frac(c)}` : ` − ${frac([-c[0], c[1]])}`);
const linear = (p: R, c: R) => `${front(p)}n${tail(c)}`;
const outside = (a: R) => (a[1] === 1 ? num(a[0]) : `(${frac(a)})`);
const exponential = (a: R, r: R, exponent = "ⁿ⁻¹") => `${outside(a)}(${frac(r)})${exponent}`;
const START = (a: R) => `a₁ = ${frac(a)}`;
const adds = (a: R, d: R) => `${START(a)}, aₙ = ${PREVIOUS}${tail(d)}`;
const multiplies = (a: R, r: R) => `${START(a)}, aₙ = ${front(r)}${PREVIOUS}`;
const LATER = ", n ≥ 2";

const FRACTION_NOTE = "You can enter a fraction such as −3/4.";
const int = (n: number): R => [n, 1];

/** [first term, common ratio] */
const GROW: [R, R][] = (
  [
    [2, 4],
    [-9, -3],
    [6, -4],
    [3, 5],
    [5, -2],
    [-4, 6],
    [7, 3],
    [-6, 2],
    [4, -5],
    [8, -3],
    [-2, 7],
    [11, 2],
    [-5, 4],
    [9, -2],
    [3, -8],
    [12, 3],
  ] as [number, number][]
).map(([a, r]) => [int(a), int(r)]);
const SHRINK: [R, R][] = [
  [
    [36, 1],
    [1, 3],
  ],
  [
    [1024, 1],
    [-1, 8],
  ],
  [
    [400, 1],
    [1, 4],
  ],
  [
    [32, 1],
    [3, 2],
  ],
  [
    [2500, 1],
    [1, 5],
  ],
  [
    [4, 5],
    [1, 2],
  ],
  [
    [81, 1],
    [-1, 3],
  ],
  [
    [9, 16],
    [2, 3],
  ],
  [
    [72, 1],
    [1, 6],
  ],
  [
    [-8, 1],
    [1, 4],
  ],
  [
    [54, 1],
    [-2, 3],
  ],
  [
    [250, 1],
    [2, 5],
  ],
  [
    [-64, 1],
    [3, 4],
  ],
  [
    [48, 1],
    [-1, 2],
  ],
  [
    [-500, 1],
    [1, 5],
  ],
  [
    [6, 1],
    [5, 2],
  ],
];

// ---------- 289: is the sequence geometric? ----------

const VERDICTS = [
  "Geometric: all three ratios are equal",
  "Not geometric: only the first two ratios are equal",
  "Not geometric: only the last two ratios are equal",
  "Not geometric: all three ratios are different",
];
const RATIO_NAMES = [
  "Second term ÷ first term",
  "Third term ÷ second term",
  "Fourth term ÷ third term",
];
const ratiosOf = (terms: R[]) => terms.slice(1).map((t, k) => over(t, terms[k]));
const same = (a: R, b: R) => a[0] === b[0] && a[1] === b[1];
const verdict = (terms: R[]) => {
  const [a, b, c] = ratiosOf(terms);
  return VERDICTS[same(a, b) ? (same(b, c) ? 0 : 1) : same(b, c) ? 2 : 3];
};
/** Four terms. The kind gives the position in VERDICTS. */
const fourTerms = (kind: number, a: R, r: R, other: R, d: R): R[] => {
  if (kind === 3) return arithmetic(a, d, 4);
  const steps = [kind === 2 ? other : r, r, kind === 1 ? other : r];
  const terms = [a];
  for (const s of steps)
    terms.push(reduce(terms[terms.length - 1][0] * s[0], terms[terms.length - 1][1] * s[1]));
  return terms;
};
const ratioFields = (terms: R[]): Field[] => [
  ...ratiosOf(terms).map((r, k): Field => [RATIO_NAMES[k], value(r)]),
  pick("Conclusion", verdict(terms), ...VERDICTS),
];
const WHOLE_START = [5, -3, 2, 10, -7, 4, 6, -10, 3, 12, 8, -4, 9, 7, -6];
const WHOLE_RATIO = [-2, 3, 4, -3, 2, 5, -4];
const WHOLE_OTHER = [2, 6, -4, 3, 5, -5, 4];
const WHOLE_STEP = [6, 10, -8, 4, 15, 9, -5];
const PART_START: R[] = [
  [96, 1],
  [7, 3],
  [-81, 1],
  [200, 1],
  [3, 8],
  [64, 1],
  [-45, 1],
];
const PART_RATIO: R[] = [
  [1, 2],
  [-1, 3],
  [3, 2],
  [1, 4],
  [2, 3],
  [-1, 2],
  [1, 5],
  [3, 4],
];
const PART_OTHER: R[] = [
  [1, 3],
  [6, 1],
  [1, 2],
  [-1, 4],
  [2, 1],
  [1, 5],
  [-3, 1],
  [1, 4],
];
const PART_STEP: R[] = [
  [-1, 2],
  [-24, 1],
  [7, 1],
  [3, 4],
  [5, 2],
];
const TRENDS: [string, string, number, number, number, number][] = [
  ["The table gives the visitors of a museum, in thousands", "Year", 400, 1.5, 1.2, 150],
  ["The table gives the views of a video", "Hour", 250, 2, 3, 125],
  ["The table gives the mass of a sample, in grams", "Day", 800, 0.5, 0.25, -150],
  ["The table gives the value of a machine, in dollars", "Year", 5000, 0.8, 0.5, -600],
  ["The table gives the height of a melting snowman, in centimeters", "Hour", 200, 0.9, 0.8, -15],
  ["The table gives the members of a club", "Month", 128, 1.25, 1.5, 40],
  ["The table gives the balance of an account, in dollars", "Year", 1000, 1.1, 1.2, 100],
];
const decimal = (x: number): R => {
  const scale = [1, 10, 100, 1000, 10000].find((s) => Math.abs(x * s - Math.round(x * s)) < 1e-7);
  return reduce(Math.round(x * (scale ?? 1e5)), scale ?? 1e5);
};
const BOTH = ["Only sequence A", "Only sequence B", "Both sequences", "Neither sequence"];

const isGeometric = rotate(
  (i) => {
    const terms = fourTerms(
      i % 4,
      int(at(WHOLE_START, i)),
      int(at(WHOLE_RATIO, i)),
      int(at(WHOLE_OTHER, i)),
      int(at(WHOLE_STEP, i)),
    );
    return q(
      `Look at the sequence ${listed(terms, frac)}, … Divide each term by the term before it. Then decide if the four terms are geometric. ${FRACTION_NOTE}`,
      ratioFields(terms),
      "Start with the second term. Divide it by the first term, and keep the sign. Do the same for the next pairs.",
    );
  },
  (i) => {
    const terms = fourTerms(
      (i + 1) % 4,
      at(PART_START, i),
      at(PART_RATIO, i),
      at(PART_OTHER, i),
      at(PART_STEP, i),
    );
    return q(
      `Four terms of a sequence are ${listed(terms, frac)}. Find the ratio of each term to the term before it. Then decide if the terms are geometric. ${FRACTION_NOTE}`,
      ratioFields(terms),
      "To divide by a fraction, multiply by its reciprocal. Compare all the ratios, not only one pair.",
    );
  },
  (i) => {
    const kinds = at(
      [
        [0, 1],
        [3, 0],
        [0, 0],
        [2, 3],
      ],
      i,
    );
    const pair = kinds.map((kind, side) =>
      fourTerms(
        kind,
        int(at(WHOLE_START, i + 4 + 7 * side)),
        int(at(WHOLE_RATIO, i + 3 + 2 * side)),
        int(at(WHOLE_OTHER, i + 3 + 2 * side)),
        int(at(WHOLE_STEP, i + side)),
      ),
    );
    const good = pair.map((terms) => verdict(terms) === VERDICTS[0]);
    const [a, b] = pair.map(ratiosOf);
    return q(
      `Sequence A is ${listed(pair[0], frac)}, … Sequence B is ${listed(pair[1], frac)}, … Check all the ratios of consecutive terms. Which sequence is geometric? ${FRACTION_NOTE}`,
      [
        ["Sequence A: second term ÷ first term", value(a[0])],
        ["Sequence A: fourth term ÷ third term", value(a[2])],
        ["Sequence B: second term ÷ first term", value(b[0])],
        ["Sequence B: fourth term ÷ third term", value(b[2])],
        pick("Geometric sequence", BOTH[good[0] ? (good[1] ? 2 : 0) : good[1] ? 1 : 3], ...BOTH),
      ],
      "A sequence is geometric only if each term is the previous term times the same number. Check three ratios for each sequence.",
    );
  },
  (i) => {
    const [text, unit, a, r, other, d] = at(TRENDS, i);
    const k = 1 + Math.floor(i / 7);
    const terms = fourTerms((i + 3) % 4, int(a * k), decimal(r), decimal(other), int(d * k));
    return q(
      `${text}. ${terms.map((t, n) => `${unit} ${n + 1}: ${num(value(t))}`).join("; ")}. The four values are the terms of a sequence. Divide each term by the term before it. Then decide if the terms are geometric. ${FRACTION_NOTE}`,
      ratioFields(terms),
      "Divide the second value by the first value. Then use the same order for the next pairs.",
    );
  },
);

// ---------- 290: a specified term from the explicit formula ----------

const TERM_ERRORS = [
  "The exponent is not correct",
  "The sign of the power is not correct",
  "The student multiplied before the power",
  "There is no error",
];
/** [first term, ratio, term number] for each error of the student. */
const WORK: [number, number, number][] = [
  [3, 2, 8],
  [5, -2, 7],
  [2, 3, 5],
  [-5, -2, 9],
  [-4, 3, 6],
  [2, -3, 5],
  [3, -2, 6],
  [7, 2, 7],
  [6, -2, 5],
  [-3, -4, 5],
  [-2, 5, 4],
  [4, -3, 6],
  [-7, 2, 6],
  [-6, -2, 9],
  [5, 3, 5],
  [-8, 3, 5],
];

const specifiedTerm = rotate(
  (i) => {
    const [a, r] = at(GROW, i);
    const n = Math.abs(r[0]) > 5 ? 7 : 8 + (i % 3);
    return q(
      `A geometric sequence is ${listed(geometric(a, r, 4), frac)}, … Write an explicit formula for aₙ. Then use it to find a${sub(n)}, which is term ${n}. Do not round.`,
      [
        ["Common ratio r", r[0]],
        [`Exponent of r in the formula for a${sub(n)}`, n - 1],
        [`Term a${sub(n)}`, value(power(a, r, n - 1))],
      ],
      "Find the first term and the common ratio. Then count the steps from term 1 to the term that you want.",
    );
  },
  (i) => {
    const [a, r] = at(SHRINK, i);
    const n = 6 + (i % 3 === 1 ? 1 : 0);
    return q(
      `A geometric sequence is ${listed(geometric(a, r, 3), frac)}, … Write an explicit formula for aₙ. Then use it to find term ${n}. Give the exact value. ${FRACTION_NOTE}`,
      [
        ["Common ratio r", value(r)],
        [`Term ${n}`, value(power(a, r, n - 1))],
      ],
      "Divide the second term by the first term to find r. Use the first term and a power of r.",
    );
  },
  (i) => {
    const [a, r] = at(GROW, 3 * i + 5);
    const n = 4 + (i % 2);
    const m = Math.abs(r[0]) > 5 ? 6 : 7 + (i % 2);
    return q(
      `The explicit formula of a geometric sequence is aₙ = ${exponential(a, r)}. The number n is the position of the term. Find a₁, a${sub(n)} and a${sub(m)}. Do not round.`,
      [
        ["a₁", a[0]],
        [`a${sub(n)}`, value(power(a, r, n - 1))],
        [`a${sub(m)}`, value(power(a, r, m - 1))],
      ],
      "Substitute the position for n. Subtract 1 to get the exponent. Calculate the power before you multiply.",
    );
  },
  (i) => {
    const [a, r, n] = at(WORK, i);
    const kind = i % 4;
    const p = r ** (n - 1);
    const base = `(${num(r)})`;
    const work = [
      `${num(a)}${base}${sup(n)} = ${num(a * r ** n)}`,
      `${num(a)}${base}${sup(n - 1)} = ${num(a)}(${num(-p)}) = ${num(-a * p)}`,
      `${num(a)}${base}${sup(n - 1)} = (${num(a * r)})${sup(n - 1)} = ${num((a * r) ** (n - 1))}`,
      `${num(a)}${base}${sup(n - 1)} = ${num(a)}(${num(p)}) = ${num(a * p)}`,
    ][kind];
    return q(
      `A geometric sequence has first term ${num(a)} and common ratio ${num(r)}. A student uses the explicit formula to find a${sub(n)}. The work is a${sub(n)} = ${work}. Find the term yourself. Then check the work of the student.`,
      [
        ["Correct value of the power of r", p],
        [`Correct value of a${sub(n)}`, a * p],
        pick("Result of the check", TERM_ERRORS[kind], ...TERM_ERRORS),
      ],
      "Write aₙ = a₁ · rⁿ⁻¹ and substitute the numbers. Compare each step with the work of the student.",
    );
  },
);

// ---------- 291: extend a geometric sequence ----------

const extend = rotate(
  (i) => {
    const [a, r] = at(GROW, i);
    const t = geometric(a, r, 6);
    return q(
      `Find the common ratio of the geometric sequence ${listed(t.slice(0, 3), frac)}, … Then find the next three terms.`,
      [
        ["Common ratio", r[0]],
        ["Fourth term", value(t[3])],
        ["Fifth term", value(t[4])],
        ["Sixth term", value(t[5])],
      ],
      "Divide a term by the term before it. Multiply the last given term by this ratio.",
    );
  },
  (i) => {
    const [a, r] = at(SHRINK, i);
    const t = geometric(a, r, 6);
    return q(
      `Find the common ratio of the geometric sequence ${listed(t.slice(0, 3), frac)}, … Then find the next three terms. Give exact values. ${FRACTION_NOTE}`,
      [
        ["Common ratio", value(r)],
        ["Fourth term", value(t[3])],
        ["Fifth term", value(t[4])],
        ["Sixth term", value(t[5])],
      ],
      "Divide the second term by the first term. Multiply numerators and denominators separately.",
    );
  },
  (i) => {
    const [a, r] = i % 3 === 2 ? at(SHRINK, i + 4) : at(GROW, 3 * i + 2);
    const t = geometric(a, r, 6);
    return q(
      `Terms 4, 5 and 6 of a geometric sequence are ${listed(t.slice(3), frac)}. Find the common ratio. Then go backward and find the first three terms. ${FRACTION_NOTE}`,
      [
        ["Common ratio", value(r)],
        ["Term 3", value(t[2])],
        ["Term 2", value(t[1])],
        ["Term 1", value(t[0])],
      ],
      "One step forward multiplies by the ratio. Use the inverse operation for one step backward.",
    );
  },
  (i) => {
    const [a, r] = i % 2 ? at(SHRINK, 3 * i + 1) : at(GROW, 5 * i + 4);
    const t = geometric(a, r, 5).map(frac);
    const known = 1 + (i % 3 === 0 ? 1 : 0);
    const shown = t.map((x, k) => (k === known || k === known + 1 ? x : "___"));
    const hidden = [0, 1, 2, 3, 4].filter((k) => k !== known && k !== known + 1);
    const values = geometric(a, r, 5);
    return q(
      `Some terms of a geometric sequence are missing: ${shown.join(", ")}. Find the common ratio from the two known terms. Then find the missing terms. ${FRACTION_NOTE}`,
      [
        ["Common ratio", value(r)],
        ...hidden.map((k): Field => [`Term ${k + 1}`, value(values[k])]),
      ],
      "The two known terms are next to each other. Divide the right one by the left one. Multiply to go right and divide to go left.",
    );
  },
);

// ---------- 292: write the explicit formula ----------

/** [first term, ratio] where the first term is a multiple of the ratio. */
const INDEXED: [number, number][] = [
  [6, 2],
  [12, 3],
  [20, 4],
  [10, 5],
  [-6, 3],
  [14, 2],
  [24, 4],
  [-10, 2],
  [15, 3],
  [30, 5],
  [-12, 4],
  [18, 2],
  [21, 3],
  [28, 7],
  [-15, 5],
  [22, 2],
];
const DECIMALS: [number, number][] = [
  [0.5, 12],
  [100, 0.8],
  [40, -1.5],
  [2.5, 4],
  [1000, 0.2],
  [0.2, -3],
  [50, 1.2],
  [8, 2.5],
  [-20, 0.6],
];
const FORMULA = "Use the form aₙ = a · rⁿ⁻¹.";

const explicitGeometric = rotate(
  (i) => {
    const [a, r] = at(GROW, 5 * i + 1);
    return q(
      `Write an equation for term n of the geometric sequence ${listed(geometric(a, r, 3 + (i % 2)), frac)}, … ${FORMULA} The first given term is a₁.`,
      [
        ["a", a[0]],
        ["r", r[0]],
      ],
      "The formula must give the first term for n = 1. Divide two consecutive terms to find r, and keep the sign.",
    );
  },
  (i) => {
    const useDecimals = i % 2 === 1;
    const [a, r] = useDecimals ? at(DECIMALS, (i - 1) / 2).map(decimal) : at(SHRINK, i / 2 + 5);
    const show = useDecimals ? (x: R) => num(value(x)) : frac;
    return q(
      `Write an equation for term n of the geometric sequence ${listed(geometric(a, r, 3), show)}, … ${FORMULA} The first given term is a₁. ${FRACTION_NOTE}`,
      [
        ["a", value(a)],
        ["r", value(r)],
      ],
      "Divide the second term by the first term. Check the same ratio with the third term.",
    );
  },
  (i) => {
    const [a, r] = i % 2 ? at(SHRINK, 3 * i + 2) : at(GROW, 3 * i + 3);
    const first = i % 3 === 0 ? 3 : 2;
    const t = geometric(a, r, 5).slice(first - 1, first + 2);
    return q(
      `In a geometric sequence, a${sub(first)} = ${frac(t[0])}, a${sub(first + 1)} = ${frac(t[1])} and a${sub(first + 2)} = ${frac(t[2])}. Write an explicit formula for aₙ. ${FORMULA} ${FRACTION_NOTE}`,
      [
        ["a", value(a)],
        ["r", value(r)],
      ],
      "The given terms do not include the first term. Find the ratio. Then go back to term 1.",
    );
  },
  (i) => {
    const [a, r] = at(INDEXED, i);
    const c = a / r;
    const [A, B, C] = [a, r, c].map(int);
    const useN = i % 2 === 1;
    const options = useN
      ? [exponential(C, B, "ⁿ"), exponential(A, B, "ⁿ"), exponential(C, B), exponential(B, C, "ⁿ")]
      : [exponential(A, B), exponential(A, B, "ⁿ"), exponential(int(a * r), B), exponential(B, A)];
    const [correct, ...others] = options.map((x) => `aₙ = ${x}`);
    return q(
      `The first terms of a geometric sequence are ${listed(geometric(A, B, 4), frac)}, … The first term belongs to n = 1. Find the common ratio. Then choose the formula that gives all these terms.`,
      [["Common ratio", r], pick("Explicit formula", correct, ...others)],
      "Substitute n = 1 and n = 2 in each formula. Look at the exponent carefully.",
    );
  },
);

// ---------- 293: growth and decay models ----------

const TO_WHOLE = "to the nearest whole number";
/** [situation, unit, start, percent change, first year, last year, decimal places] */
const PERCENT_MODELS: [string, string, number, number, number, number, number][] = [
  ["The world population was about 7.3 billion", "billions", 7.3, 1.167, 2015, 2025, 1],
  ["A town had 24000 people", "people", 24000, 2.5, 2018, 2026, 0],
  ["A lake had 5200 fish", "fish", 5200, -6, 2020, 2027, 0],
  ["A company had 850 customers", "customers", 850, 14, 2019, 2025, 0],
  ["A forest had 9600 trees", "trees", 9600, -3.5, 2014, 2024, 0],
  ["A city had 1.3 million people", "millions", 1.3, 1.2, 2010, 2022, 2],
  ["A school had 1450 students", "students", 1450, -4, 2016, 2024, 0],
  ["A website had 3.6 million users", "millions", 3.6, 22, 2021, 2026, 1],
  ["A village had 780 people", "people", 780, -1.8, 2012, 2027, 0],
  ["A herd had 320 deer", "deer", 320, 9, 2017, 2023, 0],
  ["A reef had 64 square kilometers of living coral", "km²", 64, -7, 2015, 2025, 1],
  ["A country used 41 million phones", "millions", 41, 5.5, 2011, 2020, 1],
  ["A glacier had a volume of 18 cubic kilometers", "km³", 18, -2.4, 2008, 2023, 1],
  ["A library lent 12500 e-books", "e-books", 12500, 16, 2018, 2024, 0],
  ["A region had 2300 farms", "farms", 2300, -1.5, 2005, 2025, 0],
];
const PLACES = [TO_WHOLE, "to the nearest tenth", "to the nearest hundredth"];
/** [item, price, words for the part that it loses, the part, number of years] */
const LOSSES: [string, number, string, R, number][] = [
  ["computer system", 5000, "one-fifth", [1, 5], 6],
  ["truck", 36000, "one-sixth", [1, 6], 5],
  ["printer", 960, "one-fourth", [1, 4], 4],
  ["tractor", 48000, "one-eighth", [1, 8], 7],
  ["camera", 1350, "one-third", [1, 3], 4],
  ["boat", 27000, "one-tenth", [1, 10], 8],
  ["motorcycle", 8400, "two-fifths", [2, 5], 3],
  ["copy machine", 6200, "three-tenths", [3, 10], 5],
];
/** [situation, name of n, unit, first value, factor, term to find, places] */
const TABLE_MODELS: [string, string, string, number, number, number, number][] = [
  ["annual museum visitors, in millions", "Year", "millions", 4, 1.5, 8, 1],
  ["height of a melting snowman, in feet", "Hour", "feet", 6, 0.9, 10, 1],
  ["number of video views", "Day", "views", 500, 1.4, 9, 0],
  ["mass of a medicine in the body, in milligrams", "Hour", "mg", 80, 0.75, 9, 1],
  ["height of a bounce, in centimeters", "Bounce", "cm", 250, 0.6, 7, 1],
  ["number of cells", "Hour", "cells", 625, 1.8, 8, 0],
  ["depth of water in a leaking tank, in centimeters", "Hour", "cm", 125, 0.8, 11, 1],
];
/** [situation, first amount in dollars, change in percent, period, number of the period] */
const PAY_MODELS: [string, number, number, string, number][] = [
  ["A job pays $0.05 in month 1. The pay doubles each month", 0.05, 100, "month", 18],
  ["A tutor earns $400 in month 1. The pay increases 3% each month", 400, 3, "month", 12],
  ["A person earns $42000 in year 1. The pay increases 4.5% each year", 42000, 4.5, "year", 10],
  ["A shop earns $9000 in month 1. The income decreases 8% each month", 9000, -8, "month", 9],
  ["A club collects $150 in week 1. The amount increases 12% each week", 150, 12, "week", 8],
  ["An author earns $3200 in year 1. The income decreases 15% each year", 3200, -15, "year", 7],
  ["A game pays $0.02 in round 1. The prize triples each round", 0.02, 200, "round", 11],
];
const percentFactor = (p: number) => tidy(1 + p / 100);

const growthModels = rotate(
  (i) => {
    const [text, unit, a, p, from, to, places] = at(PERCENT_MODELS, i);
    const b = percentFactor(p);
    return q(
      `${text} in ${from}. This quantity ${p > 0 ? "increases" : "decreases"} ${Math.abs(p)}% each year. Write an equation y = a · bⁿ for the quantity n years after ${from}. Then use the equation to estimate the quantity in ${to}. Do not round b.`,
      [
        [`a (${unit})`, a],
        ["b", b],
        [`Estimate for ${to} (${unit}), ${PLACES[places]}`, round(a * b ** (to - from), places)],
      ],
      "Write 100% plus or minus the percent as a decimal. For the exponent, count the years after the first year.",
    );
  },
  (i) => {
    const [item, price, words, part, n] = at(LOSSES, i);
    const start = i < LOSSES.length ? price : price * 1.5;
    const years = i < LOSSES.length ? n : n + 2;
    const b = minus(int(1), part);
    return q(
      `A ${item} costs $${start}. Each year it loses ${words} of the value that it has at the start of the year. Write an equation y = a · bⁿ for its value in dollars after n years. Then find its value after ${years} years. For b, you can enter a fraction such as 3/7.`,
      [
        ["a (dollars)", start],
        ["b", value(b)],
        [
          `Value after ${years} years, to the nearest dollar`,
          Math.round((start * b[0] ** years) / b[1] ** years),
        ],
      ],
      "Find the part of the value that remains after one year. This part is the factor.",
    );
  },
  (i) => {
    const [text, name, unit, first, r, n, places] = at(TABLE_MODELS, i);
    const a = first * (1 + Math.floor(i / 7));
    const N = n + Math.floor(i / 7);
    const shown = geometric(int(a), decimal(r), 4);
    return q(
      `The table gives the ${text}. ${shown.map((t, k) => `${name} ${k + 1}: ${num(value(t))}`).join("; ")}. The same pattern continues. Write an equation aₙ = a₁ · rⁿ⁻¹ for ${name.toLowerCase()} n. Then use it to find the value for ${name.toLowerCase()} ${N}.`,
      [
        [`a₁ (${unit})`, a],
        ["r", r],
        [
          `Value for ${name.toLowerCase()} ${N} (${unit}), ${PLACES[places]}`,
          round(a * r ** (N - 1), places),
        ],
      ],
      "Divide each value by the value before it to find r. The table starts with n = 1, so look at the exponent.",
    );
  },
  (i) => {
    const [text, a, p, name, n] = at(PAY_MODELS, i);
    const N = n + 2 * Math.floor(i / 7);
    const r = percentFactor(p);
    return q(
      `${text}. Write an equation aₙ = a₁ · rⁿ⁻¹ for the amount in ${name} n. Then find the amount in ${name} ${N}.`,
      [
        ["a₁ (dollars)", a],
        ["r", r],
        [`Exponent of r for ${name} ${N}`, N - 1],
        [`Amount in ${name} ${N} (dollars), to the nearest cent`, round(a * r ** (N - 1), 2)],
      ],
      `The first ${name} has the first amount without a change. Count the changes before the last ${name}.`,
    );
  },
);

// ---------- 294 and 296: arithmetic formulas ----------

/** [first term, common difference] */
const STEPS: [R, R][] = (
  [
    [-2, -12],
    [38, -17],
    [23, 7],
    [5, 6],
    [45, -7],
    [-11, 5],
    [14, 9],
    [60, -8],
    [-20, -3],
    [7, 11],
    [33, -4],
    [-6, 13],
    [90, -15],
    [8, 3],
    [-17, 4],
    [52, -9],
  ] as [number, number][]
).map(([a, d]) => [int(a), int(d)]);
const PART_STEPS: [R, R][] = [
  [
    [1, 2],
    [3, 2],
  ],
  [
    [-5, 1],
    [3, 2],
  ],
  [
    [5, 2],
    [-1, 1],
  ],
  [
    [7, 3],
    [2, 3],
  ],
  [
    [3, 4],
    [-5, 4],
  ],
  [
    [-1, 5],
    [4, 5],
  ],
  [
    [4, 1],
    [-1, 3],
  ],
  [
    [-13, 4],
    [3, 4],
  ],
  [
    [11, 6],
    [5, 6],
  ],
  [
    [2, 1],
    [5, 2],
  ],
  [
    [-2, 3],
    [-7, 3],
  ],
  [
    [9, 5],
    [-2, 5],
  ],
  [
    [-3, 1],
    [1, 4],
  ],
  [
    [1, 6],
    [-1, 6],
  ],
  [
    [8, 1],
    [-3, 2],
  ],
];
/** [name of the sequence, text for the unit, first value, change] */
const STEP_STORIES: [string, string, number, number][] = [
  ["The cost to clean n rooms", ", in dollars", 75, 25],
  ["The number of views of a video after n hours", "", 175, 160],
  ["The number of seats in row n of a theater", "", 18, 4],
  ["The height of a candle after n hours", ", in millimeters", 184, -16],
  ["The number of liters in a tank after n minutes", "", 460, -35],
];
const explicitParts = (d: R, c: R): Field[] => [
  ["Coefficient of n", value(d)],
  ["Constant", value(c)],
];
const SIMPLE = "Simplify it to one term with n and one constant.";
const EXPLICIT_CHECK = [
  "Only the coefficient of n",
  "Only the constant",
  "Both the coefficient and the constant",
  "Nothing",
];

const recursiveToExplicitArithmetic = rotate(
  (i) => {
    const [a, d] = at(STEPS, i);
    return q(
      `Write an explicit formula for the sequence ${adds(a, d)}${LATER}. ${SIMPLE}`,
      explicitParts(d, minus(a, d)),
      "The recursive formula shows the first term and the common difference. Term n has n − 1 differences.",
    );
  },
  (i) => {
    const [a, d] = at(PART_STEPS, i);
    return q(
      `Write an explicit formula for the sequence ${adds(a, d)}${LATER}. ${SIMPLE} ${FRACTION_NOTE}`,
      explicitParts(d, minus(a, d)),
      "Use aₙ = a₁ + (n − 1)d. Then use the Distributive Property and combine the constants.",
    );
  },
  (i) => {
    const [name, unit, first, change] = at(STEP_STORIES, i);
    const turn = Math.floor(i / 5);
    const [a, d] = [int(first + 12 * turn), int(change + 3 * turn)];
    return q(
      `${name} is aₙ${unit}. The recursive formula is ${adds(a, d)}${LATER}. Write an explicit formula for aₙ. ${SIMPLE} Then find aₙ for n = 1 from your formula as a check.`,
      [...explicitParts(d, minus(a, d)), ["Value of the formula for n = 1", a[0]]],
      "The value for n = 1 already has no change. Subtract one change from it to find the constant.",
    );
  },
  (i) => {
    const [a, d] = at(STEPS, 3 * i + 2);
    const c = minus(a, d);
    const kind = i % 4;
    const wrong = [linear(int(-d[0]), c), linear(d, a), linear(a, d), linear(d, c)][kind];
    return q(
      `A sequence has the recursive formula ${adds(a, d)}${LATER}. A student writes the explicit formula aₙ = ${wrong}. Write the correct explicit formula. ${SIMPLE} Then decide what is wrong in the formula of the student.`,
      [
        ...explicitParts(d, c),
        pick("Wrong part of the student's formula", EXPLICIT_CHECK[kind], ...EXPLICIT_CHECK),
      ],
      "Find the first two terms from the recursive formula. An explicit formula must give the same numbers for n = 1 and n = 2.",
    );
  },
);

const recursiveParts = (a: R, k: R, name: string): Field[] => [
  ["a₁", value(a)],
  [name, value(k)],
];
const ADD = "Number d in aₙ = aₙ₋₁ + d";
const MULTIPLY = "Number r in aₙ = r · aₙ₋₁";
const RECURSIVE_CHECK = [
  "Only a₁",
  "Only the rule for the next term",
  "Both a₁ and the rule for the next term",
  "Nothing",
];

const explicitToRecursiveArithmetic = rotate(
  (i) => {
    const [a, d] = at(STEPS, i + 4);
    const c = minus(a, d);
    const reversed = i % 3 === 1;
    const text = reversed ? `${frac(c)} ${d[0] < 0 ? "−" : "+"} ${Math.abs(d[0])}n` : linear(d, c);
    return q(
      `Write a recursive formula for the sequence aₙ = ${text}. Use the form a₁ = …, aₙ = aₙ₋₁ + d for n ≥ 2. If the terms decrease, enter a negative number for d.`,
      recursiveParts(a, d, ADD),
      "Substitute n = 1 to find the first term. Then find how much aₙ changes when n increases by 1.",
    );
  },
  (i) => {
    const [a, d] = at(PART_STEPS, 2 * i + 1);
    return q(
      `Write a recursive formula for the sequence aₙ = ${linear(d, minus(a, d))}. Use the form a₁ = …, aₙ = aₙ₋₁ + d for n ≥ 2. ${FRACTION_NOTE}`,
      recursiveParts(a, d, ADD),
      "The constant in the explicit formula belongs to n = 0. Find the term for n = 1.",
    );
  },
  (i) => {
    const [name, unit, first, change] = at(STEP_STORIES, i + 2);
    const turn = Math.floor(i / 5);
    const [a, d] = [first + 7 * turn, change + 2 * turn];
    const text =
      i % 2 === 0 ? `${a} ${d < 0 ? "−" : "+"} ${Math.abs(d)}(n − 1)` : linear(int(d), int(a - d));
    return q(
      `${name} is aₙ = ${text}${unit}. Write a recursive formula for aₙ. Use the form a₁ = …, aₙ = aₙ₋₁ + d for n ≥ 2. If the values decrease, enter a negative number for d.`,
      recursiveParts(int(a), int(d), ADD),
      "Calculate the value for n = 1. Then look at the change from one value to the next.",
    );
  },
  (i) => {
    const [a, d] = at(STEPS, 5 * i + 1);
    const c = minus(a, d);
    const kind = i % 4;
    const wrong = [adds(c, d), adds(a, int(-d[0])), adds(d, c), adds(a, d)][kind];
    return q(
      `A sequence has the explicit formula aₙ = ${linear(d, c)}. A student writes the recursive formula ${wrong}${LATER}. Write the correct recursive formula with aₙ = aₙ₋₁ + d. Then decide what is wrong in the formula of the student.`,
      [
        ...recursiveParts(a, d, ADD),
        pick("Wrong part of the student's formula", RECURSIVE_CHECK[kind], ...RECURSIVE_CHECK),
      ],
      "Use the explicit formula to find the terms for n = 1 and n = 2. The recursive formula must give the same two terms.",
    );
  },
);

// ---------- 295 and 297: geometric formulas ----------

const explicitGeometricParts = (a: R, r: R): Field[] => [
  ["a in aₙ = a · rⁿ⁻¹", value(a)],
  ["r in aₙ = a · rⁿ⁻¹", value(r)],
];
/** [name of the sequence, text for the unit, first value, factor] */
const FACTOR_STORIES: [string, string, number, number][] = [
  ["The balance of an account at the beginning of year n", ", in dollars", 500, 1.05],
  ["The height of a snowman after n hours", ", in feet", 6, 0.9],
  ["The number of cells in hour n", "", 80, 1.5],
  ["The mass of a sample on day n", ", in grams", 640, 0.5],
  ["The value of a car in year n", ", in dollars", 20000, 0.8],
];
const DIVISORS: [number, number][] = [
  [48, 4],
  [162, 3],
  [-96, 2],
  [500, 5],
  [80, -2],
  [64, 8],
  [-108, 6],
  [270, -3],
];
const POWER_CHECK = ["The number before the parentheses", "The base r", "The exponent", "Nothing"];

const recursiveToExplicitGeometric = rotate(
  (i) => {
    const [a, r] = i % 2 ? at(SHRINK, 3 * i) : at(GROW, 3 * i + 1);
    return q(
      `Write an explicit formula for the sequence ${multiplies(a, r)}${LATER}. Use the form aₙ = a · rⁿ⁻¹. Then use the recursive formula to find a₄. Your explicit formula must give the same number. ${FRACTION_NOTE}`,
      [...explicitGeometricParts(a, r), ["a₄", value(power(a, r, 3))]],
      "The recursive formula shows the first term and the number that multiplies each term.",
    );
  },
  (i) => {
    const divided = i % 2 === 0;
    const [first, k] = divided ? at(DIVISORS, i / 2) : at(INDEXED, i);
    const a = int(first);
    const r = divided ? reduce(1, k) : int(k);
    const rule = divided
      ? `aₙ = ${PREVIOUS} ÷ ${k < 0 ? `(${num(k)})` : k}, n ≥ 2`
      : `aₙ₊₁ = ${front(r)}aₙ, n ≥ 1`;
    return q(
      `A sequence has the recursive formula a₁ = ${num(first)}, ${rule}. Write an explicit formula in the form aₙ = a · rⁿ⁻¹. Also find a₃ from the recursive formula. ${FRACTION_NOTE}`,
      [...explicitGeometricParts(a, r), ["a₃", value(power(a, r, 2))]],
      "Calculate the second term from the first term. By which number do you multiply to get from one term to the next?",
    );
  },
  (i) => {
    const [name, unit, first, r] = at(FACTOR_STORIES, i);
    const n = at([8, 12, 20, 6, 15, 9, 25], i);
    const a = first * (1 + Math.floor(i / 5));
    const factor = tidy(r + 0.02 * Math.floor(i / 5));
    return q(
      `${name} is aₙ${unit}. The recursive formula is a₁ = ${num(a)}, aₙ = ${num(factor)}aₙ₋₁, n ≥ 2. Write an explicit formula in the form aₙ = a · rⁿ⁻¹. How many times does term ${n} contain the factor r?`,
      [
        ...explicitGeometricParts(int(a), decimal(factor)),
        [`Number of factors r in term ${n}`, n - 1],
      ],
      "Term 1 has no factor r. Term 2 has one factor r. Continue this count.",
    );
  },
  (i) => {
    const [first, ratio] = at(INDEXED, 3 * i + 1);
    const kind = i % 4;
    // The student confuses division with multiplication only if the formula has a division.
    const [a, r] = kind === 1 ? [int(first * ratio), reduce(1, ratio)] : [int(first), int(ratio)];
    const rule = kind === 1 ? `${START(a)}, aₙ = ${PREVIOUS} ÷ ${ratio}` : multiplies(a, r);
    const wrong = [
      exponential(int(first * ratio), r),
      exponential(a, int(ratio)),
      exponential(a, r, "ⁿ"),
      exponential(a, r),
    ][kind];
    return q(
      `A sequence has the recursive formula ${rule}${LATER}. A student writes the explicit formula aₙ = ${wrong}. Compare the first two terms. Write the correct explicit formula with the exponent n − 1. Then decide what is wrong in the formula of the student. ${FRACTION_NOTE}`,
      [
        ...explicitGeometricParts(a, r),
        pick("Wrong part of the student's formula", POWER_CHECK[kind], ...POWER_CHECK),
      ],
      "For n = 1, the explicit formula must give a₁. Check this for the formula of the student. Then check n = 2.",
    );
  },
);

const GEOMETRIC_FORM = "Use the form a₁ = …, aₙ = r · aₙ₋₁ for n ≥ 2.";
const explicitToRecursiveGeometric = rotate(
  (i) => {
    const [a, r] = at(GROW, 5 * i + 3);
    return q(
      `Write a recursive formula for the sequence aₙ = ${exponential(a, r)}. ${GEOMETRIC_FORM} Then use your recursive formula to find a₃.`,
      [...recursiveParts(a, r, MULTIPLY), ["a₃", value(power(a, r, 2))]],
      "Substitute n = 1 to find the first term. A power with exponent 0 is equal to 1.",
    );
  },
  (i) => {
    const [a, r] = i % 2 ? at(DECIMALS, (i - 1) / 2).map(decimal) : at(SHRINK, i / 2 + 7);
    const text = i % 2 ? `${num(value(a))}(${num(value(r))})ⁿ⁻¹` : exponential(a, r);
    return q(
      `Write a recursive formula for the sequence aₙ = ${text}. ${GEOMETRIC_FORM} Then use your recursive formula to find a₂. ${FRACTION_NOTE}`,
      [...recursiveParts(a, r, MULTIPLY), ["a₂", value(power(a, r, 1))]],
      "Find the terms for n = 1 and n = 2. By which number do you multiply the first term to get the second term?",
    );
  },
  (i) => {
    const [a, r] = at(INDEXED, i + 3);
    return q(
      `Write a recursive formula for the sequence aₙ = ${exponential(int(a / r), int(r), "ⁿ")}. The first term belongs to n = 1. ${GEOMETRIC_FORM}`,
      recursiveParts(int(a), int(r), MULTIPLY),
      "Look at the exponent. It is n, not n − 1. Substitute n = 1 to find the first term.",
    );
  },
  (i) => {
    const [first, ratio] = at(INDEXED, 5 * i + 2);
    const [a, r] = [int(first), int(ratio)];
    const kind = i % 4;
    const wrong = [
      multiplies(int(first * ratio), r),
      adds(a, r),
      multiplies(r, a),
      multiplies(a, r),
    ][kind];
    return q(
      `A sequence has the explicit formula aₙ = ${exponential(a, r)}. A student writes the recursive formula ${wrong}${LATER}. Write the correct recursive formula with aₙ = r · aₙ₋₁. Then decide what is wrong in the formula of the student.`,
      [
        ...recursiveParts(a, r, MULTIPLY),
        pick("Wrong part of the student's formula", RECURSIVE_CHECK[kind], ...RECURSIVE_CHECK),
      ],
      "Use the explicit formula to find the terms for n = 1 and n = 2. The recursive formula must give the same two terms.",
    );
  },
);

// ---------- 298: both directions, both types ----------

/** Four explicit formulas for a recursive formula, the correct one first. */
const explicitOptions = (isGeometric: boolean, a: R, k: R) =>
  (isGeometric
    ? [exponential(a, k), exponential(a, k, "ⁿ"), exponential(k, a), linear(k, minus(a, k))]
    : [linear(k, minus(a, k)), linear(k, a), linear(a, k), exponential(a, k)]
  ).map((x) => `aₙ = ${x}`);
/** Four recursive formulas for an explicit formula, the correct one first. */
const recursiveOptions = (isGeometric: boolean, a: R, k: R) =>
  isGeometric
    ? [multiplies(a, k), multiplies(reduce(a[0] * k[0], 1), k), adds(a, k), multiplies(k, a)]
    : [adds(a, k), adds(minus(a, k), k), multiplies(a, k), adds(k, minus(a, k))];
const matchField = (part: number, toExplicit: boolean, options: string[]) =>
  pick(
    `Part ${part}: ${toExplicit ? "explicit" : "recursive"} formula`,
    options[0],
    ...options.slice(1),
  );
const bothKinds = (i: number) => ({
  step: at(STEPS, 3 * i + 5),
  factor: at(i % 3 === 1 ? SHRINK : GROW, 5 * i + 6),
});

const bothFormulas = rotate(
  (i) => {
    const {
      step: [a, d],
      factor: [b, r],
    } = bothKinds(i);
    return q(
      `Change each formula to the other form. Part 1: ${adds(a, d)}${LATER}. Write aₙ = pn + c. Part 2: aₙ = ${exponential(b, r)}. Write a₁ and aₙ = r · aₙ₋₁ for n ≥ 2. ${FRACTION_NOTE}`,
      [
        ["Part 1: p", value(d)],
        ["Part 1: c", value(minus(a, d))],
        ["Part 2: a₁", value(b)],
        ["Part 2: r", value(r)],
      ],
      "First decide if each sequence adds or multiplies. For part 1, use a₁ + (n − 1)d. For part 2, substitute n = 1.",
    );
  },
  (i) => {
    const {
      step: [a, d],
      factor: [b, r],
    } = bothKinds(i + 7);
    return q(
      `Change each formula to the other form. Part 1: ${multiplies(b, r)}${LATER}. Write aₙ = a · rⁿ⁻¹. Part 2: aₙ = ${linear(d, minus(a, d))}. Write a₁ and aₙ = aₙ₋₁ + d for n ≥ 2. ${FRACTION_NOTE}`,
      [
        ["Part 1: a", value(b)],
        ["Part 1: r", value(r)],
        ["Part 2: a₁", value(a)],
        ["Part 2: d", value(d)],
      ],
      "In part 1, use the first term and the common ratio. In part 2, find the term for n = 1 and the change from term to term.",
    );
  },
  (i) => {
    const [a, d] = at(STEPS, i);
    const [first, ratio] = at(INDEXED, i + 5);
    const [b, r] = [int(first), int(ratio)];
    const step = { given: [adds(a, d) + LATER, `aₙ = ${linear(d, minus(a, d))}`], a, k: d };
    const factor = { given: [multiplies(b, r) + LATER, `aₙ = ${exponential(b, r)}`], a: b, k: r };
    const parts = i % 2 ? [step, factor] : [factor, step];
    const directions = [i % 4 < 2, i % 4 === 1 || i % 4 === 2];
    return q(
      `Match each formula with the other form of the same sequence. Part 1: ${parts[0].given[directions[0] ? 0 : 1]}. Part 2: ${parts[1].given[directions[1] ? 0 : 1]}. In each recursive option, the rule is for n ≥ 2.`,
      parts.map((p, k) =>
        matchField(
          k + 1,
          directions[k],
          (directions[k] ? explicitOptions : recursiveOptions)(p === factor, p.a, p.k),
        ),
      ),
      "Calculate the first two or three terms from the given formula. The correct option gives the same terms.",
    );
  },
  (i) => {
    const [name, unit, first, change] = at(STEP_STORIES, i);
    const [story, measure, start, r] = at(FACTOR_STORIES, i + 1 + Math.floor(i / 5));
    const turn = Math.floor(i / 5);
    const [a, d] = [first + 9 * turn, change + turn];
    const toExplicit = i % 2 === 0;
    const b = start * (1 + turn);
    return toExplicit
      ? q(
          `Part 1: ${name} is aₙ${unit}. The rule is ${adds(int(a), int(d))}${LATER}. Write an explicit formula aₙ = pn + c. Part 2: ${story} is aₙ = ${num(b)}(${num(r)})ⁿ⁻¹${measure}. Write a recursive formula aₙ = r · aₙ₋₁ for n ≥ 2.`,
          [
            ["Part 1: p", d],
            ["Part 1: c", a - d],
            ["Part 2: a₁", b],
            ["Part 2: r", r],
          ],
          "One situation adds the same number each time. The other situation multiplies by the same number each time.",
        )
      : q(
          `Part 1: ${name} is aₙ = ${linear(int(d), int(a - d))}${unit}. Write a recursive formula aₙ = aₙ₋₁ + d for n ≥ 2. Part 2: ${story} is aₙ${measure}. The rule is a₁ = ${num(b)}, aₙ = ${num(r)}aₙ₋₁${LATER}. Write an explicit formula aₙ = a · rⁿ⁻¹.`,
          [
            ["Part 1: a₁", a],
            ["Part 1: d", d],
            ["Part 2: a", b],
            ["Part 2: r", r],
          ],
          "In part 1, calculate the value for n = 1. In part 2, look at the number that multiplies the previous term.",
        );
  },
);

// ---------- 299: terms from a recursive rule ----------

/** [first term, multiplier, constant] */
const MIXED_RULES: [number, number, number][] = [
  [12, 3, -21],
  [13, -2, -3],
  [3, 2, 1],
  [48, -0.5, 8],
  [5, -3, 4],
  [2, 4, -5],
  [-4, 2, 7],
  [40, 0.5, 6],
  [1, -2, 9],
  [-3, 3, 5],
  [64, -0.5, -4],
  [10, 2, -12],
  [-1, -4, 2],
  [6, 5, -20],
  [100, 0.5, -10],
];
const ONE_OPERATION: [number, number, number][] = [
  [23, 1, 7],
  [8, 2.5, 0],
  [41, 1, -13],
  [-3, 4, 0],
  [-15, 1, 6],
  [80, -0.5, 0],
  [2.4, 1, 1.7],
  [7, -3, 0],
  [5, 1, -2.5],
  [500, 0.2, 0],
  [-9, 1, -11],
  [6, 1.5, 0],
  [30, 1, -4.5],
  [-2, -5, 0],
  [1.25, 1, 0.75],
];
const FRACTION_RULES: [R, R, R][] = [
  [
    [1, 2],
    [1, 1],
    [3, 2],
  ],
  [
    [27, 1],
    [1, 3],
    [0, 1],
  ],
  [
    [5, 1],
    [1, 2],
    [1, 1],
  ],
  [
    [5, 6],
    [1, 1],
    [-1, 3],
  ],
  [
    [16, 1],
    [-3, 4],
    [0, 1],
  ],
  [
    [4, 1],
    [1, 2],
    [-3, 1],
  ],
  [
    [7, 4],
    [1, 1],
    [5, 4],
  ],
  [
    [9, 1],
    [-2, 3],
    [0, 1],
  ],
  [
    [1, 1],
    [-1, 2],
    [2, 1],
  ],
  [
    [-2, 5],
    [1, 1],
    [4, 5],
  ],
  [
    [8, 1],
    [3, 2],
    [0, 1],
  ],
  [
    [6, 1],
    [1, 3],
    [2, 1],
  ],
  [
    [11, 3],
    [1, 1],
    [-4, 3],
  ],
  [
    [25, 1],
    [2, 5],
    [0, 1],
  ],
  [
    [-6, 1],
    [1, 2],
    [5, 1],
  ],
];
/** [situation, name of n, unit, first value, multiplier, constant] */
const RULE_STORIES: [string, string, string, number, number, number][] = [
  [
    "A tank has 96 liters in hour 1. Each hour, half of the water flows out. Then a pump adds 20 liters",
    "hour",
    "liters",
    96,
    0.5,
    20,
  ],
  [
    "A pond has 200 fish in year 1. Each year, the number of fish doubles. Then people catch 150 fish",
    "year",
    "fish",
    200,
    2,
    -150,
  ],
  [
    "A tower puzzle needs 1 move for 1 disk. For each new disk, the number of moves doubles and increases by 1",
    "disk",
    "moves",
    1,
    2,
    1,
  ],
  [
    "A club has 72 members in month 1. Each month, half of the members stay. Then 20 new members come",
    "month",
    "members",
    72,
    0.5,
    20,
  ],
  [
    "A patient has 80 mg of a medicine in the body on day 1. Each day, 25% remains. Then the patient takes 40 mg",
    "day",
    "mg",
    80,
    0.25,
    40,
  ],
];
const ruleText = (m: R, c: R) => `${front(m)}${PREVIOUS}${tail(c)}`;
const decimalRule = (m: number, c: number) =>
  `${m === 1 ? "" : num(m)}${PREVIOUS}${c === 0 ? "" : c > 0 ? ` + ${num(c)}` : ` − ${num(-c)}`}`;
const nextFour = (list: number[]): Field[] =>
  list.slice(1, 5).map((x, k): Field => [`a${sub(k + 2)}`, x]);
const WRITE_FIVE = "The first term is given. Find the next four terms.";

const termsFromRule = rotate(
  (i) => {
    const [a, m, c] = at(ONE_OPERATION, i);
    return q(
      `Find the first five terms of the sequence a₁ = ${num(a)}, aₙ = ${decimalRule(m, c)}${LATER}. ${WRITE_FIVE} Do not round.`,
      nextFour(repeated(a, m, c)),
      "The symbol aₙ₋₁ is the term immediately before aₙ. Use a₁ to find a₂.",
    );
  },
  (i) => {
    const [a, m, c] = at(MIXED_RULES, i);
    return q(
      `Find the first five terms of the sequence a₁ = ${num(a)}, aₙ = ${decimalRule(m, c)}${LATER}. ${WRITE_FIVE} Do not round.`,
      nextFour(repeated(a, m, c)),
      "Multiply the previous term first. Then add or subtract the constant.",
    );
  },
  (i) => {
    const [a, m, c] = at(FRACTION_RULES, i);
    const list = [a];
    while (list.length < 5)
      list.push(plus(reduce(m[0] * list[list.length - 1][0], m[1] * list[list.length - 1][1]), c));
    return q(
      `Find the first five terms of the sequence ${START(a)}, aₙ = ${ruleText(m, c)}${LATER}. ${WRITE_FIVE} ${FRACTION_NOTE}`,
      nextFour(list.map(value)),
      "Substitute the previous term for aₙ₋₁. Use a common denominator when you add or subtract.",
    );
  },
  (i) => {
    const [text, name, unit, first, m, c] = at(RULE_STORIES, i);
    const turn = Math.floor(i / 5);
    if (turn === 0) {
      return q(
        `${text}. The recursive rule is a₁ = ${num(first)}, aₙ = ${decimalRule(m, c)}${LATER}. Find the values for ${name} 2 to ${name} 5. Do not round.`,
        repeated(first, m, c)
          .slice(1)
          .map((x, k): Field => [`Value for ${name} ${k + 2} (${unit})`, x]),
        "Use the value that you know to find the next one. Do the multiplication first.",
      );
    }
    // The other turns have a rule without a situation. The constant is written first.
    const [a, k, s] = [
      at([4, 18, -2, 11, 32, -5, 9, 20, 7, -8], i - 5),
      at([-2, -0.5, 3, -3, 0.5], i),
      at([10, 15, -7, 6, 25, -11, 14], i),
    ];
    return q(
      `A sequence has the first term a₁ = ${num(a)}. For n ≥ 2, the rule is aₙ = ${num(s)} ${k < 0 ? "−" : "+"} ${Math.abs(k) === 1 ? "" : num(Math.abs(k))}aₙ₋₁. Find a₂, a₃, a₄ and a₅. Do not round.`,
      nextFour(repeated(a, k, s)),
      "Follow the order of operations. Put a negative term in parentheses when you substitute it.",
    );
  },
);

// ---------- 300 and 301: write a recursive formula ----------

// The first term and the change are never equal. Then aₙ = k · n cannot give the same terms.
const RULE_FORMS = ["aₙ = aₙ₋₁ + k", "aₙ = k · aₙ₋₁", "aₙ = k · n"];
const ruleFields = (isGeometric: boolean, a: R, k: R): Field[] => [
  ["a₁", value(a)],
  ["Form of the recursive rule for n ≥ 2", RULE_FORMS[isGeometric ? 1 : 0], RULE_FORMS],
  ["k", value(k)],
];
const RULE_NOTE =
  "The number k is the same for all terms. It can be negative, or a fraction such as −3/4.";
const point = (n: number, y: string) => `(${n}, ${y})`;
/** [first term, change, number of points] that a student can read from a grid of whole units */
const GRAPH_STEPS: [number, number, number][] = [
  [3, -1, 7],
  [-4, 3, 4],
  [2, 1, 6],
  [-5, 1.5, 6],
  [2.5, -1, 7],
  [5, -2, 5],
  [-3, 0.5, 6],
  [9, -3, 4],
  [-6, 2, 6],
  [4, -1.5, 5],
  [1, 2, 5],
  [-2, -1, 6],
  [6, -0.5, 7],
  [-7, 4, 4],
  [0.5, 1.5, 5],
];
const GRAPH_FACTORS: [number, R, number][] = [
  [1, [2, 1], 4],
  [9, [1, 3], 3],
  [-1, [-2, 1], 4],
  [8, [1, 2], 4],
  [1, [3, 1], 3],
  [-8, [1, 2], 4],
  [4, [3, 2], 3],
  [8, [-1, 2], 4],
  [0.5, [2, 1], 5],
  [-9, [1, 3], 3],
  [2, [-2, 1], 3],
  [-1, [2, 1], 4],
  [10, [1, 2], 3],
  [1, [-3, 1], 3],
  [-9, [-1, 3], 3],
];
const dots = (terms: R[]): Chart => ({
  kind: "scatter",
  points: terms.map((t, k) => [k + 1, value(t)]),
  description: `Separate points at ${terms.map((t, k) => point(k + 1, num(value(t)))).join(", ")}.`,
});
const FROM_GRAPH =
  "The horizontal axis shows the term number n. The vertical axis shows the term aₙ. The sequence is arithmetic or geometric.";
/** Gives the points in a different order, so the student must use the term numbers. */
const shuffled = (texts: string[], i: number) =>
  texts.map((_, k) => texts[(k * 2 + i) % texts.length]);

const recursiveFromGraph = rotate(
  (i) => {
    const [a, d, count] = at(GRAPH_STEPS, i);
    return q(
      `The graph shows the first ${count} terms of a sequence. ${FROM_GRAPH} Read the points and write a recursive formula. ${RULE_NOTE}`,
      ruleFields(false, decimal(a), decimal(d)),
      "Read the height of the point above n = 1. Then compare the heights of the next points.",
      dots(arithmetic(decimal(a), decimal(d), count)),
    );
  },
  (i) => {
    const [a, r, count] = at(GRAPH_FACTORS, i);
    return q(
      `The graph shows the first ${count} terms of a sequence. ${FROM_GRAPH} Read the points and write a recursive formula. ${RULE_NOTE}`,
      ruleFields(true, decimal(a), r),
      "Write the heights from left to right. Check the differences and the ratios of these numbers.",
      dots(geometric(decimal(a), r, count)),
    );
  },
  (i) => {
    const [a, d] = i % 2 ? at(PART_STEPS, i) : at(STEPS, i + 1);
    const terms = arithmetic(a, d, 5);
    return q(
      `A discrete graph of a sequence has only these points: ${shuffled(
        terms.map((t, k) => point(k + 1, frac(t))),
        i,
      ).join(", ")}. ${FROM_GRAPH} Write a recursive formula. ${RULE_NOTE}`,
      ruleFields(false, a, d),
      "Put the points in the order of the term numbers. Then look at the second coordinates.",
    );
  },
  (i) => {
    const [a, r] = i % 2 ? at(SHRINK, i) : at(GROW, i + 1);
    const terms = geometric(a, r, 5);
    return q(
      `A discrete graph of a sequence has only these points: ${shuffled(
        terms.map((t, k) => point(k + 1, frac(t))),
        i,
      ).join(", ")}. ${FROM_GRAPH} Write a recursive formula. ${RULE_NOTE}`,
      ruleFields(true, a, r),
      "The first coordinate is the term number. Find the first term. Then compare each term with the term before it.",
    );
  },
);

/** [text before the table, name of n, first value, constant change or factor, true for a factor] */
const VALUE_TABLES: [string, string, number, number, boolean][] = [
  ["a video has this number of views", "Hour", 90, 175, false],
  ["a snowman has this height in feet", "Hour", 6, 0.9, true],
  ["a theater has this number of seats", "Row", 22, 3, false],
  ["a folded paper has this number of sections", "Fold", 2, 2, true],
  ["a candle has this height in centimeters", "Hour", 24, -1.5, false],
  ["a ball has this height in centimeters", "Bounce", 250, 0.6, true],
  ["a saver has this amount in dollars", "Week", 60, 15, false],
  ["a machine has this value in dollars", "Year", 8000, 0.75, true],
  ["a tank has this amount of water in liters", "Minute", 90, -7.5, false],
  ["a colony has this number of cells", "Day", 160, 1.5, true],
  ["a runner has this distance in kilometers", "Week", 4, 1.25, false],
  ["a family tree has this number of ancestors", "Generation", 2, 2, true],
  ["a stack has this height in millimeters", "Book", 38, 26, false],
  ["a sample has this mass in grams", "Day", 640, 0.25, true],
  ["a taxi ride has this cost in dollars", "Kilometer", 5.5, 2.25, false],
];
const recursiveFromTerms = rotate(
  (i) => {
    const isFactor = i % 2 === 1;
    const [a, k] = isFactor ? at(GROW, i) : at(STEPS, i);
    const terms = (isFactor ? geometric : arithmetic)(a, k, 4);
    return q(
      `Write a recursive formula for the sequence ${listed(terms, frac)}, … The first given term is a₁. ${RULE_NOTE}`,
      ruleFields(isFactor, a, k),
      "Find the differences between consecutive terms. If they are not equal, find the ratios.",
    );
  },
  (i) => {
    const isFactor = i % 2 === 0;
    const [a, k] = isFactor ? at(SHRINK, i) : at(PART_STEPS, i);
    const terms = (isFactor ? geometric : arithmetic)(a, k, 4);
    return q(
      `Write a recursive formula for the sequence ${listed(terms, frac)}, … The first given term is a₁. ${RULE_NOTE}`,
      ruleFields(isFactor, a, k),
      "Compare the second term with the first term in two ways: subtract and divide. Test each result with the other terms.",
    );
  },
  (i) => {
    const [text, name, first, change, isFactor] = at(VALUE_TABLES, i);
    const [a, k] = [decimal(first), decimal(change)];
    const terms = (isFactor ? geometric : arithmetic)(a, k, 4);
    const pairsText = terms.map((t, n) => `${name} ${n + 1}: ${num(value(t))}`).join("; ");
    return q(
      `In an example, ${text}. ${pairsText}. The pattern continues. Write a recursive formula for the value aₙ in ${name.toLowerCase()} n. ${RULE_NOTE}`,
      ruleFields(isFactor, a, k),
      "The first value in the table is a₁. Find what you do to each value to get the next one.",
    );
  },
  (i) => {
    const isFactor = i % 2 === 0;
    const [a, k] = isFactor ? at(DECIMALS, i / 2).map(decimal) : at(STEPS, 3 * i + 1);
    const terms = (isFactor ? geometric : arithmetic)(a, k, 5);
    const start = 2 + (i % 2);
    return q(
      `The first four terms of a sequence are ${listed(terms.slice(0, 4), (t) => num(value(t)))}. The sequence is arithmetic or geometric. Write a recursive formula. ${RULE_NOTE} Then use the formula to find a₅.`,
      [...ruleFields(isFactor, a, k), ["a₅", value(terms[4])]],
      `Look at the change from a${sub(start - 1)} to a${sub(start)}. Is it an addition or a multiplication that also works for the next terms?`,
    );
  },
);

// ---------- 302: percentile rank ----------

const RANK_RULE =
  "The percentile rank of a score is the percent of all scores that are below it. Equal scores are not below it.";
const NEAREST = "to the nearest whole number";
const rankOf = (below: number, total: number) => Math.round((100 * below) / total);
const GROUPS = ["bands", "runners", "teams", "students", "dancers"];
const NAMES = ["Ana", "Ben", "Chen", "Dina", "Eli", "Fay", "Gus", "Hana", "Ivan", "Jo"];
/** Different scores in a mixed order. */
const scores = (i: number, count: number) =>
  Array.from(
    { length: count },
    (_, k) => 41 + (i % 7) + (count > 15 ? 2 : 3) * ((k * 7 + i * 5) % count) + (k % 2),
  );
/** [total, number below] */
const RANK_COUNTS: [number, number][] = [
  [50, 40],
  [25, 19],
  [30, 27],
  [16, 12],
  [60, 21],
  [45, 31],
  [80, 52],
  [12, 7],
  [75, 60],
  [36, 11],
  [150, 96],
  [18, 13],
  [90, 34],
  [64, 48],
  [110, 83],
];

const percentileRank = rotate(
  (i) => {
    const count = at([12, 10, 15, 12, 20], i);
    const list = scores(i, count);
    const s = list[(3 * i + 2) % count];
    const below = list.filter((x) => x < s).length;
    return q(
      `${count} ${at(GROUPS, i)} have these scores: ${list.join(", ")}. One of them has the score ${s}. Find its percentile rank. ${RANK_RULE}`,
      [
        ["Number of scores below it", below],
        [`Percentile rank, ${NEAREST}`, rankOf(below, count)],
      ],
      "Mark each score that is less than the given score. Compare this count with the number of all scores.",
    );
  },
  (i) => {
    const [total, below] = at(RANK_COUNTS, i);
    const name = at(NAMES, i);
    const above = total - below - 1;
    return q(
      `In a competition, ${below} people have a lower score than ${name}. ${above} people have a higher score. No other person has the same score as ${name}. Find the percentile rank of ${name}. ${RANK_RULE}`,
      [
        ["Number of all scores", total],
        [`Percentile rank of ${name}, ${NEAREST}`, rankOf(below, total)],
      ],
      `The score of ${name} is also one of the scores. Find the total first.`,
    );
  },
  (i) => {
    const counts = [2, 3, 1, 4, 2].map((c, k) => c + ((i * (k + 2) + k) % 4));
    const total = counts.reduce((a, b) => a + b, 0);
    const first = 4 + (i % 5);
    const [low, high] = i % 2 ? [1, 4] : [2, 3];
    const below = (k: number) => counts.slice(0, k).reduce((a, b) => a + b, 0);
    const text = counts.map((c, k) => `score ${first + k}: ${c} students`).join("; ");
    return q(
      `The table gives the results of a quiz: ${text.replaceAll(": 1 students", ": 1 student")}. Find the percentile ranks of the scores ${first + low} and ${first + high}. ${RANK_RULE}`,
      [
        ["Number of all students", total],
        [`Percentile rank of score ${first + low}, ${NEAREST}`, rankOf(below(low), total)],
        [`Percentile rank of score ${first + high}, ${NEAREST}`, rankOf(below(high), total)],
      ],
      "Each student has one score. Add the numbers of students with a lower score. Do not add the scores.",
    );
  },
  (i) => {
    const [t1, b1] = at(RANK_COUNTS, i);
    // Every third question has two groups with the same rank.
    const [t2, b2] = i % 3 === 2 ? [2 * t1, 2 * b1] : at(RANK_COUNTS, i + 4);
    const [one, two] = [at(NAMES, i), at(NAMES, i + 3)];
    const [r1, r2] = [rankOf(b1, t1), rankOf(b2, t2)];
    const answer = r1 === r2 ? "The ranks are equal" : r1 > r2 ? one : two;
    return q(
      `${one} is in a group of ${t1} people, and ${b1} of them have a lower score than ${one}. ${two} is in a group of ${t2} people, and ${b2} of them have a lower score than ${two}. Each group includes the named person. Find the two percentile ranks. Who has the higher rank? ${RANK_RULE}`,
      [
        [`Percentile rank of ${one}, ${NEAREST}`, r1],
        [`Percentile rank of ${two}, ${NEAREST}`, r2],
        pick("Higher percentile rank", answer, one, two, "The ranks are equal"),
      ],
      "Divide the number of lower scores by the number of people in the same group. Then write a percent.",
    );
  },
);

// ---------- 304 and 306: mean, median and mode ----------

const NO_MODE = "No mode";
const modesOf = <T extends string | number>(list: T[]) => {
  const values = [...new Set(list)];
  const count = (v: T) => list.filter((x) => x === v).length;
  const most = Math.max(...values.map(count));
  return { most, modes: most === 1 ? [] : values.filter((v) => count(v) === most) };
};
const byValue = (a: number, b: number) => a - b;
const medianOf = (list: number[]) => {
  const s = [...list].sort(byValue);
  const half = s.length / 2;
  return tidy(s.length % 2 ? s[Math.floor(half)] : (s[half - 1] + s[half]) / 2);
};
const meanOf = (list: number[]) => round(list.reduce((a, b) => a + b, 0) / list.length);
const modeField = (list: (string | number)[], show: (x: string | number) => string): Field => {
  const order = [...new Set(list)].sort((a, b) =>
    typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b)),
  );
  const { modes } = modesOf(list);
  const inOrder = order.filter((x) => modes.includes(x));
  const others = order.filter((x) => !modes.includes(x));
  const text = (xs: (string | number)[]) => joined(xs.map(show));
  const correct = modes.length ? text(inOrder) : NO_MODE;
  // The other value is the greatest or the least one, so the place of the answer changes.
  const other = others[(order.indexOf(modes[0]) + list.length) % 2 ? 0 : others.length - 1];
  const pair = order.filter((x) => x === modes[0] || x === other);
  const wrong =
    modes.length === 0
      ? [
          text([order[0]]),
          text([order[order.length - 1]]),
          text([order[0], order[order.length - 1]]),
        ]
      : modes.length === 1
        ? [NO_MODE, text([other]), text(pair)]
        : modes.length === 2
          ? [NO_MODE, text([inOrder[0]]), text([inOrder[1]])]
          : [NO_MODE, text([inOrder[2]]), text(inOrder.slice(0, 2))];
  return pick("Mode or modes", correct, ...wrong);
};
const MODE_NOTE = "If each value occurs only one time, the data set has no mode.";
const shownNumber = (x: string | number) => (typeof x === "number" ? num(x) : x);
/** The patterns give one mode, two modes or no mode. */
const ODD_PATTERNS = [
  [3, 5, 8, 1, 4, 11, 3],
  [6, 0, 9, 2, 13, 5, 7],
  [9, 9, 2, 7, 2, 0, 4],
  [4, 10, 4, 6, 1, 7, 4],
  [12, 3, 8, 0, 5],
  [2, 7, 7, 3, 2],
];
const EVEN_PATTERNS = [
  [5, 14, 0, 9, 14, 3, 8, 6, 2, 11],
  [7, 1, 12, 4, 9, 2],
  [6, 6, 0, 10, 3, 10],
  [11, 4, 4, 8, 1, 15],
  [1, 13, 9, 5, 1, 13, 7, 3, 10, 6],
];
/** [unit or name, first value, scale] */
const CENTER_STORIES: [string, number, number][] = [
  ["The weights of some boxes, in pounds, are", 180, 3],
  ["The numbers of students who help at a booth are", 2, 1],
  ["The prices of some laptops, in dollars, are", 299, 15],
  ["The speeds of some cars, in miles per hour, are", 48, 2],
  ["The points of a basketball team in its games are", 41, 1],
  ["The lengths of some songs, in seconds, are", 150, 7],
  ["The numbers of pets that a shelter gives to new owners are", 12, 2],
];
const centerFields = (list: number[]): Field[] => [
  ["Mean, to the nearest hundredth if necessary", meanOf(list)],
  ["Median", medianOf(list)],
  modeField(list, shownNumber),
];
const story = (i: number, pattern: number[]) => {
  const [text, base, scale] = at(CENTER_STORIES, i);
  return { text, list: pattern.map((x) => base + (i % 4) + scale * x) };
};

const threeCenters = rotate(
  (i) => {
    const { text, list } = story(i, at(ODD_PATTERNS, i));
    return q(
      `${text} ${list.join(", ")}. Find the mean, the median and the mode. ${MODE_NOTE}`,
      centerFields(list),
      "Write the values in order from least to greatest. Repeated values count each time.",
    );
  },
  (i) => {
    const scale = at([0.1, 0.5, 0.2], i);
    const list = at(EVEN_PATTERNS, i).map((x) => tidy(1.1 + 0.3 * (i % 7) + scale * x));
    return q(
      `Find the mean, the median and the mode of the data set {${list.map(num).join(", ")}}. ${MODE_NOTE}`,
      centerFields(list),
      "The number of values is even. After you order the values, find the two values in the middle.",
    );
  },
  (i) => {
    const { text, list } = story(3 * i + 1, at(EVEN_PATTERNS, i + 1));
    return q(
      `${text} ${list.join(", ")}. Find the mean, the median and the mode. ${MODE_NOTE}`,
      centerFields(list),
      "Order the data. Use the sum for the mean and the middle position for the median. Then count repeated values.",
    );
  },
  (i) => {
    const pattern = at(EVEN_PATTERNS, i + 2);
    const { text, list } = story(2 * i + 4, pattern);
    // The new value repeats an old value or is far from the others.
    const added = i % 2 ? list[(i + 1) % list.length] : Math.max(...list) + 10 + i;
    return q(
      `${text} ${list.join(", ")}. Then one more value is added: ${added}. Find the mean, the median and the mode of the new data set with ${list.length + 1} values. ${MODE_NOTE}`,
      centerFields([...list, added]),
      "Include the new value in the ordered list and in the number of values. The middle position can change.",
    );
  },
);

const WORDS: [string, string[]][] = [
  ["Students name their favorite sport", ["soccer", "tennis", "hockey", "golf"]],
  ["People choose a color", ["red", "blue", "green", "white"]],
  ["Students name a pet", ["dog", "cat", "bird", "fish"]],
  ["Friends choose a pizza", ["cheese", "olive", "mushroom", "onion"]],
  ["Classes choose a field trip", ["zoo", "museum", "park", "theater"]],
];
/** Each number is the position of a word. */
const WORD_PATTERNS = [
  [0, 1, 0, 2, 3, 0, 1],
  [2, 1, 3, 2, 0, 1, 2, 1],
  [3, 0, 2, 1],
  [1, 3, 3, 0, 1, 2, 3],
  [0, 2, 3, 2, 0, 3, 1],
  [3, 1, 0, 3, 2, 1],
  [2, 0, 2, 1, 0, 2, 3, 2],
];
const NUMBER_PATTERNS = [
  [6, 2, 6, 9, 1, 4, 6],
  [3, 8, 0, 3, 8, 5],
  [7, 1, 12, 4, 9, 2],
  [5, 5, 1, 3, 1, 3, 8],
  [10, 0, 7, 7, 10, 2, 0, 10],
  [4, 9, 4, 1, 9, 9, 4, 6],
];
const FREQUENCIES = [
  [4, 7, 2, 7, 3],
  [5, 1, 8, 6, 2],
  [1, 1, 1, 1, 1],
  [9, 3, 9, 4, 9],
  [2, 6, 3, 5, 4],
  [3, 3, 1, 2, 0],
];
const modeFields = (
  list: (string | number)[],
  show: (x: string | number) => string = shownNumber,
): Field[] => {
  const { most, modes } = modesOf(list);
  return [
    ["Number of times that the most frequent value occurs", most],
    ["Number of modes (enter 0 for no mode)", modes.length],
    modeField(list, show),
  ];
};

const allModes = rotate(
  (i) => {
    const scale = at([1, 5, 0.5, 2], i);
    const start = at([81, 199, 2.4, 53, 12], i);
    const list = at(NUMBER_PATTERNS, i).map((x) => tidy(start + scale * x));
    return q(
      `Find all the modes of the data set {${list.map(num).join(", ")}}. ${MODE_NOTE}`,
      modeFields(list),
      "Put equal values together and count them. More than one value can have the greatest count.",
    );
  },
  (i) => {
    const [text, names] = at(WORDS, i);
    const list = at(WORD_PATTERNS, i).map((k) => names[(k + i) % 4]);
    return q(
      `${text}. The answers are ${list.join(", ")}. Find all the modes of the answers. ${MODE_NOTE}`,
      modeFields(list),
      "Make a tally for each different answer. Compare the numbers of tally marks.",
    );
  },
  (i) => {
    const step = 1 + (i % 4);
    const first = 3 + ((i * 5) % 11);
    const row = at(FREQUENCIES, i);
    const all = row.map((_, k) => row[(k + Math.floor(i / 6)) % row.length]);
    const list = all.flatMap((f, k) => Array.from({ length: f }, () => first + step * k));
    return q(
      `A frequency table gives each value and the number of times that it occurs. ${all
        .map((f, k) => `Value ${first + step * k}: ${f} times`)
        .join("; ")
        .replaceAll(": 1 times", ": 1 time")}. Find all the modes of the data. ${MODE_NOTE}`,
      modeFields(list),
      "The second number is the count, not a data value. Look for the greatest count. Then give the value.",
    );
  },
  (i) => {
    const start = 20 + 7 * (i % 9);
    const list = at(NUMBER_PATTERNS, i + 1).map((x) => start + x * (1 + (i % 2)));
    const added = list[(2 * i + 1) % list.length];
    return q(
      `A data set is ${list.join(", ")}. A new value ${added} is added to the data set. Find all the modes of the new data set. ${MODE_NOTE}`,
      modeFields([...list, added]),
      "Count each value again after you add the new one. Then compare all the counts.",
    );
  },
);

// ---------- 308: histogram intervals ----------

/** Positions of ten values, in widths from the first lower end. The greatest one changes. */
const SPREAD = [0.4, 2.6, 1.2, 3.8, 0.8, 2.2, 3.2, 1.6, 2.8];
/** [description, start of the first interval, width] */
const MEASURES: [string, number, number][] = [
  ["The growth values of some insects, in millimeters", 1, 0.25],
  ["The heights of some plants, in centimeters", 20, 5],
  ["The masses of some eggs, in grams", 45, 2.5],
  ["The reaction times of some drivers, in seconds", 0.2, 0.1],
  ["The times of some runners, in minutes", 30, 5],
  ["The lengths of some fish, in centimeters", 10, 10],
  ["The temperatures of some samples, in degrees Celsius", 15, 0.5],
];
const measurements = (i: number, greatest: number) => {
  const [text, start, width] = at(MEASURES, i);
  const shift = 0.2 * (i % 2);
  const positions = [...SPREAD.map((p) => p - shift), greatest];
  const list = positions.map((_, k) => tidy(start + width * positions[(k * 3 + i) % 10]));
  return { text, start, width, list, low: Math.min(...list), high: Math.max(...list) };
};
const LOWER_INCLUDED = "Each interval includes its lower end but not its upper end.";
const interval = (low: number, high: number, last = "<") => `${num(low)} ≤ x ${last} ${num(high)}`;
const PLAN_CHECK = [
  "One or more values are in no interval",
  "One or more values are in two intervals",
  "The intervals do not have equal widths",
  "The intervals are correct",
];

const histogramIntervals = rotate(
  (i) => {
    // Some greatest values are exactly at the end of an interval.
    const top = at([5.2, 6, 4.4, 7, 6.6, 5, 7.8], i);
    const { text, start, width, list, low, high } = measurements(i, top);
    const count = Math.floor(top) + 1;
    return q(
      `${text}, are ${list.map(num).join(", ")}. You make a histogram with intervals of width ${num(width)}. The first interval starts at ${num(start)}. ${LOWER_INCLUDED} Use only the intervals that you need to include all the values.`,
      [
        ["Least value", low],
        ["Greatest value", high],
        ["Number of intervals", count],
        ["Upper end of the last interval", tidy(start + width * count)],
      ],
      "Find the least and the greatest value. Then write the intervals one after the other until the greatest value is inside.",
    );
  },
  (i) => {
    const count = 5 + (i % 3);
    const { text, start, width, list, low, high } = measurements(2 * i + 3, count - 0.4);
    const plan = (n: number, w: number, from: number) =>
      `${n} intervals of width ${num(w)}, starting at ${num(from)}`;
    return q(
      `${text}, are ${list.map(num).join(", ")}. A histogram must have 5 to 8 intervals with equal widths. ${LOWER_INCLUDED} The intervals must include all the values. Choose the correct plan.`,
      [
        ["Least value", low],
        ["Greatest value", high],
        pick(
          "Correct plan",
          plan(count, width, start),
          // The same plan starts one width too high or one width too low.
          plan(count, width, tidy(start + (i % 4 < 2 ? width : -width))),
          plan(3, tidy(3 * width), start),
          i % 2 ? plan(count + 2, tidy(width / 2), start) : plan(5, tidy(width / 2), start),
        ),
      ],
      "For each plan, add the widths to the first lower end. Compare the two ends of the plan with the least and the greatest value.",
    );
  },
  (i) => {
    const count = 5 + ((3 * i) % 4);
    const { text, start, width, list, high } = measurements(3 * i + 1, count - 0.8 + 0.2 * (i % 3));
    const widths = [width / 2, width, 2 * width, 4 * width].map(tidy);
    return q(
      `${text}, are ${list.map(num).join(", ")}. You want a histogram with 5 to 8 intervals. The first interval starts at ${num(start)}. ${LOWER_INCLUDED} You can use the widths ${joined(widths.map(num))}. Only one of these widths is correct.`,
      [
        ["Greatest value", high],
        ["Correct width", width],
        ["Number of intervals that you need", count],
        ["Upper end of the last interval", tidy(start + width * count)],
      ],
      "Subtract the start from the greatest value. Divide this distance by each width to estimate the number of intervals.",
    );
  },
  (i) => {
    const kind = i % 4;
    const { text, start, width, list, low, high } = measurements(i + 2, kind === 0 ? 4 : 3.4);
    // A shared end must be a data value. The first value of the list goes to this end.
    const data = kind === 1 ? [tidy(start + 2 * width), ...list.slice(1), low, high] : list;
    const ends = [0, 1, 2, 3, 4].map((k) =>
      tidy(start + width * (kind === 2 && k === 2 ? 2.5 : k)),
    );
    const plan = ends.slice(1).map((e, k) => interval(ends[k], e, kind === 1 ? "≤" : "<"));
    return q(
      `${text}, are ${data.map(num).join(", ")}. A student wants to use these histogram intervals: ${joined(plan)}. Find the least and the greatest value. Then check the intervals.`,
      [
        ["Least value", Math.min(...data)],
        ["Greatest value", Math.max(...data)],
        pick("Result of the check", PLAN_CHECK[kind], ...PLAN_CHECK),
      ],
      "Each value must be in exactly one interval. Test the values at the ends first. Then subtract the ends of each interval.",
    );
  },
);

// ---------- 310: bar graphs and histograms ----------

/** [title, names] for a bar graph and [title, unit, first lower end, width] for a histogram */
const CATEGORY_DATA: [string, string[]][] = [
  ["votes for a field trip", ["zoo", "museum", "park", "theater"]],
  ["favorite types of movies", ["action", "comedy", "drama", "horror"]],
  ["pets of students", ["dog", "cat", "bird", "fish"]],
  ["ways to go to school", ["bus", "car", "bicycle", "on foot"]],
  ["favorite subjects", ["math", "music", "art", "science"]],
];
const INTERVAL_DATA: [string, string, number, number][] = [
  ["ages of people at a concert", "years", 0, 20],
  ["heights of plants", "centimeters", 10, 5],
  ["race times of runners", "minutes", 20, 10],
  ["masses of packages", "kilograms", 0, 2],
  ["wait times of patients", "minutes", 0, 15],
  ["lengths of phone calls", "minutes", 0, 3],
  ["speeds of cars", "kilometers per hour", 40, 10],
];
const GRAPHS = ["Only graph A", "Only graph B", "Both graphs", "Neither graph"];
const heights = (i: number) =>
  [5, 8, 3, 6].map((h, k) => h + ((i * (k + 3) + 2 * k) % [5, 7, 8, 11][k]));
const twoGraphs = (i: number) => {
  const [barTitle, names] = at(CATEGORY_DATA, i);
  const [histTitle, unit, start, width] = at(INTERVAL_DATA, i);
  const [bars, hist] = [heights(i), heights(i + 4)];
  const ends = [0, 1, 2, 3].map((k) => [start + k * width, start + (k + 1) * width]);
  return {
    barTitle,
    names,
    histTitle,
    unit,
    bars,
    hist,
    ends,
    barTable: `${barTitle}: ${names.map((n, k) => `${n} ${bars[k]}`).join(", ")}`,
    histTable: `${histTitle}, in ${unit}: ${ends.map(([a, b], k) => `${a} to less than ${b}: ${hist[k]}`).join(", ")}`,
  };
};
const total = (list: number[]) => list.reduce((a, b) => a + b, 0);
/** The kind of the graph for which the statement is true. */
type Truth = "bar" | "histogram" | "both" | "neither";
const graphAnswer = (truth: Truth, barIsA: boolean) =>
  truth === "both"
    ? GRAPHS[2]
    : truth === "neither"
      ? GRAPHS[3]
      : GRAPHS[(truth === "bar") === barIsA ? 0 : 1];
const STATEMENTS: [string, Truth][] = [
  ["Each bar shows one category.", "bar"],
  ["The height of a bar shows a frequency.", "both"],
  ["Each bar shows an interval of numbers.", "histogram"],
  ["The bars must increase in height from left to right.", "neither"],
  ["You can change the order of the bars, and the graph is still correct.", "bar"],
  ["There is no space between two bars that are next to each other.", "histogram"],
  ["The sum of the heights of all bars is the number of data values.", "both"],
  ["The height of a bar shows the mean of a group.", "neither"],
  ["There are spaces between the bars because the groups are separate.", "bar"],
  ["The bars must follow the order of a number line.", "histogram"],
  ["All the bars must have the same height.", "neither"],
  ["The tallest bar shows the group with the most data values.", "both"],
  ["The labels below the bars can be in alphabetical order.", "bar"],
  ["The right end of one bar is the left end of the next bar on a number line.", "histogram"],
  ["Each bar shows exactly one data value.", "neither"],
  ["You compare groups when you compare the heights of the bars.", "both"],
];
const KIND_PAIRS = [
  "A: bar graph. B: histogram",
  "A: histogram. B: bar graph",
  "A: bar graph. B: bar graph",
  "A: histogram. B: histogram",
];

const compareGraphs = rotate(
  (i) => {
    const d = twoGraphs(i);
    const barIsA = i % 3 !== 1;
    const [bar, hist] = [`a bar graph of ${d.barTable}`, `a histogram of ${d.histTable}`];
    const chosen = [0, 1, 2].map((k) => at(STATEMENTS, i + k * [5, 3, 7][Math.floor(i / 8)]));
    return q(
      `Graph A is ${barIsA ? bar : hist}. Graph B is ${barIsA ? hist : bar}. The graphs follow the usual rules. For which graph is each statement true? ${chosen.map(([text], k) => `Statement ${k + 1}: ${text}`).join(" ")}`,
      [
        ...chosen.map(([, truth], k): Field => [
          `Statement ${k + 1}`,
          graphAnswer(truth, barIsA),
          GRAPHS,
        ]),
        [`Number of data values in graph ${barIsA ? "A" : "B"}`, total(d.bars)],
      ],
      "Look at the horizontal axis of each graph. Does it show names or a number line?",
    );
  },
  (i) => {
    const [d, e] = [twoGraphs(i + 1), twoGraphs(i + 3)];
    const kind = (i + Math.floor(i / 4)) % 4;
    const isBar = [
      [true, false],
      [false, true],
      [true, true],
      [false, false],
    ][kind];
    const tables = [isBar[0] ? d.barTable : d.histTable, isBar[1] ? e.barTable : e.histTable];
    const touch = GRAPHS[[1, 0, 3, 2][kind]];
    const values = [isBar[0] ? d.bars : d.hist, isBar[1] ? e.bars : e.hist];
    return q(
      `You make one graph for each table of frequencies. Table A gives ${tables[0]}. Table B gives ${tables[1]}. Choose a bar graph or a histogram for each table. Graph A shows table A, and graph B shows table B.`,
      [
        pick("Correct graphs", KIND_PAIRS[kind], ...KIND_PAIRS),
        ["Graph in which the bars touch", touch, GRAPHS],
        ["Graph A: sum of the heights of all bars", total(values[0])],
        ["Graph B: height of the tallest bar", Math.max(...values[1])],
      ],
      "Decide if the groups of each table are names or intervals of measured numbers.",
    );
  },
  (i) => {
    const d = twoGraphs(2 * i + 5);
    const barIsA = i % 2 === 0;
    const k = i % 4;
    const [low, high] = [d.ends[k % 3][0], d.ends[(k % 3) + 1][1]];
    const questions: [string, Truth][] = [
      [`How many answers are there for "${d.names[k]}"?`, "bar"],
      [`How many values are at least ${low} and less than ${high} ${d.unit}?`, "histogram"],
      ["How many data values are in the graph?", "both"],
      ["What is the exact greatest value in the data?", "neither"],
      [
        `What is the difference between the numbers of answers for "${d.names[k]}" and "${d.names[(k + 1) % 4]}"?`,
        "bar",
      ],
      [`What is the greatest number of values in one interval of ${d.unit}?`, "histogram"],
      ["What is the lowest frequency of a group?", "both"],
      ["What is the exact mean of the measurements?", "neither"],
    ];
    const chosen = [0, 1, 2].map((j) =>
      at(questions, i + 3 * j + (j === 2 ? Math.floor(i / 8) % 2 : 0)),
    );
    return q(
      `Graph ${barIsA ? "A" : "B"} is a bar graph of ${d.barTable}. Graph ${barIsA ? "B" : "A"} is a histogram of ${d.histTable}. You see only the graphs, not the raw data. Which graph can answer each question? ${chosen.map(([text], j) => `Question ${j + 1}: ${text}`).join(" ")}`,
      [
        ...chosen.map(([, truth], j): Field => [
          `Question ${j + 1}`,
          graphAnswer(truth, barIsA),
          GRAPHS,
        ]),
        [
          `Number of values from ${low} to less than ${high} ${d.unit}`,
          d.hist[k % 3] + d.hist[(k % 3) + 1],
        ],
      ],
      "A bar gives only the count of its group. Think about the information that the raw data has and the graph does not show.",
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;

export const b33: SkillQuestions[] = [
  { id: id("determine-whether-a-given-sequence-is-geometric-by-checking"), make: isGeometric },
  {
    id: id("evaluate-a-specified-term-of-a-geometric-sequence-with-an-explicit-formula"),
    make: specifiedTerm,
  },
  {
    id: id("extend-a-geometric-sequence-forward-or-backward-using-its-common-ratio"),
    make: extend,
  },
  {
    id: id("write-an-explicit-formula-for-a-geometric-sequence-from-displayed-terms"),
    make: explicitGeometric,
  },
  { id: id("write-and-use-explicit-formulas-to-model-real-world-situatio"), make: growthModels },
  {
    id: id("convert-a-recursive-arithmetic-formula-to-an-explicit-formula"),
    make: recursiveToExplicitArithmetic,
  },
  {
    id: id("convert-a-recursive-geometric-formula-to-an-explicit-formula"),
    make: recursiveToExplicitGeometric,
  },
  {
    id: id("convert-an-explicit-arithmetic-formula-to-a-recursive-formula"),
    make: explicitToRecursiveArithmetic,
  },
  {
    id: id("convert-an-explicit-geometric-formula-to-a-recursive-formula"),
    make: explicitToRecursiveGeometric,
  },
  { id: id("convert-between-recursive-and-explicit-formulas-for-arithmet"), make: bothFormulas },
  { id: id("find-the-first-several-terms-of-a-sequence-given-a-recursive"), make: termsFromRule },
  {
    id: id("write-a-recursive-formula-from-a-discrete-sequence-graph"),
    make: recursiveFromGraph,
  },
  {
    id: id("write-a-recursive-formula-from-displayed-sequence-terms"),
    make: recursiveFromTerms,
  },
  {
    id: id("calculate-a-percentile-rank-under-a-stated-counting-convention"),
    make: percentileRank,
  },
  { id: id("calculate-the-mean-median-and-mode-of-a-data-set"), make: threeCenters },
  { id: id("identify-all-modes-of-a-data-set"), make: allModes },
  { id: id("choose-histogram-intervals-for-measurement-data"), make: histogramIntervals },
  { id: id("compare-bar-graphs-and-histograms"), make: compareGraphs },
];
