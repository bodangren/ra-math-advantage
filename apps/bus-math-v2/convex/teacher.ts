import type { UnitRetest } from "../lib/teacher/submission-detail";
import {
  dashboardLessons,
  latestLessonVersions,
  publishedPhases,
  isUnitTestPart,
} from "./dashboardHelpers";
import { internalQuery, type QueryCtx } from "./_generated/server";
import {
  activeProfile,
  classRoster,
  getAuthorizedTeacher,
  assignedStudent,
  listAssignedStudents,
  type AssignedStudent,
} from "./roster";
import {
  BM2_ACCOUNTING_EQUATION_EVENT_ACTIVITIES,
  getBm2AccountingEquationEventActivity,
} from "../lib/practice/drafts/accounting-equation-event";
import { isCapstoneWorkbook, teacherWorkbookReview } from "./workbookReview";
import { capstoneSlug } from "../lib/curriculum/capstone-calendar";
import { summarizeClassSkills } from "./skillProgress";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { isCorrectAnswer } from "../lib/assessments/numeric-answer";
import { buildDeterministicSummary } from "../lib/practice/error-analysis";
import { assembleCourseOverviewRows } from "../lib/teacher/course-overview";
import {
  assembleGradebookRows,
  isEarlierAttempt,
  type RawActivitySubmission,
} from "../lib/teacher/gradebook";
import {
  assembleCompetencyHeatmapRows,
  assembleStudentCompetencyDetail,
} from "../lib/teacher/competency-heatmap";
import {
  buildPublishedLessonPhaseIdsByLessonId,
  buildPublishedProgressSnapshot,
  buildPublishedUnitProgressRows,
  resolveLatestPublishedLessonVersion,
} from "../lib/progress/published-curriculum";

/** Read the activity links from the published phase, including incomplete work. */
async function listPhaseActivityIds(
  ctx: QueryCtx,
  phaseId: Id<"phase_versions">,
  requiredIds?: Set<string>,
): Promise<Id<"activities">[]> {
  const sections = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phaseId))
    .collect();
  return sections
    .filter(
      (section) =>
        section.sectionType === "activity" && typeof section.content.activityId === "string",
    )
    .map((section) => {
      if (section.content.required === true) requiredIds?.add(section.content.activityId);
      return section.content.activityId as Id<"activities">;
    });
}

interface TeacherStudentDetailUnitRow {
  unitNumber: number;
  unitTitle: string;
  lessons: Array<{
    id: string;
    unitNumber: number;
    title: string;
    slug: string;
    description: string | null;
    totalPhases: number;
    completedPhases: number;
    progressPercentage: number;
  }>;
}

interface PracticeSubmissionEvidence {
  contractVersion?: string;
  activityId?: string;
  mode?: string;
  status?: string;
  attemptNumber?: number;
  submittedAt?: string;
  answers?: Record<string, unknown>;
  parts?: Array<Record<string, unknown>>;
  artifact?: Record<string, unknown>;
  interactionHistory?: unknown[];
  analytics?: Record<string, unknown>;
  studentFeedback?: string;
  teacherSummary?: string;
}

interface SubmissionEvidence {
  kind: "spreadsheet" | "practice";
  submissionId?: string;
  retest?: UnitRetest;
  earlierAttempt?: boolean;
  stableActivityId?: string;
  teacherVerified?: boolean;
  activityId: string;
  activityTitle: string;
  earlierVersion?: number;
  componentKey: string;
  submittedAt: string;
  spreadsheetData?: unknown;
  attemptId?: string;
  validationResult?: Doc<"spreadsheet_submission_attempts">["validationResult"];
  review?: ReturnType<typeof teacherWorkbookReview>;
  submissionData?: PracticeSubmissionEvidence | Record<string, unknown>;
  attemptNumber?: number;
  score?: number | null;
  maxScore?: number | null;
  feedback?: string | null;
}

const DEFAULT_PHASE_NAMES: Record<number, string> = {
  1: "Hook",
  2: "Introduction",
  3: "Guided Practice",
  4: "Independent Practice",
  5: "Assessment",
  6: "Closing",
};

/**
 * Returns the organization name, or a default string if not found.
 * @param ctx - The Convex query context.
 * @param organizationId - The organization to look up.
 * @returns The organization name or "Your organization".
 */
async function getOrganizationName(ctx: QueryCtx, organizationId: Id<"organizations">) {
  const organization = await ctx.db.get(organizationId);
  return organization?.name ?? "Your organization";
}

async function unitLessonsByOrder(ctx: QueryCtx, unitNumber: number) {
  return ctx.db
    .query("lessons")
    .withIndex("by_unit_and_order", (q) => q.eq("unitNumber", unitNumber))
    .collect();
}

// Workbook reviews and tests use assessment mode. Spaced checks stay in the skill report.
function assessments(ctx: QueryCtx, userId: Id<"profiles">) {
  return ctx.db
    .query("activity_submissions")
    .withIndex("by_user_and_mode_and_stable_activity_id", (q) =>
      q.eq("userId", userId).eq("submissionData.mode", "assessment"),
    );
}

async function studentSubmissions(
  student: AssignedStudent,
  query: AsyncIterable<Doc<"activity_submissions">>,
) {
  const submissions: Doc<"activity_submissions">[] = [];
  for await (const row of query)
    if (row.submittedAt >= student.enrolledAt && row.submissionData.status !== "draft")
      submissions.push(row);
  return submissions;
}

async function courseSubmissions(ctx: QueryCtx, student: AssignedStudent) {
  const submissions = await studentSubmissions(student, assessments(ctx, student._id));
  // Lesson 1.1 also needs a teacher decision on the individual explanation.
  for (const event of BM2_ACCOUNTING_EQUATION_EVENT_ACTIVITIES) {
    if (!event.canCreateApplicationEvidence) continue;
    const attempts = ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_mode_and_stable_activity_id", (q) =>
        q
          .eq("userId", student._id)
          .eq("submissionData.mode", "independent_practice")
          .eq("stableActivityId", event.stableActivityId),
      );
    submissions.push(...(await studentSubmissions(student, attempts)));
  }
  // The gradebook lists scores in creation order, even when the index groups stable IDs.
  return submissions.sort((a, b) => a._creationTime - b._creationTime);
}

