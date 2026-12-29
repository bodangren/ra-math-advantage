import { masteryReport } from "./mastery";
import { recentIm3SkillAttempts, recentPrerequisites } from "./study";
import { beforeClassStart, studentStartUnit } from "./lib/class_start";
import { courseOf, courseRow, courseLessons, lessonByCourseAndSlug } from "./lib/courses";
import { isCourseKey } from "../lib/courses/registry";
import { canonicalCcssCode } from "../lib/courses/ccss";
import { parabolaWidthQuestion } from "../lib/curriculum/student-language";
import { getAssignableVersion, getModuleEditions } from "./teacher/lessonAssignment";
import { independentHistory, independentProgress } from "./lib/independent_history";
import { currentStudentReviewCards } from "./objectiveProficiency";
import {
  currentLessonPractice,
  lessonComparison,
  lessonReview,
  sharedLessonSteps,
} from "./lib/lesson_review";
import type { LessonPracticeReceipt, ReviewedStep } from "../lib/activities/submission";
import { LESSON11_COMPONENT } from "../lib/activities/lesson-1-1-practice";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { getAuthorizedTeacher, teachesStudent } from "./auth";
import { summarizeStudentErrors } from "@math-platform/practice-core/error-analysis";
import {
  practiceSubmissionEnvelopeSchema,
  type PracticeSubmissionPart,
} from "@math-platform/practice-core/contract";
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
  type ProgressRowLike,
} from "../lib/progress/published-curriculum";
import {
  getWeakObjectivesHandler,
  getStrugglingStudentsHandler,
  getMisconceptionSummaryHandler,
} from "./teacher/srs_queries";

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
  stepProgress?: LessonPracticeReceipt["stepProgress"];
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
async function loadProgressPhases(ctx: QueryCtx, teacherId: Id<"profiles">, courseKey = "im3") {
  const editions = await getModuleEditions(ctx, teacherId, undefined, courseKey);
  const lessonRows = editions.map(({ lesson }) => lesson);
  const lessonVersions = editions.map(({ version }) => version);
  const phaseVersions = (
    await Promise.all(
      lessonVersions.map((version) =>
        ctx.db
          .query("phase_versions")
          .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id))
          .collect(),
      ),
    )
  ).flat();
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
  const titles = new Map<string, string>(
    editions.map(({ lesson, version }) => [lesson._id, version.title ?? lesson.title]),
  );
  const unitByLesson = new Map<string, number>(
    lessonRows.map((lesson) => [lesson._id, lesson.unitNumber]),
  );
  return {
    unitByLesson,
    phasesByLesson,
    activePhaseIds,
    optionalPhaseIds,
    lessonByPhase,
    titles,
    lessons: lessonRows,
    lessonVersions,
    phaseVersions,
  };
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
    unitByLesson,
  }: Awaited<ReturnType<typeof loadProgressPhases>>,
  now: number,
  startUnit = 1,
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
  // Lessons before the class start show recent work, but they do not count.
  const counted = new Set(
    [...activePhaseIds].filter(
      (phase) =>
        !beforeClassStart(unitByLesson.get(lessonByPhase.get(phase) ?? "") ?? 0, startUnit),
    ),
  );
  const { lastActive } = buildPublishedProgressSnapshot({ activePhaseIds, progressRows });
  const snapshot = {
    ...buildPublishedProgressSnapshot({ activePhaseIds: counted, progressRows }),
    lastActive,
    currentLesson,
  };
  return { snapshot, completed, invalidDate };
}

async function lessonResponseDates(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  { lessonByPhase, phaseVersions }: Awaited<ReturnType<typeof loadProgressPhases>>,
  now: number,
) {
  const dates = new Map<string, number>();
  const record = (id: string, at: number) => dates.set(id, Math.max(at, dates.get(id) ?? 0));

  // Match the latest non-draft answer in the lesson viewer. Skip earlier attempts by index.
  let before: Id<"activities"> | undefined;
  while (true) {
    const row: Doc<"activity_submissions"> | null = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_activity", (q) => {
        const byStudent = q.eq("userId", studentId);
        return before ? byStudent.lt("activityId", before) : byStudent;
      })
      .order("desc")
      .filter((q) => q.neq(q.field("submissionData.status"), "draft"))
      .first();
    if (!row) break;
    const { activityId, submissionData: data, submittedAt } = row;
    before = activityId;
    if (
      !validDate(submittedAt, now) ||
      activityId !== data.activityId ||
      data.mode === "worked_example" ||
      data.mode === "teaching"
    )
      continue;
    const hasPart = data.parts.some(({ rawAnswer }) => {
      if (rawAnswer == null) return false;
      if (typeof rawAnswer === "object") return Object.keys(rawAnswer).length > 0;
      return String(rawAnswer).trim().length > 0;
    });
    if (!hasPart) {
      // Written answers can be stored separately from graded parts.
      const written = Object.entries(data.answers).some(
        ([key, value]) =>
          !data.parts.some((part) => part.partId === key) &&
          typeof value === "string" &&
          value.trim(),
      );
      if (!written || (await ctx.db.get(activityId))?.componentKey !== LESSON11_COMPONENT) continue;
    }
    const linked = new Set<string>();
    for await (const section of ctx.db
      .query("phase_sections")
      .withIndex("by_content_activityId", (q) => q.eq("content.activityId", activityId))) {
      const id = lessonByPhase.get(section.phaseVersionId);
      if (section.sectionType === "activity" && id) linked.add(id);
    }
    if (linked.size === 1) record([...linked][0], submittedAt);
  }
  // A spreadsheet reaches the viewer through a completion in the same lesson and phase.
  for await (const sheet of ctx.db
    .query("student_spreadsheet_responses")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))) {
    if (!Object.keys(sheet.spreadsheetData).length || !validDate(sheet.updatedAt, now)) continue;
    for await (const completion of ctx.db
      .query("activity_completions")
      .withIndex("by_student_and_activity", (q) =>
        q.eq("studentId", studentId).eq("activityId", sheet.activityId),
      )) {
      const current = phaseVersions.some(
        (phase) =>
          phase.phaseNumber === completion.phaseNumber &&
          lessonByPhase.get(phase._id) === completion.lessonId,
      );
      if (current) record(completion.lessonId, sheet.updatedAt);
    }
  }
  return dates;
}

