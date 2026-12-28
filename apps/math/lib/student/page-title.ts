import { getCourse, isCourseKey } from "@/lib/courses/registry";

/** Names a lesson tab from its address, for example "Lesson 6.2 · Integrated Math 3". */
export function lessonPageTitle(course: string, slug: string) {
  if (!isCourseKey(course)) return "Lesson";
  const match = /^module-(\d+)-lesson-(\d+)$/.exec(slug) ?? /^(\d+)[.-](\d+)(?:-|$)/.exec(slug);
  const label = course === "precalc" ? "Topic" : "Lesson";
  return `${match ? `${label} ${match[1]}.${match[2]}` : "Lesson"} · ${getCourse(course).title}`;
}

export function coursePageTitle(course: string, name: string) {
  return isCourseKey(course) ? `${name} · ${getCourse(course).title}` : name;
}
