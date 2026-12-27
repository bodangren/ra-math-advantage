"use client";
import { useEffect, useRef, useState } from "react";
import type { FunctionReturnType } from "convex/server";
import type { internal } from "@/convex/_generated/api";

type Lesson = NonNullable<FunctionReturnType<typeof internal.student.getPublishedLesson>>;
type SavedPractice = NonNullable<Lesson["practice"]>;
type FollowUp =
  | { stage: "step"; prompt: string; source: string }
  | { stage: "retry"; prompt: string };

function followUp(saved?: SavedPractice): FollowUp | undefined {
  if (saved?.stage === "step")
    return { stage: "step", prompt: saved.prompt, source: saved.source ?? "" };
  if (saved?.stage === "retry") return { stage: "retry", prompt: saved.prompt };
}
function returnFeedback(explanation: string, correct?: boolean) {
  const result =
    correct === undefined
      ? ""
      : `Your answer to the follow-up problem was ${correct ? "correct" : "incorrect"}. `;
  return {
    message: `${result}${explanation} Your original checkpoint answer was incorrect. Try the checkpoint again.`,
  };
}
function savedFeedback(saved?: SavedPractice): {
  message: string;
  correct?: boolean;
  signIn?: boolean;
} {
  if (saved?.stage === "return") return returnFeedback(saved.feedback, saved.correct);
  return {
    message: saved?.feedback ?? "",
    correct: saved?.stage === "solved" ? true : saved?.correct,
  };
}

