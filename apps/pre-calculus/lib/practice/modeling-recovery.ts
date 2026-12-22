import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { selectionRecovery } from "./selection-recovery";

type Recovery = Omit<LessonCheck, "entry">;

const inverse: Recovery = {
  title: "Find the constant of inverse variation",
  earlierLesson: "Integrated Math 3, Lesson 7.5",
  step: {
    prompt: "If y varies inversely with x and y = 7 at x = 3, what is the constant?",
    choices: ["7/3", "21", "4"],
    answer: "21",
    explanation: "The product xy stays constant. Multiply 3 by 7 to get 21.",
  },
  retry: {
    prompt: "If y = k/x² and y = 5 at x = 4, what is k?",
    choices: ["80", "20", "5/16"],
    answer: "80",
    explanation: "Multiply by x². The constant is 5 × 16 = 80.",
  },
  returnTask: {
    prompt:
      "Signal strength varies inversely with the square of distance. It is 45 units at 2 meters. What is the strength at 6 meters?",
    choices: ["15", "405", "5"],
    answer: "5",
    choiceChecks: {
      "15": "Which power of the distance ratio belongs in the denominator?",
      "405": "Should strength increase or decrease as the distance grows?",
    },
    explanation: "The constant is 45 × 2² = 180. Divide by 6² to get 5 units.",
  },
};
const combined: Recovery = {
  title: "Place direct and inverse factors in a combined model",
  earlierLesson: "Integrated Math 3, Lesson 7.5",
  step: {
    prompt: "Which rule makes y vary directly with a and inversely with b?",
    choices: ["y = kab", "y = kb/a", "y = ka/b"],
    answer: "y = ka/b",
    explanation: "Put a in the numerator and b in the denominator. Doubling b alone halves y.",
  },
  retry: {
    prompt: "For y = kx²/t, what happens to y if x and t both double?",
    choices: ["It doubles", "It stays the same", "It quadruples"],
    answer: "It doubles",
    explanation: "The numerator grows by a factor of 4. The denominator doubles. Divide 4 by 2.",
  },
  returnTask: {
    prompt:
      "The output varies directly with power and inversely with distance squared. It is 24 when power is 3 and distance is 2. Find the output at power 9 and distance 4.",
    choices: ["36", "18", "288"],
    answer: "18",
    choiceChecks: {
      "36": "By what factor does the square of the distance increase?",
      "288": "Which factor must you divide by when distance increases?",
    },
    explanation:
      "Power triples. Distance squared grows by a factor of 4. The output is 24 × 3 ÷ 4 = 18.",
  },
};
const fit: Recovery = {
  title: "Fit a line to paired data",
  earlierLesson: "Integrated Math 1, Lesson 5.5",
  step: {
    prompt:
      "Use linear regression for inputs 0, 1, 2 and outputs 3, 3, 9. Which line fits by least squares?",
    choices: ["y = 3x + 3", "y = 3x + 2", "y = 2x + 3"],
    answer: "y = 3x + 2",
    explanation:
      "Enter the inputs first and outputs second. The slope is 3. The line must pass through the means (1, 5), so the intercept is 2.",
  },
  retry: {
    prompt:
      "Fit a line for times 0, 2, 4 and heights 11, 4, 3. Which pair gives the slope and intercept in this order?",
    choices: ["−2 and 10", "10 and −2", "−2 and 11"],
    answer: "−2 and 10",
    explanation:
      "Regress height on time. The slope is −2. The point of means is (2, 6), so the intercept is 6 + 4 = 10.",
  },
  returnTask: {
    prompt:
      "Use a calculator to fit y = mx + b for x values 1, 2, 3, 4 and y values 8, 8, 10, 14. Which line is the least squares fit?",
    choices: ["y = 2x + 6", "y = 5x + 2", "y = 2x + 5"],
    answer: "y = 2x + 5",
    choiceChecks: {
      "y = 2x + 6": "Does the line through the endpoints pass through the point of means?",
      "y = 5x + 2": "Which coefficient in the calculator output multiplies the input?",
    },
    explanation:
      "The calculator gives m = 2 and b = 5. The line passes through (2.5, 10). The residuals are 1, −1, −1, 1.",
  },
};
const reliability: Recovery = {
  title: "Compare a prediction input with the data interval",
  earlierLesson: "AP Precalculus, Topic 1.13",
  step: {
    prompt:
      "You measured percentages between weeks 4 and 12. What kind of estimate is a prediction of 60% at week 14?",
    choices: ["Interpolation", "Extrapolation", "Impossible percentage"],
    answer: "Extrapolation",
    explanation:
      "The input 14 exceeds 12. A percentage within bounds can still come from extrapolation.",
  },
  retry: {
    prompt:
      "A model fits the share of seats sold from day 1 to day 8. It predicts 104% on day 10. Why must you reject this value?",
    choices: ["It exceeds 100%", "It is negative", "It is interpolation"],
    answer: "It exceeds 100%",
    explanation:
      "The share of seats sold cannot exceed all the seats. A value above 100% is impossible.",
  },
  returnTask: {
    prompt:
      "You fit a percentage model to observations from hours 2 to 10. It predicts 85% at hour 13. What can you conclude?",
    choices: ["Guaranteed accurate", "Possible but extrapolated", "Outside percentage bounds"],
    answer: "Possible but extrapolated",
    choiceChecks: {
      "Guaranteed accurate": "Does a valid percentage prove the trend continues beyond the data?",
      "Outside percentage bounds":
        "Which numerical interval contains all valid shares expressed as percentages?",
    },
    explanation:
      "The value 85% is possible. Hour 13 exceeds 10. Check new data before you rely on the prediction.",
  },
};
const total: Recovery = {
  title: "Build a total from a starting amount and a rate",
  earlierLesson: "Integrated Math 1, Lesson 5.1",
  step: {
    prompt:
      "A tank contains 30 grams of salt. Each liter you add brings 4 grams. How many grams are present after you add x liters?",
    choices: ["30x + 4", "30 + 4x", "(30 + 4)x"],
    answer: "30 + 4x",
    explanation:
      "At x = 0 the mass is 30 grams. Multiply 4 grams per liter by x liters and add the initial mass.",
  },
  retry: {
    prompt:
      "A tank starts with 7 liters. Each minute adds 3 liters. What volume is present at t minutes?",
    choices: ["7 + 3t", "7t + 3", "3t"],
    answer: "7 + 3t",
    explanation: "Add the original 7 liters to the 3t liters that enter.",
  },
  returnTask: {
    prompt:
      "A tank contains 5 liters and 20 grams of dye. Add x liters with 3 grams of dye per liter. Which expression gives grams per liter after mixing?",
    choices: ["(5 + x)/(20 + 3x)", "(20 + 3x)/5", "(20 + 3x)/(5 + x)"],
    answer: "(20 + 3x)/(5 + x)",
    choiceChecks: {
      "(5 + x)/(20 + 3x)": "Which unit must be in the numerator to give grams per liter?",
      "(20 + 3x)/5": "What happens to the total volume when you add the solution?",
    },
    explanation: "Divide the total mass of dye, 20 + 3x grams, by the total volume, 5 + x liters.",
  },
};
const domain: Recovery = {
  title: "Check the domain against a capacity limit",
  earlierLesson: "Integrated Math 2, Lesson 8.1",
  step: {
    prompt:
      "A 12-liter tank holds 5 liters. You may add x liters without spilling. Which domain applies?",
    choices: ["0 ≤ x ≤ 12", "0 ≤ x ≤ 7", "5 ≤ x ≤ 12"],
    answer: "0 ≤ x ≤ 7",
    explanation: "The available space is 12 − 5 = 7 liters. The added amount can start at zero.",
  },
  retry: {
    prompt: "A tank with 9 liters can hold 15 liters. Can you add 6 liters?",
    choices: ["Yes, it fits exactly", "No, it would spill", "No, the volume must stay below 15"],
    answer: "Yes, it fits exactly",
    explanation: "The final volume is 9 + 6 = 15 liters. The limit includes a full tank.",
  },
  returnTask: {
    prompt:
      "A tank already contains 8 liters. The capacity is 11 liters. Which of the proposed additions −1, 0, 2 and 4 liters are feasible?",
    choices: ["−1, 0 and 2", "0, 2 and 4", "0 and 2"],
    answer: "0 and 2",
    choiceChecks: {
      "−1, 0 and 2": "Can adding liquid decrease the volume?",
      "0, 2 and 4": "How much empty space remains before the addition?",
    },
    explanation: "The addition must lie from 0 through 3 liters. Only 0 and 2 satisfy both limits.",
  },
};
const equation: Recovery = {
  title: "Solve a rational equation and check its denominator",
  earlierLesson: "Integrated Math 3, Lesson 7.6",
  step: {
    prompt: "Solve 18/(x + 2) = 3. Which value is allowed?",
    choices: ["6", "−2", "4"],
    answer: "4",
    explanation:
      "Exclude −2. Multiply by x + 2 to get 18 = 3x + 6. The solution 4 gives a denominator of 6.",
  },
  retry: {
    prompt: "Solve (20 + 2x)/(4 + x) = 3 for x.",
    choices: ["8", "−4", "−8"],
    answer: "8",
    explanation: "Exclude −4. Use 20 + 2x = 12 + 3x. Subtract 2x and then 12 to get x = 8.",
  },
  returnTask: {
    prompt: "Solve (32 + 4x)/(6 + x) = 5 before you apply any context limits.",
    choices: ["−6", "2", "−2"],
    answer: "2",
    choiceChecks: {
      "−6": "Does this value give a nonzero denominator?",
      "−2": "After subtracting 4x from both sides, which side still has x?",
    },
    explanation: "Exclude −6. Use 32 + 4x = 30 + 5x. Then x = 2. Check that 40/8 = 5.",
  },
};
export function modelingRecovery(row: number, part: string): Recovery | undefined {
  if (row === 821) {
    if (part === "constant" || part === "inverse") return inverse;
    if (part === "rule" || part === "combined") return combined;
  }
  if (row === 890) {
    if (part === "slope" || part === "intercept") return fit;
    if (part === "prediction") return selectionRecovery(888, "prediction");
    if (part === "residual") return selectionRecovery(889, "residual");
    if (part === "reliability") return reliability;
  }
  if (row === 962) {
    if (part === "formula") return total;
    if (part === "capacity" || part === "allowed") return domain;
    if (part === "value") return equation;
  }
  return undefined;
}
