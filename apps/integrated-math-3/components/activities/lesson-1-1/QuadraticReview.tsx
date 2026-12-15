import { useState } from "react";
import { lesson11NumericInput } from "@/lib/activities/lesson-1-1-practice";
import type { LessonPracticeReceipt } from "@/lib/activities/submission";

type Step = NonNullable<LessonPracticeReceipt["review"]>;

const checks = {
  divide: {
    title: "Check division",
    prompt: "Divide 4x² − 12x + 20 = 0 by 4.",
    fields: [
      ["New coefficient of x", -3],
      ["New constant", 5],
    ],
    hint: "Divide each term by 4. Keep the sign of each term.",
  },
  constant: {
    title: "Check the constant",
    prompt: "Find c so that x² − 10x + c is a perfect square.",
    fields: [["Value of c", 25]],
    hint: "Square half the coefficient of x. Then check by expanding the binomial.",
  },
  balance: {
    title: "Check both sides",
    prompt: "Add 16 to each side of x² + 8x = −21. Write the result as (x + a)² = b.",
    fields: [
      ["Value of a", 4],
      ["Value of b", -5],
    ],
    hint: "Expand the square. Check that you added 16 to the right side too.",
  },
  shift: {
    title: "Check the real part",
    prompt: "Find the real part of the roots of (x + 6)² = −3.",
    fields: [["Real part of the roots", -6]],
    hint: "Isolate x after you take both square roots. Subtract 6 from each side.",
  },
  imaginary: {
    title: "Check the imaginary unit",
    prompt: "Write the principal square root of −12 as ki√r. Use a positive square-free r.",
    fields: [
      ["Value of i²", -1],
      ["Value of k", 2],
      ["Value of r", 3],
    ],
    hint: "Use i² = −1. Factor 12 as 4 × 3. Take the positive square root of 4.",
  },
  branches: {
    title: "Check both roots",
    prompt: "Solve u² = −16. Write each root as ki.",
    fields: [
      ["Positive value of k", 4],
      ["Negative value of k", -4],
    ],
    hint: "The two roots have opposite signs. Square each root to check it.",
  },
} as const;

const retry = {
  title: "Try another quadratic",
  prompt:
    "Solve 2x² − 8x + 22 = 0. Divide by 2. Move the constant. Complete the square. Write both roots as a + ki√r with a square-free r.",
  fields: [
    ["Number added to both sides", 4],
    ["Right side of the squared equation", -7],
    ["Real part", 2],
    ["Positive radicand", 7],
    ["Positive imaginary coefficient", 1],
    ["Negative imaginary coefficient", -1],
  ],
  hint: "Check (x − 2)² against the normalized equation. Use both signs for the imaginary term.",
} as const;

// This optional self-check has no submission or credit path.
export function QuadraticReview({ step }: { step: Step }) {
  const [stage, setStage] = useState<"check" | "retry" | "done">("check");
  const [values, setValues] = useState<Record<string, string>>({});
  const [showHint, setShowHint] = useState(false);
  const task = stage === "check" ? checks[step] : retry;
  const complete = task.fields.every(([label]) => values[label]?.trim());

  function check() {
    if (!complete) return;
    if (!task.fields.every(([label, answer]) => lesson11NumericInput(values[label]) === answer)) {
      setShowHint(true);
      return;
    }
    setStage(stage === "check" ? "retry" : "done");
    setValues({});
    setShowHint(false);
  }

  return (
    <section className="space-y-3 rounded-lg border p-4" aria-label="Extra practice">
      <p className="text-sm text-muted-foreground">Extra practice does not change your score.</p>
      <h3 className="font-semibold" aria-live="polite">
        {stage === "done"
          ? "Both roots are correct. The solutions are 2 + i√7 and 2 − i√7."
          : task.title}
      </h3>
      {stage !== "done" && (
        <>
          <p>{task.prompt}</p>
          {task.fields.map(([label]) => (
            <label key={label} className="block">
              {label}
              <input
                className="mt-1 block w-full max-w-xs rounded-md border bg-background p-2"
                value={values[label] ?? ""}
                onChange={(event) => setValues({ ...values, [label]: event.target.value })}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    check();
                  }
                }}
              />
            </label>
          ))}
          <button
            type="button"
            disabled={!complete}
            onClick={check}
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
          >
            {stage === "check" ? "Check step" : "Check solution"}
          </button>
          {showHint && <p role="status">{task.hint}</p>}
        </>
      )}
    </section>
  );
}