async function studentProgress(ctx: QueryCtx, student: AssignedStudent) {
  const rows = await ctx.db
    .query("student_progress")
    .withIndex("by_user", (q) => q.eq("userId", student._id))
    .collect();
  return rows.filter((row) => (row.completedAt ?? row.updatedAt) >= student.enrolledAt);
}

async function studentCompetencies(ctx: QueryCtx, student: AssignedStudent) {
  const rows = await ctx.db
    .query("student_competency")
    .withIndex("by_student", (q) => q.eq("studentId", student._id))
    .collect();
  return rows.filter((row) => row.lastUpdated >= student.enrolledAt);
}

// Keep phase and assessment history reads within the same limit on both teacher pages.
// Each call intersects requested IDs with the current authorized roster.
function rosterGroup(
  roster: Awaited<ReturnType<typeof listAssignedStudents>>,
  studentIds?: Id<"profiles">[],
) {
  const size = 5;
  const students = (studentIds ? roster.filter((s) => studentIds.includes(s._id)) : roster).slice(
    0,
    size,
  );
  const groups: Id<"profiles">[][] = [];
  if (!studentIds)
    for (let i = size; i < roster.length; i += size)
      groups.push(roster.slice(i, i + size).map((s) => s._id));
  return { students, groups };
}

export const getTeacherSkillSummary = internalQuery({
  args: {
    teacherId: v.id("profiles"),
    unit: v.number(),
    now: v.optional(v.number()),
    studentIds: v.optional(v.array(v.id("profiles"))),
  },
  returns: v.union(
    v.null(),
    v.object({
      roster: v.array(v.object({ id: v.id("profiles"), enrolledAt: v.number() })),
      groups: v.array(v.array(v.id("profiles"))),
      skills: v.array(
        v.object({
          nodeId: v.string(),
          title: v.string(),
          lesson: v.number(),
          teachingVersion: v.optional(v.id("lesson_versions")),
          missed: v.array(v.id("profiles")),
          revise: v.array(v.id("profiles")),
          unscored: v.array(v.id("profiles")),
          pending: v.array(
            v.object({
              studentId: v.id("profiles"),
              pendingAttemptId: v.optional(v.id("spreadsheet_submission_attempts")),
            }),
          ),
        }),
      ),
    }),
  ),
  handler: async (ctx, { teacherId, unit, studentIds, now }) => {
    const teacher = await getAuthorizedTeacher(ctx, teacherId);
    if (!teacher || !Number.isInteger(unit) || unit < 1 || unit > 8) return null;
    const roster = await listAssignedStudents(ctx, teacher);
    const { students, groups } = rosterGroup(roster, studentIds);
    return {
      roster: roster.map(({ _id, enrolledAt }) => ({ id: _id, enrolledAt })),
      groups,
      skills: await summarizeClassSkills(ctx, unit, students, now),
    };
  },
});

export const getTeacherReportContext = internalQuery({
  args: { userId: v.id("profiles"), includeStudents: v.boolean() },
  handler: async (ctx, args) => {
    const teacher = await activeProfile(ctx, args.userId);
    if (!teacher || (teacher.role !== "teacher" && teacher.role !== "admin")) return null;
    const roster = args.includeStudents ? await listAssignedStudents(ctx, teacher) : [];
    return {
      organizationName: await getOrganizationName(ctx, teacher.organizationId),
      students: roster.map((s) => ({
        id: s._id,
        username: s.username,
        displayName: s.displayName ?? null,
      })),
    };
  },
});

export const getTeacherDashboardData = internalQuery({
  args: {
    userId: v.id("profiles"),
    includeWorkbooks: v.optional(v.boolean()),
    studentIds: v.optional(v.array(v.id("profiles"))),
  },
  handler: async (ctx, args) => {
    const teacher = await activeProfile(ctx, args.userId);
    if (!teacher || (teacher.role !== "teacher" && teacher.role !== "admin")) return null;

    const organizationName = await getOrganizationName(ctx, teacher.organizationId);
    const { students: roster, deactivated } = await classRoster(
      ctx,
      teacher,
      undefined,
      args.includeWorkbooks ? args.studentIds : undefined,
    );
    const { students, groups } = args.includeWorkbooks
      ? rosterGroup(roster, args.studentIds)
      : { students: roster, groups: [] };
    const course = await dashboardLessons(ctx);
    const activePhaseIds = new Set(course.phaseVersions.map((p) => p._id));
    const reviewedActivities = new Map<Id<"activities">, boolean>();
    const rows = [];
    for (const student of students) {
      const progressRows = await studentProgress(ctx, student);
      let pendingWorkbooks = 0;
      if (args.includeWorkbooks) {
        // Workbook submission and grading update the compact row in the same transaction.
        // Count each attempt, including older versions that still need a decision.
        for await (const submission of assessments(ctx, student._id)) {
          if (submission.submittedAt < student.enrolledAt || !pendingWorkbook(submission)) continue;
          const id = submission.activityId;
          if (!reviewedActivities.has(id)) {
            const activity = await ctx.db.get(id);
            reviewedActivities.set(
              id,
              activity?.componentKey === "spreadsheet-evaluator" &&
                activity.props.teacherReview === true,
            );
          }
          if (reviewedActivities.get(id)) pendingWorkbooks++;
        }
      }
      rows.push({
        id: student._id,
        username: student.username,
        displayName: student.displayName ?? null,
        ...buildPublishedProgressSnapshot({ activePhaseIds, progressRows }),
        ...(args.includeWorkbooks ? { classes: student.classes, pendingWorkbooks } : {}),
      });
    }
    return {
      teacher: {
        username: teacher.username,
        organizationName,
        organizationId: teacher.organizationId,
      },
      students: rows,
      deactivated: args.includeWorkbooks && !args.studentIds ? deactivated : [],
      groups,
    };
  },
});

function passingScore(activity: Doc<"activities">) {
  const value = activity.gradingConfig?.passingScore;
  return typeof value === "number" && value >= 0 && value <= 100 ? value : undefined;
}

function pendingWorkbook(row: Doc<"activity_submissions">) {
  return (
    row.submissionData.mode === "assessment" &&
    (row.submissionData.status === "submitted" ||
      (row.submissionData.status === "graded" && !row.gradedBy))
  );
}

function independentEvent(submission: Doc<"activity_submissions">) {
  return (
    submission.submissionData.mode === "independent_practice" &&
    getBm2AccountingEquationEventActivity(submission.stableActivityId ?? "")
      ?.canCreateApplicationEvidence
  );
}

