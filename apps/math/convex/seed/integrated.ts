import { convexToJson, v, type Value } from "convex/values";
import { problemFamilySchema } from "@math-platform/practice-core";
import { IM1_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im1";
import { IM2_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im2";
import { internalMutation, type MutationCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { publishedCheckpoint } from "../integrated";
import { findIndependentWork } from "../lib/independent_work";
import { currentLessonPractice } from "../lib/lesson_review";
import { lessonByCourseAndSlug, seedCourse } from "../lib/courses";
import { canonicalCcssCode } from "../../lib/courses/ccss";
import { checkpoint, type IntegratedKey } from "../../lib/courses/checkpoints";
import {
  independentActivityId,
  independentLesson,
  independentProps,
} from "../../lib/courses/independent";
import { LESSON11_COMPONENT } from "../../lib/activities/lesson-1-1-practice";
import * as im1 from "./im1/catalog";
import * as im2 from "./im2/catalog";
import previous from "./previous-lesson-text.json";
import previousPracticeText from "./previous-practice-text.json";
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

// These are the IM2 standards stored by the school release at 9a6dd4e02.
const previousIm2Objectives: Record<string, string[]> = {
  "step-by-step-solver:permutations": ["HSS-CP.A.1"],
  "step-by-step-solver:combinations": ["HSS-CP.A.1"],
  "step-by-step-solver:solving-linear-equations": ["HSF-IF.A.2"],
  "graphing-explorer:graphing-linear-equations": ["HSF-IF.C.7", "HSG-GPE.B.5"],
  "graphing-explorer:linear-inequalities": ["HSF-IF.C.7", "HSF-IF.B.5"],
  "step-by-step-solver:systems-of-equations": ["HSF-IF.A.2", "HSF-BF.A.1"],
  "graphing-explorer:systems-of-inequalities": ["HSF-IF.C.7", "HSG-GPE.B.5"],
  "fill-in-the-blank:polynomial-vocabulary": ["HSF-IF.B.4"],
  "step-by-step-solver:add-subtract-polynomials": ["HSF-BF.A.1"],
  "step-by-step-solver:multiply-polynomials": ["HSF-BF.A.1"],
  "step-by-step-solver:special-products": ["HSF-BF.A.1"],
  "step-by-step-solver:factoring-polynomials": ["HSF-BF.A.1"],
  "step-by-step-solver:solving-polynomial-equations": ["HSF-IF.B.4", "HSF-BF.A.1"],
  "step-by-step-solver:factoring-quadratics": ["HSF-IF.C.7"],
  "step-by-step-solver:completing-the-square": ["HSG-GPE.A.1", "HSF-IF.C.7"],
  "step-by-step-solver:quadratic-formula": ["HSF-IF.C.7"],
};
const text = (value: unknown) => JSON.stringify(convexToJson(value as Value));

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
    const variant = {
      courseKey,
      variantKey,
      componentKey,
      displayName,
      description,
      difficulty,
      metadata,
      objectiveIds: objectiveIds.map(canonicalCcssCode),
    };
    if (!found) {
      await ctx.db.insert("practice_variants", variant);
    } else if (courseKey === "im2" && previousIm2Objectives[variantKey]) {
      const { _id, _creationTime, ...saved } = found;
      // Only the standards changed. Preserve any other edit to this variant.
      if (text(saved) === text({ ...variant, objectiveIds: previousIm2Objectives[variantKey] })) {
        await ctx.db.patch(_id, { objectiveIds: variant.objectiveIds });
      }
    }
  }
}
function courseMarkdown(courseKey: IntegratedKey, section: string) {
  return section.replaceAll("/curriculum/module-", `/curriculum/${courseKey}/module-`);
}

/** Adds missing Independent work before the checkpoint. */
async function seedIndependent(
  ctx: MutationCtx,
  courseKey: IntegratedKey,
  row: CourseLesson,
  lessonVersionId: Id<"lesson_versions">,
  checkpointPhaseId?: Id<"phase_versions">,
) {
  const lesson = independentLesson(courseKey, row.slug);
  if (!lesson) return;
  const now = Date.now();
  const props = independentProps(lesson);
  const stableActivityId = independentActivityId(courseKey, row.unitNumber, row.orderIndex);
  const phaseNumber = row.phases.length + 1;
  // Move only the number of the checkpoint. Its ID, attempts and progress do not change.
  if (checkpointPhaseId) await ctx.db.patch(checkpointPhaseId, { phaseNumber: phaseNumber + 1 });
  const phaseVersionId = await ctx.db.insert("phase_versions", {
    lessonVersionId,
    phaseNumber,
    title: "Independent work",
    phaseType: "independent_practice",
    createdAt: now,
  });
  const activityId = await ctx.db.insert("activities", {
    componentKey: LESSON11_COMPONENT,
    displayName: row.title + " independent work",
    stableActivityId,
    props,
    srsEligible: false,
    createdAt: now,
    updatedAt: now,
  });
  await ctx.db.insert("phase_sections", {
    phaseVersionId,
    sequenceOrder: 1,
    sectionType: "activity",
    content: { activityId, componentKey: LESSON11_COMPONENT },
    createdAt: now,
  });
}

/** Add missing catalog links without changing the teacher's links or primary choices. */
async function seedLessonStandards(
  ctx: MutationCtx,
  courseKey: IntegratedKey,
  slug: string,
  lessonVersionId: Id<"lesson_versions">,
) {
  for (const link of catalogs[courseKey].links.filter((l) => l.lessonSlug === slug)) {
    const target = await standard(ctx, link.standardCode);
    if (!target) throw new Error("Missing standard " + link.standardCode);
    const existing = await ctx.db
      .query("lesson_standards")
      .withIndex("by_lesson_version_and_standard", (q) =>
        q.eq("lessonVersionId", lessonVersionId).eq("standardId", target._id),
      )
      .first();
    if (!existing)
      await ctx.db.insert("lesson_standards", {
        lessonVersionId,
        standardId: target._id,
        isPrimary: link.isPrimary,
        createdAt: Date.now(),
      });
  }
}

/** Updates an existing lesson. Keeps all IDs, attempts and text that the course did not publish. */
async function updateLesson(
  ctx: MutationCtx,
  courseKey: IntegratedKey,
  row: CourseLesson,
  existing: Doc<"lessons"> | null,
  prior: Doc<"activities"> | null,
  priorIndependent: Doc<"activities"> | null,
): Promise<string[]> {
  const name = courseKey + "/" + row.slug;
  const problem = ["Existing lesson does not match " + name + ". It was not updated."];
  if (
    !existing ||
    !prior ||
    existing.title !== row.title ||
    existing.orderIndex !== row.orderIndex ||
    existing.unitNumber !== row.unitNumber
  )
    return problem;
  const published = await publishedCheckpoint(ctx, courseKey, existing);
  if (!published || published.activity._id !== prior._id || published.version.title !== row.title)
    return problem;
  const { phases, phase: checkpointPhase, version } = published;
  const independent = await findIndependentWork(ctx, existing, phases);
  if (
    phases.length !== row.phases.length + (independent ? 2 : 1) ||
    independent?.activity._id !== priorIndependent?._id
  )
    return problem;
  if (independent && !currentLessonPractice(independent.activity)) {
    // Replace only the earlier published exercise. Keep its ID, attempts and progress.
    const previousText = (previousPracticeText as Record<string, object>)[name];
    const work = independentLesson(courseKey, row.slug);
    if (!previousText || !work) return problem;
    const props = independentProps(work);
    if (text(independent.activity.props) !== text({ ...props, ...previousText })) return problem;
    await ctx.db.patch(independent.activity._id, { props, updatedAt: Date.now() });
  }
  const props = checkpoint(courseKey, row.slug);
  if (!("prompt" in prior.props) || prior.props.prompt !== props.prompt)
    await ctx.db.patch(prior._id, { props, updatedAt: Date.now() });

  const earlier: Record<string, Record<string, string>> = previous[courseKey];
  const kept: string[] = [];
  for (const [index, authored] of row.phases.entries()) {
    const phase = phases[index];
    const sections = await ctx.db
      .query("phase_sections")
      .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phase._id))
      .take(2);
    const [section] = sections;
    const stored =
      sections.length === 1 &&
      authored.sections.length === 1 &&
      phase.title === authored.title &&
      phase.phaseType === authored.phaseType &&
      section.sectionType === "text" &&
      section.sequenceOrder === 1 &&
      "markdown" in section.content &&
      Object.keys(section.content).length === 1
        ? section.content.markdown
        : undefined;
    const markdown = courseMarkdown(courseKey, authored.sections[0]);
    if (stored === markdown) continue;
    // Correct only the exact earlier copy in the published course.
    if (stored !== undefined && stored === earlier[row.slug]?.[String(index + 1)])
      await ctx.db.patch(section._id, { content: { markdown } });
    else kept.push(`Kept the stored text of ${name}, section ${index + 1}. It has other changes.`);
  }
  if (!independent) await seedIndependent(ctx, courseKey, row, version._id, checkpointPhase._id);
  await seedLessonStandards(ctx, courseKey, row.slug, version._id);
  return kept;
}

