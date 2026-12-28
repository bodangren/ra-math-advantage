import { im3Policy, im3Variant } from "../lib/im3_practice";
import { legacyFamily, validLegacyPractice } from "../lib/legacy_practice";
import { currentAssignedExercise } from "../lib/independent_history";
import { LESSON11_COMPONENT } from "../../lib/activities/lesson-1-1-practice";
import { internalMutation } from "../_generated/server";
import { v } from "convex/values";
import { Id } from "../_generated/dataModel";
import { SubmissionSrsAdapter } from "@math-platform/srs-engine";
import type {
  ObjectivePriority,
  PracticeSubmissionEnvelope,
  PracticeVariantInfo,
} from "@math-platform/srs-engine";
import { findCardByStudentAndVariant } from "./cards";
import { ConvexCardStore } from "../../lib/srs/convexCardStore";
import { ConvexReviewLogStore } from "../../lib/srs/convexReviewLogStore";
import type { PracticeTimingBaseline } from "@math-platform/practice-core";
import type { MutationCtx } from "../_generated/server";

/**
 * Looks up the variant and objective for an activity.
 * @param {MutationCtx} ctx - The mutation context
 * @param {string} activityId - The activity ID to look up
 * @returns {Promise<{ variantKey: string; objectiveId: string } | null>} The variant key and objective ID, or null if not found
 */
const OBJECTIVE_PRIORITIES = new Set<ObjectivePriority>([
  "essential",
  "supporting",
  "extension",
  "triaged",
]);

async function resolveObjectivePriority(
  ctx: MutationCtx,
  objectiveId: string,
): Promise<ObjectivePriority> {
  const standard = await ctx.db
    .query("competency_standards")
    .withIndex("by_code", (q) => q.eq("code", objectiveId))
    .first();

  if (!standard) return "essential";

  const policy = await im3Policy(ctx, standard._id);

  return policy && OBJECTIVE_PRIORITIES.has(policy.policy as ObjectivePriority)
    ? (policy.policy as ObjectivePriority)
    : "essential";
}

export async function lookupVariantForScheduling(
  ctx: MutationCtx,
  activityId: string,
): Promise<PracticeVariantInfo | null> {
  const items = await ctx.db
    .query("practice_items")
    .withIndex("by_activityId", (q) => q.eq("activityId", activityId as Id<"activities">))
    .take(2);

  if (items.length !== 1) return null;
  const item = items[0];

  const canonicalVariantKey = item.legacyProblemFamilyId ?? item.variantKey;
  const family = await im3Variant(ctx, canonicalVariantKey, item.activityId, "card");

  if (!family) return null;

  const objectiveId = family.objectiveIds[0] ?? "";
  if (!objectiveId) return null;
  if (
    (legacyFamily(canonicalVariantKey) || legacyFamily(item.variantKey)) &&
    !(await validLegacyPractice(ctx, item, await ctx.db.get(item.activityId), objectiveId, family))
  )
    return null;
  const objectivePriority = await resolveObjectivePriority(ctx, objectiveId);

  return {
    variantKey: canonicalVariantKey,
    objectiveId,
    schedulerContext: {
      objectivePriority,
      // An explicit empty map opts into the normative v3.1 priority defaults.
      config: { requestRetentionByPriority: {} },
    },
  };
}

/**
 * Looks up the timing baseline for a variant.
 * @param {MutationCtx} ctx - The mutation context
 * @param {string} variantKey - The variant key to look up
 * @returns {Promise<PracticeTimingBaseline | null>} The timing baseline, or null if not found
 */
async function lookupBaseline(
  ctx: MutationCtx,
  variantKey: string,
): Promise<PracticeTimingBaseline | null> {
  const baseline = await ctx.db
    .query("timing_baselines")
    .withIndex("by_variant", (q) => q.eq("variantKey", variantKey))
    .first();

  if (!baseline) return null;

  return {
    variantKey: baseline.variantKey,
    sampleCount: baseline.sampleCount,
    medianActiveMs: baseline.medianActiveMs,
    p25ActiveMs: baseline.p25ActiveMs,
    p75ActiveMs: baseline.p75ActiveMs,
    p90ActiveMs: baseline.p90ActiveMs,
    lastComputedAt: baseline.lastComputedAt,
    minSamplesMet: baseline.minSamplesMet,
  };
}

/**
 * Updates the review card for one graded submission.
 * An error stops the job and saves nothing. The failed job stays visible in Convex with its
 * arguments. Run it again with the same arguments. A saved review is not counted twice.
 */
export async function processSubmissionSrsHandler(
  ctx: MutationCtx,
  args: {
    studentId: string;
    activityId: string;
    submission: unknown;
  },
): Promise<
  | { ok: true; skipped: false; cardId: string; reviewId: string }
  | { ok: false; skipped: true; reason: string }
> {
  const submission = args.submission as PracticeSubmissionEnvelope;
  const familyInfo = await lookupVariantForScheduling(ctx, args.activityId);
  if (!familyInfo) {
    return { ok: false, skipped: true, reason: "no_blueprint" };
  }

  // A link can change after submission. Apply the same check as the teacher history.
  const activity = await ctx.db.get(args.activityId as Id<"activities">);
  if (
    !activity ||
    (activity.componentKey === LESSON11_COMPONENT &&
      !(await currentAssignedExercise(ctx, activity)))
  ) {
    return { ok: false, skipped: true, reason: "no_blueprint" };
  }

  // The server numbers each attempt, so this ID names one saved submission.
  const submissionId = `${submission.activityId}-${submission.attemptNumber}`;
  const card = await findCardByStudentAndVariant(
    ctx,
    args.studentId as Id<"profiles">,
    familyInfo.variantKey,
  );
  if (card) {
    const reviews = await ctx.db
      .query("srs_review_log")
      .withIndex("by_card", (q) => q.eq("cardId", card._id))
      .collect();
    if (reviews.some((review) => review.submissionId === submissionId))
      return { ok: false, skipped: true, reason: "already_reviewed" };
  }

  const adapter = new SubmissionSrsAdapter({
    cardStore: new ConvexCardStore(ctx),
    reviewLogStore: new ConvexReviewLogStore(ctx),
    resolver: {
      resolve: async () => familyInfo,
    },
    baselineResolver: {
      getBaseline: async (variantKey: string) => lookupBaseline(ctx, variantKey),
    },
    requireAtomicPersistence: true,
  });

  const result = await adapter.processSubmission({
    submission,
    studentId: args.studentId,
    activityId: args.activityId,
  });

  if (result.skipped) {
    return { ok: false, skipped: true, reason: result.reason };
  }

  if (!result.ok) {
    throw new Error(`Review update failed for submission ${submissionId}: ${result.error}`);
  }

  return {
    ok: true,
    skipped: false,
    cardId: result.card.cardId,
    reviewId: result.reviewLog.reviewId,
  };
}

/** Updates the review card for one graded submission. */
export const processSubmissionSrs = internalMutation({
  args: {
    studentId: v.string(),
    activityId: v.string(),
    submission: v.any(),
  },
  handler: processSubmissionSrsHandler,
});
