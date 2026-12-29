import { choice, q, round, samples, type Field } from "../im3-questions";
import { FORMS, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. The seeds repeat after 60. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor((seed % FORMS) / cases.length));
/** Puts a list in a mixed order. The step must have no common factor with the length. */
const mixed = <T>(list: T[], step: number) => list.map((_, i) => list[(i * step) % list.length]);
const pairs = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b): [A, B] => [a, b]));
const num = (x: number) => String(x).replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
/** A choice from a fixed list. */
const pick = (label: string, answer: string, options: readonly string[]): Field => [
  label,
  answer,
  [...options],
];
/** A choice with the options in a fixed order that does not show the answer. */
const oneOf = (label: string, answer: string, ...others: string[]) =>
  choice(label, answer, ...new Set(others.filter((o) => o !== answer)));
/** A sum such as 3x² − 2x + 1. A coefficient of 1 is not shown. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
/** A sum of trigonometric terms, with a space after each coefficient. */
const trigSum = (...terms: [coefficient: number, name: string][]) =>
  sum(...terms.map(([c, name]): [number, string] => [c, Math.abs(c) === 1 ? name : ` ${name}`]));
const quadratic = (a: number, b: number, c: number, v = "x") => sum([a, `${v}²`], [b, v], [c, ""]);
/** The factor px − r. */
const factor = (p: number, r: number, v = "x") => (r === 0 ? v : `(${sum([p, v], [-r, ""])})`);
/** √n as [outside, inside]. */
const root = (n: number): [number, number] => {
  let k = Math.floor(Math.sqrt(n));
  while (n % (k * k)) k--;
  return [k, n / (k * k)];
};
const FRACTION_NOTE = "Do not round. You can enter a fraction such as −3/4.";
/** An exponent. The exponent 1 is not shown. */
const sup = (k: number) => ["", "", "²", "³", "⁴", "⁵"][k];
const COUNTS = ["None", "One", "Two"];

/** The equation ax² + bx + c = 0 in three arrangements. */
const arrange = (a: number, b: number, c: number, style: number) =>
  [
    `${quadratic(a, b, 0)} = ${num(-c)}`,
    `${quadratic(a, 0, 0)} = ${sum([-b, "x"], [-c, ""])}`,
    `${quadratic(a, b, c)} = 0`,
    `${quadratic(a, 0, c)} = ${sum([-b, "x"])}`,
  ][style % 4];

// ---------- 709: quadratic equations by factoring ----------

const monicRoots = [
  [-3, 9],
  [4, 7],
  [-8, 2],
  [-6, -5],
  [-4, 11],
  [3, 8],
  [-12, 3],
  [-9, -2],
  [-7, 6],
  [2, 13],
  [-10, 4],
  [-11, -3],
  [-5, 12],
  [5, 9],
  [-15, 2],
];
/** [p, r, m, s] for (px − r)(mx − s) = 0. */
const wideFactors = [
  [2, 1, 1, -3],
  [3, 2, 1, 4],
  [2, -3, 3, 1],
  [5, -2, 1, 3],
  [2, 7, 2, -1],
  [3, -4, 1, -2],
  [4, 3, 1, -1],
  [2, 5, 3, 2],
  [5, 4, 1, -2],
  [3, -1, 2, 3],
  [7, 2, 1, 1],
  [2, -5, 1, 4],
  [4, -1, 2, 5],
  [3, 5, 1, -3],
  [5, 3, 2, -1],
];
/** [k, p, r] for kx(px − r) = 0. */
const commonFactors = [
  [3, 2, 5],
  [1, 1, 9],
  [4, 3, -2],
  [2, 5, 7],
  [5, 1, -6],
  [6, 2, 3],
  [2, 7, -4],
  [7, 1, 3],
  [3, 4, -5],
  [8, 3, 1],
  [5, 2, 9],
  [1, 4, -7],
  [9, 1, 4],
  [4, 5, 3],
  [2, 3, -8],
];

const byFactoring = rotate(
  (i) => {
    const [r, s] = at(monicRoots, i);
    const f = (a: number, b: number) => factor(1, a) + factor(1, b);
    return q(
      `Solve ${arrange(1, -r - s, r * s, i)} by factoring. First write the equation with 0 on one side. Choose the factored form. Then give the two solutions.`,
      [
        oneOf("Factored form of the side that is not 0", f(r, s), f(-r, -s), f(r, -s), f(-r, s)),
        ["Smaller solution", r],
        ["Larger solution", s],
      ],
      "Find two numbers. Their product is the constant term. Their sum is the coefficient of x.",
    );
  },
  (i) => {
    const [p, r, m, s] = at(wideFactors, i);
    const f = (a: number, b: number) => factor(p, a) + factor(m, b);
    const [x, y] = [r / p, s / m].sort((a, b) => a - b);
    return q(
      `Solve ${arrange(p * m, -p * s - m * r, r * s, i + 1)} by factoring. First write the equation with 0 on one side. Choose the factored form. Then give the two exact solutions. ${FRACTION_NOTE}`,
      [
        oneOf("Factored form of the side that is not 0", f(r, s), f(-r, -s), f(r, -s), f(-r, s)),
        ["Smaller solution", x],
        ["Larger solution", y],
      ],
      "Find two numbers. Their product is a · c and their sum is b. Use them to split the x term. Then factor by grouping.",
    );
  },
  (i) => {
    const [k, p, r] = at(commonFactors, i);
    const [a, b] = [k * p, -k * r];
    return q(
      `Solve ${arrange(a, b, 0, i % 2 ? 0 : 1)} by factoring. Take out the greatest common factor Kx, with K > 0. Then give the two exact solutions. ${FRACTION_NOTE}`,
      [
        ["K", k * gcd(p, r)],
        ["Smaller solution", Math.min(0, r / p)],
        ["Larger solution", Math.max(0, r / p)],
      ],
      "Do not divide the two sides by x. Put all the terms on one side. Then take out each factor that the terms share.",
    );
  },
  (i) => {
    const p = [2, 3, 1, 5, 4, 1, 3, 7, 2, 1, 5, 6, 1, 4, 3][i];
    const r = [5, 4, -6, 2, 3, 8, -7, 5, -9, 11, 3, -5, 12, -7, 10][i];
    const square = i % 2 === 1;
    const size = Math.abs(r);
    const text = square
      ? arrange(p * p, -2 * p * r, r * r, i % 4 === 1 ? 3 : 2)
      : i % 4 === 0
        ? `${quadratic(p * p, 0, 0)} = ${r * r}`
        : `${sum([r * r, ""], [-p * p, "x²"])} = 0`;
    const f = (a: number, b: number) =>
      a === b ? `${factor(p, a)}²` : factor(p, size) + factor(p, -size);
    return q(
      `Solve ${text} by factoring. Look for a special pattern. Choose the factored equation. Give the exact solutions. If there is only one solution, enter it in both fields. ${FRACTION_NOTE}`,
      [
        oneOf(
          "Equivalent factored equation",
          `${square ? f(r, r) : f(size, -size)} = 0`,
          `${f(size, size)} = 0`,
          `${f(-size, -size)} = 0`,
          `${f(size, -size)} = 0`,
        ),
        ["Smaller solution", square ? r / p : -size / p],
        ["Larger solution", square ? r / p : size / p],
      ],
      "Check if the first and last terms are perfect squares. Then look for a middle term.",
    );
  },
);

// ---------- 710: Square Root Property ----------

/** [a, h, d, top, bottom] for a(x − h)² + d = e, where the square is (top/bottom)². */
const rationalSquares = [
  [1, 2, 0, 5, 1],
  [3, -4, 5, 6, 1],
  [4, 1, -3, 5, 2],
  [-2, 3, 50, 4, 1],
  [9, -2, 1, 4, 3],
  [5, 6, -20, 3, 1],
  [-1, -7, 60, 7, 1],
  [2, 5, 9, 8, 1],
  [16, -1, -2, 7, 4],
  [-3, 4, 100, 2, 1],
  [25, 3, 4, 6, 5],
  [6, -5, -4, 1, 1],
  [4, -6, 7, 9, 2],
  [-4, 2, 40, 3, 1],
  [7, 9, 3, 10, 1],
];
/** [h, B, C] for x = h ± B√C. */
const surds = [
  [4, 2, 5],
  [-3, 2, 3],
  [6, 3, 2],
  [-1, 4, 3],
  [7, 2, 7],
  [-5, 5, 2],
  [2, 3, 5],
  [-8, 2, 6],
  [9, 4, 2],
  [-6, 3, 3],
  [5, 6, 2],
  [-2, 5, 3],
  [10, 2, 10],
  [-7, 3, 7],
  [3, 2, 11],
  [-9, 4, 5],
];
const squared = (h: number) => `${h ? factor(1, h) : "x"}²`;
const scaled = (a: number, h: number, d: number) =>
  a < 0 && d > 0 ? sum([d, ""], [a, squared(h)]) : sum([a, squared(h)], [d, ""]);

const bySquareRoots = rotate(
  (i) => {
    const [a, h, d, top, bottom] = at(rationalSquares, i);
    const n = (top * top) / (bottom * bottom);
    return q(
      `Solve ${scaled(a, h, d)} = ${num(a * n + d)} with the Square Root Property. First find the value of ${squared(h)}. Then give the two exact solutions. ${FRACTION_NOTE}`,
      [
        [`Value of ${squared(h)}`, n],
        ["Smaller solution", (h * bottom - top) / bottom],
        ["Larger solution", (h * bottom + top) / bottom],
      ],
      "Get the squared expression alone on one side. Then use the positive and the negative square root.",
    );
  },
  (i) => {
    const [h, B, C] = at(surds, i);
    const n = B * B * C;
    return q(
      `Solve ${quadratic(1, -2 * h, h * h)} = ${n} with the Square Root Property. Write the left side as (x + p)². Write the solutions as x = A ± B√C. Use B > 0 and the smallest possible whole number C.`,
      [
        ["p", -h],
        ["A", h],
        ["B", B],
        ["C", C],
      ],
      "The left side is a perfect square trinomial. Factor it. Then take the two square roots of the right side and simplify.",
    );
  },
  (i) => {
    const [h0, B, C] = at(surds, i + 5);
    const a = [3, 2, -1, 5, -2, 4, 6][i % 7];
    const d = [7, -5, 90, 4, 200, -9, 1][i % 7];
    const h = i % 5 === 2 ? 0 : -h0;
    const n = B * B * C;
    return q(
      `Solve ${scaled(a, h, d)} = ${num(a * n + d)} with the Square Root Property. First find the value of ${squared(h)}. Then write the solutions as x = A ± B√C. Use B > 0 and the smallest possible whole number C.${h ? "" : " If no number comes before the ± sign, enter 0 for A."}`,
      [
        [`Value of ${squared(h)}`, n],
        ["A", h],
        ["B", B],
        ["C", C],
      ],
      "Undo the addition or subtraction first. Then undo the multiplication. Take the two square roots last.",
    );
  },
  (i) => {
    // The two squares are equal to n and m. The sign gives the number of real solutions.
    const h = [3, -5, 8, -1, 6, -4, 7, -9, 2, -10, 5, -2, 9, -6, 1][i];
    const a = [2, 3, -2, 4, 5, -3][i % 6];
    const signs = [
      [-1, 0],
      [0, 1],
      [1, -1],
      [1, 0],
      [-1, 1],
      [0, -1],
    ][i % 6];
    const k = 2 + (i % 5);
    const d = 3 + ((i * 7) % 11);
    const n = signs[0] * k * k;
    const m = signs[1] * (k + 3);
    const n3 = k + 4;
    return q(
      `How many different real solutions does each equation have? Equation A: ${scaled(a, h, d)} = ${num(a * n + d)}. Equation B: ${quadratic(1, 2 * h, h * h)} = ${num(m)}. Then use the Square Root Property to solve ${squared(-h)} = ${n3 * n3}.`,
      [
        pick("Real solutions of equation A", COUNTS[1 + signs[0]], COUNTS),
        pick("Real solutions of equation B", COUNTS[1 + signs[1]], COUNTS),
        [`Smaller solution of ${squared(-h)} = ${n3 * n3}`, -h - n3],
        [`Larger solution of ${squared(-h)} = ${n3 * n3}`, -h + n3],
      ],
      "Write each equation as a square that is equal to a number. Then look at the sign of the number.",
    );
  },
);

// ---------- 714: the value c that completes the square ----------

const LETTERS = ["x", "y", "n", "t", "m"];
/** [top, bottom] of the coefficient b. */
const evenB = [14, -18, 22, -6, 30, -26, 8, -34, 16, -40, 28, -10, 24, -32, 50];
const oddB = [-9, 5, -13, 7, -1, 11, -15, 3, -7, 17, -5, 19, -11, 21, -3];
const fractionB = [
  [2, 3],
  [-1, 2],
  [8, 5],
  [-7, 5],
  [3, 4],
  [-4, 7],
  [5, 3],
  [-6, 11],
  [1, 6],
  [-8, 9],
  [10, 3],
  [-3, 5],
  [9, 2],
  [-12, 7],
  [7, 4],
];
/** The term bv, with a fraction in parentheses. */
const withB = (v: string, top: number, bottom: number) =>
  bottom === 1
    ? sum([1, `${v}²`], [top, v])
    : `${v}² ${top < 0 ? "−" : "+"} (${Math.abs(top)}/${bottom})${v}`;
