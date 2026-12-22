"use client";

import { LessonCheckPanel } from "@math-platform/lesson-renderer/components";
import { recoveryChecks } from "@/lib/practice/transfer-recovery";
import { numericAnswer } from "@math-platform/practice-core";
import { type ReactNode, useState, useEffect, useRef, type FormEvent } from "react";
import type { TransferResult, TransferTask } from "@/lib/practice/transfer-question";

function Graph({ points }: { points: [number, number][] }) {
  const xmin = points[0][0],
    xmax = points[points.length - 1][0];
  const low = Math.min(0, ...points.map((p) => p[1])),
    high = Math.max(0, ...points.map((p) => p[1]));
  const x = (n: number) => 46 + ((n - xmin) * 278) / (xmax - xmin);
  const y = (n: number) => 18 + ((high - n) * 170) / (high - low);
  return (
    <figure className="my-4">
      <svg
        role="img"
        aria-label="Output against input. The coordinates follow the graph."
        viewBox="0 0 354 238"
        className="w-full max-w-lg"
        fill="currentColor"
        fontSize="13"
      >
        {[low, high, ...(low < 0 && high > 0 ? [0] : [])].map((v) => (
          <g key={v}>
            <path d={`M46 ${y(v)}h278`} stroke="currentColor" opacity={v === 0 ? 1 : 0.3} />
            {(v === 0 || Math.abs(y(v) - y(0)) >= 15) && (
              <text x="39" y={y(v) + 4} textAnchor="end">
                {v}
              </text>
            )}
          </g>
        ))}
        {points.map(([a, b]) => (
          <g key={a}>
            <path d={`M${x(a)} 18v170`} stroke="currentColor" opacity={a === 0 ? 1 : 0.2} />
            <circle cx={x(a)} cy={y(b)} r="4" />
            <text x={x(a)} y="208" textAnchor="middle">
              {a}
            </text>
          </g>
        ))}
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          points={points.map(([a, b]) => x(a) + "," + y(b)).join(" ")}
        />
        <text x="185" y="231" textAnchor="middle">
          Input
        </text>
      </svg>
      <figcaption>
        Join these points in order with straight segments. Each pair gives the input and output.{" "}
        {points.map((p) => "(" + p.join(", ") + ")").join(", ")}.
      </figcaption>
    </figure>
  );
}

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
                These checks do not change your score.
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
      {task.points && <Graph points={task.points} />}
      {task.parts.some((p) => !p.choices) && <p>Enter exact numbers or fractions. Omit units.</p>}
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
