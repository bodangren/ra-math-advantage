"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpDown, ArrowUp, ArrowDown, Clock3, MicOff } from "lucide-react";
// ArrowUp/ArrowDown used inline in column header button; ArrowUpDown used as default icon
import {
  belowPassingScore,
  defenseLabels,
  cellBgClass,
  cellColorLabel,
  sortRowsByName,
  applyStudentRowUpdate,
  type GradebookCell,
  type GradebookLesson,
  type GradebookRow,
} from "@/lib/teacher/gradebook";
import {
  SubmissionDetailModal,
  type SelectedCell,
} from "@/components/teacher/SubmissionDetailModal";
import {
  TeacherStudentActions,
  type StudentAccountUpdate,
} from "@/components/teacher/TeacherStudentActions";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface GradebookGridProps {
  rows: GradebookRow[];
  lessons: GradebookLesson[];
  /** Used to build lesson header links: /teacher/units/[unitNumber]/lessons/[lessonId] */
  unitNumber: number;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/**
 * Renders a centered empty-state message in a dashed border container.
 *
 * @param props - Component props.
 * @param props.message - The message to display.
 * @returns A styled empty-state div.
 */
function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-dashed border-muted-foreground/30 p-8 text-center text-muted-foreground">
      {message}
    </div>
  );
}

// ---------------------------------------------------------------------------
// GradebookGrid
// ---------------------------------------------------------------------------

function needsReview(cell: GradebookCell, row: GradebookRow) {
  return (
    (row.capstone?.missingReflection && cell.lesson.orderIndex === 12) ||
    cell.independentPractice?.pendingReview ||
    cell.assessments?.some(
      (item) =>
        item.hasPendingWorkbook ||
        (item.isWorkbook && item.status === "submitted") ||
        item.defenseStatus === "unrecorded",
    )
  );
}

function CellMarks({ cell }: { cell?: GradebookCell }) {
  const { assessment, assessments, independentPractice } = cell ?? {};
  const practice = independentPractice?.completed;
  const mark = !assessments?.length && assessment?.completed;
  if (!practice && !mark && !assessments?.length)
    return (
      <span>
        {cell?.masteryLevel != null
          ? cell.masteryLevel + "%"
          : cell?.completionStatus === "completed"
            ? "Done"
            : cell?.completionStatus === "in_progress"
              ? "Started"
              : "—"}
      </span>
    );
  return (
    <span className="flex flex-col items-center gap-1 whitespace-nowrap print:block print:whitespace-normal">
      {practice && (
        <span
          className="inline-flex items-center gap-1 text-xs print:block"
          title="Independent practice"
        >
          <span>IP</span>{" "}
          {independentPractice.pendingReview ? (
            <>
              <Clock3 aria-hidden="true" className="size-4" />
              <span className="sr-only print:not-sr-only">Explanation pending</span>
            </>
          ) : (
            independentPractice.score != null &&
            (independentPractice.maxScore ?? 0) > 0 && (
              <span>
                {independentPractice.score}/{independentPractice.maxScore}
              </span>
            )
          )}
        </span>
      )}
      {assessments?.map((item) => {
        const pending = item.status === "submitted" && item.isWorkbook;
        return (
          <span key={item.activityId} className="inline-flex items-center gap-1 print:block">
            <span className="sr-only print:not-sr-only">{item.title} · </span>
            {(pending || item.hasPendingWorkbook) && (
              <>
                <Clock3 aria-hidden="true" className="size-4" />
                <span className="sr-only print:not-sr-only print:block">
                  Pending teacher review
                </span>
              </>
            )}
            {!pending &&
              (item.status === "graded" && item.score != null && (item.maxScore ?? 0) > 0 ? (
                <span>
                  {item.score}/{item.maxScore}
                </span>
              ) : (
                { submitted: "Submitted", draft: "Draft", returned: "Returned", graded: "Graded" }[
                  item.status
                ]
              ))}
            {item.defenseStatus && (
              <>
                <span className="sr-only print:not-sr-only print:block">
                  Live defense · {defenseLabels[item.defenseStatus]}
                </span>
                {item.defenseStatus === "unrecorded" ? (
                  <MicOff aria-hidden="true" className="size-4" />
                ) : (
                  <span aria-hidden="true" className="text-xs print:hidden">
                    {item.defenseStatus === "met" ? "Met" : "Retry"}
                  </span>
                )}
              </>
            )}
          </span>
        );
      })}
      {mark && (
        <span>
          {assessment.score != null && (assessment.maxScore ?? 0) > 0
            ? assessment.score + "/" + assessment.maxScore
            : "Submitted"}
        </span>
      )}
    </span>
  );
}

type SortDirection = "asc" | "desc";

function capstonePoints(score: number | null | undefined, maximum: number) {
  return score == null ? "—" : Number(score.toFixed(2)) + "/" + maximum;
}

