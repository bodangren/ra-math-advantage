import { courseLessons, courseOf, lessonByCourseAndSlug } from "./lib/courses";
import { isCourseKey } from "../lib/courses/registry";
import { MASTERY_THRESHOLDS_DEFAULT } from "@math-platform/knowledge-space-core";
import { studentMarkdown } from "../lib/curriculum/student-language";
import { withQuizFeedback } from "../curriculum/im3/quiz-feedback";
import { independentExtensions } from "../curriculum/im3/independent-extensions";
import { normalizeSeedProps } from "../lib/activities/seed-props";
import { LESSON11_COMPONENT } from "../lib/activities/lesson-1-1-practice";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import { v, ConvexError, convexToJson } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { isSkippable } from "@math-platform/activity-runtime/phase-types";
import { activeLessonAssignments, isPublishedAuthoredEdition } from "./teacher/content_authoring";
import { coerceNullableString } from "./dashboardHelpers";
import {
  buildLatestPublishedLessonVersionMap,
  buildLessonPhaseProgress,
  buildPublishedUnitProgressRows,
  phaseAllowsProgress,
  resolveLatestPublishedLessonVersion,
} from "../lib/progress/published-curriculum";
import {
  loadFullCurriculumGraph,
  includeHistoricalEvidenceNodes,
  projectApprovedReadinessGraph,
} from "../lib/curriculum/skill-graph-loader";
import {
  projectStudentVisualization,
  type StudentVisualizationV1,
} from "@math-platform/knowledge-space-practice";
import {
  getSelectedWorkedAcknowledgementHandler,
  isIm3GraphPilotPublished,
  isSelectedWorkedActivity,
  loadLesson16QuizAuthority,
} from "./activities";
import {
  lesson16QuizPublicProps,
  LESSON_1_6_QUIZ_SEQUENCE,
  LESSON_1_6_QUIZ_SLUG,
} from "./lib/lesson_1_6_quiz";
import {
  IM3_QF_DRAFT_MAPPINGS,
  IM3_QF_NODE,
  quadraticFormulaPublicProps,
} from "../lib/activities/server-grading";
import {
  IM3_PILOT_NODE,
  IM3_TEACHER_LED_ACTIVITY_ID,
} from "../lib/practice/learning-evidence-pilot";
const IM3_SELECTED_LESSON_SLUG = "module-1-lesson-1";
const IM3_SELECTED_PHASE_NUMBER = 4;
const IM3_SELECTED_SECTION_SEQUENCE = 2;

async function projectDraftActivitySection(
  ctx: QueryCtx,
  content: Record<string, unknown>,
  selectedLesson16Quiz: boolean,
  selectedSourceSection: boolean,
): Promise<{ handled: boolean; content: Record<string, unknown> }> {
  const unavailable = () => {
    const {
      stableActivityId: _stableActivityId,
      masteryNodeId: _masteryNodeId,
      learningEvidenceMode: _learningEvidenceMode,
      srsEligible: _srsEligible,
      activityProps: _activityProps,
      ...storedContent
    } = content;
    return { ...storedContent, componentKey: "unavailable" };
  };
  const activityId = content.activityId
    ? ctx.db.normalizeId("activities", content.activityId as string)
    : null;
  const activity = activityId ? await ctx.db.get(activityId) : null;
  const claimsSelectedIdentity =
    selectedSourceSection ||
    activity?.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID ||
    content.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID ||
    content.masteryNodeId === IM3_PILOT_NODE;
  if (claimsSelectedIdentity) {
    if (!isIm3GraphPilotPublished() || !activity || !isSelectedWorkedActivity(activity))
      return { handled: true, content: unavailable() };
    return { handled: false, content };
  }
  if (selectedLesson16Quiz) {
    if (
      !activityId ||
      content.componentKey !== "comprehension-quiz" ||
      !(await loadLesson16QuizAuthority(ctx, activityId))
    )
      return { handled: true, content: unavailable() };
    return {
      handled: true,
      content: {
        activityId: content.activityId,
        componentKey: "comprehension-quiz",
        activityProps: lesson16QuizPublicProps(),
      },
    };
  }
  const mappings = Object.entries(IM3_QF_DRAFT_MAPPINGS).filter(
    ([, mapping]) => mapping.stableActivityId === activity?.stableActivityId,
  );
  const claimsQfIdentity =
    content.componentKey === "quadratic-formula" ||
    content.masteryNodeId === IM3_QF_NODE ||
    activity?.componentKey === "quadratic-formula" ||
    activity?.masteryNodeId === IM3_QF_NODE ||
    mappings.length > 0 ||
    content.stableActivityId === IM3_QF_DRAFT_MAPPINGS.guided_practice.stableActivityId ||
    content.stableActivityId === IM3_QF_DRAFT_MAPPINGS.independent_practice.stableActivityId;
  if (!claimsQfIdentity) return { handled: false, content };
  if (!activity || mappings.length !== 1) return { handled: true, content: unavailable() };
  const [mode, mapping] = mappings[0] as [
    keyof typeof IM3_QF_DRAFT_MAPPINGS,
    (typeof IM3_QF_DRAFT_MAPPINGS)[keyof typeof IM3_QF_DRAFT_MAPPINGS],
  ];
  const expectedProps = quadraticFormulaPublicProps(mode, mapping.seed);
  const valid =
    activity.componentKey === "quadratic-formula" &&
    activity.masteryNodeId === IM3_QF_NODE &&
    activity.srsEligible === false &&
    activity.approval?.status === "unreviewed" &&
    (activity.props as { presentationMode?: unknown }).presentationMode ===
      mapping.presentationMode &&
    JSON.stringify(convexToJson(activity.props as never)) ===
      JSON.stringify(convexToJson(expectedProps as never));
  if (!valid) return { handled: true, content: unavailable() };
  return {
    handled: true,
    content: {
      activityId: content.activityId,
      componentKey: activity.componentKey,
      stableActivityId: activity.stableActivityId,
      masteryNodeId: activity.masteryNodeId,
      learningEvidenceMode: mode,
      srsEligible: activity.srsEligible,
      activityProps: activity.props,
    },
  };
}

