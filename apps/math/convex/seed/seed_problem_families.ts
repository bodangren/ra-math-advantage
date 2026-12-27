import { canonicalCcssCode } from "../../lib/courses/ccss";
import { internalMutation } from "../_generated/server";
import { problemFamilySchema } from "@math-platform/practice-core";
import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";
import { im3SeedVariant } from "../lib/courses";

/**
 * Convex internalMutation wrapper: seed problem families.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const seedProblemFamilies = internalMutation({
  args: {},
  handler: async (ctx) => {
    const results: { variantKey: string; success: boolean; error?: string }[] = [];

    for (const family of IM3_PROBLEM_FAMILIES) {
      const parseResult = problemFamilySchema.safeParse(family);
      if (!parseResult.success) {
        results.push({
          variantKey: family.variantKey,
          success: false,
          error: `Validation failed: ${parseResult.error.message}`,
        });
        continue;
      }

      const objectiveIds = family.objectiveIds.map(canonicalCcssCode);
      const existing = await im3SeedVariant(ctx, family.variantKey);

      if (existing) {
        // Only repair the spelling of an existing objective. Never reassign a saved variant.
        if (
          existing.componentKey !== family.componentKey ||
          (existing.legacyProblemFamilyId ?? existing.variantKey) !== family.variantKey ||
          existing.objectiveIds.length !== objectiveIds.length ||
          existing.objectiveIds.some((code, i) => canonicalCcssCode(code) !== objectiveIds[i])
        ) {
          results.push({
            variantKey: family.variantKey,
            success: false,
            error: "Stored variant does not match this practice family.",
          });
          continue;
        }
        if (existing.objectiveIds.some((code, i) => code !== objectiveIds[i]))
          await ctx.db.patch(existing._id, { objectiveIds });
        results.push({
          variantKey: family.variantKey,
          success: true,
        });
        continue;
      }

      await ctx.db.insert("practice_variants", {
        courseKey: "im3",
        variantKey: family.variantKey,
        legacyProblemFamilyId: family.variantKey,
        migrationVersion: "kst-srs.v3.2",
        sourceTimestamp: Date.now(),
        componentKey: family.componentKey,
        displayName: family.displayName,
        description: family.description,
        objectiveIds,
        difficulty: family.difficulty,
        metadata: family.metadata,
      });

      results.push({
        variantKey: family.variantKey,
        success: true,
      });
    }

    return results;
  },
});
