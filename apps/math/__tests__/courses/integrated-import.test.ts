import { expect, it, vi } from "vitest";
import type { MutationCtx } from "@/convex/_generated/server";
import { finish, catalogs, seedModule, seedMetadata } from "@/convex/seed/integrated";
import { checkpoint, gradeCheckpoint } from "@/lib/courses/checkpoints";
import im1 from "@/curriculum/im1/lesson-practice.json";
import im2 from "@/curriculum/im2/questions.json";
import { canonicalCcssCode } from "@/lib/courses/ccss";

import { getLesson, submit } from "@/convex/integrated";
import { practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core";
const assigned = vi.hoisted(() => vi.fn());
vi.mock("@/convex/teacher/content_authoring", () => ({ activeLessonAssignments: assigned }));
type Row = Record<string, unknown> & { _id: string };
function fixture() {
  const tables: Record<string, Row[]> = {};
  const rows = (table: string) => (tables[table] ??= []);
  const db = {
    get: async (id: string) => rows(id.split(":")[0]).find((row) => row._id === id) ?? null,
    insert: async (table: string, doc: Record<string, unknown>) => {
      const id = table + ":" + rows(table).length;
      rows(table).push({ ...doc, _id: id });
      return id;
    },
    query(table: string) {
      const fields: Record<string, unknown> = {};
      const result = () =>
        rows(table).filter((row) => Object.entries(fields).every(([k, v]) => row[k] === v));
      let descending = false;
      const query = {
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
  return { get, save, rows, access };
}
it("rechecks student enrollment and the IM2 assignment before saving", async () => {
  const { get, save, rows, access } = await courseFixture("im2");
  assigned.mockResolvedValue(new Map());
  expect(await get()).toEqual({ unassigned: true });
  await expect(save(0, "4")).rejects.toThrow();
  assigned.mockResolvedValue(new Map([[rows("lessons")[0]._id, new Set(["teacher"])]]));
  expect((await get()).state.prompt).toBe(im2[lessonSlug].prompt);
  access.mockResolvedValue([]);
  await expect(save(0, "4")).rejects.toThrow();
  expect(rows("activity_submissions")).toHaveLength(0);
});
it("keeps the original attempt, hint, recovery and final correct answer separately", async () => {
  const { get, save, rows } = await courseFixture("im1");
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
  expect(rows("student_progress")).toHaveLength(0);
  await save(4, String(source.checkpoint.answer));
  expect((await get()).state.stage).toBe("solved");
  expect(rows("activity_submissions").map((row) => row.score)).toEqual([0, 0, 1, 1, 1]);
  expect(rows("student_progress")).toHaveLength(1);
  expect(rows("learning_evidence")).toHaveLength(0);
  for (const row of rows("activity_submissions"))
    expect(practiceSubmissionEnvelopeSchema.safeParse(row.submissionData).success).toBe(true);
  await expect(save(5, "0")).rejects.toThrow();
});