const completing = (i: number, top: number, bottom: number) => {
  const v = at(LETTERS, i);
  const binomial = (t: number, b: number) =>
    `(${v} ${t < 0 ? "−" : "+"} ${ratio(Math.abs(t), b)})²`;
  return q(
    `Find c so that ${withB(v, top, bottom)} + c is a perfect square trinomial. Give exact values. Then choose the square of the binomial. ${FRACTION_NOTE}`,
    [
      [`Half of the coefficient of ${v}`, top / (2 * bottom)],
      ["c", (top * top) / (4 * bottom * bottom)],
      oneOf(
        "The trinomial is equal to",
        binomial(top, 2 * bottom),
        binomial(-top, 2 * bottom),
        binomial(top, bottom),
        binomial(-top, bottom),
      ),
    ],
    `Take half of the coefficient of ${v}. Keep its sign. The value of c comes from this number.`,
  );
};

const completeSquare = rotate(
  (i) => completing(i, evenB[i], 1),
  (i) => completing(i + 1, oddB[i], 1),
  (i) => completing(i + 2, fractionB[i][0], fractionB[i][1]),
  (i) => {
    const b = [6, -8, 5, -12, 3, 20, -7, 10, -1, -16, 9, 4, -5, 18, -14][i];
    const d = [16, -5, 2, 13, -1, 7, 8, -21, 6, 11, -8, 3, 1, -30, 15][i];
    return q(
      `You want to complete the square in the equation ${withB("x", b, 1)} = ${num(d)}. Find the number c that you add to both sides. Then write the equation as (x + p)² = r. Give exact values. ${FRACTION_NOTE}`,
      [
        ["c", (b * b) / 4],
        ["p", b / 2],
        ["r", (b * b) / 4 + d],
      ],
      "The left side must become a perfect square trinomial. Use half of the coefficient of x to find c.",
    );
  },
);

// ---------- 718: Quadratic Formula ----------

const discriminant = ([a, b, c]: number[]) => b * b - 4 * a * c;
const rationalEquations = [
  [6, 5, -4],
  [2, 5, -3],
  [10, -3, -4],
  [4, -4, -15],
  [3, 10, 8],
  [8, 2, -3],
  [5, -13, 6],
  [12, 1, -6],
  [2, -9, -5],
  [9, 3, -2],
  [6, -7, -20],
  [15, 2, -8],
  [4, 11, 6],
  [7, -10, 3],
  [10, 9, -7],
];
/** The number b² − 4ac has no square factor. */
const plainEquations = [
  [1, 3, -5],
  [2, -7, 4],
  [3, 5, 1],
  [5, -1, -2],
  [1, -9, 3],
  [4, 5, -3],
  [2, 3, -7],
  [3, -7, -1],
  [6, 1, -3],
  [1, 5, -7],
  [2, -5, 1],
  [7, 3, -1],
  [3, -1, -6],
  [4, -9, 3],
  [5, 7, -3],
];
const simplifiedEquations = [
  [5, -8, -6],
  [2, -4, -3],
  [1, -8, -4],
  [3, 2, -7],
  [4, 12, 7],
  [7, 6, -2],
  [1, 6, -9],
  [3, -9, 3],
  [2, 8, -19],
  [5, -10, -4],
  [1, -10, 13],
  [6, 4, -3],
  [9, -12, 2],
  [2, 6, -9],
  [3, 12, -8],
];
/** Equations with no real solution. */
const noReal = [
  [2, 3, 5],
  [1, -4, 9],
  [5, 2, 1],
  [3, -5, 4],
  [4, 6, 3],
  [1, 7, 15],
  [6, -3, 2],
  [2, -5, 7],
];
const someReal = [
  [9, 12, 4],
  [2, 1, -6],
  [4, -20, 25],
  [3, -8, 4],
  [25, 10, 1],
  [6, 11, -10],
  [16, -24, 9],
  [5, 3, -8],
  [4, 28, 49],
  [3, 7, -6],
  [9, -30, 25],
  [8, -10, -3],
  [36, 12, 1],
  [2, 9, -18],
  [49, -14, 1],
];

const byFormula = rotate(
  (i) => {
    const e = rationalEquations[i];
    const [a, b, c] = e;
    const s = Math.sqrt(discriminant(e));
    return q(
      `Use the Quadratic Formula to solve ${arrange(a, b, c, i)}. Write the equation with 0 on the right side and a positive coefficient of x². Give exact values. ${FRACTION_NOTE}`,
      [
        ["Value of b² − 4ac", s * s],
        ["Smaller solution", (-b - s) / (2 * a)],
        ["Larger solution", (-b + s) / (2 * a)],
      ],
      "Write the equation as ax² + bx + c = 0. Find a, b and c with their signs. Then substitute them in the formula.",
    );
  },
  (i) => {
    const e = plainEquations[i];
    const [a, b, c] = e;
    return q(
      `Use the Quadratic Formula to solve ${arrange(a, b, c, i + 1)}. Write the solutions as x = (P ± √Q)/R. Use whole numbers or their opposites. Make R positive and as small as possible.`,
      [
        ["P", -b],
        ["Q", discriminant(e)],
        ["R", 2 * a],
      ],
      "Write the equation as ax² + bx + c = 0. Be careful with the signs of b and c when you substitute.",
    );
  },
  (i) => {
    const e = simplifiedEquations[i];
    const [a, b, c] = e;
    const D = discriminant(e);
    const [out, inside] = root(D);
    const g = gcd(gcd(b, out), 2 * a);
    return q(
      `Use the Quadratic Formula to solve ${arrange(a, b, c, i)}. Write the solutions as x = (P ± S√Q)/R. Make S and R positive. Make Q and R as small as possible.`,
      [
        ["Value of b² − 4ac", D],
        ["P", -b / g],
        ["S", out / g],
        ["Q", inside],
        ["R", (2 * a) / g],
      ],
      "Simplify the radical first. Then divide each term of the numerator and the denominator by their common factor.",
    );
  },
  (i) => {
    const bad = at(noReal, i);
    const good = someReal[i];
    const first = i % 4 < 2;
    const [A, B] = first ? [good, bad] : [bad, good];
    const D = discriminant(good);
    const s = Math.sqrt(D);
    const [a, b] = good;
    return q(
      `Equation A is ${quadratic(A[0], A[1], A[2])} = 0. Equation B is ${quadratic(B[0], B[1], B[2])} = 0. Only one of them has real solutions. Find b² − 4ac for each equation. Then use the Quadratic Formula to solve the equation that has real solutions. ${FRACTION_NOTE}`,
      [
        ["b² − 4ac for equation A", discriminant(A)],
        ["b² − 4ac for equation B", discriminant(B)],
        pick(
          "Number of different real solutions of the equation that you solved",
          COUNTS[D ? 2 : 1],
          COUNTS,
        ),
        ["Its smallest solution", (-b - s) / (2 * a)],
        [
          "Its largest solution. If there is only one solution, enter it again.",
          (-b + s) / (2 * a),
        ],
      ],
      "The formula contains the square root of b² − 4ac. Find out when this square root is a real number.",
    );
  },
);

// ---------- 725: composition ----------

const outerQuadratics = [
  [1, 2, 0],
  [1, 0, 1],
  [2, -3, 1],
  [1, -5, 4],
  [3, 0, -2],
  [-1, 4, 0],
  [2, 1, -6],
  [1, 6, -3],
];
const innerLines = [
  [1, 3],
  [1, -4],
  [2, -1],
  [-1, 3],
  [3, 2],
  [1, -2],
  [-2, 5],
];
const lines = [
  [2, -5],
  [11, 0],
  [-3, 4],
  [4, 7],
  [-1, 6],
  [5, -2],
  [-2, -3],
];
const line = ([m, b]: number[]) => sum([m, "x"], [b, ""]);
const valueAt = (cs: number[], x: number) => cs.reduce((total, c) => total * x + c, 0);
const named = (outside: string, inside: string, x: string, i: number) =>
  i % 2 ? `(${outside} ∘ ${inside})(${x})` : `${outside}(${inside}(${x}))`;
/** Functions as short tables. Each output list goes with inputs of the other function. */
const TABLES = [
  {
    f: [
      [1, 12],
      [10, 11],
      [0, 13],
      [9, 7],
    ],
    g: [
      [4, 1],
      [5, 0],
      [13, 9],
      [12, 10],
    ],
  },
  {
    f: [
      [-1, 4],
      [2, 0],
      [3, -2],
      [5, 1],
    ],
    g: [
      [0, 3],
      [1, 5],
      [4, -1],
      [6, 7],
    ],
  },
  {
    f: [
      [-3, 6],
      [0, 2],
      [1, -4],
      [7, 0],
    ],
    g: [
      [-4, 1],
      [2, 7],
      [5, -2],
      [6, 0],
    ],
  },
  {
    f: [
      [2, 5],
      [4, 8],
      [6, 3],
      [8, 1],
    ],
    g: [
      [1, 6],
      [3, 4],
      [5, 9],
      [7, 2],
    ],
  },
  {
    f: [
      [-2, 1],
      [0, -5],
      [3, 4],
      [6, -2],
    ],
    g: [
      [1, 3],
      [2, 6],
      [4, 0],
      [8, 5],
    ],
  },
];

const composition = rotate(
  (i) => {
    const f = at(outerQuadratics, i);
    const g = at(innerLines, i);
    const [a, b, c] = f;
    const [m, k] = g;
    const x = [2, -1, 3, -2, 4, 1][i % 6];
    const name = named("f", "g", "x", i);
    return q(
      `Let f(x) = ${quadratic(a, b, c)} and g(x) = ${line(g)}. Find ${name}. Expand it and give each coefficient. Enter 0 for a term that is not there. Then find ${named("g", "f", num(x), i)}.`,
      [
        [`Coefficient of x² in ${name}`, a * m * m],
        [`Coefficient of x in ${name}`, 2 * a * m * k + b * m],
        [`Constant term of ${name}`, a * k * k + b * k + c],
        [named("g", "f", num(x), i), m * valueAt(f, x) + k],
      ],
      "Find the inside function. Put its complete expression in parentheses in place of each x in the outside function.",
    );
  },
  (i) => {
    const { f, g } = at(TABLES, i);
    const swap = i % 10 > 4;
    const [outer, inner] = swap ? [g, f] : [f, g];
    const [o, n] = swap ? ["g", "f"] : ["f", "g"];
    const list = (t: number[][]) => t.map(([x, y]) => `(${num(x)}, ${num(y)})`).join(", ");
    const find = (t: number[][], x: number) => t.find(([a]) => a === x)?.[1];
    const good = inner.filter(([, y]) => find(outer, y) !== undefined);
    const other = outer.filter(([, y]) => find(inner, y) !== undefined);
    const shift = Math.floor(i / 10);
    const last = at(good, 1 + shift);
    const fields: Field[] = [
      [named(o, n, num(good[shift][0]), i), find(outer, good[shift][1])!],
      [`Number of inputs x for which ${named(o, n, "x", i)} has a value`, good.length],
      [`Input x for which ${named(o, n, "x", i)} = ${num(find(outer, last[1])!)}`, last[0]],
    ];
    if (other.length) fields.push([named(n, o, num(other[0][0]), i), find(inner, other[0][1])!]);
    return q(
      `Function f has only these pairs (x, f(x)): ${list(f)}. Function g has only these pairs (x, g(x)): ${list(g)}. Find each number.`,
      fields,
      "Start with the inside function. Use its output as an input of the outside function. Check that the outside function has this input.",
    );
  },
  (i) => {
    const f = at(lines, i);
    const g = at(outerQuadratics, i + 3);
    const [m, k] = f;
    const x = [-2, 3, 1, -1, 2, 4, -3][(i * 3) % 7];
    const name = named("f", "g", "x", i + 1);
    return q(
      `Let f(x) = ${line(f)} and g(x) = ${quadratic(g[0], g[1], g[2])}. Find ${name}. Give each coefficient of the simplified rule. Enter 0 for a term that is not there. Then find ${named("g", "f", num(x), i + 1)}.`,
      [
        [`Coefficient of x² in ${name}`, m * g[0]],
        [`Coefficient of x in ${name}`, m * g[1]],
        [`Constant term of ${name}`, m * g[2] + k],
        [named("g", "f", num(x), i + 1), valueAt(g, valueAt(f, x))],
      ],
      "The order is important. Use the inside function first. Its output replaces x in the outside function.",
    );
  },
  (i) => {
    const percent = [50, 80, 75, 90, 60, 70, 85, 40][i % 8];
    const off = [15, 10, 12, 20, 25, 8, 30][i % 7];
    const price = [80, 120, 200, 60, 140][i % 5];
    const r = percent / 100;
    const couponLast = i % 2 === 0;
    const [k1, k2] = couponLast ? [off, round(r * off, 4)] : [round(r * off, 4), off];
    return q(
      `A store sells a jacket for x dollars. The sale rule is s(x) = ${r}x. The coupon rule is c(x) = x − ${off}. The store uses the ${couponLast ? "sale rule first and the coupon rule second" : "coupon rule first and the sale rule second"}. Write the final price as Ax − B dollars. Then find the final price of a jacket that costs $${price}.`,
      [
        pick("Composition for the final price", couponLast ? "c(s(x))" : "s(c(x))", [
          "c(s(x))",
          "s(c(x))",
          "s(x) · c(x)",
          "s(x) + c(x)",
        ]),
        ["A", r],
        ["B", k1],
        ["Final price (dollars)", round(r * price - k1, 4)],
        [
          "Final price if the store changes the order of the rules (dollars)",
          round(r * price - k2, 4),
        ],
      ],
      "The first rule is the inside function. Its output is the input of the second rule.",
    );
  },
);

