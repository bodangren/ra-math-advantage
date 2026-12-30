import { COURSES } from "@/lib/courses/registry";
// @vitest-environment node
import { getPracticeSteps } from "@/convex/student/knowledge_state";
import { expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import type { Id } from "@/convex/_generated/dataModel";
import type { MutationCtx } from "@/convex/_generated/server";
import { gradeStepCheck, independentProgress } from "@/convex/lib/independent_history";
import { answered, independentSteps } from "@/convex/lib/lesson_review";
import {
  seedLesson14PracticeV2,
  seedLesson15PracticeV2,
  seedLesson16PracticeV2,
  seedLesson24PracticeV2,
  seedLesson41PracticeV2,
  seedLesson44PracticeV2,
  seedLesson46PracticeV2,
  seedLesson51PracticeV2,
  seedLesson73PracticeV2,
  seedLesson74PracticeV2,
  seedLesson76PracticeV2,
  seedLesson83PracticeV2,
  seedLesson92PracticeV2,
  seedLesson96PracticeV2,
} from "@/convex/seed/seed_lesson_1_2_practice";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import {
  AUTHORED_LESSON_EXAMPLES,
  authoredPractice,
  gradeServerOwnedSubmission,
  type ServerOwnedActivity,
} from "@/lib/activities/server-grading";

type Answers = Record<string, string>;
const examples: [string, number, Answers, Answers?][] = [
  ["1.4", 1, { "zero-form": "15x^2+5x=0" }],
  ["1.4", 2, { "zero-form": "x^2+2x-15=0" }],
  ["1.4", 4, { "zero-form": "4x^2+4x-8=0" }],
  ["1.4", 5, { "zero-form": "x^2-144=0" }],
  ["1.4", 6, { "zero-form": "25y^2-30y+9=0" }],
  ["1.5", 4, { constant: "81/4" }, { half: "-9/2" }],
  ["1.5", 5, { add: "4" }, { normalized: "x^2-4x=12" }],
  ["1.5", 7, { "square-term": "25/36" }, { normalized: "x^2+5x/3-2/3=0" }],
  ["1.5", 8, { "square-term": "9" }, { normalized: "x^2+6x+19=0" }],
  ["1.5", 10, { "square-term": "9" }],
  ["1.6", 2, { discriminant: "72" }],
  ["1.6", 3, { discriminant: "-60" }],
  ["1.6", 4, { "square-d": "16", "nonsquare-d": "12", "zero-d": "0", "negative-d": "-20" }],
  ["2.4", 2, { restriction: "-5" }],
  ["2.4", 3, { restriction: "-6" }],
  ["2.4", 4, { excluded: "-2" }],
  ["2.4", 5, { excluded: "1/3" }],
  [
    "4.1",
    4,
    {
      "independent-pairs-fg-first-1": "1",
      "independent-pairs-fg-second-1": "undefined",
      "independent-pairs-fg-first-2": "13",
      "independent-pairs-fg-second-2": "undefined",
      "independent-pairs-fg-first-3": "9",
      "independent-pairs-fg-second-3": "undefined",
      "independent-pairs-fg-first-4": "-3",
      "independent-pairs-fg-second-4": "undefined",
      "independent-pairs-gf-first-1": "-14",
      "independent-pairs-gf-second-1": "9",
      "independent-pairs-gf-first-2": "-6",
      "independent-pairs-gf-second-2": "1",
      "independent-pairs-gf-first-3": "-18",
      "independent-pairs-gf-second-3": "13",
      "independent-pairs-gf-first-4": "-2",
      "independent-pairs-gf-second-4": "-3",
    },
  ],
  ["4.4", 5, { "center-x": "2", "center-y": "9" }, { curve: "-cbrt(x-2)+9" }],
  [
    "4.6",
    3,
    {
      "independent-original-left": "9/2",
      "independent-original-right": "-9/2",
      "independent-extraneous": "121/4",
      "independent-set": "{}",
    },
    { "independent-candidate": "121/4" },
  ],
  ["5.1", 1, { asymptote: "y=0" }],
  ["5.1", 2, { "f-asymptote": "y=0", "g-asymptote": "y=-5" }],
  ["5.1", 3, { asymptote: "y=2" }, { k: "2" }],
  ["5.1", 6, { asymptote: "y=0" }],
  ["5.1", 7, { asymptote: "y=9" }],
  [
    "7.3",
    4,
    { "independent-48-h": "4", "independent-48-k": "-5" },
    { "independent-48-rule": "2/(x-4)-5" },
  ],
  [
    "7.4",
    1,
    { "independent-4-vertical-asymptote": "x=1.5" },
    { "independent-4-function": "(x^3+64)/(16x-24)" },
  ],
  [
    "7.4",
    2,
    { "independent-7-vertical-asymptote": "x=0" },
    { "independent-7-function": "(18x-12)/(6x)" },
  ],
  [
    "7.4",
    3,
    { "independent-10-vertical-asymptote": "x=-7/2" },
    { "independent-10-function": "(x-3)/(2x+7)" },
  ],
  [
    "7.4",
    4,
    { "independent-14-vertical-asymptote": "x=4/2" },
    { "independent-14-function": "(2x^2+7x)/(x-2)" },
  ],
  [
    "7.6",
    1,
    {
      "independent-4-check-left": "0.6",
      "independent-4-check-right": "0.6",
      "independent-4-result": "2",
    },
    { "independent-4-restrictions": "{-4,-3}", "independent-4-candidates": "2" },
  ],
  [
    "7.6",
    2,
    { "independent-9-check": "undefined", "independent-9-result": "no solution" },
    { "independent-9-restrictions": "{-1}", "independent-9-candidate": "-1" },
  ],
  ["8.3", 1, { "independent-2-mean": "9.8889" }],
  ["9.2", 3, { radius: "41" }],
  ["9.2", 4, { radius: "3" }],
  ["9.6", 1, { "i1-amplitude": "1" }],
  ["9.6", 2, { "i2-amplitude": "2" }],
  ["9.6", 3, { "i3-amplitude": "2" }],
  ["9.6", 5, { "i5-amplitude": "3" }],
];

it("uses distinct assigned problems and a unique step title within each lesson", () => {
  expect(independentSteps).toHaveLength(14);
  const titles = new Set<string>();
  const exercises = [];
  for (const { lesson, title, exercises: group } of independentSteps) {
    expect(title.trim()).not.toBe("");
    titles.add(lesson + ":" + title);
    const prompts = new Set<string>();
    for (const example of Object.keys(group)) {
      const key = lesson + "-" + example;
      expect(Object.hasOwn(credit.assigned, key), key).toBe(true);
      const task = AUTHORED_LESSON_EXAMPLES[lesson].find((item) => item.number === Number(example));
      prompts.add(task!.independent.prompt);
      exercises.push(key);
    }
    expect(prompts.size).toBe(Object.keys(group).length);
    if (lesson === "1.6") expect(prompts.size).toBe(3);
    else if (["4.1", "4.4", "4.6", "7.3", "8.3"].includes(lesson)) expect(prompts.size).toBe(1);
    else if (lesson === "9.2" || lesson === "7.6") expect(prompts.size).toBe(2);
    else expect(prompts.size).toBeGreaterThanOrEqual(4);
  }
  expect(titles.size).toBe(independentSteps.length);
  expect(exercises.sort()).toEqual(
    examples.map(([lesson, number]) => lesson + "-" + number).sort(),
  );
});

it.each(examples)(
  "checks the exact fields in Lesson %s Example %i",
  (lesson, number, parts, requires = {}) => {
    const group = independentSteps.find((step) => step.lesson === lesson)!;
    if (lesson === "1.5") expect(group.title).toBe("Complete the square");
    if (lesson === "7.4") expect(group.title).toBe("Find the vertical asymptote");
    const binding = group.exercises[number];
    expect(binding.parts).toEqual(Object.keys(parts));
    expect(binding.requires ?? []).toEqual(Object.keys(requires));
    const practice = AUTHORED_LESSON_EXAMPLES[lesson].find(
      (item) => item.number === number,
    )!.independent;
    const answers = { ...parts, ...requires };
    const grades = gradeLesson11Practice(practice, answers, true);
    for (const [partId, answer] of Object.entries(answers)) {
      expect(answered(partId, answer, practice)).toBe(true);
      expect(grades.filter((part) => part.partId === partId)).toEqual([
        { partId, rawAnswer: answer, isCorrect: true, score: 1, maxScore: 1 },
      ]);
      const changed = gradeLesson11Practice(practice, { ...answers, [partId]: "999" }, true);
      expect(changed.find((part) => part.partId === partId)?.isCorrect).toBe(false);
    }
  },
);

const seeds = {
  "1.4": seedLesson14PracticeV2,
  "1.5": seedLesson15PracticeV2,
  "1.6": seedLesson16PracticeV2,
  "2.4": seedLesson24PracticeV2,
  "4.1": seedLesson41PracticeV2,
  "4.4": seedLesson44PracticeV2,
  "4.6": seedLesson46PracticeV2,
  "5.1": seedLesson51PracticeV2,
  "7.3": seedLesson73PracticeV2,
  "7.4": seedLesson74PracticeV2,
  "7.6": seedLesson76PracticeV2,
  "8.3": seedLesson83PracticeV2,
  "9.2": seedLesson92PracticeV2,
  "9.6": seedLesson96PracticeV2,
};

async function seededLesson(lesson: keyof typeof seeds) {
  const source = AUTHORED_LESSON_EXAMPLES[lesson];
  const lessonId = "lessons:test" as Id<"lessons">;
  const userId = "profiles:test" as Id<"profiles">;
  type Row = Record<string, unknown>;
  const tables: Record<string, Row[]> = {
    lessons: [{ _id: lessonId, courseKey: "im3" }],
    lesson_versions: [{ _id: "first", lessonId, version: 1, status: "published" }],
    phase_versions: source.map(({ number }) => ({
      _id: "phase:" + number,
      lessonVersionId: "first",
      phaseNumber: number,
      phaseType: "worked_example",
      title: "Worked Example " + number,
    })),
    activity_submissions: [],
  };
  const db = {
    get(id: string) {
      return (
        Object.values(tables)
          .flat()
          .find((row) => row._id === id) ?? null
      );
    },
    insert(table: string, value: Row) {
      const rows = (tables[table] ??= []);
      const _id = table + ":" + (rows.length + 1);
      rows.push({ ...value, _id });
      return _id;
    },
    query(table: string) {
      return {
        withIndex(_index: string, where: (q: unknown) => void) {
          let rows = tables[table] ?? [];
          where({
            eq(key: string, value: unknown) {
              rows = rows.filter(
                (row) =>
                  (key === "content.activityId" ? (row.content as Row)?.activityId : row[key]) ===
                  value,
              );
              return this;
            },
          });
          return {
            async *[Symbol.asyncIterator]() {
              yield* rows;
            },
            unique: () => rows[0] ?? null,
            collect: () => {
              expect(["lesson_versions", "phase_versions", "lesson_standards"]).toContain(table);
              return rows;
            },
            take: (count: number) => {
              expect(count).toBe(table === "practice_variants" ? COURSES.length + 1 : 2);
              return rows.slice(0, count);
            },
          };
        },
      };
    },
  };
  const ctx = { db } as unknown as MutationCtx;
  await seeds[lesson](ctx, lessonId, 1);

  return async (
    number: number,
    missed: string[] = [],
    savedAnswers: Answers = {},
    extra: [number, string][] = [],
  ) => {
    const stable = `math.im3.lesson.${lesson}.example-${number}.independent`;
    const activity = tables.activities.find((row) => row.stableActivityId === stable)!;
    const activityId = String(activity._id);
    const practice = authoredPractice(lesson, number, "independent")!;
    const answers: Row = {};
    for (const { id, answer } of practice.fields) {
      const expected = Array.isArray(answer)
        ? answer[0]
        : typeof answer === "object"
          ? "value" in answer
            ? answer.value
            : answer.polynomial
          : answer;
      answers[id] = missed.includes(id) ? "999" : String(expected);
    }
    if (practice.graph?.expectedPoints) answers.plot = practice.graph.expectedPoints;
    const submittedAt = 100 + tables.activity_submissions.length;
    const grade = gradeServerOwnedSubmission(
      { ...activity, id: activityId } as ServerOwnedActivity,
      buildPracticeSubmissionEnvelope({
        activityId,
        mode: "independent_practice",
        answers,
        submittedAt: new Date(submittedAt),
      }),
    );
    expect(
      grade.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId),
      stable,
    ).toEqual(missed);
    // Model the original answer and its saved verdict before a grading rule changed.
    for (const [id, raw] of Object.entries(savedAnswers)) {
      grade.submissionData.answers[id] = raw;
      grade.submissionData.parts.find((part) => part.partId === id)!.rawAnswer = raw;
    }
    const stored = structuredClone(grade);
    db.insert("activity_submissions", {
      ...grade,
      userId,
      activityId,
      attemptOrdinal: 1,
      submittedAt,
      gradedAt: submittedAt,
      stepChecks: extra.map(([n, answer], index) =>
        gradeStepCheck(lesson, n, answer, new Date(submittedAt + index + 1).toISOString()),
      ),
    });
    const result = await independentProgress(ctx, userId, stable);
    expect(await independentProgress(ctx, userId)).toEqual(result);
    const query = getPracticeSteps as unknown as {
      _handler(ctx: MutationCtx, args: { studentId: typeof userId }): Promise<unknown[]>;
    };
    expect(await query._handler(ctx, { studentId: userId })).toEqual(
      (result.stepProgress ?? [])
        .filter((step) => step.correct < 3)
        .map(({ lesson, title, correct, example, nextExample }) => ({
          lesson,
          title,
          correct,
          example,
          ...(nextExample && { nextExample }),
        })),
    );
    expect(await query._handler(ctx, { studentId: "profiles:other" as Id<"profiles"> })).toEqual(
      [],
    );
    expect(grade).toEqual(stored);
    return result.stepProgress;
  };
}

