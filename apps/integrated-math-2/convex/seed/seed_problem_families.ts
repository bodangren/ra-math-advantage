import { v } from "convex/values";
import { internalMutation } from "../_generated/server";
import { problemFamilySchema } from "@math-platform/practice-core";
import { IM2_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im2";

export const seedProblemFamilies = internalMutation({
  args: {},
  returns: v.array(
    v.object({ problemFamilyId: v.string(), success: v.boolean(), error: v.optional(v.string()) }),
  ),
  handler: async (ctx) => {
    const results: { problemFamilyId: string; success: boolean; error?: string }[] = [];

    for (const family of IM2_PROBLEM_FAMILIES) {
      const parseResult = problemFamilySchema.safeParse(family);
      if (!parseResult.success) {
        results.push({
          problemFamilyId: family.variantKey,
          success: false,
          error: `Validation failed: ${parseResult.error.message}`,
        });
        continue;
      }

      const existing = await ctx.db
        .query("problem_families")
        .withIndex("by_problemFamilyId", (q) => q.eq("problemFamilyId", family.variantKey))
        .unique();

      if (existing && family.metadata.unit === 13) {
        const { objectiveIds } = existing;
        const legacy =
          objectiveIds.length === 2 &&
          objectiveIds[0] === "G-SRT.C.6" &&
          objectiveIds[1] === "G-SRT.C.8";
        const current =
          objectiveIds.length === family.objectiveIds.length &&
          objectiveIds.every((code, index) => code === family.objectiveIds[index]);
        if (
          existing.componentKey !== family.componentKey ||
          existing.metadata?.unit !== 13 ||
          existing.metadata?.topic !== family.metadata.topic ||
          (!legacy && !current)
        ) {
          results.push({
            problemFamilyId: family.variantKey,
            success: false,
            error: "Review the stored Unit 13 family and its objectives.",
          });
          continue;
        }
        const oldDescription =
          family.variantKey === "step-by-step-solver:pythagorean-identities" &&
          existing.description ===
            "Apply and prove Pythagorean identities to simplify and verify trig expressions";
        if (legacy || oldDescription) {
          await ctx.db.patch(existing._id, {
            ...(legacy && { objectiveIds: family.objectiveIds }),
            ...(oldDescription && { description: family.description }),
          });
        }
      } else if (!existing) {
        await ctx.db.insert("problem_families", {
          problemFamilyId: family.variantKey,
          componentKey: family.componentKey,
          displayName: family.displayName,
          description: family.description,
          objectiveIds: family.objectiveIds,
          difficulty: family.difficulty,
          metadata: family.metadata,
        });
      }

      results.push({
        problemFamilyId: family.variantKey,
        success: true,
      });
    }

    return results;
  },
});
