import {
  PaperReview,
  PaperReviewPage,
  paperColumns,
} from "@math-platform/lesson-renderer/components";
import { formatSchoolTime } from "@math-platform/app-shell/components";
import { PracticeExport } from "./PracticeExport";
import Link from "next/link";
import type { FunctionReturnType } from "convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { lessonPractice } from "@/lib/lesson-practice";

type Answers = NonNullable<FunctionReturnType<typeof internal.student.getClassAnswers>>;
type Part = Answers["submissions"][number]["parts"][number];

function result(part: Part) {
  if (part.stage === "checkpoint") return part.correct ? "Correct." : "Incorrect.";
  if (part.correct)
    return part.usedHint
      ? "Correct after a hint."
      : "Correct. No hint for this question on this attempt.";
  return part.worked
    ? "Incorrect after a hint. The app showed the solution."
    : "Incorrect. The app gave a hint.";
}

function stageResult(parts: Part[], stage: "step" | "retry") {
  const last = parts.findLast((part) => part.stage === stage);
  if (!last) return "none";
  if (last.correct) return last.usedHint ? "assisted" : "correct";
  return last.worked ? "solution" : "hint";
}

export async function ClassAnswers({
  assignment,
  teacherId,
  cursor,
}: {
  assignment: string;
  teacherId: Id<"profiles">;
  cursor?: string;
}) {
  const page: Answers | null = await fetchInternalQuery(internal.student.getClassAnswers, {
    teacherId,
    assignment,
    cursor,
  });
  const lesson = page && lessonPractice(page.slug, { version: 1, title: page.title });
  if (!page || !lesson) return <p id="answers">These answers are unavailable.</p>;

  const { checkpoint, review } = lesson;
  const emptyLastPage = !!cursor && !page.nextCursor && !page.submissions.length;
  const target = new URLSearchParams({ classId: page.classId, assignment });
  if (page.nextCursor) target.set("cursor", page.nextCursor);
  const attempts = page.submissions.map(
    ({ student, username, attemptNumber, submittedAt, parts, paper }) => {
      const timestamp = new Date(submittedAt).toISOString();
      const specific = parts[0]?.specific;
      const followUps = parts.slice(1);
      const dates =
        followUps.length && followUps.every((part) => part.answeredAt)
          ? ["step", "retry"].map(
              (stage) =>
                followUps
                  .filter((part) => part.stage === stage)
                  .map((part) => part.answeredAt)
                  .join(",") || "-",
            )
          : [];
      const name = student === username ? `@${username}` : `${student} (@${username})`;
      return {
        label:
          `${name} · Attempt ${attemptNumber} · ${formatSchoolTime(submittedAt)}` +
          (parts.some((part) => part.earlierPrompt) ? " · Earlier check of value only" : ""),
        dated: dates.length > 0,
        value: [
          "IM1",
          timestamp,
          page.slug,
          attemptNumber,
          parts[0].correct ? "correct" : specific ? "specific" : "general",
          stageResult(parts, "step"),
          stageResult(parts, "retry"),
          ...dates,
          ...paperColumns(paper),
        ].join("\t"),
      };
    },
  );
  const content = (
    <section
      id="answers"
      aria-labelledby="answers-heading"
      className="mx-auto mt-8 max-w-3xl space-y-4 text-left [overflow-wrap:anywhere]"
    >
      <h2 id="answers-heading" className="font-display text-2xl font-semibold">
        {page.className} · Saved answers
      </h2>
      <Link
        href={`/curriculum/${page.slug}#practice`}
        className="inline-block font-semibold underline"
      >
        {page.title}
      </Link>
      <div className="space-y-2 rounded-panel border p-5">
        <h3 className="font-display text-xl font-semibold">Checkpoint</h3>
        <p>{checkpoint.prompt}</p>
        <p>This practice earns no grade and does not establish mastery of a standard.</p>
        <Link
          href={`/teacher/assessments?checkpoint=${page.slug}`}
          className="btn-secondary inline-block max-w-full"
        >
          Check independent work
        </Link>
        <p>
          Questions can repeat. The student may have seen a hint or solution on an earlier attempt.
          On another day, ask the student to solve a different problem on paper without help.
        </p>
        {page.standards.length > 0 && (
          <ul className="flex flex-wrap gap-2 text-sm">
            {page.standards.map(({ code, isPrimary }) => (
              <li key={code} className="rounded-panel bg-surface px-3 py-1">
                {isPrimary ? "Main standard" : "Supporting standard"} · {code}
              </li>
            ))}
          </ul>
        )}
        <h3 className="pt-2 font-semibold">General check after an error</h3>
        <p>{review.teacher}</p>
        <p>{review.source}</p>
        <p className="font-medium">{review.title}</p>
      </div>
      {!page.submissions.length && (
        <p>{emptyLastPage ? "No more saved answers." : "No saved answers on this page."}</p>
      )}
      {page.submissions.map(
        ({ student, username, attemptNumber, submittedAt, parts, submissionId, paper }, i) => {
          const timestamp = new Date(submittedAt).toISOString();
          const specific = parts[0]?.specific;
          return (
            <article key={`${submittedAt}-${i}`} className="space-y-3 rounded-panel border p-5">
              <h3 className="font-display text-xl font-semibold">
                {student === username ? `@${username}` : `${student} (@${username})`} · Attempt{" "}
                {attemptNumber}
              </h3>
              <time className="text-sm text-secondary-text" dateTime={timestamp}>
                {formatSchoolTime(submittedAt)}
              </time>
              {parts.map((part, index) => (
                <div key={index} className="space-y-1">
                  {(parts[index - 1]?.stage !== part.stage ||
                    parts[index - 1]?.earlierPrompt !== part.earlierPrompt) && (
                    <>
                      <h4 className="font-semibold">
                        {part.stage === "checkpoint"
                          ? "Checkpoint"
                          : part.stage === "step"
                            ? "Earlier step"
                            : "Follow-up problem"}
                      </h4>
                      {part.stage === "step" && !part.earlierPrompt && (
                        <p>{specific ? review.specific.prompt : review.step.prompt}</p>
                      )}
                      {part.stage === "retry" && !part.earlierPrompt && (
                        <p>{review.retry.prompt}</p>
                      )}
                      {part.earlierPrompt && (
                        <>
                          <p>{part.earlierPrompt}</p>
                          <p>
                            {page.slug === "module-13-lesson-3"
                              ? "A half turn and a reflection across y = −3 also give −8. Ask the student to show the counterclockwise quarter turn."
                              : page.slug === "module-8-lesson-5"
                                ? "Both 3 and −3 give the same fourth power. Check the sign of the common ratio separately."
                                : page.slug === "module-6-lesson-3" ||
                                    page.slug === "module-7-lesson-5" ||
                                    page.slug === "module-9-lesson-2"
                                  ? "In the earlier question, reversing both endpoint types gives the same count. Check which values the student included."
                                  : "The earlier question checked only the numerical value. Check the answer format separately."}
                          </p>
                        </>
                      )}
                    </>
                  )}
                  <p>
                    Student answer{" "}
                    <span className="font-mono-num font-semibold">{part.answer}</span>
                  </p>
                  <p>{result(part)}</p>
                  {part.answeredAt && (
                    <time className="text-sm text-secondary-text" dateTime={part.answeredAt}>
                      {formatSchoolTime(part.answeredAt)}
                    </time>
                  )}
                  {part.specific && (
                    <>
                      <p>{review.specific.teacher}</p>
                      <p className="font-medium">{review.specific.title}</p>
                      {"source" in review.specific && <p>{review.specific.source}</p>}
                    </>
                  )}
                </div>
              ))}
              {submissionId && (
                <PaperReview
                  key={submissionId}
                  classId={page.classId}
                  submissionId={submissionId}
                  paper={paper}
                />
              )}
            </article>
          );
        },
      )}
      {(page.nextCursor || emptyLastPage) && (
        <Link
          className="btn-secondary"
          href={`/teacher/dashboard?${target}#answers`}
          prefetch={false}
        >
          {emptyLastPage ? "Show latest attempts" : "Check for earlier attempts"}
        </Link>
      )}
      {attempts.length > 0 && (
        <PracticeExport
          key={JSON.stringify([page.classId, assignment, cursor, attempts])}
          attempts={attempts}
        />
      )}
    </section>
  );
  return (
    <PaperReviewPage key={JSON.stringify([page.classId, assignment, cursor])}>
      {content}
    </PaperReviewPage>
  );
}
