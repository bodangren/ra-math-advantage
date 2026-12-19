import { internalMutation } from "../_generated/server";

export const module10LessonStandards = [
  { lessonSlug: "module-10-lesson-3", standardCode: "A-CED.A.1", isPrimary: false },
  { lessonSlug: "module-10-lesson-3", standardCode: "A-REI.B.3", isPrimary: false },
  { lessonSlug: "module-10-lesson-4", standardCode: "8.G.B.8", isPrimary: true },
  { lessonSlug: "module-10-lesson-4", standardCode: "G-MG.A.1", isPrimary: false },
  { lessonSlug: "module-10-lesson-5", standardCode: "G-GPE.B.6", isPrimary: true },
  { lessonSlug: "module-10-lesson-6", standardCode: "G-GPE.B.6", isPrimary: true },
  { lessonSlug: "module-10-lesson-7", standardCode: "G-GPE.B.6", isPrimary: true },
];

export const seedModule10LessonStandards = internalMutation({
  args: {},
  handler: async (ctx) => {
    for (const link of module10LessonStandards) {
      const lesson = await ctx.db
        .query("lessons")
        .withIndex("by_slug", (q) => q.eq("slug", link.lessonSlug))
        .unique();
      if (!lesson) continue;

      const lessonVersion = await ctx.db
        .query("lesson_versions")
        .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lesson._id).eq("version", 1))
        .unique();
      if (!lessonVersion) continue;

      const standard = await ctx.db
        .query("competency_standards")
        .withIndex("by_code", (q) => q.eq("code", link.standardCode))
        .unique();
      if (!standard) continue;

      const existing = await ctx.db
        .query("lesson_standards")
        .withIndex("by_lesson_version_and_standard", (q) =>
          q.eq("lessonVersionId", lessonVersion._id).eq("standardId", standard._id),
        )
        .first();
      if (existing) continue;

      await ctx.db.insert("lesson_standards", {
        lessonVersionId: lessonVersion._id,
        standardId: standard._id,
        isPrimary: link.isPrimary,
        createdAt: Date.now(),
      });
    }
  },
});
