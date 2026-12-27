import { normalizeMathInput } from "@math-platform/practice-core";
import items from "../curriculum/lesson-practice.json";

// These prompts accompany the first published edition of each lesson.
export function lessonPractice(
  slug: string,
  lesson: { version: number; title: string } | null,
): (typeof items)[keyof typeof items] | undefined {
  if (lesson?.version !== 1 || !Object.hasOwn(items, slug)) return;
  const item = items[slug as keyof typeof items];
  return item.title === lesson.title ? item : undefined;
}

// The IM1 keys are terminating decimals. Both callers validate the input with
// numericAnswer first. Compare the typed digits before rounding can hide an error.
function exactValue(text: string, expected: number) {
  function decimal(value: string) {
    const [whole, digits = ""] = value.trim().split(".");
    return [BigInt(whole + digits), BigInt(10) ** BigInt(digits.length)] as const;
  }
  const [top, bottom = "1"] = text.split("/");
  const [a, b] = decimal(top);
  const [c, d] = decimal(bottom);
  const [n, m] = decimal(String(expected));
  return a * d * m === b * c * n;
}

// The answer selects a question. Only the follow-up can check the suspected step.
type Review = (typeof items)[keyof typeof items]["review"];
export function checkpointReview(review: Review, answer: string, previousValue?: number) {
  const { specific } = review;
  const match =
    previousValue === undefined
      ? exactValue(normalizeMathInput(answer), specific.wrong)
      : Math.abs(previousValue - specific.wrong) <= 1e-9;
  return match
    ? {
        title: specific.title,
        source: "source" in specific ? specific.source : "This lesson",
        step: specific,
      }
    : review;
}

export function practiceQuestion(
  item: NonNullable<ReturnType<typeof lessonPractice>>,
  stage: "checkpoint" | "step" | "retry",
  prompt: string,
) {
  const { review } = item;
  if (stage === "checkpoint") return { ...item.checkpoint, hint: review.title };
  if (stage === "retry") return review.retry;
  return prompt === review.specific.prompt ? review.specific : review.step;
}

function measuredArea(prompt: string) {
  const lesson = items["module-11-lesson-8"];
  return prompt === lesson.checkpoint.prompt || prompt === lesson.review.retry.prompt;
}

// Earlier versions of these questions checked the value only.
export function earlierValuePrompt(saved: unknown, current: string) {
  if (current === items["module-1-lesson-6"].review.step.prompt)
    return (
      saved ===
      "A bin holds 8 blue beads and 12 white beads. What fraction of the beads are blue? Enter a decimal."
    );
  if (current === items["module-8-lesson-4"].review.step.prompt)
    return saved === "What decimal factor represents an increase of 8% in one period?";
  // Both sequences end this step at −405. An even power hid a sign error in the earlier one.
  if (current === items["module-8-lesson-5"].review.retry.prompt)
    return saved === "A geometric sequence begins −5, 15, −45. What is the fifth term?";
  return (
    measuredArea(current) &&
    typeof saved === "string" &&
    saved + " Enter a whole number or a decimal." === current
  );
}

export function practiceAnswerCorrect(
  task: { prompt: string; answer: number },
  answer: string,
  value: number,
  originalFormat = false,
  previouslyCorrect = false,
) {
  const text = normalizeMathInput(answer);
  const matches = previouslyCorrect ? value === task.answer : exactValue(text, task.answer);
  if (!originalFormat && task.prompt.endsWith(" Enter a decimal."))
    return matches && !text.includes("/");
  if (!originalFormat && measuredArea(task.prompt)) {
    // Both products require two significant digits. Leading zeros do not count.
    const digits = text.replace(/\D/g, "").replace(/^0+/, "");
    return matches && !text.includes("/") && digits.length === 2;
  }
  // Retain the old tolerance only when checking a saved success.
  return previouslyCorrect ? Math.abs(value - task.answer) <= 1e-9 : matches;
}
