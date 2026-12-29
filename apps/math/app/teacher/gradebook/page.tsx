import { coursePath } from "@/lib/courses/paths";
import {
  TeacherRosterFilter,
  rosterHref,
  type RosterFilter,
} from "@/components/teacher/TeacherRosterFilter";
import Link from "next/link";
import { readProgressReport, teacherReportScope, moduleCounts } from "@/app/teacher/roster";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  cellBgClass,
  type GradebookRow,
  type GradebookLesson,
} from "@math-platform/teacher-reporting-core";
import { GradebookExportButton } from "@/components/teacher/GradebookExportButton";

const phaseStatus = {
  completed: "Completed",
  in_progress: "In Progress",
  not_started: "Not Started",
};

interface PageProps {
  searchParams: Promise<RosterFilter & { unit?: string }>;
}

/**
 * Shows phase progress for each lesson in the selected unit.
 *
 * @returns {JSX.Element} The rendered GradebookPage JSX.
 */
export default async function GradebookPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { unit } = params;
  const { filter, scope, query, course } = await teacherReportScope(params);
  const UNIT_COUNT = moduleCounts[course.courseKey];
  const apGradebook = course.courseKey === "precalc" ? "/teacher/precalc/review/gradebook" : null;
  // Without a selected unit, the report opens at the class start.
  const selectedUnit =
    unit === undefined ? undefined : Math.max(1, Math.min(UNIT_COUNT, parseInt(unit, 10) || 1));

  const data: {
    classes: { id: string; name: string }[];
    rows: GradebookRow[];
    lessons: GradebookLesson[];
    startUnit?: number;
  } | null = await readProgressReport("rows", (reportStart) =>
    fetchInternalQuery(internal.teacher.getTeacherGradebookData, {
      ...scope,
      unitNumber: selectedUnit,
      ...query,
      reportStart,
    }).catch(() => null),
  );

  const startUnit = data?.startUnit ?? 1;
  const unitNumber = selectedUnit ?? startUnit;

  if (!data) {
    return (
      <div role="alert" className="mx-auto max-w-6xl py-8">
        <p>Lesson progress is unavailable.</p>
        <a
          className="inline-flex min-h-11 items-center underline"
          href={rosterHref(`/teacher/gradebook?unit=${unitNumber}`, filter)}
        >
          Try again
        </a>
      </div>
    );
  }
  const { rows, lessons } = data;
  const nameCounts = new Map<string, number>();
  for (const { displayName } of rows) {
    nameCounts.set(displayName, (nameCounts.get(displayName) ?? 0) + 1);
  }
  const studentName = ({ displayName, username }: GradebookRow) =>
    nameCounts.get(displayName) === 1 ? displayName : `${displayName} (${username})`;

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-8" data-testid="teacher-gradebook">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p>{course.title}</p>
          <h1 className="text-3xl font-display font-bold text-foreground">Lesson progress</h1>
          <p className="text-sm text-muted-foreground">
            Each lesson has several phases. Completed means that the student finished each phase. It
            does not mean that each answer is correct. Select a status to review the answers.
          </p>
          <Link
            href={rosterHref(coursePath("teacher", course.courseKey, "competency"), filter)}
            className="text-sm text-primary underline"
          >
            Class mastery
          </Link>
          {apGradebook && (
            <p className="text-sm">
              For reflections and skill checks, open the{" "}
              <Link href={apGradebook} className="text-primary underline">
                AP Precalculus student responses
              </Link>
              .
            </p>
          )}
        </div>
        <GradebookExportButton rows={rows} lessons={lessons} />
      </div>

      <TeacherRosterFilter
        filter={filter}
        page="/teacher/gradebook"
        classes={data?.classes ?? []}
        unit={String(unitNumber)}
      />
      <nav aria-label={`${course.unitLabel}s`} className="flex flex-wrap gap-2">
        {Array.from({ length: UNIT_COUNT }, (_, i) => i + 1).map((u) => (
          <Link
            key={u}
            href={rosterHref(`/teacher/gradebook?unit=${u}`, filter)}
            aria-current={u === unitNumber ? "page" : undefined}
            className={[
              "inline-flex min-h-11 items-center px-3 py-1.5 rounded-md text-sm font-mono-num font-medium border transition-colors",
              u === unitNumber
                ? "bg-primary text-primary-foreground border-transparent"
                : "border-border text-muted-foreground hover:bg-muted/40",
            ].join(" ")}
          >
            {course.unitLabel} {u}
          </Link>
        ))}
      </nav>

      {unitNumber < startUnit && (
        <p>
          The class starts at {course.unitLabel} {startUnit}. Work in this{" "}
          {course.unitLabel.toLowerCase()} is review. It is not missing work.
        </p>
      )}

      {/* Grid */}
      <div
        role="region"
        aria-label="Lesson progress"
        tabIndex={0}
        className="rounded-xl border border-border overflow-x-auto"
      >
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground min-w-28 max-w-32 sticky left-0 bg-card">
                Student
              </th>
              {lessons.map((lesson) => (
                <th
                  key={lesson.lessonId}
                  scope="col"
                  className="text-center px-2 py-3 font-medium text-muted-foreground min-w-28 align-top"
                >
                  <span className="block font-semibold text-foreground">
                    Lesson {unitNumber}.{lesson.orderIndex}
                  </span>
                  <span className="block text-xs text-balance break-words">
                    {lesson.lessonTitle}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={lessons.length + 1}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  {!lessons.length ? (
                    `No published lessons are available for ${course.unitLabel} ${unitNumber}.`
                  ) : filter.q || filter.classId ? (
                    "No students match these filters."
                  ) : (
                    <>
                      No students are enrolled.{" "}
                      <Link className="underline" href={rosterHref("/teacher/classes", filter)}>
                        Add students
                      </Link>
                    </>
                  )}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.studentId} className="hover:bg-muted/10 transition-colors">
                  <td className="px-3 py-2 font-medium text-foreground sticky left-0 max-w-32 [overflow-wrap:anywhere] bg-card">
                    <Link
                      href={rosterHref(`/teacher/students?id=${row.studentId}`, filter)}
                      className="underline hover:text-primary transition-colors"
                    >
                      {studentName(row)}
                    </Link>
                    {apGradebook && (
                      <Link
                        href={apGradebook + "/" + encodeURIComponent(row.studentId) + "?progress=1"}
                        aria-label={`Topic progress for ${studentName(row)}`}
                        className="block py-2 text-sm text-primary underline"
                        prefetch={false}
                      >
                        Topic progress
                      </Link>
                    )}
                  </td>
                  {row.cells.map((cell) => (
                    <td
                      key={cell.lesson.lessonId}
                      className={`text-center px-2 py-2 ${cellBgClass(cell.color)}`}
                    >
                      <Link
                        href={rosterHref(
                          `/teacher/students?${new URLSearchParams({ id: row.studentId, reviewLesson: cell.lesson.lessonId })}#lesson-responses`,
                          filter,
                        )}
                        aria-label={`Review ${cell.lesson.lessonTitle} for ${studentName(row)}, ${phaseStatus[cell.completionStatus]}`}
                        className="flex min-h-11 items-center justify-center hover:underline"
                        title={`${cell.lesson.lessonTitle} - ${phaseStatus[cell.completionStatus]}`}
                        data-testid="teacher-gradebook-cell"
                      >
                        {phaseStatus[cell.completionStatus]}
                      </Link>
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-2">
        <span className="flex items-center gap-1.5">
          <span className={`w-3 h-3 rounded inline-block ${cellBgClass("green")}`} />
          Completed
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`w-3 h-3 rounded inline-block ${cellBgClass("yellow")}`} />
          In Progress
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded border border-muted-foreground bg-muted/30 inline-block" />
          Not Started
        </span>
      </div>
    </div>
  );
}
