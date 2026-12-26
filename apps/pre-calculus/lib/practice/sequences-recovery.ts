import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "../lesson-checks";
type Recovery = Omit<LessonCheck, "entry">;

const rate: Recovery = {
  title: "Find a unit rate from two table entries",
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt: "The table pairs 2 with 7 and 5 with 19. What is the average rate of change?",
    choices: ["12", "4", "3"],
    answer: "4",
    explanation: "Divide the output change 12 by the input change 3.",
  },
  retry: {
    prompt: "A table gives f(1) = 20 and f(5) = 8. What is the rate per unit?",
    choices: ["−3", "3", "−12"],
    answer: "−3",
    explanation: "The output falls by 12 over 4 units. The rate is −12/4.",
  },
  returnTask: {
    prompt:
      "The table gives A(3) = 14 and A(8) = 4. What is the change per index for this arithmetic sequence?",
    choices: ["−10", "2", "−2"],
    answer: "−2",
    explanation: "Divide 4 − 14 by 8 − 3. The rate is −2.",
    choiceChecks: {
      "2": "Does the output increase or decrease as the index increases?",
      "−10": "How many index steps share the total change?",
    },
  },
};

const arithmetic: Recovery = {
  title: "Recover the constant in an arithmetic rule",
  earlierLesson: "Integrated Math 1, Lesson 4.5",
  step: {
    prompt: "A sequence starts at index 0. A(2) = 13 and each step adds 4. Which rule fits?",
    choices: ["5 + 4n", "13 + 4n", "9 + 4n"],
    answer: "5 + 4n",
    explanation: "Reverse two additions of 4 to get A(0) = 5. Check 5 + 4 × 2 = 13.",
  },
  retry: {
    prompt: "A(3) = 9 and each step subtracts 2. Which rule gives A(n)?",
    choices: ["9 − 2n", "15 − 2n", "3 − 2n"],
    answer: "15 − 2n",
    explanation: "Reverse three subtractions. The value at index 0 is 9 + 6 = 15.",
  },
  returnTask: {
    prompt: "An arithmetic sequence has A(4) = 19 and A(6) = 25. What is c in A(n) = c + 3n?",
    choices: ["19", "13", "7"],
    answer: "7",
    explanation: "Use 19 = c + 12. This gives c = 7. Check 7 + 3 × 6 = 25.",
    choiceChecks: {
      "13": "How many steps lead from index zero to index four?",
      "19": "Which index gives the constant term directly?",
    },
  },
};

const ratio: Recovery = {
  title: "Find a positive ratio across an index gap",
  earlierLesson: "AP Precalculus, Topic 2.1",
  step: {
    prompt: "A positive geometric sequence has G(1) = 5 and G(3) = 45. Find the common ratio.",
    choices: ["9", "3", "20"],
    answer: "3",
    explanation: "Two equal factors give 45/5 = 9. The positive square root is 3.",
  },
  retry: {
    prompt: "A positive geometric sequence has G(2) = 80 and G(5) = 10. What is the common ratio?",
    choices: ["1/2", "1/8", "2"],
    answer: "1/2",
    explanation: "Three factors give 10/80 = 1/8. Take the cube root.",
  },
  returnTask: {
    prompt: "In a positive geometric sequence, G(4) = 6 and G(7) = 162. Find the factor per step.",
    choices: ["27", "1/3", "3"],
    answer: "3",
    explanation: "The index gap is 3. The cube root of 162/6 is 3.",
    choiceChecks: {
      "27": "How many times does the factor act between the given indices?",
      "1/3": "Do the terms grow or shrink as the index increases?",
    },
  },
};

const initial: Recovery = {
  title: "Reverse geometric steps to index zero",
  earlierLesson: "Integrated Math 1, Lesson 8.5",
  step: {
    prompt: "G(2) = 20 and G(4) = 80 in a positive geometric sequence. Find G(0).",
    choices: ["10", "5", "20"],
    answer: "5",
    explanation: "Two steps multiply by 4. Divide 20 by 4 to reverse two steps.",
  },
  retry: {
    prompt: "A positive geometric sequence has G(1) = 18 and G(3) = 2. Find G(0).",
    choices: ["6", "162", "54"],
    answer: "54",
    explanation: "Two steps multiply by 1/9. Reverse one step of ratio 1/3 by multiplying by 3.",
  },
  returnTask: {
    prompt:
      "G(3) = 16 and G(5) = 64 in a positive geometric sequence. Find the starting value G(0).",
    choices: ["2", "4", "128"],
    answer: "2",
    explanation: "The positive ratio is 2. Divide 16 by 2 three times.",
    choiceChecks: {
      "4": "How many factors lead from index zero to index three?",
      "128": "Which operation reverses multiplication by the ratio?",
    },
  },
};

