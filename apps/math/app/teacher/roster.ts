import { notFound, redirect } from "next/navigation";
import { enrolledCourses } from "@/lib/courses/catalog";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { rosterFilter, type RosterFilter } from "@/components/teacher/TeacherRosterFilter";
import { requireTeacherSessionClaims } from "@/lib/auth/server";

// Check enrollment and activity against the same time for every read on this page.
export async function teacherRosterScope(classId?: string) {
  const claims = await requireTeacherSessionClaims("/auth/login");
  return { userId: claims.sub, now: Date.now(), ...(classId && { classId }) };
}

// Each read checks the teacher's current access. Do not display a partial or mixed class.
export async function readProgressReport<
  K extends "students" | "rows",
  T extends Record<K, unknown[]> & { reportStudentIds?: string[]; reportVersionIds?: string[] },
>(key: K, read: (reportStart: number) => Promise<T | null>): Promise<T | null> {
  const first = await read(0);
  if (!first?.reportStudentIds) return first;
  const rows = [...first[key]];
  const same = (a: string[] | undefined, b: string[] | undefined) =>
    a && b && a.length === b.length && a.every((value, i) => value === b[i]);
  while (rows.length < first.reportStudentIds.length) {
    const next = await read(rows.length);
    if (
      !next ||
      !next[key].length ||
      !same(first.reportStudentIds, next.reportStudentIds) ||
      !same(first.reportVersionIds, next.reportVersionIds)
    )
      return null;
    rows.push(...next[key]);
  }
  return { ...first, [key]: rows };
}

// The dashboard, roster and gradebook use global routes. Resolve their course before any report reads.
export async function teacherReportScope(search?: RosterFilter) {
  const query = rosterFilter(search);
  const base = await teacherRosterScope(query.classId);
  const courses = await enrolledCourses(base.userId);
  // The dashboard shows the first steps to a teacher without a class.
  if (!courses.length) redirect("/teacher/dashboard");
  let key = search?.course;
  if (key === undefined && query.classId && courses.length > 1) {
    const classes: { classId: string; courseKey: string }[] = await fetchInternalQuery(
      internal.teacher.lessonAssignment.getTeacherClassesWithLessons,
      { userId: base.userId, allCourses: true, titlesForClassId: null },
    );
    key = classes.find((c) => c.classId === query.classId)?.courseKey;
  }
  const course =
    key === undefined
      ? (courses.find((c) => c.courseKey === "im3") ?? courses[0])
      : courses.find((c) => c.courseKey === key);
  if (!course) notFound();
  const { courseKey } = course;
  // Preserve the legacy IM3 report contract for schools with unkeyed classes.
  const scope = courseKey === "im3" ? base : { ...base, courseKey };
  const filter: RosterFilter = courseKey === "im3" ? query : { ...query, course: courseKey };
  return { course, query, scope, filter };
}

export const moduleCounts = { im1: 14, im2: 13, im3: 9, precalc: 4 };
