"use client";
import { LocalTime } from "@/components/student/LocalTime";
import { outcomeText } from "@/lib/practice/outcome";
import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { AnswerFields, useFormReady } from "@/components/student/AnswerFields";
import type { Stage, publicFields } from "@/lib/practice/prerequisite-fields";

type Result = { answers: string[]; correct: boolean[]; submittedAt: number };
type Saved = Result & { stage: Stage };
type Results = Partial<Record<Stage, Result>>;
const StepResults = createContext<{
  results: Results;
  update: (stage: Stage, result?: Result) => void;
} | null>(null);

export function PrerequisiteSet({ prior, children }: { prior: Saved[]; children: ReactNode }) {
  const [results, setResults] = useState<Results>(() =>
    Object.fromEntries(prior.map((row) => [row.stage, row])),
  );
  function update(stage: Stage, result?: Result) {
    setResults((current) => ({ ...current, [stage]: result }));
  }
  return (
    <StepResults.Provider value={{ results, update }}>
      <article className="space-y-5 rounded-xl border bg-card p-5 leading-relaxed">
        {children}
      </article>
    </StepResults.Provider>
  );
}

export function PrerequisiteCheck({
  studentId,
  courseKey,
  pair,
  stage,
  fields,
  earlierHelp,
  canSubmit,
  returnHref,
  returnLabel,
  showTabHint,
}: {
  studentId: string;
  courseKey: string;
  pair: string;
  stage: Stage;
  fields: ReturnType<typeof publicFields>;
  earlierHelp?: ReactNode;
  canSubmit: boolean;
  returnHref: string;
  returnLabel: string;
  showTabHint?: boolean;
}) {
  const ready = useFormReady();
  const { results, update } = useContext(StepResults)!;
  const { correct, submittedAt } = results[stage] ?? {};
  const [answers, setAnswers] = useState(() => results[stage]?.answers ?? fields.map(() => ""));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const request = useRef<string | null>(null);
  function edit(values: string[]) {
    setAnswers(values);
    if (correct) update(stage);
    request.current = null;
    setError(false);
  }
  const success = correct?.every(Boolean);
  const checked = results.check?.correct.every(Boolean);
  const practiced = results.practice?.correct.every(Boolean);
  const id = pair.replace(">", "-");
  const help = correct && fields[correct.indexOf(false)]?.help;
  const action = "inline-flex min-h-11 items-center text-primary underline underline-offset-4";
  const next =
    !success && !checked
      ? { href: "#check-" + id, label: "Check the earlier step again" }
      : stage === "check" || !success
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
          update(stage, { ...result, answers });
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
        change={(index, value) => edit(answers.map((old, i) => (i === index ? value : old)))}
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
            {outcomeText(correct.filter(Boolean).length, correct.length)}.
            {submittedAt !== undefined && (
              <span className="block text-sm text-muted-foreground">
                Saved <LocalTime at={submittedAt} />
              </span>
            )}
          </>
        )}
      </p>
      {canSubmit && success && showTabHint && (
        <p>
          If optional practice is open in another tab, switch to that tab to continue. Your unsaved
          answers stay there.
        </p>
      )}
      {canSubmit &&
        correct &&
        (!success && stage !== "retry" ? (
          <>
            <button type="button" className={action} onClick={reviewExample}>
              Review the worked example
            </button>
            <p>Then correct the marked steps.</p>
            {earlierHelp}
          </>
        ) : !success && (help || (checked && practiced)) ? (
          <div className="flex flex-wrap gap-x-5">
            <button
              type="button"
              className={action}
              onClick={(event) => {
                const marked =
                  event.currentTarget.form?.querySelector<HTMLElement>('[aria-invalid="true"]');
                (marked?.querySelector<HTMLInputElement>("input:checked") ?? marked)?.focus();
              }}
            >
              Correct the marked answer
            </button>
            {typeof help === "string" ? (
              <p>{help}</p>
            ) : help ? (
              <div>
                <a
                  className={action}
                  href={`/student/${courseKey}/prerequisites?pair=${help.id}#check-${help.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {help.title} (new tab)
                </a>
                <p>Return to this tab to correct the marked answer.</p>
              </div>
            ) : (
              <a className={action} href={"#check-" + id}>
                Review the earlier step
              </a>
            )}
          </div>
        ) : (
          <a href={next.href} className={action}>
            {next.label}
          </a>
        ))}
      {canSubmit && correct && (
        <div>
          <button
            type="button"
            className={action}
            disabled={!ready}
            onClick={(event) => {
              edit(fields.map(() => ""));
              event.currentTarget.form?.querySelector<HTMLElement>("input, select")?.focus();
            }}
          >
            Try this question again
          </button>
        </div>
      )}
      {error && (
        <p role="alert">Could not save. Check that you are in an active course. Then try again.</p>
      )}
    </form>
  );
}
