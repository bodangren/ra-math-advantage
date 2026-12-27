import {
  renderAssessmentForms,
  renderCheckpointConfirmation,
  renderStandardReview,
  type AssessmentParams,
} from "@math-platform/app-shell/components";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import confirmations from "@/curriculum/checkpoint-confirmations.json";
import checkpoints from "@/curriculum/questions.json";
import guidance from "@/curriculum/checkpoint-review.json";
import review from "../../../curriculum/standard-review.json";
import checks from "../../../curriculum/standard-checks.json";
import work from "../../../curriculum/independent-paper.json";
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
  searchParams: Promise<AssessmentParams & { standard?: string; checkpoint?: string }>;
}) {
  await requireTeacherSessionClaims("/teacher/assessments");
  const params = await searchParams;
  const course = "Integrated Math 2";
  const independent = () =>
    renderCheckpointConfirmation(params, course, confirmations, (slug) => {
      return {
        prompt: checkpoints[slug as keyof typeof checkpoints].prompt,
        review: guidance[slug as keyof typeof guidance],
      };
    });
  if (params.checkpoint !== undefined) return independent();
  const standards = () =>
    renderStandardReview(
      params,
      course,
      review,
      checks,
      items,
      (slug) => work[slug as keyof typeof work],
    );
  if (params.standard !== undefined) return standards();
  const scheduled = renderAssessmentForms(
    params,
    tests,
    items,
    course,
    "Check the time needed for Block 4 with 17 questions and Block 6 with seven graphs. Set the time limit before you print.",
    (modules) =>
      modules.includes(1) ? "Use a compass and straightedge for the construction." : "",
    "My classes",
    "checkpoint",
    review,
  );
  if (params.block !== undefined) return scheduled;
  return (
    <>
      {scheduled}
      {independent()}
      {standards()}
    </>
  );
}
