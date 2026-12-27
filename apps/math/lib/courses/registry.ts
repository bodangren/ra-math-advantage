import {
  buildCourseId,
  MATH_COURSES,
  type MathCourse,
} from "@math-platform/math-content/knowledge-space";

export type CourseEntry = Readonly<{
  courseKey: MathCourse;
  title: string;
  sequence: number;
  themeKey: MathCourse;
  unitLabel: "Module" | "Unit";
  graphCourseNodeId: string;
}>;

const titles: Record<MathCourse, string> = {
  im1: "Integrated Math 1",
  im2: "Integrated Math 2",
  im3: "Integrated Math 3",
  precalc: "AP Precalculus",
};

export const COURSES: readonly CourseEntry[] = MATH_COURSES.map((courseKey, index) => ({
  courseKey,
  title: titles[courseKey],
  sequence: index + 1,
  themeKey: courseKey,
  unitLabel: courseKey === "precalc" ? "Unit" : "Module",
  graphCourseNodeId: buildCourseId(courseKey),
}));

export function isCourseKey(value: unknown): value is MathCourse {
  return MATH_COURSES.some((key) => key === value);
}

export function getCourse(courseKey: string): CourseEntry {
  const course = COURSES.find((c) => c.courseKey === courseKey);
  if (!course) throw new Error("Unknown math course.");
  return course;
}
