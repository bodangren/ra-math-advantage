import {
  formatSchoolTime,
  InstructionTime,
  StudentPasswordReset,
} from "@math-platform/app-shell/components";
import {
  EvidenceRows,
  PaperReview,
  PaperReviewPage,
  paperColumns,
} from "@math-platform/lesson-renderer/components";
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
  correct: "Correct before a hint on this attempt.",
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

function reviewCheck(lessonSlug: string, prompt: string) {
  if (!Object.hasOwn(reviews, lessonSlug)) return;
  const guide = reviews[lessonSlug as keyof typeof reviews];
  const retry = guide.retry.prompt;
  if (prompt === guide.step.prompt) return { kind: "general", step: guide, retry };
  if (
    prompt === guide.specific.prompt ||
    ("earlierPrompt" in guide.specific && prompt === guide.specific.earlierPrompt)
  )
    return { kind: "specific", step: guide.specific, retry };
  if ("product" in guide && prompt === guide.product.prompt)
    return { kind: "product", step: guide.product, retry };
  if ("outer" in guide && prompt === guide.outer.prompt)
    return { kind: "outer", step: guide.outer, retry };
  if ("root" in guide && prompt === guide.root.prompt)
    return { kind: "root", step: guide.root, retry };
  if ("equation" in guide && prompt === guide.equation.prompt)
    return { kind: "equation", step: guide.equation, retry };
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
    const review = checkpoint?.check && reviewCheck(checkpoint.lessonSlug, checkpoint.check.prompt);
    const checkTitle =
      review &&
      ("skillId" in review.step ? review.step.skillId : undefined) === checkpoint?.check?.skillId
        ? review.step.title
        : undefined;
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
    return {
      ...row,
      checkpoint,
      review,
      checkTitle,
      time: reportTime(row.submittedAt),
      practiceTimes,
    };
  });
  const latest = new Map<
    string,
    { id: string; time: string; attemptNumber: number; score: number }
  >();
  const reviewable = new Set<string>();
  const rows = submissions.flatMap(
    ({
      id,
      checkpoint,
      review,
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
        latest.set(lessonSlug, { id, time, attemptNumber, score });
      const cells = ["IM2", time, lessonSlug, attemptNumber, score];
      if (score === 0 && checkpoint.check && review) {
        // A student can have a saved general question from before specific checks existed.
        const { prompt } = checkpoint.check;
        const [step, retry] = checkpoint.practice ?? [];
        if ((!step || step.prompt === prompt) && (!retry || retry.prompt === review.retry)) {
          cells.push(
            review.kind,
            step ? reportOutcome[step.outcome] : "none",
            retry ? reportOutcome[retry.outcome] : "none",
          );
          // A partial timeline cannot show which help was available at the report cutoff.
          if (practiceTimes?.length && practiceTimes.every((times) => times.every(Boolean))) {
            cells.push(practiceTimes[0].join(","), practiceTimes[1]?.join(",") ?? "-");
          }
        }
      }
      reviewable.add(id);
      cells.push(...paperColumns(checkpoint.paper));
      return [cells.join("\t")];
    },
  );
  function helpHeading(row: (typeof submissions)[number]) {
    if (!row.checkpoint || !reviewable.has(row.id)) return "Saved checkpoint help";
    const { lessonSlug, attemptNumber } = row.checkpoint;
    const later = latest.get(lessonSlug);
    const title = `Help for attempt ${attemptNumber}`;
    return later?.score === 1 && later.attemptNumber > attemptNumber
      ? title + ` · Correct on attempt ${later.attemptNumber}`
      : title;
  }
  const content = (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link className="[overflow-wrap:anywhere]" href={`/teacher/classes/${classId}`}>
        Class · {evidence.className}
      </Link>
      <h1 className="text-3xl font-display my-6 [overflow-wrap:anywhere]">
        Saved answers for {evidence.name}
      </h1>
      {evidence.signInUnavailable ? (
        <p className="my-2">Sign-in unavailable. The student is still enrolled.</p>
      ) : (
        <StudentPasswordReset studentId={id} username={evidence.username} classId={classId} />
      )}
      {query.cursor && (
        <Link
          className="inline-block py-2 underline"
          href={`/teacher/students/${id}?classId=${encodeURIComponent(classId)}`}
        >
          Newest answers
        </Link>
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
              {s.ungraded ? (
                <p>Ungraded answer</p>
              ) : (
                <p>
                  Score: {s.score} / {s.maxScore}
                </p>
              )}
              <p>{s.feedback}</p>
              {s.unverifiedCheckpoint && (
                <p>
                  Check this saved score against the original question before you use it. The app
                  could not verify the record.
                </p>
              )}
              {s.checkpoint && reviewable.has(s.id) && (
                <p>Checkpoint attempt {s.checkpoint.attemptNumber}</p>
              )}
              {s.checkpoint && s.checkpoint.standards.length > 0 && (
                <>
                  <h3 className="mt-3 font-medium">Common Core lesson codes</h3>
                  <LessonStandards standards={s.checkpoint.standards} />
                  <p>A checkpoint score does not establish mastery of a lesson standard.</p>
                </>
              )}
              {s.checkpoint?.guidance && !s.unverifiedCheckpoint && s.score === 0 && (
                <>
                  <h3 className="mt-3 font-medium">{helpHeading(s)}</h3>
                  {s.checkTitle && <p className="font-medium">{s.checkTitle}</p>}
                  <p>{s.checkpoint.guidance}</p>
                  {s.checkpoint.check && (
                    <>
                      <p className="mt-2 font-medium">{s.checkpoint.check.source}</p>
                      {s.checkpoint.practice?.length ? (
                        <>
                          <h3 className="mt-3 font-medium">Ungraded practice</h3>
                          <p>
                            This practice does not change the checkpoint score or establish mastery.
                            The same questions can appear again.
                          </p>
                          {s.checkpoint.practice.map(({ prompt, answers, outcome }, i) => (
                            <div key={prompt} className="my-3">
                              <h4 className="font-medium">
                                {i === 0 ? "Earlier step" : "Follow-up problem"}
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
                                      <time dateTime={time}>{formatSchoolTime(time)}</time>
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
                  <p>
                    On another day, ask the student to solve the problem without help. Use a
                    different problem if the student has seen this one.
                  </p>
                </div>
              )}
              {s.checkpoint && reviewable.has(s.id) && (
                <PaperReview
                  key={s.id}
                  submissionId={s.id}
                  classId={classId}
                  paper={s.checkpoint.paper}
                />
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
                <InstructionTime submittedAt={s.submittedAt} />
              ) : (
                <p>Submission date unavailable.</p>
              )}
              {s.canRecordExposure && (
                <PerpendicularBisectorExposureForm
                  key={JSON.stringify([classId, id, s.id])}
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
      {rows.length > 0 && (
        <details className="card-surface space-y-2 p-5">
          <summary className="cursor-pointer font-medium">Export</summary>
          <p>
            Under Student progress by strand, paste these rows for one student in one class into
            Review IM2 checkpoints.
          </p>
          <EvidenceRows
            label="IM2 checkpoint rows"
            className="input-field block w-full select-all font-mono text-sm"
            rows={Math.min(rows.length, 5)}
            value={rows.join("\n")}
            copy
          />
        </details>
      )}
    </div>
  );
  return (
    <PaperReviewPage key={JSON.stringify([id, classId, query.cursor])}>{content}</PaperReviewPage>
  );
}
