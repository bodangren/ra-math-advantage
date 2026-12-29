import { ratioField } from "@/lib/activities/step-check";
import { reviewChecks, extrema, rootTypes } from "@/lib/activities/lesson-review";
import { useEffect, useId, useRef, useState } from "react";
import { lesson11NumericInput } from "@/lib/activities/lesson-1-1-practice";
import { reviewStepPrompt } from "@/lib/activities/shared-step";
import type { LessonPracticeReceipt, SharedStep } from "@/lib/activities/submission";

type Step = NonNullable<LessonPracticeReceipt["review"]>;

function classifyRetry(parts: LessonPracticeReceipt["parts"]) {
  // Several incorrect entries can come from one miscalculated discriminant.
  const cases = [
    ["square", "2x² − 7x + 3 = 0", 25, 2, "Two distinct rational roots"],
    ["nonsquare", "2x² − 6x + 1 = 0", 28, 2, "Two irrational real roots"],
    ["zero", "2x² − 12x + 18 = 0", 0, 1, "One repeated rational root"],
    ["negative", "3x² + 4x + 5 = 0", -44, 0, "Two nonreal conjugates"],
  ] as const;
  const missed = cases.filter(([kind]) =>
    parts.some(({ partId, isCorrect }) => !isCorrect && partId.startsWith(kind + "-")),
  );
  return {
    title: missed.length === 1 ? "Classify another quadratic" : "Classify the new quadratics",
    prompt:
      missed.length === 1
        ? "Find D for " +
          missed[0][1] +
          ". Count the distinct real roots and classify the roots without solving."
        : "Find D for each equation. Count the distinct real roots. Classify the roots without solving.",
    fields: missed.flatMap(([, equation, d, count, type]) => {
      const prefix = missed.length === 1 ? "" : equation + " · ";
      return [
        [prefix + "Discriminant D", d],
        [prefix + "Number of distinct real roots", count],
        [prefix + "Root type", type, rootTypes],
      ] as const;
    }),
    hint: "Calculate D = b² − 4ac. Check its sign. If D is positive, check whether it is a perfect square.",
    feedback:
      "Correct. " +
      missed
        .map(
          ([, equation, d, , type]) =>
            `For ${equation}, D = ${String(d).replace(/^-/, "−")}. There ${d === 0 ? "is" : "are"} ${type.toLowerCase()}.`,
        )
        .join(" "),
  };
}

const realRetry = {
  title: "Solve another quadratic",
  prompt:
    "Solve 2x² − 6x − 5 = 0 with the quadratic formula. Write √D as m√r with r square-free. Give both roots as p + k√r. Use exact fractions.",
  fields: [
    ["Discriminant D", 76],
    ["Value of −b", 6],
    ["Value of 2a", 4],
    ["Factor m", 2],
    ["Radicand r", 19],
    ratioField("Value of p", 3, 2),
    ratioField("Positive k", 1, 2),
    ratioField("Negative k", -1, 2),
  ],
  hint: "Use D = (−6)² − 4(2)(−5). Remove the largest square factor. Divide both −b and ±m by 2a.",
  feedback: "Both roots are correct. The solutions are 3/2 ± √19/2.",
} as const;

const nonrealRetry = {
  title: "Solve another quadratic",
  prompt:
    "Solve 4x² + 6x + 5 = 0 with the quadratic formula. Write √D as mi√r with r square-free. Give both roots as p + ki√r. Use exact fractions.",
  fields: [
    ["Discriminant D", -44],
    ["Value of −b", -6],
    ["Value of 2a", 8],
    ["Factor m", 2],
    ["Radicand r", 11],
    ratioField("Value of p", -3, 4),
    ratioField("Positive k", 1, 4),
    ratioField("Negative k", -1, 4),
  ],
  hint: "Use D = 6² − 4(4)(5). Write √D as i√(−D). Divide both −b and ±m by 2a.",
  feedback: "Both roots are correct. The solutions are −3/4 ± i√11/4.",
} as const;

const squareRetry = {
  feedback: "Both roots are correct. The solutions are 2 + i√7 and 2 − i√7.",
  title: "Try another quadratic",
  prompt:
    "Solve 2x² − 8x + 22 = 0. Divide by 2. Keep zero on the right. Then move the constant. Write the result as (x + p)² = q after you complete the square. Write both roots as a + ki√r with a square-free r.",
  fields: [
    ["Coefficient of x after division", -4],
    ["Constant after division", 11],
    ["Number added to both sides", 4],
    ["Signed term p", -2],
    ["Right side of the squared equation", -7],
    ["Real part", 2],
    ["Positive radicand", 7],
    ["Positive imaginary coefficient", 1],
    ["Negative imaginary coefficient", -1],
  ],
  hint: "Divide every term by 2. Halve the new coefficient of x to get p. Add p² to both sides. Use both signs for the imaginary term.",
} as const;

