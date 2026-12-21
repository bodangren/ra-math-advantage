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
