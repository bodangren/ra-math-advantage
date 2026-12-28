import { expect, it, vi } from "vitest";
import type { MutationCtx } from "@/convex/_generated/server";
import { finish, catalogs, seedModule, seedMetadata } from "@/convex/seed/integrated";
import { checkpoint, gradeCheckpoint } from "@/lib/courses/checkpoints";
import im1 from "@/curriculum/im1/lesson-practice.json";
import im2 from "@/curriculum/im2/questions.json";
import { canonicalCcssCode } from "@/lib/courses/ccss";

import {
  getLesson,
  submit,
  studentCheckpoints,
  teacherCheckpoints,
  parentCheckpoints,
} from "@/convex/integrated";
import { practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core";
const assigned = vi.hoisted(() => vi.fn());
vi.mock("@/convex/teacher/content_authoring", () => ({ activeLessonAssignments: assigned }));
type Row = Record<string, unknown> & { _id: string };
function fixture() {
  const tables: Record<string, Row[]> = {};
  const rows = (table: string) => (tables[table] ??= []);
  const db = {
    get: async (id: string) => rows(id.split(":")[0]).find((row) => row._id === id) ?? null,
    patch: async (id: string, patch: Record<string, unknown>) => {
      Object.assign(
        rows(id.split(":")[0]).find((row) => row._id === id)!,
        patch,
      );
    },
    insert: async (table: string, doc: Record<string, unknown>) => {
      const id = table + ":" + rows(table).length;
      rows(table).push({ ...doc, _id: id });
      return id;
    },
    query(table: string) {
      const fields: Record<string, unknown> = {};
      let after = 0;
      const result = () =>
        rows(table).filter(
          (row) =>
            Object.entries(fields).every(([k, v]) => row[k] === v) &&
            (!after || Number(row.attemptOrdinal) > after),
        );
      let descending = false;
      const query = {
        collect: async () => result(),
        async *[Symbol.asyncIterator]() {
          yield* result();
        },
        order(direction: string) {
          descending = direction === "desc";
          return query;
        },
        first() {
          return result().at(descending ? -1 : 0) ?? null;
        },
        eq(key: string, value: unknown) {
          fields[key] = value;
          return query;
        },
        gt(key: string, value: number) {
          expect(key).toBe("attemptOrdinal");
          after = value;
          return query;
        },
        withIndex(_name: string, apply: (q: unknown) => unknown) {
          apply(query);
          return query;
        },
        unique() {
          const found = result();
          if (found.length > 1) throw new Error("Duplicate row");
          return found[0] ?? null;
        },
        take(n: number) {
          return result().slice(0, n);
        },
      };
      return query;
    },
  };
  return { ctx: { db } as unknown as MutationCtx, rows, tables };
}
const keys = ["im1", "im2"] as const;
it.each(keys)("matches every %s checkpoint to its original lesson and server key", (course) => {
  const source = course === "im1" ? im1 : im2;
  const lessons = catalogs[course].lessons;
  expect(lessons.map((row) => row.slug).sort()).toEqual(Object.keys(source).sort());
  expect(lessons).toHaveLength(course === "im1" ? 93 : 96);
  for (const lesson of lessons) {
    const task = checkpoint(course, lesson.slug);
    const original =
      course === "im1"
        ? im1[lesson.slug as keyof typeof im1].checkpoint
        : im2[lesson.slug as keyof typeof im2];
    expect(task.prompt).toBe(original.prompt);
    expect(task).not.toHaveProperty("answer");
    expect(lesson.phases.length).toBeGreaterThan(0);
    expect(lesson.phases.some((p) => p.sections.length === 0)).toBe(false);
    expect(
      gradeCheckpoint(
        course,
        lesson.slug,
        "checkpoint",
        course === "im2" && lesson.slug === "module-13-lesson-1"
          ? "-35/37"
          : String(original.answer),
      ),
    ).toMatchObject({ correct: true });
  }
});
it("seeds each course once, preserving shared standards and separating duplicate slugs", async () => {
  const { ctx, rows, tables } = fixture();
  await ctx.db.insert("competency_standards", {
    code: "HSG-CO.A.1",
    description: "Original",
    createdAt: 1,
    isActive: true,
  });
  const seed = async () => {
    for (const courseKey of keys) {
      await seedMetadata(ctx, courseKey);
      for (const n of new Set(catalogs[courseKey].lessons.map((l) => l.unitNumber)))
        await seedModule(ctx, courseKey, n);
      await (
        finish as unknown as {
          _handler(ctx: MutationCtx, args: { courseKey: typeof courseKey }): Promise<number>;
        }
      )._handler(ctx, { courseKey });
    }
  };
  await seed();
  expect(rows("courses")).toHaveLength(2);
  expect(rows("lessons")).toHaveLength(189);
  expect(rows("lesson_versions")).toHaveLength(189);
  expect(rows("activities")).toHaveLength(189);
  expect(
    rows("lessons")
      .filter((l) => l.slug === "module-1-lesson-1")
      .map((l) => l.courseKey),
  ).toEqual(keys);
  const standards = rows("competency_standards");
  expect(standards.filter((s) => s.code === "HSG-CO.A.1")).toMatchObject([
    { description: "Original" },
  ]);
  expect(new Set(standards.map((s) => s.code)).size).toBe(standards.length);
  expect(standards.every((s) => s.code === canonicalCcssCode(String(s.code)))).toBe(true);
  expect(rows("objective_policies")).toHaveLength(48);
  expect(rows("objective_policies").every((p) => p.courseKey === "im2")).toBe(true);
  expect(rows("lesson_standards")).toHaveLength(318);
  for (const courseKey of keys) {
    const families = rows("practice_variants").filter((r) => r.courseKey === courseKey);
    expect(families).toHaveLength(catalogs[courseKey].families.length);
    expect(families.length).toBeGreaterThan(0);
  }
  expect(rows("activities").every((a) => a.srsEligible === false && !a.masteryNodeId)).toBe(true);
  const snapshot = JSON.stringify(tables);
  await seed();
  expect(JSON.stringify(tables) === snapshot).toBe(true);
}, 15000);
const lessonSlug = "module-1-lesson-1";
async function courseFixture(courseKey: "im1" | "im2") {
  const { ctx, rows } = fixture();
  await seedMetadata(ctx, courseKey);
  await seedModule(ctx, courseKey, 1);
  const profileId = "profiles:0";
  rows("profiles").push({ _id: profileId, role: "student" });
  const access = vi.fn(async () => [{ courseKey, status: "active" }]);
  const scope = { ...ctx, runQuery: access };
  const args = { profileId, lessonSlug, courseKey };
  const get = () =>
    (
      getLesson as unknown as {
        _handler(
          ctx: unknown,
          args: unknown,
        ): Promise<{
          state: { prompt: string; stage: string; ordinal: number; feedback: string };
          phases: unknown[];
          unassigned?: boolean;
        }>;
      }
    )._handler(scope, args);
  const save = (ordinal: number, answer: string) =>
    (submit as unknown as { _handler(ctx: unknown, args: unknown): Promise<unknown> })._handler(
      scope,
      { ...args, ordinal, answer },
    );
  return { get, save, rows, access, scope };
}
it("rechecks student enrollment and the IM2 assignment before saving", async () => {
  const { get, save, rows, access } = await courseFixture("im2");
  assigned.mockResolvedValue(new Map());
  expect(await get()).toEqual({ unassigned: true });
  expect(assigned).toHaveBeenCalledWith(
    expect.anything(),
    "profiles:0",
    rows("lessons")[0]._id,
    "im2",
  );
  await expect(save(0, "4")).rejects.toThrow();
  assigned.mockResolvedValue(new Map([[rows("lessons")[0]._id, new Set(["teacher"])]]));
  expect((await get()).state.prompt).toBe(im2[lessonSlug].prompt);
  access.mockResolvedValue([]);
  await expect(save(0, "4")).rejects.toThrow();
  expect(rows("activity_submissions")).toHaveLength(0);
});
it("lists only current IM2 assignments for a student with course access", async () => {
  const { scope, rows, access } = await courseFixture("im2");
  const args = { profileId: "profiles:0", courseKey: "im2" };
  const list = () => queryHandler(studentCheckpoints)(scope, args);
  assigned.mockResolvedValue(new Map());
  expect(await list()).toEqual({ canSave: true, lessons: [] });
  expect(assigned).toHaveBeenLastCalledWith(scope, args.profileId, undefined, "im2");
  const lesson = rows("lessons")[1];
  assigned.mockResolvedValue(new Map([[lesson._id, new Set(["teacher"])]]));
  expect(await list()).toEqual({
    canSave: true,
    lessons: [{ slug: lesson.slug, title: lesson.title, number: "1.2", status: "none" }],
  });
  rows("activities").find(
    (row) => row.stableActivityId === "math.im2.lesson.1.2.checkpoint",
  )!.srsEligible = true;
  expect(await list()).toEqual({ canSave: true, lessons: [] });
  access.mockResolvedValueOnce([]);
  expect(await list()).toBeNull();
  rows("profiles")[0].role = "teacher";
  expect(await list()).toBeNull();
});

it("keeps the original attempt, hint, recovery and final correct answer separately", async () => {
  const { get, save, rows, scope } = await courseFixture("im1");
  const list = () =>
    queryHandler(studentCheckpoints)(scope, { profileId: "profiles:0", courseKey: "im1" });
  const source = im1[lessonSlug];
  const chosen = source.review.specific;
  expect((await get()).state.prompt).toBe(source.checkpoint.prompt);
  await save(0, String(chosen.wrong));
  expect((await get()).state).toMatchObject({ stage: "step", ordinal: 1, prompt: chosen.prompt });
  await expect(save(0, "1")).rejects.toThrow();
  await save(1, String(chosen.answer + 1));
  expect((await get()).state.feedback).toBe(chosen.hint);
  await save(2, String(chosen.answer));
  await save(3, String(source.review.retry.answer));
  expect((await get()).state.stage).toBe("checkpoint");
  expect(rows("student_progress")).toMatchObject([{ status: "in_progress" }]);
  expect(await list()).toMatchObject({
    lessons: expect.arrayContaining([
      expect.objectContaining({ slug: lessonSlug, status: "open" }),
    ]),
  });
  await save(4, String(source.checkpoint.answer));
  expect(await list()).toMatchObject({
    lessons: expect.arrayContaining([
      expect.objectContaining({ slug: lessonSlug, status: "recovered" }),
    ]),
  });
  expect((await get()).state.stage).toBe("solved");
  expect(rows("activity_submissions").map((row) => row.score)).toEqual([0, 0, 1, 1, 1]);
  expect(rows("student_progress")).toMatchObject([{ status: "completed" }]);
  expect(rows("learning_evidence")).toHaveLength(0);
  for (const row of rows("activity_submissions"))
    expect(practiceSubmissionEnvelopeSchema.safeParse(row.submissionData).success).toBe(true);
  await expect(save(5, "0")).rejects.toThrow();
});

function queryHandler(query: unknown) {
  return (query as { _handler(ctx: unknown, args: unknown): Promise<unknown> })._handler;
}

it.each(keys)(
  "keeps %s checkpoint and guided answers together across history batches",
  async (courseKey) => {
    const { rows, scope, save } = await courseFixture(courseKey);
    const lessonId = rows("lessons")[0]._id;
    const studentId = "profiles:0";
    assigned.mockResolvedValue(new Map([[lessonId, new Set(["teacher"])]]));
    const runQuery = vi.fn().mockResolvedValue({
      classes: [],
      lessons: [{ lessonId }],
      rows: [{ studentId, username: "p", displayName: "Pat" }],
    });
    const read = () =>
      queryHandler(teacherCheckpoints)(
        { ...scope, runQuery },
        { userId: "teacher", studentId, courseKey, unitNumber: 1, reportStart: 0, now: 1 },
      );
    const [wrong, step, correct] = courseKey === "im1" ? ["45", "31", "47"] : ["14", "9", "4"];
    const cycle = [wrong, "0", step, "0", "0"];
    const answers = [wrong, step, "0", "0", ...Array(20).fill(cycle).flat(), correct];
    for (const [ordinal, answer] of answers.entries()) await save(ordinal, answer);
    const saved = rows("activity_submissions");
    expect(saved).toHaveLength(105);
    const report = await read();
    expect(report).toHaveProperty("rows.0.history.0.length", 22);
    expect(report).toHaveProperty("rows.0.history.0.20", {
      at: saved[99].submittedAt,
      result: "specific",
      step: [
        { at: saved[100].submittedAt, correct: false },
        { at: saved[101].submittedAt, correct: true },
      ],
      retry: [
        { at: saved[102].submittedAt, correct: false },
        { at: saved[103].submittedAt, correct: false },
      ],
    });
    expect(report).toHaveProperty("rows.0.history.0.21", {
      at: saved[104].submittedAt,
      result: "correct",
      step: [],
      retry: [],
    });
    saved.splice(100, 0, { ...saved[99] });
    expect(await read()).toHaveProperty("rows.0.history", [null]);
    saved.splice(100, 2);
    expect(await read()).toHaveProperty("rows.0.history", [null]);
  },
);

it.each(keys)(
  "groups dated %s help under the original checkpoint for one authorized student",
  async (courseKey) => {
    const { rows, scope, save } = await courseFixture(courseKey);
    const lesson = rows("lessons")[0];
    const studentId = "profiles:0";
    assigned.mockResolvedValue(new Map([[lesson._id, new Set(["teacher"])]]));
    const roster = {
      lessons: [{ lessonId: lesson._id, lessonTitle: lesson.title, orderIndex: 1 }],
      rows: [studentId, "profiles:1"].map((id) => ({
        studentId: id,
        username: id,
        displayName: id,
      })),
      classes: [],
    };
    const runQuery = vi.fn().mockResolvedValue(roster);
    const read = (selected?: string) =>
      queryHandler(teacherCheckpoints)(
        { ...scope, runQuery },
        {
          userId: "teacher",
          classId: "section",
          courseKey,
          unitNumber: 1,
          now: 1,
          reportStart: 0,
          ...(selected && { studentId: selected }),
        },
      );
    const answers =
      courseKey === "im1" ? ["45", "0", "31", "0", "0", "47"] : ["14", "0", "9", "0", "0", "4"];
    for (const [ordinal, answer] of answers.entries()) await save(ordinal, answer);
    const saved = rows("activity_submissions");
    const dates = saved.map((s) => s.submittedAt);
    expect(saved).toHaveLength(6);
    expect(await read()).not.toHaveProperty("rows.0.history");
    expect(await read("outside")).not.toHaveProperty("rows.0.history");
    const result = await read(studentId);
    expect(runQuery.mock.lastCall?.[1]).toEqual({
      userId: "teacher",
      classId: "section",
      courseKey,
      unitNumber: 1,
      now: 1,
      reportStart: 0,
    });
    expect(result).toHaveProperty("rows.0.history", [
      [
        {
          at: dates[0],
          result: "specific",
          step: [
            { at: dates[1], correct: false },
            { at: dates[2], correct: true },
          ],
          retry: [
            { at: dates[3], correct: false },
            { at: dates[4], correct: false },
          ],
        },
        { at: dates[5], result: "correct", step: [], retry: [] },
      ],
    ]);
    expect(result).not.toHaveProperty("rows.1.history");
    expect(result).toHaveProperty("rows.0.results", ["recovered"]);
    saved.pop();
    saved.pop();
    expect(await read(studentId)).toHaveProperty("rows.0.history.0.0.retry", [
      { at: dates[3], correct: false },
    ]);
    const part = saved[1].submissionData as { artifact: Record<string, unknown> };
    const prompt = part.artifact.prompt;
    part.artifact.prompt = "Different question";
    expect(await read(studentId)).toHaveProperty("rows.0.history", [null]);
    part.artifact.prompt = prompt;
    saved[1].submittedAt = -1;
    expect(await read(studentId)).toHaveProperty("rows.0.history", [null]);
    saved[1].submittedAt = dates[1];
    saved.splice(1, 1);
    expect(await read(studentId)).toHaveProperty("rows.0.history", [null]);
  },
);
it.each(keys)(
  "reports %s checkpoints only to the authorized roster and linked parent",
  async (courseKey) => {
    const { rows, scope, save, access } = await courseFixture(courseKey);
    const lesson = rows("lessons")[0];
    const studentId = "profiles:0";
    const parentProfileId = "profiles:1";
    rows("profiles").push({ _id: parentProfileId, role: "parent" });
    const link = { _id: "parent_links:1", parentId: parentProfileId, studentId, status: "active" };
    rows("parent_links").push({ ...link, _id: "parent_links:0", status: "revoked" }, link);
    assigned.mockResolvedValue(new Map([[lesson._id, new Set(["teacher"])]]));
    const parent = () => queryHandler(parentCheckpoints)(scope, { studentId, parentProfileId });
    const teacher = (roster: unknown) =>
      queryHandler(teacherCheckpoints)(
        { ...scope, runQuery: vi.fn(async () => roster) },
        { userId: "teacher", courseKey, unitNumber: 1, reportStart: 0, now: 1 },
      );
    const roster = {
      lessons: [{ lessonId: lesson._id, lessonTitle: lesson.title, orderIndex: 1 }],
      rows: [{ studentId, username: "p", displayName: "Pat" }],
      classes: [],
    };
    expect(await teacher(null)).toBeNull();
    expect(await teacher(roster)).toMatchObject({ rows: [{ results: ["none"] }] });
    if (courseKey === "im1") {
      const source = im1[lessonSlug];
      await save(0, String(source.review.specific.wrong));
      await save(1, String(source.review.specific.answer));
      await save(2, String(source.review.retry.answer));
      expect(await teacher(roster)).toMatchObject({ rows: [{ results: ["open"] }] });
      expect(await parent()).toEqual([{ courseKey, first: 0, recovered: 0, open: 1 }]);
      await save(3, String(source.checkpoint.answer));
    } else await save(0, String(im2[lessonSlug].answer));
    expect(await teacher(roster)).toMatchObject({
      rows: [{ results: [courseKey === "im1" ? "recovered" : "first"] }],
    });
    expect(await parent()).toEqual([
      {
        courseKey,
        first: Number(courseKey === "im2"),
        recovered: Number(courseKey === "im1"),
        open: 0,
      },
    ]);
    expect(rows("learning_evidence")).toHaveLength(0);
    link.status = "revoked";
    await expect(parent()).rejects.toThrow();
    link.status = "active";
    access.mockResolvedValue([]);
    expect(await parent()).toEqual([]);
    rows("lessons")[0].courseKey = courseKey === "im1" ? "im2" : "im1";
    expect(await teacher(roster)).toBeNull();
  },
);

it("replays all 189 imported checkpoints in both courses", async () => {
  const { ctx, rows } = fixture();
  const studentId = "profiles:0",
    parentProfileId = "profiles:1";
  rows("profiles").push(
    { _id: studentId, role: "student", organizationId: "org" },
    { _id: parentProfileId, role: "parent", organizationId: "org" },
  );
  rows("parent_links").push({
    _id: "link",
    parentId: parentProfileId,
    studentId,
    organizationId: "org",
    status: "active",
  });
  const scope = {
    ...ctx,
    runQuery: async () => keys.map((courseKey) => ({ courseKey, status: "active" })),
  };
  const missing: string[] = [];
  for (const courseKey of keys) {
    await seedMetadata(ctx, courseKey);
    for (const unitNumber of new Set(
      catalogs[courseKey].lessons.map((lesson) => lesson.unitNumber),
    )) {
      await seedModule(ctx, courseKey, unitNumber);
      const lessons = rows("lessons").filter(
        (row) => row.courseKey === courseKey && row.unitNumber === unitNumber,
      );
      for (const lesson of lessons) {
        const lessonSlug = lesson.slug as string;
        assigned.mockResolvedValue(new Map([[lesson._id, new Set(["t"])]]));
        const task =
          courseKey === "im1"
            ? im1[lessonSlug as keyof typeof im1].checkpoint
            : im2[lessonSlug as keyof typeof im2];
        const answer =
          courseKey === "im2" && lessonSlug === "module-13-lesson-1"
            ? "-35/37"
            : String(task.answer);
        const result = await queryHandler(submit)(scope, {
          courseKey,
          lessonSlug,
          profileId: studentId,
          ordinal: 0,
          answer,
        });
        expect(result).toMatchObject({ stage: "solved" });
      }
      const teacher = await queryHandler(teacherCheckpoints)(
        {
          ...ctx,
          runQuery: async () => ({
            lessons: lessons.map((lesson) => ({
              lessonId: lesson._id,
              lessonTitle: lesson.title,
              orderIndex: lesson.orderIndex,
            })),
            rows: [{ studentId, displayName: "Pat", username: "p" }],
            classes: [],
          }),
        },
        { userId: "teacher", courseKey, unitNumber, reportStart: 0, now: 1 },
      );
      expect(teacher).toMatchObject({ rows: [{ results: lessons.map(() => "first") }] });
      for (const lesson of (
        teacher as { lessons: { title: string; practice?: string; standards: string[] }[] }
      ).lessons) {
        if (!lesson.standards.length) {
          missing.push(lesson.title);
          expect(lesson.practice).toMatch(/^MP[367]\./);
        }
      }
    }
  }
  assigned.mockResolvedValue(
    new Map(rows("lessons").map((lesson) => [lesson._id, new Set(["teacher"])])),
  );
  for (const courseKey of keys) {
    const lessons = rows("lessons").filter((row) => row.courseKey === courseKey);
    expect(
      await queryHandler(studentCheckpoints)(scope, { profileId: studentId, courseKey }),
    ).toEqual({
      canSave: true,
      lessons: lessons.map((lesson) => ({
        slug: lesson.slug,
        title: lesson.title,
        number: lesson.unitNumber + "." + lesson.orderIndex,
        status: "first",
      })),
    });
  }
  expect(missing).toHaveLength(8);
  expect(await queryHandler(parentCheckpoints)(scope, { studentId, parentProfileId })).toEqual([
    { courseKey: "im1", first: 93, recovered: 0, open: 0 },
    { courseKey: "im2", first: 96, recovered: 0, open: 0 },
  ]);
  expect(rows("learning_evidence")).toHaveLength(0);
}, 20000);

it("updates the last activity date on checkpoint review without changing the first date", async () => {
  const { save, rows } = await courseFixture("im1");
  const review = im1[lessonSlug].review.specific;
  const clock = vi.spyOn(Date, "now").mockReturnValue(10);
  try {
    await save(0, String(review.wrong));
    clock.mockReturnValue(20);
    await save(1, String(review.answer));
    expect(rows("student_progress")).toMatchObject([
      { status: "in_progress", startedAt: 10, updatedAt: 20 },
    ]);
  } finally {
    clock.mockRestore();
  }
});