// ---------- trigonometry: shared values ----------

const TRIPLES = [
  [3, 4, 5],
  [12, 5, 13],
  [8, 15, 17],
  [24, 7, 25],
  [4, 3, 5],
  [5, 12, 13],
  [15, 8, 17],
  [7, 24, 25],
  [20, 21, 29],
  [40, 9, 41],
  [21, 20, 29],
  [9, 40, 41],
];
const QUADRANTS: [string, number, number, string][] = [
  ["I", 1, 1, "0° < θ < 90°"],
  ["II", -1, 1, "90° < θ < 180°"],
  ["III", -1, -1, "180° < θ < 270°"],
  ["IV", 1, -1, "270° < θ < 360°"],
];
const circlePoints = pairs(QUADRANTS, TRIPLES).map(([[quadrant, sx, sy, range], [x, y, r]]) => ({
  x: sx * x,
  y: sy * y,
  r,
  quadrant,
  range,
}));
type Point = (typeof circlePoints)[number];
const TRIG = ["sin θ", "cos θ", "tan θ", "cot θ", "sec θ", "csc θ"];
/** Top and bottom of each function in the order of TRIG. */
const parts = (p: { x: number; y: number; r: number }) => [
  [p.y, p.r],
  [p.x, p.r],
  [p.y, p.x],
  [p.x, p.y],
  [p.r, p.x],
  [p.r, p.y],
];
const trigValue = (p: Point, k: number) => parts(p)[k][0] / parts(p)[k][1];
const given = (p: Point, k: number) => {
  const [top, bottom] = parts(p)[k];
  return `${TRIG[k]} = ${ratio(top, bottom)}`;
};

// ---------- 730: reciprocal and quotient identities ----------

const signedPoints = mixed(circlePoints, 13);
/** [expression, result as a position in TRIG]. */
const PRODUCTS: [string, number][] = [
  ["cot θ · sec θ", 5],
  ["tan θ · cos θ", 0],
  ["sec θ / csc θ", 2],
  ["cot θ · sin θ", 1],
  ["tan θ · csc θ", 4],
  ["cos θ · csc θ", 3],
  ["cot θ / csc θ", 1],
  ["sin θ · sec θ", 2],
  ["csc θ / cot θ", 4],
  ["tan θ / sec θ", 0],
  ["csc θ / sec θ", 3],
  ["sec θ / tan θ", 5],
  ["tan θ · cos θ · csc²θ", 5],
  ["sin²θ · cot θ · sec θ", 0],
  ["cos²θ · tan θ · csc θ", 1],
  ["sec²θ · cot θ · cos θ", 5],
  ["csc²θ · tan θ · sin θ", 4],
  ["cot²θ · sec θ · sin θ", 3],
  ["tan²θ · csc θ · cos θ", 2],
];
/** [left side, exponents of sine and cosine, right side, exponents of sine and cosine]. */
const POWER_SIDES: [string, number, number, string, number, number][] = [
  ["tan²θ · csc θ", 1, -2, "sin θ · sec²θ", 1, -2],
  ["cot²θ · sec θ", -2, 1, "csc²θ · sec θ", -2, -1],
  ["sin²θ · cot²θ", 0, 2, "sin θ · cos θ · cot θ", 0, 2],
  ["sec²θ · cot θ", -1, -1, "csc θ · sec θ", -1, -1],
  ["csc²θ · tan θ", -1, -1, "cot θ · sec θ", -1, 0],
  ["cos²θ · tan θ", 1, 1, "sin²θ · cot θ", 1, 1],
  ["cot²θ · tan θ", -1, 1, "sin θ · sec θ", 1, -1],
  ["sec θ · tan θ", 1, -2, "sin θ · csc θ · sec θ", 0, -1],
  ["csc²θ · cos θ", -2, 1, "cot θ · csc θ", -2, 1],
  ["sin²θ · sec θ", 2, -1, "tan θ · sin θ", 2, -1],
  ["cot θ · csc²θ", -3, 1, "cos θ · csc²θ", -2, 1],
  ["tan²θ · cot θ", 1, -1, "sec θ · sin θ", 1, -1],
  ["tan²θ · cos θ", 2, -1, "sin²θ · cos θ", 2, 1],
  ["sec²θ · sin²θ", 2, -2, "tan θ · sin θ · sec θ", 2, -2],
  ["cos²θ · csc θ", -1, 2, "cot θ · sin θ", 0, 1],
  ["cot²θ · sin θ", -1, 2, "cos θ · cot θ", -1, 2],
  ["sec²θ · csc θ", -1, -2, "tan θ · csc²θ", -1, -1],
  ["tan²θ · csc²θ", 0, -2, "sec θ · csc θ · tan θ", 0, -2],
  ["cos²θ · sec θ · tan θ", 1, 0, "sin²θ · csc θ", 1, 0],
  ["sin θ · cot²θ · sec θ", -1, 1, "cos²θ · csc θ · sec θ", -1, 1],
  ["csc²θ · sin θ · cos θ", -1, 1, "tan θ · cos²θ", 1, 1],
  ["tan²θ · cos²θ", 2, 0, "sin θ · cos θ · tan θ", 2, 0],
  ["sec²θ · cos θ · cot θ", -1, 0, "csc²θ · cos θ", -2, 1],
  ["cot θ · tan²θ · csc θ", 0, -1, "sin θ · sec θ · cot θ", 0, 0],
  ["sin²θ · csc θ · sec θ", 1, -1, "cos θ · tan θ · sec θ", 1, -1],
  ["cot²θ · csc θ", -3, 2, "cos²θ · csc²θ", -2, 2],
  ["sec²θ · csc²θ · cos θ", -2, -1, "csc θ · cot θ · sec²θ", -2, -1],
  ["tan θ · sec²θ", 1, -3, "sin²θ · sec²θ · csc θ", 1, -2],
  ["cos²θ · cot θ", -1, 3, "sin θ · cot²θ · cos θ", -1, 3],
  ["csc²θ · cot θ · sin²θ", -1, 1, "cos²θ · sec θ", 0, 1],
];

/** The product (sin θ)^a · (cos θ)^b as a fraction. */
const sineCosine = (a: number, b: number) => {
  const power = (f: string, k: number) => (k ? [`${f}${k > 1 ? sup(k) : " "}θ`] : []);
  const top = [...power("sin", Math.max(a, 0)), ...power("cos", Math.max(b, 0))].join(" · ") || "1";
  const bottom = [...power("sin", Math.max(-a, 0)), ...power("cos", Math.max(-b, 0))];
  if (!bottom.length) return top;
  return `${top}/${bottom.length > 1 ? `(${bottom.join(" · ")})` : bottom[0]}`;
};

const reciprocal = rotate(
  (i) => {
    const [x, y, r] = at(mixed(TRIPLES, 5), i);
    const k = 1 + ((i + Math.floor(i / 12)) % 4);
    return q(
      `In a right triangle, the side opposite acute angle θ is ${k * y} cm long. The side adjacent to θ is ${k * x} cm long. The hypotenuse is ${k * r} cm long. Find the exact values. ${FRACTION_NOTE}`,
      [
        ["csc θ", r / y],
        ["sec θ", r / x],
        ["cot θ", x / y],
      ],
      "Find sin θ, cos θ and tan θ from the sides. Then use the reciprocal identities.",
    );
  },
  (i) => {
    const p = signedPoints[i + 15];
    const [first, second, a, b, c] = [
      [5, 3, 0, 1, 2],
      [4, 2, 1, 0, 5],
      [2, 1, 0, 4, 3],
      [3, 0, 1, 5, 2],
      [0, 1, 2, 5, 4],
    ][i % 5];
    return q(
      `For an angle θ, ${given(p, first)} and ${given(p, second)}. Use reciprocal and quotient identities to find the exact values. ${FRACTION_NOTE}`,
      [a, b, c].map((k): Field => [TRIG[k], trigValue(p, k)]),
      "First use a reciprocal identity or a quotient identity that contains only one unknown function.",
    );
  },
);

// ---------- simplification with reciprocal and quotient identities (split from 730) ----------

const simplifyByIdentity = rotate(
  (i) => {
    const [text, result] = at(PRODUCTS, i);
    const p = signedPoints[i];
    const other = [4, 5, 3][i % 3] === result ? 2 : [4, 5, 3][i % 3];
    return q(
      `Simplify ${text} to one trigonometric function. All the functions are defined at θ. Then use ${given(p, 0)} and ${given(p, 1)} to find the exact values. ${FRACTION_NOTE}`,
      [
        pick(`${text} is equal to`, TRIG[result], TRIG),
        [`Value of ${text}`, trigValue(p, result)],
        [`Value of ${TRIG[other]}`, trigValue(p, other)],
      ],
      "Write each function with sin θ and cos θ. Then cancel the common factors.",
    );
  },
  (i) => {
    const [left, a, b, right, c, d] = POWER_SIDES[i];
    const [l, r] = [sineCosine(a, b), sineCosine(c, d)];
    // The wrong options come from the other rows, so that each form is a possible answer.
    const options = [
      ...new Set([
        l,
        r,
        sineCosine(b, a),
        ...[1, 2, 3, 4, 5, 6].map((k) => {
          const [, u, v] = POWER_SIDES[(i + k) % POWER_SIDES.length];
          return sineCosine(u, v);
        }),
      ]),
    ]
      .slice(0, 6)
      .sort();
    return q(
      `Decide if ${left} = ${right} is an identity. Write each side with only sin θ and cos θ. Cancel the common factors. Then compare the two sides.`,
      [
        pick("The left side is equal to", l, options),
        pick("The right side is equal to", r, options),
        pick(
          "Is the equation true for every θ where both sides are defined?",
          l === r ? "Yes" : "No",
          ["Yes", "No"],
        ),
      ],
      "Use the quotient and reciprocal identities for tan θ, cot θ, sec θ and csc θ. Then multiply the fractions.",
    );
  },
);

// ---------- 731: the Pythagorean identities ----------

const SQUARES = ["sin²θ", "cos²θ", "tan²θ", "cot²θ", "sec²θ", "csc²θ"];
/** Each pair is in one Pythagorean identity: [given, wanted]. */
const PARTNERS = [
  [2, 4],
  [3, 5],
  [0, 1],
  [4, 2],
  [5, 3],
  [1, 0],
];
const acutePoints = mixed(circlePoints.slice(0, TRIPLES.length), 5);

const pythagorean = rotate(
  (i) => {
    const p = at(acutePoints, i);
    const [k, w] = at(PARTNERS, i + Math.floor(i / 6));
    const v = trigValue(p, w);
    return q(
      `Angle θ is between 0° and 90°, and ${given(p, k)}. Use one Pythagorean identity to find ${TRIG[w]}. Enter fractions.`,
      [
        [SQUARES[w], parts(p)[w][0] ** 2 / parts(p)[w][1] ** 2],
        [TRIG[w], v],
      ],
      "Choose the Pythagorean identity that contains the two functions. Find the square first.",
    );
  },
  (i) => {
    const k = 2 + ((i * 3 + Math.floor(i / 24)) % 8);
    const byCos = i % 2 === 0;
    const [x, y] = [at(acutePoints, i + 3).x, at(acutePoints, i + 3).y];
    const start = i % 4 < 2 ? 1 : 0;
    const divisor = byCos ? "cos²θ" : "sin²θ";
    const [one, two] = byCos ? [2, 4] : [3, 5];
    const [top, bottom] = byCos ? [y, x] : [x, y];
    const square = (top * top) / (bottom * bottom);
    return q(
      `Start with ${k} sin²θ + ${k} cos²θ = ${k}. Divide each term by ${divisor}, where ${divisor} ≠ 0. The result has the form ${byCos ? `${k}P + ${k} = ${k}Q` : `${k} + ${k}P = ${k}Q`}. Choose the functions P and Q. Then use the result: at one angle, ${start ? `${SQUARES[one]} = ${ratio(top * top, bottom * bottom)}. Find ${SQUARES[two]}` : `${SQUARES[two]} = ${ratio(top * top + bottom * bottom, bottom * bottom)}. Find ${SQUARES[one]}`}. Enter a fraction.`,
      [
        pick("P", SQUARES[one], SQUARES),
        pick("Q", SQUARES[two], SQUARES),
        [
          SQUARES[start ? two : one],
          start ? (top * top + bottom * bottom) / (bottom * bottom) : square,
        ],
      ],
      "Write each quotient as the square of one function. Use the quotient identity and the reciprocal identity.",
    );
  },
);

// ---------- 732: missing values and simplification ----------

