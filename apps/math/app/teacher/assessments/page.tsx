import { coursePath } from "@/lib/courses/paths";
import Link from "next/link";
import skills from "@/curriculum/im3/independent-skill-checks.json";
import methods from "@/curriculum/im3/assessment-methods.json";
import { renderAssessmentForms, type AssessmentParams } from "@math-platform/app-shell/components";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { StandardCheck, StandardList } from "./StandardCheck";
import items from "../../../curriculum/im3/assessment-forms.json";
import module1 from "../../../curriculum/im3/implementation/class-period-packages/module-1.json";
import module2 from "../../../curriculum/im3/implementation/class-period-packages/module-2.json";
import module3 from "../../../curriculum/im3/implementation/class-period-packages/module-3.json";
import module4 from "../../../curriculum/im3/implementation/class-period-packages/module-4.json";
import module5 from "../../../curriculum/im3/implementation/class-period-packages/module-5.json";
import module6 from "../../../curriculum/im3/implementation/class-period-packages/module-6.json";
import module7 from "../../../curriculum/im3/implementation/class-period-packages/module-7.json";
import module8 from "../../../curriculum/im3/implementation/class-period-packages/module-8.json";
import module9 from "../../../curriculum/im3/implementation/class-period-packages/module-9.json";

const sections = ["Fluency", "Conceptual reasoning", "Modeling and application"];
const tests = [module1, module2, module3, module4, module5, module6, module7, module8, module9].map(
  ({ module, periods }) => {
    const test = periods.find((day) => day.dayType === "test");
    if (!test) throw Error("Missing test for Module " + module);
    const sourceLessons = sections.flatMap((section) =>
      Object.entries(items)
        .filter(
          ([slug, pair]) => slug.startsWith("module-" + module + "-") && pair.section === section,
        )
        .map(([slug]) => slug),
    );
    return {
      number: test.period,
      assessmentModules: [module],
      label: "Module " + module + " · Day " + test.period,
      sourceLessons,
    };
  },
);
// A scoring guide opens the worked check. The module list starts with the question only.
function methodLink(slug: string, lesson?: string) {
  const pair = items[slug as keyof typeof items];
  const { objective } = pair;
  const step = "followUp" in pair ? pair.followUp : undefined;
  const skill = skills[objective as keyof typeof skills];
  const method = skill ?? methods[objective as keyof typeof methods];
  const path = "/teacher/assessments?standard=" + (step?.code ?? objective);
  return (
    <>
      <Link
        className="inline-flex min-h-11 items-center underline"
        prefetch={false}
        href={lesson ? path + "&view=key" : path}
      >
        {!lesson && "Objective " + objective + " · "}
        {step
          ? "Check one step · " + step.code
          : (lesson ? "Check the method · " : "") + method.title}
      </Link>
      {step && <p>{step.focus} Use this check only for the matching step.</p>}
      {lesson && !skill && (
        <Link
          className="block min-h-11 py-2.5 underline"
          prefetch={false}
          href={coursePath("teacher", "im3", "lesson/") + slug.split("-").slice(0, 4).join("-")}
        >
          Preview Lesson {lesson}
        </Link>
      )}
    </>
  );
}

export default async function AssessmentForms({
  searchParams,
}: {
  searchParams: Promise<AssessmentParams & { standard?: string }>;
}) {
  await requireTeacherSessionClaims("/auth/login", "/student/dashboard");
  const params = await searchParams;
  if (params.standard !== undefined) return StandardCheck(params);
  const scheduled = renderAssessmentForms(
    params,
    tests,
    items,
    "Integrated Math 3",
    "Allow time for 11 questions in Module 1 and nine in Module 7. Review the objective for each missed question. Check the prerequisite and give targeted remediation before a retake. Record the evidence for each objective separately.",
    ([module]) =>
      "Use exact values unless the question asks for an estimate." +
      (module === 6
        ? " Keep logarithms in exact form."
        : module === 8
          ? " You may use a calculator for arithmetic."
          : ""),
    "Teacher dashboard",
    methodLink,
  );
  if (params.block !== undefined) return scheduled;
  return (
    <>
      <Link
        className="mx-auto block min-h-11 max-w-4xl px-6 py-3 font-semibold underline print:hidden"
        prefetch={false}
        href={coursePath("teacher", "im3", "assessments?prerequisites=all")}
      >
        Prerequisite practice keys
      </Link>
      {scheduled}
      <section
        id="method-checks"
        className="mx-auto max-w-4xl space-y-4 px-6 pb-10 [overflow-wrap:anywhere]"
      >
        <h2 className="font-display text-3xl">Check a method before the test</h2>
        <p>
          Choose an objective to open a student question. Give it without help. If the student makes
          an error, open the teacher key to check one step. Use a different problem after help.
        </p>
        <p>Confirm the method on another day. These checks give no automatic credit.</p>
        {tests.map(({ assessmentModules: [module], sourceLessons }) => (
          <details key={module} className="card-surface px-4">
            <summary className="cursor-pointer py-3 font-semibold">Module {module}</summary>
            <ul className="divide-y divide-border">
              {sourceLessons.map((slug) => (
                <li className="py-2" key={slug}>
                  {methodLink(slug)}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>
      <StandardList />
    </>
  );
}
