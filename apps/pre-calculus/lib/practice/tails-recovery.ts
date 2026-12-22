import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "../lesson-checks";
import { polynomialsRecovery } from "./polynomials-recovery";
type Recovery = Omit<LessonCheck, "entry">;
const arrows = lessonChecks["1.6"][0];

const left: Recovery = {
  title: "Follow the left arrow away from the origin",
  earlierLesson: arrows.earlierLesson,
  step: arrows.step,
  retry: {
    prompt: "A curve rises without bound as you move left. Which coordinate approaches +∞?",
    choices: ["The input", "The output", "Both"],
    answer: "The output",
    explanation: "Moving left decreases the input. The height of the curve is the output.",
  },
  returnTask: {
    prompt:
      "A graph falls as you trace its left branch from far left toward the origin. The left arrow points up and left. What is the limit as x → −∞?",
    choices: ["0", "−∞", "+∞"],
    answer: "+∞",
    choiceChecks: {
      "0": "Is the curve approaching the horizontal axis as you follow the arrow?",
      "−∞": "Which way do you move along the branch when x decreases?",
    },
    explanation: "Follow the arrow to the left. The height grows without bound in that direction.",
  },
};
const right: Recovery = {
  title: "Follow the right arrow away from the origin",
  earlierLesson: arrows.earlierLesson,
  step: arrows.retry,
  retry: {
    prompt:
      "The right branch of a graph descends without bound as x increases. Which coordinate approaches −∞?",
    choices: ["The input", "The output", "Both"],
    answer: "The output",
    explanation: "The input increases to the right. A descending branch has decreasing output.",
  },
  returnTask: {
    prompt:
      "Both arrows of a polynomial graph point downward. The graph crosses the vertical axis at 8. What is the output limit as x → +∞?",
    choices: ["8", "+∞", "−∞"],
    answer: "−∞",
    choiceChecks: {
      "8": "Which input gives the vertical intercept?",
      "+∞": "What does the downward arrow say about height as the input increases?",
    },
    explanation:
      "The right arrow points down. As x increases without bound, the output decreases without bound.",
  },
};
const intercept: Recovery = {
  title: "Locate the vertical intercept",
  earlierLesson: "Integrated Math 1, Lesson 3.4",
  step: {
    prompt:
      "A graph meets the axes at (−5, 0) and (0, 4). What is the output where it meets the vertical axis?",
    choices: ["0", "4", "−5"],
    answer: "4",
    explanation: "The vertical axis has input zero. Read the output 4 from (0, 4).",
  },
  retry: {
    prompt:
      "A curve crosses the vertical axis two units below the origin. What is its output at input zero?",
    choices: ["2", "−2", "0"],
    answer: "−2",
    explanation: "Two units below the horizontal axis gives an output of −2.",
  },
  returnTask: {
    prompt:
      "A graph has intercepts (−2, 0), (0, −6) and (5, 0). What is the sign of the output at input zero?",
    choices: ["Negative", "Positive", "Zero"],
    answer: "Negative",
    choiceChecks: {
      Positive: "Is the point at x = 0 above the horizontal axis?",
      Zero: "At a vertical intercept, which coordinate must equal zero?",
    },
    explanation: "The vertical intercept is (0, −6). The value −6 is negative.",
  },
};
const evaluate: Recovery = {
  title: "Evaluate the rule at the requested input",
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "If f(t) = t(t − 7), what is f(2)?",
    choices: ["−5", "−10", "10"],
    answer: "−10",
    explanation: "Replace both copies of t with 2. Multiply 2 by −5.",
  },
  retry: {
    prompt: "For g(x) = (x + 4)(x − 2), find g(0).",
    choices: ["0", "2", "−8"],
    answer: "−8",
    explanation: "At zero, the factors are 4 and −2. Their product is −8.",
  },
  returnTask: {
    prompt: "If p(x) = x²(x² − 16), what is p(5)?",
    choices: ["225", "9", "45"],
    answer: "225",
    choiceChecks: {
      "9": "What factor outside the parentheses still needs to multiply 9?",
      "45": "What power of 5 appears outside the parentheses?",
    },
    explanation: "At 5 the factors are 25 and 25 − 16 = 9. Multiply to get 225.",
  },
};
const parity: Recovery = {
  title: "Infer degree parity from the ends",
  earlierLesson: "AP Precalculus, Topic 1.4",
  step: {
    prompt: "Which leading term makes both ends of a polynomial rise?",
    choices: ["3x⁴", "3x³", "−3x⁴"],
    answer: "3x⁴",
    explanation: "The fourth power grows on both ends. The positive factor keeps both ends up.",
  },
  retry: {
    prompt: "The left end rises and the right end falls. Which leading term is possible?",
    choices: ["−2x⁴", "2x³", "−2x³"],
    answer: "−2x³",
    explanation:
      "Opposite ends require odd degree. A negative coefficient makes the right end fall.",
  },
  returnTask: {
    prompt:
      "Both ends of a polynomial fall. It has at least three distinct real zeros. What is the least possible degree?",
    choices: ["3", "4", "6"],
    answer: "4",
    choiceChecks: {
      "3": "Can odd degree give two falling ends?",
      "6": "Would one double zero and two simple zeros already give three distinct zeros?",
    },
    explanation: "The degree is even and at least 3. A quartic such as −x²(x − 1)(x + 1) works.",
  },
};
const coefficient: Recovery = {
  title: "Read the coefficient of the highest power",
  earlierLesson: "AP Precalculus, Topic 1.4",
  step: {
    prompt: "What is the leading coefficient of 8x² − 3x⁴ + 1?",
    choices: ["8", "−3", "4"],
    answer: "−3",
    explanation: "The highest power is x⁴. Its signed multiplier is −3.",
  },
  retry: {
    prompt: "What is the leading coefficient of 5 − x³ + 2x?",
    choices: ["−1", "3", "5"],
    answer: "−1",
    explanation: "The highest power occurs in −x³. Its multiplier is −1.",
  },
  returnTask: {
    prompt: "For 9x³ − 4x⁶ − 2x, which number controls the direction of the right end?",
    choices: ["9", "6", "−4"],
    answer: "−4",
    choiceChecks: {
      "9": "Which term comes first if you reorder the expression by descending powers?",
      "6": "Is 6 the exponent or the multiplier of the leading term?",
    },
    explanation: "The leading term is −4x⁶. Its coefficient −4 makes the right end fall.",
  },
};
const notation: Recovery = {
  title: "Match the input direction and the output limit",
  earlierLesson: "AP Precalculus, Topic 1.6",
  step: {
    prompt: "Which input condition describes movement to the left without bound?",
    choices: ["x → −∞", "x → +∞", "x → 0"],
    answer: "x → −∞",
    explanation: "The horizontal coordinate decreases without bound when you move left.",
  },
  retry: {
    prompt: "In lim(x→+∞) f(x) = −∞, which value describes the output?",
    choices: ["0", "−∞", "+∞"],
    answer: "−∞",
    explanation:
      "Read the output limit after the equals sign. The input tends to positive infinity.",
  },
  returnTask: {
    prompt: "The left arrow points up and left. Which limit describes that arrow?",
    choices: ["lim(x→+∞) f(x) = −∞", "lim(x→−∞) f(x) = +∞", "lim(x→−∞) f(x) = −∞"],
    answer: "lim(x→−∞) f(x) = +∞",
    choiceChecks: {
      "lim(x→+∞) f(x) = −∞": "What sign should appear in the input condition for the left arrow?",
      "lim(x→−∞) f(x) = −∞": "What sign describes the height as the arrow rises without bound?",
    },
    explanation: "Moving left gives x → −∞. Rising without bound gives the output limit +∞.",
  },
};
export function tailsRecovery(row: number, part: string): Recovery | undefined {
  if (row === 873 || row === 875) {
    if (part === "left") return left;
    if (part === "right") return right;
    if (row === 873 && part === "intercept") return intercept;
    if (row === 875 && (part === "near" || part === "far")) return evaluate;
  }
  if (row === 876) {
    if (part === "degree") return parity;
    if (part === "sign") return polynomialsRecovery(867, "right");
    if (part === "contact") return polynomialsRecovery(872, "crossings");
    if (part === "intercept") return evaluate;
  }
  if (row === 877) {
    if (part === "degree") return polynomialsRecovery(868, "degree");
    if (part === "coefficient") return coefficient;
    if (part === "left" || part === "right") return polynomialsRecovery(867, part);
    if (part === "notation") return notation;
  }
  return undefined;
}
