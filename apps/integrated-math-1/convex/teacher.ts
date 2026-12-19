import { internalQuery } from "./_generated/server";
import { activeProfile } from "./auth";
import { v } from "convex/values";

export const getTeacherDashboardData = internalQuery({
  args: { teacherId: v.id("profiles") },
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  handler: async (_ctx, _args) => {
    return { students: [], classes: [] };
  },
});

export const canReviewAssessments = internalQuery({
  args: {
    userId: v.id("profiles"),
    username: v.string(),
    organizationId: v.id("organizations"),
    role: v.union(v.literal("teacher"), v.literal("admin")),
  },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const profile = await activeProfile(ctx, args.userId);
    return (
      profile !== null &&
      (profile.role === "teacher" || profile.role === "admin") &&
      profile.username === args.username &&
      profile.organizationId === args.organizationId &&
      profile.role === args.role
    );
  },
});
