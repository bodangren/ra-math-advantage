import { logarithmsRecovery } from "./logarithms-recovery";
import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { modelingRecovery } from "./modeling-recovery";
type Recovery = Omit<LessonCheck, "entry">;
const intercept: Recovery = {
  title: "Recover an intercept from a point and a slope",
  earlierLesson: "Integrated Math 1, Lesson 5.1",
  step: {
    prompt: "A line has slope 3 and passes through (2, 11). Which equation fits?",
    choices: ["y = 3x + 11", "y = 3x + 5", "y = 3x − 5"],
    answer: "y = 3x + 5",
    explanation: "Use 11 = 3 × 2 + c. Subtract 6 to obtain 5.",
  },
  retry: {
    prompt: "A line passes through (4, 3) with slope −2. What is the vertical intercept?",
    choices: ["11", "−5", "3"],
    answer: "11",
    explanation: "Subtract the product of slope and input from the output. Use 3 − (−8) = 11.",
  },
  returnTask: {
    prompt: "The line z = 0.5x + c passes through (6, 2). Find c.",
    choices: ["2", "5", "−1"],
    answer: "−1",
    explanation: "Subtract 0.5 × 6 from 2. This gives −1.",
    choiceChecks: {
      "2": "Which input belongs to the vertical intercept?",
      "5": "Do you add or subtract the rise to move back to zero?",
    },
  },
};
const undo: Recovery = {
  title: "Exchange a power and its logarithm",
  earlierLesson: "Integrated Math 3, Lesson 6.1",
  step: {
    prompt: "The equation is y = 3^u. Which expression gives u?",
    choices: ["3^y", "log₃(y)", "log₃(u)"],
    answer: "log₃(y)",
    explanation: "The logarithm gives the exponent that produces y.",
  },
  retry: {
    prompt: "Write v = log₅(w) in exponential form.",
    choices: ["w = 5^v", "v = 5^w", "w = v^5"],
    answer: "w = 5^v",
    explanation: "The logarithm v is the exponent. The argument w is the result.",
  },
  returnTask: {
    prompt: "Solve 4^(z − 2) = t for z when t is positive.",
    choices: ["log₄(t) − 2", "4^t + 2", "log₄(t) + 2"],
    answer: "log₄(t) + 2",
    explanation: "Use z − 2 = log₄(t). Add 2 to both sides.",
    choiceChecks: {
      "log₄(t) − 2": "Which operation undoes subtraction of 2?",
      "4^t + 2": "Which function recovers an exponent from a power?",
    },
  },
};
const undoLog: Recovery = {
  title: "Find the inverse of a shifted logarithm",
  earlierLesson: "Integrated Math 3, Lesson 6.1",
  step: {
    prompt: "Solve log₃(u − 4) = v for u.",
    choices: ["3^v − 4", "4 + 3^v", "3^(v + 4)"],
    answer: "4 + 3^v",
    explanation: "Write u − 4 = 3^v. Add 4 to both sides.",
  },
  retry: {
    prompt: "The equation log₅(t − 2) = w gives t − 2 = 5^w. Find t.",
    choices: ["2 + 5^w", "5^w − 2", "5^(w + 2)"],
    answer: "2 + 5^w",
    explanation: "Add 2 to both sides. Then t = 2 + 5^w.",
  },
  returnTask: {
    prompt: "Let g(t) = 3·log₃(t − 5) + 4 for t > 5. Which expression gives g⁻¹(x)?",
    choices: ["3^((x − 4)/3) − 5", "5 + 3^((4 − x)/3)", "5 + 3^((x − 4)/3)"],
    answer: "5 + 3^((x − 4)/3)",
    explanation: "Set x = g(t). Subtract 4 and divide by 3. Then t − 5 = 3^((x − 4)/3). Add 5.",
    choiceChecks: {
      "3^((x − 4)/3) − 5": "Which operation isolates t after you find t − 5?",
      "5 + 3^((4 − x)/3)": "When you subtract 4 from both sides, what replaces x?",
    },
  },
};
const exchange: Recovery = {
  title: "Exchange the domain and range of an inverse",
  earlierLesson: "Integrated Math 1, Lesson 5.6",
  step: {
    prompt: "A one-to-one function has range (3, +∞). Which domain belongs to its inverse?",
    choices: ["(−∞, 3)", "(3, +∞)", "[3, +∞)"],
    answer: "(3, +∞)",
    explanation: "Every original output becomes an inverse input. The value 3 remains excluded.",
  },
  retry: {
    prompt: "The domain of a one-to-one function is (−4, 7]. What is the range of its inverse?",
    choices: ["[−4, 7]", "[−7, 4)", "(−4, 7]"],
    answer: "(−4, 7]",
    explanation: "The original inputs become outputs. Preserve both endpoint conditions.",
  },
  returnTask: {
    prompt:
      "An invertible function has domain (−2, +∞) and range (1, +∞). Which statement holds for its inverse?",
    choices: ["Its inputs exceed 1", "Its outputs exceed 1 only", "Its inputs include 1"],
    answer: "Its inputs exceed 1",
    explanation:
      "The original output interval becomes the input interval. The inverse outputs can be any number above −2.",
    choiceChecks: {
      "Its outputs exceed 1 only": "Which interval describes the original inputs?",
      "Its inputs include 1": "Can 1 occur as an original output?",
    },
  },
};
const power: Recovery = {
  title: "Find the exponent by using a common base",
  earlierLesson: "Integrated Math 2, Lesson 10.7",
  step: {
    prompt: "If 2^t = 32, what is t?",
    choices: ["16", "5", "−5"],
    answer: "5",
    explanation: "Write 32 as 2⁵. Equal powers of 2 have equal exponents.",
  },
  retry: {
    prompt: "If (1/3)^u = 1/9, what is u?",
    choices: ["2", "−2", "3"],
    answer: "2",
    explanation: "Two factors of 1/3 give 1/9.",
  },
  returnTask: {
    prompt: "At what x does (1/2)^(x − 3) equal 1/16?",
    choices: ["1", "4", "7"],
    answer: "7",
    explanation: "Four factors of 1/2 give 1/16. Solve x − 3 = 4 by adding 3.",
    choiceChecks: {
      "1": "How do you undo the subtraction inside the exponent?",
      "4": "Does the number of factors represent x or x − 3?",
    },
  },
};
const exact: Recovery = {
  title: "Isolate an exponent with natural logarithms",
  earlierLesson: "Integrated Math 3, Lesson 6.4",
  step: {
    prompt: "Solve 3^x = 7.",
    choices: ["ln(3)/ln(7)", "ln(7/3)", "ln(7)/ln(3)"],
    answer: "ln(7)/ln(3)",
    explanation: "Taking natural logarithms gives x ln(3) = ln(7). Divide by ln(3).",
  },
  retry: {
    prompt: "Solve 5^(2t) = 11.",
    choices: ["ln(11)/(2 ln(5))", "2 ln(11)/ln(5)", "ln(11)/ln(10)"],
    answer: "ln(11)/(2 ln(5))",
    explanation: "The power rule gives 2t ln(5) = ln(11). Divide by 2 ln(5).",
  },
  returnTask: {
    prompt: "Solve 4^(x + 1) = 13.",
    choices: ["ln(13)/ln(4) + 1", "ln(13)/ln(4) − 1", "ln(4)/ln(13) − 1"],
    answer: "ln(13)/ln(4) − 1",
    explanation: "Use (x + 1)ln(4) = ln(13). Divide by ln(4) and subtract 1.",
    choiceChecks: {
      "ln(13)/ln(4) + 1": "Which operation removes the added 1?",
      "ln(4)/ln(13) − 1": "Which logarithm multiplies the exponent?",
    },
  },
};
const positive: Recovery = {
  title: "Require every logarithm argument to be positive",
  earlierLesson: "AP Precalculus, Topic 2.11",
  step: {
    prompt: "Which inputs give a real value for ln(x − 2)?",
    choices: ["x ≥ 2", "x > 2", "x < 2"],
    answer: "x > 2",
    explanation: "Require x − 2 > 0. The natural logarithm of zero is undefined.",
  },
  retry: {
    prompt: "Which inputs give a real value for log₂(3 − x)?",
    choices: ["x < 3", "x > 3", "x ≤ 3"],
    answer: "x < 3",
    explanation: "Use 3 − x > 0. Add x to both sides to get 3 > x.",
  },
  returnTask: {
    prompt: "Which domain allows both ln(x − 7) and ln(x − 4)?",
    choices: ["x > 4", "x ≥ 7", "x > 7"],
    answer: "x > 7",
    explanation: "Use the intersection of x > 7 and x > 4. The boundary 7 is excluded.",
    choiceChecks: {
      "x > 4": "Does x = 5 work in both logarithms?",
      "x ≥ 7": "Can either argument be zero?",
    },
  },
};
const product: Recovery = {
  title: "Combine a sum of logarithms with a product",
  earlierLesson: "AP Precalculus, Topic 2.12",
  step: {
    prompt: "For positive u and v, combine ln(u) + ln(v).",
    choices: ["ln(uv)", "ln(u + v)", "ln(u/v)"],
    answer: "ln(uv)",
    explanation: "Adding logarithms of the same base gives the logarithm of the product.",
  },
  retry: {
    prompt: "For x > 1, combine ln(x) + ln(x − 1).",
    choices: ["ln(2x − 1)", "ln(x² − x)", "ln(x² − 1)"],
    answer: "ln(x² − x)",
    explanation: "Multiply the arguments to get x(x − 1) = x² − x.",
  },
  returnTask: {
    prompt: "For x > 5, write ln(x + 5) + ln(x − 5) as one logarithm.",
    choices: ["ln(2x)", "ln(x² − 5)", "ln(x² − 25)"],
    answer: "ln(x² − 25)",
    explanation: "Multiply the arguments. The difference of squares gives x² − 25.",
    choiceChecks: {
      "ln(2x)": "Should the arguments be added or multiplied?",
      "ln(x² − 5)": "What is the product of 5 and −5?",
    },
  },
};
const solution: Recovery = {
  title: "Reject roots outside the original log domain",
  earlierLesson: "Integrated Math 3, Lesson 6.2",
  step: {
    prompt: "Which of 3 and −3 solves ln(x) + ln(x) = ln(9)?",
    choices: ["Both", "3 only", "−3 only"],
    answer: "3 only",
    explanation: "Both square to 9. Only 3 is a valid original argument.",
  },
  retry: {
    prompt:
      "The product equation for ln(x − 1) + ln(x + 1) = ln(15) gives x = ±4. Which root works?",
    choices: ["4", "−4", "Both"],
    answer: "4",
    explanation: "At x = 4 the arguments are 3 and 5. At x = −4 both are negative.",
  },
  returnTask: {
    prompt: "Which solution satisfies ln(x − 2) + ln(x − 5) = ln(4)?",
    choices: ["1", "Both 1 and 6", "6"],
    answer: "6",
    explanation: "The product at 6 is 4 × 1. At 1 both arguments are negative. Reject 1.",
    choiceChecks: {
      "1": "Is each original argument positive at that input?",
      "Both 1 and 6": "Does a positive product ensure both factors are positive?",
    },
  },
};
const direction: Recovery = {
  title: "Compare exponents for a decreasing base",
  earlierLesson: "Integrated Math 3, Lesson 5.2",
  step: {
    prompt: "Which exponents satisfy (1/2)^x > (1/2)^3?",
    choices: ["x > 3", "x < 3", "x ≤ 3"],
    answer: "x < 3",
    explanation: "The power decreases as x increases. Strict inequality excludes equality.",
  },
  retry: {
    prompt: "Solve 3^x ≥ 27.",
    choices: ["x ≤ 3", "x > 3", "x ≥ 3"],
    answer: "x ≥ 3",
    explanation: "The base 3 exceeds 1, so keep the comparison with exponent 3. Include equality.",
  },
  returnTask: {
    prompt: "Solve (1/3)^(x + 2) ≤ 1/27.",
    choices: ["x ≥ 1", "x ≤ 1", "x > 1"],
    answer: "x ≥ 1",
    explanation: "Write 1/27 as (1/3)³. Reverse the direction to obtain x + 2 ≥ 3. Subtract 2.",
    choiceChecks: {
      "x ≤ 1": "Does a larger exponent give a larger output for this base?",
      "x > 1": "Does x = 1 satisfy the original inequality?",
    },
  },
};
const value: Recovery = {
  title: "Convert a logarithmic value to a positive argument",
  earlierLesson: "AP Precalculus, Topic 2.9",
  step: {
    prompt: "If log₂(u) = 3, what is u?",
    choices: ["6", "8", "1/8"],
    answer: "8",
    explanation: "Use u = 2³ = 8.",
  },
  retry: {
    prompt: "If log base 1/3 of v is −2, what is v?",
    choices: ["9", "1/9", "−9"],
    answer: "9",
    explanation: "The argument equals (1/3) raised to −2. Take the reciprocal of 1/9.",
  },
  returnTask: {
    prompt: "If log base 1/2 of (x − 3) is −3, find x.",
    choices: ["5", "3.125", "11"],
    answer: "11",
    explanation: "The argument is (1/2) raised to −3, or 8. Solve x − 3 = 8.",
    choiceChecks: {
      "5": "Which operation removes the subtraction of 3?",
      "3.125": "How does a negative exponent affect the fraction?",
    },
  },
};
const interval: Recovery = {
  title: "Intersect a log inequality with its domain",
  earlierLesson: "AP Precalculus, Topic 2.13",
  step: {
    prompt: "For log base 1/2 of u greater than 0, which u values work?",
    choices: ["u > 1", "u < 1", "0 < u < 1"],
    answer: "0 < u < 1",
    explanation: "The logarithm decreases and equals zero at 1. Require u > 0 as well.",
  },
  retry: {
    prompt: "Solve log₂(x − 2) ≤ 2.",
    choices: ["(2, 6]", "[2, 6]", "[6, +∞)"],
    answer: "(2, 6]",
    explanation: "Use 0 < x − 2 ≤ 4. Add 2 to all three expressions.",
  },
  returnTask: {
    prompt: "Solve log base 1/3 of (x − 1) ≥ −1.",
    choices: ["[4, +∞)", "(1, 4]", "[1, 4]"],
    answer: "(1, 4]",
    explanation: "The base below 1 reverses the inequality. Use 0 < x − 1 ≤ 3 and add 1.",
    choiceChecks: {
      "[4, +∞)": "Which direction applies to a decreasing function?",
      "[1, 4]": "At x = 1, what is the logarithm argument?",
    },
  },
};
const quotient: Recovery = {
  title: "Subtract log inputs with the quotient rule",
  earlierLesson: "AP Precalculus, Topic 2.12",
  step: {
    prompt: "Combine ln(18) − ln(6).",
    choices: ["ln(12)", "ln(3)", "ln(108)"],
    answer: "ln(3)",
    explanation: "Divide the arguments to get 18/6 = 3.",
  },
  retry: {
    prompt: "What is log₂(24) − log₂(3)?",
    choices: ["3", "8", "21"],
    answer: "3",
    explanation: "Calculate log₂(24/3) = log₂(8) = 3.",
  },
  returnTask: {
    prompt: "For F(x) = a + b·log₂(x), suppose F(20) − F(5) = 12. What is b?",
    choices: ["3", "12/15", "6"],
    answer: "6",
    explanation: "The input ratio is 4. The log difference is 2. Divide the score change by 2.",
    choiceChecks: {
      "3": "Did you use the ratio or the logarithm of the ratio?",
      "12/15": "Which input scale does the model use?",
    },
  },
};
const predict: Recovery = {
  title: "Recover a positive input from a logarithmic model",
  earlierLesson: "Integrated Math 3, Lesson 6.3",
  step: {
    prompt: "If 3 + 2·log₂(x) = 9, find x.",
    choices: ["3", "8", "64"],
    answer: "8",
    explanation: "Subtract 3 and divide by 2 to get log₂(x) = 3. Raise 2 to 3.",
  },
  retry: {
    prompt: "Solve 15 − 3·log₂(x) = 9.",
    choices: ["4", "1/4", "2"],
    answer: "4",
    explanation: "Divide −6 by −3. The exponent is 2, so x = 4.",
  },
  returnTask: {
    prompt:
      "A sensor gives S(d) = 24 − 5·log₂(d) at positive distances in meters. Which distance gives a score of 9?",
    choices: ["3 meters", "0.125 meters", "8 meters"],
    answer: "8 meters",
    explanation: "Solve −5·log₂(d) = −15. The log is 3, so d = 2³ = 8 meters.",
    choiceChecks: {
      "3 meters": "Is 3 the distance or the exponent?",
      "0.125 meters": "What sign results when you divide two negative numbers?",
    },
  },
};
export function logsolveRecovery(row: number, part: string): Recovery | undefined {
  if (row === 904) {
    if (part === "inverseF") return undo;
    if (part === "inverseG") return undoLog;
    if (part === "domain" || part === "range") return exchange;
  }
  if (row === 905) {
    if (part === "power") return power;
    if (part === "exact") return exact;
    if (part === "boundary") return positive;
    if (part === "product") return product;
    if (part === "solution") return solution;
  }
  if (row === 906) {
    if (part === "threshold") return power;
    if (part === "exponential") return direction;
    if (part === "boundary") return positive;
    if (part === "endpoint") return value;
    if (part === "logarithmic") return interval;
  }
  if (row === 907) {
    if (part === "rate") return quotient;
    if (part === "initial") return intercept;
    if (part === "output") return logarithmsRecovery(903, "check");
    if (part === "input") return predict;
    if (part === "fitA" || part === "fitB") return modelingRecovery(890, "slope");
  }
  return undefined;
}
