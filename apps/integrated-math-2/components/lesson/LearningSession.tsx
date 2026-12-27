"use client";
import { LessonStandards } from "./LessonStandards";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { CircleCheck, CircleX, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { MarkdownRenderer } from "@math-platform/lesson-renderer";
import type { FunctionReturnType } from "convex/server";
import type { internal } from "@/convex/_generated/api";
import { requiresFraction, readFraction } from "@/lib/practice/question";
import { numericAnswer } from "@math-platform/practice-core";
type Lesson = NonNullable<FunctionReturnType<typeof internal.learning.getLesson>>;
type Section = Lesson["phases"][number]["sections"][number];
class SignInRequired extends Error {}
async function save(userId: string, body: unknown) {
  const response = await fetch("/api/learning", {
    method: "POST",
    headers: { "content-type": "application/json", "x-lesson-user": userId },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 401) throw new SignInRequired();
  const data = await response.json();
  if (!response.ok) throw Error(data.error ?? "Could not save your work.");
  return data;
}
function saveError(error: unknown, action: string, fallback: string) {
  // A timeout during the response body can surface as AbortError.
  if (
    error instanceof DOMException &&
    (error.name === "TimeoutError" || error.name === "AbortError")
  )
    return `We could not confirm the save in 30 seconds. Select ${action} again.`;
  if (!(error instanceof SignInRequired)) return error instanceof Error ? error.message : fallback;
  return (
    <>
      Keep this tab open.{" "}
      <a className="underline" href="/auth/login" target="_blank" rel="noreferrer">
        Sign in with the same account
      </a>{" "}
      in a new tab. Then return here and select {action} again.
    </>
  );
}
type Review = NonNullable<Extract<Section, { kind: "question" }>["review"]>;
function confirmedReview(next: Review | null, previous?: Review) {
  if (
    !next ||
    typeof next.submissionId !== "string" ||
    !next.submissionId ||
    typeof next.title !== "string" ||
    typeof next.source !== "string" ||
    typeof next.prompt !== "string" ||
    (next.hint !== undefined && typeof next.hint !== "string") ||
    (next.feedback !== undefined && typeof next.feedback !== "string") ||
    (next.correctionAnswer !== undefined && typeof next.correctionAnswer !== "string") ||
    !Number.isInteger(next.position) ||
    (previous &&
      (next.submissionId !== previous.submissionId || next.position <= previous.position))
  )
    return false;
  // A retry after a lost reply can return later work from another tab.
  if (next.stage === "return")
    return next.position >= 2 && next.position <= 4 && next.prompt === "" && !!next.feedback;
  if (!next.prompt.trim()) return false;
  if (next.stage === "step") return next.position === 0 || (next.position === 1 && !!next.hint);
  return next.stage === "retry" && next.position >= 1 && next.position <= 3 && !!next.feedback;
}
const numericFormat =
  "Enter a number, such as 1.25 or 5/4. If the decimal repeats, enter an exact fraction.";
const fractionFormat = "Enter a fraction, such as 5/4.";
const fractionError =
  "Use integers above and below the fraction bar. The denominator cannot be zero.";
function useExitWarning(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);
}

function PracticeReview({
  review,
  draft,
  setDraft,
  pending,
  onCheck,
}: {
  review: Review;
  draft?: string;
  setDraft: (value: string | undefined) => void;
  pending: boolean;
  onCheck: (answer: string) => Promise<Review>;
}) {
  const saved = review.correctionAnswer ?? "";
  const answer = draft ?? saved;
  const [error, setError] = useState<React.ReactNode>("");
  const input = useRef<HTMLInputElement>(null);
  const formatId = useId();
  const focusAfterCheck = useRef(false);
  useExitWarning(draft !== undefined);
  useEffect(() => {
    if (!focusAfterCheck.current) return;
    focusAfterCheck.current = false;
    input.current?.focus();
    input.current?.select();
  }, [review, answer]);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    if (requiresFraction(review.prompt) && !readFraction(answer)) {
      setError(fractionError);
      return;
    }
    if (numericAnswer(answer) === undefined) {
      setError("Enter a number or a fraction with a nonzero denominator.");
      return;
    }
    setError("");
    try {
      const next = await onCheck(answer);
      if (next.stage === "return") return;
      focusAfterCheck.current = true;
    } catch (err) {
      setError(saveError(err, "Check practice answer", "Could not save your practice answer."));
    }
  }
  return (
    <details className="card-surface p-6" open>
      <summary>{review.title}</summary>
      <form className="mt-4 space-y-4" onSubmit={submit}>
        <p>This practice earns no credit. Your teacher can see your answers.</p>
        {review.stage === "step" && <p className="text-sm">{review.source}</p>}
        {review.feedback && <p role="status">{review.feedback}</p>}
        <p>{review.prompt}</p>
        <label className="block">
          {review.stage === "retry" ? "Answer for the follow-up problem" : "Answer for this step"}
          <input
            ref={input}
            aria-describedby={formatId}
            className="input-field w-full"
            value={answer}
            readOnly={pending}
            maxLength={128}
            required
            onChange={(event) =>
              setDraft(event.target.value === saved ? undefined : event.target.value)
            }
          />
        </label>
        <p className="text-sm" id={formatId}>
          {requiresFraction(review.prompt) ? fractionFormat : numericFormat}
        </p>
        <button disabled={pending} className="btn-secondary">
          Check practice answer
        </button>
        {error ? <p role="alert">{error}</p> : review.hint && <p role="status">{review.hint}</p>}
      </form>
    </details>
  );
}

