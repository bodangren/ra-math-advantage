import { expect, it, vi } from "vitest";
import {
  getLesson,
  getStudentResponses,
  getTeacherResponses,
  gradeResponse,
  saveResponse,
} from "@/convex/course";
import { topic11Db } from "./topic11Db";

function handler<T>(fn: object) {
  return Reflect.get(fn, "_handler") as (ctx: unknown, args: object) => Promise<T>;
}

function fixture() {
  const { rows, ctx } = topic11Db();
  rows.lesson_versions![0]!.title = "First lesson";
  rows.phase_versions![0]!.title = "Independent practice";
  rows.phase_sections!.push(
    {
      _id: "q1",
      phaseVersionId: "phase",
      sectionType: "text",
      sequenceOrder: 3,
      content: { markdown: "Find the slope." },
    },
    {
      _id: "q2",
      phaseVersionId: "phase",
      sectionType: "text",
      sequenceOrder: 4,
      content: { markdown: "Explain the units." },
    },
  );
  const save = () =>
    handler<string | null>(saveResponse)(ctx, {
      learnerId: "student",
      phaseId: "phase",
      response: "  4 m/s  ",
    });
  const page = (cursor: string | null = null, numItems = 10) =>
    handler<{ page: { _id: string }[]; continueCursor: string; isDone: boolean }>(
      getTeacherResponses,
    )(ctx, {
      teacherId: "teacher",
      learnerId: "student",
      paginationOpts: { cursor, numItems },
    });
  const grade = (responseId: string | null, score = 2) =>
    handler<null>(gradeResponse)(ctx, {
      teacherId: "teacher",
      responseId,
      score,
      maxScore: 3,
      feedback: "Check the units.",
    });
  return { rows, ctx, save, page, grade };
}

it.each(["superseded", "duplicate version", "duplicate phase", "archived"])(
  "checks publication before writing a response or progress for %s",
  async (change) => {
    const { rows, save } = fixture();
    const version = rows.lesson_versions![0]!;
    if (change === "archived") version.status = "archived";
    else if (change === "duplicate phase")
      rows.phase_versions!.push({ ...rows.phase_versions![0], _id: "other" });
    else
      rows.lesson_versions!.push({
        ...version,
        _id: "other",
        version: change === "superseded" ? 3 : 2,
      });
    await expect(save()).resolves.toBeNull();
    expect(rows.lesson_responses ?? []).toEqual([]);
    expect(rows.student_progress ?? []).toEqual([]);
  },
);

it("accepts work while a draft is pending without granting completion, a score or mastery", async () => {
  const { rows, save } = fixture();
  rows.lesson_versions!.push({ _id: "draft", lessonId: "lesson", version: 3, status: "draft" });
  const id = await save();
  expect(rows.lesson_responses).toMatchObject([{ _id: id, response: "4 m/s" }]);
  expect(rows.lesson_responses![0]).not.toHaveProperty("score");
  expect(rows.student_progress).toMatchObject([{ status: "in_progress", phaseId: "phase" }]);
  expect(rows.student_progress![0]).not.toHaveProperty("completedAt");
  const progress = rows.student_progress![0]!;
  Object.assign(progress, { status: "completed", completedAt: 123, updatedAt: 123 });
  const completed = { ...progress };
  await save();
  expect(rows.student_progress).toEqual([completed]);
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.student_competency ?? []).toEqual([]);
});

it("keeps the original submission time and reports only the latest grade and its time", async () => {
  const { rows, save, page, grade } = fixture();
  const createdAt = Date.parse("2026-12-20T23:59:59Z");
  const clock = vi.spyOn(Date, "now").mockReturnValue(createdAt);
  try {
    const id = await save();
    expect((await page()).page[0]).not.toHaveProperty("gradedAt", expect.any(Number));
    clock.mockReturnValue(createdAt + 2000);
    await grade(id, 0);
    expect((await page()).page).toMatchObject([
      { createdAt, score: 0, gradedAt: createdAt + 2000 },
    ]);
    clock.mockReturnValue(createdAt + 86400000);
    await grade(id, 3);
    const result = await page();
    expect(result.page).toMatchObject([{ createdAt, score: 3, gradedAt: createdAt + 86400000 }]);
    expect(result.page[0]).not.toHaveProperty("gradedBy");
    expect(rows.learning_evidence).toEqual([]);
    expect(rows.student_competency ?? []).toEqual([]);
  } finally {
    clock.mockRestore();
  }
});

