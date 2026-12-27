import { requireStudentSessionClaims } from "@/lib/auth/server";
import { PracticeTestSelection } from "@/components/student/PracticeTestSelection";

export const dynamic = "force-dynamic";

/**
 * Renders the practice tests hub where students select a module to begin
 * a practice test.
 *
 * @returns {JSX.Element} The rendered PracticeTestsHubPage JSX.
 */
export default async function PracticeTestsHubPage() {
  await requireStudentSessionClaims("/student/study/practice-tests");

  return <PracticeTestSelection />;
}
