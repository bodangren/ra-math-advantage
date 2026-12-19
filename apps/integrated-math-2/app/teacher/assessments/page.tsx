import { renderAssessmentForms, type AssessmentParams } from "@math-platform/app-shell/components";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import items from "../../../curriculum/assessment-forms.json";
import calendar from "../../../curriculum/calendar.json";

const tests = calendar.periods
  .filter((day) => day.dayType === "test")
  .map(({ number, assessmentModules, sourceLessons }) => {
    if (!assessmentModules?.length || !sourceLessons?.length)
      throw Error("Missing assessment lessons for day " + number);
    return { number, assessmentModules, sourceLessons };
  });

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
    "Integrated Math 2",
    "Check the time needed for Block 4 with 17 questions and Block 6 with seven graphs. Set the time limit before you print.",
    (modules) =>
      modules.includes(1) ? "Use a compass and straightedge for the construction." : "",
  );
}
