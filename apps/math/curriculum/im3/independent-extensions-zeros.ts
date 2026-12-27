import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson35Examples, syntheticFields } from "./lesson-3-5-revised";

const polynomial = (polynomial: string) => ({ polynomial });

function repeated(expression: string, m: number, k: number) {
  const answers = [polynomial("x"), polynomial("x^2+" + k * k), 2, 0, k, m, 2, 3, m + 4, m, 4];
  return {
    after: 1,
    practice: {
      prompt: `Solve $${expression}=0$. Factor over the real numbers. Enter each monic factor once, without its multiplicity. Give the real root and the positive coefficient of $i$ in the conjugate pair. Give each root's multiplicity. Count distinct roots separately. Include multiplicities in the total, real and nonreal counts.`,
      fields: lesson35Examples[0].independent.fields.map((field, i) => ({
        ...field,
        answer: answers[i],
      })),
    },
  };
}

function cubic(
  expression: string,
  coefficients: number[],
  root: number,
  real: number,
  imaginary: number,
  quotient: string,
) {
  const original = lesson35Examples[2].independent;
  const bottom = [coefficients[0]];
  const products = coefficients.slice(1).map((coefficient, i) => {
    const product = root * bottom[i];
    bottom.push(coefficient + product);
    return product;
  });
  const { fields, table } = syntheticFields(
    "independent-cubic",
    root,
    coefficients,
    products,
    bottom,
  );
  const answers = [
    polynomial(expression),
    polynomial(quotient),
    polynomial(root < 0 ? "x+" + -root : "x-" + root),
    root,
    real,
    imaginary,
  ];
  return {
    after: 3,
    practice: {
      prompt: `Find all zeros of $f(x)=${expression}$. Use synthetic substitution to find a rational zero. Enter the table for that zero. Use the quotient to find the other zeros. Enter polynomials in expanded form. Graph the original function. Mark each real intercept on the horizontal axis. Describe both ends of the graph.`,
      fields: [
        ...fields,
        ...original.fields
          .slice(fields.length)
          .map((field, i) => ({ ...field, answer: answers[i] ?? field.answer })),
      ],
      table,
      graph: {
        ...original.graph!,
        domain: [-5, 6] as [number, number],
        range: [-48, 48] as [number, number],
        expectedPoints: [{ x: root, y: 0 }],
      },
    },
  };
}

const graphAnswers = [
  ["-2,-1,2"],
  -8,
  2,
  polynomial("x+2"),
  polynomial("x+1"),
  polynomial("x-2"),
  polynomial("2x^3+2x^2-8x-8"),
];
export const zeroExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "3.5-6": repeated("x^7+50x^5+625x^3", 3, 5),
  "3.5-7": repeated("x^6+72x^4+1296x^2", 2, 6),
  "3.5-8": cubic("x^3+4x^2+6x+4", [1, 4, 6, 4], -2, -1, 1, "x^2+2x+2"),
  "3.5-9": cubic("x^3+x^2-4x-24", [1, 1, -4, -24], 3, -2, 2, "x^2+4x+8"),
  "3.5-10": {
    after: 4,
    practice: {
      prompt: `Write the polynomial of least degree that fits the graph. List the three zeros in increasing order. Use the vertical intercept to find the scale factor. Give the monic linear factors in the same order as the zeros. Expand the polynomial.

![The curve crosses the horizontal axis at the intercepts (−2, 0), (−1, 0) and (2, 0). It crosses the vertical axis at (0, −8).](/im3-lesson-3-5-intercepts.svg)`,
      fields: lesson35Examples[3].independent.fields.map((field, i) => ({
        ...field,
        answer: graphAnswers[i],
      })),
    },
  },
};
