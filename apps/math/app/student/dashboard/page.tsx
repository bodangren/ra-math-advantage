import { coursePath } from "@/lib/courses/paths";
import { enrolledCourses } from "@/lib/courses/catalog";
import { studentSkillsPath } from "@/lib/student/navigation";
import { StudentDashboardLayout } from "@math-platform/app-shell/layout";
import Link from "next/link";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { moduleTitle } from "@/lib/student/module-title";
import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "@/lib/student/dashboard";
import { loadDailyPractice } from "@/lib/mastery/load";
import { DailyPracticeCard } from "@/components/student/DailyPracticeCard";
import { RecommendedNextPanel } from "@/components/student/RecommendedNextPanel";
import { resolveStudentSkills } from "@/lib/student/skill-lessons.server";
import type { StudentVisualizationV1 } from "@math-platform/knowledge-space-practice";

export const metadata = { title: "Dashboard" };

/** Renders course progress and daily practice. */
export default async function StudentDashboardPage({
  searchParams,
}: { searchParams?: Promise<{ course?: string }> } = {}) {
  const claims = await requireStudentSessionClaims("/student/dashboard");

  const courses = await enrolledCourses(claims.sub);
  if (!courses.length)
    return (
      <section className="mx-auto max-w-4xl space-y-4 px-6 py-12">
        <h1 className="font-display text-3xl font-bold">My courses</h1>
        <p>No course is available. Ask your teacher to check your enrollment.</p>
      </section>
    );
  const requested = (await searchParams)?.course;
  const selected = courses.find((course) => course.courseKey === requested) ?? courses[0];
  const { courseKey, unitLabel } = selected;
  const prerequisites = (
    <Link
      className="inline-flex min-h-11 items-center text-primary underline"
      href={coursePath("student", courseKey, "prerequisites")}
    >
      Practice earlier skills
    </Link>
  );
  const im3 = courseKey === "im3";
  const skills = (
    <Link
      href={coursePath("student", courseKey, "knowledge-state")}
      className="inline-flex min-h-11 items-center text-primary underline"
    >
      My skills
    </Link>
  );
  const switcher =
    courses.length > 1 ? (
      <nav aria-label="My courses" className="flex flex-wrap gap-3">
        {courses.map(({ courseKey: key, title }) => (
          <Link
            key={key}
            href={`/student/dashboard?course=${key}`}
            aria-current={key === courseKey ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-semibold text-primary underline aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground aria-[current=page]:no-underline"
          >
            {title}
          </Link>
        ))}
      </nav>
    ) : null;
  if (courseKey === "precalc") {
    const { default: PrecalcDashboard } = await import("@/components/precalc/Dashboard");
    return (
      <div data-course={courseKey}>
        <section
          aria-label={selected.title}
          className="mx-auto max-w-4xl space-y-3 px-4 pt-6 sm:px-6"
        >
          {switcher}
          <p className="font-semibold text-primary">{selected.title}</p>
          <div className="flex flex-wrap gap-x-6">
            {skills}
            {prerequisites}
          </div>
        </section>
        {!selected.completed && (
          <div className="mx-auto max-w-4xl px-4 pt-4 sm:px-6">
            <DailyPracticeCard
              courseKey={courseKey}
              daily={await loadDailyPractice(claims.sub, courseKey).catch(() => null)}
            />
          </div>
        )}
        {await PrecalcDashboard({ learnerId: claims.sub })}
      </div>
    );
  }
  const rawUnits: StudentDashboardUnit[] = await fetchInternalQuery(
    internal.student.getDashboardData,
    { userId: claims.sub, courseKey },
  );

  const vm = buildStudentDashboardViewModel(rawUnits ?? [], courseKey);
  // Custom assignments are available here but do not count toward the course total.
  const custom = vm.units.find((unit) => unit.unitNumber === 0);
  const total = vm.summary.totalLessons - (custom?.lessons.length ?? 0);
  const completed = vm.summary.completedLessons - (custom?.completedLessons ?? 0);
  const showAssigned = vm.units.some((unit) => unit.lessons.some((lesson) => !lesson.isAssigned));

  const daily = im3 ? await loadDailyPractice(claims.sub, courseKey).catch(() => null) : null;

  let studentVisualization: StudentVisualizationV1 | null = null;
  if (im3)
    try {
      studentVisualization = (await fetchInternalQuery(
        "student/knowledge_state:getStudentKnowledgeState",
        { studentId: claims.sub },
      )) as StudentVisualizationV1 | null;
    } catch (error) {
      console.error("Failed to load student visualization:", error);
    }

  const { recommendedNext } = resolveStudentSkills(studentVisualization, vm.units);

  const studyHub = !im3 ? null : (
    <Link
      href={coursePath("student", courseKey, "study")}
      className="inline-flex min-h-11 items-center underline underline-offset-4"
    >
      Study Hub
    </Link>
  );

  return (
    <StudentDashboardLayout
      nextWork={
        <section aria-label={selected.title} data-course={courseKey} className="space-y-3">
          {switcher}
          {courseKey === "im2" && !total && <p>Ask your teacher to assign a lesson.</p>}
          <h2 className="font-display text-xl font-semibold">{selected.title}</h2>
          {vm.nextLesson && vm.continueUrl && (
            <section className="rounded-xl border border-primary/30 bg-primary/5 p-4 sm:p-6 space-y-3">
              <h2 className="font-display text-xl font-semibold text-foreground">
                {vm.nextLesson.lessonNumber && (
                  <span className="font-mono-num text-primary">
                    Lesson {vm.nextLesson.lessonNumber} ·{" "}
                  </span>
                )}
                {vm.nextLesson.title}
              </h2>
              <Link
                href={vm.continueUrl}
                className="inline-flex min-h-11 items-center rounded-md px-5 py-2 text-sm font-medium text-primary-foreground bg-primary hover:opacity-90 transition-opacity"
              >
                Continue<span className="sr-only"> to {vm.nextLesson.title}</span>
              </Link>
            </section>
          )}

          {vm.allLessonsComplete && (
            <section className="rounded-xl border border-primary/30 bg-primary/5 p-4 sm:p-6">
              <h2 className="font-display text-xl font-semibold text-foreground">
                All lessons complete
              </h2>
              {studyHub}
            </section>
          )}
          {!vm.nextLesson && !vm.allLessonsComplete && studyHub}
          {!im3 && (
            <nav aria-label="Practice" className="flex flex-wrap gap-x-6">
              <Link
                href={coursePath("student", courseKey, "practice")}
                className="inline-flex min-h-11 items-center text-primary underline"
              >
                Practice checkpoints
              </Link>
              {skills}
              {prerequisites}
            </nav>
          )}
        </section>
      }
      practice={!im3 ? null : <DailyPracticeCard courseKey={courseKey} daily={daily} />}
    >
      {im3 && (
        <>
          {" "}
          <RecommendedNextPanel recommendedNext={recommendedNext} />
          <nav
            aria-label="Study links"
            className="flex flex-wrap gap-x-6 text-sm font-medium text-primary"
          >
            <Link
              href={studentSkillsPath}
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              My skills
            </Link>
            {vm.nextLesson && !vm.allLessonsComplete && studyHub}
            {prerequisites}
          </nav>
        </>
      )}

      {/* Units */}
      <div className="space-y-6" data-testid="student-dashboard-lesson-list">
        {total > 0 && (
          <p className="font-medium text-foreground">
            {completed} of {total} lesson{total === 1 ? "" : "s"} complete
          </p>
        )}
        {[
          ...vm.units.filter((unit) => !unit.beforeStart),
          ...vm.units.filter((unit) => unit.beforeStart),
        ].map((unit) => (
          <details key={unit.unitNumber} open={unit.nextLesson !== null} className="space-y-3">
            <summary className="cursor-pointer py-2 text-primary">
              <h2 className="inline font-display text-lg font-semibold text-foreground">
                {unit.unitNumber === 0 ? (
                  "Class assignments"
                ) : (
                  <>
                    <span className="font-mono-num text-primary">
                      {unitLabel} {unit.unitNumber}
                    </span>
                    {moduleTitle(courseKey, unit.unitNumber, unit.unitTitle) &&
                      ` · ${moduleTitle(courseKey, unit.unitNumber, unit.unitTitle)}`}
                  </>
                )}{" "}
                {unit.beforeStart && (
                  <span className="ml-2 text-sm text-muted-foreground">Review</span>
                )}{" "}
                <span className="ml-2 inline-block font-mono-num text-sm text-muted-foreground">
                  {unit.completedLessons} of {unit.lessons.length} lesson
                  {unit.lessons.length === 1 ? "" : "s"}
                </span>
              </h2>
            </summary>

            {/* Progress bar */}
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${unit.progressPercentage}%` }}
              />
            </div>

            <div className="space-y-2">
              {unit.lessons.map((lesson) => {
                const isLocked = lesson.isLocked;
                const className = `flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg border transition-colors ${
                  isLocked
                    ? "border-border bg-muted/20 cursor-not-allowed"
                    : "border-border hover:border-primary/40 hover:bg-muted/40"
                }`;
                const content = (
                  <>
                    <span className="min-w-0 flex-1 basis-48 text-sm text-foreground">
                      {lesson.lessonNumber && (
                        <span className="font-mono-num font-medium">
                          Lesson {lesson.lessonNumber}
                        </span>
                      )}{" "}
                      {lesson.title}{" "}
                      {showAssigned && unit.unitNumber !== 0 && lesson.isAssigned && (
                        <span className="ml-2 text-xs font-medium text-primary">Assigned</span>
                      )}
                      {lesson.lockedBy && (
                        <span className="block mt-1 text-sm text-muted-foreground">
                          Finish {lesson.lockedBy} first.
                        </span>
                      )}
                    </span>{" "}
                    <span className="flex items-center gap-3 font-mono-num text-xs text-muted-foreground">
                      {lesson.completedPhases >= lesson.totalPhases ? (
                        <span className="font-semibold text-foreground">Done</span>
                      ) : (
                        <span>
                          {lesson.completedPhases} of {lesson.totalPhases} phase
                          {lesson.totalPhases === 1 ? "" : "s"}
                        </span>
                      )}
                    </span>
                  </>
                );
                return isLocked ? (
                  <span
                    key={lesson.id}
                    role="link"
                    aria-disabled="true"
                    data-testid="student-dashboard-lesson-link"
                    className={className}
                  >
                    {content}
                  </span>
                ) : (
                  <Link
                    key={lesson.id}
                    href={coursePath("student", courseKey, `lesson/${lesson.slug}`)}
                    data-testid="student-dashboard-lesson-link"
                    aria-disabled="false"
                    className={className}
                  >
                    {content}
                  </Link>
                );
              })}
            </div>
          </details>
        ))}
      </div>
    </StudentDashboardLayout>
  );
}
