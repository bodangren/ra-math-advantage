import { makeFunctionReference } from "convex/server";
import { problemFamilySchema } from "@math-platform/practice-core";
import { PRECALC_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/precalc";
import { internalMutation, internalAction } from "../../_generated/server";
import { seedCourse } from "../../lib/courses";
import { canonicalCcssCode } from "../../../lib/courses/ccss";
import { seedTransfer } from "../../precalc/transferPractice";

export const seedCatalog = internalMutation({
  args: {},
  handler: async (ctx) => {
    await seedCourse(ctx, "precalc");
    for (const input of PRECALC_PROBLEM_FAMILIES) {
      const family = problemFamilySchema.parse(input);
      const existing = await ctx.db
        .query("practice_variants")
        .withIndex("by_course_and_variantKey", (q) =>
          q.eq("courseKey", "precalc").eq("variantKey", family.variantKey),
        )
        .unique();
      if (!existing)
        await ctx.db.insert("practice_variants", {
          courseKey: "precalc",
          variantKey: family.variantKey,
          legacyProblemFamilyId: family.variantKey,
          migrationVersion: "kst-srs.v3.2",
          sourceTimestamp: Date.now(),
          componentKey: family.componentKey,
          displayName: family.displayName,
          description: family.description,
          objectiveIds: family.objectiveIds.map(canonicalCcssCode),
          difficulty: family.difficulty,
          metadata: family.metadata,
        });
    }
  },
});
export const seedTransferPractice = internalMutation({ args: {}, handler: seedTransfer });

export const seedPrecalc = internalAction({
  args: {},
  handler: async (ctx) => {
    const run = (name: string) =>
      ctx.runMutation(makeFunctionReference<"mutation">("seed/precalc/" + name), {});
    await run("index:seedCatalog");
    await run("seed_standards:seedStandards");
    let lessons = 0;
    for (const [i, count] of [14, 15, 15, 14].entries()) {
      for (let topic = 1; topic <= count; topic++) {
        const id = i + 1 + "_" + topic;
        await run("seed_lesson_" + id + ":seedLesson" + id);
        lessons++;
      }
    }
    await run("index:seedTransferPractice");
    for (const name of [
      "seed_lesson_standards:seedLessonStandards",
      "seed_objective_policies:seedObjectivePolicies",
    ]) {
      const results: { success: boolean; error?: string }[] = await run(name);
      for (const result of results)
        if (!result.success) throw new Error(result.error ?? "An AP Precalculus seed failed.");
    }
    return { lessons };
  },
});
