import { isCourseKey } from "../../lib/courses/registry";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { courseOf } from "./courses";

/** Earlier units stay open for review. Unit 0 holds class assignments, not earlier work. */
export function beforeClassStart(unitNumber: number, startUnit = 1) {
  return unitNumber > 0 && unitNumber < startUnit;
}

/** Read the first unit of the student's active classes. A class without a value starts at 1. */
export async function studentStartUnit(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  courseKey: string,
  include: (classroom: Doc<"classes">) => boolean = () => true,
) {
  if (!isCourseKey(courseKey)) return 1;
  const enrollments = await ctx.db
    .query("class_enrollments")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))
    .collect();
  const starts: number[] = [];
  for (const { classId, status } of enrollments) {
    if (status !== "active") continue;
    const classroom = await ctx.db.get("classes", classId);
    if (classroom && !classroom.archived && courseOf(classroom) === courseKey && include(classroom))
      starts.push(classroom.startUnit ?? 1);
  }
  return starts.length ? Math.min(...starts) : 1;
}
