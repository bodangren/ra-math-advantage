import { internalMutation } from "./_generated/server";
import { v } from "convex/values";
import type { MutationCtx } from "./_generated/server";
import {
  checkAndIncrement,
  LOGIN_RATE_LIMIT,
  MATH_LOGIN_RATE_LIMIT,
} from "@math-platform/rate-limiter";

// Accept the prior Worker's address keys during the backend-first rollout.
const windowArgs = { username: v.optional(v.string()), ipHash: v.optional(v.string()) };
type WindowKey = { username?: string; ipHash?: string };

function findWindow(ctx: MutationCtx, { username, ipHash }: WindowKey) {
  const rows = ctx.db.query("login_rate_limits");
  if (username && username.length <= 255 && ipHash === undefined)
    return rows.withIndex("by_username", (q) => q.eq("username", username)).unique();
  if (ipHash && username === undefined)
    return rows.withIndex("by_ip", (q) => q.eq("ipHash", ipHash)).unique();
  throw new Error("Invalid login limit key.");
}

// Reserve a check before looking up the account, including for an unknown username.
export async function checkAndIncrementLoginRateLimitHandler(
  ctx: MutationCtx,
  { attemptId, ...key }: WindowKey & { attemptId?: string },
) {
  const now = Date.now();
  const existing = await findWindow(ctx, key);
  const check = checkAndIncrement(
    existing,
    key.username ? MATH_LOGIN_RATE_LIMIT : LOGIN_RATE_LIMIT,
    now,
  );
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
      ...key,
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
  args: { ...windowArgs, attemptId: v.optional(v.string()) },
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
  { attemptId, success, ...key }: WindowKey & { attemptId: string; success: boolean },
) {
  const existing = await findWindow(ctx, key);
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
  args: { ...windowArgs, attemptId: v.string(), success: v.boolean() },
  returns: v.null(),
  handler: finishLoginAttemptHandler,
});

// Scheduled internal calls have no school user identity.
export async function cleanupStaleLoginRateLimitsHandler(ctx: MutationCtx) {
  const expired = await ctx.db
    .query("login_rate_limits")
    .withIndex("by_window", (q) => q.lt("windowStart", Date.now() - MATH_LOGIN_RATE_LIMIT.windowMs))
    .take(100);
  for (const row of expired) await ctx.db.delete(row._id);
  return { deletedCount: expired.length };
}

export const cleanupStaleLoginRateLimits = internalMutation({
  args: {},
  handler: cleanupStaleLoginRateLimitsHandler,
});
