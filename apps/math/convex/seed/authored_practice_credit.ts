import lessonCredit from "../../curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import prereleaseSkillTitles from "../../curriculum/im3/skill-graph/prerelease-skill-titles.json";
import { LESSON11_COMPONENT } from "../../lib/activities/lesson-1-1-practice";
import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

const prereleaseIndependentSkills: Readonly<Record<string, string>> = lessonCredit.assigned;
const withdrawnIndependentSkills: Readonly<Record<string, string>> = lessonCredit.withdrawn;

/** Register the exact objective for a graded course activity. The activity stays outside daily practice. */
export async function upsertAuthoredIndependentCredit(
  ctx: MutationCtx,
  activityId: Id<"activities">,
  stableActivityId: string,
  skillId: string,
): Promise<void> {
  if (
    !/^math\.im3\.lesson\.[1-9]\d*\.[1-9]\d*\.example-[1-9]\d*\.independent$/.test(
      stableActivityId,
    ) ||
    !Object.hasOwn(prereleaseSkillTitles, skillId)
  ) {
    throw new Error(
      `Invalid Independent activity or prerelease skill: ${stableActivityId}, ${skillId}`,
    );
  }

  const [activity, variant, itemByActivity, itemByVariant] = await Promise.all([
    ctx.db
      .query("activities")
      .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stableActivityId))
      .unique(),
    ctx.db
      .query("practice_variants")
      .withIndex("by_variantKey", (q) => q.eq("variantKey", stableActivityId))
      .unique(),
    ctx.db
      .query("practice_items")
      .withIndex("by_activityId", (q) => q.eq("activityId", activityId))
      .unique(),
    ctx.db
      .query("practice_items")
      .withIndex("by_variantKey", (q) => q.eq("variantKey", stableActivityId))
      .unique(),
  ]);
  if (
    activity?._id !== activityId ||
    activity.componentKey !== LESSON11_COMPONENT ||
    activity.learningEvidenceMode !== undefined ||
    (activity.masteryNodeId ?? skillId) !== skillId ||
    activity.srsEligible !== false
  ) {
    throw new Error(`Independent course activity does not match: ${stableActivityId}`);
  }

  if (
    variant &&
    (variant.componentKey !== LESSON11_COMPONENT ||
      variant.objectiveIds.length !== 1 ||
      variant.objectiveIds[0] !== skillId ||
      (variant.legacyProblemFamilyId ?? stableActivityId) !== stableActivityId)
  ) {
    throw new Error(`Conflicting Independent practice variant: ${stableActivityId}`);
  }
  if (
    itemByActivity?._id !== itemByVariant?._id ||
    (itemByActivity &&
      (itemByActivity.practiceItemId !== stableActivityId ||
        (itemByActivity.legacyProblemFamilyId ?? stableActivityId) !== stableActivityId))
  ) {
    throw new Error(`Conflicting Independent practice item: ${stableActivityId}`);
  }

  if (!variant) {
    const title = prereleaseSkillTitles[skillId as keyof typeof prereleaseSkillTitles];
    await ctx.db.insert("practice_variants", {
      variantKey: stableActivityId,
      componentKey: LESSON11_COMPONENT,
      displayName: title,
      description: activity.description ?? title,
      objectiveIds: [skillId],
      difficulty: "standard",
    });
  }
  if (!itemByActivity) {
    await ctx.db.insert("practice_items", {
      practiceItemId: stableActivityId,
      activityId,
      variantKey: stableActivityId,
      variantLabel: "Independent",
    });
  }
}

/** Stop awarding a former objective while retaining the practice and its history. */
export async function withdrawAuthoredIndependentCredit(
  ctx: MutationCtx,
  stableActivityId: string,
  formerSkillId: string,
): Promise<void> {
  const variant = await ctx.db
    .query("practice_variants")
    .withIndex("by_variantKey", (q) => q.eq("variantKey", stableActivityId))
    .unique();
  if (!variant) return;
  if (
    variant.componentKey !== LESSON11_COMPONENT ||
    (variant.legacyProblemFamilyId ?? stableActivityId) !== stableActivityId ||
    variant.objectiveIds.length > 1 ||
    variant.objectiveIds.some((id) => id !== formerSkillId)
  ) {
    throw new Error(`Conflicting former Independent credit: ${stableActivityId}`);
  }
  if (variant.objectiveIds.length) {
    await ctx.db.patch(variant._id, { objectiveIds: [] });
  }
}

export async function configureAuthoredIndependentCredit(
  ctx: MutationCtx,
  activityId: Id<"activities">,
  lessonKey: string,
  exampleNumber: number,
): Promise<void> {
  const exampleKey = `${lessonKey}-${exampleNumber}`;
  const stableId = `math.im3.lesson.${lessonKey}.example-${exampleNumber}.independent`;
  const skillId = prereleaseIndependentSkills[exampleKey];
  const formerSkillId = withdrawnIndependentSkills[exampleKey];
  if (skillId) await upsertAuthoredIndependentCredit(ctx, activityId, stableId, skillId);
  else if (formerSkillId) await withdrawAuthoredIndependentCredit(ctx, stableId, formerSkillId);
}
