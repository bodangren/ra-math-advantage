import Link from "next/link";
import { searchGlossary } from "@math-platform/math-content/glossary";
import { COURSES } from "@/lib/courses/registry";
import { GlossaryEntry, TranslationNote } from "@/components/lesson/LessonGlossary";

export const metadata = { title: "Math glossary" };

export default async function GlossaryPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; q?: string; page?: string }>;
}) {
  const filters = await searchParams;
  const course = COURSES.find((c) => c.courseKey === filters.course)?.courseKey ?? "";
  const q = typeof filters.q === "string" ? filters.q.trim() : "";
  const results = searchGlossary(q, course);
  const limit = 30;
  const pages = Math.max(1, Math.ceil(results.length / limit));
  const value = Number(filters.page);
  const page = Number.isInteger(value) && value >= 1 && value <= pages ? value : 1;
  const href = (n: number) => "/glossary?" + new URLSearchParams({ course, q, page: String(n) });
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-5 py-8">
      <h1 className="font-display text-3xl font-bold">Math glossary</h1>
      <form
        role="search"
        action="/glossary"
        method="get"
        className="flex flex-wrap items-end gap-3"
      >
        <label className="flex min-w-0 grow flex-col gap-2">
          English or Simplified Chinese
          <input
            className="rounded-md border border-input bg-background p-3"
            name="q"
            type="search"
            defaultValue={q}
          />
        </label>
        <label className="flex max-w-full flex-col gap-2">
          Course
          <select
            className="rounded-md border border-input bg-background p-3"
            name="course"
            defaultValue={course}
          >
            <option value="">All courses</option>
            {COURSES.map((c) => (
              <option key={c.courseKey} value={c.courseKey}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground"
        >
          Search
        </button>
        <Link className="py-3 underline" href="/glossary">
          Clear
        </Link>
      </form>
      {!results.length ? (
        <p>No matches. Try a shorter term or select all courses.</p>
      ) : (
        <>
          <p>
            {results.length} {results.length === 1 ? "match" : "matches"} · Page {page} of {pages}
          </p>
          {results.some((entry) => entry.zhStatus === "unchecked") && <TranslationNote />}
          <dl className="divide-y">
            {results.slice((page - 1) * limit, page * limit).map((entry) => (
              <GlossaryEntry
                key={entry.slug}
                entry={entry}
                courseName={
                  !course &&
                  COURSES.find(
                    (c) =>
                      entry.courses.includes(c.courseKey) ||
                      (c.courseKey === "im3" && entry.courses.includes("integrated-math-3")),
                  )?.title
                }
              />
            ))}
          </dl>
          {pages > 1 && (
            <nav aria-label="Glossary pages" className="flex flex-wrap gap-6 underline">
              {page > 1 && <Link href={href(page - 1)}>Previous page</Link>}
              {page < pages && <Link href={href(page + 1)}>Next page</Link>}
            </nav>
          )}
        </>
      )}
    </main>
  );
}
