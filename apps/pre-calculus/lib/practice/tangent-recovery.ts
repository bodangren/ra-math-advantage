import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import type { TransferResult } from "./transfer-question";

type Recovery = Omit<LessonCheck, "entry">;

const boundary: Recovery = {
  title: "Locate the nearest vertical ray",
  earlierLesson: "AP Precalculus, Topic 3.2",
  step: {
    prompt:
      "Turn counterclockwise from (1, 0) on the unit circle. At what first positive angle is x zero?",
    choices: ["π/4", "π/2", "π"],
    answer: "π/2",
    explanation: "A quarter turn reaches (0, 1). A full turn is 2π.",
  },
  retry: {
    prompt: "From angle 0, turn clockwise to the first vertical ray. What is the signed angle?",
    choices: ["−π/2", "−π", "π/2"],
    answer: "−π/2",
    explanation: "A clockwise quarter turn is −π/2. It ends at (0, −1).",
  },
  returnTask: {
    prompt: "Which two asymptotes bound the tangent branch through (8π, 0)?",
    choices: ["7π and 9π", "15π/2 and 17π/2", "8π and 9π"],
    answer: "15π/2 and 17π/2",
    choiceChecks: {
      "7π and 9π": "At 7π and 9π, are the unit circle rays vertical or horizontal?",
      "8π and 9π": "Can 8π be a vertical asymptote if the graph includes the point (8π, 0)?",
    },
    explanation: "The nearest vertical rays occur at 8π − π/2 and 8π + π/2.",
  },
};
const checks: Record<string, Recovery> = {
  slope: {
    title: "Divide the vertical coordinate by the horizontal coordinate",
    earlierLesson: "Integrated Math 3, Lesson 9.3",
    step: {
      prompt: "A ray from the origin goes through (4, −7). What is its slope?",
      choices: ["−4/7", "7/4", "−7/4"],
      answer: "−7/4",
      explanation: "The vertical change is −7. Divide by the horizontal change of 4.",
    },
    retry: {
      prompt: "What is the slope from the origin to (−9, 2)?",
      choices: ["−2/9", "−9/2", "2/9"],
      answer: "−2/9",
      explanation: "Divide 2 by −9. The slope is negative.",
    },
    returnTask: {
      prompt: "The unit circle point at angle β is (−5/13, −12/13). What is tan β?",
      choices: ["−12/5", "12/5", "5/12"],
      answer: "12/5",
      choiceChecks: {
        "−12/5": "What sign does the quotient have when both circle coordinates are negative?",
        "5/12": "For the slope of a ray, which coordinate goes in the numerator?",
      },
      explanation:
        "Both coordinates are negative. Divide the vertical coordinate by the horizontal coordinate. The ratio (−12/13)/(−5/13) is 12/5.",
    },
  },
  axes: {
    title: "Distinguish zero slope from undefined slope",
    earlierLesson: "AP Precalculus, Topic 3.2",
    step: {
      prompt: "A terminal ray passes through (0, −1). What is its slope?",
      choices: ["0", "−1", "Undefined"],
      answer: "Undefined",
      explanation: "The horizontal change is zero. Division by zero is undefined.",
    },
    retry: {
      prompt: "A terminal ray passes through (−1, 0). What is its slope?",
      choices: ["0", "−1", "Undefined"],
      answer: "0",
      explanation: "Divide 0 by −1. The result is zero.",
    },
    returnTask: {
      prompt: "What are tan(5π/2) and tan(3π), in order?",
      choices: ["0 and undefined", "Undefined and 0", "Both 0"],
      answer: "Undefined and 0",
      choiceChecks: {
        "0 and undefined":
          "Compare the unit circle points at 5π/2 and 3π. Which point has zero horizontal coordinate?",
        "Both 0": "At 5π/2, is the zero in the numerator or denominator of y/x?",
      },
      explanation: "The first ray is vertical. The second is horizontal.",
    },
  },
  left: boundary,
  right: boundary,
  limit: {
    title: "Check the sign of a ratio near a vertical ray",
    earlierLesson: "AP Precalculus, Topic 3.8",
    step: {
      prompt: "As x approaches 0 through negative values, y approaches 1. What does y/x approach?",
      choices: ["+∞", "−∞", "0"],
      answer: "−∞",
      explanation: "The quotient is negative. Its magnitude increases without bound.",
    },
    retry: {
      prompt: "As x approaches 0 through negative values, y approaches −1. What does y/x approach?",
      choices: ["0", "−∞", "+∞"],
      answer: "+∞",
      explanation: "Both signs are negative. The positive ratio increases without bound.",
    },
    returnTask: {
      prompt: "As θ approaches 3π/2 from the left, what does tan θ approach?",
      choices: ["+∞", "−∞", "0"],
      answer: "+∞",
      choiceChecks: {
        "−∞": "Just before 3π/2, what signs do the circle coordinates have? What sign does their ratio have?",
        "0": "As the angle approaches the vertical ray, does the numerator or denominator of y/x approach zero?",
      },
      explanation:
        "Just before 3π/2 the point is in quadrant III. The negative horizontal coordinate approaches zero and the vertical coordinate approaches −1.",
    },
  },
  adjacent: {
    title: "Find the least positive rotation that repeats a slope",
    earlierLesson: "AP Precalculus, Topic 3.8",
    step: {
      prompt:
        "What is the smallest positive rotation that takes a point on the unit circle to its opposite?",
      choices: ["π/2", "2π", "π"],
      answer: "π",
      explanation: "A half turn gives the opposite point (−x, −y).",
    },
    retry: {
      prompt: "For x ≠ 0, what is (−y)/(−x)?",
      choices: ["−y/x", "y/x", "0"],
      answer: "y/x",
      explanation: "The two negative signs cancel. A half turn preserves the slope.",
    },
    returnTask: {
      prompt:
        "A branch of y = tan θ has center angle −8π. What is the next center angle to its left?",
      choices: ["−10π", "−9π", "−7π"],
      answer: "−9π",
      choiceChecks: {
        "−10π": "Does a half turn already repeat the slope, or do you need a full turn?",
        "−7π": "Which direction on the number line leads to angles smaller than −8π?",
      },
      explanation: "Subtract one period of π radians from −8π.",
    },
  },
};
export function tangentRecovery(row: number, part: string): Recovery | undefined {
  return row === 919 && Object.hasOwn(checks, part) ? checks[part] : undefined;
}

export function needsTangentPractice(result: TransferResult | null) {
  if (!result) return false;
  const relevant = (part: string) => part === "slope" || part === "axes";
  return (
    (result.score < result.maxScore && result.missed.some(relevant)) ||
    result.stepProgress?.some(
      (step) => step.missedAt < result.attempt && step.correct < 3 && relevant(step.partId),
    )
  );
}
