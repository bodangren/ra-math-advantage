import { internalQuery } from "./_generated/server";
import { v } from "convex/values";
import inventory from "./seed/standards_inventory.json";

import { module1LessonStandards } from "./seed/seed_im1_module_1_standards";
import { module2LessonStandards } from "./seed/seed_im1_module_2_standards";
import { module3LessonStandards } from "./seed/seed_im1_module_3_standards";
import { module4LessonStandards } from "./seed/seed_im1_module_4_standards";
import { module5LessonStandards } from "./seed/seed_im1_module_5_standards";
import { module6LessonStandards } from "./seed/seed_im1_module_6_standards";
import { module7LessonStandards } from "./seed/seed_im1_module_7_standards";
import { module8LessonStandards } from "./seed/seed_im1_module_8_standards";
import { module9LessonStandards } from "./seed/seed_im1_module_9_standards";
import { module10LessonStandards } from "./seed/seed_im1_module_10_standards";
import { module11LessonStandards } from "./seed/seed_im1_module_11_standards";
import { module12LessonStandards } from "./seed/seed_im1_module_12_standards";
import { module13LessonStandards } from "./seed/seed_im1_module_13_standards";
import { module14LessonStandards } from "./seed/seed_im1_module_14_standards";

const firstEdition = [
  ...module1LessonStandards,
  ...module2LessonStandards,
  ...module3LessonStandards,
  ...module4LessonStandards,
  ...module5LessonStandards,
  ...module6LessonStandards,
  ...module7LessonStandards,
  ...module8LessonStandards,
  ...module9LessonStandards,
  ...module10LessonStandards,
  ...module11LessonStandards,
  ...module12LessonStandards,
  ...module13LessonStandards,
  ...module14LessonStandards,
];

const commonCore = new Set(
  inventory.filter((row) => row.framework === "CCSS-M").map((row) => row.code),
);

export const getPublishedLesson = internalQuery({
  args: { userId: v.id("profiles"), slug: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      title: v.string(),
      version: v.number(),
      staff: v.boolean(),
      phases: v.array(
        v.object({ phaseNumber: v.number(), title: v.string(), sections: v.array(v.string()) }),
      ),
      standards: v.array(
        v.object({ code: v.string(), description: v.string(), isPrimary: v.boolean() }),
      ),
    }),
  ),
  handler: async (ctx, { userId, slug }) => {
    if (!/^module-[1-9]\d*-lesson-[1-9]\d*$/.test(slug)) return null;
    const [profile, credentials] = await Promise.all([
      ctx.db.get(userId),
      ctx.db
        .query("auth_credentials")
        .withIndex("by_profile", (q) => q.eq("profileId", userId))
        .take(2),
    ]);
    const credential = credentials[0];
    if (
      !profile ||
      credentials.length !== 1 ||
      credential.isActive !== true ||
      !["student", "teacher", "admin"].includes(profile.role) ||
      profile.role !== credential.role ||
      profile.username !== credential.username ||
      profile.organizationId !== credential.organizationId
    )
      return null;

    const lessons = await ctx.db
      .query("lessons")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .take(2);
    if (lessons.length !== 1) return null;
    const versions = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lessons[0]._id))
      .order("desc")
      .take(65);
    const [published, previous] = versions.filter((row) => row.status === "published");
    if (
      versions.length > 64 ||
      !published?.title?.trim() ||
      !Number.isSafeInteger(published.version) ||
      published.version < 1 ||
      previous?.version === published.version
    )
      return null;

    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version_and_phase", (q) => q.eq("lessonVersionId", published._id))
      .take(33);
    if (phases.length > 32) return null;
    const notes = [];
    let previousPhase = 0;
    for (const phase of phases) {
      if (!Number.isSafeInteger(phase.phaseNumber) || phase.phaseNumber <= previousPhase)
        return null;
      previousPhase = phase.phaseNumber;
      const rows = await ctx.db
        .query("phase_sections")
        .withIndex("by_phase_version_and_sequence", (q) => q.eq("phaseVersionId", phase._id))
        .take(33);
      if (rows.length > 32) return null;
      const sections: string[] = [];
      let previousSection = 0;
      for (const row of rows) {
        if (!Number.isSafeInteger(row.sequenceOrder) || row.sequenceOrder <= previousSection)
          return null;
        previousSection = row.sequenceOrder;
        if (row.sectionType !== "text") continue;
        const markdown: unknown = row.content?.markdown;
        if (typeof markdown !== "string") continue;
        // The source worksheets include editorial notes after the exercise text.
        const lessonText = markdown
          .split(/^## Review Notes[ \t]*$/m, 1)[0]
          .replace(/^> Review Note:[^\n]*\n?/gm, "")
          .trim();
        if (lessonText) sections.push(lessonText);
      }
      if (sections.length)
        notes.push({ phaseNumber: phase.phaseNumber, title: phase.title ?? "", sections });
    }
    if (!notes.length) return null;

    const links = await ctx.db
      .query("lesson_standards")
      .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", published._id))
      .take(33);
    if (links.length > 32) return null;
    // A saved link can predate a correction. Never infer a missing link or promote support.
    const allowed =
      published.version === 1 ? firstEdition.filter((link) => link.lessonSlug === slug) : undefined;
    const standards = [];
    const codes = new Set<string>();
    for (const link of links) {
      const standard = await ctx.db.get(link.standardId);
      if (standard?.isActive !== true || !commonCore.has(standard.code)) continue;
      if (codes.has(standard.code)) return null;
      codes.add(standard.code);
      const current = allowed?.find((item) => item.standardCode === standard.code);
      if (allowed && !current) continue;
      standards.push({
        code: standard.code,
        description: standard.description,
        isPrimary: link.isPrimary && current?.isPrimary !== false,
      });
    }
    standards.sort(
      (a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.code.localeCompare(b.code),
    );
    return {
      title: published.title,
      version: published.version,
      staff: profile.role === "teacher" || profile.role === "admin",
      phases: notes,
      standards,
    };
  },
});

export const getDashboardData = internalQuery({
  args: { userId: v.id("profiles") },
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  handler: async (_ctx, _args) => {
    return [];
  },
});
