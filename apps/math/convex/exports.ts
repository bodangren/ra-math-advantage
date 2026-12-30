import { internalQuery, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { outcomeText } from "../lib/practice/outcome";
import {
  buildLatestPublishedLessonVersionMap,
  phaseAllowsProgress,
} from "../lib/progress/published-curriculum";

type Result = ReturnType<typeof outcomeText> | null;

export interface StudentExportRow {
  studentId: string;
  studentName: string;
  lessonSlug: string;
  lessonTitle: string;
  phasesCompleted: number;
  totalPhases: number;
  result: Result;
  srsCardsNew: number;
  srsCardsLearning: number;
  srsCardsReview: number;
  lastActive: number | null;
}

export interface ClassExportRow {
  studentId: string;
  studentName: string;
  lessonsCompleted: number;
  totalLessons: number;
  phasesCompleted: number;
  totalPhases: number;
  result: Result;
}

export interface SubmissionExportRow {
  submissionId: string;
  studentId: string;
  studentName: string;
  activityId: string;
  componentKey: string;
  result: Result;
  submittedAt: number;
}

/**
 * Filters an array of objects by a date range on a specified date field.
 * @param {T[]} rows - The array of objects to filter
 * @param {number | undefined} startDate - The start of the date range (inclusive), or undefined
 * @param {number | undefined} endDate - The end of the date range (inclusive), or undefined
 * @param {"createdAt" | "updatedAt" | "submittedAt"} dateField - Which date field to filter on
 * @returns {T[]} The filtered array
 */
function filterByDateRange<
  T extends { createdAt?: number; updatedAt?: number; submittedAt?: number },
>(
  rows: T[],
  startDate?: number,
  endDate?: number,
  dateField: "createdAt" | "updatedAt" | "submittedAt" = "updatedAt",
): T[] {
  return rows.filter((row) => {
    const ts = row[dateField];
    if (ts == null) return false;
    if (startDate != null && ts < startDate) return false;
    if (endDate != null && ts > endDate) return false;
    return true;
  });
}

function checkedScore(row: Doc<"activity_submissions">) {
  const { activityId, submissionData, score, maxScore, gradedAt } = row;
  if (
    submissionData.status !== "graded" ||
    submissionData.activityId !== activityId ||
    submissionData.mode === "worked_example" ||
    submissionData.mode === "teaching" ||
    !Number.isFinite(gradedAt) ||
    score == null ||
    !Number.isFinite(score) ||
    score < 0 ||
    maxScore == null ||
    !Number.isFinite(maxScore) ||
    maxScore <= 0 ||
    score > maxScore
  )
    return null;
  return { activityId, score, maxScore };
}

function combinedResult(rows: { score: number; maxScore: number }[]): Result {
  if (!rows.length) return null;
  let correct = 0;
  let possible = 0;
  for (const row of rows) {
    correct += row.score;
    possible += row.maxScore;
  }
  return outcomeText(correct, possible);
}

/**
 * Retrieves export data for a specific student within a date range.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: Id<"profiles">; startDate?: number; endDate?: number }} args - Student ID with optional start and end dates
 * @returns {Promise<{ studentName: string; rows: StudentExportRow[] } | null>} Student name and export rows, or null if student not found
 */
export async function getStudentExportHandler(
  ctx: QueryCtx,
  args: { studentId: Id<"profiles">; startDate?: number; endDate?: number },
): Promise<{ studentName: string; rows: StudentExportRow[] } | null> {
  const student = await ctx.db.get(args.studentId);
  if (!student || student.role !== "student") return null;

  const studentName = student.displayName ?? student.username;

  const [progressRows, submissions, srsCards, lessons, lessonVersions, phaseVersions] =
    await Promise.all([
      ctx.db
        .query("student_progress")
        .withIndex("by_user", (q) => q.eq("userId", args.studentId))
        .collect(),
      ctx.db
        .query("activity_submissions")
        .withIndex("by_user", (q) => q.eq("userId", args.studentId))
        .collect(),
      ctx.db
        .query("srs_cards")
        .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
        .collect(),
      ctx.db.query("lessons").collect(),
      ctx.db.query("lesson_versions").collect(),
      ctx.db.query("phase_versions").collect(),
    ]);

  const filteredProgress = filterByDateRange(
    progressRows,
    args.startDate,
    args.endDate,
    "updatedAt",
  );
  const filteredSubmissions = filterByDateRange(
    submissions,
    args.startDate,
    args.endDate,
    "submittedAt",
  );

  const srsSummary = { new: 0, learning: 0, review: 0, relearned: 0 };
  for (const card of srsCards) {
    if (card.state === "new") srsSummary.new++;
    else if (card.state === "learning") srsSummary.learning++;
    else if (card.state === "review") srsSummary.review++;
    else if (card.state === "relearning") srsSummary.relearned++;
  }

  const lessonMap = new Map(lessons.map((l) => [l._id, l]));
  const latestVersionByLesson = buildLatestPublishedLessonVersionMap(lessonVersions);

  const phaseVersionByLessonVersion = new Map<string, Array<(typeof phaseVersions)[number]>>();
  for (const pv of phaseVersions) {
    let arr = phaseVersionByLessonVersion.get(pv.lessonVersionId);
    if (!arr) {
      arr = [];
      phaseVersionByLessonVersion.set(pv.lessonVersionId, arr);
    }
    arr.push(pv);
  }

  const progressByPhaseId = new Map<string, Array<(typeof filteredProgress)[number]>>();
  for (const pr of filteredProgress) {
    let arr = progressByPhaseId.get(pr.phaseId);
    if (!arr) {
      arr = [];
      progressByPhaseId.set(pr.phaseId, arr);
    }
    arr.push(pr);
  }

  // Submissions identify an activity, not the lesson that launched it. A shared
  // activity cannot establish a score for either lesson.
  const scores = filteredSubmissions.map(checkedScore).filter((s) => s !== null);
  const activityLesson = new Map<string, string | null>();
  if (scores.length > 0) {
    const scoredIds = new Set<string>(scores.map((score) => score.activityId));
    for (const [lessonId, version] of latestVersionByLesson) {
      const phases = phaseVersionByLessonVersion.get(version._id) ?? [];
      await Promise.all(
        phases.map(async (phase) => {
          const sections = ctx.db
            .query("phase_sections")
            .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phase._id));
          for await (const section of sections) {
            if (section.sectionType !== "activity" || !("activityId" in section.content)) continue;
            const { activityId } = section.content;
            if (!scoredIds.has(activityId)) continue;
            const previous = activityLesson.get(activityId);
            activityLesson.set(
              activityId,
              previous === undefined || previous === lessonId ? lessonId : null,
            );
          }
        }),
      );
    }
  }

  const rows: StudentExportRow[] = [];

  for (const [lessonId, lesson] of lessonMap) {
    const version = latestVersionByLesson.get(lessonId);
    if (!version) continue;

    const phases = phaseVersionByLessonVersion.get(version._id) ?? [];
    const totalPhases = phases.length;
    if (totalPhases === 0) continue;

    let phasesCompleted = 0;
    let lastActive: number | null = null;

    for (const pv of phases) {
      const progressArr = progressByPhaseId.get(pv._id);
      if (!progressArr) continue;
      const latest = progressArr.reduce((best, curr) =>
        curr.updatedAt > best.updatedAt ? curr : best,
      );
      if (latest.status === "completed") phasesCompleted++;
      if (lastActive == null || latest.updatedAt > lastActive) {
        lastActive = latest.updatedAt;
      }
    }

    const lessonScores = scores.filter(
      ({ activityId }) => activityLesson.get(activityId) === lessonId,
    );

    rows.push({
      studentId: args.studentId,
      studentName,
      lessonSlug: lesson.slug,
      lessonTitle: lesson.title,
      phasesCompleted,
      totalPhases,
      result: combinedResult(lessonScores),
      srsCardsNew: srsSummary.new,
      srsCardsLearning: srsSummary.learning,
      srsCardsReview: srsSummary.review,
      lastActive,
    });
  }

  rows.sort((a, b) => a.lessonTitle.localeCompare(b.lessonTitle));
  return { studentName, rows };
}

