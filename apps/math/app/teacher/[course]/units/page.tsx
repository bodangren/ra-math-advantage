import { moduleCounts } from "@/app/teacher/roster";
import { coursePath } from "@/lib/courses/paths";
import { getCourse } from "@/lib/courses/registry";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import {
  rosterFilter,
  rosterHref,
  type RosterFilter,
} from "@/components/teacher/TeacherRosterFilter";
import Link from "next/link";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";

interface StandardCoverage {
  standardId: string;
  standardCode: string;
  standardDescription: string;
  studentFriendlyDescription: string | null;
  category: string | null;
  lessons: Array<{
    lessonId: string;
    lessonTitle: string;
    lessonSlug: string;
    lessonOrderIndex: number;
    isPrimary: boolean;
  }>;
}

interface LessonInfo {
  id: string;
  title: string;
  slug: string;
  unitNumber: number;
  orderIndex: number;
  learningObjectives: string[];
}

interface StandardsCoverageResult {
  standards: StandardCoverage[];
  lessons: LessonInfo[];
}

interface PageProps {
  params: CourseParams;
  searchParams?: Promise<RosterFilter & { unit?: string }>;
}

export default async function TeacherUnitsPage({ params: route, searchParams }: PageProps) {
  const { claims, courseKey, unitLabel } = await requireCourse("teacher", route, "/auth/login");
  const MODULE_COUNT = moduleCounts[courseKey];
  const params = await searchParams;
  const filter = rosterFilter(params);
  const unitNumber = Math.max(1, Math.min(MODULE_COUNT, parseInt(params?.unit ?? "1", 10) || 1));
  const coverage: StandardsCoverageResult | null = await fetchInternalQuery(
    internal.teacher.getStandardsCoverage,
    { unitNumber, courseKey, userId: claims.sub as Id<"profiles"> },
  );

  if (!coverage) return <p>Standards coverage is unavailable.</p>;

  return (
    <div className="max-w-5xl mx-auto min-w-0 space-y-6 py-8">
      <header className="space-y-1">
        <p>{getCourse(courseKey).title}</p>
        <h1 className="text-3xl font-display font-bold text-foreground">{unitLabel}s</h1>
        <p className="text-sm text-muted-foreground">
          Preview each lesson before class. To give a lesson to a class, open{" "}
          <Link
            className="underline"
            href={rosterHref(coursePath("teacher", courseKey, "lessons"), {
              classId: filter.classId,
            })}
          >
            Assign lessons
          </Link>
          .
        </p>
      </header>
      <nav aria-label={`${unitLabel}s`} className="flex flex-wrap gap-2">
        {Array.from({ length: MODULE_COUNT }, (_, i) => i + 1).map((number) => (
          <Link
            key={number}
            href={rosterHref(coursePath("teacher", courseKey, `units?unit=${number}`), filter)}
            aria-current={number === unitNumber ? "page" : undefined}
            className={`px-3 py-2 rounded-md text-sm font-medium border ${number === unitNumber ? "bg-primary text-primary-foreground border-transparent" : "border-border text-foreground hover:bg-muted/40"}`}
          >
            {unitLabel} {number}
          </Link>
        ))}
      </nav>
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-foreground">
            {unitLabel} {unitNumber} lessons
          </h2>
          <Link
            href={rosterHref(`/teacher/gradebook?unit=${unitNumber}`, {
              ...filter,
              course: courseKey,
            })}
            className="text-sm font-medium text-primary underline"
          >
            Lesson progress
          </Link>
        </div>
        {coverage.lessons.length === 0 && (
          <p>
            No published lessons are available for {unitLabel} {unitNumber}.
          </p>
        )}
        {coverage.lessons.map((lesson) => (
          <div key={lesson.id} className="card-workbook p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-card-foreground break-words">
                {unitNumber}.{lesson.orderIndex} {lesson.title}
              </h3>
              <Link
                href={rosterHref(
                  coursePath("teacher", courseKey, `lesson/${encodeURIComponent(lesson.slug)}`),
                  {
                    classId:
                      courseKey === "im1" || courseKey === "im2" ? filter.classId : undefined,
                  },
                )}
                className="text-sm font-medium text-primary underline"
              >
                Preview lesson {unitNumber}.{lesson.orderIndex}
              </Link>
            </div>
            {lesson.learningObjectives.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                  Learning Objectives
                </h4>
                <ul className="list-disc pl-5 text-sm text-foreground space-y-0.5">
                  {lesson.learningObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </section>
      {coverage.lessons.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground">Standards coverage map</h2>
          {coverage.standards.length === 0 ? (
            <p>No active standards are available.</p>
          ) : (
            <div
              role="region"
              aria-label="Standards coverage"
              tabIndex={0}
              className="rounded-xl border border-border overflow-auto max-h-[65vh]"
            >
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-card">
                  <tr className="border-b">
                    <th scope="col" className="text-left p-3 min-w-36 sticky left-0 bg-card">
                      Standard
                    </th>
                    {coverage.lessons.map((lesson) => (
                      <th
                        key={lesson.id}
                        scope="col"
                        className="min-w-36 p-3 text-center font-medium"
                      >
                        {unitNumber}.{lesson.orderIndex} {lesson.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {coverage.standards
                    .sort((a, b) => b.lessons.length - a.lessons.length)
                    .map((standard) => (
                      <tr key={standard.standardId} className="border-b last:border-b-0">
                        <th scope="row" className="text-left p-3 sticky left-0 bg-card font-medium">
                          {standard.standardCode}
                          <div className="text-xs text-muted-foreground font-normal">
                            {standard.studentFriendlyDescription ?? standard.standardDescription}
                          </div>
                        </th>
                        {coverage.lessons.map((lesson) => {
                          const match = standard.lessons.find((l) => l.lessonId === lesson.id);
                          return (
                            <td key={lesson.id} className="text-center p-2">
                              {!match ? (
                                <span className="text-muted-foreground">Not covered</span>
                              ) : match.isPrimary ? (
                                <strong className="text-primary">Primary</strong>
                              ) : (
                                "Secondary"
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
