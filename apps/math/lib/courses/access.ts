import { notFound, redirect } from "next/navigation";
import { requireStudentSessionClaims, requireTeacherSessionClaims } from "@/lib/auth/server";
import { availableCourses, enrolledCourses, publishedCourses } from "./catalog";

export type CourseParams = Promise<{ course: string }>;

export async function requirePublishedCourse(params: CourseParams) {
  const { course } = await params;
  if (!availableCourses.some((entry) => entry.courseKey === course)) notFound();
  const current = (await publishedCourses()).find((entry) => entry.courseKey === course);
  if (!current) notFound();
  return current;
}

// A page can run before its layout. Check access before every protected read or mutation.
export async function requireCourse(
  role: "student" | "teacher",
  params: CourseParams,
  destination: string,
) {
  const { course } = await params;
  if (destination.startsWith("/student/im3/") && course !== "im3") notFound();
  const current = availableCourses.find((entry) => entry.courseKey === course);
  if (!current) notFound();
  const claims =
    role === "student"
      ? await requireStudentSessionClaims(destination)
      : await requireTeacherSessionClaims(destination);
  const courses = await enrolledCourses(claims.sub);
  const enrollment = courses.find((entry) => entry.courseKey === course);
  if (!enrollment) redirect(`/${role}/dashboard`);
  return {
    claims,
    courseKey: current.courseKey,
    unitLabel: current.unitLabel,
    completed: enrollment.completed === true,
  };
}
