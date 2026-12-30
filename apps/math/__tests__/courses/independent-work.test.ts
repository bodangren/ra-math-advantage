import { beforeEach, expect, it, vi } from "vitest";
import { getLesson, completeReading, teacherCheckpoints } from "@/convex/integrated";
import { submitActivity, getLessonPracticeReceipt } from "@/convex/activities";
import { seedMetadata, seedModule } from "@/convex/seed/integrated";
import { objectiveReports } from "@/convex/mastery";
import { INDEPENDENT_MODULES, type IndependentLesson } from "@/lib/courses/independent";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";
import { lessonResults } from "@/lib/mastery/lesson-evidence";
import { freshResults } from "@/lib/mastery/state";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import { fixture, type Row } from "./_helpers/fixture";

const assigned = vi.hoisted(() => vi.fn());
vi.mock("@/convex/teacher/content_authoring", () => ({ activeLessonAssignments: assigned }));

type Course = "im1" | "im2";
const slug = "module-1-lesson-1";
const student = "profiles:0";
const other = "profiles:1";
function call(fn: unknown, ctx: unknown, args: unknown) {
  // The tests call the registered handler with an in-memory context.
  return (fn as { _handler(ctx: unknown, args: unknown): Promise<never> })._handler(ctx, args);
}
function key({ answer }: IndependentLesson["questions"][number]) {
  if (Array.isArray(answer)) return answer[0];
  if (typeof answer !== "object") return String(answer);
  return "polynomial" in answer ? answer.polynomial : String(answer.value);
}
const work = (course: Course) => INDEPENDENT_MODULES[course][0][slug];

async function classroom(course: Course, unit = 1, lesson = 1) {
  const { ctx, rows, tables } = fixture();
  await seedMetadata(ctx, course);
  await seedModule(ctx, course, unit);
  const lessonSlug = `module-${unit}-lesson-${lesson}`;
  const questions = INDEPENDENT_MODULES[course][unit - 1][lessonSlug].questions;
  rows("profiles").push({ _id: student, role: "student" }, { _id: other, role: "student" });
  const access = vi.fn(async (_fn: unknown, { profileId }: { profileId: string }) =>
    profileId === student ? [{ courseKey: course, status: "active" }] : [],
  );
  const scope = { ...ctx, runQuery: access, scheduler: { runAfter: vi.fn() } };
  assigned.mockResolvedValue(new Map(rows("lessons").map((l) => [l._id, new Set(["t"])])));
  const activity = rows("activities").find(
    (a) => a.stableActivityId === `math.${course}.lesson.${unit}.${lesson}.independent`,
  )!;
  const get = (profileId = student) =>
    call(getLesson, scope, { courseKey: course, lessonSlug, profileId }) as Promise<{
      phases: { title: string }[];
      independent: {
        activityId: string;
        props: { fields: { id: string }[] };
        feedback: { id: string; correct: boolean; hint: string; explanation: string }[];
      };
    }>;
  const submit = (
    wrong: string[],
    {
      attempt = 1,
      profileId = student,
      idempotencyKey = `key-${attempt}`,
    }: { attempt?: number; profileId?: string; idempotencyKey?: string } = {},
  ) =>
    call(submitActivity, scope, {
      userId: profileId,
      activityId: activity._id,
      idempotencyKey,
      submissionData: buildPracticeSubmissionEnvelope({
        activityId: activity._id,
        attemptNumber: attempt,
        mode: "independent_practice",
        answers: Object.fromEntries(
          questions.map((q) => [q.id, wrong.includes(q.id) ? "wrong" : key(q)]),
        ),
      }),
    }) as Promise<{ score: number; maxScore: number; receipt: Record<string, unknown> }>;
  const objectives = async () =>
    (await objectiveReports(scope as never, student as never, course, Date.now()))!;
  return { ctx, scope, rows, tables, activity, get, submit, objectives, access };
}
beforeEach(() => vi.clearAllMocks());

