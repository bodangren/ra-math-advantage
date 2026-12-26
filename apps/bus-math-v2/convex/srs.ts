import {
  assignedStudent,
  getAuthorizedTeacher,
  listAssignedStudents,
  type AssignedStudent,
} from "./roster";
import { internalMutation, internalQuery, query, type QueryCtx } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import type { Id } from "./_generated/dataModel";
import {
  computeClassHealth,
  computeFamilyPerformance,
  computeStrugglingStudents,
  formatFamilyDisplayName,
} from "../lib/srs/teacher-analytics";
import { srsCardStateValidator, srsRatingValidator } from "./srs_validators";
import { DAILY_PRACTICE_TOPICS } from "../lib/srs/contract";
import { createCard, reviewCard } from "@math-platform/srs-engine";
import {
  isBm2PilotPublished,
  BM2_PILOT_PROBLEM_FAMILY_ID,
} from "../lib/learning-evidence/bm2-pilot";
import { normalBalanceFamily } from "../lib/practice/engine/families/normal-balance";
import { classificationFamily } from "../lib/practice/engine/families/classification";

// COPIED from packages/srs-engine/src/srs/transition-validator.ts — DO NOT EDIT WITHOUT SYNCING
const VALID_STATE_TRANSITIONS: Record<string, string[]> = {
  new: ["learning", "review"],
  learning: ["learning", "review"],
  review: ["learning", "review"],
  relearning: ["learning", "review"],
};

/**
 * Validates that an SRS state transition is allowed, ensuring reps increments
 * by exactly 1, lapses does not decrease, and the target state is permitted.
 *
 * @param stateBefore - The card state before the transition.
 * @param stateAfter - The card state after the transition.
 * @throws {Error} If the transition violates any SRS invariants.
 */
function validateSrsTransition(
  stateBefore: {
    stability: number;
    difficulty: number;
    state: "new" | "learning" | "review" | "relearning";
    reps: number;
    lapses: number;
  },
  stateAfter: {
    stability: number;
    difficulty: number;
    state: "new" | "learning" | "review" | "relearning";
    reps: number;
    lapses: number;
  },
): void {
  if (stateAfter.reps !== stateBefore.reps + 1) {
    throw new Error(
      `reps must increase by exactly 1 (before: ${stateBefore.reps}, after: ${stateAfter.reps})`,
    );
  }
  if (stateAfter.lapses < stateBefore.lapses) {
    throw new Error(
      `lapses cannot decrease (before: ${stateBefore.lapses}, after: ${stateAfter.lapses})`,
    );
  }
  const allowedNextStates = VALID_STATE_TRANSITIONS[stateBefore.state];
  if (!allowedNextStates?.includes(stateAfter.state)) {
    throw new Error(`invalid state transition: ${stateBefore.state} → ${stateAfter.state}`);
  }
}

/**
 * Verifies that the authenticated identity matches the given student profile,
 * throwing if the email-to-username lookup does not resolve to the expected ID.
 *
 * @param ctx - Database context used to query the profiles table.
 * @param identity - The authenticated user identity containing an email.
 * @param studentId - The expected profile ID for the student.
 * @throws {ConvexError} If the identity does not match the student.
 */
async function verifyStudentIdentity(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ctx: { db: { query: (table: "profiles") => any } },
  identity: { email?: string | null },
  studentId: Id<"profiles">,
): Promise<void> {
  const profile = await ctx.db
    .query("profiles")
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .withIndex("by_username", (q: any) => q.eq("username", identity.email!))
    .unique();
  if (!profile || profile._id !== studentId) {
    throw new ConvexError("Unauthorized: studentId does not match authenticated user");
  }
}