async function listStudentDetailUnits(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  curriculum: Awaited<ReturnType<typeof loadProgressPhases>>,
  progressRows: Doc<"student_progress">[],
  now: number,
) {
  const { lessons, lessonVersions, phaseVersions, lessonByPhase } = curriculum;
  const responses = await lessonResponseDates(ctx, studentId, curriculum, now);
  const lastWork = new Map(responses);
  for (const row of progressRows) {
    const id = lessonByPhase.get(row.phaseId);
    if (
      id &&
      (row.status === "completed" || row.status === "in_progress") &&
      validDate(row.updatedAt, now)
    ) {
      lastWork.set(id, Math.max(lastWork.get(id) ?? 0, row.updatedAt));
    }
  }
  const published = buildPublishedUnitProgressRows({
    lessons,
    lessonVersions,
    phaseVersions,
    progressRows,
  });
  let currentLessonId: string | null = null;
  let latest = 0;
  const units = published.map((unit) => ({
    ...unit,
    lessons: unit.lessons
      .filter((lesson) => lesson.totalPhases > 0)
      .map((lesson) => {
        const at = lastWork.get(lesson.id) ?? 0;
        if (lesson.completedPhases < lesson.totalPhases && at > latest) {
          latest = at;
          currentLessonId = lesson.id;
        }
        return { ...lesson, hasResponses: responses.has(lesson.id) };
      }),
  }));
  return { units, currentLessonId };
}

interface ClassWork {
  enrolledAt: number;
  startUnit: number;
  assignedSince: Map<string, number>;
}

const classFields = {
  courseKey: v.optional(v.string()),
  userId: v.id("profiles"),
  classId: v.optional(v.string()),
  now: v.optional(v.number()),
};
const rosterFields = { ...classFields, q: v.optional(v.string()) };
type ClassScope = { courseKey?: string; userId: Id<"profiles">; classId?: string; now?: number };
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
  const key = courseOf(args);
  let hasCourseClasses = false;
  const classes: ClassChoice[] = [];
  const starts = new Map<Id<"classes">, number>();
  for (const owner of owners) {
    for await (const classroom of ctx.db
      .query("classes")
      .withIndex("by_teacher", (q) => q.eq("teacherId", owner._id))) {
      if (classroom.courseKey !== undefined) hasCourseClasses = true;
      if (!classroom.archived && isCourseKey(key) && courseOf(classroom) === key) {
        classes.push({ id: classroom._id, name: classroom.name });
        starts.set(classroom._id, classroom.startUnit ?? 1);
      }
    }
  }
  classes.sort((a, b) => a.name.localeCompare(b.name));
  const work = new Map<Id<"profiles">, ClassWork>();
  // Preserve school-wide reports for schools that have only legacy classes.
  const schoolWide = school && !args.classId && args.courseKey === undefined && !hasCourseClasses;
  for (const { id: classId } of classes) {
    if (schoolWide || (args.classId && classId !== args.classId)) continue;
    const startUnit = starts.get(classId) ?? 1;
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
        startUnit,
        assignedSince: new Map<string, number>(),
      };
      student.startUnit = Math.min(student.startUnit, startUnit);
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
  const shown = schoolWide
    ? []
    : args.classId
      ? classes.filter((row) => row.id === args.classId)
      : classes;
  const startUnit = shown.length ? Math.min(...shown.map((row) => starts.get(row.id) ?? 1)) : 1;
  return { classes, students, work, startUnit };
}

// Direct links require a current enrollment, even if the list was open before a withdrawal.
async function reportStudent(
  ctx: QueryCtx,
  teacher: Doc<"profiles">,
  args: ClassScope & { studentId: Id<"profiles"> },
) {
  const student = await ctx.db.get(args.studentId);
  if (!activeStudent(student, teacher)) return null;
  const key = courseOf(args);
  if (!isCourseKey(key)) return null;
  if (teacher.role === "admin" && !args.classId && args.courseKey === undefined) {
    const { students } = await reportRoster(ctx, teacher, args);
    return students.some((row) => row._id === student._id) ? student : null;
  }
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
    if (!classroom || classroom.archived || courseOf(classroom) !== key) continue;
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
  courseKey: string,
) {
  // Mixed histories have no index on checkpoint stage or review card course.
  // Stop at the first match. A truncated history cannot prove inactivity.
  const limit = 24;
  const ap = courseKey === "precalc";
  let incomplete = false;
  async function lastSubmission() {
    const rows = ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_course", (q) =>
        q.eq("userId", userId).eq("courseKey", ap ? "precalc" : undefined),
      )
      .order("desc");
    let skipped = 0;
    for await (const row of rows) {
      // IM1 and IM2 record all three checkpoint stages on their course phase.
      const { status, artifact } = row.submissionData;
      const stage = artifact?.stage;
      const checkpoint = stage === "checkpoint" || stage === "step" || stage === "retry";
      if (status !== "draft" && (ap || !checkpoint)) return row;
      if (++skipped === limit) {
        incomplete = true;
        break;
      }
    }
    return null;
  }
  async function lastReview() {
    const rows = ctx.db
      .query("srs_review_log")
      .withIndex("by_student_and_reviewed_at", (q) => q.eq("studentId", userId))
      .order("desc");
    let skipped = 0;
    for await (const row of rows) {
      if (!("action" in (row.evidence ?? {}))) {
        if (!row.cardId && !ap) return row;
        const card = row.cardId ? await ctx.db.get(row.cardId) : null;
        if (card?.studentId === userId && card.objectiveId.startsWith("math.precalc.skill.") === ap)
          return row;
      }
      if (++skipped === limit) {
        incomplete = true;
        break;
      }
    }
    return null;
  }
  const [submission, study, review, session] = await Promise.all([
    lastSubmission(),
    ap
      ? null
      : ctx.db
          .query("study_sessions")
          .withIndex("by_user", (q) => q.eq("userId", userId))
          .order("desc")
          .first(),
    lastReview(),
    ap
      ? null
      : ctx.db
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
    invalidDate: incomplete || dates.length !== valid.length,
  };
}