function isClassLesson(lesson: Doc<"lessons">) {
  return lesson.unitNumber === 0 || lesson.metadata?.authoringTeacherId !== undefined;
}

function lessonEdition(lesson: Doc<"lessons">, versions: Doc<"lesson_versions">[]) {
  if (isClassLesson(lesson)) {
    // Both reads use creation order, as in loadAuthoredLesson.
    const latestVersion = versions.at(-1);
    return isPublishedAuthoredEdition(lesson, latestVersion) ? { lesson, latestVersion } : null;
  }
  const shared = versions.filter((v) => v.teacherId === undefined);
  const latestVersion = resolveLatestPublishedLessonVersion(shared);
  if (!latestVersion && shared.length !== versions.length) return null;
  return { lesson, latestVersion, shared };
}

async function loadLessonEdition(ctx: QueryCtx, identifier: string, courseKey: string) {
  if (!isCourseKey(courseKey)) return null;
  let lesson = null;
  try {
    lesson = await ctx.db.get(identifier as Id<"lessons">);
  } catch {
    // A slug is not a Convex id.
  }
  lesson ??= await lessonByCourseAndSlug(ctx, courseKey, identifier);
  if (!lesson || courseOf(lesson) !== courseKey) return null;
  const versions = await ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
    .collect();
  return lessonEdition(lesson, versions);
}

async function studentLesson(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  identifier: string,
  requireAssignment = false,
  courseKey = "im3",
) {
  const edition = await loadLessonEdition(ctx, identifier, courseKey);
  if (!edition) return null;
  const author = edition.latestVersion?.teacherId;
  if (requireAssignment || author !== undefined) {
    if (!edition.latestVersion) return null;
    const assigned = await activeLessonAssignments(ctx, userId, edition.lesson._id, courseKey);
    const owners = assigned.get(edition.lesson._id);
    if (!owners || (author !== undefined && !owners.has(author))) return null;
  }
  return edition;
}

/** A locked match can be suggested later. Omit unavailable or ambiguous exercises. */
export async function independentPhaseReady(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  lesson: string,
  example: number,
  activity: Doc<"activities">,
  review = false,
): Promise<boolean | undefined> {
  if (
    !/^[1-9]\d*\.[1-9]\d*$/.test(lesson) ||
    !/^[1-9]\d?$/.test(String(example)) ||
    activity.componentKey !== LESSON11_COMPONENT ||
    activity.stableActivityId !== `math.im3.lesson.${lesson}.example-${example}.independent`
  )
    return;
  const [unit, order] = lesson.split(".").map(Number);
  const slug = `module-${unit}-lesson-${order}`;
  // Omit ambiguous records instead of selecting one by insertion order.
  const find = (key?: string) =>
    ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", key).eq("slug", slug))
      .take(2);
  const [course, duplicate] = [...(await find("im3")), ...(await find())];
  if (
    !course ||
    duplicate ||
    isClassLesson(course) ||
    course.unitNumber !== unit ||
    course.orderIndex !== order
  )
    return;
  const edition = await studentLesson(ctx, userId, course._id);
  if (!edition?.latestVersion || !edition.shared) return;
  const version = edition.latestVersion;
  if (
    edition.shared.some(
      (v) => v.status === "published" && v.version === version.version && v._id !== version._id,
    )
  )
    return;

  const phases: Doc<"phase_versions">[] = [];
  const published = ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id));
  for await (const phase of published) phases.push(phase);
  if (new Set(phases.map((p) => p.phaseNumber)).size !== phases.length) return;
  const extension = independentExtensions[`${lesson}-${example}`];
  const parent = extension?.after ?? example;
  const [target, other] = phases.filter(
    (phase) =>
      phase.phaseType === "independent_practice" &&
      phase.metadata?.[`lesson${unit}${order}Example`] === parent,
  );
  if (!target || other) return;
  const [first, second] = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version_and_sequence", (q) =>
      q.eq("phaseVersionId", target._id).eq("sequenceOrder", 1),
    )
    .take(2);
  if (
    !first ||
    second ||
    first.sectionType !== "activity" ||
    !("componentKey" in first.content) ||
    first.content.componentKey !== LESSON11_COMPONENT
  )
    return;
  if (extension) {
    const stable = `math.im3.lesson.${lesson}.example-${parent}.independent`;
    const [original, duplicate] = await ctx.db
      .query("activities")
      .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stable))
      .take(2);
    if (
      !original ||
      duplicate ||
      original.componentKey !== LESSON11_COMPONENT ||
      original._id !== first.content.activityId
    )
      return;
  } else if (first.content.activityId !== activity._id) return;

  // The review link resolves by activity. Two published matches have no unique destination.
  const links = ctx.db
    .query("phase_sections")
    .withIndex("by_content_activityId", (q) => q.eq("content.activityId", activity._id));
  let found = false;
  for await (const link of links) {
    if (!phases.some((p) => p._id === link.phaseVersionId)) continue;
    if (
      found ||
      link.phaseVersionId !== target._id ||
      link.sectionType !== "activity" ||
      !("componentKey" in link.content) ||
      link.content.componentKey !== LESSON11_COMPONENT
    )
      return;
    if (extension) {
      if (!Number.isSafeInteger(link.sequenceOrder) || link.sequenceOrder <= 1) return;
      const sections = await ctx.db
        .query("phase_sections")
        .withIndex("by_phase_version_and_sequence", (q) =>
          q.eq("phaseVersionId", target._id).eq("sequenceOrder", link.sequenceOrder),
        )
        .take(2);
      if (sections.length !== 1) return;
    } else if (link.sequenceOrder !== 1) return;
    found = true;
  }
  if (!found) return;

  const relevant = phases.filter((p) => p.phaseNumber <= target.phaseNumber);
  const rows = await Promise.all(
    relevant.map((phase) =>
      ctx.db
        .query("student_progress")
        .withIndex("by_user_and_phase", (q) => q.eq("userId", userId).eq("phaseId", phase._id))
        .take(2),
    ),
  );
  if (rows.some((matches) => matches.length > 1)) return;
  const progressRows = rows.flat();
  if (progressRows.some((p) => p.phaseId === target._id && p.status === "skipped")) return;
  const status = buildLessonPhaseProgress({ phases: relevant, progressRows }).at(-1)?.status;
  if (status === "locked") return false;
  if ((extension || review) && status === "completed") return true;
  if (status === "current" || status === "available") return true;
}

