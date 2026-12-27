import type { Doc } from "../_generated/dataModel";
import type { MathCourse } from "@math-platform/math-content/knowledge-space";
import { COURSES, getCourse, isCourseKey } from "../../lib/courses/registry";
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

export async function activeCourseKeys(ctx: QueryCtx) {
  const rows = await Promise.all(COURSES.map(({ courseKey }) => courseRow(ctx, courseKey)));
  return rows.flatMap((row) => (row?.isActive ? [row.courseKey] : []));
}

// Prior to the first import every unkeyed lesson belonged to IM3.
export async function courseLessons(ctx: QueryCtx, courseKey: string) {
  if (!isCourseKey(courseKey)) return [];
  const lessons: Doc<"lessons">[] = [];
  for (const key of courseKey === "im3" ? [courseKey, undefined] : [courseKey]) {
    const rows = ctx.db
      .query("lessons")
      .withIndex("by_course_unit_order", (q) => q.eq("courseKey", key));
    for await (const row of rows) lessons.push(row);
  }
  return lessons.sort((a, b) => a.unitNumber - b.unitNumber || a.orderIndex - b.orderIndex);
}

/** Tag the existing lesson in place so versions and student progress keep their IDs. */
export async function im3SeedLesson(ctx: MutationCtx, slug: string) {
  const row = await lessonByCourseAndSlug(ctx, "im3", slug);
  if (row && row.courseKey === undefined) await ctx.db.patch(row._id, { courseKey: "im3" });
  return row;
}

export async function im3SeedVariant(ctx: MutationCtx, variantKey: string) {
  const find = (courseKey?: string) =>
    ctx.db
      .query("practice_variants")
      .withIndex("by_course_and_variantKey", (q) =>
        q.eq("courseKey", courseKey).eq("variantKey", variantKey),
      )
      .unique();
  const current = await find("im3");
  if (current) return current;
  const legacy = await find();
  if (legacy) await ctx.db.patch(legacy._id, { courseKey: "im3" });
  return legacy;
}
