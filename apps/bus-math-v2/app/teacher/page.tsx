import { redirect } from "next/navigation";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { TeacherDashboardContent } from "@/components/teacher/TeacherDashboardContent";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";

export default async function TeacherDashboardPage() {
  const claims = await requireTeacherSessionClaims("/teacher");
  const query = internal.teacher.getTeacherDashboardData;
  const args = { userId: claims.sub as Id<"profiles">, includeWorkbooks: true };
  const data = await fetchInternalQuery(query, args);
  if (!data) redirect("/auth/login");
  const students = [...data.students];
  for (const studentIds of data.groups) {
    const group = await fetchInternalQuery(query, { ...args, studentIds });
    if (!group) redirect("/auth/login");
    students.push(...group.students);
  }
  return (
    <TeacherDashboardContent
      teacher={{ username: data.teacher.username, organizationName: data.teacher.organizationName }}
      students={students}
      deactivated={data.deactivated}
    />
  );
}

export const metadata = { title: "Teacher dashboard" };
