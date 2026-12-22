import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { sequencesRecovery } from "./sequences-recovery";
type Recovery = Omit<LessonCheck, "entry">;
const scale: Recovery = {
  title: "Read equal factors on a logarithmic axis",
  earlierLesson: "AP Precalculus, Topic 2.15",
  step: {
    prompt: "Equally spaced vertical marks read 1, 3 and 9. What is the next label?",
    choices: ["12", "15", "27"],
    answer: "27",
    explanation: "Each step multiplies by 3. Multiply 9 by 3.",
  },
  retry: {
    prompt: "The labels are 2, 10 and 50. What is the factor per step?",
    choices: ["8", "5", "40"],
    answer: "5",
    explanation: "Divide 10 by 2 and 50 by 10. Both ratios are 5.",
  },
  returnTask: {
    prompt: "Two equal steps on a logarithmic axis go from 4 to 100. What is the middle label?",
    choices: ["52", "20", "25"],
    answer: "20",
    explanation: "The full factor is 25. The step factor is 5. Multiply 4 by 5.",
    choiceChecks: {
      "52": "Does the scale use equal differences or equal ratios?",
      "25": "How many steps does the full factor cover?",
    },
  },
};
const trend: Recovery = {
  title: "Read the direction of an association",
  earlierLesson: "Integrated Math 1, Lesson 5.3",
  step: {
    prompt:
      "As x increases, the plotted heights are 8, 6, 4 and 2. Which association do they show?",
    choices: ["Positive", "Negative", "None"],
    answer: "Negative",
    explanation: "The heights decrease as x increases.",
  },
  retry: {
    prompt: "A scatter plot contains (1, 4), (2, 6) and (3, 9). What is the direction?",
    choices: ["Positive", "Negative", "None"],
    answer: "Positive",
    explanation: "The points rise from left to right.",
  },
  returnTask: {
    prompt: "At x = 1, 2, 3 and 4 the plotted heights are 6, 3, 2 and 1. Which pattern fits?",
    choices: ["Falling curve", "Rising curve", "Falling straight line"],
    answer: "Falling curve",
    explanation: "The heights fall by 3, then 1, then 1. The points do not lie on one line.",
    choiceChecks: {
      "Rising curve": "In which direction do you read the inputs?",
      "Falling straight line": "Are the drops equal over equal steps?",
    },
  },
};
const fit: Recovery = {
  title: "Test equal ratios against an exponential model",
  earlierLesson: "AP Precalculus, Topic 2.3",
  step: {
    prompt: "The outputs at inputs 0, 1 and 2 are 2, 6 and 18. Which factor works for both steps?",
    choices: ["4", "3", "9"],
    answer: "3",
    explanation: "Divide each output by its predecessor. Both ratios are 3.",
  },
  retry: {
    prompt:
      "Which outputs at consecutive integers fit a decreasing exponential with positive values?",
    choices: ["8, 6, 4", "8, 4, 2", "8, 8, 8"],
    answer: "8, 4, 2",
    explanation: "The factor is 1/2 each time. A constant sequence does not decrease.",
  },
  returnTask: {
    prompt: "At inputs 0, 2 and 4, which outputs fit y = a·b^x with positive a and b and b ≠ 1?",
    choices: ["3, 6, 9", "3, 3, 3", "3, 6, 12"],
    answer: "3, 6, 12",
    explanation: "Both two-unit factors must equal b². Doubling works. A factor of 1 is excluded.",
    choiceChecks: {
      "3, 6, 9": "Do both output ratios agree?",
      "3, 3, 3": "Which positive base gives constant outputs?",
    },
  },
};
const log: Recovery = {
  title: "Recover a logarithm as an exponent",
  earlierLesson: "Integrated Math 3, Lesson 6.3",
  step: {
    prompt: "What is the logarithm of 81 with base 3?",
    choices: ["27", "4", "9"],
    answer: "4",
    explanation: "Use 3 × 3 × 3 × 3 = 81. The exponent is 4.",
  },
  retry: {
    prompt: "What is the logarithm of 1/8 with base 2?",
    choices: ["−3", "3", "−4"],
    answer: "−3",
    explanation: "The reciprocal of 2³ equals 2^(−3).",
  },
  returnTask: {
    prompt: "On a plot of z = log₄(y), which height z represents y = 2?",
    choices: ["2", "8", "1/2"],
    answer: "1/2",
    explanation: "Since the square root of 4 is 2, the exponent is 1/2.",
    choiceChecks: {
      "2": "Does a plotted height give the original output or its logarithm?",
      "8": "Which exponent on 4 produces the required output?",
    },
  },
};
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
  title: "Convert an exponent back to the original value",
  earlierLesson: "AP Precalculus, Topic 2.9",
  step: {
    prompt: "If log₂(y) = 5, what is y?",
    choices: ["10", "32", "25"],
    answer: "32",
    explanation: "Raise the base 2 to the exponent 5.",
  },
  retry: {
    prompt: "If log₃(y) = −2, what is y?",
    choices: ["1/9", "−9", "9"],
    answer: "1/9",
    explanation: "A negative exponent gives the reciprocal of 3².",
  },
  returnTask: {
    prompt: "The base-9 logarithm of a factor is −0.5. What is the factor?",
    choices: ["−3", "3", "1/3"],
    answer: "1/3",
    explanation: "Take the square root of 9 and then the reciprocal.",
    choiceChecks: {
      "−3": "Can a negative number have a real logarithm?",
      "3": "What does the negative sign in the exponent require?",
    },
  },
};
export function semilogRecovery(row: number, part: string): Recovery | undefined {
  if (row === 908) {
    if (part === "tick" || part === "middle") return scale;
    if (part === "shape") return trend;
    if (part === "fit") return fit;
  }
  if (row === 909) {
    if (part === "first") return log;
    if (part === "slope") return sequencesRecovery(891, "difference");
    if (part === "intercept") return intercept;
    if (part === "initial" || part === "base") return undo;
  }
  return undefined;
}
