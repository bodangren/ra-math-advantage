import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
/** The stored criteria give points. The app reports mastery, so the key lists checks. */
const checks = (criteria: string) =>
  criteria.replace(/\b(?:\d+|one|two) points? for /gi, "Check for ");

export type AssessmentParams = { block?: string; form?: string; view?: string };
type Task = {
  prompt: string;
  solution: string;
  criteria: string;
  check?: { earlier: string; prompt: string; solution: string };
};
type Day = { number: number; label?: string; assessmentModules: number[]; sourceLessons: string[] };
const root = "/teacher/assessments";
export function renderAssessmentForms(
  { block, form, view = "questions" }: AssessmentParams,
  tests: Day[],
  items: Record<string, { initial: Task; retake: Task; section?: string; objective?: string }>,
  course: string,
  timing: string,
  materials: (modules: number[]) => string,
  dashboardTitle: "My classes" | "Teacher dashboard",
  followUp: "checkpoint" | ((slug: string, lesson: string) => ReactNode),
  review: Record<string, { lesson: string; source: string }> = {},
  { assessments, dashboard } = { assessments: root, dashboard: "/teacher/dashboard" },
) {
  if (block === undefined && form === undefined && view === "questions") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-5 space-y-3">
        <Link href={dashboard} className="underline">
          {dashboardTitle}
        </Link>
        <h1 className="font-display text-3xl">Tests and retakes</h1>
        <p>Review each draft before use. Keep retakes and keys private.</p>
        <details>
          <summary className="cursor-pointer py-2.5 font-semibold underline">
            Timing and checking
          </summary>
          <div className="space-y-2 pb-2">
            <p>Check the questions and the time limit. Each item samples one lesson.</p>
            <p>{timing}</p>
            <p>
              Give the test in class. Record each item as correct, partly correct or not correct
              yet. The test gives no grade. Check individual skills before you report mastery.
            </p>
          </div>
        </details>
        <div className="grid gap-3 md:grid-cols-2">
          {tests.map((day, i) => (
            <section key={day.label ?? day.number} className="card-surface min-w-0 p-4 space-y-1">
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
                {day.sourceLessons.length} questions
              </p>
              <div className="flex flex-wrap gap-x-5">
                <Link
                  className="inline-flex min-h-11 items-center underline"
                  href={assessments + "?block=" + (i + 1) + "&form=initial"}
                >
                  {day.label ? "Initial form" : "Initial test"} for Block {i + 1}
                </Link>
                <Link
                  className="inline-flex min-h-11 items-center underline"
                  href={assessments + "?block=" + (i + 1) + "&form=retake"}
                >
                  Retake for Block {i + 1}
                </Link>
              </div>
            </section>
          ))}
        </div>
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
  const references = key ? Object.entries(review).filter(([, ref]) => ref.source === form) : [];
  const path = assessments + "?block=" + block + "&form=" + form;
  return (
    <article className="mx-auto max-w-4xl px-5 py-10 space-y-5 print:py-0 print:px-0">
      <nav className="print:hidden flex flex-wrap gap-5 underline" aria-label="Assessment copies">
        <Link href={assessments}>Tests and retakes</Link>
        <Link href={path + (key ? "" : "&view=key")}>
          {key ? "Open questions" : "Open teacher key"}
        </Link>
      </nav>
      <p className="print:hidden">
        Review this draft before you print it from your browser.{" "}
        {key
          ? "Keep this key private."
          : form === "retake"
            ? "Keep the retake private until you give it."
            : "Give students only this copy."}
      </p>
      <h1 className="text-2xl font-display">
        {course} · {day.label ?? "Block " + block} ·{" "}
        {form === "initial" ? (day.label ? "Initial form" : "Initial test") : "Retake"}
      </h1>
      <p className="font-semibold">
        {key ? "Teacher key" : "Student copy"} · {day.sourceLessons.length} questions
      </p>
      {key ? (
        <p>
          <span className="hidden print:inline">Draft. Review this key before you use it. </span>
          An item is correct if the work meets both checks. Accept equivalent work. Record each item
          as correct, partly correct or not correct yet.
          {followUp === "checkpoint" && (
            <span className="block">
              Use a check only if it tests the missed step. Ask the student to explain the answer.
            </span>
          )}
        </p>
      ) : (
        <>
          <p>Name ________________________ &nbsp; Date ____________</p>
          <p>Work on separate paper. Number each answer. Show your reasoning and include units.</p>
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
                        {slug.startsWith("unit-") ? "Topic" : "Lesson"} {unit}.{lesson}
                        {items[slug].objective && " · Objective " + items[slug].objective}
                      </p>
                      <p>{task.solution}</p>
                      <p>{checks(task.criteria)}</p>
                      {task.check && (
                        <div className="space-y-1 border-l-2 pl-3">
                          <p className="font-semibold">Check separately</p>
                          <p>
                            <strong>Check the earlier step</strong> · {task.check.earlier}
                          </p>
                          <p>
                            <strong>Return to the method</strong> · {task.check.prompt}
                          </p>
                          <p>Expected reasoning · {task.check.solution}</p>
                        </div>
                      )}
                      {references
                        .filter(([, ref]) => ref.lesson === unit + "." + lesson)
                        .map(([code]) => (
                          <Link
                            key={code}
                            prefetch={false}
                            href={assessments + "?standard=" + code + "&form=review&view=key"}
                            className="mr-5 inline-flex min-h-11 items-center underline print:hidden"
                          >
                            Review {code}
                          </Link>
                        ))}
                      {followUp === "checkpoint" ? (
                        !task.check && (
                          <Link
                            prefetch={false}
                            href={
                              assessments + "?checkpoint=" + encodeURIComponent(slug) + "&view=key"
                            }
                            className="inline-flex min-h-11 items-center underline print:hidden"
                          >
                            Compare the Lesson {unit}.{lesson} checkpoint
                          </Link>
                        )
                      ) : (
                        <div className="print:hidden">{followUp(slug, unit + "." + lesson)}</div>
                      )}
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

type EarlierStep = { prompt: string; explanation: string };
type Guidance = { title: string; teacher: string; source?: string; skillId?: string };
type OriginalCheckpoint = {
  prompt: string;
  review: Guidance & {
    step: EarlierStep;
    specific: Guidance & EarlierStep;
    product?: Guidance & EarlierStep;
    outer?: Guidance & EarlierStep;
    root?: Guidance & EarlierStep;
    equation?: Guidance & EarlierStep;
  };
};

export function renderCheckpointConfirmation(
  {
    checkpoint,
    view = "questions",
    block,
    standard,
    form,
  }: AssessmentParams & { checkpoint?: string; standard?: string },
  course: string,
  questions: Record<string, { prompt: string; solution: string }>,
  original: (slug: string) => OriginalCheckpoint,
  assessments = root,
) {
  const lesson = (slug: string) => slug.replace("module-", "").replace("-lesson-", ".");
  if (checkpoint === undefined) {
    return (
      <section id="checkpoints" className="mx-auto max-w-4xl space-y-3 px-6 py-6">
        <h2 className="font-display text-2xl">Independent checkpoint questions</h2>
        <p>Use a new problem to check the method without help.</p>
        <details>
          <summary className="cursor-pointer py-2.5 font-semibold underline">When to check</summary>
          <p>
            After a correction, check the method on another day. Choose another question if the
            student has seen this one.
          </p>
        </details>
        <form action={assessments} method="get" className="flex flex-wrap items-center gap-3">
          <label htmlFor="checkpoint">Checkpoint lesson</label>
          <select id="checkpoint" name="checkpoint" className="rounded border p-2">
            {Object.keys(questions).map((slug) => (
              <option key={slug} value={slug}>
                Lesson {lesson(slug)}
              </option>
            ))}
          </select>
          <button type="submit" className="font-semibold underline">
            Open student copy
          </button>
        </form>
      </section>
    );
  }
  if (
    typeof checkpoint !== "string" ||
    !Object.prototype.hasOwnProperty.call(questions, checkpoint) ||
    block !== undefined ||
    standard !== undefined ||
    form !== undefined ||
    (view !== "questions" && view !== "key")
  )
    notFound();
  const key = view === "key";
  const url = assessments + "?checkpoint=" + encodeURIComponent(checkpoint);
  const question = questions[checkpoint];
  const prior = key ? original(checkpoint) : undefined;
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-6 py-10 leading-relaxed [overflow-wrap:anywhere] print:p-0 print:space-y-3">
      <nav className="print:hidden flex flex-wrap gap-5 underline" aria-label="Checkpoint copies">
        <Link href={assessments + "#checkpoints"}>All checkpoint questions</Link>
        <Link prefetch={false} href={url + (key ? "" : "&view=key")}>
          {key ? "Open student copy" : "Open teacher key"}
        </Link>
      </nav>
      <p className="print:hidden">
        Review this draft before use.{" "}
        {key
          ? "Keep this key private."
          : "Print this copy for the student. Give the question without help."}
      </p>
      <p className="font-semibold">
        {course} · Lesson {lesson(checkpoint)} · {key ? "Teacher key" : "Student copy"}
      </p>
      <h1 className="font-display text-2xl">Independent work</h1>
      {!key && (
        <>
          <p>Name ________________________ &nbsp; Date ____________</p>
          <p>
            Show your reasoning. Include units where applicable. Use extra paper if you need it.
          </p>
        </>
      )}
      <p>{question.prompt}</p>
      {prior && (
        <>
          <h2 className="font-display text-xl">Solution</h2>
          <p>{question.solution}</p>
          <p>
            Check the method and the answer. This question alone does not establish mastery of a
            standard.
          </p>
          <section className="space-y-3 border-t pt-4">
            <h2 className="font-display text-xl">Original checkpoint only</h2>
            <p>{prior.prompt}</p>
            <p>
              Compare the original answer with the student's work. Use a check only if the same step
              caused difficulty. A number can be correct in one problem and incorrect in another.
            </p>
            {[
              prior.review,
              prior.review.specific,
              prior.review.product,
              prior.review.outer,
              prior.review.root,
              prior.review.equation,
            ].map((guide, i) => {
              if (!guide) return null;
              const step = "step" in guide ? guide.step : guide;
              return (
                <div key={step.prompt} className="space-y-1 break-inside-avoid">
                  <h3 className="font-semibold">
                    {i ? "Specific check" : "General check"} · {guide.title}
                  </h3>
                  <p>{guide.teacher}</p>
                  <p>
                    {guide.source ?? "This lesson"} · {step.prompt}
                  </p>
                  <p>{step.explanation}</p>
                  {guide.skillId && (
                    <p className="text-sm">
                      Skill in the high school report · <code>{guide.skillId}</code>
                    </p>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}
    </article>
  );
}
