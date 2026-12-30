import { requireStudentSessionClaims } from "@/lib/auth/server";
import { PracticeTestSelection } from "@/components/student/PracticeTestSelection";
import { loadPracticeUnits } from "@/lib/practice-tests/units";

export const dynamic = "force-dynamic";

export default async function PracticeTestsHubPage() {
  const claims = await requireStudentSessionClaims("/student/study/practice-tests");
  return <PracticeTestSelection units={await loadPracticeUnits(claims.sub)} />;
}

export const metadata = { title: "Practice tests" };
