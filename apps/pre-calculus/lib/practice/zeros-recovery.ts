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
const distinct: Recovery = {
  title: "Count each distinct real zero once",
  earlierLesson: "AP Precalculus, Topic 1.5",
  step: {
    prompt: "How many distinct real zeros does (x − 5)³(x + 2)² have?",
    choices: ["5", "2", "3"],
    answer: "2",
    explanation: "Only 5 and −2 make the product zero. Count each input once.",
  },
  retry: {
    prompt: "How many distinct real zeros does (x + 4)²(2x + 8) have?",
    choices: ["3", "2", "1"],
    answer: "1",
    explanation: "Both factors are zero at −4. Count that input once.",
  },
  returnTask: {
    prompt: "How many distinct real zeros does (x − 7)²(x² − 9)(x² + 1) have?",
    choices: ["5", "4", "3"],
    answer: "3",
    choiceChecks: {
      "5": "Can a real square equal −1?",
      "4": "Does the repeated factor give a second input?",
    },
    explanation:
      "Count 7 once. The second factor gives −3 and 3. The last factor has no real zero.",
  },
};
const unmatched: Recovery = {
  title: "Find the zero without a partner",
  earlierLesson: "Integrated Math 3, Lesson 3.5",
  step: {
    prompt: "Which pair contains a number and its conjugate?",
    choices: ["2 + 3i and −2 − 3i", "2 + 3i and 2 − 3i", "2 + 3i and −2 + 3i"],
    answer: "2 + 3i and 2 − 3i",
    explanation: "Both real parts are 2. The imaginary parts are opposites, 3 and −3.",
  },
  retry: {
    prompt: "Which number has no conjugate in the list 4 + 7i, 4 − 7i, 4 + 2i?",
    choices: ["4 + 7i", "4 − 7i", "4 + 2i"],
    answer: "4 + 2i",
    explanation: "The terms 7i and −7i cancel. The list has no 4 − 2i to pair with 4 + 2i.",
  },
  returnTask: {
    prompt:
      "A polynomial with real coefficients has zeros 3 − 8i, −3 + 2i and −3 − 2i. Which other zero must it have?",
    choices: ["3 + 8i", "3 + 2i", "−3 + 8i"],
    answer: "3 + 8i",
    choiceChecks: {
      "3 + 2i": "Which zeros in the list already pair with each other?",
      "−3 + 8i": "What real part must the partner of 3 − 8i have?",
    },
    explanation: "The two zeros with real part −3 form a pair. The conjugate of 3 − 8i is 3 + 8i.",
  },
};
const realPart: Recovery = {
  title: "Keep the real part",
  earlierLesson: "Integrated Math 3, Lesson 3.5",
  step: {
    prompt: "What is the real part of −7 + 2i?",
    choices: ["7", "−7", "2"],
    answer: "−7",
    explanation: "In a + bi, the real part is a. Here a is −7.",
  },
  retry: {
    prompt: "What is the real part of the conjugate of 6 − 2i?",
    choices: ["6", "−6", "−2"],
    answer: "6",
    explanation: "The conjugate is 6 + 2i. The real part stays 6.",
  },
  returnTask: {
    prompt:
      "A polynomial with real coefficients has the zero −9 + 2i. Which other zero must it have?",
    choices: ["9 − 2i", "9 + 2i", "−9 − 2i"],
    answer: "−9 − 2i",
    choiceChecks: {
      "9 − 2i": "Does taking the conjugate change the sign of both parts?",
      "9 + 2i": "Which part of −9 + 2i must stay the same?",
    },
    explanation: "Keep the real part −9. Change 2i to −2i. The partner is −9 − 2i.",
  },
};
const imaginaryPart: Recovery = {
  title: "Reverse the sign of the imaginary part",
  earlierLesson: "Integrated Math 3, Lesson 3.5",
  step: {
    prompt: "Which coefficient of i makes −6i + vi equal to zero?",
    choices: ["6", "−6", "0"],
    answer: "6",
    explanation: "The coefficients must add to zero. Use −6 + 6 = 0.",
  },
  retry: {
    prompt: "What is the coefficient of i in the conjugate of 2 + 5i?",
    choices: ["2", "5", "−5"],
    answer: "−5",
    explanation: "The conjugate is 2 − 5i. The coefficient changes from 5 to −5.",
  },
  returnTask: {
    prompt:
      "A polynomial with real coefficients has the zero 7 − 9i. Which other zero must it have?",
    choices: ["7 + 7i", "7 + 9i", "−7 + 9i"],
    answer: "7 + 9i",
    choiceChecks: {
      "7 + 7i": "Do the imaginary parts of 7 − 9i and 7 + 7i add to zero?",
      "−7 + 9i": "If you reverse the sign of the imaginary part, what happens to the real part?",
    },
    explanation: "The coefficient of i changes from −9 to 9. Both zeros have real part 7.",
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
    if (part === "total") return distinct;
  }
  if (row === 776) {
    if (part === "unmatched") return unmatched;
    if (part === "real" || part === "partnerReal") return realPart;
    if (part === "imaginary" || part === "partnerImaginary") return imaginaryPart;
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
