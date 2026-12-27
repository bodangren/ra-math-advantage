import Link from "next/link";
import { renderStandardCheck, type AssessmentParams } from "@math-platform/app-shell/components";
import checks from "../../../curriculum/im3/standard-checks.json";
import skills from "../../../curriculum/im3/independent-skill-checks.json";
import methods from "../../../curriculum/im3/assessment-methods.json";
import credit from "../../../curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import exercises from "../../../curriculum/im3/exercise-checks.json";
import written from "../../../curriculum/im3/independent-written-review.json";

const root = "/teacher/assessments";
const path = (code: string) => root + "?standard=" + code;
const exerciseGroups = Map.groupBy(Object.entries(exercises), ([code]) => code.split(".")[0]);
const creditNote = (code: string) =>
  Object.hasOwn(credit.withdrawn, code)
    ? "Original skill link withdrawn."
    : "Original skill link on hold.";
const areas = {
  "A-": "Algebra",
  "F-": "Functions",
  "G-": "Geometry",
  "S-ID.": "Descriptive statistics",
  "S-IC.": "Statistical inference",
};

export function StandardList() {
  return (
    <>
      <section
        id="standards"
        className="mx-auto max-w-4xl space-y-5 px-6 pb-12 [overflow-wrap:anywhere]"
      >
        <h2 className="font-display text-3xl">Common Core checks</h2>
        <p>Use a check only if earlier work leaves a gap in the evidence.</p>
        <details>
          <summary className="cursor-pointer py-2.5 font-semibold underline">
            How to review the evidence
          </summary>
          <p>
            These checks cover the 41 core standards. Give Direct entry without hints. If the
            student needs help, use the shorter question in the key. Give the return problem after
            instruction.
          </p>
          <p>
            Check a new problem without help before you decide on mastery. Record the date and any
            help separately. Enter each decision in the Common Core review. These checks do not
            change grades or placement.
          </p>
        </details>
        <a href="#method-checks" className="block py-2 underline">
          Check a method before the test
        </a>
        <a href="#skill-checks" className="inline-block py-2 underline">
          Go to independent skill checks
        </a>
        <a href="#exercise-checks" className="block py-2 underline">
          Go to exercise checks
        </a>
        {Object.entries(areas).map(([prefix, area]) => (
          <details key={prefix} className="card-surface px-4">
            <summary className="cursor-pointer py-3 font-semibold">{area}</summary>
            {prefix === "S-IC." && (
              <p>
                Use these six checks only for course decisions. The local report does not match
                these standards to a MAP Growth area.
              </p>
            )}
            <ul className="divide-y divide-border">
              {Object.entries(checks)
                .filter(([code]) => code.startsWith(prefix))
                .map(([code, item]) => (
                  <li key={code}>
                    <Link className="flex flex-wrap gap-x-4 py-3 underline" href={path(code)}>
                      <strong className="min-w-28">{code}</strong>
                      {item.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </details>
        ))}
      </section>
      <section
        id="skill-checks"
        className="mx-auto max-w-4xl space-y-5 px-6 pb-12 [overflow-wrap:anywhere]"
      >
        <h2 className="font-display text-3xl">Independent skill checks</h2>
        <p>Check the part of the skill that the assignment did not cover.</p>
        <details>
          <summary className="cursor-pointer py-2.5 font-semibold underline">
            How to check each step
          </summary>
          <p>
            The codes identify course objectives. Check the student&apos;s method for each part. A
            correct answer gives no automatic credit.
          </p>
          <p>
            Start with Direct entry. If the student makes an error, open the teacher key to check
            one step. Teach that step if necessary. Give the return problem. Use a new confirmation
            question on a different day without help.
          </p>
        </details>
        <details className="card-surface px-4">
          <summary className="cursor-pointer py-3 font-semibold">Choose a skill</summary>
          <ul className="divide-y divide-border">
            {Object.entries(skills).map(([code, item]) => (
              <li key={code}>
                <Link className="flex flex-wrap gap-x-4 gap-y-1 py-3 underline" href={path(code)}>
                  <strong className="min-w-28">
                    {item.lesson} · {code}
                  </strong>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </section>
      <section
        id="exercise-checks"
        className="mx-auto max-w-4xl space-y-5 px-6 pb-12 [overflow-wrap:anywhere]"
      >
        <h2 className="font-display text-3xl">Exercise checks</h2>
        <p>Use a separate check for the missing step. Keep the original grade.</p>
        <details>
          <summary className="cursor-pointer py-2.5 font-semibold underline">
            What counts as evidence
          </summary>
          <p>
            The hold or withdrawal applies to the original skill link. These checks give no
            automatic mastery credit.
          </p>
          <p>
            Give Direct entry without hints. Check the method before you give help. The return
            problem can repeat the paper practice. Use independent confirmation on another day.
            Replace a question if the student has seen it.
          </p>
        </details>
        {Array.from(exerciseGroups, ([moduleNumber, group]) => (
          <details key={moduleNumber} className="card-surface px-4">
            <summary className="cursor-pointer py-3 font-semibold">Module {moduleNumber}</summary>
            <ul className="divide-y divide-border">
              {group.map(([code, item]) => {
                const [lesson, number] = code.split("-");
                return (
                  <li key={code}>
                    <Link className="flex flex-wrap gap-x-4 py-3 underline" href={path(code)}>
                      <strong>
                        Lesson {lesson} · Example {number}
                      </strong>
                      {item.title}
                    </Link>
                    <p className="pb-2 text-sm">{creditNote(code)}</p>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </section>
    </>
  );
}

export function StandardCheck(params: AssessmentParams & { standard?: string }) {
  const code = params.standard;
  if (typeof code === "string" && Object.hasOwn(exercises, code)) {
    const item = exercises[code as keyof typeof exercises];
    const [lesson, number] = code.split("-");
    const reference = {
      lesson: "IM3 " + lesson + " · Example " + number,
      row: null,
      creditNote: creditNote(code),
    };
    if ("check" in item)
      return renderStandardCheck(params, "Integrated Math 3", {
        [code]: { ...item, ...reference },
      });
    const [check, help, prompt, solution] = written[code as keyof typeof written];
    return renderStandardCheck(params, "Integrated Math 3", {
      [code]: { ...item, ...reference, check, help, return: { prompt, solution } },
    });
  }
  return renderStandardCheck(params, "Integrated Math 3", { ...checks, ...skills, ...methods });
}
