import { capstoneSlug } from "../curriculum/capstone-calendar";

/**
 * Gradebook — pure logic for the Teacher Command Center Level 2 view.
 *
 * All functions here are side-effect-free so they can be tested without
 * any database or framework dependencies.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PhaseProgressStatus = "not_started" | "in_progress" | "completed";
export type LessonCompletionStatus = "not_started" | "in_progress" | "completed";
export type CellColor = "green" | "yellow" | "red" | "gray";

export interface GradebookLesson {
  lessonId: string;
  lessonTitle: string;
  /** 1-based lesson number or capstone week. */
  orderIndex: number;
  /** Lesson 11 is the test for Units 1–8. */
  isUnitTest: boolean;
}

export interface PracticeAndAssessmentData {
  pendingReview?: boolean;
  completed: boolean;
  score: number | null;
  maxScore: number | null;
}

export interface AssessmentGrade {
  approvedTemplate?: string;
  reflectionPoints?: number;
  hasPendingWorkbook?: boolean;
  passingScore?: number;
  activityId: string;
  title: string;
  isWorkbook: boolean;
  defenseStatus?: "unrecorded" | "met" | "revise";
  status: RawActivitySubmission["status"];
  score: number | null;
  maxScore: number | null;
}

export const defenseLabels = {
  unrecorded: "Not recorded",
  met: "Meets expectations",
  revise: "Try again",
};

/** Apply the published threshold before rounding. An ungraded attempt cannot fail. */
export function belowPassingScore(result: {
  score: number | null;
  maxScore: number | null;
  passingScore?: number;
}) {
  const { score, maxScore, passingScore } = result;
  return (
    score != null &&
    maxScore != null &&
    maxScore > 0 &&
    passingScore != null &&
    (score / maxScore) * 100 < passingScore
  );
}

export interface GradebookCell {
  lesson: GradebookLesson;
  completionStatus: LessonCompletionStatus;
  /** Average mastery level (0–100) for lesson's primary standard, or null if no data. */
  masteryLevel: number | null;
  /** Deterministic display color derived from completionStatus and masteryLevel. */
  color: CellColor;
  /** Independent practice completion and score data for this lesson. */
  independentPractice: PracticeAndAssessmentData | null;
  /** One entry per assessment activity, using its latest submission. */
  assessments?: AssessmentGrade[];
  /** Single-assessment summary for callers that support one assessment per lesson. */
  assessment: PracticeAndAssessmentData | null;
}

export interface GradebookRow {
  capstone?: ReturnType<typeof capstoneGrade>;
  studentId: string;
  /** Displayed name — falls back to username when displayName is null. */
  displayName: string;
  username: string;
  cells: GradebookCell[];
}

/** Use only the latest teacher-confirmed workbook for each assigned activity. */
function capstoneGrade(cells: GradebookCell[]) {
  function approved(
    week: number,
    max: number,
    template = capstoneSlug(week) + "-project-evidence",
  ) {
    const mark = cells
      .find((c) => c.lesson.orderIndex === week)
      ?.assessments?.find((a) => a.approvedTemplate === template);
    if (
      !mark?.isWorkbook ||
      mark.status !== "graded" ||
      mark.maxScore !== max ||
      mark.score == null ||
      !Number.isFinite(mark.score) ||
      mark.score < 0 ||
      mark.score > max
    )
      return null;
    return mark;
  }
  // Eleven benchmarks, four peer checks and twelve reflections total 142 points.
  // Week 12 also has ten draft feedback points. Exclude them from the grade.
  const draft = approved(12, 11);
  const reflection = draft?.reflectionPoints;
  let formative: number | null =
    reflection != null && reflection >= 0 && reflection <= 1 ? reflection : null;
  const missingReflection = !!draft && formative === null;
  for (let week = 1; week <= 11 && formative !== null; week++) {
    const score = approved(week, [2, 4, 6, 10].includes(week) ? 16 : 11)?.score;
    formative = score == null ? null : formative + score;
  }
  const model = approved(13, 24);
  const plan = model?.score != null ? (model.score * 25) / 24 : null;
  const presentation = approved(13, 15, "capstone-presentation-record")?.score ?? null;
  // A retake can receive a grade before the teacher reviews the earlier attempt.
  const pendingEarlier = cells.some((cell) =>
    cell.assessments?.some((mark) => mark.hasPendingWorkbook),
  );
  const final =
    !pendingEarlier &&
    formative !== null &&
    plan !== null &&
    presentation !== null &&
    model?.defenseStatus === "met"
      ? (formative * 60) / 142 + plan + presentation
      : null;
  return { formative, plan, presentation, final, missingReflection };
}

// ---------------------------------------------------------------------------
// computeLessonStatus
// ---------------------------------------------------------------------------

