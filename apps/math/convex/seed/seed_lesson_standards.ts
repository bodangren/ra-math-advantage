import { canonicalCcssCode } from "../../lib/courses/ccss";
import { resolveLatestPublishedLessonVersion } from "../../lib/progress/published-curriculum";
import { internalMutation, type MutationCtx } from "../_generated/server";
import { lessonByCourseAndSlug } from "../lib/courses";

interface LessonStandardLink {
  lessonSlug: string;
  standardCode: string;
  isPrimary: boolean;
}

const module1LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-1-lesson-1",
    standardCode: "HSF-IF.C.7a",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-1",
    standardCode: "HSF-IF.B.6",
    isPrimary: false,
  },
  {
    lessonSlug: "module-1-lesson-2",
    standardCode: "HSA-REI.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-2",
    standardCode: "HSA-CED.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-2",
    standardCode: "HSA-REI.D.11",
    isPrimary: false,
  },
  {
    lessonSlug: "module-1-lesson-3",
    standardCode: "N-CN.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-3",
    standardCode: "N-CN.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-4",
    standardCode: "HSA-REI.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-4",
    standardCode: "HSA-SSE.B.3",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-4",
    standardCode: "N-CN.C.7",
    isPrimary: false,
  },
  {
    lessonSlug: "module-1-lesson-5",
    standardCode: "HSA-REI.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-5",
    standardCode: "HSA-SSE.B.3",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-5",
    standardCode: "N-CN.C.7",
    isPrimary: false,
  },
  {
    lessonSlug: "module-1-lesson-6",
    standardCode: "HSA-REI.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-7",
    standardCode: "HSA-CED.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-7",
    standardCode: "HSA-CED.A.3",
    isPrimary: false,
  },
  {
    lessonSlug: "module-1-lesson-8",
    standardCode: "HSA-REI.C.7",
    isPrimary: true,
  },
];

const module2LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-2-lesson-1",
    standardCode: "HSF-IF.C.7c",
    isPrimary: true,
  },
  {
    lessonSlug: "module-2-lesson-1",
    standardCode: "HSF-IF.B.4",
    isPrimary: false,
  },
  {
    lessonSlug: "module-2-lesson-2",
    standardCode: "HSF-IF.C.7c",
    isPrimary: true,
  },
  {
    lessonSlug: "module-2-lesson-2",
    standardCode: "HSF-IF.B.4",
    isPrimary: false,
  },
  {
    lessonSlug: "module-2-lesson-2",
    standardCode: "HSA-REI.D.11",
    isPrimary: false,
  },
  {
    lessonSlug: "module-2-lesson-3",
    standardCode: "HSA-APR.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-2-lesson-4",
    standardCode: "HSA-APR.D.6",
    isPrimary: true,
  },
  {
    lessonSlug: "module-2-lesson-5",
    standardCode: "HSA-APR.C.5",
    isPrimary: true,
  },
];

const module3LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-3-lesson-1",
    standardCode: "HSA-REI.D.11",
    isPrimary: true,
  },
  {
    lessonSlug: "module-3-lesson-2",
    standardCode: "HSA-APR.B.3",
    isPrimary: true,
  },
  {
    lessonSlug: "module-3-lesson-2",
    standardCode: "HSA-REI.B.4",
    isPrimary: false,
  },
  {
    lessonSlug: "module-3-lesson-3",
    standardCode: "HSA-APR.C.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-3-lesson-4",
    standardCode: "HSA-APR.B.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-3-lesson-4",
    standardCode: "HSA-APR.B.3",
    isPrimary: false,
  },
  {
    lessonSlug: "module-3-lesson-5",
    standardCode: "N-CN.C.9",
    isPrimary: true,
  },
  {
    lessonSlug: "module-3-lesson-5",
    standardCode: "HSA-APR.B.3",
    isPrimary: false,
  },
];

