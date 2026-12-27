import { PrerequisiteCheck } from "@/components/courses/PrerequisiteCheck";
import { publicFields, type Stage } from "@/lib/practice/prerequisite-fields";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { PrerequisitePrompt as Prompt } from "@/components/courses/PrerequisitePrompt";
import Link from "next/link";
import { notFound } from "next/navigation";
import lessons from "@/curriculum/prerequisite-lessons.json";
import { links } from "@/curriculum/prerequisite-practice.json";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { enrolledCourses } from "@/lib/courses/catalog";
import { im3PracticeOrigin, type PracticeQuery } from "@/lib/courses/im3-practice";
import { coursePath } from "@/lib/courses/paths";
import { studentPrerequisitePath } from "@/lib/courses/prerequisites";
import { getCourse, isCourseKey } from "@/lib/courses/registry";

function label(code: string) {
  return code.replace(/^\w+\./, code.startsWith("APPC.") ? "Topic " : "Lesson ");
}

const linkStyle = "inline-flex min-h-11 items-center text-primary underline underline-offset-4";

export default async function Prerequisites({
  params,
  searchParams,
}: {
  params: CourseParams;
  searchParams?: Promise<PracticeQuery & { lesson?: string | string[] }>;
}) {
  const { course } = await params;
  if (!isCourseKey(course)) notFound();
  const index = coursePath("student", course, "prerequisites");
  const query = (await searchParams) ?? {};
  const slug = query.lesson;
  const origin = im3PracticeOrigin(query);
  if (origin && (course !== "im3" || slug !== undefined || !origin.target)) notFound();
  const destination = typeof slug === "string" ? studentPrerequisitePath(course, slug) : undefined;
  const { claims, courseKey } = await requireCourse(
    "student",
    params,
    destination ?? index + (origin?.query ?? ""),
  );
  const targets = lessons.filter((row) => row.course === courseKey && row.target);
  const targetCode = origin && links.find((row) => row.to === origin.target)?.target;
  const lesson = targets.find((row) => (origin ? row.code === targetCode : row.slug === slug));
  if ((origin || slug !== undefined) && !lesson) notFound();

  const items = links
    .filter((row) => row.target === lesson?.code && (!origin || row.to === origin.target))
    .map((row) => ({
      ...row,
      earlier: lessons.find((entry) => entry.code === row.source)!,
    }));
  const saved: {
    canSubmit: boolean;
    results: { pair: string; stage: Stage; answers: string[]; correct: boolean[] }[];
  } | null = lesson
    ? await fetchInternalQuery(internal.study.getPrerequisiteAnswers, {
        userId: claims.sub,
        courseKey,
        target: lesson.code,
      })
    : null;
  if (lesson && !saved) notFound();
  function checkAnswers(from: number, to: number, stage: Stage) {
    const pair = from + ">" + to;
    const prior = saved?.results.find((row) => row.pair === pair && row.stage === stage);
    return (
      <PrerequisiteCheck
        key={claims.sub + pair + stage}
        courseKey={courseKey}
        studentId={claims.sub}
        pair={pair}
        stage={stage}
        fields={publicFields(pair, stage)}
        canSubmit={saved?.canSubmit === true}
        prior={prior}
      />
    );
  }
  const access = items.some((row) => row.earlier.course !== courseKey)
    ? await enrolledCourses(claims.sub)
    : [];

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <header className="space-y-2">
        <Link
          href={lesson ? index : `/student/dashboard?course=${courseKey}`}
          className={linkStyle}
        >
          {lesson ? "All prerequisite practice" : "Back to dashboard"}
        </Link>
        <p className="text-muted-foreground">
          {getCourse(courseKey).title}
          {lesson && ` · ${label(lesson.code)}`}
        </p>
        <h1 className="font-display text-3xl font-bold">Prerequisite practice</h1>
        <p>
          {origin
            ? "Check an earlier step. A missed answer alone cannot identify the cause."
            : lesson
              ? "Check the step you missed. Open the worked example if you need help."
              : "Choose a lesson to review a step before you try the lesson skill again."}
        </p>
        <p className="text-sm text-muted-foreground">
          This optional practice does not change your grade or mastery.
          {lesson &&
            " The app checks the answer fields. Show your reasoning and proofs on paper for your teacher."}
        </p>
        {lesson && !saved?.canSubmit && (
          <p>You completed this course. You can review your saved answers.</p>
        )}
      </header>
      {lesson ? (
        <>
          {items.map(
            ({ from, to, earlier, skill, title, check, example, steps, practice, retry }) => (
              <article
                key={`${from}-${to}`}
                className="space-y-5 rounded-xl border bg-card p-5 leading-relaxed"
              >
                <header>
                  <h2 className="font-display text-xl font-semibold">{title}</h2>
                  <p className="text-muted-foreground">
                    {getCourse(earlier.course).title} · {label(earlier.code)}
                  </p>
                </header>
                <section>
                  <h3 className="font-semibold">Check this step</h3>
                  <Prompt question={check} />
                  {checkAnswers(from, to, "check")}
                </section>
                <details className="rounded-lg bg-muted p-3">
                  <summary className="cursor-pointer py-2 font-semibold">Worked example</summary>
                  <p>{example}</p>
                  <ol className="mt-2 list-decimal space-y-2 pl-5">
                    {steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  {earlier.code !== lesson.code &&
                    (earlier.course === courseKey ||
                      access.some((c) => c.courseKey === earlier.course)) && (
                      <Link
                        className={linkStyle}
                        href={coursePath("student", earlier.course, `lesson/${earlier.slug}`)}
                      >
                        Review {getCourse(earlier.course).title} · {label(earlier.code)}
                      </Link>
                    )}
                </details>
                <section>
                  <h3 className="font-semibold">Try it</h3>
                  <p>{practice}</p>
                  {checkAnswers(from, to, "practice")}
                </section>
                <section className="space-y-2 border-t pt-4">
                  <h3 className="font-semibold">Return to the lesson skill</h3>
                  <p className="text-sm text-muted-foreground">
                    {skill.replace(/^\d+[a-z]+: /, "")}
                  </p>
                  <Prompt question={retry} />
                  {checkAnswers(from, to, "retry")}
                </section>
              </article>
            ),
          )}
          <Link
            href={
              origin
                ? coursePath("student", courseKey, "practice/skills") + origin.query
                : coursePath("student", courseKey, `lesson/${lesson.slug}`)
            }
            className={linkStyle}
          >
            {origin ? `Return to question ${origin.form + 1}` : `Return to ${label(lesson.code)}`}
          </Link>
        </>
      ) : (
        <ul className="divide-y">
          {targets.map((target) => (
            <li key={target.code}>
              <Link
                className="block py-3 hover:underline"
                href={studentPrerequisitePath(courseKey, target.slug)!}
              >
                <span className="font-semibold text-primary">{label(target.code)}</span>
                <span className="block">
                  {links
                    .filter((row) => row.target === target.code)
                    .map((row) => row.title)
                    .join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