/**
 * Derives a lesson-level completion status from an ordered array of phase
 * statuses (up to 6 phases per lesson).
 *
 * Rules (deterministic):
 *   - Empty array               → not_started
 *   - All phases completed      → completed
 *   - ≥1 phase in_progress or completed (but not all completed) → in_progress
 *   - All phases not_started    → not_started
 */
export function computeLessonStatus(phaseStatuses: PhaseProgressStatus[]): LessonCompletionStatus {
  if (phaseStatuses.length === 0) return "not_started";
  if (phaseStatuses.every((s) => s === "completed")) return "completed";
  if (phaseStatuses.some((s) => s === "completed" || s === "in_progress")) return "in_progress";
  return "not_started";
}

// ---------------------------------------------------------------------------
// computeCellColor
// ---------------------------------------------------------------------------

/**
 * Maps completion status + mastery level to a display color.
 *
 * Color contract (from spec):
 *   gray   — no data (not_started AND masteryLevel is null)
 *   green  — completed OR masteryLevel ≥ 80
 *   yellow — in_progress OR masteryLevel 50–79
 *   red    — not_started with masteryLevel < 50 (or 0)
 *
 * Priority: gray < red < yellow < green.
 * A completed lesson is always green even if mastery data is absent.
 */
export function computeCellColor(
  completionStatus: LessonCompletionStatus,
  masteryLevel: number | null,
): CellColor {
  // No engagement at all
  if (completionStatus === "not_started" && masteryLevel === null) return "gray";

  // Green: fully done OR high mastery
  if (completionStatus === "completed" || (masteryLevel !== null && masteryLevel >= 80)) {
    return "green";
  }

  // Yellow: partially done OR mid-range mastery
  if (completionStatus === "in_progress" || (masteryLevel !== null && masteryLevel >= 50)) {
    return "yellow";
  }

  // Red: started (or has some mastery) but below thresholds
  return "red";
}

// ---------------------------------------------------------------------------
// buildGradebookCell
// ---------------------------------------------------------------------------

/**
 * Assembles a single GradebookCell from raw data.
 *
 * @param lesson     - Lesson identity (id, title, orderIndex, isUnitTest)
 * @param phases     - Array of phase completion statuses for this student × lesson
 * @param masteryLevel - The student's mastery level for the lesson's primary standard (0–100), or null
 */
export function buildGradebookCell(
  lesson: GradebookLesson,
  phases: PhaseProgressStatus[],
  masteryLevel: number | null,
  independentPractice: PracticeAndAssessmentData | null = null,
  assessment: PracticeAndAssessmentData | null = null,
): GradebookCell {
  const completionStatus = computeLessonStatus(phases);
  const color = computeCellColor(completionStatus, masteryLevel);
  return { lesson, completionStatus, masteryLevel, color, independentPractice, assessment };
}

// ---------------------------------------------------------------------------
// sortRowsByName
// ---------------------------------------------------------------------------

/**
 * Returns a new array of rows sorted alphabetically by displayName
 * (case-insensitive, ascending). Original array is not mutated.
 * Stable: rows with identical names preserve their relative order.
 */
export function sortRowsByName<T extends { displayName: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => {
    const nameA = a.displayName.toLowerCase();
    const nameB = b.displayName.toLowerCase();
    if (nameA < nameB) return -1;
    if (nameA > nameB) return 1;
    return 0;
  });
}

// ---------------------------------------------------------------------------
// Tailwind color class helpers (kept here so the contract is co-located)
// ---------------------------------------------------------------------------

/** Maps a CellColor to the Tailwind background class for a gradebook cell. */
export function cellBgClass(color: CellColor): string {
  switch (color) {
    case "green":
      return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200";
    case "yellow":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200";
    case "red":
      return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200";
    case "gray":
    default:
      return "bg-muted/30 text-muted-foreground";
  }
}

/** Maps a CellColor to an accessible aria label suffix. */
export function cellColorLabel(color: CellColor): string {
  switch (color) {
    case "green":
      return "completed";
    case "yellow":
      return "in progress";
    case "red":
      return "needs attention";
    case "gray":
    default:
      return "not started";
  }
}

// ---------------------------------------------------------------------------
// applyStudentRowUpdate (pure)
// ---------------------------------------------------------------------------

/**
 * Applies a student account update (name change or deactivation) to a row array.
 *
 * - deactivated: true  → removes the student's row entirely
 * - deactivated: false → updates the row's displayName in place
 *
 * Works with any row shape that has `studentId` and `displayName` fields.
 * Does not mutate the original array.
 */
