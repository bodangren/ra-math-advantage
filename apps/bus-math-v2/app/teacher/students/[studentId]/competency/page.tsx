import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { StudentCompetencyDetailGrid } from "@/components/teacher/StudentCompetencyDetailGrid";
import type { StudentCompetencyDetail } from "@math-platform/teacher-reporting-core";

/**
 * Page wrapper for viewing a specific student's competency detail.
 *
 * @param props - The page props.
 * @param props.params - The route parameters containing the student ID.
 * @returns The student competency detail page or a redirect.
 */
export default async function TeacherStudentCompetencyPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const claims = await requireTeacherSessionClaims(`/teacher/students/${studentId}/competency`);

  const studentCompetencyDetail = await fetchInternalQuery(
    internal.teacher.getTeacherStudentCompetencyDetail,
    {
      userId: claims.sub as never,
      studentId: studentId as never,
    },
  );

  if (!studentCompetencyDetail) redirect("/teacher/competency");

  const detail = studentCompetencyDetail as StudentCompetencyDetail;

  return (
    <div className="min-h-screen bg-muted/10 py-10">
      <div className="container mx-auto px-4 space-y-6">
        <header className="space-y-1">
          <Link
            href="/teacher/competency"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Class standards
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Student standards
          </h1>
        </header>

        <section aria-label="Student standards">
          <StudentCompetencyDetailGrid detail={detail} />
        </section>
      </div>
    </div>
  );
}

export const metadata = { title: "Student competencies" };