/** Returns a message for each lesson or section that the seed did not update. */
export async function seedModule(
  ctx: MutationCtx,
  courseKey: IntegratedKey,
  unitNumber: number,
): Promise<string[]> {
  const { lessons } = catalogs[courseKey];
  const batch = lessons.filter((row) => row.unitNumber === unitNumber);
  if (!batch.length) throw new Error("Unknown course module.");
  const createdAt = Date.now();
  const messages: string[] = [];
  for (const row of batch) {
    const { slug, title, orderIndex, description } = row;
    const props = checkpoint(courseKey, slug);
    const existing = await lessonByCourseAndSlug(ctx, courseKey, slug);
    const stableActivityId = `math.${courseKey}.lesson.${unitNumber}.${orderIndex}.checkpoint`;
    const prior = await ctx.db
      .query("activities")
      .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stableActivityId))
      .unique();
    const independentId = independentActivityId(courseKey, unitNumber, orderIndex);
    const priorIndependent = await ctx.db
      .query("activities")
      .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", independentId))
      .unique();
    if (existing || prior || priorIndependent) {
      messages.push(
        ...(await updateLesson(ctx, courseKey, row, existing, prior, priorIndependent)),
      );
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
    await seedIndependent(ctx, courseKey, row, lessonVersionId);
    const phaseVersionId = await ctx.db.insert("phase_versions", {
      lessonVersionId,
      phaseNumber: row.phases.length + (independentLesson(courseKey, slug) ? 2 : 1),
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
    await seedLessonStandards(ctx, courseKey, slug, lessonVersionId);
  }
  return messages;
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
  // A mismatch must not stop the other lessons. Show it in the deployment log and the result.
  handler: async (ctx, args) => {
    const messages = await seedModule(ctx, args.courseKey, args.unitNumber);
    for (const message of messages) console.warn(message);
    return messages;
  },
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
