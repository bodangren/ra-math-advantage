"use client";
import { useId, useSyncExternalStore } from "react";

const subscribe = () => () => {};
// Enable controls only after React attaches its event handlers.
export function useFormReady() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

const control =
  "block min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base";
export function AnswerFields({
  fields,
  change,
  correct,
  answers,
  busy,
}: {
  fields: { label: string; options?: string[] }[];
  change: (i: number, value: string) => void;
  correct?: boolean[];
  answers: string[];
  busy: boolean;
}) {
  const prefix = useId() + "-answer-";
  return (
    <>
      {fields.some((f) => !f.options) && (
        <p className="text-muted-foreground">
          Use numbers or fractions such as 3/4. Round only when the question asks you to.
        </p>
      )}
      <fieldset className="grid gap-4 sm:grid-cols-2" disabled={busy}>
        <legend className="sr-only">Your answers</legend>
        {fields.map(({ label, options }, i) => (
          <div key={i} className="flex flex-col justify-between gap-1">
            <label htmlFor={prefix + i} className="font-medium">
              {label}
            </label>
            {options ? (
              <select
                className={control}
                required
                id={prefix + i}
                value={answers[i]}
                onChange={(e) => change(i, e.target.value)}
              >
                <option value="">Choose an answer</option>
                {options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : (
              <input
                className={control}
                required
                id={prefix + i}
                maxLength={100}
                value={answers[i]}
                onChange={(e) => change(i, e.target.value)}
              />
            )}
            {correct && (
              <span className="font-semibold">{correct[i] ? "Correct" : "Check this step"}</span>
            )}
          </div>
        ))}
      </fieldset>
    </>
  );
}
