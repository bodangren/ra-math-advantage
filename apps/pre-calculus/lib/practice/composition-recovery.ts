import type { LessonCheck } from "@math-platform/lesson-renderer/components";
type Recovery = Omit<LessonCheck, "entry">;

const order: Recovery = {
  title: "Feed the inner result to the outer rule",
  earlierLesson: "Integrated Math 2, Lesson 12.9",
  step: {
    prompt: "If f(t) = t + 3 and g(t) = 2t, find f(g(4)).",
    choices: ["14", "11", "8"],
    answer: "11",
    explanation: "Double 4 first. Then add 3 to 8 to obtain 11.",
  },
  retry: {
    prompt: "Let p(t) = t² and q(t) = t − 3. What is q(p(5))?",
    choices: ["4", "25", "22"],
    answer: "22",
    explanation: "Square 5 to obtain 25. Then subtract 3.",
  },
  returnTask: {
    prompt: "A table gives f(2) = 4, g(2) = 3, f(3) = 6 and g(4) = 5. What is (g ∘ f)(2)?",
    choices: ["5", "6", "4"],
    answer: "5",
    explanation: "Start with f(2) = 4. Use 4 as the input for g. This gives g(4) = 5.",
    choiceChecks: {
      "6": "Which function receives the input 2 first?",
      "4": "Where must the value from the first lookup go next?",
    },
  },
};

const square: Recovery = {
  title: "Combine both cross terms in a binomial square",
  earlierLesson: "Integrated Math 2, Lesson 11.4",
  step: {
    prompt: "What is the coefficient of x in (2x + 3)²?",
    choices: ["6", "12", "9"],
    answer: "12",
    explanation: "The products 2x × 3 and 3 × 2x each contribute 6x. The sum is 12x.",
  },
  retry: {
    prompt: "Expand (3x − 4)². Which term contains the first power of x?",
    choices: ["−12x", "24x", "−24x"],
    answer: "−24x",
    explanation: "Each cross term is −12x. Add them to get −24x.",
  },
  returnTask: {
    prompt: "The rule is (7 − 2x)² + 5. What is the coefficient of x?",
    choices: ["−28", "−14", "28"],
    answer: "−28",
    explanation: "Twice the product of 7 and −2 gives −28. Adding 5 changes only the constant.",
    choiceChecks: {
      "−14": "How many cross terms contribute to the linear term?",
      "28": "What is the sign of each cross term?",
    },
  },
};

const input: Recovery = {
  title: "Replace the whole algebraic input and retain the outer constant",
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "For p(u) = u² + 7, which rule gives p(x + 2)?",
    choices: ["(x + 2)² + 7", "x² + 2 + 7", "(x + 2 + 7)²"],
    answer: "(x + 2)² + 7",
    explanation: "Replace u with x + 2. Square the entire input before adding 7.",
  },
  retry: {
    prompt: "Given f(t) = 8/t + 4, which rule gives f(x − 5)?",
    choices: ["8/(x − 1)", "8/(x − 5) + 4", "8/x − 1"],
    answer: "8/(x − 5) + 4",
    explanation: "Use x − 5 as the denominator. The addition of 4 stays outside the fraction.",
  },
  returnTask: {
    prompt: "Given F(t) = 2/t² + 6, which expression gives F(3x + 1)?",
    choices: ["2/(3x + 7)²", "2/(3x + 1)²", "2/(3x + 1)² + 6"],
    answer: "2/(3x + 1)² + 6",
    explanation: "Replace t by the whole binomial. Square the binomial and divide before adding 6.",
    choiceChecks: {
      "2/(3x + 7)²": "Does the final addition belong inside the square?",
      "2/(3x + 1)²": "Which operation follows division in the outer rule?",
    },
  },
};

const domain: Recovery = {
  title: "Test the intermediate value against the outer domain",
  earlierLesson: "Integrated Math 2, Lesson 12.9",
  step: {
    prompt:
      "An outer function accepts only nonnegative inputs. The inner rule is g(x) = x − 5. Which condition makes the composition possible?",
    choices: ["x ≥ 0", "x ≥ 5", "x ≤ 5"],
    answer: "x ≥ 5",
    explanation: "The intermediate value must satisfy x − 5 ≥ 0. This requires x ≥ 5.",
  },
  retry: {
    prompt: "The outer rule is √t. The inner rule is 6 − 2x. What domain works?",
    choices: ["x ≤ 3", "x ≥ 3", "x < 3"],
    answer: "x ≤ 3",
    explanation: "Use 6 − 2x ≥ 0. Dividing −2x ≥ −6 by −2 reverses the inequality.",
  },
  returnTask: {
    prompt: "Let f(t) = 1/√t and g(x) = 8 − 2x. What is the domain of f(g(x))?",
    choices: ["x ≤ 4", "x > 4", "x < 4"],
    answer: "x < 4",
    explanation:
      "A square root in the denominator must be strictly positive. Solve 8 − 2x > 0 to obtain x < 4.",
    choiceChecks: {
      "x ≤ 4": "What is the denominator at the proposed endpoint?",
      "x > 4": "What happens to the inequality direction after division by a negative number?",
    },
  },
};

