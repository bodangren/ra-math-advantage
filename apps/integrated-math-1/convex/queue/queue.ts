import { internalQuery, type QueryCtx } from "../_generated/server";
import { v } from "convex/values";
import { Id } from "../_generated/dataModel";
import { buildDailyQueue, type QueueItem } from "@math-platform/srs-engine";
import type { ObjectivePracticePolicy, SrsCardState } from "@math-platform/srs-engine";

const VALID_PRIORITIES = new Set<string>(["essential", "supporting", "extension", "triaged"]);
import {
  IM1_TRANSLATION_NODE_ID,
  isTranslationPilotReady,
  nextTranslationQuestion,
} from "../activities";
import { projectIM1VerbalToNumerical } from "@math-platform/math-content/knowledge-space";

export type ResolvedQueueItem = QueueItem & {
  activityId?: string;
  stableActivityId?: string;
  masteryNodeId?: string;
  mode?: "guided_practice" | "independent_practice";
  attemptNumber?: number;
  lastQuestion?: boolean;
  componentKey: string;
  props: Record<string, unknown>;
};

function mapDbCardToContract(card: {
  _id: Id<"srs_cards">;
  studentId: Id<"profiles">;
  objectiveId: string;
  problemFamilyId: string;
  stability: number;
  difficulty: number;
  state: "new" | "learning" | "review" | "relearning";
  dueDate: string;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  lastReview?: string;
  createdAt: number;
  updatedAt: number;
}): SrsCardState {
  return {
    cardId: card._id as string,
    studentId: card.studentId as string,
    objectiveId: card.objectiveId,
    variantKey: card.problemFamilyId,
    stability: card.stability,
    difficulty: card.difficulty,
    state: card.state,
    dueDate: card.dueDate,
    elapsedDays: card.elapsedDays,
    scheduledDays: card.scheduledDays,
    reps: card.reps,
    lapses: card.lapses,
    lastReview: card.lastReview ?? null,
    createdAt: new Date(card.createdAt).toISOString(),
    updatedAt: new Date(card.updatedAt).toISOString(),
  };
}

interface QueueDbContext {
  db: Pick<QueryCtx["db"], "query" | "get">;
}

const independentKey = `${IM1_TRANSLATION_NODE_ID}.independent_practice`;

// Earlier review cards used a family name. The pilot seed links each mode by
// stable activity ID. Keep the stored card and its review history unchanged.
function practiceKey({ card }: QueueItem) {
  return card.objectiveId === IM1_TRANSLATION_NODE_ID &&
    card.variantKey === "im1-verbal-to-numerical"
    ? independentKey
    : card.variantKey;
}

async function resolveQueueItems(
  ctx: QueueDbContext,
  items: QueueItem[],
): Promise<ResolvedQueueItem[]> {
  const uniqueVariantKeys = [...new Set(items.map(practiceKey))];

  const practiceItemResults = await Promise.all(
    uniqueVariantKeys.map(async (variantKey) => {
      const links = await ctx.db
        .query("practice_items")
        .withIndex("by_problemFamilyId", (q) => q.eq("problemFamilyId", variantKey))
        .take(2);
      const practiceItem = links.length === 1 ? links[0] : null;
      return { variantKey, practiceItem };
    }),
  );

  const practiceItemMap = new Map(
    practiceItemResults
      .filter(
        (r): r is { variantKey: string; practiceItem: NonNullable<typeof r.practiceItem> } =>
          r.practiceItem !== null,
      )
      .map((r) => [r.variantKey, r.practiceItem]),
  );

  const activityIds = [
    ...new Set(
      practiceItemResults
        .filter((r) => r.practiceItem !== null)
        .map((r) => r.practiceItem!.activityId),
    ),
  ];

  const activityResults = await Promise.all(
    activityIds.map(async (activityId) => {
      const activity = await ctx.db.get(activityId);
      return { activityId, activity };
    }),
  );

  const activityMap = new Map(
    activityResults
      .filter(
        (r): r is { activityId: Id<"activities">; activity: NonNullable<typeof r.activity> } =>
          r.activity !== null,
      )
      .map((r) => [r.activityId, r.activity]),
  );

  const resolvedItems: ResolvedQueueItem[] = [];
  for (const item of items) {
    const key = practiceKey(item);
    const practiceItem = practiceItemMap.get(key);
    if (!practiceItem) continue;

    const activity = activityMap.get(practiceItem.activityId);
    if (!activity) continue;
    const isIdentityAware =
      item.card.objectiveId === IM1_TRANSLATION_NODE_ID ||
      key === independentKey ||
      activity.stableActivityId !== undefined ||
      activity.masteryNodeId !== undefined;
    if (
      isIdentityAware &&
      (key !== independentKey ||
        !isTranslationPilotReady() ||
        practiceItem.practiceItemId !== key ||
        practiceItem.variantLabel !== activity.learningEvidenceMode ||
        activity.stableActivityId !== key ||
        activity.componentKey !== "fill-in-the-blank" ||
        activity.generatorSeed === undefined ||
        activity.generatorDifficulty === undefined ||
        activity.approval?.status !== "approved" ||
        activity.srsEligible !== true ||
        activity.masteryNodeId !== item.card.objectiveId ||
        activity.masteryNodeId !== IM1_TRANSLATION_NODE_ID ||
        activity.learningEvidenceMode !== "independent_practice")
    )
      continue;

    const question = isIdentityAware
      ? await nextTranslationQuestion(ctx, item.card.studentId as Id<"profiles">, activity)
      : null;
    if (isIdentityAware && !question) continue;
    resolvedItems.push({
      ...item,
      activityId: String(activity._id),
      ...(question && {
        attemptNumber: question.attemptNumber,
        ...(question.lastQuestion && { lastQuestion: true }),
      }),
      ...(isIdentityAware
        ? {
            stableActivityId: activity.stableActivityId!,
            masteryNodeId: activity.masteryNodeId!,
            mode: "independent_practice" as const,
          }
        : {}),
      componentKey: activity.componentKey,
      props: isIdentityAware
        ? projectIM1VerbalToNumerical(
            {
              nodeId: IM1_TRANSLATION_NODE_ID,
              seed: question?.seed ?? activity.generatorSeed!,
              difficulty: activity.generatorDifficulty!,
            },
            activity.learningEvidenceMode!,
            activity.stableActivityId!,
          ).props
        : (activity.props as Record<string, unknown>),
    });
  }

  return resolvedItems;
}

