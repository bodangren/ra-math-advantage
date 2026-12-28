import { PrecalcRating } from "./PrecalcRating";
import { standardReviewPath } from "../../../standard-review";
import { coursePath } from "@/lib/courses/paths";
import { requireCourse } from "@/lib/courses/access";
import { enrolledCourses } from "@/lib/courses/catalog";
import checks from "@/curriculum/im3/standard-checks.json";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { teacherRosterScope } from "@/app/teacher/roster";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { StudentCompetencyDetailGrid } from "@/components/teacher/StudentCompetencyDetailGrid";
import {
  rosterFilter,
  rosterHref,
  type RosterFilter,
} from "@/components/teacher/TeacherRosterFilter";

// A linked standard can be absent from both the core checks and this page of results.
const im3Standards = new Set([
  ...Object.keys(checks),
  ...Object.values(credit.standards)
    .flat()
    .map(({ code }) => code),
]);

interface PageProps {
  searchParams?: Promise<
    RosterFilter & {
      cursor?: string | string[];
      strand?: string | string[];
      standard?: string | string[];
    }
  >;
  params: Promise<{ course: string; studentId: string }>;
}

async function loadStudent(
  courseKey: string,
  studentId: string,
  classId?: string,
  cursor?: string,
) {
  const scope = await teacherRosterScope(classId);
  const query = internal.teacher.getTeacherStudentCompetencyDetail;
  const student = { ...scope, studentId, courseKey };
  try {
    return await fetchInternalQuery(query, cursor ? { ...student, cursor } : student);
  } catch (error) {
    if (cursor && error instanceof Error && error.message.includes("InvalidCursor"))
      return fetchInternalQuery(query, student);
    throw error;
  }
}

/**
 * Renders the per-student competency detail page for a teacher, showing
 * mastery breakdowns across standards for a single student.
 *
 * @returns {JSX.Element} The rendered TeacherStudentCompetencyPage JSX.
 */
export default async function TeacherStudentCompetencyPage({ params, searchParams }: PageProps) {
  const { courseKey, claims } = await requireCourse("teacher", params, "/auth/login");
  const { studentId } = await params;
  const search = await searchParams;
  const filter = { ...rosterFilter(search), course: courseKey };
  const strand = courseKey === "im3" && typeof search?.strand === "string" ? search.strand : "";
  const standard =
    courseKey === "im3" && typeof search?.standard === "string" && im3Standards.has(search.standard)
      ? search.standard
      : "";
  const value = search?.cursor;
  const cursor = typeof value === "string" ? value : undefined;
  const studentCompetencyDetail = await loadStudent(courseKey, studentId, filter.classId, cursor);
  const back = rosterHref(coursePath("teacher", courseKey, "competency"), filter);
  if (!studentCompetencyDetail) redirect(back);
  const reviewLinks: Record<string, string> = {};
  for (const { standardCode } of studentCompetencyDetail.competencies) {
    const href = standardReviewPath(courseKey, standardCode);
    if (href) reviewLinks[standardCode] = href;
  }
  const earlierReviews: Record<string, { title: string; href: string }[]> = {};
  if (courseKey === "im3") {
    for (const { courseKey: earlier, title } of await enrolledCourses(claims.sub)) {
      if (earlier !== "im1" && earlier !== "im2") continue;
      for (const code of im3Standards) {
        if (Object.hasOwn(checks, code)) continue;
        const href = standardReviewPath(earlier, code);
        if (href) (earlierReviews[code] ??= []).push({ title, href });
      }
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-8">
      <header className="space-y-2">
        <Link
          href={back}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Scores by standard
        </Link>
        <h1 className="text-3xl font-display font-bold text-foreground [overflow-wrap:anywhere]">
          {studentCompetencyDetail.displayName?.trim() || studentCompetencyDetail.username}
        </h1>
        {(courseKey === "im1" || courseKey === "im2") && (
          <Link
            className="inline-flex min-h-11 items-center underline"
            href={coursePath("teacher", courseKey, "assessments") + "#standards"}
          >
            All Common Core checks
          </Link>
        )}
      </header>

      {courseKey === "precalc" && studentCompetencyDetail.apRatings && (
        <PrecalcRating
          key={JSON.stringify([studentId, filter.classId, studentCompetencyDetail.apRatings])}
          studentId={studentId}
          classId={filter.classId}
          standards={studentCompetencyDetail.competencies}
          ratings={studentCompetencyDetail.apRatings}
        />
      )}
      <section aria-label="Student competency detail">
        <StudentCompetencyDetailGrid
          detail={studentCompetencyDetail}
          reviewLinks={reviewLinks}
          earlierReviews={earlierReviews}
          filter={{ ...filter, strand, standard }}
          cursor={cursor}
          core={
            courseKey !== "im3"
              ? {}
              : Object.fromEntries(Object.entries(checks).map(([code, item]) => [code, item.title]))
          }
        />
      </section>
    </div>
  );
}