const domain: Recovery = {
  title: "Test an input against a discrete domain",
  earlierLesson: "Integrated Math 1, Lesson 3.3",
  step: {
    prompt:
      "A table gives one value after each completed lap from 1 through 6. Can 2.5 be an input?",
    choices: ["Yes", "No"],
    answer: "No",
    explanation: "Only whole counts of completed laps appear.",
  },
  retry: {
    prompt:
      "A reading is saved at every whole minute from 0 through 4. Does the record include minute 4?",
    choices: ["Yes", "No"],
    answer: "Yes",
    explanation: "The last permitted whole minute is 4.",
  },
  returnTask: {
    prompt: "A shop counts sales at closing on days 1 through 5. Which day is in the record?",
    choices: ["2.5", "5", "6"],
    answer: "5",
    explanation: "The record uses whole days. It includes the last day, day 5.",
    choiceChecks: {
      "6": "What is the last day in the record?",
      "2.5": "When does the shop take each reading?",
    },
  },
};

const differences: Recovery = {
  title: "Compare every consecutive difference",
  earlierLesson: "Integrated Math 1, Lesson 4.5",
  step: {
    prompt: "The terms are 14, 10, 6, 1. Which differences test for an arithmetic sequence?",
    choices: ["4, 4, 5", "−4, −4, −5", "−4, −4, −4"],
    answer: "−4, −4, −5",
    explanation: "Subtract each term from the next. The final difference changes.",
  },
  retry: {
    prompt: "Which list has constant differences?",
    choices: ["8, 5, 2, −1", "8, 5, 2, 1", "8, 4, 2, 1"],
    answer: "8, 5, 2, −1",
    explanation: "Each term in the first list decreases by 3.",
  },
  returnTask: {
    prompt:
      "The terms are −6, −1, 4, 8. Which pair gives a difference that differs from the first?",
    choices: ["−1 and 4", "4 and 8", "None"],
    answer: "4 and 8",
    explanation: "The differences are 5, 5 and 4. The last pair breaks the pattern.",
    choiceChecks: {
      "−1 and 4": "What is the change from negative one to four?",
      None: "What is the difference for the final pair?",
    },
  },
};

const ratios: Recovery = {
  title: "Test all consecutive ratios",
  earlierLesson: "Integrated Math 1, Lesson 8.5",
  step: {
    prompt: "The terms are 12, 6, 3, 1. Which ratios test for a geometric sequence?",
    choices: ["2, 2, 3", "1/2, 1/2, 1/2", "1/2, 1/2, 1/3"],
    answer: "1/2, 1/2, 1/3",
    explanation: "Divide each term by the preceding term. The last ratio changes.",
  },
  retry: {
    prompt: "Which list has a constant ratio?",
    choices: ["20, 10, 5, 0", "20, 10, 5, 2.5", "20, 15, 10, 5"],
    answer: "20, 10, 5, 2.5",
    explanation: "Each consecutive quotient in the second list is 1/2.",
  },
  returnTask: {
    prompt: "The terms are 4, −8, 16, −32. Which factor generates all the steps?",
    choices: ["−2", "2", "−1/2"],
    answer: "−2",
    explanation: "Divide each new term by its predecessor. Each quotient equals −2.",
    choiceChecks: {
      "2": "Why do the signs alternate?",
      "−1/2": "Which term belongs in the numerator for a forward step?",
    },
  },
};