const factor: Recovery = {
  title: "Extract the coefficient of x from both terms",
  earlierLesson: "Integrated Math 2, Lesson 11.5",
  step: {
    prompt: "Write 3x + 12 as 3(x + p). Find p.",
    choices: ["12", "4", "9"],
    answer: "4",
    explanation: "Factor out 3. The constant inside is 12 divided by 3.",
  },
  retry: {
    prompt: "Write 5x − 30 as 5(x + p). Find p.",
    choices: ["−6", "6", "−30"],
    answer: "−6",
    explanation: "The product 5p must be −30. Divide by 5.",
  },
  returnTask: {
    prompt: "Which expression is equal to −4x + 20?",
    choices: ["−4(x + 5)", "−4(x − 20)", "−4(x − 5)"],
    answer: "−4(x − 5)",
    explanation: "Divide each term by −4. The expression inside becomes x − 5.",
    choiceChecks: {
      "−4(x + 5)": "What sign should the constant have after multiplication?",
      "−4(x − 20)": "What constant results when you distribute the factor?",
    },
  },
};

const scale: Recovery = {
  title: "Square the factor outside a linear expression",
  earlierLesson: "Integrated Math 2, Lesson 11.4",
  step: {
    prompt: "For (3x + 6)² = k(x + 2)², what is k?",
    choices: ["3", "9", "6"],
    answer: "9",
    explanation: "The product is 3(x + 2) times 3(x + 2). The two factors of 3 give 9.",
  },
  retry: {
    prompt: "For (4x − 8)² = k(x − 2)², find k.",
    choices: ["8", "4", "16"],
    answer: "16",
    explanation: "Factor 4 before squaring. Use 4² = 16.",
  },
  returnTask: {
    prompt: "Write 75/(5x + 10)² as q/(x + 2)² where x ≠ −2. What is q?",
    choices: ["3", "15", "75"],
    answer: "3",
    explanation: "The square contributes a factor of 25 in the denominator. Divide 75 by 25.",
    choiceChecks: {
      "15": "How many factors of 5 occur when you square the denominator?",
      "75": "Which factor disappears if you change 5x + 10 to x + 2?",
    },
  },
};

const excluded: Recovery = {
  title: "Locate the input that makes a squared denominator zero",
  earlierLesson: "Integrated Math 3, Lesson 7.1",
  step: {
    prompt: "What input is excluded from 3/(x − 8)²?",
    choices: ["−8", "0", "8"],
    answer: "8",
    explanation: "The denominator is zero when x − 8 is zero. Exclude 8.",
  },
  retry: {
    prompt: "Find the excluded input for 5/(2x + 6)².",
    choices: ["−3", "3", "−6"],
    answer: "−3",
    explanation: "Set 2x + 6 equal to zero and divide by 2 after subtracting 6.",
  },
  returnTask: {
    prompt: "What input is excluded from 9/(12 − 3x)² + 2?",
    choices: ["−4", "4", "6"],
    answer: "4",
    explanation: "Only the denominator determines this exclusion. Solve 12 − 3x = 0 to get x = 4.",
    choiceChecks: {
      "−4": "What does the denominator become at your proposed input?",
      "6": "Does the addition after division affect the denominator?",
    },
  },
};

const branch: Recovery = {
  title: "Select a square root using a restriction",
  earlierLesson: "Integrated Math 2, Lesson 12.4",
  step: {
    prompt: "Solve u² = 16 with u ≤ 0.",
    choices: ["4", "−4", "Both 4 and −4"],
    answer: "−4",
    explanation: "Both candidates square to 16. Only −4 meets the restriction.",
  },
  retry: {
    prompt: "Solve (x − 3)² = 4 for x ≥ 3.",
    choices: ["5", "1", "2"],
    answer: "5",
    explanation: "The difference x − 3 must be nonnegative. Use x − 3 = 2 and add 3.",
  },
  returnTask: {
    prompt: "Solve (x + 2)² = 25 for x ≤ −2.",
    choices: ["3", "−5", "−7"],
    answer: "−7",
    explanation: "The allowed difference is x + 2 = −5. Subtract 2 to obtain −7.",
    choiceChecks: {
      "3": "Does your candidate satisfy the given restriction?",
      "−5": "Which expression did you set equal to the negative square root?",
    },
  },
};

