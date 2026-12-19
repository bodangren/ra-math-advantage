import { internalMutation } from "../_generated/server";

interface LessonStandardLink {
  lessonSlug: string;
  standardCode: string;
  isPrimary: boolean;
}

export const module7LessonStandards: LessonStandardLink[] = [
  { lessonSlug: "module-7-lesson-1", standardCode: "A-REI.C.6", isPrimary: true },
  { lessonSlug: "module-7-lesson-1", standardCode: "8.EE.C.8", isPrimary: false },
  { lessonSlug: "module-7-lesson-1", standardCode: "A-REI.D.10", isPrimary: false },
  { lessonSlug: "module-7-lesson-2", standardCode: "A-REI.C.6", isPrimary: true },
  { lessonSlug: "module-7-lesson-3", standardCode: "A-REI.C.6", isPrimary: true },
  { lessonSlug: "module-7-lesson-4", standardCode: "A-REI.C.6", isPrimary: true },
  { lessonSlug: "module-7-lesson-5", standardCode: "A-REI.D.12", isPrimary: true },
  { lessonSlug: "module-7-lesson-5", standardCode: "A-CED.A.3", isPrimary: false },
];

export const seedModule7LessonStandards = internalMutation({
  args: {},
  handler: async (ctx) => {
    const results: {
      lessonSlug: string;
      standardCode: string;
      success: boolean;
      error?: string;
    }[] = [];

    for (const link of module7LessonStandards) {
      try {
        const lesson = await ctx.db
          .query("lessons")
          .withIndex("by_slug", (q) => q.eq("slug", link.lessonSlug))
          .unique();

        if (!lesson) {
          results.push({
            lessonSlug: link.lessonSlug,
            standardCode: link.standardCode,
            success: false,
            error: `Lesson not found: ${link.lessonSlug}`,
          });
          continue;
        }

        const lessonVersion = await ctx.db
          .query("lesson_versions")
          .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lesson._id).eq("version", 1))
          .unique();

        if (!lessonVersion) {
          results.push({
            lessonSlug: link.lessonSlug,
            standardCode: link.standardCode,
            success: false,
            error: `Lesson version not found: ${link.lessonSlug}`,
          });
          continue;
        }

        const standard = await ctx.db
          .query("competency_standards")
          .withIndex("by_code", (q) => q.eq("code", link.standardCode))
          .unique();

        if (!standard) {
          results.push({
            lessonSlug: link.lessonSlug,
            standardCode: link.standardCode,
            success: false,
            error: `Standard not found: ${link.standardCode}`,
          });
          continue;
        }

        const existing = await ctx.db
          .query("lesson_standards")
          .withIndex("by_lesson_version_and_standard", (q) =>
            q.eq("lessonVersionId", lessonVersion._id).eq("standardId", standard._id),
          )
          .unique();

        if (!existing) {
          await ctx.db.insert("lesson_standards", {
            lessonVersionId: lessonVersion._id,
            standardId: standard._id,
            isPrimary: link.isPrimary,
            createdAt: Date.now(),
          });
        }

        results.push({
          lessonSlug: link.lessonSlug,
          standardCode: link.standardCode,
          success: true,
        });
      } catch (error) {
        results.push({
          lessonSlug: link.lessonSlug,
          standardCode: link.standardCode,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    return results;
  },
});