async function capstoneAttempt(ctx: QueryCtx, submission: Doc<"activity_submissions">) {
  const ordinal = submission.attemptOrdinal;
  if (!ordinal) return;
  const attempt = await ctx.db
    .query("spreadsheet_submission_attempts")
    .withIndex("by_student_activity_attempt", (q) =>
      q
        .eq("studentId", submission.userId)
        .eq("activityId", submission.activityId)
        .eq("attemptNumber", ordinal),
    )
    .unique();
  if (
    attempt?.workbook?.submissionId === submission._id &&
    attempt.submittedAt === submission.submittedAt
  )
    return attempt.workbook;
}

async function capstoneDefense(ctx: QueryCtx, submission: Doc<"activity_submissions">) {
  const workbook = await capstoneAttempt(ctx, submission);
  if (workbook) return workbook.defense?.outcome ?? "unrecorded";
}

export const getTeacherCourseOverviewData = internalQuery({
  args: { userId: v.id("profiles"), studentIds: v.optional(v.array(v.id("profiles"))) },
  handler: async (ctx, args) => {
    const teacher = await activeProfile(ctx, args.userId);
    if (!teacher || (teacher.role !== "teacher" && teacher.role !== "admin")) return null;

    const { students, groups } = rosterGroup(
      (await classRoster(ctx, teacher, undefined, args.studentIds)).students,
      args.studentIds,
    );
    const rawLessons = (await ctx.db.query("lessons").collect())
      .sort((a, b) => a.unitNumber - b.unitNumber || a.orderIndex - b.orderIndex)
      .map((lesson) => ({ id: lesson._id, unitNumber: lesson.unitNumber }));
    if (!rawLessons.length) return { rows: [], units: [], groups: [] };
    const lessonIds = rawLessons.map((lesson) => lesson.id);
    const versions = [...(await latestLessonVersions(ctx, lessonIds)).values()];
    const lessonVersionIds = new Set(versions.map((v) => v._id));
    const standards = (await ctx.db.query("lesson_standards").collect()).filter(
      (s) => s.isPrimary && lessonVersionIds.has(s.lessonVersionId),
    );
    const competencies = (
      await Promise.all(students.map((s) => studentCompetencies(ctx, s)))
    ).flat();
    const { rows, units } = assembleCourseOverviewRows(
      students.map((s) => ({
        id: s._id,
        username: s.username,
        displayName: s.displayName ?? null,
      })),
      rawLessons,
      versions.map((v) => ({ id: v._id, lessonId: v.lessonId })),
      standards,
      competencies,
    );
    if (!students.length || !versions.length) return { rows, units, groups };

    const phases = await publishedPhases(ctx, [...lessonVersionIds]);
    const phasesByLesson = buildPublishedLessonPhaseIdsByLessonId({
      lessonIds,
      lessonVersions: versions,
      phaseVersions: phases,
    });
    // The workbook save and the teacher decision both update the compact submission
    // in the same mutation. Only the current capstone needs a separate defense lookup.
    const histories = await Promise.all(
      students.map(async (student) => {
        const progress = await studentProgress(ctx, student);
        const completed = new Set<string>(
          progress.filter((p) => p.status === "completed").map((p) => p.phaseId),
        );
        const submissions = await courseSubmissions(ctx, student);
        return { completed, submissions };
      }),
    );
    const ids = new Set(histories.flatMap((h) => h.submissions.map((s) => s.activityId)));
    const publishedUnits = new Map<string, number>();
    for (const lesson of rawLessons) {
      for (const phaseId of phasesByLesson.get(lesson.id) ?? [])
        publishedUnits.set(phaseId, lesson.unitNumber);
    }
    const activityUnits = new Map<Id<"activities">, number>();
    if (ids.size)
      for (const section of await ctx.db.query("phase_sections").collect()) {
        const unit = publishedUnits.get(section.phaseVersionId);
        if (
          unit &&
          section.sectionType === "activity" &&
          typeof section.content.activityId === "string"
        )
          activityUnits.set(section.content.activityId as Id<"activities">, unit);
      }
    const activities = new Map(
      await Promise.all(
        [...ids]
          .filter((id) => activityUnits.has(id))
          .map(async (id) => [id, await ctx.db.get(id)] as const),
      ),
    );
    for (const [index, row] of rows.entries()) {
      const { completed, submissions } = histories[index];
      const cells = new Map(row.cells.map((cell) => [cell.unitNumber, cell]));
      for (const cell of row.cells) {
        const lessons = rawLessons
          .filter((lesson) => lesson.unitNumber === cell.unitNumber)
          .map((lesson) => phasesByLesson.get(lesson.id) ?? [])
          .filter((ids) => ids.length > 0);
        cell.totalLessons = lessons.length;
        cell.completedLessons = lessons.filter((ids) =>
          ids.every((id) => completed.has(id)),
        ).length;
        cell.pendingWorkbooks = 0;
        cell.scores = [];
      }
      const latest = new Map<Id<"activities">, Doc<"activity_submissions">>();
      for (const submission of submissions) {
        const activity = activities.get(submission.activityId);
        if (!activity) continue;
        const cell = cells.get(activityUnits.get(submission.activityId)!)!;
        if (
          activity.componentKey === "spreadsheet-evaluator" &&
          activity.props.teacherReview === true &&
          pendingWorkbook(submission)
        )
          cell.pendingWorkbooks = (cell.pendingWorkbooks ?? 0) + 1;
        const prior = latest.get(submission.activityId);
        if (!prior || !isEarlierAttempt(submission, prior))
          latest.set(submission.activityId, submission);
      }
      for (const [id, submission] of latest) {
        const activity = activities.get(id)!;
        const cell = cells.get(activityUnits.get(id)!)!;
        if (independentEvent(submission)) {
          cell.pendingExplanation =
            submission.submissionData.status === "graded" && !submission.gradedBy;
          continue;
        }
        if (isCapstoneWorkbook(activity))
          cell.defenseStatus = await capstoneDefense(ctx, submission);
        if (
          submission.submissionData.status !== "graded" ||
          submission.score === undefined ||
          !submission.maxScore
        )
          continue;
        if (
          activity.componentKey === "spreadsheet-evaluator" &&
          activity.props.teacherReview === true &&
          !submission.gradedBy
        )
          continue;
        cell.scores!.push({
          title: activity.displayName,
          passingScore: passingScore(activity),
          score: submission.score,
          maxScore: submission.maxScore,
        });
      }
    }
    return { rows, units, groups };
  },
});

