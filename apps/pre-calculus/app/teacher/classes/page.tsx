import Link from "next/link";
import { ClassSetup } from "@/components/course/TeacherCourse";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export default async function Classes() {
  const claims = await requireTeacherSessionClaims("/teacher/classes");
  const data = await fetchInternalQuery(internal.course.getTeacherData, {
    teacherId: claims.sub,
    view: "classes",
  });
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <Link href="/teacher/dashboard" className="underline">
        Teacher dashboard
      </Link>
      <h1>Classes</h1>
      <ClassSetup data={data} />
    </main>
  );
}