it.each([
  ["1.4", 8, "x²−6x+16=0", "x² − 6x = -16", 9],
  ["2.4", 1, "-15/2", "2x + 15", 3],
  ["7.4", 1, "x=-9/2", "2x + 9", 3],
  ["7.4", 8, "x=5", "2x − 10", 9],
] as const)(
  "replays Lesson %s question %i with its saved grade and skips earlier help",
  async (lesson, retired, answer, prompt, next) => {
    const submit = await seededLesson(lesson);
    const tasks = examples.filter(([key]) => key === lesson);
    const [, last, fields] = tasks.pop()!;
    for (const [, n] of tasks) await submit(n);
    const saved = Array.from({ length: retired }, (_, i): [number, string] => [
      i + 1,
      i + 1 === retired ? answer : "0",
    ]);
    expect(await submit(last, Object.keys(fields), {}, saved)).toMatchObject([
      {
        correct: 1,
        lastCheck: {
          number: retired,
          answer,
          correct: true,
          prompt: expect.stringContaining(prompt),
        },
        nextCheck: { number: next },
      },
    ]);
  },
);

it.each([
  ["2.4", [3, 4, 6, 7, 10, 11, 13, 14, 17, 18, 20, 21, 23, 24]],
  ["7.4", [3, 5, 6, 9, 10, 12, 13, 15, 16, 19, 20, 22, 23]],
] as const)(
  "exhausts Lesson %s without offering unused review questions or accepting a jump",
  async (lesson, numbers) => {
    for (const skip of [false, true]) {
      const submit = await seededLesson(lesson);
      const tasks = examples.filter(([key]) => key === lesson);
      const [, last, fields] = tasks.pop()!;
      for (const [, n] of tasks) await submit(n);
      const answers = numbers.slice(skip ? 1 : 0).map((n): [number, string] => [n, "0"]);
      const progress = await submit(last, Object.keys(fields), {}, answers);
      if (skip) expect(progress).toBeUndefined();
      else {
        expect(progress).toMatchObject([{ correct: 0, lastCheck: { number: numbers.at(-1) } }]);
        expect(progress![0].nextCheck).toBeUndefined();
      }
    }
  },
);