it("keeps an active teacher's access after 100 unrelated enrollments", async () => {
  const { rows, save, page, grade } = fixture();
  const id = await save();
  for (let n = 0; n < 100; n++) {
    rows.class_enrollments!.push({
      _id: `withdrawn-${n}`,
      classId: `unrelated-${n}`,
      studentId: "student",
      status: "withdrawn",
    });
  }
  expect((await page()).page).toMatchObject([{ _id: id }]);
  await expect(grade(id)).resolves.toBeNull();
});

it("pages past 100 entries and grades the original work after a new publication", async () => {
  const { rows, ctx, save, page, grade } = fixture();
  const original = await save();
  rows.lesson_versions![0]!.status = "archived";
  rows.lesson_versions!.push({
    _id: "new",
    lessonId: "lesson",
    version: 3,
    title: "Updated lesson",
    status: "published",
  });
  rows.phase_versions!.push({ _id: "current", lessonVersionId: "new", phaseNumber: 4 });
  rows.phase_sections!.push({
    _id: "changed",
    phaseVersionId: "current",
    sectionType: "text",
    sequenceOrder: 1,
    content: { markdown: "Different question." },
  });
  for (let n = 0; n < 100; n++) {
    rows.lesson_responses!.push({
      _id: String(n),
      learnerId: "student",
      phaseId: "current",
      response: "My work",
      createdAt: 1,
    });
  }
  rows.lesson_responses!.push({
    _id: "external",
    learnerId: "other",
    phaseId: "phase",
    response: "Private",
  });
  let result = await page();
  expect(result.page[0]).toMatchObject({
    _id: "99",
    topic: "1.1",
    version: 3,
    prompts: ["Different question."],
  });
  for (let n = 0; n < 10; n++) {
    expect(result.isDone).toBe(false);
    expect(result.page).toHaveLength(10);
    result = await page(result.continueCursor);
  }
  expect(result.isDone).toBe(true);
  expect(result.page).toMatchObject([
    {
      _id: original,
      response: "4 m/s",
      version: 2,
      phaseTitle: "Independent practice",
      lessonTitle: "First lesson",
      prompts: ["Find the slope.", "Explain the units."],
    },
  ]);
  await grade(original);
  expect(rows.lesson_responses![0]).toMatchObject({ score: 2, gradedBy: "teacher" });
  const lesson = await handler<{ phases: { responses: unknown[] }[] }>(getLesson)(ctx, {
    learnerId: "student",
    unit: 1,
    topic: 1,
  });
  expect(lesson.phases[0]!.responses).toHaveLength(10);
  expect(lesson.phases[0]!.responses).not.toContainEqual(
    expect.objectContaining({ _id: original }),
  );
  await expect(page(null, 1000)).rejects.toThrow();
});

it.each(["withdrawn", "archived", "other teacher", "student", "disabled", "other organization"])(
  "refuses to read or grade a response for %s",
  async (change) => {
    const { rows, save, page, grade } = fixture();
    const id = await save();
    if (change === "withdrawn") rows.class_enrollments![0]!.status = "withdrawn";
    if (change === "archived") rows.classes![0]!.archived = true;
    if (change === "other teacher") rows.classes![0]!.teacherId = "another";
    if (change === "student") rows.profiles![0]!.role = "student";
    if (change === "disabled") rows.auth_credentials![0]!.isActive = false;
    if (change === "other organization") rows.profiles![1]!.organizationId = "elsewhere";
    await expect(page()).rejects.toThrow();
    await expect(grade(id)).rejects.toThrow();
    expect(rows.lesson_responses![0]).not.toHaveProperty("score");
  },
);