export function LessonPractice({
  slug,
  lessonUser,
  prompt,
  assignment,
  initial,
}: {
  slug: string;
  lessonUser: string;
  prompt: string;
  assignment?: string;
  initial?: SavedPractice;
}) {
  const [saved, setSaved] = useState(initial);
  const [question, setQuestion] = useState<FollowUp | undefined>(() => followUp(initial));
  const format = (question?.prompt ?? prompt).match(
    /Enter a (?:whole number or a )?decimal\.$/,
  )?.[0];
  const questionId = question ? "review-question" : "checkpoint-question";
  const [original, setOriginal] = useState(initial?.original ?? "");
  const [answer, setAnswer] = useState(
    initial?.stage === "return" ? initial.original : (initial?.correctionAnswer ?? ""),
  );
  const [feedback, setFeedback] = useState(() => savedFeedback(initial));
  const [usedHint, setUsedHint] = useState(false);
  const [pending, setPending] = useState(false);
  const [retrySave, setRetrySave] = useState(false);
  const locked = pending || retrySave;
  const [solved, setSolved] = useState(initial?.stage === "solved");
  const savedAnswer = question
    ? saved?.correctionAnswer
    : saved?.stage === "solved"
      ? ""
      : saved?.original;
  const unsaved = !!saved && !solved && (locked || (!!answer.trim() && answer !== savedAnswer));
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);
  const input = useRef<HTMLInputElement>(null);
  const restart = useRef<HTMLButtonElement>(null);
  const focusAfterChange = useRef(false);
  useEffect(() => {
    if (!focusAfterChange.current) return;
    focusAfterChange.current = false;
    if (solved) restart.current?.focus();
    else {
      input.current?.focus();
      input.current?.select();
    }
  }, [question, saved, solved]);
  function returnToCheckpoint(message: string, correct?: boolean) {
    setUsedHint(false);
    setQuestion(undefined);
    setAnswer(original);
    setFeedback(correct === undefined ? { message } : returnFeedback(message, correct));
    focusAfterChange.current = true;
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    const signal = AbortSignal.timeout(30_000);
    setPending(true);
    try {
      const response = await fetch("/api/lesson-practice", {
        method: "POST",
        signal,
        headers: { "content-type": "application/json", "x-lesson-user": lessonUser },
        body: JSON.stringify({
          slug,
          stage: question?.stage ?? "checkpoint",
          prompt: question?.prompt ?? prompt,
          answer,
          ...(saved
            ? { assignment, attemptNumber: saved.attemptNumber, position: saved.position }
            : { usedHint: usedHint || undefined }),
        }),
      });
      if (response.status === 401) {
        setFeedback({
          signIn: true,
          message: saved
            ? "Your answer was not saved. Keep this page open."
            : "Your answer was not checked. Keep this page open.",
        });
        return;
      }
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 400) setRetrySave(false);
        setFeedback({
          message:
            response.status === 409
              ? "Your work changed. Reload the lesson before you continue."
              : response.status === 400 && format
                ? format
                : (result.error ?? "Could not check your answer. Try again."),
        });
        return;
      }
      if (saved) {
        const next: SavedPractice = result.practice;
        if (!next) throw Error("Missing practice state");
        setRetrySave(false);
        setSaved(next);
        setOriginal(next.original);
        setQuestion(followUp(next));
        setFeedback(savedFeedback(next));
        focusAfterChange.current = true;
        if (next.stage === "solved") setSolved(true);
        else if (next.stage === "return") setAnswer(next.original);
        else if (next.stage !== question?.stage) setAnswer(next.correctionAnswer ?? "");
        return;
      }
      if (typeof result.correct !== "boolean") throw Error("Missing practice verdict");
      const message =
        !result.correct && usedHint ? "Worked step. " + result.feedback : result.feedback;
      setUsedHint(!!question && !result.correct && !usedHint);
      if (question?.stage === "retry" && (result.correct || usedHint)) {
        returnToCheckpoint(message, result.correct);
        return;
      }
      setFeedback({ message, correct: result.correct });
      if (result.next) {
        if (!question) setOriginal(answer);
        setQuestion(result.next);
        setAnswer("");
        focusAfterChange.current = true;
      } else if (!question && result.correct) {
        setSolved(true);
      }
    } catch {
      if (saved && signal.aborted) {
        // The server may have saved this answer. Replay the same attempt and position.
        setRetrySave(true);
        setFeedback({
          message: "We could not confirm the save. Select Check answer to retry the same answer.",
        });
      } else setFeedback({ message: "Could not check your answer. Try again." });
    } finally {
      setPending(false);
    }
  }
  return (
    <div
      id="checkpoint"
      className="scroll-mt-24 space-y-4 rounded-xl border border-border bg-background p-5"
    >
      <h3 className="font-display text-xl font-semibold">Checkpoint</h3>
      <p className="text-sm">
        {saved
          ? saved.className
            ? `Class practice · ${saved.className}. Your teacher can see your answers.`
            : "Personal practice. Only you can see your saved answers."
          : "This preview does not save your answers."}{" "}
        This practice does not change your grade or mastery.
      </p>
      <div role="status" className="space-y-2">
        {feedback.correct !== undefined && (
          <p className="font-semibold">{feedback.correct ? "Correct." : "Not correct."}</p>
        )}
        {feedback.message && <p>{feedback.message}</p>}
        {feedback.signIn && (
          <p>
            <a
              className="font-semibold underline"
              href="/auth/login"
              target="_blank"
              rel="noreferrer"
            >
              Sign in again
            </a>{" "}
            in a new tab. Use the same account. Return here and select Check answer.
          </p>
        )}
        {question && (
          <div className="space-y-2 border-l-2 border-primary pl-4">
            <h4 className="font-semibold">
              {question.stage === "step" ? "Check one step" : "Try the follow-up problem"}
            </h4>
            {question.stage === "step" && <p className="text-sm">{question.source}</p>}
            <p id="review-question">{question.prompt}</p>
          </div>
        )}
      </div>
      {!question && (
        <p id="checkpoint-question" className="leading-7">
          {solved && saved ? saved.prompt : prompt}
        </p>
      )}
      {solved && saved && (
        <>
          <dl>
            <dt>Your saved answer</dt>
            <dd className="[overflow-wrap:anywhere]">{saved.original}</dd>
          </dl>
          <button
            ref={restart}
            type="button"
            className="btn-secondary"
            onClick={() => {
              focusAfterChange.current = true;
              setFeedback({ message: "" });
              setAnswer("");
              setSolved(false);
            }}
          >
            Practice again
          </button>
        </>
      )}
      {!solved && (
        <form onSubmit={submit} className="space-y-3" aria-busy={pending}>
          <label className="block font-medium" htmlFor="practice-answer">
            {question?.stage === "step"
              ? "Answer for this step"
              : question
                ? "Answer for this problem"
                : "Your answer"}
          </label>
          {!format && (
            <p id="answer-format" className="text-sm">
              Enter a number or a fraction.
            </p>
          )}
          <input
            ref={input}
            id="practice-answer"
            required
            maxLength={128}
            autoComplete="off"
            readOnly={locked}
            aria-describedby={format ? questionId : questionId + " answer-format"}
            className="w-full max-w-sm rounded-md border border-foreground/50 bg-background px-3 py-2 text-base"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
          />
          <div className="flex flex-wrap gap-3">
            <button
              disabled={pending}
              className="rounded-md bg-primary px-4 py-3 font-semibold text-primary-foreground disabled:opacity-60"
            >
              {pending ? "Checking..." : "Check answer"}
            </button>
            {question && (
              <button
                type="button"
                disabled={locked}
                className="px-1 py-2 underline"
                onClick={() => {
                  if (
                    !unsaved ||
                    window.confirm("Return to the checkpoint and discard your unsaved answer?")
                  )
                    returnToCheckpoint("Try the checkpoint again.");
                }}
              >
                Return to checkpoint
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
