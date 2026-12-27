import {
  renderAssessmentForms,
  renderCheckpointConfirmation,
  renderStandardReview,
  type AssessmentParams,
} from "@math-platform/app-shell/components";
import confirmations from "@/curriculum/im1/checkpoint-confirmations.json";
import review from "@/curriculum/im1/standard-review.json";
import checks from "@/curriculum/im1/standard-checks.json";
import work from "@/curriculum/im1/lesson-practice.json";
import items from "@/curriculum/im1/assessment-forms.json";

const tests = [
  [26, 1, 2],
  [53, 3, 4],
  [66, 5],
  [90, 6, 7],
  [102, 8],
  [115, 9],
  [140, 10, 11],
  [157, 12],
  [180, 13, 14],
].map(([number, ...assessmentModules]) => ({
  number,
  assessmentModules,
  sourceLessons: Object.keys(items).filter((slug) =>
    assessmentModules.includes(Number(slug.split("-")[1])),
  ),
}));

export default function renderForms(
  params: AssessmentParams & { standard?: string; checkpoint?: string },
  assessments: string,
) {
  const course = "Integrated Math 1";
  const independent = () =>
    renderCheckpointConfirmation(
      params,
      course,
      confirmations,
      (slug) => {
        const item = work[slug as keyof typeof work];
        return { prompt: item.checkpoint.prompt, review: item.review };
      },
      assessments,
    );
  if (params.checkpoint !== undefined) return independent();
  const standards = () =>
    renderStandardReview(
      params,
      course,
      review,
      checks,
      items,
      (slug) => work[slug as keyof typeof work].paper,
      assessments,
    );
  if (params.standard !== undefined) return standards();
  const scheduled = renderAssessmentForms(
    params,
    tests,
    items,
    course,
    "Allow time for the graphs and written proofs. For Block 3, supply a calculator that can fit a line and give the correlation coefficient.",
    (modules) =>
      modules.includes(5) ? "Use a calculator for linear regression and correlation." : "",
    "My classes",
    "checkpoint",
    review,
    { assessments, dashboard: "/teacher/classes" },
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
