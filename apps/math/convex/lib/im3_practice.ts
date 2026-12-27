import type { Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { COURSES } from "../../lib/courses/registry";
import { courseOf } from "./courses";

type PracticeContext = { db: Pick<QueryCtx["db"], "get" | "query"> };
export const legacyIm3Key = "integrated-math-3";

export async function im3Policy(ctx: PracticeContext, standardId: Id<"competency_standards">) {
  for (const courseKey of ["im3", legacyIm3Key]) {
    const row = await ctx.db
      .query("objective_policies")
      .withIndex("by_standardId_and_courseKey", (q) =>
        q.eq("standardId", standardId).eq("courseKey", courseKey),
      )
      .first();
    if (row?.courseKey === courseKey) return row;
  }
  return null;
}

// A practice item has no course column. Its physical activity must belong
// only to IM3. An unattached legacy activity needs a globally unique key.
async function belongsToIm3(
  ctx: PracticeContext,
  activityId: Id<"activities">,
  uniqueKey: boolean,
) {
  let attached = false;
  for await (const section of ctx.db
    .query("phase_sections")
    .withIndex("by_content_activityId", (q) => q.eq("content.activityId", activityId))) {
    const phase = await ctx.db.get(section.phaseVersionId);
    const edition = phase && (await ctx.db.get(phase.lessonVersionId));
    const lesson = edition && (await ctx.db.get(edition.lessonId));
    if (!lesson || courseOf(lesson) !== "im3") return false;
    attached = true;
  }
  return attached || uniqueKey;
}

// Read all owners of this exact key to detect collisions in old, unscoped
// practice items and cards. There can be at most one row per course.
export async function im3Variant(
  ctx: PracticeContext,
  key: string,
  activityId?: Id<"activities">,
  scope: "activity" | "card" = "activity",
) {
  const rows = await ctx.db
    .query("practice_variants")
    .withIndex("by_variantKey", (q) => q.eq("variantKey", key))
    .take(COURSES.length + 1);
  if (!rows.length)
    return activityId && !(await belongsToIm3(ctx, activityId, true)) ? null : undefined;
  const matches = rows.filter((row) => courseOf(row) === "im3");
  if (rows.length > COURSES.length || matches.length !== 1) return null;
  // A card stores only the student and variant key. Lesson ownership cannot
  // distinguish two courses after the card is saved.
  if (rows.length !== 1 && (!activityId || scope === "card")) return null;
  if (activityId && !(await belongsToIm3(ctx, activityId, rows.length === 1))) return null;
  return matches[0];
}
