import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { LearningSession } from "@/components/lesson/LearningSession";
import { LessonChecks } from "@math-platform/lesson-renderer/components";
import { worksheetNote, worksheetPath } from "@/lib/student-directions";
import { lessonChecks } from "@/lib/lesson-checks";
import { assignedLessons, lessonPath } from "@/lib/assigned-lessons";
export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ assignmentId?: string | string[] }>;
}) {
  const { slug } = await params;
  const assignmentId = (await searchParams)?.assignmentId;
  if (
    assignmentId !== undefined &&
    (typeof assignmentId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(assignmentId))
  )
    notFound();
  const suffix = assignmentId ? `?assignmentId=${assignmentId}` : "";
  const claims = await requireStudentSessionClaims(
    `/student/lessons/${encodeURIComponent(slug)}${suffix}`,
  );
  const userId = claims.sub as Id<"profiles">;
  const lesson = await fetchInternalQuery(internal.learning.getLesson, {
    userId,
    slug,
    ...(assignmentId ? { assignmentId } : {}),
  });
  if (!lesson) notFound();
  const finished = lesson.phases.length > 0 && lesson.phases.every((phase) => phase.completed);
  // While a question is open, use document navigation for the unsaved answer warning.
  const DashboardLink = finished ? Link : "a";
  let nextLesson;
  if (finished) {
    // A failed suggestion must leave the saved lesson and dashboard link available.
    const lessons = await assignedLessons(userId).catch(() => []);
    const index = lessons.findIndex((row) => row.assignmentId === lesson.assignmentId);
    const current = lessons[index];
    if (current && current.completed === current.total) {
      const next = lessons.find(
        (row, i) => i > index && row.classId === current.classId && row.completed < row.total,
      );
      if (next) nextLesson = { title: next.title, href: lessonPath(next) };
    }
  }
  const match = /^module-(\d+)-lesson-(\d+)$/.exec(slug);
  const worksheet = match ? worksheetPath(Number(match[1]), Number(match[2])) : null;
  const note = match ? worksheetNote(Number(match[1]), Number(match[2])) : "";
  return (
    <article
      key={`${claims.sub}:${lesson.slug}:${lesson.assignmentId}`}
      className="max-w-4xl mx-auto px-6 py-12"
    >
      <DashboardLink className="underline" href="/student/dashboard">
        My lessons
      </DashboardLink>
      <p className="mt-4 [overflow-wrap:anywhere]">{lesson.className}</p>
      <h1 className="text-3xl font-display my-6">{lesson.title}</h1>
      <div id="lesson-work" tabIndex={-1}>
        <LearningSession userId={claims.sub} lesson={lesson} nextLesson={nextLesson} />
      </div>
      {worksheet && (
        <p className="my-6">
          {note && <span className="mb-2 block">{note}</span>}
          <a className="underline" href={worksheet} target="_blank" rel="noreferrer">
            Open the original worksheet and figures (PDF)
          </a>
        </p>
      )}
      <LessonChecks checks={lessonChecks[lesson.slug]} returnId="lesson-work" />
    </article>
  );
}