it.each(["im1", "im2"] as const)(
  "adds %s Independent work to a stored lesson and keeps its history",
  async (course) => {
    const { ctx, rows, tables } = fixture();
    await seedMetadata(ctx, course);
    // Use the seed without questions to build the lesson as an earlier release stored it.
    const unit = INDEPENDENT_MODULES[course][0] as Record<string, IndependentLesson>;
    const { [slug]: first } = unit;
    const { independentLesson } = await import("@/lib/courses/independent");
    expect(independentLesson(course, slug)).toBe(first);
    await seedModule(ctx, course, 1);
    const added = new Set(
      rows("activities").flatMap((a) =>
        String(a.stableActivityId).endsWith(".independent") ? [a._id] : [],
      ),
    );
    expect(added.size).toBe(Object.keys(unit).length);
    const links = rows("phase_sections").filter((s) =>
      added.has((s.content as { activityId?: string }).activityId ?? ""),
    );
    const phaseIds = new Set(links.map((s) => s.phaseVersionId));
    const fresh = structuredClone(tables);
    tables.activities = rows("activities").filter((a) => !added.has(a._id));
    tables.phase_sections = rows("phase_sections").filter((s) => !links.includes(s));
    tables.phase_versions = rows("phase_versions").filter((p) => !phaseIds.has(p._id));
    const checkpoints = rows("phase_versions").filter((p) => p.title === "Checkpoint");
    for (const phase of checkpoints) phase.phaseNumber = Number(phase.phaseNumber) - 1;
    // The in-memory database makes IDs from the row count. Give the new rows free IDs.
    const spare = (table: string) => {
      const missing = fresh[table].length - rows(table).length;
      rows(table).push(
        ...Array.from({ length: missing }, (_, i) => ({ _id: `${table}:spare-${i}` })),
      );
    };
    for (const table of ["activities", "phase_sections", "phase_versions"]) spare(table);
    rows("activity_submissions").push({ _id: "activity_submissions:0", userId: student });
    rows("student_progress").push({ _id: "student_progress:0", phaseId: checkpoints[0]._id });
    const before = structuredClone(tables);

    expect(await seedModule(ctx, course, 1)).toEqual([]);
    for (const table of Object.keys(before)) {
      const kept = rows(table).slice(0, before[table].length);
      if (table !== "phase_versions") expect(kept).toEqual(before[table]);
      expect(kept.map((row) => row._id)).toEqual(before[table].map((row) => row._id));
    }
    for (const version of rows("lesson_versions")) {
      const phases = rows("phase_versions")
        .filter((p) => p.lessonVersionId === version._id)
        .sort((a, b) => Number(a.phaseNumber) - Number(b.phaseNumber));
      expect(phases.map((p) => p.phaseNumber)).toEqual(phases.map((_, i) => i + 1));
      expect(phases.slice(-2).map((p) => p.title)).toEqual(["Independent work", "Checkpoint"]);
    }
    const once = structuredClone(tables);
    expect(await seedModule(ctx, course, 1)).toEqual([]);
    expect(tables).toEqual(once);
  },
);

