import { internalMutation } from "../_generated/server";
import { OBJECTIVE_POLICIES } from "./objective_policies";
import { objectivePolicySchema } from "@math-platform/srs-engine";

/**
 * Convex internalMutation wrapper: seed objective policies.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const seedObjectivePolicies = internalMutation({
  args: {},
  handler: async (ctx) => {
    const results: { standardId: string; success: boolean; error?: string }[] = [];

    for (const policy of OBJECTIVE_POLICIES) {
      const parseResult = objectivePolicySchema.safeParse(policy);
      if (!parseResult.success) {
        results.push({
          standardId: policy.standardId,
          success: false,
          error: `Validation failed: ${parseResult.error.message}`,
        });
        continue;
      }

      const standard = await ctx.db
        .query("competency_standards")
        .withIndex("by_code", (q) => q.eq("code", policy.standardId))
        .unique();

      if (!standard) {
        results.push({
          standardId: policy.standardId,
          success: false,
          error: `Competency standard ${policy.standardId} not found`,
        });
        continue;
      }

      const find = (key: string) =>
        ctx.db
          .query("objective_policies")
          .withIndex("by_standardId_and_courseKey", (q) =>
            q.eq("standardId", standard._id).eq("courseKey", key),
          )
          .unique();
      const current = await find(policy.courseKey);
      const previous = await find("integrated-math-3");
      if (current && previous)
        throw new Error(`Resolve duplicate IM3 policies for ${policy.standardId} before seeding.`);
      if (previous) await ctx.db.patch(previous._id, { courseKey: policy.courseKey });
      if (current || previous) {
        results.push({
          standardId: policy.standardId,
          success: true,
        });
        continue;
      }

      await ctx.db.insert("objective_policies", {
        standardId: standard._id,
        policy: policy.policy,
        courseKey: policy.courseKey,
        priority: policy.priority,
      });

      results.push({
        standardId: policy.standardId,
        success: true,
      });
    }

    return results;
  },
});