type AnswerSave = "checkpoint" | "review" | undefined;
function Question({
  userId,
  question,
  assignmentId,
  phaseId,
  pending,
  setPending,
  onAnswerChange,
  onCorrect,
}: {
  userId: string;
  question: Extract<Section, { kind: "question" }>;
  assignmentId: Lesson["assignmentId"];
  phaseId: string;
  pending: AnswerSave | "complete";
  setPending: (save: AnswerSave) => void;
  onAnswerChange: (changed: boolean) => void;
  onCorrect: () => void;
}) {
  const { saved } = question;
  const [answer, setAnswer] = useState(saved?.response ?? "");
  const [message, setMessage] = useState<{ text: React.ReactNode; score?: 0 | 1 } | undefined>(
    () => {
      if (!saved) return;
      return saved.correct
        ? { score: 1, text: "Your answer is saved. Select Complete this phase." }
        : { score: 0, text: "Your answer is saved." };
    },
  );
  const lastSaved = useRef({ answer, message });
  const submission = useRef<{ answer: string; key: string } | null>(null);
  const hints = question.hint
    .split(/\r?\n\s*\r?\n/)
    .map((hint) => hint.trim())
    .filter(Boolean);
  const [hintCount, setHintCount] = useState(0);
  const [review, setReview] = useState(question.review);
  const [practiceDraft, setPracticeDraft] = useState<string>();
  const answerInput = useRef<HTMLInputElement>(null);
  function edit(value: string) {
    setAnswer(value);
    // A lost reply may have replaced the previous score on the server.
    const restored = !submission.current && value === lastSaved.current.answer;
    setMessage(restored ? lastSaved.current.message : undefined);
    onAnswerChange(!restored);
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    if (
      question.answerType === "numeric" &&
      requiresFraction(question.prompt) &&
      !readFraction(answer)
    ) {
      setMessage({ text: fractionError });
      return;
    }
    if (
      practiceDraft !== undefined &&
      !window.confirm(
        "Discard your unsaved practice answer if the checkpoint saves? Select Cancel to check the practice answer first.",
      )
    )
      return;
    setPending("checkpoint");
    try {
      // A lost reply can hide a saved answer. Only an exact retry can reuse its key.
      if (!submission.current || submission.current.answer !== answer)
        submission.current = { answer, key: crypto.randomUUID() };
      const result = await save(userId, {
        operation: "submit",
        assignmentId,
        phaseId,
        activityId: question.id,
        answer,
        submissionKey: submission.current.key,
      });
      if (!result || (result.feedback !== undefined && typeof result.feedback !== "string"))
        throw Error("Could not confirm your answer. Try again.");
      if (result.maxScore === 1 && (result.score === 0 || result.score === 1)) {
        const next = result.score === 0 ? result.review : undefined;
        if (next !== undefined && !confirmedReview(next))
          throw Error("Could not confirm your answer. Try again.");
        lastSaved.current = {
          answer,
          message:
            next?.stage === "return"
              ? undefined
              : {
                  score: result.score,
                  text: result.feedback?.replace(/^(?:Correct|Not correct)\.\s*/, "") ?? "",
                },
        };
        submission.current = null;
        onAnswerChange(false);
        if (result.score === 1) onCorrect();
        setPracticeDraft(undefined);
        setReview(next);
        setMessage(lastSaved.current.message);
      } else {
        setMessage({ text: result.feedback || "Could not confirm your answer. Try again." });
      }
    } catch (error) {
      setMessage({ text: saveError(error, "Check answer", "Could not save your answer.") });
    } finally {
      setPending(undefined);
    }
  }
  return (
    <>
      <form onSubmit={submit} className="card-surface p-6 space-y-4">
        <MarkdownRenderer content={question.prompt} />
        <label htmlFor={question.id}>Your answer</label>
        {question.answerType === "choice" ? (
          <select
            id={question.id}
            value={answer}
            onChange={(e) => edit(e.target.value)}
            required
            disabled={!!pending}
            className="input-field w-full"
          >
            <option value="">Select an answer</option>
            {question.choices.map((choice) => (
              <option key={choice.id} value={choice.id}>
                {choice.text}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={question.id}
            value={answer}
            onChange={(e) => edit(e.target.value)}
            required
            maxLength={128}
            disabled={pending === "checkpoint"}
            readOnly={pending === "review" || pending === "complete"}
            className="input-field w-full"
            ref={answerInput}
            aria-describedby={`${question.id}-format`}
          />
        )}
        {question.answerType === "numeric" && (
          <p id={`${question.id}-format`} className="text-sm">
            {requiresFraction(question.prompt) ? fractionFormat : numericFormat}
          </p>
        )}
        {hints.length > 0 && (
          <div aria-live="polite" className="space-y-2">
            {hints.slice(0, hintCount).map((hint, index) => (
              <p key={index}>{hint}</p>
            ))}
            {hintCount < hints.length && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setHintCount(hintCount + 1)}
              >
                {hintCount ? "Show next hint" : "Show hint"}
              </button>
            )}
          </div>
        )}
        <button disabled={!!pending} className="btn-primary">
          {pending === "checkpoint" ? "Saving..." : "Check answer"}
        </button>
        <p role="status" aria-atomic="true">
          {message?.score === 1 && (
            <strong className="text-emerald-800 dark:text-emerald-300">
              <CircleCheck aria-hidden="true" className="inline size-5 mr-1" />
              Correct.
            </strong>
          )}
          {message?.score === 0 && (
            <strong className="text-error dark:text-red-300">
              <CircleX aria-hidden="true" className="inline size-5 mr-1" />
              Not correct.
            </strong>
          )}
          {message?.score !== undefined && message.text && " "}
          {message?.text}
        </p>
        {review?.stage === "return" && (
          <p role="status">{review.feedback} Try the checkpoint again.</p>
        )}
      </form>
      {review && review.stage !== "return" && (
        <PracticeReview
          key={review.submissionId}
          review={review}
          draft={practiceDraft}
          setDraft={setPracticeDraft}
          pending={!!pending}
          onCheck={async (response) => {
            setPending("review");
            try {
              const next: Review = await save(userId, {
                operation: "review",
                assignmentId,
                phaseId,
                submissionId: review.submissionId,
                position: review.position,
                prompt: review.prompt,
                answer: response,
              });
              if (!confirmedReview(next, review))
                throw Error("Could not confirm your practice answer. Try again.");
              setPracticeDraft(undefined);
              setReview(
                next.stage === review.stage && next.correctionAnswer === undefined
                  ? { ...next, correctionAnswer: response }
                  : next,
              );
              if (next.stage === "return") {
                setMessage(undefined);
                answerInput.current?.focus();
                answerInput.current?.select();
              }
              return next;
            } finally {
              setPending(undefined);
            }
          }}
        />
      )}
    </>
  );
}
export function LearningSession({
  userId,
  lesson,
  nextLesson,
}: {
  userId: string;
  lesson: Lesson;
  nextLesson?: { title: string; href: string };
}) {
  const router = useRouter();
  const [message, setMessage] = useState<React.ReactNode>("");
  const [saving, setSaving] = useState<AnswerSave>();
  const [completing, setCompleting] = useState<string>();
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const current = lesson.phases.find((phase) => phase.unlocked && !phase.completed);
  const unsaved = current?.sections.some(
    (section) => section.kind === "question" && changed[section.id],
  );
  useExitWarning(!!unsaved || !!saving);
  // A successful completion locks this phase until refresh supplies the next one.
  const pending = current && completing === current.id ? "complete" : saving;
  const locked = lesson.phases.filter((phase) => !phase.unlocked);
  const completed = lesson.phases.filter((phase) => phase.completed).length;
  const focusCompletion = useRef(false);
  async function complete() {
    if (!current || pending || unsaved) return;
    setCompleting(current.id);
    setMessage("");
    try {
      const result = await save(userId, {
        operation: "complete",
        assignmentId: lesson.assignmentId,
        phaseId: current.id,
      });
      if (result?.success !== true) throw Error("Could not confirm completion. Try again.");
      focusCompletion.current = completed + 1 === lesson.phases.length;
      router.refresh();
    } catch (error) {
      setCompleting(undefined);
      setMessage(saveError(error, "Complete this phase", "Could not save progress."));
    }
  }
  return (
    <div className="space-y-8 [&_.katex-display]:overflow-x-auto">
      <p>
        {completed} of {lesson.phases.length} phases complete
      </p>
      {completed > 0 && completed === lesson.phases.length && (
        <div className="space-y-3 [overflow-wrap:anywhere]">
          <p
            role="status"
            tabIndex={-1}
            ref={(node) => {
              if (node && focusCompletion.current) {
                focusCompletion.current = false;
                node.focus();
              }
            }}
          >
            Lesson complete.
          </p>
          {nextLesson && (
            <Link className="block underline font-medium" href={nextLesson.href}>
              Next lesson: {nextLesson.title}
            </Link>
          )}
          <Link className="block underline" href="/student/dashboard">
            Back to My lessons
          </Link>
        </div>
      )}
      {lesson.phases
        .filter((phase) => phase.unlocked)
        .map((phase) => (
          <section key={phase.id} aria-label={phase.title}>
            {phase.completed ? (
              <details>
                <summary>
                  {phase.number}. {phase.title} — Complete
                </summary>
                {phase.sections.map((section, i) =>
                  section.kind === "text" ? (
                    <MarkdownRenderer key={i} content={section.markdown} />
                  ) : (
                    <div
                      key={section.id}
                      className="card-surface space-y-3 p-5 [overflow-wrap:anywhere]"
                    >
                      <MarkdownRenderer content={section.prompt} />
                      {section.saved ? (
                        <>
                          <dl>
                            <dt>Your saved answer</dt>
                            <dd>{section.saved.response}</dd>
                          </dl>
                          <p className="font-semibold">
                            {section.saved.correct ? "Correct." : "Not correct."}
                          </p>
                        </>
                      ) : (
                        <p>Practice complete.</p>
                      )}
                    </div>
                  ),
                )}
              </details>
            ) : phase.id === current?.id ? (
              <>
                <h2 className="text-2xl font-display mb-4">
                  {phase.number}. {phase.title}
                </h2>
                {phase.sections.map((section, i) =>
                  section.kind === "text" ? (
                    <MarkdownRenderer key={i} content={section.markdown} />
                  ) : (
                    <Question
                      key={section.id}
                      userId={userId}
                      question={section}
                      assignmentId={lesson.assignmentId}
                      phaseId={phase.id}
                      pending={pending}
                      setPending={setSaving}
                      onAnswerChange={(dirty) =>
                        setChanged((previous) =>
                          previous[section.id] === dirty
                            ? previous
                            : { ...previous, [section.id]: dirty },
                        )
                      }
                      onCorrect={() => setMessage("")}
                    />
                  ),
                )}
              </>
            ) : null}
          </section>
        ))}
      {unsaved && !pending && <p role="status">Select Check answer for each answer you changed.</p>}
      {current && (
        <button className="btn-primary" disabled={!!pending || unsaved} onClick={complete}>
          {pending === "complete" ? "Saving..." : "Complete this phase"}
        </button>
      )}
      <p role="alert">{message}</p>
      {locked.length > 0 && (
        <div className="space-y-2">
          <p>Complete the current phase to unlock the next phase.</p>
          <ul aria-label="Locked phases" className="space-y-1 text-sm">
            {locked.map((phase) => (
              <li key={phase.id} className="flex items-start gap-2">
                <Lock aria-hidden="true" className="mt-1 size-4 shrink-0" />
                {phase.number}. {phase.title}
              </li>
            ))}
          </ul>
        </div>
      )}
      {!!lesson.standards?.length && (
        <details>
          <summary className="cursor-pointer font-medium">Common Core lesson codes</summary>
          <LessonStandards standards={lesson.standards} />
        </details>
      )}
    </div>
  );
}
