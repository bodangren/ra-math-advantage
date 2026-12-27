import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { ClassWithLessons } from "@/convex/teacher/lessonAssignment";
import { ClassSetup } from "./ClassSetup";

export default async function Classes({
  searchParams,
}: {
  searchParams: Promise<{ classId?: string | string[]; course?: string }>;
}) {
  const teacher = await requireTeacherSessionClaims("/teacher/classes");
  const sections: ClassWithLessons[] = await fetchInternalQuery(
    internal.teacher.lessonAssignment.getTeacherClassesWithLessons,
    { userId: teacher.sub, allCourses: true },
  );
  const activeCourses: string[] = await fetchInternalQuery(internal.auth.listActiveCourses, {
    teacherProfileId: teacher.sub,
  });
  const { classId: requested, course } = await searchParams;
  // The teacher index returns active classes in creation order.
  const active = sections
    .map(({ classId, className, courseKey }) => ({ classId, className, courseKey }))
    .reverse();
  const selected =
    requested === undefined
      ? active.find((s) => !course || s.courseKey === course)
      : active.find((s) => s.classId === requested);
  return (
    <div className="mx-auto max-w-4xl py-8">
      <h1 className="font-display text-3xl font-bold">Classes</h1>
      <p className="mt-2 mb-6">Create a class, add students and assign lessons.</p>
      <ClassSetup
        key={selected?.classId ?? ""}
        activeCourses={activeCourses}
        initialCourse={selected?.courseKey ?? course}
        initial={active}
        initialClassId={selected?.classId ?? ""}
      />
    </div>
  );
}
