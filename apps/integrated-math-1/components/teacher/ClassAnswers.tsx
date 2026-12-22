import { EvidenceRows } from "@math-platform/lesson-renderer/components";
import Link from "next/link";
import type { FunctionReturnType } from "convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { lessonPractice } from "@/lib/lesson-practice";

type Answers = NonNullable<FunctionReturnType<typeof internal.student.getClassAnswers>>;
type Part = Answers["submissions"][number]["parts"][number];

function result(part: Part) {
  if (part.correct) return part.usedHint ? "Correct after a hint." : "Correct.";
  if (part.stage === "checkpoint") return "Incorrect.";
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
  const earlier =
    page.nextCursor &&
    new URLSearchParams({
      classId: page.classId,
      assignment,
      cursor: page.nextCursor,
    });
  return (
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
        <p>On another day, ask the student to solve a new problem without help.</p>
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
        {"skillId" in review && typeof review.skillId === "string" && (
          <details>
            <summary className="cursor-pointer font-semibold">
              Find this skill in the high school report
            </summary>
            <p>Open Skills. Search for this skill ID.</p>
            <code className="break-all select-all">{review.skillId}</code>
          </details>
        )}
      </div>
      {!page.submissions.length && <p>No saved answers on this page.</p>}
      {page.submissions.map(({ student, username, attemptNumber, submittedAt, parts }, i) => {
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
        return (
          <article key={`${submittedAt}-${i}`} className="space-y-3 rounded-panel border p-5">
            <h3 className="font-display text-xl font-semibold">
              {student === username ? `@${username}` : `${student} (@${username})`} · Attempt{" "}
              {attemptNumber}
            </h3>
            <time className="text-sm text-secondary-text" dateTime={timestamp}>
              {timestamp.slice(0, 16).replace("T", " ")} UTC
            </time>
            {parts.map((part, index) => (
              <div key={index} className="space-y-1">
                {parts[index - 1]?.stage !== part.stage && (
                  <>
                    <h4 className="font-semibold">
                      {part.stage === "checkpoint"
                        ? "Checkpoint"
                        : part.stage === "step"
                          ? "Earlier step"
                          : "New problem"}
                    </h4>
                    {part.stage === "step" && (
                      <p>{specific ? review.specific.prompt : review.step.prompt}</p>
                    )}
                    {part.stage === "retry" && <p>{review.retry.prompt}</p>}
                  </>
                )}
                <p>
                  Student answer <span className="font-mono-num font-semibold">{part.answer}</span>
                </p>
                <p>{result(part)}</p>
                {part.answeredAt && (
                  <time className="text-sm text-secondary-text" dateTime={part.answeredAt}>
                    {part.answeredAt.slice(0, 19).replace("T", " ")} UTC
                  </time>
                )}
                {part.specific && (
                  <>
                    <p>{review.specific.teacher}</p>
                    {"skillId" in review.specific && (
                      <details>
                        <summary className="cursor-pointer font-semibold">
                          Check one step from {review.specific.source}
                        </summary>
                        <p>
                          Open Skills in the high school report. Search for this skill ID. Check the
                          student&apos;s method before assigning earlier work.
                        </p>
                        <code className="break-all select-all">{review.specific.skillId}</code>
                      </details>
                    )}
                  </>
                )}
              </div>
            ))}
            <details className="space-y-2">
              <summary className="cursor-pointer font-semibold">
                Review this attempt in the high school report
              </summary>
              <p>
                Copy this row. Open Student progress. Select Review IM1 practice. Paste rows for one
                student in one class. Keep the rows private.
              </p>
              <p>
                {dates.length
                  ? "This row gives the date and time of each answer."
                  : "The date and time in this row apply to the first answer only."}{" "}
                This practice earns no grade.
              </p>
              <EvidenceRows
                key={JSON.stringify([
                  assignment,
                  page.classId,
                  cursor,
                  student,
                  username,
                  attemptNumber,
                ])}
                label="IM1 practice row"
                className="block w-full select-all rounded-panel border p-2 font-mono text-sm"
                rows={3}
                value={[
                  "IM1",
                  timestamp,
                  page.slug,
                  attemptNumber,
                  parts[0].correct ? "correct" : specific ? "specific" : "general",
                  stageResult(parts, "step"),
                  stageResult(parts, "retry"),
                  ...dates,
                ].join("\t")}
              />
            </details>
          </article>
        );
      })}
      {earlier && (
        <Link className="btn-secondary" href={`/teacher/dashboard?${earlier}#answers`}>
          Earlier attempts
        </Link>
      )}
    </section>
  );
}
