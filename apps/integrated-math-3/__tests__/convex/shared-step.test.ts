// @vitest-environment node
import { expect, it } from "vitest";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import type { SharedStep } from "@/lib/activities/submission";
import { lessonReview, sharedLessonSteps } from "@/convex/lib/lesson_review";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { reviewChecks } from "@/lib/activities/lesson-review";
import { AUTHORED_LESSON_EXAMPLES } from "@/lib/activities/server-grading";
import { reviewSharedStep, reviewStepPrompt } from "@/lib/activities/shared-step";

it.each([
  ["4.6", "independent-candidate", "Solve 3x − 1 = 26.", "9", "Solve p − 8 = 23.", "31"],
  ["7.6", "independent-4-candidates", "Solve 5t − 3 = 2t + 9.", "4", "Solve t + 12 = 5.", "−7"],
])(
  "asks for one inverse operation in %s-1 and preserves earlier shares",
  (lesson, step, previous, priorAnswer, prompt, answer) => {
    const practice = AUTHORED_LESSON_EXAMPLES[lesson as "4.6" | "7.6"].find(
      (e) => e.number === 1,
    )!.independent;
    const activity = {
      _id: "example",
      stableActivityId: "math.im3.lesson." + lesson + ".example-1.independent",
      props: publicLesson11Practice(practice),
    } as Parameters<typeof sharedLessonSteps>[0];
    const answers =
      lesson === "4.6"
        ? {
            "independent-isolated": "sqrt(k-4)=6",
            "independent-squared": "k-4=36",
            "independent-check-left": "5",
            "independent-check-right": "5",
            "independent-set": "{40}",
            [step]: "32",
          }
        : {
            "independent-4-restrictions": "{-4,-3}",
            "independent-4-lcd": "(y+3)(y+4)",
            "independent-4-cleared-equation": "y+16=18",
            "independent-4-check-left": "0.6",
            "independent-4-check-right": "0.6",
            "independent-4-result": "2",
            [step]: "34",
          };
    const parts = gradeLesson11Practice(practice, answers, true);
    const score = parts.filter((p) => p.isCorrect).length;
    expect(score).toBe(parts.length - 1);
    const old = { step, prompt: previous, first: [priorAnswer] };
    const row: Doc<"activity_submissions"> = {
      _id: "attempt" as Id<"activity_submissions">,
      _creationTime: 1,
      createdAt: 1,
      updatedAt: 1,
      submittedAt: 1,
      userId: "student" as Id<"profiles">,
      activityId: activity._id,
      attemptOrdinal: 1,
      gradedAt: 1,
      score,
      maxScore: parts.length,
      sharedSteps: [old],
      submissionData: {
        activityId: activity._id,
        attemptNumber: 1,
        submittedAt: new Date(1).toISOString(),
        contractVersion: "practice.v1",
        status: "graded",
        mode: "independent_practice",
        answers,
        parts,
      },
    };
    const review = lessonReview(
      activity.stableActivityId,
      row.submissionData,
      score,
      parts.length,
    )!;
    expect(review.writtenReview?.check).toMatchObject({ prompt, source: "IM1 Lesson 2.2" });
    const current = { step, prompt, first: [answer] };
    expect(reviewSharedStep({ ...review, parts }, old)).toBeUndefined();
    expect(reviewSharedStep({ ...review, parts }, current)?.firstCorrect).toBe(true);
    expect(sharedLessonSteps(activity, row)).toMatchObject([{ ...old, firstCorrect: true }]);
    expect(sharedLessonSteps(activity, { ...row, sharedSteps: [current] })).toMatchObject([
      { ...current, firstCorrect: true },
    ]);
    expect(
      sharedLessonSteps(activity, { ...row, sharedSteps: [{ ...old, prompt: "Unknown" }] }),
    ).toEqual([]);
  },
);