/**
 * Convex internalQuery wrapper: get dashboard data.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const getDashboardData = internalQuery({
  args: { userId: v.id("profiles"), courseKey: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const allLessons = await courseLessons(ctx, args.courseKey ?? "im3");
    if (allLessons.length === 0) return [];

    const [lessonVersions, phaseVersions, userProgress, assigned] = await Promise.all([
      ctx.db.query("lesson_versions").collect(),
      ctx.db.query("phase_versions").collect(),
      ctx.db
        .query("student_progress")
        .withIndex("by_user", (q) => q.eq("userId", args.userId))
        .collect(),
      activeLessonAssignments(ctx, args.userId, undefined, args.courseKey),
    ]);

    const versionsByLesson = new Map<Id<"lessons">, Doc<"lesson_versions">[]>();
    for (const version of lessonVersions) {
      const versions = versionsByLesson.get(version.lessonId) ?? [];
      versions.push(version);
      versionsByLesson.set(version.lessonId, versions);
    }
    const visible = [];
    const editions = [];
    for (const lesson of allLessons) {
      const edition = lessonEdition(lesson, versionsByLesson.get(lesson._id) ?? []);
      if (!edition) continue;
      const version = edition.latestVersion;
      if (version?.teacherId !== undefined && !assigned.get(lesson._id)?.has(version.teacherId))
        continue;
      visible.push(lesson);
      if (version) editions.push(version);
    }
    const published = buildLatestPublishedLessonVersionMap(editions);
    const units = buildPublishedUnitProgressRows({
      lessons: visible.map((lesson) => ({
        ...lesson,
        description: coerceNullableString(lesson.description),
      })),
      lessonVersions: editions,
      phaseVersions,
      progressRows: userProgress,
    });

    // The solver grade still counts as saved work after the student skips Explore.
    const solver = units
      .flatMap((unit) => unit.lessons)
      .find((lesson) => lesson.slug === "module-1-lesson-4");
    if (solver && !solver.hasSavedWork && solver.nextPhaseNumber !== undefined) {
      const version = published.get(solver.id);
      const first = phaseVersions.find(
        (p) => p.lessonVersionId === version?._id && p.phaseNumber === 1,
      );
      if (first?.phaseType === "explore") {
        const sections = (
          await ctx.db
            .query("phase_sections")
            .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", first._id))
            .collect()
        ).filter((section) => section.sequenceOrder === 2);
        const content = sections[0]?.content as
          | { activityId?: unknown; componentKey?: unknown }
          | undefined;
        if (
          sections.length === 1 &&
          sections[0].sectionType === "activity" &&
          content?.componentKey === "step-by-step-solver" &&
          typeof content.activityId === "string"
        ) {
          const id = ctx.db.normalizeId("activities", content.activityId);
          const activity = id && (await ctx.db.get(id));
          if (activity?.componentKey === content.componentKey) {
            solver.hasSavedWork = !!(await readSavedLessonActivity(
              ctx,
              args.userId,
              solver.slug,
              first.phaseType,
              activity,
            ));
          }
        }
      }
    }
    return units.map((unit) => ({
      ...unit,
      lessons: unit.lessons.map((lesson) => ({
        ...lesson,
        ...(assigned.has(lesson.id) && published.has(lesson.id)
          ? { isAssigned: true as const }
          : {}),
      })),
    }));
  },
});

type SavedLessonActivity = { activityId: Id<"activities">; score: number; maxScore: number };

// Restore only the known solver and quiz in their published phases.
async function readSavedLessonActivity(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  lessonSlug: string,
  phaseType: string,
  activity: Doc<"activities">,
): Promise<SavedLessonActivity | undefined> {
  const partIds =
    lessonSlug === "module-1-lesson-4" &&
    phaseType === "explore" &&
    activity.componentKey === "step-by-step-solver"
      ? ["step_0", "step_1"]
      : lessonSlug === "module-7-lesson-3" &&
          phaseType === "discourse" &&
          activity.componentKey === "comprehension-quiz"
        ? ["q1", "q2"]
        : null;
  if (
    !partIds ||
    activity.approval !== undefined ||
    activity.stableActivityId !== undefined ||
    activity.masteryNodeId !== undefined ||
    activity.learningEvidenceMode !== undefined ||
    activity.srsEligible === true ||
    !activity.gradingConfig ||
    !("autoGrade" in activity.gradingConfig) ||
    activity.gradingConfig.autoGrade !== true
  ) {
    return;
  }

  const row = await ctx.db
    .query("activity_submissions")
    .withIndex("by_user_activity_attempt_ordinal", (q) =>
      q.eq("userId", userId).eq("activityId", activity._id),
    )
    .order("desc")
    .first();
  if (!row) return;

  const { submissionData: data, score, maxScore } = row;
  if (
    row.userId === userId &&
    row.activityId === activity._id &&
    row.masteryContractVersion === undefined &&
    row.gradedAt !== undefined &&
    Number.isFinite(row.gradedAt) &&
    row.gradedAt >= activity.updatedAt &&
    row.attemptOrdinal !== undefined &&
    Number.isSafeInteger(row.attemptOrdinal) &&
    row.attemptOrdinal > 0 &&
    data.contractVersion === "practice.v1" &&
    data.activityId === activity._id &&
    data.attemptNumber === row.attemptOrdinal &&
    data.status === "graded" &&
    data.mode === "independent_practice" &&
    score === data.parts.filter((part) => part.isCorrect === true).length &&
    maxScore === partIds.length &&
    data.parts.length === partIds.length &&
    partIds.every((partId) =>
      data.parts.some(
        (part) =>
          part.partId === partId &&
          typeof part.rawAnswer === "string" &&
          part.rawAnswer.trim().length > 0 &&
          typeof part.isCorrect === "boolean" &&
          part.score === Number(part.isCorrect) &&
          part.maxScore === 1,
      ),
    )
  ) {
    return { activityId: activity._id, score, maxScore };
  }
}

/**
 * Convex internalQuery wrapper: get lesson progress.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const getLessonProgress = internalQuery({
  args: {
    userId: v.id("profiles"),
    courseKey: v.optional(v.string()),
    lessonIdentifier: v.string(), // slug or id
  },
  handler: async (ctx, args) => {
    const edition = await studentLesson(
      ctx,
      args.userId,
      args.lessonIdentifier,
      false,
      args.courseKey,
    );
    if (!edition) return null;
    const { lesson, latestVersion } = edition;
    if (!latestVersion)
      return {
        lessonTitle: lesson.title,
        unitNumber: lesson.unitNumber,
        lessonNumber: lesson.orderIndex,
        phases: [],
      };

    // 3. Get phases for this version
    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", latestVersion._id))
      .collect();

    // 4. Get student progress
    const userProgress = await ctx.db
      .query("student_progress")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const progressRows = buildLessonPhaseProgress({ phases, progressRows: userProgress });
    const activeProgress = progressRows.find(
      (phase) => phase.status === "current" || phase.status === "available",
    );
    let savedActivity: SavedLessonActivity | undefined;

    // 5. Fetch sections for each phase (batched via Promise.all)
    const phaseIds = phases.map((p) => p._id);
    const allSections = await Promise.all(
      phaseIds.map((phaseId) =>
        ctx.db
          .query("phase_sections")
          .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phaseId))
          .collect(),
      ),
    );
    const exampleKey = `lesson${lesson.unitNumber}${lesson.orderIndex}Example`;
    const contentByPhaseId = new Map<
      string,
      {
        title?: string;
        exampleNumber?: number;
        sections: { id: string; sequenceOrder: number; sectionType: string; content: unknown }[];
      }
    >();
    for (let i = 0; i < phaseIds.length; i++) {
      const phaseId = phaseIds[i];
      const phase = phases[i];
      const orderedSections = allSections[i].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
      const restoreSavedActivity =
        activeProgress?.phaseId === phaseId &&
        orderedSections.filter((section) => section.sequenceOrder === 2).length === 1;
      const sections = await Promise.all(
        orderedSections.map(async (section) => {
          const originalSection = {
            id: section._id,
            sequenceOrder: section.sequenceOrder,
            sectionType: section.sectionType,
            content: section.content,
          };
          if (
            section.sectionType === "text" &&
            section.sequenceOrder === 1 &&
            lesson.slug === `module-${lesson.unitNumber}-lesson-${lesson.orderIndex}` &&
            (phase.phaseType === "explore" || phase.phaseType === "worked_example") &&
            "markdown" in section.content &&
            typeof section.content.markdown === "string"
          ) {
            const markdown = studentMarkdown(
              `${lesson.unitNumber}.${lesson.orderIndex}`,
              phase.phaseType,
              section.content.markdown,
            );
            return { ...originalSection, content: { ...section.content, markdown } };
          }
          const isLesson16QuizSection =
            lesson.slug === LESSON_1_6_QUIZ_SLUG &&
            phase.phaseType === "discourse" &&
            section.sequenceOrder === LESSON_1_6_QUIZ_SEQUENCE;
          const isLesson16QuizActivity =
            lesson.slug === LESSON_1_6_QUIZ_SLUG &&
            section.sectionType === "activity" &&
            (isLesson16QuizSection ||
              (section.content as { componentKey?: unknown }).componentKey ===
                "comprehension-quiz");
          const isSelectedSourceSection =
            lesson.slug === IM3_SELECTED_LESSON_SLUG &&
            phase.metadata?.lesson11Example === undefined &&
            phase.phaseNumber === IM3_SELECTED_PHASE_NUMBER &&
            section.sectionType === "activity" &&
            section.sequenceOrder === IM3_SELECTED_SECTION_SEQUENCE;
          if (
            section.sectionType === "activity" &&
            typeof section.content === "object" &&
            section.content !== null &&
            !Array.isArray(section.content)
          ) {
            if (isLesson16QuizActivity && !isLesson16QuizSection) {
              return {
                ...originalSection,
                content: {
                  activityId: (section.content as { activityId?: unknown }).activityId,
                  componentKey: "unavailable",
                },
              };
            }
            const projected = await projectDraftActivitySection(
              ctx,
              section.content as Record<string, unknown>,
              isLesson16QuizSection,
              isSelectedSourceSection,
            );
            if (projected.handled) return { ...originalSection, content: projected.content };
            if (isLesson16QuizActivity) return originalSection;
          }
          const sectionContent =
            typeof section.content === "object" &&
            section.content !== null &&
            !Array.isArray(section.content)
              ? (section.content as Record<string, unknown>)
              : null;
          const hasSelectedClaim =
            isSelectedSourceSection ||
            sectionContent?.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID ||
            sectionContent?.masteryNodeId === IM3_PILOT_NODE;
          const unavailableSelectedSection = () => ({
            ...originalSection,
            content: {
              activityId:
                typeof (section.content as { activityId?: unknown })?.activityId === "string"
                  ? (section.content as { activityId: string }).activityId
                  : "",
              componentKey: "unavailable",
            },
          });
          if (
            section.sectionType !== "activity" ||
            typeof section.content !== "object" ||
            section.content === null ||
            Array.isArray(section.content)
          ) {
            return originalSection;
          }

          const activityId = (section.content as { activityId?: unknown }).activityId;
          if (typeof activityId !== "string") {
            return hasSelectedClaim ? unavailableSelectedSection() : originalSection;
          }
          const normalizedActivityId = ctx.db.normalizeId("activities", activityId);
          if (!normalizedActivityId) {
            return hasSelectedClaim ? unavailableSelectedSection() : originalSection;
          }
          const activity = await ctx.db.get(normalizedActivityId);
          if (!activity) {
            return hasSelectedClaim ? unavailableSelectedSection() : originalSection;
          }
          const isSelectedPhysicalActivity =
            activity.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID;
          if (
            (hasSelectedClaim || isSelectedPhysicalActivity) &&
            (!isIm3GraphPilotPublished() || !isSelectedWorkedActivity(activity))
          )
            return unavailableSelectedSection();

          if (
            restoreSavedActivity &&
            section.sequenceOrder === 2 &&
            sectionContent?.componentKey === activity.componentKey
          ) {
            savedActivity = await readSavedLessonActivity(
              ctx,
              args.userId,
              lesson.slug,
              phase.phaseType,
              activity,
            );
          }

          const props = normalizeSeedProps(activity.componentKey, activity.props);
          // Keep the authored fields intact for saved work and grading.
          if (
            activity.componentKey === LESSON11_COMPONENT &&
            phase.phaseType === "independent_practice" &&
            "fields" in activity.props &&
            activity.props.fields
          ) {
            props.fields = activity.props.fields.map(({ hint: _hint, ...field }) => field);
          }
          return {
            ...originalSection,
            content: {
              ...(section.content as Record<string, unknown>),
              ...(isSelectedSourceSection ? { componentKey: activity.componentKey } : {}),
              activityProps: withQuizFeedback(activity.componentKey, props),
              ...(activity.stableActivityId === undefined
                ? {}
                : { stableActivityId: activity.stableActivityId }),
              ...(activity.masteryNodeId === undefined
                ? {}
                : { masteryNodeId: activity.masteryNodeId }),
              ...(activity.learningEvidenceMode === undefined
                ? {}
                : { learningEvidenceMode: activity.learningEvidenceMode }),
              ...(activity.srsEligible === undefined ? {} : { srsEligible: activity.srsEligible }),
            },
          };
        }),
      );
      const example: unknown = phase.metadata?.[exampleKey];
      contentByPhaseId.set(phaseId, {
        title: phase.title,
        ...(typeof example === "number" && Number.isSafeInteger(example) && example > 0
          ? { exampleNumber: example }
          : {}),
        sections,
      });
    }

    return {
      lessonTitle: latestVersion.title ?? lesson.title,
      unitNumber: lesson.unitNumber,
      lessonNumber: lesson.orderIndex,
      phases: progressRows.map((p) => ({
        ...p,
        ...(contentByPhaseId.get(p.phaseId) ?? { sections: [] }),
        ...(p.phaseId === activeProgress?.phaseId && savedActivity ? { savedActivity } : {}),
      })),
    };
  },
});

/** Find the first later published course lesson with unfinished work for this student. */
export const getNextLesson = internalQuery({
  args: {
    userId: v.id("profiles"),
    unitNumber: v.number(),
    lessonNumber: v.number(),
    courseKey: v.optional(v.string()),
  },
  returns: v.union(v.null(), v.object({ slug: v.string(), title: v.string(), number: v.string() })),
  handler: async (ctx, { userId, unitNumber, lessonNumber, courseKey }) => {
    if (unitNumber <= 0) return null;
    const lessons = await courseLessons(ctx, courseKey ?? "im3");
    for (const lesson of lessons) {
      if (lesson.unitNumber < unitNumber) continue;
      if (isClassLesson(lesson)) continue;
      if (lesson.unitNumber === unitNumber && lesson.orderIndex <= lessonNumber) continue;
      const versions = ctx.db
        .query("lesson_versions")
        .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lesson._id))
        .order("desc");
      for await (const version of versions) {
        if (version.status !== "published" || version.teacherId !== undefined) continue;
        const phases = ctx.db
          .query("phase_versions")
          .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id));
        for await (const phase of phases) {
          const progress = await ctx.db
            .query("student_progress")
            .withIndex("by_user_and_phase", (q) => q.eq("userId", userId).eq("phaseId", phase._id))
            .unique();
          if (!phaseAllowsProgress(phase.phaseType, progress?.status))
            return {
              slug: lesson.slug,
              title: version.title ?? lesson.title,
              number: lesson.unitNumber + "." + lesson.orderIndex,
            };
        }
        // A finished or empty current edition must not reopen an older edition.
        break;
      }
    }
    return null;
  },
});

