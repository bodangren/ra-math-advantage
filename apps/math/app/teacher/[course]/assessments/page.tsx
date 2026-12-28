import Link from "next/link";
import { notFound } from "next/navigation";
import change from "@/curriculum/precalc/skill-checks/change.json";
import rates from "@/curriculum/precalc/skill-checks/rates.json";
import polynomials from "@/curriculum/precalc/skill-checks/polynomials.json";
import tangent from "@/curriculum/precalc/skill-checks/tangent.json";
import rational from "@/curriculum/precalc/skill-checks/rational.json";
import transformations from "@/curriculum/precalc/skill-checks/transformations.json";
import selection from "@/curriculum/precalc/skill-checks/selection.json";
import modeling from "@/curriculum/precalc/skill-checks/modeling.json";
import graphs from "@/curriculum/precalc/skill-checks/graphs.json";
import zeros from "@/curriculum/precalc/skill-checks/zeros.json";
import tails from "@/curriculum/precalc/skill-checks/tails.json";
import sequences from "@/curriculum/precalc/skill-checks/sequences.json";
import exponents from "@/curriculum/precalc/skill-checks/exponents.json";
import fit from "@/curriculum/precalc/skill-checks/fit.json";
import composition from "@/curriculum/precalc/skill-checks/composition.json";
import logarithms from "@/curriculum/precalc/skill-checks/logarithms.json";
import logsolve from "@/curriculum/precalc/skill-checks/logsolve.json";
import semilog from "@/curriculum/precalc/skill-checks/semilog.json";
import periodic from "@/curriculum/precalc/skill-checks/periodic.json";
import circle from "@/curriculum/precalc/skill-checks/circle.json";
import waves from "@/curriculum/precalc/skill-checks/waves.json";
import inverse from "@/curriculum/precalc/skill-checks/inverse.json";
import identities from "@/curriculum/precalc/skill-checks/identities.json";
import polar from "@/curriculum/precalc/skill-checks/polar.json";
import motion from "@/curriculum/precalc/skill-checks/motion.json";
import conics from "@/curriculum/precalc/skill-checks/conics.json";
import vectors from "@/curriculum/precalc/skill-checks/vectors.json";
import matrices from "@/curriculum/precalc/skill-checks/matrices.json";
import {
  renderStandardCheck,
  renderAssessmentForms,
  type AssessmentParams,
} from "@math-platform/app-shell/components";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import items from "@/curriculum/precalc/assessment-forms.json";
import unit1 from "@/curriculum/precalc/implementation/class-period-packages/unit-1.json";
import unit2 from "@/curriculum/precalc/implementation/class-period-packages/unit-2.json";
import unit3 from "@/curriculum/precalc/implementation/class-period-packages/unit-3.json";
import unit4 from "@/curriculum/precalc/implementation/class-period-packages/unit-4.json";

const checks = Object.entries({
  ...change,
  ...rates,
  ...polynomials,
  ...tangent,
  ...rational,
  ...transformations,
  ...selection,
  ...modeling,
  ...graphs,
  ...zeros,
  ...tails,
  ...sequences,
  ...exponents,
  ...fit,
  ...composition,
  ...logarithms,
  ...logsolve,
  ...semilog,
  ...periodic,
  ...circle,
  ...waves,
  ...inverse,
  ...identities,
  ...polar,
  ...motion,
  ...conics,
  ...vectors,
  ...matrices,
}).sort(
  ([, a], [, b]) => a.lesson.localeCompare(b.lesson, "en", { numeric: true }) || a.row - b.row,
);
const byRow = Object.fromEntries(checks.map(([, item]) => [item.row, item]));

const tests = [unit1, unit2, unit3, unit4].flatMap(({ unit, periods }) =>
  periods.flatMap((day) => {
    if (day.dayType !== "test" && day.dayType !== "quiz") return [];
    const scope = day.nonInstructionArtifact?.cedScope;
    const range = scope?.match(/^(\d+)\.(\d+)[–-](\d+)\.(\d+)$/);
    if (
      !range ||
      Number(range[1]) !== unit ||
      Number(range[3]) !== unit ||
      Number(range[2]) > Number(range[4])
    )
      throw Error("Invalid assessment scope for " + day.periodId);
    const first = Number(range[2]);
    const sourceLessons = Array.from(
      { length: Number(range[4]) - first + 1 },
      (_, i) => "unit-" + unit + "-topic-" + (first + i) + "-day-" + day.period,
    );
    const label =
      "Unit " +
      unit +
      " · Day " +
      day.period +
      " · " +
      (day.dayType === "quiz" ? "Quiz" : "Test") +
      " · Topics " +
      scope;
    return [{ number: day.period, label, assessmentModules: [unit], sourceLessons }];
  }),
);

