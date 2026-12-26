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

// The answer selects a question. Only the follow-up can check the suspected step.
type Review = (typeof items)[keyof typeof items]["review"];
export function checkpointReview(review: Review, value: number) {
  const { specific } = review;
  return Math.abs(value - specific.wrong) <= 1e-9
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

// Only the earlier copies of these two questions used a value-only check.
export function earlierAreaPrompt(saved: unknown, current: string) {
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
) {
  if (!originalFormat && measuredArea(task.prompt)) {
    // Both products require two significant digits. Leading zeros do not count.
    const digits = answer.replace(/\D/g, "").replace(/^0+/, "");
    return value === task.answer && !answer.includes("/") && digits.length === 2;
  }
  return Math.abs(value - task.answer) <= 1e-9;
}
