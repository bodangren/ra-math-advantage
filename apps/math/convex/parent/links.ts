import { internalMutation, internalQuery } from "../_generated/server";
import { v } from "convex/values";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";

export type CreateParentLinkResult =
  | { ok: true; linkId: string }
  | {
      ok: false;
      reason:
        | "forbidden"
        | "parent_not_found"
        | "student_not_found"
        | "invalid_target_role"
        | "org_mismatch";
    };

export type RevokeParentLinkResult =
  | { ok: true; linkId: string }
  | { ok: false; reason: "forbidden" | "link_not_found" };

// Revoked rows remain in the pair index when a teacher links the student again.
export async function activeParentLinks(
  ctx: QueryCtx,
  parentId: Id<"profiles">,
  studentId: Id<"profiles">,
) {
  const links = await ctx.db
    .query("parent_links")
    .withIndex("by_parent_and_student", (q) =>
      q.eq("parentId", parentId).eq("studentId", studentId),
    )
    .collect();
  return links.filter((row) => row.status === "active");
}

async function linkManager(ctx: QueryCtx, id: Id<"profiles">) {
  const caller = await ctx.db.get(id);
  return caller &&
    !caller.metadata?.isDeactivated &&
    (caller.role === "teacher" || caller.role === "admin")
    ? caller
    : null;
}

export async function createParentLink(
  ctx: MutationCtx,
  args: {
    callerProfileId: Id<"profiles">;
    parentProfileId: Id<"profiles">;
    studentProfileId: Id<"profiles">;
  },
): Promise<CreateParentLinkResult> {
  const caller = await linkManager(ctx, args.callerProfileId);
  if (!caller) {
    return { ok: false, reason: "forbidden" };
  }

  const parent = await ctx.db.get(args.parentProfileId);
  if (!parent) {
    return { ok: false, reason: "parent_not_found" };
  }
  if (parent.role !== "parent") {
    return { ok: false, reason: "invalid_target_role" };
  }

  const student = await ctx.db.get(args.studentProfileId);
  if (!student) {
    return { ok: false, reason: "student_not_found" };
  }
  if (student.role !== "student") {
    return { ok: false, reason: "invalid_target_role" };
  }

  if (parent.metadata?.isDeactivated || student.metadata?.isDeactivated) {
    return { ok: false, reason: "forbidden" };
  }
  if (
    caller.organizationId !== parent.organizationId ||
    parent.organizationId !== student.organizationId
  ) {
    return { ok: false, reason: "org_mismatch" };
  }

  const links = await activeParentLinks(ctx, args.parentProfileId, args.studentProfileId);
  const existing = links.find((row) => row.organizationId === caller.organizationId);
  if (existing) {
    return { ok: true, linkId: existing._id };
  }

  const now = Date.now();
  const linkId = await ctx.db.insert("parent_links", {
    parentId: args.parentProfileId,
    studentId: args.studentProfileId,
    organizationId: parent.organizationId,
    status: "active",
    createdBy: args.callerProfileId,
    createdAt: now,
  });

  return { ok: true, linkId };
}

export async function revokeParentLink(
  ctx: MutationCtx,
  args: { callerProfileId: Id<"profiles">; linkId: Id<"parent_links"> },
): Promise<RevokeParentLinkResult> {
  const caller = await linkManager(ctx, args.callerProfileId);
  if (!caller) {
    return { ok: false, reason: "forbidden" };
  }

  const link = await ctx.db.get(args.linkId);
  if (!link) {
    return { ok: false, reason: "link_not_found" };
  }

  const [parent, student] = await Promise.all([
    ctx.db.get(link.parentId),
    ctx.db.get(link.studentId),
  ]);
  if (
    caller.organizationId !== link.organizationId ||
    parent?.role !== "parent" ||
    student?.role !== "student" ||
    parent.organizationId !== link.organizationId ||
    student.organizationId !== link.organizationId ||
    parent.metadata?.isDeactivated ||
    student.metadata?.isDeactivated
  ) {
    return { ok: false, reason: "forbidden" };
  }

  if (link.status !== "active") {
    return { ok: true, linkId: link._id };
  }

  // Earlier retries could create several active rows for the same pair.
  const now = Date.now();
  const links = await activeParentLinks(ctx, link.parentId, link.studentId);
  for (const row of links) {
    if (row.organizationId !== link.organizationId) continue;
    await ctx.db.patch(row._id, {
      status: "revoked",
      revokedAt: now,
      revokedBy: args.callerProfileId,
    });
  }

  return { ok: true, linkId: link._id };
}

export async function listParentLinks(ctx: QueryCtx, args: { parentProfileId: Id<"profiles"> }) {
  return ctx.db
    .query("parent_links")
    .withIndex("by_parent", (q) => q.eq("parentId", args.parentProfileId))
    .collect();
}

/**
 * Convex internalMutation wrapper: create parent link mutation.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const createParentLinkMutation = internalMutation({
  args: {
    callerProfileId: v.id("profiles"),
    parentProfileId: v.id("profiles"),
    studentProfileId: v.id("profiles"),
  },
  handler: createParentLink,
});

/**
 * Convex internalMutation wrapper: revoke parent link mutation.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const revokeParentLinkMutation = internalMutation({
  args: {
    callerProfileId: v.id("profiles"),
    linkId: v.id("parent_links"),
  },
  handler: revokeParentLink,
});

/**
 * Convex internalQuery wrapper: list parent links query.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const listParentLinksQuery = internalQuery({
  args: {
    parentProfileId: v.id("profiles"),
  },
  handler: listParentLinks,
});
