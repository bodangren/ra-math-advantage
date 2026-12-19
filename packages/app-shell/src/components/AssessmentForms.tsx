import Link from "next/link";
import { notFound } from "next/navigation";
export type AssessmentParams = { block?: string; form?: string; view?: string };
type Task = { prompt: string; solution: string; criteria: string };
type Day = { number: number; label?: string; assessmentModules: number[]; sourceLessons: string[] };
const root = "/teacher/assessments";
export function renderAssessmentForms(
  { block, form, view = "questions" }: AssessmentParams,
  tests: Day[],
  items: Record<string, { initial: Task; retake: Task; section?: string; objective?: string }>,
  course: string,
  timing: string,
  materials: (modules: number[]) => string,
) {
  if (block === undefined && form === undefined && view === "questions") {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12 space-y-6">
        <Link href="/teacher/dashboard" className="underline">
          My classes
        </Link>
        <h1 className="font-display text-3xl">Tests and retakes</h1>
        <p>
          These drafts need teacher review. Check the content and time limit before use. Each item
          samples one lesson. Keep the retake and keys private.
        </p>
        <p>
          Give the test in class. Record the two scores separately. Limit the retake grade to 85%.
          Check individual skills before you report mastery.
        </p>
        <p>{timing}</p>
        {tests.map((day, i) => (
          <section key={day.label ?? day.number} className="card-surface p-5 space-y-3">
            <h2 className="text-xl font-display">
              Block {i + 1} ·{" "}
              {day.label ?? (
                <>
                  {day.assessmentModules.length === 1 ? "Module" : "Modules"}{" "}
                  {day.assessmentModules.join(" and ")}
                </>
              )}
            </h2>
            <p>
              {!day.label && <>Day {day.number} · </>}
              {day.sourceLessons.length} questions · {day.sourceLessons.length * 2} points
            </p>
            <div className="flex flex-wrap gap-5">
              <Link className="underline" href={root + "?block=" + (i + 1) + "&form=initial"}>
                {day.label ? "Initial form" : "Initial test"} for Block {i + 1}
              </Link>
              <Link className="underline" href={root + "?block=" + (i + 1) + "&form=retake"}>
                Retake for Block {i + 1}
              </Link>
            </div>
          </section>
        ))}
      </div>
    );
  }
  if (
    typeof block !== "string" ||
    !/^[1-9]\d*$/.test(block) ||
    (form !== "initial" && form !== "retake") ||
    (view !== "questions" && view !== "key")
  )
    notFound();
  const day = tests[Number(block) - 1];
  if (!day?.sourceLessons) notFound();
  const sections = new Map<string, string[]>();
  for (const slug of day.sourceLessons) {
    const name = items[slug].section ?? "";
    const group = sections.get(name);
    if (group) group.push(slug);
    else sections.set(name, [slug]);
  }
  const key = view === "key";
  const path = root + "?block=" + block + "&form=" + form;
  return (
    <article className="mx-auto max-w-4xl px-5 py-10 space-y-5 print:py-0 print:px-0">
      <nav className="flex flex-wrap gap-5 underline" aria-label="Assessment copies">
        <Link href={root}>All tests</Link>
        <Link href={path + (key ? "" : "&view=key")}>
          {key ? "Open questions" : "Open scoring guide"}
        </Link>
      </nav>
      <p className="print:hidden">
        Draft for teacher review. Use the browser print command for this copy.{" "}
        {key ? "Keep this key private." : "Print only after you check the questions."}
      </p>
      <h1 className="text-2xl font-display">
        {course} · {day.label ?? "Block " + block} ·{" "}
        {form === "initial" ? (day.label ? "Initial form" : "Initial test") : "Retake"}
      </h1>
      <p className="font-semibold">
        {key ? "Teacher key" : "Student copy"} · {2 * day.sourceLessons.length} points
      </p>
      {key ? (
        <p>
          Draft for teacher review. Give up to two points per item. Accept equivalent work that
          meets the criteria. Record both raw scores. Limit the retake grade to 85%.
        </p>
      ) : (
        <>
          <p>Name ________________________ &nbsp; Date ____________</p>
          <p>
            Work on separate paper. Number each answer. Show your reasoning and include units. Each
            question is worth two points.
          </p>
        </>
      )}
      <p>Use graph paper and a ruler for graphs. {materials(day.assessmentModules)}</p>
      {Array.from(sections, ([name, lessons]) => (
        <section key={name} className="space-y-3">
          {name && <h2 className="text-lg font-semibold break-after-avoid">{name}</h2>}
          <ol
            start={day.sourceLessons.indexOf(lessons[0]) + 1}
            className="list-decimal pl-6 space-y-5"
          >
            {lessons.map((slug) => {
              const task = items[slug][form];
              const [, unit, , lesson] = slug.split("-");
              return (
                <li
                  key={slug}
                  className="pl-1 space-y-2 break-inside-avoid leading-relaxed [overflow-wrap:anywhere]"
                >
                  <p>{task.prompt}</p>
                  {key && (
                    <>
                      <p className="font-semibold">
                        Lesson {unit}.{lesson}
                        {items[slug].objective && " · Objective " + items[slug].objective}
                      </p>
                      <p>{task.solution}</p>
                      <p>{task.criteria}</p>
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </article>
  );
}