const module4LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-4-lesson-1",
    standardCode: "HSF-BF.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-2",
    standardCode: "HSF-BF.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-3",
    standardCode: "N-RN.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-3",
    standardCode: "N-RN.A.1",
    isPrimary: false,
  },
  {
    lessonSlug: "module-4-lesson-4",
    standardCode: "HSF-IF.C.7b",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-5",
    standardCode: "N-RN.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-6",
    standardCode: "HSA-REI.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-6",
    standardCode: "HSA-REI.D.11",
    isPrimary: true,
  },
];

const module5LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-5-lesson-1",
    standardCode: "HSF-IF.C.7e",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-1",
    standardCode: "HSF-LE.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-2",
    standardCode: "HSA-REI.D.11",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-2",
    standardCode: "HSF-IF.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-2",
    standardCode: "HSA-CED.A.1",
    isPrimary: false,
  },
  {
    lessonSlug: "module-5-lesson-2",
    standardCode: "HSF-LE.A.4",
    isPrimary: false,
  },
  {
    lessonSlug: "module-5-lesson-3",
    standardCode: "HSF-IF.C.7e",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-3",
    standardCode: "HSF-LE.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-3",
    standardCode: "HSF-LE.B.5",
    isPrimary: false,
  },
  {
    lessonSlug: "module-5-lesson-4",
    standardCode: "HSF-BF.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-4",
    standardCode: "HSF-LE.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-4",
    standardCode: "HSA-SSE.B.4",
    isPrimary: false,
  },
  {
    lessonSlug: "module-5-lesson-5",
    standardCode: "HSS-ID.B.6a",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-5",
    standardCode: "HSF-LE.A.1",
    isPrimary: false,
  },
];

const module6LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-6-lesson-1",
    standardCode: "HSF-BF.B.5",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-1",
    standardCode: "HSF-IF.C.7e",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-2",
    standardCode: "HSF-BF.B.5",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-3",
    standardCode: "HSF-LE.A.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-3",
    standardCode: "HSF-BF.B.5",
    isPrimary: false,
  },
  {
    lessonSlug: "module-6-lesson-4",
    standardCode: "HSF-LE.A.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-4",
    standardCode: "HSF-BF.B.5",
    isPrimary: false,
  },
  {
    lessonSlug: "module-6-lesson-5",
    standardCode: "HSF-LE.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-5",
    standardCode: "HSF-LE.A.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-5",
    standardCode: "HSF-LE.B.5",
    isPrimary: false,
  },
];

const module7LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-7-lesson-1",
    standardCode: "HSA-APR.D.7",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-1",
    standardCode: "HSA-APR.D.6",
    isPrimary: false,
  },
  {
    lessonSlug: "module-7-lesson-2",
    standardCode: "HSA-APR.D.7",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-3",
    standardCode: "HSF-IF.C.7d",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-3",
    standardCode: "HSF-BF.B.3",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-4",
    standardCode: "HSF-IF.C.7d",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-5",
    standardCode: "HSA-CED.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-6",
    standardCode: "HSA-REI.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-6",
    standardCode: "HSA-CED.A.1",
    isPrimary: false,
  },
];

const module8LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-8-lesson-1",
    standardCode: "HSS-IC.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-1",
    standardCode: "HSS-IC.B.3",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-1",
    standardCode: "HSS-IC.B.6",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-2",
    standardCode: "HSS-IC.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-3",
    standardCode: "HSS-ID.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-3",
    standardCode: "HSS-ID.A.3",
    isPrimary: false,
  },
  {
    lessonSlug: "module-8-lesson-4",
    standardCode: "HSS-ID.A.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-4",
    standardCode: "HSS-MD.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-5",
    standardCode: "HSS-IC.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-5",
    standardCode: "HSS-IC.B.6",
    isPrimary: false,
  },
];

