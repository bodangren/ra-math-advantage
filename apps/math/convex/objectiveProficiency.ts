import { courseOf } from "./lib/courses";
import { im3Policy, im3Variant, legacyIm3Key } from "./lib/im3_practice";
/**
 * Objective Proficiency Queries
 *
 * Aggregation pipeline from FSRS card states to objective proficiency views:
 *
 * 1. Fetch SRS cards for a student (filtered by objective/problem families if specified)
 * 2. Fetch review logs and activity submissions to derive per-review timing
 * 3. Fetch timing baselines for each problem family
 * 4. Build SrsCardState objects with stability, reps, lapses, and optional reviewDurationMs
 * 5. Call aggregateCardsToEvidence to compute per-family:
 *    - retentionStrength: minimum live FSRS retention across reviewed cards
 *    - practiceCoverage: proportion of cards with reps > 0
 *    - fluencyConfidence: high/medium/low based on timing vs baseline median
 * 6. Call computeObjectiveProficiency with policy-derived priority to produce the final result
 * 7. Wrap results in student/teacher views via buildStudentProficiencyView / buildTeacherProficiencyView
 *
 * Exported queries:
 * - getObjectiveProficiency(studentId, objectiveId?, now?): single objective result
 * - getStudentProficiencySummary(studentId, now?): array of StudentProficiencyView
 * - getTeacherClassProficiency(classId, now?): array of TeacherProficiencyView
 */

