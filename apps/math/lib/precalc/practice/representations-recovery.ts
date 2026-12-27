import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "../lesson-checks";
import { rationalRecovery } from "./rational-recovery";

type Recovery = Omit<LessonCheck, "entry">;

const hole: Recovery = {
  title: "Keep the exclusion from a canceled factor",
  earlierLesson: "Integrated Math 3, Lesson 7.1",
  step: {
    prompt: "Which input must stay excluded when you simplify (x + 4)/(x + 4)?",
    choices: ["4", "−4", "0"],
    answer: "−4",
    explanation:
      "At −4 the original denominator equals zero. The simpler rule 1 still needs this restriction.",
  },
  retry: {
    prompt: "Which input does cancellation exclude from (x − 8)(x + 2)/(x − 8)?",
    choices: ["8", "−8", "−2"],
    answer: "8",
    explanation: "The factor x − 8 cancels. Its zero is 8, which stays outside the domain.",
  },
  returnTask: {
    prompt: "At which input does (x + 5)(x − 2)/[(x + 1)(x + 5)] have a hole?",
    choices: ["−1", "2", "−5"],
    answer: "−5",
    explanation: "The factor x + 5 cancels completely. The reduced denominator is nonzero at −5.",
    choiceChecks: {
      "−1": "Which denominator factor remains after cancellation?",
      "2": "Does the original denominator vanish at this input?",
    },
  },
};

const height: Recovery = {
  title: "Evaluate a reduced rule at the missing input",
  earlierLesson: "Integrated Math 3, Lesson 4.1",
  step: {
    prompt: "If g(x) = (x + 3)/(x − 4), what is g(2)?",
    choices: ["5/2", "−5/2", "−2/5"],
    answer: "−5/2",
    explanation: "Substitute 2 into each expression. The ratio is 5/(−2).",
  },
  retry: {
    prompt: "If g(x) = (x − 1)/(x + 5), what is g(−3)?",
    choices: ["2", "−1/2", "−2"],
    answer: "−2",
    explanation: "At −3 the numerator is −4 and the denominator is 2. Divide to get −2.",
  },
  returnTask: {
    prompt:
      "A graph has a hole at x = 4. Its reduced rule is (x − 7)/(x + 2). What is the missing height?",
    choices: ["−1/2", "0", "−2"],
    answer: "−1/2",
    explanation:
      "Use the reduced rule to find the height. At 4 it gives −3/6 = −1/2. The original function remains undefined at 4.",
    choiceChecks: {
      "0": "Does the numerator of the reduced rule vanish at 4?",
      "−2": "Which expression supplies the numerator of the ratio?",
    },
  },
};

const product: Recovery = {
  title: "Multiply the constants of two linear factors",
  earlierLesson: "Integrated Math 2, Lesson 11.3",
  step: {
    prompt: "What is the constant term in (x − 4)(x + 3)?",
    choices: ["−1", "−12", "12"],
    answer: "−12",
    explanation: "Only the product (−4)(3) has no x. It equals −12.",
  },
  retry: {
    prompt: "What is the constant term in (x − 6)(x − 2)?",
    choices: ["12", "−12", "−8"],
    answer: "12",
    explanation: "Multiply the two negative constants to get 12.",
  },
  returnTask: {
    prompt: "A monic quadratic has zeros −2 and 9. What is its constant term?",
    choices: ["18", "−7", "−18"],
    answer: "−18",
    explanation: "The factors are x + 2 and x − 9. Their constants give 2(−9) = −18.",
    choiceChecks: {
      "18": "Do the two factors have constants with the same sign?",
      "−7": "Which terms in the product have no factor of x?",
    },
  },
};

const zero: Recovery = {
  title: "Build a linear factor from a zero",
  earlierLesson: "Integrated Math 3, Lesson 1.4",
  step: {
    prompt: "Which factor has zero −6?",
    choices: ["x − 6", "x + 6", "6x"],
    answer: "x + 6",
    explanation: "Substitute −6. The sum −6 + 6 equals zero.",
  },
  retry: {
    prompt: "If x + a vanishes at 8, what is a?",
    choices: ["8", "0", "−8"],
    answer: "−8",
    explanation: "Solve 8 + a = 0 by subtracting 8.",
  },
  returnTask: {
    prompt: "The function (x + d)/(x + 4) has a zero at −9. What is d?",
    choices: ["9", "−9", "4"],
    answer: "9",
    explanation: "The denominator at −9 is −5. Solve −9 + d = 0 to obtain d = 9.",
    choiceChecks: {
      "−9": "What value does the numerator give if you add two negative numbers?",
      "4": "What happens to the function if the two factors are identical?",
    },
  },
};