const missingPoints = mixed(circlePoints.slice(TRIPLES.length), 5);
/** [text for the numbers c and m, result as a position in SQUARES]. The value is c/m times the square. */
const SIMPLIFY: [(c: number, m: number) => string, number][] = [
  [(c, m) => `(${c} − ${c} sin²θ) · tan²θ / ${m}`, 0],
  [(c, m) => `(${c} csc²θ − ${c}) / (${m} csc²θ)`, 1],
  [(c, m) => `(${c} − ${c} cos²θ) / (${m} cos²θ)`, 2],
  [(c, m) => `(${c} − ${c} sin²θ) · csc²θ / ${m}`, 3],
  [(c, m) => `(${c} sec²θ − ${c}) / (${m} sin²θ)`, 4],
  [(c, m) => `(${c} + ${c} tan²θ) · cot²θ / ${m}`, 5],
  [(c, m) => `(${c} sec²θ − ${c}) · cos²θ / ${m}`, 0],
  [(c, m) => `(${c} + ${c} cot²θ) · tan²θ / ${m}`, 4],
];
/** outside(first ± second) = first product ± second product = one square. Positions: 6 means the number 1. */
const EXPAND: [string, number, "+" | "−", number, number][] = [
  ["cos θ(sec θ − cos θ)", 6, "−", 1, 0],
  ["tan θ(tan θ + cot θ)", 2, "+", 6, 4],
  ["sin θ(csc θ − sin θ)", 6, "−", 0, 1],
  ["sec θ(sec θ − cos θ)", 4, "−", 6, 2],
  ["cos θ(cos θ + sin θ tan θ)", 1, "+", 0, 6],
  ["cot θ(tan θ + cot θ)", 6, "+", 3, 5],
  ["csc θ(csc θ − sin θ)", 5, "−", 6, 3],
  ["sec θ(cos θ + sin θ tan θ)", 6, "+", 2, 4],
  ["cot θ(sec θ csc θ − tan θ)", 5, "−", 6, 3],
  ["csc θ(sin θ + cos θ cot θ)", 6, "+", 3, 5],
  ["tan θ(sec θ csc θ − cot θ)", 4, "−", 6, 2],
];
const PIECES = [...SQUARES, "1"];
const smallSines = [
  [2, 3],
  [1, 4],
  [3, 7],
  [1, 2],
  [5, 6],
  [2, 5],
  [3, 4],
  [4, 7],
  [1, 6],
  [5, 8],
  [1, 3],
  [4, 9],
  [3, 8],
  [2, 7],
  [5, 9],
];

const missingValues = rotate(
  (i) => {
    const p = missingPoints[i];
    const k = [0, 1, 4, 5, 2, 3][i % 6];
    const wanted = [
      [1, 2],
      [0, 3],
      [2, 0],
      [3, 1],
      [4, 0],
      [5, 1],
    ][i % 6];
    return q(
      `Angle θ is in Quadrant ${p.quadrant} and ${given(p, k)}. Use a Pythagorean identity to find the exact values. ${FRACTION_NOTE}`,
      wanted.map((w): Field => [TRIG[w], trigValue(p, w)]),
      "Use the identity to find the square of a missing function. The quadrant gives the sign of its value.",
    );
  },
  (i) => {
    const [a, c] = at(smallSines, i);
    const giveSin = i % 2 === 0;
    const [quadrant, sx, sy, range] =
      QUADRANTS[(giveSin ? [3, 1, 3, 2] : [1, 2, 1, 3])[Math.floor(i / 2) % 4]];
    const [known, sign] = giveSin ? [sy * a, sx] : [sx * a, sy];
    const missing = giveSin ? "cos θ" : "sin θ";
    return q(
      `Given ${giveSin ? "sin" : "cos"} θ = ${ratio(known, c)} and ${range} (Quadrant ${quadrant}), find the exact value of ${missing}. Write it as ${missing} = s√N/${c}, where s is 1 or −1. Do not simplify √N.`,
      [
        [
          giveSin ? "cos²θ (enter a fraction)" : "sin²θ (enter a fraction)",
          (c * c - a * a) / (c * c),
        ],
        ["s", sign],
        ["N", c * c - a * a],
      ],
      "Substitute the given value in sin²θ + cos²θ = 1. Then use the quadrant to choose the sign.",
    );
  },
);

// ---------- rewriting with the Pythagorean identities (split from 731 and 732) ----------

const rewritePythagorean = rotate(
  (i) => {
    // a·(first) + b·(second), with first + second = 1 or first − second = 1.
    const a = [5, 3, 7, 2, 6, 9, 4, 8][i % 8];
    const b = [2, 8, 4, 9, 1, 5, 7][i % 7];
    const k = i % 3;
    const text = [
      trigSum([a, "sin²θ"], [b, "cos²θ"]),
      trigSum([a, "sec²θ"], [b, "tan²θ"]),
      trigSum([a, "csc²θ"], [b, "cot²θ"]),
    ][k];
    const m = 2 + ((i * 5) % 9);
    const n = [3, -4, 6, 0, -7, 5, 1][(i * 2) % 7];
    const tail = n ? ` ${n < 0 ? "−" : "+"} ${Math.abs(n)}` : "";
    const [constant, value] = [
      [trigSum([m, "sec²θ"], [-m, "tan²θ"]) + tail, m + n],
      [trigSum([m, "cos²θ"], [m, "sin²θ"]) + tail, m + n],
      [trigSum([m, "cot²θ"], [-m, "csc²θ"]) + tail, n - m],
    ][(k + Math.floor(i / 3)) % 3] as [string, number];
    return q(
      `Part 1: Write ${text} as A + B ${["cos²θ", "tan²θ", "cot²θ"][k]}. Part 2: The expression ${constant} is equal to one number where it is defined. Find this number.`,
      [
        ["Part 1: A", a],
        ["Part 1: B", k ? a + b : b - a],
        ["Part 2: the number", value],
      ],
      "In each part, find the Pythagorean identity with the same two functions. Replace one square.",
    );
  },
  (i) => {
    const [text, result] = at(SIMPLIFY, i);
    const k = [2, 3, 5, 4, 6, 7, 2, 9, 3][i % 9];
    const m = [3, 2, 4, 5, 2][i % 5];
    return q(
      `Simplify ${text(k * m, m)} for each angle where it is defined. Write the result as N times the square of one trigonometric function.`,
      [["N", k], pick("Square of one function", SQUARES[result], SQUARES)],
      "Take out the common number. Use a Pythagorean identity to replace the sum or difference with one square. Then use sine and cosine.",
    );
  },
  (i) => {
    // p sin²θ + r cos θ = s becomes an equation in cos θ, or the same with the functions exchanged.
    const p = [2, 4, 3, 5, 6, 2, 8, 1, 3, 7, 2, 4, 9, 5, 6][i];
    const r = [3, -1, 5, 2, -7, -5, 6, 4, -2, 3, 1, 9, -4, -8, 5][i];
    const s = [3, 5, 1, 4, 3, -1, 9, 2, 3, 5, 1, -3, 4, 2, 7][i];
    const toCos = i % 2 === 0;
    const [square, other] = toCos ? ["sin²θ", "cos θ"] : ["cos²θ", "sin θ"];
    const left = trigSum([p, square], [r, other]);
    return q(
      `To solve ${left} = ${num(s)}, use a Pythagorean identity to get only one function. Write the equation as A ${toCos ? "cos²θ" : "sin²θ"} + B ${other} + C = 0, with A > 0. Find A, B and C.`,
      [
        ["A", p],
        ["B", -r],
        ["C", s - p],
      ],
      `Replace ${square} with an expression that contains the square of the other function. Then put all the terms on one side.`,
    );
  },
  (i) => {
    const [left, first, op, second, result] = at(EXPAND, i);
    const p = signedPoints[i + 30];
    const known = [1, 0, 1, 0, 0, 1][result] ?? 0;
    const [top, bottom] = parts(p)[result] ?? [1, 1];
    return q(
      `Verify that ${left} = ${PIECES[result]}. Multiply to write the left side as P ${op} Q. Choose P and Q. Then use a Pythagorean identity.${result === 6 ? "" : ` Last, use ${given(p, known)} to find the value of the left side. Enter a fraction.`}`,
      [
        pick("P", PIECES[first], PIECES),
        pick("Q", PIECES[second], PIECES),
        // The value 1 is already in the prompt, so that question has no value field.
        ...(result === 6
          ? []
          : [["Value of the left side", (top * top) / (bottom * bottom)] satisfies Field]),
      ],
      "Multiply the outside function by each term. Write each product with sine and cosine and simplify it.",
    );
  },
);

// ---------- 734: sum and difference identities ----------

const HALVES = ["−√3/2", "−√2/2", "−1/2", "1/2", "√2/2", "√3/2"];
const exact = (v: number) =>
  HALVES[
    [-Math.sqrt(3) / 2, -Math.SQRT1_2, -0.5, 0.5, Math.SQRT1_2, Math.sqrt(3) / 2].findIndex(
      (x) => Math.abs(x - v) < 1e-9,
    )
  ];
const sinOf = (d: number) => Math.sin((d * Math.PI) / 180);
const cosOf = (d: number) => Math.cos((d * Math.PI) / 180);
/** Values for an angle that is not acute. The student does not need the unit circle. */
const supplied = (...angles: number[]) => {
  const list = angles
    .filter((d) => d > 90)
    .map((d) => `sin ${d}° = ${exact(sinOf(d))} and cos ${d}° = ${exact(cosOf(d))}`);
  return list.length ? ` Use ${list.join(", and ")}.` : "";
};
const expansions = mixed(
  pairs(pairs([30, 60, 120, 150], ["sin", "cos"] as const), ["+", "−"] as const),
  7,
);
const secondPoints = mixed(circlePoints, 17);
const tangents = [
  [1, 2, 1, 3],
  [3, 4, 1, 2],
  [2, 1, 1, 4],
  [2, 5, 3, 1],
  [5, 6, 1, 5],
  [-1, 2, 2, 3],
  [4, 3, 1, 2],
  [3, 5, -1, 4],
  [2, 3, 1, 7],
  [5, 2, 1, 3],
  [-3, 4, 2, 1],
  [1, 6, 3, 2],
  [4, 5, 1, 3],
  [7, 2, 2, 5],
  [3, 1, -2, 3],
];

const sumIdentities = rotate(
  (i) => {
    const a = signedPoints[i + 5];
    const b = secondPoints[i + 2];
    const values = (p: Point, n: string) =>
      `sin ${n} = ${ratio(p.y, p.r)} and cos ${n} = ${ratio(p.x, p.r)}`;
    const o = i % 2 ? -1 : 1;
    const h = a.r * b.r;
    return q(
      `For angle A, ${values(a, "A")}. For angle B, ${values(b, "B")}. Use sum and difference identities to find the exact values. ${FRACTION_NOTE}`,
      [
        [`sin(A ${o > 0 ? "+" : "−"} B)`, (a.y * b.x + o * a.x * b.y) / h],
        [`cos(A ${o > 0 ? "−" : "+"} B)`, (a.x * b.x + o * a.y * b.y) / h],
      ],
      "Write the identity first. For cosine, look carefully at the sign between the two products.",
    );
  },
  (i) => {
    const a = [47, 19, 80, 25, 110, 73, 52, 33, 95, 64, 28, 140, 58, 41, 87][i];
    const b = [17, 11, 20, 17, 35, 28, 7, 57, 50, 34, 24, 20, 20, 14, 42][i];
    const plus = i % 4 > 1;
    const f = ["sin", "cos", "tan"][i % 3];
    const op = plus ? "+" : "−";
    const other = plus ? "−" : "+";
    const text = {
      sin: `sin ${a}° cos ${b}° ${op} cos ${a}° sin ${b}°`,
      cos: `cos ${a}° cos ${b}° ${other} sin ${a}° sin ${b}°`,
      tan: `(tan ${a}° ${op} tan ${b}°)/(1 ${other} tan ${a}° tan ${b}°)`,
    }[f]!;
    return q(
      `Write ${text} as one trigonometric function. The new angle must be the sum or the difference of the two given angles. Then use a calculator in degree mode to find the value.`,
      [
        pick("Function", f, ["sin", "cos", "tan"]),
        ["Angle (degrees)", plus ? a + b : a - b],
        [
          "Value to the nearest thousandth",
          round(Math[f as "sin"](((plus ? a + b : a - b) * Math.PI) / 180), 3),
        ],
      ],
      "Compare the order of the functions and the sign with each sum and difference identity.",
    );
  },
  (i) => {
    const [a, b, c, d] = tangents[i];
    return q(
      `For angles A and B, tan A = ${ratio(a, b)} and tan B = ${ratio(c, d)}. Use the sum and difference identities for tangent to find the exact values. ${FRACTION_NOTE}`,
      [
        ["tan(A + B)", (a * d + c * b) / (b * d - a * c)],
        ["tan(A − B)", (a * d - c * b) / (b * d + a * c)],
      ],
      "Find the numerator and the denominator separately. Then divide the two fractions.",
    );
  },
  (i) => {
    const [[d, f], op] = expansions[i];
    const p = signedPoints[i + 20];
    const o = op === "+" ? 1 : -1;
    // f(d ± θ) = [first · f(d) ± second · g(d)] / r. One of f(d) and g(d) is ±1/2 and the other is ±√3/2.
    const [first, second] = f === "sin" ? [p.x, o * p.y] : [p.x, -o * p.y];
    const [one, two] = f === "sin" ? [sinOf(d), cosOf(d)] : [cosOf(d), sinOf(d)];
    const plain = Math.abs(Math.abs(one) - 0.5) < 1e-9;
    const [P, Q] = plain
      ? [first * Math.sign(one), second * Math.sign(two)]
      : [second * Math.sign(two), first * Math.sign(one)];
    return q(
      `For an angle θ, sin θ = ${ratio(p.y, p.r)} and cos θ = ${ratio(p.x, p.r)}. Use a sum or difference identity to find the exact value of ${f}(${d}° ${op} θ).${supplied(d)} Write the value as (P + Q√3)/${2 * p.r}, where P and Q are integers. P or Q can be negative.`,
      [
        ["P", P],
        ["Q", Q],
      ],
      `Write the identity first. Replace sin ${d}° and cos ${d}° with exact values. Then write the two products over the denominator ${2 * p.r}.`,
    );
  },
);

