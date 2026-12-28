"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useFormReady } from "@/components/student/AnswerFields";
import type { IntegratedKey, Stage } from "@/lib/courses/checkpoints";

type Lesson = { courseKey: IntegratedKey; lessonSlug: string; profileId: string };
export type CheckpointState = {
  stage: Stage | "solved";
  ordinal: number;
  feedback: string;
  lastAnswer?: string;
  prompt: string;
  source?: string;
};
const button =
  "min-h-11 rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60";
async function save(
  lesson: Lesson,
  data: { phaseNumber: number } | { answer: string; ordinal: number },
) {
  const response = await fetch("/api/course-checkpoint", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-lesson-user": lesson.profileId },
    body: JSON.stringify({ courseKey: lesson.courseKey, lessonSlug: lesson.lessonSlug, ...data }),
  });
  const result = await response.json();
  if (!response.ok || !("phaseNumber" in data ? result.complete : result.state))
    return { error: result.error ?? "Could not save. Try again." };
  return result;
}
export function PrintPracticeSheet() {
  return (
    <button
      type="button"
      className="min-h-11 font-semibold text-primary underline"
      onClick={() => window.print()}
    >
      Print practice sheet
    </button>
  );
}

export function CompleteReading({
  lesson,
  phaseNumber,
  complete,
}: {
  lesson: Lesson;
  phaseNumber: number;
  complete: boolean;
}) {
  const [done, setDone] = useState(complete);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function markRead() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await save(lesson, { phaseNumber });
      if (result.complete) setDone(true);
      else setError(result.error);
    } catch {
      setError("Could not confirm the save. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mt-4" aria-live="polite">
      {done ? (
        <p className="font-semibold text-accent">Section complete</p>
      ) : (
        <button
          type="button"
          className="min-h-11 rounded-md border border-primary px-4 text-primary"
          onClick={markRead}
          disabled={busy}
        >
          {busy ? "Saving…" : "Mark section complete"}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function CourseCheckpoint({
  lesson,
  initial,
  practice,
}: {
  lesson: Lesson;
  initial: CheckpointState;
  practice?: { href: string; check?: { prompt: string; title: string; href: string } };
}) {
  const ready = useFormReady();
  const [state, setState] = useState(initial);
  // A hint changes the feedback, but the saved step keeps its original prompt.
  const earlier = practice?.check?.prompt === state.prompt ? practice.check : undefined;
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!answer) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [answer]);
  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || busy || !answer.trim()) return;
    setBusy(true);
    setError("");
    try {
      const result = await save(lesson, { ordinal: state.ordinal, answer });
      if (result.error) {
        setError(result.error);
        return;
      }
      setState(result.state);
      setAnswer("");
    } catch {
      setError("Could not confirm the save. Reload the lesson before you try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      id="checkpoint"
      className="my-8 space-y-4 rounded-xl border border-border bg-card p-5"
      aria-labelledby="checkpoint-title"
    >
      <div className="space-y-3" aria-live="polite">
        <h2 id="checkpoint-title" className="font-display text-2xl font-semibold">
          {
            {
              checkpoint: "Checkpoint",
              step: "Review one step",
              retry: "Try a new question",
              solved: "Checkpoint complete",
            }[state.stage]
          }
        </h2>
        {state.lastAnswer && <p className="break-words">Your answer: {state.lastAnswer}</p>}
        {state.feedback && <p>{state.feedback}</p>}
        {state.source && <p>{state.source}</p>}
        <p className="font-semibold" id="checkpoint-prompt">
          {state.prompt}
        </p>
      </div>
      {state.stage !== "solved" && (
        <form onSubmit={check} className="space-y-3">
          <label className="block">
            Your answer
            <input
              required
              autoComplete="off"
              maxLength={128}
              aria-describedby="checkpoint-prompt"
              className="mt-2 block min-h-11 w-full rounded-md border border-border bg-background px-3"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              disabled={!ready || busy}
            />
          </label>
          <button className={button} disabled={!ready || busy || !answer.trim()}>
            {busy ? "Saving…" : "Check answer"}
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {state.stage === "step" && practice && (
        <a
          className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          href={earlier?.href ?? practice.href}
        >
          {earlier ? `Optional check · ${earlier.title}` : "Optional practice for this lesson"}
        </a>
      )}
      <p className="text-sm text-muted-foreground">
        The lesson saves each answer. Review questions do not change the original score.
      </p>
    </section>
  );
}
