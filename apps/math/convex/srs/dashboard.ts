import { internalQuery, type QueryCtx } from "../_generated/server";
import { v } from "convex/values";
import { Id } from "../_generated/dataModel";
import { resolveDailyPracticeQueueResult } from "../queue/queue";
import { getRuntimeModeHandler, selectReviewLoadStateForRuntime } from "./runtime";

const MAX_STREAK_SESSIONS = 400;

/**
 * Returns the UTC day start timestamp for a given timestamp.
 * @param {number} timestamp - The timestamp in milliseconds
 * @returns {number} The UTC midnight timestamp for that day
 */
export function getDayStart(timestamp: number): number {
  const d = new Date(timestamp);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/**
 * Calculates the current practice streak from completed session timestamps.
 * @param {number[]} completedSessionTimestamps - Array of completion timestamps in milliseconds
 * @param {number} now - The current timestamp in milliseconds
 * @returns {number} The number of consecutive days practiced
 */
export function calculateStreak(completedSessionTimestamps: number[], now: number): number {
  if (completedSessionTimestamps.length === 0) return 0;

  const uniqueDays = Array.from(
    new Set(completedSessionTimestamps.map((ts) => getDayStart(ts))),
  ).sort((a, b) => b - a);

  const mostRecent = uniqueDays[0];
  const today = getDayStart(now);
  const yesterday = today - 24 * 60 * 60 * 1000;

  if (mostRecent !== today && mostRecent !== yesterday) return 0;

  let streak = 1;
  let checkDay = mostRecent;
  for (let i = 1; i < uniqueDays.length; i++) {
    const expected = checkDay - 24 * 60 * 60 * 1000;
    if (uniqueDays[i] === expected) {
      streak++;
      checkDay = uniqueDays[i];
    } else if (uniqueDays[i] < expected) {
      break;
    }
  }
  return streak;
}

/**
 * Retrieves practice statistics for a student including due count and streak.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: string; asOfDate?: string }} args - The student ID and optional date
 * @returns {Promise<{ dueCount: number; streak: number; lastPracticedAt: string | null }>} Object with dueCount, streak, and lastPracticedAt
 */
export async function getPracticeStatsHandler(
  ctx: QueryCtx,
  args: { studentId: string; asOfDate?: string },
) {
  const now = args.asOfDate ? new Date(args.asOfDate).getTime() : Date.now();

  const queue = await resolveDailyPracticeQueueResult(ctx, {
    studentId: args.studentId,
    asOfDate: args.asOfDate,
  });
  const runtime = await getRuntimeModeHandler(ctx);
  const dueCount = queue.items.length;

  const sessions = await ctx.db
    .query("srs_sessions")
    .withIndex("by_student", (q) => q.eq("studentId", args.studentId as Id<"profiles">))
    .order("desc")
    .take(MAX_STREAK_SESSIONS);

  // A stale session also closes when the student had no questions to answer.
  const completed = sessions.flatMap(({ startedAt, completedAt, completedCards }) =>
    completedCards > 0 &&
    completedAt !== undefined &&
    completedAt > 0 &&
    completedAt >= startedAt &&
    completedAt <= now
      ? [completedAt]
      : [],
  );
  const lastPracticedAt = completed.length ? new Date(Math.max(...completed)).toISOString() : null;

  return {
    dueCount,
    streak: calculateStreak(completed, now),
    lastPracticedAt,
    reviewLoadState: selectReviewLoadStateForRuntime(
      runtime.mode,
      queue.reviewLoad.reviewLoadState,
    ),
  };
}

/**
 * Retrieves practice statistics for a student including due count and streak.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: string; asOfDate?: string }} args - The student ID and optional date
 * @returns {Promise<{ dueCount: number; streak: number; lastPracticedAt: string | null }>} Object with dueCount, streak, and lastPracticedAt
 */
export const getPracticeStats = internalQuery({
  args: {
    studentId: v.string(),
    asOfDate: v.optional(v.string()),
  },
  handler: getPracticeStatsHandler,
});
