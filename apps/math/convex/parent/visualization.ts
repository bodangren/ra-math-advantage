/**
 * The objectives of a linked student for the parent page.
 * The page guard verifies the parent role. The query verifies the active parent link again,
 * so a caller without the guard gets no data.
 */

import { activeParentLinks } from "./links";
import { internal } from "../_generated/api";
import { isCourseKey } from "../../lib/courses/registry";
import { objectiveReports, studentResults } from "../mastery";
import type { ObjectiveRow } from "../../components/courses/ObjectiveStates";
import { internalQuery } from "../_generated/server";
import { v } from "convex/values";
import type { QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
export interface ParentCourseProjection {
  courseKey: string;
  objectives: ObjectiveRow[] | null;
}

/** Verify the parent link before reading any course or progress data. */
export async function projectParentVisualizationHandler(
  ctx: QueryCtx,
  args: { studentId: Id<"profiles">; parentProfileId: Id<"profiles"> },
): Promise<ParentCourseProjection[]> {
  const links = await activeParentLinks(ctx, args.parentProfileId, args.studentId);
  if (!links.length) {
    throw new Error("parent.visualization: no active parent link for (parentProfileId, studentId)");
  }

  const [parent, student] = await Promise.all([
    ctx.db.get(args.parentProfileId),
    ctx.db.get(args.studentId),
  ]);
  if (
    parent?.role !== "parent" ||
    student?.role !== "student" ||
    parent.metadata?.isDeactivated ||
    student.metadata?.isDeactivated ||
    parent.organizationId !== student.organizationId ||
    !links.some((row) => row.organizationId === student.organizationId)
  ) {
    throw new Error("parent.visualization: unavailable");
  }

  const access: { courseKey: string; status: string }[] = await ctx.runQuery(
    internal.auth.listCourseAccess,
    { profileId: args.studentId },
  );
  const courses = access
    .filter(
      ({ courseKey, status }) =>
        isCourseKey(courseKey) && (status === "active" || status === "completed"),
    )
    .sort((a, b) => Number(a.status === "completed") - Number(b.status === "completed"));
  if (!courses.length) return [];
  // Reading four years of answers for each course exceeds the query limit.
  const history = await studentResults(ctx, args.studentId);
  const now = Date.now();
  return Promise.all(
    courses.map(async ({ courseKey }) => ({
      courseKey,
      objectives: await objectiveReports(ctx, args.studentId, courseKey, now, history),
    })),
  );
}

export const projectParentVisualizationQuery = internalQuery({
  args: {
    studentId: v.id("profiles"),
    parentProfileId: v.id("profiles"),
  },
  handler: projectParentVisualizationHandler,
});
