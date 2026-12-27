import { normalizeMathInput } from "@math-platform/practice-core";
import items from "../../../curriculum/im1/lesson-practice.json";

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
  const text = normalizeMathInput(answer);
  const match =
    (previousValue === undefined
      ? exactValue(text, specific.wrong)
      : Math.abs(previousValue - specific.wrong) <= 1e-9) ||
    ("alsoWrong" in specific && exactValue(text, specific.alsoWrong));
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

// These earlier questions use different data but have the same answers.
export function earlierPracticeExplanation(saved: unknown, current: string) {
  if (
    current === items["module-13-lesson-3"].review.retry.prompt &&
    saved ===
      "Rotate (−4, 2) by 90° counterclockwise about (1, −3). Find the y-coordinate of the image."
  )
    return "The offset (−5, 5) rotates to (−5, −5). Add (1, −3) to get (−4, −8).";
  const histogram = items["module-9-lesson-2"].review;
  if (
    current === histogram.specific.prompt &&
    saved === "Six observations are 3, 4, 4, 6, 6 and 8. How many observations satisfy 4 ≤ x < 6?"
  )
    return "Include both observations of 4. Exclude both observations of 6. The count is 2.";
  if (
    current === histogram.retry.prompt &&
    saved ===
      "A histogram shows lengths in meters. The data are 0.9, 1.0, 1.2, 1.2, 1.8, 2.0 and 2.4. What is the frequency of the interval 1 ≤ L < 2?"
  )
    return "Count 1.0, 1.2, 1.2 and 1.8. Exclude 2.0 at the upper bound. The frequency is 4.";
  const compound = items["module-6-lesson-3"];
  const system = items["module-7-lesson-5"];
  if (
    current === compound.checkpoint.prompt &&
    saved === "How many integers x satisfy −7 < 2x + 1 ≤ 5?"
  )
    return "Subtract 1 from all three parts. Divide by 2 to get −4 < x ≤ 2. The integers are −3, −2, −1, 0, 1 and 2.";
  if (
    current === compound.review.step.prompt &&
    saved === "How many integers are in the interval 3 ≤ x < 7?"
  )
    return "The integers are 3, 4, 5 and 6. The interval contains 4 integers.";
  if (
    current === compound.review.retry.prompt &&
    saved === "How many integers n satisfy 1 ≤ 3n − 2 < 10?"
  )
    return "Adding 2 gives 3 ≤ 3n < 12. Division by 3 gives 1 ≤ n < 4. The integers are 1, 2 and 3.";
  if (
    current === system.checkpoint.prompt &&
    saved === "For x = 2, how many integer values of y satisfy both y > x − 1 and 2x + y ≤ 9?"
  )
    return "At x = 2 the conditions are y > 1 and y ≤ 5. The overlap contains 2, 3, 4 and 5. There are 4 values.";
  if (
    current === system.review.retry.prompt &&
    saved === "For x = 3, how many integer values of y satisfy both y ≥ 2x − 5 and x + y < 10?"
  )
    return "The conditions become y ≥ 1 and y < 7. The integers 1 through 6 satisfy both. There are 6 values.";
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