it("keeps a saved signed denominator miss and counts the next normalized fraction", async () => {
  const submit = await seededLesson("2.4");
  for (const n of [2, 3, 4]) await submit(n);
  const progress = await submit(5, ["excluded"], {}, [
    [3, "29/-2"],
    [4, "0"],
    [6, "26/2"],
    [7, "-33/2"],
  ]);
  expect(progress).toMatchObject([
    {
      correct: 2,
      lastCheck: { number: 7, answer: "-33/2", correct: true },
      nextCheck: { number: 10 },
    },
  ]);
});

it.each([
  ["4.6", 3, "independent-isolated", "2sqrt(x)=11", "independent-extraneous"],
  ["4.6", 3, "independent-isolated", "-2sqrt(x)=-11", "independent-extraneous"],
  ["7.6", 1, "independent-4-cleared-equation", "13y+52-12y-36=18", "independent-4-check-left"],
] as const)(
  "keeps the original step result in %s-%i after accepting %s = %s",
  async (lesson, n, field, answer, miss) => {
    const submit = await seededLesson(lesson);
    expect(await submit(n, [field, miss], { [field]: answer })).toMatchObject([
      { example: n, correct: 0 },
    ]);
  },
);

it("keeps unrelated progress on the earlier radical extension and validates its whole result", async () => {
  const submit = await seededLesson("4.6");
  await submit(3, ["independent-extraneous"]);
  const id = "independent-isolated";
  expect(await submit(10, [id], { [id]: "4sqrt(x)=30" })).toMatchObject([
    { example: 3, correct: 1, nextCheck: { number: 1 } },
  ]);
  const invalid = await seededLesson("4.6");
  await invalid(3, ["independent-extraneous"]);
  expect(await invalid(10, [id], { [id]: "sqrt(x)=15/2" })).toBeUndefined();
});

