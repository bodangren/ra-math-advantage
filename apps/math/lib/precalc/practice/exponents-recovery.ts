import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { graphsRecovery } from "./graphs-recovery";

type Recovery = Omit<LessonCheck, "entry">;

const initial: Recovery = {
  title: "Evaluate a power at input zero",
  earlierLesson: "Integrated Math 1, Lesson 8.1",
  step: {
    prompt: "Where does y = 7·3^x meet the vertical axis?",
    choices: ["(0, 21)", "(0, 7)", "(0, 0)"],
    answer: "(0, 7)",
    explanation: "At x = 0 the factor 3^0 is 1. Multiply 7 by 1.",
  },
  retry: {
    prompt: "Find h(0) for h(x) = −5·0.8^x.",
    choices: ["−5", "0", "−4"],
    answer: "−5",
    explanation: "The factor 0.8^0 is 1. Keep the sign of the coefficient.",
  },
  returnTask: {
    prompt: "A sensor starts recording at t = 0. Its reading is 12·0.25^t. Find the first reading.",
    choices: ["0", "3", "12"],
    answer: "12",
    choiceChecks: {
      "0": "What value does a positive base raised to zero give?",
      "3": "How many time steps have passed at the first reading?",
    },
    explanation: "At t = 0 there are no decay steps. The reading is 12·1 = 12.",
  },
};

const magnitude: Recovery = {
  title: "Compare the size factor with one",
  earlierLesson: "Integrated Math 1, Lesson 8.1",
  step: {
    prompt: "A positive mass changes by a factor of 0.7 per hour. What happens each hour?",
    choices: ["It increases", "It decreases", "It stays constant"],
    answer: "It decreases",
    explanation: "The mass retains 70% of its previous value. The factor lies between 0 and 1.",
  },
  retry: {
    prompt: "Which model gives growth for a positive quantity?",
    choices: ["4·0.6^t", "4·1.3^t", "4·1^t"],
    answer: "4·1.3^t",
    explanation: "Only the factor 1.3 is greater than 1.",
  },
  returnTask: {
    prompt: "The size of an error is |E(t)| = 60·(4/5)^t. How does the size change each minute?",
    choices: ["It falls by 20%", "It rises by 80%", "It falls by 80%"],
    answer: "It falls by 20%",
    choiceChecks: {
      "It rises by 80%": "Is the multiplying factor above or below 1?",
      "It falls by 80%": "Does 4/5 give the fraction lost or the fraction kept?",
    },
    explanation: "Each minute leaves 80% of the previous size. The loss is 100% − 80% = 20%.",
  },
};

const direction: Recovery = {
  title: "Reflect an exponential graph across the horizontal axis",
  earlierLesson: "Integrated Math 1, Lesson 8.2",
  step: {
    prompt:
      "A graph passes through (2, 9). Reflect it across the horizontal axis. Which point results?",
    choices: ["(−2, 9)", "(2, −9)", "(−2, −9)"],
    answer: "(2, −9)",
    explanation: "Keep the input. Multiply the output by −1.",
  },
  retry: {
    prompt:
      "The outputs of 2^x rise from 2 to 4. How do the outputs of −2^x change at those inputs?",
    choices: ["−4 to −2", "2 to 4", "−2 to −4"],
    answer: "−2 to −4",
    explanation: "Reflection changes both signs and preserves the order of the inputs.",
  },
  returnTask: {
    prompt: "The graph of 0.6^x decreases. How does −3·0.6^x change as x increases?",
    choices: ["It decreases", "It increases", "It stays constant"],
    answer: "It increases",
    choiceChecks: {
      "It decreases": "How does multiplying both outputs by −3 affect their order?",
      "It stays constant": "Are the values at inputs 0 and 1 equal?",
    },
    explanation:
      "The negative multiplier reverses the order. The outputs rise from −3 to −1.8 in the first step from zero.",
  },
};

