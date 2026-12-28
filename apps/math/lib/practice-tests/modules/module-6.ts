/**
 * Module 6: Logarithmic Functions
 *
 * Question bank for Module 6 practice tests.
 * 4 questions per lesson covering logarithmic functions, properties, and applications.
 */

import type { PracticeTestModuleConfig, PracticeTestQuestion } from "../types";
import { registerModuleConfig } from "../question-banks";

const MODULE_6_QUESTIONS: PracticeTestQuestion[] = [
  // Lesson 6-1: Logarithms and Logarithmic Functions
  {
    id: "m6-l1-q1",
    lessonId: "lesson-6-1",
    lessonTitle: "Logarithms and Logarithmic Functions",
    prompt: "Convert $\\log_2(8) = 3$ to exponential form.",
    correctAnswer: "2^3 = 8",
    distractors: ["3^2 = 8", "8^2 = 3", "2^8 = 3"],
    explanation:
      "A logarithm $\\log_b(a) = c$ is equivalent to $b^c = a$. So $\\log_2(8) = 3$ becomes $2^3 = 8$.",
    objectiveTags: ["6a"],
  },
  {
    id: "m6-l1-q2",
    lessonId: "lesson-6-1",
    lessonTitle: "Logarithms and Logarithmic Functions",
    prompt: "Evaluate: $\\log_5(25)$",
    correctAnswer: "2",
    distractors: ["5", "25", "1"],
    explanation:
      '$\\log_5(25)$ asks "5 to what power equals 25?" Since $5^2 = 25$, the answer is 2.',
    objectiveTags: [],
  },
  {
    id: "m6-l1-q3",
    lessonId: "lesson-6-1",
    lessonTitle: "Logarithms and Logarithmic Functions",
    prompt: "What is the domain of $f(x) = \\log(x - 3)$?",
    correctAnswer: "x > 3",
    distractors: ["x ≥ 3", "x < 3", "All real numbers"],
    explanation:
      "The argument of a logarithm must be positive, so $x - 3 > 0$, which means $x > 3$.",
    objectiveTags: ["6b"],
  },
  {
    id: "m6-l1-q4",
    lessonId: "lesson-6-1",
    lessonTitle: "Logarithms and Logarithmic Functions",
    prompt: "What is the inverse of the function $y = 2^x$?",
    correctAnswer: "y = log_2(x)",
    distractors: ["y = x^2", "y = 2x", "y = -2^x"],
    explanation:
      "To find the inverse of an exponential function, switch to its corresponding logarithmic form: $y = \\log_2(x)$.",
    objectiveTags: [],
  },

  // Lesson 6-2: Properties of Logarithms
  {
    id: "m6-l2-q1",
    lessonId: "lesson-6-2",
    lessonTitle: "Properties of Logarithms",
    prompt: "For $x > 0, y > 0, b > 0$ and $b \\ne 1$, expand $\\log_b(xy)$.",
    correctAnswer: "log_b(x) + log_b(y)",
    distractors: ["log_b(x) · log_b(y)", "log_b(x) - log_b(y)", "log_b(x + y)"],
    explanation:
      "Both factors are positive. The product rule gives $\\log_b(xy) = \\log_b(x) + \\log_b(y)$.",
    objectiveTags: ["6d"],
  },
  {
    id: "m6-l2-q2",
    lessonId: "lesson-6-2",
    lessonTitle: "Properties of Logarithms",
    prompt: "Simplify: $\\log_3(27) + \\log_3(3)$",
    correctAnswer: "4",
    distractors: ["3", "9", "27"],
    explanation:
      "Using the product rule: $\\log_3(27 \\cdot 3) = \\log_3(81)$. Since $3^4 = 81$, the answer is 4.",
    objectiveTags: ["6d"],
  },
  {
    id: "m6-l2-q3",
    lessonId: "lesson-6-2",
    lessonTitle: "Properties of Logarithms",
    prompt: "For $x > 0$ and $y > 0$, condense $2 \\log x + \\log y$.",
    correctAnswer: "log(x^2 y)",
    distractors: ["log(2x + y)", "log(x^2 + y)", "log(2xy)"],
    explanation:
      "The power rule gives $2 \\log x = \\log(x^2)$ for $x > 0$. Apply the product rule to get $\\log(x^2 y)$. Keep both original restrictions.",
    objectiveTags: ["6d"],
  },
  {
    id: "m6-l2-q4",
    lessonId: "lesson-6-2",
    lessonTitle: "Properties of Logarithms",
    prompt: "Evaluate: $\\log_2(16) - \\log_2(4)$",
    correctAnswer: "2",
    distractors: ["4", "8", "1"],
    explanation:
      "Using the quotient rule: $\\log_2(16/4) = \\log_2(4)$. Since $2^2 = 4$, the answer is 2.",
    objectiveTags: ["6d"],
  },

  // Lesson 6-3: Common Logarithms
  {
    id: "m6-l3-q1",
    lessonId: "lesson-6-3",
    lessonTitle: "Common Logarithms",
    prompt: "What is the base of a common logarithm $(\\log x)$?",
    correctAnswer: "10",
    distractors: ["e", "2", "1"],
    explanation: "A common logarithm, written as $\\log x$, has base 10 by convention.",
    objectiveTags: [],
  },
  {
    id: "m6-l3-q2",
    lessonId: "lesson-6-3",
    lessonTitle: "Common Logarithms",
    prompt: "Evaluate: $\\log(1000)$",
    correctAnswer: "3",
    distractors: ["2", "10", "100"],
    explanation: "$\\log(1000) = \\log_{10}(1000)$. Since $10^3 = 1000$, the answer is 3.",
    objectiveTags: [],
  },
  {
    id: "m6-l3-q3",
    lessonId: "lesson-6-3",
    lessonTitle: "Common Logarithms",
    prompt: "Solve: $10^x = 0.01$",
    correctAnswer: "x = -2",
    distractors: ["x = 2", "x = 0.1", "x = -0.01"],
    explanation: "$0.01 = 1/100 = 10^{-2}$. Therefore, $x = -2$.",
    objectiveTags: [],
  },
  {
    id: "m6-l3-q4-v2",
    lessonId: "lesson-6-3",
    lessonTitle: "Common Logarithms",
    prompt: "Use common logarithms. Which expression equals $\\log_3(11)$?",
    correctAnswer: "log(11)/log(3)",
    distractors: ["log(3)/log(11)", "log(11)/3", "log(11) − log(3)"],
    explanation:
      "Let $3^x = 11$. Take common logarithms to get $x \\log(3) = \\log(11)$. Divide by $\\log(3)$ to find $x = \\log(11)/\\log(3)$.",
    objectiveTags: ["6f"],
  },

  // Lesson 6-4: Natural Logarithms
  {
    id: "m6-l4-q1",
    lessonId: "lesson-6-4",
    lessonTitle: "Natural Logarithms",
    prompt: "What is the base of a natural logarithm $(\\ln x)$?",
    correctAnswer: "e",
    distractors: ["10", "2", "1"],
    explanation: "The natural logarithm $\\ln x$ has base e, where $e \\approx 2.71828$.",
    objectiveTags: [],
  },
  {
    id: "m6-l4-q2",
    lessonId: "lesson-6-4",
    lessonTitle: "Natural Logarithms",
    prompt: "Which value equals $\\ln(e^2 \\cdot e^3)$?",
    correctAnswer: "5",
    distractors: ["6", "e^5", "1"],
    explanation:
      "The product is $e^{2 + 3} = e^5$. The natural exponential function and the natural logarithm are inverses. The logarithm returns the exponent 5.",
    objectiveTags: ["6g"],
  },
  {
    id: "m6-l4-q3",
    lessonId: "lesson-6-4",
    lessonTitle: "Natural Logarithms",
    prompt: "Evaluate: $\\ln(1)$",
    correctAnswer: "0",
    distractors: ["1", "e", "Undefined"],
    explanation: '$\\ln(1)$ asks "e to what power equals 1?" Since $e^0 = 1$, the answer is 0.',
    objectiveTags: ["6g"],
  },
  {
    id: "m6-l4-q4",
    lessonId: "lesson-6-4",
    lessonTitle: "Natural Logarithms",
    prompt: "Solve: $e^x = 7$",
    correctAnswer: "x = ln(7)",
    distractors: ["x = log(7)", "x = e^7", "x = 7/e"],
    explanation:
      "To undo the natural exponential function, take the natural log of both sides: $\\ln(e^x) = \\ln(7)$, so $x = \\ln(7)$.",
    objectiveTags: ["6h"],
  },

  // Lesson 6-5: Using Exponential and Logarithmic Functions
  {
    id: "m6-l5-q1",
    lessonId: "lesson-6-5",
    lessonTitle: "Using Exponential and Logarithmic Functions",
    prompt: "Solve: $3^x = 27$",
    correctAnswer: "x = 3",
    distractors: ["x = 9", "x = 27", "x = 1"],
    explanation: "$27 = 3^3$, so $3^x = 3^3$. Therefore, $x = 3$.",
    objectiveTags: [],
  },
  {
    id: "m6-l5-q2-v2",
    lessonId: "lesson-6-5",
    lessonTitle: "Using Exponential and Logarithmic Functions",
    prompt:
      "A sample decays exponentially from 320 grams with a half-life of 6 days. When will 40 grams remain?",
    correctAnswer: "After 18 days",
    distractors: ["After 8 days", "After 12 days", "After 24 days"],
    explanation:
      "The masses after successive half-lives are 160, 80 and 40 grams. Three half-lives take $3 \\times 6 = 18$ days.",
    objectiveTags: ["6j"],
  },
  {
    id: "m6-l5-q3",
    lessonId: "lesson-6-5",
    lessonTitle: "Using Exponential and Logarithmic Functions",
    prompt: "Solve: $2^{x+1} = 16$",
    correctAnswer: "x = 3",
    distractors: ["x = 4", "x = 15", "x = 2"],
    explanation: "$16 = 2^4$, so $2^{x+1} = 2^4$. Therefore, $x + 1 = 4$, and $x = 3$.",
    objectiveTags: [],
  },
  {
    id: "m6-l5-q4",
    lessonId: "lesson-6-5",
    lessonTitle: "Using Exponential and Logarithmic Functions",
    prompt: "For $P > 0$ and a nonzero constant rate r, which model describes $A = Pe^{rt}$?",
    correctAnswer: "Continuous exponential growth/decay",
    distractors: ["Linear growth", "Quadratic growth", "Periodic change"],
    explanation:
      "As t increases, the exponent rt changes continuously. A positive r gives exponential growth. A negative r gives exponential decay.",
    objectiveTags: [],
  },
];