export const upsertSrsCard = internalMutation({
  args: {
    studentId: v.id("profiles"),
    objectiveId: v.string(),
    problemFamilyId: v.string(),
    card: srsCardStateValidator,
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError("Unauthenticated");

    await verifyStudentIdentity(ctx, identity, args.studentId);

    const existing = await ctx.db
      .query("srs_cards")
      .withIndex("by_student_family", (q) =>
        q.eq("studentId", args.studentId).eq("problemFamilyId", args.problemFamilyId),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        cardId: args.card.cardId,
        objectiveId: args.card.objectiveId,
        problemFamilyId: args.card.problemFamilyId,
        stability: args.card.stability,
        difficulty: args.card.difficulty,
        state: args.card.state,
        dueDate: args.card.dueDate,
        elapsedDays: args.card.elapsedDays,
        scheduledDays: args.card.scheduledDays,
        reps: args.card.reps,
        lapses: args.card.lapses,
        lastReview: args.card.lastReview,
        updatedAt: args.card.updatedAt,
      });
      return existing._id;
    } else {
      return await ctx.db.insert("srs_cards", {
        cardId: args.card.cardId,
        studentId: args.studentId,
        objectiveId: args.card.objectiveId,
        problemFamilyId: args.card.problemFamilyId,
        stability: args.card.stability,
        difficulty: args.card.difficulty,
        state: args.card.state,
        dueDate: args.card.dueDate,
        elapsedDays: args.card.elapsedDays,
        scheduledDays: args.card.scheduledDays,
        reps: args.card.reps,
        lapses: args.card.lapses,
        lastReview: args.card.lastReview,
        createdAt: args.card.createdAt,
        updatedAt: args.card.updatedAt,
      });
    }
  },
});

export const recordSrsReview = internalMutation({
  args: {
    studentId: v.id("profiles"),
    problemFamilyId: v.string(),
    rating: srsRatingValidator,
    scheduledAt: v.number(),
    reviewedAt: v.number(),
    elapsedDays: v.number(),
    scheduledDays: v.number(),
    reviewDurationMs: v.optional(v.number()),
    timingConfidence: v.optional(v.string()),
    card: srsCardStateValidator,
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError("Unauthenticated");

    await verifyStudentIdentity(ctx, identity, args.studentId);

    const existing = await ctx.db
      .query("srs_cards")
      .withIndex("by_student_family", (q) =>
        q.eq("studentId", args.studentId).eq("problemFamilyId", args.problemFamilyId),
      )
      .unique();

    const stateBefore = existing
      ? {
          stability: existing.stability,
          difficulty: existing.difficulty,
          state: existing.state,
          reps: existing.reps,
          lapses: existing.lapses,
        }
      : {
          stability: 0,
          difficulty: 0,
          state: "new" as const,
          reps: 0,
          lapses: 0,
        };

    const stateAfter = {
      stability: args.card.stability,
      difficulty: args.card.difficulty,
      state: args.card.state,
      reps: args.card.reps,
      lapses: args.card.lapses,
    };

    validateSrsTransition(stateBefore, stateAfter);

    await ctx.db.insert("srs_review_log", {
      studentId: args.studentId,
      problemFamilyId: args.problemFamilyId,
      rating: args.rating,
      scheduledAt: args.scheduledAt,
      reviewedAt: args.reviewedAt,
      elapsedDays: args.elapsedDays,
      scheduledDays: args.scheduledDays,
      reviewDurationMs: args.reviewDurationMs,
      timingConfidence: args.timingConfidence,
      stateBefore,
      stateAfter,
    });

    if (existing) {
      await ctx.db.patch(existing._id, {
        cardId: args.card.cardId,
        objectiveId: args.card.objectiveId,
        problemFamilyId: args.card.problemFamilyId,
        stability: args.card.stability,
        difficulty: args.card.difficulty,
        state: args.card.state,
        dueDate: args.card.dueDate,
        elapsedDays: args.card.elapsedDays,
        scheduledDays: args.card.scheduledDays,
        reps: args.card.reps,
        lapses: args.card.lapses,
        lastReview: args.card.lastReview,
        updatedAt: args.card.updatedAt,
      });
    } else {
      await ctx.db.insert("srs_cards", {
        cardId: args.card.cardId,
        studentId: args.studentId,
        objectiveId: args.card.objectiveId,
        problemFamilyId: args.card.problemFamilyId,
        stability: args.card.stability,
        difficulty: args.card.difficulty,
        state: args.card.state,
        dueDate: args.card.dueDate,
        elapsedDays: args.card.elapsedDays,
        scheduledDays: args.card.scheduledDays,
        reps: args.card.reps,
        lapses: args.card.lapses,
        lastReview: args.card.lastReview,
        createdAt: args.card.createdAt,
        updatedAt: args.card.updatedAt,
      });
    }
  },
});

