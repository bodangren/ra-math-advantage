import Link from "next/link";
import { teacherReview } from "../review";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { TeacherCourse } from "@/components/course/TeacherCourse";
export default async function TeacherDashboard() {
  const claims = await requireTeacherSessionClaims("/teacher/dashboard");
  const [data, topic11Candidates] = await Promise.all([
    teacherReview(claims.sub),
    fetchInternalQuery(internal.course.getTopic11TeacherCandidates, { teacherId: claims.sub }),
  ]);
  return (
    <main className="max-w-4xl mx-auto p-4 sm:p-6">
      <h1>Teacher dashboard</h1>
      <nav aria-label="Teacher tools" className="mb-4 flex flex-wrap gap-x-4 gap-y-2">
        <Link href="/teacher/classes" className="underline">
          Classes
        </Link>
        <Link href="/teacher/gradebook" className="underline">
          Open gradebook
        </Link>
        <Link href="/teacher/assessments" className="underline">
          Tests and retakes
        </Link>
        <Link href="/teacher/assessments#standards" className="underline">
          Written skill checks
        </Link>
        <Link href="/teacher/modeling" className="underline">
          Free-response practice
        </Link>
      </nav>
      <TeacherCourse data={data} topic11Candidates={topic11Candidates} />
    </main>
  );
}
