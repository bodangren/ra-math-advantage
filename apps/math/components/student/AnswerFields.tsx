"use client";
import { useId } from "react";
import { FieldVerdict } from "@/components/activities/lesson-1-1/FieldVerdict";
export { useFormReady } from "@math-platform/lesson-renderer/components";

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
      <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2" disabled={busy}>
        <legend className="sr-only">Your answers</legend>
        {fields.map(({ label, options }, i) => {
          const id = prefix + i;
          const feedback = prefix + "feedback-" + i;
          const status = {
            "aria-invalid": correct?.[i] === false,
            "aria-describedby": correct ? feedback : undefined,
          };
          const verdict = correct && (
            <span>
              <FieldVerdict id={feedback} correct={correct[i]} />
            </span>
          );
          // A closed select can hide the part of the answer that differs on a phone.
          if (options?.some((choice) => choice.length > "Choose an answer".length))
            return (
              <fieldset key={i} className="min-w-0 space-y-1 sm:col-span-2" {...status}>
                <legend className="font-medium">{label}</legend>
                {options.map((choice) => (
                  <label key={choice} className="flex min-h-11 items-center gap-2 py-2">
                    <input
                      type="radio"
                      className="shrink-0"
                      name={id}
                      required
                      value={choice}
                      checked={answers[i] === choice}
                      onChange={() => change(i, choice)}
                    />
                    <span className="wrap-anywhere">{choice}</span>
                  </label>
                ))}
                {verdict}
              </fieldset>
            );
          return (
            <div key={i} className="flex min-w-0 flex-col justify-between gap-1">
              <label htmlFor={id} className="font-medium">
                {label}
              </label>
              {options ? (
                <select
                  className={control}
                  required
                  id={id}
                  {...status}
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
                  id={id}
                  {...status}
                  maxLength={100}
                  value={answers[i]}
                  onChange={(e) => change(i, e.target.value)}
                />
              )}
              {verdict}
            </div>
          );
        })}
      </fieldset>
    </>
  );
}
