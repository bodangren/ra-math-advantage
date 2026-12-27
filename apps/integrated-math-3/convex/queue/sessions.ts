import {
  internalMutation,
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from "../_generated/server";
import { v } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import { resolveDailyPracticeQueue, type ResolvedQueueItem } from "./queue";
import type { SrsSession, SrsSessionConfig } from "@math-platform/srs-engine";

/**
 * Maps a database SRS session to the public contract format.
 * @param {{ _id: Id<"srs_sessions">; studentId: Id<"profiles">; startedAt: number; completedAt?: number; plannedCards: number; completedCards: number; config: SrsSessionConfig }} session - The raw database session object
 * @returns {SrsSession} The session in contract format with ISO date strings
 */
function mapDbSessionToContract(session: {
  _id: Id<"srs_sessions">;
  studentId: Id<"profiles">;
  startedAt: number;
  completedAt?: number;
  plannedCards: number;
  completedCards: number;
  config: SrsSessionConfig;
}): SrsSession {
  return {
    sessionId: session._id,
    studentId: session.studentId,
    startedAt: new Date(session.startedAt).toISOString(),
    completedAt: session.completedAt ? new Date(session.completedAt).toISOString() : null,
    plannedCards: session.plannedCards,
    completedCards: session.completedCards,
    config: session.config,
  };
}

/**
 * Checks if two timestamps represent the same calendar day in UTC.
 * @param {number} a - First timestamp in milliseconds
 * @param {number} b - Second timestamp in milliseconds
 * @returns {boolean} True if both timestamps are on the same UTC day
 */
function isSameDay(a: number, b: number): boolean {
  const d1 = new Date(a);
  const d2 = new Date(b);
  return (
    d1.getUTCFullYear() === d2.getUTCFullYear() &&
    d1.getUTCMonth() === d2.getUTCMonth() &&
    d1.getUTCDate() === d2.getUTCDate()
  );
}

// A late finish or the next visit must not move prior practice to a new day.
async function closeDailySession(ctx: MutationCtx, active: Doc<"srs_sessions">, now: number) {
  const reviews = ctx.db
    .query("srs_review_log")
    .withIndex("by_student_and_reviewed_at", (q) =>
      q
        .eq("studentId", active.studentId)
        .gte("reviewedAt", active.startedAt)
        .lte("reviewedAt", now),
    );
  let completedCards = 0;
  let lastReview: number | undefined;
  for await (const review of reviews) {
    if ("action" in review.evidence && review.evidence.action === "teacher_reset") continue;
    completedCards++;
    lastReview = review.reviewedAt;
  }
  await ctx.db.patch(active._id, { completedAt: lastReview ?? now, completedCards });
}

/**
 * Starts or resumes a daily SRS session for a student.
 * @param {MutationCtx} ctx - The mutation context
 * @param {{ studentId: string; asOfDate?: string }} args - The student ID and optional date
 * @returns {Promise<{ session: SrsSession; queue: ResolvedQueueItem[] }>} The session and resolved practice queue
 * @throws {Error} Thrown when the operation fails.
 */
export async function startDailySessionHandler(
  ctx: MutationCtx,
  args: { studentId: string; asOfDate?: string },
): Promise<{ session: SrsSession; queue: ResolvedQueueItem[] }> {
  const active = await ctx.db
    .query("srs_sessions")
    .withIndex("by_student_and_status", (q) => q.eq("studentId", args.studentId as Id<"profiles">))
    // Explicit filter avoids relying on undefined sort order in the index.
    // Sessions per student are bounded (~1/day), so filter cost is negligible.
    .filter((q) => q.eq(q.field("completedAt"), undefined))
    .first();

  const now = args.asOfDate ? new Date(args.asOfDate).getTime() : Date.now();

  if (active && isSameDay(active.startedAt, now)) {
    const queue = await resolveDailyPracticeQueue(ctx, {
      studentId: args.studentId,
      asOfDate: args.asOfDate,
    });
    return { session: mapDbSessionToContract(active), queue };
  }

  // Close any stale active session from a prior day
  if (active) {
    await closeDailySession(ctx, active, now);
  }

  const queue = await resolveDailyPracticeQueue(ctx, {
    studentId: args.studentId,
    asOfDate: args.asOfDate,
  });

  const sessionId = await ctx.db.insert("srs_sessions", {
    studentId: args.studentId as Id<"profiles">,
    startedAt: now,
    completedAt: undefined,
    plannedCards: queue.length,
    completedCards: 0,
    config: {
      newCardsPerDay: 5,
      maxReviewsPerDay: 20,
      prioritizeOverdue: true,
    },
  });

  const session = await ctx.db.get(sessionId);
  if (!session) {
    throw new Error(`Failed to create session for student ${args.studentId}`);
  }

  return { session: mapDbSessionToContract(session), queue };
}

/**
 * Starts or resumes a daily SRS session for a student.
 * @param {MutationCtx} ctx - The mutation context
 * @param {{ studentId: string; asOfDate?: string }} args - The student ID and optional date
 * @returns {Promise<{ session: SrsSession; queue: ResolvedQueueItem[] }>} The session and resolved practice queue
 */
export const startDailySession = internalMutation({
  args: {
    studentId: v.string(),
    asOfDate: v.optional(v.string()),
  },
  handler: startDailySessionHandler,
});

/**
 * Retrieves the active daily session for a student, if one exists.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: string; asOfDate?: string }} args - The student ID and optional date
 * @returns {Promise<{ session: SrsSession; queue: ResolvedQueueItem[] } | null>} The active session and queue, or null if no active session
 */
export async function getActiveSessionHandler(
  ctx: QueryCtx,
  args: { studentId: string; asOfDate?: string },
): Promise<{ session: SrsSession; queue: ResolvedQueueItem[] } | null> {
  const active = await ctx.db
    .query("srs_sessions")
    .withIndex("by_student_and_status", (q) => q.eq("studentId", args.studentId as Id<"profiles">))
    // Explicit filter avoids relying on undefined sort order in the index.
    // Sessions per student are bounded (~1/day), so filter cost is negligible.
    .filter((q) => q.eq(q.field("completedAt"), undefined))
    .first();

  if (!active) {
    return null;
  }

  const now = args.asOfDate ? new Date(args.asOfDate).getTime() : Date.now();
  if (!isSameDay(active.startedAt, now)) {
    return null;
  }

  const queue = await resolveDailyPracticeQueue(ctx, {
    studentId: args.studentId,
    asOfDate: args.asOfDate,
  });
  return { session: mapDbSessionToContract(active), queue };
}

/**
 * Retrieves the active daily session for a student, if one exists.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: string; asOfDate?: string }} args - The student ID and optional date
 * @returns {Promise<{ session: SrsSession; queue: ResolvedQueueItem[] } | null>} The active session and queue, or null if no active session
 */
export const getActiveSession = internalQuery({
  args: {
    studentId: v.string(),
    asOfDate: v.optional(v.string()),
  },
  handler: getActiveSessionHandler,
});

/**
 * Completes a daily SRS session for a student.
 * @param {MutationCtx} ctx - The mutation context
 * @param {{ studentId: string; sessionId: string }} args - The student ID and session ID
 * @returns {Promise<string>} The completed session ID
 * @throws Error if no active session is found
 */
export async function completeDailySessionHandler(
  ctx: MutationCtx,
  args: { studentId: string; sessionId: string },
): Promise<string> {
  const active = await ctx.db.get(args.sessionId as Id<"srs_sessions">);

  if (!active || active.studentId !== args.studentId) {
    throw new Error(`No active session found for student ${args.studentId}`);
  }

  if (active.completedAt !== undefined) return active._id;

  await closeDailySession(ctx, active, Date.now());
  return active._id;
}

/**
 * Completes a daily SRS session for a student.
 * @param {MutationCtx} ctx - The mutation context
 * @param {{ studentId: string; sessionId: string }} args - The student ID and session ID
 * @returns {Promise<string>} The completed session ID
 * @throws Error if no active session is found
 */
export const completeDailySession = internalMutation({
  args: {
    studentId: v.string(),
    sessionId: v.string(),
  },
  handler: completeDailySessionHandler,
});