const module9LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-9-lesson-1",
    standardCode: "HSF-TF.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-2",
    standardCode: "HSF-TF.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-2",
    standardCode: "HSF-TF.A.3",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-3",
    standardCode: "HSF-TF.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-3",
    standardCode: "HSF-TF.A.3",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-3",
    standardCode: "HSF-TF.A.4",
    isPrimary: false,
  },
  {
    lessonSlug: "module-9-lesson-4",
    standardCode: "HSF-TF.B.5",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-4",
    standardCode: "HSF-IF.C.7e",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-5",
    standardCode: "HSF-IF.C.7e",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-6",
    standardCode: "HSF-BF.B.3",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-6",
    standardCode: "HSF-TF.B.5",
    isPrimary: false,
  },
  {
    lessonSlug: "module-9-lesson-7",
    standardCode: "HSF-TF.B.7",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-7",
    standardCode: "HSF-TF.B.6",
    isPrimary: false,
  },
];

async function seedLessonStandards(ctx: MutationCtx, links: readonly LessonStandardLink[]) {
  const results: {
    lessonSlug: string;
    standardCode: string;
    success: boolean;
    error?: string;
  }[] = [];

  for (const lessonSlug of new Set(links.map((link) => link.lessonSlug))) {
    const planned = links
      .filter((link) => link.lessonSlug === lessonSlug)
      .map((link) => ({ ...link, standardCode: canonicalCcssCode(link.standardCode) }));
    try {
      const lesson = await lessonByCourseAndSlug(ctx, "im3", lessonSlug);
      if (!lesson) throw new Error(`Lesson not found: ${lessonSlug}`);

      const versions = await ctx.db
        .query("lesson_versions")
        .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
        .collect();
      const current = resolveLatestPublishedLessonVersion(versions);
      if (!current) throw new Error(`No published version for ${lessonSlug}`);
      if (versions.some((row) => row.version === current.version && row._id !== current._id)) {
        throw new Error(`Duplicate version ${current.version} for ${lessonSlug}`);
      }

      // Check the entire published edition before mixing existing and new links.
      const attached = await ctx.db
        .query("lesson_standards")
        .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", current._id))
        .collect();
      const existing = new Set<string>();
      for (const link of attached) {
        const standard = await ctx.db.get("competency_standards", link.standardId);
        const code = standard?.code;
        if (
          !code ||
          existing.has(code) ||
          !planned.some((row) => row.standardCode === code && row.isPrimary === link.isPrimary)
        ) {
          throw new Error(
            `Check the existing standard ${code ?? "with a missing record"} for ${lessonSlug} version ${current.version}.`,
          );
        }
        existing.add(code);
      }
      for (const { standardCode, isPrimary } of planned) {
        if (!existing.has(standardCode)) {
          const standard = await ctx.db
            .query("competency_standards")
            .withIndex("by_code", (q) => q.eq("code", standardCode))
            .unique();
          if (!standard) {
            results.push({
              lessonSlug,
              standardCode,
              success: false,
              error: `Standard not found: ${standardCode}`,
            });
            continue;
          }
          await ctx.db.insert("lesson_standards", {
            lessonVersionId: current._id,
            standardId: standard._id,
            isPrimary,
            createdAt: Date.now(),
          });
        }
        results.push({ lessonSlug, standardCode, success: true });
      }
    } catch (error) {
      for (const { standardCode } of planned) {
        if (
          results.some((row) => row.lessonSlug === lessonSlug && row.standardCode === standardCode)
        )
          continue;
        results.push({
          lessonSlug,
          standardCode,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  }
  return results;
}

export const seedModule1LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, module1LessonStandards),
});

export const seedModule2LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, module2LessonStandards),
});

export const seedModule3LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, module3LessonStandards),
});

export const seedModule4LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, module4LessonStandards),
});

export const seedModule5LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, module5LessonStandards),
});

export const seedModule6LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, module6LessonStandards),
});

export const seedModule7LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, module7LessonStandards),
});

export const seedModule8LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, module8LessonStandards),
});

export const seedModule9LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, module9LessonStandards),
});