export const getDueCards = internalQuery({
  args: { studentId: v.id("profiles"), now: v.string() },
  handler: async (ctx, args) => {
    const cards = [];
    let pilotPublished: boolean | undefined;
    for await (const { cardId, problemFamilyId, reps } of ctx.db
      .query("srs_cards")
      .withIndex("by_student_due", (q) =>
        q.eq("studentId", args.studentId).lte("dueDate", args.now),
      )) {
      const available =
        DAILY_PRACTICE_TOPICS.some((topic) => topic.problemFamilyId === problemFamilyId) ||
        (problemFamilyId === BM2_PILOT_PROBLEM_FAMILY_ID &&
          (pilotPublished ??= isBm2PilotPublished()));
      cards.push({ cardId, problemFamilyId, reps, available });
    }
    return cards;
  },
});

export const getStudentSrsSummary = query({
  args: {
    studentId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError("Unauthenticated");

    await verifyStudentIdentity(ctx, identity, args.studentId);

    const now = new Date().toISOString();
    let totalCards = 0;
    let dueCount = 0;
    const byFamily: Record<string, { total: number; due: number }> = {};

    for await (const card of ctx.db
      .query("srs_cards")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))) {
      totalCards++;
      if (card.dueDate <= now) dueCount++;
      const family = card.problemFamilyId;
      if (!byFamily[family]) byFamily[family] = { total: 0, due: 0 };
      byFamily[family].total++;
      if (card.dueDate <= now) byFamily[family].due++;
    }

    return { totalCards, dueCount, byFamily };
  },
});

export const getSrsCard = query({
  args: {
    studentId: v.id("profiles"),
    problemFamilyId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError("Unauthenticated");

    await verifyStudentIdentity(ctx, identity, args.studentId);

    return await ctx.db
      .query("srs_cards")
      .withIndex("by_student_family", (q) =>
        q.eq("studentId", args.studentId).eq("problemFamilyId", args.problemFamilyId),
      )
      .unique();
  },
});

async function classRoster(
  ctx: QueryCtx,
  args: { userId: Id<"profiles">; classId: Id<"classes"> },
) {
  const teacher = await getAuthorizedTeacher(ctx, args.userId);
  const cls = await ctx.db.get(args.classId);
  if (!teacher || !cls || cls.archived || cls.teacherId !== teacher._id)
    throw new ConvexError("Unauthorized");
  return listAssignedStudents(ctx, teacher, cls);
}

async function currentCards(ctx: QueryCtx, student: AssignedStudent) {
  const cards = await ctx.db
    .query("srs_cards")
    .withIndex("by_student", (q) => q.eq("studentId", student._id))
    .collect();
  return cards.filter(
    (card) => Date.parse(card.lastReview ?? card.createdAt) >= student.enrolledAt,
  );
}

function currentReviews(ctx: QueryCtx, student: AssignedStudent) {
  return ctx.db
    .query("srs_review_log")
    .withIndex("by_student_date", (q) =>
      q.eq("studentId", student._id).gte("reviewedAt", student.enrolledAt),
    )
    .collect();
}

