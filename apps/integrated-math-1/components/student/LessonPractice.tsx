"use client";
import { useRef, useState } from "react";
type FollowUp =
  | { stage: "step"; prompt: string; source: string }
  | { stage: "retry"; prompt: string };

export function LessonPractice({ slug, prompt }: { slug: string; prompt: string }) {
  const [question, setQuestion] = useState<FollowUp>();
  const [original, setOriginal] = useState("");
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [usedHint, setUsedHint] = useState(false);
  const [pending, setPending] = useState(false);
  const [solved, setSolved] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  function returnToCheckpoint(message: string) {
    setUsedHint(false);
    setQuestion(undefined);
    setAnswer(original);
    setFeedback(message);
    input.current?.focus();
    input.current?.select();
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
          usedHint: usedHint || undefined,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setFeedback(result.error ?? "Could not check your answer. Try again.");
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
        input.current?.focus();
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
      <p className="text-sm">This practice does not save a score or change mastery.</p>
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
