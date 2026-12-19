import { renderAssessmentForms, type AssessmentParams } from "@math-platform/app-shell/components";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import items from "../../../curriculum/assessment-forms.json";
import { notFound } from "next/navigation";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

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

export default async function AssessmentForms({
  searchParams,
}: {
  searchParams: Promise<AssessmentParams>;
}) {
  const { sub, username, organizationId, role } =
    await requireTeacherSessionClaims("/teacher/assessments");
  if (
    !organizationId ||
    (await fetchInternalQuery(internal.teacher.canReviewAssessments, {
      userId: sub,
      username,
      organizationId,
      role,
    })) !== true
  )
    notFound();
  return renderAssessmentForms(
    await searchParams,
    tests,
    items,
    "Integrated Math 1",
    "Allow time for the graphs and written proofs. For Block 3, supply a calculator that can fit a line and give the correlation coefficient.",
    (modules) =>
      modules.includes(5) ? "Use a calculator for linear regression and correlation." : "",
  );
}