it.each([
  [
    "im1",
    6,
    5,
    "q3",
    "3. You want to graph 6x − 2y > 8. First solve the inequality for y. Enter an inequality with y alone on one side.",
  ],
  [
    "im2",
    8,
    2,
    "q3",
    "3. Each option shows three points of a function. Which function is nonlinear?",
  ],
  [
    "im2",
    12,
    9,
    "q2",
    "2. A club sells n cakes. Its income is R(n) = 15n dollars. Its cost is C(n) = 6n + 45 dollars. The profit is (R − C)(n). Write the profit as a simplified expression.",
  ],
] as const)(
  "updates only the published %s %i.%i Independent exercise and accepts another attempt",
  async (course, unit, lesson, field, label) => {
    const { ctx, activity, rows, tables, get, submit } = await classroom(course, unit, lesson);
    expect(await submit([field])).toMatchObject({ score: 3, maxScore: 4 });
    const current = structuredClone(activity.props);
    const earlier = structuredClone(current) as { fields: { id: string; label: string }[] };
    earlier.fields.find((f) => f.id === field)!.label = label;
    activity.props = { ...earlier, prompt: "Use the table on page 4." };
    const edited = structuredClone(tables);
    expect(await seedModule(ctx, course, unit)).toEqual([
      `Existing lesson does not match ${course}/module-${unit}-lesson-${lesson}. It was not updated.`,
    ]);
    expect(tables).toEqual(edited);

    activity.props = earlier;
    await expect(submit([], { attempt: 2 })).rejects.toThrow("lesson_practice_changed");
    expect(await seedModule(ctx, course, unit)).toEqual([]);
    expect((await get()).independent).toMatchObject({ activityId: activity._id, props: current });
    expect(rows("activity_submissions")).toEqual(edited.activity_submissions);
    expect(rows("student_progress")).toEqual(edited.student_progress);
    const upgraded = structuredClone(tables);
    expect(await seedModule(ctx, course, unit)).toEqual([]);
    expect(tables).toEqual(upgraded);
    expect(await submit([], { attempt: 2 })).toMatchObject({
      score: 4,
      receipt: { attemptNumber: 2, comparison: { firstScore: 3, currentScore: 4 } },
    });
    expect(rows("activity_submissions")).toHaveLength(2);
    expect(rows("activity_submissions")[0]).toEqual(edited.activity_submissions[0]);
  },
);

it.each(["im1", "im2"] as const)(
  "keeps a changed %s Independent prompt and its saved answers for review",
  async (course) => {
    const { ctx, activity, tables, submit } = await classroom(course);
    await submit(["q3"]);
    activity.props = { ...(activity.props as object), prompt: "Use the table on page 4." };
    const before = structuredClone(tables);
    expect(await seedModule(ctx, course, 1)).toEqual([
      `Existing lesson does not match ${course}/${slug}. It was not updated.`,
    ]);
    expect(tables).toEqual(before);
    await expect(submit([], { attempt: 2 })).rejects.toThrow("lesson_practice_changed");
  },
);

it.each(["im1", "im2"] as const)(
  "flags a %s Independent activity without a phase before changing the lesson",
  async (course) => {
    const { ctx, rows, activity, tables } = await classroom(course);
    const link = rows("phase_sections").find(
      (s) => (s.content as { activityId?: string }).activityId === activity._id,
    )!;
    const phase = rows("phase_versions").find((p) => p._id === link.phaseVersionId)!;
    const checkpoint = rows("phase_versions").find(
      (p) => p.lessonVersionId === phase.lessonVersionId && p.title === "Checkpoint",
    )!;
    tables.phase_sections = rows("phase_sections").filter((s) => s !== link);
    tables.phase_versions = rows("phase_versions").filter((p) => p !== phase);
    checkpoint.phaseNumber = phase.phaseNumber;
    const before = structuredClone(tables);
    expect(await seedModule(ctx, course, 1)).toEqual([
      `Existing lesson does not match ${course}/${slug}. It was not updated.`,
    ]);
    expect(tables).toEqual(before);
  },
);

it("does not attach an unrelated Independent activity to a new IM1 lesson", async () => {
  const { ctx, rows } = fixture();
  await seedMetadata(ctx, "im1");
  rows("activities").push({
    _id: "activities:0",
    stableActivityId: "math.im1.lesson.1.1.independent",
    props: { prompt: "Keep this work." },
  });
  expect(await seedModule(ctx, "im1", 1)).toEqual([
    `Existing lesson does not match im1/${slug}. It was not updated.`,
  ]);
  expect(rows("lessons").some((l) => l.slug === slug)).toBe(false);
  expect(rows("activities")[0].props).toEqual({ prompt: "Keep this work." });
});