export function applyStudentRowUpdate<T extends { studentId: string; displayName: string }>(
  rows: T[],
  update: { studentId: string; displayName: string; deactivated: boolean },
): T[] {
  if (update.deactivated) {
    return rows.filter((r) => r.studentId !== update.studentId);
  }
  return rows.map((r) =>
    r.studentId === update.studentId ? { ...r, displayName: update.displayName } : r,
  );
}

// ---------------------------------------------------------------------------
// Raw row types (used by assembleGradebookRows below)
// ---------------------------------------------------------------------------

export interface RawLesson {
  id: string;
  title: string;
  orderIndex: number;
  unitNumber: number;
}

export interface RawLessonVersion {
  id: string;
  lessonId: string;
  status?: "draft" | "review" | "published" | "archived";
}

export interface RawPhaseVersion {
  id: string;
  lessonVersionId: string;
  phaseNumber: number;
}

export interface RawLessonStandard {
  lessonVersionId: string;
  standardId: string;
  isPrimary: boolean;
}

export interface RawStudent {
  id: string;
  username: string;
  displayName: string | null;
}

export interface RawProgressRow {
  userId: string;
  phaseId: string;
  status: PhaseProgressStatus;
}

export interface RawActivity {
  id: string;
  lessonId: string;
}

export interface RawActivitySubmission {
  approvedTemplate?: string;
  reflectionPoints?: number;
  passingScore?: number;
  pendingReview?: boolean;
  id: string;
  userId: string;
  activityId: string;
  isWorkbook?: boolean;
  defenseStatus?: AssessmentGrade["defenseStatus"];
  activityTitle?: string;
  submittedAt?: number;
  attemptOrdinal?: number;
  mode: "worked_example" | "guided_practice" | "independent_practice" | "assessment";
  status: "draft" | "submitted" | "graded" | "returned";
  score: number | null;
  maxScore: number | null;
  gradedAt: number | null;
}

/** A late correction on an earlier attempt does not change the submission order. */
export function isEarlierAttempt(
  current: { attemptOrdinal?: number; submittedAt?: number; gradedAt?: number | null },
  prior: { attemptOrdinal?: number; submittedAt?: number; gradedAt?: number | null },
) {
  if (
    current.attemptOrdinal != null &&
    prior.attemptOrdinal != null &&
    current.attemptOrdinal !== prior.attemptOrdinal
  )
    return current.attemptOrdinal < prior.attemptOrdinal;
  return (
    (current.submittedAt ?? current.gradedAt ?? 0) < (prior.submittedAt ?? prior.gradedAt ?? 0)
  );
}

export interface RawCompetencyRow {
  studentId: string;
  standardId: string;
  masteryLevel: number;
}

// ---------------------------------------------------------------------------
// assembleGradebookRows (pure)
// ---------------------------------------------------------------------------

/**
 * Transforms raw query results into typed GradebookRow[] and GradebookLesson[].
 *
 * - lessons sorted ascending by orderIndex
 * - cells within each row sorted to match lesson order
 * - org-scoping is handled by the caller (only org-scoped students are passed)
 */
