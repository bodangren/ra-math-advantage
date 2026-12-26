import { activeProfile } from "./roster";
import { a1ToCoordinates } from "../lib/activities/cell-address";
import { studentGradingGuide } from "../lib/activities/student-grading-guide";
import type { Doc, Id } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";

type Workbook = NonNullable<Doc<"spreadsheet_submission_attempts">["workbook"]>;

async function* eligibleEnrollments(ctx: QueryCtx, studentId: Id<"profiles">) {
  const student = await activeProfile(ctx, studentId);
  if (student?.role !== "student") return;
  const enrollments = ctx.db
    .query("class_enrollments")
    .withIndex("by_student", (q) => q.eq("studentId", studentId));
  for await (const enrollment of enrollments) {
    if (enrollment.status !== "active") continue;
    const course = await ctx.db.get(enrollment.classId);
    if (!course || course.archived) continue;
    const teacher = await activeProfile(ctx, course.teacherId);
    if (teacher?.role === "teacher" && teacher.organizationId === student.organizationId)
      yield { teacherId: teacher._id, start: enrollment.enrolledAt };
  }
}

export async function hasWorkbookTeacher(ctx: QueryCtx, studentId: Id<"profiles">, now: number) {
  for await (const enrollment of eligibleEnrollments(ctx, studentId))
    if (enrollment.start <= now) return true;
  return false;
}

export async function workbookEnrollmentStart(
  ctx: QueryCtx,
  teacherId: Id<"profiles"> | undefined,
  studentId: Id<"profiles">,
  asOf = Infinity,
) {
  let start: number | null = null;
  for await (const enrollment of eligibleEnrollments(ctx, studentId))
    if (enrollment.start <= asOf && (!teacherId || enrollment.teacherId === teacherId))
      start = Math.min(start ?? enrollment.start, enrollment.start);
  return start;
}

export async function canReviewWorkbook(
  ctx: QueryCtx,
  teacherId: Id<"profiles">,
  studentId: Id<"profiles">,
  submittedAt: number,
) {
  const start = await workbookEnrollmentStart(ctx, teacherId, studentId);
  return start !== null && submittedAt >= start;
}

export const CAPSTONE_WORKBOOK_ID = "capstone-investor-ready-plan-project-evidence";

export function isCapstoneWorkbook(activity: Doc<"activities"> | null) {
  return (
    activity?.componentKey === "spreadsheet-evaluator" &&
    activity.stableActivityId === CAPSTONE_WORKBOOK_ID &&
    activity.props.templateId === CAPSTONE_WORKBOOK_ID &&
    activity.props.teacherReview === true
  );
}

export function workbookSummary(workbook: Workbook, score?: number, data?: WorkbookData) {
  const maxScore = workbook.rubric.reduce((sum, rule) => sum + rule.points, 0);
  const defense = workbook.defense && {
    outcome: workbook.defense.outcome,
    feedback: workbook.defense.feedback,
  };
  if (!workbook.decision || score === undefined)
    return { status: "pending" as const, maxScore, defense };
  const { rubric, decision, studentFeedback } = workbook;
  // Use the saved evidence flags. A later draft must not change a confirmed grade.
  const criteria =
    data && scoreWorkbookCriteria({ rubric, missingCells: [] }, workbook.finalCriteria);
  const marks =
    data && criteria
      ? studentGradingGuide(rubric, data).map(({ description, points }, i) => ({
          description,
          points: criteria[i].points,
          maxPoints: points,
          missingEvidence: criteria[i].missingEvidence,
        }))
      : undefined;
  return { status: "final" as const, decision, score, maxScore, defense, studentFeedback, marks };
}

export function teacherWorkbookReview(
  workbook: Workbook,
  score: number | undefined,
  data: WorkbookData,
  capstone = false,
) {
  const { rubric, criteria } = workbook;
  return {
    ...workbookSummary(workbook, score),
    instructions: workbook.instructions,
    revision: workbook.revision ?? 0,
    defenseRevision: capstone ? (workbook.defense?.revision ?? 0) : undefined,
    finalCriteria: workbook.finalCriteria,
    missingCells: [...new Set(rubric.flatMap((rule) => rule.cells))].filter((address) => {
      const { row, col } = a1ToCoordinates(address);
      return String(data[row]?.[col]?.value ?? "").trim() === "";
    }),
    rubric,
    sheets: workbook.sheets,
    preliminary: criteria && {
      criteria,
      score: criteria.reduce((sum, item) => sum + item.points, 0),
    },
  };
}

export function scoreWorkbookCriteria(
  review: { rubric: Workbook["rubric"]; missingCells: string[] },
  criteria: Workbook["finalCriteria"],
) {
  if (!criteria || !criteria.length || criteria.length !== review.rubric.length) return null;
  const byId = new Map(criteria.map((criterion) => [criterion.id, criterion]));
  const result: NonNullable<Workbook["finalCriteria"]> = [];
  for (const rule of review.rubric) {
    const item = byId.get(rule.id);
    if (!item || !Number.isFinite(item.points) || item.points < 0 || item.points > rule.points)
      return null;
    result.push({
      id: item.id,
      points: item.points,
      missingEvidence:
        item.missingEvidence || rule.cells.some((cell) => review.missingCells.includes(cell)),
    });
    byId.delete(rule.id);
  }
  return result;
}

type WorkbookData = Doc<"spreadsheet_submission_attempts">["spreadsheetData"];

/** Preserve assigned values and presentation when a student saves or submits a workbook. */
export function applyWorkbookStarter(
  data: WorkbookData,
  starter: WorkbookData | undefined,
): WorkbookData | null {
  if (
    !starter ||
    starter.length !== data.length ||
    starter.some(
      (row, r) =>
        row.length !== data[r].length ||
        row.some((cell, c) => cell.readOnly && data[r][c].value !== cell.value),
    )
  )
    return null;
  return starter.map((row, r) =>
    row.map((cell, c) => ({
      value: data[r][c].value,
      ...(cell.readOnly ? { readOnly: true } : {}),
      ...(cell.className ? { className: cell.className } : {}),
    })),
  );
}
