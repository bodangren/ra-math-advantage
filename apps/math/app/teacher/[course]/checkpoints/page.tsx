import { Fragment } from "react";
import Link from "next/link";
import { standardReviewPath } from "../standard-review";
import { notFound } from "next/navigation";
import { readProgressReport, teacherRosterScope } from "@/app/teacher/roster";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { coursePath } from "@/lib/courses/paths";
import { getCourse } from "@/lib/courses/registry";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { CheckpointReport } from "@/convex/integrated";
import { CheckpointHistory, IndependentWork } from "./CheckpointHistory";
import {
  TeacherRosterFilter,
  rosterFilter,
  rosterHref,
  type RosterFilter,
} from "@/components/teacher/TeacherRosterFilter";

const labels = {
  none: "No checkpoint result",
  open: "Needs review",
  first: "Correct on first try",
  recovered: "Correct after review",
};

export default async function Checkpoints({
  params,
  searchParams,
}: {
  params: CourseParams;
  searchParams: Promise<RosterFilter & { unit?: string; studentId?: string }>;
}) {
  const { courseKey } = await requireCourse("teacher", params, "/auth/login");
  if (courseKey !== "im1" && courseKey !== "im2") notFound();
  const search = await searchParams;
  const filter = rosterFilter(search);
  const count = courseKey === "im1" ? 14 : 13;
  const unit = Number(search.unit ?? 1);
  if (!Number.isInteger(unit) || unit < 1 || unit > count) notFound();
  const page = coursePath("teacher", courseKey, "checkpoints");
  const studentId = typeof search.studentId === "string" ? search.studentId.trim() : "";
  const moduleLink = (number: number, id?: string) =>
    rosterHref(
      page + "?unit=" + number + (id ? "&studentId=" + encodeURIComponent(id) : ""),
      filter,
    );
  const scope = await teacherRosterScope(filter.classId);
  const report = await readProgressReport<"rows", CheckpointReport>("rows", (reportStart) =>
    fetchInternalQuery(internal.integrated.teacherCheckpoints, {
      courseKey,
      ...scope,
      unitNumber: unit,
      ...(studentId && { studentId }),
      ...filter,
      reportStart,
    }).catch(() => null),
  );
  const selected = report?.rows.find((row) => row.studentId === studentId);
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Link
        className="inline-flex min-h-11 items-center underline"
        href={rosterHref(coursePath("teacher", courseKey, "lessons"), { classId: filter.classId })}
      >
        Lesson assignments
      </Link>
      <header className="space-y-2">
        <p>
          {getCourse(courseKey).title} · Module {unit}
        </p>
        <h1 className="font-display text-3xl font-bold">Checkpoint results</h1>
        <p>
          Each result shows one checkpoint. Guided steps do not count as correct checkpoint answers.
          Lesson standards describe the material. Standard mastery requires separate evidence.
          Select a linked standard to open the private teacher review. Independent work shows the
          number of correct answers on the first try and on the latest try.
        </p>
      </header>
      <nav className="flex flex-wrap gap-1" aria-label="Module">
        {Array.from({ length: count }, (_, i) => i + 1).map((number) => (
          <Link
            key={number}
            aria-current={unit === number ? "page" : undefined}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            href={moduleLink(number, studentId)}
            prefetch={false}
          >
            {number}
          </Link>
        ))}
      </nav>
      {studentId && (
        <Link className="inline-flex min-h-11 items-center underline" href={moduleLink(unit)}>
          Back to checkpoint results
        </Link>
      )}
      {!report ? (
        <p role="alert">Checkpoint results are unavailable. Refresh this page to try again.</p>
      ) : (
        <>
          <TeacherRosterFilter
            classes={report.classes}
            filter={filter}
            page={page}
            unit={String(unit)}
          />
          {studentId ? (
            selected?.history ? (
              <CheckpointHistory
                key={JSON.stringify([courseKey, unit, studentId])}
                course={courseKey}
                unit={unit}
                student={selected}
                lessons={report.lessons}
              />
            ) : (
              <p role="alert">Checkpoint history is unavailable for this selection.</p>
            )
          ) : !report.rows.length || !report.lessons.length ? (
            <p>
              {!report.lessons.length
                ? "No published checkpoints are available for this module."
                : filter.q || filter.classId
                  ? "No students match these filters."
                  : "No students are enrolled."}
            </p>
          ) : (
            <div
              role="region"
              aria-label="Checkpoint results"
              className="overflow-x-auto rounded-xl border"
              tabIndex={0}
            >
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 bg-card p-3">
                      Student
                    </th>
                    {report.lessons.map((lesson) => (
                      <th key={lesson.id} scope="col" className="min-w-52 p-3 align-top">
                        <span>
                          {unit}.{lesson.number} {lesson.title}
                        </span>
                        {lesson.standards.length > 0 && (
                          <p className="mt-2 font-normal">
                            Lesson standards ·{" "}
                            {lesson.standards.map((standard, i) => {
                              const href = standardReviewPath(courseKey, standard);
                              return (
                                <Fragment key={standard}>
                                  {i > 0 && ", "}
                                  {href ? (
                                    <Link
                                      prefetch={false}
                                      className="text-primary underline"
                                      href={href}
                                    >
                                      {standard}
                                    </Link>
                                  ) : (
                                    standard
                                  )}
                                </Fragment>
                              );
                            })}
                          </p>
                        )}
                        {lesson.practice && (
                          <p className="mt-2 font-normal">
                            Mathematical practice · {lesson.practice}
                          </p>
                        )}
                        {!lesson.standards.length && (
                          <p className="font-normal">No content standard linked.</p>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.rows.map((row) => (
                    <tr key={row.studentId} className="border-t">
                      <th
                        scope="row"
                        className="sticky left-0 max-w-40 bg-card p-3 [overflow-wrap:anywhere]"
                      >
                        <Link
                          className="inline-flex min-h-11 items-center text-primary underline"
                          href={moduleLink(unit, row.studentId)}
                          prefetch={false}
                        >
                          {row.displayName}
                        </Link>
                        <span className="block font-normal">{row.username}</span>
                      </th>
                      {row.results.map((value, i) => (
                        <td key={report.lessons[i].id} className="p-3">
                          {labels[value]}
                          <IndependentWork score={row.independent?.[i]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
