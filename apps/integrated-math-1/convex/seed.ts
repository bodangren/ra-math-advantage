import { makeFunctionReference } from "convex/server";
import { internalAction, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

export const seedUnits = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    let org = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", "demo-org"))
      .unique();

    if (!org) {
      const orgId = await ctx.db.insert("organizations", {
        name: "Demo Organization",
        slug: "demo-org",
        settings: {},
        createdAt: now,
        updatedAt: now,
      });
      org = await ctx.db.get(orgId);
    }

    if (!org) return { ok: false, reason: "organization_not_found" };

    const teacherUsername = "demo_teacher";
    let teacherProfile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", teacherUsername))
      .unique();

    if (!teacherProfile) {
      const teacherId = await ctx.db.insert("profiles", {
        organizationId: org._id,
        username: teacherUsername,
        role: "teacher",
        displayName: "Demo Teacher",
        metadata: {},
        createdAt: now,
        updatedAt: now,
      });
      teacherProfile = await ctx.db.get(teacherId);
    }

    const studentUsername = "demo_student";
    let studentProfile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", studentUsername))
      .unique();

    if (!studentProfile) {
      const studentId = await ctx.db.insert("profiles", {
        organizationId: org._id,
        username: studentUsername,
        role: "student",
        displayName: "Demo Student",
        metadata: {},
        createdAt: now,
        updatedAt: now,
      });
      studentProfile = await ctx.db.get(studentId);
    }

    return { ok: true };
  },
});

type StandardLinkResult = {
  lessonSlug: string;
  standardCode: string;
  success: boolean;
  error?: string;
};

const modules = Array.from({ length: 14 }, (_, index) => index + 1);

// The generated API omits these nested seed modules.
const seedStandards = makeFunctionReference<"mutation", Record<string, never>, unknown>(
  "seed/seed_standards:seedStandards",
);

export const seedAll = internalAction({
  args: {},
  handler: async (ctx) => {
    const results: {
      lessons: { module: number; success: boolean; error?: string }[];
      standards: { module: number; success: boolean; error?: string }[];
    } = {
      lessons: [],
      standards: [],
    };

    // 1. Seed org, teacher, student
    await ctx.runMutation(internal.seed.seedUnits, {});

    // 2. Seed standards
    try {
      await ctx.runMutation(seedStandards, {});
      results.standards.push({ module: 0, success: true });
    } catch (error) {
      results.standards.push({
        module: 0,
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }

    for (const moduleNumber of modules) {
      const seedLessons = makeFunctionReference<"mutation", Record<string, never>, unknown>(
        `seed/seed_module_${moduleNumber}_lessons:seedModule${moduleNumber}Lessons`,
      );
      try {
        await ctx.runMutation(seedLessons, {});
        results.lessons.push({ module: moduleNumber, success: true });
      } catch (error) {
        results.lessons.push({
          module: moduleNumber,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    for (const moduleNumber of modules) {
      const seedLessonStandards = makeFunctionReference<
        "mutation",
        Record<string, never>,
        StandardLinkResult[] | null
      >(`seed/seed_im1_module_${moduleNumber}_standards:seedModule${moduleNumber}LessonStandards`);
      try {
        const links = await ctx.runMutation(seedLessonStandards, {});
        const failedLinks = links?.filter((link) => !link.success) ?? [];
        if (failedLinks.length > 0) {
          results.standards.push({
            module: moduleNumber,
            success: false,
            error: failedLinks
              .map(
                (link) =>
                  `${link.lessonSlug} (${link.standardCode}): ${link.error ?? "Unknown error"}`,
              )
              .join("\n"),
          });
        } else {
          results.standards.push({ module: moduleNumber, success: true });
        }
      } catch (error) {
        results.standards.push({
          module: moduleNumber,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    return results;
  },
});
