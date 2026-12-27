import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson71Examples } from "./lesson-7-1-revised";
import { lesson72Examples } from "./lesson-7-2-revised";
import { lesson76Examples } from "./lesson-7-6-revised";

type Answer = Lesson11Practice["fields"][number]["answer"];

function pair(parent: Lesson11Example, prompt: string, answers: Record<string, Answer>) {
  return {
    after: parent.number,
    practice: {
      prompt,
      fields: parent.independent.fields.map(({ id, label, answerFormat }) => ({
        id,
        label: label.replace(/^#(?:12|6) /, "A. ").replace(/^#(?:14|25) /, "B. "),
        answer: answers[id],
        ...(answerFormat ? { answerFormat } : {}),
      })),
    },
  };
}

function product(expressions: string, answers: Record<string, Answer>) {
  return pair(
    lesson71Examples[2],
    `Multiply in A. Divide in B. For B, write the reciprocal of the divisor before cancellation. For each expression, enter the numerator and denominator products before cancellation. Reduce the fraction. List the variables that must be nonzero in the original expression. Separate the letters with commas. Use ^ for powers.

${expressions}`,
    {
      ...answers,
      "independent-12-restrictions": "w,x,y,z",
      "independent-14-restrictions": "x,y,z",
    },
  );
}

function sum(expressions: string, answers: Record<string, Answer>) {
  return pair(
    lesson72Examples[0],
    `Find the least common denominator for each expression. Rewrite each numerator. Include the subtraction sign in the second numerator of B. Combine the numerators. For B, also factor the combined numerator. List the variables that must be nonzero in each original expression. Separate the letters with commas. Use ^ for powers.

${expressions}`,
    { ...answers, "independent-6-domain": "g,h", "independent-25-domain": "x,y,z" },
  );
}

const samples = [-7, -4, 0, 4, 8];
const inequalityAnswers: Answer[] = [
  "{-3,2}",
  "{-6,7}",
  { polynomial: "-x^2+x+42" },
  ["negative", "-"],
  ["positive", "+"],
  ["negative", "-"],
  ["positive", "+"],
  ["negative", "-"],
  ["U", "∪"].flatMap((union) =>
    ["∞", "+∞"].map((end) => `(-∞,-6)${union}(-3,2)${union}(7,${end})`),
  ),
];

export const fractionExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "7.1-6": product(
    String.raw`A. $\frac{6x^2yz^2}{5w^3xz}\cdot\frac{15wxy^2}{8wyz}$

B. $\frac{8x^3yz}{9z^3}\div\frac{10x^3y^2}{21y^4z}$`,
    {
      "independent-12-product-numerators": "90wx^3y^3z^2",
      "independent-12-product-denominators": "40w^4xyz^2",
      "independent-12-numerator": { polynomial: "9x^2y^2" },
      "independent-12-denominator": { polynomial: "4w^3" },
      "independent-14-reciprocal-numerator": "21y^4z",
      "independent-14-reciprocal-denominator": "10x^3y^2",
      "independent-14-product-numerators": "168x^3y^5z^2",
      "independent-14-product-denominators": "90x^3y^2z^3",
      "independent-14-numerator": { polynomial: "28y^3" },
      "independent-14-denominator": { polynomial: "15z" },
    },
  ),
  "7.1-7": product(
    String.raw`A. $\frac{5xy^2z^3}{9w^2xz}\cdot\frac{6wxz}{7w^2y^2z}$

B. $\frac{9xy^6z}{8z^4}\div\frac{15x^3y^4}{14xz^2}$`,
    {
      "independent-12-product-numerators": "30wx^2y^2z^4",
      "independent-12-product-denominators": "63w^4xy^2z^2",
      "independent-12-numerator": { polynomial: "10xz^2" },
      "independent-12-denominator": { polynomial: "21w^3" },
      "independent-14-reciprocal-numerator": "14xz^2",
      "independent-14-reciprocal-denominator": "15x^3y^4",
      "independent-14-product-numerators": "126x^2y^6z^3",
      "independent-14-product-denominators": "120x^3y^4z^4",
      "independent-14-numerator": { polynomial: "21y^2" },
      "independent-14-denominator": { polynomial: "20xz" },
    },
  ),
  "7.2-6": sum(
    String.raw`A. $\frac{5}{6gh}+\frac{7}{6h^2}$

B. $\frac{3b}{10x^2y}-\frac{2b}{15xy^3z}$`,
    {
      "independent-6-lcd": { polynomial: "6gh^2" },
      "independent-6-first": { polynomial: "5h" },
      "independent-6-second": { polynomial: "7g" },
      "independent-6-result": { polynomial: "5h+7g" },
      "independent-25-lcd": { polynomial: "30x^2y^3z" },
      "independent-25-first": { polynomial: "9by^2z" },
      "independent-25-second": { polynomial: "-4bx" },
      "independent-25-combined": { polynomial: "9by^2z-4bx" },
      "independent-25-factored-numerator": "b(9y^2z-4x)",
    },
  ),
  "7.2-7": sum(
    String.raw`A. $\frac{3}{8gh}+\frac{5}{8h^2}$

B. $\frac{5b}{12x^3y}-\frac{3b}{20xy^2z}$`,
    {
      "independent-6-lcd": { polynomial: "8gh^2" },
      "independent-6-first": { polynomial: "3h" },
      "independent-6-second": { polynomial: "5g" },
      "independent-6-result": { polynomial: "3h+5g" },
      "independent-25-lcd": { polynomial: "60x^3y^2z" },
      "independent-25-first": { polynomial: "25byz" },
      "independent-25-second": { polynomial: "-9bx^2" },
      "independent-25-combined": { polynomial: "25byz-9bx^2" },
      "independent-25-factored-numerator": "b(25yz-9x^2)",
    },
  ),
  "7.6-8": {
    after: 6,
    practice: {
      prompt: String.raw`Solve $\frac{x}{x+3}+\frac{4}{x-2}<\frac{3}{2}$. List the excluded values. Subtract the right side from the left side. Use the common denominator $2(x+3)(x-2)$. Find the zeros of the difference. Enter its expanded numerator. Test the sign of the difference at each listed value. Give the solution in interval notation. Use U for union and infinity for $\infty$.`,
      fields: lesson76Examples[5].independent.fields.map(({ id, label, answerFormat }, i) => ({
        id,
        label:
          i >= 3 && i < 8
            ? "Sign of the difference at x=" + samples[i - 3]
            : label.replace("#24 ", ""),
        answer: inequalityAnswers[i],
        ...(answerFormat ? { answerFormat } : {}),
      })),
    },
  },
};
