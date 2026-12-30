import Link from "next/link";
import { redirect } from "next/navigation";
import { SkillProgressView } from "@/components/SkillProgressView";
import type { Id } from "@/convex/_generated/dataModel";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export default async function TeacherSkills({
  searchParams,
}: { searchParams?: Promise<{ studentId?: string; unit?: string }> } = {}) {
  const claims = await requireTeacherSessionClaims("/teacher/skills");
  const data = await fetchInternalQuery(internal.teacher.getTeacherReportContext, {
    userId: claims.sub as Id<"profiles">,
    includeStudents: true,
  });
  if (!data) redirect("/auth/login");
  const { studentId, unit } = (await searchParams) ?? {};
  if (studentId !== undefined && !data.students.some((student) => student.id === studentId))
    return (
      <div className="p-8">
        <p>This student is no longer assigned to you.</p>
        <Link className="underline" href="/teacher/gradebook">
          Back to gradebook
        </Link>
      </div>
    );
  return (
    <SkillProgressView
      key={JSON.stringify([studentId, unit])}
      initialStudentId={studentId}
      initialUnit={typeof unit === "string" && /^[1-8]$/.test(unit) ? unit : undefined}
      students={data.students.map(({ id, displayName, username }) => ({
        id,
        name: displayName || username,
      }))}
    />
  );
}

export const metadata = { title: "Class skills" };