it.each([true, false])(
  "checks squaring for the 4.6-3 candidate with correct isolation %s",
  (isolated) => {
    const practice = AUTHORED_LESSON_EXAMPLES["4.6"].find((e) => e.number === 3)!.independent;
    const activity = {
      _id: "example",
      stableActivityId: "math.im3.lesson.4.6.example-3.independent",
      props: publicLesson11Practice(practice),
    } as Parameters<typeof sharedLessonSteps>[0];
    const answers = {
      "independent-after-first-square": "x-10=1-2sqrt(x)+x",
      "independent-isolated": isolated ? "sqrt(x)=11/2" : "sqrt(x)=11",
      "independent-candidate": "11/2",
      "independent-original-left": "9/2",
      "independent-original-right": "-9/2",
      "independent-extraneous": "121/4",
      "independent-set": "{}",
    };
    const parts = gradeLesson11Practice(practice, answers, true);
    const score = parts.filter((p) => p.isCorrect).length;
    expect(score).toBe(isolated ? 6 : 5);
    const step = "independent-candidate";
    const old = { step, prompt: "Solve 3x − 1 = 26.", first: ["27"], retry: ["9"] };
    const row: Doc<"activity_submissions"> = {
      _id: "attempt" as Id<"activity_submissions">,
      _creationTime: 1,
      createdAt: 1,
      updatedAt: 1,
      submittedAt: 1,
      userId: "student" as Id<"profiles">,
      activityId: activity._id,
      attemptOrdinal: 1,
      gradedAt: 1,
      score,
      maxScore: 7,
      sharedSteps: [old],
      submissionData: {
        activityId: activity._id,
        attemptNumber: 1,
        submittedAt: new Date(1).toISOString(),
        contractVersion: "practice.v1",
        status: "graded",
        mode: "independent_practice",
        answers,
        parts,
      },
    };
    const review = lessonReview(activity.stableActivityId, row.submissionData, score, 7)!;
    const task = review.writtenReview!;
    const candidate = isolated ? task : task.otherChecks![0];
    const current = { step, prompt: "Square both sides of √(x + 1) = 6.", first: ["x + 1 = 36"] };
    expect(candidate).toMatchObject({
      partId: step,
      check: { source: "IM3 Lesson 4.3", prompt: current.prompt },
    });
    expect(reviewSharedStep({ ...review, parts }, old)).toBeUndefined();
    expect(reviewSharedStep({ ...review, parts }, current)?.firstCorrect).toBe(true);

    const before = structuredClone(row);
    expect(sharedLessonSteps(activity, row)).toMatchObject([
      { ...old, source: "IM1 Lesson 2.3", firstCorrect: false, retryCorrect: true },
    ]);
    expect(row).toEqual(before);
    const read = (check: SharedStep) =>
      sharedLessonSteps(activity, { ...row, sharedSteps: [check] });
    expect(read(current)).toMatchObject([
      { ...current, source: "IM3 Lesson 4.3", firstCorrect: true },
    ]);
    expect(read({ ...old, first: ["10"] })).toEqual([]);
    expect(read({ ...old, prompt: "Different question" })).toEqual([]);
    expect(read({ ...old, step: "independent-isolated" })).toEqual([]);
  },
);

