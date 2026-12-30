import { loadCourseOverview } from "@/lib/teacher/load-course-overview";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { CourseOverviewGrid } from "@/components/teacher/CourseOverviewGrid";

/**
 * Course gradebook page for teachers showing all students and unit columns.
 *
 * @returns The course gradebook page element or a redirect.
 */
export default async function CourseGradebookPage() {
  const claims = await requireTeacherSessionClaims("/teacher/gradebook");

  const courseOverview = await loadCourseOverview(claims.sub);

  if (!courseOverview) redirect("/teacher");

  const { rows, units } = courseOverview;

  return (
    <div className="teacher-gradebook min-h-screen bg-muted/10 py-10">
      <div className="container mx-auto px-4 space-y-6">
        <header className="space-y-1">
          <Link
            href="/teacher"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground print:hidden"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Teacher dashboard
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">Course Gradebook</h1>
          <p className="text-sm text-muted-foreground">
            {rows.length} student{rows.length !== 1 ? "s" : ""} · {units.length} unit
            {units.length !== 1 ? "s" : ""}
            <span className="print:hidden">
              {" "}
              · Click a unit header to view the lesson-level gradebook.
            </span>
          </p>
        </header>

        <section aria-label="Course overview gradebook">
          <CourseOverviewGrid rows={rows} units={units} />
        </section>
      </div>
    </div>
  );
}

export const metadata = { title: "Gradebook" };