/**
 * Convex query wrapper: get student export.
 * @returns {Promise<unknown>} The wrapper result.
 * @throws {Error} Thrown when the operation fails.
 */
export const getStudentExport = internalQuery({
  args: {
    userId: v.id("profiles"),
    studentId: v.id("profiles"),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const caller = await ctx.db.get(args.userId);
    if (!caller || (caller.role !== "teacher" && caller.role !== "admin")) {
      throw new Error("Unauthorized: caller is not a teacher");
    }

    const student = await ctx.db.get(args.studentId);
    if (!student || student.role !== "student") {
      throw new Error("Unauthorized: target is not a student");
    }

    if (student.organizationId !== caller.organizationId) {
      throw new Error("Unauthorized: student is in a different organization");
    }

    return getStudentExportHandler(ctx, args);
  },
});

/**
 * Retrieves export data for all active students in a class within a date range.
 * @param {QueryCtx} ctx - The query context
 * @param {{ classId: Id<"classes">; startDate?: number; endDate?: number }} args - Class ID with optional start and end dates
 * @returns {Promise<ClassExportRow[] | null>} Array of class export rows, or null if class not found
 */
export async function getClassExportHandler(
  ctx: QueryCtx,
  args: { classId: Id<"classes">; startDate?: number; endDate?: number },
): Promise<ClassExportRow[] | null> {
  const classDoc = await ctx.db.get(args.classId);
  if (!classDoc) return null;

  const enrollments = await ctx.db
    .query("class_enrollments")
    .withIndex("by_class", (q) => q.eq("classId", args.classId))
    .collect();

  const activeEnrollments = enrollments.filter((e) => e.status === "active");
  const studentIds = activeEnrollments.map((e) => e.studentId);

  if (studentIds.length === 0) return [];

  const [profiles, progressArrays, submissionArrays, lessonVersions, phaseVersions] =
    await Promise.all([
      Promise.all(studentIds.map((id) => ctx.db.get(id))),
      Promise.all(
        studentIds.map((id) =>
          ctx.db
            .query("student_progress")
            .withIndex("by_user", (q) => q.eq("userId", id))
            .collect(),
        ),
      ),
      Promise.all(
        studentIds.map((id) =>
          ctx.db
            .query("activity_submissions")
            .withIndex("by_user", (q) => q.eq("userId", id))
            .collect(),
        ),
      ),
      ctx.db.query("lesson_versions").collect(),
      ctx.db.query("phase_versions").collect(),
    ]);

  const publishedVersions = buildLatestPublishedLessonVersionMap(lessonVersions);

  const phaseByVersion = new Map<string, Array<(typeof phaseVersions)[number]>>();
  for (const pv of phaseVersions) {
    let arr = phaseByVersion.get(pv.lessonVersionId);
    if (!arr) {
      arr = [];
      phaseByVersion.set(pv.lessonVersionId, arr);
    }
    arr.push(pv);
  }

  let totalPhases = 0;
  for (const [, version] of publishedVersions) {
    const phases = phaseByVersion.get(version._id) ?? [];
    totalPhases += phases.length;
  }

  const totalLessons = publishedVersions.size;

  const rows: ClassExportRow[] = [];

  for (let i = 0; i < studentIds.length; i++) {
    const profile = profiles[i];
    if (!profile || profile.role !== "student") continue;

    const progress = progressArrays[i];
    const filteredProgress = filterByDateRange(progress, args.startDate, args.endDate, "updatedAt");

    const statusByPhase = new Map(filteredProgress.map((row) => [row.phaseId, row.status]));
    let completedPhases = 0;
    let lessonsCompleted = 0;
    for (const version of publishedVersions.values()) {
      const phases = phaseByVersion.get(version._id) ?? [];
      const count = phases.filter((phase) =>
        phaseAllowsProgress(phase.phaseType, statusByPhase.get(phase._id)),
      ).length;
      completedPhases += count;
      if (count > 0 && count === phases.length) lessonsCompleted++;
    }

    const submissions = filterByDateRange(
      submissionArrays[i],
      args.startDate,
      args.endDate,
      "submittedAt",
    );
    const scores = submissions.map(checkedScore).filter((s) => s !== null);

    rows.push({
      studentId: profile._id,
      studentName: profile.displayName ?? profile.username,
      lessonsCompleted,
      totalLessons,
      phasesCompleted: completedPhases,
      totalPhases,
      result: combinedResult(scores),
    });
  }

  rows.sort((a, b) => a.studentName.localeCompare(b.studentName));
  return rows;
}

