import { requireStudentSessionClaims } from "@/lib/auth/server";
import { StudyHubHome } from "@/components/student/StudyHubHome";

export const dynamic = "force-dynamic";

/**
 * Page wrapper for the study hub home view.
 *
 * @returns The study hub home component.
 */
export default async function StudyHubPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string }>;
}) {
  const { unit } = await searchParams;
  const initialUnit = unit && /^[1-8]$/.test(unit) ? Number(unit) : undefined;
  await requireStudentSessionClaims("/student/study");

  return (
    <StudyHubHome
      key={initialUnit}
      initialUnit={initialUnit}
      practiceTestsEnabled={process.env.BM2_PRACTICE_TESTS === "enabled"}
    />
  );
}

export const metadata = { title: "Study tools" };