export const getTeacherCompetencyHeatmapData = internalQuery({
  args: { userId: v.id("profiles") },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    const students = await listAssignedStudents(ctx, teacher);
    const rawStandards = (await ctx.db.query("competency_standards").collect()).map((standard) => ({
      id: standard._id,
      code: standard.code,
      description: standard.description,
      studentFriendlyDescription: standard.studentFriendlyDescription ?? null,
      category: standard.category ?? null,
      isActive: standard.isActive,
    }));

    if (rawStandards.length === 0 || students.length === 0) {
      return { rows: [], standards: [] };
    }

    const activeStandardIds = new Set(rawStandards.filter((s) => s.isActive).map((s) => s.id));

    const rawStudents = students.map((student) => ({
      id: student._id,
      username: student.username,
      displayName: student.displayName ?? null,
    }));

    const competencyRows = (
      await Promise.all(students.map((student) => studentCompetencies(ctx, student)))
    )
      .flat()
      .filter((row) => activeStandardIds.has(row.standardId))
      .map((row) => ({
        studentId: row.studentId,
        standardId: row.standardId,
        masteryLevel: row.masteryLevel,
        evidenceActivityId: row.evidenceActivityId ?? null,
        lastUpdated: row.lastUpdated,
        updatedBy: row.updatedBy ?? null,
      }));

    return assembleCompetencyHeatmapRows(rawStudents, rawStandards, competencyRows);
  },
});

export const getTeacherStudentCompetencyDetail = internalQuery({
  args: {
    userId: v.id("profiles"),
    studentId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    const student = await assignedStudent(ctx, teacher, args.studentId);
    if (!student) {
      return null;
    }

    const rawStandards = (await ctx.db.query("competency_standards").collect()).map((standard) => ({
      id: standard._id,
      code: standard.code,
      description: standard.description,
      studentFriendlyDescription: standard.studentFriendlyDescription ?? null,
      category: standard.category ?? null,
      isActive: standard.isActive,
    }));

    const competencyRows = (await studentCompetencies(ctx, student)).map((row) => ({
      studentId: row.studentId,
      standardId: row.standardId,
      masteryLevel: row.masteryLevel,
      evidenceActivityId: row.evidenceActivityId ?? null,
      lastUpdated: row.lastUpdated,
      updatedBy: row.updatedBy ?? null,
    }));

    const lessonStandards = (await ctx.db.query("lesson_standards").collect()).map((ls) => ({
      standardId: ls.standardId,
      lessonVersionId: ls.lessonVersionId,
      isPrimary: ls.isPrimary,
    }));

    const lessonVersions = (await ctx.db.query("lesson_versions").collect())
      .filter((lv) => lv.status === "published")
      .map((lv) => ({
        id: lv._id,
        lessonId: lv.lessonId,
      }));

    const lessons = (await ctx.db.query("lessons").collect()).map((lesson) => ({
      id: lesson._id,
      unitNumber: lesson.unitNumber,
      title: lesson.title,
    }));

    const rawStudent = {
      id: student._id,
      username: student.username,
      displayName: student.displayName ?? null,
    };

    return assembleStudentCompetencyDetail(
      rawStudent,
      rawStandards,
      competencyRows,
      lessonStandards,
      lessonVersions,
      lessons,
    );
  },
});

