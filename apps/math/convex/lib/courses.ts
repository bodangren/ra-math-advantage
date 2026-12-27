import type { MathCourse } from "@math-platform/math-content/knowledge-space";
import { getCourse, isCourseKey } from "../../lib/courses/registry";
import type { MutationCtx, QueryCtx } from "../_generated/server";

// Only the original IM3 workspace could write a row without a course key.
export function courseOf(row: { courseKey?: string }): string {
  return row.courseKey ?? "im3";
}

export async function lessonByCourseAndSlug(ctx: QueryCtx, courseKey: string, slug: string) {
  if (!isCourseKey(courseKey)) return null;
  const find = (key?: string) =>
    ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", key).eq("slug", slug))
      .unique();
  const lesson = await find(courseKey);
  if (courseKey !== "im3") return lesson;
  const legacy = await find();
  if (legacy && lesson) throw new Error("Two Integrated Math 3 lessons have the same slug.");
  return lesson ?? legacy;
}

export function courseRow(ctx: QueryCtx, courseKey: MathCourse) {
  return ctx.db
    .query("courses")
    .withIndex("by_courseKey", (q) => q.eq("courseKey", courseKey))
    .unique();
}

export async function seedCourse(ctx: MutationCtx, courseKey: MathCourse) {
  const { title, sequence } = getCourse(courseKey);
  const row = await courseRow(ctx, courseKey);
  const now = Date.now();
  if (!row) {
    await ctx.db.insert("courses", {
      courseKey,
      title,
      sequence,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
  } else if (row.title !== title || row.sequence !== sequence) {
    await ctx.db.patch(row._id, { title, sequence, updatedAt: now });
  }
}
