import type { QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { buildLatestPublishedLessonVersionMap } from "../lib/progress/published-curriculum";

export function isUnitTestPart(lesson: Doc<"lessons">, activity: Doc<"activities">) {
  if (lesson.orderIndex !== 11 || lesson.unitNumber < 1 || lesson.unitNumber > 8) return false;
  if (activity.componentKey === "spreadsheet-evaluator")
    return activity.props.teacherReview === true;
  return Boolean(
    activity.gradingConfig?.autoGrade &&
    (activity.componentKey === "comprehension-quiz" ||
      activity.componentKey === "tiered-assessment") &&
    typeof (activity.props.maxAttempts ?? activity.gradingConfig.maxAttempts) === "number",
  );
}

export async function latestLessonVersions(ctx: QueryCtx, lessonIds: Id<"lessons">[]) {
  const versions = await Promise.all(
    lessonIds.map((id) =>
      ctx.db
        .query("lesson_versions")
        .withIndex("by_lesson", (q) => q.eq("lessonId", id))
        .collect(),
    ),
  );
  return buildLatestPublishedLessonVersionMap(versions.flat(), lessonIds);
}

export async function publishedPhases(ctx: QueryCtx, ids: Id<"lesson_versions">[]) {
  return (
    await Promise.all(
      ids.map((id) =>
        ctx.db
          .query("phase_versions")
          .withIndex("by_lesson_version_and_phase", (q) => q.eq("lessonVersionId", id))
          .collect(),
      ),
    )
  ).flat();
}

export async function dashboardLessons(ctx: QueryCtx) {
  const lessons = await ctx.db.query("lessons").collect();
  const lessonVersions = [
    ...(
      await latestLessonVersions(
        ctx,
        lessons.map((l) => l._id),
      )
    ).values(),
  ];
  const phaseVersions = await publishedPhases(
    ctx,
    lessonVersions.map((v) => v._id),
  );
  return { lessons, lessonVersions, phaseVersions };
}

/**
 * Coerces a nullable or undefined value to a string or null,
 * returning null for any falsy input.
 *
 * @param value - The value to coerce.
 * @returns The original string or null.
 */
export function coerceNullableString(value: string | null | undefined): string | null {
  return value ?? null;
}

/**
 * Gets an existing entry from a map or creates and inserts a default value
 * using the provided factory function if the key is not present.
 *
 * @param map - The map to look up or insert into.
 * @param key - The key to look up.
 * @param create - Factory function called to produce the default value.
 * @returns The existing or newly created value.
 */
export function getOrCreateMapEntry<K, V>(map: Map<K, V>, key: K, create: () => V): V {
  const existing = map.get(key);
  if (existing !== undefined) {
    return existing;
  }

  const created = create();
  map.set(key, created);
  return created;
}
