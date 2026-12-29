import { outcomeText } from "@/lib/practice/outcome";
import { readStudentLessons } from "@/components/precalc/read";
import { studentLessonText } from "@/lib/precalc/lesson-source";
import Link from "next/link";
import type { FunctionReturnType } from "convex/server";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { notFound } from "next/navigation";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

const historyPath = "/student/precalc/lesson?view=history";

function time(value: number) {
  const date = new Date(value);
  if (!Number.isSafeInteger(value) || value <= 0 || !Number.isFinite(date.getTime()))
    return "Time unavailable";
  const iso = date.toISOString();
  return <time dateTime={iso}>{iso.slice(0, 19).replace("T", " ")} UTC</time>;
}

export const metadata = { title: "Course lessons" };

export default async function LessonsPage({
  params,
  searchParams,
}: {
  params: CourseParams;
  searchParams: Promise<{ view?: string | string[]; cursor?: string | string[] }>;
}) {
  const { claims, courseKey } = await requireCourse("student", params, "/student/precalc/lesson");
  if (courseKey !== "precalc") notFound();
  const { view, cursor } = await searchParams;
  if (view === "history") {
    const result: FunctionReturnType<typeof internal.precalc.course.getStudentResponses> | null =
      await fetchInternalQuery(internal.precalc.course.getStudentResponses, {
        learnerId: claims.sub,
        paginationOpts: { cursor: typeof cursor === "string" ? cursor : null, numItems: 10 },
      }).catch(() => null);
    return (
      <main className="max-w-4xl mx-auto p-6">
        <Link className="underline" href="/student/precalc/lesson">
          All lessons
        </Link>
        <h1 className="mt-6">My written work</h1>
        <p>
          These submissions include earlier lesson versions. An earlier result does not give credit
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
                        content={studentLessonText(row.topic, row.phaseTitle, prompt)}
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
                    <p>{outcomeText(row.score, row.maxScore)}</p>
                    {row.gradedAt !== undefined && <p>Last reviewed {time(row.gradedAt)}</p>}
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
  const lessons = await readStudentLessons(claims.sub);
  const resume = lessons.find((lesson) => lesson.resume);
  const reviewUnits = new Set(
    lessons.flatMap((lesson) => (lesson.beforeStart ? [Number(lesson.topic.split(".")[0])] : [])),
  );
  // The class starts at a later unit. Show the earlier units last.
  const units = [1, 2, 3, 4].sort(
    (a, b) => Number(reviewUnits.has(a)) - Number(reviewUnits.has(b)),
  );
  return (
    <main className="max-w-content mx-auto px-4 py-6 sm:px-6">
      <h1 className="mb-2 text-2xl font-semibold">Course lessons</h1>
      <Link className="underline" href={historyPath}>
        My written work
      </Link>
      {lessons.length === 0 ? (
        <p>No lessons are published. Ask your teacher to publish the course.</p>
      ) : resume ? (
        <div className="my-6">
          <Link
            className="btn-primary inline-block"
            href={`/student/precalc/lesson/${resume.topic}`}
          >
            Continue with Topic {resume.topic}
          </Link>
          <p className="mt-2">{resume.title}</p>
        </div>
      ) : (
        <p className="mt-6">You submitted all reflections. Choose a topic to review.</p>
      )}
      {units.map((unit) => {
        const topics = lessons.filter((lesson) => lesson.topic.startsWith(unit + "."));
        return (
          topics.length > 0 && (
            <section key={unit} className="mt-8">
              <h2 className="mb-3 text-xl font-semibold">
                Unit {unit}
                {reviewUnits.has(unit) && " · Review"}
              </h2>
              <ul className="divide-y divide-subtle rounded-panel border border-subtle bg-panel px-4">
                {topics.map((lesson) => (
                  <li
                    key={lesson.id}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2"
                  >
                    <Link
                      className="inline-flex min-h-11 items-center underline"
                      href={`/student/precalc/lesson/${lesson.topic}`}
                      prefetch={false}
                    >
                      {lesson.topic} {lesson.title}
                    </Link>
                    <span className="text-sm text-text-secondary">
                      Reflection {lesson.reflection.toLowerCase()}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )
        );
      })}
    </main>
  );
}