async function requireEarlierPhases(
  ctx: Pick<QueryCtx, "db">,
  userId: Id<"profiles">,
  phase: Doc<"phase_versions">,
) {
  const phases = ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version_and_phase", (q) =>
      q.eq("lessonVersionId", phase.lessonVersionId),
    );
  for await (const earlier of phases) {
    if (earlier.phaseNumber >= phase.phaseNumber) break;
    const progress = await ctx.db
      .query("student_progress")
      .withIndex("by_user_and_phase", (q) => q.eq("userId", userId).eq("phaseId", earlier._id))
      .unique();
    if (!phaseAllowsProgress(earlier.phaseType, progress?.status))
      throw new ConvexError("phase_locked");
  }
}

/**
 * Convex internalMutation wrapper: complete phase.
 * @returns {Promise<unknown>} The wrapper result.
 * @throws {ConvexError} Thrown if the lesson, published version, or phase is not found.
 */
export const completePhase = internalMutation({
  args: {
    userId: v.id("profiles"),
    lessonId: v.string(), // slug or id
    phaseNumber: v.number(),
    timeSpent: v.number(),
    idempotencyKey: v.string(),
  },
  returns: v.union(
    v.object({ success: v.boolean(), alreadyCompleted: v.boolean() }),
    v.object({ success: v.boolean(), nextPhaseUnlocked: v.boolean() }),
  ),
  handler: async (ctx, args) => {
    const edition = await studentLesson(ctx, args.userId, args.lessonId);
    if (!edition) throw new ConvexError("Lesson not found");
    const { lesson, latestVersion } = edition;
    if (!latestVersion) throw new ConvexError("Published lesson version not found");

    // 2. Find the requested phase.
    const phase = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version_and_phase", (q) =>
        q.eq("lessonVersionId", latestVersion._id).eq("phaseNumber", args.phaseNumber),
      )
      .unique();
    if (!phase) throw new ConvexError("Phase not found");

    const existingByKey = await ctx.db
      .query("student_progress")
      .withIndex("by_user_and_idempotency_key", (q) =>
        q.eq("userId", args.userId).eq("idempotencyKey", args.idempotencyKey),
      )
      .unique();

    if (existingByKey) {
      if (
        existingByKey.status === "completed" &&
        existingByKey.phaseId === phase._id &&
        existingByKey.timeSpentSeconds === args.timeSpent
      ) {
        return { success: true, alreadyCompleted: true };
      }
      throw new ConvexError("idempotency_conflict");
    }

    // Preserve the ordinary completion behavior for every phase.
    const existing = await ctx.db
      .query("student_progress")
      .withIndex("by_user_and_phase", (q) => q.eq("userId", args.userId).eq("phaseId", phase._id))
      .unique();

    if (existing?.status === "completed") {
      if (existing.idempotencyKey !== args.idempotencyKey) {
        throw new ConvexError("phase_already_completed");
      }
      return { success: true, alreadyCompleted: true };
    }

    await requireEarlierPhases(ctx, args.userId, phase);

    const isSelectedWorkedPhase =
      lesson.slug === IM3_SELECTED_LESSON_SLUG &&
      phase.metadata?.lesson11Example === undefined &&
      phase.phaseNumber === IM3_SELECTED_PHASE_NUMBER;
    if (isSelectedWorkedPhase) {
      const sections = await ctx.db
        .query("phase_sections")
        .withIndex("by_phase_version", (query) => query.eq("phaseVersionId", phase._id))
        .collect();
      const activities = await Promise.all(
        sections
          .filter((section) => section.sectionType === "activity")
          .map(async (section) => {
            const activityId =
              typeof section.content === "object" &&
              section.content !== null &&
              !Array.isArray(section.content)
                ? (section.content as { activityId?: unknown }).activityId
                : null;
            const normalizedActivityId =
              typeof activityId === "string" ? ctx.db.normalizeId("activities", activityId) : null;
            return normalizedActivityId ? ctx.db.get(normalizedActivityId) : null;
          }),
      );
      const selectedActivities = activities.filter(
        (activity) => activity && isSelectedWorkedActivity(activity),
      );
      const selectedActivity = selectedActivities[0];
      if (!selectedActivity || selectedActivities.length !== 1) {
        throw new ConvexError("Selected Worked activity is not available");
      }
      const acknowledgement = await getSelectedWorkedAcknowledgementHandler(ctx, {
        userId: args.userId,
        activityId: selectedActivity._id,
      });
      if (!acknowledgement?.acknowledged) {
        throw new ConvexError("Selected Worked acknowledgement is required");
      }
    }

    if (
      typeof phase.metadata?.[`lesson${lesson.unitNumber}${lesson.orderIndex}Example`] ===
        "number" &&
      (phase.phaseType === "guided_practice" || phase.phaseType === "independent_practice")
    ) {
      const section = await ctx.db
        .query("phase_sections")
        .withIndex("by_phase_version_and_sequence", (q) =>
          q.eq("phaseVersionId", phase._id).eq("sequenceOrder", 1),
        )
        .unique();
      const activityId =
        section?.sectionType === "activity" &&
        "componentKey" in section.content &&
        section.content.componentKey === LESSON11_COMPONENT
          ? ctx.db.normalizeId("activities", section.content.activityId)
          : undefined;
      const submission =
        activityId &&
        (await ctx.db
          .query("activity_submissions")
          .withIndex("by_user_activity_attempt_ordinal", (q) =>
            q.eq("userId", args.userId).eq("activityId", activityId),
          )
          .order("desc")
          .first());
      if (
        !submission ||
        submission.submissionData.status !== "graded" ||
        submission.submissionData.mode !== phase.phaseType
      ) {
        throw new ConvexError("Submit your practice responses before continuing.");
      }
    }

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        status: "completed",
        completedAt: now,
        timeSpentSeconds: (existing.timeSpentSeconds ?? 0) + args.timeSpent,
        idempotencyKey: args.idempotencyKey,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("student_progress", {
        userId: args.userId,
        phaseId: phase._id,
        status: "completed",
        startedAt: now - args.timeSpent * 1000,
        completedAt: now,
        timeSpentSeconds: args.timeSpent,
        idempotencyKey: args.idempotencyKey,
        createdAt: now,
        updatedAt: now,
      });
    }

    return {
      success: true,
      nextPhaseUnlocked: true, // Simplified for now
    };
  },
});