it.each([1, 2, 3, 4])("separates distribution from multiplying product %i in 4.5-5", (n) => {
  const practice = AUTHORED_LESSON_EXAMPLES["4.5"].find((e) => e.number === 5)!.independent;
  const activity = {
    _id: "example",
    stableActivityId: "math.im3.lesson.4.5.example-5.independent",
    props: publicLesson11Practice(practice),
  } as Doc<"activities">;
  const answers = Object.fromEntries(
    practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
  );
  const step = "product-" + n;
  answers[step] = "0";
  if (n % 2 === 0) answers.setup = "0";
  const parts = gradeLesson11Practice(practice, answers, true);
  const score = parts.filter((p) => p.isCorrect).length;
  const old = { step, prompt: "Multiply (3√2)(4√5).", first: ["12√7"], retry: ["12√10"] };
  const row: Doc<"activity_submissions"> = {
    _id: "attempt" as Id<"activity_submissions">,
    _creationTime: 1,
    createdAt: 1,
    updatedAt: 1,
    submittedAt: 1,
    userId: "student" as Id<"profiles">,
    activityId: activity._id,
    attemptOrdinal: 1,
    gradedAt: 1,
    score,
    maxScore: parts.length,
    sharedSteps: [old],
    submissionData: {
      activityId: activity._id,
      attemptNumber: 1,
      submittedAt: new Date(1).toISOString(),
      contractVersion: "practice.v1",
      status: "graded",
      mode: "independent_practice",
      answers,
      parts,
    },
  };
  const review = lessonReview(activity.stableActivityId, row.submissionData, score, parts.length)!;
  const task = review.writtenReview!;
  const product = n % 2 === 0 ? task.otherChecks![0] : task;
  expect(product.partId).toBe(step);
  expect(product.check?.source).toBe("IM2 Lesson 10.6");
  expect(product.check?.prompt).toContain("3√2(4√5 + 2√3)");
  expect(product.check?.answer).toBe("(3√2)(4√5) + (3√2)(2√3)");
  expect(task.question).toContain("(2√6)(3√3)");
  expect(task.problem).toContain("all four products");
  const current = { step, prompt: product.check!.prompt, first: [product.check!.answer] };
  expect(reviewSharedStep({ ...review, parts }, old)).toBeUndefined();
  expect(reviewSharedStep({ ...review, parts }, current)?.firstCorrect).toBe(true);
  expect(sharedLessonSteps(activity, row)).toMatchObject([
    { ...old, source: "IM2 Lesson 10.6", firstCorrect: false, retryCorrect: true },
  ]);
  expect(sharedLessonSteps(activity, { ...row, sharedSteps: [current] })).toMatchObject([
    { ...current, firstCorrect: true },
  ]);
  expect(sharedLessonSteps(activity, { ...row, sharedSteps: [{ ...old, step: "setup" }] })).toEqual(
    [],
  );
});

it.each([
  [1, "independent-2-standard-deviation"],
  [2, "independent-4-standard-deviation"],
  [3, "independent-8-class1-standard-deviation"],
  [3, "independent-8-class2-standard-deviation"],
] as const)(
  "checks the population divisor only when variance was not scored in 8.3-%i, %s",
  (number, step) => {
    const practice = AUTHORED_LESSON_EXAMPLES["8.3"].find((e) => e.number === number)!.independent;
    const activity = {
      _id: "example",
      stableActivityId: `math.im3.lesson.8.3.example-${number}.independent`,
      props: publicLesson11Practice(practice),
    } as Doc<"activities">;
    const answers = Object.fromEntries(
      practice.fields.map(({ id, answer }) => [id, id === step ? "0" : String(answer)]),
    );
    const parts = gradeLesson11Practice(practice, answers, true);
    const score = parts.filter((p) => p.isCorrect).length;
    expect(score).toBe(parts.length - 1);
    const old = {
      step,
      prompt: "The variance is 49 square units. Find the standard deviation.",
      first: ["49 units"],
      retry: ["7 units"],
    };
    const row: Doc<"activity_submissions"> = {
      _id: "attempt" as Id<"activity_submissions">,
      _creationTime: 1,
      createdAt: 1,
      updatedAt: 1,
      submittedAt: 1,
      userId: "student" as Id<"profiles">,
      activityId: activity._id,
      attemptOrdinal: 1,
      gradedAt: 1,
      score,
      maxScore: parts.length,
      sharedSteps: [old],
      submissionData: {
        activityId: activity._id,
        attemptNumber: 1,
        submittedAt: new Date(1).toISOString(),
        contractVersion: "practice.v1",
        status: "graded",
        mode: "independent_practice",
        answers,
        parts,
      },
    };
    const review = lessonReview(
      activity.stableActivityId,
      row.submissionData,
      score,
      parts.length,
    )!;
    const task = review.writtenReview!;
    expect(task.partId).toBe(step);
    expect(sharedLessonSteps(activity, row)).toMatchObject([
      { ...old, firstCorrect: false, retryCorrect: true },
    ]);
    if (number === 1) {
      expect(task.check).toMatchObject({ prompt: old.prompt, answer: "7 units" });
      return;
    }
    const check = task.check!;
    expect(check.prompt).toContain("Five scores form the entire population");
    expect(check.choices).toEqual(["16.00", "4.00", "4.47"]);
    expect(check.answer).toBe(Math.sqrt(80 / 5).toFixed(2));
    expect(task.problem).toContain(number === 2 ? "12, 14, 14, 16, 19" : "8, 10, 10, 12");
    expect(reviewSharedStep({ ...review, parts }, old)).toBeUndefined();
    for (const wrong of [Math.sqrt(80 / 4), 80 / 5]) {
      const current = {
        step,
        prompt: check.prompt,
        first: [wrong.toFixed(2)],
        retry: [check.answer],
      };
      expect(reviewSharedStep({ ...review, parts }, current)).toMatchObject({
        firstCorrect: false,
        retryCorrect: true,
      });
    }
  },
);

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

