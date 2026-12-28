import { q, choice, round, samples, graphInputs, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

/** Print a number with a true minus sign. */
const n = (x: number) => String(x).replace("-", "−");
/** Print an exponent. The exponent 1 is not shown. */
const sup = (e: number) => (e === 1 ? "" : [...String(e)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join(""));
/** Join signed terms. Omit zero terms and a coefficient of 1. */
function sum(terms: [number, string][]) {
  return terms
    .filter(([c]) => c !== 0)
    .map(([c, m], i) => {
      const size = Math.abs(c) === 1 && m ? "" : Math.abs(c);
      return (i ? (c < 0 ? " − " : " + ") : c < 0 ? "−" : "") + size + m;
    })
    .join("");
}
/** Print coefficients in descending powers. */
const poly = (cs: number[], v = "x") =>
  sum(
    cs.map((c, i): [number, string] => {
      const e = cs.length - 1 - i;
      return [c, e ? v + sup(e) : ""];
    }),
  );
/** Print an exponent expression ax + c with a positive term first. */
const linear = (a: number, c: number) =>
  a < 0 && c > 0
    ? sum([
        [c, ""],
        [a, "x"],
      ])
    : poly([a, c]);
/** Print (b^p)^(ax + c). A negative p gives a unit fraction as the base. */
function power(b: number, [p, a, c]: number[]) {
  if (a === 0) return p * c < 0 ? `1/${b ** (-p * c)}` : `${b ** (p * c)}`;
  const base = p < 0 ? `(1/${b ** -p})` : `${b ** p}`;
  return base + (a === 1 && c === 0 ? "^x" : `^(${linear(a, c)})`);
}
const multiply = (a: number[], b: number[]) => {
  const out: number[] = Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
};
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((o) => o !== correct));
const COUNT = ["None", "One", "Two"];
const TERMS = ["Monomial", "Binomial", "Trinomial", "Polynomial with four or more terms"];
const PATTERNS = [
  "Square of a sum",
  "Square of a difference",
  "Product of a sum and a difference",
  "No special pattern",
];
const ENDS = [
  "y → ∞ on both ends",
  "y → −∞ on both ends",
  "y → −∞ on the left end and y → ∞ on the right end",
  "y → ∞ on the left end and y → −∞ on the right end",
];

export const set06: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.source-objective-1-2",
    make: (form) => {
      const [b, left, right] = (
        [
          [2, [2, 1, 3], [3, 1, 1]],
          [3, [2, 2, -1], [3, 1, -2]],
          [5, [2, 1, 2], [-3, 0, 1]],
          [2, [1, 7, 0], [4, 1, 3]],
          [3, [-2, 1, -4], [3, 1, 1]],
          [2, [5, 1, -1], [2, 1, 5]],
          [7, [2, 1, 1], [-1, 1, 8]],
          [2, [3, 2, -1], [-2, 1, -2]],
          [5, [3, 1, -3], [2, 2, -1]],
          [2, [4, 1, 1], [6, 0, 1]],
          [3, [4, 1, -2], [3, 2, -8]],
          [10, [2, 1, 1], [3, 1, -3]],
        ] as [number, number[], number[]][]
      )[form];
      const [p, a, c] = left,
        [r, d, e] = right;
      return q(
        `Solve ${power(b, left)} = ${power(b, right)}. First write both sides as powers of the same base. Use the smallest whole number that is possible for the base.`,
        [
          ["Common base", b],
          ["New exponent on the left side, coefficient of x", p * a],
          ["New exponent on the left side, constant term", p * c],
          ["x", (r * e - p * c) / (p * a - r * d)],
        ],
        "Write each number as a power of the same base. A fraction such as 1/8 is a power with a negative exponent. Multiply the exponents. Then set the two exponents equal.",
      );
    },
  },
  {
    id: "math.us-hs.skill.source-objective-2-2",
    make: (form) => {
      const [b, one, two, op, three] = (
        [
          [2, [3, 1, -4], [2, 1, 1], "·", [1, 3, 0]],
          [3, [4, 3, 1], [3, 1, 0], "÷", [2, 1, -2]],
          [5, [-2, 1, 3], [3, 1, -1], "·", [1, 1, 2]],
          [2, [4, -1, 3], [5, 1, 1], "÷", [3, 1, -1]],
          [3, [-3, 2, -1], [2, 2, 0], "·", [-1, 1, 4]],
          [7, [2, 2, 3], [3, 1, 0], "÷", [2, 1, 5]],
          [2, [6, 1, -2], [-1, 1, -3], "·", [2, 1, 5]],
          [10, [3, 2, -3], [2, 1, 4], "÷", [1, 5, 0]],
          [5, [4, -2, 1], [2, 3, -2], "·", [3, -1, 2]],
          [3, [5, 1, 2], [4, 1, -1], "÷", [3, 2, 0]],
          [2, [-5, 1, -1], [3, 2, 1], "÷", [-2, 1, 0]],
          [6, [3, 1, -5], [2, 1, 3], "·", [-1, 4, -1]],
        ] as [number, number[], number[], string, number[]][]
      )[form];
      const s = op === "·" ? 1 : -1;
      return q(
        `Write each expression as one power of ${b}. Expression A is ${power(b, one)}. Expression B is ${power(b, two)} ${op} ${power(b, three)}. Write each exponent in the form mx + k.`,
        [
          ["Expression A, m", one[0] * one[1]],
          ["Expression A, k", one[0] * one[2]],
          ["Expression B, m", two[0] * two[1] + s * three[0] * three[1]],
          ["Expression B, k", two[0] * two[2] + s * three[0] * three[2]],
        ],
        `Write each base as a power of ${b}. Multiply exponents for a power of a power. Then use the rule for a product or a quotient of powers.`,
      );
    },
  },
  {
    id: "math.us-hs.skill.add-and-subtract-polynomials-by-combining-like-terms",
    make: (form) => {
      const [v, text, parts] = (
        [
          [
            "x",
            "Simplify (P) − (Q).",
            [
              [1, 5, 0, -2, 7],
              [-1, 1, 4, 0, -6],
            ],
          ],
          [
            "y",
            "Simplify (P) + (Q).",
            [
              [1, 2, 6, -1, 0],
              [1, -5, -6, 8, -3],
            ],
          ],
          [
            "x",
            "Simplify (P) − (Q).",
            [
              [1, -1, 0, 9, -4],
              [-1, 2, -3, 9, 1],
            ],
          ],
          [
            "a",
            "You add a polynomial to P. The sum is Q. Find the polynomial that you added.",
            [
              [-1, 1, -5, 0, 2],
              [1, 4, 1, -7, 0],
            ],
          ],
          [
            "n",
            "Simplify (P) + (Q) − (R).",
            [
              [1, 1, -2, 0, 0],
              [1, 0, 3, 5, -8],
              [-1, 1, 0, -1, 2],
            ],
          ],
          [
            "x",
            "The sides of a triangle are P, Q and R centimeters long. Find the perimeter in centimeters.",
            [
              [1, 0, 2, 3, 0],
              [1, 1, 0, 0, 4],
              [1, 1, -1, 5, -1],
            ],
          ],
          [
            "t",
            "Subtract P from Q.",
            [
              [-1, 6, -1, 0, 4],
              [1, 2, 5, -3, -1],
            ],
          ],
          [
            "m",
            "Simplify (8 − 3m² + m³) − (m − 7m² + 2).",
            [
              [1, 1, -3, 0, 8],
              [-1, 0, -7, 1, 2],
            ],
          ],
          [
            "c",
            "Simplify (P) + (Q).",
            [
              [1, -4, 1, -9, 5],
              [1, 10, 2, 3, -12],
            ],
          ],
          [
            "x",
            "Simplify (P) − (Q).",
            [
              [1, 0, 7, -1, -3],
              [-1, -2, 7, -5, 6],
            ],
          ],
          [
            "k",
            "Simplify (P) − (Q).",
            [
              [1, 3, 0, 1, 0],
              [-1, 1, -4, 6, -1],
            ],
          ],
          [
            "w",
            "You subtract a polynomial from P. The result is Q. Find the polynomial that you subtracted.",
            [
              [1, 9, -2, 1, 3],
              [-1, 4, 5, 0, 10],
            ],
          ],
        ] as [string, string, number[][]][]
      )[form];
      const prompt = text.replace(/\b[PQR]\b/g, (name) =>
        poly(parts["PQR".indexOf(name)].slice(1), v),
      );
      const total = [1, 2, 3, 4].map((i) => parts.reduce((s, part) => s + part[0] * part[i], 0));
      return q(
        `${prompt} Give each coefficient of the answer. Enter 0 for a term that is not there.`,
        [
          [`Coefficient of ${v}³`, total[0]],
          [`Coefficient of ${v}²`, total[1]],
          [`Coefficient of ${v}`, total[2]],
          ["Constant term", total[3]],
        ],
        "Write the problem with each polynomial in parentheses. A minus sign changes the sign of each term in the parentheses that follow it. Then combine terms with the same power.",
      );
    },
  },
  {
    id: "math.us-hs.skill.classify-polynomials-by-degree-number-of-terms-and-write-in",
    make: (form) => {
      type Item = [text: string, degree: number, type: number, extra: Field[]];
      const lead = (first: number, second?: number): Field[] => [
        ["Leading coefficient", first],
        ...(second === undefined
          ? []
          : [["Coefficient of the second term in standard form", second] as Field]),
      ];
      const [text, degree, type, extra] = (
        [
          ["5x − 2x³ + 7", 3, 2, lead(-2, 5)],
          ["4y² − y⁵", 5, 1, lead(-1, 4)],
          ["6 − a² + 3a⁴ − 8a", 4, 3, lead(3, -1)],
          ["3x²y³ − 7xy + 2x⁴", 5, 2, [["Degree of the term −7xy", 2]]],
          ["3n² + 5n − 3n² + 9n³", 3, 1, lead(9, 5)],
          ["9 − 12t", 1, 1, lead(-12, 9)],
          ["−8a³b²c", 6, 0, [["Coefficient", -8]]],
          ["m³ − 10 + 2m⁶ − m", 6, 3, lead(2, 1)],
          ["7 + x² − 4x", 2, 2, lead(1, -4)],
          ["2k⁴ + 6k + 3k⁴ − 6k", 4, 0, lead(5)],
          ["5pq⁴ − p²q²", 5, 1, [["Degree of the term −p²q²", 4]]],
          ["1 − 6c³ − c² + 4c", 3, 3, lead(-6, -1)],
        ] as Item[]
      )[form];
      const several = [3, 6, 10].includes(form);
      return q(
        `${several ? "Classify" : "Combine like terms if there are any. Then write the polynomial in standard form and classify it. The polynomial is"} ${text}.`,
        [["Degree of the polynomial", degree], pick("Name", TERMS, TERMS[type]), ...extra],
        several
          ? "Add the exponents of the variables in each term. The greatest sum gives the degree of the polynomial."
          : "Put the term with the greatest exponent first. Then go down in order of the exponents.",
      );
    },
  },
  {
    id: "math.us-hs.skill.multiply-a-polynomial-by-a-monomial",
    make: (form) => {
      const [text, v, product] = (
        [
          ["Expand −4x²(3x³ − 2x + 5).", "x", [-12, 5, 8, 3, -20]],
          ["Expand 5y(2y² + y − 7).", "y", [10, 3, 5, 2, -35]],
          ["Expand −2a³(4a² − 6a + 1) + 3a⁴. Combine like terms.", "a", [-8, 5, 15, 4, -2]],
          ["Expand 3n²(n⁴ − 5n² − 2).", "n", [3, 6, -15, 4, -6]],
          ["Expand −x(7x³ − x² + 9x).", "x", [-7, 4, 1, 3, -9]],
          ["Expand 6t³(2 − t + 3t²).", "t", [18, 5, -6, 4, 12]],
          ["Expand −3m(m² − 4m + 6) + 5m². Combine like terms.", "m", [-3, 3, 17, 2, -18]],
          ["Expand ½x²(8x² − 6x + 10).", "x", [4, 4, -3, 3, 5]],
          ["Expand −7p⁴(p² + 2p − 3).", "p", [-7, 6, -14, 5, 21]],
          ["Expand 2c²(5c³ − 4c − 9) − 6c⁵. Combine like terms.", "c", [4, 5, -8, 3, -18]],
          [
            "A rectangle is 9w meters wide and 4w² − 3w + 6 meters long. Expand 9w(4w² − 3w + 6) to find its area in square meters.",
            "w",
            [36, 3, -27, 2, 54],
          ],
          ["Expand −8b²(b − 2b³ − 5).", "b", [16, 5, -8, 3, 40]],
        ] as [string, string, number[]][]
      )[form];
      return q(
        `${text} Write the answer in descending powers of ${v}. It has three terms.`,
        [
          ["First term, coefficient", product[0]],
          ["First term, exponent", product[1]],
          ["Second term, coefficient", product[2]],
          ["Second term, exponent", product[3]],
          ["Third term, coefficient", product[4]],
        ],
        "Multiply the monomial by each term in the parentheses. Multiply the coefficients and add the exponents.",
      );
    },
  },
  {
    id: "math.us-hs.skill.multiply-polynomials-using-the-distributive-property-and-foi",
    make: (form) => {
      const [v, factors, text] = (
        [
          [
            "x",
            [
              [3, -4],
              [1, 2, -5],
            ],
          ],
          [
            "x",
            [
              [1, 6],
              [2, -9],
            ],
          ],
          [
            "y",
            [
              [5, -1],
              [3, -8],
            ],
          ],
          [
            "a",
            [
              [2, 3],
              [1, -4, 1],
            ],
          ],
          [
            "x",
            [
              [1, -1, 2],
              [1, 3, -4],
            ],
          ],
          [
            "n",
            [
              [-1, 4],
              [1, 4, 16],
            ],
            "Expand (4 − n)(n² + 4n + 16).",
          ],
          [
            "w",
            [
              [3, 2],
              [5, -4],
            ],
            "A rectangle is 3w + 2 feet long and 5w − 4 feet wide. Expand (3w + 2)(5w − 4) to find its area in square feet.",
          ],
          [
            "x",
            [
              [-2, 7],
              [1, -1, -3],
            ],
            "Expand (7 − 2x)(x² − x − 3).",
          ],
          [
            "m",
            [
              [6, -5],
              [2, 7],
            ],
          ],
          [
            "x",
            [
              [1, 0, 5],
              [3, -2],
            ],
          ],
          [
            "t",
            [
              [3, -1, 4],
              [1, -6],
            ],
          ],
          [
            "x",
            [
              [1, -1],
              [1, 4],
              [1, -3],
            ],
          ],
        ] as [string, number[][], string?][]
      )[form];
      const product = factors.reduce(multiply);
      return q(
        `${text ?? `Expand ${factors.map((f) => `(${poly(f, v)})`).join("")}.`} Combine like terms and give each coefficient. Enter 0 for a term that is not there.`,
        product.map((c, i): Field => {
          const e = product.length - 1 - i;
          return [e ? `Coefficient of ${v}${sup(e)}` : "Constant term", c];
        }),
        "Multiply each term of one factor by each term of the other factor. Then combine the terms with the same power.",
      );
    },
  },
  {
    id: "math.us-hs.skill.recognize-and-apply-special-product-patterns-ab-ab-abab",
    make: (form) => {
      const [text, pattern, terms, values] = (
        [
          ["(3x + 4)²", 0, ["x²", "x", ""], [9, 24, 16]],
          ["(5x − 2)(5x + 2)", 2, ["x²", "x", ""], [25, 0, -4]],
          ["(7 − 2x)²", 1, ["x²", "x", ""], [4, -28, 49]],
          ["(2x + 5)(5x − 2)", 3, ["x²", "x", ""], [10, 21, -10]],
          ["(6a + b)(6a − b)", 2, ["a²", "ab", "b²"], [36, 0, -1]],
          ["(x + 9)(x + 9)", 0, ["x²", "x", ""], [1, 18, 81]],
          ["(4x − 3y)²", 1, ["x²", "xy", "y²"], [16, -24, 9]],
          ["(3 − 8x)(3 + 8x)", 2, ["x²", "x", ""], [-64, 0, 9]],
          ["(x − 11)²", 1, ["x²", "x", ""], [1, -22, 121]],
          ["(10 + 3n)²", 0, ["n²", "n", ""], [9, 60, 100]],
          ["(x² + 6)(x² − 6)", 2, ["x⁴", "x²", ""], [1, 0, -36]],
          ["", 0, [], []],
        ] as [string, number, string[], number[]][]
      )[form];
      const name = pick("Pattern of the product", PATTERNS, PATTERNS[pattern]);
      if (!text)
        return q(
          "The equation (4x + k)² = 16x² + 56x + m is true for all x. Name the pattern of the product on the left side. Then find k and m.",
          [name, ["k", 7], ["m", 49]],
          "Expand the left side with the letter k. Compare the x terms first.",
        );
      return q(
        `Name the pattern of the product ${text}. Then expand it and give each coefficient. Enter 0 for a term that is not there.`,
        [
          name,
          ...terms.map((t, i): Field => [t ? `Coefficient of ${t}` : "Constant term", values[i]]),
        ],
        "Compare the first terms of the two factors. Then compare the second terms and their signs.",
      );
    },
  },
  {
    id: "math.us-hs.skill.factor-by-reversing-distribution",
    make: (form) => {
      const [vars, [k, a, b], inside] = (
        [
          ["xy", [5, 2, 1], "2,2,0 -3,1,1 4,0,2"],
          ["pq", [7, 1, 2], "3,2,1 5,1,0 -1,0,0"],
          ["ab", [4, 3, 0], "2,2,1 -5,1,0 3,0,1"],
          ["mn", [9, 2, 2], "1,3,0 -2,0,1 4,1,1"],
          ["xy", [6, 1, 1], "2,3,0 7,0,2 1,0,0"],
          ["cd", [8, 0, 2], "3,1,0 -2,2,1 5,0,3"],
          ["rs", [15, 4, 1], "1,0,2 -3,1,0 2,2,1"],
          ["xy", [3, 2, 3], "4,1,1 -6,0,2 5,2,0"],
          ["ab", [12, 1, 4], "2,2,0 3,1,1 -1,0,0"],
          ["pq", [2, 5, 2], "7,0,0 -11,1,1 4,0,2"],
          ["mn", [10, 3, 3], "1,2,0 -4,1,1 3,0,2"],
          ["xy", [14, 2, 0], "2,1,1 3,0,3 -5,2,0"],
        ] as [string, number[], string][]
      )[form];
      const [u, v] = vars;
      const rows = inside.split(" ").map((row) => row.split(",").map(Number));
      const mono = (i: number, j: number) => (i ? u + sup(i) : "") + (j ? v + sup(j) : "");
      const expanded = sum(rows.map(([c, i, j]) => [k * c, mono(a + i, b + j)]));
      return q(
        `Factor ${expanded}. Take out the greatest common monomial with a positive coefficient. Keep the terms in the parentheses in the same order. Enter exponent 0 if a variable is not in the common monomial.`,
        [
          ["Common monomial, coefficient", k],
          [`Common monomial, exponent of ${u}`, a],
          [`Common monomial, exponent of ${v}`, b],
          ["In the parentheses, coefficient of the second term", rows[1][0]],
          ["In the parentheses, coefficient of the third term", rows[2][0]],
        ],
        "Find the greatest number that divides all the coefficients. For each variable, use the smallest exponent. Then divide each term by the common monomial.",
      );
    },
  },
  {
    id: "math.us-hs.skill.factor-polynomials-using-gcf-grouping-trinomials-and-differe",
    make: (form) => {
      const [text, shape, values] = (
        [
          ["3xy − 12x + 2y − 8", "(Ax + B)(y + C)", { A: 3, B: 2, C: -4 }],
          ["4x² − 4x − 48", "K(x + A)(x + B), with A < B", { K: 4, A: -4, B: 3 }],
          ["2x³ − 3x² + 8x − 12", "(Ax + B)(x² + C)", { A: 2, B: -3, C: 4 }],
          ["5xy + 20x − y − 4", "(Ax + B)(y + C)", { A: 5, B: -1, C: 4 }],
          ["6x² − 54", "K(x − A)(x + A), with A > 0", { K: 6, A: 3 }],
          ["3x² + 27x + 42", "K(x + A)(x + B), with A < B", { K: 3, A: 2, B: 7 }],
          ["8ab − 6a + 4b − 3", "(Ma + N)(Rb + S), with M > 0", { M: 2, N: 1, R: 4, S: -3 }],
          ["50x³ − 8x", "Kx(Ax − B)(Ax + B), with A > 0 and B > 0", { K: 2, A: 5, B: 2 }],
          ["7xy − 14x − 3y + 6", "(Ax + B)(y + C)", { A: 7, B: -3, C: -2 }],
          ["2x³ − 10x² − 28x", "Kx(x + A)(x + B), with A < B", { K: 2, A: -7, B: 2 }],
          ["5x³ + 2x² − 15x − 6", "(Ax + B)(x² + C)", { A: 5, B: 2, C: -3 }],
          ["10mn − 4m + 15n − 6", "(Am + B)(Cn + D), with A > 0", { A: 2, B: 3, C: 5, D: -2 }],
        ] as [string, string, Record<string, number>][]
      )[form];
      return q(
        `Factor ${text} completely over the integers. Write the result as ${shape}.`,
        Object.entries(values),
        "Look for a factor common to all the terms first. Then count the terms. Four terms suggest two groups. Check for a trinomial or a difference of squares.",
      );
    },
  },
  {
    id: "math.us-hs.skill.factor-quadratic-trinomials-by-grouping",
    make: (form) => {
      const [p, a, r, b] = [
        [2, 3, 3, -1],
        [1, -4, 3, -2],
        [2, 1, 5, 3],
        [1, 3, 4, -7],
        [3, -2, 4, -5],
        [1, 5, 6, 1],
        [2, -7, 3, 4],
        [1, -6, 5, 3],
        [3, 4, 5, -2],
        [2, -3, 7, -1],
        [1, 2, 8, -5],
        [2, 5, 9, 2],
      ][form];
      return q(
        `Factor ${poly(multiply([p, a], [r, b]))} by grouping. First replace the middle term with two terms, mx + nx, that let you group. Use m < n. Then write the result as (Px + Q)(Rx + S), with 0 < P < R.`,
        [
          ["m", Math.min(p * b, a * r)],
          ["P", p],
          ["Q", a],
          ["R", r],
          ["S", b],
        ],
        "Multiply the leading coefficient by the constant term. Find two numbers with that product. Their sum must be the middle coefficient.",
      );
    },
  },
  {
    id: "math.us-hs.skill.factor-quadratic-trinomials-over-the-integers",
    make: (form) => {
      // The first trinomial has no integer factorization. The last row is (x + m)(ax + n).
      const [prime, one, two, [m, a, k]] = [
        [
          [1, 5, 8],
          [1, 9, 8],
          [1, 2, -8],
          [-7, 1, 3],
        ],
        [
          [1, 1, -10],
          [1, 3, -10],
          [1, -7, 10],
          [5, 2, -3],
        ],
        [
          [1, -6, -12],
          [1, -4, -12],
          [1, -8, 12],
          [-9, 1, -4],
        ],
        [
          [2, 3, 4],
          [2, 9, 4],
          [2, 7, -4],
          [-2, 3, 4],
        ],
        [
          [1, 4, -18],
          [1, 7, -18],
          [1, -11, 18],
          [-5, 1, 12],
        ],
        [
          [3, -5, -4],
          [3, -4, -4],
          [3, -8, 4],
          [-3, 5, -2],
        ],
        [
          [1, 7, 14],
          [1, 9, 14],
          [1, -5, -14],
          [3, 1, 14],
        ],
        [
          [5, 4, -3],
          [5, 2, -3],
          [5, -8, 3],
          [-7, 2, 1],
        ],
        [
          [1, -9, 16],
          [1, -10, 16],
          [1, 6, -16],
          [-11, 1, 4],
        ],
        [
          [2, -1, 5],
          [2, -11, 5],
          [2, 9, -5],
          [2, 7, -3],
        ],
        [
          [1, -8, -24],
          [1, -10, -24],
          [1, 11, 24],
          [-10, 1, -3],
        ],
        [
          [3, 6, 2],
          [3, 7, 2],
          [3, -5, -2],
          [6, 3, -5],
        ],
      ][form];
      const list = [one, two];
      list.splice(form % 3, 0, prime);
      const shown = list.map((t) => poly(t));
      const shape = a === 1 ? "(x + m)(x + n), with m < n" : `(x + m)(${a}x + n)`;
      return q(
        `Part 1. Factor ${poly(multiply([1, m], [a, k]))} over the integers. Write the result as ${shape}. Part 2. Only one of these trinomials cannot be factored over the integers. Find it. The trinomials are ${shown[0]}, ${shown[1]} and ${shown[2]}.`,
        [
          ["m", m],
          ["n", k],
          choice("Trinomial that cannot be factored", poly(prime), poly(one), poly(two)),
        ],
        "List the integer pairs with the necessary product. Then check the sum of each pair. Use the signs to make the list shorter.",
      );
    },
  },
  {
    id: "math.us-hs.skill.source-objective-1-3",
    make: (form) => {
      const [text, shape, values] = (
        [
          ["3x³ + x² − 75x − 25", "(Ax + B)(x − C)(x + C), with C > 0", { A: 3, B: 1, C: 5 }],
          [
            "16x⁴ − 81",
            "(Ax − B)(Ax + B)(Cx² + D), with A > 0 and B > 0",
            { A: 2, B: 3, C: 4, D: 9 },
          ],
          ["18x³ − 50x", "Kx(Ax − B)(Ax + B), with A > 0 and B > 0", { K: 2, A: 3, B: 5 }],
          ["2x³ − 5x² − 98x + 245", "(Ax + B)(x − C)(x + C), with C > 0", { A: 2, B: -5, C: 7 }],
          ["2x⁴ − 512", "K(x − A)(x + A)(x² + B), with A > 0", { K: 2, A: 4, B: 16 }],
          ["75x² − 147", "K(Ax − B)(Ax + B), with A > 0 and B > 0", { K: 3, A: 5, B: 7 }],
          [
            "4x³ + 12x² − 9x − 27",
            "(x + A)(Bx − C)(Bx + C), with B > 0 and C > 0",
            { A: 3, B: 2, C: 3 },
          ],
          [
            "81x⁴ − 1",
            "(Ax − B)(Ax + B)(Cx² + D), with A > 0 and B > 0",
            { A: 3, B: 1, C: 9, D: 1 },
          ],
          ["5x³ − 15x² − 20x + 60", "K(x + A)(x − B)(x + B), with B > 0", { K: 5, A: -3, B: 2 }],
          ["x⁴ − 16y⁴", "(x − Ay)(x + Ay)(x² + By²), with A > 0", { A: 2, B: 4 }],
          ["7x³ − 2x² − 252x + 72", "(Ax + B)(x − C)(x + C), with C > 0", { A: 7, B: -2, C: 6 }],
          ["5x⁵ − 3125x", "Kx(x − A)(x + A)(x² + B), with A > 0", { K: 5, A: 5, B: 25 }],
        ] as [string, string, Record<string, number>][]
      )[form];
      return q(
        `Factor ${text} completely over the integers. Write the result as ${shape}.`,
        Object.entries(values),
        "Take out a common factor or group the terms first. Then look for a difference of two squares. Look again at each new factor.",
      );
    },
  },
  {
    id: "math.us-hs.skill.source-objective-2-3",
    make: (form) => {
      // A perfect square (ax + b)², a wrong middle term (p, r, middle) and a negative last term.
      const [a, b, p, r, middle, s, t] = [
        [3, -5, 2, 3, 20, 5, 2],
        [4, 3, 5, 2, 10, 3, -7],
        [1, -9, 3, 4, -12, 2, 5],
        [5, -4, 1, 8, 8, 4, -1],
        [2, 11, 4, 5, -20, 1, -7],
        [7, -2, 3, 1, -10, 2, 9],
        [6, 5, 2, 7, 14, 5, -3],
        [8, -1, 5, 3, 34, 1, 6],
        [3, 10, 6, 7, -42, 4, 5],
        [10, -3, 4, 9, -36, 3, 8],
        [9, 2, 1, 9, 9, 7, -1],
        [5, -6, 7, 3, 21, 2, -3],
      ][form];
      const good = poly([a * a, 2 * a * b, b * b]),
        wrong = poly([p * p, middle, r * r]),
        minus = poly([s * s, 2 * s * t, -t * t]);
      const shown = [wrong, minus];
      shown.splice((form + 1) % 3, 0, good);
      return q(
        `Only one of these is a perfect square trinomial: ${shown[0]}, ${shown[1]} and ${shown[2]}. Find it and write it as (Ax + B)², with A > 0. Then look at ${wrong}. Change only its middle coefficient to make a perfect square trinomial.`,
        [
          choice("Perfect square trinomial", good, wrong, minus),
          ["A", a],
          ["B", b],
          [`Positive middle coefficient that makes ${wrong} a perfect square`, 2 * p * r],
        ],
        "Take the square roots of the first term and the last term. Compare the middle term with twice the product of these roots.",
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-quadratic-functions-using-key-features-or-a-table-of-v",
    make: (form) => {
      const [text, a, b, c, xs] = (
        [
          ["x² − 4x + 1", 1, -4, 1, [0, 1, 5]],
          ["−x² + 2x + 3", -1, 2, 3, [-1, 0, 4]],
          ["2x² + 4x − 5", 2, 4, -5, [-3, 0, 1]],
          ["x² − 3x − 4", 1, -3, -4, [-1, 1, 3]],
          ["−2x² − 8x − 3", -2, -8, -3, [-4, -3, 0]],
          ["½x² + 2x − 1", 0.5, 2, -1, [-6, 0, 2]],
          ["−3x² + 12x − 7", -3, 12, -7, [0, 1, 4]],
          ["−½x² + 3x", -0.5, 3, 0, [0, 2, 8]],
          ["3x² + 6x + 4", 3, 6, 4, [-3, -2, 1]],
          ["−x² + 5x − 2", -1, 5, -2, [0, 2, 4]],
          ["x² − 9", 1, 0, -9, [-4, 1, 3]],
          ["2x² − 12x + 13", 2, -12, 13, [1, 2, 5]],
        ] as [string, number, number, number, number[]][]
      )[form];
      const ys = xs.map((x) => a * x * x + b * x + c);
      return q(
        `Prepare the graph of y = ${text}. Complete the table for x = ${n(xs[0])}, x = ${n(xs[1])} and x = ${n(xs[2])}. The grid shows each point that you enter. Then find the axis of symmetry and the vertex.`,
        [
          ...xs.map((x, i): Field => [`y when x = ${n(x)}`, ys[i]]),
          ["Axis of symmetry, x =", 0 - b / (2 * a)],
          ["y-coordinate of the vertex", (4 * a * c - b * b) / (4 * a)],
        ],
        "Substitute each x value. Use x = −b/(2a) for the axis. Then substitute that value to find the vertex.",
        graphInputs(xs, ys, "A grid for the points of your table."),
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-the-axis-of-symmetry-vertex-and-end-behavior-of-a-q",
    make: (form) => {
      const [a, h, k, width, step] = [
        [1, 2, -4, 3, 2],
        [-1, -1, 5, 3, -3],
        [2, 3, 1, 2, -2],
        [-2, 1, 3, 2, 1],
        [0.5, -2, -3, 4, 4],
        [-0.5, 4, 2, 4, -2],
        [1, -3, 0, 3, -1],
        [-1, 0, -1, 2, 2],
        [2, -4, -6, 2, 1],
        [-0.5, -1, 6, 4, -4],
        [0.5, 5, 2, 4, 2],
        [-2, -5, 8, 2, -2],
      ][form];
      const f = (x: number) => a * (x - h) ** 2 + k;
      const near = Math.abs(a) === 0.5 ? [-4, -2, 0, 2] : [-2, -1, 0, 1];
      const chart: Chart = {
        kind: "curve",
        points: samples(h - width, h + width, 60, f),
        description: `A parabola through ${near.map((d) => `(${n(h + d)}, ${n(f(h + d))})`).join(", ")}.`,
      };
      return q(
        `Use the graph of the parabola. Both arms continue beyond the window. The point (${n(h + step)}, ${n(f(h + step))}) is on the graph.`,
        [
          ["Axis of symmetry, x =", h],
          ["y-coordinate of the vertex", k],
          ["x-coordinate of the other point at the same height as the given point", h - step],
          pick("y as x goes far to the left and far to the right", ENDS, ENDS[a > 0 ? 0 : 1]),
        ],
        "Find the point where the curve turns. The axis of symmetry is the vertical line through that point.",
        chart,
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-quadratic-equations-by-factoring",
    make: (form) => {
      const [text, low, high] = (
        [
          ["x² + 2x = 35", -7, 5],
          ["2x² = 11x − 12", 3 / 2, 4],
          ["x² = 9x", 0, 9],
          ["x² + 36 = 12x", 6, 6],
          ["3x² + 10x = 8", -4, 2 / 3],
          ["w(w + 5) = 84", -12, 7],
          ["4x² = 25", -5 / 2, 5 / 2],
          ["x² + 11x + 24 = 0", -8, -3],
          ["5x² − 10x = 40", -2, 4],
          ["(x − 3)(x + 2) = 14", -4, 5],
          ["6x² + x = 2", -2 / 3, 1 / 2],
          ["4x² + 20x + 25 = 0", -5 / 2, -5 / 2],
        ] as [string, number, number][]
      )[form];
      const context = form === 5;
      return q(
        `${context ? "A rectangle is w meters wide. Its length is 5 meters more than its width. Its area is 84 square meters. " : ""}Solve ${text} by factoring. Give exact values. If there is only one solution, enter it in both solution fields.`,
        [
          ["Smaller solution", low],
          ["Larger solution", high],
          ...(context ? [["Width of the rectangle (m)", high] as Field] : []),
        ],
        "Move all the terms to one side so that the other side is 0. Factor. Then set each factor equal to 0.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-quadratic-equations-using-the-square-root-property",
    make: (form) => {
      const [text, values, other, count] = (
        [
          ["x² − 10x + 25 = 12", [5, 2, 3], "(x + 3)² = −4", 0],
          ["(x + 2)² − 45 = 0", [-2, 3, 5], "(x − 1)² = 0", 1],
          ["3(x − 1)² = 54", [1, 3, 2], "2x² + 1 = 9", 2],
          ["4(x + 3)² = 25", [-11 / 2, -1 / 2], "x² + 7 = 7", 1],
          ["x² + 12x + 36 = 28", [-6, 2, 7], "(x − 5)² + 9 = 0", 0],
          ["2(x − 7)² + 5 = 101", [7, 4, 3], "(x + 4)² − 6 = 0", 2],
          ["9(x − 2)² − 16 = 0", [2 / 3, 10 / 3], "3x² + 10 = 4", 0],
          ["x² − 2x + 1 = 75", [1, 5, 3], "−(x + 6)² = −1", 2],
          ["½(x + 8)² = 20", [-8, 2, 10], "5(x − 2)² + 3 = 3", 1],
          ["98 − (x − 4)² = 0", [4, 7, 2], "8 − x² = 1", 2],
          ["x² + 18x + 81 = 49", [-16, -2], "−2(x − 9)² = 8", 0],
          ["5x² − 11 = 89", [0, 2, 5], "x² + 14x + 49 = 0", 1],
        ] as [string, number[], string, number][]
      )[form];
      const exact = values.length === 3;
      return q(
        `Solve ${text} with the Square Root Property. ${exact ? "Write the two solutions as x = A ± B√C, with B > 0. Simplify the radical as much as possible. Enter 0 for A if there is no number before ±." : "Give the two exact solutions."} Then find how many different real solutions ${other} has.`,
        [
          ...(exact ? ["A", "B", "C"] : ["Smaller solution", "Larger solution"]).map(
            (label, i): Field => [label, values[i]],
          ),
          pick("Number of real solutions of the second equation", COUNT, COUNT[count]),
        ],
        "Get the squared expression alone on one side. Then take both square roots of the other side.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-the-value-of-c-that-completes-the-square-for-a-trinomia",
    make: (form) => {
      const [v, text, top, bottom] = (
        [
          ["x", "x² + 14x", 14, 1],
          ["x", "x² − 11x", -11, 1],
          ["y", "y² + 5y", 5, 1],
          ["x", "x² − 24x", -24, 1],
          ["n", "n² + (2/3)n", 2, 3],
          ["x", "x² − (1/2)x", -1, 2],
          ["t", "t² + 0.6t", 6, 10],
          ["x", "x² − 3.2x", -32, 10],
          ["a", "a² + a", 1, 1],
          ["x", "x² − (7/5)x", -7, 5],
          ["m", "m² + 30m", 30, 1],
          ["x", "x² − (8/3)x", -8, 3],
        ] as [string, string, number, number][]
      )[form];
      return q(
        `Find c so that ${text} + c is a perfect square trinomial. Then write the trinomial as (${v} + p)². Give exact values.`,
        [
          ["c", (top * top) / (4 * bottom * bottom)],
          ["p", top / (2 * bottom)],
        ],
        `Take half of the coefficient of ${v}. Keep its sign. Then use this number to find c.`,
      );
    },
  },
  {
    id: "math.us-hs.skill.use-the-quadratic-formula-to-solve-equations",
    make: (form) => {
      const [text, values, other] = (
        [
          ["x² + 3x = 5", [-3, 29, 2], [3, -1, -1]],
          ["2x² − 4x − 3 = 0", [2, 10, 2], [1, 2, 5]],
          ["3x² + 2x = 7", [-1, 22, 3], [4, -12, 9]],
          ["5x² = x + 2", [1, 41, 10], [2, 3, 4]],
          ["4x² + 12x + 7 = 0", [-3, 2, 2], [1, -5, 1]],
          ["6x² + 5x = 4", [-4 / 3, 1 / 2], [1, 10, 25]],
          ["x² − 8x + 11 = 0", [4, 5, 1], [5, -2, 1]],
          ["−2x² + 7x + 3 = 0", [7, 73, 4], [9, 6, 1]],
          ["3x² − 9x + 5 = 0", [9, 21, 6], [-1, 4, 2]],
          ["10x² − 3x = 4", [-1 / 2, 4 / 5], [3, 3, 1]],
          ["7x² + 6x − 2 = 0", [-3, 23, 7], [1, 7, -2]],
          ["x(2x + 5) = 4", [-5, 57, 4], [25, -20, 4]],
        ] as [string, number[], number[]][]
      )[form];
      const [a, b, c] = other;
      const exact = values.length === 3;
      return q(
        `Solve ${text} with the Quadratic Formula. ${exact ? "Write the solutions as x = (P ± √Q)/R. Use integers. Make R positive and as small as possible." : "Give the two exact solutions."} Then find how many different real solutions ${poly(other)} = 0 has.`,
        [
          ...(exact ? ["P", "Q", "R"] : ["Smaller solution", "Larger solution"]).map(
            (label, i): Field => [label, values[i]],
          ),
          pick(
            "Number of real solutions of the second equation",
            COUNT,
            COUNT[1 + Math.sign(b * b - 4 * a * c)],
          ),
        ],
        "Write the equation in the form ax² + bx + c = 0 first. Then find a, b and c with their signs. Simplify the radical before you divide out a common factor.",
      );
    },
  },
  {
    id: "math.us-hs.skill.source-objective-3-6",
    make: (form) => {
      // Least-squares fits of 12 small data sets. R² is in thousandths.
      type Fit = [name: string, equation: string, r: number, at: (x: number) => number];
      type Item = [story: string, from: number, to: number, x: number, one: Fit, two: Fit];
      const [story, from, to, x, one, two] = (
        [
          [
            "The data give the height y of a model rocket in meters after x seconds.",
            0,
            5,
            7,
            ["Linear", "y = 17.6x + 20.6", 832, (x) => 17.6 * x + 20.6],
            ["Quadratic", "y = −5.4x² + 44.4x + 2.7", 996, (x) => -5.4 * x * x + 44.4 * x + 2.7],
          ],
          [
            "The data give the height y of a plant in centimeters after x weeks.",
            1,
            6,
            4.5,
            ["Linear", "y = 3x + 2.1", 987, (x) => 3 * x + 2.1],
            ["Exponential", "y = 4.5(1.301)^x", 955, (x) => 4.5 * 1.301 ** x],
          ],
          [
            "The data give the number y of bacteria in a sample after x hours.",
            0,
            5,
            8,
            ["Linear", "y = 58.1x + 18.2", 929, (x) => 58.1 * x + 18.2],
            ["Exponential", "y = 50.2(1.474)^x", 994, (x) => 50.2 * 1.474 ** x],
          ],
          [
            "The data give the fuel economy y of a car in miles per gallon. The speed is x tens of miles per hour.",
            2,
            7,
            4.5,
            ["Linear", "y = 1.2x + 24.3", 234, (x) => 1.2 * x + 24.3],
            ["Quadratic", "y = −1.5x² + 14.6x − 1.4", 961, (x) => -1.5 * x * x + 14.6 * x - 1.4],
          ],
          [
            "The data give the height y of a candle in centimeters after x hours.",
            0,
            5,
            8,
            ["Linear", "y = −3x + 30.1", 985, (x) => -3 * x + 30.1],
            ["Exponential", "y = 30.9(0.873)^x", 977, (x) => 30.9 * 0.873 ** x],
          ],
          [
            "The data give the number y of people in a line at a food stand x hours after it opens.",
            0,
            5,
            3.5,
            ["Exponential", "y = 13.8(1.604)^x", 923, (x) => 13.8 * 1.604 ** x],
            ["Quadratic", "y = 2.3x² + 11.3x + 10.5", 995, (x) => 2.3 * x * x + 11.3 * x + 10.5],
          ],
          [
            "The data give the value y of a car in thousands of dollars after x years.",
            0,
            5,
            9,
            ["Linear", "y = −3.6x + 26.7", 975, (x) => -3.6 * x + 26.7],
            ["Exponential", "y = 28(0.808)^x", 996, (x) => 28 * 0.808 ** x],
          ],
          [
            "The data give the cost y of a taxi trip in dollars for x kilometers.",
            2,
            12,
            7,
            ["Linear", "y = 2x + 3.1", 991, (x) => 2 * x + 3.1],
            ["Exponential", "y = 6.2(1.139)^x", 953, (x) => 6.2 * 1.139 ** x],
          ],
          [
            "The data give the daily profit y of a shop in dollars. The price of one item is x dollars.",
            4,
            9,
            11,
            ["Linear", "y = 5.4x + 138", 82, (x) => 5.4 * x + 138],
            [
              "Quadratic",
              "y = −12.4x² + 166.8x − 350.1",
              997,
              (x) => -12.4 * x * x + 166.8 * x - 350.1,
            ],
          ],
          [
            "The data show how a cup of coffee cools. After x minutes, it is y °C warmer than the room.",
            0,
            25,
            12,
            ["Linear", "y = −2.2x + 63.3", 947, (x) => -2.2 * x + 63.3],
            ["Exponential", "y = 70.7(0.934)^x", 990, (x) => 70.7 * 0.934 ** x],
          ],
          [
            "The data give the volume y of water in a tank in liters after x minutes.",
            0,
            10,
            5,
            ["Linear", "y = −5.1x + 80.4", 998, (x) => -5.1 * x + 80.4],
            ["Exponential", "y = 85.4(0.906)^x", 969, (x) => 85.4 * 0.906 ** x],
          ],
          [
            "The data give the stopping distance y of a truck in feet. The speed is x tens of miles per hour.",
            1,
            6,
            8,
            ["Linear", "y = 52.1x − 59.2", 958, (x) => 52.1 * x - 59.2],
            ["Quadratic", "y = 6.3x² + 7.8x − 0.2", 988, (x) => 6.3 * x * x + 7.8 * x - 0.2],
          ],
        ] as Item[]
      )[form];
      const best = one[2] > two[2] ? one : two,
        rest = best === one ? two : one;
      const fits = [one, two]
        .map(([name, equation, r]) => `${name} model: ${equation}, R² = ${(r / 1000).toFixed(3)}.`)
        .join(" ");
      const kinds = [
        "Inside the observed x values, so it is more reliable",
        "Outside the observed x values, so it is less reliable",
        "Certain, because R² is close to 1",
      ];
      return q(
        `${story} The observed x values go from ${from} to ${to}. A calculator gives two models. ${fits} Choose the model that fits the data better. Use its equation to predict y when x = ${x}.`,
        [
          choice("Model that fits better", best[0], rest[0], "Both models fit equally well"),
          ["Predicted y, to the nearest tenth", round(best[3](x), 1)],
          ["Percent of the variation in y that the better model explains", best[2] / 10],
          pick("The prediction is", kinds, kinds[x > to || x < from ? 1 : 0]),
        ],
        "Compare the two R² values. Substitute x into the equation that you choose. Then compare x with the observed values.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-compositions-of-functions",
    make: (form) => {
      const pairs: Record<number, [string, string, Field[]]> = {
        3: [
          "(−1, 4), (2, 0), (3, −2), (5, 1)",
          "(0, 3), (1, 5), (4, −1), (6, 7)",
          [
            ["f(g(0))", -2],
            ["f(g(4))", 4],
            ["g(f(5))", 5],
            ["Input of g that is not in the domain of f(g(x))", 6],
          ],
        ],
        8: [
          "(−3, 6), (0, 2), (1, −4), (7, 0)",
          "(−4, 1), (2, 7), (5, −2), (6, 0)",
          [
            ["f(g(−4))", -4],
            ["f(g(6))", 2],
            ["g(f(0))", 7],
            ["Input of g that is not in the domain of f(g(x))", 5],
          ],
        ],
      };
      if (pairs[form]) {
        const [f, g, fields] = pairs[form];
        return q(
          `Function f has only these pairs (x, f(x)): ${f}. Function g has only these pairs (x, g(x)): ${g}. Find each value.`,
          fields,
          "Start with the inside function. Use its output as the input of the outside function.",
        );
      }
      // The outside function comes first in the name of the composition.
      const [f, g, name, result, second, value] = (
        [
          ["x² + 2x", "x + 3", "f(g(x))", [1, 8, 15], "g(f(2))", 11],
          ["2x − 5", "x² + 4x − 1", "f(g(x))", [2, 8, -7], "g(f(1))", -4],
          ["x² − 3", "2x − 1", "g(f(x))", [2, 0, -7], "f(g(3))", 22],
          [],
          ["x² − x + 4", "3 − x", "f(g(x))", [1, -5, 10], "g(f(−2))", -7],
          ["3x² + 1", "x − 2", "(f ∘ g)(x)", [3, -12, 13], "(g ∘ f)(−1)", 2],
          ["5 − 2x", "x² − 6x", "(f ∘ g)(x)", [-2, 12, 5], "(g ∘ f)(4)", 27],
          ["4x + 7", "x² + x", "g(f(x))", [16, 60, 56], "f(g(−3))", 31],
          [],
          ["6 − x²", "x + 4", "f(g(x))", [-1, -8, -10], "g(f(3))", 1],
          ["x² − 5x", "2x + 1", "(f ∘ g)(x)", [4, -6, -4], "(g ∘ f)(−1)", 13],
          ["x − 9", "x² + 3x + 2", "(g ∘ f)(x)", [1, -15, 56], "(f ∘ g)(1)", -3],
        ] as [string, string, string, number[], string, number][]
      )[form];
      return q(
        `Let f(x) = ${f} and g(x) = ${g}. Find ${name}. Expand it and give each coefficient. Enter 0 for a term that is not there. Then find ${second}.`,
        [
          [`${name}, coefficient of x²`, result[0]],
          [`${name}, coefficient of x`, result[1]],
          [`${name}, constant term`, result[2]],
          [second, value],
        ],
        "Find which function is inside. Put its complete expression, in parentheses, in place of each x in the outside function.",
      );
    },
  },
  {
    id: "math.us-hs.skill.apply-reciprocal-and-quotient-identities-to-simplify-and-eva",
    make: (form) => {
      const names = ["sin θ", "cos θ", "tan θ", "cot θ", "sec θ", "csc θ"];
      // The point (x, y) at distance r on the terminal side sets all six values.
      const [text, result, given, other, [x, y, r]] = (
        [
          ["cot θ · sec θ", 5, [0, 1], 2, [4, 3, 5]],
          ["tan θ · cos θ", 0, [2, 1], 4, [-12, 5, 13]],
          ["sec θ / csc θ", 2, [0, 1], 5, [-8, -15, 17]],
          ["cot θ · sin θ", 1, [3, 0], 5, [24, -7, 25]],
          ["tan θ · csc θ", 4, [0, 1], 3, [20, 21, 29]],
          ["cos θ · csc θ", 3, [0, 1], 4, [-3, 4, 5]],
          ["cot θ / csc θ", 1, [3, 5], 2, [-5, -12, 13]],
          ["sin θ · sec θ", 2, [0, 1], 3, [15, -8, 17]],
          ["csc θ / cot θ", 4, [0, 1], 2, [-7, 24, 25]],
          ["tan θ / sec θ", 0, [2, 4], 1, [-21, -20, 29]],
          ["csc θ / sec θ", 3, [0, 1], 5, [40, -9, 41]],
          ["sec θ / tan θ", 5, [0, 1], 3, [-35, 12, 37]],
        ] as [string, number, number[], number, number[]][]
      )[form];
      const ratios = [
        [y, r],
        [x, r],
        [y, x],
        [x, y],
        [r, x],
        [r, y],
      ];
      const show = (i: number) => {
        const [top, bottom] = ratios[i];
        return `${names[i]} = ${top * bottom < 0 ? "−" : ""}${Math.abs(top)}/${Math.abs(bottom)}`;
      };
      const value = (i: number) => ratios[i][0] / ratios[i][1];
      return q(
        `Simplify ${text} to one trigonometric function. All the functions are defined at θ. Then use ${show(given[0])} and ${show(given[1])} to find the exact values. You can enter fractions.`,
        [
          pick(`${text} is equal to`, names, names[result]),
          [`Value of ${text}`, value(result)],
          [`Value of ${names[other]}`, value(other)],
        ],
        "Write each function in terms of sin θ and cos θ. Then cancel the common factors.",
      );
    },
  },
];