const kind: Recovery = {
  title: "Distinguish addition from multiplication in a sequence",
  earlierLesson: "AP Precalculus, Topic 2.2",
  step: {
    prompt: "For 5, 8, 11, 14, the differences match and the ratios vary. Which type fits?",
    choices: ["Geometric", "Arithmetic", "Neither"],
    answer: "Arithmetic",
    explanation: "A common difference of 3 makes this sequence arithmetic.",
  },
  retry: {
    prompt: "For 27, 9, 3, 1, the ratios match and the differences vary. Which type fits?",
    choices: ["Geometric", "Arithmetic", "Neither"],
    answer: "Geometric",
    explanation: "Each step multiplies by 1/3. The sequence is geometric.",
  },
  returnTask: {
    prompt: "Classify 2, 4, 8, 14 using all the terms.",
    choices: ["Geometric", "Arithmetic", "Neither"],
    answer: "Neither",
    explanation: "Differences are 2, 4 and 6. Ratios are 2, 2 and 7/4. Both change.",
    choiceChecks: {
      Geometric: "Does the same multiplier give the final term?",
      Arithmetic: "Are the amounts added in the first two steps equal?",
    },
  },
};

const linear: Recovery = {
  title: "Check equal rates over matching input steps",
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt: "Inputs increase by 2. Which outputs fit a linear rule?",
    choices: ["5, 9, 13, 17", "5, 10, 20, 40", "5, 9, 13, 18"],
    answer: "5, 9, 13, 17",
    explanation: "Each difference in the first list is 4. The rate is 4/2 = 2 each time.",
  },
  retry: {
    prompt: "For x = 1, 4, 7, the outputs are 18, 12, 6. Do they fit a line?",
    choices: ["Yes", "No"],
    answer: "Yes",
    explanation: "Both changes are −6 over 3 units. Both rates equal −2.",
  },
  returnTask: {
    prompt:
      "For x = 2, 4, 6, F gives 15, 10, 5 and G gives 16, 8, 4. Choose the linear rule and its signed change per table step.",
    choices: ["F, −5", "G, −8", "F, −2.5"],
    answer: "F, −5",
    explanation: "Both changes for F are −5. The changes for G are −8 and −4.",
    choiceChecks: {
      "G, −8": "What is the second change for G?",
      "F, −2.5": "How many input units does one table step cover?",
    },
  },
};

const factor: Recovery = {
  title: "Find the common factor over a table step",
  earlierLesson: "Integrated Math 1, Lesson 8.1",
  step: {
    prompt:
      "Inputs are 0, 2, 4. Outputs are 3, 12, 48. Which factor is constant from one entry to the next?",
    choices: ["2", "4", "9"],
    answer: "4",
    explanation: "Both ratios equal 4. The factor covers the full step of 2 units.",
  },
  retry: {
    prompt: "Inputs are 1, 4, 7. Outputs are 128, 16, 2. Find the factor per table step.",
    choices: ["1/2", "8", "1/8"],
    answer: "1/8",
    explanation: "Compute 16/128 and 2/16. Each equals 1/8.",
  },
  returnTask: {
    prompt:
      "Inputs are 0, 2, 4. Outputs are 81, 9, 1. Find the multiplier for each step of 2 units.",
    choices: ["9", "1/9", "1/3"],
    answer: "1/9",
    explanation: "Compute 9/81 = 1/9 and 1/9 = 1/9. Each ratio spans two units.",
    choiceChecks: {
      "9": "Does a factor greater than one reduce a positive value?",
      "1/3": "Does the question ask for one input unit or the full step?",
    },
  },
};

const base: Recovery = {
  title: "Recover the exponential base from two inputs",
  earlierLesson: "Integrated Math 1, Lesson 8.3",
  step: {
    prompt: "For E(x) = a · b^x with b positive, E(0) = 8 and E(2) = 32. Find b.",
    choices: ["4", "2", "16"],
    answer: "2",
    explanation: "Two steps give b² = 32/8 = 4. The positive base is 2.",
  },
  retry: {
    prompt: "An exponential model a · b^x has E(1) = 54 and E(3) = 6. Find the positive base.",
    choices: ["1/3", "1/9", "3"],
    answer: "1/3",
    explanation: "Take the positive square root of 6/54 = 1/9.",
  },
  returnTask: {
    prompt:
      "For E(x) = a · b^x, the table gives E(3) = 12 and E(6) = 96. What is the positive factor per unit?",
    choices: ["8", "28", "2"],
    answer: "2",
    explanation: "The output ratio is 8 over three units. Take its cube root.",
    choiceChecks: {
      "8": "How many unit factors give the table ratio?",
      "28": "Does an exponential model add a fixed amount or use a factor?",
    },
  },
};

