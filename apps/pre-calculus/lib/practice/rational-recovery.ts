import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "../lesson-checks";

type Recovery = Omit<LessonCheck, "entry">;
const ends: Recovery = {
  title: "Divide the leading terms",
  earlierLesson: "Integrated Math 3, Lesson 2.1",
  step: lessonChecks["1.7"][0].step,
  retry: lessonChecks["1.7"][0].retry,
  returnTask: {
    prompt:
      "As x → −∞, what limits do x/(x² + 1), (6x² + 1)/(2x² + 3) and −x³/(x² + 1) have, in order?",
    choices: ["0, 3, −∞", "0, 3, +∞", "0, 6, +∞", "1, 3, +∞"],
    answer: "0, 3, +∞",
    choiceChecks: {
      "0, 3, −∞": "What sign does −x have when x is negative?",
      "0, 6, +∞": "Which leading coefficient divides 6 in the middle quotient?",
      "1, 3, +∞": "How does 1/x behave for large negative inputs?",
    },
    explanation:
      "The leading terms give 1/x, 3 and −x. As x decreases without bound, these approach zero, three and positive infinity.",
  },
};
const zero: Recovery = {
  title: "Test each numerator zero in the original denominator",
  earlierLesson: "Integrated Math 3, Lesson 7.4",
  step: lessonChecks["1.8"][0].step,
  retry: lessonChecks["1.8"][0].retry,
  returnTask: {
    prompt: "Which inputs give zero for (x² − 81)/[(x + 9)(x − 6)]?",
    choices: ["−9 and 9", "−9", "9", "6"],
    answer: "9",
    choiceChecks: {
      "−9 and 9": "Does the original denominator allow both numerator roots?",
      "−9": "What happens to x + 9 at that input?",
      "6": "Which part of the fraction vanishes at 6?",
    },
    explanation:
      "Factor x² − 81 as (x − 9)(x + 9). The denominator excludes −9 and 6. Only 9 gives zero.",
  },
};
const domain: Recovery = {
  title: "Keep restrictions when canceling",
  earlierLesson: "Integrated Math 3, Lesson 7.1",
  step: {
    prompt: "Which input makes 4/(x + 8) undefined?",
    choices: ["8", "−8", "4"],
    answer: "−8",
    explanation: "At −8 the denominator is zero.",
  },
  retry: {
    prompt: "Which input stays excluded when you simplify (x − 11)/(x − 11)?",
    choices: ["0", "−11", "11"],
    answer: "11",
    explanation: "The original denominator vanishes at 11.",
  },
  returnTask: {
    prompt: "Which inputs must you exclude for (x² − 4)/[(x − 2)(x + 7)]?",
    choices: ["−7 only", "−2 and 2", "−7 and 2"],
    answer: "−7 and 2",
    choiceChecks: {
      "−7 only": "What restriction came from the factor you canceled?",
      "−2 and 2": "Which polynomial determines the excluded inputs?",
    },
    explanation: "The denominator is zero at −7 and 2. Canceling x − 2 does not restore 2.",
  },
};
const { title, earlierLesson, step, retry, returnTask } = lessonChecks["1.8"][0];
const intervals: Recovery = { title, earlierLesson, step, retry, returnTask };
const solution: Recovery = {
  title: "Combine sign intervals and allowed zeros",
  earlierLesson: "Integrated Math 3, Lesson 7.6",
  step: {
    prompt:
      "Solve f(x) ≥ 0. The function is positive on (−2, 3) and (3, ∞). It is zero at 3, undefined at −2 and negative elsewhere.",
    choices: ["(−2, 3) ∪ (3, ∞)", "(−2, ∞)", "[−2, ∞)"],
    answer: "(−2, ∞)",
    explanation:
      "Include 3 because equality is allowed. This joins the two positive intervals. Keep −2 out because the function is undefined there.",
  },
  retry: {
    prompt:
      "Solve g(x) ≥ 0. The function is positive for x > 2, zero at −5 and undefined at 2. All other values are negative.",
    choices: ["{−5} ∪ (2, ∞)", "(2, ∞)", "[−5, ∞)"],
    answer: "{−5} ∪ (2, ∞)",
    explanation:
      "Include the isolated zero at −5. Values on both sides of −5 are negative. Use braces for this single input.",
  },
  returnTask: {
    prompt:
      "Solve −(x − 4)²(x + 6)/[(x − 1)(x + 6)] ≥ 0. The expression is positive for x < 1 except at the hole at −6. It is zero at 4 and negative at all other inputs above 1.",
    choices: ["(−∞, 1) ∪ {4}", "(−∞, −6) ∪ (−6, 1)", "(−∞, −6) ∪ (−6, 1) ∪ {4}"],
    answer: "(−∞, −6) ∪ (−6, 1) ∪ {4}",
    choiceChecks: {
      "(−∞, 1) ∪ {4}": "Which input below 1 makes the original denominator zero?",
      "(−∞, −6) ∪ (−6, 1)": "Does equality include a zero with negative values on both sides?",
    },
    explanation:
      "Split the positive interval at the hole. Exclude 1 because the denominator is zero. Include 4 as a single point.",
  },
};
const signs: Recovery = {
  title: "Test the signs of the factors on each interval",
  earlierLesson: "AP Precalculus, Topic 1.5",
  step: {
    prompt: "What sign does (x + 6)² have just to the left of −6?",
    choices: ["Negative", "Positive", "Zero"],
    answer: "Positive",
    explanation: "A nonzero real square is positive.",
  },
  retry: {
    prompt: "What is the sign of (x − 7)²(x + 1) at x = −2?",
    choices: ["Negative", "Positive", "Zero"],
    answer: "Negative",
    explanation: "The square is positive and x + 1 is negative.",
  },
  returnTask: {
    prompt:
      "For (x − 3)²/(x + 8), what are the signs on the intervals separated by −8 and 3 from left to right?",
    choices: ["−, +, −", "+, −, −", "−, +, +"],
    answer: "−, +, +",
    choiceChecks: {
      "−, +, −": "Does the squared factor change sign at 3?",
      "+, −, −": "What sign does the denominator have at −9?",
    },
    explanation:
      "The numerator is positive on all three open intervals. The denominator changes from negative to positive at −8.",
  },
};
const cancellation: Recovery = {
  title: "Count denominator factors after cancellation",
  earlierLesson: "Integrated Math 3, Lesson 7.1",
  step: {
    prompt: "For t ≠ 0, simplify t²/t³.",
    choices: ["t", "1/t", "1"],
    answer: "1/t",
    explanation: "Cancel two factors of t. One remains in the denominator.",
  },
  retry: {
    prompt: "For x ≠ 4, simplify (x − 4)/(x − 4)³.",
    choices: ["1", "(x − 4)²", "1/(x − 4)²"],
    answer: "1/(x − 4)²",
    explanation: "Cancel one factor. Two copies remain below the fraction bar.",
  },
  returnTask: {
    prompt:
      "For (x² − 1)/[(x + 1)³(x − 1)], where is the vertical asymptote and what exponent remains in the denominator?",
    choices: ["x = 1, exponent 2", "x = −1, exponent 2", "x = −1, exponent 3"],
    answer: "x = −1, exponent 2",
    choiceChecks: {
      "x = 1, exponent 2": "After factoring x² − 1, which factor cancels completely?",
      "x = −1, exponent 3": "How many copies of x + 1 cancel with the numerator?",
    },
    explanation: "Cancel (x + 1)(x − 1). The remaining denominator is (x + 1)². It vanishes at −1.",
  },
};
const left: Recovery = {
  title: "Approach the vertical asymptote from smaller inputs",
  earlierLesson: "Integrated Math 3, Lesson 7.3",
  step: {
    prompt: "Evaluate 1/x at x = −0.1.",
    choices: ["10", "−10", "−0.1"],
    answer: "−10",
    explanation: "The reciprocal of −1/10 is −10.",
  },
  retry: {
    prompt: "Find 2/(x − 6) at x = 5.99.",
    choices: ["200", "−20", "−200"],
    answer: "−200",
    explanation: "The denominator is −0.01. Divide 2 by −0.01.",
  },
  returnTask: {
    prompt: "What is the limit of −4/(x + 10) as x → −10⁻?",
    choices: ["−∞", "+∞", "0"],
    answer: "+∞",
    choiceChecks: {
      "−∞": "Which signs do the numerator and denominator have at −10.01?",
      "0": "As the denominator approaches zero, does the magnitude of the quotient grow or shrink?",
    },
    explanation:
      "The denominator approaches zero through negative values. The negative numerator gives a positive quotient that grows without bound.",
  },
};
const right: Recovery = {
  title: "Approach the vertical asymptote from larger inputs",
  earlierLesson: "Integrated Math 3, Lesson 7.3",
  step: {
    prompt: "Evaluate 1/x at x = 0.01.",
    choices: ["0.01", "−100", "100"],
    answer: "100",
    explanation: "The reciprocal of 1/100 is 100.",
  },
  retry: {
    prompt: "Find −3/(x + 2) at x = −1.9.",
    choices: ["−30", "30", "−3"],
    answer: "−30",
    explanation: "The denominator is 0.1. Divide −3 by 0.1.",
  },
  returnTask: {
    prompt: "What is the limit of −5/(x − 9)² as x → 9⁺?",
    choices: ["+∞", "0", "−∞"],
    answer: "−∞",
    choiceChecks: {
      "+∞": "What is the sign of a negative number divided by a positive square?",
      "0": "What happens to the magnitude when you divide 5 by smaller positive numbers?",
    },
    explanation:
      "The square approaches zero through positive values. The quotient stays negative and falls without bound.",
  },
};
export function rationalRecovery(row: number, part: string): Recovery | undefined {
  if (row === 878 && ["a", "b", "c"].includes(part)) return ends;
  if (row === 879) {
    if (part === "zero") return zero;
    if (part === "lower" || part === "upper") return domain;
  }
  if (row === 880) {
    if (part === "signs") return signs;
    if (part === "solution") return solution;
    if (["first", "middle", "last"].includes(part)) return intervals;
  }
  if (row === 881 && ["hole", "pole", "count"].includes(part)) return cancellation;
  if (row === 882) {
    if (part === "left" || part === "second-left") return left;
    if (part === "right" || part === "second-right") return right;
  }
  return undefined;
}
