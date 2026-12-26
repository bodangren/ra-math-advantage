import Link from "next/link";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "@/lib/student/dashboard";
import { DailyPracticeCard } from "@/components/student/DailyPracticeCard";
import {
  RecommendedNextPanel,
  type RecommendedNextItem,
} from "@/components/student/RecommendedNextPanel";

interface StudentVisualizationV1 {
  schemaVersion: "v1";
  mastered: RecommendedNextItem[];
  ready: RecommendedNextItem[];
  blocked: RecommendedNextItem[];
  reviewDue: RecommendedNextItem[];
  recommendedNext: RecommendedNextItem[];
  edges: ReadonlyArray<unknown>;
  activeMisconceptionCount: number;
}

function emptyStudentVisualization(): StudentVisualizationV1 {
  return {
    schemaVersion: "v1",
    mastered: [],
    ready: [],
    blocked: [],
    reviewDue: [],
    recommendedNext: [],
    edges: [],
    activeMisconceptionCount: 0,
  };
}

/** Renders course progress and daily practice. */
export default async function StudentDashboardPage() {
  const claims = await requireStudentSessionClaims("/auth/login");

  const rawUnits: StudentDashboardUnit[] = await fetchInternalQuery(
    internal.student.getDashboardData,
    { userId: claims.sub },
  );

  const vm = buildStudentDashboardViewModel(rawUnits ?? []);
  // Custom assignments are available here but do not count toward the course total.
  const custom = vm.units.find((unit) => unit.unitNumber === 0);
  const total = vm.summary.totalLessons - (custom?.lessons.length ?? 0);
  const completed = vm.summary.completedLessons - (custom?.completedLessons ?? 0);

  const practiceStats = await fetchInternalQuery(internal.srs.dashboard.getPracticeStats, {
    studentId: claims.sub,
  });

  let studentVisualization: StudentVisualizationV1 | null = null;
  try {
    studentVisualization = (await fetchInternalQuery(
      "student/knowledge_state:getStudentKnowledgeState",
      { studentId: claims.sub },
    )) as StudentVisualizationV1 | null;
  } catch (error) {
    // Don't let a planner-query failure crash the whole dashboard. The panel
    // will render the empty state and the rest of the dashboard remains usable.
    console.error("Failed to load student visualization:", error);
  }

  const visualization = studentVisualization ?? emptyStudentVisualization();

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 sm:px-6 py-6">
      <div className="space-y-1">
        <p className="text-sm text-muted-foreground font-mono-num">
          Welcome back, {claims.username}
        </p>
        <h1
          className="text-3xl font-display font-bold text-foreground"
          data-testid="student-dashboard-heading"
        >
          Dashboard
        </h1>
      </div>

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

      {/* Daily Practice */}
      <DailyPracticeCard
        dueCount={practiceStats?.dueCount ?? 0}
        streak={practiceStats?.streak ?? 0}
        lastPracticedAt={practiceStats?.lastPracticedAt ?? null}
        reviewLoadState={practiceStats?.reviewLoadState ?? "normal"}
      />

      {/* Recommended next skills — next-skill planner output */}
      <RecommendedNextPanel
        recommendedNext={visualization.recommendedNext}
        activeMisconceptionCount={visualization.activeMisconceptionCount}
      />

      <Link
        href="/student/study"
        className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4"
      >
        Study Hub
      </Link>

      {/* Units */}
      <div className="space-y-6" data-testid="student-dashboard-lesson-list">
        {total > 0 && (
          <p className="font-medium text-foreground">
            {completed} of {total} lesson{total === 1 ? "" : "s"} complete
          </p>
        )}
        {vm.units.map((unit) => (
          <details key={unit.unitNumber} open={unit.nextLesson !== null} className="space-y-3">
            <summary className="cursor-pointer py-2 text-primary">
              <h2 className="inline font-display text-lg font-semibold text-foreground">
                {unit.unitNumber === 0 ? (
                  "Class assignments"
                ) : (
                  <>
                    <span className="font-mono-num text-primary">Module {unit.unitNumber}</span>
                    {unit.unitTitle !== `Unit ${unit.unitNumber}` && ` · ${unit.unitTitle}`}
                  </>
                )}
                <span className="ml-2 font-mono-num text-sm text-muted-foreground">
                  {unit.completedLessons}/{unit.lessons.length}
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
                        <span className="font-mono-num font-medium">{lesson.lessonNumber} </span>
                      )}
                      {lesson.title}
                      {lesson.isAssigned && (
                        <span className="ml-2 text-xs font-medium text-primary">Assigned</span>
                      )}
                      {lesson.lockedBy && (
                        <span className="block mt-1 text-sm text-muted-foreground">
                          Finish {lesson.lockedBy} first.
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-3 font-mono-num text-xs text-muted-foreground">
                      {lesson.estimatedMinutes != null && (
                        <span>{lesson.estimatedMinutes} min</span>
                      )}
                      {lesson.completedPhases >= lesson.totalPhases ? (
                        <span className="font-semibold text-foreground">Done</span>
                      ) : (
                        <span>
                          {lesson.completedPhases}/{lesson.totalPhases}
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
                    href={`/student/lesson/${lesson.slug}`}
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
    </div>
  );
}
