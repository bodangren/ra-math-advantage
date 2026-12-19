import { renderAssessmentForms, type AssessmentParams } from "@math-platform/app-shell/components";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import items from "../../../curriculum/assessment-forms.json";
import unit1 from "../../../curriculum/implementation/class-period-packages/unit-1.json";
import unit2 from "../../../curriculum/implementation/class-period-packages/unit-2.json";
import unit3 from "../../../curriculum/implementation/class-period-packages/unit-3.json";
import unit4 from "../../../curriculum/implementation/class-period-packages/unit-4.json";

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
  searchParams,
}: {
  searchParams: Promise<AssessmentParams>;
}) {
  await requireTeacherSessionClaims("/teacher/assessments");
  return renderAssessmentForms(
    await searchParams,
    tests,
    items,
    "AP Precalculus",
    "Each unit starts on Day 1. Allow time for written work and graphs on the unit tests. These forms sample the topics in each range.",
    (units) =>
      units.includes(4)
        ? "Use column vectors for matrix transformations."
        : "Give exact values unless the question asks for an estimate.",
  );
}