it("keeps the student's older work visible after an edition change without new credit or review actions", async () => {
  const { rows, ctx, save, grade } = fixture();
  const old = await save();
  rows.lesson_versions![0]!.status = "archived";
  rows.lesson_versions!.push({
    _id: "next",
    lessonId: "lesson",
    version: 3,
    title: "New",
    status: "published",
  });
  rows.phase_versions!.push({
    _id: "newphase",
    lessonVersionId: "next",
    phaseNumber: 6,
    title: "Independent Practice",
  });
  rows.phase_sections!.push({
    _id: "newq",
    phaseVersionId: "newphase",
    sectionType: "text",
    sequenceOrder: 1,
    content: { markdown: "New question." },
  });
  await grade(old, 0);
  Object.assign(rows.lesson_responses![0]!, {
    writtenReview: "old suggestion",
    rationalReview: "zeros",
  });
  for (let i = 0; i < 11; i++)
    rows.lesson_responses!.push({
      _id: "new" + i,
      learnerId: "student",
      phaseId: "newphase",
      response: "Revised " + i,
      createdAt: 123,
    });
  rows.lesson_responses!.push({
    _id: "other",
    learnerId: "someone-else",
    phaseId: "phase",
    response: "Private",
    createdAt: 1,
  });
  const before = JSON.stringify(rows);
  const page = (cursor: string | null) =>
    handler<{ page: object[]; isDone: boolean; continueCursor: string }>(getStudentResponses)(ctx, {
      learnerId: "student",
      paginationOpts: { cursor, numItems: 10 },
    });
  const first = await page(null);
  expect(first.page).toHaveLength(10);
  expect(first.page[0]).toMatchObject({
    response: "Revised 10",
    version: 3,
    prompts: ["New question."],
    current: true,
  });
  const last = await page(first.continueCursor);
  expect(last.isDone).toBe(true);
  expect(last.page).toHaveLength(2);
  expect(last.page[1]).toEqual({
    _id: old,
    createdAt: expect.any(Number),
    gradedAt: expect.any(Number),
    topic: "1.1",
    lessonTitle: "First lesson",
    phaseTitle: "Independent practice",
    version: 2,
    current: false,
    prompts: ["Find the slope.", "Explain the units."],
    response: "4 m/s",
    score: 0,
    maxScore: 3,
    feedback: "Check the units.",
  });
  expect(JSON.stringify(rows)).toBe(before);
});

it("limits response history to an active student and a bounded page", async () => {
  const { ctx, rows } = fixture();
  const read = (learnerId: string, numItems = 10) =>
    handler(getStudentResponses)(ctx, { learnerId, paginationOpts: { cursor: null, numItems } });
  await expect(read("teacher")).rejects.toThrow("Forbidden");
  await expect(read("missing")).rejects.toThrow("Forbidden");
  for (const n of [0, 11, 1.5]) await expect(read("student", n)).rejects.toThrow("Invalid page");
  rows.auth_credentials![1]!.isActive = false;
  await expect(read("student")).rejects.toThrow("Forbidden");
});

it("does not substitute a new or unpublished question for missing historical content", async () => {
  const { rows, ctx, save } = fixture();
  await save();
  rows.lesson_versions![0]!.status = "draft";
  const read = () =>
    handler<{ page: object[] }>(getStudentResponses)(ctx, {
      learnerId: "student",
      paginationOpts: { cursor: null, numItems: 10 },
    });
  expect((await read()).page[0]).toMatchObject({ prompts: [], response: "4 m/s", current: false });
  rows.phase_versions = [];
  expect((await read()).page[0]).toMatchObject({
    prompts: [],
    response: "4 m/s",
    current: false,
    topic: null,
    version: null,
  });
});

