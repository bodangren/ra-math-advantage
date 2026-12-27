import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson41Examples } from "./lesson-4-1-revised";
import { lesson43Examples } from "./lesson-4-3-revised";
import { lesson44Examples } from "./lesson-4-4-revised";
import { lesson45Examples } from "./lesson-4-5-revised";

type Answer = Lesson11Practice["fields"][number]["answer"];
function question(parent: Lesson11Example, prompt: string, answers: Answer[]) {
  return {
    after: parent.number,
    practice: {
      prompt,
      fields: parent.independent.fields.map(({ id, label }, i) => ({
        id,
        label,
        answer: answers[i],
      })),
    },
  };
}

function polynomialPair(rules: string, sum: string, negative: string, difference: string) {
  return question(
    lesson41Examples[0],
    rules +
      " Find $(f+g)(x)$ and $(f-g)(x)$. Expand $-g(x)$ to show how each sign changes. Combine like terms.",
    [sum, negative, difference].map((polynomial) => ({ polynomial })),
  );
}

function forms(expressions: string, radical: string[], power: string[]) {
  return question(
    lesson43Examples[2],
    "Write a as a radical and b as a single power. Use root(index,radicand) and ^ for a power. Put parentheses around a product or a fractional exponent.\n\n" +
      expressions,
    [radical, power],
  );
}

function cubeRoot(rule: string, center: number, step: number) {
  const parent = lesson44Examples[4];
  const task = question(
    parent,
    "Graph $f(x)=" +
      rule.replace("cbrt(x-2)", "\\sqrt[3]{x-2}") +
      "$. Enter the rule with cbrt(...). Complete the table. Plot the three points. Give the center, domain and range.",
    [
      [rule],
      2,
      center,
      center - step,
      center,
      center + step,
      ...parent.independent.fields.slice(-2).map((f) => f.answer),
    ],
  );
  return {
    after: task.after,
    practice: {
      ...task.practice,
      table: parent.independent.table,
      graph: {
        ...parent.independent.graph!,
        range: [center - 5, center + 5] as [number, number],
        expectedPoints: [1, 2, 3].map((x) => ({ x, y: center + step * (x - 2) })),
      },
    },
  };
}

export const radicalExtensions = {
  "4.1-7": polynomialPair(
    "Let $f(x)=2x^2-3$ and $g(x)=x^2-5x+7$.",
    "3x^2-5x+4",
    "-x^2+5x-7",
    "x^2+5x-10",
  ),
  "4.1-8": polynomialPair(
    "Let $f(x)=-5x^2+5$ and $g(x)=3x^2+4x-8$.",
    "-2x^2+4x-3",
    "-3x^2-4x+8",
    "-8x^2-4x+13",
  ),
  "4.3-7": forms(
    String.raw`$$\text{a. }3^{3/5}\qquad\text{b. }\sqrt[3]{2xy^2}$$`,
    ["root(5,3^3)", "root(5,27)", "root(5,3)^3", "⁵√27", "sqrt[5](27)"],
    ["(2xy^2)^(1/3)", "(2y^2x)^(1/3)", "(2*x*y^2)^(1/3)"],
  ),
  "4.3-8": forms(
    String.raw`$$\text{a. }5^{2/7}\qquad\text{b. }\sqrt[5]{3x^2y}$$`,
    ["root(7,5^2)", "root(7,25)", "root(7,5)^2", "⁷√25", "sqrt[7](25)"],
    ["(3x^2y)^(1/5)", "(3yx^2)^(1/5)", "(3*x^2*y)^(1/5)"],
  ),
  "4.3-9": question(
    lesson43Examples[4],
    "Evaluate $256^{-5/4}$. Show the reciprocal. Use root(index,radicand) to write the positive power with a radical. Evaluate the root first. Give the exact fraction.",
    [
      ["1/(256^(5/4))", "1/256^(5/4)"],
      [
        "1/(root(4,256)^5)",
        "1/root(4,256)^5",
        "1/root(4,256^5)",
        "1/(root(4,256^5))",
        "1/(sqrt[4](256)^5)",
        "1/(⁴√256)^5",
      ],
      ["1/(4^5)", "1/4^5"],
      ["1/1024"],
    ],
  ),
  "4.4-8": cubeRoot("cbrt(x-2)+3", 3, 1),
  "4.4-9": cubeRoot("-cbrt(x-2)-4", -4, -1),
  "4.5-8": question(
    lesson45Examples[6],
    String.raw`Simplify $\frac{13x}{4-\sqrt{3}}$. Multiply by the conjugate. Show each product with the integer first in each factor. Expand the numerator. Use the difference of squares in the denominator. Give the exact result. Type sqrt(...) for a square root.`,
    [
      ["4+sqrt(3)", "sqrt(3)+4", "4+√3", "√3+4"],
      ["13x(4+sqrt(3))", "13x(4+√3)"],
      ["52x+13xsqrt(3)", "52x+13x√3", "13xsqrt(3)+52x", "52x+13x*sqrt(3)"],
      ["(4-sqrt(3))(4+sqrt(3))", "(4-√3)(4+√3)", "(4+sqrt(3))(4-sqrt(3))", "(4+√3)(4-√3)"],
      ["13"],
      ["4x+xsqrt(3)", "xsqrt(3)+4x", "4x+x√3", "x(4+sqrt(3))", "x(4+√3)", "4x+x*sqrt(3)"],
    ],
  ),
};