export default async function AssessmentForms({
  params: route,
  searchParams,
}: {
  params: CourseParams;
  searchParams: Promise<
    AssessmentParams & {
      skill?: string;
      standard?: string;
      checkpoint?: string;
      prerequisites?: string | string[];
    }
  >;
}) {
  const { course } = await route;
  const destination = "/teacher/" + course + "/assessments";
  const { courseKey } = await requireCourse("teacher", route, destination);
  const params = await searchParams;
  if (params.prerequisites !== undefined) {
    if (typeof params.prerequisites !== "string" || Object.keys(params).length !== 1) notFound();
    const { default: renderKeys } = await import("./prerequisites");
    return renderKeys(courseKey, params.prerequisites, destination);
  }
  const keysLink = (
    <Link
      href={destination + "?prerequisites=all"}
      prefetch={false}
      className="mx-auto block min-h-11 max-w-4xl px-6 py-3 font-semibold underline print:hidden"
    >
      Prerequisite practice keys
    </Link>
  );
  if (courseKey === "im1" || courseKey === "im2") {
    if (params.skill !== undefined) notFound();
    const { default: renderForms } =
      courseKey === "im1" ? await import("./im1") : await import("./im2");
    const forms = renderForms(params, destination);
    return Object.keys(params).length === 0 ? (
      <>
        {keysLink}
        {forms}
      </>
    ) : (
      forms
    );
  }
  if (courseKey !== "precalc" || params.checkpoint !== undefined) notFound();
  const { skill, standard } = params;
  if (skill !== undefined || standard !== undefined) {
    if (skill !== undefined && standard !== undefined) notFound();
    const row =
      skill === undefined ? standard : checks.find(([id]) => id === skill)?.[1].row.toString();
    return renderStandardCheck(
      { ...params, standard: row },
      "AP Precalculus",
      byRow,
      "/teacher/precalc/assessments",
    );
  }
  const schedule = renderAssessmentForms(
    params,
    tests,
    items,
    "AP Precalculus",
    "Each unit starts on Day 1. Allow time for written work and graphs on the unit tests. These forms sample the topics in each range.",
    (units) =>
      units.includes(4)
        ? "Use column vectors for matrix transformations."
        : "Give exact values unless the question asks for an estimate.",
    "Teacher dashboard",
    (slug, lesson) => {
      const step = items[slug as keyof typeof items].followUp;
      const { row, focus } = step;
      const form = "form" in step ? "&form=" + step.form : "";
      return (
        <>
          <p>{focus}</p>
          <Link
            className="block py-2.5 underline"
            prefetch={false}
            href={"/teacher/precalc/assessments?standard=" + row + form + "&view=key"}
          >
            Check one step · {byRow[row].title}
          </Link>
          <p>
            Return to the missed step. Ask for a new example without help. Keep the original score.
          </p>
          <details>
            <summary className="cursor-pointer py-2.5 font-medium underline">
              Related written checks for Topic {lesson}
            </summary>
            <p>
              Use a check only if its method matches the missed step. If none matches, review the
              written work.
            </p>
            {lesson === "3.13" && (
              <p>
                Use the Topic 3.3 check. Review the negative radius and the complex number
                separately.
              </p>
            )}
            <ul className="divide-y divide-border">
              {checks
                .filter(([, item]) =>
                  lesson === "3.13" ? item.row === 912 : item.lesson === "Topic " + lesson,
                )
                .map(([id, item]) => (
                  <li key={id}>
                    <Link
                      className="block py-2.5 underline"
                      prefetch={false}
                      href={"/teacher/precalc/assessments?standard=" + item.row + "&view=key"}
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </details>
        </>
      );
    },
    {},
    { assessments: "/teacher/precalc/assessments", dashboard: "/teacher/dashboard?course=precalc" },
  );
  if (params.block !== undefined) return schedule;
  return (
    <>
      {keysLink}
      {schedule}
      <section
        id="standards"
        aria-labelledby="written-checks"
        className="mx-auto max-w-4xl space-y-4 px-6 pb-12"
      >
        <h2 id="written-checks" className="font-display text-3xl">
          Written skill checks
        </h2>
        <p>Start with Direct entry. These checks do not change grades or placement.</p>
        <details>
          <summary className="cursor-pointer py-2.5 font-semibold underline">
            When to use each check
          </summary>
          <p>
            Use Direct entry before instruction. If a student misses a step, review it with the
            teacher key. Give Return after help. Record the help you gave.
          </p>
          <p>
            Give Independent confirmation without hints on a later day. Use a different problem if
            the student has seen the solution.
          </p>
        </details>
        {[unit1, unit2, unit3, unit4].map(({ unit }) => (
          <details key={unit} className="card-surface px-4">
            <summary className="cursor-pointer py-3 font-semibold">Unit {unit}</summary>
            <ul className="divide-y divide-border">
              {checks
                .filter(([, item]) => item.lesson.startsWith("Topic " + unit + "."))
                .map(([id, item]) => (
                  <li key={id}>
                    <Link
                      className="block py-3 underline"
                      prefetch={false}
                      href={"/teacher/precalc/assessments?standard=" + item.row}
                    >
                      {item.lesson} · {item.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </details>
        ))}
      </section>
    </>
  );
}