it("does not give new step credit for a saved miss on a new choice in Lesson 7.6", async () => {
  const submit = await seededLesson("7.6");
  await submit(1);
  const id = "independent-9-check";
  expect(
    await submit(2, [id], { [id]: "A denominator is zero, so the equation is undefined" }),
  ).toMatchObject([{ example: 2, correct: 0, nextCheck: { number: 1 } }]);
});

it("keeps a saved miss after keyboard support and before equivalent answers", async () => {
  const submit = await seededLesson("4.6");
  const id = "independent-extraneous";
  const answers = {
    [id]: "242/8",
    "independent-after-first-square": "ｘ－１０＝１－２sqrt(ｘ)＋ｘ",
  };
  const practice = authoredPractice("4.6", 3, "independent")!;
  expect(
    gradeLesson11Practice(practice, answers, true, "keyboard").find((p) => p.partId === id)?.score,
  ).toBe(0);
  expect(gradeLesson11Practice(practice, answers, true).find((p) => p.partId === id)?.score).toBe(
    1,
  );
  expect(await submit(3, [id], answers)).toMatchObject([{ example: 3, correct: 0 }]);
  expect(await (await seededLesson("4.6"))(3, [], answers)).toBeUndefined();
});

it("keeps earlier full-width misses and counts later correct answers", async () => {
  const submit = await seededLesson("1.6");
  expect(await submit(2, ["discriminant"], { discriminant: "７２" })).toMatchObject([
    { example: 2, correct: 0 },
  ]);
  expect(await submit(3, [], { discriminant: "－６０" })).toMatchObject([
    { example: 2, correct: 1 },
  ]);
});

it("rejects mixed full-width grading rules within one saved attempt", async () => {
  const submit = await seededLesson("1.6");
  await submit(2, ["discriminant"]);
  expect(
    await submit(3, ["negated-b"], { discriminant: "－６０", "negated-b": "１２" }),
  ).toBeUndefined();
});