const range: Recovery = {
  title: "Separate a horizontal asymptote from the range",
  earlierLesson: "Integrated Math 1, Lesson 8.1",
  step: {
    prompt: "Which outputs can 3^x take for real x?",
    choices: ["All positive numbers", "All real numbers", "All nonnegative numbers"],
    answer: "All positive numbers",
    explanation: "The powers approach zero without reaching it and grow without bound.",
  },
  retry: {
    prompt: "Find the range of −2·4^x.",
    choices: ["[−2, 0)", "(−∞, 0)", "(−∞, 0]"],
    answer: "(−∞, 0)",
    explanation:
      "The negative factor maps all positive values to all negative values. Zero is excluded.",
  },
  returnTask: {
    prompt: "Find the range of y = 5 − 2·3^x for all real x.",
    choices: ["(5, +∞)", "(−∞, 5]", "(−∞, 5)"],
    answer: "(−∞, 5)",
    choiceChecks: {
      "(5, +∞)": "Does subtracting a positive number from 5 give an output above 5?",
      "(−∞, 5]": "Could the power equal zero at any real input?",
    },
    explanation:
      "The negative exponential term takes every value below zero. Adding 5 moves that open boundary to 5.",
  },
};

const left: Recovery = {
  title: "Rewrite negative inputs with a reciprocal base",
  earlierLesson: "Integrated Math 2, Lesson 10.3",
  step: {
    prompt: "Rewrite 2^(−3) with a positive exponent.",
    choices: ["−2³", "1/2³", "2³"],
    answer: "1/2³",
    explanation: "Use the reciprocal of the base for a negative exponent. The value is 1/8.",
  },
  retry: {
    prompt: "What is (1/4)^(−2)?",
    choices: ["16", "1/16", "−16"],
    answer: "16",
    explanation: "The reciprocal of 1/4 is 4. Square 4 to get 16.",
  },
  returnTask: {
    prompt: "For positive n, rewrite −5·(1/3)^(−n). What happens as n increases without bound?",
    choices: ["−5·3^n approaches −∞", "5·3^n approaches +∞", "−5·(1/3)^n approaches 0"],
    answer: "−5·3^n approaches −∞",
    choiceChecks: {
      "5·3^n approaches +∞": "Which factor is raised to the negative power?",
      "−5·(1/3)^n approaches 0": "What is the reciprocal of 1/3?",
    },
    explanation:
      "Use the reciprocal base 3 and keep −5. As x = −n moves left, the output falls without bound.",
  },
};

const right: Recovery = {
  title: "Identify the end that approaches the horizontal asymptote",
  earlierLesson: "Integrated Math 1, Lesson 8.1",
  step: {
    prompt: "What horizontal line does 6·0.5^x approach as x increases without bound?",
    choices: ["y = 0.5", "y = 6", "y = 0"],
    answer: "y = 0",
    explanation: "Halving repeatedly brings the output closer to zero.",
  },
  retry: {
    prompt: "At which end does 4·2^x approach its horizontal asymptote?",
    choices: ["Left", "Right", "Both"],
    answer: "Left",
    explanation:
      "The value halves with each step to the left. It doubles with each step to the right.",
  },
  returnTask: {
    prompt: "For −3·2^x the horizontal asymptote is y = 0. What is the limit as x → +∞?",
    choices: ["0", "−∞", "+∞"],
    answer: "−∞",
    choiceChecks: {
      "0": "Which direction brings the outputs closer to the asymptote?",
      "+∞": "What is the sign of the output after multiplying by −3?",
    },
    explanation:
      "Each step right doubles the magnitude. The values remain negative and decrease without bound.",
  },
};

const coefficient: Recovery = {
  title: "Convert an exponent shift to an output multiplier",
  earlierLesson: "Integrated Math 1, Lesson 8.2",
  step: {
    prompt: "Which product equals 3^(x + 2) for every real x?",
    choices: ["9·3^x", "2·3^x", "6·3^x"],
    answer: "9·3^x",
    explanation: "The sum of exponents gives the product 3^x·3². The constant factor is 9.",
  },
  retry: {
    prompt: "Write 2^(x − 3) as a·2^x. What is a?",
    choices: ["−8", "8", "1/8"],
    answer: "1/8",
    explanation: "The constant exponent is −3. Its factor is 2^(−3) = 1/8.",
  },
  returnTask: {
    prompt: "Rewrite 12·2^(3x − 2) as a·8^x. Find a.",
    choices: ["48", "3", "12"],
    answer: "3",
    choiceChecks: {
      "48": "Which sign belongs to the constant exponent?",
      "12": "What does the exponential factor equal at x = 0?",
    },
    explanation: "The output multiplier from the shift is 2^(−2) = 1/4. Multiply 12 by 1/4.",
  },
};

