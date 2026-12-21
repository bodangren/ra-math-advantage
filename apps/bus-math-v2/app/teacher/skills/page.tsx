import { redirect } from "next/navigation";
import { SkillProgressView } from "@/components/SkillProgressView";
import type { Id } from "@/convex/_generated/dataModel";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export default async function TeacherSkills() {
  const claims = await requireTeacherSessionClaims("/teacher/skills");
  const data = await fetchInternalQuery(internal.teacher.getTeacherDashboardData, {
    userId: claims.sub as Id<"profiles">,
  });
  if (!data) redirect("/auth/login");
  return (
    <SkillProgressView
      students={data.students.map(({ id, displayName, username }) => ({
        id,
        name: displayName || username,
      }))}
    />
  );
}