it("keeps verified zero-form progress when an earlier rubric rejected equivalent roots", async () => {
  const submit = await seededLesson("1.4");
  await submit(2, ["zero-form"]);
  expect(
    await submit(1, ["second-root", "check-second"], {
      "second-root": "x=-1/3",
      "check-second": "-10/6",
    }),
  ).toMatchObject([{ example: 2, correct: 1 }]);
  expect(await submit(6, ["root"], { root: "0.6" })).toMatchObject([{ example: 2, correct: 2 }]);
  expect(await submit(5)).toMatchObject([{ example: 2, correct: 3 }]);
});

it("rejects an inconsistent zero-form verdict even with an earlier root grade", async () => {
  const submit = await seededLesson("1.4");
  await submit(2, ["zero-form"]);
  expect(await submit(6, ["root"], { root: "0.6", "zero-form": "y=0" })).toBeUndefined();
});

it("requires one complete rubric for the saved root and substitution", async () => {
  const submit = await seededLesson("1.4");
  await submit(2, ["zero-form"]);
  expect(await submit(6, [], { root: "0.6" })).toMatchObject([{ example: 2, correct: 1 }]);
  // The original rules reject both answers. The current rules accept both.
  expect(
    await submit(1, ["second-root"], {
      "second-root": "-2/6",
      "check-second": "-10/6",
    }),
  ).toBeUndefined();
});

it.each(Object.keys(seeds) as (keyof typeof seeds)[])(
  "counts each new assigned problem after a miss in Lesson %s and offers extra practice if needed",
  async (lesson) => {
    const submit = await seededLesson(lesson);
    const { title } = independentSteps.find((step) => step.lesson === lesson)!;
    const problems = examples.filter(([key]) => key === lesson);
    for (const [index, [, number, fields]] of problems.entries()) {
      const miss = index === 0 || index === 4;
      const nextExample = index < 3 ? problems[index + 1]?.[1] : undefined;
      expect(await submit(number, miss ? Object.keys(fields) : [])).toEqual([
        {
          title,
          lesson,
          example: miss ? number : problems[0][1],
          correct: miss ? 0 : index,
          ...(nextExample && { nextExample }),
          ...(!nextExample &&
            index !== 3 && {
              nextCheck: {
                number: lesson === "1.5" ? 3 : 1,
                submissionId: expect.any(String),
                prompt: lesson === "1.5" ? expect.stringContaining("x² + 15x") : expect.any(String),
              },
            }),
        },
      ]);
    }
  },
);

it("skips both correct and incorrect vertical asymptotes after a wrong function", async () => {
  const submit = await seededLesson("7.4");
  await submit(1, ["independent-4-vertical-asymptote"]);
  expect(await submit(2, ["independent-7-function"])).toMatchObject([
    { example: 1, correct: 0, nextExample: 3 },
  ]);
  expect(await submit(3)).toMatchObject([{ example: 1, correct: 1, nextExample: 4 }]);
  expect(
    await submit(4, ["independent-14-function", "independent-14-vertical-asymptote"]),
  ).toMatchObject([{ example: 1, correct: 1 }]);
});

it.each(["f-asymptote", "g-asymptote"])(
  "resets on a single missed %s and ignores a wrong setup",
  async (partId) => {
    const submit = await seededLesson("5.1");
    await submit(1, ["asymptote"]);
    expect(await submit(2, [partId])).toMatchObject([{ example: 2, correct: 0, nextExample: 3 }]);
    expect(await submit(3, ["k"])).toMatchObject([{ example: 2, correct: 0, nextExample: 6 }]);
  },
);

it.each(["square-d", "nonsquare-d", "zero-d", "negative-d"])(
  "counts the four cases once and detects a single missed discriminant in %s",
  async (field) => {
    const submit = await seededLesson("1.6");
    expect(await submit(2, ["denominator"])).toBeUndefined();
    expect(await submit(4, [field])).toMatchObject([{ example: 4, correct: 0, nextExample: 3 }]);
    expect(await submit(3, ["radicand"])).toMatchObject([
      { example: 4, correct: 1, nextCheck: { number: 1 } },
    ]);
  },
);

it("keeps classifying roots and finding the discriminant separate", async () => {
  const submit = await seededLesson("1.6");
  await submit(2, ["discriminant"]);
  expect(await submit(4, ["zero-count", "negative-type"])).toMatchObject([
    { example: 2, correct: 1 },
  ]);
  expect(await submit(3, ["discriminant"])).toMatchObject([
    { example: 3, correct: 0, nextCheck: { number: 1 } },
  ]);
});

it("does not count calculator output as independent work on a mean", async () => {
  const submit = await seededLesson("8.3");
  expect(await submit(1, ["independent-2-variance"])).toBeUndefined();
  expect(independentSteps.find((s) => s.lesson === "8.3")?.exercises).toEqual({
    1: { parts: ["independent-2-mean"] },
  });
});

it("does not advance on a prerequisite that previously joined separate digits", async () => {
  const submit = await seededLesson("1.5");
  await submit(4, ["constant"]);
  expect(await submit(5, [], { normalized: "x^2-4x=1 2" })).toMatchObject([
    { example: 4, correct: 0, nextExample: 7 },
  ]);
  expect(await submit(7)).toMatchObject([{ example: 4, correct: 1 }]);
});

