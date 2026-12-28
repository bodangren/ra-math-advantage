import { coursePath } from "@/lib/courses/paths";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { PracticeTestSelection } from "@/components/student/PracticeTestSelection";

export const dynamic = "force-dynamic";

export const metadata = { title: "Practice tests" };

/**
 * Renders the practice tests hub where students select a module to begin
 * a practice test.
 *
 * @returns {JSX.Element} The rendered PracticeTestsHubPage JSX.
 */
export default async function PracticeTestsHubPage({ params }: { params: CourseParams }) {
  await requireCourse("student", params, coursePath("student", "im3", "study/practice-tests"));

  return <PracticeTestSelection />;
}
