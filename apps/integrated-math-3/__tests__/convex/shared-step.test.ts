// @vitest-environment node
import { expect, it } from "vitest";
import type { SharedStep } from "@/lib/activities/submission";
import { lessonReview } from "@/convex/lib/lesson_review";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { reviewChecks } from "@/lib/activities/lesson-review";
import { AUTHORED_LESSON_EXAMPLES } from "@/lib/activities/server-grading";
import { reviewSharedStep, reviewStepPrompt } from "@/lib/activities/shared-step";

it("checks the first answer and retry for each missed Independent field", () => {
  let written = 0;
  let typed = 0;
  for (const [lesson, examples] of Object.entries(AUTHORED_LESSON_EXAMPLES)) {
    for (const { number, independent } of examples) {
      const stable = `math.im3.lesson.${lesson}.example-${number}.independent`;
      const rubric = gradeLesson11Practice(independent, {}, true);
      // Vary one saved mark at a time. Keep the shape of tables and plotted points.
      const answers = Object.fromEntries(
        rubric.map(({ partId }) => [
          partId,
          partId === "plot"
            ? (independent.graph?.expectedPoints ??
              Array.from({ length: 5 }, (_, x) => ({ x, y: 0 })))
            : partId === "offsets"
              ? ["1", "2"]
              : partId === "inputs" || partId === "table"
                ? ["1", "2", "3", "4", "5"]
                : "0",
        ]),
      );
      for (const missed of rubric) {
        const parts = rubric.map(({ partId }) => ({
          partId,
          rawAnswer: answers[partId],
          isCorrect: partId !== missed.partId,
          score: Number(partId !== missed.partId),
          maxScore: 1,
        }));
        const data = {
          contractVersion: "practice.v1",
          status: "graded",
          mode: "independent_practice",
          answers,
          parts,
        } as Parameters<typeof lessonReview>[1];
        const record = { ...lessonReview(stable, data, parts.length - 1, parts.length), parts };
        const name = stable + " / " + missed.partId;
        if (record.review) {
          typed++;
          const step = record.review;
          const task = reviewChecks[step];
          const first = task.fields.map(([, answer]) => String(answer));
          const wrong = task.fields.map(([, answer, options]) =>
            options ? options.find((value) => value !== answer)! : String(Number(answer) + 1),
          );
          const check = { step, prompt: reviewStepPrompt(step, parts), first };
          expect(reviewSharedStep(record, check), name).toEqual({
            ...check,
            labels: task.fields.map(([label]) => label),
            source: "earlierLesson" in task ? task.earlierLesson : "Current step",
            firstCorrect: true,
          });
          expect(
            reviewSharedStep(record, { ...check, first: wrong, retry: first }),
            name,
          ).toMatchObject({ firstCorrect: false, retryCorrect: true });
          expect(
            reviewSharedStep(record, { ...check, first: wrong, retry: wrong }),
            name,
          ).toBeUndefined();
        } else {
          written++;
          const { partId, check } = record.writtenReview!;
          const { prompt, source, choices, answer } = check!;
          const [wrong, other] = choices.filter((value) => value !== answer);
          const entry = { step: partId, prompt, first: [answer] };
          expect(reviewSharedStep(record, entry), name).toMatchObject({
            ...entry,
            source,
            firstCorrect: true,
          });
          expect(
            reviewSharedStep(record, { ...entry, first: [wrong], retry: [answer] }),
            name,
          ).toMatchObject({ firstCorrect: false, retryCorrect: true });
          expect(
            reviewSharedStep(record, { ...entry, first: [wrong], retry: [other] }),
            name,
          ).toMatchObject({ firstCorrect: false, retryCorrect: false });
        }
      }
    }
  }
  expect({ typed, written }).toEqual({ typed: 282, written: 1825 });
});

it("requires the exact missed step, prompt, field count and valid first and final values", () => {
  const parts = [{ partId: "positive-imaginary-root", isCorrect: false }];
  const review: Parameters<typeof reviewSharedStep>[0] = {
    review: "radical",
    otherReviews: ["rootCoefficients", "extremum"],
    parts,
  };
  const prompt = "Write (10 ± 6i√5)/8 as p + ki√5. Find both values of k.";
  const check = { step: "rootCoefficients", prompt, first: ["3/4", "−0.75"] };
  const read = (change: Partial<SharedStep> = {}) =>
    reviewSharedStep(review, { ...check, ...change });
  expect(reviewStepPrompt("radical", parts)).toBe(
    "Write the principal square root √(−180) as mi√r. Use a positive square-free r.",
  );
  expect(reviewStepPrompt("radical", [])).toBe(reviewChecks.radical.prompt);
  expect(read()?.firstCorrect).toBe(true);
  expect(read({ first: ["0", "-1"], retry: check.first })?.retryCorrect).toBe(true);
  const select = { step: "extremum", prompt: reviewChecks.extremum.prompt };
  expect(read({ ...select, first: ["Maximum"], retry: ["Minimum"] })?.firstCorrect).toBe(false);
  for (const change of [
    { prompt: reviewChecks.rootCoefficients.prompt },
    { step: "half", prompt: reviewChecks.half.prompt, first: ["-5"] },
    { step: "constructor" },
    { first: ["1"] },
    { first: ["0", "-1"] },
    { first: ["3/4", "−3/4", "0"] },
    { retry: check.first },
    { first: ["0", "1"], retry: ["0", "1"] },
    { first: ["0", "1"], retry: [] },
    ...["1/0", "nan", "", "9".repeat(101)].map((value) => ({
      first: ["2", value],
      retry: check.first,
    })),
    { ...select, first: ["minimum"], retry: ["Minimum"] },
  ])
    expect(read(change)).toBeUndefined();
});

it("accepts an optional second written check only with an offered and different retry", () => {
  const check = {
    source: "IM1",
    prompt: "Choose a sign.",
    choices: ["+", "−", "0"],
    answer: "+",
    hint: "",
    explanation: "",
  };
  const part = { partId: "b", step: "Sign", check };
  const review = {
    parts: [
      { partId: "a", isCorrect: false },
      { partId: "b", isCorrect: false },
    ],
    writtenReview: {
      partId: "a",
      step: "Number",
      check: { ...check, prompt: "Choose a number." },
      otherChecks: [part],
      question: "",
      explanation: "",
      problem: "",
      solution: "",
    },
  };
  const read = (change: Partial<SharedStep> = {}) =>
    reviewSharedStep(review, {
      step: "b",
      prompt: check.prompt,
      first: ["−"],
      retry: ["+"],
      ...change,
    });
  expect(read()?.retryCorrect).toBe(true);
  for (const change of [
    { step: "a" },
    { prompt: "Other" },
    { first: [] },
    { first: ["+"] },
    { first: ["not offered"] },
    { retry: undefined },
    { retry: ["−"] },
    { retry: [] },
    { retry: ["+", "0"] },
    { retry: ["other"] },
  ])
    expect(read(change)).toBeUndefined();
});