const MODULE_6_CONFIG: PracticeTestModuleConfig = {
  moduleNumber: 6,
  title: "Logarithmic Functions",
  description:
    "Explore logarithmic functions, their properties, and applications. Master common and natural logarithms and solve exponential and logarithmic equations.",
  lessons: [
    { lessonId: "lesson-6-1", lessonNumber: 1, title: "Logarithms and Logarithmic Functions" },
    { lessonId: "lesson-6-2", lessonNumber: 2, title: "Properties of Logarithms" },
    { lessonId: "lesson-6-3", lessonNumber: 3, title: "Common Logarithms" },
    { lessonId: "lesson-6-4", lessonNumber: 4, title: "Natural Logarithms" },
    {
      lessonId: "lesson-6-5",
      lessonNumber: 5,
      title: "Using Exponential and Logarithmic Functions",
    },
  ],
  questions: MODULE_6_QUESTIONS,
  phaseContent: {
    introduction: {
      heading: "Module 6 Practice Test",
      body: "Logarithmic Functions. Select the lessons you want to include and choose how many questions to answer.",
    },
    assessment: {
      questionNumberLabel: "Question {current} of {total}",
      correctFeedback: "Correct!",
      incorrectFeedback: "Not correct. See the explanation below.",
      continueButton: "Continue",
    },
    closing: {
      heading: "Test Complete!",
      scoreLabel: "Your Score",
      perLessonBreakdownLabel: "Breakdown by Lesson",
      retryButton: "Retry Test",
      backToModulesButton: "Back to Modules",
    },
  },
  messaging: {
    selectLessons: "Select lessons to include in this practice test:",
    questionCountLabel: "Number of questions:",
    questionCountPlaceholder: "10",
    startTest: "Start Test",
    noQuestionsAvailable:
      "No questions available for the selected lessons. Please select at least one lesson.",
  },
};

registerModuleConfig(MODULE_6_CONFIG);

export default MODULE_6_CONFIG;
