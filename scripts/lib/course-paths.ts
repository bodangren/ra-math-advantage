import type { MathCourse } from "@math-platform/math-content/knowledge-space";

export const COURSE_CURRICULUM_PATHS: Record<MathCourse, string> = {
  im1: "apps/integrated-math-1/curriculum",
  im2: "apps/integrated-math-2/curriculum",
  im3: "apps/math/curriculum/im3",
  precalc: "apps/pre-calculus/curriculum",
};

export function courseCurriculumPath(course: MathCourse): string {
  return COURSE_CURRICULUM_PATHS[course];
}
