import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import { getAuthorizedTeacher } from "./auth";
import { courseLessons, courseOf } from "./lib/courses";

async function activeTeacher(ctx: QueryCtx, teacherId: Id<"profiles">) {
  const teacher = await getAuthorizedTeacher(ctx, teacherId);
  return teacher && !teacher.metadata?.isDeactivated ? teacher : null;
}

/** Set the first module or unit of an open class. Only the class teacher can change it. */
export const setClassStart = internalMutation({
  args: { teacherId: v.id("profiles"), classId: v.id("classes"), startUnit: v.number() },
  returns: v.boolean(),
  handler: async (ctx, { teacherId, classId, startUnit }) => {
    if (!(await activeTeacher(ctx, teacherId))) return false;
    const classroom = await ctx.db.get("classes", classId);
    if (!classroom || classroom.archived || classroom.teacherId !== teacherId) return false;
    const lessons = await courseLessons(ctx, courseOf(classroom));
    if (startUnit < 1 || !lessons.some((lesson) => lesson.unitNumber === startUnit)) return false;
    await ctx.db.patch("classes", classId, {
      startUnit: startUnit === 1 ? undefined : startUnit,
      updatedAt: Date.now(),
    });
    return true;
  },
});

export type ClassStartView = {
  classes: { classId: string; name: string; startUnit: number }[];
  units: number[];
};

/** Read the open classes of a teacher in one course, with the units that the course has. */
export const getClassStarts = internalQuery({
  args: { teacherId: v.id("profiles"), courseKey: v.string() },
  handler: async (ctx, { teacherId, courseKey }): Promise<ClassStartView | null> => {
    if (!(await activeTeacher(ctx, teacherId))) return null;
    const [classes, lessons] = await Promise.all([
      ctx.db
        .query("classes")
        .withIndex("by_teacher", (q) => q.eq("teacherId", teacherId))
        .collect(),
      courseLessons(ctx, courseKey),
    ]);
    return {
      classes: classes
        .filter((row) => !row.archived && courseOf(row) === courseKey)
        .map((row) => ({ classId: row._id, name: row.name, startUnit: row.startUnit ?? 1 })),
      units: [...new Set(lessons.map((lesson) => lesson.unitNumber))].filter((unit) => unit > 0),
    };
  },
});
