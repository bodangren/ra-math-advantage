import { canonicalCcssCode } from "../../lib/courses/ccss";
import { im3Variant } from "../lib/im3_practice";
import { type Infer, v } from "convex/values";
import { internalMutation } from "../_generated/server";
import { ambiguousLegacyFamily } from "../lib/legacy_practice";
import { practiceItemSchema } from "@math-platform/practice-core";
import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";
import { im3SeedVariant } from "../lib/courses";

const seedResult = v.object({
  practiceItemId: v.string(),
  activityId: v.string(),
  variantKey: v.string(),
  success: v.boolean(),
  error: v.optional(v.string()),
});

/** Link only eligible legacy activities that identify a single practice family. */
export const seedPracticeItems = internalMutation({
  args: {},
  returns: v.array(seedResult),
  handler: async (ctx) => {
    const results: Infer<typeof seedResult>[] = [];

    for (const family of IM3_PROBLEM_FAMILIES) {
      const { variantKey, componentKey } = family;
      const code = canonicalCcssCode(family.objectiveIds[0]);
      const skipped = { practiceItemId: "", activityId: "", variantKey, success: false };
      if (!code || ambiguousLegacyFamily(family)) {
        results.push({
          ...skipped,
          error: "The standard and component do not identify a single variant.",
        });
        continue;
      }

      const variant = await im3SeedVariant(ctx, variantKey);
      if (
        !variant ||
        variant.componentKey !== componentKey ||
        canonicalCcssCode(variant.objectiveIds[0]) !== code ||
        (variant.legacyProblemFamilyId ?? variantKey) !== variantKey
      ) {
        results.push({ ...skipped, error: "No matching practice variant." });
        continue;
      }

      const standard = await ctx.db
        .query("competency_standards")
        .withIndex("by_code", (q) => q.eq("code", code))
        .unique();
      if (!standard || standard.isActive === false) {
        results.push({ ...skipped, error: `Standard ${code} not found.` });
        continue;
      }
      const activities = await ctx.db
        .query("activities")
        .withIndex("by_standard", (q) => q.eq("standardId", standard._id))
        .take(200);
      const matches = activities.filter(
        (activity) => activity.componentKey === componentKey && activity.srsEligible !== false,
      );
      if (!matches.length) {
        results.push({ ...skipped, error: `No eligible ${componentKey} activity for ${code}.` });
        continue;
      }

      for (const { _id: activityId } of matches) {
        // A daily card carries only a variant key. Check both owners before creating or repairing a link.
        const owner = await im3Variant(ctx, variantKey, activityId, "card");
        if (!owner || owner._id !== variant._id) {
          results.push({
            ...skipped,
            activityId,
            error: "Cannot verify an exclusive IM3 practice link.",
          });
          continue;
        }
        const practiceItemId = `${variantKey}:${activityId}`;
        const item = { practiceItemId, activityId, variantKey };
        const [existing, duplicate] = await ctx.db
          .query("practice_items")
          .withIndex("by_activityId", (q) => q.eq("activityId", activityId))
          .take(2);
        if (existing) {
          // Older seeds used the generated item ID as the variant key.
          const repair =
            existing.variantKey === practiceItemId && existing.legacyProblemFamilyId === variantKey;
          if (
            duplicate ||
            existing.practiceItemId !== practiceItemId ||
            (existing.legacyProblemFamilyId ?? variantKey) !== variantKey ||
            (existing.variantKey !== variantKey && !repair)
          ) {
            results.push({
              ...item,
              success: false,
              error: "Cannot verify the existing practice item.",
            });
            continue;
          }
          if (repair) await ctx.db.patch(existing._id, { variantKey });
        } else {
          const input = { ...item, variantLabel: "Set A" };
          const parsed = practiceItemSchema.safeParse(input);
          if (!parsed.success) {
            results.push({
              ...item,
              success: false,
              error: `Validation failed: ${parsed.error.message}`,
            });
            continue;
          }
          await ctx.db.insert("practice_items", {
            ...input,
            legacyProblemFamilyId: variantKey,
            migrationVersion: "kst-srs.v3.2",
            sourceTimestamp: Date.now(),
          });
        }
        results.push({ ...item, success: true });
      }
    }
    return results;
  },
});
