import { formatSchoolTime } from "@math-platform/app-shell/components";
import Link from "next/link";
import type { FunctionReturnType } from "convex/server";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { EvidenceRows } from "@math-platform/lesson-renderer/components";
import { CurriculumReviewDownload } from "@/components/teacher/CurriculumReviewDownload";
import { ResponseGradeForm, SharedStepReview } from "@/components/precalc/course/TeacherCourse";
import { requireCourse } from "@/lib/courses/access";
import { notFound } from "next/navigation";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { freshStepCheck, stepHistoryTitle } from "@/lib/precalc/practice/transfer-question";
import { vertexHeight } from "@/lib/precalc/practice/conics-recovery";
import { rayPracticeNote } from "@/lib/precalc/practice/polar-recovery";
import { firstStepAdvice, recoveryChecks } from "@/lib/precalc/practice/transfer-recovery";
import { writtenChecks } from "@/lib/precalc/written-checks";
import { GradeExport } from "./GradeExport";
import { teacherKey } from "./teacherKey";

function utcTime(value: number) {
  const date = new Date(value);
  if (value <= 0 || !Number.isSafeInteger(value) || !Number.isFinite(date.getTime())) return null;
  return date.toISOString();
}

export default async function TeacherResponses({
  params,
  searchParams,
}: {
  params: Promise<{ course: string; student: string }>;
  searchParams: Promise<{
    cursor?: string | string[];
    practice?: string | string[];
    progress?: string | string[];
    response?: string | string[];
  }>;
}) {
  const { student } = await params;
  const path = `/teacher/precalc/review/gradebook/${encodeURIComponent(student)}`;
  const { claims, courseKey } = await requireCourse("teacher", params, path);
  if (courseKey !== "precalc") notFound();
  const { cursor, practice, response, progress } = await searchParams;
  if (progress !== undefined) {
    if (
      progress !== "1" ||
      cursor !== undefined ||
      practice !== undefined ||
      response !== undefined
    )
      notFound();
    const data: FunctionReturnType<typeof internal.precalc.course.getTeacherTopicProgress> | null =
      await fetchInternalQuery(internal.precalc.course.getTeacherTopicProgress, {
        teacherId: claims.sub,
        learnerId: student,
      }).catch(() => null);
    return (
      <main className="max-w-4xl mx-auto space-y-4 p-6">
        <Link href="/teacher/precalc/review/gradebook" className="underline">
          Gradebook
        </Link>
        <h1>AP Precalculus topic progress</h1>
        {!data ? (
          <p role="alert">
            Could not open topic progress. Return to the gradebook and select a student.
          </p>
        ) : (
          <>
            <h2>
              {data.name} ({data.username})
            </h2>
            <nav aria-label="Student records" className="flex flex-wrap gap-4 underline">
              <Link href={path}>Written responses</Link>
              <Link href={path + "?practice=1"}>Skill checks</Link>
              <Link
                href={"/teacher/precalc/students/" + encodeURIComponent(student) + "/competency"}
              >
                Scores by standard
              </Link>
            </nav>
            <p>
              Each status shows the latest reflection for the current lesson. It includes work from
              all AP Precalculus classes. A reflection does not show mastery.
            </p>
            {!data.topics.length && <p>No lessons are published.</p>}
            {[1, 2, 3, 4].map((unit) => {
              const topics = data.topics.filter((item) => item.topic.startsWith(unit + "."));
              if (!topics.length) return null;
              const review = topics.some((item) => item.beforeStart);
              const count = topics.filter((item) => item.reflection !== "Not started").length;
              return (
                <details key={unit} className="rounded-panel border p-4">
                  <summary className="cursor-pointer py-2 font-semibold">
                    Unit {unit}
                    {review && " · Review before the class start"} · Reflections received · {count}{" "}
                    of {topics.length}
                  </summary>
                  <ul>
                    {topics.map((item) => (
                      <li
                        key={item.topic}
                        className="flex flex-wrap justify-between gap-2 border-t py-2"
                      >
                        <span>
                          {item.topic} {item.title}
                        </span>
                        <strong>{item.reflection}</strong>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </>
        )}
      </main>
    );
  }
  if (practice === "1") {
    const newest = path + "?practice=1";
    const pageCursor = typeof cursor === "string" ? cursor : null;
    const history: FunctionReturnType<typeof internal.precalc.course.getTeacherPractice> | null =
      await fetchInternalQuery(internal.precalc.course.getTeacherPractice, {
        teacherId: claims.sub,
        learnerId: student,
        paginationOpts: { cursor: pageCursor, numItems: 50 },
      }).catch(() => null);
    const exportRows = history?.page.filter((item) => !item.exportBlocked) ?? [];
    return (
      <main className="max-w-4xl mx-auto space-y-4 p-6">
        <Link href="/teacher/precalc/review/gradebook" className="underline">
          Gradebook
        </Link>
        <Link href={path + "?progress=1"} className="ml-4 underline">
          Topic progress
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
              classes. Check the student and the dates.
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
                <ul className="space-y-3">
                  {history.page.map((item) => {
                    const historyTitle = stepHistoryTitle(item.row, item.attempt);
                    const advice = firstStepAdvice(item.row, item.missed, item.attempt);
                    return (
                      <li
                        className="rounded-panel border border-subtle p-3"
                        key={`${item.row}:${item.attempt}`}
                      >
                        <strong>{item.title}</strong>
                        <p>
                          Attempt {item.attempt} · {item.score}/{item.maxScore} ·{" "}
                          {formatSchoolTime(item.submittedAt)}
                        </p>
                        {item.exportBlocked && (
                          <p className="font-semibold">
                            The app could not verify the latest attempt. The export excludes this
                            skill. Remove earlier rows for skill {item.row} from the report.
                          </p>
                        )}
                        {advice && (
                          <p>
                            <strong>Review of attempt {item.attempt}</strong> · {advice}
                          </p>
                        )}
                        {historyTitle &&
                          recoveryChecks(item.row, item.missed, item.attempt).map((check) => (
                            <p key={check.title}>Missed on this attempt · {check.title}</p>
                          ))}
                        {!!item.stepProgress?.length && (
                          <div className="my-3 space-y-2 [overflow-wrap:anywhere]">
                            <h2 className="font-semibold">{historyTitle ?? "Step practice"}</h2>
                            {historyTitle && <p>Repeated questions do not change these counts.</p>}
                            <p>
                              Each full question counts once. A correct step counts toward the goal
                              only if the answers it uses are correct. Different questions can
                              repeat the same step and answer.
                              {!item.stepProgress.some(
                                (step) => step.title === vertexHeight.title,
                              ) && " The practice goal is 3 correct answers per step."}
                            </p>
                            {item.row === 925 &&
                              item.stepProgress.some((s) => s.partId === "ray") && (
                                <p>{rayPracticeNote}</p>
                              )}
                            {item.stepProgress.map((step) => (
                              <section key={step.title}>
                                <h3 className="font-medium">{step.title}</h3>
                                <p>{step.earlierLesson}</p>
                                {step.title === vertexHeight.title ? (
                                  <p>
                                    Missed on attempt {step.missedAt}. Later correct vertex heights
                                    · {step.correct}. Only questions 3, 7 and 11 check this step.
                                    Use a new parabola to check it again.
                                  </p>
                                ) : historyTitle ? (
                                  <p>
                                    Missed on attempt {step.missedAt}. Correct answers ·{" "}
                                    {step.correct} of 3
                                  </p>
                                ) : (
                                  <p>
                                    Last miss on attempt {step.missedAt}. Correct since then ·{" "}
                                    {step.correct} of 3
                                  </p>
                                )}
                                <p>
                                  {step.correct === 3
                                    ? (freshStepCheck(item.row, step.partId) ??
                                      "Check this step on separate work in a different context.")
                                    : "Ask the student to explain this step."}
                                </p>
                              </section>
                            ))}
                          </div>
                        )}
                        <SharedStepReview steps={item.sharedSteps} />
                      </li>
                    );
                  })}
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
            {exportRows.length > 0 && (
              <details
                key={`${student}:${pageCursor ?? ""}`}
                className="space-y-3 rounded-panel border border-subtle p-3"
              >
                <summary className="cursor-pointer font-semibold">Export</summary>
                <CurriculumReviewDownload section="Review AP Precalculus practice" />
                <EvidenceRows
                  label="AP Precalculus practice rows"
                  className="input-field block w-full select-all font-mono text-sm"
                  rows={5}
                  copy
                  value={exportRows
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
              </details>
            )}
          </>
        )}
      </main>
    );
  }
  const result: FunctionReturnType<typeof internal.precalc.course.getTeacherResponses> | null =
    await fetchInternalQuery(internal.precalc.course.getTeacherResponses, {
      teacherId: claims.sub,
      learnerId: student,
      ...(response !== undefined && { responseId: response }),
      paginationOpts: { cursor: typeof cursor === "string" ? cursor : null, numItems: 10 },
    }).catch(() => null);
  const grades: { id: string; label: string; value: string }[] = [];
  return (
    <main className="max-w-4xl mx-auto p-6">
      <Link href="/teacher/precalc/review/gradebook" className="underline">
        Gradebook
      </Link>
      <Link href="/teacher/precalc/review" className="ml-4 underline">
        Teacher dashboard
      </Link>
      <Link href={path + "?progress=1"} className="ml-4 underline">
        Topic progress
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
          {response !== undefined ? (
            <Link href={path} className="underline">
              All written responses
            </Link>
          ) : (
            cursor && (
              <Link href={path} className="underline">
                Newest responses
              </Link>
            )
          )}
          {result.page.length === 0 && <p>No written responses on this page.</p>}
          {result.page.length > 0 && (
            <p className="my-4">
              A regrade replaces the previous score and grading time. Use a score only if both times
              are available and on or before the decision cutoff. Check independent work against the
              full standard before you record mastery.
            </p>
          )}
          {result.page.map((row, index) => {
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
            if (
              key &&
              submitted &&
              graded &&
              row.score !== undefined &&
              row.maxScore !== undefined &&
              Number.isFinite(row.score) &&
              Number.isFinite(row.maxScore) &&
              row.maxScore > 0 &&
              row.score >= 0 &&
              row.score <= row.maxScore
            ) {
              grades.push({
                id: row._id,
                label: `${index + 1}. Topic ${row.topic} · ${row.phaseTitle} · ${formatSchoolTime(submitted)} · ${row.score}/${row.maxScore}`,
                value: [
                  "APPC",
                  row.topic,
                  row.version,
                  row.phaseTitle,
                  submitted,
                  graded,
                  row.score,
                  row.maxScore,
                  ...(recommendation && row.score < row.maxScore ? [recommendation] : []),
                ].join("\t"),
              });
            }
            return (
              <article key={row._id} className="rounded-panel border border-subtle p-4 my-6">
                <h2>
                  {row.lessonTitle} — {row.phaseTitle}
                </h2>
                <p>{row.version === null ? "Version unavailable" : `Version ${row.version}`}</p>
                <p>
                  {submitted
                    ? `Submitted ${formatSchoolTime(submitted)}`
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
                    {graded
                      ? `Last graded ${formatSchoolTime(graded)}`
                      : "Grading time unavailable"}
                  </p>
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
          <GradeExport
            key={`${student}:${cursor ?? ""}:${grades.map((grade) => grade.id).join(",")}`}
            grades={grades}
          />
        </>
      )}
    </main>
  );
}