import { internalQuery, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { type Doc, Id } from "./_generated/dataModel";
import {
  aggregateCardsToEvidence,
  computeObjectiveProficiency,
  buildStudentProficiencyView,
  buildTeacherProficiencyView,
  type ProficiencyCardInput as ProficiencyCardState,
  type TimingBaselines,
  type ObjectivePriority,
  type StudentProficiencyView,
  type TeacherProficiencyView,
} from "@math-platform/srs-engine";
import {
  resolveCanonicalVariantKey,
  type PersistedVariantIdentity,
} from "../lib/srs/v3-runtime-contract";
import { confirmedReviewCards, firstTeacherConfirmations } from "./lib/teacher_confirmation";
import credit from "../curriculum/im3/skill-graph/im3-independent-practice-credit.json";

const independentLesson = /^math\.im3\.lesson\.(\d+\.\d+)\.example-([1-9]\d*)\.independent$/;
const otherCourseVariant = /^(?:math\.)?(?:im[12]|precalc|appc)[.:-]/i;
const VALID_PRIORITIES = new Set<string>(["essential", "supporting", "extension", "triaged"]);

type ReviewCard = PersistedVariantIdentity & { objectiveId: string };

// Old lesson cards can outlive a withdrawn or corrected assignment.
export function currentReviewVariant(card: ReviewCard) {
  try {
    const { variantKey } = resolveCanonicalVariantKey(card);
    // Another course's variant is not a verified transfer or a historical IM3 review.
    if (otherCourseVariant.test(variantKey)) return;
    const lesson = independentLesson.exec(variantKey);
    if (lesson) {
      const key = (lesson[1] + "-" + lesson[2]) as keyof typeof credit.assigned;
      if (credit.assigned[key] !== card.objectiveId) return;
    }
    return variantKey;
  } catch {
    // Missing or conflicting migration keys cannot identify a review.
    return;
  }
}

function withCanonicalVariants<T extends ReviewCard>(
  cards: readonly T[],
): Array<T & { variantKey: string }> {
  return cards.flatMap((card) => {
    const variantKey = currentReviewVariant(card);
    return variantKey ? [{ ...card, variantKey }] : [];
  });
}

function studentCards(ctx: QueryCtx, studentId: Id<"profiles">) {
  return ctx.db.query("srs_cards").withIndex("by_student", (q) => q.eq("studentId", studentId));
}

// A future due date schedules practice. It does not date the evidence.
function availableAt(card: Doc<"srs_cards">, asOf: number) {
  const last = card.lastReview === undefined ? card.createdAt : Date.parse(card.lastReview);
  return last >= 0 && last <= asOf;
}

// A new confirmation can make a review due. Only work after confirmation can earn credit.
export async function currentStudentReviewCards(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  asOf: number,
) {
  const cards = await studentCards(ctx, studentId).collect();
  return confirmedReviewCards(
    ctx,
    studentId,
    withCanonicalVariants(cards.filter((card) => availableAt(card, asOf))),
    asOf,
  );
}

async function proficiencyHistory(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  rawCards: Doc<"srs_cards">[],
  rawReviews: Doc<"srs_review_log">[],
  asOf: number,
) {
  const canonical = withCanonicalVariants(rawCards.filter((card) => availableAt(card, asOf)));
  const first = await firstTeacherConfirmations(ctx, studentId, canonical, asOf);
  const reviews = rawReviews.filter(
    (review) =>
      review.studentId === studentId &&
      Number.isSafeInteger(review.reviewedAt) &&
      review.reviewedAt >= 0 &&
      review.reviewedAt <= asOf,
  );
  // A card with only later or invalid reviews is not an old card without a log.
  const unavailable = new Set(rawReviews.map((review) => review.cardId));
  for (const review of reviews) unavailable.delete(review.cardId);
  const confirmedAt = new Map<Id<"srs_cards">, number>();
  const cards = canonical.filter((card) => {
    if (unavailable.has(card._id)) return false;
    const start = first.get(card.objectiveId);
    if (start === undefined) return true;
    confirmedAt.set(card._id, start);
    const last = card.lastReview ? Date.parse(card.lastReview) : card.createdAt;
    return start <= last;
  });
  const eligibleReviews = reviews.filter((review) => {
    const start = confirmedAt.get(review.cardId);
    return start === undefined || start <= review.reviewedAt;
  });
  return { cards, reviews: eligibleReviews };
}

async function studentProficiencyHistory(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  asOf: number,
  limit?: number,
) {
  const query = studentCards(ctx, studentId);
  const [cards, reviews] = await Promise.all([
    limit === undefined ? query.collect() : query.take(limit),
    ctx.db
      .query("srs_review_log")
      .withIndex("by_student", (q) => q.eq("studentId", studentId))
      .collect(),
  ]);
  return proficiencyHistory(ctx, studentId, cards, reviews, asOf);
}

/**
 * Validates and normalizes an objective priority string.
 * @param {string} value - The priority string to validate
 * @returns {ObjectivePriority} A valid ObjectivePriority value, defaulting to 'essential'
 */
function validatePriority(value: string): ObjectivePriority {
  return VALID_PRIORITIES.has(value) ? (value as ObjectivePriority) : "essential";
}

type PracticeVariantDoc = {
  _id: Id<"practice_variants">;
  variantKey: string;
  objectiveIds: string[];
  displayName: string;
  description: string;
  componentKey: string;
  difficulty: string;
  metadata?: unknown;
};

type CompetencyStandardDoc = {
  _id: Id<"competency_standards">;
  code: string;
  description: string;
  isActive: boolean;
};

type ObjectivePolicyDoc = {
  _id: Id<"objective_policies">;
  standardId: Id<"competency_standards">;
  policy: string;
  courseKey: string;
  priority: number;
};

type ActivitySubmissionDoc = {
  _id: Id<"activity_submissions">;
  userId: Id<"profiles">;
  activityId: Id<"activities">;
  submissionData: unknown;
  submittedAt: number;
};

type PreFetchedData = {
  familiesByObjective: Map<string, PracticeVariantDoc[]>;
  baselines: TimingBaselines;
  submissionsByStudent: Map<string, ActivitySubmissionDoc[]>;
  standardsByObjective: Map<string, CompetencyStandardDoc>;
  policiesByStandardId: Map<string, ObjectivePolicyDoc>;
};

/**
 * Fetches timing baselines for problem families from the database.
 * @param {QueryCtx} ctx - The query context
 * @param {Set<string>} familyIds - Set of problem family IDs to fetch baselines for
 * @returns {Promise<TimingBaselines>} Map of timing baselines keyed by problem family ID
 */
async function fetchTimingBaselines(
  ctx: QueryCtx,
  familyIds: Set<string>,
): Promise<TimingBaselines> {
  const familyIdArray = Array.from(familyIds);
  const allBaselines = await Promise.all(
    familyIdArray.map((pfId) =>
      ctx.db
        .query("timing_baselines")
        .withIndex("by_variant", (q) => q.eq("variantKey", pfId))
        .first(),
    ),
  );
  const baselines: TimingBaselines = {};
  familyIdArray.forEach((pfId, i) => {
    const baseline = allBaselines[i];
    if (baseline) {
      baselines[pfId] = {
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
  });
  return baselines;
}

/**
 * Fetches submission timings from activity submissions for review logs.
 * @param {QueryCtx} ctx - The query context
 * @param {Id<"profiles">} studentId - The student's profile ID
 * @param {Array<{ submissionId?: string; cardId: Id<"srs_cards"> }>} relevantReviews - Array of reviews to extract timings from
 * @returns {Promise<Map<string, number>>} Map of submission ID to active time in milliseconds
 */
async function fetchSubmissionTimings(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  relevantReviews: Array<{
    submissionId?: string;
    cardId: Id<"srs_cards">;
  }>,
): Promise<Map<string, number>> {
  const uniqueActivityIds = new Set<string>();
  for (const review of relevantReviews) {
    if (review.submissionId) {
      const lastDash = review.submissionId.lastIndexOf("-");
      if (lastDash > 0) {
        uniqueActivityIds.add(review.submissionId.slice(0, lastDash));
      }
    }
  }

  const activityIdArray = Array.from(uniqueActivityIds);
  const allSubmissions = await Promise.all(
    activityIdArray.map((activityId) =>
      ctx.db
        .query("activity_submissions")
        .withIndex("by_user_and_activity", (q) =>
          q.eq("userId", studentId).eq("activityId", activityId as Id<"activities">),
        )
        .collect(),
    ),
  );

  const submissionTimings = new Map<string, number>();
  allSubmissions.forEach((submissions, i) => {
    const activityId = activityIdArray[i];
    for (const sub of submissions) {
      const submissionData = sub.submissionData as
        | {
            attemptNumber?: number;
            timing?: { activeMs?: number };
          }
        | undefined;
      const attemptNumber = submissionData?.attemptNumber ?? 1;
      const sid = `${activityId}-${attemptNumber}`;
      const activeMs = submissionData?.timing?.activeMs;
      if (activeMs !== undefined) {
        submissionTimings.set(sid, activeMs);
      }
    }
  });
  return submissionTimings;
}

/**
 * Derives submission timings from pre-fetched student submissions.
 * @param {Id<"profiles">} studentId - The student's profile ID
 * @param {Array<{ submissionId?: string; cardId: Id<"srs_cards"> }>} relevantReviews - Array of reviews to extract timings from
 * @param {PreFetchedData} preFetched - Pre-fetched data including submissions
 * @returns {Map<string, number>} Map of submission ID to active time in milliseconds
 */
function deriveSubmissionTimingsFromPreFetched(
  studentId: Id<"profiles">,
  relevantReviews: Array<{
    submissionId?: string;
    cardId: Id<"srs_cards">;
  }>,
  preFetched: PreFetchedData,
): Map<string, number> {
  const submissions = preFetched.submissionsByStudent.get(studentId) ?? [];

  const uniqueActivityIds = new Set<string>();
  for (const review of relevantReviews) {
    if (review.submissionId) {
      const lastDash = review.submissionId.lastIndexOf("-");
      if (lastDash > 0) {
        uniqueActivityIds.add(review.submissionId.slice(0, lastDash));
      }
    }
  }

  const submissionTimings = new Map<string, number>();
  for (const activityId of uniqueActivityIds) {
    for (const sub of submissions) {
      if (String(sub.activityId) === activityId) {
        const submissionData = sub.submissionData as
          | { attemptNumber?: number; timing?: { activeMs?: number } }
          | undefined;
        const attemptNumber = submissionData?.attemptNumber ?? 1;
        const sid = `${activityId}-${attemptNumber}`;
        const activeMs = submissionData?.timing?.activeMs;
        if (activeMs !== undefined) {
          submissionTimings.set(sid, activeMs);
        }
      }
    }
  }
  return submissionTimings;
}

/**
 * Pre-fetches all data needed for teacher class proficiency computation.
 * @param {QueryCtx} ctx - The query context
 * @param {Id<"profiles">[]} studentIds - Array of student profile IDs
 * @param {Map<string, Array<{ objectiveId: string; variantKey: string }>>} allStudentCards - Map of student ID to their SRS cards
 * @returns {Promise<PreFetchedData>} Pre-fetched data bundle for proficiency computation
 */
async function preFetchTeacherClassData(
  ctx: QueryCtx,
  studentIds: Id<"profiles">[],
  allStudentCards: Map<string, Array<{ objectiveId: string; variantKey: string }>>,
): Promise<PreFetchedData> {
  const allObjectiveIds = new Set<string>();
  for (const cards of allStudentCards.values()) {
    for (const card of cards) {
      if (card.objectiveId) {
        allObjectiveIds.add(card.objectiveId);
      }
    }
  }
  const objectiveIdArray = Array.from(allObjectiveIds);

  const keys = new Set(
    [...allStudentCards.values()].flatMap((cards) => cards.map((c) => c.variantKey)),
  );
  // Batch the catalog reads. A card cannot disambiguate a key used in two courses.
  const [variants, allStandards, allPolicies] = await Promise.all([
    ctx.db.query("practice_variants").collect(),
    ctx.db.query("competency_standards").collect(),
    ctx.db.query("objective_policies").collect(),
  ]);
  const owners = new Map<string, number>();
  for (const { variantKey } of variants) {
    if (keys.has(variantKey)) owners.set(variantKey, (owners.get(variantKey) ?? 0) + 1);
  }
  const allFamilies = variants.filter(
    (family) => courseOf(family) === "im3" && owners.get(family.variantKey) === 1,
  );

  const standardsByCode = new Map<string, CompetencyStandardDoc>();
  for (const standard of allStandards) {
    standardsByCode.set(standard.code, standard);
  }

  const familiesByObjective = new Map<string, PracticeVariantDoc[]>();
  for (const family of allFamilies) {
    for (const objId of family.objectiveIds) {
      const existing = familiesByObjective.get(objId) ?? [];
      existing.push(family);
      familiesByObjective.set(objId, existing);
    }
  }

  const allFamilyIds = new Set<string>();
  for (const family of allFamilies) {
    allFamilyIds.add(family.variantKey);
  }
  const baselines = await fetchTimingBaselines(ctx, allFamilyIds);

  const studentIdSet = new Set(studentIds);
  const submissionsByStudent = new Map<string, ActivitySubmissionDoc[]>();
  const submissionsArrays = await Promise.all(
    studentIds.map((sid) =>
      ctx.db
        .query("activity_submissions")
        .withIndex("by_user", (q) => q.eq("userId", sid))
        .collect(),
    ),
  );
  for (const subs of submissionsArrays) {
    for (const sub of subs) {
      if (studentIdSet.has(sub.userId)) {
        const existing = submissionsByStudent.get(sub.userId) ?? [];
        existing.push(sub);
        submissionsByStudent.set(sub.userId, existing);
      }
    }
  }

  const standardsByObjective = new Map<string, CompetencyStandardDoc>();
  for (const objectiveId of objectiveIdArray) {
    const standard = standardsByCode.get(objectiveId);
    if (standard) {
      standardsByObjective.set(objectiveId, standard);
    }
  }

  const policiesByStandardId = new Map<string, ObjectivePolicyDoc>();
  for (const policy of allPolicies) {
    const id = String(policy.standardId);
    if (
      policy.courseKey === "im3" ||
      (policy.courseKey === legacyIm3Key && !policiesByStandardId.has(id))
    ) {
      policiesByStandardId.set(id, policy);
    }
  }

  return {
    familiesByObjective,
    baselines,
    submissionsByStudent,
    standardsByObjective,
    policiesByStandardId,
  };
}

// A fresh review has full scheduled retention even after an error.
// Use the score before timing adjustments to distinguish slow work from help.
function independentSuccess({ rating, evidence }: Doc<"srs_review_log">) {
  if ("action" in evidence || rating === "Again") return false;
  if (evidence.baseRating === "Again" || evidence.baseRating === "Hard") return false;
  if (
    evidence.reasons?.some((reason) => reason.startsWith("hints_") || reason.startsWith("reveal_"))
  )
    return false;
  return (
    rating === "Good" ||
    rating === "Easy" ||
    (rating === "Hard" && evidence.baseRating === "Good" && evidence.timingAdjusted)
  );
}

function reviewEvidence(
  cards: (ProficiencyCardState & { _id: Id<"srs_cards"> })[],
  reviews: Doc<"srs_review_log">[],
  submissionTimings: Map<string, number>,
  baselines: TimingBaselines,
) {
  const states: ProficiencyCardState[] = [];
  for (const card of cards) {
    const history = reviews.filter((review) => review.cardId === card._id);
    if (!history.length) {
      // Historical cards can predate logs. Fixed lesson scores always have a log.
      if (!independentLesson.test(card.variantKey)) states.push(card);
      continue;
    }
    const latest = history.reduce((time, review) => Math.max(time, review.reviewedAt), -Infinity);
    const last = history.filter((review) => review.reviewedAt === latest);
    // Conflicting results at the same time require another independent check.
    if (!Number.isFinite(latest) || !last.every(independentSuccess)) {
      states.push({ ...card, reps: 0 });
      continue;
    }
    for (const review of history.filter(independentSuccess)) {
      states.push({
        ...card,
        lastReviewMs: review.reviewedAt,
        reviewDurationMs: review.submissionId
          ? submissionTimings.get(review.submissionId)
          : undefined,
      });
    }
  }
  return aggregateCardsToEvidence(states, baselines);
}

// The objectiveIds index compares an entire array. Look up each of this
// student's variants once, then check membership in its list of objectives.
async function studentVariants(ctx: QueryCtx, cards: readonly { variantKey: string }[]) {
  const keys = new Set(cards.map((card) => card.variantKey));
  const variants = await Promise.all([...keys].map((key) => im3Variant(ctx, key)));
  return new Map(
    variants.flatMap((variant) =>
      variant ? [[variant.variantKey, variant.objectiveIds] as const] : [],
    ),
  );
}

/**
 * Retrieves a single objective's proficiency for a student.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: string; objectiveId?: string; now?: number }} args - Student, optional objective and cutoff time
 * @returns {Promise<object>} Objective proficiency result with evidence and retention metrics
 */
export async function getObjectiveProficiencyHandler(
  ctx: QueryCtx,
  args: { studentId: string; objectiveId?: string; now?: number },
) {
  const studentId = args.studentId as Id<"profiles">;
  const { cards, reviews } = await studentProficiencyHistory(
    ctx,
    studentId,
    args.now ?? Number.MAX_SAFE_INTEGER,
    500,
  );
  const objectiveId = args.objectiveId ?? "";
  const variants = await studentVariants(ctx, cards);
  const selected = cards.filter((card) =>
    objectiveId
      ? variants.get(card.variantKey)?.includes(objectiveId)
      : variants.has(card.variantKey),
  );
  return computeProficiencyForObjective(
    ctx,
    studentId,
    objectiveId,
    cardsAtTime(selected, args.now),
    reviews,
  );
}

/**
 * Retrieves a single objective's proficiency for a student.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: string; objectiveId?: string; now?: number }} args - Student, optional objective and cutoff time
 * @returns {Promise<object>} Objective proficiency result with evidence and retention metrics
 */
export const getObjectiveProficiency = internalQuery({
  args: {
    studentId: v.string(),
    objectiveId: v.optional(v.string()),
    now: v.optional(v.number()),
  },
  handler: getObjectiveProficiencyHandler,
});

/**
 * Computes proficiency for a single objective from SRS card data.
 * @param {QueryCtx} ctx - The query context
 * @param {Id<"profiles">} studentId - The student's profile ID
 * @param {string} objectiveId - The objective to compute proficiency for
 * @param {Array<{ _id: Id<"srs_cards">; studentId: Id<"profiles">; objectiveId: string; variantKey: string; stability: number; difficulty: number; state: "new" | "learning" | "review" | "relearning"; dueDate: string; elapsedDays: number; scheduledDays: number; reps: number; lapses: number; lastReview?: string; createdAt: number; updatedAt: number }>} allCards - Pre-fetched SRS cards for the student
 * @param {Array<{ _id: Id<"srs_review_log">; cardId: Id<"srs_cards">; studentId: Id<"profiles">; rating: string; submissionId?: string; reviewId?: string; evidence: unknown; stateBefore: unknown; stateAfter: unknown; reviewedAt: number }>} allReviews - Pre-fetched review logs for the student
 * @param {PreFetchedData | undefined} preFetched - Optional pre-fetched data bundle for batch queries
 * @returns {Promise<object>} Objective proficiency result with evidence and retention metrics
 */
async function computeProficiencyForObjective(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  objectiveId: string,
  allCards: Array<{
    _id: Id<"srs_cards">;
    studentId: Id<"profiles">;
    objectiveId: string;
    variantKey: string;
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
  }>,
  allReviews: Doc<"srs_review_log">[],
  preFetched?: PreFetchedData,
) {
  const familyIds = new Set(
    preFetched
      ? (preFetched.familiesByObjective.get(objectiveId) ?? []).map((f) => f.variantKey)
      : allCards.map((card) => card.variantKey),
  );
  // A variant can list several objectives. A review applies only to the one on its card.
  const filteredCards = objectiveId
    ? allCards.filter((card) => card.objectiveId === objectiveId && familyIds.has(card.variantKey))
    : allCards;
  const cardDocIds = new Set(filteredCards.map((c) => c._id));
  const relevantReviews = allReviews.filter((r) => cardDocIds.has(r.cardId));
  const submissionTimings = preFetched
    ? deriveSubmissionTimingsFromPreFetched(studentId, relevantReviews, preFetched)
    : await fetchSubmissionTimings(ctx, studentId, relevantReviews);
  const baselines = preFetched?.baselines ?? (await fetchTimingBaselines(ctx, familyIds));
  let priority: ObjectivePriority = "essential";
  const standard = preFetched
    ? preFetched.standardsByObjective.get(objectiveId)
    : objectiveId &&
      (await ctx.db
        .query("competency_standards")
        .withIndex("by_code", (q) => q.eq("code", objectiveId))
        .first());
  if (standard) {
    const policy = preFetched
      ? preFetched.policiesByStandardId.get(String(standard._id))
      : await im3Policy(ctx, standard._id);
    if (policy) priority = validatePriority(policy.policy);
  }

  const evidence = reviewEvidence(filteredCards, relevantReviews, submissionTimings, baselines);
  return computeObjectiveProficiency({
    objectiveId,
    priority,
    variantEvidences: evidence,
  });
}

// A past interval describes the spacing of two reviews. Retention uses the time since the last review.
function cardsAtTime(
  objectiveCards: Parameters<typeof computeProficiencyForObjective>[3],
  timestamp?: number,
) {
  if (timestamp === undefined) return objectiveCards;
  return objectiveCards.map((card) => {
    const lastReview = card.lastReview ? Date.parse(card.lastReview) : NaN;
    return {
      ...card,
      elapsedDays: Number.isFinite(lastReview)
        ? Math.max(0, (timestamp - lastReview) / 86_400_000)
        : card.elapsedDays,
    };
  });
}

async function proficiencyAtReviewAndNow(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  objectiveId: string,
  objectiveCards: Parameters<typeof computeProficiencyForObjective>[3],
  reviews: Doc<"srs_review_log">[],
  prefetched: PreFetchedData,
  now?: number,
) {
  const evaluate = (cards: typeof objectiveCards) =>
    computeProficiencyForObjective(ctx, studentId, objectiveId, cards, reviews, prefetched);
  if (now === undefined || !objectiveCards.length) {
    const assessed = await evaluate(objectiveCards);
    return { assessed, current: assessed };
  }
  const latestAssessment = Math.max(
    0,
    ...objectiveCards.map((card) => {
      const timestamp = card.lastReview ? Date.parse(card.lastReview) : NaN;
      return Number.isFinite(timestamp) ? Math.min(now, timestamp) : 0;
    }),
  );
  const assessed = await evaluate(cardsAtTime(objectiveCards, latestAssessment));
  const current =
    latestAssessment === now ? assessed : await evaluate(cardsAtTime(objectiveCards, now));
  return { assessed, current };
}

/**
 * Retrieves proficiency summary across all objectives for a student.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: string; now?: number }} args - Student and optional cutoff time
 * @returns {Promise<StudentProficiencyView[]>} Array of student proficiency views
 */
export async function getStudentProficiencySummaryHandler(
  ctx: QueryCtx,
  args: { studentId: string; now?: number },
): Promise<StudentProficiencyView[]> {
  const sid = args.studentId as Id<"profiles">;

  const { cards, reviews } = await studentProficiencyHistory(
    ctx,
    sid,
    args.now ?? Number.MAX_SAFE_INTEGER,
    500,
  );
  const variants = await studentVariants(ctx, cards);
  const objectiveIds = new Set(
    cards
      .filter((card) => variants.has(card.variantKey))
      .map((card) => card.objectiveId)
      .filter(Boolean),
  );
  return Promise.all(
    Array.from(objectiveIds, async (objectiveId) => {
      const selected = cards.filter((card) => variants.get(card.variantKey)?.includes(objectiveId));
      return buildStudentProficiencyView(
        await computeProficiencyForObjective(
          ctx,
          sid,
          objectiveId,
          cardsAtTime(selected, args.now),
          reviews,
        ),
      );
    }),
  );
}

/**
 * Retrieves proficiency summary across all objectives for a student.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: string; now?: number }} args - Student and optional cutoff time
 * @returns {Promise<StudentProficiencyView[]>} Array of student proficiency views
 */
export const getStudentProficiencySummary = internalQuery({
  args: { studentId: v.string(), now: v.optional(v.number()) },
  handler: getStudentProficiencySummaryHandler,
});

/**
 * Retrieves teacher-facing proficiency data for all students in a class.
 * @param {QueryCtx} ctx - The query context
 * @param {{ classId: string; now?: number }} args - Class and optional cutoff time
 * @returns {Promise<TeacherProficiencyView[]>} Array of teacher proficiency views with per-objective aggregates
 */
export async function getTeacherClassProficiencyHandler(
  ctx: QueryCtx,
  args: { classId: string; studentIds?: Id<"profiles">[]; now?: number },
): Promise<TeacherProficiencyView[]> {
  const classroom = await ctx.db.get(args.classId as Id<"classes">);
  if (!classroom || courseOf(classroom) !== "im3") return [];
  const studentIds = args.studentIds ?? [
    ...new Set(
      (
        await ctx.db
          .query("class_enrollments")
          .withIndex("by_class", (q) => q.eq("classId", args.classId as Id<"classes">))
          .collect()
      )
        .filter((e) => e.status === "active")
        .map((e) => e.studentId),
    ),
  ];

  if (studentIds.length === 0) {
    return [];
  }

  type SrsCard = {
    _id: Id<"srs_cards">;
    studentId: Id<"profiles">;
    objectiveId: string;
    variantKey: string;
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
  };

  const allStudentCards = new Map<string, SrsCard[]>();
  const allStudentReviews = new Map<string, Doc<"srs_review_log">[]>();

  const histories = await Promise.all(
    studentIds.map((sid) =>
      studentProficiencyHistory(ctx, sid, args.now ?? Number.MAX_SAFE_INTEGER),
    ),
  );
  for (const { cards, reviews } of histories) {
    for (const card of cards) {
      const existing = allStudentCards.get(card.studentId) ?? [];
      existing.push(card);
      allStudentCards.set(card.studentId, existing);
    }
    for (const review of reviews) {
      const existing = allStudentReviews.get(review.studentId) ?? [];
      existing.push(review);
      allStudentReviews.set(review.studentId, existing);
    }
  }

  const allObjectiveIds = new Set<string>();
  for (const cards of allStudentCards.values()) {
    for (const card of cards) {
      if (card.objectiveId) {
        allObjectiveIds.add(card.objectiveId);
      }
    }
  }

  if (!allObjectiveIds.size) return [];
  const timedStudents = studentIds.filter((id) =>
    allStudentReviews.get(id)?.some((review) => review.submissionId?.includes("-")),
  );
  const preFetched = await preFetchTeacherClassData(ctx, timedStudents, allStudentCards);

  const teacherViews: TeacherProficiencyView[] = [];

  for (const objectiveId of allObjectiveIds) {
    if (!preFetched.familiesByObjective.has(objectiveId)) continue;
    const studentProficiencies = await Promise.all(
      studentIds.map(async (studentId) => {
        const cards = (allStudentCards.get(studentId) ?? []).filter(
          (card) => card.objectiveId === objectiveId,
        );
        const reviews = allStudentReviews.get(studentId) ?? [];
        const { assessed, current } = await proficiencyAtReviewAndNow(
          ctx,
          studentId,
          objectiveId,
          cards,
          reviews,
          preFetched,
          args.now,
        );
        return { studentId, result: assessed, retention: current.retentionStrength };
      }),
    );

    const proficientCount = studentProficiencies.filter((sp) => sp.result.isProficient).length;
    const measured = studentProficiencies.filter(
      (sp) => sp.result.isProficient || sp.result.evidenceConfidence !== "none",
    );
    const avgRetention = measured.length
      ? measured.reduce((sum, sp) => sum + sp.retention, 0) / measured.length
      : 0;

    const strugglingStudents = studentProficiencies
      .filter((sp) => !sp.result.isProficient && sp.result.evidenceConfidence !== "none")
      .map((sp) => sp.studentId);

    const firstStudentResult = studentProficiencies[0]?.result;
    if (!firstStudentResult) continue;

    let standardCode = objectiveId;
    let standardDescription = "";
    const standardInfo = preFetched.standardsByObjective.get(objectiveId);
    if (standardInfo) {
      standardCode = standardInfo.code;
      standardDescription = standardInfo.description;
    }

    const teacherResult = buildTeacherProficiencyView(
      firstStudentResult,
      standardCode,
      standardDescription,
      proficientCount,
      avgRetention,
      strugglingStudents,
    );

    teacherViews.push(teacherResult);
  }

  return teacherViews;
}

/**
 * Retrieves teacher-facing proficiency data for all students in a class.
 * @param {QueryCtx} ctx - The query context
 * @param {{ classId: string; now?: number }} args - Class and optional cutoff time
 * @returns {Promise<TeacherProficiencyView[]>} Array of teacher proficiency views with per-objective aggregates
 */
export const getTeacherClassProficiency = internalQuery({
  args: { classId: v.string(), now: v.optional(v.number()) },
  handler: getTeacherClassProficiencyHandler,
});

/** Use the objective policy for both current retention and the latest assessment. */
export async function getKnowledgeProficiencyInputs(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  cards: Doc<"srs_cards">[],
  reviews: Parameters<typeof computeProficiencyForObjective>[4],
  now: number,
) {
  const { cards: canonicalCards, reviews: history } = await proficiencyHistory(
    ctx,
    studentId,
    cards,
    reviews,
    now,
  );
  const prefetched = await preFetchTeacherClassData(
    ctx,
    [studentId],
    new Map([[studentId, canonicalCards]]),
  );
  // A teacher reset still affects proficiency. It is not a new scored observation.
  const scoredAt = new Map<Id<"srs_cards">, number>();
  for (const { cardId, reviewedAt, evidence } of history) {
    if (!("action" in evidence) && reviewedAt > (scoredAt.get(cardId) ?? -1))
      scoredAt.set(cardId, reviewedAt);
  }
  const objectiveIds = [...new Set(canonicalCards.map((card) => card.objectiveId))];
  const results = await Promise.all(
    objectiveIds.map(async (objectiveId) => {
      const objectiveCards = canonicalCards.filter((card) => card.objectiveId === objectiveId);
      const { assessed, current } = await proficiencyAtReviewAndNow(
        ctx,
        studentId,
        objectiveId,
        objectiveCards,
        history,
        prefetched,
        now,
      );
      // A missed attempt earns no coverage. Keep its score distinct from an unused card.
      let observedAt: number | undefined;
      for (const card of objectiveCards) {
        const time = scoredAt.get(card._id);
        if (time === undefined || (observedAt !== undefined && time <= observedAt)) continue;
        if (assessed.problemFamilyDetails.some((item) => item.variantKey === card.variantKey))
          observedAt = time;
      }
      const observation =
        observedAt === undefined
          ? { hasScoredReview: false }
          : { hasScoredReview: true, observedAt };
      return {
        assessed: { ...assessed, ...observation },
        current: { ...current, ...observation, isProficient: assessed.isProficient },
      };
    }),
  );
  return {
    cards: canonicalCards,
    assessed: results.map((result) => result.assessed),
    current: results.map((result) => result.current),
  };
}
