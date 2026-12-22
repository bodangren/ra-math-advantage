import { lesson11NumericInput } from "./lesson-1-1-practice";
import { reviewChecks } from "./lesson-review";
import type { LessonPracticeReceipt, ReviewedStep, SharedStep } from "./submission";

type Review = Pick<LessonPracticeReceipt, "review" | "otherReviews" | "writtenReview" | "parts">;
type Step = NonNullable<Review["review"]>;

export function reviewStepPrompt(step: Step, parts: Review["parts"]): string {
  if (parts.some(({ partId }) => partId === "positive-imaginary-root")) {
    if (step === "radical")
      return "Write the principal square root √(−180) as mi√r. Use a positive square-free r.";
    if (step === "rootCoefficients")
      return "Write (10 ± 6i√5)/8 as p + ki√5. Find both values of k.";
  }
  return reviewChecks[step].prompt;
}

type Field = readonly [string, number | string, (readonly string[])?, string?];

function evaluate(fields: readonly Field[], values: string[]) {
  if (values.length !== fields.length) return;
  let correct = true;
  for (const [i, [, answer, options]] of fields.entries()) {
    const value = values[i];
    if (typeof value !== "string" || value.length > 100) return;
    if (options) {
      if (!options.includes(value)) return;
      if (value !== answer) correct = false;
    } else {
      const number = lesson11NumericInput(value);
      if (!Number.isFinite(number)) return;
      if (number !== answer) correct = false;
    }
  }
  return correct;
}

// Only the marked step can be shared. Never use the warm-up or the return task.
export function reviewSharedStep(review: Review, check: SharedStep): ReviewedStep | undefined {
  const { step, prompt, first, retry } = check;
  const written = review.writtenReview;
  let fields: readonly Field[];
  let source: string;
  if (written) {
    const task =
      written.partId === step
        ? written
        : written.otherChecks?.find((entry) => entry.partId === step);
    if (!task?.check || task.check.prompt !== prompt) return;
    fields = [[task.step, task.check.answer, task.check.choices]];
    source = task.check.source;
  } else {
    const key =
      step === review.review ? review.review : review.otherReviews?.find((key) => key === step);
    if (!key || reviewStepPrompt(key, review.parts) !== prompt) return;
    const probe = reviewChecks[key];
    fields = probe.fields;
    source = "earlierLesson" in probe ? probe.earlierLesson : "Current step";
  }
  const firstCorrect = evaluate(fields, first);
  if (firstCorrect === undefined) return;
  const labels = fields.map(([label]) => label);
  if (firstCorrect) {
    if (retry !== undefined) return;
    return { step, prompt, first, labels, source, firstCorrect };
  }
  if (!retry) return;
  const retryCorrect = evaluate(fields, retry);
  // A second different choice ends a written check. Typed checks require a correct final answer.
  if (retryCorrect === undefined || (written ? first[0] === retry[0] : !retryCorrect)) return;
  return { step, prompt, first, retry, labels, source, firstCorrect, retryCorrect };
}