export const getClassSrsHealth = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    now: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const students = await classRoster(ctx, args);
    const cards = (await Promise.all(students.map((student) => currentCards(ctx, student)))).flat();

    const now = args.now ?? Date.now();
    const d = new Date(now);
    const startOfDay = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0);
    const endOfDay = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999);

    const health = computeClassHealth(students, cards, now, startOfDay, endOfDay);

    return {
      ...health,
      classId: args.classId,
    };
  },
});

export const getWeakFamilies = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
  },
  handler: async (ctx, args) => {
    const students = await classRoster(ctx, args);
    const reviews = (
      await Promise.all(students.map((student) => currentReviews(ctx, student)))
    ).flat();

    const performance = computeFamilyPerformance(reviews);

    return performance.map((p) => ({
      ...p,
      displayName: formatFamilyDisplayName(p.problemFamilyId),
    }));
  },
});

export const getStrugglingStudents = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    now: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const students = await classRoster(ctx, args);
    const cards = (await Promise.all(students.map((student) => currentCards(ctx, student)))).flat();
    const reviews = (
      await Promise.all(students.map((student) => currentReviews(ctx, student)))
    ).flat();

    const now = args.now ?? Date.now();
    const metrics = computeStrugglingStudents(students, cards, reviews, now);

    return {
      classId: args.classId,
      students: metrics,
    };
  },
});

const dailyTopic = v.union(v.literal("normal-balance"), v.literal("classification"));

function newDailyCard(studentId: Id<"profiles">, topic: string) {
  const { variantKey, ...card } = createCard({ studentId, objectiveId: topic, variantKey: topic });
  return { ...card, studentId, problemFamilyId: variantKey };
}

/** Start practice for students who have no schedule for the selected topic. */
export const assignDailyPractice = internalMutation({
  args: { userId: v.id("profiles"), classId: v.id("classes"), problemFamilyId: dailyTopic },
  handler: async (ctx, args) => {
    const students = await classRoster(ctx, args);
    let affectedCount = 0;
    for (const { _id: studentId } of students) {
      const existing = await ctx.db
        .query("srs_cards")
        .withIndex("by_student_family", (q) =>
          q.eq("studentId", studentId).eq("problemFamilyId", args.problemFamilyId),
        )
        .first();
      if (existing) continue;
      await ctx.db.insert("srs_cards", newDailyCard(studentId, args.problemFamilyId));
      affectedCount++;
    }
    return { success: true, affectedCount };
  },
});

export const resetStudentCard = internalMutation({
  args: {
    userId: v.id("profiles"),
    studentId: v.id("profiles"),
    problemFamilyId: dailyTopic,
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    const student = teacher && (await assignedStudent(ctx, teacher, args.studentId));
    if (!student) throw new ConvexError("Unauthorized");
    const classId = student.classId;

    const existing = await ctx.db
      .query("srs_cards")
      .withIndex("by_student_family", (q) =>
        q.eq("studentId", args.studentId).eq("problemFamilyId", args.problemFamilyId),
      )
      .unique();

    const fresh = newDailyCard(args.studentId, args.problemFamilyId);
    if (existing) {
      await ctx.db.patch(existing._id, {
        ...fresh,
        createdAt: existing.createdAt,
        lastSubmissionKey: undefined,
      });
    } else {
      await ctx.db.insert("srs_cards", fresh);
    }

    await ctx.db.insert("srs_interventions", {
      teacherId: args.userId,
      studentId: args.studentId,
      classId,
      problemFamilyId: args.problemFamilyId,
      interventionType: "reset_card",
      createdAt: Date.now(),
    });

    return { success: true };
  },
});