/**
 * Convex query wrapper: get class export.
 * @returns {Promise<unknown>} The wrapper result.
 * @throws {Error} Thrown when the operation fails.
 */
export const getClassExport = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const caller = await ctx.db.get(args.userId);
    if (!caller || (caller.role !== "teacher" && caller.role !== "admin")) {
      throw new Error("Unauthorized: caller is not a teacher");
    }

    const classDoc = await ctx.db.get("classes", args.classId);
    if (!classDoc) {
      throw new Error("Unauthorized: class not found");
    }

    if (classDoc.teacherId !== caller._id) {
      throw new Error("Forbidden: teacher does not own this class");
    }

    return getClassExportHandler(ctx, args);
  },
});

/**
 * Retrieves paginated submission export data for a class within a date range.
 * @param {QueryCtx} ctx - The query context
 * @param {{ classId: Id<"classes">; startDate?: number; endDate: number; limit?: number }} args - Class ID, date range, and optional result limit
 * @returns {Promise<{ rows: SubmissionExportRow[]; hasMore: boolean }>} Export rows and hasMore flag for pagination
 */
export async function getSubmissionExportHandler(
  ctx: QueryCtx,
  args: {
    classId: Id<"classes">;
    startDate?: number;
    endDate: number;
    limit?: number;
  },
): Promise<{ rows: SubmissionExportRow[]; hasMore: boolean }> {
  const enrollments = await ctx.db
    .query("class_enrollments")
    .withIndex("by_class", (q) => q.eq("classId", args.classId))
    .collect();

  const activeEnrollments = enrollments.filter((e) => e.status === "active");
  const studentIds = activeEnrollments.map((e) => e.studentId);

  if (studentIds.length === 0) return { rows: [], hasMore: false };

  const [profiles, submissionArrays] = await Promise.all([
    Promise.all(studentIds.map((id) => ctx.db.get(id))),
    Promise.all(
      studentIds.map(async (id) => {
        const submissions = await ctx.db
          .query("activity_submissions")
          .withIndex("by_user", (q) => q.eq("userId", id))
          .collect();
        return submissions.filter((row) => row.submissionData.status !== "draft");
      }),
    ),
  ]);
  const activityIds = new Set(
    submissionArrays.flatMap((rows) => rows.map((row) => row.activityId)),
  );
  const activityDocs = await Promise.all([...activityIds].map((id) => ctx.db.get(id)));
  const activityMap = new Map<string, { componentKey: string }>();
  for (const doc of activityDocs) {
    if (doc) activityMap.set(doc._id, { componentKey: doc.componentKey });
  }

  const profileMap = new Map<string, { displayName: string }>();
  for (const p of profiles) {
    if (p) profileMap.set(p._id, { displayName: p.displayName ?? p.username });
  }

  const allRows: SubmissionExportRow[] = [];
  const limit = args.limit ?? 200;

  for (let i = 0; i < studentIds.length; i++) {
    const studentId = studentIds[i];
    const profile = profileMap.get(studentId);
    const submissions = filterByDateRange(
      submissionArrays[i],
      args.startDate,
      args.endDate,
      "submittedAt",
    );

    for (const sub of submissions) {
      const activity = activityMap.get(sub.activityId);
      const checked = checkedScore(sub);
      allRows.push({
        submissionId: sub._id,
        studentId: sub.userId,
        studentName: profile?.displayName ?? "",
        activityId: sub.activityId,
        componentKey: activity?.componentKey ?? "",
        result: checked ? outcomeText(checked.score, checked.maxScore) : null,
        submittedAt: sub.submittedAt,
      });

      if (allRows.length >= limit + 1) break;
    }
    if (allRows.length >= limit + 1) break;
  }

  const hasMore = allRows.length > limit;
  return { rows: allRows.slice(0, limit), hasMore };
}

/**
 * Convex query wrapper: get submission export.
 * @returns {Promise<unknown>} The wrapper result.
 * @throws {Error} Thrown when the operation fails.
 */
export const getSubmissionExport = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    startDate: v.optional(v.number()),
    endDate: v.number(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const caller = await ctx.db.get(args.userId);
    if (!caller || (caller.role !== "teacher" && caller.role !== "admin")) {
      throw new Error("Unauthorized: caller is not a teacher");
    }

    const classDoc = await ctx.db.get("classes", args.classId);
    if (!classDoc) {
      throw new Error("Unauthorized: class not found");
    }

    if (classDoc.teacherId !== caller._id) {
      throw new Error("Forbidden: teacher does not own this class");
    }

    return getSubmissionExportHandler(ctx, args);
  },
});
