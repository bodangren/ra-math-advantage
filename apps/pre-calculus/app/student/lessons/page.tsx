import Link from "next/link";
import type { FunctionReturnType } from "convex/server";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

const historyPath = "/student/lessons?view=history";

function time(value: number) {
  const date = new Date(value);
  if (!Number.isSafeInteger(value) || value <= 0 || !Number.isFinite(date.getTime()))
    return "Time unavailable";
  const iso = date.toISOString();
  return <time dateTime={iso}>{iso.slice(0, 19).replace("T", " ")} UTC</time>;
}

export default async function LessonsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[]; cursor?: string | string[] }>;
}) {
  const claims = await requireStudentSessionClaims("/student/lessons");
  const { view, cursor } = await searchParams;
  if (view === "history") {
    const result: FunctionReturnType<typeof internal.course.getStudentResponses> | null =
      await fetchInternalQuery(internal.course.getStudentResponses, {
        learnerId: claims.sub,
        paginationOpts: { cursor: typeof cursor === "string" ? cursor : null, numItems: 10 },
      }).catch(() => null);
    return (
      <main className="max-w-4xl mx-auto p-6">
        <Link className="underline" href="/student/lessons">
          All lessons
        </Link>
        <h1 className="mt-6">My written work</h1>
        <p>
          These submissions include earlier lesson versions. An earlier score does not give credit
          for a new version.
        </p>
        <p>Times use Coordinated Universal Time (UTC).</p>
        {cursor && (
          <Link className="underline" href={historyPath}>
            Newest submissions
          </Link>
        )}
        {!result ? (
          <p role="alert">Could not open your written work. Open the lessons page and try again.</p>
        ) : (
          <>
            {result.page.length === 0 && <p className="my-4">No written work on this page.</p>}
            {result.page.map((row) => (
              <article
                key={row._id}
                className="rounded-panel border border-subtle p-4 my-6 space-y-3 break-words"
              >
                <h2>
                  {row.topic} {row.lessonTitle} — {row.phaseTitle}
                </h2>
                <p>
                  {row.version === null
                    ? "Version unavailable"
                    : `Version ${row.version} · ${row.current ? "Current lesson" : "Earlier lesson"}`}
                </p>
                <p>Submitted {time(row.createdAt)}</p>
                {row.prompts.length > 0 ? (
                  <details>
                    <summary className="cursor-pointer font-semibold">Original prompt</summary>
                    {row.prompts.map((prompt, i) => (
                      <LessonMarkdownRenderer
                        key={i}
                        content={prompt}
                        className="overflow-x-auto"
                      />
                    ))}
                  </details>
                ) : (
                  <p>The original prompt is unavailable.</p>
                )}
                <h3>Your response</h3>
                <p className="whitespace-pre-wrap">{row.response}</p>
                {row.score === undefined || row.maxScore === undefined ? (
                  <p>Awaiting teacher review</p>
                ) : (
                  <>
                    <p>
                      Score {row.score}/{row.maxScore}
                    </p>
                    {row.gradedAt !== undefined && <p>Last graded {time(row.gradedAt)}</p>}
                  </>
                )}
                {row.feedback && (
                  <>
                    <h3>Teacher feedback</h3>
                    <p className="whitespace-pre-wrap">{row.feedback}</p>
                  </>
                )}
              </article>
            ))}
            {!result.isDone && (
              <Link
                href={historyPath + "&cursor=" + encodeURIComponent(result.continueCursor)}
                className="underline"
              >
                Older submissions
              </Link>
            )}
          </>
        )}
      </main>
    );
  }
  const lessons: { id: string; topic: string; title: string }[] = await fetchInternalQuery(
    internal.course.getLessons,
    { learnerId: claims.sub },
  );
  return (
    <main className="max-w-content mx-auto p-6">
      <h1>Course lessons</h1>
      <Link className="underline" href={historyPath}>
        My written work
      </Link>
      <p>Open a lesson. Read each phase. Submit your work for teacher review.</p>
      {lessons.length === 0 && (
        <p>No lessons are published. Ask your teacher to publish the course.</p>
      )}
      <ul className="grid gap-3 mt-6">
        {lessons.map((lesson) => (
          <li key={lesson.id}>
            <Link className="underline" href={`/student/lessons/${lesson.topic}`}>
              {lesson.topic} {lesson.title}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
