import "server-only";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrerequisitePrompt } from "@/components/courses/PrerequisitePrompt";
import lessons from "@/curriculum/prerequisite-lessons.json";
import { links } from "@/curriculum/prerequisite-practice.json";
import { getCourse } from "@/lib/courses/registry";
import answers from "./prerequisite-keys.json";

const linkStyle =
  "inline-flex min-h-11 items-center text-primary underline underline-offset-4 print:hidden";

export default function prerequisiteKeys(course: string, slug: string, path: string) {
  const targets = lessons.filter((row) => row.target && row.course === course);
  const lesson = targets.find((row) => row.slug === slug);
  if (!lesson && slug !== "all") notFound();
  const index = path + "?prerequisites=all";
  const home = course === "im3" ? "/teacher/assessments" : path;
  const { title } = getCourse(course);
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-6 [overflow-wrap:anywhere]">
      <header className="space-y-2">
        <Link className={linkStyle} href={lesson ? index : home}>
          {lesson ? "All prerequisite keys" : "Back to assessments"}
        </Link>
        <p>
          {title}
          {lesson && " · " + lesson.code}
        </p>
        <h1 className="font-display text-3xl font-bold">Prerequisite practice keys</h1>
        <p>
          Check the earlier step before you give help. A missed answer alone does not identify a
          missing skill. Keep the original grade.
        </p>
      </header>
      {lesson ? (
        links
          .filter((row) => row.target === lesson.code)
          .map((row) => {
            const id = row.from + ">" + row.to;
            const keys = answers[id as keyof typeof answers];
            return (
              <article key={id} className="space-y-5 rounded-xl border bg-card p-5">
                <header>
                  <h2 className="font-display text-xl font-semibold">{row.title}</h2>
                  <p>Earlier step · {row.source}</p>
                  <p>Target skill · {row.skill.replace(/^\d+[a-z]+: /, "")}</p>
                </header>
                {(
                  [
                    ["check", "Check this step"],
                    ["practice", "Try it"],
                    ["retry", "Return to the lesson skill"],
                  ] as const
                ).map(([part, label]) => (
                  <section
                    key={part}
                    id={`prerequisite-${row.from}-${row.to}-${part}`}
                    className="space-y-2 border-t pt-4 break-inside-avoid"
                  >
                    <h3 className="font-semibold">{label}</h3>
                    <PrerequisitePrompt question={row[part]} />
                    <p className="rounded-lg bg-muted p-3">
                      <strong>Teacher key</strong> · {keys[part]}
                    </p>
                  </section>
                ))}
              </article>
            );
          })
      ) : (
        <ul className="divide-y">
          {targets.map((row) => (
            <li key={row.code}>
              <Link
                className="block py-3 hover:underline"
                prefetch={false}
                href={path + "?prerequisites=" + encodeURIComponent(row.slug)}
              >
                <span className="font-semibold text-primary">{row.code}</span>
                <span className="block">
                  {links
                    .filter((item) => item.target === row.code)
                    .map((item) => item.title)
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
