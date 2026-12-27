"use client";
import { useRef, useState } from "react";
import { AnswerFields, useFormReady } from "@/components/student/AnswerFields";
import type { Stage, publicFields } from "@/lib/practice/prerequisite-fields";

type Saved = { answers: string[]; correct: boolean[] };
export function PrerequisiteCheck({
  studentId,
  courseKey,
  pair,
  stage,
  fields,
  canSubmit,
  returnHref,
  returnLabel,
  prior,
}: {
  studentId: string;
  courseKey: string;
  pair: string;
  stage: Stage;
  fields: ReturnType<typeof publicFields>;
  canSubmit: boolean;
  returnHref: string;
  returnLabel: string;
  prior?: Saved;
}) {
  const ready = useFormReady();
  const [answers, setAnswers] = useState(() => prior?.answers ?? fields.map(() => ""));
  const [correct, setCorrect] = useState(prior?.correct);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const request = useRef<string | null>(null);
  function change(index: number, value: string) {
    setAnswers(answers.map((old, i) => (i === index ? value : old)));
    setCorrect(undefined);
    request.current = null;
    setError(false);
  }
  const success = correct?.every(Boolean);
  const id = pair.replace(">", "-");
  const action = "inline-flex min-h-11 items-center text-primary underline underline-offset-4";
  const next = !success
    ? { href: "#check-" + id, label: "Check the earlier step again" }
    : stage === "check"
      ? { href: "#practice-" + id, label: "Try the practice question" }
      : stage === "practice"
        ? { href: "#retry-" + id, label: "Try the lesson skill again" }
        : { href: returnHref, label: returnLabel };
  function reviewExample() {
    const example = document.getElementById("example-" + id);
    if (example instanceof HTMLDetailsElement) {
      example.open = true;
      example.querySelector("summary")?.focus();
    }
  }
  return (
    <form
      className="space-y-3 py-2 print:hidden"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!canSubmit || !ready || busy || correct) return;
        setBusy(true);
        setError(false);
        request.current ??= crypto.randomUUID();
        try {
          const response = await fetch("/api/practice/prerequisites", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-lesson-user": studentId },
            body: JSON.stringify({ courseKey, pair, stage, attemptId: request.current, answers }),
          });
          if (!response.ok) throw Error();
          const result = await response.json();
          setCorrect(result.correct);
        } catch {
          setError(true);
        } finally {
          setBusy(false);
        }
      }}
    >
      <AnswerFields
        fields={fields}
        answers={answers}
        change={change}
        correct={correct}
        busy={!canSubmit || !ready || busy}
      />
      {canSubmit && (
        <button
          type="submit"
          disabled={!ready || busy || !!correct}
          className="min-h-11 rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60"
        >
          {busy ? "Checking…" : "Check answers"}
        </button>
      )}
      <p role="status">
        {correct && (
          <>
            {correct.filter(Boolean).length} of {correct.length} correct.
          </>
        )}
      </p>
      {canSubmit &&
        correct &&
        (!success && stage !== "retry" ? (
          <>
            <button type="button" className={action} onClick={reviewExample}>
              Review the worked example
            </button>
            <p>Then correct the marked steps.</p>
          </>
        ) : (
          <a href={next.href} className={action}>
            {next.label}
          </a>
        ))}
      {error && (
        <p role="alert">Could not save. Check that you are in an active course. Then try again.</p>
      )}
    </form>
  );
}
