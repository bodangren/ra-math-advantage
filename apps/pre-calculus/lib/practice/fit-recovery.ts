import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { selectionRecovery } from "./selection-recovery";

type Recovery = Omit<LessonCheck, "entry">;
const amount: Recovery = {
  title: "Evaluate a power before the remaining operations",
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "If f(x) = 5 × 2^x, what is f(3)?",
    choices: ["30", "40", "1000"],
    answer: "40",
    explanation: "Use 2³ = 8 first. Multiply by 5 to get 40.",
  },
  retry: {
    prompt: "If h(x) = 4 + 3 × 2^x, what is h(2)?",
    choices: ["28", "40", "16"],
    answer: "16",
    explanation: "Evaluate 2² first. Multiply 4 by 3 and add 4.",
  },
  returnTask: {
    prompt: "A meter reads R(t) = 6 + 8(0.5)^t volts. What does it read after two time units?",
    choices: ["8 volts", "3.5 volts", "10 volts"],
    answer: "8 volts",
    choiceChecks: {
      "3.5 volts": "Which part of the rule changes with time?",
      "10 volts": "How often does the factor apply?",
    },
    explanation: "Multiply 8 by 0.25 and add 6 to get 8 volts.",
  },
};
const meaning: Recovery = {
  title: "Identify what an output measures",
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "A(t) gives the area of a pond in square meters after t days. What does A(4) measure?",
    choices: ["Elapsed days", "Area after four days", "Daily change in area"],
    answer: "Area after four days",
    explanation: "The input is the number of days. The output is the area on that day.",
  },
  retry: {
    prompt:
      "D(h) gives the distance in kilometers from home after h hours. Which units apply to D(5)?",
    choices: ["Kilometers per hour", "Hours", "Kilometers"],
    answer: "Kilometers",
    explanation: "D gives a distance. Use the output unit of kilometers.",
  },
  returnTask: {
    prompt:
      "A model gives the mass in grams of a sample after t minutes. What does M(7) − M(0) measure?",
    choices: ["Final mass", "Change in mass", "Elapsed time"],
    answer: "Change in mass",
    choiceChecks: {
      "Final mass": "Which expression gives the mass at the end alone?",
      "Elapsed time": "Do the numbers being subtracted measure time or mass?",
    },
    explanation: "Subtract the initial mass from the mass at minute 7 to find the change in grams.",
  },
};
const seconds: Recovery = {
  title: "Change a growth factor to a shorter time unit",
  earlierLesson: "Integrated Math 1, Lesson 8.4",
  step: {
    prompt: "A quantity quadruples every two hours. Which positive factor applies each hour?",
    choices: ["2", "4", "8"],
    answer: "2",
    explanation: "The hourly factor must multiply by itself to give 4. Use 2.",
  },
  retry: {
    prompt: "A quantity has a three-day factor of 0.125. Which positive factor applies each day?",
    choices: ["0.125/3", "0.5", "0.125³"],
    answer: "0.5",
    explanation: "The cube of the daily factor must equal 0.125. Use 0.5.",
  },
  returnTask: {
    prompt: "The amount after t hours is 24(1.2)^t. Which rule uses m minutes instead?",
    choices: ["24(1.2)^(60m)", "24(1.2/60)^m", "24(1.2)^(m/60)"],
    answer: "24(1.2)^(m/60)",
    choiceChecks: {
      "24(1.2)^(60m)": "What exponent do you need after one hour?",
      "24(1.2/60)^m":
        "Does multiplying the proposed minute factor by itself 60 times give the hourly factor?",
    },
    explanation: "Divide minutes by 60 to find hours. At 60 minutes the exponent must be 1.",
  },
};
const offset: Recovery = {
  title: "Remove a constant from each output before comparing ratios",
  earlierLesson: "AP Precalculus, Topic 2.5",
  step: {
    prompt:
      "For equal time steps, the readings are 9, 13 and 21. Which constant must you subtract to get a ratio of 2?",
    choices: ["4", "5", "9"],
    answer: "5",
    explanation: "Subtract 5 to get 4, 8 and 16. Each term doubles.",
  },
  retry: {
    prompt:
      "For equal steps, the readings are 30, 18 and 12. What must you subtract so that each adjusted reading halves?",
    choices: ["6", "12", "3"],
    answer: "6",
    explanation: "Removing 6 gives 24, 12 and 6.",
  },
  returnTask: {
    prompt:
      "For equal steps the outputs are 7, 17 and 47. The changes have ratio 3. Which equation finds the offset c?",
    choices: ["17 = 3(7 − c)", "17 + c = 3(7 − c)", "17 − c = 3(7 − c)"],
    answer: "17 − c = 3(7 − c)",
    choiceChecks: {
      "17 = 3(7 − c)": "Which outputs include the offset?",
      "17 + c = 3(7 − c)": "Should removing the same offset require opposite signs?",
    },
    explanation:
      "Remove the same offset from both outputs. Solving gives c = 2. The adjusted outputs are 5, 15 and 45.",
  },
};
const factor: Recovery = {
  title: "Convert the ratio between two data points to a unit factor",
  earlierLesson: "Integrated Math 1, Lesson 8.3",
  step: {
    prompt:
      "An exponential model gives 3 at input 1 and 27 at input 3. Which positive factor applies per unit?",
    choices: ["9", "3", "12"],
    answer: "3",
    explanation: "The ratio 27/3 is 9 over two steps. The positive square root is 3.",
  },
  retry: {
    prompt: "A model of the form y = ab^x gives 80 at x = 3 and 10 at x = 6. What is b?",
    choices: ["0.5", "0.125", "2"],
    answer: "0.5",
    explanation: "Three steps reduce the output by a factor of 1/8. The cube root is 1/2.",
  },
  returnTask: {
    prompt:
      "For y = ab^x, the outputs are 8 and 18 at inputs 2 and 4. What is the positive value of b?",
    choices: ["2.25", "5", "1.5"],
    answer: "1.5",
    choiceChecks: {
      "5": "Does a fixed difference determine the factor?",
      "2.25": "How many unit steps separate the two inputs?",
    },
    explanation: "Divide 18 by 8 to get 2.25 for two steps. Take the positive square root.",
  },
};
const initial: Recovery = {
  title: "Recover the starting value from a later observation",
  earlierLesson: "Integrated Math 1, Lesson 8.3",
  step: {
    prompt: "The model y = a·3^t gives 45 at t = 2. What is a?",
    choices: ["5", "15", "45"],
    answer: "5",
    explanation: "Solve 45 = 9a. Divide by 9 to obtain 5.",
  },
  retry: {
    prompt: "The model y = a(0.5)^t gives 7 at t = 3. What is a?",
    choices: ["14", "56", "0.875"],
    answer: "56",
    explanation: "Divide 7 by 0.125. The starting value was 56.",
  },
  returnTask: {
    prompt: "The rule is P(t) = 4 + a·2^t. The reading at t = 2 is 28. What is a?",
    choices: ["7", "12", "6"],
    answer: "6",
    choiceChecks: {
      "7": "Which term remains fixed as the other term grows?",
      "12": "How many factors of 2 apply at t = 2?",
    },
    explanation: "Remove 4 to get 24. Divide by 2² to obtain 6.",
  },
};
const time: Recovery = {
  title: "Recover the input from an exponential output",
  earlierLesson: "Integrated Math 2, Lesson 10.7",
  step: {
    prompt: "A signal starts at 7 volts and doubles each second. When does it reach 56 volts?",
    choices: ["8 seconds", "3 seconds", "4 seconds"],
    answer: "3 seconds",
    explanation: "Solve 2^t = 56/7 = 8. Three doublings give 8.",
  },
  retry: {
    prompt:
      "A quantity starts at 96 grams and halves each hour. At what time does it reach 6 grams?",
    choices: ["4 hours", "16 hours", "3 hours"],
    answer: "4 hours",
    explanation: "Solve (1/2)^t = 6/96 = 1/16. The exponent is 4.",
  },
  returnTask: {
    prompt: "A reading is P(t) = 2 + 5·3^t watts after t hours. When does it reach 137 watts?",
    choices: ["27 hours", "5 hours", "3 hours"],
    answer: "3 hours",
    choiceChecks: {
      "27 hours": "Which exponent produces this power?",
      "5 hours": "Is the coefficient of the power an elapsed time?",
    },
    explanation: "Remove 2 and divide by 5 to obtain 27. Since 27 = 3³, the time is 3 hours.",
  },
};
const pattern: Recovery = {
  title: "Read a pattern in signed residuals for a line",
  earlierLesson: "Integrated Math 1, Lesson 5.5",
  step: {
    prompt: "A line has residuals −4, −1, 2 and 5 in time order. Which pattern do the points show?",
    choices: ["Always positive", "Increasing", "Decreasing"],
    answer: "Increasing",
    explanation: "Each residual is greater than the one before it. The line misses a trend.",
  },
  retry: {
    prompt: "A line has residuals 3, 1, −2, 1 and 3 in time order. How do the points change?",
    choices: ["Fall then rise", "Rise then fall", "Always increase"],
    answer: "Fall then rise",
    explanation: "Read the signed values. The lowest point is in the middle.",
  },
  returnTask: {
    prompt: "A line gives residuals 1, 3, 6 and 10 at consecutive times. Which statement fits?",
    choices: [
      "It predicts too high",
      "It fits exactly",
      "It predicts too low by increasing amounts",
    ],
    answer: "It predicts too low by increasing amounts",
    choiceChecks: {
      "It predicts too high": "Which is larger when the residual is positive?",
      "It fits exactly": "What residual would indicate exact agreement?",
    },
    explanation: "Every observation exceeds the prediction. The positive gaps increase.",
  },
};
const fit: Recovery = {
  title: "Compare the largest absolute errors of two models",
  earlierLesson: "AP Precalculus, Topic 2.6",
  step: {
    prompt: "The signed errors of a model are −7, 2 and 4. What is its largest absolute error?",
    choices: ["4", "7", "−7"],
    answer: "7",
    explanation: "Compare distances from zero. The distances are 7, 2 and 4.",
  },
  retry: {
    prompt:
      "Model A has residuals 3 and −2. Model B has residuals 1 and −4. Which has the smaller worst error in magnitude?",
    choices: ["A", "B", "Tie"],
    answer: "A",
    explanation: "The largest distances from zero are 3 for A and 4 for B.",
  },
  returnTask: {
    prompt:
      "A has residuals −6, 1 and 1. B has residuals 3, 4 and 3. Which model has the smaller maximum absolute error?",
    choices: ["A", "B", "Tie"],
    answer: "B",
    choiceChecks: {
      A: "Did you compare the largest distances from zero or add the errors?",
      Tie: "Which observation gives each model its worst miss?",
    },
    explanation: "The largest absolute errors are 6 and 4. Use B under this criterion.",
  },
};
const square: Recovery = {
  title: "Use a second difference to determine a quadratic coefficient",
  earlierLesson: "Integrated Math 2, Lesson 12.8",
  step: {
    prompt: "For inputs 0, 1 and 2, a quadratic gives 1, 6 and 17. What is the second difference?",
    choices: ["6", "11", "16"],
    answer: "6",
    explanation: "The first differences are 5 and 11. Subtract to get 6.",
  },
  retry: {
    prompt:
      "For unit input steps, the second difference of a quadratic is −8. What is the coefficient of x²?",
    choices: ["−8", "−4", "4"],
    answer: "−4",
    explanation: "The second difference is twice the leading coefficient. Divide −8 by 2.",
  },
  returnTask: {
    prompt: "For inputs 0, 1 and 2, a quadratic gives 6, 5 and 10. What is the coefficient of x²?",
    choices: ["6", "2", "3"],
    answer: "3",
    choiceChecks: {
      "2": "What sign does the first change have?",
      "6": "How does the second difference relate to the coefficient?",
    },
    explanation: "The first differences are −1 and 5. Half of 5 − (−1) is 3.",
  },
};
const first: Recovery = {
  title: "Use a known quadratic term to find the linear term",
  earlierLesson: "Integrated Math 2, Lesson 12.8",
  step: {
    prompt: "The rule Q(x) = 3x² + bx + 2 gives 12 at x = 1. What is b?",
    choices: ["10", "7", "9"],
    answer: "7",
    explanation: "Subtract 3 and 2 from 12. This leaves b = 7.",
  },
  retry: {
    prompt: "The rule Q(x) = −2x² + bx + 5 gives 4 at x = 1. What is b?",
    choices: ["1", "−1", "−3"],
    answer: "1",
    explanation: "The known terms give −2 + 5 = 3. The remaining value is 1.",
  },
  returnTask: {
    prompt:
      "A quadratic gives 8, 7 and 12 at inputs 0, 1 and 2. The coefficient of x² is 3. What is the coefficient of x?",
    choices: ["−1", "4", "−4"],
    answer: "−4",
    choiceChecks: {
      "4": "Which signed value completes 8 + b + 3 = 7?",
      "−1": "What contribution does the quadratic term make at x = 1?",
    },
    explanation:
      "Use 7 = 8 + b + 3. The linear coefficient is −4. At x = 2 the rule gives 8 − 8 + 12 = 12.",
  },
};
export function fitRecovery(row: number, part: string): Recovery | undefined {
  if (row === 271) {
    if (part === "amount") return amount;
    if (part === "meaning") return meaning;
    if (part === "seconds") return seconds;
  }
  if (row === 897) {
    if (part === "offset") return offset;
    if (part === "factor") return factor;
    if (part === "initial") return initial;
    if (part === "output") return amount;
    if (part === "time") return time;
  }
  if (row === 898) {
    if (part === "linear" || part === "exponential") return selectionRecovery(889, "residual");
    if (part === "pattern") return pattern;
    if (part === "fit") return fit;
    if (part === "limit") return selectionRecovery(888, "validity");
  }
  if (row === 963) {
    if (part === "slope") return selectionRecovery(889, "rate");
    if (part === "square") return square;
    if (part === "first") return first;
    if (part === "base") return factor;
    if (part === "middle") return amount;
  }
  return undefined;
}
