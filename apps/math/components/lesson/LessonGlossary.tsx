import { matchGlossaryTerms, type GlossaryTerm } from "@math-platform/math-content/glossary";
import type { MathCourse } from "@math-platform/math-content/knowledge-space";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";

export function GlossaryEntry({ entry, courseName }: { entry: GlossaryTerm; courseName?: string }) {
  return (
    <div className="min-w-0 space-y-1 py-3 [overflow-wrap:anywhere]">
      <dt className="flex flex-wrap items-baseline gap-x-3">
        {courseName && <span className="w-full text-sm text-muted-foreground">{courseName}</span>}
        <strong>{entry.term}</strong>
        <span lang="zh-Hans" className="text-lg">
          {entry.zhHans}
        </span>
        <span className="text-sm text-muted-foreground">
          {entry.zhStatus === "unchecked" ? "Unchecked translation" : "Checked translation"}
        </span>
      </dt>
      <dd className="overflow-x-auto leading-7">
        {/[$*\u0060]/.test(entry.definition) ? (
          <LessonMarkdownRenderer content={entry.definition} />
        ) : (
          entry.definition
        )}
      </dd>
    </div>
  );
}

export function LessonGlossary({
  course,
  content,
  topic,
}: {
  course: MathCourse;
  content: string;
  topic?: string;
}) {
  const terms = matchGlossaryTerms(course, content, topic);
  if (!terms.length) return null;
  return (
    <details className="my-3 border-l-2 border-primary pl-4">
      <summary className="cursor-pointer py-2 font-semibold">Glossary · {terms.length}</summary>
      <dl className="divide-y">
        {terms.map((entry) => (
          <GlossaryEntry entry={entry} key={entry.slug} />
        ))}
      </dl>
      <a href={"/glossary?course=" + course} className="inline-block py-2 underline">
        Search the glossary
      </a>
    </details>
  );
}
