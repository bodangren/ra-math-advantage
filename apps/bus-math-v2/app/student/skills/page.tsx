import { SkillProgressView } from "@/components/SkillProgressView";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { currentDashboard } from "@/lib/student/current-dashboard";

export default async function StudentSkills({
  searchParams,
}: { searchParams?: Promise<{ unit?: string | string[] }> } = {}) {
  const { unit } = (await searchParams) ?? {};
  const linkedUnit = typeof unit === "string" && /^[1-8]$/.test(unit) ? unit : undefined;
  const claims = await requireStudentSessionClaims(
    linkedUnit ? "/student/skills?unit=" + linkedUnit : "/student/skills",
  );
  const initialUnit = linkedUnit ?? (await currentDashboard(claims.sub)).skillUnit;
  return <SkillProgressView key={initialUnit} initialUnit={initialUnit} />;
}

export const metadata = { title: "Skill progress" };
