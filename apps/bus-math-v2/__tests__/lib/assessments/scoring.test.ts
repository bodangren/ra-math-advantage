import { describe, expect, it } from "vitest";

import { calculateScore, quizReview } from "@/lib/assessments/scoring";
import { generateProblemInstance } from "@/lib/curriculum/problem-generator";
import type { Activity } from "@/lib/schemas/validators";

const baseTieredActivity: Activity = {
  id: "11111111-1111-4111-8111-111111111111",
  componentKey: "tiered-assessment",
  displayName: "Tiered Assessment",
  description: "Assessment with questions and application problems",
  standardId: null,
  props: {
    tier: "application",
    title: "Application Tier",
    description: "Complete both sections",
    showExplanations: false,
    allowRetry: true,
    questions: [
      {
        id: "q1",
        text: "Assets = Liabilities + Equity is the accounting equation.",
        type: "true-false",
        options: ["True", "False"],
        correctAnswer: "True",
      },
    ],
    applicationProblems: [
      {
        id: "ap-1",
        standardCode: "ACC-1.1",
        prompt: "Compute equity from generated assets and liabilities.",
        problemTemplate: {
          parameters: {
            assets: { min: 10000, max: 12000, step: 100 },
            liabilities: { min: 3000, max: 5000, step: 100 },
          },
          answerFormula: "assets - liabilities",
          questionTemplate: "Assets {{assets}}, liabilities {{liabilities}}. Equity?",
          tolerance: 1,
        },
      },
    ],
  },
  gradingConfig: {
    autoGrade: true,
    passingScore: 70,
    partialCredit: false,
  },
  createdAt: new Date("2026-02-23T00:00:00.000Z"),
  updatedAt: new Date("2026-02-23T00:00:00.000Z"),
};

