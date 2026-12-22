"use client";

import { SemiLogGraph, WaveGraph } from "@math-platform/app-shell/components";
import { SegmentGraph } from "../course/SegmentGraph";
import { LessonCheckPanel } from "@math-platform/lesson-renderer/components";
import { recoveryChecks } from "@/lib/practice/transfer-recovery";
import { numericAnswer } from "@math-platform/practice-core";
import { type ReactNode, useState, useEffect, useRef, type FormEvent } from "react";
import type { TransferResult, TransferTask } from "@/lib/practice/transfer-question";

function ShareSteps({
  busy,
  start,
  finish,
  ...data
}: {
  busy: boolean;
  start: () => boolean;
  finish: () => void;
  row: number;
  submissionId: string;
  attempt: number;
  title: string;
  responses: { prompt: string; choice: string }[];
}) {
  const [state, setState] = useState<"ready" | "saving" | "shared" | "changed" | "error">("ready");

  async function share() {
    if (!start()) return;
    setState("saving");
    try {
      const res = await fetch("/api/activities/transfer/steps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.status === 409) {
        setState("changed");
        return;
      }
      if (!res.ok || (await res.json())?.title !== data.title) throw Error();
      setState("shared");
    } catch {
      setState("error");
    } finally {
      finish();
    }
  }

  if (state === "shared") return <p role="status">You shared these steps.</p>;
  if (state === "changed")
    return (
      <p role="alert">
        The attempt or the saved steps changed. Reload the page to see the current result.
      </p>
    );
  return (
    <div className="mt-3 space-y-2">
      <p>
        Teachers who can view this attempt will see the answers above if you share them. Sharing
        saves these answers with attempt {data.attempt}. It does not change your score.
      </p>
      <button
        type="button"
        className="min-h-11 rounded-md border px-4 py-2 font-semibold"
        disabled={busy}
        onClick={share}
      >
        {state === "saving" ? "Sharing…" : "Share these steps"}
      </button>
      {state === "error" && <p role="alert">The server did not confirm sharing. Try again.</p>}
    </div>
  );
}

export function TransferPractice({ task, children }: { task: TransferTask; children?: ReactNode }) {
  const [pending, setPending] = useState<"share" | "submit" | null>(null);
  // The form and the review can both receive an event before React disables the controls.
  const busy = useRef(false);
  function start(action: "share" | "submit") {
    if (busy.current) return false;
    busy.current = true;
    setPending(action);
    return true;
  }
  function finish() {
    busy.current = false;
    setPending(null);
  }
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
    if (busy.current || result) return;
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
    start("submit");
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
      finish();
    }
  }
  return (
    <section className="mt-5 space-y-4">
      <p>
        Practice only. Your teacher can see your submitted answers. This score gives no mastery
        credit.
      </p>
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
                Only you can see these step answers unless you share them. These checks do not
                change your score.
              </p>
              {latest.sharedSteps?.map((step) => (
                <details
                  key={step.title}
                  className="my-3 rounded-lg border p-4 [overflow-wrap:anywhere]"
                >
                  <summary className="cursor-pointer py-1 font-semibold">
                    Shared steps · {step.title}
                  </summary>
                  <p>
                    {step.earlierLesson} · Attempt {latest.attempt}
                  </p>
                  <ol className="list-decimal space-y-2 pl-5">
                    {step.responses.map((item) => (
                      <li key={item.stage}>
                        <p>
                          {item.stage === "step"
                            ? "First answer"
                            : item.stage === "retry"
                              ? "Retry"
                              : "New problem"}
                        </p>
                        <p>{item.prompt}</p>
                        <p>
                          You chose {item.choice} · {item.correct ? "Correct" : "Incorrect"}
                        </p>
                      </li>
                    ))}
                  </ol>
                </details>
              ))}
              {checks.map((check, index) => (
                <LessonCheckPanel
                  key={(latest.submissionId ?? latest.attempt) + "-" + check.title}
                  renderShare={
                    latest.submissionId &&
                    !latest.sharedSteps?.some((step) => step.title === check.title)
                      ? (responses) => (
                          <ShareSteps
                            busy={!!pending}
                            start={() => start("share")}
                            finish={finish}
                            row={task.row}
                            attempt={latest.attempt}
                            submissionId={latest.submissionId!}
                            title={check.title}
                            responses={responses}
                          />
                        )
                      : undefined
                  }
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
        <fieldset disabled={pending === "submit" || !!result} className="min-w-0 space-y-5">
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
            <button className="btn-primary" type="submit" disabled={!!pending}>
              {pending === "submit" ? "Checking…" : "Check my work"}
            </button>
          )}
        </fieldset>
        {error && <p role="alert">{error}</p>}
      </form>
    </section>
  );
}