// One full IM3 course can have 1,173 progress rows per student.
// Read ten students at a time to leave room for lesson versions and review queries.
function progressPage(
  students: Doc<"profiles">[],
  versions: Doc<"lesson_versions">[],
  start?: number,
) {
  if (start === undefined || students.length <= 10) return { page: students, scope: {} };
  return {
    page: students.slice(start, start + 10),
    scope: {
      reportStudentIds: students.map((row) => row._id),
      reportVersionIds: versions.map((row) => row._id),
    },
  };
}

export const getTeacherDashboardData = internalQuery({
  args: { ...rosterFields, reportStart: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher || teacher.metadata?.isDeactivated) return null;
    const now = args.now ?? Date.now();
    const organizationName = await getOrganizationName(ctx, teacher.organizationId);
    const curriculum = await loadProgressPhases(ctx, teacher._id, args.courseKey);
    const { phasesByLesson, lessonByPhase, titles, unitByLesson } = curriculum;
    const { students, work, classes } = await reportRoster(
      ctx,
      teacher,
      { ...args, now },
      phasesByLesson,
    );
    const { page, scope } = progressPage(students, curriculum.lessonVersions, args.reportStart);
    const studentsWithProgress = await Promise.all(
      page.map(async (student) => {
        const progressRows = await ctx.db
          .query("student_progress")
          .withIndex("by_user", (q) => q.eq("userId", student._id))
          .collect();
        const enrollment = work.get(student._id);
        const { snapshot, completed, invalidDate } = buildStudentProgressSnapshot(
          progressRows,
          curriculum,
          now,
          enrollment?.startUnit,
        );
        const assigned = enrollment
          ? [...enrollment.assignedSince.keys()].filter(
              (id) => !beforeClassStart(unitByLesson.get(id) ?? 0, enrollment.startUnit),
            )
          : [];
        const [activity, reviewLessons] = await Promise.all([
          // IM1 and IM2 save each checkpoint attempt on its course phase.
          // The older session tables also contain work from other courses.
          enrollment && args.courseKey !== "im1" && args.courseKey !== "im2"
            ? lastStudentWork(ctx, student._id, snapshot.lastActive, now, courseOf(args))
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
        let lastActiveAt = activity.lastActive ? Date.parse(activity.lastActive) : 0;
        // The server sets the time of each Daily Practice answer.
        const practice =
          enrollment &&
          (await ctx.db
            .query("skill_answers")
            .withIndex("by_student_and_course", (q) =>
              q.eq("studentId", student._id).eq("courseKey", courseOf(args)),
            )
            .order("desc")
            .filter((q) => q.neq(q.field("reason"), "teacher"))
            .first());
        if (practice && practice.submittedAt <= now)
          lastActiveAt = Math.max(lastActiveAt, practice.submittedAt);
        // The server timestamps each prerequisite attempt when it inserts the row.
        if (enrollment && lastActiveAt < now) {
          const attempt = await ctx.db
            .query("prerequisite_attempts")
            .withIndex("by_user_and_course", (q) =>
              q
                .eq("userId", student._id)
                .eq("courseKey", courseOf(args))
                .gt("_creationTime", lastActiveAt),
            )
            .order("desc")
            .first();
          if (attempt) {
            if (validDate(attempt.submittedAt, now))
              lastActiveAt = Math.max(lastActiveAt, attempt.submittedAt);
            else activity.invalidDate = true;
          }
        }
        const since = Math.max(enrollment?.enrolledAt ?? 0, lastActiveAt);
        return {
          id: student._id,
          username: student.username,
          displayName: student.displayName ?? null,
          ...snapshot,
          lastActive: lastActiveAt ? new Date(lastActiveAt).toISOString() : null,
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
      ...scope,
    };
  },
});

async function reportCourseStandards(ctx: QueryCtx, teacherId: Id<"profiles">, courseKey = "im3") {
  const [editions, allStandards, allLinks] = await Promise.all([
    getModuleEditions(ctx, teacherId, undefined, courseKey),
    ctx.db.query("competency_standards").collect(),
    ctx.db.query("lesson_standards").collect(),
  ]);
  const versionIds = new Set(editions.map(({ version }) => version._id));
  const links = allLinks.filter((link) => versionIds.has(link.lessonVersionId));
  const ids = new Set(links.map((link) => link.standardId));
  // Keep legacy standards that still need a lesson mapping in the original IM3 catalog.
  const linked = new Set(allLinks.map((link) => link.standardId));
  const standards = allStandards.filter(
    (row) => ids.has(row._id) || (courseKey === "im3" && !linked.has(row._id)),
  );
  return { standards, editions, links };
}

async function reportCompetencies(
  ctx: QueryCtx,
  students: { _id: Id<"profiles"> }[],
  standardIds?: ReadonlySet<Id<"competency_standards">>,
) {
  const records = await Promise.all(
    students.map((student) =>
      ctx.db
        .query("student_competency")
        .withIndex("by_student", (q) => q.eq("studentId", student._id))
        .collect(),
    ),
  );
  const rows = records.flat().filter((row) => !standardIds || standardIds.has(row.standardId));
  // Earlier automatic scores can link a fixed lesson exercise to a full standard.
  // Keep teacher decisions even when they reference the same exercise.
  const evidence = new Set<Id<"activities">>();
  for (const row of rows) {
    if (row.updatedBy === row.studentId && row.evidenceActivityId)
      evidence.add(row.evidenceActivityId);
  }
  const activities = await Promise.all([...evidence].map((id) => ctx.db.get(id)));
  const fixed = new Set(
    activities.flatMap((activity) =>
      activity?.componentKey === LESSON11_COMPONENT ? [activity._id] : [],
    ),
  );
  return rows
    .filter(
      (row) =>
        row.updatedBy !== row.studentId ||
        !row.evidenceActivityId ||
        !fixed.has(row.evidenceActivityId),
    )
    .map((row) => ({
      studentId: row.studentId,
      standardId: row.standardId,
      masteryLevel: row.masteryLevel,
      evidenceActivityId: row.evidenceActivityId ?? null,
      lastUpdated: row.lastUpdated,
      updatedBy: row.updatedBy ?? null,
    }));
}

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
  const rawLessons = (await courseLessons(ctx, courseOf(args)))
    .filter(
      (lesson) =>
        lesson.metadata?.authoringTeacherId === undefined ||
        lesson.metadata.authoringTeacherId === teacher._id,
    )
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
  const competencyRows = await reportCompetencies(ctx, students, standardIds);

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
  args: RosterScope & { unitNumber?: number; reportStart?: number },
): Promise<{
  startUnit?: number;
  rows: GradebookRow[];
  lessons: GradebookLesson[];
  classes: ClassChoice[];
  reportStudentIds?: string[];
  reportVersionIds?: string[];
} | null> {
  const teacher = await getAuthorizedTeacher(ctx, args.userId);
  if (!teacher || teacher.metadata?.isDeactivated) {
    return null;
  }

  const { students, classes, startUnit } = await reportRoster(ctx, teacher, args);
  const unitNumber = args.unitNumber ?? startUnit;
  const start = startUnit > 1 ? { startUnit } : {};
  const editions = await getModuleEditions(ctx, teacher._id, unitNumber, args.courseKey);
  if (!editions.length) return { classes, ...start, rows: [], lessons: [] };

  const rawLessons = editions.map(({ lesson, version }) => ({
    id: lesson._id,
    title: version.title ?? lesson.title,
    orderIndex: lesson.orderIndex,
    unitNumber: lesson.unitNumber,
  }));
  const rawLessonVersions = editions.map(({ version }) => ({
    id: version._id,
    lessonId: version.lessonId,
    status: version.status,
    version: version.version,
  }));

  const rawPhaseVersions = (
    await Promise.all(
      rawLessonVersions.map(({ id }) =>
        ctx.db
          .query("phase_versions")
          .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", id))
          .collect(),
      ),
    )
  )
    .flat()
    .map((phase) => ({
      id: phase._id,
      lessonVersionId: phase.lessonVersionId,
      phaseNumber: phase.phaseNumber,
      phaseType: phase.phaseType,
    }));

  const { page, scope } = progressPage(
    students,
    editions.map((row) => row.version),
    args.reportStart,
  );
  const rawStudents = page.map((student) => ({
    id: student._id,
    username: student.username,
    displayName: student.displayName ?? null,
  }));

  const phaseTypes = new Map(rawPhaseVersions.map((phase) => [phase.id, phase.phaseType]));
  const progressRows = (
    await Promise.all(
      page.map((student) =>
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
    ...start,
    ...scope,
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
    reportStart: v.optional(v.number()),
    // Without a unit, the report opens at the class start.
    unitNumber: v.optional(v.number()),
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

  const { standards: courseStandards } = await reportCourseStandards(
    ctx,
    teacher._id,
    args.courseKey,
  );
  const standards = courseStandards.map((standard) => ({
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

  const competencyRows = await reportCompetencies(
    ctx,
    students,
    new Set(standards.map((s) => s.id)),
  );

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

// A teacher's AP rubric rating is separate from all scored evidence.
export const recordCompetency = internalMutation({
  args: {
    userId: v.id("profiles"),
    studentId: v.id("profiles"),
    classId: v.optional(v.id("classes")),
    standardId: v.id("competency_standards"),
    rating: v.number(),
  },
  returns: v.number(),
  handler: async (ctx, { userId, studentId, classId, standardId, rating }) => {
    if (rating !== 0 && rating !== 1 && rating !== 2 && rating !== 3 && rating !== 4)
      throw new Error("Use a whole number from 0 to 4.");
    const teacher = await getAuthorizedTeacher(ctx, userId);
    if (
      teacher?.role !== "teacher" ||
      teacher.metadata?.isDeactivated ||
      !(await courseRow(ctx, "precalc"))?.isActive ||
      !(await reportStudent(ctx, teacher, { userId, studentId, classId, courseKey: "precalc" }))
    )
      throw new Error("Check access to this AP student.");
    const { standards } = await reportCourseStandards(ctx, userId, "precalc");
    if (!standards.some((s) => s.isActive && s._id === standardId))
      throw new Error("Select an active AP standard.");
    const previous = await ctx.db
      .query("precalc_teacher_ratings")
      .withIndex("by_student_and_teacher_and_standard", (q) =>
        q.eq("studentId", studentId).eq("teacherId", userId).eq("standardId", standardId),
      )
      .unique();
    const updatedAt = Date.now();
    if (previous) await ctx.db.patch(previous._id, { rating, updatedAt });
    else
      await ctx.db.insert("precalc_teacher_ratings", {
        studentId,
        teacherId: userId,
        standardId,
        rating,
        updatedAt,
      });
    return updatedAt;
  },
});

type APTeacherRating = Pick<Doc<"precalc_teacher_ratings">, "standardId" | "rating" | "updatedAt">;

/**
 * Retrieves detailed competency data for a specific student.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles">; studentId: Id<"profiles"> }} args - The teacher user ID and student profile ID
 * @returns {Promise<StudentCompetencyDetail | null>} Student competency detail with standards and lesson mappings, or null if unauthorized
 */
export async function getTeacherStudentCompetencyDetailHandler(
  ctx: QueryCtx,
  args: ClassScope & { studentId: Id<"profiles">; cursor?: string },
): Promise<
  | (StudentCompetencyDetail &
      Awaited<ReturnType<typeof independentHistory>> & { apRatings?: APTeacherRating[] })
  | null
> {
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

  const {
    standards,
    editions,
    links: rawLessonStandards,
  } = await reportCourseStandards(ctx, teacher._id, args.courseKey);
  const competencyRows = await reportCompetencies(
    ctx,
    [student],
    new Set(standards.map((s) => s._id)),
  );
  const mappedStandards = standards.map((standard) => ({
    id: standard._id,
    code: standard.code,
    description: standard.description,
    studentFriendlyDescription: standard.studentFriendlyDescription ?? null,
    category: standard.category ?? null,
    isActive: standard.isActive,
  }));

  const mappedLessonVersions = editions.map(({ version }) => ({
    id: version._id,
    lessonId: version.lessonId,
    version: version.version,
  }));

  const mappedLessons = editions.map(({ lesson, version }) => ({
    id: lesson._id,
    unitNumber: lesson.unitNumber,
    title: version.title ?? lesson.title,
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
    competencyRows,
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
  const practice =
    courseOf(args) === "im3"
      ? await independentHistory(ctx, student._id, args.cursor ?? null)
      : { history: [], nextCursor: null };
  if (args.courseKey === "precalc" && teacher.role === "teacher") {
    const active = new Set(detail.competencies.map((c) => c.standardId));
    const ratings = await ctx.db
      .query("precalc_teacher_ratings")
      .withIndex("by_student_and_teacher_and_standard", (q) =>
        q.eq("studentId", student._id).eq("teacherId", teacher._id),
      )
      .collect();
    const apRatings = ratings
      .filter((r) => active.has(r.standardId))
      .map(({ standardId, rating, updatedAt }) => ({ standardId, rating, updatedAt }));
    return { ...detail, ...practice, apRatings };
  }
  return { ...detail, ...practice };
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

    const [organizationName, curriculum, progressRows, practice, prerequisites, mastery] =
      await Promise.all([
        getOrganizationName(ctx, teacher.organizationId),
        loadProgressPhases(ctx, teacher._id, args.courseKey),
        ctx.db
          .query("student_progress")
          .withIndex("by_user", (q) => q.eq("userId", student._id))
          .collect(),
        courseOf(args) === "im3" ? recentIm3SkillAttempts(ctx, { userId: student._id }) : [],
        recentPrerequisites(ctx, student._id, courseOf(args)),
        masteryReport(ctx, student._id, courseOf(args), args.now ?? Date.now()),
      ]);
    const now = args.now ?? Date.now();
    const startUnit = await studentStartUnit(
      ctx,
      student._id,
      courseOf(args),
      (classroom) =>
        (!args.classId || classroom._id === args.classId) &&
        (teacher.role === "admin" || classroom.teacherId === teacher._id),
    );
    const { snapshot } = buildStudentProgressSnapshot(progressRows, curriculum, now, startUnit);
    const { units, currentLessonId } = await listStudentDetailUnits(
      ctx,
      student._id,
      curriculum,
      progressRows,
      now,
    );

    // A lesson link helps the teacher review the work. It cannot award standard mastery.
    const assigned = new Set(mastery?.objectives.flatMap((o) => o.lessons));
    // Some class lessons have standards and practice without a school objective.
    for (const lesson of mastery?.lessons ?? []) assigned.add(lesson);
    const lessonStandards: Record<string, string[]> = {};
    if (assigned.size) {
      const numbers = new Map(
        curriculum.lessons.map((l) => [l._id, `${l.unitNumber}.${l.orderIndex}`]),
      );
      const [links, standards] = await Promise.all([
        ctx.db.query("lesson_standards").collect(),
        ctx.db.query("competency_standards").collect(),
      ]);
      const codes = new Map(
        standards.filter((s) => s.isActive).map((s) => [s._id, canonicalCcssCode(s.code)]),
      );
      const byVersion = Map.groupBy(links, (l) => l.lessonVersionId);
      for (const version of curriculum.lessonVersions) {
        const number = numbers.get(version.lessonId);
        if (!number || !assigned.has(number)) continue;
        const values = (byVersion.get(version._id) ?? []).flatMap(
          (link) => codes.get(link.standardId) ?? [],
        );
        if (values.length) lessonStandards[number] = [...new Set(values)];
      }
    }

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
      practice,
      prerequisites,
      lessonStandards,
      objectives: mastery?.objectives ?? null,
      usedUp: mastery?.practice.usedUp ?? [],
      units: units.map((unit) =>
        beforeClassStart(unit.unitNumber, startUnit) ? { ...unit, beforeStart: true } : unit,
      ),
      currentLessonId,
    };
  },
});

/**
 * Saves the result of a new question that the teacher gave on paper. The student used all the
 * questions of the skill, so Daily Practice cannot supply new evidence.
 */
export const recordPaperResult = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    studentId: v.string(),
    courseKey: v.string(),
    skillId: v.string(),
    /** The number of recorded results that the page showed. Thus a second click saves nothing. */
    recorded: v.number(),
    paperTask: v.optional(v.union(v.literal("first"), v.literal("second"))),
    correct: v.boolean(),
  },
  returns: v.boolean(),
  handler: async (ctx, { teacherId, courseKey, skillId, recorded, correct, ...args }) => {
    const teacher = await getAuthorizedTeacher(ctx, teacherId);
    const studentId = ctx.db.normalizeId("profiles", args.studentId);
    if (!teacher || teacher.metadata?.isDeactivated || !studentId) return false;
    if (!(await reportStudent(ctx, teacher, { userId: teacherId, courseKey, studentId })))
      return false;
    const now = Date.now();
    const report = await masteryReport(ctx, studentId, courseKey, now);
    const skill = report?.practice.usedUp.find((item) => item.skillId === skillId);
    if (skill?.recorded !== recorded || skill.paperTask !== args.paperTask) return false;
    await ctx.db.insert("skill_answers", {
      studentId,
      courseKey,
      reason: "teacher",
      skillId,
      form: recorded,
      version: 0,
      ...(skill.paperTask && { paperTask: skill.paperTask }),
      answers: [],
      correct: [correct],
      submittedAt: now,
    });
    return true;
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
    courseKey: v.optional(v.string()),
    lessonId: v.id("lessons"),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher || teacher.metadata?.isDeactivated) {
      return { status: "unauthorized" as const };
    }

    const editions = await getModuleEditions(ctx, teacher._id, args.unitNumber, args.courseKey);
    const selected = editions.find(({ lesson }) => lesson._id === args.lessonId);
    if (!selected) return { status: "not_found" as const };
    const { lesson: selectedLesson, version: selectedVersion } = selected;

    const phases = await ctx.db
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
        title: selectedVersion.title ?? selectedLesson.title,
        slug: selectedLesson.slug,
        description: selectedVersion.description ?? selectedLesson.description ?? null,
        learningObjectives: selectedLesson.learningObjectives ?? null,
        orderIndex: selectedLesson.orderIndex,
        metadata: selectedLesson.metadata ?? null,
        createdAt: selectedLesson.createdAt,
        updatedAt: selectedLesson.updatedAt,
      },
      phases: phasesWithSections,
      unitLessons: editions.map(({ lesson, version }) => ({
        id: lesson._id,
        title: version.title ?? lesson.title,
        orderIndex: lesson.orderIndex,
      })),
    };
  },
});

// A saved answer can precede a completion. Use the same published sections for both reports.
async function publishedPractice(ctx: QueryCtx, lesson: Doc<"lessons">, teacherId: Id<"profiles">) {
  const lessonVersion = await getAssignableVersion(ctx, lesson, teacherId);
  if (!lessonVersion) return null;
  const rawPhases = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", lessonVersion._id))
    .collect();

  if (rawPhases.length === 0) return null;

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

  return { lessonVersion, rawPhases, practicePhaseByActivityId };
}

function scoredParts(row: Doc<"activity_submissions"> | null): PracticeSubmissionPart[] {
  if (
    !row ||
    row.score === undefined ||
    row.maxScore === undefined ||
    !Number.isFinite(row.score) ||
    !Number.isFinite(row.maxScore) ||
    row.maxScore <= 0 ||
    row.score < 0 ||
    row.score > row.maxScore
  )
    return [];
  const parsed = practiceSubmissionEnvelopeSchema.safeParse(row.submissionData);
  if (!parsed.success) return [];
  const { activityId, status, mode, parts } = parsed.data;
  if (
    String(activityId) !== String(row.activityId) ||
    (status !== "graded" && status !== "returned") ||
    mode === "worked_example" ||
    mode === "teaching"
  )
    return [];
  return parts
    .filter((part) => typeof part.isCorrect === "boolean")
    .map((part) => ({
      ...part,
      misconceptionTags: part.isCorrect ? [] : [...new Set(part.misconceptionTags ?? [])],
    }));
}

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
  if (!lesson || !isCourseKey(courseOf(args)) || courseOf(lesson) !== courseOf(args)) return null;

  const source = await publishedPractice(ctx, lesson, teacher._id);
  if (!source) return null;
  const { lessonVersion, rawPhases, practicePhaseByActivityId } = source;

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
          ? (await lessonComparison(ctx, activity, row, "teacher"))?.comparison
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
      ...(activity?.componentKey === LESSON11_COMPONENT &&
      activity.stableActivityId &&
      courseOf(args) === "im3" &&
      row.submissionData.mode === "independent_practice"
        ? await independentProgress(ctx, args.studentId, activity.stableActivityId, "teacher")
        : {}),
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

  const parts = practiceRows.flatMap((entry) => scoredParts(entry?.row ?? null));
  const studentErrorSummary = parts.length
    ? summarizeStudentErrors(args.lessonId, [{ studentId: student._id, parts }], args.now)
    : null;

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
    if (!lesson || !isCourseKey(courseOf(args)) || courseOf(lesson) !== courseOf(args)) return null;

    const source = await publishedPractice(ctx, lesson, teacher._id);
    if (!source?.practicePhaseByActivityId.size) return null;
    const { students } = await reportRoster(ctx, teacher, args);
    const activities = [...source.practicePhaseByActivityId.keys()];
    const work = await Promise.all(
      students.map(async (student) => {
        const latest = await Promise.all(
          activities.map((id) => latestSubmittedAnswer(ctx, student._id, id)),
        );
        return { studentId: student._id, parts: latest.flatMap(scoredParts) };
      }),
    );
    const scored = work.filter((student) => student.parts.length);
    return scored.length ? summarizeStudentErrors(args.lessonId, scored, args.now) : null;
  },
});

/**
 * Convex internalQuery wrapper: get teacher lesson preview.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const getTeacherLessonPreview = internalQuery({
  args: {
    lessonIdentifier: v.string(),
    userId: v.id("profiles"),
    courseKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher || teacher.metadata?.isDeactivated) return null;

    const key = args.courseKey ?? "im3";
    if (!isCourseKey(key)) return null;
    const id = ctx.db.normalizeId("lessons", args.lessonIdentifier);
    const lesson = id
      ? await ctx.db.get(id)
      : await lessonByCourseAndSlug(ctx, key, args.lessonIdentifier);
    if (!lesson || courseOf(lesson) !== key) return null;
    const version = await getAssignableVersion(ctx, lesson, teacher._id);
    if (!version) return null;

    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id))
      .collect();
    phases.sort((a, b) => a.phaseNumber - b.phaseNumber);

    // Project only question text. Keep keys, grading rules and attempt data on the server.
    const activityText = async (
      content: Doc<"phase_sections">["content"],
      phase: Doc<"phase_versions">,
    ) => {
      const unavailable = "This activity is available in the student lesson.";
      if (!("activityId" in content)) return unavailable;
      const id = ctx.db.normalizeId("activities", content.activityId);
      const activity = id ? await ctx.db.get(id) : null;
      if (!activity || activity.componentKey !== content.componentKey) return unavailable;
      const { props } = activity;
      if (
        lesson.slug === "module-1-lesson-1" &&
        phase.phaseNumber === 1 &&
        phase.phaseType === "explore" &&
        activity.componentKey === "graphing-explorer" &&
        "variant" in props &&
        props.variant === "plot_from_equation" &&
        props.equation === "y = x^2" &&
        !props.linearEquation &&
        !props.responseVariant
      ) {
        return `Compare $y = x^2$ and $y = 2x^2$. ${parabolaWidthQuestion}`;
      }
      const lines: string[] = [];
      if ("title" in props && props.title) lines.push(props.title);
      if ("prompt" in props && props.prompt) lines.push(props.prompt);
      if ("equation" in props && !("prompt" in props && props.prompt?.includes(props.equation)))
        lines.push(props.equation);
      if ("comparisonEquation" in props && props.comparisonEquation)
        lines.push(props.comparisonEquation);
      if ("comparisonQuestion" in props && props.comparisonQuestion)
        lines.push(props.comparisonQuestion);
      if ("linearEquation" in props && props.linearEquation) lines.push(props.linearEquation);
      if ("graph" in props && props.graph?.instruction) lines.push(props.graph.instruction);
      if ("template" in props) lines.push(props.template.replace(/\{\{blank:\w+\}\}/g, "___"));
      if ("interval" in props && "data" in props) {
        if (typeof props.data.expression === "string") lines.push(props.data.expression);
        lines.push(
          `Find the average rate of change from x = ${props.interval.start} to x = ${props.interval.end}.`,
        );
      }
      const questions =
        "questions" in props ? props.questions : "fields" in props ? props.fields : undefined;
      for (const question of questions ?? []) {
        lines.push("label" in question ? question.label : question.prompt);
        if (question.options)
          lines.push(question.options.map((option) => `- ${option}`).join("\n"));
      }
      return lines.join("\n\n").trim() || unavailable;
    };
    const exampleKey = `lesson${lesson.unitNumber}${lesson.orderIndex}Example`;
    return {
      lessonTitle: version.title ?? lesson.title,
      unitNumber: lesson.unitNumber,
      lessonNumber: lesson.orderIndex,
      phases: await Promise.all(
        phases.map(async (p) => {
          const sections = await ctx.db
            .query("phase_sections")
            .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", p._id))
            .collect();
          sections.sort((a, b) => a.sequenceOrder - b.sequenceOrder);
          const example: unknown = p.metadata?.[exampleKey];
          return {
            phaseId: p._id,
            phaseNumber: p.phaseNumber,
            phaseType: p.phaseType,
            title: p.title ?? DEFAULT_PHASE_LABELS[p.phaseType] ?? "Phase",
            ...(typeof example === "number" && Number.isSafeInteger(example) && example > 0
              ? { exampleNumber: example }
              : {}),
            sections: await Promise.all(
              sections.map(async (section) => {
                const base = { id: section._id, sequenceOrder: section.sequenceOrder };
                const { sectionType, content } = section;
                if (sectionType === "activity")
                  return {
                    ...base,
                    sectionType: "text" as const,
                    content: { markdown: await activityText(content, p) },
                  };
                if (sectionType === "callout" && "markdown" in content)
                  return {
                    ...base,
                    sectionType: "text" as const,
                    content: { markdown: content.markdown },
                  };
                return { ...base, sectionType, content };
              }),
            ),
            status: "available" as const,
            completed: false,
          };
        }),
      ),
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
  args: {
    unitNumber: v.optional(v.number()),
    userId: v.id("profiles"),
    courseKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher || teacher.metadata?.isDeactivated) {
      return null;
    }

    const { standards, editions, links } = await reportCourseStandards(
      ctx,
      teacher._id,
      args.courseKey,
    );
    const activeStandards = standards.filter((s) => s.isActive);
    const moduleLessons = editions
      .filter(
        ({ lesson }) => args.unitNumber === undefined || args.unitNumber === lesson.unitNumber,
      )
      .map(({ lesson, version }) => ({
        ...lesson,
        title: version.title ?? lesson.title,
        standards: links.filter((link) => link.lessonVersionId === version._id),
      }));

    const standardsCoverage = activeStandards.map((standard) => {
      const lessonsCoveringStandard: Array<{
        lessonId: string;
        lessonTitle: string;
        lessonSlug: string;
        lessonOrderIndex: number;
        isPrimary: boolean;
      }> = [];

      for (const lesson of moduleLessons) {
        for (const ls of lesson.standards) {
          if (ls.standardId !== standard._id) continue;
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
    courseKey: v.optional(v.string()),
    now: v.optional(v.number()),
    reportStart: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher || teacher.metadata?.isDeactivated) {
      return null;
    }

    const classes = await ctx.db
      .query("classes")
      .withIndex("by_teacher", (q) => q.eq("teacherId", teacher._id))
      .collect();

    const key = courseOf(args);
    if (!isCourseKey(key)) return null;
    const activeClasses = classes.filter((c) => !c.archived && courseOf(c) === key);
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
    if (
      !currentClass ||
      currentClass.archived ||
      courseOf(currentClass) !== key ||
      currentClass.teacherId !== teacher._id
    ) {
      return null;
    }

    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", currentClassId))
      .collect();

    const now = args.now ?? Date.now();
    const ids = [
      ...new Set(
        enrollments
          .filter((e) => e.status === "active" && validDate(e.enrolledAt, now))
          .map((e) => e.studentId),
      ),
    ];
    const profiles = await Promise.all(ids.map((id) => ctx.db.get("profiles", id)));
    const profilesMap = new Map(
      profiles.filter((p) => activeStudent(p, teacher)).map((p) => [p._id, p]),
    );
    const reportStudentIds = [...profilesMap.keys()];
    const start = args.reportStart ?? 0;
    if (
      !Number.isSafeInteger(start) ||
      start < 0 ||
      (start > 0 && start >= reportStudentIds.length)
    )
      return null;
    // Keep year-long histories in separate read transactions.
    const studentIds =
      args.reportStart === undefined ? reportStudentIds : reportStudentIds.slice(start, start + 4);
    const nextStart = start + studentIds.length;
    const todayStart = new Date(now);
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayStartMs = todayStart.getTime();
    const yesterdayMs = todayStartMs - 24 * 60 * 60 * 1000;

    const [cardsArrays, sessionsArrays] = await Promise.all([
      Promise.all(
        studentIds.map((studentId) => currentStudentReviewCards(ctx, studentId, now)),
      ).catch(() => null),
      Promise.all(
        studentIds.map((studentId) =>
          ctx.db
            .query("srs_sessions")
            .withIndex("by_student", (q) => q.eq("studentId", studentId))
            .collect(),
        ),
      ).catch(() => null),
    ]);

    let totalActiveStudents = 0;
    let practicedToday = 0;
    let totalStability = 0;
    let cardCount = 0;

    const perStudentOverdue: Array<{ studentId: string; overdueCount: number }> = [];
    let totalOverdue = 0;

    const studentStreaks: Array<{ studentId: string; displayName: string; streak: number }> = [];
    const nowIso = new Date(now).toISOString();

    for (let i = 0; i < studentIds.length; i++) {
      const studentId = studentIds[i];
      const cards = cardsArrays?.[i] ?? [];
      const sessions = sessionsArrays?.[i] ?? [];
      const profile = profilesMap.get(studentId);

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
      perStudentOverdue.push({ studentId, overdueCount });

      const completedSessions = sessions.filter(
        (s) => validDate(s.completedAt, now) && s.completedCards > 0,
      );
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
          studentId,
          displayName: profile.displayName ?? profile.username,
          streak,
        });
      }
    }

    studentStreaks.sort((a, b) => b.streak - a.streak);

    const avgStabilityDays = cardCount > 0 ? totalStability / cardCount : 0;

    // A null result identifies a failed lookup. Empty lists are successful reads.
    const scope = { classId: currentClassId, studentIds, now };
    const [weakObjectives, strugglingStudents, misconceptions] = await Promise.all([
      getWeakObjectivesHandler(ctx, scope).catch(() => null),
      getStrugglingStudentsHandler(ctx, scope).catch(() => null),
      getMisconceptionSummaryHandler(ctx, scope).catch(() => null),
    ]);

    return {
      classes: activeClasses.map((c) => ({ id: c._id, name: c.name })),
      currentClassId,
      ...(args.reportStart === undefined
        ? {}
        : { reportStudentIds, nextStart: nextStart < reportStudentIds.length ? nextStart : null }),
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
      streaks: sessionsArrays ? studentStreaks.slice(0, 5) : null,
      weakObjectives:
        args.reportStart === undefined && weakObjectives
          ? weakObjectives.filter((row) => row.proficientPercent < 50)
          : weakObjectives,
      strugglingStudents,
      misconceptions,
    };
  },
});
