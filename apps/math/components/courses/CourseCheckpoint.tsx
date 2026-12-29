"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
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
  "min-h-11 rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60 aria-disabled:opacity-60";
async function save(
  lesson: Lesson,
  data: { phaseNumber: number } | { answer: string; ordinal: number; prompt: string },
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

const LessonPhases = createContext<{ finished: string[]; finish: (id: string) => void }>({
  finished: [],
  finish: () => {},
});

/** Shares the phases that the student completes on this page with the phase list. */
export function LessonArticle({ className, children }: { className: string; children: ReactNode }) {
  const [finished, setFinished] = useState<string[]>([]);
  const finish = (id: string) => setFinished((prior) => [...prior, id]);
  return (
    <LessonPhases.Provider value={{ finished, finish }}>
      <article className={className}>{children}</article>
    </LessonPhases.Provider>
  );
}

export function PhaseList({
  phases,
  showProgress,
}: {
  phases: { id: string; title: string; complete: boolean }[];
  showProgress: boolean;
}) {
  const { finished } = useContext(LessonPhases);
  const rows = phases.map((phase) => ({
    ...phase,
    done: phase.complete || finished.includes(phase.id),
  }));
  return (
    <nav aria-label="Lesson phases">
      {showProgress && (
        <p>
          {rows.filter((row) => row.done).length} of {rows.length} phase
          {rows.length === 1 ? "" : "s"} complete
        </p>
      )}
      <ol className="flex flex-wrap gap-x-5">
        {rows.map(({ id, title, done }) => (
          <li key={id}>
            <a className="inline-flex min-h-11 items-center text-primary underline" href={`#${id}`}>
              {title}
              {showProgress && done && " · Done"}
            </a>
          </li>
        ))}
      </ol>
    </nav>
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
  const id = `section-${phaseNumber}`;
  const { finished, finish } = useContext(LessonPhases);
  const done = complete || finished.includes(id);
  const pressed = useRef(false);
  const message = useRef<HTMLParagraphElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // The message replaces the button. Keep the keyboard position in this phase.
  useEffect(() => {
    if (done && pressed.current) message.current?.focus();
  }, [done]);
  async function markRead() {
    if (busy) return;
    pressed.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await save(lesson, { phaseNumber });
      if (result.complete) finish(id);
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
        <p ref={message} tabIndex={-1} className="font-semibold text-accent">
          Phase complete
        </p>
      ) : (
        <button
          type="button"
          className="min-h-11 rounded-md border border-primary px-4 text-primary aria-disabled:opacity-60"
          onClick={markRead}
          aria-disabled={busy}
        >
          {busy ? "Saving…" : "Mark phase complete"}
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
  next,
}: {
  lesson: Lesson;
  initial: CheckpointState;
  practice?: { href: string; checks: { prompt: string; title: string; href: string }[] };
  next?: { href: string; label: string };
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const { finish } = useContext(LessonPhases);
  const ready = useFormReady();
  const [state, setState] = useState(initial);
  // A hint changes the feedback, but the saved step keeps its original prompt.
  const earlier = practice?.checks.find((check) => check.prompt === state.prompt);
  // Saved feedback starts with this word only after a correct answer.
  const wrong =
    state.stage !== "solved" && !!state.lastAnswer && !state.feedback?.startsWith("Correct.");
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
      const result = await save(lesson, { ordinal: state.ordinal, answer, prompt: state.prompt });
      if (result.error) {
        setError(result.error);
        return;
      }
      setState(result.state);
      if (result.state.stage === "solved") finish("checkpoint");
      setAnswer("");
      // The answer form changes or closes. Continue from the new heading.
      heading.current?.focus();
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
        <h2
          id="checkpoint-title"
          ref={heading}
          tabIndex={-1}
          className="font-display text-2xl font-semibold"
        >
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
        {wrong && <p className="font-semibold">Not correct.</p>}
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
              aria-describedby="checkpoint-prompt checkpoint-format"
              className="mt-2 block min-h-11 w-full rounded-md border border-input bg-background px-3"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              disabled={!ready}
              readOnly={busy}
            />
          </label>
          <p id="checkpoint-format" className="text-sm text-muted-foreground">
            Enter the value without units. Use / for fractions.
          </p>
          <button className={button} disabled={!ready || !answer.trim()} aria-disabled={busy}>
            {busy ? "Saving…" : "Check answer"}
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {state.stage === "solved" && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {next && (
            <Link className={`${button} inline-flex items-center`} href={next.href}>
              Next lesson · {next.label}
            </Link>
          )}
          <Link
            className="inline-flex min-h-11 items-center text-primary underline"
            href={`/student/dashboard?course=${lesson.courseKey}`}
          >
            Back to dashboard
          </Link>
        </div>
      )}
      {state.stage === "step" && practice && (
        <a
          className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          href={earlier?.href ?? practice.href}
        >
          {earlier ? `Optional check · ${earlier.title}` : "Optional practice for this lesson"}
        </a>
      )}
      <p className="text-sm text-muted-foreground">
        The lesson saves each answer. Review questions do not change your saved answers.
      </p>
    </section>
  );
}
