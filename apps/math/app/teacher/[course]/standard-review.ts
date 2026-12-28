import im1Reviews from "@/curriculum/im1/standard-review.json";
import im2Reviews from "@/curriculum/im2/standard-review.json";
import { coursePath } from "@/lib/courses/paths";

export function standardReviewPath(course: string, standard: string) {
  const reviews = course === "im1" ? im1Reviews : course === "im2" ? im2Reviews : undefined;
  const code = standard.replace(/^HS(?=[AFGNS]-)/, "");
  if (!reviews || !Object.hasOwn(reviews, code)) return;
  const assessments = coursePath("teacher", course, "assessments");
  return `${assessments}?standard=${encodeURIComponent(code)}&form=review&view=key`;
}