const trinomialRetry = {
  title: "Complete another trinomial",
  prompt: "Find p and c so that x² − 13x + c = (x + p)². Use exact fractions.",
  fields: [ratioField("Signed term p", -13, 2), ratioField("Value of c", 169, 4)],
  hint: "Expand the square. Match 2p to the coefficient of x. Then square p.",
  feedback: "Correct. x² − 13x + 169/4 = (x − 13/2)².",
} as const;

const monicRetry = {
  title: "Solve by completing the square",
  prompt:
    "Solve x² + 4x − 21 = 0. Move the constant. Write the completed square as (x + p)² = q. Find both roots and check them.",
  fields: [
    ["Right side after moving the constant", 21],
    ["Number added to both sides", 4],
    ["Signed term p", 2],
    ["Right side of the squared equation", 25],
    ["Root from +√q", 3],
    ["Root from −√q", -7],
    ["Original left side at either root", 0],
  ],
  hint: "Add the square of half the coefficient of x to both sides. Subtract p from each square root. Substitute each result into the original equation.",
  feedback: "Correct. (x + 2)² = 25 gives x = 3 or x = −7.",
} as const;

const fractionRetry = {
  title: "Complete the square with fractions",
  prompt:
    "Solve 6x² − 5x − 4 = 0. Divide by 6 first. Then move the constant. Write the result as (x + p)² = q after you complete the square. Use exact fractions.",
  fields: [
    ratioField("New coefficient of x", -5, 6),
    ratioField("New constant", -2, 3),
    ratioField("Signed term p", -5, 12),
    ratioField("Number added to both sides", 25, 144),
    ratioField("Right side of the squared equation", 121, 144),
    ratioField("Smaller root", -1, 2),
    ratioField("Larger root", 4, 3),
    ["Original left side at the smaller root", 0],
    ["Original left side at the larger root", 0],
  ],
  hint: "Keep each sign when you divide. Add p² to both sides. Use a common denominator. Solve x + p = ±√q. Check both roots in the original equation.",
  feedback: "Correct. (x − 5/12)² = 121/144 gives x = −1/2 or x = 4/3.",
} as const;

const vertexRetry = {
  title: "Interpret another parabola",
  prompt:
    "Write y = −3x² − 24x − 37 as y = −3(x − h)² + k. Factor −3 from the first two terms. Complete the square. Find the vertex, axis of symmetry and extremum.",
  fields: [
    ["Number added inside", 16],
    ["Adjustment outside", 48],
    ["Vertex x-coordinate h", -4],
    ["Vertex y-coordinate k", 11],
    ["Axis x =", -4],
    ["Extremum", "Maximum", extrema],
    ["Extremum value", 11],
  ],
  hint: "Multiply the inside change by −3. Add the opposite outside. Find the x that makes the square zero. Use the sign of −3 to find which way the parabola opens.",
  feedback: "Correct. y = −3(x + 4)² + 11 has vertex (−4, 11), axis x = −4 and maximum 11.",
} as const;

function quadraticRetry(parts: LessonPracticeReceipt["parts"]) {
  const hasPart = (id: string) => parts.some(({ partId }) => partId === id);
  if (hasPart("positive-imaginary-root")) return nonrealRetry;
  if (hasPart("center")) return realRetry;
  if (hasPart("square-count")) return classifyRetry(parts);
  if (hasPart("binomial")) return trinomialRetry;
  if (hasPart("add")) return monicRetry;
  if (hasPart("root-one")) return fractionRetry;
  if (hasPart("vertex-form")) return vertexRetry;
  return squareRetry;
}

