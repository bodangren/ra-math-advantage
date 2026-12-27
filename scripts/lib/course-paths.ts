import type { MathCourse } from "@math-platform/math-content/knowledge-space";

export const COURSE_CURRICULUM_PATHS: Record<MathCourse, string> = {
  im1: "apps/math/curriculum/im1",
  im2: "apps/math/curriculum/im2",
  im3: "apps/math/curriculum/im3",
  precalc: "apps/math/curriculum/precalc",
};

export function courseCurriculumPath(course: MathCourse): string {
  return COURSE_CURRICULUM_PATHS[course];
}