// Keep the original title so that previously shared answers remain attached to the same step.
const denominator: Recovery = {
  title: lessonChecks["1.10"][0].title,
  earlierLesson: "Integrated Math 3, Lesson 7.4",
  step: {
    prompt: "Where is the vertical asymptote of (x + 3)/[(x + 3)(x − 6)]?",
    choices: ["x = −3", "x = −6", "x = 6"],
    answer: "x = 6",
    explanation:
      "Cancel x + 3. The remaining denominator x − 6 is zero at 6. The excluded input −3 gives a hole.",
  },
  retry: {
    prompt: "The reduced rule is 7/(x + 5). Where is the vertical asymptote?",
    choices: ["x = 5", "x = −5", "x = 7"],
    answer: "x = −5",
    explanation: "Set the denominator equal to zero. Subtract 5 from both sides of x + 5 = 0.",
  },
  returnTask: {
    prompt: "The reduced function (x − 2)/(x + e) has a vertical asymptote at x = −8. Find e.",
    choices: ["8", "−8", "2"],
    answer: "8",
    explanation:
      "At x = −8 the denominator must be zero. Use −8 + 8 = 0. The numerator is −10, so the factor cannot cancel.",
    choiceChecks: {
      "−8": "What value must you add to −8 to get zero?",
      "2": "Which expression must be zero at the vertical asymptote?",
    },
  },
};

const leading: Recovery = {
  title: "Divide the leading terms at each step",
  earlierLesson: "Integrated Math 3, Lesson 2.4",
  step: {
    prompt: "What is 5x³ divided by x for x ≠ 0?",
    choices: ["5x", "5x²", "5x³"],
    answer: "5x²",
    explanation: "Cancel one factor of x. Two factors remain.",
  },
  retry: {
    prompt: "Which term comes first when you divide 7x³ − x by x + 3?",
    choices: ["7x²", "−7x²", "7x"],
    answer: "7x²",
    explanation: "Divide 7x³ by the leading term x. This gives 7x².",
  },
  returnTask: {
    prompt:
      "In long division by x − 2, the current dividend is −9x + 4. What quotient term comes next?",
    choices: ["4", "−9x", "−9"],
    answer: "−9",
    explanation:
      "Divide −9x by x. Multiplying −9 by the divisor gives the required leading term −9x.",
    choiceChecks: {
      "4": "Which term has the highest degree in the current dividend?",
      "−9x": "What power of x would you get if you multiplied this term by x?",
    },
  },
};

const subtraction: Recovery = {
  title: "Subtract all terms of the product",
  earlierLesson: "Integrated Math 2, Lesson 11.1",
  step: {
    prompt: "In 0x² − (−6x²), what is the coefficient of x²?",
    choices: ["6", "−6", "0"],
    answer: "6",
    explanation: "Subtracting a negative term adds its opposite. The coefficient is 0 + 6.",
  },
  retry: {
    prompt: "What is the coefficient of x² in (x³ + 2x²) − (x³ − 5x²)?",
    choices: ["−3", "−7", "7"],
    answer: "7",
    explanation: "The cubic terms cancel. The square terms give 2 − (−5) = 7.",
  },
  returnTask: {
    prompt: "Subtract 3x²(x + 4) from 3x³ + 2x. What is the new coefficient of x²?",
    choices: ["12", "−12", "−10"],
    answer: "−12",
    explanation: "The product is 3x³ + 12x². The coefficient of x² becomes 0 − 12 = −12.",
    choiceChecks: {
      "12": "How does the subtraction change the sign of the product term in x²?",
      "−10": "Can the term 2x change the coefficient of x²?",
    },
  },
};

const remainder: Recovery = {
  title: "Find the remainder after the final subtraction",
  earlierLesson: "Integrated Math 3, Lesson 2.4",
  step: {
    prompt: "What remains after you subtract x + 3 from x + 8?",
    choices: ["11", "−5", "5"],
    answer: "5",
    explanation: "The x terms cancel. The constants give 8 − 3 = 5.",
  },
  retry: {
    prompt: "What is the remainder when you divide 2x + 1 by x − 3?",
    choices: ["−5", "7", "2"],
    answer: "7",
    explanation: "Subtract 2(x − 3) from 2x + 1. The remainder is 1 − (−6) = 7.",
  },
  returnTask: {
    prompt:
      "At the last step of division by x + 4, the current dividend is 3x − 2. What is the remainder?",
    choices: ["−14", "10", "−2"],
    answer: "−14",
    explanation: "Subtract 3(x + 4) from 3x − 2. The remaining constant is −2 − 12 = −14.",
    choiceChecks: {
      "10": "Do you add or subtract the final product?",
      "−2": "What constant comes from multiplying the divisor by 3?",
    },
  },
};
const linear: Recovery = {
  title: "Add the two cross terms",
  earlierLesson: "Integrated Math 2, Lesson 11.3",
  step: {
    prompt: "What is the coefficient of x in (x + 2)(x − 7)?",
    choices: ["−14", "−5", "5"],
    answer: "−5",
    explanation: "The cross terms are −7x and 2x. Add them to get −5x.",
  },
  retry: {
    prompt: "What is the coefficient of x in (x − 3)(x + 8)?",
    choices: ["5", "−24", "−5"],
    answer: "5",
    explanation: "The cross terms add to 8x − 3x = 5x.",
  },
  returnTask: {
    prompt: "A quadratic x² + bx + c has zeros −6 and 4. What is b?",
    choices: ["−2", "−24", "2"],
    answer: "2",
    explanation: "Use (x + 6)(x − 4). The cross terms give 6x − 4x = 2x.",
    choiceChecks: {
      "−2": "Which signs do the constants have in the factors for these zeros?",
      "−24": "Which terms in the product contain exactly one x?",
    },
  },
};

