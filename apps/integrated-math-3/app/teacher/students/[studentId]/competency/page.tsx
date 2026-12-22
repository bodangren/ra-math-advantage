import checks from "@/curriculum/standard-checks.json";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { StudentCompetencyDetailGrid } from "@/components/teacher/StudentCompetencyDetailGrid";

interface PageProps {
  searchParams?: Promise<{ cursor?: string | string[] }>;
  params: Promise<{ studentId: string }>;
}

/**
 * Renders the per-student competency detail page for a teacher, showing
 * mastery breakdowns across standards for a single student.
 *
 * @returns {JSX.Element} The rendered TeacherStudentCompetencyPage JSX.
 */
export default async function TeacherStudentCompetencyPage({ params, searchParams }: PageProps) {
  const { studentId } = await params;
  const value = (await searchParams)?.cursor;
  const cursor = typeof value === "string" ? value : undefined;
  const claims = await requireTeacherSessionClaims("/auth/login");

  const query = internal.teacher.getTeacherStudentCompetencyDetail;
  const student = { userId: claims.sub, studentId };
  const studentCompetencyDetail = await fetchInternalQuery(
    query,
    cursor ? { ...student, cursor } : student,
  ).catch((error: unknown) => {
    if (cursor && error instanceof Error && error.message.includes("InvalidCursor")) {
      return fetchInternalQuery(query, student);
    }
    throw error;
  });

  if (!studentCompetencyDetail) redirect("/teacher/competency");

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-8">
      <header className="space-y-2">
        <Link
          href="/teacher/competency"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Competency Heatmap
        </Link>
        <h1 className="text-3xl font-display font-bold text-foreground">
          Student Competency Detail
        </h1>
      </header>

      <section aria-label="Student competency detail">
        <StudentCompetencyDetailGrid
          detail={studentCompetencyDetail}
          core={Object.fromEntries(
            Object.entries(checks).map(([code, item]) => [code, item.title]),
          )}
        />
      </section>
    </div>
  );
}
