import Link from "next/link";
import { StudentControls, type TeacherData } from "@/components/course/TeacherCourse";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export default async function TeacherStudent({ params }: { params: Promise<{ student: string }> }) {
  const { student } = await params;
  const claims = await requireTeacherSessionClaims(
    "/teacher/students/" + encodeURIComponent(student),
  );
  const data: TeacherData | null = await fetchInternalQuery(internal.course.getTeacherData, {
    teacherId: claims.sub,
    studentId: student,
  }).catch(() => null);
  const learner = data?.students.find((item) => item.id === student);
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <Link href="/teacher/dashboard" className="underline">
        Teacher dashboard
      </Link>
      <h1>Student settings</h1>
      {data && learner ? (
        <>
          <p>
            {learner.name} ({learner.username})
          </p>
          <Link href={"/teacher/gradebook/" + encodeURIComponent(student)} className="underline">
            Written responses
          </Link>
          <StudentControls key={student} data={data} student={learner} />
        </>
      ) : (
        <p role="alert">Could not open this student. Check the class roster.</p>
      )}
    </main>
  );
}
