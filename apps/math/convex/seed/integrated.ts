import { v } from "convex/values";
import { problemFamilySchema } from "@math-platform/practice-core";
import { IM1_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im1";
import { IM2_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im2";
import { internalMutation, type MutationCtx } from "../_generated/server";
import { publishedCheckpoint } from "../integrated";
import { lessonByCourseAndSlug, seedCourse } from "../lib/courses";
import { canonicalCcssCode } from "../../lib/courses/ccss";
import { checkpoint, type IntegratedKey } from "../../lib/courses/checkpoints";
import * as im1 from "./im1/catalog";
import * as im2 from "./im2/catalog";
import previous from "./previous-lesson-text.json";
import { OBJECTIVE_POLICIES } from "./im2/objective_policies";
import type { PhaseType } from "./types";

export type CourseLesson = {
  slug: string;
  title: string;
  unitNumber: number;
  orderIndex: number;
  description?: string;
  phases: { title: string; phaseType: PhaseType; estimatedMinutes?: number; sections: string[] }[];
};
export const catalogs = {
  im1: { ...im1, families: IM1_PROBLEM_FAMILIES },
  im2: { ...im2, families: IM2_PROBLEM_FAMILIES },
};
async function standard(ctx: MutationCtx, raw: string) {
  const code = canonicalCcssCode(raw);
  return ctx.db
    .query("competency_standards")
    .withIndex("by_code", (q) => q.eq("code", code))
    .unique();
}
export async function seedMetadata(ctx: MutationCtx, courseKey: IntegratedKey) {
  const { standards, families } = catalogs[courseKey];
  const createdAt = Date.now();
  for (const item of standards) {
    if (!(await standard(ctx, item.code)))
      await ctx.db.insert("competency_standards", {
        ...item,
        code: canonicalCcssCode(item.code),
        createdAt,
      });
  }
  if (courseKey === "im2")
    for (const row of OBJECTIVE_POLICIES) {
      const found = await standard(ctx, row.standardId);
      if (!found) throw new Error("Missing policy standard " + row.standardId);
      const standardId = found._id;
      const existing = await ctx.db
        .query("objective_policies")
        .withIndex("by_standardId_and_courseKey", (q) =>
          q.eq("standardId", standardId).eq("courseKey", courseKey),
        )
        .unique();
      if (!existing) await ctx.db.insert("objective_policies", { ...row, standardId, courseKey });
    }
  for (const item of families) {
    const {
      variantKey,
      componentKey,
      displayName,
      description,
      difficulty,
      metadata,
      objectiveIds,
    } = problemFamilySchema.parse(item);
    const found = await ctx.db
      .query("practice_variants")
      .withIndex("by_course_and_variantKey", (q) =>
        q.eq("courseKey", courseKey).eq("variantKey", variantKey),
      )
      .unique();
    if (!found)
      await ctx.db.insert("practice_variants", {
        courseKey,
        variantKey,
        componentKey,
        displayName,
        description,
        difficulty,
        metadata,
        objectiveIds: objectiveIds.map(canonicalCcssCode),
      });
  }
}
function courseMarkdown(courseKey: IntegratedKey, section: string) {
  return section.replaceAll("/curriculum/module-", `/curriculum/${courseKey}/module-`);
}

export async function seedModule(ctx: MutationCtx, courseKey: IntegratedKey, unitNumber: number) {
  const { lessons, links } = catalogs[courseKey];
  const earlier: Record<string, Record<string, string>> = previous[courseKey];
  const batch = lessons.filter((row) => row.unitNumber === unitNumber);
  if (!batch.length) throw new Error("Unknown course module.");
  const createdAt = Date.now();
  for (const row of batch) {
    const { slug, title, orderIndex, description } = row;
    const props = checkpoint(courseKey, slug);
    const existing = await lessonByCourseAndSlug(ctx, courseKey, slug);
    const stableActivityId = `math.${courseKey}.lesson.${unitNumber}.${orderIndex}.checkpoint`;
    const prior = await ctx.db
      .query("activities")
      .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stableActivityId))
      .unique();
    // Correct only the exact earlier copy in the published course. Keep all IDs and attempts.
    if (existing || prior) {
      if (
        !existing ||
        existing.title !== title ||
        existing.orderIndex !== orderIndex ||
        existing.unitNumber !== unitNumber ||
        prior?.componentKey !== "course-checkpoint" ||
        !("prompt" in prior.props) ||
        !("courseKey" in prior.props) ||
        (!earlier[slug] && prior.props.prompt !== props.prompt) ||
        prior.props.courseKey !== courseKey ||
        prior.props.lessonSlug !== slug
      )
        throw new Error("Existing lesson does not match " + courseKey + "/" + slug);
      if (!earlier[slug]) continue;
      const published = await publishedCheckpoint(ctx, courseKey, existing);
      if (
        !published ||
        published.activity._id !== prior._id ||
        published.version.title !== title ||
        published.phases.length !== row.phases.length + 1
      )
        throw new Error("Existing lesson does not match " + courseKey + "/" + slug);
      if (prior.props.prompt !== props.prompt)
        await ctx.db.patch(prior._id, { props, updatedAt: createdAt });
      for (const [number, old] of Object.entries(earlier[slug])) {
        const phase = published.phases[Number(number) - 1];
        const authored = row.phases[Number(number) - 1];
        if (
          !phase ||
          !authored ||
          phase.title !== authored.title ||
          phase.phaseType !== authored.phaseType ||
          authored.sections.length !== 1
        )
          continue;
        const [section, duplicate] = await ctx.db
          .query("phase_sections")
          .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phase._id))
          .take(2);
        if (
          duplicate ||
          section?.sectionType !== "text" ||
          section.sequenceOrder !== 1 ||
          !("markdown" in section.content) ||
          Object.keys(section.content).length !== 1 ||
          section.content.markdown !== old
        )
          continue;
        const markdown = courseMarkdown(courseKey, authored.sections[0]);
        if (markdown !== old) await ctx.db.patch(section._id, { content: { markdown } });
      }
      continue;
    }
    const lessonId = await ctx.db.insert("lessons", {
      courseKey,
      unitNumber,
      title,
      orderIndex,
      slug,
      description,
      createdAt,
      updatedAt: createdAt,
    });
    const lessonVersionId = await ctx.db.insert("lesson_versions", {
      lessonId,
      title,
      description,
      version: courseKey === "im1" ? 1 : 2,
      status: "published",
      createdAt,
    });
    for (const [i, phase] of row.phases.entries()) {
      const phaseVersionId = await ctx.db.insert("phase_versions", {
        lessonVersionId,
        phaseNumber: i + 1,
        title: phase.title,
        phaseType: phase.phaseType,
        estimatedMinutes: phase.estimatedMinutes,
        createdAt,
      });
      for (const [j, section] of phase.sections.entries()) {
        const markdown = courseMarkdown(courseKey, section);
        await ctx.db.insert("phase_sections", {
          phaseVersionId,
          sequenceOrder: j + 1,
          sectionType: "text",
          content: { markdown },
          createdAt,
        });
      }
    }
    const phaseVersionId = await ctx.db.insert("phase_versions", {
      lessonVersionId,
      phaseNumber: row.phases.length + 1,
      title: "Checkpoint",
      phaseType: "assessment",
      createdAt,
    });
    const activityId = await ctx.db.insert("activities", {
      componentKey: "course-checkpoint",
      displayName: title + " checkpoint",
      stableActivityId,
      props,
      srsEligible: false,
      createdAt,
      updatedAt: createdAt,
    });
    await ctx.db.insert("phase_sections", {
      phaseVersionId,
      sequenceOrder: 1,
      sectionType: "activity",
      content: { activityId, componentKey: "course-checkpoint" },
      createdAt,
    });
    for (const link of links.filter((l) => l.lessonSlug === slug)) {
      const target = await standard(ctx, link.standardCode);
      if (!target) throw new Error("Missing standard " + link.standardCode);
      await ctx.db.insert("lesson_standards", {
        lessonVersionId,
        standardId: target._id,
        isPrimary: link.isPrimary,
        createdAt,
      });
    }
  }
  return batch.length;
}
const courseKey = v.union(v.literal("im1"), v.literal("im2"));
export const prepare = internalMutation({
  args: { courseKey },
  handler: async (ctx, args) => {
    await seedMetadata(ctx, args.courseKey);
    return [...new Set(catalogs[args.courseKey].lessons.map((row) => row.unitNumber))];
  },
});
export const load = internalMutation({
  args: { courseKey, unitNumber: v.number() },
  handler: (ctx, args) => seedModule(ctx, args.courseKey, args.unitNumber),
});
export const finish = internalMutation({
  args: { courseKey },
  handler: async (ctx, args) => {
    const { lessons } = catalogs[args.courseKey];
    for (const row of lessons)
      if (!(await lessonByCourseAndSlug(ctx, args.courseKey, row.slug)))
        throw new Error("Incomplete course.");
    await seedCourse(ctx, args.courseKey);
    return lessons.length;
  },
});
