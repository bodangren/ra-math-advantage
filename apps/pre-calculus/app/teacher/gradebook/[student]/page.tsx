import Link from "next/link";
import type { FunctionReturnType } from "convex/server";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { EvidenceRows } from "@math-platform/lesson-renderer/components";
import { ResponseGradeForm, SharedStepReview } from "@/components/course/TeacherCourse";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { writtenChecks } from "@/lib/written-checks";
import { teacherKey } from "./teacherKey";

function utcTime(value: number) {
  const date = new Date(value);
  if (value <= 0 || !Number.isSafeInteger(value) || !Number.isFinite(date.getTime())) return null;
  return date.toISOString();
}

function displayTime(iso: string) {
  return iso.slice(0, 19).replace("T", " ") + " UTC";
}

export default async function TeacherResponses({
  params,
  searchParams,
}: {
  params: Promise<{ student: string }>;
  searchParams: Promise<{ cursor?: string | string[]; practice?: string | string[] }>;
}) {
  const { student } = await params;
  const path = `/teacher/gradebook/${encodeURIComponent(student)}`;
  const claims = await requireTeacherSessionClaims(path);
  const { cursor, practice } = await searchParams;
  if (practice === "1") {
    const newest = path + "?practice=1";
    const pageCursor = typeof cursor === "string" ? cursor : null;
    const history: FunctionReturnType<typeof internal.course.getTeacherPractice> | null =
      await fetchInternalQuery(internal.course.getTeacherPractice, {
        teacherId: claims.sub,
        learnerId: student,
        paginationOpts: { cursor: pageCursor, numItems: 50 },
      }).catch(() => null);
    return (
      <main className="max-w-4xl mx-auto space-y-4 p-6">
        <Link href="/teacher/gradebook" className="underline">
          Gradebook
        </Link>
        <h1>AP Precalculus skill checks</h1>
        {!history ? (
          <p role="alert">
            Could not open these skill checks. Return to the gradebook and select a student.
          </p>
        ) : (
          <>
            <p>
              {history.name} ({history.username})
            </p>
            <p>
              These practice scores give no mastery credit. This history can include several
              classes. Check the student and the dates. Times use Coordinated Universal Time (UTC).
            </p>
            {pageCursor && (
              <Link href={newest} className="block underline">
                Newest practice
              </Link>
            )}
            {history.invalid > 0 && (
              <p role="alert">
                Excluded attempts on this page · {history.invalid}. Check the original results
                before you use these rows.
              </p>
            )}
            {history.page.length === 0 ? (
              <p>No skill checks on this page.</p>
            ) : (
              <>
                <p>
                  Copy the rows from each relevant page. Open Student progress in the high school
                  report. Select Review AP Precalculus practice. Paste rows for one student only.
                  The export excludes step answers. Keep the rows private.
                </p>
                <EvidenceRows
                  key={`${student}:${pageCursor ?? ""}`}
                  label="AP Precalculus practice rows"
                  className="input-field block w-full select-all font-mono text-sm"
                  rows={5}
                  copy
                  value={history.page
                    .map((item) =>
                      [
                        "APPC",
                        "transfer.v1",
                        new Date(item.submittedAt).toISOString(),
                        item.row,
                        item.attempt,
                        item.score,
                        item.maxScore,
                        item.missed.join(",") || "-",
                      ].join("\t"),
                    )
                    .join("\n")}
                />
                <ul className="space-y-3">
                  {history.page.map((item) => (
                    <li
                      className="rounded-panel border border-subtle p-3"
                      key={`${item.row}:${item.attempt}`}
                    >
                      <strong>{item.title}</strong>
                      <p>
                        Attempt {item.attempt} · {item.score}/{item.maxScore} ·{" "}
                        {displayTime(new Date(item.submittedAt).toISOString())}
                      </p>
                      <SharedStepReview steps={item.sharedSteps} />
                    </li>
                  ))}
                </ul>
              </>
            )}
            {!history.isDone && (
              <Link
                href={`${newest}&cursor=${encodeURIComponent(history.continueCursor)}`}
                className="block underline"
              >
                Older practice
              </Link>
            )}
          </>
        )}
      </main>
    );
  }
  const result: FunctionReturnType<typeof internal.course.getTeacherResponses> | null =
    await fetchInternalQuery(internal.course.getTeacherResponses, {
      teacherId: claims.sub,
      learnerId: student,
      paginationOpts: { cursor: typeof cursor === "string" ? cursor : null, numItems: 10 },
    }).catch(() => null);
  return (
    <main className="max-w-4xl mx-auto p-6">
      <Link href="/teacher/gradebook" className="underline">
        Gradebook
      </Link>
      <h1>Written responses</h1>
      {!result ? (
        <p role="alert">
          Could not open these responses. Return to the gradebook and select a student.
        </p>
      ) : (
        <>
          <p>
            {result.name} ({result.username})
          </p>
          {cursor && (
            <Link href={path} className="underline">
              Newest responses
            </Link>
          )}
          {result.page.length === 0 && <p>No written responses on this page.</p>}
          {result.page.length > 0 && (
            <p className="my-4">
              Times use Coordinated Universal Time (UTC). A regrade replaces the previous score and
              grading time. Use a score only if both times are available and on or before the
              decision cutoff. Check independent work against the full standard before you record
              mastery.
            </p>
          )}
          {result.page.map((row) => {
            const key = teacherKey(row);
            const check =
              row.topic && row.canReviewWritten && key?.includes("### Prerequisite check")
                ? writtenChecks[row.topic]
                : undefined;
            const recommendation =
              check && row.writtenReview === check.title
                ? check.title
                : row.topic === "1.8" &&
                    row.phaseTitle === "Independent Practice" &&
                    row.canReviewRationalZeros
                  ? row.rationalReview
                  : undefined;
            const submitted = utcTime(row.createdAt);
            const graded =
              submitted && row.gradedAt !== undefined && row.gradedAt >= row.createdAt
                ? utcTime(row.gradedAt)
                : null;
            return (
              <article key={row._id} className="rounded-panel border border-subtle p-4 my-6">
                <h2>
                  {row.lessonTitle} — {row.phaseTitle}
                </h2>
                <p>{row.version === null ? "Version unavailable" : `Version ${row.version}`}</p>
                <p>
                  {submitted
                    ? `Submitted ${displayTime(submitted)}`
                    : "Submission time unavailable"}
                </p>
                <h3 className="mt-4">Original prompt</h3>
                {row.prompts.length === 0 && <p>No written prompt is available for this phase.</p>}
                {row.prompts.map((prompt, index) => (
                  <LessonMarkdownRenderer key={index} content={prompt} />
                ))}
                <h3 className="mt-4">Student response</h3>
                <p className="whitespace-pre-wrap break-words">{row.response}</p>
                {key && (
                  <details className="my-4 rounded-panel border border-subtle p-3">
                    <summary className="cursor-pointer font-semibold">Teacher key</summary>
                    <LessonMarkdownRenderer content={key} />
                  </details>
                )}
                <p>
                  {row.score === undefined
                    ? "Awaiting review"
                    : `Score ${row.score}/${row.maxScore}`}
                </p>
                {row.score !== undefined && (
                  <p>
                    {graded ? `Last graded ${displayTime(graded)}` : "Grading time unavailable"}
                  </p>
                )}
                {key &&
                  submitted &&
                  graded &&
                  row.score !== undefined &&
                  row.maxScore !== undefined &&
                  Number.isFinite(row.score) &&
                  Number.isFinite(row.maxScore) &&
                  row.maxScore > 0 &&
                  row.score >= 0 &&
                  row.score <= row.maxScore && (
                    <details className="my-4 space-y-2 rounded-panel border border-subtle p-3">
                      <summary className="cursor-pointer font-semibold">
                        Review this grade in the high school report
                      </summary>
                      <p>
                        Copy this row. Open Student progress. Select Review AP Precalculus grades.
                        Paste rows for one student only. Keep the rows private. Replace the row
                        after a regrade or a new submission. The row includes the saved
                        recommendation when available.
                      </p>
                      <EvidenceRows
                        key={`${student}:${row._id}`}
                        label="AP Precalculus grade row"
                        className="input-field block w-full select-all font-mono text-sm"
                        rows={3}
                        value={[
                          "APPC",
                          row.topic,
                          row.version,
                          row.phaseTitle,
                          submitted,
                          graded,
                          row.score,
                          row.maxScore,
                          ...(recommendation && row.score < row.maxScore ? [recommendation] : []),
                        ].join("\t")}
                      />
                    </details>
                  )}
                <ResponseGradeForm
                  response={row}
                  practice={
                    check && row.topic
                      ? { topic: row.topic, target: check.target, title: check.title }
                      : undefined
                  }
                />
              </article>
            );
          })}
          {!result.isDone && (
            <Link
              href={`${path}?cursor=${encodeURIComponent(result.continueCursor)}`}
              className="underline"
            >
              Older responses
            </Link>
          )}
        </>
      )}
    </main>
  );
}
