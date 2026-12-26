import { internalMutation } from "./_generated/server";
import { v } from "convex/values";
import type { MutationCtx } from "./_generated/server";
import {
  checkAndIncrement,
  LOGIN_RATE_LIMIT,
  STALE_ENTRY_THRESHOLD_MS,
} from "@math-platform/rate-limiter";

function findWindow(ctx: MutationCtx, ipHash: string) {
  return ctx.db
    .query("login_rate_limits")
    .withIndex("by_ip", (q) => q.eq("ipHash", ipHash))
    .unique();
}

// Reserve capacity before the credential lookup. The indexed read and the write
// run in the same Convex transaction, including the first login from an address.
export async function checkAndIncrementLoginRateLimitHandler(
  ctx: MutationCtx,
  { ipHash, attemptId }: { ipHash: string; attemptId?: string },
) {
  const now = Date.now();
  const existing = await findWindow(ctx, ipHash);
  const check = checkAndIncrement(existing, LOGIN_RATE_LIMIT, now);
  if (!check.result.allowed) {
    // A lost response still counts until expiry. Stop polling if no check has
    // started or finished in the last 30 seconds.
    const busy = !!existing?.pending?.length && now - existing.updatedAt < 30000;
    return { ...check.result, busy };
  }

  const reset = !existing || check.action === "reset";
  const pending = reset ? [] : (existing.pending ?? []);
  const update = {
    requestCount: reset ? 1 : existing.requestCount + 1,
    updatedAt: now,
    ...(attemptId
      ? { pending: [...pending, attemptId] }
      : reset && existing?.pending
        ? { pending: [] }
        : {}),
  };
  if (!existing) {
    await ctx.db.insert("login_rate_limits", {
      ipHash,
      windowStart: now,
      createdAt: now,
      ...update,
    });
  } else {
    await ctx.db.patch(existing._id, { ...update, ...(reset ? { windowStart: now } : {}) });
  }
  return { ...check.result, busy: false };
}

export const checkAndIncrementLoginRateLimit = internalMutation({
  // The previous Worker can still use the original counter during rollout.
  args: { ipHash: v.string(), attemptId: v.optional(v.string()) },
  returns: v.object({
    allowed: v.boolean(),
    remaining: v.number(),
    windowExpiresAt: v.number(),
    busy: v.boolean(),
  }),
  handler: checkAndIncrementLoginRateLimitHandler,
});

export async function finishLoginAttemptHandler(
  ctx: MutationCtx,
  { ipHash, attemptId, success }: { ipHash: string; attemptId: string; success: boolean },
) {
  const existing = await findWindow(ctx, ipHash);
  // Ignore a retry or a response from an earlier window.
  if (!existing?.pending?.includes(attemptId)) return null;
  await ctx.db.patch(existing._id, {
    pending: existing.pending.filter((id) => id !== attemptId),
    requestCount: existing.requestCount - (success ? 1 : 0),
    updatedAt: Date.now(),
  });
  return null;
}

export const finishLoginAttempt = internalMutation({
  args: { ipHash: v.string(), attemptId: v.string(), success: v.boolean() },
  returns: v.null(),
  handler: finishLoginAttemptHandler,
});

/**
 * Removes expired login rate limit entries older than the stale threshold.
 * Requires admin authorization via authenticated identity.
 *
 * @param ctx - Mutation context with database and auth access.
 * @returns An object with the count of deleted entries.
 * @throws {Error} If the user is unauthenticated or not an admin.
 */
export async function cleanupStaleLoginRateLimitsHandler(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthenticated");
  if (!identity.email) throw new Error("No email in identity");
  const email = identity.email;

  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_username", (q) => q.eq("username", email))
    .unique();
  if (!profile || profile.role !== "admin") {
    throw new Error("Unauthorized: admin only");
  }

  const now = Date.now();
  const staleThreshold = now - STALE_ENTRY_THRESHOLD_MS;

  const staleEntries = await ctx.db
    .query("login_rate_limits")
    .filter((q) => q.lt(q.field("windowStart"), staleThreshold))
    .take(100);

  let deletedCount = 0;
  for (const entry of staleEntries) {
    await ctx.db.delete(entry._id);
    deletedCount++;
  }

  return { deletedCount };
}

export const cleanupStaleLoginRateLimits = internalMutation({
  args: {},
  handler: cleanupStaleLoginRateLimitsHandler,
});
