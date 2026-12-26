import questions from "../../curriculum/questions.json";
import reviews from "../../curriculum/checkpoint-review.json";
import { describe, it, expect } from "vitest";
import { gradeQuestion, questionSchema, type Question } from "../../lib/practice/question";
const numeric: Question = {
  kind: "numeric",
  prompt: "Find one half.",
  answer: 0.5,
  explanation: "1 divided by 2 is 0.5.",
};
describe("question validation and scoring", () => {
  it("accepts decimal and fraction answers", () => {
    for (const answer of [".5", "1/2", "-1/-2", " 0.5 "])
      expect(gradeQuestion(numeric, answer).score).toBe(1);
  });
  it("rejects malformed and nonfinite answers", () => {
    for (const answer of ["", "1/0", "Infinity", "NaN", "0.5abc", "1/2/3", "1e999"])
      expect(gradeQuestion(numeric, answer).score).toBe(0);
  });
  it("rejects duplicate choice IDs and missing answer choices", () => {
    const base = {
      kind: "choice",
      prompt: "Choose 2.",
      choices: [
        { id: "a", text: "1" },
        { id: "b", text: "2" },
      ],
      answer: "b",
      explanation: "2 is the requested number.",
    };
    expect(questionSchema.safeParse(base).success).toBe(true);
    expect(questionSchema.safeParse({ ...base, answer: "c" }).success).toBe(false);
    expect(
      questionSchema.safeParse({
        ...base,
        choices: [
          { id: "b", text: "1" },
          { id: "b", text: "2" },
        ],
      }).success,
    ).toBe(false);
  });
});

it("requires exact signed fractions only when the prompt asks for that format", () => {
  const task: Question = { ...numeric, prompt: "Find cos θ. Enter a fraction.", answer: -35 / 37 };
  for (const answer of [
    "-35/37",
    "35/-37",
    " −70 / +74 ",
    "-35000000000000000000/37000000000000000000",
  ])
    expect(gradeQuestion(task, answer).score, answer).toBe(1);
  for (const answer of [
    "35/37",
    "-35/-37",
    "-35/0",
    "-0.945945946",
    "-35.0/37",
    "-945945946/1000000000",
    "-35000000000000000001/37000000000000000000",
    "-3 5/37",
  ])
    expect(gradeQuestion(task, answer).score, answer).toBe(0);
  for (const prompt of [
    "Enter a fraction or decimal.",
    "What fraction of the circle does it cover?",
  ])
    expect(gradeQuestion({ ...numeric, prompt }, "0.5").score).toBe(1);
});

it("checks all fourteen current fraction-only tasks against exact lesson values", () => {
  const cases = [
    [questions["module-13-lesson-1"], -35, 37],
    [reviews["module-7-lesson-5"].specific, 6, 11],
    [reviews["module-10-lesson-3"].specific, 1, 9],
    [reviews["module-13-lesson-1"].step, 144, 169],
    [reviews["module-13-lesson-1"].specific, -24, 25],
    [reviews["module-13-lesson-1"].retry, -15, 17],
    [reviews["module-13-lesson-2"].step, 7, 4],
    [reviews["module-13-lesson-2"].specific, 20, 21],
    [reviews["module-13-lesson-2"].retry, 15, 8],
    [reviews["module-13-lesson-3"].specific, 24, 25],
    [reviews["module-13-lesson-3"].retry, 1, 4],
    [reviews["module-13-lesson-4"].step, 168, 625],
    [reviews["module-13-lesson-4"].specific, 240, 289],
    [reviews["module-13-lesson-4"].retry, 120, 169],
  ] as const;
  for (const [task, n, d] of cases) {
    const q = questionSchema.parse({ ...task, kind: "numeric" });
    expect(q.answer).toBe(n / d);
    expect(gradeQuestion(q, String(n / d)).score, q.prompt).toBe(0);
    expect(gradeQuestion(q, `${n * -3} / ${d * -3}`).score, q.prompt).toBe(1);
    expect(gradeQuestion(q, `${n * 1e10 + 1}/${d * 1e10}`).score, q.prompt).toBe(0);
    expect(gradeQuestion(q, `${n}/${"0".repeat(128)}${d}`).score, q.prompt).toBe(0);
  }
});

it("requires exact ratios for every checkpoint, review and specific error key", () => {
  for (const [slug, guide] of Object.entries(reviews)) {
    const question = questions[slug as keyof typeof questions];
    const keys = [
      question.answer,
      guide.step.answer,
      guide.retry.answer,
      guide.specific.answer,
      guide.specific.wrong,
    ];
    if ("product" in guide) keys.push(guide.product.answer, guide.product.wrong);
    for (const answer of keys) {
      const q = { ...numeric, answer };
      const d = Array.from({ length: 625 }, (_, i) => i + 1).find(
        (divisor) => Math.round(answer * divisor) / divisor === answer,
      );
      if (!d) throw Error(slug);
      const n = Math.round(answer * d);
      expect(gradeQuestion(q, `${-2 * n}/${-2 * d}`).score, slug).toBe(1);
      expect(gradeQuestion(q, `${n * 1e10 + 1}/${d * 1e10}`).score, slug).toBe(0);
    }
  }
});

it("keeps explicit tolerance and decimal input for repeating values", () => {
  for (const answer of ["0.50", "+.5", "−1.5 / −3.", ".25/.50", "＋０．５０", "－１．５ ／ −３．"])
    expect(gradeQuestion(numeric, answer).score).toBe(1);
  for (const answer of [
    "0.50000000001",
    "0.5000000000000000000001",
    "1.0000000000000000001/2",
    "１．００００００００００００００００００１／２",
  ])
    expect(gradeQuestion(numeric, answer).score).toBe(0);
  expect(gradeQuestion({ ...numeric, tolerance: 0.01 }, "501/1000").score).toBe(1);
  expect(gradeQuestion({ ...numeric, answer: 1 / 6 }, "0.166666667").score).toBe(1);
  expect(gradeQuestion({ ...numeric, answer: 1 / 6 }, "166666667/1000000000").score).toBe(0);
});
