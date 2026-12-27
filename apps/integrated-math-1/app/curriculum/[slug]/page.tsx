import { LessonChecks } from "@math-platform/lesson-renderer/components";
import { lessonChecks as early } from "@/lib/lesson-checks-1-5";
import { lessonChecks as middle } from "@/lib/lesson-checks-6-9";
import { lessonChecks as later } from "@/lib/lesson-checks-10-14";
import { lessonPractice } from "@/lib/lesson-practice";
import { LessonPractice } from "@/components/student/LessonPractice";
import { notFound } from "next/navigation";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";
import type { FunctionReturnType } from "convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { requireServerSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

import blueprints from "@/curriculum/skill-graph/blueprints.json";

function TranslationPracticePreview() {
  const blueprint = blueprints.blueprints.find(
    (item) => item.generatorKey === "1-1-verbal-to-numerical",
  );
  const worked = blueprint?.workedExampleSpec?.rendererProps?.template;
  const guided = blueprint?.guidedPracticeSpec?.rendererProps?.template;
  const independent = blueprint?.independentPracticeSpec?.rendererProps?.template;
  if (!worked || !guided || !independent) return null;

  return (
    <details className="mx-auto mt-8 max-w-2xl rounded-panel border p-4 text-left">
      <summary className="cursor-pointer font-semibold">Preview Lesson 1.1 practice</summary>
      <div className="mt-3 space-y-2">
        <p>
          Ask which numbers to group before multiplying. Students need a new expression for each
          independent check. This preview shows the first expression. It does not publish practice
          or confirm instruction.
        </p>
        <ol className="space-y-2">
          {[
            ["Worked", worked],
            ["Guided", guided],
            ["Independent", independent],
          ].map(([mode, template]) => (
            <li key={mode}>
              <strong>{mode}</strong>
              <p>{template.replace(": {{blank:expression}}", ".")}</p>
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}

async function loadLesson(
  userId: Id<"profiles">,
  slug: string,
  assignment?: string,
): Promise<FunctionReturnType<typeof internal.student.getPublishedLesson>> {
  return fetchInternalQuery(internal.student.getPublishedLesson, {
    userId,
    slug,
    asOf: Date.now(),
    ...(assignment ? { assignment } : {}),
  });
}

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ assignment?: string | string[] }>;
}) {
  const { slug } = await params;
  const match = /^module-([1-9]\d*)-lesson-([1-9]\d*)$/.exec(slug);
  if (!match) notFound();
  const [, unit, number] = match;
  const assignment = (await searchParams)?.assignment;
  if (
    assignment !== undefined &&
    (typeof assignment !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(assignment))
  )
    notFound();
  const claims = await requireServerSessionClaims(
    `/curriculum/${slug}${assignment ? "?assignment=" + assignment : ""}`,
  );
  if (assignment && claims.role !== "student") notFound();
  const lesson = await loadLesson(claims.sub as Id<"profiles">, slug, assignment);
  if (!lesson) notFound();
  const practice = lessonPractice(slug, lesson);
  const checks = practice && (early[slug] ?? middle[slug] ?? later[slug]);
  const saved = claims.role === "student" && !lesson.staff ? lesson.practice : undefined;
  if (assignment && (!practice || !saved?.className)) notFound();
  const showKey = lesson.staff && (claims.role === "teacher" || claims.role === "admin");
  const next = lesson.next;
  return (
    <article
      id="top"
      className="mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 text-foreground"
    >
      {/* Use document navigation so the browser can warn about an unsaved answer. */}
      <a
        className="inline-block py-2 text-sm font-medium underline decoration-primary underline-offset-4"
        href={assignment ? "/student/dashboard#classes" : `/curriculum#module-${unit}`}
      >
        <span aria-hidden="true">← </span>
        {assignment ? "Class lessons" : `Module ${unit} lessons`}
      </a>
      <header className="mt-6 border-b border-border pb-7">
        <p className="font-mono-num text-sm font-semibold uppercase tracking-wider text-primary">
          Integrated Math 1 · Lesson {unit}.{number}
        </p>
        <h1 className="mt-3 text-4xl font-display font-semibold tracking-tight sm:text-5xl">
          {lesson.title}
        </h1>
        <p className="mt-4 text-base leading-7">
          Use these notes to study. Reading them does not change your mastery record.
        </p>
      </header>
      <div className="grid gap-8 pt-7 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
        <aside className="min-w-0">
          <nav aria-label="On this page">
            <h2 className="font-display text-xl font-semibold">On this page</h2>
            <ol className="mt-3 border-l-2 border-primary/40 pl-3">
              {lesson.phases.map((phase) => (
                <li key={phase.phaseNumber}>
                  <a
                    href={`#section-${phase.phaseNumber}`}
                    className="block py-2 text-sm leading-5 hover:text-primary hover:underline focus-visible:underline"
                  >
                    {phase.title}
                  </a>
                </li>
              ))}
              {practice && (
                <li>
                  <a
                    href="#practice"
                    className="inline-block py-2 text-sm font-semibold underline text-primary"
                  >
                    Practice
                  </a>
                </li>
              )}
              {checks && (
                <li>
                  <a
                    href="#optional-practice"
                    className="inline-block py-2 text-sm font-semibold underline text-primary"
                  >
                    Optional practice
                  </a>
                </li>
              )}
            </ol>
          </nav>
          {practice &&
            "mathematicalPractice" in practice &&
            typeof practice.mathematicalPractice === "string" && (
              <p className="mt-5 text-sm leading-6">
                Common Core mathematical practice {practice.mathematicalPractice}
              </p>
            )}
          {lesson.standards.length > 0 && (
            <details className="mt-5 border-y border-border py-3 text-sm">
              <summary className="cursor-pointer py-1 font-semibold">Common Core standards</summary>
              <ul className="mt-3 space-y-4 leading-6">
                {lesson.standards.map((standard) => (
                  <li key={standard.code}>
                    <strong className="font-mono-num text-primary">{standard.code}</strong>
                    <span className="ml-2">{standard.isPrimary ? "Primary" : "Supporting"}</span>
                    <p>{standard.description}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </aside>
        <div className="min-w-0 [overflow-wrap:anywhere]">
          {lesson.phases.map((phase) => (
            <section
              className="scroll-mt-24 border-b border-border py-8 first:pt-0"
              id={`section-${phase.phaseNumber}`}
              key={phase.phaseNumber}
            >
              <h2 className="mb-4 flex gap-3 text-2xl font-semibold font-display leading-tight">
                <span className="mt-1 font-mono-num text-sm text-primary" aria-hidden="true">
                  {String(phase.phaseNumber).padStart(2, "0")}
                </span>
                {phase.title}
              </h2>
              {phase.sections.map((text, index) => {
                const markdown = text.replace(/^##\s+([^\n]+)\n+/, (heading, label: string) =>
                  label.trim() === phase.title ? "" : heading,
                );
                return (
                  <LessonMarkdownRenderer
                    key={index}
                    content={markdown}
                    className="text-base leading-7 [&_li]:my-1 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_h3]:mt-5 [&_h3]:font-semibold [&_table]:block [&_table]:overflow-x-auto [&_.katex-display]:overflow-x-auto"
                  />
                );
              })}
            </section>
          ))}
          {practice && (
            <section
              id="practice"
              className="scroll-mt-24 py-8 space-y-5 border-b border-border"
              aria-labelledby="practice-heading"
            >
              <h2 id="practice-heading" className="text-2xl font-display font-semibold">
                Practice
              </h2>
              {"workedExample" in practice && (
                <LessonMarkdownRenderer
                  content={practice.workedExample}
                  className="leading-7 [&_img]:max-w-full [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_table]:block [&_table]:overflow-x-auto"
                />
              )}
              <h3 className="font-semibold">Work on paper</h3>
              <p className="leading-7">{practice.paper.prompt}</p>
              {"construction" in practice && (
                <>
                  <h3 className="font-semibold">Construction on paper</h3>
                  <p className="leading-7">{practice.construction.prompt}</p>
                </>
              )}
              {showKey && (
                <details className="rounded-lg bg-muted p-4 space-y-3">
                  <summary className="cursor-pointer font-semibold">Teacher key</summary>
                  <h4 className="font-semibold">Worked solution</h4>
                  <p>{practice.paper.solution}</p>
                  <h4 className="font-semibold">What to check</h4>
                  <p>{practice.paper.criteria}</p>
                  {"construction" in practice && (
                    <>
                      <h4 className="font-semibold">Construction on paper</h4>
                      <p>{practice.construction.solution}</p>
                      <p>{practice.construction.criteria}</p>
                    </>
                  )}
                  <h4 className="font-semibold">Checkpoint</h4>
                  <p>{practice.checkpoint.explanation}</p>
                  <p>{practice.review.teacher}</p>
                  <h4 className="font-semibold">
                    Check an answer of {practice.review.specific.wrong}
                    {"alsoWrong" in practice.review.specific && " or " + practice.review.specific.alsoWrong}
                  </h4>
                  <p className="font-medium">{practice.review.specific.title}</p>
                  <p>{practice.review.specific.teacher}</p>
                  {"source" in practice.review.specific && (
                    <p>Check one step from {practice.review.specific.source}.</p>
                  )}
                  <p>{practice.review.specific.prompt}</p>
                  <p>{practice.review.specific.explanation}</p>
                  <h4 className="font-semibold">General practice after an error</h4>
                  <p className="font-medium">{practice.review.title}</p>
                  <p>{practice.review.source}</p>
                  <p>
                    Check this step separately. One answer cannot establish mastery of a whole
                    skill.
                  </p>
                  {[practice.review.step, practice.review.retry].map((task) => (
                    <div key={task.prompt}>
                      <p>{task.prompt}</p>
                      <p>{task.explanation}</p>
                    </div>
                  ))}
                </details>
              )}
              {showKey && slug === "module-1-lesson-1" && <TranslationPracticePreview />}
              <LessonPractice
                key={`${claims.sub}:${slug}:${assignment ?? ""}`}
                slug={slug}
                lessonUser={claims.sub}
                prompt={practice.checkpoint.prompt}
                assignment={assignment}
                initial={saved}
              />
            </section>
          )}
          <LessonChecks
            key={`${claims.sub}:${slug}:${assignment ?? ""}`}
            checks={checks}
            returnId="practice"
          />
          {claims.role === "student" && !lesson.staff && (
            <nav
              aria-label="Lesson navigation"
              className="mt-6 flex flex-wrap items-center justify-between gap-4"
            >
              {/* oxlint-disable-next-line next/no-html-link-for-pages -- Document navigation triggers the warning for unsaved answers. */}
              <a href="/student/dashboard" className="btn-secondary">
                Back to dashboard
              </a>
              {next && Boolean(assignment) === Boolean(next.assignment) && (
                <a
                  href={`/curriculum/${next.slug}${next.assignment ? "?assignment=" + next.assignment : ""}`}
                  className="btn-primary"
                >
                  Next lesson
                </a>
              )}
            </nav>
          )}
          <a
            className="mt-6 inline-block text-sm font-semibold text-primary underline underline-offset-4"
            href="#top"
          >
            Back to top
          </a>
        </div>
      </div>
    </article>
  );
}
