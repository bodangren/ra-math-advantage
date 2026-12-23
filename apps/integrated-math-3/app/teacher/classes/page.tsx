import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { ClassWithLessons } from "@/convex/teacher/lessonAssignment";
import { ClassSetup } from "./ClassSetup";

export default async function Classes() {
  const teacher = await requireTeacherSessionClaims("/teacher/classes");
  const sections: ClassWithLessons[] = await fetchInternalQuery(
    internal.teacher.lessonAssignment.getTeacherClassesWithLessons,
    { userId: teacher.sub },
  );
  return (
    <div className="mx-auto max-w-4xl py-8">
      <h1 className="font-display text-3xl font-bold">Classes</h1>
      <p className="mt-2 mb-6">Create a class, add students and assign lessons.</p>
      <ClassSetup initial={sections.map(({ classId, className }) => ({ classId, className }))} />
    </div>
  );
}