it("keeps radius practice when an older score rounded a trigonometric ratio", async () => {
  const submit = await seededLesson("9.2");
  expect(await submit(3, ["radius"], { tangent: "4.4444444444" })).toMatchObject([
    { example: 3, correct: 0, nextExample: 4 },
  ]);
  expect(await submit(4, ["tangent"], { tangent: "0.0000000001" })).toMatchObject([
    { example: 3, correct: 1 },
  ]);
});

it("keeps a radius error when an older score accepted a split sine numerator", async () => {
  const submit = await seededLesson("9.2");
  expect(await submit(3, ["radius"], { sine: "-4 0/41" })).toMatchObject([
    { example: 3, correct: 0, nextExample: 4 },
  ]);
});

it("keeps the distance from the origin separate from a trigonometric ratio", async () => {
  const submit = await seededLesson("9.2");
  expect(await submit(3, ["sine"])).toBeUndefined();
  expect(await submit(4, ["radius"])).toMatchObject([
    { example: 4, correct: 0, nextCheck: { number: 1 } },
  ]);
});

it("checks both lookups but keeps set notation and polynomial work separate", async () => {
  const prefix = "independent-pairs-";
  for (const id of ["fg-first-1", "fg-second-3", "gf-first-4", "gf-second-2"]) {
    const submit = await seededLesson("4.1");
    expect(await submit(4, [prefix + id])).toMatchObject([
      { example: 4, correct: 0, nextCheck: { number: 1 } },
    ]);
  }
  const submit = await seededLesson("4.1");
  expect(await submit(4, [prefix + "fg-range", prefix + "gf-domain"])).toBeUndefined();
  expect(await submit(5, ["independent-f-after-g"])).toBeUndefined();
});

it("checks the first lookup before the second and closes after three fresh compositions", async () => {
  const errors = ["independent-pairs-fg-first-1", "independent-pairs-fg-second-1"];
  const submit = await seededLesson("4.1");
  expect(await submit(4, errors, {}, [[1, "-14, 27"]])).toMatchObject([
    { correct: 0, lastCheck: { correct: false, explain: expect.stringContaining("first lookup") } },
  ]);
  const retry = await seededLesson("4.1");
  expect(await retry(4, errors, {}, [[1, "14, 0"]])).toMatchObject([
    {
      correct: 0,
      lastCheck: { correct: false, explain: expect.stringContaining("second lookup") },
    },
  ]);
  const solved = await seededLesson("4.1");
  const result = await solved(4, errors, {}, [
    [1, "14, 27"],
    [2, "-21, -34"],
    [3, "-28, undefined"],
  ]);
  expect(result).toMatchObject([{ correct: 3, lastCheck: { correct: true } }]);
  expect(result![0].nextCheck).toBeUndefined();
});

it.each([
  ["4.4", 5, "center-x", "center-y", "curve", "y-at-2", "6,13"],
  [
    "7.3",
    4,
    "independent-48-h",
    "independent-48-k",
    "independent-48-rule",
    "independent-48-a",
    "6,15",
  ],
] as const)(
  "isolates both shifts for %s only after the rule is correct",
  async (lesson, n, h, k, rule, other, answer) => {
    const submit = async (ids: string[], extra: [number, string][] = []) =>
      (await seededLesson(lesson))(n, ids, {}, extra);
    expect(await submit(lesson === "4.4" ? [rule, h, k] : [h, k, rule])).toBeUndefined();
    expect(await submit([other])).toBeUndefined();
    expect(await submit([h], [[1, answer]])).toMatchObject([
      { correct: 1, nextCheck: { number: 2 } },
    ]);
    expect(await submit([k], [[1, "6,0"]])).toMatchObject([
      {
        correct: 0,
        lastCheck: { correct: false, explain: expect.stringContaining("vertical shift") },
      },
    ]);
  },
);

it("keeps saved center checks without counting an x label as a correct y-coordinate", async () => {
  const submit = await seededLesson("4.4");
  await submit(5, ["center-x"]);
  expect(await submit(8, [], { "center-y": "x=3" })).toMatchObject([{ correct: 0 }]);
  expect(await submit(9)).toMatchObject([{ correct: 1 }]);

  const older = await seededLesson("4.4");
  expect(await older(5, ["center-y"], { "center-y": "y=9" }, [[1, "6,13"]])).toMatchObject([
    { correct: 1, nextCheck: { number: 2 } },
  ]);
  const otherMiss = await seededLesson("4.4");
  expect(await otherMiss(5, ["center-x"], { "center-y": "x=9" }, [[1, "6,13"]])).toMatchObject([
    { correct: 1, nextCheck: { number: 2 } },
  ]);
});

it("keeps the printed reciprocal asymptotes out of independent shift evidence", async () => {
  const submit = await seededLesson("7.3");
  expect(await submit(5, ["independent-22-h", "independent-22-k"])).toBeUndefined();
});