/**
 * Convex internalMutation wrapper: skip phase.
 * @returns {Promise<unknown>} The wrapper result.
 * @throws {ConvexError} Thrown if the lesson, published version, or phase is not found.
 */
export const skipPhase = internalMutation({
  args: {
    userId: v.id("profiles"),
    lessonId: v.string(),
    phaseNumber: v.number(),
    idempotencyKey: v.string(),
  },
  returns: v.union(
    v.object({ success: v.boolean(), alreadySkipped: v.boolean() }),
    v.object({ success: v.boolean(), nextPhaseUnlocked: v.boolean() }),
  ),
  handler: async (ctx, args) => {
    const edition = await studentLesson(ctx, args.userId, args.lessonId);
    if (!edition) throw new ConvexError("Lesson not found");
    const { latestVersion } = edition;
    if (!latestVersion) throw new ConvexError("Published lesson version not found");

    // 3. Find specific phase
    const phase = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version_and_phase", (q) =>
        q.eq("lessonVersionId", latestVersion._id).eq("phaseNumber", args.phaseNumber),
      )
      .unique();
    if (!phase) throw new ConvexError("Phase not found");

    if (!isSkippable(phase.phaseType)) throw new ConvexError("phase_required");

    const existingByKey = await ctx.db
      .query("student_progress")
      .withIndex("by_user_and_idempotency_key", (q) =>
        q.eq("userId", args.userId).eq("idempotencyKey", args.idempotencyKey),
      )
      .unique();
    if (
      existingByKey &&
      (existingByKey.phaseId !== phase._id || existingByKey.status !== "skipped")
    ) {
      throw new ConvexError("idempotency_conflict");
    }

    // 4. Check idempotency
    const existing = await ctx.db
      .query("student_progress")
      .withIndex("by_user_and_phase", (q) => q.eq("userId", args.userId).eq("phaseId", phase._id))
      .unique();

    if (existing?.status === "completed") throw new ConvexError("phase_already_completed");
    await requireEarlierPhases(ctx, args.userId, phase);
    if (existing?.status === "skipped") {
      return { success: true, alreadySkipped: true };
    }

    const now = Date.now();

    // 5. Update or create progress
    if (existing) {
      await ctx.db.patch(existing._id, {
        status: "skipped",
        updatedAt: now,
        idempotencyKey: args.idempotencyKey,
      });
    } else {
      await ctx.db.insert("student_progress", {
        userId: args.userId,
        phaseId: phase._id,
        status: "skipped",
        startedAt: now,
        idempotencyKey: args.idempotencyKey,
        createdAt: now,
        updatedAt: now,
      });
    }

    return {
      success: true,
      nextPhaseUnlocked: true,
    };
  },
});