it("scopes retries to one learner, rejects changed work and preserves later attempts", async () => {
  const { ctx, rows } = fixture();
  const save = (changes: object = {}) =>
    handler<string | null>(saveResponse)(ctx, {
      learnerId: "student",
      phaseId: "phase",
      response: "My solution",
      idempotencyKey: "initial",
      ...changes,
    });
  rows.lesson_responses = [
    {
      _id: "other",
      learnerId: "another",
      phaseId: "phase",
      response: "My solution",
      idempotencyKey: "initial",
    },
  ];
  rows.phase_versions!.push({ ...rows.phase_versions![0], _id: "other-phase", phaseNumber: 5 });
  const first = await save();
  expect(first).not.toBe("other");
  const second = await save({ idempotencyKey: "next" });
  expect(first).not.toBe(second);
  const snapshot = structuredClone(rows);
  expect(await save()).toBe(first);
  expect(await save({ response: "Revised solution" })).toBe("idempotency_conflict");
  expect(await save({ phaseId: "other-phase" })).toBe("idempotency_conflict");
  for (const bad of [" ", "a".repeat(129)])
    await expect(save({ idempotencyKey: bad })).rejects.toThrow();
  expect(rows).toEqual(snapshot);
});

it("finds pending work behind graded pages and opens only the exact student's answer", async () => {
  const { rows, ctx, save, grade } = fixture();
  const { getTeacherData } = await import("@/convex/course");
  const id = await save();
  const answer = rows.lesson_responses![0]!;
  rows.lesson_responses!.push({
    ...answer,
    _id: "external",
    learnerId: "other",
    response: "Private",
  });
  for (let i = 0; i < 25; i++)
    rows.lesson_responses!.push({ ...answer, _id: "marked-" + i, score: 0, maxScore: 1 });
  const list = async () =>
    (
      await handler<{ students: { pending: unknown[] }[] }>(getTeacherData)(ctx, {
        teacherId: "teacher",
        view: "review",
      })
    ).students;
  expect((await list())[0]?.pending).toEqual([{ id, createdAt: answer.createdAt }]);
  const open = (responseId: string | null) =>
    handler<{ page: { _id: string }[] }>(getTeacherResponses)(ctx, {
      teacherId: "teacher",
      learnerId: "student",
      responseId,
      paginationOpts: { cursor: null, numItems: 10 },
    });
  expect((await open(id)).page).toMatchObject([{ _id: id, response: "4 m/s" }]);
  await expect(open("external")).rejects.toThrow();
  await expect(open("unknown")).rejects.toThrow();
  await grade(id, 0);
  expect((await list())[0]?.pending).toEqual([]);
  expect((await open(id)).page).toMatchObject([{ _id: id, score: 0 }]);
  rows.class_enrollments![0]!.status = "withdrawn";
  expect(await list()).toEqual([]);
  await expect(open(id)).rejects.toThrow();
});

it("pages a long review list without exporting answers, other students or scores", async () => {
  const { rows, ctx, save } = fixture();
  const { getPendingResponses, getTeacherData } = await import("@/convex/course");
  await save();
  const answer = rows.lesson_responses![0]!;
  for (let i = 0; i < 55; i++) rows.lesson_responses!.push({ ...answer, _id: "waiting-" + i });
  rows.lesson_responses!.push(
    { ...answer, _id: "external", learnerId: "other" },
    { ...answer, _id: "zero", score: 0 },
  );
  const list = await handler<{ students: { pending: unknown }[] }>(getTeacherData)(ctx, {
    teacherId: "teacher",
    view: "review",
  });
  expect(list.students[0]?.pending).toBeNull();
  const pending = (cursor: string | null) =>
    handler<{ page: { id: string }[]; continueCursor: string; isDone: boolean }>(
      getPendingResponses,
    )(ctx, {
      teacherId: "teacher",
      learnerId: "student",
      paginationOpts: { cursor, numItems: 50 },
    });
  const first = await pending(null);
  expect(first.page).toHaveLength(50);
  const last = await pending(first.continueCursor);
  expect(last.isDone).toBe(true);
  expect([...first.page, ...last.page]).toEqual(
    rows.lesson_responses!.slice(0, 56).map((row) => ({ id: row._id, createdAt: row.createdAt })),
  );
  rows.profiles!.find((row) => row._id === "student")!.organizationId = "other";
  await expect(pending(null)).rejects.toThrow();
});

