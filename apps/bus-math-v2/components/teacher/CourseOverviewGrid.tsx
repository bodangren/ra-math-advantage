"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import {
  belowPassingScore,
  defenseLabels,
  cellBgClass,
  sortRowsByName,
  applyStudentRowUpdate,
} from "@/lib/teacher/gradebook";
import type { CourseOverviewRow, UnitColumn } from "@/lib/teacher/course-overview";
import {
  TeacherStudentActions,
  type StudentAccountUpdate,
} from "@/components/teacher/TeacherStudentActions";
import { formatCurriculumSegmentLabel } from "@/lib/curriculum/segment-labels";

interface CourseOverviewGridProps {
  rows: CourseOverviewRow[];
  units: UnitColumn[];
}

type SortDirection = "asc" | "desc";

/**
 * Renders a course-level gradebook grid showing student mastery per unit.
 *
 * @param props - Component props containing student rows and unit columns.
 * @returns A sortable table with unit cells linking to unit gradebooks.
 */
export function CourseOverviewGrid({ rows, units }: CourseOverviewGridProps) {
  const [updates, setUpdates] = useState<StudentAccountUpdate[]>([]);
  const managedRows = updates.reduce(
    (current, update) => applyStudentRowUpdate(current, update),
    rows,
  );
  const [reviewOnly, setReviewOnly] = useState(false);
  const [sortDir, setSortDir] = useState<SortDirection>("asc");

  /**
   * Applies a student account update to the local row state.
   *
   * @param update - The student account update to apply.
   */
  function handleStudentUpdated(update: StudentAccountUpdate) {
    setUpdates((current) => [
      ...current.filter((item) => item.studentId !== update.studentId),
      update,
    ]);
  }

  if (managedRows.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-muted-foreground/30 p-8 text-center text-muted-foreground">
        No students found in this gradebook.
      </div>
    );
  }

  if (units.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-muted-foreground/30 p-8 text-center text-muted-foreground">
        No units configured for this course.
      </div>
    );
  }

  const sorted = sortRowsByName(
    reviewOnly
      ? managedRows.filter((row) =>
          row.cells.some(
            (cell) =>
              (cell.pendingWorkbooks ?? 0) > 0 ||
              cell.pendingExplanation ||
              cell.defenseStatus === "unrecorded",
          ),
        )
      : managedRows,
  );
  const displayRows = sortDir === "asc" ? sorted : sorted.reverse();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
        <p id="course-gradebook-key">
          Scores show the latest attempts.{" "}
          <span className="print:hidden">Red scores are below the passing score. </span>Percentages
          show progress on lesson standards.{" "}
          <span className="print:hidden">
            Open a score list to include its marks in the printout.
          </span>
        </p>
        {reviewOnly && <p className="hidden print:block">Students who need review</p>}
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold print:hidden">
          <input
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
            aria-label="Course overview — student results by unit"
            aria-describedby="course-gradebook-key"
          >
            <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                {/* Frozen student-name header */}
                <th
                  scope="col"
                  className="sticky left-0 z-10 bg-muted px-2 py-2 text-left font-medium"
                >
                  <button
                    type="button"
                    onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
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

                {/* Unit column headers — each links to the unit gradebook */}
                {units.map((unit) => (
                  <th
                    key={unit.unitNumber}
                    scope="col"
                    className="px-3 py-2 text-center font-medium"
                  >
                    <Link
                      href={`/teacher/units/${unit.unitNumber}`}
                      className="hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {formatCurriculumSegmentLabel(unit.unitNumber)}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {displayRows.map((row) => {
                const cellByUnit = new Map(row.cells.map((c) => [c.unitNumber, c]));

                return (
                  <tr key={row.studentId} className="bg-background hover:bg-muted/10">
                    {/* Frozen student name with row actions */}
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

                    {/* Unit cells — each links to the Level 2 unit gradebook (spec: clicking a cell
                    OR column header navigates to Level 2) */}
                    {units.map((unit) => {
                      const cell = cellByUnit.get(unit.unitNumber);
                      const mastery = cell?.avgMastery ?? null;
                      const label =
                        row.displayName + " · " + formatCurriculumSegmentLabel(unit.unitNumber);
                      const pending = cell?.pendingWorkbooks ?? 0;
                      const scores = cell?.scores ?? [];
                      const count =
                        scores.length + (scores.length === 1 ? " final score" : " final scores");
                      return (
                        <td
                          key={unit.unitNumber}
                          className="min-w-48 space-y-1 px-3 py-2 align-top text-left tabular-nums print:min-w-0"
                        >
                          <Link
                            href={`/teacher/units/${unit.unitNumber}`}
                            className={`block rounded underline focus-visible:ring-2 focus-visible:ring-ring ${cell?.totalLessons ? "" : "print:hidden"}`}
                          >
                            <span className="sr-only">{label} · </span>
                            {cell?.totalLessons
                              ? `${cell.completedLessons ?? 0} of ${cell.totalLessons} lessons complete`
                              : "View lessons"}
                          </Link>
                          {pending > 0 && (
                            <span className="block font-semibold">
                              {pending} {pending === 1 ? "workbook" : "workbooks"} pending
                            </span>
                          )}
                          {cell?.pendingExplanation && (
                            <span className="block font-semibold">Explanation pending</span>
                          )}
                          {cell?.defenseStatus && (
                            <span className="block font-semibold">
                              {cell.defenseStatus === "unrecorded"
                                ? "Defense not recorded"
                                : "Defense · " + defenseLabels[cell.defenseStatus]}
                            </span>
                          )}
                          {scores.length ? (
                            <>
                              <span className="hidden print:block">{count}</span>
                              <details>
                                <summary className="cursor-pointer font-medium print:hidden">
                                  {count}
                                </summary>
                                <ul className="max-w-64 space-y-1 text-sm [overflow-wrap:anywhere]">
                                  {scores.map((result, index) => (
                                    <li
                                      key={index}
                                      className={
                                        belowPassingScore(result)
                                          ? "font-semibold text-red-800 dark:text-red-200"
                                          : undefined
                                      }
                                    >
                                      {result.title}: {result.score}/{result.maxScore}
                                      {belowPassingScore(result) && (
                                        <span className="block text-xs">
                                          Below {result.passingScore}%
                                        </span>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              </details>
                            </>
                          ) : (
                            <span className="block text-muted-foreground">No scores yet</span>
                          )}
                          {mastery !== null && (
                            <span
                              className={`block rounded px-1 text-sm ${cellBgClass(cell!.color)}`}
                            >
                              Standard average <strong>{mastery}%</strong>
                            </span>
                          )}
                          {unit.unitNumber >= 1 && unit.unitNumber <= 8 && (
                            <Link
                              href={`/teacher/skills?unit=${unit.unitNumber}&studentId=${encodeURIComponent(row.studentId)}`}
                              className="inline-block rounded py-1 underline focus-visible:ring-2 focus-visible:ring-ring print:hidden"
                              aria-label={"Skill progress for " + label}
                            >
                              Skill progress
                            </Link>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