export const getTeacherGradebookData = internalQuery({
  args: {
    userId: v.id("profiles"),
    unitNumber: v.number(),
    studentIds: v.optional(v.array(v.id("profiles"))),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    const rawLessons = (await unitLessonsByOrder(ctx, args.unitNumber)).map((lesson) => ({
      id: lesson._id,
      title: lesson.title,
      orderIndex: lesson.orderIndex,
      unitNumber: lesson.unitNumber,
    }));

    if (rawLessons.length === 0) {
      return { rows: [], lessons: [], groups: [] };
    }

    const rawLessonVersions = [
      ...(
        await latestLessonVersions(
          ctx,
          rawLessons.map((lesson) => lesson.id),
        )
      ).values(),
    ].map((version) => ({
      id: version._id,
      lessonId: version.lessonId,
      status: version.status,
    }));

    if (rawLessonVersions.length === 0) {
      return { ...assembleGradebookRows([], rawLessons, [], [], [], [], [], [], []), groups: [] };
    }

    const lessonVersionIds = new Set(rawLessonVersions.map((version) => version.id));
    const rawPhaseVersions = (await publishedPhases(ctx, [...lessonVersionIds])).map((phase) => ({
      id: phase._id,
      lessonVersionId: phase.lessonVersionId,
      phaseNumber: phase.phaseNumber,
    }));

    const rawPrimaryStandards = (await ctx.db.query("lesson_standards").collect())
      .filter((standard) => standard.isPrimary && lessonVersionIds.has(standard.lessonVersionId))
      .map((standard) => ({
        lessonVersionId: standard.lessonVersionId,
        standardId: standard.standardId,
        isPrimary: standard.isPrimary,
      }));

    const { students, groups } = rosterGroup(
      (await classRoster(ctx, teacher, undefined, args.studentIds)).students,
      args.studentIds,
    );
    const rawStudents = students.map((student) => ({
      id: student._id,
      username: student.username,
      displayName: student.displayName ?? null,
    }));

    if (students.length === 0) {
      return {
        ...assembleGradebookRows(
          [],
          rawLessons,
          rawLessonVersions,
          rawPhaseVersions,
          rawPrimaryStandards,
          [],
          [],
          [],
          [],
        ),
        groups,
      };
    }

    const phaseIds = new Set(rawPhaseVersions.map((phase) => phase.id));
    const standardIds = new Set(rawPrimaryStandards.map((standard) => standard.standardId));

    const progressRows = (
      await Promise.all(students.map((student) => studentProgress(ctx, student)))
    )
      .flat()
      .filter((row) => phaseIds.has(row.phaseId))
      .map((row) => ({
        userId: row.userId,
        phaseId: row.phaseId,
        status: row.status,
      }));

    const competencyRows = (
      await Promise.all(students.map((student) => studentCompetencies(ctx, student)))
    )
      .flat()
      .filter((row) => standardIds.has(row.standardId))
      .map((row) => ({
        studentId: row.studentId,
        standardId: row.standardId,
        masteryLevel: row.masteryLevel,
      }));

    const lessonByVersion = new Map(
      rawLessonVersions.map((version) => [version.id, version.lessonId]),
    );
    const rawActivities = (
      await Promise.all(
        rawPhaseVersions.map(async (phase) =>
          (await listPhaseActivityIds(ctx, phase.id)).map((id) => ({
            id,
            lessonId: lessonByVersion.get(phase.lessonVersionId)!,
          })),
        ),
      )
    ).flat();
    // A unit can link the same activity more than once. Read each student's attempts once.
    const published = [...new Set(rawActivities.map((activity) => activity.id))];
    const submissions = (
      await Promise.all(
        students.flatMap((student) =>
          published.map((id) =>
            studentSubmissions(
              student,
              ctx.db
                .query("activity_submissions")
                .withIndex("by_user_and_activity", (q) =>
                  q.eq("userId", student._id).eq("activityId", id),
                ),
            ),
          ),
        ),
      )
    ).flat();
    const activityIds = new Set(submissions.map((s) => s.activityId));

    const activities = new Map(
      await Promise.all([...activityIds].map(async (id) => [id, await ctx.db.get(id)] as const)),
    );
    const rawActivitySubmissions: RawActivitySubmission[] = [];
    for (const submission of submissions) {
      const activity = activities.get(submission.activityId);
      if (!activity) continue;
      const isWorkbook =
        activity.componentKey === "spreadsheet-evaluator" && activity.props.teacherReview === true;

      const unconfirmed = isWorkbook && pendingWorkbook(submission);
      // The review mutation writes the score and grader together. Only Week 12
      // needs a criterion lookup because its draft feedback is outside the grade.
      const approvedTemplate =
        args.unitNumber === 9 &&
        isWorkbook &&
        submission.gradedBy &&
        submission.submissionData.status === "graded" &&
        activity.stableActivityId === activity.props.templateId
          ? activity.stableActivityId
          : undefined;
      const draft =
        approvedTemplate === capstoneSlug(12) + "-project-evidence"
          ? await capstoneAttempt(ctx, submission)
          : undefined;
      rawActivitySubmissions.push({
        approvedTemplate,
        reflectionPoints: draft?.decision
          ? draft.finalCriteria?.find((mark) => mark.id === "reflection")?.points
          : undefined,
        id: submission._id,
        userId: submission.userId,
        activityId: submission.activityId,
        activityTitle: activity.displayName,
        isWorkbook,
        passingScore: passingScore(activity),
        pendingReview:
          independentEvent(submission) &&
          submission.submissionData.status === "graded" &&
          !submission.gradedBy,
        defenseStatus: isCapstoneWorkbook(activity)
          ? await capstoneDefense(ctx, submission)
          : undefined,
        submittedAt: submission.submittedAt,
        attemptOrdinal: submission.attemptOrdinal,
        mode: submission.submissionData.mode,
        status: unconfirmed ? "submitted" : submission.submissionData.status,
        score: unconfirmed ? null : (submission.score ?? null),
        maxScore: submission.maxScore ?? null,
        gradedAt: submission.gradedAt ?? null,
      });
    }

    return {
      ...assembleGradebookRows(
        rawStudents,
        rawLessons,
        rawLessonVersions,
        rawPhaseVersions,
        rawPrimaryStandards,
        progressRows,
        competencyRows,
        rawActivities,
        rawActivitySubmissions,
      ),
      groups,
    };
  },
});

export const getTeacherStudentDetail = internalQuery({
  args: {
    userId: v.id("profiles"),
    studentId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return { status: "unauthorized" as const };
    }

    const student = await assignedStudent(ctx, teacher, args.studentId);
    if (!student) {
      return { status: "not_found" as const };
    }

    const organizationName = await getOrganizationName(ctx, teacher.organizationId);
    const course = await dashboardLessons(ctx);
    const activePhaseIds = new Set(course.phaseVersions.map((p) => p._id));
    const progressRows = await studentProgress(ctx, student);
    const snapshot = buildPublishedProgressSnapshot({ activePhaseIds, progressRows });
    const units = buildPublishedUnitProgressRows({
      ...course,
      progressRows,
    }) as TeacherStudentDetailUnitRow[];

    return {
      status: "success" as const,
      organizationName,
      student: {
        id: student._id,
        username: student.username,
        displayName: student.displayName ?? null,
      },
      snapshot,
      units,
    };
  },
});

export const getTeacherLessonMonitoringData = internalQuery({
  args: {
    userId: v.id("profiles"),
    unitNumber: v.number(),
    lessonId: v.id("lessons"),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return { status: "unauthorized" as const };
    }

    const unitLessons = await unitLessonsByOrder(ctx, args.unitNumber);

    if (unitLessons.length === 0) {
      return { status: "not_found" as const };
    }

    const selectedLesson = unitLessons.find((lesson) => lesson._id === args.lessonId);
    if (!selectedLesson) {
      return { status: "not_found" as const };
    }

    const latestPublishedByLessonId = await latestLessonVersions(
      ctx,
      unitLessons.map((lesson) => lesson._id),
    );
    const selectedVersion = latestPublishedByLessonId.get(selectedLesson._id);

    const phases =
      selectedVersion == null
        ? []
        : await ctx.db
            .query("phase_versions")
            .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", selectedVersion._id))
            .collect();

    phases.sort((a, b) => a.phaseNumber - b.phaseNumber);

    const phasesWithSections = await Promise.all(
      phases.map(async (phase) => {
        const sections = await ctx.db
          .query("phase_sections")
          .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phase._id))
          .collect();

        sections.sort((a, b) => a.sequenceOrder - b.sequenceOrder);

        return {
          id: phase._id,
          phaseNumber: phase.phaseNumber,
          title: phase.title ?? null,
          estimatedMinutes: phase.estimatedMinutes ?? null,
          sections: await Promise.all(
            sections.map(async (section) => {
              const link = {
                id: section._id,
                sectionType: section.sectionType,
                content: section.content,
              };
              if (
                section.sectionType !== "activity" ||
                typeof section.content.activityId !== "string"
              )
                return link;
              const activity = await ctx.db.get(section.content.activityId as Id<"activities">);
              return { ...link, activityTitle: activity?.displayName ?? null };
            }),
          ),
        };
      }),
    );

    return {
      status: "success" as const,
      unitNumber: args.unitNumber,
      lesson: {
        id: selectedLesson._id,
        unitNumber: selectedLesson.unitNumber,
        title: selectedVersion?.title ?? selectedLesson.title,
        slug: selectedLesson.slug,
        description: selectedVersion?.description ?? selectedLesson.description ?? null,
        learningObjectives: selectedLesson.learningObjectives ?? null,
        orderIndex: selectedLesson.orderIndex,
        metadata: selectedLesson.metadata ?? null,
        createdAt: selectedLesson.createdAt,
        updatedAt: selectedLesson.updatedAt,
      },
      phases: phasesWithSections,
      unitLessons: unitLessons.map((lesson) => ({
        id: lesson._id,
        title: latestPublishedByLessonId.get(lesson._id)?.title ?? lesson.title,
        orderIndex: lesson.orderIndex,
      })),
    };
  },
});