export async function resolveDailyPracticeQueue(
  ctx: QueueDbContext,
  args: { studentId: string; asOfDate?: string },
): Promise<ResolvedQueueItem[]> {
  const cards = await ctx.db
    .query("srs_cards")
    .withIndex("by_student", (q) => q.eq("studentId", args.studentId as Id<"profiles">))
    .take(100);

  const policyRecords = await ctx.db
    .query("objective_policies")
    .withIndex("by_courseKey", (q) => q.eq("courseKey", "integrated-math-1"))
    .collect();

  const standardPolicies = policyRecords.filter((row) => "standardId" in row);
  const uniqueStandardIds = [...new Set(standardPolicies.map((r) => r.standardId))];
  const standardResults = await Promise.all(
    uniqueStandardIds.map(async (standardId) => {
      const standard = await ctx.db.get(standardId);
      return { standardId, standard };
    }),
  );

  const standardMap = new Map(
    standardResults
      .filter(
        (
          r,
        ): r is {
          standardId: Id<"competency_standards">;
          standard: NonNullable<typeof r.standard>;
        } => r.standard !== null,
      )
      .map((r) => [r.standardId, r.standard]),
  );

  const policies = new Map<string, ObjectivePracticePolicy>();
  for (const record of standardPolicies) {
    const standard = standardMap.get(record.standardId);
    if (!standard || standard.code === IM1_TRANSLATION_NODE_ID) continue;
    policies.set(standard.code, {
      objectiveId: standard.code,
      priority: VALID_PRIORITIES.has(record.policy)
        ? (record.policy as ObjectivePracticePolicy["priority"])
        : "essential",
    });
  }

  const config = {
    newCardsPerDay: 5,
    maxReviewsPerDay: 20,
    prioritizeOverdue: true,
  };

  // One eligible Independent submission updates one card for this skill.
  const skillPolicies = policyRecords.filter(
    (row) => "masteryNodeId" in row && row.masteryNodeId === IM1_TRANSLATION_NODE_ID,
  );
  const priority = skillPolicies[0]?.policy;
  if (
    skillPolicies.length === 1 &&
    VALID_PRIORITIES.has(priority) &&
    priority !== "triaged" &&
    isTranslationPilotReady()
  ) {
    const matches = await ctx.db
      .query("srs_cards")
      .withIndex("by_student_and_objective", (q) =>
        q
          .eq("studentId", args.studentId as Id<"profiles">)
          .eq("objectiveId", IM1_TRANSLATION_NODE_ID),
      )
      .take(2);
    if (matches.length === 1) {
      const card = matches[0];
      if (!cards.some((row) => row._id === card._id)) cards.push(card);
      policies.set(IM1_TRANSLATION_NODE_ID, {
        objectiveId: IM1_TRANSLATION_NODE_ID,
        priority: priority as ObjectivePracticePolicy["priority"],
      });
    }
  }

  const now = args.asOfDate ?? new Date().toISOString();
  const cardStates = cards.map(mapDbCardToContract);

  const queueItems = buildDailyQueue(cardStates, policies, config, now);

  return resolveQueueItems(ctx, queueItems);
}

export async function getDailyPracticeQueueHandler(
  ctx: QueryCtx,
  args: { studentId: string; asOfDate?: string },
): Promise<ResolvedQueueItem[]> {
  return resolveDailyPracticeQueue(ctx, args);
}

export const getDailyPracticeQueue = internalQuery({
  args: {
    studentId: v.string(),
    asOfDate: v.optional(v.string()),
  },
  handler: getDailyPracticeQueueHandler,
});
