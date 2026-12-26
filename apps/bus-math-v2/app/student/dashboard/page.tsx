import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  buildStudentDashboardViewModel,
  getLessonStatus,
  type StudentDashboardUnit,
} from "@/lib/student/dashboard";
import { dashboardStatusLabel } from "@/lib/student/dashboard-presentation";
import {
  formatCurriculumSegmentLabel,
  formatCurriculumSegmentLessonLabel,
  formatCurriculumSegmentTitle,
  isCapstoneUnitNumber,
} from "@/lib/curriculum/segment-labels";
import { studentLessonPath } from "@/lib/student/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DailyPracticeLink } from "@/components/student/DailyPracticeLink";
import { DashboardUnits } from "./DashboardUnits";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const claims = await requireStudentSessionClaims("/student/dashboard");
  const studentUnits = (await fetchInternalQuery(internal.student.getDashboardData, {
    userId: claims.sub as never,
  })) as StudentDashboardUnit[];
  const {
    nextLesson,
    units,
    summary: { completedLessons, totalLessons },
  } = buildStudentDashboardViewModel(studentUnits);
  const currentUnit = units.find((unit) => unit.unitNumber === nextLesson?.unitNumber);

  return (
    <main className="min-h-screen bg-muted/20 px-4 py-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <Card className="flex flex-wrap items-center justify-between gap-4 border-primary/30 bg-primary/5 p-4 sm:p-6">
          {nextLesson && currentUnit ? (
            <>
              <div className="min-w-0 flex-1 basis-64">
                <p className="text-sm font-medium text-muted-foreground">
                  {isCapstoneUnitNumber(nextLesson.unitNumber)
                    ? "Capstone"
                    : formatCurriculumSegmentLessonLabel(
                        nextLesson.unitNumber,
                        currentUnit.lessons.findIndex((lesson) => lesson.id === nextLesson.id) + 1,
                      )}
                </p>
                <h1 className="mt-1 text-2xl font-semibold">{nextLesson.title}</h1>
              </div>
              <Button asChild className="min-h-11 w-full sm:w-auto">
                <Link href={studentLessonPath(nextLesson.slug)}>
                  {nextLesson.actionLabel}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </>
          ) : (
            <h1 className="text-xl font-semibold">
              {totalLessons
                ? "You have finished every available lesson."
                : "No lessons are available yet."}
            </h1>
          )}
        </Card>
        {totalLessons > 0 && (
          <div className="space-y-2">
            <p id="lesson-progress" className="text-sm font-medium">
              {completedLessons} of {totalLessons} lessons complete
            </p>
            <Progress
              aria-labelledby="lesson-progress"
              value={(100 * completedLessons) / totalLessons}
            />
          </div>
        )}
        <nav aria-label="Practice and study" className="flex flex-wrap gap-2">
          <DailyPracticeLink />
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/student/skills">Skill progress</Link>
          </Button>
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/student/study">Study Hub</Link>
          </Button>
        </nav>
        {totalLessons > 0 && (
          <DashboardUnits>
            {units.map((unit) => (
              <details
                key={unit.unitNumber}
                id={`unit-${unit.unitNumber}`}
                open={unit === currentUnit}
                className="scroll-mt-24 rounded-lg border bg-card text-card-foreground"
              >
                <summary className="min-h-11 cursor-pointer rounded-lg px-4 py-3 font-semibold marker:text-primary hover:bg-muted focus-visible:outline-2">
                  {unit.unitTitle === `Unit ${unit.unitNumber}`
                    ? formatCurriculumSegmentLabel(unit.unitNumber)
                    : formatCurriculumSegmentTitle(
                        unit.unitNumber,
                        unit.unitTitle.replace(/^Unit \d+:\s*/, ""),
                      )}
                </summary>
                <ol className="divide-y border-t">
                  {unit.lessons.map((lesson, index) => (
                    <li key={lesson.id}>
                      <Link
                        href={studentLessonPath(lesson.slug)}
                        prefetch={false}
                        className="group flex min-h-11 items-center gap-3 px-4 py-2 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2"
                      >
                        {!isCapstoneUnitNumber(unit.unitNumber) && (
                          <span className="font-mono text-muted-foreground">
                            <span className="sr-only">Lesson </span>
                            {index + 1}
                          </span>
                        )}
                        <span className="min-w-0 flex-1 font-medium group-hover:underline">
                          {lesson.title}
                        </span>
                        <span className="text-right text-xs text-muted-foreground">
                          {dashboardStatusLabel(getLessonStatus(lesson))}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </details>
            ))}
          </DashboardUnits>
        )}
      </div>
    </main>
  );
}
