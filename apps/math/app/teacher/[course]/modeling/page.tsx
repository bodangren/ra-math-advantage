import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import tasks from "@/curriculum/precalc/modeling.json";
import unit2 from "@/curriculum/precalc/implementation/class-period-packages/unit-2.json";
import unit3 from "@/curriculum/precalc/implementation/class-period-packages/unit-3.json";

const root = "/teacher/precalc/modeling";
const days = [unit2, unit3].map(({ unit, periods }) => {
  const day = periods.find((p) => p.dayType === "ap_task_model");
  const scope = day?.nonInstructionArtifact?.cedScope;
  if (!day || !scope) throw Error("Missing free-response day for Unit " + unit);
  return { unit, label: "Unit " + unit + " · Day " + day.period + " · Topics " + scope };
});

export default async function ModelingPractice({
  params: route,
  searchParams,
}: {
  params: CourseParams;
  searchParams: Promise<{ unit?: string; view?: string }>;
}) {
  const { courseKey } = await requireCourse("teacher", route, root);
  if (courseKey !== "precalc") notFound();
  const { unit, view = "questions" } = await searchParams;
  if (unit === undefined && view === "questions") {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12 space-y-6">
        <Link className="underline" href="/teacher/precalc/review">
          Review AP Precalculus work
        </Link>
        <h1 className="font-display text-3xl">Free-response practice</h1>
        <p>
          These are local classroom tasks. Check the questions and available time. Print the
          questions for students. Keep the scoring guides private.
        </p>
        <p>
          Collect written answers in class. Use the guide to plan feedback. A practice score does
          not establish mastery or count as a test grade.
        </p>
        {days.map((d) => (
          <section key={d.unit} className="card-surface p-5 space-y-3">
            <h2 className="font-display text-xl">{d.label}</h2>
            <div className="flex flex-wrap gap-5">
              <Link className="underline" href={root + "?unit=" + d.unit}>
                Unit {d.unit} questions
              </Link>
              <Link className="underline" href={root + "?unit=" + d.unit + "&view=key"}>
                Unit {d.unit} scoring guide
              </Link>
            </div>
          </section>
        ))}
      </div>
    );
  }
  const day = days.find((d) => String(d.unit) === unit);
  if (!day || (view !== "questions" && view !== "key")) notFound();
  const key = view === "key";
  return (
    <article className="mx-auto max-w-4xl px-5 py-10 space-y-5 print:py-0 print:px-0">
      <nav className="flex flex-wrap gap-5 underline" aria-label="Practice copies">
        <Link href={root}>All practice sheets</Link>
        <Link href={root + "?unit=" + unit + (key ? "" : "&view=key")}>
          {key ? "Open questions" : "Open scoring guide"}
        </Link>
      </nav>
      <h1 className="font-display text-2xl">AP Precalculus · Free-response practice</h1>
      <p className="font-semibold">
        {day.label} · {key ? "Teacher key" : "Student copy"}
      </p>
      {key ? (
        <p>
          Use this local guide for feedback. Give up to six points per task. Accept equivalent work.
          Check each error before you assign more practice.
        </p>
      ) : (
        <>
          <p>Name ________________________ &nbsp; Date ____________</p>
          <p>
            Work on separate paper. Label each part. Show your reasoning and include units. Use
            graph paper for sketches.
          </p>
        </>
      )}
      {tasks
        .filter((t) => t.unit === day.unit)
        .map((t) => (
          <section key={t.model} className="space-y-3 [overflow-wrap:anywhere]">
            <div className="space-y-2 break-inside-avoid break-after-avoid">
              <h2 className="font-semibold text-lg">
                Task {t.model} · {t.title}
              </h2>
              <p>{t.context}</p>
            </div>
            <ol className="list-[upper-alpha] pl-6 space-y-4">
              {t.parts.map((p) => (
                <li key={p.prompt} className="space-y-2 break-inside-avoid">
                  <p>{p.prompt}</p>
                  {key && (
                    <>
                      <p>{p.solution}</p>
                      <p>{p.criteria}</p>
                    </>
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}
    </article>
  );
}
