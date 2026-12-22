import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "../lesson-checks";

type Recovery = Omit<LessonCheck, "entry">;
const prediction: Recovery = {
  title: "Evaluate the line of fit at the given time",
  earlierLesson: "Integrated Math 1, Lesson 5.3",
  step: {
    prompt:
      "A line of fit predicts height in centimeters as H(t) = 6 + 2t. What is the predicted height after 5 weeks?",
    choices: ["10 cm", "16 cm", "40 cm"],
    answer: "16 cm",
    explanation: "Use 5 for t. The height is 6 + 2 × 5 = 16 cm.",
  },
  retry: {
    prompt:
      "A line of fit gives charge as C(t) = 92 − 4t percent after t hours. What does it predict after 6 hours?",
    choices: ["68%", "24%", "88%"],
    answer: "68%",
    explanation: "Subtract 4 × 6 = 24 from the initial 92 to get 68 percent.",
  },
  returnTask: {
    prompt:
      "A line of fit predicts volume in liters as V(t) = 13 + 7t after t minutes. What does the model predict after 4 minutes?",
    choices: ["28 L", "80 L", "41 L"],
    answer: "41 L",
    choiceChecks: {
      "28 L": "Which term represents the volume at the start?",
      "80 L": "Which term contains the time variable?",
    },
    explanation: "The initial volume is 13 liters. Add 7 × 4 = 28 liters to get 41 liters.",
  },
};
const location: Recovery = {
  title: "Compare the input with the observed interval",
  earlierLesson: "Integrated Math 3, Lesson 6.4",
  step: {
    prompt: "A model uses observations at ages 4, 7 and 11. Which age requires interpolation?",
    choices: ["2", "12", "8"],
    answer: "8",
    explanation: "Only 8 is between the first and last observed ages.",
  },
  retry: {
    prompt: "A scientist measures mass at hours 3, 6 and 10. Which time requires extrapolation?",
    choices: ["1", "4", "8"],
    answer: "1",
    explanation:
      "Hour 1 comes before the first observation. Extrapolation can go in either direction.",
  },
  returnTask: {
    prompt:
      "Measurements at days 5, 8 and 12 give heights of 18, 24 and 32 cm. Which of days 2, 7 and 15 require extrapolation?",
    choices: ["Day 15 only", "Days 2 and 15", "All three days"],
    answer: "Days 2 and 15",
    choiceChecks: {
      "Day 15 only": "How does the earliest requested day compare with the first observation?",
      "All three days": "Which interval describes the inputs, the days or the heights?",
    },
    explanation:
      "The observations span days 5 through 12. Day 2 is earlier and day 15 is later. Day 7 requires interpolation.",
  },
};
const validity: Recovery = {
  title: "Check the operating limits of a model",
  earlierLesson: "Integrated Math 1, Lesson 5.5",
  step: {
    prompt:
      "A fitted line describes a freezer while it runs from minute 2 through minute 9. Which time is outside its operating interval?",
    choices: ["Minute 3", "Minute 11", "Minute 6"],
    answer: "Minute 11",
    explanation:
      "The freezer stops at minute 9. A model that assumes it is running cannot justify a prediction at minute 11.",
  },
  retry: {
    prompt:
      "A tank holds 40 liters. A line of fit predicts 45 liters in the tank at noon. How should you use this estimate?",
    choices: ["Reject it", "Round it to 50", "Accept it"],
    answer: "Reject it",
    explanation: "The tank cannot hold more than 40 liters. The estimate exceeds its capacity.",
  },
  returnTask: {
    prompt:
      "A pump fills a tank from minute 1 through minute 8. A model assumes constant inflow while the pump runs. At which times is that assumption possible?",
    choices: ["Minutes 2 and 9", "Minutes 3 and 6", "Minutes 0 and 4"],
    answer: "Minutes 3 and 6",
    choiceChecks: {
      "Minutes 2 and 9": "When does the pump stop?",
      "Minutes 0 and 4": "When does the pump start?",
    },
    explanation: "Both 3 and 6 belong to [1, 8]. Minute 0 is too early and minute 9 is too late.",
  },
};
const rate: Recovery = {
  title: "Calculate a rate from a table",
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt: "The inputs are 2 and 6. The outputs are 8 and 20. What is the average rate of change?",
    choices: ["12", "3", "4"],
    answer: "3",
    explanation: "Divide the output change of 12 by the input change of 4 to get 3.",
  },
  retry: {
    prompt:
      "The inputs are 4 and 9. The outputs are 21 and 11. What is the average rate of change?",
    choices: ["2", "−10", "−2"],
    answer: "−2",
    explanation: "The output change is −10. Divide by the width 5 to get −2.",
  },
  returnTask: {
    prompt:
      "Inputs 1, 4 and 8 give outputs 19, 7 and 15. What is the average rate over the first interval?",
    choices: ["−4", "−12", "2"],
    answer: "−4",
    choiceChecks: {
      "−12": "What is the width of the first interval?",
      "2": "Which two outputs belong to the first interval?",
    },
    explanation: "Use the first two pairs. The rate is (7 − 19)/(4 − 1) = −4.",
  },
};
const spacing: Recovery = {
  title: "Find equal input steps before using differences",
  earlierLesson: "AP Precalculus, Topic 1.3",
  step: lessonChecks["1.3"][0].step,
  retry: lessonChecks["1.3"][0].retry,
  returnTask: {
    prompt:
      "Inputs 0, 2, 5, 8 and 11 have outputs 1, 5, 26, 65 and 122. Which longest consecutive set has equal input steps?",
    choices: ["First four", "All five", "Last four"],
    answer: "Last four",
    choiceChecks: {
      "First four": "Do the first two intervals have the same width?",
      "All five": "What changes when you subtract consecutive inputs?",
    },
    explanation:
      "The widths are 2, 3, 3 and 3. Use the inputs 2, 5, 8 and 11 for ordinary successive differences.",
  },
};
const family: Recovery = {
  title: "Choose the degree from successive differences",
  earlierLesson: "AP Precalculus, Topic 1.3",
  step: {
    prompt: "Inputs 2, 4, 6 and 8 give outputs 13, 9, 5 and 1. Which model has the least degree?",
    choices: ["Quadratic", "Linear", "Cubic"],
    answer: "Linear",
    explanation:
      "Each input step is 2. Each output change is −4, so the rate stays at −2. A line fits.",
  },
  retry: {
    prompt:
      "Inputs 0, 3, 6 and 9 give outputs 10, 7, 10 and 19. Which differences first become constant and nonzero?",
    choices: ["First", "Second", "Neither"],
    answer: "Second",
    explanation:
      "The first differences are −3, 3 and 9. Both second differences are 6. The pattern supports a quadratic.",
  },
  returnTask: {
    prompt:
      "Inputs 0, 1, 2, 3 and 4 have outputs 3, 4, 11, 30 and 67. What is the least polynomial degree that fits every pair?",
    choices: ["1", "3", "2"],
    answer: "3",
    choiceChecks: {
      "1": "Do the output changes stay constant?",
      "2": "How do the changes from 1 to 7 and from 7 to 19 compare?",
    },
    explanation:
      "First differences are 1, 7, 19 and 37. Second differences are 6, 12 and 18. Third differences are 6 and 6. The cubic x³ + 3 fits all five points.",
  },
};
const residual: Recovery = {
  title: "Subtract the prediction from the observation",
  earlierLesson: "Integrated Math 1, Lesson 5.5",
  step: lessonChecks["2.6"][0].step,
  retry: lessonChecks["2.6"][0].retry,
  returnTask: {
    prompt:
      "At x = 2 and 6, the observations are 19 and 27. A model predicts 21 and 24. What are the signed residuals in order?",
    choices: ["2, −3", "2, 3", "−2, 3"],
    answer: "−2, 3",
    choiceChecks: {
      "2, −3": "Which value comes first in each subtraction?",
      "2, 3": "What sign should the residual have when the prediction exceeds the observation?",
    },
    explanation:
      "Subtract each prediction from its observation. The residuals are 19 − 21 = −2 and 27 − 24 = 3.",
  },
};
export function selectionRecovery(row: number, part: string): Recovery | undefined {
  if (row === 888) {
    if (part === "prediction") return prediction;
    if (part === "location") return location;
    if (part === "validity") return validity;
  }
  if (row === 889) {
    if (part === "rate") return rate;
    if (part === "spacing") return spacing;
    if (part === "family") return family;
    if (part === "residual") return residual;
  }
  return undefined;
}
