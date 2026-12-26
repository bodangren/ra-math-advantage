import { internalQuery } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import type { QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { activeAccount } from "./auth";

export function completedForLesson(
  row: Doc<"student_progress"> | null,
  lessonId: Id<"lessons">,
  start: number,
) {
  return (
    row?.status === "completed" &&
    (row.lessonId === undefined || row.lessonId === lessonId) &&
    row.completedAt !== undefined &&
    Number.isFinite(row.completedAt) &&
    row.completedAt >= start
  );
}

export async function completedCounts(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  lessons: {
    id: Id<"lessons">;
    phaseIds: Id<"phase_versions">[];
    assignmentId: Id<"class_lessons">;
    assignedAt: number;
  }[],
  enrolledAt: number,
) {
  return Promise.all(
    lessons.map(async ({ id, phaseIds, assignmentId, assignedAt }) => {
      if (!Number.isFinite(assignedAt) || !Number.isFinite(enrolledAt)) return 0;
      const start = Math.max(assignedAt, enrolledAt);
      const completed = (row: Doc<"student_progress"> | null) => completedForLesson(row, id, start);
      const rows = await ctx.db
        .query("student_progress")
        .withIndex("by_user_assignment_phase", (q) =>
          q.eq("userId", userId).eq("assignmentId", assignmentId),
        )
        .take(101);
      // A published revision has at most 100 phases. A longer history needs exact lookups.
      if (rows.length > 100) {
        const exact = await Promise.all(
          phaseIds.map((phaseId) =>
            ctx.db
              .query("student_progress")
              .withIndex("by_user_assignment_phase", (q) =>
                q.eq("userId", userId).eq("assignmentId", assignmentId).eq("phaseId", phaseId),
              )
              .unique(),
          ),
        );
        return exact.filter(completed).length;
      }
      const current = new Set(phaseIds);
      const seen = new Set<Id<"phase_versions">>();
      let count = 0;
      for (const row of rows) {
        if (!current.has(row.phaseId)) continue;
        if (seen.has(row.phaseId)) throw new ConvexError("duplicate_progress");
        seen.add(row.phaseId);
        if (completed(row)) count++;
      }
      return count;
    }),
  );
}

export async function publishedLesson(ctx: QueryCtx, lessonId: Id<"lessons">) {
  const lesson = await ctx.db.get(lessonId);
  if (!lesson) return null;
  const version = await ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson_status_version", (q) =>
      q.eq("lessonId", lessonId).eq("status", "published"),
    )
    .order("desc")
    .first();
  if (!version) return null;
  const phases = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id))
    .take(100);
  return {
    id: lessonId,
    title: version.title ?? lesson.title,
    slug: lesson.slug,
    unitNumber: lesson.unitNumber,
    orderIndex: lesson.orderIndex,
    phaseIds: phases.map((p) => p._id),
    total: phases.length,
  };
}

export const getDashboardData = internalQuery({
  args: { userId: v.id("profiles"), now: v.number() },
  returns: v.array(
    v.object({
      id: v.id("lessons"),
      assignmentId: v.id("class_lessons"),
      classId: v.id("classes"),
      className: v.string(),
      title: v.string(),
      slug: v.string(),
      unitNumber: v.number(),
      orderIndex: v.number(),
      completed: v.number(),
      total: v.number(),
    }),
  ),
  handler: async (ctx, args) => {
    const user = await activeAccount(ctx, args.userId);
    if (!user || user.role !== "student") throw new ConvexError("not_allowed");
    if (!Number.isFinite(args.now)) return [];
    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_student_status", (q) => q.eq("studentId", args.userId).eq("status", "active"))
      .take(100);
    const lessons = new Map<Id<"lessons">, Awaited<ReturnType<typeof publishedLesson>>>();
    const result = [];
    for (const enrollment of enrollments) {
      if (
        enrollment.status !== "active" ||
        !Number.isFinite(enrollment.enrolledAt) ||
        enrollment.enrolledAt > args.now
      )
        continue;
      const classroom = await ctx.db.get(enrollment.classId);
      const teacher = classroom ? await activeAccount(ctx, classroom.teacherId) : null;
      if (
        !classroom ||
        classroom.archived ||
        !teacher ||
        teacher.role === "student" ||
        teacher.organizationId !== user.organizationId
      )
        continue;
      const assigned = await ctx.db
        .query("class_lessons")
        .withIndex("by_class_and_lesson", (q) => q.eq("classId", classroom._id))
        .take(200);
      const groups = [];
      for (const row of assigned) {
        if (!Number.isFinite(row.assignedAt) || row.assignedAt > args.now) continue;
        if (!lessons.has(row.lessonId))
          lessons.set(row.lessonId, await publishedLesson(ctx, row.lessonId));
        const lesson = lessons.get(row.lessonId);
        if (lesson?.total)
          groups.push({ ...lesson, assignmentId: row._id, assignedAt: row.assignedAt });
      }
      const counts = await completedCounts(ctx, args.userId, groups, enrollment.enrolledAt);
      for (const [
        index,
        { phaseIds: _phaseIds, assignedAt: _assignedAt, ...row },
      ] of groups.entries()) {
        result.push({
          ...row,
          classId: classroom._id,
          className: classroom.name,
          completed: counts[index],
        });
      }
    }
    return result.sort((a, b) => a.unitNumber - b.unitNumber || a.orderIndex - b.orderIndex);
  },
});