function stableHash(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

describe("calculateScore", () => {
  it("scores tiered-assessment application problems and includes them in maxScore", () => {
    const props = baseTieredActivity.props as Record<string, unknown>;
    const applicationProblems = props.applicationProblems as Array<Record<string, unknown>>;
    const problem = applicationProblems?.[0];
    expect(problem).toBeDefined();

    const expected = generateProblemInstance(
      problem!.problemTemplate as Record<string, unknown>,
      stableHash(`${baseTieredActivity.id}:${problem!.id}`),
    ).correctAnswer;

    const result = calculateScore(baseTieredActivity, {
      q1: "true",
      "ap-1": String(expected),
    });

    expect(result.score).toBe(2);
    expect(result.maxScore).toBe(2);
    expect(result.percentage).toBe(100);
  });

  it("does not allow skipping application problems without score impact", () => {
    const result = calculateScore(baseTieredActivity, {
      q1: "true",
    });

    expect(result.score).toBe(1);
    expect(result.maxScore).toBe(2);
    expect(result.percentage).toBe(50);
  });
});

it.each(["5,300", "5300.00", 5300])("accepts an equivalent numeric response %s", (answer) => {
  const activity = {
    ...baseTieredActivity,
    props: { questions: [{ id: "n", correctAnswer: 5300 }] },
  };
  expect(calculateScore(activity, { n: answer }).score).toBe(1);
});
it.each(["", "5,30", false])("rejects malformed numeric input %s", (answer) => {
  const activity = {
    ...baseTieredActivity,
    props: { questions: [{ id: "n", correctAnswer: 5300 }] },
  };
  expect(calculateScore(activity, { n: answer }).score).toBe(0);
});

it.each([
  ["$1,750", 1750],
  ["＄１，７５０．００", 1750],
  ["$１,７50", 1750],
  ["−＄７３．１５", -73.15],
  ["＋．５０", 0.5],
  [" $ 1,750.00 ", 1750],
  ["-$73.15", -73.15],
  ["$0", 0],
  ["$.50", 0.5],
] as const)("accepts the currency amount %s on a numeric short answer", (answer, correctAnswer) => {
  const activity = {
    ...baseTieredActivity,
    props: { questions: [{ id: "n", type: "short-answer", correctAnswer }] },
  };
  expect(calculateScore(activity, { n: answer }).score).toBe(1);
});

it.each(["$", " ", "$$", "$0,0", "0$0", "$0 0", "$0%", "$0.01", "$0e5", false, null])(
  "does not grade %s as a zero balance",
  (answer) => {
    const activity = {
      ...baseTieredActivity,
      props: { questions: [{ id: "n", correctAnswer: 0 }] },
    };
    expect(calculateScore(activity, { n: answer }).score).toBe(0);
  },
);

it.each(["＄１，７５", "￥１７５０", "１，７５０％", "１ ７５０", "１７５０²", "３５００／２"])(
  "keeps currency grouping, units and symbols significant for %s",
  (answer) => {
    const props = { questions: [{ id: "n", correctAnswer: 1750 }] };
    expect(calculateScore({ ...baseTieredActivity, props }, { n: answer }).score).toBe(0);
  },
);

const margin = {
  questions: [
    { id: "n", type: "short-answer", text: "What is margin as a percentage?", correctAnswer: 25 },
  ],
};

it.each(["25%", "25 %", "２５％", "25"])("scores and reviews the percentage %s", (n) => {
  const answers = { n };
  const result = calculateScore({ ...baseTieredActivity, props: margin }, answers);
  expect(result.score).toBe(1);
  expect(quizReview(margin, 80, { ...result, answers, attempts: 1 })).toMatchObject({
    answers,
    correct: { n: true },
    passed: true,
  });
});

it("accepts percentage points on the Unit 6 test", () => {
  const text = "By how many percentage points does markup exceed gross margin?";
  const props = { questions: [{ id: "n", text, correctAnswer: 22.5 }] };
  expect(calculateScore({ ...baseTieredActivity, props }, { n: "22.5%" }).score).toBe(1);
});

it.each(["0.25%", "25%%", "$25%", "%25", "2%5"])("rejects %s as a 25 percent margin", (n) => {
  expect(calculateScore({ ...baseTieredActivity, props: margin }, { n }).score).toBe(0);
});

it.each(["Tax is 5%. What amount is due?", "How many units sold?"])(
  "rejects a percent sign for %s",
  (text) => {
    const props = { questions: [{ id: "n", text, correctAnswer: 25 }] };
    expect(calculateScore({ ...baseTieredActivity, props }, { n: "25%" }).score).toBe(0);
  },
);

it.each([
  [4, 5, true],
  [3, 5, false],
  [1, 0, false],
])(
  "uses an earlier %i of %i only for progress when a retest fails",
  (score, maxScore, hasPassed) => {
    expect(
      quizReview(margin, 80, {
        answers: { n: "0" },
        attempts: 2,
        score: 0,
        maxScore: 1,
        history: [{ answers: { n: "25%" }, attempts: 1, score, maxScore }],
      }),
    ).toMatchObject({ passed: false, hasPassed, correct: { n: false } });
  },
);

it("keeps a saved zero for a previously rejected percentage", () => {
  const answers = { n: "25%" };
  expect(quizReview(margin, 80, { answers, attempts: 1, score: 0, maxScore: 1 })).toMatchObject({
    answers,
    correct: {},
    savedTotal: { score: 0, maxScore: 1 },
    passed: false,
  });
});

it("keeps the original amount and saved grade when displaying a quiz result", () => {
  const props = {
    questions: [
      { id: "n", correctAnswer: 1750 },
      { id: "other", correctAnswer: 0 },
    ],
  };
  const answers = { n: "＄１，７５０", other: "０，０" };
  expect(quizReview(props, 80, { answers, attempts: 1, score: 1, maxScore: 2 })).toMatchObject({
    answers,
    correct: { n: true, other: false },
    passed: false,
    attempts: 1,
  });
});

it.each([
  [0, 1],
  [1, 2],
])("uses the original total when the saved grade was %s of %s", (score, maxScore) => {
  const props = { questions: [{ id: "n", correctAnswer: 1750 }] };
  const answers = { n: "＄１，７５０" };
  expect(quizReview(props, 80, { answers, attempts: 1, score, maxScore })).toEqual({
    answers,
    attempts: 1,
    passed: false,
    correct: {},
    savedTotal: { score, maxScore },
  });
});
