import lessons from "@/curriculum/prerequisite-lessons.json";
import { coursePath } from "./paths";

// A lesson slug alone cannot identify a course. Only link to a direct target.
export function studentPrerequisitePath(course: string, lessonSlug: string) {
  if (!lessons.some((row) => row.course === course && row.slug === lessonSlug && row.target))
    return undefined;
  return coursePath("student", course, `prerequisites?lesson=${encodeURIComponent(lessonSlug)}`);
}
