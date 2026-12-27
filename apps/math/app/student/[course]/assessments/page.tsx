import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { readPracticeIndex } from "@/components/precalc/read";
export default async function PracticeChecks({
  params,
  searchParams,
}: {
  params: CourseParams;
  searchParams: Promise<{ view?: string; form?: string; block?: string }>;
}) {
  const { claims, courseKey } = await requireCourse(
    "student",
    params,
    "/student/precalc/assessments",
  );
  const { view, form, block } = await searchParams;
  if (courseKey !== "precalc" || view !== undefined || form !== undefined || block !== undefined)
    notFound();
  const topics = await readPracticeIndex(claims.sub);
  const coordinates = topics
    .find((row) => row.topic === "3.3")
    ?.checks.find((item) => item.row === 912);
  return (
    <main className="max-w-4xl mx-auto space-y-5 px-4 py-8">
      <nav className="flex flex-wrap gap-4 underline" aria-label="Practice">
        <Link href="/student/precalc/practice">Practice</Link>
        <Link href="/student/precalc/lesson">All lessons</Link>
        <Link href="/student/precalc/lesson?view=history">My written work</Link>
        <Link href="/student/precalc/modeling">Free-response practice</Link>
      </nav>
      <h1 className="text-2xl font-semibold">AP Precalculus skill checks</h1>
      <p>
        Select a skill to practice. Open the same check to review your answers or try again.
        Practice scores give no mastery credit.
      </p>
      {!topics.length && <p>No lessons are available. Ask your teacher to publish the course.</p>}
      {[1, 2, 3, 4].map((unit) => {
        const lessons = topics.filter((lesson) => lesson.topic.startsWith(unit + "."));
        if (!lessons.length) return null;
        return (
          <details key={unit} className="rounded-panel border p-4">
            <summary className="cursor-pointer py-2 font-semibold">
              Unit {unit} · {lessons.length} topics
            </summary>
            {lessons.map(({ topic, title, reflection, checks }) => (
              <section className="py-4 space-y-2 border-t" key={topic}>
                <h2>
                  <Link
                    className="font-semibold underline"
                    href={"/student/precalc/lesson/" + topic}
                  >
                    {topic} {title}
                  </Link>
                </h2>
                <p>Reflection · {reflection}</p>
                {checks.map((check) => (
                  <Link
                    prefetch={false}
                    key={check.row}
                    className="block py-2 underline"
                    href={"/student/precalc/lesson/" + topic + "/checks/" + check.row}
                  >
                    {check.title}
                  </Link>
                ))}
                {topic === "3.13" && coordinates && (
                  <Link
                    prefetch={false}
                    className="block py-2 underline"
                    href="/student/precalc/lesson/3.3/checks/912?from=3.13"
                  >
                    {coordinates.title} · Topic 3.3
                  </Link>
                )}
              </section>
            ))}
          </details>
        );
      })}
    </main>
  );
}
