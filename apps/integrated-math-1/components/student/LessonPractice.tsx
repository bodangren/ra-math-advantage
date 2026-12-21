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
function savedFeedback(saved?: SavedPractice) {
  return saved?.stage === "return"
    ? saved.feedback + " Try the checkpoint again."
    : (saved?.feedback ?? "");
}

export function LessonPractice({
  slug,
  prompt,
  assignment,
  initial,
}: {
  slug: string;
  prompt: string;
  assignment?: string;
  initial?: SavedPractice;
}) {
  const [saved, setSaved] = useState(initial);
  const [question, setQuestion] = useState<FollowUp | undefined>(() => followUp(initial));
  const [original, setOriginal] = useState(initial?.original ?? "");
  const [answer, setAnswer] = useState(initial?.stage === "return" ? initial.original : "");
  const [feedback, setFeedback] = useState(() => savedFeedback(initial));
  const [usedHint, setUsedHint] = useState(false);
  const [pending, setPending] = useState(false);
  const [solved, setSolved] = useState(initial?.stage === "solved");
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
  function returnToCheckpoint(message: string) {
    setUsedHint(false);
    setQuestion(undefined);
    setAnswer(original);
    setFeedback(message);
    focusAfterChange.current = true;
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    try {
      const response = await fetch("/api/lesson-practice", {
        method: "POST",
        headers: { "content-type": "application/json" },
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
      const result = await response.json();
      if (!response.ok) {
        setFeedback(
          response.status === 409
            ? "Your work changed. Reload the lesson before you continue."
            : (result.error ?? "Could not check your answer. Try again."),
        );
        return;
      }
      if (saved) {
        const next: SavedPractice = result.practice;
        if (!next) throw Error("Missing practice state");
        setSaved(next);
        setOriginal(next.original);
        setQuestion(followUp(next));
        setFeedback(savedFeedback(next));
        focusAfterChange.current = true;
        if (next.stage === "solved") setSolved(true);
        else if (next.stage === "return") setAnswer(next.original);
        else if (next.stage !== question?.stage) setAnswer("");
        return;
      }
      const feedback =
        !result.correct && usedHint ? "Worked step. " + result.feedback : result.feedback;
      setUsedHint(!!question && !result.correct && !usedHint);
      if (question?.stage === "retry" && (result.correct || usedHint)) {
        returnToCheckpoint(feedback + " Try the checkpoint again.");
        return;
      }
      setFeedback(feedback);
      if (result.next) {
        if (!question) setOriginal(answer);
        setQuestion(result.next);
        setAnswer("");
        focusAfterChange.current = true;
      } else if (!question && result.correct) {
        setSolved(true);
      }
    } catch {
      setFeedback("Could not check your answer. Try again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="space-y-4 rounded-xl border border-border bg-background p-5">
      <h3 className="font-display text-xl font-semibold">Checkpoint</h3>
      <p className="text-sm">
        {saved
          ? saved.className
            ? `Class practice · ${saved.className}. Your teacher can see your answers.`
            : "Personal practice. Only you can see your saved answers."
          : "This preview does not save your answers."}{" "}
        This practice does not change your grade or mastery.
      </p>
      <p id="checkpoint-question" className="leading-7">
        {prompt}
      </p>
      <div role="status" className="space-y-2">
        {solved && <p className="font-semibold">Correct.</p>}
        {feedback && <p>{feedback}</p>}
        {question && (
          <div className="space-y-2 border-l-2 border-primary pl-4">
            <h4 className="font-semibold">
              {question.stage === "step" ? "Check one step" : "Try a new problem"}
            </h4>
            {question.stage === "step" && <p className="text-sm">{question.source}</p>}
            <p id="review-question">{question.prompt}</p>
          </div>
        )}
      </div>
      {solved && saved && (
        <button
          ref={restart}
          type="button"
          className="btn-secondary"
          onClick={() => {
            focusAfterChange.current = true;
            setFeedback("");
            setAnswer("");
            setSolved(false);
          }}
        >
          Practice again
        </button>
      )}
      {!solved && (
        <form onSubmit={submit} className="space-y-3" aria-busy={pending}>
          <label className="block font-medium" htmlFor="practice-answer">
            Your answer
          </label>
          <p id="answer-format" className="text-sm">
            Enter a number or a fraction.
          </p>
          <input
            ref={input}
            id="practice-answer"
            required
            maxLength={128}
            autoComplete="off"
            readOnly={pending}
            aria-describedby={
              (question ? "review-question" : "checkpoint-question") + " answer-format"
            }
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
                disabled={pending}
                className="px-1 py-2 underline"
                onClick={() => returnToCheckpoint("Try the checkpoint again.")}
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
