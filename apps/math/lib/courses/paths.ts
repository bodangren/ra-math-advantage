import { getCourse } from "./registry";

export function coursePath(role: "student" | "teacher", courseKey: string, rest: string) {
  const course = getCourse(courseKey);
  return `/${role}/${course.courseKey}/${rest.replace(/^\/+/, "")}`;
}