interface ChatbotPhase {
  phaseNumber: number;
  title: string;
  sections: Array<{
    sectionType: string;
    content: {
      markdown?: string;
    };
  }>;
}

interface ChatbotLessonData {
  lessonTitle: string;
  unitTitle: string;
  learningObjectives: string[];
  phases: ChatbotPhase[];
}

/**
 * Convex internalQuery wrapper: get lesson for chatbot.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const getLessonForChatbot = internalQuery({
  args: { studentId: v.id("profiles"), lessonIdentifier: v.string() },
  handler: async (ctx, args): Promise<ChatbotLessonData | null> => {
    const edition = await studentLesson(ctx, args.studentId, args.lessonIdentifier, true);
    if (!edition) return null;
    const { lesson, latestVersion } = edition;
    if (!latestVersion) return null;

    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", latestVersion._id))
      .collect();

    phases.sort((a, b) => a.phaseNumber - b.phaseNumber);

    const phasesWithSections: ChatbotPhase[] = [];
    const phaseIds = phases.map((p) => p._id);
    const allSections = await Promise.all(
      phaseIds.map((phaseId) =>
        ctx.db
          .query("phase_sections")
          .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phaseId))
          .collect(),
      ),
    );
    phases.forEach((phase, i) => {
      const sections = allSections[i];
      sections.sort((a, b) => a.sequenceOrder - b.sequenceOrder);

      phasesWithSections.push({
        phaseNumber: phase.phaseNumber,
        title: coerceNullableString(phase.title) ?? "",
        sections: sections.map((s) => ({
          sectionType: s.sectionType,
          content: s.content as { markdown?: string },
        })),
      });
    });

    const unitTitle = `Unit ${lesson.unitNumber}`;

    return {
      lessonTitle: latestVersion.title ?? lesson.title,
      unitTitle,
      learningObjectives: (lesson.learningObjectives ?? []).map((s) => s.trim()).filter(Boolean),
      phases: phasesWithSections,
    };
  },
});

/**
 * Convex internalQuery wrapper: is student actively enrolled.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const isStudentActivelyEnrolled = internalQuery({
  args: { studentId: v.id("profiles"), courseKey: v.optional(v.string()) },
  returns: v.boolean(),
  handler: async (ctx, args): Promise<boolean> => {
    const courseKey = args.courseKey ?? "im3";
    if (!isCourseKey(courseKey)) return false;
    const enrollments = ctx.db
      .query("class_enrollments")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId));
    for await (const enrollment of enrollments) {
      if (enrollment.status !== "active") continue;
      const section = await ctx.db.get(enrollment.classId);
      if (section && !section.archived && courseOf(section) === courseKey) return true;
    }
    return false;
  },
});

/**
 * Convex internalQuery wrapper: is student enrolled in class for lesson.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const isStudentEnrolledInClassForLesson = internalQuery({
  args: {
    studentId: v.id("profiles"),
    lessonId: v.string(),
  },
  handler: async (ctx, args): Promise<boolean> => {
    return (await studentLesson(ctx, args.studentId, args.lessonId, true)) !== null;
  },
});

/**
 * Computes the student visualization payload for the IM3 dashboard.
 *
 * Loads the full curriculum skill graph from JSON (no persisted graph table — per
 * `apps/math/convex/schema.ts` and the next-skill-planner
 * test-strategy §3), the student's `placement_results` to derive
 * `learnerState`, and the active `student_misconception_state` rows for the
 * active-misconception count.
 *
 * Exported as a named function so the IM3 mock-ctx tests can call it
 * directly without `convex-test` (see
 * `apps/math/__tests__/convex/studentVisualization.test.ts`).
 * The Convex query (`getStudentVisualization`) delegates here.
 *
 * @param {QueryCtx} ctx - The Convex query context.
 * @param {{ userId: Id<"profiles"> }} args - The student profile id.
 * @returns {Promise<StudentVisualizationV1>} The visualization payload,
 *   validated against `studentVisualizationV1Schema`.
 */