const base: Recovery = {
  title: "Convert the coefficient of x to a new base",
  earlierLesson: "Integrated Math 2, Lesson 10.7",
  step: {
    prompt: "Write 3^(2x) as b^x. What is b?",
    choices: ["6", "3", "9"],
    answer: "9",
    explanation: "Use 3^(2x) = (3²)^x. The new base is 9.",
  },
  retry: {
    prompt: "Write 2^(−3x) as b^x. What is b?",
    choices: ["1/8", "−8", "8"],
    answer: "1/8",
    explanation: "The base is 2^(−3). The negative exponent gives the reciprocal of 8.",
  },
  returnTask: {
    prompt: "Write 5·4^(−2x + 1) as a·b^x. What is b?",
    choices: ["1/4", "1/16", "16"],
    answer: "1/16",
    choiceChecks: {
      "1/4": "What power of 4 uses the full coefficient of x?",
      "16": "Should the outputs rise or fall as x increases?",
    },
    explanation: "The unit factor is 4^(−2) = 1/16. The constant exponent affects only a.",
  },
};

const half: Recovery = {
  title: "Read a half power as the positive square root",
  earlierLesson: "Integrated Math 2, Lesson 10.4",
  step: {
    prompt: "Which expression equals 25^(1/2)?",
    choices: ["25/2", "√25", "25²"],
    answer: "√25",
    explanation: "The denominator 2 in the exponent gives a square root.",
  },
  retry: {
    prompt: "What is (1/9)^(1/2)?",
    choices: ["1/3", "−1/3", "1/18"],
    answer: "1/3",
    explanation: "Use the nonnegative square root of 1/9. Squaring 1/3 gives 1/9.",
  },
  returnTask: {
    prompt:
      "A unit input step multiplies the output by 0.16. Which positive factor gives the same effect in two equal half steps?",
    choices: ["0.08", "0.0256", "0.4"],
    answer: "0.4",
    choiceChecks: {
      "0.08": "Do you add or multiply successive factors?",
      "0.0256": "Should you square the unit factor or take its square root?",
    },
    explanation: "Each half step multiplies by 0.16^(1/2) = 0.4. The product 0.4·0.4 is 0.16.",
  },
};

const double: Recovery = {
  title: "Combine two equal exponential steps",
  earlierLesson: "Integrated Math 1, Lesson 8.4",
  step: {
    prompt: "A quantity triples per day. What is the factor for two days?",
    choices: ["6", "9", "3"],
    answer: "9",
    explanation: "Multiply by 3 twice. The two-day factor is 3·3 = 9.",
  },
  retry: {
    prompt: "A mass retains half its value each hour. Which factor applies over two hours?",
    choices: ["1", "0.5", "0.25"],
    answer: "0.25",
    explanation: "Half of one half is one quarter. Use a factor of 0.25.",
  },
  returnTask: {
    prompt:
      "The amount after t hours is 20·1.2^t. What factor multiplies the amount over any two hours?",
    choices: ["1.44", "2.4", "28.8"],
    answer: "1.44",
    choiceChecks: {
      "2.4": "How do the two hourly factors combine?",
      "28.8":
        "Does this number give the amount after two hours or the ratio to the starting amount?",
    },
    explanation: "Divide the amount at t + 2 by the amount at t. Only 1.2² = 1.44 remains.",
  },
};

export function exponentsRecovery(row: number, part: string): Recovery | undefined {
  if (row === 895) {
    if (part === "initial") return initial;
    if (part === "magnitude") return magnitude;
    if (part === "direction") return direction;
    if (part === "curve") return graphsRecovery(854, "curve");
    if (part === "range") return range;
    if (part === "left") return left;
    if (part === "right") return right;
  }
  if (row === 896) {
    if (part === "coefficient") return coefficient;
    if (part === "base") return base;
    if (part === "half") return half;
    if (part === "double") return double;
  }
}