export const getSubmissionDetail = internalQuery({
  args: {
    teacherId: v.id("profiles"),
    studentId: v.id("profiles"),
    lessonId: v.id("lessons"),
    studentName: v.string(),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.teacherId);
    if (!teacher) return null;
    const student = await assignedStudent(ctx, teacher, args.studentId);
    if (!student) return null;
    const lesson = await ctx.db.get(args.lessonId);
    if (!lesson) return null;

    const lessonVersions = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson", (q) => q.eq("lessonId", args.lessonId))
      .filter((q) => q.eq(q.field("status"), "published"))
      .collect();

    if (lessonVersions.length === 0) return null;

    const lessonVersion = resolveLatestPublishedLessonVersion(lessonVersions);
    if (!lessonVersion) return null;

    const rawPhases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", lessonVersion._id))
      .collect();

    if (rawPhases.length === 0) return null;

    const spreadsheetByPhaseNumber = new Map<number, unknown>();
    const evidenceByPhaseNumber = new Map<number, SubmissionEvidence[]>();
    const phaseByActivityId = new Map<string, number>();
    const testIds = new Set<string>();
    const transferredRetests: (UnitRetest & { submissionId: string })[] = [];
    const progressByPhaseId = new Map<Id<"phase_versions">, Doc<"student_progress">>();
    for (const phase of rawPhases) {
      const progress = ctx.db
        .query("student_progress")
        .withIndex("by_user_and_phase", (q) =>
          q.eq("userId", student._id).eq("phaseId", phase._id),
        );
      for await (const row of progress) {
        if ((row.completedAt ?? row.updatedAt) >= student.enrolledAt)
          progressByPhaseId.set(phase._id, row);
      }
      for (const id of await listPhaseActivityIds(
        ctx,
        phase._id,
        phase.phaseNumber === 2 ? testIds : undefined,
      ))
        phaseByActivityId.set(id, phase.phaseNumber);
    }
    // Older evidence remains visible to teachers. Only current phase IDs count for progress.
    const earlierVersionById = new Map<string, number>();
    const lastPhaseNumber = Math.max(...rawPhases.map((phase) => phase.phaseNumber));
    for (const old of lessonVersions
      .filter((row) => row.version < lessonVersion.version)
      .sort((a, b) => b.version - a.version)) {
      const phases = ctx.db
        .query("phase_versions")
        .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", old._id));
      for await (const phase of phases) {
        const phaseNumber = rawPhases.some((current) => current.phaseNumber === phase.phaseNumber)
          ? phase.phaseNumber
          : lastPhaseNumber;
        for (const id of await listPhaseActivityIds(ctx, phase._id)) {
          if (phaseByActivityId.has(id)) continue;
          phaseByActivityId.set(id, phaseNumber);
          earlierVersionById.set(id, old.version);
        }
      }
    }
    const activityIds = [...phaseByActivityId.keys()] as Id<"activities">[];
    if (activityIds.length > 0) {
      // Keep every retake, but only for activities linked to this lesson.
      const [sheetsByActivity, submissionsByActivity, activityRows] = await Promise.all([
        Promise.all(
          activityIds.map((id) =>
            ctx.db
              .query("spreadsheet_submission_attempts")
              .withIndex("by_student_and_activity", (q) =>
                q.eq("studentId", student._id).eq("activityId", id),
              )
              .collect(),
          ),
        ),
        Promise.all(
          activityIds.map((id) =>
            ctx.db
              .query("activity_submissions")
              .withIndex("by_user_and_activity", (q) =>
                q.eq("userId", student._id).eq("activityId", id),
              )
              .collect(),
          ),
        ),
        Promise.all(
          activityIds.map(
            async (activityId) => [activityId, await ctx.db.get(activityId)] as const,
          ),
        ),
      ]);
      // Restore the order of the original student index across activities.
      const spreadsheetAttempts = sheetsByActivity
        .flat()
        .sort((a, b) => a._creationTime - b._creationTime);
      const practiceRows = submissionsByActivity
        .flat()
        .sort((a, b) => a._creationTime - b._creationTime);

      // Workbook attempts supply both the original grid and its review. Do not repeat
      // their assessment rows as practice evidence, including for other teachers.
      const workbookSubmissions = new Set<Id<"activity_submissions">>();
      const submissions = new Map(practiceRows.map((row) => [row._id, row]));
      // Group attempts by activity ID
      const attemptsByActivityId = new Map<string, typeof spreadsheetAttempts>();
      for (const attempt of spreadsheetAttempts) {
        if (attempt.workbook) workbookSubmissions.add(attempt.workbook.submissionId);
        if (attempt.submittedAt < student.enrolledAt) continue;
        const activityId = attempt.activityId;
        const existing = attemptsByActivityId.get(activityId) ?? [];
        existing.push(attempt);
        attemptsByActivityId.set(activityId, existing);
      }

      const activityById = new Map<
        string,
        {
          displayName: string;
          componentKey: string;
          stableActivityId?: string;
          capstone: boolean;
        }
      >();
      const latestByActivity = new Map<string, (typeof practiceRows)[number]>();
      for (const row of practiceRows) {
        if (row.submissionData.status === "draft") continue;
        const current = latestByActivity.get(row.activityId);
        if (!current || !isEarlierAttempt(row, current)) latestByActivity.set(row.activityId, row);
      }
      const retests = new Map<string, UnitRetest>();
      for (const [index, [activityId, activity]] of activityRows.entries()) {
        if (!activity) continue;
        const earlierVersion = earlierVersionById.get(activityId);
        activityById.set(String(activityId), {
          displayName:
            earlierVersion === undefined
              ? activity.displayName
              : `${activity.displayName} (earlier lesson version ${earlierVersion})`,
          componentKey: activity.componentKey,
          stableActivityId: activity.stableActivityId,
          capstone: isCapstoneWorkbook(activity),
        });
        const latest = latestByActivity.get(activityId);
        if (!latest || !testIds.has(activityId) || !isUnitTestPart(lesson, activity)) continue;
        const part =
          activity.componentKey === "spreadsheet-evaluator"
            ? "workbook"
            : activity.componentKey === "tiered-assessment"
              ? activity.props.title
              : "quiz";
        // The current teacher can grade only attempts from the active enrollment.
        const ungraded = sheetsByActivity[index].filter((a) => a.workbook && !a.workbook.decision);
        const pending = ungraded.some((a) => a.submittedAt >= student.enrolledAt);
        const retest: UnitRetest = {
          part: `Unit ${lesson.unitNumber} ${part}`,
          status: pending ? "pending" : latest.retestGranted ? "open" : "available",
          ...(ungraded.some((a) => a.submittedAt < student.enrolledAt) && {
            previousClassPending: true,
          }),
        };
        if (latest.submittedAt < student.enrolledAt) {
          // A new teacher can grant a retest without receiving the earlier work or grade.
          transferredRetests.push({ ...retest, submissionId: latest._id });
        } else {
          retests.set(activityId, retest);
        }
      }

      // Process spreadsheet attempts (instead of just latest response)
      for (const [activityId, attempts] of attemptsByActivityId.entries()) {
        const phaseNum = phaseByActivityId.get(activityId);
        if (phaseNum === undefined) continue;

        const activity = activityById.get(activityId);

        // Set the latest attempt as the phase's spreadsheet data
        const latestAttempt = attempts[attempts.length - 1];
        if (latestAttempt?.spreadsheetData && !earlierVersionById.has(activityId)) {
          spreadsheetByPhaseNumber.set(phaseNum, latestAttempt.spreadsheetData);
        }

        // Add all attempts as evidence
        for (const attempt of attempts) {
          const submission = attempt.workbook && submissions.get(attempt.workbook.submissionId);
          const evidence: SubmissionEvidence & {
            attemptNumber?: number;
            aiFeedback?: unknown;
            teacherScoreOverride?: number | null;
            teacherFeedbackOverride?: string | null;
          } = {
            kind: "spreadsheet",
            earlierVersion: earlierVersionById.get(activityId),
            activityId,
            activityTitle: activity?.displayName ?? "Spreadsheet activity",
            componentKey: activity?.componentKey ?? "spreadsheet",
            submittedAt: new Date(attempt.submittedAt).toISOString(),
            spreadsheetData: attempt.spreadsheetData,
            attemptId: attempt._id,
            submissionId: submission?._id,
            retest: submission && attempt === latestAttempt ? retests.get(activityId) : undefined,
            validationResult: attempt.validationResult,
            review:
              attempt.workbook &&
              teacherWorkbookReview(
                attempt.workbook,
                submission?.score,
                attempt.spreadsheetData,
                activity?.capstone,
              ),
            attemptNumber: attempt.attemptNumber,
            aiFeedback: attempt.aiFeedback,
            teacherScoreOverride: attempt.teacherScoreOverride,
            teacherFeedbackOverride: attempt.teacherFeedbackOverride,
          };

          const existingEvidence = evidenceByPhaseNumber.get(phaseNum) ?? [];
          existingEvidence.push(evidence);
          evidenceByPhaseNumber.set(phaseNum, existingEvidence);
        }
      }

      const visibleRows = practiceRows.filter(
        (row) =>
          row.submittedAt >= student.enrolledAt &&
          !workbookSubmissions.has(row._id) &&
          row.submissionData.status !== "draft",
      );
      for (const row of visibleRows) {
        const activityId = row.activityId;
        const latest = latestByActivity.get(activityId) === row;
        if (!latest && !retests.has(activityId)) continue;
        const phaseNum = phaseByActivityId.get(activityId);
        if (phaseNum === undefined) {
          continue;
        }

        const activity = activityById.get(activityId);
        const submissionData = row.submissionData as
          | PracticeSubmissionEvidence
          | Record<string, unknown>;
        const evidence: SubmissionEvidence = {
          kind: "practice",
          earlierVersion: earlierVersionById.get(activityId),
          submissionId: String(row._id),
          earlierAttempt: !latest,
          retest: latest ? retests.get(activityId) : undefined,
          stableActivityId: activity?.stableActivityId,
          teacherVerified: row.gradedBy !== undefined,
          activityId,
          activityTitle: activity?.displayName ?? "Practice submission",
          componentKey: activity?.componentKey ?? "practice",
          submittedAt: new Date(row.submittedAt).toISOString(),
          attemptNumber:
            row.attemptOrdinal ??
            (typeof submissionData.attemptNumber === "number" ? submissionData.attemptNumber : 1),
          score: row.score ?? null,
          maxScore: row.maxScore ?? null,
          feedback: row.feedback ?? null,
          submissionData,
        };

        const existingEvidence = evidenceByPhaseNumber.get(phaseNum) ?? [];
        existingEvidence.push(evidence);
        evidenceByPhaseNumber.set(phaseNum, existingEvidence);
      }
    }

    const phases = [...rawPhases]
      .sort((a, b) => a.phaseNumber - b.phaseNumber)
      .map((phase) => {
        const progress = progressByPhaseId.get(phase._id);
        const status = progress?.status ?? "not_started";
        const title =
          phase.title?.trim() ||
          DEFAULT_PHASE_NAMES[phase.phaseNumber] ||
          `Phase ${phase.phaseNumber}`;

        return {
          phaseNumber: phase.phaseNumber,
          phaseId: phase._id,
          title,
          status,
          completedAt: progress?.completedAt ?? null,
          spreadsheetData: spreadsheetByPhaseNumber.get(phase.phaseNumber) ?? null,
          evidence: evidenceByPhaseNumber.get(phase.phaseNumber) ?? [],
        };
      });

    const practiceEnvelopes = [];
    for (const evidenceList of evidenceByPhaseNumber.values()) {
      for (const evidence of evidenceList) {
        if (
          evidence.earlierVersion === undefined &&
          evidence.kind === "practice" &&
          !evidence.earlierAttempt &&
          evidence.submissionData
        ) {
          const data = evidence.submissionData as Record<string, unknown>;
          if (data.contractVersion === "practice.v1") {
            practiceEnvelopes.push(data);
          }
        }
      }
    }

    let studentErrorSummary = null;
    if (practiceEnvelopes.length > 0) {
      const studentIdMap = new Map<string, string>();
      for (const env of practiceEnvelopes) {
        studentIdMap.set(env.activityId as string, args.studentId);
      }

      studentErrorSummary = buildDeterministicSummary(
        args.lessonId,
        practiceEnvelopes as never,
        studentIdMap,
      );
    }

    return {
      studentName: args.studentName,
      lessonTitle: lesson.title,
      phases,
      studentErrorSummary,
      ...(transferredRetests.length && { transferredRetests }),
    };
  },
});

