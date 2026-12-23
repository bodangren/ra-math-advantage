import { StudentPasswordReset } from "@math-platform/app-shell/components";
import { EvidenceRows } from "@math-platform/lesson-renderer/components";
import { LessonStandards } from "@/components/lesson/LessonStandards";
import questions from "@/curriculum/questions.json";
import reviews from "@/curriculum/checkpoint-review.json";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { PerpendicularBisectorExposureForm } from "@/components/teacher/PerpendicularBisectorExposureForm";

const practiceFeedback = {
  hint: "Incorrect. The app gave a hint.",
  correct: "Correct on the first attempt.",
  correct_after_hint: "Correct after a hint.",
  worked: "Both answers were incorrect. The app showed the solution.",
};

const reportOutcome = {
  hint: "hint",
  correct: "correct",
  correct_after_hint: "assisted",
  worked: "solution",
};

function reportTime(ms: number) {
  const date = new Date(ms);
  return Number.isSafeInteger(ms) && ms >= 0 && date.getUTCFullYear() <= 9999
    ? date.toISOString()
    : null;
}

export default async function StudentEvidence({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ classId?: string; cursor?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  if (!query.classId) notFound();
  const classId = query.classId;
  const claims = await requireTeacherSessionClaims("/teacher/dashboard");
  const evidence = await fetchInternalQuery(internal.teacher.getStudentEvidence, {
    teacherId: claims.sub as Id<"profiles">,
    classId: query.classId as Id<"classes">,
    studentId: id as Id<"profiles">,
    cursor: query.cursor,
  });
  const submissions = evidence.submissions.map((row) => {
    const checkpoint = row.earlierRevision === undefined ? row.checkpoint : undefined;
    let previous = row.submittedAt;
    const practiceTimes = checkpoint?.practice?.map(({ answers, answerTimes }) =>
      answers.map((_, i) => {
        const ms = answerTimes?.[i];
        if (answerTimes?.length !== answers.length || ms == null || ms < previous) return null;
        const time = reportTime(ms);
        if (time) previous = ms;
        return time;
      }),
    );
    return { ...row, checkpoint, time: reportTime(row.submittedAt), practiceTimes };
  });
  const latest = new Map<string, { id: string; time: string; attemptNumber: number }>();
  const rows = submissions.flatMap(
    ({
      id,
      checkpoint,
      earlierWork,
      unverifiedCheckpoint,
      score,
      maxScore,
      time,
      practiceTimes,
    }) => {
      if (
        !checkpoint ||
        earlierWork ||
        unverifiedCheckpoint ||
        !time ||
        maxScore !== 1 ||
        (score !== 0 && score !== 1)
      )
        return [];
      const { lessonSlug, attemptNumber } = checkpoint;
      if (
        typeof lessonSlug !== "string" ||
        !Object.hasOwn(questions, lessonSlug) ||
        !Number.isSafeInteger(attemptNumber) ||
        attemptNumber < 1
      )
        return [];
      const prior = latest.get(lessonSlug);
      if (
        !prior ||
        time > prior.time ||
        (time === prior.time && attemptNumber > prior.attemptNumber)
      )
        latest.set(lessonSlug, { id, time, attemptNumber });
      const cells = ["IM2", time, lessonSlug, attemptNumber, score];
      if (score === 0 && checkpoint.check) {
        // A student can have a saved general question from before specific checks existed.
        const guide = reviews[lessonSlug as keyof typeof reviews];
        const { prompt } = checkpoint.check;
        const kind =
          prompt === guide.step.prompt
            ? "general"
            : prompt === guide.specific.prompt
              ? "specific"
              : undefined;
        const [step, retry] = checkpoint.practice ?? [];
        if (
          kind &&
          (!step || step.prompt === prompt) &&
          (!retry || retry.prompt === guide.retry.prompt)
        ) {
          cells.push(
            kind,
            step ? reportOutcome[step.outcome] : "none",
            retry ? reportOutcome[retry.outcome] : "none",
          );
          // A partial timeline cannot show which help was available at the report cutoff.
          if (practiceTimes?.length && practiceTimes.every((times) => times.every(Boolean))) {
            cells.push(practiceTimes[0].join(","), practiceTimes[1]?.join(",") ?? "-");
          }
        }
      }
      return [cells.join("\t")];
    },
  );
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link className="[overflow-wrap:anywhere]" href={`/teacher/classes/${classId}`}>
        Class · {evidence.className}
      </Link>
      <h1 className="text-3xl font-display my-6 [overflow-wrap:anywhere]">
        Saved answers for {evidence.name}
      </h1>
      <StudentPasswordReset studentId={id} username={evidence.username} classId={classId} />
      {rows.length > 0 && (
        <section className="card-surface mb-6 space-y-2 p-5">
          <h2 className="text-xl">Copy IM2 checkpoints</h2>
          <p>
            Select and copy the rows on each relevant page for one student in one class. Use Older
            answers to find more pages. Dates use Coordinated Universal Time (UTC).
          </p>
          <p>
            The first date applies only to the checkpoint. The rows include practice dates if all
            answers have valid dates. Otherwise, practice can include later help. Optional practice
            does not change the grade.
          </p>
          <p>
            In the high school report, open Student progress by strand. Select Review IM2
            checkpoints. Paste the rows together. Common Core references describe the lesson. A
            checkpoint score does not show mastery of a standard.
          </p>
          <EvidenceRows
            key={JSON.stringify([id, classId, query.cursor])}
            label="IM2 checkpoint rows"
            className="input-field block w-full select-all font-mono text-sm"
            rows={Math.min(rows.length, 5)}
            value={rows.join("\n")}
          />
        </section>
      )}
      {submissions.length === 0 ? (
        <p>No saved answers on this page.</p>
      ) : (
        <ul className="space-y-6">
          {submissions.map((s) => (
            <li key={s.id} className="card-surface p-5">
              <h2 className="text-xl">{s.activity}</h2>
              {s.earlierRevision !== undefined && (
                <p>
                  Earlier lesson revision {s.earlierRevision}. This score belongs to the previous
                  work. It does not count toward the current revision or appear in copied rows.
                </p>
              )}
              {s.earlierWork && (
                <p>
                  The submission date is earlier than enrollment or assignment, or a date is
                  missing. Keep this result separate from the current class assignment.
                </p>
              )}
              {s.prompt && <p>{s.prompt}</p>}
              <p>Answer: {s.answer}</p>
              <p>
                Score: {s.score} / {s.maxScore}
              </p>
              <p>{s.feedback}</p>
              {s.unverifiedCheckpoint && (
                <p>
                  Check this saved score against the original question before you use it. The app
                  could not verify the record.
                </p>
              )}
              {s.checkpoint?.retry && <p>Repeated attempt on this checkpoint.</p>}
              {s.checkpoint && s.checkpoint.standards.length > 0 && (
                <>
                  <h3 className="mt-3 font-medium">Common Core lesson codes</h3>
                  <LessonStandards standards={s.checkpoint.standards} />
                  <p>A checkpoint score does not establish mastery of a lesson standard.</p>
                </>
              )}
              {s.checkpoint?.guidance && (
                <>
                  <h3 className="mt-3 font-medium">Possible skill to check</h3>
                  <p>{s.checkpoint.guidance}</p>
                  {s.checkpoint.check && (
                    <>
                      <p className="mt-2 font-medium">{s.checkpoint.check.source}</p>
                      {s.checkpoint.practice?.length ? (
                        <>
                          <h3 className="mt-3 font-medium">Ungraded practice</h3>
                          <p>
                            This practice does not change the checkpoint score or establish mastery.
                          </p>
                          {s.checkpoint.practice.map(({ prompt, answers, outcome }, i) => (
                            <div key={prompt} className="my-3">
                              <h4 className="font-medium">
                                {i === 0 ? "Earlier step" : "New problem"}
                              </h4>
                              <p>{prompt}</p>
                              {answers.map((answer, j) => {
                                const time = s.practiceTimes?.[i]?.[j];
                                return (
                                  <div className="break-all" key={j}>
                                    <p>
                                      {j === 0 ? "First" : "Second"} answer: {answer}
                                    </p>
                                    {time ? (
                                      <time dateTime={time}>{time}</time>
                                    ) : (
                                      <p>Answer date unavailable.</p>
                                    )}
                                  </div>
                                );
                              })}
                              <p>{practiceFeedback[outcome]}</p>
                            </div>
                          ))}
                        </>
                      ) : (
                        <p>{s.checkpoint.check.prompt}</p>
                      )}
                      <details>
                        <summary>Worked step</summary>
                        <p>{s.checkpoint.check.explanation}</p>
                        <p>
                          Check this step separately. One answer cannot establish mastery of a whole
                          skill.
                        </p>
                        {s.checkpoint.check.skillId && (
                          <>
                            <p>Open Skills in the high school report. Search for this skill ID.</p>
                            <code className="break-all select-all">
                              {s.checkpoint.check.skillId}
                            </code>
                          </>
                        )}
                      </details>
                    </>
                  )}
                </>
              )}
              {s.checkpoint && latest.get(s.checkpoint.lessonSlug)?.id === s.id && (
                <div className="mt-3 print:hidden">
                  <Link
                    className="inline-block py-2 font-medium underline"
                    href={`/teacher/assessments?checkpoint=${s.checkpoint.lessonSlug}`}
                  >
                    Check independent work
                  </Link>
                  <p>On another day, ask the student to solve a new problem without help.</p>
                </div>
              )}
              {s.independent && (
                <>
                  <p>
                    {s.independent.credited
                      ? "This answer earned independent credit."
                      : "No independent credit recorded for this answer."}
                  </p>
                  {s.independent.correction && <p>The student corrected an earlier answer.</p>}
                  {s.independent.usedHelp && <p>The student used help.</p>}
                </>
              )}
              {s.time ? (
                <time dateTime={s.time}>{s.time}</time>
              ) : (
                <p>Submission date unavailable.</p>
              )}
              {s.canRecordExposure && (
                <PerpendicularBisectorExposureForm
                  classId={classId}
                  studentId={id}
                  submissionId={s.id}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      {evidence.nextCursor && (
        <Link
          href={`/teacher/students/${id}?classId=${query.classId}&cursor=${encodeURIComponent(evidence.nextCursor)}`}
        >
          Older answers
        </Link>
      )}
    </div>
  );
}
