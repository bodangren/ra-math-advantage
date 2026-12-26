import Link from "next/link";
import skills from "@/curriculum/independent-skill-checks.json";
import { renderAssessmentForms, type AssessmentParams } from "@math-platform/app-shell/components";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { StandardCheck, StandardList } from "./StandardCheck";
import items from "../../../curriculum/assessment-forms.json";
import module1 from "../../../curriculum/implementation/class-period-packages/module-1.json";
import module2 from "../../../curriculum/implementation/class-period-packages/module-2.json";
import module3 from "../../../curriculum/implementation/class-period-packages/module-3.json";
import module4 from "../../../curriculum/implementation/class-period-packages/module-4.json";
import module5 from "../../../curriculum/implementation/class-period-packages/module-5.json";
import module6 from "../../../curriculum/implementation/class-period-packages/module-6.json";
import module7 from "../../../curriculum/implementation/class-period-packages/module-7.json";
import module8 from "../../../curriculum/implementation/class-period-packages/module-8.json";
import module9 from "../../../curriculum/implementation/class-period-packages/module-9.json";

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
    (slug, lesson) => {
      const { objective } = items[slug as keyof typeof items];
      const check = skills[objective as keyof typeof skills];
      return (
        <Link
          className="inline-flex min-h-11 items-center underline"
          prefetch={false}
          href={
            check
              ? "/teacher/assessments?standard=" + objective + "&view=key"
              : "/teacher/lesson/" + slug.split("-").slice(0, 4).join("-")
          }
        >
          {check ? "Check the method · " + check.title : "Preview Lesson " + lesson}
        </Link>
      );
    },
  );
  if (params.block !== undefined) return scheduled;
  return (
    <>
      {scheduled}
      <StandardList />
    </>
  );
}
