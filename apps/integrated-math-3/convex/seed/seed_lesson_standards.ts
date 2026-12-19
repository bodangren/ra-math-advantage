import { resolveLatestPublishedLessonVersion } from "../../lib/progress/published-curriculum";
import { internalMutation, type MutationCtx } from "../_generated/server";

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
    standardCode: "HSA-SSE.B.3",
    isPrimary: false,
  },
  {
    lessonSlug: "module-1-lesson-2",
    standardCode: "HSA-REI.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-3",
    standardCode: "N-CN.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-3",
    standardCode: "N-CN.C.7",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-4",
    standardCode: "HSA-REI.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-1-lesson-5",
    standardCode: "HSA-REI.B.4",
    isPrimary: true,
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
    standardCode: "HSA-APR.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-2-lesson-1",
    standardCode: "HSF-IF.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-2-lesson-1",
    standardCode: "HSF-IF.C.7c",
    isPrimary: false,
  },
  {
    lessonSlug: "module-2-lesson-2",
    standardCode: "HSF-IF.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-2-lesson-3",
    standardCode: "HSA-APR.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-2-lesson-4",
    standardCode: "HSA-APR.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-2-lesson-5",
    standardCode: "HSA-APR.A.1",
    isPrimary: true,
  },
];

const module3LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-3-lesson-1",
    standardCode: "HSA-REI.B.4",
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
    standardCode: "HSA-APR.B.3",
    isPrimary: true,
  },
];

const module4LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-4-lesson-1",
    standardCode: "HSF-BF.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-1",
    standardCode: "HSF-BF.A.1a",
    isPrimary: false,
  },
  {
    lessonSlug: "module-4-lesson-2",
    standardCode: "HSF-BF.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-3",
    standardCode: "N-RN.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-3",
    standardCode: "N-RN.A.2",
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
    standardCode: "HSA-CED.A.1",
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
    standardCode: "HSF-LE.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-2",
    standardCode: "HSF-LE.B.5",
    isPrimary: false,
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
    standardCode: "HSF-LE.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-4",
    standardCode: "HSF-LE.B.5",
    isPrimary: false,
  },
  {
    lessonSlug: "module-5-lesson-5",
    standardCode: "HSF-LE.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-5-lesson-5",
    standardCode: "HSF-LE.A.2",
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
    standardCode: "HSF-IF.C.7e",
    isPrimary: false,
  },
  {
    lessonSlug: "module-6-lesson-5",
    standardCode: "HSF-LE.A.4",
    isPrimary: true,
  },
];

const module7LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-7-lesson-1",
    standardCode: "HSA-APR.D.6",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-2",
    standardCode: "HSA-APR.D.6",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-3",
    standardCode: "HSF-IF.C.7d",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-4",
    standardCode: "HSF-IF.C.7d",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-5",
    standardCode: "HSF-LE.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-7-lesson-5",
    standardCode: "HSF-IF.C.7e",
    isPrimary: false,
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
    lessonSlug: "module-8-lesson-2",
    standardCode: "HSS-IC.B.5",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-2",
    standardCode: "HSS-IC.B.6",
    isPrimary: false,
  },
  {
    lessonSlug: "module-8-lesson-3",
    standardCode: "HSS-ID.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-3",
    standardCode: "HSS-ID.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-4",
    standardCode: "HSS-ID.B.6",
    isPrimary: true,
  },
  {
    lessonSlug: "module-8-lesson-4",
    standardCode: "HSS-ID.A.3",
    isPrimary: false,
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
    standardCode: "HSF-TF.A.1",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-2",
    standardCode: "HSF-TF.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-3",
    standardCode: "HSF-TF.A.2",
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
    standardCode: "HSF-TF.A.2",
    isPrimary: false,
  },
  {
    lessonSlug: "module-9-lesson-5",
    standardCode: "HSF-TF.B.5",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-6",
    standardCode: "HSF-TF.B.5",
    isPrimary: true,
  },
  {
    lessonSlug: "module-9-lesson-7",
    standardCode: "HSF-TF.A.2",
    isPrimary: true,
  },
];

async function seedLessonStandards(ctx: MutationCtx, links: readonly LessonStandardLink[]) {
  const results: {
    lessonSlug: string;
    standardCode: string;
    success: boolean;
    error?: string;
  }[] = [];

  for (const { lessonSlug, standardCode, isPrimary } of links) {
    try {
      const lesson = await ctx.db
        .query("lessons")
        .withIndex("by_slug", (q) => q.eq("slug", lessonSlug))
        .unique();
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

      const standard = await ctx.db
        .query("competency_standards")
        .withIndex("by_code", (q) => q.eq("code", standardCode))
        .unique();
      if (!standard) throw new Error(`Standard not found: ${standardCode}`);

      const existing = await ctx.db
        .query("lesson_standards")
        .withIndex("by_lesson_version_and_standard", (q) =>
          q.eq("lessonVersionId", current._id).eq("standardId", standard._id),
        )
        .unique();
      if (existing && existing.isPrimary !== isPrimary) {
        throw new Error(`The primary flag for ${standardCode} conflicts with ${lessonSlug}`);
      }
      if (!existing) {
        await ctx.db.insert("lesson_standards", {
          lessonVersionId: current._id,
          standardId: standard._id,
          isPrimary,
          createdAt: Date.now(),
        });
      }
      results.push({ lessonSlug, standardCode, success: true });
    } catch (error) {
      results.push({
        lessonSlug,
        standardCode,
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      });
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
