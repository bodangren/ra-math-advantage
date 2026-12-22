import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { polynomialsRecovery } from "./polynomials-recovery";
type Recovery = Omit<LessonCheck, "entry">;

const linear: Recovery = {
  title: "Solve a linear factor equation",
  earlierLesson: "Integrated Math 1, Lesson 2.3",
  step: {
    prompt: "Which value solves 4x + 7 = 0?",
    choices: ["7/4", "−7/4", "−7"],
    answer: "−7/4",
    explanation: "Subtract 7. Divide 4x = −7 by 4. Check that 4(−7/4) + 7 = 0.",
  },
  retry: {
    prompt: "Which input makes 3x − 8 zero?",
    choices: ["8/3", "3/8", "−8/3"],
    answer: "8/3",
    explanation: "Add 8 to both sides of 3x − 8 = 0. Divide by 3 to obtain 8/3.",
  },
  returnTask: {
    prompt: "For (5x + 9)³(2x − 3), which input makes the cubed factor zero?",
    choices: ["3/2", "9/5", "−9/5"],
    answer: "−9/5",
    choiceChecks: {
      "3/2": "Which factor carries the exponent 3?",
      "9/5": "What value of 5x cancels the positive 9?",
    },
    explanation: "Use the base 5x + 9. Solve 5x = −9 to obtain −9/5. Cubing zero still gives zero.",
  },
};
const square: Recovery = {
  title: "Count real solutions of a square equation",
  earlierLesson: "Integrated Math 3, Lesson 1.3",
  step: {
    prompt: "How many real solutions does x² = −16 have?",
    choices: ["Two", "One", "None"],
    answer: "None",
    explanation: "A real number has a nonnegative square. The solutions 4i and −4i are nonreal.",
  },
  retry: {
    prompt: "Which real values satisfy x² = 49?",
    choices: ["−7 and 7", "7 only", "None"],
    answer: "−7 and 7",
    explanation: "Both 7 and −7 have square 49. Each gives a distinct real solution.",
  },
  returnTask: {
    prompt: "How many distinct real zeros does (x² + 25)(x² − 36)² have?",
    choices: ["4", "2", "6"],
    answer: "2",
    choiceChecks: {
      "4": "Can any real square cancel the positive 25?",
      "6": "Does a repeated factor add a new input?",
    },
    explanation: "The first factor has no real zeros. The other gives −6 and 6. Count each once.",
  },
};
const condition: Recovery = {
  title: "Check when a conjugate is required",
  earlierLesson: "Integrated Math 3, Lesson 3.5",
  step: {
    prompt: "Which fact lets you infer a conjugate zero from a known nonreal zero of a polynomial?",
    choices: ["All coefficients are real", "The degree is even", "The leading coefficient is 1"],
    answer: "All coefficients are real",
    explanation:
      "With real coefficients, conjugating the equation leaves every coefficient unchanged.",
  },
  retry: {
    prompt: "Does p(x) = x − 3i also have the zero −3i?",
    choices: ["Yes", "No"],
    answer: "No",
    explanation: "Substitution gives −3i − 3i = −6i. The constant is nonreal.",
  },
  returnTask: {
    prompt:
      "A monic quadratic has the zero 2 + i. Which additional fact guarantees that 2 − i is a zero?",
    choices: ["It has degree 2", "Its coefficients are real", "Its constant is nonzero"],
    answer: "Its coefficients are real",
    choiceChecks: {
      "It has degree 2": "Can the polynomial (x − (2 + i))² have just one distinct zero?",
      "Its constant is nonzero": "Does a nonzero constant have to be a real number?",
    },
    explanation:
      "Real coefficients guarantee that the conjugate is also a zero. For example, (x − (2 + i))² has degree 2 and a nonzero constant but only one distinct zero.",
  },
};
const negative: Recovery = {
  title: "Substitute a negative input into each term",
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "If f(x) = −3x², what is f(−x)?",
    choices: ["3x²", "−3x²", "9x²"],
    answer: "−3x²",
    explanation: "Replace x with (−x). The square gives x². The coefficient stays −3.",
  },
  retry: {
    prompt: "If g(x) = −2x³, what is g(−x)?",
    choices: ["−2x³", "8x³", "2x³"],
    answer: "2x³",
    explanation: "The cube of −x is −x³. Multiply by −2 to get 2x³.",
  },
  returnTask: {
    prompt: "For h(x) = 7x⁴ − 5x³, which expression equals h(−x)?",
    choices: ["7x⁴ + 5x³", "−7x⁴ + 5x³", "7x⁴ − 5x³"],
    answer: "7x⁴ + 5x³",
    choiceChecks: {
      "−7x⁴ + 5x³": "What sign results when you multiply four negative factors?",
      "7x⁴ − 5x³":
        "What happens to the negative coefficient when you substitute into the odd power?",
    },
    explanation:
      "The fourth power keeps its sign. The cube changes sign. The new coefficients are 7 and 5.",
  },
};
const symmetry: Recovery = {
  title: "Compare opposite inputs for line and point symmetry",
  earlierLesson: "Integrated Math 2, Lesson 8.2",
  step: {
    prompt: "Reflect (3, −5) across the y-axis. Which point results?",
    choices: ["(−3, 5)", "(3, 5)", "(−3, −5)"],
    answer: "(−3, −5)",
    explanation: "Reflection across the y-axis changes the input and preserves the output.",
  },
  retry: {
    prompt: "Rotate (4, −7) through half a turn about the origin. Which point results?",
    choices: ["(−4, 7)", "(−4, −7)", "(4, 7)"],
    answer: "(−4, 7)",
    explanation: "A half turn about the origin reverses the signs of both coordinates.",
  },
  returnTask: {
    prompt:
      "For every x, a polynomial has f(−x) = −f(x). Also f(6) = 2. Which symmetry must the graph have?",
    choices: ["y-axis", "Origin", "Neither"],
    answer: "Origin",
    choiceChecks: {
      "y-axis": "Would reflection across the vertical axis keep the output 2 at input −6?",
      Neither: "Which transformation sends every (x, y) to (−x, −y)?",
    },
    explanation:
      "Each point (x, y) pairs with (−x, −y). The graph has origin symmetry. In particular, f(−6) = −2.",
  },
};

export function zerosRecovery(row: number, part: string): Recovery | undefined {
  if (row === 753) {
    if (part === "first" || part === "second") return linear;
    if (part === "quadratic") return square;
    if (part === "total") return polynomialsRecovery(760, "lower");
  }
  if (row === 776) {
    if (part === "real" || part === "imaginary") return polynomialsRecovery(870, "imaginary");
    if (part === "multiplicity") return polynomialsRecovery(870, "multiplicity");
    if (part === "guaranteed") return condition;
  }
  if (row === 869) {
    if (part === "leading" || part === "lower") return negative;
    if (part === "parity" || part === "symmetry") return symmetry;
  }
  if (row === 871) {
    if (part === "left" || part === "right") return polynomialsRecovery(760, "lower");
    if (part === "leftCount" || part === "rightCount")
      return polynomialsRecovery(872, "lowerCount");
    if (part === "leftBehavior" || part === "rightBehavior")
      return polynomialsRecovery(872, "crossings");
  }
  return undefined;
}
