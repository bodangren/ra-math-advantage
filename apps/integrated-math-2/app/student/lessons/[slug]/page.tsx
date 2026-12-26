import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { LearningSession } from "@/components/lesson/LearningSession";
import { LessonChecks } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "@/lib/lesson-checks";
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
  const lesson = await fetchInternalQuery(internal.learning.getLesson, {
    userId: claims.sub as Id<"profiles">,
    slug,
    ...(assignmentId ? { assignmentId } : {}),
  });
  if (!lesson) notFound();
  const match = /^module-(\d+)-lesson-(\d+)$/.exec(slug);
  const worksheet = match
    ? `/curriculum/worksheets/Int2_${match[1].padStart(2, "0")}${match[2].padStart(2, "0")}_practice.pdf`
    : null;
  return (
    <article key={`${lesson.slug}:${lesson.assignmentId}`} className="max-w-4xl mx-auto px-6 py-12">
      <Link href="/student/dashboard">My lessons</Link>
      <p className="mt-4 [overflow-wrap:anywhere]">{lesson.className}</p>
      <h1 className="text-3xl font-display my-6">{lesson.title}</h1>
      <div id="lesson-work" tabIndex={-1}>
        <LearningSession lesson={lesson} />
      </div>
      {worksheet && (
        <p className="my-6">
          <a className="underline" href={worksheet} target="_blank" rel="noreferrer">
            Open the original worksheet and figures (PDF)
          </a>
        </p>
      )}
      <LessonChecks checks={lessonChecks[lesson.slug]} returnId="lesson-work" />
    </article>
  );
}