it.each([
  ["4.4", 2, "horizontal", 2, "right", "left"],
  ["4.4", 2, "vertical", 3, "up", "down"],
  ["5.1", 2, "g-horizontal", -1, "left", "right"],
  ["5.1", 2, "g-vertical", -5, "down", "up"],
  ["5.1", 7, "horizontal", -2, "left", "right"],
  ["5.1", 7, "vertical", 9, "up", "down"],
  ["5.3", 2, "independent-horizontal", -3, "left", "right"],
  ["5.3", 2, "independent-vertical", 2, "up", "down"],
] as const)(
  "allows equivalent translations for Lesson %s Example %i %s",
  (lesson, example, field, n, direction, opposite) => {
    const practice = AUTHORED_LESSON_EXAMPLES[lesson].find(
      (item) => item.number === example,
    )!.independent;
    const check = (text: string) =>
      gradeLesson11Practice(practice, { [field]: text }, true).find((p) => p.partId === field)
        ?.isCorrect;
    const a = Math.abs(n);
    for (const text of [
      String(n),
      direction + " " + a + " units",
      a + " units " + direction,
      a + " " + direction,
      (direction + " " + a).toUpperCase(),
      String(n).replace("-", "−"),
    ])
      expect(check(text), text).toBe(true);
    for (const text of [
      String(-n),
      opposite + " " + a + " units",
      a + " " + opposite,
      direction + " -" + a,
      "1 " + a,
      direction + " " + a + ".00000000001",
      direction + " " + a + " up",
    ])
      expect(check(text), text).toBe(false);
  },
);

it("keeps a saved reversed asymptote miss alongside a valid interval", async () => {
  const practice = authoredPractice("5.1", 2, "independent")!;
  const answers = { "g-range": "(-5,inf)", "g-asymptote": "-5=y" };
  const scores = (rule?: "stepForms" | "equationSides") =>
    gradeLesson11Practice(practice, answers, true, rule)
      .filter((part) => Object.hasOwn(answers, part.partId))
      .map((part) => part.score);
  expect(scores("stepForms")).toEqual([0, 0]);
  expect(scores("equationSides")).toEqual([1, 0]);
  expect(scores()).toEqual([1, 1]);
  const submit = await seededLesson("5.1");
  expect(await submit(2, ["g-asymptote"], answers)).toMatchObject([{ correct: 0, example: 2 }]);
  expect(await submit(7, [], { asymptote: "9=y" })).toMatchObject([{ correct: 1, example: 2 }]);
});

it("keeps a saved division sign miss alongside a correct reversed asymptote", async () => {
  const practice = authoredPractice("5.1", 7, "independent")!;
  const answers = { scale: "1÷2", asymptote: "9=y" };
  const scores = (rule?: "divisionSign" | "equationSides") =>
    gradeLesson11Practice(practice, answers, true, rule)
      .filter((part) => Object.hasOwn(answers, part.partId))
      .map((part) => part.score);
  expect(scores("equationSides")).toEqual([0, 0]);
  expect(scores("divisionSign")).toEqual([0, 1]);
  expect(scores()).toEqual([1, 1]);
  const submit = await seededLesson("5.1");
  // A missed asymptote in Example 2 starts review. The saved result in Example 7 advances it.
  expect(await submit(2, ["g-asymptote"])).toMatchObject([{ correct: 0, example: 2 }]);
  expect(await submit(7, ["scale"], answers)).toMatchObject([{ correct: 1, example: 2 }]);
});

it("keeps prior asymptote practice when saved shift grades used the original wording", async () => {
  const submit = await seededLesson("5.1");
  const h = "g-horizontal";
  expect(await submit(2, ["g-asymptote", h], { [h]: "-1" })).toMatchObject([
    { correct: 0, example: 2 },
  ]);
  expect(await submit(7, ["horizontal"], { horizontal: "left 2 units" })).toMatchObject([
    { correct: 1, example: 2 },
  ]);
});

it("distinguishes zero and signed shifts from an axis error", () => {
  const practice = AUTHORED_LESSON_EXAMPLES["5.1"][1].independent;
  const check = (id: string, text: string) =>
    gradeLesson11Practice(practice, { [id]: text }, true).find((p) => p.partId === id)?.isCorrect;
  expect(check("f-horizontal", "0")).toBe(true);
  expect(check("f-vertical", "０")).toBe(true);
  expect(check("f-horizontal", "no vertical shift")).toBe(false);
  expect(check("g-horizontal", "down 1 unit")).toBe(false);
  expect(check("g-horizontal", "left １ unit")).toBe(true);
  expect(check("g-vertical", "left 5")).toBe(false);
  expect(check("g-vertical", "５ units down")).toBe(true);
});

it.each(["4.6", "7.6"] as const)(
  "checks both sides of the original equation only after the required setup in Lesson %s",
  async (lesson) => {
    for (const [key, n, fields, requires] of examples) {
      if (key !== lesson) continue;
      for (const part of Object.keys(fields)) {
        const submit = await seededLesson(lesson);
        expect(await submit(n, [part])).toMatchObject([{ correct: 0, example: n }]);
        for (const setup of Object.keys(requires!)) {
          const fresh = await seededLesson(lesson);
          expect(await fresh(n, [setup, part])).toBeUndefined();
        }
      }
    }
  },
);

