import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import tasks from "@/curriculum/precalc/modeling.json";

export const metadata = { title: "Free-response practice" };

export default async function ModelingPractice({
  params,
  searchParams,
}: {
  params: CourseParams;
  searchParams: Promise<{ unit?: string; view?: string; form?: string }>;
}) {
  const { courseKey } = await requireCourse("student", params, "/student/precalc/modeling");
  const { unit, view, form } = await searchParams;
  if (
    courseKey !== "precalc" ||
    view !== undefined ||
    form !== undefined ||
    (unit !== undefined && unit !== "2" && unit !== "3")
  )
    notFound();
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-5 py-8">
      <nav className="print:hidden flex gap-4 flex-wrap underline" aria-label="Practice">
        <Link href="/student/dashboard?course=precalc">Dashboard</Link>
        <Link href="/student/precalc/assessments">Skill checks</Link>
        <Link href="/student/precalc/lesson">All lessons</Link>
      </nav>
      <h1 className="text-2xl font-semibold">AP Precalculus free-response practice</h1>
      <p>
        Write your answers on paper. Label each part. Show your reasoning and include units. Use
        graph paper for sketches. Give your work to your teacher for feedback.
      </p>
      <p>These questions do not change your grades or mastery.</p>
      <nav className="print:hidden flex gap-5 underline" aria-label="Practice questions">
        {[2, 3].map((number) => (
          <Link
            key={number}
            aria-current={unit === String(number) ? "page" : undefined}
            href={"/student/precalc/modeling?unit=" + number}
          >
            Unit {number} questions
          </Link>
        ))}
      </nav>
      {tasks
        .filter((t) => String(t.unit) === unit)
        .map((task) => (
          <section key={task.model} className="space-y-3 [overflow-wrap:anywhere]">
            <h2 className="text-lg font-semibold">
              Unit {unit} · Task {task.model} · {task.title}
            </h2>
            <p>{task.context}</p>
            <ol className="list-[upper-alpha] pl-6 space-y-4">
              {task.parts.map(({ prompt }) => (
                <li key={prompt}>
                  <p>{prompt}</p>
                </li>
              ))}
            </ol>
          </section>
        ))}
    </main>
  );
}