const geometric: Recovery = {
  title: "Anchor a geometric rule at its first displayed index",
  earlierLesson: "Integrated Math 1, Lesson 8.5",
  step: {
    prompt: "At indices 1, 2 and 3, the values are 6, 18 and 54. Which formula fits?",
    choices: ["2 · 3^n", "6 · 3^n", "18 · 3^n"],
    answer: "2 · 3^n",
    explanation: "The ratio is 3. Divide 6 by 3 to find the value at index 0.",
  },
  retry: {
    prompt: "At indices 2, 3 and 4, the values are 12, 6 and 3. Choose k in k · (1/2)^n.",
    choices: ["12", "24", "48"],
    answer: "48",
    explanation: "Two factors of 1/2 produce 12. Multiply 12 by 4 to get 48.",
  },
  returnTask: {
    prompt: "For n = 2, 3, 4, the values are 20, 40, 80. Which k gives G(n) = k · 2^n?",
    choices: ["20", "5", "10"],
    answer: "5",
    explanation: "Use the first index. Solve k · 2² = 20 to get k = 5.",
    choiceChecks: {
      "10": "How many factors of two occur at the first displayed index?",
      "20": "At which index does the coefficient equal the output?",
    },
  },
};

const linearHalf: Recovery = {
  title: "Evaluate a line at a fractional input",
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "Find L(1.5) for L(x) = 4 + 6x.",
    choices: ["10", "13", "15"],
    answer: "13",
    explanation: "Multiply 6 by 1.5, then add 4.",
  },
  retry: {
    prompt: "Find L(2.5) for L(x) = 20 − 4x.",
    choices: ["10", "12", "8"],
    answer: "10",
    explanation: "Substitute 2.5. Subtract 10 from 20.",
  },
  returnTask: {
    prompt: "The sequence 3 + 8n extends to L(x) = 3 + 8x. Find L(0.5).",
    choices: ["3", "11", "7"],
    answer: "7",
    explanation: "A real input of 0.5 gives 3 + 8 × 0.5 = 7.",
    choiceChecks: {
      "3": "Did the input stay at zero or advance half a unit?",
      "11": "Which fraction of the unit change occurs at half a step?",
    },
  },
};

const expHalf: Recovery = {
  title: "Use a square root for a half step",
  earlierLesson: "Integrated Math 3, Lesson 4.3",
  step: {
    prompt: "What is 9^(1/2)?",
    choices: ["4.5", "3", "81"],
    answer: "3",
    explanation: "An exponent of 1/2 gives the positive square root of 9.",
  },
  retry: {
    prompt: "What is (1/16)^(1/2)?",
    choices: ["1/4", "1/8", "4"],
    answer: "1/4",
    explanation: "The positive square root of 1/16 is 1/4.",
  },
  returnTask: {
    prompt: "E(x) = 12 · (1/4)^x. What is E(0.5)?",
    choices: ["3", "6", "24"],
    answer: "6",
    explanation: "The half-step multiplier is the square root of 1/4. Multiply 12 by 1/2.",
    choiceChecks: {
      "3": "Which input uses the full factor of one quarter?",
      "24": "Does the positive model increase or decrease as the input rises?",
    },
  },
};

export function sequencesRecovery(row: number, part: string): Recovery | undefined {
  if (row === 891) {
    if (part === "difference") return lessonChecks["2.1"][0];
    if (part === "initialA") return arithmetic;
    if (part === "ratio") return ratio;
    if (part === "initialG") return initial;
    if (part === "domain") return domain;
  }
  if (row === 892) {
    if (part === "firstDiff" || part === "sameDiff") return differences;
    if (part === "firstRatio" || part === "sameRatio") return ratios;
    if (part === "kind") return kind;
  }
  if (row === 893) {
    if (part === "linear" || part === "change") return linear;
    if (part === "factor") return factor;
    if (part === "unitRate") return rate;
    if (part === "unitFactor") return base;
  }
  if (row === 894) {
    if (part === "slope") return rate;
    if (part === "intercept") return arithmetic;
    if (part === "base") return ratios;
    if (part === "multiplier") return geometric;
    if (part === "linearHalf") return linearHalf;
    if (part === "expHalf") return expHalf;
  }
  return undefined;
}