export async function getStudentVisualizationHandler(
  ctx: QueryCtx,
  args: { userId: Id<"profiles"> },
): Promise<StudentVisualizationV1> {
  const fullGraph = loadFullCurriculumGraph();

  const placements = await ctx.db
    .query("placement_results")
    .withIndex("by_student", (q) => q.eq("studentId", args.userId))
    .collect();

  const learnerState: Record<string, "mastered" | "ready" | "blocked"> = {};
  for (const p of placements) {
    if (!Number.isFinite(p.masteryEstimate) || p.masteryEstimate < 0 || p.masteryEstimate > 1)
      continue;
    if (p.confidence === "medium" && p.masteryEstimate >= MASTERY_THRESHOLDS_DEFAULT.masteryEnter) {
      learnerState[p.nodeId] = "mastered";
    } else if (p.masteryEstimate >= 0.3) {
      learnerState[p.nodeId] = "ready";
    } else {
      learnerState[p.nodeId] = "blocked";
    }
  }

  const historicalNodeIds = new Set(
    Object.entries(learnerState)
      .filter(([, state]) => state === "mastered")
      .map(([nodeId]) => nodeId),
  );
  const { nodes, edges } = includeHistoricalEvidenceNodes(
    projectApprovedReadinessGraph(fullGraph),
    fullGraph,
    historicalNodeIds,
  );

  const misconceptions = await ctx.db
    .query("student_misconception_state")
    .withIndex("by_student_status", (q) => q.eq("studentId", args.userId).eq("status", "active"))
    .collect();

  const activeMisconceptionSlugs = misconceptions.map((m) => m.misconceptionId);

  return projectStudentVisualization(nodes, edges, learnerState, {
    activeMisconceptionSlugs,
  });
}

/**
 * Computes the student visualization payload for the IM3 dashboard.
 *
 * Loads the full curriculum skill graph from JSON (no persisted graph table — per
 * `apps/math/convex/schema.ts` and the next-skill-planner
 * test-strategy §3), the student's `placement_results` to derive
 * `learnerState`, and the active `student_misconception_state` rows for the
 * active-misconception count.
 *
 * Exported as a named function so the IM3 mock-ctx tests can call it
 * directly without `convex-test` (see
 * `apps/math/__tests__/convex/studentVisualization.test.ts`).
 * The Convex query (`getStudentVisualization`) delegates here.
 *
 * @param {QueryCtx} ctx - The Convex query context.
 * @param {{ userId: Id<"profiles"> }} args - The student profile id.
 * @returns {Promise<StudentVisualizationV1>} The visualization payload,
 *   validated against `studentVisualizationV1Schema`.
 */
export const getStudentVisualization = internalQuery({
  args: { userId: v.id("profiles") },
  handler: getStudentVisualizationHandler,
});
