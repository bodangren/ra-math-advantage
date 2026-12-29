import Link from "next/link";
import { teacherReview } from "../review";
import { requireCourse } from "@/lib/courses/access";
import { notFound } from "next/navigation";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { TeacherCourse } from "@/components/precalc/course/TeacherCourse";
export default async function GradebookPage({ params }: { params: Promise<{ course: string }> }) {
  const { claims, courseKey } = await requireCourse(
    "teacher",
    params,
    "/teacher/precalc/review/gradebook",
  );
  if (courseKey !== "precalc") notFound();
  const [data, topic11Candidates] = await Promise.all([
    teacherReview(claims.sub),
    fetchInternalQuery(internal.precalc.course.getTopic11TeacherCandidates, {
      teacherId: claims.sub,
    }),
  ]);
  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="mb-2 font-display text-3xl font-bold">Student responses</h1>
      <Link href="/teacher/precalc/review" className="underline">
        Review AP Precalculus work
      </Link>
      <TeacherCourse data={data} topic11Candidates={topic11Candidates} gradebook />
    </main>
  );
}
