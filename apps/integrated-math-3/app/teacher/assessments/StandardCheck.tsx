import Link from "next/link";
import { renderStandardCheck, type AssessmentParams } from "@math-platform/app-shell/components";
import checks from "../../../curriculum/standard-checks.json";
import skills from "../../../curriculum/independent-skill-checks.json";
import credit from "../../../curriculum/skill-graph/im3-independent-practice-credit.json";
import exercises from "../../../curriculum/exercise-checks.json";
import written from "../../../curriculum/independent-written-review.json";

const root = "/teacher/assessments";
const path = (code: string) => root + "?standard=" + code;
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
        <p>
          These drafts cover the 41 core standards in the IM3 review. Check earlier work first. Use
          a question only when you need more evidence. Give direct entry without hints. If the
          student needs help, use the shorter question in the key. Give the return problem after
          instruction.
        </p>
        <p>
          Check a fresh problem independently before you decide on mastery. Record the date and any
          help separately. Enter each decision in the Common Core review. These checks do not change
          grades or placement.
        </p>
        <p>
          Use the six statistical inference checks for course decisions only. The local report has
          no MAP Growth area for these standards.
        </p>
        <a href="#skill-checks" className="inline-block py-2 underline">
          Go to independent skill checks
        </a>
        <a href="#exercise-checks" className="block py-2 underline">
          Go to exercise checks
        </a>
        {Object.entries(areas).map(([prefix, area]) => (
          <section key={prefix} className="card-surface p-5">
            <h3 className="mb-3 font-display text-xl">{area}</h3>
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
          </section>
        ))}
      </section>
      <section
        id="skill-checks"
        className="mx-auto max-w-4xl space-y-5 px-6 pb-12 [overflow-wrap:anywhere]"
      >
        <h2 className="font-display text-3xl">Independent skill checks</h2>
        <p>
          Use these draft questions when an assignment covers only part of a skill. The codes below
          identify course objectives. Check the student&apos;s method for each part. A correct
          answer gives no automatic credit.
        </p>
        <p>
          Start with direct entry. If the student makes an error, open the teacher key to check one
          step. Teach that step if necessary. Give the return problem. Use a fresh confirmation
          question on a different day without help.
        </p>
        <ul className="card-surface divide-y divide-border px-5">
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
      </section>
      <section
        id="exercise-checks"
        className="mx-auto max-w-4xl space-y-5 px-6 pb-12 [overflow-wrap:anywhere]"
      >
        <h2 className="font-display text-3xl">Exercise checks</h2>
        <p>
          Use these questions when an exercise leaves part of a skill untested. The status applies
          to the original skill link. Keep the original grade. These questions give no automatic
          mastery credit.
        </p>
        <p>
          Give direct entry without hints. Check the method before you give help. The return problem
          can repeat the paper practice. Use independent confirmation on another day. Replace a
          question if the student has seen it.
        </p>
        <ul className="card-surface divide-y divide-border px-5">
          {Object.entries(exercises).map(([code, item]) => {
            const [lesson, number] = code.split("-");
            return (
              <li key={code}>
                <Link className="flex flex-wrap gap-x-4 py-3 underline" href={path(code)}>
                  <strong>
                    Lesson {lesson} · Example {number}
                  </strong>
                  {item.title}
                </Link>
                <span>{Object.hasOwn(credit.withdrawn, code) ? "Withdrawn" : "On hold"}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

export function StandardCheck(params: AssessmentParams & { standard?: string }) {
  const code = params.standard;
  if (typeof code === "string" && Object.hasOwn(exercises, code)) {
    const item = exercises[code as keyof typeof exercises];
    const [lesson, number] = code.split("-");
    const reference = { lesson: "IM3 " + lesson + " · Example " + number, row: null };
    if ("check" in item)
      return renderStandardCheck(params, "Integrated Math 3", {
        [code]: { ...item, ...reference },
      });
    const [check, help, prompt, solution] = written[code as keyof typeof written];
    return renderStandardCheck(params, "Integrated Math 3", {
      [code]: { ...item, ...reference, check, help, return: { prompt, solution } },
    });
  }
  return renderStandardCheck(params, "Integrated Math 3", { ...checks, ...skills });
}
