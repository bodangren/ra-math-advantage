import { lesson1_1Slug, lesson1_1Version } from "./precalc/seed_lesson_1_1";
import { lesson1_2Slug, lesson1_2Version } from "./precalc/seed_lesson_1_2";
import { lesson1_3Slug, lesson1_3Version } from "./precalc/seed_lesson_1_3";
import { demoSeedEnabled, DEMO_ORG_SLUG, checkDemoProfile } from "./seed_demo_env";
import { internalMutation } from "../_generated/server";
import type { SeedStudentProgress } from "./types";
import { lessonByCourseAndSlug } from "../lib/courses";

interface SeedDemoProgressResult {
  studentUsername: string;
  lessonSlug: string;
  completionsCreated: number;
}

/**
 * Convex internalMutation wrapper: seed demo progress.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const seedDemoProgress = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedDemoProgressResult[]> => {
    if (!demoSeedEnabled()) throw new Error("IM3 demo seeding is disabled.");
    const now = Date.now();
    const organization = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", DEMO_ORG_SLUG))
      .unique();
    if (!organization) throw new Error("Create the demo organization before sample progress.");

    const results: SeedDemoProgressResult[] = [];

    const seedLessonProgress = async (
      courseKey: "im3" | "precalc",
      lessonSlug: string,
      version: number,
      studentProgress: Pick<SeedStudentProgress, "studentUsername" | "phaseNumber" | "status">[],
    ) => {
      const lesson = await lessonByCourseAndSlug(ctx, courseKey, lessonSlug);

      if (courseKey === "precalc" && (!lesson || lesson.metadata?.authoringTeacherId !== undefined))
        return;
      if (!lesson) throw new Error("Load Lesson 1.1 before sample progress.");

      const versions = await ctx.db
        .query("lesson_versions")
        .withIndex("by_lesson_and_version", (q) =>
          q.eq("lessonId", lesson._id).eq("version", version),
        )
        .collect();
      const published = versions.filter((version) => version.status === "published");
      if (published.length !== 1)
        throw new Error(
          courseKey === "im3"
            ? "Lesson 1.1 needs one published version 1."
            : `AP Precalculus lesson ${lessonSlug} needs one published version ${version}.`,
        );
      const lessonVersion = published[0];

      for (const progress of studentProgress) {
        const student = await ctx.db
          .query("profiles")
          .withIndex("by_username", (q) => q.eq("username", progress.studentUsername))
          .unique();

        if (!student) {
          results.push({
            studentUsername: progress.studentUsername,
            lessonSlug,
            completionsCreated: 0,
          });
          continue;
        }

        checkDemoProfile(student, organization._id, "student");
        let completionsCreated = 0;
        const phasesToComplete = progress.status === "not_started" ? 0 : progress.phaseNumber;

        for (let phase = 1; phase <= phasesToComplete; phase++) {
          const phaseVersion = await ctx.db
            .query("phase_versions")
            .withIndex("by_lesson_version_and_phase", (q) =>
              q.eq("lessonVersionId", lessonVersion._id).eq("phaseNumber", phase),
            )
            .first();

          if (!phaseVersion) continue;

          const existingProgress = await ctx.db
            .query("student_progress")
            .withIndex("by_user_and_phase", (q) =>
              q.eq("userId", student._id).eq("phaseId", phaseVersion._id),
            )
            .unique();

          if (existingProgress) continue;

          const phaseStatus =
            progress.status === "in_progress" && phase === progress.phaseNumber
              ? ("in_progress" as const)
              : ("completed" as const);

          await ctx.db.insert("student_progress", {
            userId: student._id,
            phaseId: phaseVersion._id,
            status: phaseStatus,
            startedAt: now,
            ...(phaseStatus === "completed" ? { completedAt: now } : {}),
            timeSpentSeconds: 0,
            idempotencyKey: `${progress.studentUsername}:${lessonSlug}:${phase}`,
            createdAt: now,
            updatedAt: now,
          });

          if (phaseStatus === "in_progress") continue;

          const phaseSections = await ctx.db
            .query("phase_sections")
            .withIndex("by_phase_version_and_sequence", (q) =>
              q.eq("phaseVersionId", phaseVersion._id),
            )
            .collect();

          const activitySections = phaseSections.filter(
            (section) => section.sectionType === "activity",
          );

          for (const section of activitySections) {
            const content = section.content as { activityId?: unknown };
            if (typeof content?.activityId !== "string") continue;

            const activityId = ctx.db.normalizeId("activities", content.activityId);
            if (!activityId || !(await ctx.db.get(activityId))) continue;

            const idempotencyKey = `${progress.studentUsername}:${lessonSlug}:${phase}:${content.activityId}`;

            const existing = await ctx.db
              .query("activity_completions")
              .withIndex("by_idempotency_key", (q) => q.eq("idempotencyKey", idempotencyKey))
              .unique();

            if (existing) continue;

            await ctx.db.insert("activity_completions", {
              studentId: student._id,
              activityId,
              lessonId: lesson._id,
              phaseNumber: phase,
              completedAt: now,
              idempotencyKey,
              completionData: {},
              createdAt: now,
              updatedAt: now,
            });

            completionsCreated++;
          }
        }

        results.push({
          studentUsername: progress.studentUsername,
          lessonSlug,
          completionsCreated,
        });
      }
    };

    await seedLessonProgress("im3", "module-1-lesson-1", 1, [
      { studentUsername: "student1@demo", phaseNumber: 1, status: "not_started" },
      { studentUsername: "student2@demo", phaseNumber: 3, status: "in_progress" },
      { studentUsername: "student3@demo", phaseNumber: 6, status: "in_progress" },
      { studentUsername: "student4@demo", phaseNumber: 9, status: "completed" },
      { studentUsername: "student5@demo", phaseNumber: 12, status: "completed" },
    ]);
    await seedLessonProgress("precalc", lesson1_1Slug, lesson1_1Version, [
      { studentUsername: "student1@demo", phaseNumber: 4, status: "completed" },
    ]);
    await seedLessonProgress("precalc", lesson1_2Slug, lesson1_2Version, [
      { studentUsername: "student1@demo", phaseNumber: 3, status: "in_progress" },
    ]);
    await seedLessonProgress("precalc", lesson1_3Slug, lesson1_3Version, [
      { studentUsername: "student1@demo", phaseNumber: 2, status: "in_progress" },
    ]);
    return results;
  },
});
