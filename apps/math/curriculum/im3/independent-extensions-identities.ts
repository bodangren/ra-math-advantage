import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson33Examples } from "./lesson-3-3-revised";
import { lesson34Examples } from "./lesson-3-4-revised";

type Extension = { after: number; practice: Lesson11Practice };
const polynomial = (expression: string) => ({ polynomial: expression });

function rectangle(
  a: string,
  b: string,
  removed: string,
  products: [string, string, string, string],
  decision: "yes" | "no",
): Extension {
  const source = lesson33Examples[1].independent.fields;
  return {
    after: 2,
    practice: {
      prompt: `Let x and y be integers with $x>y>0$. A rectangle has sides $${a}+${b}$ and $${a}-${b}$. A designer claims that its area equals the area of a square of side $${a}$ minus the area of ${removed}.

Test the claim for every allowed pair of integers. Distribute each term of the first side across the second side. Identify the term that cancels. Simplify the product. Check the sign of each side. Compare the simplified area with the designer’s claim.`,
      fields: [
        {
          ...source[0],
          label: "Expanded products from distributing " + a,
          answer: polynomial(products[0]),
        },
        {
          ...source[1],
          label: "Expanded products from distributing " + b,
          answer: polynomial(products[1]),
        },
        { ...source[2], answer: polynomial(products[2]) },
        { ...source[3], answer: polynomial(products[3]) },
        { ...source[4], label: "Sign of " + a + "+" + b + ". Enter positive, negative or zero." },
        { ...source[5], label: "Sign of " + a + "−" + b + ". Enter positive, negative or zero." },
        {
          ...source[6],
          label: "Does the claim hold for every allowed pair? Enter yes or no.",
          answer: [decision],
        },
      ],
    },
  };
}

const evaluation = lesson34Examples[0].independent;
// Each input has four coefficients, three products, four bottom entries, the value and two direct checks.
const atNegativeFive = [-5, 3, 0, -4, 7, -15, 75, -355, 3, -15, 71, -348, -348, -375, 20];
const atTwo = [2, 3, 0, -4, 7, 6, 12, 16, 3, 6, 8, 23, 23, 24, -8];
const evaluationAnswers = [...atNegativeFive, ...atTwo, ["f(a)"]];

function factor(
  divisor: string,
  dividend: string,
  row: number[],
  quotient: string,
  monic: string,
  other: string,
): Extension {
  const source = lesson34Examples[2].independent;
  const answers = [...row, polynomial(quotient), 0, ["yes"], polynomial(monic), polynomial(other)];
  return {
    after: 3,
    practice: {
      prompt: `Use synthetic division to test whether $${divisor}$ is a factor of $${dividend}$. Complete the table. Enter the expanded quotient and the remainder. Apply the Factor Theorem. If the divisor is a factor, write the quotient as two linear factors with integer coefficients and positive leading coefficients. Enter the factor with leading coefficient 1 first.`,
      table: source.table,
      fields: source.fields.map(({ id, label }, i) => ({
        id,
        label:
          id === "independent-factor-theorem"
            ? "Is " + divisor.replace("-", "−") + " a factor? Enter yes or no."
            : label,
        answer: answers[i],
      })),
    },
  };
}

export const identityExtensions: Readonly<Record<string, Extension>> = {
  "3.3-3": rectangle(
    "4x",
    "y",
    "one square of side $y$",
    ["16x^2-4xy", "4xy-y^2", "4xy", "16x^2-y^2"],
    "yes",
  ),
  "3.3-4": rectangle(
    "5x",
    "3y",
    "three squares of side $y$ each",
    ["25x^2-15xy", "15xy-9y^2", "15xy", "25x^2-9y^2"],
    "no",
  ),
  "3.4-4": {
    after: 1,
    practice: {
      prompt:
        "Use synthetic substitution to evaluate $f(x)=3x^3-4x+7$ at $x=-5$ and $x=2$. Include a coefficient for every power from 3 through 0. Show both sets of products and bottom entries. Check each result by evaluating the cubic and linear terms directly. Write the last bottom entry for an input a in function notation.",
      table: evaluation.table,
      fields: evaluation.fields.map((field, i) => ({ ...field, answer: evaluationAnswers[i] })),
    },
  },
  "3.4-5": factor(
    "x+3",
    "2x^3+7x^2-7x-30",
    [-3, 2, 7, -7, -30, -6, -3, 30, 2, 1, -10, 0],
    "2x^2+x-10",
    "x-2",
    "2x+5",
  ),
  "3.4-6": factor(
    "x-4",
    "3x^3-5x^2-34x+24",
    [4, 3, -5, -34, 24, 12, 28, -24, 3, 7, -6, 0],
    "3x^2+7x-6",
    "x+3",
    "3x-2",
  ),
};
