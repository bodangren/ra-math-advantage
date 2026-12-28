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
                aria-invalid={correct?.[i] === false}
                aria-describedby={correct ? prefix + "feedback-" + i : undefined}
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
                aria-invalid={correct?.[i] === false}
                aria-describedby={correct ? prefix + "feedback-" + i : undefined}
                maxLength={100}
                value={answers[i]}
                onChange={(e) => change(i, e.target.value)}
              />
            )}
            {correct && (
              <span>
                <FieldVerdict id={prefix + "feedback-" + i} correct={correct[i]} />
              </span>
            )}
          </div>
        ))}
      </fieldset>
    </>
  );
}