/**
 * Renders a unit-level gradebook grid showing student progress per lesson.
 *
 * @param props - Component props containing student rows, lessons, and unit number.
 * @returns A sortable table with lesson cells and a submission detail modal.
 */
export function GradebookGrid({ rows, lessons, unitNumber }: GradebookGridProps) {
  const router = useRouter();
  const [studentUpdates, setStudentUpdates] = useState<StudentAccountUpdate[]>([]);
  const managedRows = studentUpdates.reduce(
    (current, update) => applyStudentRowUpdate(current, update),
    rows,
  );
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [reviewOnly, setReviewOnly] = useState(false);
  const [selectedCell, setSelectedCell] = useState<SelectedCell | null>(null);
  const reviewFilter = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  useLayoutEffect(() => {
    // The grade refresh can remove the button before or after the dialog closes.
    if (selectedCell || !opener.current) return;
    if (!reviewOnly) opener.current = null;
    else if (!opener.current.isConnected) {
      if (document.activeElement === document.body) reviewFilter.current?.focus();
      opener.current = null;
    }
  }, [selectedCell, rows, reviewOnly]);

  /**
   * Applies a student account update to the local managed rows.
   *
   * @param update - The student account update to apply.
   */
  function handleStudentUpdated(update: StudentAccountUpdate) {
    setStudentUpdates((current) => [
      ...current.filter((item) => item.studentId !== update.studentId),
      update,
    ]);
  }

  if (managedRows.length === 0) {
    return <EmptyState message="No students found in this gradebook." />;
  }

  if (lessons.length === 0) {
    return <EmptyState message="No lessons configured for this unit." />;
  }

  const sorted = sortRowsByName(
    reviewOnly
      ? managedRows.filter((row) => row.cells.some((cell) => needsReview(cell, row)))
      : managedRows,
  );
  const displayRows = sortDir === "asc" ? sorted : [...sorted].reverse();

  /**
   * Toggles the sort direction between ascending and descending.
   */
  function toggleSort() {
    setSortDir((d) => (d === "asc" ? "desc" : "asc"));
  }

  // Separate regular lessons from the unit test (L11) for visual distinction
  const regularLessons = lessons.filter((l) => !l.isUnitTest);
  const unitTestLesson = lessons.find((l) => l.isUnitTest);
  const orderedLessons = unitTestLesson ? [...regularLessons, unitTestLesson] : regularLessons;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
        <p id="unit-gradebook-key" className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>IP = independent practice</span>
          <span>Points earned / possible</span>
          <span>% = standard progress</span>
          <span>— = no result</span>
          <span className="inline-flex items-center gap-1 print:hidden">
            <Clock3 className="size-4" aria-hidden="true" />
            Teacher review
          </span>
          <span className="print:hidden">Red = below the passing score or needs attention</span>
          {unitNumber === 9 && (
            <>
              <span className="inline-flex items-center gap-1 print:hidden">
                <MicOff className="size-4" aria-hidden="true" />
                Defense not recorded · Met or Retry = defense result
              </span>
              <span>
                Weekly work counts for 60%. It includes 11 benchmarks, four peer reviews and 12
                reflections. In Week 12, count only the reflection. The draft gets feedback only.
                The plan score scales from 24 to 25 points. The presentation adds up to 15 points.
                The final grade requires teacher approval of all work and a successful defense.
              </span>
            </>
          )}
        </p>
        {reviewOnly && <p className="hidden print:block">Students who need review</p>}
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold print:hidden">
          <input
            ref={reviewFilter}
            type="checkbox"
            className="size-4 accent-primary"
            checked={reviewOnly}
            onChange={(event) => setReviewOnly(event.target.checked)}
          />
          Needs review
        </label>
      </div>
      {!displayRows.length ? (
        <p role="status">No work needs review.</p>
      ) : (
        <div className="relative overflow-x-auto rounded-md border border-border print:overflow-visible">
          <table
            className="min-w-full border-collapse text-sm print:w-full print:table-fixed"
            aria-label="Gradebook — student progress by lesson"
            aria-describedby="unit-gradebook-key"
          >
            <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                {/* Frozen student-name column header */}
                <th
                  scope="col"
                  className="sticky left-0 z-10 bg-muted px-2 py-2 text-left font-medium"
                >
                  <button
                    type="button"
                    onClick={toggleSort}
                    aria-label="Sort by student name"
                    className="flex items-center gap-1 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring print:contents"
                  >
                    Student
                    {sortDir === "asc" ? (
                      <ArrowUp className="size-3" aria-hidden="true" />
                    ) : sortDir === "desc" ? (
                      <ArrowDown className="size-3" aria-hidden="true" />
                    ) : (
                      <ArrowUpDown className="size-3" aria-hidden="true" />
                    )}
                  </button>
                </th>

                {/* Regular lesson headers L1–L10 — link to lesson view */}
                {regularLessons.map((lesson) => (
                  <th
                    key={lesson.lessonId}
                    scope="col"
                    className="px-2 py-2 text-center font-medium"
                  >
                    <Link
                      href={`/teacher/units/${unitNumber}/lessons/${lesson.lessonId}`}
                      title={lesson.lessonTitle}
                      aria-description={lesson.lessonTitle}
                      className="hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {unitNumber === 9 ? "Week " : "L"}
                      {lesson.orderIndex}
                    </Link>
                  </th>
                ))}

                {/* Unit test column — separated by a heavier left border */}
                {unitTestLesson && (
                  <th
                    scope="col"
                    className="border-l-2 border-border px-2 py-2 text-center font-semibold text-foreground"
                  >
                    <Link
                      href={`/teacher/units/${unitNumber}/lessons/${unitTestLesson.lessonId}`}
                      title={unitTestLesson.lessonTitle}
                      aria-description={unitTestLesson.lessonTitle}
                      className="hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Unit Test
                    </Link>
                  </th>
                )}
                {unitNumber === 9 &&
                  ["Weekly work", "Plan", "Presentation", "Final"].map((label) => (
                    <th key={label} scope="col" className="px-2 py-2 text-center font-medium">
                      {label}
                    </th>
                  ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {displayRows.map((row) => {
                // Build a lookup from lessonId → cell for this student
                const cellByLessonId = new Map(row.cells.map((c) => [c.lesson.lessonId, c]));

                return (
                  <tr key={row.studentId} className="bg-background hover:bg-muted/10">
                    {/* Frozen student name cell with row actions */}
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-background px-2 py-2 text-left font-medium text-foreground"
                    >
                      <div className="flex w-32 items-center justify-between gap-1 sm:w-48 print:w-auto print:block">
                        <div className="min-w-0 [overflow-wrap:anywhere]">
                          <Link
                            href={`/teacher/students/${row.studentId}`}
                            prefetch={false}
                            className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2"
                          >
                            {row.displayName.trim() || row.username}
                          </Link>
                          <div className="text-xs text-muted-foreground font-normal">
                            @{row.username}
                          </div>
                        </div>
                        <TeacherStudentActions
                          studentId={row.studentId}
                          username={row.username}
                          displayName={row.displayName}
                          onStudentUpdated={handleStudentUpdated}
                        />
                      </div>
                    </th>

                    {orderedLessons.map((lesson) => {
                      const cell = cellByLessonId.get(lesson.lessonId);
                      const failed = cell?.assessments?.some(
                        (item) => item.status === "graded" && belowPassingScore(item),
                      );
                      const review = cell && needsReview(cell, row);
                      const color = failed ? "red" : review ? "yellow" : (cell?.color ?? "gray");
                      const label = failed
                        ? "below the passing score"
                        : review
                          ? "needs review"
                          : cellColorLabel(color);
                      const name = row.displayName.trim() || row.username;
                      const description = name + " " + lesson.lessonTitle + " — " + label;
                      return (
                        <td
                          key={lesson.lessonId}
                          className={`${lesson.isUnitTest ? "border-l-2 border-border" : ""} px-1 py-1 text-center font-medium tabular-nums ${cellBgClass(color)}`}
                          aria-label={description}
                        >
                          <button
                            id={`review-${row.studentId}-${lesson.orderIndex}`}
                            type="button"
                            onClick={(event) => {
                              opener.current = event.currentTarget;
                              setSelectedCell({
                                studentId: row.studentId,
                                studentName: name,
                                lessonId: lesson.lessonId,
                                lessonTitle: lesson.lessonTitle,
                                independentPractice: cell?.independentPractice ?? null,
                                assessment: cell?.assessment ?? null,
                              });
                            }}
                            className="min-h-11 min-w-12 w-full scroll-ml-40 rounded px-1 py-1 target:ring-2 target:ring-ring hover:ring-2 hover:ring-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:scroll-ml-56 print:contents"
                          >
                            <span className="sr-only">{description}. </span>
                            <CellMarks cell={cell} />
                          </button>
                        </td>
                      );
                    })}
                    {unitNumber === 9 && (
                      <>
                        <td className="px-2 py-1 text-center tabular-nums">
                          {row.capstone?.missingReflection
                            ? "Score the Week 12 reflection."
                            : capstonePoints(row.capstone?.formative, 142)}
                        </td>
                        <td className="px-2 py-1 text-center tabular-nums">
                          {capstonePoints(row.capstone?.plan, 25)}
                        </td>
                        <td className="px-2 py-1 text-center tabular-nums">
                          {capstonePoints(row.capstone?.presentation, 15)}
                        </td>
                        <td className="px-2 py-1 text-center font-semibold tabular-nums">
                          {row.capstone?.final == null
                            ? "Pending"
                            : row.capstone.final.toFixed(2) + "%"}
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedCell && (
        <SubmissionDetailModal
          key={`${selectedCell.studentId}-${selectedCell.lessonId}`}
          selected={selectedCell}
          onClose={() => setSelectedCell(null)}
          onGradeSaved={() => router.refresh()}
        />
      )}
    </>
  );
}
