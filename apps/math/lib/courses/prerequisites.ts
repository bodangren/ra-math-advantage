import lessons from "@/curriculum/prerequisite-lessons.json";
import { coursePath } from "./paths";

// Only these Independent examples score the reference angle separately from the cosine.
export const referenceAnglePair = "1005-840";
export function referenceAngleReview(pair: unknown, review: unknown) {
  if (
    pair === referenceAnglePair &&
    typeof review === "string" &&
    ["6", "10", "11"].includes(review)
  )
    return review;
}

// A lesson slug alone cannot identify a course. Only link to a direct target.
export function studentPrerequisitePath(course: string, lessonSlug: string) {
  if (!lessons.some((row) => row.course === course && row.slug === lessonSlug && row.target))
    return undefined;
  return coursePath("student", course, `prerequisites?lesson=${encodeURIComponent(lessonSlug)}`);
}
