import { activeCourseKeys, courseLessons } from "./lib/courses";
import { studentDescription } from "../lib/curriculum/student-language";
import { query } from "./_generated/server";
import { coerceNullableString, getOrCreateMapEntry } from "./dashboardHelpers";
import { v, type Infer } from "convex/values";
import type { QueryCtx } from "./_generated/server";

const publicUnit = v.object({
  unitNumber: v.number(),
  title: v.string(),
  description: v.string(),
  objectives: v.array(v.string()),
  lessons: v.array(
    v.object({
      id: v.id("lessons"),
      title: v.string(),
      slug: v.string(),
      description: v.union(v.string(), v.null()),
      orderIndex: v.number(),
    }),
  ),
});

// Module zero holds private class assignments. Only use the current published course edition.
async function* courseEditions(ctx: QueryCtx, courseKey = "im3") {
  for (const lesson of await courseLessons(ctx, courseKey)) {
    if (lesson.unitNumber < 1 || (courseKey === "im3" && lesson.unitNumber > 9)) continue;
    if (lesson.metadata?.authoringTeacherId !== undefined) continue;
    const versions = ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lesson._id))
      .order("desc");
    for await (const version of versions) {
      if (version.status !== "published" || version.teacherId !== undefined) continue;
      const phases = ctx.db
        .query("phase_versions")
        .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id));
      yield { lesson, version, phases };
      break;
    }
  }
}

export const getCurriculumStats = query({
  args: { courseKey: v.optional(v.string()) },
  returns: v.object({ unitCount: v.number(), lessonCount: v.number(), activityCount: v.number() }),
  handler: async (ctx, { courseKey }) => {
    const units = new Set<number>();
    const activities = new Set<string>();
    let lessonCount = 0;
    for await (const { lesson, phases } of courseEditions(ctx, courseKey)) {
      let counted = false;
      for await (const phase of phases) {
        if (!counted) {
          units.add(lesson.unitNumber);
          lessonCount++;
          counted = true;
        }
        const sections = ctx.db
          .query("phase_sections")
          .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phase._id));
        for await (const { sectionType, content } of sections) {
          if (sectionType !== "activity" || !("activityId" in content)) continue;
          const id = ctx.db.normalizeId("activities", content.activityId);
          if (id && !activities.has(id) && (await ctx.db.get(id))) activities.add(id);
        }
      }
    }
    return { unitCount: units.size, lessonCount, activityCount: activities.size };
  },
});

/** Returns published lessons for the public curriculum browser. */
export const getCurriculum = query({
  args: { courseKey: v.optional(v.string()) },
  returns: v.array(publicUnit),
  handler: async (ctx, { courseKey }) => {
    const units = new Map<number, Infer<typeof publicUnit>>();
    for await (const { lesson, version: latestVersion, phases } of courseEditions(ctx, courseKey)) {
      if (!(await phases.first())) continue;

      const effectiveTitle = latestVersion.title ?? lesson.title;
      const effectiveDescription = studentDescription(
        `${lesson.unitNumber}.${lesson.orderIndex}`,
        coerceNullableString(latestVersion.description ?? lesson.description),
      );

      const unit = getOrCreateMapEntry(units, lesson.unitNumber, () => {
        const content = lesson.metadata?.unitContent;
        const rawTitle = content?.introduction?.unitTitle;
        const unitTitle = typeof rawTitle === "string" ? rawTitle : `Unit ${lesson.unitNumber}`;
        const unitDesc =
          [
            content?.drivingQuestion?.question,
            content?.introduction?.projectOverview?.scenario,
            effectiveDescription,
          ].find((value): value is string => typeof value === "string") ??
          "Explore algebra, functions, statistics, and trigonometry.";
        const objectives = content?.objectives?.content;

        return {
          unitNumber: lesson.unitNumber,
          title: unitTitle,
          description: unitDesc,
          objectives:
            Array.isArray(objectives) && objectives.every((item) => typeof item === "string")
              ? objectives
              : (lesson.learningObjectives ?? []),
          lessons: [],
        };
      });

      unit.lessons.push({
        id: lesson._id,
        title: effectiveTitle,
        slug: lesson.slug,
        description: effectiveDescription,
        orderIndex: lesson.orderIndex,
      });
    }

    return Array.from(units.values());
  },
});

export const listActiveCourses = query({
  args: {},
  returns: v.array(v.string()),
  handler: async (ctx) => activeCourseKeys(ctx),
});