// ---------- 735: exact values of angle sums and differences ----------

const QUARTERS = ["−(√6 + √2)/4", "(√2 − √6)/4", "(√6 − √2)/4", "(√6 + √2)/4"];
const [ROOT2, ROOT3, ROOT6] = [Math.SQRT2, Math.sqrt(3), Math.sqrt(6)];
const quarterValue = (v: number) =>
  QUARTERS[
    [-(ROOT6 + ROOT2) / 4, (ROOT2 - ROOT6) / 4, (ROOT6 - ROOT2) / 4, (ROOT6 + ROOT2) / 4].findIndex(
      (x) => Math.abs(x - v) < 1e-9,
    )
  ];
const PRODUCT_VALUES = ["−√6/4", "−√2/4", "√2/4", "√6/4"];
const productValue = (v: number) =>
  PRODUCT_VALUES[
    [-ROOT6 / 4, -ROOT2 / 4, ROOT2 / 4, ROOT6 / 4].findIndex((x) => Math.abs(x - v) < 1e-9)
  ];
/** [first angle, second angle, 1 for a sum and −1 for a difference]. */
const acuteSplits = [
  [45, 30, 1],
  [60, 45, -1],
  [60, 45, 1],
  [45, 30, -1],
];
const wideSplits = [
  [120, 45, 1],
  [225, 30, 1],
  [150, 45, -1],
  [240, 45, 1],
  [315, 30, 1],
  [135, 60, 1],
  [210, 45, 1],
  [225, 60, -1],
  [300, 45, 1],
  [135, 30, -1],
  [240, 45, -1],
];
/** Splits of an angle between 0° and 180°. */
const tileSplits = [
  [45, 30, 1],
  [135, 30, 1],
  [60, 45, -1],
  [150, 45, -1],
  [60, 45, 1],
  [120, 45, 1],
  [135, 60, -1],
];
const splits = [...acuteSplits, ...wideSplits];
const exactSplit = (f: "sin" | "cos", [a, b, o]: number[]) => {
  const target = a + o * b;
  const op = o > 0 ? "+" : "−";
  const [text1, text2, v1, v2] =
    f === "sin"
      ? [`sin ${a}° cos ${b}°`, `cos ${a}° sin ${b}°`, sinOf(a) * cosOf(b), cosOf(a) * sinOf(b)]
      : [`cos ${a}° cos ${b}°`, `sin ${a}° sin ${b}°`, cosOf(a) * cosOf(b), sinOf(a) * sinOf(b)];
  const value = f === "sin" ? v1 + o * v2 : v1 - o * v2;
  return q(
    `Use ${target}° = ${a}° ${op} ${b}° to find the exact value of ${f} ${target}°.${supplied(a, b)} First find the two products of the identity.`,
    [
      pick(text1, productValue(v1), PRODUCT_VALUES),
      pick(text2, productValue(v2), PRODUCT_VALUES),
      pick(`${f} ${target}°`, quarterValue(value), QUARTERS),
    ],
    `Write the identity for ${f}(A ${op} B). Use special right triangles for the exact values at 30°, 45° and 60°.`,
  );
};
const TAN_TOPS = ["√3 + 1", "√3 − 1", "1 − √3", "−√3 − 1"];
const TAN_BOTTOMS = ["1 + √3", "1 − √3", "√3", "2"];
const tangentSplits = mixed(
  pairs(
    pairs(
      [
        [60, 1],
        [120, -1],
        [240, 1],
        [300, -1],
      ],
      [
        [45, 1],
        [135, -1],
        [225, 1],
        [315, -1],
      ],
    ),
    [1, -1],
  ).filter(([[[a], [b]], o]) => a + o * b > 0 && a + o * b < 360),
  5,
);

const angleSums = rotate(
  (i) => exactSplit("sin", splits[i]),
  (i) => {
    const [[[a, sa], [b, sb]], o] = tangentSplits[i];
    const target = a + o * b;
    const known = [
      [a, sa > 0 ? "√3" : "−√3"],
      [b, sb > 0 ? "1" : "−1"],
    ]
      .filter(([d]) => (d as number) > 90)
      .map(([d, v]) => `tan ${d}° = ${v}`);
    const top = `${sa}${o * sb}`;
    return q(
      `Use ${target}° = ${a}° ${o > 0 ? "+" : "−"} ${b}° to find tan ${target}° with an identity.${known.length ? ` Use ${known.join(" and ")}.` : ""} Write tan ${target}° as N/D. Do not rationalize the denominator. Then find the decimal value.`,
      [
        pick(
          "Numerator N of the identity",
          (
            {
              "11": TAN_TOPS[0],
              "1-1": TAN_TOPS[1],
              "-11": TAN_TOPS[2],
              "-1-1": TAN_TOPS[3],
            } as Record<string, string>
          )[top],
          TAN_TOPS,
        ),
        pick("Denominator D of the identity", TAN_BOTTOMS[o * sa * sb > 0 ? 1 : 0], TAN_BOTTOMS),
        [
          `tan ${target}° to the nearest hundredth`,
          round((sa * ROOT3 + o * sb) / (1 - o * sa * sb * ROOT3), 2),
        ],
      ],
      "Write the identity for the tangent of a sum or difference. Substitute the two exact tangent values.",
    );
  },
  (i) => exactSplit("cos", splits[(i * 4 + 2) % 15]),
  (i) => {
    const a = [5, 6, 10, 4, 12, 7, 9, 14, 16, 3, 20, 11, 18, 13, 15][i];
    const b = [8, 12, 4, 14, 10, 8, 16, 6, 5, 20, 7, 10, 8, 4, 24][i];
    const [first, second, o] = tileSplits[i % 7];
    const target = first + o * second;
    const v = sinOf(target);
    return q(
      `Two sides of a triangular tile are ${a} inches and ${b} inches long. The angle between them is ${target}°. The area is ½ · ${a} · ${b} · sin ${target}°. Use ${target}° = ${first}° ${o > 0 ? "+" : "−"} ${second}° to find the exact value of sin ${target}°.${supplied(first, second)} The area is K(√6 + √2) or K(√6 − √2) square inches. Find K.`,
      [
        pick(`sin ${target}°`, quarterValue(v), QUARTERS),
        ["K (enter an exact value)", (a * b) / 8],
        ["Area (square inches, to the nearest tenth)", round((a * b * v) / 2, 1)],
      ],
      "Use the sine sum or difference identity with special angles. Then multiply by the numbers in the area formula.",
    );
  },
);

// ---------- 737: double-angle identities ----------

const doublePoints = mixed(circlePoints, 11);

const doubleAngles = rotate(
  (i) => {
    const p = doublePoints[i];
    const k = i % 2;
    const h = p.r * p.r;
    return q(
      `Given ${given(p, k)} and ${p.range}, use double-angle identities to find the exact values. ${FRACTION_NOTE}`,
      [
        ["sin 2θ", (2 * p.x * p.y) / h],
        ["cos 2θ", (p.x * p.x - p.y * p.y) / h],
        ["tan 2θ", (2 * p.x * p.y) / (p.x * p.x - p.y * p.y)],
      ],
      "Find the missing sine or cosine first. The interval gives its sign. Then use the double-angle identities.",
    );
  },
  (i) => {
    const [a, c] = smallSines[(i + 4) % 15];
    const giveSin = i % 2 === 0;
    const [, sx, sy, range] = QUADRANTS[(i + Math.floor(i / 4)) % 4];
    const [s1, other] = giveSin ? [sy, sx] : [sx, sy];
    const [out, inside] = root(c * c - a * a);
    const square = giveSin ? c * c - 2 * a * a : 2 * a * a - c * c;
    return q(
      `Given ${giveSin ? "sin" : "cos"} θ = ${ratio(s1 * a, c)} and ${range}, find cos 2θ and sin 2θ exactly. Write sin 2θ as A√B. Use the smallest possible whole number B. ${FRACTION_NOTE}`,
      [
        ["cos 2θ", square / (c * c)],
        ["A", (2 * s1 * other * a * out) / (c * c)],
        ["B", inside],
      ],
      `For cos 2θ, use the form that contains only ${giveSin ? "sin θ" : "cos θ"}. For sin 2θ, find the missing value with its sign.`,
    );
  },
  (i) => {
    const [a, b] = [
      [1, 3],
      [2, 1],
      [-3, 4],
      [1, 5],
      [-1, 2],
      [3, 2],
      [2, 5],
      [-4, 1],
      [2, 3],
      [5, 4],
      [-1, 7],
      [3, 1],
      [-5, 3],
      [1, 4],
      [7, 2],
    ][i];
    const [c, d] = [
      [1, 4],
      [2, 7],
      [3, 5],
      [1, 6],
      [4, 9],
      [2, 5],
      [5, 6],
      [3, 8],
    ][i % 8];
    const isCos = i % 2 === 0;
    return q(
      `Part 1: For an angle θ, tan θ = ${ratio(a, b)}. Find tan 2θ. Part 2: For another angle β, ${isCos ? "cos" : "sin"} β = ${c}/${d}. The quadrant of β is not given. Find cos 2β. Give exact values. ${FRACTION_NOTE}`,
      [
        ["tan 2θ", (2 * a * b) / (b * b - a * a)],
        ["cos 2β", ((isCos ? 1 : -1) * (2 * c * c - d * d)) / (d * d)],
      ],
      "In part 1, use the tangent identity. In part 2, choose the form of the cosine identity that contains only the given function.",
    );
  },
  (i) => {
    const k = [4, 3, 5, 6, 2, 7, 10, 9][i % 8];
    const m = [1, 3, 2, 5, 4][i % 5];
    const x = m === 1 ? "θ" : `(${m}θ)`;
    const space = m === 1 ? " θ" : x;
    const p = doublePoints[i + 30];
    const double = [(2 * p.x * p.y) / p.r ** 2, (p.x ** 2 - p.y ** 2) / p.r ** 2];
    const [text, f, factorOut] = (
      [
        [`${2 * k} sin${space} cos${space}`, "sin(kθ)", k],
        [`${2 * k} cos²${x} − ${k}`, "cos(kθ)", k],
        [`${k} − ${2 * k} sin²${x}`, "cos(kθ)", k],
        [`${k} cos²${x} − ${k} sin²${x}`, "cos(kθ)", k],
        [`${2 * k} tan${space}/(1 − tan²${x})`, "tan(kθ)", k],
        [`${k} sin${space} cos${space}`, "sin(kθ)", k / 2],
      ] as [string, string, number][]
    )[i % 6];
    return q(
      `Use a double-angle identity to write ${text} as A times one function of kθ, with k > 0. Then use sin${space} = ${ratio(p.y, p.r)} and cos${space} = ${ratio(p.x, p.r)} to find the value of the expression. ${FRACTION_NOTE}`,
      [
        ["A", factorOut],
        pick("Function", f, ["sin(kθ)", "cos(kθ)", "tan(kθ)"]),
        ["k", 2 * m],
        [
          "Value of the expression",
          factorOut *
            { "sin(kθ)": double[0], "cos(kθ)": double[1], "tan(kθ)": double[0] / double[1] }[f]!,
        ],
      ],
      "Take out a common number so that the other factor is one side of a double-angle identity. The new angle is two times the old angle.",
    );
  },
  (i) => {
    const p = doublePoints[i + 15];
    return q(
      `Given ${given(p, 2 + (i % 2))} and ${p.range}, find sin θ and cos θ. Then use double-angle identities to find the other values. Give exact values. ${FRACTION_NOTE}`,
      [
        ["sin θ", p.y / p.r],
        ["cos θ", p.x / p.r],
        ["sin 2θ", (2 * p.x * p.y) / p.r ** 2],
        ["cos 2θ", (p.x ** 2 - p.y ** 2) / p.r ** 2],
      ],
      "Use a Pythagorean identity to find sec θ or csc θ. The interval gives the signs of sin θ and cos θ. Then use the double-angle identities.",
    );
  },
);

// ---------- average rate of change ----------

const tableText = (name: string, xs: number[], f: (x: number) => number) =>
  xs.map((x) => `${name}(${num(x)}) = ${num(round(f(x), 6))}`).join(", ");