const swap: Recovery = {
  title: "Read the inverse domain from the original range",
  earlierLesson: "Integrated Math 1, Lesson 5.6",
  step: {
    prompt: "An invertible rule has domain [1, 5] and range [3, 9]. What is the inverse domain?",
    choices: ["[1, 5]", "[3, 9]", "[1, 9]"],
    answer: "[3, 9]",
    explanation: "Every original output is an input of the inverse. Use the whole original range.",
  },
  retry: {
    prompt: "The range of a one-to-one rule is y < 7. Which inputs does its inverse accept?",
    choices: ["x < 7", "x ≤ 7", "x > 7"],
    answer: "x < 7",
    explanation: "The inverse accepts values strictly below 7. The endpoint stays excluded.",
  },
  returnTask: {
    prompt: "An invertible rule has domain x ≤ −1 and range y ≥ 6. What is the inverse domain?",
    choices: ["x ≤ −1", "x > 6", "x ≥ 6"],
    answer: "x ≥ 6",
    explanation:
      "The minimum output 6 belongs to the range. The inverse accepts 6 and every larger input.",
    choiceChecks: {
      "x ≤ −1": "Which original values become inverse inputs?",
      "x > 6": "Does the original graph attain the minimum?",
    },
  },
};

const reflect: Recovery = {
  title: "Reflect an ordered pair across the line y = x",
  earlierLesson: "Integrated Math 1, Lesson 5.6",
  step: {
    prompt: "Reflect (−2, 7) across y = x. Which point results?",
    choices: ["(7, −2)", "(−2, −7)", "(−7, 2)"],
    answer: "(7, −2)",
    explanation: "Exchange the two coordinates. Each number keeps its sign.",
  },
  retry: {
    prompt: "A graph contains (3, −6). Find the corresponding point after reflection across y = x.",
    choices: ["(−3, 6)", "(6, −3)", "(−6, 3)"],
    answer: "(−6, 3)",
    explanation:
      "The original output becomes the first coordinate. The original input becomes the second.",
  },
  returnTask: {
    prompt:
      "The inverse graph contains (0, −4). Which point on the original graph reflects to it across y = x?",
    choices: ["(0, −4)", "(−4, 0)", "(4, 0)"],
    answer: "(−4, 0)",
    explanation:
      "Reflection exchanges the coordinates in either direction. The original point lies on the horizontal axis.",
    choiceChecks: {
      "(0, −4)": "Does this point lie on the line of reflection?",
      "(4, 0)": "When you exchange coordinates, do their signs change?",
    },
  },
};

const verify: Recovery = {
  title: "Check whether a proposed inverse restores the original input",
  earlierLesson: "Integrated Math 3, Lesson 4.2",
  step: {
    prompt: "Let f(x) = 3x + 4 and P(t) = (t − 4)/3. Find P(f(2)).",
    choices: ["10", "2", "6"],
    answer: "2",
    explanation: "The inner result is 10. Subtract 4 and divide by 3 to recover 2.",
  },
  retry: {
    prompt: "A proposed inverse P gives P(f(4)) = 7 for a valid input. Can P be the inverse?",
    choices: ["No", "Yes", "More points are required"],
    answer: "No",
    explanation:
      "An inverse must return every valid input. This single counterexample rules out P.",
  },
  returnTask: {
    prompt: "A student finds P(f(5)) = 5. What does this establish?",
    choices: ["P is the inverse", "P is the reciprocal", "P restores this input"],
    answer: "P restores this input",
    explanation: "One match tests one input. Verify both compositions over the required domains.",
    choiceChecks: {
      "P is the inverse": "Have both compositions been verified throughout their domains?",
      "P is the reciprocal": "Does composing functions test a product of their values?",
    },
  },
};

export function compositionRecovery(row: number, part: string): Recovery | undefined {
  if (row === 899) {
    if (part === "forward" || part === "reverse") return order;
    if (part === "middle") return square;
    if (part === "constant") return input;
    if (part === "domain") return domain;
  }
  if (row === 900) {
    if (part === "shift") return factor;
    if (part === "scale") return scale;
    if (part === "outside") return input;
    if (part === "excluded") return excluded;
    if (part === "check") return order;
  }
  if (row === 901) {
    if (part === "branch" || part === "value") return branch;
    if (part === "domain") return swap;
    if (part === "vertex") return reflect;
    if (part === "verify") return verify;
  }
  return undefined;
}