export const getProfileWithOrg = internalQuery({
  args: {
    userId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    const profile = await getAuthorizedTeacher(ctx, args.userId);
    if (!profile) return null;

    return {
      id: profile._id,
      role: profile.role,
      organizationId: profile.organizationId,
      username: profile.username,
      displayName: profile.displayName,
    };
  },
});

export const getLessonErrorSummary = internalQuery({
  args: {
    lessonId: v.id("lessons"),
    teacherId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.teacherId);
    if (!teacher) return null;
    const lesson = await ctx.db.get(args.lessonId);
    if (!lesson) return null;

    const version = (await latestLessonVersions(ctx, [args.lessonId])).get(args.lessonId);
    if (!version) return null;
    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id))
      .collect();
    const activityIds = new Set(
      (await Promise.all(phases.map((phase) => listPhaseActivityIds(ctx, phase._id)))).flat(),
    );
    if (activityIds.size === 0) return null;
    const students = await listAssignedStudents(ctx, teacher);
    const contributors = new Set<Id<"profiles">>();
    const questions = new Map<
      string,
      {
        partId: string;
        activityTitle: string;
        questionNumber: number;
        totalAttempts: number;
        correctCount: number;
        missedStudents: { id: string; name: string }[];
      }
    >();
    const mistakes = new Map<
      string,
      { tag: string; count: number; affectedStudents: Set<string> }
    >();
    let pendingCount = 0;
    let total = 0;
    let correct = 0;
    for (const activityId of activityIds) {
      const activity = await ctx.db.get(activityId);
      if (!activity) continue;
      const isWorkbook =
        activity.componentKey === "spreadsheet-evaluator" && activity.props.teacherReview === true;
      const rows = await Promise.all(
        students.map(async (student) => {
          const attempts = ctx.db
            .query("activity_submissions")
            .withIndex("by_user_and_activity", (q) =>
              q.eq("userId", student._id).eq("activityId", activityId),
            );
          let latest: Doc<"activity_submissions"> | undefined;
          let pendingWorkbooks = 0;
          for await (const row of attempts) {
            if (
              row.submittedAt < student.enrolledAt ||
              row.submissionData.status === "draft" ||
              row.submissionData.mode === "worked_example"
            )
              continue;
            if (isWorkbook && pendingWorkbook(row)) pendingWorkbooks++;
            if (!latest || !isEarlierAttempt(row, latest)) latest = row;
          }
          return { student, latest, pendingWorkbooks };
        }),
      );
      for (const { student, latest, pendingWorkbooks } of rows) {
        if (!latest) continue;
        contributors.add(student._id);
        const data = latest.submissionData;
        pendingCount += pendingWorkbooks;
        if (data.status === "submitted" || (isWorkbook && !latest.gradedBy)) continue;
        if (
          data.status === "graded" &&
          !latest.gradedBy &&
          independentEvent(latest) &&
          data.parts.some((p) => p.partId === "explanation" && p.isCorrect === undefined)
        )
          pendingCount++;

        // Quizzes retain the submitted answers and a total. Do not infer marks from a changed key.
        let parts = data.parts;
        if (
          (activity.componentKey === "comprehension-quiz" ||
            activity.componentKey === "tiered-assessment") &&
          activity.gradingConfig?.autoGrade &&
          Array.isArray(activity.props.questions) &&
          !parts.some((p) => typeof p.isCorrect === "boolean")
        ) {
          parts = activity.props.questions.map(
            ({
              id,
              correctAnswer,
              text,
            }: {
              id: string;
              correctAnswer: unknown;
              text?: string;
            }) => ({
              partId: id,
              rawAnswer: data.answers[id],
              isCorrect: isCorrectAnswer(correctAnswer, data.answers[id], text),
            }),
          );
          if (
            parts.length !== latest.maxScore ||
            parts.filter((p) => p.isCorrect).length !== latest.score
          )
            continue;
        }
        for (const [i, part] of parts.entries()) {
          if (typeof part.isCorrect !== "boolean") continue;
          const partId = activityId + ":" + part.partId;
          const item = questions.get(partId) ?? {
            partId,
            activityTitle: activity.displayName,
            questionNumber: i + 1,
            totalAttempts: 0,
            correctCount: 0,
            missedStudents: [],
          };
          questions.set(partId, item);
          item.totalAttempts++;
          total++;
          if (part.isCorrect) {
            item.correctCount++;
            correct++;
            continue;
          }
          item.missedStudents.push({
            id: student._id,
            name: student.displayName || student.username,
          });
          for (const tag of new Set(part.misconceptionTags)) {
            const mistake = mistakes.get(tag) ?? {
              tag,
              count: 0,
              affectedStudents: new Set<string>(),
            };
            mistake.count++;
            mistake.affectedStudents.add(student._id);
            mistakes.set(tag, mistake);
          }
        }
      }
    }
    if (!contributors.size) return null;
    return {
      type: "deterministic" as const,
      lessonId: args.lessonId,
      studentCount: contributors.size,
      pendingCount,
      averageAccuracy: total ? correct / total : null,
      partSummaries: [...questions.values()].map((item) => ({
        ...item,
        incorrectCount: item.totalAttempts - item.correctCount,
        accuracyRate: item.correctCount / item.totalAttempts,
      })),
      topMisconceptions: [...mistakes.values()]
        .sort((a, b) => b.count - a.count)
        .slice(0, 10)
        .map((m) => ({ ...m, affectedStudents: [...m.affectedStudents] })),
    };
  },
});

export { recordSkillInstruction } from "./skillProgress";