/** A quantity that changes. rule is [a, b, c] for at² + bt + c. */
type Story = {
  name: string;
  letter: string;
  start: string;
  rule: [number, number, number];
  unit: string;
  one: string;
  input: string;
  span: [number, number][];
};
const STORIES: Story[] = [
  {
    name: "water depth in the tank",
    letter: "D",
    start: "You drain a tank.",
    rule: [-2, 0, 80],
    unit: "centimeters",
    one: "minute",
    input: "minutes",
    span: [
      [3, 6],
      [0, 3],
      [1, 4],
      [0, 5],
      [2, 6],
    ],
  },
  {
    name: "height of the rocket",
    letter: "h",
    start: "You launch a model rocket.",
    rule: [-5, 30, 4],
    unit: "meters",
    one: "second",
    input: "seconds",
    span: [
      [2, 5],
      [4, 6],
      [1, 2],
      [3, 6],
      [0, 4],
    ],
  },
  {
    name: "area of the oil spot",
    letter: "A",
    start: "Oil leaks from a machine.",
    rule: [3, 4, 2],
    unit: "square meters",
    one: "hour",
    input: "hours",
    span: [
      [1, 3],
      [0, 6],
      [1, 5],
      [0, 3],
      [2, 4],
    ],
  },
  {
    name: "temperature of the oven",
    letter: "T",
    start: "A cook turns off an oven.",
    rule: [1, -22, 220],
    unit: "degrees Celsius",
    one: "minute",
    input: "minutes",
    span: [
      [1, 6],
      [5, 10],
      [0, 4],
      [2, 8],
      [3, 5],
    ],
  },
  {
    name: "number of visitors in the park",
    letter: "V",
    start: "A park opens in the morning.",
    rule: [-15, 150, 60],
    unit: "visitors",
    one: "hour",
    input: "hours",
    span: [
      [2, 5],
      [4, 9],
      [1, 3],
      [6, 9],
      [0, 8],
    ],
  },
  {
    name: "distance of the runner from the start",
    letter: "d",
    start: "A runner starts a sprint.",
    rule: [0.5, 4, 0],
    unit: "meters",
    one: "second",
    input: "seconds",
    span: [
      [1, 5],
      [6, 9],
      [2, 6],
      [0, 8],
      [4, 10],
    ],
  },
];
const JUDGEMENTS = [
  "The claim is correct",
  "The claim gives the wrong direction",
  "The claim uses the average rate as the total change",
  "The claim uses the average rate as the exact rate at each moment",
];
/** A claim about an average rate that fits judgement k. */
const claim = (k: number, name: string, rate: number, unit: string, one: string, when: string) => {
  const up = k === 1 ? rate < 0 : rate > 0;
  const verb = up ? "increased" : "decreased";
  const amount = `${Math.abs(rate)} ${unit}`;
  if (k === 2) return `“The ${name} ${verb} by a total of ${amount} ${when}.”`;
  if (k === 3)
    return `“At each moment ${when}, the ${name} ${verb} by exactly ${amount} per ${one}.”`;
  return `“On average, the ${name} ${verb} by ${amount} each ${one} ${when}.”`;
};
const unitField = (unit: string, one: string, input: string): Field =>
  oneOf(
    "Units of the average rate",
    `${unit} per ${one}`,
    `${input} per ${unit.replace(/s( |$)/, "$1")}`,
    unit,
    input,
  );

// ---------- 742: from a table ----------

const tableRules = [
  [1, -5, 14],
  [2, -3, 4],
  [-1, 6, 2],
  [-3, 4, 20],
  [1, 2, -7],
  [-2, 7, 10],
  [3, -8, 1],
  [1, -1, 9],
];
const DATA: { text: string; xs: number[]; ys: number[]; x: string; y: string }[] = [
  {
    text: "The table shows the g-force on a rocket",
    xs: [0, 50, 120, 200],
    ys: [1.3, 1.5, 1.92, 2.5],
    x: "seconds",
    y: "g-force",
  },
  {
    text: "The table shows the population of a town in thousands",
    xs: [0, 4, 10, 15],
    ys: [21.6, 24, 22.2, 19.2],
    x: "years",
    y: "thousands of people",
  },
  {
    text: "The table shows the height of a plant in centimeters",
    xs: [2, 5, 9, 14],
    ys: [3.5, 8, 17, 21],
    x: "days",
    y: "centimeters",
  },
  {
    text: "The table shows the temperature of a drink in degrees Celsius",
    xs: [0, 3, 8, 20],
    ys: [84, 72, 58, 34],
    x: "minutes",
    y: "degrees Celsius",
  },
  {
    text: "The table shows the profit of a shop in thousands of dollars",
    xs: [1, 3, 7, 12],
    ys: [-6, 1, 11, 7],
    x: "months",
    y: "thousands of dollars",
  },
];
const orderedPairs = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
];
const COMPARE = ["The first interval", "The second interval", "The rates are equal"];

const fromTable = rotate(
  (i) => {
    const rule = at(tableRules, i);
    const start = [-2, -3, 0, -1, -4][i % 5];
    const xs = [0, 1, 2, 3, 4, 5, 6].map((k) => start + k);
    const f = (x: number) => valueAt(rule, x);
    const [a, b] = [start + (i % 3), start + [6, 5, 6, 4][i % 4]];
    const name = "fpqg"[i % 4];
    return q(
      `The table gives these values: ${tableText(name, xs, f)}. Find the average rate of change of ${name} from x = ${num(a)} to x = ${num(b)}. ${FRACTION_NOTE}`,
      [
        ["Change in the output", f(b) - f(a)],
        ["Change in the input", b - a],
        ["Average rate of change", (f(b) - f(a)) / (b - a)],
      ],
      "Read only the outputs at the two ends of the interval. Subtract in the same order for the outputs and the inputs.",
    );
  },
  (i) => {
    const d = at(DATA, i);
    const [a, b] = orderedPairs[(i + Math.floor(i / 5) * 2 + 1) % 6];
    const rows = d.xs.map((x, k) => `${x} → ${num(d.ys[k])}`).join(", ");
    return q(
      `${d.text}. Each input is a time in ${d.x}: ${rows}. Find the average rate of change from ${d.xs[a]} to ${d.xs[b]} ${d.x}. ${FRACTION_NOTE}`,
      [
        [`Change in the output (${d.y})`, round(d.ys[b] - d.ys[a], 6)],
        [
          `Average rate of change (${d.y} per ${d.x.slice(0, -1)})`,
          round(d.ys[b] - d.ys[a], 6) / (d.xs[b] - d.xs[a]),
        ],
      ],
      "The inputs do not have equal steps. Find the difference of the two inputs. Do not count the rows.",
    );
  },
  (i) => {
    const third = i % 3 === 2;
    const [a, b, c] = at(tableRules, i * 3 + 1);
    // A cubic term makes the function a polynomial of degree 3.
    const h = third ? 0 : 1;
    const f = (x: number) => h * x ** 3 + a * x * x + b * x + c;
    const xs = [-3, -1, 0, 2, 3, 5];
    const [u, v] = [
      [
        [-3, 0],
        [0, 3],
      ],
      [
        [-1, 2],
        [2, 5],
      ],
      [
        [-3, -1],
        [3, 5],
      ],
      [
        [-1, 0],
        [2, 3],
      ],
      [
        [-3, 2],
        [0, 5],
      ],
    ][i % 5];
    const [[p, r], [s, t]] = i % 2 ? [u, v] : [v, u];
    const [first, second] = [(f(r) - f(p)) / (r - p), (f(t) - f(s)) / (t - s)];
    return q(
      `The table gives these values: ${tableText("g", xs, f)}. The first interval is from x = ${num(p)} to x = ${num(r)}. The second interval is from x = ${num(s)} to x = ${num(t)}. Find the average rate of change of g on each interval. ${FRACTION_NOTE}`,
      [
        ["Average rate on the first interval", first],
        ["Average rate on the second interval", second],
        pick(
          "Which interval has the greater average rate?",
          COMPARE[first > second ? 0 : first < second ? 1 : 2],
          COMPARE,
        ),
      ],
      "For each interval, divide the change in the output by the change in the input. A negative rate is less than a positive rate.",
    );
  },
);

// ---------- 743: from an equation ----------

const equationIntervals = [
  [-1, 2],
  [-4, 4],
  [-2, 3],
  [0, 5],
  [1, 4],
  [-3, 1],
  [2, 6],
  [-5, -1],
];
const equationRules = [
  [-3, 4, 2],
  [2, -3, 4],
  [-1, 2, -1],
  [1, -6, 5],
  [4, 0, -7],
  [-2, 5, 0],
  [3, 1, -8],
  [1, 7, 3],
  [-1, -4, 6],
  [5, -2, 1],
  [-4, 9, 3],
];
const vertexForms = [
  [2, 3, -5],
  [-1, -2, 7],
  [3, 1, 4],
  [-2, 4, 9],
  [1, -5, -6],
  [-3, 2, 0],
  [4, -1, -3],
];

const fromEquation = rotate(
  (i) => {
    const rule = at(equationRules, i);
    const [a, b] = at(equationIntervals, i);
    const f = (x: number) => valueAt(rule, x);
    const n = "hfgp"[i % 4];
    return q(
      `Let ${n}(x) = ${quadratic(rule[0], rule[1], rule[2])}. Find the average rate of change of ${n} on the interval [${num(a)}, ${num(b)}].`,
      [
        [`${n}(${num(a)})`, f(a)],
        [`${n}(${num(b)})`, f(b)],
        ["Average rate of change", (f(b) - f(a)) / (b - a)],
      ],
      "Find the output at each end of the interval. Put a negative input in parentheses. Then divide the changes.",
    );
  },
  (i) => {
    const [a, h, k] = at(vertexForms, i);
    const [s, t] = at(equationIntervals, i * 3 + 2);
    const f = (x: number) => a * (x - h) ** 2 + k;
    return q(
      `Let f(x) = ${sum([a, `(${sum([1, "x"], [-h, ""])})²`], [k, ""])}. Find the average rate of change of f from x = ${num(s)} to x = ${num(t)}.`,
      [
        [`f(${num(s)})`, f(s)],
        [`f(${num(t)})`, f(t)],
        ["Average rate of change", (f(t) - f(s)) / (t - s)],
      ],
      "Substitute each input. Calculate inside the parentheses first. Then square and multiply.",
    );
  },
  (i) => {
    const top = [1, -3, 5, -1, 3, 7, -5][i % 7];
    const b = [2, -1, 4, -3, 0, 6][i % 6];
    const c = [3, 10, -2, 0, 8][i % 5];
    const [s, t] = [
      [0, 3],
      [-2, 1],
      [1, 6],
      [-4, 2],
      [3, 5],
      [-1, 4],
    ][(i * 5) % 6];
    const f = (x: number) => (top * x * x) / 4 + b * x + c;
    return q(
      `Let g(x) = ${quadratic(top / 4, b, c)}. Find the average rate of change of g on the interval [${num(s)}, ${num(t)}]. Give exact values.`,
      [
        [`g(${num(s)})`, f(s)],
        [`g(${num(t)})`, f(t)],
        ["Average rate of change", (f(t) - f(s)) / (t - s)],
      ],
      "Square each input before you multiply by the first coefficient. Then divide the change in output by the change in input.",
    );
  },
  (i) => {
    const rule = at(equationRules, i * 2 + 3);
    const s = [-3, 0, -1, 1, -4, 2][i % 6];
    const [m, t] = [s + 1 + (i % 3), s + 3 + (i % 3) + (i % 2)];
    const f = (x: number) => valueAt(rule, x);
    const slope = (a: number, b: number) => (f(b) - f(a)) / (b - a);
    return q(
      `Let f(x) = ${quadratic(rule[0], rule[1], rule[2])}. Compare the average rate of change of f on [${num(s)}, ${num(m)}] with the average rate on [${num(m)}, ${num(t)}].`,
      [
        [`Average rate on [${num(s)}, ${num(m)}]`, slope(s, m)],
        [`Average rate on [${num(m)}, ${num(t)}]`, slope(m, t)],
        [`Average rate on the complete interval [${num(s)}, ${num(t)}]`, slope(s, t)],
      ],
      "Find the three outputs first. Do not find the mean of the two rates for the complete interval.",
    );
  },
);

// ---------- 751: interpretation of a given or calculated rate ----------

const REPORTS = [
  { name: "annual water use", unit: "million cubic meters", a: 2014, b: 2022, y: [86, 74] },
  {
    name: "number of potato chip buyers",
    unit: "million people",
    a: 2011,
    b: 2016,
    y: [42.8, 55.3],
  },
  { name: "area of a forest", unit: "square kilometers", a: 2005, b: 2021, y: [640, 584] },
  { name: "average rent", unit: "dollars", a: 2016, b: 2024, y: [910, 1270] },
  { name: "number of library cards", unit: "thousand cards", a: 2010, b: 2020, y: [48, 41.5] },
  { name: "population of a town", unit: "hundred people", a: 2008, b: 2023, y: [126, 153] },
  {
    name: "annual sale of printed newspapers",
    unit: "thousand copies",
    a: 2012,
    b: 2017,
    y: [390, 252],
  },
  { name: "height of a tree", unit: "centimeters", a: 2013, b: 2025, y: [180, 588] },
];

