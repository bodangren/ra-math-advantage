import { SkillProgressView } from "@/components/SkillProgressView";
import { requireStudentSessionClaims } from "@/lib/auth/server";

export default async function StudentSkills({
  searchParams,
}: { searchParams?: Promise<{ unit?: string | string[] }> } = {}) {
  const { unit } = (await searchParams) ?? {};
  const initialUnit = typeof unit === "string" && /^[1-8]$/.test(unit) ? unit : undefined;
  await requireStudentSessionClaims(
    initialUnit ? "/student/skills?unit=" + initialUnit : "/student/skills",
  );
  return <SkillProgressView key={initialUnit} initialUnit={initialUnit} />;
}