it("does not count an excluded candidate after a missed restriction", async () => {
  const submit = await seededLesson("7.6");
  expect(await submit(1, ["independent-4-check-left"])).toMatchObject([{ nextExample: 2 }]);
  expect(await submit(2, ["independent-9-restrictions"])).toMatchObject([
    { example: 1, correct: 0, nextCheck: { number: 1 } },
  ]);
});

it("keeps earlier work without advancing on a formerly rejected empty solution set", async () => {
  const radical = await seededLesson("4.6");
  expect(
    await radical(3, ["independent-set"], { "independent-set": "no solution" }),
  ).toBeUndefined();
  const rational = await seededLesson("7.6");
  await rational(1, ["independent-4-check-left"]);
  expect(
    await rational(2, ["independent-9-result"], { "independent-9-result": "No solutions." }),
  ).toMatchObject([{ example: 1, correct: 0, nextCheck: { number: 1 } }]);
});

it("tracks an optional missed constant and checks the next separate answers", async () => {
  const submit = await seededLesson("1.5");
  await submit(4);
  expect(await submit(12, ["constant"])).toMatchObject([
    { example: 12, correct: 0, nextExample: 5 },
  ]);
  expect(await submit(13)).toMatchObject([{ example: 12, correct: 1, nextExample: 5 }]);
  expect(await submit(14, ["normalized"])).toMatchObject([{ example: 12, correct: 1 }]);
  expect(await submit(15)).toMatchObject([{ example: 12, correct: 2 }]);
  expect(await submit(16)).toMatchObject([{ example: 12, correct: 3 }]);
});
it("keeps short checks available while optional discriminants are unanswered", async () => {
  const submit = await seededLesson("1.6");
  await submit(2);
  await submit(3);
  await submit(4);
  expect(await submit(10, ["negative-d"])).toMatchObject([
    { example: 10, correct: 0, nextCheck: { number: 1 } },
  ]);
  expect(await submit(11)).toMatchObject([{ example: 10, correct: 1, nextCheck: { number: 1 } }]);
  expect(await submit(6)).toMatchObject([{ example: 10, correct: 2 }]);
  expect(await submit(9)).toMatchObject([{ example: 10, correct: 3 }]);
});

it.each([
  ["1.5", 5, "add", 4, 14, 7],
  ["1.5", 4, "constant", 8, 10, 7],
  ["1.5", 4, "constant", 17, 15, 7],
  ["2.4", 4, "excluded", 6, 2, 3],
  ["7.4", 3, "independent-10-vertical-asymptote", 1, 10, 2],
  ["7.4", 3, "independent-10-vertical-asymptote", 6, 4, 2],
  ["7.4", 3, "independent-10-vertical-asymptote", 7, 8, 1],
] as const)(
  "uses distinct inputs after Lesson %s Example %i misses %s in the comparison of %i and %i",
  async (lesson, miss, part, first, repeated, different) => {
    const submit = await seededLesson(lesson);
    await submit(miss, [part]);
    expect(await submit(first)).toMatchObject([{ correct: 1 }]);
    expect(await submit(repeated)).toMatchObject([{ correct: 1 }]);
    expect(await submit(different)).toMatchObject([{ correct: 2 }]);
  },
);

it("keeps a repeated square miss active and recommends only a different input", async () => {
  const submit = await seededLesson("1.5");
  await submit(14);
  expect(await submit(4, ["constant"])).toMatchObject([{ example: 4, correct: 0, nextExample: 5 }]);
  expect(await submit(15, ["square-term"])).toMatchObject([{ example: 15, correct: 0 }]);
  expect(await submit(17)).toMatchObject([{ example: 15, correct: 0 }]);
  expect(await submit(16)).toMatchObject([{ example: 15, correct: 1 }]);
});

it("keeps the saved grade for question 11 when its square already appeared in example 12", async () => {
  const submit = await seededLesson("1.5");
  await submit(12);
  for (const n of [4, 5, 7, 8]) await submit(n);
  const history = [3, 5, 7, 8, 9, 10, 11].map((n): [number, string] => [
    n,
    n === 11 ? "529/4" : "0",
  ]);
  expect(await submit(10, ["square-term"], {}, history)).toMatchObject([
    {
      correct: 0,
      lastCheck: { number: 11, answer: "529/4", correct: true },
      nextCheck: { number: 13 },
    },
  ]);
});

it("keeps the amplitude from a graph separate from reading the same value in an equation", async () => {
  const submit = await seededLesson("9.6");
  await submit(1, ["i1-amplitude"]);
  expect(await submit(2)).toMatchObject([{ correct: 1 }]);
  expect(await submit(9)).toMatchObject([{ correct: 2 }]);
});

it("keeps an earlier IM3 keyboard miss even when the next attempt now earns credit", async () => {
  const submit = await seededLesson("5.1");
  const id = "g-asymptote";
  const answer = "ｙ＝－５";
  const practice = AUTHORED_LESSON_EXAMPLES["5.1"][1].independent;
  expect(
    gradeLesson11Practice(practice, { [id]: answer }, true).find((p) => p.partId === id)?.isCorrect,
  ).toBe(true);
  expect(await submit(2, [id], { [id]: answer })).toMatchObject([{ correct: 0, example: 2 }]);
});