const interpretRate = rotate(
  (i) => {
    const d = at(REPORTS, i);
    // A later round uses a shorter time and a different rate.
    const later = Math.floor(i / REPORTS.length);
    const [a, b] = [d.a, d.b - later];
    const rate = round(((d.y[1] - d.y[0]) / (d.b - d.a)) * [1, 0.5, 1.5][later], 6);
    const end = round(d.y[0] + rate * (b - a), 6);
    return q(
      `In ${a}, the ${d.name} was ${d.y[0]} ${d.unit}. In ${b}, it was ${end} ${d.unit}. Find the average rate of change from ${a} to ${b}. Then interpret the sign and the units of your answer.`,
      [
        ["Average rate of change", rate],
        pick(
          "From the first year to the last year, the quantity",
          rate > 0 ? "Increased" : "Decreased",
          ["Increased", "Decreased", "Had no net change"],
        ),
        oneOf(
          "Units of the average rate",
          `${d.unit} per year`,
          `years per ${/^(million|thousand|hundred)/.test(d.unit) ? d.unit : d.unit.replace(/s$/, "")}`,
          d.unit,
          "years",
        ),
      ],
      "Divide the change in the quantity by the number of years. The units also come from this division.",
    );
  },
  (i) => {
    const d = at(REPORTS, i * 3 + 1);
    const k = (i + Math.floor(i / 4)) % 4;
    const years = 3 + ((i * 2) % 5);
    const rate = round(((d.y[1] - d.y[0]) / (d.b - d.a)) * [1, 2, 0.5][i % 3], 6);
    const from = d.a;
    const to = d.a + years;
    return q(
      `From ${from} to ${to}, the average rate of change of the ${d.name} was ${num(rate)} ${d.unit} per year. In ${from}, the value was ${d.y[0]} ${d.unit}. A student makes this claim: ${claim(k, d.name, rate, d.unit, "year", `from ${from} to ${to}`)} Find the total change and the value in ${to}. Then judge the claim.`,
      [
        [`Total change from ${from} to ${to} (${d.unit})`, round(rate * years, 6)],
        [`Value in ${to} (${d.unit})`, round(d.y[0] + rate * years, 6)],
        pick("Judge the claim", JUDGEMENTS[k], JUDGEMENTS),
      ],
      "An average rate tells you the mean change for each year. It does not tell you what occurred at each moment.",
    );
  },
  (i) => {
    const [n1, n2] = at(
      [
        [4, 6],
        [5, 5],
        [2, 8],
        [3, 7],
        [6, 2],
      ],
      i,
    );
    const zero = i % 5 === 1 || i % 7 === 3;
    const r1 = [5, 3, -4, 7, -2, 6, -3, 8][i % 8];
    const change2 = zero ? -r1 * n1 : [-2, 4, 9, -5, 3, -6, -8][i % 7] * n2;
    const total = r1 * n1 + change2;
    const story = at(
      [
        ["water level in a lake", "centimeters", "day"],
        ["number of bees in a hive", "bees", "day"],
        ["price of a share", "cents", "day"],
      ],
      i,
    );
    return q(
      `The ${story[0]} changed at an average rate of ${num(r1)} ${story[1]} per ${story[2]} for the first ${n1} ${story[2]}s. For the next ${n2} ${story[2]}s, the average rate was ${ratio(change2, n2)} ${story[1]} per ${story[2]}. Find the net change and the average rate for all ${n1 + n2} ${story[2]}s. ${FRACTION_NOTE}`,
      [
        [`Net change (${story[1]})`, total],
        [
          `Average rate for all ${n1 + n2} ${story[2]}s (${story[1]} per ${story[2]})`,
          total / (n1 + n2),
        ],
        pick(
          "Compare the value at the end with the value at the start",
          total === 0
            ? "The two values are equal"
            : total > 0
              ? "The end value is greater"
              : "The end value is less",
          ["The end value is greater", "The end value is less", "The two values are equal"],
        ),
      ],
      "Multiply each rate by its number of days to find each change. Then use the net change.",
    );
  },
);

// ---------- 747: find and interpret ----------

const findAndInterpret = rotate(
  (i) => {
    const s = at(STORIES, i);
    const [a, b] = s.span[Math.floor(i / 6) % 5];
    const f = (x: number) => valueAt(s.rule, x);
    const rate = round((f(b) - f(a)) / (b - a), 6);
    const k = (i + Math.floor(i / 4)) % 4;
    const formula =
      s.rule[0] < 0 && s.rule[1] === 0
        ? sum([s.rule[2], ""], [s.rule[0], "t²"])
        : quadratic(s.rule[0], s.rule[1], s.rule[2], "t");
    return q(
      `${s.start} After t ${s.input}, the ${s.name} is ${s.letter}(t) = ${formula} ${s.unit}. Find the average rate of change from t = ${a} to t = ${b}. Then judge this claim: ${claim(k, s.name, rate, s.unit, s.one, `from t = ${a} to t = ${b}`)}`,
      [
        [`${s.letter}(${a})`, f(a)],
        [`${s.letter}(${b})`, f(b)],
        ["Average rate of change", rate],
        unitField(s.unit, s.one, s.input),
        pick("Judge the claim", JUDGEMENTS[k], JUDGEMENTS),
      ],
      "Find the two outputs first. Then divide the change in the output by the change in time. Read each word of the claim.",
    );
  },
  (i) => {
    const s = at(STORIES, i * 5 + 1);
    const times5 = [0, 2, 3, 5, 6];
    // Measured values are near the rule, but they do not follow it exactly.
    const bump = [0, 3, -1, 2, 1].map((b) => b + (i % 4));
    const y = times5.map((t, j) => round(valueAt(s.rule, t) + bump[j], 6));
    const [a, b] = [
      [0, 3],
      [1, 4],
      [0, 4],
      [2, 4],
      [1, 3],
    ][i % 5];
    const rate = (y[b] - y[a]) / (times5[b] - times5[a]);
    return q(
      `${s.start} The table gives the ${s.name} after different times. Each time is in ${s.input}. Each value is in ${s.unit}. Time → value: ${times5.map((t, j) => `${t} → ${num(y[j])}`).join(", ")}. Find the average rate of change from t = ${times5[a]} to t = ${times5[b]}. Then interpret it. ${FRACTION_NOTE}`,
      [
        [`Change in the value (${s.unit})`, round(y[b] - y[a], 6)],
        ["Average rate of change", rate],
        unitField(s.unit, s.one, s.input),
        pick("Meaning of the sign: on average, the value", rate > 0 ? "Increased" : "Decreased", [
          "Increased",
          "Decreased",
          "Did not change",
        ]),
      ],
      "Use only the values at the two ends of the interval. The average rate is the change in value divided by the change in time.",
    );
  },
);

// ---------- 752: domain and range from the graph of a quadratic ----------

/** Options for a domain with the boundary a. */
const domainField = (answer: string, a: number, k: number) =>
  oneOf(
    "Domain",
    answer,
    "All real numbers",
    `x ≥ ${num(a)}`,
    `x ≤ ${num(a)}`,
    `x ${k % 2 ? "≥" : "≤"} ${num(k === a ? k + 1 : k)}`,
  );
const graphVertices = mixed(
  pairs([-4, -3, -2, 2, 3, 4], [-7, -5, -3, -1]).filter(([h, k]) => h !== k),
  5,
);
const curve = (
  h: number,
  k: number,
  a: number,
  left: number,
  right: number,
  description: string,
) => ({
  kind: "curve" as const,
  points: samples(left, right, 60, (x) => k + a * (x - h) ** 2),
  description,
});

const domainRange = rotate(
  (i) => {
    const up = i % 2 === 0;
    const [h, k0] = graphVertices[i];
    const k = up ? k0 : -k0;
    const s = up ? 1 : -1;
    const sign = up ? "≥" : "≤";
    return q(
      "The graph shows a quadratic function. The two arms continue without end. State the domain and the range of the function.",
      [
        domainField("All real numbers", h, k),
        pick("Range: symbol in y ? r", sign, ["≥", "≤", "<", ">"]),
        ["Range: number r", k],
      ],
      "For the domain, look at the x-values that the graph covers. For the range, find the lowest or highest point.",
      curve(
        h,
        k,
        s,
        h - 3,
        h + 3,
        `A parabola that opens ${up ? "up" : "down"} and passes through (${num(h - 2)}, ${num(k + 4 * s)}), (${num(h - 1)}, ${num(k + s)}), (${num(h + 1)}, ${num(k + s)}) and (${num(h + 2)}, ${num(k + 4 * s)}). The two arms continue beyond the window.`,
      ),
    );
  },
  (i) => {
    const s = i % 2 ? 1 : -1;
    const [h, k0] = graphVertices[(i * 7 + 3) % 24];
    const k = s > 0 ? k0 : -k0;
    // The piece goes 1 or 2 units to one side and 3 units to the other side.
    const near = i % 4 === 1 ? 2 : 1;
    const [left, right] = i % 4 < 2 ? [h - 3, h + near] : [h - near, h + 3];
    const far = k + 9 * s;
    return q(
      "The graph shows a part of a parabola. The two endpoints are on the graph. The graph does not continue beyond them. State the domain and the range of this function.",
      [
        ["Smallest x in the domain", left],
        ["Largest x in the domain", right],
        ["Smallest y in the range", Math.min(k, far)],
        ["Largest y in the range", Math.max(k, far)],
      ],
      "Find the x-values from the leftmost point to the rightmost point. For the range, compare the endpoints and the vertex.",
      curve(
        h,
        k,
        s,
        left,
        right,
        `A part of a parabola that opens ${s > 0 ? "up" : "down"}. It turns between its two endpoints. The two endpoints have different heights.`,
      ),
    );
  },
  (i) => {
    const up = i % 2 === 1;
    const s = up ? 1 : -1;
    const h = [5, -6, 1, 8, -3, 0, 12, -9, 4, 7, -2, 10, -5, 3, 6][i];
    const k = [-2, 9, 4, -11, 15, -8, 3, 20, -6, 12, 1, -14, 7, -1, 10][i];
    const right = i % 4 < 2;
    const go = right ? 1 : -1;
    // The graph starts before the vertex or after it.
    const start = [-2, 1, -1, 2, -3][i % 5];
    const a = [1, 2, 3][i % 3];
    const point = (d: number) => [h + go * d, k + s * a * d * d];
    const text = ([x, y]: number[]) => `(${num(x)}, ${num(y)})`;
    const first = point(start);
    const later = start < 0 ? point(-start) : point(start + 1);
    const sign = up ? "≥" : "≤";
    return q(
      `The graph of a quadratic function is a part of the parabola with vertex ${text([h, k])}. The graph starts at the closed endpoint ${text(first)}. Then it goes to the ${right ? "right" : "left"} through ${text(later)} and continues without end. Make a sketch. Then state the domain and the range.`,
      [
        domainField(`x ${right ? "≥" : "≤"} ${num(first[0])}`, first[0], h),
        pick("Range: symbol in y ? r", sign, ["≥", "≤", "<", ">"]),
        ["Range: number r", start < 0 ? k : first[1]],
      ],
      "First decide if the vertex is a point of this graph. Then find the lowest or highest point of the graph.",
    );
  },
  (i) => {
    const s = i % 2 ? -1 : 1;
    const h = [2, -1, 4, 0, -3, 5, 1, -4, 3, 6, -2, 7, -5, 8, -6][i];
    const k = [-3, 8, 1, 12, -5, 6, -10, 3, 2, 15, -1, 9, 4, 20, -7][i];
    const [m, n] = [
      [1, 3],
      [4, 2],
      [2, 5],
      [3, 1],
      [2, 3],
    ][i % 5];
    const y = (d: number) => k + s * d * d;
    const [a, b] = [`(${num(h - m)}, ${num(y(m))})`, `(${num(h + n)}, ${num(y(n))})`];
    return q(
      `The graph of a quadratic function is one part of a parabola with vertex (${num(h)}, ${num(k)}). It starts at the closed endpoint ${a}. It goes through the vertex. It stops at the closed endpoint ${b}. Make a sketch. Then state the domain and the range.`,
      [
        ["Smallest x in the domain", h - m],
        ["Largest x in the domain", h + n],
        ["Smallest y in the range", s > 0 ? k : y(Math.max(m, n))],
        ["Largest y in the range", s > 0 ? y(Math.max(m, n)) : k],
      ],
      "The domain contains the x-values between the endpoints. For the range, compare the heights of all three points.",
    );
  },
);

// ---------- 758: real zeros of a factored polynomial ----------

/** [p, r] for the factor px − r. */
const FACTORS = [
  [3, -2],
  [2, 5],
  [1, -7],
  [4, -3],
  [5, 6],
  [2, -1],
  [3, 8],
  [1, 6],
  [4, 9],
  [5, -4],
  [2, 7],
];
/** Names for a complete list of zeros from least to greatest. */
const ZERO_ORDER: Record<number, string[]> = {
  2: ["Smallest", "Largest"],
  3: ["Smallest", "Middle", "Largest"],
  4: ["Smallest", "Second", "Third", "Largest"],
  5: ["Smallest", "Second", "Third", "Fourth", "Largest"],
};
const WHOLE = [4, -3, 6, -5, 1, -8, 3, 7, -2];

