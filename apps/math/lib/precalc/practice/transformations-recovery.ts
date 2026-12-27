import type { LessonCheck } from "@math-platform/lesson-renderer/components";
type Recovery = Omit<LessonCheck, "entry">;
const horizontal: Recovery = {
  title: "Use the reciprocal horizontal scale",
  earlierLesson: "Integrated Math 2, Lesson 8.7",
  step: {
    prompt: "For g(x) = f(3x), what happens to each x-coordinate?",
    choices: ["Multiply by 3", "Divide by 3", "Subtract 3"],
    answer: "Divide by 3",
    explanation: "To reach the old input p, solve 3x = p. This gives x = p/3.",
  },
  retry: {
    prompt: "For g(x) = f(−2x), where does the point with input 6 move horizontally?",
    choices: ["−12", "3", "−3"],
    answer: "−3",
    explanation: "Solve −2x = 6. The negative sign reflects the point across the y-axis.",
  },
  returnTask: {
    prompt: "Multiply the x-coordinates of a graph by −1/5. What is B in g(x) = f(Bx)?",
    choices: ["5", "−5", "−1/5"],
    answer: "−5",
    choiceChecks: {
      "5": "Which sign reflects points across the y-axis?",
      "−1/5": "What number multiplies the new input −1/5 to recover the old input 1?",
    },
    explanation: "If x = −p/5, the old input is p = −5x. Use B = −5.",
  },
};
const shift: Recovery = {
  title: "Locate the horizontal shift",
  earlierLesson: "Integrated Math 2, Lesson 8.7",
  step: {
    prompt: "Which translation takes f(x) to f(x + 6)?",
    choices: ["Right 6", "Up 6", "Left 6"],
    answer: "Left 6",
    explanation: "The old input 0 now occurs at x = −6. Each input moves left 6 units.",
  },
  retry: {
    prompt: "Move the graph of f(2x) right 3 units. Which expression replaces 2x?",
    choices: ["2(x − 3)", "2x − 3", "2(x + 3)"],
    answer: "2(x − 3)",
    explanation: "Replace x by x − 3 before multiplying by 2.",
  },
  returnTask: {
    prompt: "Move the graph of f(−3x) left 4 units. Find C in f(−3x + C).",
    choices: ["4", "12", "−12"],
    answer: "−12",
    choiceChecks: {
      "4": "Which coefficient multiplies the entire shifted input?",
      "12": "Which value of x should give the old input zero after a shift left?",
    },
    explanation: "Replace x by x + 4. Distribute to get −3(x + 4) = −3x − 12.",
  },
};
const vertical: Recovery = {
  title: "Check the sign of the vertical scale",
  earlierLesson: "Integrated Math 2, Lesson 8.7",
  step: {
    prompt: "On y = x², the point (2, 4) lies above the x-axis. Where does it move on y = −2x²?",
    choices: ["(2, −8)", "(−2, 8)", "(2, −2)"],
    answer: "(2, −8)",
    explanation:
      "Keep x = 2. Reflect the point across the x-axis and double its distance from that axis.",
  },
  retry: {
    prompt: "A vertical scale takes (1, 6) to (1, −3). What factor multiplies the original output?",
    choices: ["−2", "−1/2", "1/2"],
    answer: "−1/2",
    explanation: "Divide the new output by the old one to get −3/6 = −1/2.",
  },
  returnTask: {
    prompt:
      "Reflect a graph across the x-axis. Stretch it vertically by a factor of 4. Then move it up 2 units. Find A in g(x) = A f(x) + 2.",
    choices: ["−4", "4", "−1/4"],
    answer: "−4",
    choiceChecks: {
      "4": "How does reflection across the x-axis affect the sign of a positive output?",
      "−1/4":
        "Does a vertical stretch increase or decrease each distance from the x-axis before the shift?",
    },
    explanation:
      "The reflection negates each output. The stretch multiplies it by 4. Together they give A = −4.",
  },
};
const input: Recovery = {
  title: "Solve for the new input",
  earlierLesson: "Integrated Math 1, Lesson 2.3",
  step: {
    prompt: "Solve 2x − 5 = 9.",
    choices: ["2", "7", "14"],
    answer: "7",
    explanation: "Add 5 to get 2x = 14. Divide by 2. Check that 2(7) − 5 = 9.",
  },
  retry: {
    prompt: "Which x makes −3(x − 1) = 12 true?",
    choices: ["−3", "−5", "5"],
    answer: "−3",
    explanation: "Divide by −3 to get x − 1 = −4. Add 1 to get x = −3.",
  },
  returnTask: {
    prompt: "For g(x) = f(4(x + 3)), which new x gives the old input 8?",
    choices: ["5", "−1", "2"],
    answer: "−1",
    choiceChecks: {
      "5": "What operation reverses the addition of 3?",
      "2": "After division by 4, which expression equals 2?",
    },
    explanation: "Solve 4(x + 3) = 8. Then x + 3 = 2 and x = −1.",
  },
};
const output: Recovery = {
  title: "Scale the output before the translation",
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "For v(t) = −3t + 5, what is v(−2)?",
    choices: ["−1", "−9", "11"],
    answer: "11",
    explanation: "Substitute −2. Multiply first to get 6. Add 5 to get 11.",
  },
  retry: {
    prompt: "If f(2) = 7, find 2f(2) − 3.",
    choices: ["11", "8", "1"],
    answer: "11",
    explanation: "Use 7 for f(2). Compute 2(7) − 3 = 11.",
  },
  returnTask: {
    prompt:
      "The point (5, −3) lies on the graph of f. For g(x) = −4f(x) − 2, what is the new y-coordinate?",
    choices: ["−14", "20", "10"],
    answer: "10",
    choiceChecks: {
      "−14": "What is the sign of the product of two negative numbers?",
      "20": "Which part of the rule does −4 multiply?",
    },
    explanation: "The original output is −3. Multiply by −4 to get 12 and subtract 2 to get 10.",
  },
};
const domain: Recovery = {
  title: "Transform a bounded input interval",
  earlierLesson: "Integrated Math 1, Lesson 6.3",
  step: {
    prompt: "Solve −2 < 2x + 4 ≤ 8.",
    choices: ["−3 < x ≤ 2", "−1 < x ≤ 4", "−3 ≤ x < 2"],
    answer: "−3 < x ≤ 2",
    explanation: "Subtract 4 from all three parts. Divide by 2 to get −3 < x ≤ 2.",
  },
  retry: {
    prompt: "Solve 2 ≤ −2x < 8.",
    choices: ["−4 ≤ x < −1", "1 ≤ x < 4", "−4 < x ≤ −1"],
    answer: "−4 < x ≤ −1",
    explanation: "Divide by −2 and reverse both signs. Write −1 ≥ x > −4 in increasing order.",
  },
  returnTask: {
    prompt: "The domain of f is [−6, 4). Find the domain of g(x) = f(−2(x − 1)).",
    choices: ["[−1, 4)", "(−1, 4]", "(−3, 2]"],
    answer: "(−1, 4]",
    choiceChecks: {
      "[−1, 4)": "Which endpoint comes from the included input −6?",
      "(−3, 2]": "After dividing by −2, what do you add to isolate x?",
    },
    explanation:
      "Solve −6 ≤ −2(x − 1) < 4. Divide by −2 to get −2 < x − 1 ≤ 3. Add 1 to get −1 < x ≤ 4.",
  },
};
const range: Recovery = {
  title: "Track the included output endpoint",
  earlierLesson: "Integrated Math 2, Lesson 8.1",
  step: {
    prompt:
      "A line segment runs from an open circle at (1, 5) to a filled circle at (3, −2). What is its range?",
    choices: ["(1, 3]", "[−2, 5)", "(−2, 5]"],
    answer: "[−2, 5)",
    explanation: "Read the y-coordinates. The segment includes −2 and excludes 5.",
  },
  retry: {
    prompt:
      "The output y takes every value in (−1, 4]. Which interval contains exactly the values of −y?",
    choices: ["[−4, 1)", "(−4, 1]", "(−1, 4]"],
    answer: "[−4, 1)",
    explanation:
      "The included 4 maps to −4. The excluded −1 maps to 1. Put the smaller endpoint first.",
  },
  returnTask: {
    prompt: "The range of f is [1, 6). What is the range of g(x) = 3 − 2f(x)?",
    choices: ["[−9, 1)", "(−15, −5]", "(−9, 1]"],
    answer: "(−9, 1]",
    choiceChecks: {
      "[−9, 1)": "Which original output gives the new upper endpoint?",
      "(−15, −5]": "What number do you add after multiplying the outputs by −2?",
    },
    explanation:
      "The included 1 maps to 3 − 2 = 1. The excluded 6 maps to 3 − 12 = −9. Thus −9 < g(x) ≤ 1.",
  },
};
const excluded: Recovery = {
  title: "Find the excluded input in the transformed denominator",
  earlierLesson: "Integrated Math 3, Lesson 7.1",
  step: {
    prompt: "Which input must you exclude from the domain of 5/(2x + 8)?",
    choices: ["4", "−8", "−4"],
    answer: "−4",
    explanation: "Set 2x + 8 equal to zero. Divide −8 by 2 to get −4.",
  },
  retry: {
    prompt: "If r(x) = 1/(x − 6), which input does r(x + 2) exclude?",
    choices: ["4", "6", "8"],
    answer: "4",
    explanation: "Set x + 2 − 6 = 0. The denominator is zero at 4.",
  },
  returnTask: {
    prompt: "If r(x) = 1/(x + 9), which input does 5r(−3(x + 2)) − 1 exclude?",
    choices: ["−9", "1", "5"],
    answer: "1",
    choiceChecks: {
      "−9": "Which expression replaces the old input?",
      "5": "After division by −3, how do you isolate x in x + 2 = 3?",
    },
    explanation:
      "The denominator is −3(x + 2) + 9. Solve −3(x + 2) = −9 to get x = 1. The outside changes do not affect the exclusion.",
  },
};

export function transformationsRecovery(row: number, part: string): Recovery | undefined {
  if (row === 886) {
    if (part === "b") return horizontal;
    if (part === "c") return shift;
    if (part === "a") return vertical;
    if (part === "x") return input;
    if (part === "y") return output;
  }
  if (row === 887) {
    if (part === "domain") return domain;
    if (part === "range") return range;
    if (part === "excluded") return excluded;
  }
}
