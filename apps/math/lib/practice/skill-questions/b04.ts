import { choice, q, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** One number from low to low + size − 1. The step must have no common factor with the size. */
const pick = (i: number, step: number, size: number, low: number) => low + ((i * step) % size);
const num = (x: number) => String(x).replace("-", "−");
const comma = (x: number) => x.toLocaleString("en-US");
const dollars = (x: number) => `$${Number.isInteger(x) ? comma(x) : x.toFixed(2)}`;
/** A negative number gets parentheses. */
const group = (x: number) => (x < 0 ? `(${num(x)})` : num(x));
type Term = [coefficient: number | [top: number, bottom: number], name: string];
/** A sum such as 3x − y + 2. A fraction coefficient has parentheses. */
const lin = (...terms: Term[]) => {
  const parts = terms
    .map(([c, name]) => {
      const [top, bottom] = Array.isArray(c) ? c : [c, 1];
      const size =
        bottom > 1
          ? `(${Math.abs(top)}/${bottom})`
          : Math.abs(top) === 1 && name
            ? ""
            : Math.abs(top);
      return { top, text: `${size}${name}` };
    })
    .filter(({ top }) => top !== 0);
  return parts
    .map(({ top, text }, i) => (i === 0 ? (top < 0 ? "−" : "") : top < 0 ? " − " : " + ") + text)
    .join("");
};
const wordChoice = (label: string, correct: string, others: string[], size = 4): Field =>
  choice(
    label,
    correct,
    ...[...new Set(others)].filter((other) => other !== correct).slice(0, size - 1),
  );
/** Moves the options of each choice, so that the position does not show the answer. */
const moved =
  (make: (seed: number) => Question) =>
  (seed: number): Question => {
    const task = make(seed);
    return {
      ...task,
      fields: task.fields.map(([label, key, options], j): Field => {
        if (!options) return [label, key];
        const start = (seed * 3 + Math.floor(seed / 5) + j) % options.length;
        return [label, key, [...options.slice(start), ...options.slice(0, start)]];
      }),
    };
  };
/** A numerator. One term does not need parentheses. */
const top = (...terms: Term[]) => {
  const text = lin(...terms);
  return /[+−]/.test(text) ? `(${text})` : text;
};
const FRACTION_NOTE = "You can enter a fraction such as −3/4.";
const LETTERS = ["x", "n", "y", "p", "t", "w", "k", "m", "c", "r", "z"];

// ---------- 0: order of operations ----------

const evaluateBoth = (a: [string, number], b: [string, number], hint: string, note = "") =>
  q(
    `Evaluate each expression. ${note}Expression A: ${a[0]}. Expression B: ${b[0]}.`,
    [
      ["Value of expression A", a[1]],
      ["Value of expression B", b[1]],
    ],
    hint,
  );

const orderOfOperations = rotate(
  (i) => {
    const [a, c, d, e] = [pick(i, 3, 7, 3), pick(i, 5, 8, 2), pick(i, 5, 9, 3), pick(i, 3, 5, 3)];
    const [r, s] = [pick(i, 5, 7, 3), pick(i, 7, 6, 4)];
    const big = r * s + pick(i, 5, 11, 4);
    return evaluateBoth(
      [`${a} × (${c + d} − ${c}) + ${e}²`, a * d + e * e],
      [`${big} − ${r} × ${s}`, big - r * s],
      "Work inside the parentheses first. Then find the power. Multiply before you add or subtract.",
    );
  },
  (i) => {
    const base = at([4, 6, 2, 8, 10, 3], i);
    const c = at([8, 12, 4, 16, 20, 9, 4, 8, 2, 32, 25, 3], i);
    const [a, m, n] = [pick(i, 7, 13, 5), pick(i, 5, 7, 3), pick(i, 3, 5, 2)];
    const k = pick(i, 3, 7, 2);
    return evaluateBoth(
      [`${a} + ${base}³ ÷ ${c}`, a + base ** 3 / c],
      [`${m * n * k} ÷ ${n} × ${m}`, m * m * k],
      "Find the power first. Do each division and multiplication in order from left to right. Add last.",
    );
  },
  (i) => {
    const base = at([5, 3, 4, 6, 7], i);
    const d = pick(i, 5, 8, 3);
    const e = pick(i, 3, 5, 2);
    const left = base ** 3 % d;
    const more = left + d * pick(i, 1, 2, 1);
    const a = more < base ** 3 ? more : more - d;
    const [b, c] = [pick(i, 5, 9, 8), pick(i, 7, 12, 5)];
    const start = b + pick(i, 3, 10, 12);
    return evaluateBoth(
      [`(${base}³ − ${a}) ÷ ${d} × ${e}`, ((base ** 3 - a) / d) * e],
      [`${start} − ${b} + ${c}`, start - b + c],
      "Complete the parentheses first. Then go from left to right for operations of the same rank.",
    );
  },
  (i) => {
    const base = at([3, 2, 4, 5], i);
    const [c, d] = [pick(i, 5, 7, 4), pick(i, 3, 5, 3)];
    const k = Math.floor(base ** 3 / d) + pick(i, 5, 6, 2);
    const [m, n, r, s] = [pick(i, 3, 7, 3), pick(i, 5, 8, 2), pick(i, 5, 6, 3), pick(i, 7, 9, 4)];
    return q(
      `Evaluate each expression. Expression A is a fraction. Its numerator is ${d * k - base ** 3} + ${base}³. Its denominator is ${c + d} − ${c}. Expression B: ${m * n} ÷ ${n} + ${r} × ${s}.`,
      [
        ["Value of expression A", k],
        ["Value of expression B", m + r * s],
      ],
      "The fraction bar makes two groups. Evaluate the numerator and the denominator first. In expression B, complete the division and the multiplication before you add.",
    );
  },
  (i) => {
    const [c, d, f] = [pick(i, 5, 7, 2), pick(i, 3, 8, 3), pick(i, 7, 9, 3)];
    const [a, e] = [pick(i, 3, 5, 2), pick(i, 5, 11, 1)];
    const [k, p, n, g] = [pick(i, 3, 4, 2), pick(i, 5, 6, 3), pick(i, 7, 5, 2), pick(i, 5, 7, 2)];
    return evaluateBoth(
      [`${a} × [${c + d + f} − (${c} + ${d})] + ${e}`, a * f + e],
      [`${k} × ${p}² − ${n * g} ÷ ${n}`, k * p * p - g],
      "Start with the parentheses inside the brackets. In expression B, the power applies only to the number that touches it.",
    );
  },
);

// ---------- 1: words to numerical expressions ----------

type Phrase = [words: string, correct: string, ...others: string[]];
const phrases: ((a: number, b: number, c: number, d: number) => Phrase)[] = [
  (a, b, c) => [
    `${a} less than the product of ${b} and ${c}`,
    `${b} × ${c} − ${a}`,
    `${a} − ${b} × ${c}`,
    `${b} × (${c} − ${a})`,
    `(${a} − ${b}) × ${c}`,
  ],
  (a, b, c, d) => [
    `the difference of ${b + c} and ${b}, divided by ${d}`,
    `(${b + c} − ${b}) ÷ ${d}`,
    `${b + c} − ${b} ÷ ${d}`,
    `(${b} − ${b + c}) ÷ ${d}`,
    `${d} ÷ (${b + c} − ${b})`,
  ],
  (a, b, c) => [
    `${b * c + a} decreased by the product of ${b} and ${c}`,
    `${b * c + a} − ${b} × ${c}`,
    `(${b * c + a} − ${b}) × ${c}`,
    `${b} × ${c} − ${b * c + a}`,
    `${b * c + a} − (${b} + ${c})`,
  ],
  (a, b, c, d) => [
    `the sum of ${a} and ${b}, divided by the product of ${c} and ${d}`,
    `(${a} + ${b}) ÷ (${c} × ${d})`,
    `${a} + ${b} ÷ (${c} × ${d})`,
    `(${a} + ${b}) ÷ ${c} × ${d}`,
    `(${a} + ${b}) ÷ (${c} + ${d})`,
  ],
  (a, b, c) => [
    `${a} more than the quotient of ${b * c} and ${c}`,
    `${b * c} ÷ ${c} + ${a}`,
    `(${b * c} + ${a}) ÷ ${c}`,
    `${c} ÷ ${b * c} + ${a}`,
    `${b * c} ÷ (${c} + ${a})`,
  ],
  (a, b, c) => [
    `${a * (b + c)} divided by the sum of ${b} and ${c}`,
    `${a * (b + c)} ÷ (${b} + ${c})`,
    `${a * (b + c)} ÷ ${b} + ${c}`,
    `(${b} + ${c}) ÷ ${a * (b + c)}`,
    `(${a * (b + c)} + ${b}) ÷ ${c}`,
  ],
  (a, b) => [
    `the square of the sum of ${a} and ${b}`,
    `(${a} + ${b})²`,
    `${a}² + ${b}²`,
    `${a} + ${b}²`,
    `(${a} × ${b})²`,
  ],
  (a, b, c) => [
    `${a} times the difference of ${b + c} and ${c}`,
    `${a} × (${b + c} − ${c})`,
    `${a} × ${b + c} − ${c}`,
    `${a} × (${c} − ${b + c})`,
    `${b + c} − ${a} × ${c}`,
  ],
  (a, b, c, d) => [
    `${d} subtracted from the quotient of ${b * c} and ${b}`,
    `${b * c} ÷ ${b} − ${d}`,
    `${d} − ${b * c} ÷ ${b}`,
    `${b * c} ÷ (${b} − ${d})`,
    `(${b * c} − ${d}) ÷ ${b}`,
  ],
  (a, b, c, d) => [
    `the product of ${a} and the sum of ${b} and ${c}, increased by ${d}`,
    `${a} × (${b} + ${c}) + ${d}`,
    `${a} × ${b} + ${c} + ${d}`,
    `${a} × (${b} + ${c} + ${d})`,
    `(${a} + ${b} + ${c}) × ${d}`,
  ],
  (a, b, c) => [
    `the sum of ${b} and the square of ${c}`,
    `${b} + ${c}²`,
    `(${b} + ${c})²`,
    `${b}² + ${c}²`,
    `${b} + 2 × ${c}`,
  ],
  (a, b, c, d) => [
    `${d} times ${a}, minus the sum of ${b} and ${c}`,
    `${d} × ${a} − (${b} + ${c})`,
    `${d} × ${a} − ${b} + ${c}`,
    `${d} × (${a} − ${b} + ${c})`,
    `(${b} + ${c}) − ${d} × ${a}`,
  ],
];
const stories: ((a: number, b: number, c: number, d: number) => Phrase)[] = [
  (a, b, c, d) => [
    `A club fills ${d} trays. Each tray has ${a} apples and ${b} pears. The club serves ${c} pieces of fruit. Find the number of pieces left.`,
    `${d} × (${a} + ${b}) − ${c}`,
    `${d} × ${a} + ${b} − ${c}`,
    `${d} × (${a} + ${b} − ${c})`,
    `${a} + ${b} × ${d} − ${c}`,
  ],
  (a, b, c) => [
    `A student has the test scores ${70 + a}, ${73 + b} and ${76 + c}. Find the mean of the three scores.`,
    `(${70 + a} + ${73 + b} + ${76 + c}) ÷ 3`,
    `${70 + a} + ${73 + b} + ${76 + c} ÷ 3`,
    `(${70 + a} + ${73 + b} + ${76 + c}) × 3`,
    `3 ÷ (${70 + a} + ${73 + b} + ${76 + c})`,
  ],
  (a, b, c, d) => [
    `Hua works for ${20 + a} minutes. Carrie works for ${b} minutes less than ${d} times this time. Find the number of minutes that Carrie works.`,
    `${d} × ${20 + a} − ${b}`,
    `${b} − ${d} × ${20 + a}`,
    `${d} × (${20 + a} − ${b})`,
    `(${b} − ${d}) × ${20 + a}`,
  ],
  (a, b, c, d) => [
    `An adult ticket costs $${a}. A child ticket costs $${b - 3}. A family buys 2 adult tickets and ${d} child tickets. The family pays with $120. Find the change in dollars.`,
    `120 − (2 × ${a} + ${d} × ${b - 3})`,
    `120 − 2 × ${a} + ${d} × ${b - 3}`,
    `2 × ${a} + ${d} × ${b - 3} − 120`,
    `(120 − 2) × ${a} + ${d} × ${b - 3}`,
  ],
  (a, b, c) => [
    `A triangle has sides of ${a} cm, ${b + 5} cm and ${c + 8} cm. The perimeter of a second triangle is one half of the perimeter of this triangle. Find the second perimeter.`,
    `(${a} + ${b + 5} + ${c + 8}) ÷ 2`,
    `${a} + ${b + 5} + ${c + 8} ÷ 2`,
    `2 ÷ (${a} + ${b + 5} + ${c + 8})`,
    `(${a} + ${b + 5} + ${c + 8}) × 2`,
  ],
  (a, b, c, d) => [
    `A shirt costs $${12 + a}. A coupon takes $${b} off the price of each shirt. Find the cost of ${d} shirts in dollars.`,
    `${d} × (${12 + a} − ${b})`,
    `${d} × ${12 + a} − ${b}`,
    `${12 + a} − ${b} × ${d}`,
    `${d} × (${b} − ${12 + a})`,
  ],
  (a, b, c, d) => [
    `A shirt costs $${15 + c}. You buy ${d} shirts. A coupon takes $${b} off the total price. Find the final cost in dollars.`,
    `${d} × ${15 + c} − ${b}`,
    `${d} × (${15 + c} − ${b})`,
    `${b} − ${d} × ${15 + c}`,
    `(${d} − ${b}) × ${15 + c}`,
  ],
];

const wordsToNumbers = (seed: number) => {
  // The four numbers are different. Each phrase gets new numbers in each turn.
  const numbers = (i: number, turn: number): [number, number, number, number] => {
    return [
      14 + ((i + 4 * turn) % 9),
      9 + ((i + turn) % 5),
      3 + ((i + turn) % 3),
      6 + ((i + 2 * turn) % 3),
    ];
  };
  const [words, correct, ...others] = at(
    phrases,
    seed * 5,
  )(...numbers(seed, Math.floor(seed / 12)));
  const [story, right, ...wrong] = at(
    stories,
    seed * 3,
  )(...numbers(seed + 4, 2 * Math.floor(seed / 7)));
  return q(
    `Write a numerical expression for each part. Do not find the value. Part 1: "${words}". Part 2: ${story}`,
    [
      choice("Part 1: expression", correct, ...others),
      choice("Part 2: expression", right, ...wrong),
    ],
    "Find the quantity that the last operation uses. Check if this quantity is a group. For a subtraction or a division, check which number is first.",
  );
};

// ---------- 2: evaluate algebraic expressions ----------

const evaluateAlgebra = rotate(
  (i) => {
    const [a, b] = [-pick(i, 5, 7, 2), pick(i, 3, 8, 1) * (i % 3 === 1 ? -1 : 1)];
    const [k, m, c] = [pick(i, 3, 4, 2), pick(i, 5, 6, 2), pick(i, 7, 11, 3)];
    return q(
      `Evaluate each expression for a = ${num(a)} and b = ${num(b)}. Expression 1: ${k}a² − b. Expression 2: ${c} − ${m}a + b.`,
      [
        ["Value of expression 1", k * a * a - b],
        ["Value of expression 2", c - m * a + b],
      ],
      "Put each value in parentheses. The power applies only to a. Then use the order of operations.",
    );
  },
  (i) => {
    const [x, z, d] = [pick(i, 5, 8, 3), pick(i, 3, 7, 2), pick(i, 1, 4, 2)];
    // y makes both numerators multiples of the denominators.
    const y = d * z * pick(i, 5, 4, 2) - ((x * x) % (d * z));
    const first = x * x + y;
    return q(
      `Evaluate each expression for x = ${x}, y = ${y} and z = ${z}. Expression 1: (x² + y)/z. Expression 2: ${d}(x + z) − ${d + 1}z.`,
      [
        ["Value of expression 1", first / z],
        ["Value of expression 2", d * (x + z) - (d + 1) * z],
      ],
      "Replace each letter with its value. The numerator is one group. Evaluate it before you divide.",
    );
  },
  (i) => {
    const a = pick(i, 3, 5, 2);
    const b0 = (i % 2 ? -1 : 1) * pick(i, 5, 6, 2);
    const b = b0 === a ? a + 5 : b0;
    // Three different values, so that an exchange of two letters changes the result.
    let c = pick(i, 7, 8, 2);
    while (c === a || c === b) c += 1;
    const [one, first, two, second] = at<[string, number, string, number]>(
      [
        ["a²bc − b²", a * a * b * c - b * b, "ab + c³", a * b + c ** 3],
        ["ab² − 3c", a * b * b - 3 * c, "2abc + a³", 2 * a * b * c + a ** 3],
        ["b³ + 2ac", b ** 3 + 2 * a * c, "c² − ab", c * c - a * b],
        ["5c − ab²", 5 * c - a * b * b, "(ab)² − c²", (a * b) ** 2 - c * c],
      ],
      i + Math.floor(i / 4),
    );
    return q(
      `Evaluate each expression for a = ${a}, b = ${num(b)} and c = ${c}. Expression 1: ${one}. Expression 2: ${two}.`,
      [
        ["Value of expression 1", first],
        ["Value of expression 2", second],
      ],
      "Letters that touch are factors of a product. Find the powers first. Then multiply. Add or subtract last.",
    );
  },
  (i) => {
    const [g, r] = [pick(i, 5, 7, 2), -pick(i, 3, 8, 1) - 1];
    const [k, m, n] = [pick(i, 1, 4, 2), pick(i, 5, 9, 1), pick(i, 3, 5, 2)];
    return q(
      `Evaluate each expression for g = ${g} and r = ${num(r)}. Expression 1: ${k}(g + r)² − ${m}. Expression 2: ${n}g(r − ${m}).`,
      [
        ["Value of expression 1", k * (g + r) ** 2 - m],
        ["Value of expression 2", n * g * (r - m)],
      ],
      "Evaluate the sum or difference in the parentheses first. In expression 1, find the square before you multiply.",
    );
  },
  (i) => {
    const kind = i % 3;
    const [m, n] = [pick(i, 5, 11, 4), pick(i, 7, 9, 3)];
    if (kind === 0) {
      const [base, rate] = [at([1.75, 2.5, 3.25, 2.25], i), at([3.45, 2.8, 3.15, 2.65], i)];
      return q(
        `A taxi ride of m miles costs ${base.toFixed(2)} + ${rate.toFixed(2)}m dollars. Find the cost of a ride of ${m} miles and the cost of a ride of ${m + n} miles.`,
        [
          [`Cost for ${m} miles (dollars)`, round(base + rate * m)],
          [`Cost for ${m + n} miles (dollars)`, round(base + rate * (m + n))],
        ],
        "Replace m with the number of miles. Multiply before you add.",
      );
    }
    if (kind === 1) {
      const b = pick(i, 1, 7, 3);
      return q(
        `A cube has edges of b cm. Its surface area is 6b² square centimeters. Its volume is b³ cubic centimeters. A box has b = ${b}. A second box has b = ${b + n}. Evaluate the expressions.`,
        [
          ["Surface area of the first box (cm²)", 6 * b * b],
          ["Volume of the first box (cm³)", b ** 3],
          ["Surface area of the second box (cm²)", 6 * (b + n) ** 2],
        ],
        "The power applies only to b. Find the power before you multiply by 6.",
      );
    }
    const [k, less] = [pick(i, 1, 4, 3), 20 * pick(i, 1, 5, 3)];
    const t = 100 + 25 * m;
    return q(
      `School A has t students. School B has ${k}t − ${less} students. The mean size of the two schools is (${k + 1}t − ${less})/2. Evaluate the last two expressions for t = ${t}.`,
      [
        ["Number of students in school B", k * t - less],
        ["Mean size of the two schools", ((k + 1) * t - less) / 2],
      ],
      "Replace t with its value. Complete the numerator before you divide by 2.",
    );
  },
);

// ---------- 3: algebraic and verbal expressions ----------

/** Words for coefficient × letter + constant. */
const linearWords: ((
  a: number,
  b: number,
  v: string,
) => [words: string, coefficient: number, constant: number])[] = [
  (a, b, v) => [`${b} less than ${a} times ${v}`, a, -b],
  (a, b, v) => [`${b} decreased by the product of ${a} and ${v}`, -a, b],
  (a, b, v) => [`${b} more than ${a} times ${v}`, a, b],
  (a, b, v) => [`the difference of ${b} and the product of ${a} and ${v}`, -a, b],
  (a, b, v) => [`the product of ${a} and ${v}, decreased by ${b}`, a, -b],
  (a, b, v) => [`one ${a % 2 ? "half" : "fourth"} of ${v}, minus ${b}`, a % 2 ? 0.5 : 0.25, -b],
  (a, b, v) => [`${a} times ${v} subtracted from ${b}`, -a, b],
];
const groupedWords: ((a: number, b: number, v: string) => Phrase)[] = [
  (a, b, v) => [
    `${a} less than the sum of ${v} and ${b}`,
    `(${v} + ${b}) − ${a}`,
    `${a} − (${v} + ${b})`,
    `${v} − (${b} + ${a})`,
    `${b} − (${v} + ${a})`,
  ],
  (a, b, v) => [
    `the quotient of ${a} and the fifth power of ${v}`,
    `${a}/${v}⁵`,
    `${v}⁵/${a}`,
    `(${a}/${v})⁵`,
    `${a}/(5${v})`,
  ],
  (a, b, v) => [
    `${a} times the sum of ${v} and ${b}`,
    `${a}(${v} + ${b})`,
    `${a}${v} + ${b}`,
    `${v}(${a} + ${b})`,
    `${a} + ${v} + ${b}`,
  ],
  (a, b, v) => [
    `the difference of ${v} and ${b}, divided by ${a}`,
    `(${v} − ${b})/${a}`,
    `${v} − ${b}/${a}`,
    `(${b} − ${v})/${a}`,
    `${a}/(${v} − ${b})`,
  ],
  (a, b, v) => [
    `the square of the sum of ${v} and ${b}`,
    `(${v} + ${b})²`,
    `${v}² + ${b}`,
    `${v} + ${b}²`,
    `2(${v} + ${b})`,
  ],
];
const readings: ((a: number, b: number, v: string) => Phrase)[] = [
  (a, b, v) => [
    `${a}(${v}² − ${b})`,
    `${a} times the difference of ${v} squared and ${b}`,
    `${b} less than ${a} times ${v} squared`,
    `${a} times the square of the difference of ${v} and ${b}`,
    `${a} times the difference of ${b} and ${v} squared`,
  ],
  (a, b, v) => [
    `${v}⁴/${a}`,
    `the quotient of the fourth power of ${v} and ${a}`,
    `the quotient of ${a} and the fourth power of ${v}`,
    `the quotient of 4 times ${v} and ${a}`,
    `the product of the fourth power of ${v} and ${a}`,
  ],
  (a, b, v) => [
    `${b} − ${a}${v}`,
    `${b} decreased by the product of ${a} and ${v}`,
    `${b} less than the product of ${a} and ${v}`,
    `the difference of ${b} and ${a}, times ${v}`,
    `the product of ${a} and ${v}, decreased by ${b}`,
  ],
  (a, b, v) => [
    `${a}${v} + ${b}`,
    `${b} more than the product of ${a} and ${v}`,
    `${a} times the sum of ${v} and ${b}`,
    `the sum of ${a}, ${v} and ${b}`,
    `${a} more than the product of ${b} and ${v}`,
  ],
  (a, b, v) => [
    `(${v} + ${b})/${a}`,
    `the sum of ${v} and ${b}, divided by ${a}`,
    `${v} more than the quotient of ${b} and ${a}`,
    `${a} divided by the sum of ${v} and ${b}`,
    `the product of ${a} and the sum of ${v} and ${b}`,
  ],
];
const costs: [
  story: (a: number, b: number, c: number) => string,
  first: string,
  second: string,
  fixed: 1 | -1,
][] = [
  [
    (a, b, c) =>
      `Some friends go bowling. Each player pays $${a}. The lane costs $${b} for each hour. The group has a coupon that takes $${c} off the total. There are f players, and they play for h hours`,
    "f",
    "h",
    -1,
  ],
  [
    (a, b, c) =>
      `A gym has a one-time fee of $${c}. Each month costs $${a}. Each class costs $${b} more. Sara stays for m months and goes to n classes`,
    "m",
    "n",
    1,
  ],
  [
    (a, b, c) =>
      `A shop sells pens for $${a} each and books for $${b} each. Delivery costs $${c} for the full order. You order p pens and b books`,
    "p",
    "b",
    1,
  ],
  [
    (a, b, c) =>
      `Tom has $${c} of debt to his sister. He earns $${a} for each lawn and $${b} for each car wash. He mows w lawns and washes c cars. He pays his sister. Write the money that is left`,
    "w",
    "c",
    -1,
  ],
];

const translateAlgebra = rotate(
  (i) => {
    const v = at(LETTERS, i);
    const [a, b] = [pick(i, 5, 8, 3), pick(i, 7, 13, 5)];
    const one = at(linearWords, i)(a, b, v);
    const two = at(linearWords, i + 3)(a + 2, b + 4, v);
    return q(
      `Write each phrase as an algebraic expression A${v} + B. A and B can be negative. Phrase 1: "${one[0]}". Phrase 2: "${two[0]}".`,
      [
        ["Phrase 1: A", one[1]],
        ["Phrase 1: B", one[2]],
        ["Phrase 2: A", two[1]],
        ["Phrase 2: B", two[2]],
      ],
      `Find the number that multiplies ${v}. Then find the number that you add or subtract. Some words change the order of a subtraction.`,
    );
  },
  (i) => {
    const v = at(LETTERS, i + 3);
    const [a, b] = [pick(i, 5, 8, 11), pick(i, 3, 7, 2)];
    const [one, right, ...others] = at(groupedWords, i)(a, b, v);
    const [two, correct, ...wrong] = at(groupedWords, i + 2 + Math.floor(i / 5))(a + 1, b + 1, v);
    return q(
      `Write each phrase as an algebraic expression. Phrase 1: "${one}". Phrase 2: "${two}".`,
      [choice("Phrase 1", right, ...others), choice("Phrase 2", correct, ...wrong)],
      "Find the words for a sum, a difference, a product or a quotient. Then find the two parts that each word joins.",
    );
  },
  (i) => {
    const v = at(LETTERS, i + 6);
    const [a, b] = [pick(i, 5, 8, 3), pick(i, 7, 9, 12)];
    const [one, right, ...others] = at(readings, i)(a, b, v);
    const [words, A, B] = at(linearWords, i + 1)(a + 1, b + 3, v);
    return q(
      `Part 1: Find the words that describe the expression ${one}. Part 2: Write the phrase "${words}" as an algebraic expression A${v} + B. A and B can be negative.`,
      [choice("Part 1: words", right, ...others), ["Part 2: A", A], ["Part 2: B", B]],
      `In part 1, name the last operation first. Then name its two parts in order. In part 2, find the number that multiplies ${v}. Then check the order of a subtraction.`,
    );
  },
  (i) => {
    const [story, x, y, sign] = at(costs, i);
    const [a, b, c] = [pick(i, 3, 7, 4), pick(i, 5, 9, 13), 5 * pick(i, 3, 5, 2)];
    return q(
      `${story(a, b, c)}. Write an expression for the total number of dollars in the form A${x} + B${y} + C. Use a negative number for an amount that you subtract.`,
      [
        ["A", a],
        ["B", b],
        ["C", sign * c],
      ],
      `Find the amount that repeats for each ${x} and the amount that repeats for each ${y}. Then find the amount that occurs one time.`,
    );
  },
  (i) => {
    const v = at(["y", "x", "t", "k", "w", "r", "z"], i);
    const [a, b, n] = [pick(i, 5, 9, 2), pick(i, 7, 12, 3), 2 + (i % 4)];
    const power = `the ${["square", "cube", "fourth power", "fifth power"][n - 2]} of ${v}`;
    const [words, A, B] = (
      [
        [`${b} less than ${a} times ${power}`, a, -b],
        [`${b} decreased by the product of ${a} and ${power}`, -a, b],
        [`the sum of ${b} and ${a} times ${power}`, a, b],
      ] as [string, number, number][]
    )[i % 3];
    const [phrase, right, ...others] = at(groupedWords, i + 1)(b + 7, a, v);
    return q(
      `Phrase 1: "${words}". Write it as A${v}ᴺ + B, where N is the exponent. A and B can be negative. Phrase 2: "${phrase}". Choose its expression.`,
      [
        ["Phrase 1: A", A],
        ["Phrase 1: N", n],
        ["Phrase 1: B", B],
        choice("Phrase 2", right, ...others),
      ],
      "The name of the power gives the exponent. Find the number that multiplies the power. Then check the order of the subtraction.",
    );
  },
);

// ---------- 6: Distributive Property with numbers ----------

const MIXED: [number, number, number][] = [
  // [factor, top, bottom]
  [8, 1, 2],
  [10, 3, 5],
  [12, 1, 4],
  [15, 2, 3],
  [16, 3, 8],
  [20, 3, 4],
  [9, 1, 3],
  [14, 1, 2],
  [25, 2, 5],
  [18, 5, 6],
  [24, 5, 8],
  [30, 7, 10],
];
const MIXED_STORIES: [string, string][] = [
  ["One costume needs # yards of cloth. How many yards do @ costumes need?", "yards"],
  ["One batch of bread needs # cups of flour. How many cups do @ batches need?", "cups"],
  ["One lap of a trail is # miles. How many miles are @ laps?", "miles"],
  ["One shelf needs # feet of wood. How many feet do @ shelves need?", "feet"],
];

const distributeNumbers = rotate(
  (i) => {
    const [k, below] = [pick(i, 5, 7, 4), i % 2 === 0];
    const near = at([500, 100, 90, 200, 300, 60, 1000, 400, 80, 700, 50, 600], i);
    const d = pick(i, 3, 4, 1) + (near > 90 ? 1 : 0);
    const n = below ? near - d : near + d;
    return q(
      `Use the Distributive Property to find ${k} × ${n}. First write ${n} as ${near} ${below ? "−" : "+"} b. Then multiply each part by ${k}.`,
      [
        ["b", d],
        [`${k} × ${near}`, k * near],
        [`${k} × b`, k * d],
        [`${k} × ${n}`, k * n],
      ],
      `Find the difference between ${n} and ${near}. The factor ${k} multiplies both parts.`,
    );
  },
  (i) => {
    const [n, top, bottom] = at(MIXED, i);
    const whole = pick(i, 5, 7, 2);
    const [story, unit] = at(MIXED_STORIES, i);
    return q(
      `${story.replace("#", `${whole} ${top}/${bottom}`).replace("@", String(n))} Write the mixed number as a sum of a whole number and a fraction. Then use the Distributive Property.`,
      [
        [`${n} times the whole number`, n * whole],
        [`${n} times the fraction`, (n * top) / bottom],
        [`Total (${unit})`, n * whole + (n * top) / bottom],
      ],
      "A mixed number is a whole number plus a fraction. Multiply each part by the same factor. Then add.",
    );
  },
  (i) => {
    const k = pick(i, 5, 8, 3);
    const below = i % 2 === 0;
    const whole = pick(i, 7, 11, 3);
    const cents = below ? at([2, 5, 1, 10, 3, 4], i / 2) : at([50, 20, 25, 5, 10, 30], (i - 1) / 2);
    const price = round(below ? whole - cents / 100 : whole + cents / 100);
    return q(
      `One ticket costs ${dollars(price)}. You buy ${k} tickets. Write the price as ${whole} ${below ? "−" : "+"} b. Then use the Distributive Property to find the total cost.`,
      [
        ["b (dollars)", cents / 100],
        [`${k} × b (dollars)`, round((k * cents) / 100)],
        ["Total cost (dollars)", round(k * price)],
      ],
      `Use the whole number ${whole}. Multiply this number and the small part b by ${k}.`,
    );
  },
  (i) => {
    const total = at([100, 40, 50, 100, 30, 200, 60, 10, 80, 1000, 20, 70], i);
    const a = Math.round((total * at([0.4, 0.3, 0.7, 0.2, 0.6], i)) / 1) - (total > 10 ? 3 : 0);
    const k = pick(i, 5, 9, 6);
    const minus = i % 3 === 2;
    const [p, r] = minus ? [total + a, a] : [a, total - a];
    const front = i % 2 === 0;
    const text = (x: number) => (front ? `${k} × ${x}` : `${x} × ${k}`);
    return q(
      `Use the Distributive Property in reverse. Write ${text(p)} ${minus ? "−" : "+"} ${text(r)} as one product of two whole numbers. One factor is ${k}. Then evaluate it.`,
      [
        ["Other factor", total],
        ["Value of the expression", k * total],
      ],
      "Both products contain the same factor. Take out this factor. Then add or subtract the numbers that stay in the parentheses.",
    );
  },
  (i) => {
    const k = pick(i, 5, 7, 6);
    const [a, b] = [pick(i, 3, 5, 5) * 10, pick(i, 5, 8, 2)];
    const minus = i % 2 === 1;
    const s = minus ? "−" : "+";
    const story = minus
      ? `A theater ticket costs $${a}. Each person in a group gets $${b} off this price. The group has ${k} people.`
      : `A theater ticket costs $${a}. Each person also pays a fee of $${b}. A group has ${k} people.`;
    return q(
      `${story} The total cost is ${k}(${a} ${s} ${b}) dollars. Use the Distributive Property to write this expression as two products. Then evaluate each product and the total.`,
      [
        wordChoice("Expression with two products", `${k} × ${a} ${s} ${k} × ${b}`, [
          `${k} × ${a} ${s} ${b}`,
          `${a} ${s} ${k} × ${b}`,
          `${k} × ${a} ${minus ? "+" : "−"} ${k} × ${b}`,
        ]),
        ["First product (dollars)", k * a],
        ["Second product (dollars)", k * b],
        ["Total cost (dollars)", minus ? k * (a - b) : k * (a + b)],
      ],
      "The factor before the parentheses applies to each part inside them.",
    );
  },
);

// ---------- 7: Distributive Property with variables ----------

const parts = (names: string[], keys: number[]): Field[] => names.map((name, i) => [name, keys[i]]);
const SIMPLIFIED: [string, string, string][] = [
  // [no like terms, like terms, like terms]
  ["3x³ − 2x²", "4x + 7 − x", "5x² + x²"],
  ["3y² − 2y + 9", "3y + 2y² − y", "6y³ − y³"],
  ["7a + 7b", "7a + 7 + a", "2b² + 3b²"],
  ["5m² + 5m", "m + 5m", "4m² − 4 + m²"],
  ["2pq + 3p", "2p + 3p", "6pq − pq"],
  ["8k − 8", "8k − k", "8 − k + 1"],
];

const simplifyAlgebra = rotate(
  (i) => {
    const v = at(LETTERS, i);
    const [a, b, c] = [pick(i, 5, 8, 3), -pick(i, 3, 5, 2), pick(i, 3, 4, 2)];
    const [d, e] = [-pick(i, 5, 7, 2), pick(i, 7, 9, 1)];
    const coefficient = a + b * c;
    const shift = coefficient === 0 ? 2 : 0;
    return q(
      `Simplify ${lin([a + shift, v])} − ${-b}(${lin([c, v], [d, ""])}) + ${e}. Write the answer as A${v} + B.`,
      parts(["A", "B"], [coefficient + shift, b * d + e]),
      `Multiply each term in the parentheses by ${num(b)}. Then combine the terms with ${v} and the numbers.`,
    );
  },
  (i) => {
    const v = at(LETTERS, i + 4);
    const [a, b, k, c] = [pick(i, 5, 7, 2), pick(i, 3, 5, 2), pick(i, 5, 6, 3), pick(i, 7, 11, 2)];
    const e = c === b * k ? c + 1 : c;
    return q(
      `Simplify (${a} − ${b}${v})${k} + ${lin([e, v])} − ${a + 1}. Write the answer as A${v} + B.`,
      parts(["A", "B"], [e - b * k, a * k - a - 1]),
      `The factor ${k} is on the right. It still multiplies each term in the parentheses. Then combine like terms.`,
    );
  },
  (i) => {
    const v = at(LETTERS, i + 7);
    const [top, bottom] = at(
      [
        [1, 2],
        [2, 3],
        [3, 4],
        [1, 5],
        [2, 5],
        [1, 3],
        [5, 2],
      ],
      i,
    );
    const [m, n, c] = [pick(i, 3, 4, 2), pick(i, 5, 6, 1), pick(i, 5, 8, 2)];
    const s = i % 2 ? -1 : 1;
    const A = -top * m + c || 1;
    return q(
      `Simplify −(${top}/${bottom})(${lin([bottom * m, v], [s * bottom * n, ""])}) + ${lin([A + top * m, v])}. Write the answer as A${v} + B.`,
      parts(["A", "B"], [A, -s * top * n]),
      "Multiply each term in the parentheses by the negative fraction. Check each sign. Then combine like terms.",
    );
  },
  (i) => {
    const [x, y] = at(
      [
        ["m", "n"],
        ["a", "b"],
        ["p", "q"],
        ["x", "y"],
        ["r", "s"],
      ],
      i,
    );
    const [k, a, b] = [pick(i, 3, 5, 2), pick(i, 5, 7, 2), pick(i, 3, 4, 1)];
    const [j, c, d] = [pick(i, 5, 6, 2), pick(i, 7, 5, 1), pick(i, 1, 3, 2)];
    const A = -k * a + j * c;
    const extra = A === 0 ? 3 : 0;
    const B = k * b - j * d;
    const more = B === 0 ? 2 : 0;
    return q(
      `Simplify −${k}(${lin([a, x], [-b, y])}) + ${j}(${lin([c, x], [-d, y])})${extra ? ` + 3${x}` : ""}${more ? ` + 2${y}` : ""}. Write the answer as A${x} + B${y}.`,
      parts(["A", "B"], [A + extra, B + more]),
      `Remove each pair of parentheses. Combine only the terms that have the same letter.`,
    );
  },
  (i) => {
    const v = at(LETTERS, i + 2);
    const [a, b, c, d] = [pick(i, 5, 7, 3), pick(i, 3, 8, 2), pick(i, 7, 9, 2), pick(i, 5, 6, 3)];
    const high = i % 2 ? "³" : "²";
    const B = b - d || 4;
    const [none, ...some] = at(SIMPLIFIED, i);
    return q(
      `Part 1: Simplify ${lin([a, v + high], [B + d, v], [c, v + high], [-d, v])}. Write the answer as A${v}${high} + B${v}. Part 2: Find the expression that has no like terms.`,
      [
        ...parts(["Part 1: A", "Part 1: B"], [a + c, B]),
        choice("Part 2: already simplified", none, ...some),
      ],
      "Like terms have the same letter with the same exponent. Add the coefficients of like terms. Do not change the exponents.",
    );
  },
);

// ---------- 8: absolute value expressions ----------

const absolute = (prompt: string, inside: number, value: number, hint: string, label = "") =>
  q(
    `${prompt} First find the value between the absolute value bars.${label}`,
    [
      ["Value between the bars, before the absolute value", inside],
      ["Value of the expression", value],
    ],
    hint,
  );
const ABS_HINT =
  "Substitute the values. Simplify between the bars. An absolute value is a distance from zero. Then do the operations outside the bars.";

const absoluteValue = rotate(
  (i) => {
    const v = at(LETTERS, i);
    const [a, b, c] = [pick(i, 7, 13, 6), pick(i, 3, 4, 2), pick(i, 5, 7, 3)];
    const x = i % 3 === 2 ? c + pick(i, 5, 8, 2) : c - pick(i, 5, 9, 2);
    return absolute(
      `Evaluate ${a} − ${b}|${v} − ${c}| for ${v} = ${num(x)}.`,
      x - c,
      a - b * Math.abs(x - c),
      ABS_HINT,
    );
  },
  (i) => {
    const [b, y, z] = [-pick(i, 3, 5, 1), pick(i, 5, 7, 2), (i % 2 ? -1 : 1) * pick(i, 7, 6, 2)];
    const [k, m, n] = [pick(i, 1, 3, 2), pick(i, 3, 4, 2), pick(i, 5, 4, 2)];
    const s = i % 3 === 1 ? -1 : 1;
    return absolute(
      `Evaluate |${k}b − ${m}y| + ${n}z for b = ${num(s * b)}, y = ${num(s * y)} and z = ${num(z)}.`,
      k * s * b - m * s * y,
      Math.abs(k * s * b - m * s * y) + n * z,
      ABS_HINT,
    );
  },
  (i) => {
    const [m, p, r] = [-pick(i, 5, 6, 2), pick(i, 3, 5, 2), pick(i, 7, 9, 1)];
    const k = pick(i, 3, 7, 3);
    const flip = i % 2 ? -1 : 1;
    // The value between the bars is not 0.
    const first = pick(i, 5, 8, 2);
    const a = first + flip * k * m + 2 * p * r === 0 ? first + 3 : first;
    return absolute(
      `Evaluate −|${a} ${flip > 0 ? "+" : "−"} ${k}m + 2pr| for m = ${num(m)}, p = ${p} and r = ${r}.`,
      a + flip * k * m + 2 * p * r,
      -Math.abs(a + flip * k * m + 2 * p * r),
      "Find each product between the bars. Then add or subtract. The negative sign outside the bars applies last.",
    );
  },
  (i) => {
    const x = round((10 * pick(i, 1, 3, 1) + pick(i, 3, 8, 1)) / 10, 1);
    const z = round(-(10 * pick(i, 3, 7, 2) + pick(i, 7, 9, 1)) / 10, 1);
    const [k, y, n] = [pick(i, 1, 3, 2), (i % 2 ? 1 : -1) * pick(i, 5, 6, 2), pick(i, 3, 4, 2)];
    const inside = round(k * x + z);
    return absolute(
      `Evaluate |${k}x + z| + ${n}y for x = ${num(x)}, y = ${num(y)} and z = ${num(z)}.`,
      inside,
      round(Math.abs(inside) + n * y),
      ABS_HINT,
      " Give exact decimals.",
    );
  },
  (i) => {
    const [bTop, bBottom] = at(
      [
        [3, 4],
        [1, 2],
        [2, 5],
        [5, 6],
        [3, 2],
        [1, 4],
        [2, 3],
      ],
      i,
    );
    const [cTop, cBottom] = at(
      [
        [2, 3],
        [1, 2],
        [3, 5],
        [1, 4],
        [4, 3],
      ],
      i,
    );
    const [u, w] = [pick(i, 3, 4, 2), pick(i, 5, 4, 2)];
    const k = pick(i, 7, 9, 1);
    const inside = -(w * cTop) - u * bTop;
    const outer = i % 2 ? 1 : -1;
    return absolute(
      `Evaluate ${outer < 0 ? `−|${w * cBottom}c − ${u * bBottom}b| + ${k}` : `${k} + 2|${w * cBottom}c − ${u * bBottom}b|`} for b = ${bTop}/${bBottom} and c = −${cTop}/${cBottom}.`,
      inside,
      outer < 0 ? inside + k : k - 2 * inside,
      "Multiply each fraction by its coefficient. Subtract the products. Then use the absolute value and the operations outside the bars.",
    );
  },
);

// ---------- 11: ratios and percentages as metrics ----------

const RATE_STORIES: [string, string, string, string][] = [
  // [things, bad event, place, unit]
  ["Machine", "faulty parts", "parts", "Which machine has the lower rate of faulty parts?"],
  ["Farm", "cracked eggs", "eggs", "Which farm has the lower rate of cracked eggs?"],
  ["Airline", "late flights", "flights", "Which airline has the lower rate of late flights?"],
  ["Shop", "returned orders", "orders", "Which shop has the lower rate of returned orders?"],
];
const ROW = [36, 54, 47, 62, 38, 75, 41, 58, 66, 43, 52, 71];
const metrics = rotate(
  (i) => {
    const [thing, bad, all, question] = at(RATE_STORIES, i);
    const n1 = at(ROW, i);
    const n2 = at(ROW, i + 4) + 13;
    const f1 = pick(i, 5, 7, 4);
    // The two rates are close, so the student must calculate them.
    const f2 = Math.max(2, Math.round((f1 / n1) * n2) + (i % 2 ? 1 : -1));
    const [r1, r2] = [(100 * f1) / n1, (100 * f2) / n2];
    return q(
      `${thing} A has ${f1} ${bad} in ${n1} ${all}. ${thing} B has ${f2} ${bad} in ${n2} ${all}. Give each rate as a percent, to the nearest tenth. ${question}`,
      [
        [`Rate for ${thing.toLowerCase()} A (%, to the nearest tenth)`, round(r1, 1)],
        [`Rate for ${thing.toLowerCase()} B (%, to the nearest tenth)`, round(r2, 1)],
        [
          "Lower rate",
          r1 < r2 ? `${thing} A` : `${thing} B`,
          [`${thing} A`, `${thing} B`, "The rates are equal"],
        ],
      ],
      "Divide the part by the whole for each one. Write each quotient as a percent. Compare the percents, not the counts.",
    );
  },
  (i) => {
    const total = at([46, 35, 60, 45, 52, 70, 38, 64, 55, 42, 48, 65], i);
    const percent = at([84, 70, 75, 90, 65, 80], i + Math.floor(i / 6));
    const need = Math.ceil(round((total * percent) / 100, 6));
    const got = need + [-1, 0, -2, 2, 1][i % 5];
    return q(
      `A test has ${total} questions. A student needs at least ${percent}% correct answers to pass. Find the least number of correct answers that passes. Bo has ${got} correct answers. Find his percent to the nearest tenth. Does he pass?`,
      [
        ["Least number of correct answers", need],
        ["Percent of correct answers for Bo, to the nearest tenth", round((100 * got) / total, 1)],
        [
          "Decision",
          got >= need ? "Bo passes" : "Bo does not pass",
          ["Bo passes", "Bo does not pass", "The data are not sufficient to decide"],
        ],
      ],
      "Find the given percent of the number of questions. The number of answers must be a whole number, and it must reach the limit.",
    );
  },
  (i) => {
    const income = 100 * at([40, 25, 32, 48, 36, 50, 28, 45, 52, 30, 44, 38], i);
    const limit = at([36, 40, 35, 30], i);
    const allowed = (income * limit) / 100;
    const debt = 10 * Math.round((allowed + at([180, -210, -130, 240, 90, -160], i)) / 10);
    const [rent, car] = [debt - 10 * pick(i, 5, 7, 18), 10 * pick(i, 5, 7, 18)];
    return q(
      `A family earns ${dollars(income)} each month. It pays ${dollars(rent)} for its house loan and ${dollars(car)} for its car loan each month. A bank gives a new loan only if these payments are at most ${limit}% of the income. Give the percent to the nearest tenth.`,
      [
        [
          "Percent of the income that pays for loans, to the nearest tenth",
          round((100 * debt) / income, 1),
        ],
        ["Greatest total payment that the bank accepts (dollars)", allowed],
        [
          "Decision of the bank",
          debt <= allowed ? "Gives the loan" : "Does not give the loan",
          ["Gives the loan", "Does not give the loan", "The data are not sufficient to decide"],
        ],
      ],
      "Add the payments first. Divide the total by the income. Then find the given percent of the income.",
    );
  },
  (i) => {
    const mean = pick(i, 3, 5, 4);
    const hours = mean + [1.5, -1.5, 2, -2.5, 0.5, -2][i % 6];
    const [flat, exact] = [5 * pick(i, 3, 5, 10), 5 * pick(i, 3, 5, 10) + 10];
    const [a, b] = [flat * mean, exact * hours];
    const same = a === b;
    const costB = b;
    return q(
      `Two repair companies use different methods. Company A charges ${dollars(flat)} for each hour of its mean job time. This mean is ${mean} hours. Company B charges ${dollars(exact)} for each real hour of the job. Your job takes ${hours} hours. Find the cost from each company. Then find the cost of company B as a percent of the cost of company A, to the nearest tenth.`,
      [
        ["Cost from company A (dollars)", a],
        ["Cost from company B (dollars)", costB],
        [
          "Cost of B as a percent of the cost of A, to the nearest tenth",
          round((100 * costB) / a, 1),
        ],
        [
          "Better choice for the lower cost",
          same ? "The costs are equal" : a < b ? "Company A" : "Company B",
          ["Company A", "Company B", "The costs are equal"],
        ],
      ],
      "Company A always uses its mean time. Company B uses your real time. For the percent, divide the cost of B by the cost of A.",
    );
  },
  (i) => {
    const base = at([12, 60, 25, 50, 14, 80, 30, 64, 16, 40, 28, 55], i);
    const ratio = at([0.95, 0.9, 0.96, 0.85, 0.92], i);
    const slowest = round(base * ratio, 2);
    const time = round(slowest + at([-0.3, 0.4, -0.6, 0.6, 0.2, -0.4, 0.5], i), 1);
    return q(
      `A coach compares the time of each runner with a time of ${base} seconds. For the team, the ratio of the runner's time to ${base} seconds must be at most ${ratio}. Find the slowest time that is accepted. Kim runs in ${time.toFixed(1)} seconds. Find her ratio to the nearest thousandth. Is she accepted?`,
      [
        ["Slowest accepted time (seconds)", slowest],
        ["Ratio for Kim, to the nearest thousandth", round(time / base, 3)],
        [
          "Decision",
          time <= slowest ? "Kim is accepted" : "Kim is not accepted",
          ["Kim is accepted", "Kim is not accepted", "The data are not sufficient to decide"],
        ],
      ],
      "The runner's time is the first part of the ratio. Use the limit of the ratio to find the time that gives equality.",
    );
  },
);

// ---------- 13: words to equations ----------

const equationWords: ((a: number, b: number, c: number) => [string, number, number, number])[] = [
  (a, b, c) => [`${b} more than ${a} times a number x is ${c}`, a, b, c],
  (a, b, c) => [`${b} less than ${a} times a number x is ${c}`, a, -b, c],
  (a, b, c) => [`${b} decreased by ${a} times a number x is ${c}`, -a, b, c],
  (a, b, c) => [`The sum of ${b} and ${a} times a number x is the same as ${c}`, a, b, c],
  (a, b, c) => [`${a} times a number x is subtracted from ${b}. The result is ${c}`, -a, b, c],
];
const groupedEquations: ((a: number, b: number, c: number) => Phrase)[] = [
  (a, b, c) => [
    `${a} times the sum of a number x and ${b} is ${c}`,
    `${a}(x + ${b}) = ${c}`,
    `${a}x + ${b} = ${c}`,
    `x + ${a * b} = ${c}`,
    `${a} + x + ${b} = ${c}`,
  ],
  (a, b, c) => [
    `The difference of a number x and ${b}, divided by ${a}, is equal to ${c}`,
    `(x − ${b})/${a} = ${c}`,
    `x − ${b}/${a} = ${c}`,
    `(${b} − x)/${a} = ${c}`,
    `${a}/(x − ${b}) = ${c}`,
  ],
  (a, b, c) => [
    `${c} decreased by ${a} times a number x is equal to ${b} times the sum of ${a + 1} and x`,
    `${c} − ${a}x = ${b}(${a + 1} + x)`,
    `${c} − ${a}x = ${b} × ${a + 1} + x`,
    `${a}x − ${c} = ${b}(${a + 1} + x)`,
    `(${c} − ${a})x = ${b}(${a + 1} + x)`,
  ],
  (a, b, c) => [
    `Twice the difference of ${c} and a number x is ${b} more than the number`,
    `2(${c} − x) = x + ${b}`,
    `2(x − ${c}) = x + ${b}`,
    `2 × ${c} − x = x + ${b}`,
    `2(${c} − x) + ${b} = x`,
  ],
];
const formulas: Phrase[] = [
  [
    "The area A of a square is the square of its side length s",
    "A = s²",
    "A = 2s",
    "A = 4s",
    "A² = s",
  ],
  [
    "The perimeter P of a triangle is the sum of its side lengths a, b and c",
    "P = a + b + c",
    "P = abc",
    "P = a + bc",
    "P = 3(a + b + c)",
  ],
  [
    "Simple interest I is the product of the principal P, the yearly rate r and the time t",
    "I = Prt",
    "I = P + rt",
    "I = P + r + t",
    "I = Pr + t",
  ],
  [
    "The area A of a trapezoid is one half of the height h times the sum of the bases a and b",
    "A = (1/2)h(a + b)",
    "A = (1/2)ha + b",
    "A = (1/2)(h + a + b)",
    "A = (1/2)hab",
  ],
  [
    "The volume V of a cylinder is the product of π, the square of the radius r and the height h",
    "V = πr²h",
    "V = (πr)²h",
    "V = 2πrh",
    "V = π(rh)²",
  ],
  [
    "The perimeter P of a rectangle is twice the sum of the length l and the width w",
    "P = 2(l + w)",
    "P = 2l + w",
    "P = 2lw",
    "P = l + 2w",
  ],
  [
    "The surface area S of a box is twice the sum of the products wh, lw and lh",
    "S = 2(wh + lw + lh)",
    "S = 2wh + lw + lh",
    "S = 2lwh",
    "S = 2(w + h)(l + w)",
  ],
  [
    "The force F on an object is the product of its mass m and its acceleration a",
    "F = ma",
    "F = m + a",
    "F = m/a",
    "F = a/m",
  ],
  [
    "The mean M of two numbers a and b is their sum divided by 2",
    "M = (a + b)/2",
    "M = a + b/2",
    "M = 2(a + b)",
    "M = 2/(a + b)",
  ],
  [
    "The speed s is the quotient of the distance d and the time t",
    "s = d/t",
    "s = t/d",
    "s = dt",
    "s = d − t",
  ],
  [
    "The Fahrenheit temperature F is 32 more than 9/5 of the Celsius temperature C",
    "F = (9/5)C + 32",
    "F = (9/5)(C + 32)",
    "F = (9/5 + 32)C",
    "F = 32C + 9/5",
  ],
  [
    "The volume V of a pyramid is one third of the product of the base area B and the height h",
    "V = (1/3)Bh",
    "V = 3Bh",
    "V = (1/3)B + h",
    "V = (1/3)(B + h)",
  ],
];
const RATES: [(a: number, b: number) => string, string, 1 | -1, number, number][] = [
  // [story, meaning of y, direction, scale of the rate, scale of the start]
  [
    (a, b) => `A pool has ${b} liters of water. A hose adds ${a} liters each minute.`,
    "the liters of water after x minutes",
    1,
    1,
    10,
  ],
  [
    (a, b) => `A candle is ${b} mm tall. It becomes ${a} mm shorter each hour.`,
    "the height in millimeters after x hours",
    -1,
    1,
    20,
  ],
  [
    (a, b) => `A plane is at ${comma(b)} meters. It goes down ${a} meters each minute.`,
    "the height in meters after x minutes",
    -1,
    20,
    500,
  ],
  [
    (a, b) =>
      `A phone plan has a fee of $${a} for each month. There is a one-time cost of $${b} for the phone.`,
    "the total cost in dollars after x months",
    1,
    2,
    15,
  ],
];

const wordsToEquations = rotate(
  (i) => {
    const [a, b, c] = [pick(i, 5, 8, 2), pick(i, 7, 13, 4), pick(i, 5, 17, 23)];
    const [words, A, B, C] = at(equationWords, i)(a, b, c);
    const [phrase, right, ...others] = at(groupedEquations, i)(a + 1, pick(i, 3, 5, 3), c + 12);
    return q(
      `Write an equation for each sentence. Sentence 1: "${words}." Write it as Ax + B = C with the numbers from the sentence. A and B can be negative. Sentence 2: "${phrase}." Choose the equation.`,
      [
        ["Sentence 1: A", A],
        ["Sentence 1: B", B],
        ["Sentence 1: C", C],
        choice("Sentence 2", right, ...others),
      ],
      "Find the word that means equals. Then write the operations on each side. The words sum and difference can make a group.",
    );
  },
  (i) => {
    const [story, meaning, sign, k, m] = at(RATES, i);
    const [a, b] = [k * pick(i, 5, 7, 4), m * pick(i, 5, 11, 8)];
    return q(
      `${story(a, b)} Let y be ${meaning}. Write an equation in the form y = Ax + B. Use a negative number for a decrease.`,
      [
        ["A", sign * a],
        ["B", b],
      ],
      "Find the amount that changes for each x. Then find the amount that is there at the start, when x is 0.",
    );
  },
  (i) => {
    const kind = i % 3;
    const [a, b] = [kind === 2 ? 3 : pick(i, 3, 4, 2), pick(i, 7, 12, 3)];
    const c = [a * 7 + b, a * 20 - b, a * 50 + b][kind];
    const story = [
      `Mia walks at ${a} miles each hour. She already walked ${b} miles today. Her goal is a total of ${c} miles. Let x be the number of hours that she must still walk`,
      `A business sells ${c} cars. This is ${b} less than ${a} times the number of trucks that it sells. Let x be the number of trucks`,
      `The height of an adult is ${c} cm. This is ${b} cm more than ${a} times the height at birth. Let x be the height at birth in centimeters`,
    ][kind];
    const [phrase, right, ...others] = at(groupedEquations, i + 2)(a + 3, b + 2, c + 5);
    return q(
      `Part 1: ${story}. Write an equation as Ax + B = C with the numbers from the story. B can be negative. Part 2: Choose the equation for this sentence: "${phrase}."`,
      [
        ["Part 1: A", a],
        ["Part 1: B", kind === 1 ? -b : b],
        ["Part 1: C", c],
        choice("Part 2", right, ...others),
      ],
      "Find the total or the quantity that the story compares. Write the other numbers and x on the opposite side.",
    );
  },
  (i) => {
    const [words, right, ...others] = at(formulas, i * 5);
    const [a, b] = [pick(i, 5, 7, 3), pick(i, 3, 8, 12)];
    const down = i % 2 === 1;
    return q(
      `Part 1: Write a formula for this sentence: "${words}." Part 2: ${down ? `A tank has ${10 * b} liters of water. Each hour, ${a} liters flow out.` : `A boat rental has a fixed cost of $${b}. Each hour costs $${a} more.`} Write a formula for the ${down ? "liters that are left" : "cost C in dollars"} after h hours in the form Mh + N.${down ? " Use a negative number for a decrease." : ""}`,
      [
        choice("Part 1: formula", right, ...others),
        ["Part 2: M", down ? -a : a],
        ["Part 2: N", down ? 10 * b : b],
      ],
      "Name each quantity with its letter. Write the operations in the order of the words. Check for a sum that is one group.",
    );
  },
  (i) => {
    const [n, b] = [pick(i, 3, 5, 3), pick(i, 5, 7, 6)];
    // With other prices, a wrong equation gives the correct price by accident.
    let p = pick(i, 7, 11, 3);
    while (p === n || p === b) p += 1;
    const [t1, t2] = [n * (p + b), n * p + b];
    const [item, unit, extra] = at(
      [
        ["kits", "tool", "case"],
        ["gift boxes", "candle", "ribbon"],
        ["team bags", "shirt", "cap"],
      ],
      i,
    );
    const equation = (total: number) => [
      `${n}(x + ${b}) = ${total}`,
      `${n}x + ${b} = ${total}`,
      `x + ${n * b} = ${total}`,
      `${n + b}x = ${total}`,
    ];
    const first = equation(t1);
    const [one, two, ...rest] = equation(t2);
    const stories = [
      q(
        `Order 1: A club buys ${n} equal ${item}. Each one contains a ${unit} and a ${extra} that costs $${b}. The total is $${t1}. Order 2: The club buys ${n} of the same ${unit}s without other items. Delivery of the full order costs $${b}. The total is $${t2}. Let x be the price of one ${unit} in dollars.`,
        [
          choice("Equation for order 1", first[0], ...first.slice(1)),
          choice("Equation for order 2", two, one, ...rest),
        ],
        "Decide if the second cost occurs one time or for each item.",
      ),
      q(
        `Order 1: A club buys ${n} of the same ${unit}s. It also pays a single delivery cost of $${b}. The total is $${t2}. Order 2: The club buys ${n} equal ${item}. Each one contains a ${unit} and a ${extra} that costs $${b}. The total is $${t1}. Let x be the price of one ${unit} in dollars.`,
        [
          choice("Equation for order 1", two, one, ...rest),
          choice("Equation for order 2", first[0], ...first.slice(1)),
        ],
        "Decide if the second cost occurs one time or for each item.",
      ),
    ];
    return at(stories, i);
  },
);

// ---------- 14: one-step equations ----------

const PROPERTIES = [
  "Addition Property of Equality",
  "Subtraction Property of Equality",
  "Multiplication Property of Equality",
  "Division Property of Equality",
];
const oneStep = (
  one: [text: string, x: number],
  two: [text: string, x: number],
  property: [part: number, index: number] | null,
  hint: string,
  note = "",
) =>
  q(
    `Solve each equation. Part 1: ${one[0]}. Part 2: ${two[0]}.${note && ` ${note}`}${property ? ` Then name the Property of Equality that undoes the operation on the variable in part ${property[0]}.` : ""}`,
    [
      ["Solution of part 1", one[1]],
      ["Solution of part 2", two[1]],
      ...(property
        ? [[`Property for part ${property[0]}`, PROPERTIES[property[1]], PROPERTIES] as Field]
        : []),
    ],
    hint,
  );
const ADD: [number, number, number, number][] = [
  // [top, bottom] of the number in the equation, then of the result
  [2, 5, 3, 4],
  [1, 2, 5, 8],
  [5, 7, 2, 7],
  [1, 3, 1, 4],
  [3, 8, 1, 2],
  [2, 3, 1, 6],
  [1, 4, 5, 6],
  [3, 10, 4, 5],
  [4, 9, 1, 3],
  [1, 6, 7, 8],
  [3, 5, 1, 2],
  [5, 12, 2, 3],
];
const FACTORS: [number, number][] = [
  [2, 5],
  [3, 4],
  [2, 3],
  [5, 6],
  [4, 7],
  [3, 8],
  [5, 2],
];

/** A student does the operation again. This is not the inverse operation. */
const oneStepCheck = (
  left: string,
  right: number,
  wrong: number,
  value: number,
  x: number,
  hint: string,
) =>
  q(
    `A student solves ${left} = ${num(right)} and gets y = ${num(wrong)}. Substitute this number in the left side. Compare the result with ${num(right)}. Then find the correct solution.`,
    [
      [`Value of the left side for y = ${num(wrong)}`, value],
      ["Correct solution", x],
    ],
    `A solution makes the two sides equal. ${hint}`,
  );

const multiplyOrDivide = rotate(
  (i) => {
    const v = at(LETTERS, i);
    const [k, y] = [-pick(i, 5, 8, 3), (i % 2 ? 1 : -1) * pick(i, 7, 9, 3)];
    const [d, n] = [pick(i, 5, 11, 3), (i % 3 === 1 ? 1 : -1) * pick(i, 7, 8, 5)];
    const right = i % 2 === 1;
    return oneStep(
      [`${lin([k, v])} = ${num(k * y)}`, y],
      [right ? `c/${d} = ${num(n)}` : `${num(n)} = c/${d}`, n * d],
      i % 3 === 2 ? [1, 3] : [2, 2],
      "Find the operation on the variable. Do the inverse operation on both sides.",
    );
  },
  (i) => {
    const [top, bottom] = at(FACTORS, i);
    const [m, s] = [pick(i, 5, 7, 2), i % 3 === 0 ? -1 : 1];
    const [d, n] = [pick(i, 3, 7, 3), pick(i, 5, 8, 2)];
    const t = i % 2 ? -1 : 1;
    return oneStep(
      [`(${top}/${bottom})x = ${num(s * top * m)}`, s * bottom * m],
      [`−k/${d} = ${num(t * n)}`, -t * n * d],
      null,
      "In part 1, multiply both sides by the reciprocal of the fraction. In part 2, keep the negative sign when you undo the division.",
    );
  },
  (i) => {
    const [a, x] = [pick(i, 5, 7, 3), (i % 2 ? 1 : -1) * pick(i, 7, 9, 2)];
    return i % 3
      ? oneStepCheck(`${a}y`, a * x, a * a * x, a ** 3 * x, x, "Undo the multiplication.")
      : oneStepCheck(`y/${a}`, x, x, x / a, a * x, `Undo the division. ${FRACTION_NOTE}`);
  },
  (i) => {
    const [a, x] = [pick(i, 5, 9, 2) / 10, (i % 3 ? 1 : -1) * pick(i, 7, 11, 4)];
    const [d, n] = [-pick(i, 7, 9, 2), (i % 2 ? 1 : -1) * pick(i, 5, 7, 4)];
    return oneStep(
      [`${a}w = ${num(round(a * x, 1))}`, x],
      [`${num(n)} = z ÷ (${num(d)})`, n * d],
      null,
      "In part 1, divide both sides by the decimal number. In part 2, multiply both sides by the negative number.",
    );
  },
);

const addOrSubtract = rotate(
  (i) => {
    const v = at(LETTERS, i);
    const [x, a] = [(i % 3 === 0 ? 1 : -1) * pick(i, 5, 13, 4), pick(i, 7, 15, 8)];
    const [b, y] = [100 + 7 * pick(i, 5, 17, 3), -10 * pick(i, 3, 11, 12) - pick(i, 7, 9, 1)];
    const minus = i % 2 === 0;
    return oneStep(
      [`${lin([1, v], [minus ? -a : a, ""])} = ${num(minus ? x - a : x + a)}`, x],
      [i % 4 < 2 ? `${num(y + b)} = ${b} + h` : `h + ${b} = ${num(y + b)}`, y],
      i % 3 === 2 ? [2, 1] : [1, minus ? 0 : 1],
      "Find the operation on the variable. Do the inverse operation on both sides.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(ADD, i);
    const minus = (i + Math.floor(i / 12)) % 2 === 1;
    const [e, x] = [pick(i, 7, 17, 9), pick(i, 5, 19, 6) * (i % 3 === 1 ? -1 : 1)];
    return oneStep(
      [`w ${minus ? "−" : "+"} ${a}/${b} = ${c}/${d}`, minus ? c / d + a / b : c / d - a / b],
      [`${e} − (−f) = ${num(e + x)}`, x],
      null,
      "In part 1, use a common denominator. In part 2, write the subtraction of a negative as an addition.",
      `Give exact answers. ${FRACTION_NOTE}`,
    );
  },
  (i) => {
    const [x, a] = [(i % 2 ? 1 : -1) * pick(i, 5, 9, 3), pick(i, 7, 11, 6)];
    const s = i % 3 ? 1 : -1;
    return oneStepCheck(
      `y ${s > 0 ? "+" : "−"} ${a}`,
      x + s * a,
      x + 2 * s * a,
      x + 3 * s * a,
      x,
      `Undo the ${s > 0 ? "addition" : "subtraction"}.`,
    );
  },
  (i) => {
    const [a, x] = [pick(i, 7, 19, 12) / 10, (i % 3 ? -1 : 1) * (pick(i, 5, 23, 11) / 10)];
    const [b, y] = [pick(i, 5, 11, 14), pick(i, 3, 7, 2) * (i % 2 ? 1 : -1)];
    return oneStep(
      [`z + ${a} = ${num(round(x + a, 1))}`, x],
      [`${num(y - b)} = −${b} + g`, y],
      null,
      "In part 1, subtract the decimal number from both sides. In part 2, find the number that you must add to both sides.",
    );
  },
);

// ---------- 17: multi-step equations ----------

const multiStep = rotate(
  (i) => {
    const v = at(LETTERS, i);
    const [a, b, x] = [pick(i, 5, 7, 3), pick(i, 7, 13, 4), (i % 3 ? 1 : -1) * pick(i, 5, 9, 2)];
    const s = i % 2 ? 1 : -1;
    const [d, c, y] = [pick(i, 3, 5, 3), pick(i, 5, 8, 3), (i % 4 < 2 ? 1 : -1) * pick(i, 7, 6, 3)];
    return q(
      `Solve each equation. Part 1: ${lin([a, v], [s * b, ""])} = ${num(a * x + s * b)}. Part 2: r/${d} ${s > 0 ? "−" : "+"} ${c} = ${num(y - s * c)}.`,
      [
        ["Solution of part 1", x],
        ["Solution of part 2", y * d],
      ],
      "Undo the addition or subtraction first. Then undo the multiplication or division. Check each solution in the original equation.",
    );
  },
  (i) => {
    const v = at(LETTERS, i + 2);
    const [d, y] = [pick(i, 5, 7, 2), (i % 2 ? -1 : 1) * pick(i, 3, 7, 3)];
    const a = pick(i, 7, 11, 2);
    const s = i % 3 === 0 ? -1 : 1;
    const [e, m, c] = [-pick(i, 3, 4, 2), pick(i, 5, 7, 4), pick(i, 5, 9, 3)];
    return q(
      `Solve each equation. In each fraction, the numerator is one group. Part 1: (${lin([1, v], [s * a, ""])})/${d} = ${num(y)}. Part 2: ${num(m)} = (${c} + z)/(${num(e)}).`,
      [
        ["Solution of part 1", d * y - s * a],
        ["Solution of part 2", e * m - c],
      ],
      "The division is the last operation on the variable. Undo it first. Then undo the addition or subtraction.",
    );
  },
  (i) => {
    const [a, b, x] = [
      pick(i, 5, 12, 11),
      pick(i, 3, 5, 2),
      (i % 3 === 1 ? 1 : -1) * pick(i, 5, 8, 3),
    ];
    const [d, y, c] = [pick(i, 3, 4, 3), (i % 2 ? 1 : -1) * pick(i, 7, 9, 2), pick(i, 5, 11, 12)];
    return q(
      `Solve each equation. Part 1: ${num(a - b * x)} = ${a} − ${b}n. Part 2: (${c} − w)/${d} = ${num(y)}.`,
      [
        ["Solution of part 1", x],
        ["Solution of part 2", c - d * y],
      ],
      "In part 1, first subtract the number that does not multiply n. In part 2, first undo the division. Keep the sign of the variable.",
    );
  },
  (i) => {
    const [top, bottom] = at(FACTORS, i);
    const [m, b] = [(i % 2 ? -1 : 1) * pick(i, 5, 8, 2), pick(i, 7, 10, 3)];
    const [a, c] = [at([4, 6, 8, 5, 10, 12], i), pick(i, 5, 7, 1)];
    const r = at([1, 3, 5, -1, -3, 7, 9], i);
    return q(
      `Solve each equation. Part 1: (${top}/${bottom})x − ${b} = ${num(top * m - b)}. Part 2: ${a}y + ${c} = ${num(r + c)}. Give exact answers. ${FRACTION_NOTE}`,
      [
        ["Solution of part 1", bottom * m],
        ["Solution of part 2", r / a],
      ],
      "Add or subtract first. In part 1, multiply both sides by the reciprocal of the coefficient. In part 2, divide both sides by the coefficient.",
    );
  },
  (i) => {
    const [a, b, x] = [pick(i, 5, 6, 3), pick(i, 7, 9, 2), (i % 2 ? -1 : 1) * pick(i, 5, 7, 3)];
    const s = i % 3 === 0 ? -1 : 1;
    const c = a * x + s * b;
    // In some questions the proposed number is the solution.
    const guess = i % 5 === 3 || i % 5 === 0 ? x : x + [2, -1, 3][i % 3];
    const value = a * guess + s * b;
    return q(
      `Rosa says that x = ${num(guess)} is the solution of ${lin([a, "x"], [s * b, ""])} = ${num(c)}. Check her answer by substitution. Then solve the equation.`,
      [
        [`Value of the left side for x = ${num(guess)}`, value],
        [
          "Result of the check",
          value === c
            ? "Her answer is correct"
            : value > c
              ? "The left side is too large"
              : "The left side is too small",
          ["Her answer is correct", "The left side is too large", "The left side is too small"],
        ],
        ["Solution of the equation", x],
      ],
      "Replace x with her number. Multiply first. Compare the result with the right side. Then undo the operations in reverse order.",
    );
  },
);

// ---------- 16: literal and distributive equations ----------

/** Equations with the solution x = n/a. */
const literalForms: ((n: number, b: number) => [text: string, wrong: number])[] = [
  (n, b) => [`ax + ${b} = ${num(n + b)}`, n + 2 * b],
  (n, b) => [`${num(n - b)} = ax − ${b}`, n - 2 * b],
  (n, b) => [`${b} − ax = ${num(b - n)}`, -n],
  (n, b) => [`(ax − ${b})/2 = ${num((n - b) / 2)}`, (n - b) / 2],
  (n, b) => [`${2 * n}/(ax) + ${b} = ${b + 2}`, 2 * n],
];
const literalAnswer = (i: number, label: string) => {
  const kind = i % literalForms.length;
  const b = pick(i, 7, 12, 3);
  // For the fourth form, n and b are different, and both are odd or both are even.
  const start = pick(i, 5, 11, 7);
  const n0 = start === b ? start + 2 : start;
  const n = kind === 3 && (n0 - b) % 2 ? (n0 + 1 === b ? n0 + 3 : n0 + 1) : n0;
  const signed = kind < 3 && i % 2 ? -n : n;
  const [text, wrong] = literalForms[kind](signed, b);
  const field = wordChoice(
    label,
    `${num(signed)}/a`,
    [
      `${num(signed)}a`,
      `${num(wrong)}/a`,
      `${num(-signed)}/a`,
      `a/${group(signed)}`,
      `${num(signed + 1)}/a`,
    ],
    5,
  );
  return [text, field] as const;
};
const literalSolve = (seed: number) => {
  const [one, first] = literalAnswer(seed, "Part 1: x");
  const [two, second] = literalAnswer(3 * seed + Math.floor(seed / 5) + 1, "Part 2: x");
  return q(
    `Solve each equation for x. The number a is not 0. Part 1: ${one}. Part 2: ${two}.`,
    [first, second],
    "Use the same steps as for an equation with one variable. Undo each operation in the opposite order. The letter a stays in the answer.",
  );
};
const distributiveEquation = (seed: number) => {
  const i = Math.floor(seed / 5);
  const x = (seed % 2 ? -1 : 1) * pick(seed, 7, 9, 1);
  const [k, c, b] = [pick(seed, 5, 4, 2), pick(seed, 7, 8, 1), pick(seed, 5, 9, 3)];
  const m = pick(i, 1, 3, 2);
  const [text, hint] = [
    () => [`−${k}(x + ${c}) + ${b} = ${num(-k * (x + c) + b)}`, `Multiply both terms by −${k}`],
    () => [
      `${k}(${m}x − ${c}) + ${b} = ${num(k * (m * x - c) + b)}`,
      `Multiply both terms by ${k}`,
    ],
    () => [
      `${num(b + 5 - k * (x - c))} = ${b + 5} − ${k}(x − ${c})`,
      `Multiply both terms by −${k}. Check the signs`,
    ],
    () => [
      `${k + 1}(${m}x + ${c}) − ${(k + 1) * m - 1}x = ${num(x + (k + 1) * c)}`,
      "Remove the parentheses. Then combine the terms with x",
    ],
    () => [
      `(1/${k})(${k * m}x − ${k * c}) + ${b} = ${num(m * x - c + b)}`,
      "Multiply both terms by the fraction",
    ],
  ][seed % 5]();
  return q(
    `Solve ${text}.`,
    [["x", x]],
    `First simplify the side with the parentheses. ${hint}. Then undo each operation.`,
  );
};

// ---------- 19: variables on both sides ----------

const COEFFICIENTS: [number, number, number, number][] = [
  // [p, q, r, s] for (p/q)x and (r/s)x
  [2, 3, 1, 2],
  [3, 4, 1, 2],
  [1, 2, 1, 5],
  [5, 6, 1, 3],
  [3, 5, 1, 2],
  [1, 3, 3, 4],
  [2, 5, 3, 2],
];
const both = (one: [string, number], two: [string, number], hint: string) =>
  q(
    `Solve each equation. Part 1: ${one[0]}. Part 2: ${two[0]}. Give exact answers.`,
    [
      ["Solution of part 1", one[1]],
      ["Solution of part 2", two[1]],
    ],
    hint,
  );
/** a(x + b) + c = dx + e */
const bracketSide = (i: number): [string, number] => {
  const [a, b, c] = [pick(i, 3, 4, 3), (i % 2 ? 1 : -1) * pick(i, 5, 7, 2), pick(i, 5, 8, 1)];
  const [d, x] = [pick(i, 1, 2, 1) * (i % 3 ? 1 : -1), (i % 4 < 2 ? 1 : -1) * pick(i, 7, 9, 2)];
  return [
    `${a}(${lin([1, "x"], [b, ""])}) + ${c} = ${lin([d, "x"], [a * (x + b) + c - d * x, ""]) || "0"}`,
    x,
  ];
};
/** a(bx + c) = d(ex + f) */
const bracketBoth = (i: number): [string, number] => {
  const [a, d] = at(
    [
      [3, 2],
      [4, 3],
      [5, 2],
      [2, 3],
      [2, 5],
    ],
    i,
  );
  const [b, e] = at(
    [
      [3, 1],
      [2, 3],
      [1, 2],
      [3, 4],
    ],
    i,
  );
  const [k, m] = [(i % 2 ? -1 : 1) * pick(i, 3, 4, 1), (i % 3 ? 1 : -1) * pick(i, 1, 3, 1)];
  const flat = a * b === d * e;
  const B = flat ? b + 1 : b;
  return [
    `${a}(${lin([B, "m"], [d * m, ""])}) = ${d}(${lin([e, "m"], [(a * B - d * e) * k + a * m, ""])})`,
    d * k,
  ];
};

const bothSides = rotate(
  (i) => {
    const [a, c] = [pick(i, 5, 7, 5), (i % 2 ? 1 : -1) * pick(i, 3, 4, 1)];
    const [b, x] = [(i % 3 ? 1 : -1) * pick(i, 7, 13, 4), (i % 4 < 2 ? 1 : -1) * pick(i, 5, 9, 2)];
    const v = at(LETTERS, i);
    return both(
      [`${lin([a, v], [b, ""])} = ${lin([c, v], [(a - c) * x + b, ""])}`, x],
      bracketBoth(i),
      "In part 2, remove the parentheses first. Then collect the terms with the variable on one side and the numbers on the other side.",
    );
  },
  (i) => {
    const [p, g, r, s] = at(COEFFICIENTS, i);
    const lcd = g * s;
    const step = (p * s - r * g) * (i % 2 ? -1 : 1);
    const [b, x] = [pick(i, 5, 11, 2), lcd * (i % 2 ? -1 : 1)];
    return both(
      [`${lin([[p, g], "x"], [b, ""])} = ${lin([[r, s], "x"], [b + step, ""])}`, x],
      bracketSide(i),
      "In part 1, multiply every term by a common denominator. In part 2, remove the parentheses and combine the numbers.",
    );
  },
  (i) => {
    const [c, d] = at(
      [
        [6, 2],
        [3, 5],
        [4, 3],
        [5, 2],
        [2, 6],
      ],
      i,
    );
    const m = pick(i, 5, 7, 1);
    // (x − a)/c = x/d has the solution x = ad/(d − c).
    const a = Math.abs(d - c) * m;
    const s = i % 2 ? 1 : -1;
    return both(
      [`(b ${s < 0 ? "−" : "+"} ${a})/${c} = b/${d}`, ((-s * a * d) / (d - c)) * 1],
      bracketBoth(i + 7),
      "In part 1, multiply both sides by a common denominator. The numerator is one group. Then collect the variable terms.",
    );
  },
  (i) => {
    const [a, b, c] = [pick(i, 7, 12, 9), pick(i, 3, 5, 2), pick(i, 5, 6, 3)];
    const x = (i % 3 ? 1 : -1) * pick(i, 5, 7, 2);
    const bottom = at([2, 3, 4], i);
    const [k, y] = [pick(i, 3, 4, 2), bottom * (i % 2 ? 1 : -1) * pick(i, 3, 4, 1)];
    const f = (i % 4 < 2 ? -1 : 1) * pick(i, 5, 7, 1);
    return both(
      [`${a} − ${b}x = ${lin([c, "x"], [a - (b + c) * x, ""])}`, x],
      [
        `${k}(${lin([1, "y"], [f, ""])}) = ${lin([[1, bottom], "y"], [k * (y + f) - y / bottom, ""])}`,
        y,
      ],
      "Add or subtract a variable term so that the variable is on one side only. In part 2, remove the parentheses first.",
    );
  },
  (i) => {
    const [p, r, d] = at(
      [
        [4, 2, 5],
        [2, 1, 3],
        [3, 1, 4],
        [1, 3, 2],
        [1, 2, 5],
      ],
      i,
    );
    const [k, m] = [(i % 2 ? 1 : -1) * pick(i, 3, 4, 1), pick(i, 5, 4, 1)];
    const A = pick(i, 7, 11, 10);
    const [c, e, x] = [pick(i, 5, 6, 3), 1 + (i % 2), (i % 3 ? -1 : 1) * pick(i, 7, 8, 3)];
    return both(
      [`${lin([c, "n"])} = ${lin([e, "n"], [(c - e) * x, ""])}`, x],
      [
        `${A} − (${p}/${d})(x + ${d * m}) = ${lin([[r, d], "x"], [A - p * m - (p + r) * k, ""])}`,
        d * k,
      ],
      "In part 2, multiply both terms in the parentheses by the negative fraction. Then collect the variable terms on one side.",
    );
  },
);

// ---------- 23: proportions ----------

const proportions = rotate(
  (i) => {
    const [b, d] = at(
      [
        [6, 4],
        [3, 5],
        [8, 6],
        [2, 7],
        [10, 4],
        [5, 9],
        [4, 12],
      ],
      i,
    );
    const half = b % 2 === 0 && d % 2 === 0 && i % 2 === 0;
    const t = (i % 3 === 2 ? -1 : 1) * (pick(i, 1, 3, 1) + (half ? 0.5 : 0));
    const x = pick(i, 5, 11, 3);
    const [a, c] = [b * t - x || 0, d * t - x || 0];
    return q(
      `Solve ${top([1, "x"], [a, ""])}/${b} = ${top([1, "x"], [c, ""])}/${d}. Then substitute the solution to find the value of each ratio. ${FRACTION_NOTE}`,
      [
        ["x", x],
        ["Value of each ratio", t],
      ],
      "Set the cross products equal. Each numerator is one group. Multiply all its terms.",
    );
  },
  (i) => {
    const [p, r] = at(
      [
        [3, 7],
        [5, 2],
        [4, 9],
        [2, 11],
        [7, 5],
        [8, 3],
        [5, 6],
      ],
      i,
    );
    const j = pick(i, 1, 3, 3);
    const l = i % 2 ? j + 1 : j - 1;
    const [top, bottom] = [pick(i, 7, 9, 3) + 0.5, round(pick(i, 5, 7, 5) + 0.8, 1)];
    const k = pick(i, 1, 4, 2);
    return q(
      `Solve each proportion. Part 1: ${p * j}/x = ${p * l}/${r * l}. Part 2: w/${k} = ${top}/${bottom}. Round the answer of part 2 to the nearest hundredth.`,
      [
        ["x", r * j],
        ["w, to the nearest hundredth", round((k * top) / bottom)],
      ],
      "Multiply the numerator of each ratio by the denominator of the other ratio. Then solve the equation.",
    );
  },
  (i) => {
    const [a, c, d] = at(
      [
        [2, 4, 5],
        [3, 5, 2],
        [4, 6, 3],
        [5, 2, 1],
        [2, 7, 4],
        [6, 5, 2],
        [3, 8, 4],
      ],
      i,
    );
    const u = (i % 2 ? 1 : -1) * pick(i, 1, 3, 1);
    const x = (i % 3 ? 1 : -1) * pick(i, 5, 8, 2);
    const [b, e] = [a * u - x || 0, c * u - d * x || 0];
    return q(
      `Solve ${a}/${top([1, "g"], [b, ""])} = ${c}/(${lin([d, "g"], [e, ""])}). A denominator cannot be 0. Find the value of g that makes the left denominator 0, and check that your solution is not this value.`,
      [
        ["Solution g", x],
        ["Value of g that makes the left denominator 0", -b || 0],
      ],
      "Set the cross products equal. Multiply each term of the denominators. Then collect the terms with g on one side.",
    );
  },
  (i) => {
    const [a, d, c, f] = at(
      [
        [4, 6, 15, 10],
        [2, 3, 5, 4],
        [3, 1, 8, 6],
        [5, 2, 6, 9],
        [2, 5, 3, 12],
        [3, 4, 7, 2],
        [1, 3, 4, 9],
      ],
      i,
    );
    const t = (i % 4 === 3 ? -1 : 1) * pick(i, 1, 3, 1);
    const v = (i % 3 === 1 ? -1 : 1) * pick(i, 3, 5, 1);
    return q(
      `Solve ${top([a, "v"], [c * t - a * v, ""])}/${c} = ${top([d, "v"], [f * t - d * v, ""])}/${f}. Then substitute the solution to find the value of each ratio.`,
      [
        ["v", v],
        ["Value of each ratio", t],
      ],
      "Set the cross products equal. Multiply all terms of each numerator. Collect the terms with v on one side.",
    );
  },
  (i) => {
    const [p, r] = at(
      [
        [3, 5],
        [2, 3],
        [7, 4],
        [5, 6],
        [4, 7],
      ],
      i,
    );
    const [j, a] = [pick(i, 1, 4, 2), pick(i, 5, 8, 2)];
    const l = i % 2 ? j + 1 : j + 2;
    const flip = i % 3 === 1;
    const x = a + p * j;
    // The second equation is m(y + a)/k = y/n.
    const [k, n, m] = at(
      [
        [5, 2, 2],
        [7, 2, 3],
        [7, 3, 2],
        [9, 4, 2],
        [8, 2, 3],
        [10, 3, 3],
        [3, 2, 2],
      ],
      i,
    );
    const y = (n * m * a) / (k - n * m);
    return q(
      `Solve each proportion. Part 1: ${flip ? `${p * l}/${r * l} = (x − ${a})/${r * j}` : `(x − ${a})/${r * j} = ${p * l}/${r * l}`}. Part 2: (${m}y + ${m * a})/${k} = y/${n}. ${FRACTION_NOTE}`,
      [
        ["x", x],
        ["y", y],
      ],
      "Set the cross products equal in each part. A numerator with two terms is one group. In part 2, collect the terms with y on one side.",
    );
  },
);

// ---------- 24: literal equations and formulas ----------

const letterForms: ((b: number) => Phrase)[] = [
  (b) => [
    `V = kt + ${b} for t`,
    `t = (V − ${b})/k`,
    `t = (V + ${b})/k`,
    `t = V/k − ${b}`,
    `t = k(V − ${b})`,
  ],
  () => ["u = vw + z for v", "v = (u − z)/w", "v = (u + z)/w", "v = u/w − z", "v = w(u − z)"],
  (b) => [
    `m = (x − n)/${b} for x`,
    `x = ${b}m + n`,
    `x = ${b}m − n`,
    `x = ${b}(m + n)`,
    `x = m/${b} + n`,
  ],
  (b) => [
    `y = c − ${b}ax for x`,
    `x = (c − y)/(${b}a)`,
    `x = (y − c)/(${b}a)`,
    `x = (c + y)/(${b}a)`,
    `x = c − y/(${b}a)`,
  ],
  (b) => [
    `h/p + ${b} = g for h`,
    `h = p(g − ${b})`,
    `h = pg − ${b}`,
    `h = (g − ${b})/p`,
    `h = p(g + ${b})`,
  ],
  () => ["r = s(d − e) for d", "d = r/s + e", "d = r/s − e", "d = (r + e)/s", "d = rs + e"],
];
const realFormulas: Phrase[] = [
  [
    "P = 2l + 2w for l (rectangle)",
    "l = (P − 2w)/2",
    "l = P − w",
    "l = (P + 2w)/2",
    "l = P/2 − 2w",
  ],
  [
    "A = (1/2)h(a + b) for h (trapezoid)",
    "h = 2A/(a + b)",
    "h = A/(2(a + b))",
    "h = 2A − a − b",
    "h = 2A(a + b)",
  ],
  ["V = lwh for h (box)", "h = V/(lw)", "h = V − lw", "h = Vlw", "h = lw/V"],
  ["a = h/b for b (batting average)", "b = h/a", "b = ah", "b = a/h", "b = h − a"],
  ["C = 2πr for r (circle)", "r = C/(2π)", "r = 2πC", "r = C − 2π", "r = 2C/π"],
  [
    "F = (9/5)C + 32 for C (temperature)",
    "C = (5/9)(F − 32)",
    "C = (5/9)F − 32",
    "C = (9/5)(F − 32)",
    "C = (5/9)(F + 32)",
  ],
  ["I = Prt for r (interest)", "r = I/(Pt)", "r = I − Pt", "r = IPt", "r = Pt/I"],
  ["d = rt for t (motion)", "t = d/r", "t = dr", "t = r/d", "t = d − r"],
  ["A = (1/2)bh for b (triangle)", "b = 2A/h", "b = A/(2h)", "b = 2Ah", "b = 2A − h"],
  ["y = mx + b for m (line)", "m = (y − b)/x", "m = y/x − b", "m = (y + b)/x", "m = x(y − b)"],
  ["S = 2πrh for h (cylinder side)", "h = S/(2πr)", "h = S − 2πr", "h = 2πr/S", "h = 2πrS"],
  ["V = (1/3)Bh for B (pyramid)", "B = 3V/h", "B = V/(3h)", "B = 3Vh", "B = 3V − h"],
];

const literalEquations = rotate(
  (i) => {
    const b = (i % 2 ? 1 : -1) * at([2, 4, 5, 3, 8], i);
    const start = pick(i, 5, 7, 2);
    const a = start === Math.abs(b) ? start + 1 : start;
    const c = pick(i, 7, 11, 1);
    return q(
      `Solve ${lin([a, "x"], [b, "y"])} = ${c} for y. Write the answer as y = Ax + B. ${FRACTION_NOTE}`,
      [
        ["A", -a / b],
        ["B", c / b],
      ],
      "Move the term with x to the other side. Then divide every term by the coefficient of y.",
    );
  },
  (i) => {
    const b = pick(i, 5, 11, 3);
    const [one, right, ...others] = at(letterForms, i)(b);
    const [two, correct, ...wrong] = at(letterForms, i + 1 + (Math.floor(i / 6) % 4))(b + 2);
    return q(
      `Solve each equation for the given variable. Part 1: ${one}. Part 2: ${two}. No divisor is 0.`,
      [choice("Part 1", right, ...others), choice("Part 2", correct, ...wrong)],
      "Find the operations on the given variable. Undo them in reverse order. Do each step on the full opposite side.",
    );
  },
  (i) => {
    const [m, k] = [pick(i, 5, 7, 2), pick(i, 3, 5, 3)];
    const minus = i % 2 === 0;
    const [x, y] = at(
      [
        ["a", "b"],
        ["c", "d"],
        ["m", "t"],
        ["r", "q"],
      ],
      i,
    );
    const right = m + (minus ? k : -k) * (i % 3 ? 1 : 2) || 1;
    // m·x ± y = right·x
    const [j, n] = [pick(i, 5, 6, 3), pick(i, 7, 5, 1)];
    return q(
      `Solve each equation for ${x}. Write the answers as ${x} = N${y}. Part 1: ${lin([m, x], [minus ? -1 : 1, y])} = ${lin([right, x])}. Part 2: ${lin([j, y], [-n, x])} = ${lin([2, x])}. ${FRACTION_NOTE}`,
      [
        ["Part 1: N", (minus ? 1 : -1) / (m - right)],
        ["Part 2: N", j / (n + 2)],
      ],
      `The variable ${x} is in two terms. Collect these terms on one side and combine them. Then divide by the coefficient.`,
    );
  },
  (i) => {
    const [k, b] = [pick(i, 5, 7, 3), (i % 2 ? -1 : 1) * pick(i, 7, 12, 4)];
    const [top, bottom] = at(FACTORS, i + 1);
    const s = i % 3 ? 1 : -1;
    return q(
      `Part 1: Solve (${lin([1, "df"], [b, ""])})/${k} = g for f. Write the answer as f = (Ag + B)/d, with d ≠ 0. Part 2: Solve r = (${top}/${bottom})t ${s > 0 ? "+" : "−"} v for t. Write the answer as t = Mr + Nv. ${FRACTION_NOTE}`,
      [
        ["Part 1: A", k],
        ["Part 1: B", -b],
        ["Part 2: M", bottom / top],
        ["Part 2: N", (-s * bottom) / top],
      ],
      "In part 1, undo the division first. In part 2, isolate the term with t. Then multiply each term by the reciprocal of the fraction.",
    );
  },
  (i) => {
    const [formula, right, ...others] = at(realFormulas, i * 5);
    const [a, b] = [pick(i, 5, 8, 3), at([2, 4, 5, 8, 10], i)];
    const [item, second] = at(
      [
        ["towels", "washcloths"],
        ["coffees", "muffins"],
        ["adult tickets", "child tickets"],
      ],
      i,
    );
    return q(
      `Part 1: Solve the formula ${formula}. Part 2: The total cost of x ${item} and y ${second} is T = ${a}x + ${b}y dollars. Solve for y. Write the answer as y = MT + Nx. ${FRACTION_NOTE}`,
      [choice("Part 1", right, ...others), ["Part 2: M", 1 / b], ["Part 2: N", -a / b]],
      "Treat all other letters as numbers. Undo additions first. Then undo multiplications. A fraction factor needs its reciprocal.",
    );
  },
);

// ---------- 25: unit conversion and formulas ----------

const factorChoice = (names: string, from: string, to: string, n: string, m: string) =>
  choice(
    `Factor that changes ${names}`,
    `(${m} ${to})/(${n} ${from})`,
    `(${n} ${from})/(${m} ${to})`,
    `(${n} ${to})/(${m} ${from})`,
    `(${m} ${from})/(${n} ${to})`,
  );
/** A second rate with other units. */
const secondRate = (i: number): [string, Field] => {
  const n = pick(i, 3, 5, 2);
  return at<[string, Field]>(
    [
      [
        `A pipe delivers ${50 * n} liters each minute. Find the rate in cubic meters per hour. Use 1 cubic meter = 1000 liters.`,
        ["Part 2: rate (cubic meters per hour)", 3 * n],
      ],
      [
        `A worker earns $${12 * n} each hour. Find the rate in cents per minute.`,
        ["Part 2: rate (cents per minute)", 20 * n],
      ],
      [
        `A snail moves ${5 * n} millimeters each second. Find its speed in meters per hour. Use 1 m = 1000 mm.`,
        ["Part 2: speed (meters per hour)", 18 * n],
      ],
    ],
    i + Math.floor(i / 3),
  );
};

const conversions = rotate(
  (i) => {
    const kind = i % 3;
    const n = pick(i, 5, 7, 2);
    const [text, label, key] = (
      [
        [
          `A car moves ${5 * n} meters each second. Find its speed in kilometers per hour. Use 1 km = 1000 m and 1 hour = 3600 seconds.`,
          "Part 1: speed (km/h)",
          18 * n,
        ],
        [
          `A car moves ${11 * n} feet each second. Find the speed in miles per hour. Use 1 mile = 5280 feet and 1 hour = 3600 seconds.`,
          "Part 1: speed (miles per hour)",
          7.5 * n,
        ],
        [
          `A train moves ${36 * n} kilometers each hour. Find its speed in meters per second. Use 1 km = 1000 m and 1 hour = 3600 seconds.`,
          "Part 1: speed (m/s)",
          10 * n,
        ],
      ] as [string, string, number][]
    )[kind];
    const [second, field] = secondRate(i);
    return q(
      `Part 1: ${text} Part 2: ${second}`,
      [[label, key], field],
      "Write each conversion as a fraction. Multiply by conversion factors so that the old units cancel. Change the unit in the numerator and the unit in the denominator.",
    );
  },
  (i) => {
    const kind = i % 3;
    const n = pick(i, 5, 11, 4);
    if (kind === 0) {
      const cm = 12 * n + 35;
      return q(
        `A shelf is ${cm} cm long. Use 1 cm = 0.39 inch and 1 foot = 12 inches. Find the length in inches. Then find the length in feet, to the nearest tenth.`,
        [
          factorChoice("inches to feet", "in", "ft", "12", "1"),
          ["Length (inches, exact decimal)", round(cm * 0.39)],
          ["Length (feet, to the nearest tenth)", round((cm * 0.39) / 12, 1)],
        ],
        "Write each conversion as a fraction. The unit that you want to remove must be in the denominator.",
      );
    }
    if (kind === 1) {
      const km = n + 1;
      return q(
        `A race is ${km} km long. Use 1 km = 1000 m, 1 m = 1.094 yards and 1 mile = 1760 yards. Find the length in yards. Then find the length in miles, to the nearest tenth.`,
        [
          factorChoice("yards to miles", "yd", "mi", "1760", "1"),
          ["Length (yards)", km * 1094],
          ["Length (miles, to the nearest tenth)", round((km * 1094) / 1760, 1)],
        ],
        "Write a chain of conversion factors. Each unit that you remove must cancel with the same unit.",
      );
    }
    const laps = n;
    return q(
      `One lap of a track is 400 m. A runner completes ${laps} laps. Use 1 foot = 0.3048 m and 1 mile = 5280 feet. Find the distance in feet, to the nearest foot. Then find the distance in miles, to the nearest hundredth. Do not round before the last step.`,
      [
        factorChoice("meters to feet", "m", "ft", "0.3048", "1"),
        ["Distance (feet, to the nearest foot)", Math.round((400 * laps) / 0.3048)],
        ["Distance (miles, to the nearest hundredth)", round((400 * laps) / 0.3048 / 5280)],
      ],
      "Find the distance in meters first. To remove meters, put meters in the denominator of the conversion factor.",
    );
  },
  (i) => {
    const kind = i % 3;
    const n = pick(i, 5, 7, 3);
    if (kind === 0) {
      const [people, rate] = [2 + (i % 4), at([2.5, 2, 1.8, 2.2], i / 3)];
      return q(
        `Each of ${people} people takes a shower of ${n + 3} minutes each day. The shower uses ${rate} gallons of water each minute. Use 1 gallon = 3.8 liters. Find the water for one week in gallons and in liters.`,
        [
          ["Water for one week (gallons)", round(people * (n + 3) * rate * 7)],
          ["Water for one week (liters)", round(people * (n + 3) * rate * 7 * 3.8, 3)],
        ],
        "Start with gallons per minute. Multiply by minutes per person, persons per day and days per week. Check that the units cancel.",
      );
    }
    if (kind === 1) {
      const bottles = 12 * n;
      const hours = pick(i, 5, 7, 2);
      return q(
        `A machine fills ${bottles} bottles each minute. A case holds 24 bottles. The machine runs for ${4 + (i % 4)} hours. Find the number of bottles and the number of cases. Then use N = rt with the rate r in cases per hour to find the hours t for ${comma(bottles * 2.5 * hours)} cases.`,
        [
          ["Number of bottles", bottles * 60 * (4 + (i % 4))],
          ["Number of cases", (bottles * 60 * (4 + (i % 4))) / 24],
          ["Time for the given number of cases (hours)", hours],
        ],
        "Change minutes to hours with 60 minutes per hour. Then divide by the number of bottles in each case.",
      );
    }
    const [grams, kilos] = [at([40, 25, 60, 50], (i - 2) / 3), n];
    return q(
      `A teacher has ${kilos} kg of salt. Each student needs ${grams} g for an experiment. Use 1 kg = 1000 g and 1 kg = 2.2 pounds. Find the mass in pounds. Find the greatest number of students that can do the experiment.`,
      [
        ["Mass of the salt (pounds)", round(kilos * 2.2, 1)],
        ["Greatest number of students", Math.floor((kilos * 1000) / grams)],
      ],
      "For the second answer, change kilograms to grams. Then divide by the grams for each student. A part of a student is not possible.",
    );
  },
  (i) => {
    const euro = at([0.93, 0.88, 0.95, 0.9], i);
    const price = round(pick(i, 5, 7, 2) + at([0.6, 0.2, 0.8, 0.4], i));
    const n = pick(i, 3, 5, 2);
    const byPound = i % 2 === 0;
    const [sold, wanted] = byPound ? ["pound", `${n} kg`] : ["kilogram", `${n} pounds`];
    const cost = byPound ? price * 2.2 * n : (price * n) / 2.2;
    return q(
      `Cheese costs ${dollars(price)} for each ${sold}. Use 1 kg = 2.2 pounds and $1 = ${euro.toFixed(2)} euros. Find the price of ${wanted} in dollars, to the nearest cent. Then find the price of ${wanted} in euros, to the nearest cent. Do not round before the last step.`,
      [
        byPound
          ? factorChoice("the unit of mass", "kg", "lb", "1", "2.2")
          : factorChoice("the unit of mass", "lb", "kg", "2.2", "1"),
        [`Price of ${wanted} (dollars)`, round(cost)],
        [`Price of ${wanted} (euros)`, round(cost * euro)],
      ],
      "First change the mass to the unit of the price. Then multiply by the price for that unit. Use the last factor to change dollars to euros.",
    );
  },
  (i) => {
    const kind = i % 3;
    const n = pick(i, 5, 7, 2);
    const minutes = at([40, 45, 20, 50, 15, 25, 80], i);
    if (kind === 0) {
      return q(
        `The formula d = rt gives distance. A cyclist rides for ${minutes} minutes at ${6 * n} km per hour. Change the time to hours. Then find the distance in kilometers and in meters. ${FRACTION_NOTE}`,
        [
          ["Time (hours)", minutes / 60],
          ["Distance (km)", (6 * n * minutes) / 60],
          ["Distance (m)", 100 * n * minutes],
        ],
        "The time and the rate must use the same unit of time. Divide the minutes by 60.",
      );
    }
    if (kind === 1) {
      const [length, width] = [round(n + 0.5, 1), 20 * n + 30];
      return q(
        `The formula A = lw gives the area of a rectangle. A garden is ${length} m long and ${width} cm wide. Change the width to meters. Then find the area in square meters. One bag of seed covers 0.5 square meters. Find the least number of whole bags.`,
        [
          ["Width (m)", round(width / 100)],
          ["Area (square meters)", round((length * width) / 100, 3)],
          ["Least number of bags", Math.ceil(round((length * width) / 50, 6))],
        ],
        "Both lengths must use the same unit before you multiply. One meter is 100 centimeters.",
      );
    }
    const speed = 12 * (n + 2);
    const km = ((n + 2) * minutes) / 5;
    return q(
      `The formula d = rt gives distance. A bus drives ${num(km)} km at a rate of ${speed} km per hour. Find the time in hours. Then change the time to minutes and to seconds. ${FRACTION_NOTE}`,
      [
        ["Time (hours)", minutes / 60],
        ["Time (minutes)", minutes],
        ["Time (seconds)", minutes * 60],
      ],
      "Put the distance and the rate in the formula. Solve for t. Then multiply by the number of minutes in one hour.",
    );
  },
);

// ---------- 26: variables, axes and scale ----------

type Situation = {
  story: string;
  names: [independent: string, dependent: string, constant: string];
  units: [x: string, y: string];
  /** Points of the graph: the first y-value and the change for each x-step. */
  graph: [start: number, change: number];
  /** Good scales for the two axes. */
  xScales: number[];
  yScales: number[];
};
const situation = (
  story: string,
  names: Situation["names"],
  units: Situation["units"],
  graph: Situation["graph"],
  xScales: number[],
  yScales: number[],
): Situation => ({ story, names, units, graph, xScales, yScales });
const situations: Situation[] = [
  situation(
    "Ken walks at the same speed each day. He records how long he walks and the energy that he burns",
    ["Walking time", "Energy burned", "Walking speed"],
    ["minutes", "calories"],
    [0, 25],
    [5, 10],
    [20, 25, 50],
  ),
  situation(
    "A shop pays each worker the same amount for one hour. It records the hours and the pay",
    ["Hours worked", "Total pay", "Pay for one hour"],
    ["hours", "dollars"],
    [0, 20],
    [1, 2],
    [20, 25, 50, 100],
  ),
  situation(
    "Rain falls into a barrel at a steady rate. Rosa records the volume of water at different times",
    ["Time", "Volume of water", "Height of the barrel"],
    ["minutes", "liters"],
    [0, 4],
    [2, 5],
    [5, 10, 20],
  ),
  situation(
    "A car uses the same amount of fuel for each kilometer. The driver records the distance and the fuel in the tank",
    ["Distance driven", "Fuel in the tank", "Size of the tank"],
    ["kilometers", "liters"],
    [60, -8],
    [100, 50],
    [5, 2],
  ),
  situation(
    "A class hangs different masses on a spring. It measures the length of the spring each time",
    ["Mass on the spring", "Length of the spring", "Thickness of the spring wire"],
    ["kilograms", "centimeters"],
    [10, 4],
    [1, 2],
    [5, 10, 2],
  ),
  situation(
    "Lena measures the height of a plant each week",
    ["Time", "Height of the plant", "Size of the pot"],
    ["weeks", "centimeters"],
    [4, 3],
    [1, 2],
    [5, 10, 20],
  ),
  situation(
    "A shop sells one type of cap. It tries different prices and counts the caps that it sells each day",
    ["Price of a cap", "Number of caps sold", "Type of cap"],
    ["dollars", "caps"],
    [90, -10],
    [2, 5],
    [10, 20, 5],
  ),
  situation(
    "Omar plays a video on his phone. He records the battery charge at different times",
    ["Video time", "Battery charge", "Size of the screen"],
    ["hours", "percent"],
    [100, -10],
    [1, 2],
    [10, 5],
  ),
  situation(
    "A baker uses more or less flour for each batch of dough. She counts the rolls that each batch makes",
    ["Mass of flour", "Number of rolls", "Mass of one roll"],
    ["kilograms", "rolls"],
    [0, 15],
    [1, 2],
    [20, 25, 10],
  ),
  situation(
    "A hiker measures the air temperature at different heights on a mountain",
    ["Height on the mountain", "Air temperature", "Name of the mountain"],
    ["kilometers", "°C"],
    [24, -4],
    [1, 0.5],
    [2, 5],
  ),
  situation(
    "A printer prints a different number of posters for each order. The shop records the cost of each order",
    ["Number of posters", "Cost of the order", "Size of one poster"],
    ["posters", "dollars"],
    [15, 20],
    [10, 20],
    [50, 25, 20, 100],
  ),
  situation(
    "A diver goes down. A sensor records the water pressure at each depth",
    ["Depth", "Water pressure", "Mass of the diver"],
    ["meters", "kilopascals"],
    [100, 10],
    [1, 5],
    [50, 100, 20],
  ),
];
const variableField = (s: Situation, dependent: boolean): Field => [
  `${dependent ? "Dependent" : "Independent"} variable`,
  s.names[dependent ? 1 : 0],
  [...s.names].sort(),
];
/** The battery and the temperature have a small range, so they are not in this list. */
const wideRange = situations.filter(({ units }) => units[1] !== "percent" && units[1] !== "°C");
const pointSituations = situations.filter(({ units }) => units[1] !== "caps");
const amount = (n: number, unit: string) => `${n} ${n === 1 ? unit.replace(/s$/, "") : unit}`;
const SCALES = [2, 5, 10, 20, 25, 50, 100, 200, 250];
type Travel = [story: string, quantity: string, unit: string, time: string];
const graphs: Travel[] = [
  [
    "The graph shows the altitude of a plane, in thousands of meters, during a flight",
    "altitude",
    "thousand meters",
    "minutes",
  ],
  ["The graph shows the depth of water in a sink, in centimeters", "depth", "cm", "minutes"],
  [
    "The graph shows the distance of a student from home, in kilometers",
    "distance",
    "km",
    "minutes",
  ],
  [
    "The graph shows the speed of a tram, in meters per second",
    "speed",
    "meters per second",
    "seconds",
  ],
];
const BEHAVIOR = ["It increases", "It decreases", "It stays constant"];

const variablesAndAxes = rotate(
  (i) => {
    const s = at(situations, i);
    const [lines, scale] = [pick(i, 5, 8, 3), at(s.yScales, i + Math.floor(i / 3))];
    const [across, wide] = [pick(i, 7, 9, 2), at(s.xScales, i + Math.floor(i / 2))];
    return q(
      `${s.story}. You put the data on a graph. On the horizontal axis, each grid line adds ${amount(wide, s.units[0])}. On the vertical axis, each grid line adds ${scale} ${s.units[1]}. Both axes start at 0. A point is ${across} grid lines to the right of the origin and ${lines} grid lines above it. Find the variable and the two values that the point shows.`,
      [
        variableField(s, i % 2 === 0),
        [`Value on the horizontal axis (${s.units[0]})`, across * wide],
        [`Value on the vertical axis (${s.units[1]})`, lines * scale],
      ],
      "The dependent variable changes because the other variable changes. For the values, count the grid lines and use the scale of each axis.",
    );
  },
  (i) => {
    const s = at(wideRange, i + 5);
    const scale = at(s.yScales, i + Math.floor(i / 10));
    const j = SCALES.indexOf(scale);
    const from = Math.max(0, j - 1 - (i % 2));
    const lines = 8 + (i % 3) * 2;
    const top = Math.ceil(scale * lines * at([0.9, 0.86, 0.95, 0.88], i));
    const value = scale * pick(i, 5, 6, 2);
    return q(
      `${s.story}. The greatest value of the dependent variable is ${top} ${s.units[1]}. The vertical axis starts at 0 and has ${lines} grid lines above 0. Choose the smallest scale in the list that shows all the data. Then find the position of the value ${value} on this axis.`,
      [
        variableField(s, i % 2 === 1),
        [
          `Smallest scale that fits (${s.units[1]} for each grid line)`,
          String(scale),
          SCALES.slice(from, from + 4).map(String),
        ],
        [`Number of grid lines from 0 to ${value}`, value / scale],
      ],
      "Multiply each scale by the number of grid lines. The product must not be less than the greatest value.",
    );
  },
  (i) => {
    const [story, quantity, unit, time] = at(graphs, i);
    const [a, b, c] = [pick(i, 1, 3, 2), pick(i, 3, 4, 2), pick(i, 2, 3, 1)];
    const top = pick(i, 5, 6, 4);
    const start = i % 3 === 1 ? 1 : 0;
    const order = Math.floor(i / 2) % 3;
    // The order of the three parts changes: up–flat–down, flat–up–down or up–down–flat.
    const heights = [
      [start, top, top, 0],
      [2, 2, top, 1],
      [start, top, 2, 2],
    ][order];
    const times = [0, a, a + b, a + b + c];
    const chart: Chart = {
      kind: "curve",
      points: times.map((t, k) => [t, heights[k]]),
      description: `A line graph. Straight segments join the points ${times.map((t, k) => `(${t}, ${heights[k]})`).join(", ")}.`,
    };
    const part = i % 3;
    const change = heights[part + 1] - heights[part];
    const flat = [1, 0, 2][order];
    return q(
      `${story}. The horizontal axis shows the time in ${time}. Read the scales and describe the graph.`,
      [
        [
          `Behavior of the ${quantity} from ${times[part]} to ${times[part + 1]} ${time}`,
          BEHAVIOR[change > 0 ? 0 : change < 0 ? 1 : 2],
          BEHAVIOR,
        ],
        [`Greatest ${quantity} (${unit})`, top],
        [`Length of time with a constant ${quantity} (${time})`, times[flat + 1] - times[flat]],
        [
          `${i % 2 ? "Dependent" : "Independent"} variable`,
          i % 2 ? `The ${quantity}` : "The time",
          [`The ${quantity}`, "The time", "The scale of the axes"].sort(),
        ],
      ],
      "Go from left to right along the graph. A horizontal part means that the vertical value does not change.",
      chart,
    );
  },
  (i) => {
    const s = at(pointSituations, i + 8);
    const [[xUnit, yUnit], [start, change]] = [s.units, s.graph];
    const wide = s.xScales[0];
    const n = pick(i, 1, 4, 2) - (i >= pointSituations.length ? 1 : 0);
    const [x, y] = [n * wide, start + change * n];
    // The point is on a line or halfway between two lines.
    const fits = [2, ...s.yScales].filter((n) => (2 * y) % n === 0 && y / n <= 20);
    const scale = at(fits, i);
    const points = [0, n, n + 1].map((k) => `(${k * wide}, ${start + change * k})`);
    const meaning = (a: number, b: number) =>
      `The horizontal value is ${a} ${xUnit} and the vertical value is ${b} ${yUnit}`;
    const origin = (on: boolean, value: number) =>
      `${on ? "On" : "Not on"} the graph. At 0 ${xUnit}, the vertical value is ${value} ${yUnit}`;
    const other = start || Math.abs(change);
    return q(
      `${s.story}. The graph has the independent variable on the horizontal axis. It contains the points ${points.join(", ")}. On the vertical axis, each grid line adds ${amount(scale, yUnit)}. Find the meaning and the position of the point (${x}, ${y}). A position can be between two lines, for example 3.5. Then decide if the graph contains the origin.`,
      [
        choice(
          `Meaning of the point (${x}, ${y})`,
          meaning(x, y),
          meaning(y, x),
          `The vertical value increases by ${y} ${yUnit} for each of ${x} ${xUnit}`,
          `The vertical value is ${x} times ${y} ${yUnit}`,
        ),
        [`Number of grid lines from 0 up to the point (${x}, ${y})`, y / scale],
        choice(
          "Origin",
          origin(start === 0, start),
          ...[origin(true, 0), origin(false, 0), origin(true, other), origin(false, other)].filter(
            (text) => text !== origin(start === 0, start),
          ),
        ),
        variableField(s, i % 2 === 1),
      ],
      "The first coordinate belongs to the horizontal axis. The second coordinate belongs to the vertical axis. At the origin, both coordinates are 0. For the position, use the scale.",
    );
  },
  (i) => {
    const s = at(situations, i + 2);
    const [xScale, yScale] = [at(s.xScales, i + 1), at(s.yScales, i + Math.floor(i / 2))];
    const [x, y] = [xScale * pick(i, 5, 7, 2), yScale * pick(i, 3, 5, 3)];
    const half = i % 3 === 0;
    return q(
      `${s.story}. On your graph, each grid line of the horizontal axis adds ${amount(xScale, s.units[0])}, and each grid line of the vertical axis adds ${yScale} ${s.units[1]}. Both axes start at 0. Decide which variable belongs on the vertical axis. Then find where to plot the point (${x}, ${half ? y + yScale / 2 : y}). A position can be between two lines, for example 3.5.`,
      [
        ["Variable on the vertical axis", s.names[1], [...s.names].sort()],
        ["Grid lines to the right of the origin", x / xScale],
        ["Grid lines above the origin", y / yScale + (half ? 0.5 : 0)],
      ],
      "The vertical axis shows the quantity that responds. Divide each coordinate by the scale of its axis.",
    );
  },
);

// ---------- 27: representations of a relation ----------

type Pair = [number, number];
const setText = (xs: number[]) => `{${xs.map(num).join(", ")}}`;
const values = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);
const pairsText = (ps: Pair[]) => `{${ps.map(([x, y]) => `(${num(x)}, ${num(y)})`).join(", ")}}`;
/** Four or five different pairs. Some relations repeat an input, an output or both. */
const relation = (i: number, size = 4): Pair[] => {
  const xs = Array.from({ length: size }, (_, j) => ((i * 3 + j * 3) % 10) - 4);
  const ys = Array.from(
    { length: size },
    (_, j) => ((i * 7 + j * 7 + 2 + Math.floor(i / 10)) % 10) - 3,
  );
  if (i % 3 !== 0) xs[2] = xs[0];
  if (i % 3 !== 1) ys[size - 1] = ys[1];
  return xs.map((x, j) => [x, ys[j]]);
};
const setChoice = (label: string, correct: number[], other: number[], all: number[]): Field =>
  wordChoice(label, setText(correct), [
    setText(other),
    setText(values(all)),
    setText(correct.slice(0, -1)),
    setText(correct.slice(1)),
  ]);
const swap = (ps: Pair[]) => ps.map(([x, y]): Pair => [y, x]);
const place = (n: number, up: string, down: string) => `${Math.abs(n)} ${n < 0 ? down : up}`;
const byInput = (ps: Pair[]) => [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const wrongPairs = (ps: Pair[]) => [
  pairsText(swap(ps)),
  pairsText(ps.slice(0, -1)),
  pairsText(ps.map(([x, y], j) => (j === 1 ? [x, y + 1] : [x, y]))),
];

const relations = rotate(
  (i) => {
    const ps = relation(i);
    const shown = byInput(ps);
    return q(
      "The graph shows a relation. Each point has whole-number coordinates. Write the relation as a set of ordered pairs. Then find its domain and range.",
      [
        wordChoice("Set of ordered pairs", pairsText(shown), wrongPairs(shown)),
        ["Number of different values in the domain", values(ps.map((p) => p[0])).length],
        setChoice("Range", values(ps.map((p) => p[1])), values(ps.map((p) => p[0])), ps.flat()),
      ],
      "Read the horizontal position first. Then read the vertical position. In a domain or range, write each value one time.",
      {
        kind: "scatter",
        points: ps,
        description: `A grid with ${ps.length} points. From the origin, the points are: ${ps.map(([x, y]) => `${place(x, "right", "left")} and ${place(y, "up", "down")}`).join("; ")}.`,
      },
    );
  },
  (i) => {
    const ps = relation(i + 13);
    const [xs, ys] = [ps.map((p) => p[0]), ps.map((p) => p[1])];
    return q(
      `A mapping has these arrows: ${ps.map(([x, y]) => `${num(x)} → ${num(y)}`).join(", ")}. Write the same relation as a set of ordered pairs. Then find its domain and range.`,
      [
        wordChoice("Set of ordered pairs", pairsText(ps), wrongPairs(ps)),
        setChoice("Domain", values(xs), values(ys), ps.flat()),
        ["Number of different values in the range", values(ys).length],
        ["Greatest value in the range", Math.max(...ys)],
      ],
      "Each arrow gives one ordered pair. The arrow starts at the first coordinate. Write each value one time in a domain or range.",
    );
  },
  (i) => {
    const ps = relation(3 * i + 6, 5);
    const sorted = byInput(ps);
    const [xs, ys] = [ps.map((p) => p[0]), ps.map((p) => p[1])];
    return q(
      `A relation is ${pairsText(ps)}. Make a table with the inputs in order from least to greatest. Complete the first, second and last rows. Then find the range.`,
      [
        ["Input in the first row", sorted[0][0]],
        ["Output in the first row", sorted[0][1]],
        ["Output in the second row", sorted[1][1]],
        ["Output in the last row", sorted[4][1]],
        setChoice("Range", values(ys), values(xs), ps.flat()),
      ],
      "Put the pairs in order by the first number. The second number of each pair is the output.",
    );
  },
  (i) => {
    const [story, unit, xUnit, input] = at(
      [
        ["A weather log shows the temperature after noon", "°C", "h", "time"],
        [
          "A scientist records the depth of a lake at different distances from the shore",
          "m",
          "km",
          "distance",
        ],
        ["A coach records the mass of a player in different months", "kg", "months", "time"],
        ["A shop records the price of a phone after its first sale", "dollars", "weeks", "time"],
      ],
      i,
    );
    const base = at([6, 12, 60, 80], i) + pick(i, 5, 9, 0);
    const xs = [1, 3, 5, 8].map((x) => x + (i % 3));
    const jumps = at(
      [
        [0, 3, 0, 5],
        [4, 4, 1, 0],
        [0, 2, 6, 2],
        [3, 0, 0, 7],
        [5, 1, 5, 1],
      ],
      i,
    );
    const ys = jumps.map((d) => base + d);
    const ps = xs.map((x, j): Pair => [x, ys[j]]);
    return q(
      `${story}: ${ps.map(([x, y]) => `${y} ${unit} at ${x} ${x === 1 ? xUnit.replace(/s$/, "") : xUnit}`).join(", ")}. The ${input} is the input. Write the relation as ordered pairs. Then find its range. In a mapping, count the values in the output oval and the arrows.`,
      [
        wordChoice("Set of ordered pairs", pairsText(ps), wrongPairs(ps)),
        setChoice("Range", values(ys), xs, ps.flat()),
        ["Number of values in the output oval", values(ys).length],
        ["Number of arrows", ps.length],
      ],
      `The input is the number with the unit ${xUnit}. Write each output value only one time in the oval. Each measurement gives one arrow.`,
    );
  },
  (i) => {
    const ps = relation(2 * i + 21, 5);
    const [xs, ys] = [ps.map((p) => p[0]), ps.map((p) => p[1])];
    const [x, y] = ps[(i % 4) + 1];
    const sides = [
      x === 0 ? "On the vertical axis" : x > 0 ? "Right" : "Left",
      y === 0 ? "On the horizontal axis" : y > 0 ? "above" : "below",
    ];
    const where =
      x === 0 || y === 0
        ? x === 0 && y === 0
          ? "At the origin"
          : x === 0
            ? sides[0]
            : sides[1]
        : `${sides[0]} of the vertical axis and ${sides[1]} the horizontal axis`;
    const target = ys[1];
    return q(
      `A table shows a relation. The inputs are ${xs.map(num).join(", ")}. The outputs, in the same order, are ${ys.map(num).join(", ")}. Draw its graph and its mapping on paper. Then find the domain.`,
      [
        wordChoice(`Position of the point with input ${num(x)} and output ${num(y)}`, where, [
          `Left of the vertical axis and ${y > 0 ? "above" : "below"} the horizontal axis`,
          `Right of the vertical axis and ${y > 0 ? "above" : "below"} the horizontal axis`,
          `${x > 0 ? "Right" : "Left"} of the vertical axis and ${y > 0 ? "below" : "above"} the horizontal axis`,
          "On the vertical axis",
          "On the horizontal axis",
        ]),
        [
          `Number of arrows that go to ${num(target)} in the mapping`,
          ys.filter((v) => v === target).length,
        ],
        setChoice("Domain", values(xs), values(ys), ps.flat()),
      ],
      "Each column of the table gives one point and one arrow. The input gives the horizontal position. The domain contains each input one time.",
    );
  },
);

export const b04: SkillQuestions[] = (
  [
    ["evaluate-numerical-expressions-accurately-using-the-order-of", orderOfOperations],
    ["translate-verbal-descriptions-into-correct-numerical-express", moved(wordsToNumbers)],
    ["evaluate-algebraic-expressions-by-substituting-given-values", evaluateAlgebra],
    ["translate-between-algebraic-expressions-and-verbal-expressio", moved(translateAlgebra)],
    ["apply-the-distributive-property-to-rewrite-and-evaluate-nume", moved(distributeNumbers)],
    ["use-the-distributive-property-to-simplify-algebraic-expressi", moved(simplifyAlgebra)],
    ["evaluate-absolute-value-expressions-by-substituting-given-va", absoluteValue],
    ["use-ratios-and-percentages-as-metrics-to-model-real-world-si", metrics],
    ["translate-verbal-sentences-and-real-world-situations-into-al", moved(wordsToEquations)],
    ["solve-one-step-equations-involving-addition-subtraction-mult", multiplyOrDivide],
    ["solve-one-step-equations-by-addition-or-subtraction", addOrSubtract],
    ["solve-literal-equations-for-a-specified-variable-and-solve-e", moved(literalSolve)],
    ["solve-multi-step-equations-with-the-distributive-property", distributiveEquation],
    ["solve-multi-step-linear-equations-using-properties-of-equali", multiStep],
    ["solve-linear-equations-that-have-the-variable-on-both-sides", bothSides],
    ["solve-proportions-algebraically-including-those-with-variabl", proportions],
    ["solve-literal-equations-and-formulas-for-a-specified-variabl", moved(literalEquations)],
    ["use-dimensional-analysis-to-convert-between-units-of-measure", moved(conversions)],
    ["distinguish-independent-and-dependent-variables-in-real-worl", variablesAndAxes],
    ["express-a-relation-as-a-table-a-graph-a-mapping-and-a-set-of", moved(relations)],
  ] as [string, SkillQuestions["make"]][]
).map(([name, make]) => ({ id: `math.us-hs.skill.${name}`, make }));
