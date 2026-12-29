import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { readPracticeIndex } from "@/components/precalc/read";
import { topicExamples } from "@/components/precalc/student/WorkedExampleLinks";

function PracticeLinks({ topic, completed }: { topic: string; completed: boolean }) {
  const examples = topicExamples(topic);
  if (!examples.length) return null;
  const lesson = "/student/precalc/lesson/" + topic;
  return (
    <section className="space-y-2">
      <h3 className="font-semibold">Worked examples and practice</h3>
      {!completed && topic === "1.1" && (
        <p>
          <Link href={lesson} className="underline" prefetch={false}>
            Open Topic 1.1
          </Link>{" "}
          to check teacher confirmation for practice with intervals of increase and decrease.
        </p>
      )}
      <ul className="space-y-2">
        {examples.map(({ id, title }) => (
          <li key={id}>
            <p>{title}</p>
            <div className="flex flex-wrap gap-x-5 underline">
              <Link className="py-2" prefetch={false} href={lesson + "#" + id + ".worked_example"}>
                Worked example
              </Link>
              <Link className="py-2" prefetch={false} href={lesson + "#" + id + "-guided_practice"}>
                Guided practice
              </Link>
              <Link
                className="py-2"
                prefetch={false}
                href={lesson + "#" + id + "-independent_practice"}
              >
                Independent practice
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const metadata = { title: "Skill checks" };

export default async function PracticeChecks({
  params,
  searchParams,
}: {
  params: CourseParams;
  searchParams: Promise<{ view?: string; form?: string; block?: string }>;
}) {
  const { claims, courseKey, completed } = await requireCourse(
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
        <Link href="/student/dashboard?course=precalc">Dashboard</Link>
        <Link href="/student/precalc/lesson">All lessons</Link>
        <Link href="/student/precalc/lesson?view=history">My written work</Link>
        <Link href="/student/precalc/modeling">Free-response practice</Link>
      </nav>
      <h1 className="text-2xl font-semibold">AP Precalculus skill checks</h1>
      {completed ? (
        <p>You completed this course. You can review examples and saved answers.</p>
      ) : (
        <p>
          Select a skill to practice. Open the same check to review your answers or try again. Each
          first answer is evidence for your objectives.
        </p>
      )}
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
                <PracticeLinks topic={topic} completed={completed} />
                {!!checks.length && <h3 className="font-semibold">Skill checks</h3>}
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