export function assembleGradebookRows(
  students: RawStudent[],
  rawLessons: RawLesson[],
  rawLessonVersions: RawLessonVersion[],
  rawPhaseVersions: RawPhaseVersion[],
  rawPrimaryStandards: RawLessonStandard[],
  progressRows: RawProgressRow[],
  competencyRows: RawCompetencyRow[],
  rawActivities: RawActivity[],
  rawActivitySubmissions: RawActivitySubmission[],
): { rows: GradebookRow[]; lessons: GradebookLesson[] } {
  const sortedLessons = [...rawLessons].sort((a, b) => a.orderIndex - b.orderIndex);

  // lessonId → first published lessonVersion id
  const versionByLessonId = new Map<string, string>();
  const statusPriority: Record<string, number> = { published: 0, review: 1, draft: 2, archived: 3 };
  for (const lv of rawLessonVersions) {
    const existing = versionByLessonId.get(lv.lessonId);
    if (!existing) {
      versionByLessonId.set(lv.lessonId, lv.id);
    } else if (lv.status) {
      const existingVersion = rawLessonVersions.find((v) => v.id === existing);
      const existingPriority = existingVersion?.status
        ? (statusPriority[existingVersion.status] ?? 4)
        : 4;
      const newPriority = statusPriority[lv.status] ?? 4;
      if (newPriority < existingPriority) {
        versionByLessonId.set(lv.lessonId, lv.id);
      }
    }
  }

  // lessonVersionId → phase ids ordered by phaseNumber
  const phasesByVersion = new Map<string, string[]>();
  const sortedPhases = [...rawPhaseVersions].sort((a, b) => a.phaseNumber - b.phaseNumber);
  for (const pv of sortedPhases) {
    const list = phasesByVersion.get(pv.lessonVersionId) ?? [];
    list.push(pv.id);
    phasesByVersion.set(pv.lessonVersionId, list);
  }

  // lessonVersionId → primary standardId
  const primaryStandardByVersion = new Map<string, string>();
  for (const ls of rawPrimaryStandards) {
    if (ls.isPrimary) {
      primaryStandardByVersion.set(ls.lessonVersionId, ls.standardId);
    }
  }

  // "userId|phaseId" → status
  const progressIndex = new Map<string, PhaseProgressStatus>();
  for (const row of progressRows) {
    progressIndex.set(`${row.userId}|${row.phaseId}`, row.status);
  }

  // "studentId|standardId" → masteryLevel
  const competencyIndex = new Map<string, number>();
  for (const row of competencyRows) {
    competencyIndex.set(`${row.studentId}|${row.standardId}`, row.masteryLevel);
  }

  // lessonId → activityId (for looking up activities by lesson)
  const activityIdsByLessonId = new Map<string, Set<string>>();
  for (const activity of rawActivities) {
    const set = activityIdsByLessonId.get(activity.lessonId) ?? new Set<string>();
    set.add(activity.id);
    activityIdsByLessonId.set(activity.lessonId, set);
  }

  // "userId|activityId" → submission (for quick lookup)
  const submissionByUserAndActivity = new Map<string, RawActivitySubmission>();
  const pendingWorkbooks = new Set<string>();
  for (const submission of rawActivitySubmissions) {
    if (submission.status === "draft") continue;
    const key = `${submission.userId}|${submission.activityId}`;
    if (submission.isWorkbook && submission.status === "submitted") pendingWorkbooks.add(key);
    const prior = submissionByUserAndActivity.get(key);
    if (prior && isEarlierAttempt(submission, prior)) continue;
    submissionByUserAndActivity.set(key, submission);
  }

  const gradebookLessons: GradebookLesson[] = sortedLessons.map((lesson) => ({
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    orderIndex: lesson.orderIndex,
    isUnitTest: lesson.unitNumber !== 9 && lesson.orderIndex === 11,
  }));

  const rows: GradebookRow[] = students.map((student) => {
    const cells = gradebookLessons.map((gl) => {
      const lessonVersionId = versionByLessonId.get(gl.lessonId);
      const phaseIds = lessonVersionId ? (phasesByVersion.get(lessonVersionId) ?? []) : [];
      const standardId = lessonVersionId
        ? primaryStandardByVersion.get(lessonVersionId)
        : undefined;

      const phaseStatuses: PhaseProgressStatus[] = phaseIds.map(
        (phaseId) => progressIndex.get(`${student.id}|${phaseId}`) ?? "not_started",
      );

      const masteryLevel =
        standardId != null ? (competencyIndex.get(`${student.id}|${standardId}`) ?? null) : null;

      const lessonActivityIds = activityIdsByLessonId.get(gl.lessonId) ?? new Set<string>();
      let independentPractice: PracticeAndAssessmentData | null = null;
      const assessments: AssessmentGrade[] = [];

      for (const activityId of lessonActivityIds) {
        const key = `${student.id}|${activityId}`;
        const submission = submissionByUserAndActivity.get(key);
        if (!submission) continue;

        if (submission.mode === "independent_practice") {
          independentPractice = {
            completed: submission.status === "submitted" || submission.status === "graded",
            pendingReview: submission.pendingReview,
            score: submission.pendingReview ? null : submission.score,
            maxScore: submission.maxScore,
          };
        } else if (submission.mode === "assessment") {
          assessments.push({
            activityId,
            ...(submission.approvedTemplate && {
              approvedTemplate: submission.approvedTemplate,
              reflectionPoints: submission.reflectionPoints,
            }),
            title: submission.activityTitle || (submission.isWorkbook ? "Workbook" : "Assessment"),
            isWorkbook: submission.isWorkbook === true,
            ...(pendingWorkbooks.has(key) && submission.status !== "submitted"
              ? { hasPendingWorkbook: true }
              : {}),
            passingScore: submission.passingScore,
            defenseStatus: submission.defenseStatus,
            status: submission.status,
            score: submission.score,
            maxScore: submission.maxScore,
          });
        }
      }

      const single = assessments.length === 1 ? assessments[0] : null;
      const summary = single && {
        completed: single.status === "submitted" || single.status === "graded",
        score: single.score,
        maxScore: single.maxScore,
      };
      return {
        ...buildGradebookCell(gl, phaseStatuses, masteryLevel, independentPractice, summary),
        assessments,
      };
    });

    return {
      studentId: student.id,
      ...(sortedLessons[0]?.unitNumber === 9 && { capstone: capstoneGrade(cells) }),
      displayName: student.displayName ?? student.username,
      username: student.username,
      cells,
    };
  });

  return { rows, lessons: gradebookLessons };
}