it("grades, corrects and restores the work without a key in the first response", async () => {
  const { get, submit, rows, scope, activity } = await classroom("im1");
  const { questions } = work("im1");
  const open = await get();
  expect(open.independent.props.fields.map((f) => f.id)).toEqual(["q1", "q2", "q3", "q4"]);
  expect(open.independent.feedback).toEqual([]);
  expect(open.phases.map((p) => p.title)).not.toContain("Independent work");
  const text = JSON.stringify(open);
  for (const q of questions) {
    expect(text).not.toContain(JSON.stringify(q.explanation).slice(1, -1));
    expect(text).not.toContain(JSON.stringify(q.hint).slice(1, -1));
  }

  expect(await submit(["q3"])).toMatchObject({ score: 3, maxScore: 4 });
  // A repeated delivery returns the same attempt.
  expect(await submit(["q3"])).toMatchObject({ score: 3 });
  expect(rows("activity_submissions")).toHaveLength(1);
  const { feedback } = (await get()).independent;
  expect(feedback.map((f) => f.correct)).toEqual([true, true, false, true]);
  expect(feedback[2]).toMatchObject({
    hint: questions[2].hint,
    explanation: questions[2].explanation,
  });
  await expect(submit([], { attempt: 1, idempotencyKey: "late" })).rejects.toThrow();
  const fixed = await submit([], { attempt: 2 });
  expect(fixed).toMatchObject({
    score: 4,
    receipt: { attemptNumber: 2, comparison: { firstScore: 3, currentScore: 4 } },
  });
  expect(
    await call(getLessonPracticeReceipt, scope, { userId: student, activityId: activity._id }),
  ).toMatchObject({ score: 4, attemptNumber: 2 });
  expect(rows("student_progress")).toMatchObject([{ userId: student, status: "completed" }]);
});

it.each(["im1", "im2"] as const)(
  "keeps %s work separate for students without the course or the assignment",
  async (course) => {
    const { get, submit, rows, scope, activity, access } = await classroom(course);
    await expect(submit([], { profileId: other })).rejects.toThrow("unavailable");
    if (course === "im2") {
      assigned.mockResolvedValue(new Map());
      await expect(submit([])).rejects.toThrow("unavailable");
      assigned.mockResolvedValue(new Map(rows("lessons").map((l) => [l._id, new Set(["t"])])));
    }
    access.mockResolvedValue([{ courseKey: course, status: "completed" }]);
    await expect(submit([])).rejects.toThrow("unavailable");
    expect(rows("activity_submissions")).toHaveLength(0);
    access.mockResolvedValue([{ courseKey: course, status: "active" }]);
    await submit([]);
    expect((await get(other)).independent.feedback).toEqual([]);
    expect(
      await call(getLessonPracticeReceipt, scope, { userId: other, activityId: activity._id }),
    ).toBeNull();
  },
);

it("does not let a reading request complete the graded phase", async () => {
  const { scope, rows } = await classroom("im1");
  const phase = rows("phase_versions").find((p) => p.title === "Independent work")!;
  await expect(
    call(completeReading, scope, {
      courseKey: "im1",
      lessonSlug: slug,
      profileId: student,
      phaseNumber: phase.phaseNumber,
    }),
  ).rejects.toThrow("unavailable");
});

it.each(["im1", "im2"] as const)(
  "saves %s work without a mastery claim from two answers",
  async (course) => {
    const { submit, objectives, rows } = await classroom(course);
    const total = async () =>
      (await objectives()).reduce((sum, objective) => sum + objective.results, 0);
    expect(await total()).toBe(0);
    await submit([]);
    expect(rows("activity_submissions")).toHaveLength(1);
    expect(await total()).toBeGreaterThan(0);
    for (const { state } of await objectives())
      expect(["not measured", "not enough evidence"]).toContain(state);
  },
);

