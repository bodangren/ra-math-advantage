import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { loadGradebookRows } from "@/lib/teacher/load-course-overview";
import { GradebookGrid } from "@/components/teacher/GradebookGrid";
import type { Id } from "@/convex/_generated/dataModel";
import { formatCurriculumSegmentLabel } from "@/lib/curriculum/segment-labels";

interface PageProps {
  params: Promise<{ unitNumber: string }>;
}

/**
 * Page wrapper for the unit-level gradebook showing student rows and lesson columns.
 *
 * @param props - The page props.
 * @param props.params - Promise resolving to the route parameters containing unitNumber.
 * @returns The unit gradebook page element or a not-found/redirect response.
 */
export default async function UnitGradebookPage({ params }: PageProps) {
  const { unitNumber: unitNumberParam } = await params;
  const unitNumber = parseInt(unitNumberParam, 10);

  if (Number.isNaN(unitNumber) || unitNumber < 1) {
    notFound();
  }

  const claims = await requireTeacherSessionClaims(`/teacher/units/${unitNumber}`);

  const query = internal.teacher.getTeacherGradebookData;
  const args = { userId: claims.sub as Id<"profiles">, unitNumber };
  const gradebook = await fetchInternalQuery(query, args);
  if (!gradebook) redirect("/teacher");
  const { lessons } = gradebook;
  const rows = await loadGradebookRows(gradebook, (studentIds) =>
    fetchInternalQuery(query, { ...args, studentIds }),
  );
  if (!rows) redirect("/teacher");

  return (
    <div className="teacher-gradebook min-h-screen bg-muted/10 py-10">
      <div className="container mx-auto px-4 space-y-6">
        <header className="space-y-1">
          <Link
            href="/teacher/gradebook"
            className="print:hidden inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Course Gradebook
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {formatCurriculumSegmentLabel(unitNumber)} — Gradebook
          </h1>
          <p className="text-sm text-muted-foreground">
            {rows.length} student{rows.length !== 1 ? "s" : ""} · {lessons.length} lesson
            {lessons.length !== 1 ? "s" : ""}
            {lessons.some((l) => l.isUnitTest) ? " (including unit test)" : ""}
          </p>
        </header>

        <section aria-label={`${formatCurriculumSegmentLabel(unitNumber)} gradebook`}>
          <GradebookGrid rows={rows} lessons={lessons} unitNumber={unitNumber} />
        </section>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ unitNumber: string }> }) {
  const { unitNumber } = await params;
  return { title: formatCurriculumSegmentLabel(Number(unitNumber)) + " gradebook" };
}