it.each([1, 2, 3, 4])(
  "checks a defined second output for g after f in row %i and keeps saved checks",
  (n) => {
    const practice = AUTHORED_LESSON_EXAMPLES["4.1"].find((e) => e.number === 4)!.independent;
    const activity = {
      _id: "example",
      stableActivityId: "math.im3.lesson.4.1.example-4.independent",
      props: publicLesson11Practice(practice),
    } as Doc<"activities">;
    const answers = Object.fromEntries(
      practice.fields.map(({ id, answer }) => [
        id,
        String(Array.isArray(answer) ? answer[0] : answer),
      ]),
    );
    const step = "independent-pairs-gf-second-" + n;
    answers[step] = "0";

    const parts = gradeLesson11Practice(practice, answers, true);
    const score = parts.filter((p) => p.isCorrect).length;
    const old = {
      step,
      prompt: "If g(2) = 6 and f has domain {2, 4}, what is f(g(2))?",
      first: ["Undefined"],
    };
    const row: Doc<"activity_submissions"> = {
      _id: "attempt" as Id<"activity_submissions">,
      _creationTime: 1,
      createdAt: 1,
      updatedAt: 1,
      submittedAt: 1,
      userId: "student" as Id<"profiles">,
      activityId: activity._id,
      attemptOrdinal: 1,
      gradedAt: 1,
      score,
      maxScore: parts.length,
      sharedSteps: [old],
      submissionData: {
        activityId: activity._id,
        attemptNumber: 1,
        submittedAt: new Date(1).toISOString(),
        contractVersion: "practice.v1",
        status: "graded",
        mode: "independent_practice",
        answers,
        parts,
      },
    };

    expect(score).toBe(21);
    const review = lessonReview(
      activity.stableActivityId,
      row.submissionData,
      score,
      parts.length,
    )!;
    const current = {
      step,
      prompt: "If f(2) = 6 and g = {(2, 5), (6, 8)}, what is g(f(2))?",
      first: ["8"],
    };
    expect(review.writtenReview).toMatchObject({
      partId: step,
      check: { source: "IM2 Lesson 12.9", prompt: current.prompt, answer: "8" },
    });
    expect(reviewSharedStep({ ...review, parts }, old)).toBeUndefined();
    expect(sharedLessonSteps(activity, row)).toMatchObject([{ ...old, firstCorrect: true }]);
    expect(sharedLessonSteps(activity, { ...row, sharedSteps: [current] })).toMatchObject([
      { ...current, firstCorrect: true },
    ]);
  },
);
