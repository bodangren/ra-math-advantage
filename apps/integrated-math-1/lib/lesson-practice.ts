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