// Students can share a completed check. It never changes the exercise score.
export function LessonPracticeReview({
  step,
  parts,
  otherReviews,
  onChecked,
  parentStage,
}: {
  step: Step;
  otherReviews?: Step[];
  parentStage?: "retry" | "done";
  onChecked?: (check: SharedStep) => void;
  parts: LessonPracticeReceipt["parts"];
}) {
  const checkOnly = parentStage !== undefined;
  const probe = reviewChecks[step];
  const retry = "retry" in probe ? probe.retry : quadraticRetry(parts);
  const firstAnswers = useRef<string[] | null>(null);
  const [stage, setStage] = useState<"half" | "check" | "retry" | "done">(
    !checkOnly && step === "constant" && retry !== squareRetry ? "half" : "check",
  );
  const [values, setValues] = useState<Record<string, string>>({});
  const helpId = useId();
  const panel = useRef<HTMLElement>(null);
  const previousStage = useRef(stage);
  const [miss, setMiss] = useState<{
    index: number;
    first?: string | number;
    show: boolean;
    invalid: boolean;
  }>();
  useEffect(() => {
    if (stage !== "done" && (miss || previousStage.current !== stage)) {
      const fields = panel.current?.querySelectorAll<HTMLElement>("input, select");
      fields?.[miss?.index ?? 0]?.focus();
    }
    previousStage.current = stage;
  }, [miss, stage]);
  const task = stage === "half" ? reviewChecks.half : stage === "check" ? probe : retry;
  const prompt = stage === "check" ? reviewStepPrompt(step, parts) : task.prompt;
  const complete = task.fields.every(([label]) => values[label]?.trim());

  function check() {
    if (!complete) return;
    // Check the entire response before a hint can affect the first complete answer.
    const parsed = task.fields.map(([label, answer]) =>
      typeof answer === "number" ? lesson11NumericInput(values[label]) : values[label],
    );
    const invalid = parsed.findIndex(Number.isNaN);
    if (invalid !== -1) {
      const previous = miss?.index === invalid ? miss : undefined;
      setMiss({ index: invalid, first: previous?.first, show: !!previous?.show, invalid: true });
      return;
    }
    const response =
      stage === "check" && onChecked
        ? probe.fields.map(([label]) => values[label].trim())
        : undefined;
    for (const [index, [, answer]] of task.fields.entries()) {
      const value = parsed[index];
      if (value === answer) continue;
      if (response && !firstAnswers.current) firstAnswers.current = response;
      const previous = miss?.index === index ? miss : undefined;
      // A double click or an equivalent fraction is still the same attempt.
      const first = previous?.first ?? value;
      const show = !!previous?.show || first !== value;
      setMiss({ index, first, show, invalid: false });
      return;
    }
    if (response) {
      onChecked?.({
        step,
        prompt,
        first: firstAnswers.current ?? response,
        ...(firstAnswers.current ? { retry: response } : {}),
      });
    }
    setStage(stage === "half" ? "check" : stage === "check" && !checkOnly ? "retry" : "done");
    setValues({});
    setMiss(undefined);
  }

  function feedback() {
    if (!miss) return;
    const [label, answer, , exact] = task.fields[miss.index];
    if (miss.invalid) return `${label}. Enter a number or a fraction.`;
    const hint = "firstHint" in task && miss.index === 0 ? task.firstHint : task.hint;
    if (!miss.show) return `${label}. ${hint}`;
    if (task === reviewChecks.half) return "Divide the signed coefficient by 2. −10 ÷ 2 = −5.";
    if (task === reviewChecks.constant)
      return "Square half the coefficient. −10 ÷ 2 = −5. Then (−5)² = 25. Expand (x − 5)² to check.";
    if (task === reviewChecks.imaginary) {
      if (miss.index === 0) return "IM3 Lesson 1.3. By definition, i² = −1. Check the sign.";
      if (miss.index === 1) return "The largest square factor of 12 is 4. Use √4 = 2 for k.";
      return "Divide out the square factor. The remaining radicand is 12 ÷ 4 = 3.";
    }
    return `${hint} ${label} → ${exact ?? String(answer).replace(/^-/, "−")}.`;
  }

  return (
    <section
      ref={panel}
      className="space-y-3 rounded-lg border p-4"
      aria-label={checkOnly ? probe.title : "Extra practice"}
    >
      {checkOnly ? (
        <p aria-live="polite">
          {stage === "done" &&
            (parentStage === "done" ? "Correct." : "Correct. Continue with the new problem.")}
        </p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Extra practice does not change your saved result.
          </p>
          <h3 className="font-semibold" aria-live="polite">
            {stage === "done" ? retry.feedback : task.title}
          </h3>
        </>
      )}
      {stage !== "done" && (
        <>
          {"earlierLesson" in task && (
            <p className="text-sm text-muted-foreground">
              {task.earlierLesson}
              {task === reviewChecks.constant && " · Complete the square"}
            </p>
          )}
          <p>{prompt}</p>
          {task.fields.map(([label, , options], index) => (
            <label key={label} className="block">
              {label}
              {options ? (
                <select
                  aria-label={label}
                  className="mt-1 block w-full max-w-xs rounded-md border bg-background p-2"
                  aria-describedby={miss?.index === index ? helpId : undefined}
                  value={values[label] ?? ""}
                  onChange={(event) => setValues({ ...values, [label]: event.target.value })}
                >
                  <option value="">Select an answer</option>
                  {options.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              ) : (
                <input
                  maxLength={onChecked && stage === "check" ? 100 : undefined}
                  className="mt-1 block w-full max-w-xs rounded-md border bg-background p-2"
                  aria-describedby={miss?.index === index ? helpId : undefined}
                  value={values[label] ?? ""}
                  onChange={(event) => setValues({ ...values, [label]: event.target.value })}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      check();
                    }
                  }}
                />
              )}
            </label>
          ))}
          <button
            type="button"
            disabled={!complete}
            onClick={check}
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
          >
            {stage === "retry" ? "Check solution" : "Check step"}
          </button>
          {miss && (
            <p id={helpId} role="status">
              {feedback()}
            </p>
          )}
        </>
      )}
      {(stage === "retry" || stage === "done") && !!otherReviews?.length && (
        <div className="space-y-2 border-t pt-3">
          <p>One error can affect later answers. Check another step only if you need help.</p>
          {otherReviews.map((other) => (
            <details key={other}>
              <summary className="cursor-pointer py-2 font-medium text-primary">
                {reviewChecks[other].title}
              </summary>
              <LessonPracticeReview
                step={other}
                parts={parts}
                parentStage={stage}
                onChecked={onChecked}
              />
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