export const bumpFamilyPriority = internalMutation({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    problemFamilyId: dailyTopic,
  },
  handler: async (ctx, args) => {
    const students = await classRoster(ctx, args);
    const now = new Date().toISOString();
    let affectedCount = 0;

    for (const { _id: studentId } of students) {
      const card = await ctx.db
        .query("srs_cards")
        .withIndex("by_student_family", (q) =>
          q.eq("studentId", studentId).eq("problemFamilyId", args.problemFamilyId),
        )
        .unique();

      if (card) {
        await ctx.db.patch(card._id, { dueDate: now, updatedAt: now });
        affectedCount++;
      }
    }

    await ctx.db.insert("srs_interventions", {
      teacherId: args.userId,
      classId: args.classId,
      problemFamilyId: args.problemFamilyId,
      interventionType: "bump_priority",
      createdAt: Date.now(),
    });

    return { success: true, affectedCount };
  },
});

export const getTeacherClasses = internalQuery({
  args: {
    userId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    if (!(await getAuthorizedTeacher(ctx, args.userId))) return [];

    const classes = await ctx.db
      .query("classes")
      .withIndex("by_teacher", (q) => q.eq("teacherId", args.userId))
      .collect();

    return classes
      .filter((c) => !c.archived)
      .map((cls) => ({
        id: cls._id,
        name: cls.name,
        description: cls.description ?? null,
        academicYear: cls.academicYear ?? null,
      }));
  },
});
/** Grade a supported daily card and commit its next schedule in one transaction. */
export const submitDailyReview = internalMutation({
  args: {
    studentId: v.id("profiles"),
    cardId: v.string(),
    activityId: v.string(),
    answers: v.record(v.string(), v.string()),
    idempotencyKey: v.string(),
  },
  returns: v.object({ success: v.boolean() }),
  handler: async (ctx, args) => {
    const cards = await ctx.db
      .query("srs_cards")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .collect();
    const card = cards.find((candidate) => candidate.cardId === args.cardId);
    if (!card) throw new Error("card_unavailable");
    if (card.lastSubmissionKey === args.idempotencyKey) return { success: true };
    const now = new Date().toISOString();
    if (card.dueDate > now) throw new Error("review_not_due");
    const seed = card.reps + 1;
    const { answers } = args;
    const isNormal = card.problemFamilyId === "normal-balance";
    if (!isNormal && card.problemFamilyId !== "classification")
      throw new Error("unsupported_family");
    const definition = isNormal
      ? normalBalanceFamily.generate(seed, {})
      : classificationFamily.generate(seed, {});
    if (definition.activityId !== args.activityId) throw new Error("stale_problem");
    const options =
      "categories" in definition
        ? definition.categories.map((category) => category.id)
        : ["debit", "credit"];
    if (
      Object.keys(answers).length !== definition.parts.length ||
      definition.parts.some(
        (part) => !Object.hasOwn(answers, part.id) || !options.includes(answers[part.id]),
      )
    )
      throw new Error("invalid_answer");
    const grade =
      "categories" in definition
        ? classificationFamily.grade(definition, answers)
        : normalBalanceFamily.grade(definition, answers as Record<string, "debit" | "credit">);
    const rating = grade.score === grade.maxScore ? "Good" : "Again";
    const scheduledAt = Date.parse(card.dueDate);
    const updated = reviewCard({ ...card, variantKey: card.problemFamilyId }, rating, now);
    await ctx.db.patch(card._id, {
      stability: updated.stability,
      difficulty: updated.difficulty,
      state: updated.state,
      dueDate: updated.dueDate,
      elapsedDays: updated.elapsedDays,
      scheduledDays: updated.scheduledDays,
      reps: updated.reps,
      lapses: updated.lapses,
      lastReview: updated.lastReview,
      updatedAt: updated.updatedAt,
      lastSubmissionKey: args.idempotencyKey,
    });
    await ctx.db.insert("srs_review_log", {
      studentId: args.studentId,
      problemFamilyId: card.problemFamilyId,
      rating,
      scheduledAt,
      reviewedAt: Date.now(),
      elapsedDays: updated.elapsedDays,
      scheduledDays: updated.scheduledDays,
    });
    return { success: true };
  },
});