const pascal: Recovery = {
  title: "Select the Pascal entry for a power",
  earlierLesson: "Integrated Math 3, Lesson 2.5",
  step: {
    prompt: "Row 4 is 1, 4, 6, 4, 1. What is the coefficient of x² in (1 + x)⁴?",
    choices: ["4", "1", "6"],
    answer: "6",
    explanation: "Start at x⁰ on the left. The third entry corresponds to x².",
  },
  retry: {
    prompt: "In (1 + x)⁵, what is the coefficient of x³?",
    choices: ["10", "5", "15"],
    answer: "10",
    explanation: "Row 5 is 1, 5, 10, 10, 5, 1. Position 3 gives 10 when you start at zero.",
  },
  returnTask: {
    prompt: "Which Pascal entry counts the ways to get x² in (3x + 2)⁶?",
    choices: ["6", "15", "20"],
    answer: "15",
    explanation: "Choose two of six factors to supply x. There are 6 × 5 ÷ 2 = 15 pairs.",
    choiceChecks: {
      "6": "How many factors must supply x for a square?",
      "20": "Which power of x corresponds to the middle entry of row 6?",
    },
  },
};

const scaled: Recovery = {
  title: "Include the powers of both binomial terms",
  earlierLesson: "Integrated Math 3, Lesson 2.5",
  step: {
    prompt: "What is the coefficient of x² in (2x)²(−3)?",
    choices: ["−6", "−12", "12"],
    answer: "−12",
    explanation: "Square 2 to get 4. Multiply by −3 to get −12.",
  },
  retry: {
    prompt: "What is the coefficient of x³ in 4(2x)³(−2)?",
    choices: ["−64", "−16", "64"],
    answer: "−64",
    explanation: "The product of the constants is 4 × 8 × (−2) = −64.",
  },
  returnTask: {
    prompt: "What is the coefficient of x² in (3x − 2)⁴?",
    choices: ["−216", "24", "216"],
    answer: "216",
    explanation: "The term is 6(3x)²(−2)². Its coefficient is 6 × 9 × 4 = 216.",
    choiceChecks: {
      "−216": "What is the sign of the square of the constant?",
      "24": "What factor comes from squaring the coefficient of x?",
    },
  },
};

const identity: Recovery = {
  title: "Use substitution to sum polynomial coefficients",
  earlierLesson: "Integrated Math 3, Lesson 3.3",
  step: {
    prompt:
      "Use the identity (2x + 1)² = 4x² + 4x + 1. What is the sum of the coefficients on the right? Check by substitution.",
    choices: ["8", "9", "1"],
    answer: "9",
    explanation:
      "At x = 1 each power equals 1. The right side gives the sum of the coefficients, 4 + 4 + 1. The left side gives (2 + 1)² = 9.",
  },
  retry: {
    prompt: "What is 6x² + 2x + 3 at x = −1?",
    choices: ["11", "3", "7"],
    answer: "7",
    explanation: "The square equals 1. The linear term changes sign. Add 6 − 2 + 3.",
  },
  returnTask: {
    prompt: "For P(x) = a + bx + cx² + dx³, which value always equals a − b + c − d?",
    choices: ["P(1)", "P(−1)", "P(0)"],
    answer: "P(−1)",
    explanation:
      "At −1 the even powers equal 1 and the odd powers equal −1. This gives a − b + c − d.",
    choiceChecks: {
      "P(1)": "Which terms change sign at this input?",
      "P(0)": "What happens to every positive power of x at this input?",
    },
  },
};

export function representationsRecovery(row: number, part: string): Recovery | undefined {
  if (row === 818 || row === 885) {
    if (part === "hole") return hole;
    if (part === "pole") return rationalRecovery(881, "pole");
    if (row === 818 && part === "height") return height;
    if (row === 885 && part === "zero") return rationalRecovery(879, "zero");
  }
  if (row === 883) {
    if (part === "linear") return linear;
    if (part === "constant") return product;
    if (part === "numerator") return zero;
    if (part === "denominator") return denominator;
  }
  if (row === 767) {
    if (part === "first" || part === "constant") return leading;
    if (part === "subtraction") return subtraction;
  }
  if ((row === 767 || row === 885) && part === "remainder") return remainder;
  if (row === 884) {
    if (part === "pascal") return pascal;
    if (part === "coefficient") return scaled;
    if (part === "identity") return identity;
  }
  return undefined;
}
