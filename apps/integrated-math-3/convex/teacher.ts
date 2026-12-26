import { independentHistory } from "./lib/independent_history";
import {
  currentLessonPractice,
  lessonComparison,
  lessonReview,
  sharedLessonSteps,
} from "./lib/lesson_review";
import type { LessonPracticeReceipt, ReviewedStep } from "../lib/activities/submission";
import { LESSON11_COMPONENT } from "../lib/activities/lesson-1-1-practice";
import { internalQuery, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { getAuthorizedTeacher, teachesStudent } from "./auth";
import { buildDeterministicSummary } from "@math-platform/practice-core/error-analysis";
import {
  assembleCourseOverviewRows,
  type CourseOverviewRow,
  type UnitColumn,
} from "@math-platform/teacher-reporting-core";
import {
  assembleGradebookRows,
  type GradebookRow,
  type GradebookLesson,
} from "@math-platform/teacher-reporting-core";
import {
  assembleCompetencyHeatmapRows,
  assembleStudentCompetencyDetail,
  type CompetencyHeatmapResponse,
  type StudentCompetencyDetail,
} from "@math-platform/teacher-reporting-core";
import {
  buildLatestPublishedLessonVersionMap,
  buildPublishedLessonPhaseIdsByLessonId,
  buildPublishedProgressSnapshot,
  buildPublishedUnitProgressRows,
  phaseAllowsProgress,
  resolveLatestPublishedLessonVersion,
  type ProgressRowLike,
} from "../lib/progress/published-curriculum";
import {
  getWeakObjectivesHandler,
  getStrugglingStudentsHandler,
  getMisconceptionSummaryHandler,
} from "./teacher/srs_queries";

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

interface SpreadsheetSubmission {
  spreadsheetData?: unknown;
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

export interface SharedCheckHistory {
  attempts: { attempt: number; steps: ReviewedStep[] }[];
  hasOlder: boolean;
}

interface SubmissionEvidence extends NonNullable<ReturnType<typeof lessonReview>> {
  comparison?: LessonPracticeReceipt["comparison"];
  sharedChecks?: SharedCheckHistory;
  kind: "spreadsheet" | "practice";
  activityId: string;
  activityTitle: string;
  componentKey: string;
  submittedAt: string;
  spreadsheetData?: unknown;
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
 * Sorts students alphabetically by display name or username.
 * @param {T[]} students - Array of student objects with username and displayName
 * @returns {T[]} Sorted copy of the students array
 */
function sortStudentsByName<
  T extends {
    username: string;
    displayName?: string | null;
  },
>(students: T[]): T[] {
  return [...students].sort((a, b) =>
    (a.displayName ?? a.username).localeCompare(b.displayName ?? b.username),
  );
}

/**
 * Retrieves the display name of an organization.
 * @param {QueryCtx} ctx - The query context
 * @param {Id<"organizations">} organizationId - The organization to look up
 * @returns {Promise<string>} The organization name or a default fallback
 */
async function getOrganizationName(ctx: QueryCtx, organizationId: Id<"organizations">) {
  const organization = await ctx.db.get(organizationId);
  return organization?.name ?? "Your organization";
}

/**
 * Retrieves the latest published version for each lesson.
 * @param {QueryCtx} ctx - The query context
 * @param {string[] | undefined} lessonIds - Optional filter to specific lesson IDs
 * @returns {Promise<Doc<"lesson_versions">[]>} Array of latest published lesson version documents
 */
async function listLatestPublishedLessonVersions(ctx: QueryCtx, lessonIds?: string[]) {
  const lessonVersions = await ctx.db.query("lesson_versions").collect();
  return [...buildLatestPublishedLessonVersionMap(lessonVersions, lessonIds).values()];
}

/** Use only phases from the latest published version of each lesson. */
async function loadProgressPhases(ctx: QueryCtx) {
  const [lessonRows, lessonVersions, phaseVersions] = await Promise.all([
    ctx.db.query("lessons").collect(),
    ctx.db.query("lesson_versions").collect(),
    ctx.db.query("phase_versions").collect(),
  ]);
  const lessonIds = lessonRows.map((lesson) => lesson._id);
  const phasesByLesson = buildPublishedLessonPhaseIdsByLessonId({
    lessonIds,
    lessonVersions,
    phaseVersions,
  });
  const lessonByPhase = new Map<string, string>();
  for (const [id, phases] of phasesByLesson) {
    for (const phase of phases) lessonByPhase.set(phase, id);
  }
  const activePhaseIds = new Set(lessonByPhase.keys());
  const optionalPhaseIds = new Set<string>(
    phaseVersions
      .filter((phase) => phaseAllowsProgress(phase.phaseType, "skipped"))
      .map((phase) => phase._id),
  );
  const latest = buildLatestPublishedLessonVersionMap(lessonVersions);
  const titles = new Map<string, string>(
    lessonRows.map((row) => [row._id, latest.get(row._id)?.title ?? row.title]),
  );
  return { phasesByLesson, activePhaseIds, optionalPhaseIds, lessonByPhase, titles };
}

function validDate(value: number | null | undefined, now: number): value is number {
  return typeof value === "number" && value > 0 && value <= now;
}

function buildStudentProgressSnapshot(
  rows: readonly ProgressRowLike[],
  {
    activePhaseIds,
    optionalPhaseIds,
    lessonByPhase,
    titles,
  }: Awaited<ReturnType<typeof loadProgressPhases>>,
  now: number,
) {
  let invalidDate = false;
  let lastUpdate = 0;
  let currentLesson: string | null = null;
  const completed = new Set<string>();
  const progressRows: ProgressRowLike[] = [];
  for (const row of rows) {
    const lesson = lessonByPhase.get(row.phaseId);
    if (
      !lesson ||
      row.status === "not_started" ||
      (row.status === "skipped" && !optionalPhaseIds.has(row.phaseId))
    )
      continue;
    // Optional skips count for progress only. An invalid date cannot remove completion.
    const status = row.status === "skipped" ? "completed" : row.status;
    if (status === "completed") completed.add(row.phaseId);
    const updatedAt = validDate(row.updatedAt, now) ? row.updatedAt : null;
    if (updatedAt === null) invalidDate = true;
    else if (updatedAt > lastUpdate) {
      currentLesson = titles.get(lesson) ?? null;
      lastUpdate = updatedAt;
    }
    progressRows.push({ phaseId: row.phaseId, status, updatedAt });
  }
  const snapshot = {
    ...buildPublishedProgressSnapshot({ activePhaseIds, progressRows }),
    currentLesson,
  };
  return { snapshot, completed, invalidDate };
}

/**
 * Lists all units with per-lesson progress detail for a student.
 * @param {QueryCtx} ctx - The query context
 * @param {Id<"profiles">} studentId - The student profile ID
 * @returns {Promise<TeacherStudentDetailUnitRow[]>} Array of unit rows with nested lesson progress
 */
async function listStudentDetailUnits(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
): Promise<TeacherStudentDetailUnitRow[]> {
  const allLessons = await ctx.db.query("lessons").collect();

  if (allLessons.length === 0) {
    return [];
  }

  const [lessonVersions, phaseVersions, progressRows] = await Promise.all([
    ctx.db.query("lesson_versions").collect(),
    ctx.db.query("phase_versions").collect(),
    ctx.db
      .query("student_progress")
      .withIndex("by_user", (q) => q.eq("userId", studentId as never))
      .collect(),
  ]);

  return buildPublishedUnitProgressRows({
    lessons: allLessons,
    lessonVersions,
    phaseVersions,
    progressRows,
  }) as TeacherStudentDetailUnitRow[];
}

interface ClassWork {
  enrolledAt: number;
  assignedSince: Map<string, number>;
}

const classFields = {
  userId: v.id("profiles"),
  classId: v.optional(v.string()),
  now: v.optional(v.number()),
};
const rosterFields = { ...classFields, q: v.optional(v.string()) };
type ClassScope = { userId: Id<"profiles">; classId?: string; now?: number };
type RosterScope = ClassScope & { q?: string };
type ClassChoice = { id: Id<"classes">; name: string };

function activeStudent(
  profile: Doc<"profiles"> | null,
  teacher: Doc<"profiles">,
): profile is Doc<"profiles"> {
  return (
    profile?.role === "student" &&
    profile.organizationId === teacher.organizationId &&
    !profile.metadata?.isDeactivated
  );
}

function activeOwner(
  profile: Doc<"profiles"> | null,
  admin: Doc<"profiles">,
): profile is Doc<"profiles"> {
  return (
    profile?.role === "teacher" &&
    profile.organizationId === admin.organizationId &&
    !profile.metadata?.isDeactivated
  );
}

function normalizeSearch(text: string) {
  return text.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
}

async function reportRoster(
  ctx: QueryCtx,
  teacher: Doc<"profiles">,
  args: RosterScope,
  phasesByLesson?: Map<string, string[]>,
) {
  const now = args.now ?? Date.now();
  const school =
    teacher.role === "admin"
      ? await ctx.db
          .query("profiles")
          .withIndex("by_organization", (q) => q.eq("organizationId", teacher.organizationId))
          .collect()
      : null;
  const owners = school ? school.filter((profile) => activeOwner(profile, teacher)) : [teacher];
  const classes: ClassChoice[] = [];
  for (const owner of owners) {
    for await (const classroom of ctx.db
      .query("classes")
      .withIndex("by_teacher", (q) => q.eq("teacherId", owner._id))) {
      if (!classroom.archived) classes.push({ id: classroom._id, name: classroom.name });
    }
  }
  classes.sort((a, b) => a.name.localeCompare(b.name));
  const work = new Map<Id<"profiles">, ClassWork>();
  const schoolWide = school && !args.classId;
  for (const { id: classId } of classes) {
    if (schoolWide || (args.classId && classId !== args.classId)) continue;
    const lessons = new Map<string, number>();
    if (phasesByLesson) {
      for await (const assignment of ctx.db
        .query("class_lessons")
        .withIndex("by_class_and_lesson", (q) => q.eq("classId", classId))) {
        if (
          validDate(assignment.assignedAt, now) &&
          phasesByLesson.get(assignment.lessonId)?.length
        )
          lessons.set(assignment.lessonId, assignment.assignedAt);
      }
    }
    // A student can receive the same lesson from two classes.
    for await (const enrollment of ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", classId))) {
      const { studentId, enrolledAt } = enrollment;
      if (enrollment.status !== "active" || !validDate(enrolledAt, now)) continue;
      const student = work.get(studentId) ?? {
        enrolledAt,
        assignedSince: new Map<string, number>(),
      };
      student.enrolledAt = Math.min(student.enrolledAt, enrolledAt);
      for (const [id, assignedAt] of lessons) {
        const start = Math.max(enrolledAt, assignedAt);
        student.assignedSince.set(id, Math.min(student.assignedSince.get(id) ?? start, start));
      }
      work.set(studentId, student);
    }
  }
  const search = normalizeSearch(args.q ?? "");
  const profiles = schoolWide
    ? school
    : await Promise.all([...work.keys()].map((id) => ctx.db.get(id)));
  const students = sortStudentsByName(
    profiles
      .filter((profile) => activeStudent(profile, teacher))
      .filter(
        (student) =>
          !search ||
          normalizeSearch(student.username).includes(search) ||
          normalizeSearch(student.displayName ?? "").includes(search),
      ),
  );
  return { classes, students, work };
}

// Direct links require a current enrollment, even if the list was open before a withdrawal.
async function reportStudent(
  ctx: QueryCtx,
  teacher: Doc<"profiles">,
  args: ClassScope & { studentId: Id<"profiles"> },
) {
  const student = await ctx.db.get(args.studentId);
  if (!activeStudent(student, teacher)) return null;
  if (teacher.role === "admin" && !args.classId) return student;
  const now = args.now ?? Date.now();
  for await (const enrollment of ctx.db
    .query("class_enrollments")
    .withIndex("by_student", (q) => q.eq("studentId", student._id))) {
    if (
      enrollment.status !== "active" ||
      !validDate(enrollment.enrolledAt, now) ||
      (args.classId && args.classId !== enrollment.classId)
    )
      continue;
    const classroom = await ctx.db.get(enrollment.classId);
    if (!classroom || classroom.archived) continue;
    if (
      teacher.role === "teacher"
        ? classroom.teacherId === teacher._id
        : activeOwner(await ctx.db.get(classroom.teacherId), teacher)
    )
      return student;
  }
  return null;
}

function latestSubmittedAnswer(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  activityId: Id<"activities">,
) {
  return ctx.db
    .query("activity_submissions")
    .withIndex("by_user_and_activity", (q) => q.eq("userId", userId).eq("activityId", activityId))
    .order("desc")
    .filter((q) => q.neq(q.field("submissionData.status"), "draft"))
    .first();
}

// Link only answers that the lesson response view will actually display.
async function answersForReview(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  assignedSince: Map<string, number>,
  lessonByPhase: Map<string, string>,
  titles: Map<string, string>,
  now: number,
) {
  const lessons = new Map<string, string>();
  const checked = new Set<string>();
  const candidates = ctx.db
    .query("activity_submissions")
    .withIndex("by_userId_and_submissionData_status_and_score", (q) =>
      q.eq("userId", userId).eq("submissionData.status", "submitted").eq("score", undefined),
    )
    .order("desc");
  for await (const row of candidates) {
    const { activityId, submissionData: data } = row;
    if (
      !validDate(row.submittedAt, now) ||
      checked.has(activityId) ||
      data.activityId !== activityId ||
      data.mode === "worked_example" ||
      data.mode === "teaching" ||
      !Object.keys(data.answers).length
    )
      continue;
    checked.add(activityId);
    const latest = await latestSubmittedAnswer(ctx, userId, activityId);
    if (latest?._id !== row._id) continue;
    const linked = new Set<string>();
    for await (const section of ctx.db
      .query("phase_sections")
      .withIndex("by_content_activityId", (q) => q.eq("content.activityId", activityId))) {
      const id = lessonByPhase.get(section.phaseVersionId);
      if (id && section.sectionType === "activity") linked.add(id);
    }
    if (linked.size !== 1) continue;
    const [id] = linked;
    const start = assignedSince.get(id);
    const title = titles.get(id);
    if (start !== undefined && row.submittedAt >= start && title) lessons.set(id, title);
  }
  return Array.from(lessons, ([id, title]) => ({ id, title }));
}

async function lastStudentWork(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  progress: string | null,
  now: number,
) {
  const [submission, study, review, session] = await Promise.all([
    ctx.db
      .query("activity_submissions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .filter((q) => q.neq(q.field("submissionData.status"), "draft"))
      .first(),
    ctx.db
      .query("study_sessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .first(),
    ctx.db
      .query("srs_review_log")
      .withIndex("by_student_and_reviewed_at", (q) => q.eq("studentId", userId))
      .order("desc")
      .filter((q) => q.neq(q.field("evidence.action"), "teacher_reset"))
      .first(),
    ctx.db
      .query("srs_sessions")
      // The second index field is completedAt.
      .withIndex("by_student_and_status", (q) => q.eq("studentId", userId))
      .order("desc")
      .filter((q) => q.gt(q.field("completedCards"), 0))
      .first(),
  ]);
  const dates = [
    progress ? Date.parse(progress) : undefined,
    submission?.submittedAt,
    submission?.sharedStepAt,
    study?.endedAt,
    review?.reviewedAt,
    session?.completedAt,
  ].filter((value) => value !== undefined);
  const valid = dates.filter((value) => validDate(value, now));
  return {
    lastActive: valid.length ? new Date(Math.max(...valid)).toISOString() : null,
    invalidDate: dates.length !== valid.length,
  };
}

export const getTeacherDashboardData = internalQuery({
  args: rosterFields,
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher || teacher.metadata?.isDeactivated) return null;
    const now = args.now ?? Date.now();
    const organizationName = await getOrganizationName(ctx, teacher.organizationId);
    const curriculum = await loadProgressPhases(ctx);
    const { phasesByLesson, lessonByPhase, titles } = curriculum;
    const { students, work, classes } = await reportRoster(
      ctx,
      teacher,
      { ...args, now },
      phasesByLesson,
    );
    const studentsWithProgress = await Promise.all(
      students.map(async (student) => {
        const progressRows = await ctx.db
          .query("student_progress")
          .withIndex("by_user", (q) => q.eq("userId", student._id))
          .collect();
        const { snapshot, completed, invalidDate } = buildStudentProgressSnapshot(
          progressRows,
          curriculum,
          now,
        );
        const enrollment = work.get(student._id);
        const assigned = enrollment ? [...enrollment.assignedSince.keys()] : [];
        const [activity, reviewLessons] = await Promise.all([
          enrollment
            ? lastStudentWork(ctx, student._id, snapshot.lastActive, now)
            : { lastActive: snapshot.lastActive, invalidDate: false },
          enrollment?.assignedSince.size
            ? answersForReview(
                ctx,
                student._id,
                enrollment.assignedSince,
                lessonByPhase,
                titles,
                now,
              )
            : [],
        ]);
        const { lastActive } = activity;
        const since = Math.max(
          enrollment?.enrolledAt ?? 0,
          lastActive ? Date.parse(lastActive) : 0,
        );
        return {
          id: student._id,
          username: student.username,
          displayName: student.displayName ?? null,
          ...snapshot,
          lastActive,
          inactive:
            !!enrollment && !invalidDate && !activity.invalidDate && now - since >= 7 * 86400000,
          assignedLessons: assigned.length,
          completedAssignments: assigned.filter((id) =>
            phasesByLesson.get(id)?.every((phase) => completed.has(phase)),
          ).length,
          reviewLessons,
        };
      }),
    );

    return {
      teacher: {
        username: teacher.username,
        organizationName,
        organizationId: teacher.organizationId,
      },
      classes,
      students: studentsWithProgress,
    };
  },
});

/**
 * Retrieves course overview data for a teacher's students.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles"> }} args - The teacher user ID
 * @returns {Promise<{ rows: CourseOverviewRow[]; units: UnitColumn[] } | null>} Course overview rows and unit columns, or null if unauthorized
 */
export async function getTeacherCourseOverviewDataHandler(
  ctx: QueryCtx,
  args: RosterScope,
): Promise<{ rows: CourseOverviewRow[]; units: UnitColumn[] } | null> {
  const teacher = await getAuthorizedTeacher(ctx, args.userId);
  if (!teacher || teacher.metadata?.isDeactivated) {
    return null;
  }

  const { students } = await reportRoster(ctx, teacher, args);
  const rawLessons = (await ctx.db.query("lessons").collect())
    .sort((a, b) => a.unitNumber - b.unitNumber || a.orderIndex - b.orderIndex)
    .map((lesson) => ({
      id: lesson._id,
      unitNumber: lesson.unitNumber,
    }));

  if (rawLessons.length === 0) {
    return { rows: [], units: [] };
  }

  const rawLessonVersions = (
    await listLatestPublishedLessonVersions(
      ctx,
      rawLessons.map((lesson) => lesson.id),
    )
  ).map((version) => ({
    id: version._id,
    lessonId: version.lessonId,
    status: version.status,
    version: version.version,
  }));

  const rawStudents = students.map((student) => ({
    id: student._id,
    username: student.username,
    displayName: student.displayName ?? null,
  }));

  if (rawLessonVersions.length === 0) {
    return assembleCourseOverviewRows(rawStudents, rawLessons, [], [], []);
  }

  const lessonVersionIds = new Set(rawLessonVersions.map((version) => version.id));
  const rawPrimaryStandards = (await ctx.db.query("lesson_standards").collect())
    .filter((standard) => standard.isPrimary && lessonVersionIds.has(standard.lessonVersionId))
    .map((standard) => ({
      lessonVersionId: standard.lessonVersionId,
      standardId: standard.standardId,
      isPrimary: standard.isPrimary,
    }));

  if (rawPrimaryStandards.length === 0) {
    return assembleCourseOverviewRows(rawStudents, rawLessons, rawLessonVersions, [], []);
  }

  const standardIds = new Set(rawPrimaryStandards.map((standard) => standard.standardId));
  const competencyRows = (
    await Promise.all(
      students.map((student) =>
        ctx.db
          .query("student_competency")
          .withIndex("by_student", (q) => q.eq("studentId", student._id))
          .collect(),
      ),
    )
  )
    .flat()
    .filter((row) => standardIds.has(row.standardId))
    .map((row) => ({
      studentId: row.studentId,
      standardId: row.standardId,
      masteryLevel: row.masteryLevel,
    }));

  return assembleCourseOverviewRows(
    rawStudents,
    rawLessons,
    rawLessonVersions,
    rawPrimaryStandards,
    competencyRows,
  );
}

/**
 * Retrieves course overview data for a teacher's students.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles"> }} args - The teacher user ID
 * @returns {Promise<{ rows: CourseOverviewRow[]; units: UnitColumn[] } | null>} Course overview rows and unit columns, or null if unauthorized
 */
export const getTeacherCourseOverviewData = internalQuery({
  args: rosterFields,
  handler: async (ctx, args) => getTeacherCourseOverviewDataHandler(ctx, args),
});

/**
 * Retrieves gradebook data for a teacher's students in a specific unit.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles">; unitNumber: number }} args - The teacher user ID and unit number
 * @returns {Promise<{ rows: GradebookRow[]; lessons: GradebookLesson[] } | null>} Gradebook rows and lesson metadata, or null if unauthorized
 */
export async function getTeacherGradebookDataHandler(
  ctx: QueryCtx,
  args: RosterScope & { unitNumber: number },
): Promise<{ rows: GradebookRow[]; lessons: GradebookLesson[]; classes: ClassChoice[] } | null> {
  const teacher = await getAuthorizedTeacher(ctx, args.userId);
  if (!teacher || teacher.metadata?.isDeactivated) {
    return null;
  }

  const { students, classes } = await reportRoster(ctx, teacher, args);
  const rawLessons = (await ctx.db.query("lessons").collect())
    .filter((lesson) => lesson.unitNumber === args.unitNumber)
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((lesson) => ({
      id: lesson._id,
      title: lesson.title,
      orderIndex: lesson.orderIndex,
      unitNumber: lesson.unitNumber,
    }));

  if (rawLessons.length === 0) {
    return { classes, rows: [], lessons: [] };
  }

  const rawLessonVersions = (
    await listLatestPublishedLessonVersions(
      ctx,
      rawLessons.map((lesson) => lesson.id),
    )
  ).map((version) => ({
    id: version._id,
    lessonId: version.lessonId,
    status: version.status,
    version: version.version,
  }));

  if (rawLessonVersions.length === 0) {
    return { classes, ...assembleGradebookRows([], rawLessons, [], [], [], [], []) };
  }

  const lessonVersionIds = new Set(rawLessonVersions.map((version) => version.id));
  const rawPhaseVersions = (await ctx.db.query("phase_versions").collect())
    .filter((phase) => lessonVersionIds.has(phase.lessonVersionId))
    .map((phase) => ({
      id: phase._id,
      lessonVersionId: phase.lessonVersionId,
      phaseNumber: phase.phaseNumber,
      phaseType: phase.phaseType,
    }));

  const rawStudents = students.map((student) => ({
    id: student._id,
    username: student.username,
    displayName: student.displayName ?? null,
  }));

  const phaseTypes = new Map(rawPhaseVersions.map((phase) => [phase.id, phase.phaseType]));
  const progressRows = (
    await Promise.all(
      students.map((student) =>
        ctx.db
          .query("student_progress")
          .withIndex("by_user", (q) => q.eq("userId", student._id))
          .collect(),
      ),
    )
  )
    .flat()
    .filter((row) => {
      const type = phaseTypes.get(row.phaseId);
      return (
        phaseTypes.has(row.phaseId) &&
        (row.status !== "skipped" || phaseAllowsProgress(type ?? "", row.status))
      );
    })
    .map((row) => ({
      userId: row.userId,
      phaseId: row.phaseId,
      status: row.status,
    }));

  // One standard can span several lessons. Only phase records establish lesson progress.
  return {
    classes,
    ...assembleGradebookRows(
      rawStudents,
      rawLessons,
      rawLessonVersions,
      rawPhaseVersions,
      [],
      progressRows,
      [],
    ),
  };
}

/**
 * Retrieves gradebook data for a teacher's students in a specific unit.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles">; unitNumber: number }} args - The teacher user ID and unit number
 * @returns {Promise<{ rows: GradebookRow[]; lessons: GradebookLesson[]; classes:ClassChoice[] } | null>} Gradebook rows and lesson metadata, or null if unauthorized
 */
export const getTeacherGradebookData = internalQuery({
  args: {
    ...rosterFields,
    unitNumber: v.number(),
  },
  handler: async (ctx, args) => getTeacherGradebookDataHandler(ctx, args),
});

/**
 * Retrieves competency heatmap data for a teacher's organization.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles"> }} args - The teacher user ID
 * @returns {Promise<CompetencyHeatmapResponse | null>} Competency heatmap response with standards and student data, or null if unauthorized
 */
export async function getTeacherCompetencyHeatmapDataHandler(
  ctx: QueryCtx,
  args: RosterScope,
): Promise<(CompetencyHeatmapResponse & { classes: ClassChoice[] }) | null> {
  const teacher = await getAuthorizedTeacher(ctx, args.userId);
  if (!teacher || teacher.metadata?.isDeactivated) {
    return null;
  }

  const standards = (await ctx.db.query("competency_standards").collect()).map((standard) => ({
    id: standard._id,
    code: standard.code,
    description: standard.description,
    studentFriendlyDescription: standard.studentFriendlyDescription ?? null,
    category: standard.category ?? null,
    isActive: standard.isActive,
  }));

  const { students, classes } = await reportRoster(ctx, teacher, args);
  const rawStudents = students.map((student) => ({
    id: student._id,
    username: student.username,
    displayName: student.displayName ?? null,
  }));

  const competencyRows = (
    await Promise.all(
      students.map((student) =>
        ctx.db
          .query("student_competency")
          .withIndex("by_student", (q) => q.eq("studentId", student._id))
          .collect(),
      ),
    )
  )
    .flat()
    .map((row) => ({
      studentId: row.studentId,
      standardId: row.standardId,
      masteryLevel: row.masteryLevel,
      evidenceActivityId: row.evidenceActivityId ?? null,
      lastUpdated: row.lastUpdated,
      updatedBy: row.updatedBy ?? null,
    }));

  return { classes, ...assembleCompetencyHeatmapRows(rawStudents, standards, competencyRows) };
}

/**
 * Retrieves competency heatmap data for a teacher's organization.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles"> }} args - The teacher user ID
 * @returns {Promise<CompetencyHeatmapResponse | null>} Competency heatmap response with standards and student data, or null if unauthorized
 */
export const getTeacherCompetencyHeatmapData = internalQuery({
  args: rosterFields,
  handler: async (ctx, args) => getTeacherCompetencyHeatmapDataHandler(ctx, args),
});

/**
 * Retrieves detailed competency data for a specific student.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles">; studentId: Id<"profiles"> }} args - The teacher user ID and student profile ID
 * @returns {Promise<StudentCompetencyDetail | null>} Student competency detail with standards and lesson mappings, or null if unauthorized
 */
export async function getTeacherStudentCompetencyDetailHandler(
  ctx: QueryCtx,
  args: ClassScope & { studentId: Id<"profiles">; cursor?: string },
): Promise<(StudentCompetencyDetail & Awaited<ReturnType<typeof independentHistory>>) | null> {
  const teacher = await getAuthorizedTeacher(ctx, args.userId);
  if (!teacher || teacher.metadata?.isDeactivated) {
    return null;
  }

  const student = await reportStudent(ctx, teacher, args);
  if (!student) {
    return null;
  }

  const rawStudent = {
    id: student._id,
    username: student.username,
    displayName: student.displayName ?? null,
  };

  const [standards, competencyRows, rawLessonVersions, rawLessons, rawLessonStandards] =
    await Promise.all([
      ctx.db.query("competency_standards").collect(),
      ctx.db
        .query("student_competency")
        .withIndex("by_student", (q) => q.eq("studentId", student._id))
        .collect(),
      ctx.db.query("lesson_versions").collect(),
      ctx.db.query("lessons").collect(),
      ctx.db.query("lesson_standards").collect(),
    ]);

  const mappedStandards = standards.map((standard) => ({
    id: standard._id,
    code: standard.code,
    description: standard.description,
    studentFriendlyDescription: standard.studentFriendlyDescription ?? null,
    category: standard.category ?? null,
    isActive: standard.isActive,
  }));

  const mappedCompetencyRows = competencyRows.map((row) => ({
    studentId: row.studentId,
    standardId: row.standardId,
    masteryLevel: row.masteryLevel,
    evidenceActivityId: row.evidenceActivityId ?? null,
    lastUpdated: row.lastUpdated,
    updatedBy: row.updatedBy ?? null,
  }));

  const mappedLessonVersions = [
    ...buildLatestPublishedLessonVersionMap(rawLessonVersions).values(),
  ].map((version) => ({
    id: version._id,
    lessonId: version.lessonId,
    version: version.version,
  }));

  const mappedLessons = rawLessons.map((lesson) => ({
    id: lesson._id,
    unitNumber: lesson.unitNumber,
    title: lesson.title,
  }));

  const mappedLessonStandards = rawLessonStandards.map((ls) => ({
    standardId: ls.standardId,
    lessonVersionId: ls.lessonVersionId,
    isPrimary: ls.isPrimary,
  }));

  const liveVersions = new Set(mappedLessonVersions.map((v) => v.id));
  const primaryVersions = new Map<string, Set<string>>();
  for (const { standardId, lessonVersionId, isPrimary } of mappedLessonStandards) {
    if (!isPrimary || !liveVersions.has(lessonVersionId)) continue;
    const versions = primaryVersions.get(standardId) ?? new Set<string>();
    versions.add(lessonVersionId);
    primaryVersions.set(standardId, versions);
  }

  const detail = assembleStudentCompetencyDetail(
    rawStudent,
    mappedStandards,
    mappedCompetencyRows,
    mappedLessonStandards,
    mappedLessonVersions,
    mappedLessons,
  );
  for (const competency of detail.competencies) {
    if ((primaryVersions.get(competency.standardId)?.size ?? 0) > 1) {
      competency.unitNumber = null;
      competency.lessonTitle = "Multiple lessons";
    }
  }
  return { ...detail, ...(await independentHistory(ctx, student._id, args.cursor ?? null)) };
}

/**
 * Retrieves detailed competency data for a specific student.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles">; studentId: Id<"profiles"> }} args - The teacher user ID and student profile ID
 * @returns {Promise<(StudentCompetencyDetail & Awaited<ReturnType<typeof independentHistory>>) | null>} Student competency detail with standards and lesson mappings, or null if unauthorized
 */
export const getTeacherStudentCompetencyDetail = internalQuery({
  args: {
    ...classFields,
    studentId: v.id("profiles"),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => getTeacherStudentCompetencyDetailHandler(ctx, args),
});

/**
 * Convex internalQuery wrapper: get teacher student detail.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const getTeacherStudentDetail = internalQuery({
  args: {
    ...classFields,
    studentId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher || teacher.metadata?.isDeactivated) {
      return { status: "unauthorized" as const };
    }

    const student = await reportStudent(ctx, teacher, args);
    if (!student) {
      return { status: "not_found" as const };
    }

    const organizationName = await getOrganizationName(ctx, teacher.organizationId);
    const curriculum = await loadProgressPhases(ctx);
    const progressRows = await ctx.db
      .query("student_progress")
      .withIndex("by_user", (q) => q.eq("userId", student._id))
      .collect();
    const { snapshot } = buildStudentProgressSnapshot(
      progressRows,
      curriculum,
      args.now ?? Date.now(),
    );
    const units = await listStudentDetailUnits(ctx, student._id);

    return {
      status: "success" as const,
      canResetPassword:
        !student.metadata?.isDeactivated && (await teachesStudent(ctx, teacher._id, student._id)),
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

/**
 * Convex internalQuery wrapper: get teacher lesson monitoring data.
 * @returns {Promise<unknown>} The wrapper result.
 */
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

    const unitLessons = (await ctx.db.query("lessons").collect())
      .filter((lesson) => lesson.unitNumber === args.unitNumber)
      .sort((a, b) => a.orderIndex - b.orderIndex);

    if (unitLessons.length === 0) {
      return { status: "not_found" as const };
    }

    const selectedLesson = unitLessons.find((lesson) => lesson._id === args.lessonId);
    if (!selectedLesson) {
      return { status: "not_found" as const };
    }

    const latestPublishedByLessonId = buildLatestPublishedLessonVersionMap(
      await ctx.db.query("lesson_versions").collect(),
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
          sections: sections.map((section) => ({
            id: section._id,
            sectionType: section.sectionType,
            content: section.content,
          })),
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

/**
 * Retrieves submission evidence detail for a student's lesson work.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles">; studentId: Id<"profiles">; lessonId: Id<"lessons">; studentName: string }} args - The teacher user ID, student ID, lesson ID, and student display name
 * @returns {Promise<{ studentName: string; lessonTitle: string; phases: Array<{ phaseNumber: number; phaseId: string; title: string; status: string; completedAt: number | null; spreadsheetData: unknown | null; evidence: SubmissionEvidence[] }>; studentErrorSummary: unknown } | null>} Submission detail with phases, evidence, and error summary, or null if unauthorized
 */
export async function getSubmissionDetailHandler(
  ctx: QueryCtx,
  args: ClassScope & {
    studentId: Id<"profiles">;
    lessonId: Id<"lessons">;
    studentName: string;
  },
): Promise<{
  studentName: string;
  lessonTitle: string;
  phases: Array<{
    phaseNumber: number;
    phaseId: string;
    title: string;
    status: string;
    completedAt: number | null;
    spreadsheetData: unknown | null;
    evidence: SubmissionEvidence[];
  }>;
  studentErrorSummary: unknown;
} | null> {
  const teacher = await getAuthorizedTeacher(ctx, args.userId);
  if (!teacher || teacher.metadata?.isDeactivated) {
    return null;
  }

  const student = await reportStudent(ctx, teacher, args);
  if (!student) {
    return null;
  }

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

  const phaseIds = rawPhases.map((p) => p._id);

  const progressRows = await ctx.db
    .query("student_progress")
    .withIndex("by_user", (q) => q.eq("userId", args.studentId))
    .filter((q) => q.or(...phaseIds.map((id) => q.eq(q.field("phaseId"), id))))
    .collect();

  const completionRows = await ctx.db
    .query("activity_completions")
    .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
    .filter((q) => q.eq(q.field("lessonId"), args.lessonId))
    .collect();

  const spreadsheetByPhaseNumber = new Map<number, unknown>();
  const evidenceByPhaseNumber = new Map<number, SubmissionEvidence[]>();

  if (completionRows.length > 0) {
    const activityIds = completionRows.map((completion) => completion.activityId);
    const phaseByActivityId = new Map(
      completionRows.map((completion) => [completion.activityId, completion.phaseNumber]),
    );
    const spreadsheetRows = await ctx.db
      .query("student_spreadsheet_responses")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .filter((q) => q.or(...activityIds.map((id) => q.eq(q.field("activityId"), id))))
      .collect();

    for (const row of spreadsheetRows) {
      const phaseNum = phaseByActivityId.get(row.activityId);
      const spreadsheetRow = row as SpreadsheetSubmission;
      if (phaseNum === undefined || !spreadsheetRow.spreadsheetData) continue;

      spreadsheetByPhaseNumber.set(phaseNum, spreadsheetRow.spreadsheetData);
      const activity = await ctx.db.get(row.activityId);
      const evidence: SubmissionEvidence = {
        kind: "spreadsheet",
        activityId: row.activityId,
        activityTitle: activity?.displayName ?? "Spreadsheet activity",
        componentKey: activity?.componentKey ?? "spreadsheet",
        submittedAt: new Date(row.updatedAt).toISOString(),
        spreadsheetData: spreadsheetRow.spreadsheetData,
      };
      const existingEvidence = evidenceByPhaseNumber.get(phaseNum) ?? [];
      existingEvidence.push(evidence);
      evidenceByPhaseNumber.set(phaseNum, existingEvidence);
    }
  }

  const sectionsByPhase = await Promise.all(
    rawPhases.map(async (phase) => ({
      phaseNumber: phase.phaseNumber,
      sections: await ctx.db
        .query("phase_sections")
        .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phase._id))
        .collect(),
    })),
  );
  const practicePhaseByActivityId = new Map<Id<"activities">, number>();
  sectionsByPhase.sort((a, b) => a.phaseNumber - b.phaseNumber);
  for (const { phaseNumber, sections } of sectionsByPhase) {
    for (const section of sections) {
      if (section.sectionType !== "activity" || !("activityId" in section.content)) continue;
      const activityId = ctx.db.normalizeId("activities", section.content.activityId);
      if (activityId && !practicePhaseByActivityId.has(activityId)) {
        practicePhaseByActivityId.set(activityId, phaseNumber);
      }
    }
  }

  const mayReadChecks =
    teacher.role === "teacher" &&
    practicePhaseByActivityId.size > 0 &&
    (await teachesStudent(ctx, teacher._id, args.studentId));
  const practiceRows = await Promise.all(
    [...practicePhaseByActivityId].map(async ([activityId, phaseNumber]) => {
      const row = await latestSubmittedAnswer(ctx, args.studentId, activityId);
      if (!row) return null;
      const activity = await ctx.db.get(activityId);
      const comparison =
        activity?.componentKey === LESSON11_COMPONENT
          ? (await lessonComparison(ctx, activity, row))?.comparison
          : undefined;
      let sharedChecks: SharedCheckHistory | undefined;
      if (
        mayReadChecks &&
        activity?.componentKey === LESSON11_COMPONENT &&
        activity.stableActivityId?.endsWith(".independent")
      ) {
        // A successful correction can follow a shared check on any earlier attempt.
        const shared = await ctx.db
          .query("activity_submissions")
          .withIndex("by_user_activity_shared_step", (q) =>
            q.eq("userId", args.studentId).eq("activityId", activityId).gt("sharedStepAt", 0),
          )
          .order("desc")
          .take(6);
        const attempts = shared.slice(0, 5).flatMap((source) => {
          const steps = sharedLessonSteps(activity, source);
          return source.attemptOrdinal && steps.length
            ? [{ attempt: source.attemptOrdinal, steps }]
            : [];
        });
        if (attempts.length) sharedChecks = { attempts, hasOlder: shared.length > 5 };
      }
      return { activityId, phaseNumber, row, activity, comparison, sharedChecks };
    }),
  );

  for (const entry of practiceRows) {
    if (!entry) continue;
    const { activityId, phaseNumber, row, activity } = entry;
    const submissionData = row.submissionData as
      | PracticeSubmissionEvidence
      | Record<string, unknown>;
    const review =
      activity?.componentKey === LESSON11_COMPONENT && currentLessonPractice(activity)
        ? lessonReview(
            activity.stableActivityId,
            row.submissionData,
            row.score,
            row.maxScore,
            "teacher",
          )
        : undefined;
    const evidence: SubmissionEvidence = {
      kind: "practice",
      ...review,
      ...(entry.comparison && { comparison: entry.comparison }),
      ...(entry.sharedChecks && { sharedChecks: entry.sharedChecks }),
      activityId,
      activityTitle: activity?.displayName ?? "Practice submission",
      componentKey: activity?.componentKey ?? "practice",
      submittedAt: new Date(row.submittedAt).toISOString(),
      attemptNumber:
        typeof submissionData.attemptNumber === "number" ? submissionData.attemptNumber : 1,
      score: row.score ?? null,
      maxScore: row.maxScore ?? null,
      feedback: row.feedback ?? null,
      submissionData,
    };

    const existingEvidence = evidenceByPhaseNumber.get(phaseNumber) ?? [];
    existingEvidence.push(evidence);
    evidenceByPhaseNumber.set(phaseNumber, existingEvidence);
  }

  const progressByPhaseId = new Map<string, (typeof progressRows)[number]>();
  for (const row of progressRows) {
    progressByPhaseId.set(row.phaseId, row);
  }

  const phases = [...rawPhases]
    .sort((a, b) => a.phaseNumber - b.phaseNumber)
    .map((phase) => {
      const progress = progressByPhaseId.get(phase._id);
      const status =
        progress?.status === "skipped" && !phaseAllowsProgress(phase.phaseType, progress.status)
          ? "not_started"
          : (progress?.status ?? "not_started");
      const title =
        phase.title?.trim() ||
        DEFAULT_PHASE_NAMES[phase.phaseNumber] ||
        `Phase ${phase.phaseNumber}`;

      return {
        phaseNumber: phase.phaseNumber,
        phaseId: phase._id,
        title,
        status,
        completedAt: status === "completed" ? (progress?.completedAt ?? null) : null,
        spreadsheetData: spreadsheetByPhaseNumber.get(phase.phaseNumber) ?? null,
        evidence: evidenceByPhaseNumber.get(phase.phaseNumber) ?? [],
      };
    });

  const practiceEnvelopes = [];
  for (const evidenceList of evidenceByPhaseNumber.values()) {
    for (const evidence of evidenceList) {
      if (evidence.kind === "practice" && evidence.submissionData) {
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
    lessonTitle: lessonVersion.title ?? lesson.title,
    phases,
    studentErrorSummary,
  };
}

/**
 * Retrieves submission evidence detail for a student's lesson work.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles">; studentId: Id<"profiles">; lessonId: Id<"lessons">; studentName: string }} args - The teacher user ID, student ID, lesson ID, and student display name
 * @returns {Promise<{ studentName: string; lessonTitle: string; phases: Array<{ phaseNumber: number; phaseId: string; title: string; status: string; completedAt: number | null; spreadsheetData: unknown | null; evidence: SubmissionEvidence[] }>; studentErrorSummary: unknown } | null>} Submission detail with phases, evidence, and error summary, or null if unauthorized
 */
export const getSubmissionDetail = internalQuery({
  args: {
    ...classFields,
    studentId: v.id("profiles"),
    lessonId: v.id("lessons"),
    studentName: v.string(),
  },
  handler: async (ctx, args) => getSubmissionDetailHandler(ctx, args),
});

/**
 * Convex internalQuery wrapper: get profile with org.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const getProfileWithOrg = internalQuery({
  args: {
    userId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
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

/**
 * Convex internalQuery wrapper: get lesson error summary.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const getLessonErrorSummary = internalQuery({
  args: {
    ...rosterFields,
    lessonId: v.id("lessons"),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher || teacher.metadata?.isDeactivated) {
      return null;
    }

    const lesson = await ctx.db.get(args.lessonId);
    if (!lesson) return null;

    const { students } = await reportRoster(ctx, teacher, args);
    const studentSubmissions = (
      await Promise.all(
        students.map(async (student) => {
          const completed = await ctx.db
            .query("activity_completions")
            .withIndex("by_student", (q) => q.eq("studentId", student._id))
            .filter((q) => q.eq(q.field("lessonId"), args.lessonId))
            .collect();
          const activityIds = new Set(completed.map((row) => row.activityId));
          return Promise.all(
            [...activityIds].map((id) => latestSubmittedAnswer(ctx, student._id, id)),
          );
        }),
      )
    )
      .flat()
      .filter((row) => row !== null);
    if (studentSubmissions.length === 0) return null;

    const latestByStudentAndActivity = new Map<string, (typeof studentSubmissions)[number]>();
    for (const row of studentSubmissions) {
      const key = `${row.userId}:${row.activityId}`;
      const current = latestByStudentAndActivity.get(key);
      if (
        !current ||
        row.submittedAt > current.submittedAt ||
        (row.submittedAt === current.submittedAt && row.updatedAt >= current.updatedAt)
      ) {
        latestByStudentAndActivity.set(key, row);
      }
    }

    const envelopes = [];
    const studentIdMap = new Map<string, string>();

    for (const [key, row] of latestByStudentAndActivity.entries()) {
      const data = row.submissionData as Record<string, unknown>;
      if (data.contractVersion === "practice.v1") {
        envelopes.push(data);
        const [, studentId] = key.split(":");
        studentIdMap.set(data.activityId as string, studentId as string);
      }
    }

    if (envelopes.length === 0) return null;

    const { buildDeterministicSummary } = await import("@math-platform/practice-core");

    return buildDeterministicSummary(args.lessonId, envelopes as never, studentIdMap);
  },
});

/**
 * Convex internalQuery wrapper: get teacher lesson preview.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const getTeacherLessonPreview = internalQuery({
  args: { lessonIdentifier: v.string(), userId: v.id("profiles") },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    let lesson = null;
    try {
      lesson = await ctx.db.get(args.lessonIdentifier as Id<"lessons">);
    } catch {}

    if (!lesson) {
      lesson = await ctx.db
        .query("lessons")
        .withIndex("by_slug", (q) => q.eq("slug", args.lessonIdentifier))
        .unique();
    }

    if (!lesson) return null;

    const versions = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
      .collect();

    const latestVersion = resolveLatestPublishedLessonVersion(versions);
    if (!latestVersion) {
      return {
        lessonTitle: lesson.title,
        unitNumber: lesson.unitNumber,
        lessonNumber: lesson.orderIndex,
        phases: [],
      };
    }

    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", latestVersion._id))
      .collect();

    phases.sort((a, b) => a.phaseNumber - b.phaseNumber);

    const sectionsByPhaseId = new Map<
      string,
      { id: string; sequenceOrder: number; sectionType: string; content: unknown }[]
    >();
    const phaseIds = phases.map((p) => p._id);
    const allSections = await Promise.all(
      phaseIds.map((phaseId) =>
        ctx.db
          .query("phase_sections")
          .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phaseId))
          .collect(),
      ),
    );
    phaseIds.forEach((phaseId, i) => {
      sectionsByPhaseId.set(
        phaseId,
        allSections[i]
          .sort((a, b) => a.sequenceOrder - b.sequenceOrder)
          .map((s) => ({
            id: s._id,
            sequenceOrder: s.sequenceOrder,
            sectionType: s.sectionType,
            content: s.content,
          })),
      );
    });

    return {
      lessonTitle: lesson.title,
      unitNumber: lesson.unitNumber,
      lessonNumber: lesson.orderIndex,
      phases: phases.map((p) => ({
        phaseId: p._id,
        phaseNumber: p.phaseNumber,
        phaseType: p.phaseType,
        title: p.title ?? DEFAULT_PHASE_LABELS[p.phaseType] ?? "Phase",
        sections: sectionsByPhaseId.get(p._id) ?? [],
        status: "available" as const,
        completed: false,
      })),
    };
  },
});

const DEFAULT_PHASE_LABELS: Record<string, string> = {
  explore: "Explore",
  vocabulary: "Vocabulary",
  learn: "Learn",
  key_concept: "Key Concept",
  worked_example: "Example",
  guided_practice: "Guided Practice",
  independent_practice: "Practice",
  assessment: "Assessment",
  discourse: "Think About It",
  reflection: "Reflection",
};

/**
 * Convex internalQuery wrapper: get standards coverage.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const getStandardsCoverage = internalQuery({
  args: { unitNumber: v.optional(v.number()), userId: v.id("profiles") },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    const allStandards = await ctx.db.query("competency_standards").collect();
    const activeStandards = allStandards.filter((s) => s.isActive);

    const allLessons = await ctx.db.query("lessons").collect();
    const moduleLessons =
      args.unitNumber != null
        ? allLessons.filter((l) => l.unitNumber === args.unitNumber)
        : allLessons;
    moduleLessons.sort((a, b) => {
      if (a.unitNumber !== b.unitNumber) return a.unitNumber - b.unitNumber;
      return a.orderIndex - b.orderIndex;
    });

    const lessonVersions = await ctx.db.query("lesson_versions").collect();
    const latestVersionMap = buildLatestPublishedLessonVersionMap(lessonVersions);

    const lessonStandards = await ctx.db.query("lesson_standards").collect();

    const standardsCoverage = activeStandards.map((standard) => {
      const lessonsCoveringStandard: Array<{
        lessonId: string;
        lessonTitle: string;
        lessonSlug: string;
        lessonOrderIndex: number;
        isPrimary: boolean;
      }> = [];

      for (const lesson of moduleLessons) {
        const latestVersion = latestVersionMap.get(lesson._id);
        if (!latestVersion) continue;

        const lessonStandardEntries = lessonStandards.filter(
          (ls) => ls.lessonVersionId === latestVersion._id && ls.standardId === standard._id,
        );

        for (const ls of lessonStandardEntries) {
          lessonsCoveringStandard.push({
            lessonId: lesson._id,
            lessonTitle: lesson.title,
            lessonSlug: lesson.slug,
            lessonOrderIndex: lesson.orderIndex,
            isPrimary: ls.isPrimary,
          });
        }
      }

      return {
        standardId: standard._id,
        standardCode: standard.code,
        standardDescription: standard.description,
        studentFriendlyDescription: standard.studentFriendlyDescription,
        category: standard.category,
        lessons: lessonsCoveringStandard,
      };
    });

    return {
      standards: standardsCoverage,
      lessons: moduleLessons.map((l) => ({
        id: l._id,
        title: l.title,
        slug: l.slug,
        unitNumber: l.unitNumber,
        orderIndex: l.orderIndex,
        learningObjectives: l.learningObjectives ?? [],
      })),
    };
  },
});

/**
 * Convex internalQuery wrapper: get teacher srs dashboard data.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const getTeacherSrsDashboardData = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.optional(v.id("classes")),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    const classes = await ctx.db
      .query("classes")
      .withIndex("by_teacher", (q) => q.eq("teacherId", teacher._id))
      .collect();

    const activeClasses = classes.filter((c) => !c.archived);
    const currentClassId = args.classId ?? activeClasses[0]?._id;

    if (!currentClassId) {
      return {
        classes: activeClasses.map((c) => ({ id: c._id, name: c.name })),
        currentClassId: null,
        classHealth: null,
        overdueLoad: null,
        streaks: [],
        weakObjectives: [],
        strugglingStudents: [],
        misconceptions: [],
      };
    }

    const currentClass = await ctx.db.get(currentClassId);
    if (!currentClass || currentClass.teacherId !== teacher._id) {
      return null;
    }

    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", currentClassId))
      .collect();

    const activeStudents = enrollments.filter((e) => e.status === "active");
    const studentIds = activeStudents.map((e) => e.studentId);
    const now = Date.now();
    const todayStart = new Date(now);
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayStartMs = todayStart.getTime();
    const yesterdayMs = todayStartMs - 24 * 60 * 60 * 1000;

    const [cardsArrays, sessionsArrays, profilesResults] = await Promise.all([
      Promise.all(
        studentIds.map((studentId) =>
          ctx.db
            .query("srs_cards")
            .withIndex("by_student", (q) => q.eq("studentId", studentId))
            .collect(),
        ),
      ).catch(() => null),
      Promise.all(
        studentIds.map((studentId) =>
          ctx.db
            .query("srs_sessions")
            .withIndex("by_student", (q) => q.eq("studentId", studentId))
            .collect(),
        ),
      ).catch(() => null),
      Promise.all(studentIds.map((studentId) => ctx.db.get("profiles", studentId))).catch(
        () => null,
      ),
    ]);

    const profilesMap = new Map(
      (profilesResults ?? [])
        .filter((p): p is NonNullable<typeof p> => p !== null)
        .map((p) => [p._id, p]),
    );

    let totalActiveStudents = 0;
    let practicedToday = 0;
    let totalStability = 0;
    let cardCount = 0;

    const perStudentOverdue: Array<{ studentId: string; overdueCount: number }> = [];
    let totalOverdue = 0;

    const studentStreaks: Array<{ studentId: string; displayName: string; streak: number }> = [];
    const nowIso = new Date(now).toISOString();

    for (let i = 0; i < activeStudents.length; i++) {
      const enrollment = activeStudents[i];
      const cards = cardsArrays?.[i] ?? [];
      const sessions = sessionsArrays?.[i] ?? [];
      const profile = profilesMap.get(enrollment.studentId);

      if (cards.length > 0) {
        totalActiveStudents++;
        for (const card of cards) {
          totalStability += card.stability;
          cardCount++;
        }
      }

      const overdueCards = cards.filter((c) => c.dueDate < nowIso);
      const overdueCount = overdueCards.length;
      totalOverdue += overdueCount;
      perStudentOverdue.push({ studentId: enrollment.studentId, overdueCount });

      const completedSessions = sessions.filter((s) => s.completedAt !== undefined);
      if (completedSessions.length === 0) continue;

      const practicedTodaySession = completedSessions.some(
        (s) => s.completedAt && s.completedAt >= todayStartMs,
      );
      if (practicedTodaySession) {
        practicedToday++;
      }

      if (!profile) continue;

      const uniqueDays = Array.from(
        new Set(
          completedSessions.map((s) => {
            const d = new Date(s.completedAt!);
            return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
          }),
        ),
      ).sort((a, b) => b - a);

      const mostRecent = uniqueDays[0];
      let streak = 0;

      if (mostRecent === todayStartMs || mostRecent === yesterdayMs) {
        streak = 1;
        let checkDay = mostRecent;
        for (let j = 1; j < uniqueDays.length; j++) {
          const expected = checkDay - 24 * 60 * 60 * 1000;
          if (uniqueDays[j] === expected) {
            streak++;
            checkDay = uniqueDays[j];
          } else if (uniqueDays[j] < expected) {
            break;
          }
        }
      }

      if (streak > 0) {
        studentStreaks.push({
          studentId: enrollment.studentId,
          displayName: profile.displayName ?? profile.username,
          streak,
        });
      }
    }

    studentStreaks.sort((a, b) => b.streak - a.streak);

    const avgStabilityDays = cardCount > 0 ? totalStability / cardCount : 0;

    // A null result identifies a failed lookup. Empty lists are successful reads.
    const [weakObjectives, strugglingStudents, misconceptions] = await Promise.all([
      getWeakObjectivesHandler(ctx, { classId: currentClassId }).catch(() => null),
      getStrugglingStudentsHandler(ctx, { classId: currentClassId }).catch(() => null),
      getMisconceptionSummaryHandler(ctx, { classId: currentClassId }).catch(() => null),
    ]);

    return {
      classes: activeClasses.map((c) => ({ id: c._id, name: c.name })),
      currentClassId,
      classHealth: cardsArrays
        ? {
            totalActiveStudents,
            practicedToday: sessionsArrays ? practicedToday : null,
            avgStabilityDays,
            totalCards: cardCount,
          }
        : null,
      overdueLoad: cardsArrays
        ? {
            totalOverdue,
            perStudent: perStudentOverdue,
          }
        : null,
      streaks: sessionsArrays && profilesResults ? studentStreaks.slice(0, 5) : null,
      weakObjectives,
      strugglingStudents,
      misconceptions,
    };
  },
});
