import Link from "next/link";
import { teacherReview } from "./review";
import { requireCourse } from "@/lib/courses/access";
import { notFound } from "next/navigation";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { TeacherCourse } from "@/components/precalc/course/TeacherCourse";
export default async function TeacherDashboard({
  params,
}: {
  params: Promise<{ course: string }>;
}) {
  const { claims, courseKey } = await requireCourse("teacher", params, "/teacher/precalc/review");
  if (courseKey !== "precalc") notFound();
  const [data, topic11Candidates] = await Promise.all([
    teacherReview(claims.sub),
    fetchInternalQuery(internal.precalc.course.getTopic11TeacherCandidates, {
      teacherId: claims.sub,
    }),
  ]);
  return (
    <main className="max-w-4xl mx-auto p-4 sm:p-6">
      <h1 className="mb-2 font-display text-3xl font-bold">Review AP Precalculus work</h1>
      <nav aria-label="Teacher tools" className="mb-4 flex flex-wrap gap-x-4 gap-y-2">
        <Link href="/teacher/classes" className="underline">
          Classes
        </Link>
        <Link href="/teacher/precalc/review/gradebook" className="underline">
          Student responses
        </Link>
        <Link className="underline" href="/teacher/precalc/assessments">
          Tests and retakes
        </Link>
        <Link className="underline" href="/teacher/precalc/assessments#standards">
          Written skill checks
        </Link>
        <Link className="underline" href="/teacher/precalc/modeling">
          Free-response practice
        </Link>
      </nav>
      <TeacherCourse data={data} topic11Candidates={topic11Candidates} />
    </main>
  );
}