const realZeros = rotate(
  (i) => {
    const [p, r] = at(FACTORS, i);
    const s = at(WHOLE, i);
    const c = [9, 4, 5, 16, 1, 7, 25][i % 7];
    const [m, n] = [
      [2, 1],
      [1, 3],
      [3, 2],
      [1, 2],
    ][i % 4];
    const real = i % 3 === 0;
    const k = [2, 7, 3, 10, 5][((i / 3) % 5) | 0];
    const last = real ? `x² − ${k * k}` : `x² + ${c}`;
    const zeros = [...new Set([r / p, s, ...(i % 2 ? [0] : []), ...(real ? [k, -k] : [])])].sort(
      (a, b) => a - b,
    );
    return q(
      `Find all the different real zeros of f(x) = ${i % 2 ? "x" : ""}${factor(p, r)}${sup(m)}${factor(1, s)}${sup(n)}(${last}). Check each factor. ${FRACTION_NOTE}`,
      [
        [`Number of real zeros of the factor ${last}`, real ? 2 : 0],
        ...zeros.map((z, j): Field => [`${ZERO_ORDER[zeros.length][j]} real zero of f`, z]),
      ],
      "A product is 0 only when one of its factors is 0. Set each factor equal to 0. A real square cannot be negative.",
    );
  },
  (i) => {
    const [p, r] = at(FACTORS, i * 2 + 1);
    const k = [3, 2, 5, 4, 1, 6, 8][i % 7];
    const lead = ["", "−2", "3", "−", "5"][i % 5];
    const m = 1 + (i % 3);
    const [low, mid, high] = [r / p, -k, k].sort((a, b) => a - b);
    return q(
      `Find all the different real zeros of g(x) = ${lead}(x² − ${k * k})${factor(p, r)}${sup(m)}. ${FRACTION_NOTE}`,
      [
        ["Smallest real zero", low],
        ["Middle real zero", mid],
        ["Largest real zero", high],
      ],
      `Set each factor that contains x equal to 0. The factor x² − ${k * k} gives two of the zeros.`,
    );
  },
  (i) => {
    const [p, r] = at(FACTORS, i * 3 + 2);
    const [m, s] = at(FACTORS, i * 3 + 6);
    const zeros = [r / p, s / m].sort((a, b) => a - b);
    const c = [1, 4, -2, 7, -3][i % 5];
    return q(
      `Solve ${sum([c, factor(p, r) + factor(m, s)])} = 0. The left side is a quadratic expression in factored form. Give the two solutions. ${FRACTION_NOTE}`,
      [
        ["Smaller solution", zeros[0]],
        ["Larger solution", zeros[1]],
      ],
      "Use the Zero Product Property. Write one equation for each factor. Then solve the two equations.",
    );
  },
  (i) => {
    const s = at(WHOLE, i + 4);
    const [p, r] = at(FACTORS, i * 5 + 3);
    const e = 1 + (i % 4);
    const m = 1 + ((i * 3) % 5);
    const lead = [-2, 3, 4, -5, 6][i % 5];
    const zeros = [0, s, r / p].sort((a, b) => a - b);
    const [bad, claimText] = [
      [-s, `x = ${num(-s)}`],
      [lead, `x = ${num(lead)}`],
      [s, `x = ${num(s)}`],
    ][i % 3] as [number, string];
    const isZero = zeros.some((z) => Math.abs(z - bad) < 1e-9);
    return q(
      `Find all the different real zeros of p(x) = ${num(lead)}x${sup(e)}${factor(1, s)}${sup(m)}${factor(p, r)}. A student also says that ${claimText} is a zero. Is the student correct? ${FRACTION_NOTE}`,
      [
        ["Smallest real zero", zeros[0]],
        ["Middle real zero", zeros[1]],
        ["Largest real zero", zeros[2]],
        pick(`Is ${claimText} a zero of p?`, isZero ? "Yes" : "No", ["Yes", "No"]),
      ],
      "Set each factor that contains x equal to 0. The exponent does not change the zero. The number in front has no zero.",
    );
  },
);

// ---------- 766: sign charts ----------

type Op = "<" | ">" | "≤" | "≥";
/** [text, value, multiplicity] of a boundary, from left to right. */
type Bound = [string, number, number];
/** The solution of sign · Π(x − r)^m op 0 in interval notation. */
function solve(bounds: Bound[], sign: number, op: Op) {
  const positive = op === ">" || op === "≥";
  const closed = op === "≤" || op === "≥";
  // inside[k] tells if the interval before bound k is part of the solution.
  const inside = bounds.map(() => false).concat(false);
  let s = sign;
  for (let k = bounds.length; k >= 0; k--) {
    inside[k] = s > 0 === positive;
    if (k) s *= (-1) ** bounds[k - 1][2];
  }
  const out: string[] = [];
  let open = inside[0] ? "(−∞" : "";
  bounds.forEach(([text], k) => {
    const [before, after] = [inside[k], inside[k + 1]];
    if (before && after && closed) return;
    if (before) out.push(`${open}, ${text}${closed ? "]" : ")"}`);
    if (after) open = `${closed ? "[" : "("}${text}`;
    if (!before && !after && closed) out.push(`{${text}}`);
  });
  if (inside[bounds.length]) out.push(`${open}, ∞)`);
  return out.join(" ∪ ") || "No solution";
}
const FLIP: Record<Op, Op> = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const STRICT: Record<Op, Op> = { "<": "≤", ">": "≥", "≤": "<", "≥": ">" };
const holds = (v: number, op: Op) =>
  op === "<" ? v < 0 : op === ">" ? v > 0 : op === "≤" ? v <= 0 : v >= 0;
const solutionField = (bounds: Bound[], sign: number, op: Op): Field => {
  const simple = bounds.map(([t, v]): Bound => [t, v, 1]);
  return oneOf(
    "Solution in interval notation",
    solve(bounds, sign, op),
    solve(bounds, sign, FLIP[op]),
    solve(bounds, sign, STRICT[op]),
    solve(bounds, sign, FLIP[STRICT[op]]),
    ...(bounds.some(([, , m]) => m === 2) ? [solve(simple, sign, op)] : []),
  );
};
const countIntegers = (f: (x: number) => number, op: Op, limit: number) =>
  Array.from({ length: 2 * limit + 1 }, (_, k) => k - limit).filter((x) => holds(f(x), op)).length;
const OPS: Op[] = [">", "≤", "<", "≥"];
const SIGN_HINT =
  "Find the zeros of the left side. Put them on a number line. Then test one value in each interval.";
const threeRoots = [
  [-4, -1, 3],
  [-3, 1, 2],
  [-2, 0, 5],
  [-5, 2, 4],
  [-1, 3, 6],
  [-6, -3, 1],
  [0, 2, 6],
  [-5, -2, 2],
  [1, 4, 6],
  [-6, 0, 3],
  [-3, -1, 5],
  [-4, 1, 4],
  [-2, 3, 5],
  [-6, -4, -1],
  [-1, 2, 5],
];

const signCharts = rotate(
  (i) => {
    const roots = threeRoots[i];
    const op = OPS[(i + Math.floor(i / 4)) % 4];
    const sign = i % 3 === 2 ? -1 : 1;
    const order = [roots[(i + 2) % 3], roots[i % 3], roots[(i + 1) % 3]];
    const f = (x: number) => sign * roots.reduce((v, r) => v * (x - r), 1);
    const test = [roots[0] + 1, roots[1] + 1].find((x) => !roots.includes(x)) ?? 0;
    return q(
      `Use a sign chart to solve ${sign < 0 ? "−" : ""}${order.map((r) => factor(1, r)).join("")} ${op} 0.`,
      [
        [`Value of the left side at x = ${num(test)}`, f(test)],
        solutionField(
          roots.map((r): Bound => [num(r), r, 1]),
          sign,
          op,
        ),
        ["Number of integers from −8 to 8 that are solutions", countIntegers(f, op, 8)],
      ],
      SIGN_HINT,
    );
  },
  (i) => {
    const [a, b] = [
      [-2, 5],
      [3, -1],
      [1, 4],
      [-3, -6],
      [4, 0],
      [-1, 3],
      [2, -4],
      [5, 2],
      [-4, 1],
      [6, -2],
      [-5, -2],
      [3, 6],
      [-1, -5],
      [2, 5],
      [4, 1],
    ][i];
    const op = OPS[(i * 3 + 1 + Math.floor(i / 4)) % 4];
    const sign = i % 4 === 3 ? -1 : 1;
    const f = (x: number) => sign * (x - a) ** 2 * (x - b);
    const bounds = (
      [
        [num(a), a, 2],
        [num(b), b, 1],
      ] as Bound[]
    ).sort((p, r) => p[1] - r[1]);
    const test = (a + b) / 2;
    return q(
      `Use a sign chart to solve ${sign < 0 ? "−" : ""}${a === 0 ? "x" : factor(1, a)}²${factor(1, b)} ${op} 0. Look carefully at what occurs at each zero.`,
      [
        [`Value of the left side at x = ${num(test)}`, f(test)],
        solutionField(bounds, sign, op),
        ["Number of integers from −8 to 8 that are solutions", countIntegers(f, op, 8)],
      ],
      `${SIGN_HINT} A squared factor is never negative.`,
    );
  },
  (i) => {
    const [p, r, s] = [
      [1, 2, 3],
      [2, -3, 1],
      [1, -4, 5],
      [3, 2, -2],
      [1, -6, -1],
      [2, 1, 4],
      [1, -2, 6],
      [2, 5, -1],
      [4, -3, 2],
      [1, 1, 7],
      [2, -7, 0],
      [3, -1, 3],
      [1, -5, 3],
      [2, 9, 1],
      [5, -2, 2],
    ][i];
    const op = OPS[(i + Math.floor(i / 4) * 3 + 2) % 4];
    const sign = i % 5 === 3 ? -1 : 1;
    const [a, b, c] = [sign * p, -sign * (p * s + r), sign * r * s];
    const f = (x: number) => a * x * x + b * x + c;
    const bounds = (
      [
        [ratio(r, p), r / p, 1],
        [num(s), s, 1],
      ] as Bound[]
    ).sort((u, v) => u[1] - v[1]);
    return q(
      `Use a sign chart to solve ${quadratic(a, b, c)} ${op} 0. First find the two boundary values. ${FRACTION_NOTE}`,
      [
        ["Smaller boundary value", bounds[0][1]],
        ["Larger boundary value", bounds[1][1]],
        solutionField(bounds, sign, op),
        ["Number of integers from −8 to 8 that are solutions", countIntegers(f, op, 8)],
      ],
      "Set the quadratic expression equal to 0 and factor it. Then test one value in each of the three intervals.",
    );
  },
  (i) => {
    const op = OPS[(i + Math.floor(i / 4) * 2) % 4];
    const difference = i % 2 === 0;
    const [k, r, t] = [
      [3, 1, 0],
      [4, -2, 5],
      [2, 4, 0],
      [1, -5, 2],
      [4, -1, 0],
      [9, 0, 3],
      [5, 2, 0],
      [2, -3, 1],
      [3, -5, 0],
      [5, 1, 6],
      [2, 0, 0],
      [7, -6, -2],
      [4, 6, 0],
      [3, -4, 3],
      [5, -3, 0],
    ][i];
    const sign = i % 6 > 3 ? -1 : 1;
    const f = (x: number) =>
      sign * (difference ? (x * x - k * k) * (x - r) : (x * x + k) * (x - r) * (x - t));
    const roots = (difference ? [-k, k, r] : [r, t]).sort((a, b) => a - b);
    const text = difference
      ? `${factor(1, r)}(x² − ${k * k})`
      : `(x² + ${k})${factor(1, r)}${factor(1, t)}`;
    const test = [0, 1, -1].find((x) => !roots.includes(x)) ?? 0;
    return q(
      `Use a sign chart to solve ${sign < 0 ? "−" : ""}${text} ${op} 0.`,
      [
        ["Number of boundary values on the sign chart", roots.length],
        [`Value of the left side at x = ${num(test)}`, f(test)],
        solutionField(
          roots.map((x): Bound => [num(x), x, 1]),
          sign,
          op,
        ),
        ["Number of integers from −8 to 8 that are solutions", countIntegers(f, op, 8)],
      ],
      `${SIGN_HINT} First decide how many real zeros the factor with x² has.`,
    );
  },
);

const entry = (id: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${id}`,
  make,
});

export const b11: SkillQuestions[] = [
  entry("solve-quadratic-equations-by-factoring", byFactoring),
  entry("solve-quadratic-equations-using-the-square-root-property", bySquareRoots),
  entry("find-the-value-of-c-that-completes-the-square-for-a-trinomia", completeSquare),
  entry("use-the-quadratic-formula-to-solve-equations", byFormula),
  entry("find-compositions-of-functions", composition),
  entry("apply-reciprocal-and-quotient-identities-to-simplify-and-eva", reciprocal),
  entry("simplify-expressions-with-reciprocal-and-quotient-identities", simplifyByIdentity),
  entry("apply-sin-cos-1-and-its-pythagorean-variants", pythagorean),
  entry("use-pythagorean-identities-to-find-missing-trig-values-and-s", missingValues),
  entry("rewrite-expressions-with-the-pythagorean-identities", rewritePythagorean),
  entry("apply-sum-and-difference-identities-for-sine-cosine-and-tang", sumIdentities),
  entry("evaluate-angle-sums-and-differences", angleSums),
  entry("apply-double-angle-identities-for-sine-cosine-all-three-form", doubleAngles),
  entry("calculate-average-rate-of-change-from-a-table", fromTable),
  entry("calculate-average-rate-of-change-from-an-equation", fromEquation),
  entry("find-and-interpret-the-average-rate-of-change", findAndInterpret),
  entry("interpret-average-rate-of-change-in-context", interpretRate),
  entry("state-the-domain-and-range-of-a-quadratic-from-its-graph", domainRange),
  entry("find-real-zeros-of-factored-polynomials", realZeros),
  entry("solve-polynomial-inequalities-using-sign-charts", signCharts),
];
