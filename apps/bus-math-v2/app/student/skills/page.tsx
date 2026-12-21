import { SkillProgressView } from "@/components/SkillProgressView";
import { requireStudentSessionClaims } from "@/lib/auth/server";

export default async function StudentSkills() {
  await requireStudentSessionClaims("/student/skills");
  return <SkillProgressView />;
}