it("limits class setup and individual settings to data needed for each page", async () => {
  const { getTeacherData } = await import("@/convex/course");
  const { ctx, rows } = fixture();
  const request = (options: object) =>
    handler<{ students: unknown[]; enrollments: unknown[]; lessons: unknown[] }>(getTeacherData)(
      ctx,
      { teacherId: "teacher", ...options },
    );
  const setup = await request({ view: "classes" });
  expect(setup.students).toEqual([]);
  expect(setup.enrollments).toEqual([]);
  expect(setup.lessons).toHaveLength(1);
  const student = await request({ studentId: "student" });
  expect(student.students).toMatchObject([{ id: "student", submissions: [] }]);
  expect(student.enrollments).toHaveLength(1);
  await expect(request({ studentId: "other" })).rejects.toThrow();
  rows.class_enrollments![0]!.status = "withdrawn";
  await expect(request({ studentId: "student" })).rejects.toThrow();
});

it("keeps current work visible after archived classes and former enrollments", async () => {
  const { getTeacherData } = await import("@/convex/course");
  const { rows, ctx, save, page } = fixture();
  const id = await save();
  for (let i = 0; i < 200; i++) {
    rows.classes!.unshift({ _id: "old-" + i, teacherId: "teacher", archived: true });
    rows.class_enrollments!.unshift({
      classId: "class",
      studentId: "left-" + i,
      status: "withdrawn",
    });
  }
  const data = await handler<{ students: unknown[]; classes: unknown[] }>(getTeacherData)(ctx, {
    teacherId: "teacher",
    view: "review",
  });
  expect(data.classes).toMatchObject([{ _id: "class" }]);
  expect(data.students).toMatchObject([{ id: "student", pending: [{ id }] }]);
  expect((await page()).page).toMatchObject([{ _id: id }]);
  rows.classes!.at(-1)!.archived = true;
  const setup = await handler<{ classes: unknown[] }>(getTeacherData)(ctx, {
    teacherId: "teacher",
    view: "classes",
  });
  expect(setup.classes).toEqual([]);
});

it("uses the title for the exact practice skill without inferring a title from an unknown id", async () => {
  const { getTeacherData } = await import("@/convex/course");
  const { rows, ctx } = fixture();
  for (const stableActivityId of [
    "math.precalc.skill.1.6.describe-polynomial-end-behavior-from-graphs.independent_practice",
    "math.precalc.skill.1.6.describe-polynomial-end-behavior-from-graphs.unknown",
  ])
    rows.activity_submissions!.push({
      _id: stableActivityId,
      userId: "student",
      stableActivityId,
      submittedAt: 1,
      score: 0,
      maxScore: 1,
    });
  const data = await handler<{ students: { submissions: { skillTitle?: string }[] }[] }>(
    getTeacherData,
  )(ctx, { teacherId: "teacher", view: "review" });
  expect(data.students[0]!.submissions.map((s) => s.skillTitle)).toEqual([
    undefined,
    "Describe polynomial end behavior from graphs",
  ]);
});

it("gives the same missing-student result for another school, a teacher or a missing username", async () => {
  const { enrollStudent } = await import("@/convex/course");
  const { ctx, rows } = fixture();
  rows.profiles!.push({
    _id: "external",
    username: "outside",
    role: "student",
    organizationId: "elsewhere",
  });
  for (const username of ["missing", "teacher", "outside"]) {
    expect(
      await handler(enrollStudent)(ctx, { teacherId: "teacher", classId: "class", username }),
    ).toBe("student_not_found");
  }
  expect(rows.class_enrollments).toHaveLength(1);
});