function answer(activity: string, partId: string, at: number, correct: boolean, attempt = 1) {
  return lessonResults(activity, {
    attemptOrdinal: attempt,
    score: Number(correct),
    maxScore: 1,
    submittedAt: at,
    submissionData: { parts: [{ partId, isCorrect: correct }] },
  });
}

it.each([
  ["math.im1.lesson.1.5.independent", "q3"],
  ["math.im1.lesson.1.5.checkpoint", "response"],
  ["math.im1.lesson.4.7.independent", "q3"],
])("counts the first absolute value evaluation in %s", (activity, part) => {
  const skillId = "math.us-hs.skill.evaluate-absolute-value-expressions-by-substituting-given-va";
  expect(answer(activity, part, 1, true)).toMatchObject([{ skillId, correct: true }]);
  expect(answer(activity, part, 1, false)).toMatchObject([{ skillId, correct: false }]);
  expect(answer(activity, part, 2, true, 2)).toEqual([]);
});

it("requires the distance after the midpoint and an application of the density", () => {
  expect(answer("math.im2.lesson.4.3.independent", "q3", 1, true)).toEqual([]);
  expect(answer("math.im2.lesson.6.9.independent", "q1", 1, true)).toEqual([]);
  expect(answer("math.im2.lesson.6.9.checkpoint", "response", 1, true)).toEqual([]);
});

it.each([
  ["math.im1.lesson.5.1.independent", "q1", "math.im2.lesson.9.3.independent", "q1"],
  ["math.im1.lesson.6.4.independent", "q1", "math.im2.lesson.9.2.independent", "q1"],
  ["math.im1.lesson.10.4.checkpoint", "response", "math.im1.lesson.14.3.independent", "q4"],
])("counts the same problem in %s %s and %s %s once", (a, partA, b, partB) => {
  const miss = answer(a, partA, 2, false);
  const later = answer(b, partB, 3, true);
  expect(miss).toMatchObject([{ correct: false }]);
  expect(later).toMatchObject([{ correct: true }]);
  expect(answer(a, partA, 4, true, 2)).toEqual([]);
  expect(freshResults([...later, ...miss])).toEqual(miss);
  // A student can start in the later lesson. Preserve that answer even after a miss in the other.
  const earlier = answer(b, partB, 1, true);
  expect(freshResults([...miss, ...earlier])).toEqual(earlier);
});

it("reports the first and the latest score to the teacher", async () => {
  const { scope, rows, submit } = await classroom("im1");
  const report = () =>
    call(
      teacherCheckpoints,
      {
        ...scope,
        runQuery: async () => ({
          classes: [],
          lessons: [{ lessonId: rows("lessons")[0]._id }],
          rows: [{ studentId: student, username: "p", displayName: "Pat" }],
        }),
      },
      { userId: "t", courseKey: "im1", unitNumber: 1, reportStart: 0, now: 1 },
    );
  expect(await report()).toMatchObject({ rows: [{ independent: [null], results: ["none"] }] });
  await submit(["q1", "q2"]);
  await submit([], { attempt: 2 });
  expect(await report()).toMatchObject({
    rows: [{ independent: [{ first: 2, latest: 4, maxScore: 4 }], results: ["none"] }],
  });
});

it("rejects guided mode and an unknown lesson in the grader", () => {
  const activity = (stableActivityId: string): Row & { id: string; componentKey: string } => ({
    _id: "a",
    id: "a",
    componentKey: "lesson-1-1-practice",
    stableActivityId,
    props: {},
  });
  const envelope = (mode: "guided_practice" | "independent_practice") =>
    buildPracticeSubmissionEnvelope({ activityId: "a", attemptNumber: 1, mode, answers: {} });
  const grade = (id: string, mode: Parameters<typeof envelope>[0]) => () =>
    gradeServerOwnedSubmission(activity(id) as never, envelope(mode));
  expect(grade("math.im1.lesson.1.1.independent", "guided_practice")).toThrow();
  expect(grade("math.im1.lesson.99.1.independent", "independent_practice")).toThrow();
});
