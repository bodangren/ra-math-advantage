import { demoSeedEnabled, DEMO_ORG_SLUG, checkDemoProfile } from "./seed_demo_env";
import { internalMutation } from "../_generated/server";
import type { SeedStudentProgress } from "./types";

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
    const lessonSlug = "module-1-lesson-1";

    const lesson = await ctx.db
      .query("lessons")
      .withIndex("by_slug", (q) => q.eq("slug", lessonSlug))
      .unique();

    if (!lesson) throw new Error("Load Lesson 1.1 before sample progress.");

    const versions = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lesson._id).eq("version", 1))
      .collect();
    const published = versions.filter((version) => version.status === "published");
    if (published.length !== 1) throw new Error("Lesson 1.1 needs one published version 1.");
    const lessonVersion = published[0];

    const organization = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", DEMO_ORG_SLUG))
      .unique();
    if (!organization) throw new Error("Create the demo organization before sample progress.");

    const studentProgress: SeedStudentProgress[] = [
      { studentUsername: "student1@demo", lessonSlug, phaseNumber: 1, status: "not_started" },
      { studentUsername: "student2@demo", lessonSlug, phaseNumber: 3, status: "in_progress" },
      { studentUsername: "student3@demo", lessonSlug, phaseNumber: 6, status: "in_progress" },
      { studentUsername: "student4@demo", lessonSlug, phaseNumber: 9, status: "completed" },
      { studentUsername: "student5@demo", lessonSlug, phaseNumber: 12, status: "completed" },
    ];

    const results: SeedDemoProgressResult[] = [];

    for (const progress of studentProgress) {
      const student = await ctx.db
        .query("profiles")
        .withIndex("by_username", (q) => q.eq("username", progress.studentUsername))
        .unique();

      if (!student) {
        results.push({
          studentUsername: progress.studentUsername,
          lessonSlug: progress.lessonSlug,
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
        lessonSlug: progress.lessonSlug,
        completionsCreated,
      });
    }

    return results;
  },
});
