"use client";

import { SemiLogGraph, WaveGraph } from "@math-platform/app-shell/components";
import { SegmentGraph } from "../course/SegmentGraph";
import { LessonCheckPanel } from "@math-platform/lesson-renderer/components";
import { recoveryChecks } from "@/lib/practice/transfer-recovery";
import { numericAnswer } from "@math-platform/practice-core";
import { type ReactNode, useState, useEffect, useRef, type FormEvent } from "react";
import type { TransferResult, TransferTask } from "@/lib/practice/transfer-question";

export function TransferPractice({ task, children }: { task: TransferTask; children?: ReactNode }) {
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<TransferResult | null>(null);
  const [error, setError] = useState("");
  const status = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (result) status.current?.focus();
  }, [result]);
  const latest = result ?? task.last;
  const checks =
    latest && latest.score < latest.maxScore ? recoveryChecks(task.row, latest.missed) : [];

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving || result) return;
    const answers = Object.fromEntries(new FormData(e.currentTarget));
    const invalid = task.parts.find(
      ({ choices, id }) => !choices && numericAnswer(String(answers[id])) === undefined,
    );
    if (invalid) {
      setError(invalid.label + " — Enter a number or a fraction with a nonzero denominator.");
      const field = e.currentTarget.elements.namedItem(invalid.id);
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/activities/transfer/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ row: task.row, attempt: task.attempt, answers }),
      });
      if (res.status === 409) {
        setError(
          "This question has changed or is no longer available. Reload the page to check your last result.",
        );
      } else if (res.status === 400) {
        setError("Check each answer. Use numbers or fractions for amounts. Omit units.");
      } else if (!res.ok) throw Error();
      else setResult(await res.json());
    } catch {
      setError("The server did not confirm your score. Submit the same answers again.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <section className="mt-5 space-y-4">
      <p>Practice only. Your teacher can see your answers. This score gives no mastery credit.</p>
      {latest && (
        <section className="rounded-lg border p-4 space-y-3">
          <div role="status" ref={status} tabIndex={-1}>
            <h2>
              {result ? "Result" : "Previous result"} · {latest.score}/{latest.maxScore}
            </h2>
            <p className="whitespace-pre-line">{latest.feedback}</p>
          </div>
          {checks.length > 0 && (
            <section aria-label="Earlier steps to check">
              <h3>Earlier steps to check</h3>
              <p>
                Open a check for a part you missed. If you can do that step, try the new problem.
                Only you can see these step answers until you show them to your teacher. These
                checks do not change your score.
              </p>
              {checks.map((check, index) => (
                <LessonCheckPanel
                  key={latest.attempt + "-" + check.title}
                  check={check}
                  number={index + 1}
                  returnId="skill-check"
                />
              ))}
            </section>
          )}
          {result && (
            <a
              id="skill-check"
              className="inline-block underline"
              href={`/student/lessons/${task.topic}/checks/${task.row}`}
            >
              Try another question
            </a>
          )}
        </section>
      )}
      <h2 id={result ? undefined : "skill-check"} tabIndex={-1}>
        Attempt {task.attempt}
      </h2>
      {task.attempt > 12 && <p>This question repeats an earlier question. Use it for review.</p>}
      <p>{task.prompt}</p>
      {children}
      {task.wave && <WaveGraph wave={task.wave} />}
      {task.semiLog && <SemiLogGraph graph={task.semiLog} />}
      {task.points && <SegmentGraph points={task.points} />}
      {task.parts.some((p) => !p.choices) && (
        <p>
          Enter exact numbers or fractions. Round only when the question asks you to. Omit units.
        </p>
      )}
      <form className="space-y-5" onSubmit={submit}>
        <fieldset disabled={saving || !!result} className="min-w-0 space-y-5">
          {task.parts.map(({ id, label, choices }) =>
            choices ? (
              <fieldset className="min-w-0" key={id}>
                <legend className="font-medium">{label}</legend>
                {choices.map((c) => (
                  <label key={c} className="flex items-start gap-3 py-2">
                    <input required type="radio" name={id} value={c} className="mt-1.5" />
                    <span>{c}</span>
                  </label>
                ))}
              </fieldset>
            ) : (
              <label key={id} className="block font-medium">
                {label}
                <input
                  className="input-field block w-full max-w-sm mt-1"
                  name={id}
                  autoComplete="off"
                  required
                  maxLength={60}
                />
              </label>
            ),
          )}
          {!result && (
            <button className="btn-primary" type="submit">
              {saving ? "Checking…" : "Check my work"}
            </button>
          )}
        </fieldset>
        {error && <p role="alert">{error}</p>}
      </form>
    </section>
  );
}
