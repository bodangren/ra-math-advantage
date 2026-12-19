import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";
import type { FunctionReturnType } from "convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { requireServerSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const match = /^module-([1-9]\d*)-lesson-([1-9]\d*)$/.exec(slug);
  if (!match) notFound();
  const [, unit, number] = match;
  const claims = await requireServerSessionClaims(`/curriculum/${slug}`);
  const lesson: FunctionReturnType<typeof internal.student.getPublishedLesson> =
    await fetchInternalQuery(internal.student.getPublishedLesson, {
      userId: claims.sub as Id<"profiles">,
      slug,
    });
  if (!lesson) notFound();
  return (
    <article
      id="top"
      className="mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 text-foreground"
    >
      <Link
        className="inline-block py-2 text-sm font-medium underline decoration-primary underline-offset-4"
        href={`/curriculum#module-${unit}`}
      >
        <span aria-hidden="true">← </span>Module {unit} lessons
      </Link>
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
            </ol>
          </nav>
          {lesson.standards.length > 0 && (
            <details className="mt-5 border-y border-border py-3 text-sm">
              <summary className="cursor-pointer py-1 font-semibold">Common Core standards</summary>
              <ul className="mt-3 space-y-4 leading-6">
                {lesson.standards.map((standard) => (
                  <li key={standard.code}>
                    <strong className="font-mono-num text-primary">{standard.code}</strong>
                    {standard.isPrimary && <span className="ml-2">Primary</span>}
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
