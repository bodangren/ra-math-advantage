import { normalizeSeedProps } from "../../lib/activities/seed-props";
import type { Doc } from "../_generated/dataModel";

// Match the original Learn section exactly when updating published Lesson 4.3.
export const priorRationalExponents43 =
  "## Rational Exponents\n\nYou can translate between radical and exponential form using exponent properties.\n\nFor any real number $b$ and positive integer $n$:\n\n- $b^{1/n} = \\sqrt[n]{b}$\n\nexcept when $b < 0$ and $n$ is even.\n\n### Key Concept: Rational Exponents\n\nFor nonzero $b$ and integers $x$, $y$ with $y > 1$:\n\n$$b^{x/y} = \\sqrt[y]{b^x} = (\\sqrt[y]{b})^x$$\n\nExamples:\n\n- $125^{2/3} = (\\sqrt[3]{125})^2 = 25$\n- $(-49)^{3/2} = (\\sqrt{-49})^3 = (7i)^3 = -343i$\n\n### Key Concept: Simplest Form of Expressions with Rational Exponents\n\nAn expression is in simplest form when:\n\n- it has no negative exponents\n- it has no non-integer exponents in the denominator\n- it is not a complex fraction\n- any remaining radical has the least possible index";
export const rationalExponents43 =
  "## Rational Exponents\n\nYou can translate between radical and exponential form using exponent properties.\n\nFor any real number $b$ and positive integer $n$:\n\n- $b^{1/n} = \\sqrt[n]{b}$\n\nexcept when $b < 0$ and $n$ is even.\n\n### Key Concept: Rational Exponents\n\nFor $b > 0$ and integers $x$, $y$ with $y > 1$:\n\n$$b^{x/y} = \\sqrt[y]{b^x} = (\\sqrt[y]{b})^x$$\n\nExamples:\n\n- $125^{2/3} = (\\sqrt[3]{125})^2 = 25$\n- $49^{3/2} = (\\sqrt{49})^3 = 7^3 = 343$\n\n### Key Concept: Simplest Form of Expressions with Rational Exponents\n\nAn expression is in simplest form when:\n\n- it has no negative exponents\n- it has no non-integer exponents in the denominator\n- it is not a complex fraction\n- any remaining radical has the least possible index";

export const graph46 =
  "## Solving Radical Equations by Graphing\n\nTo solve a radical equation using a graph:\n\n- rewrite the equation with $0$ on one side and graph the related function\n- or write a system by setting each side equal to $y$\n\nThe zeros or intersections give the solution.\n\nExample:\n\nEquation: $\\sqrt{2x + 5} + 1 = 4$\n\nRelated function: $f(x) = \\sqrt{2x + 5} - 3$\n\nSystem:\n\n- $y = \\sqrt{2x + 5} + 1$\n- $y = 4$";
export const reflection46 =
  "## Reflection\n\n1. In $\\sqrt{3x - 5} + 2 = 6$, how do you isolate the square root before you square both sides?\n2. In $\\sqrt{3x + 1} = \\sqrt{x + 9}$, why can you square both sides immediately? Check that both radicands are nonnegative.\n3. Solve each equation. Check each candidate in the original equation. How can a graph confirm each solution?";
const priorReflection =
  "## Reflection\n\nToday you learned about solving radical equations. Consider the following:\n\n- Why must you check all results when solving radical equations?\n- How does graphing help you verify or find solutions to radical equations?\n- What questions do you still have about solving radical equations algebraically or by graphing?\n\n**Tip**: Always isolate the radical before raising both sides to a power, and always check your answers in the original equation to catch extraneous solutions.";

export function revisedRadicalText(phaseTitle: string | undefined, markdown: string) {
  if (phaseTitle === "Reflection" && markdown === priorReflection) return reflection46;
  if (
    phaseTitle === "Learn: Solving Radical Equations by Graphing" &&
    markdown === graph46.replaceAll("\\sqrt", "sqrt")
  )
    return graph46;
  return markdown;
}

function quiz(...questions: { question: string; options: string[]; correctIndex: number }[]) {
  return normalizeSeedProps("comprehension-quiz", { questions }) as Extract<
    Doc<"activities">["props"],
    { questions: unknown }
  >;
}

export const radicalQuiz = quiz(
  {
    question: "In √(3x − 5) + 2 = 6, which step leaves the square root alone on the left?",
    options: ["Square both sides", "Subtract 2 from both sides", "Add 2 to both sides"],
    correctIndex: 1,
  },
  {
    question: "Squaring both sides of √x = −3 gives x = 9. Which equations does 9 satisfy?",
    options: ["Both equations", "Only the squared equation", "Neither equation"],
    correctIndex: 1,
  },
);

const comparison = {
  question: "If b > 1 and b^x < b^y, what can you conclude about x and y?",
  options: ["x < y", "x > y", "x = y"],
  correctIndex: 0,
};
export const exponentialQuiz = quiz(
  {
    question:
      "Consider 4^(5x+1) = 64^7. Keep the left side unchanged. Which base must you use to write 64 as a power with the same base?",
    options: ["2", "4", "8"],
    correctIndex: 1,
  },
  comparison,
);

// Only these exact old questions can be replaced. A saved answer belongs to its original quiz.
export const priorRadicalQuiz = quiz(
  {
    question: "What is the first step in solving a radical equation algebraically?",
    options: [
      "Square both sides immediately",
      "Isolate the radical on one side",
      "Check for extraneous solutions",
    ],
    correctIndex: 1,
  },
  {
    question: "If you solve sqrt(x) = -3 and get x = 9, what can you conclude?",
    options: [
      "x = 9 is the correct solution",
      "x = 9 is an extraneous solution",
      "The equation has no solution",
    ],
    correctIndex: 1,
  },
);
export const priorExponentialQuiz = quiz(
  {
    question: "To solve 4^(5x+1) = 64^7, what base should you rewrite 64 as?",
    options: ["2", "4", "8"],
    correctIndex: 1,
  },
  comparison,
);
