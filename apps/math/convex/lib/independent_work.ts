import { LESSON11_COMPONENT } from "../../lib/activities/lesson-1-1-practice";
import type { IntegratedKey } from "../../lib/courses/checkpoints";
import { independentActivityId } from "../../lib/courses/independent";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { validIndependentScore } from "./lesson_review";

/** Finds the Independent work directly before the checkpoint of a published lesson. */
export async function findIndependentWork(
  ctx: QueryCtx,
  lesson: Doc<"lessons">,
  phases: Doc<"phase_versions">[],
) {
  const phase = phases.at(-2);
  if (phase?.phaseType !== "independent_practice") return null;
  const [link, duplicate] = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phase._id))
    .take(2);
  if (duplicate || link?.sectionType !== "activity" || !("activityId" in link.content)) return null;
  const activity = await ctx.db.get(link.content.activityId as Id<"activities">);
  if (
    activity?.componentKey !== LESSON11_COMPONENT ||
    activity.stableActivityId !==
      independentActivityId(lesson.courseKey as IntegratedKey, lesson.unitNumber, lesson.orderIndex)
  )
    return null;
  return { phase, activity };
}

function attempt(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  activityId: Id<"activities">,
  direction: "asc" | "desc",
) {
  return ctx.db
    .query("activity_submissions")
    .withIndex("by_user_activity_attempt_ordinal", (q) =>
      q.eq("userId", userId).eq("activityId", activityId),
    )
    .order(direction)
    .first();
}

export type IndependentScore = { first: number; latest: number; maxScore: number } | null;

/** Counts the correct answers in the first and the latest attempt. It is not a grade. */
export async function independentScore(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  activity: Doc<"activities">,
): Promise<IndependentScore> {
  const first = await attempt(ctx, userId, activity._id, "asc");
  if (!first || first.attemptOrdinal !== 1 || !validIndependentScore(first)) return null;
  const latest = await attempt(ctx, userId, activity._id, "desc");
  if (!latest || !validIndependentScore(latest)) return null;
  return { first: first.score ?? 0, latest: latest.score ?? 0, maxScore: first.maxScore ?? 0 };
}
