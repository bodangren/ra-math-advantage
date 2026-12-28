import { coursePath } from "@/lib/courses/paths";
import { isCourseKey } from "@/lib/courses/registry";
export const studentSkillsPath = coursePath("student", "im3", "knowledge-state");

/** Returns the student dashboard route path. */
export function studentDashboardPath(courseKey?: string) {
  return isCourseKey(courseKey) ? `/student/dashboard?course=${courseKey}` : "/student/dashboard";
}

/** Returns a dashboard anchor link targeting a specific unit section. */
export function studentUnitAnchor(unitNumber: number) {
  return `${studentDashboardPath()}#unit-${unitNumber}`;
}

/** Returns the student lesson route path for the given slug. */
export function studentLessonPath(slug: string, courseKey = "im3") {
  return coursePath("student", courseKey, `lesson/${slug}`);
}

/** Returns the student lesson phase route path with query parameter. */
export function studentLessonPhasePath(slug: string, phaseNumber: number) {
  return `${studentLessonPath(slug)}?phase=${phaseNumber}`;
}

/** Only a single lesson slug can open a staff preview. */
export function teacherPreviewPath(pathname: string) {
  const match = /^\/student\/(\w+)\/lesson\/([\w-]+(?:\.[\w-]+)*)\/?$/.exec(pathname);
  return match && isCourseKey(match[1])
    ? coursePath("teacher", match[1], `lesson/${match[2]}`)
    : null;
}
