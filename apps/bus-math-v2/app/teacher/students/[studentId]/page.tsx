import { TeacherStudentActions } from "@/components/teacher/TeacherStudentActions";
import { TeacherLastActive } from "@/components/teacher/TeacherLastActive";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  clampTeacherProgressPercentage,
  formatTeacherProgressPercentage,
} from "@/lib/teacher/progress";
import {
  buildTeacherStudentDetailViewModel,
  type TeacherStudentDetailInput,
} from "@/lib/teacher/student-detail";
import {
  formatCurriculumSegmentLabel,
  isCapstoneUnitNumber,
} from "@/lib/curriculum/segment-labels";
import { teacherDashboardPath } from "@/lib/student/navigation";

interface TeacherStudentDetailPageProps {
  params: Promise<{
    studentId: string;
  }>;
}

interface TeacherStudentDetailResponse extends TeacherStudentDetailInput {
  status: "success";
  organizationName: string;
}

/**
 * Student detail page for teachers showing progress, unit summaries,
 * and the next recommended lesson for a specific student.
 *
 * @param props - The page props.
 * @param props.params - Promise resolving to the route parameters containing studentId.
 * @returns The student detail page element or a not-found/redirect response.
 */
export default async function TeacherStudentDetailPage({ params }: TeacherStudentDetailPageProps) {
  const { studentId } = await params;

  const claims = await requireTeacherSessionClaims(`/teacher/students/${studentId}`);

  const result = await fetchInternalQuery(internal.teacher.getTeacherStudentDetail, {
    userId: claims.sub as never,
    studentId: studentId as never,
  });

  if (!result || result.status === "not_found") {
    notFound();
  }

  if (result.status === "unauthorized") {
    redirect("/teacher");
  }

  const { organizationName, student, snapshot, units } = result as TeacherStudentDetailResponse;
  const viewModel = buildTeacherStudentDetailViewModel({ student, snapshot, units });

  const { nextLesson } = viewModel;
  const skills = new URLSearchParams({ studentId: student.id });
  if (nextLesson && !isCapstoneUnitNumber(nextLesson.unitNumber)) {
    skills.set("unit", String(nextLesson.unitNumber));
  }
  return (
    <div className="min-h-screen bg-muted/10 py-10">
      <div className="container mx-auto max-w-5xl px-4 space-y-6 [overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-wide text-muted-foreground">
              {organizationName}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">Student details</h1>
          </div>
          <Button asChild variant="outline">
            <Link href={teacherDashboardPath()}>Teacher dashboard</Link>
          </Button>
        </div>

        <Card>
          <CardHeader className="gap-3">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <CardTitle>{viewModel.studentLabel}</CardTitle>
                <CardDescription>@{student.username}</CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="outline" className={viewModel.status.emphasisClassName}>
                  {viewModel.status.label}
                </Badge>
                <TeacherStudentActions
                  studentId={student.id}
                  username={student.username}
                  displayName={student.displayName ?? ""}
                />
              </div>
            </div>
            <CardDescription>{viewModel.guidance}</CardDescription>
            <nav aria-label="Student reports" className="flex flex-wrap gap-x-5">
              <Link
                className="inline-flex min-h-11 items-center underline underline-offset-4"
                href={"/teacher/skills?" + skills}
              >
                Skill progress
              </Link>
              <Link
                className="inline-flex min-h-11 items-center underline underline-offset-4"
                href={`/teacher/students/${student.id}/competency`}
              >
                Competency details
              </Link>
            </nav>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Progress</p>
              <div className="flex items-center gap-3">
                <Progress
                  value={clampTeacherProgressPercentage(snapshot.progressPercentage)}
                  aria-label={`${student.username} progress`}
                  className="bg-muted/60"
                />
                <span className="text-sm font-medium text-muted-foreground">
                  {formatTeacherProgressPercentage(snapshot.progressPercentage)}
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-md border p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Completed phases
                </p>
                <p className="text-lg font-semibold text-foreground">
                  {snapshot.completedPhases} / {snapshot.totalPhases}
                </p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Last saved progress
                </p>
                <p className="text-sm font-medium text-foreground">
                  <TeacherLastActive value={snapshot.lastActive} />
                </p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Completed lessons
                </p>
                <p className="text-lg font-semibold text-foreground">
                  {viewModel.summary.completedLessons} / {viewModel.summary.totalLessons}
                </p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {viewModel.unitSummaries.some((unit) => isCapstoneUnitNumber(unit.unitNumber))
                    ? "Completed units and capstone"
                    : "Completed units"}
                </p>
                <p className="text-lg font-semibold text-foreground">
                  {viewModel.summary.completedUnits} / {viewModel.summary.totalUnits}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {nextLesson && (
          <Card>
            <CardHeader>
              <CardTitle>Next lesson for {viewModel.studentLabel}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {formatCurriculumSegmentLabel(nextLesson.unitNumber)}
              </p>
              <p>{nextLesson.title}</p>
              <Link
                className="inline-flex min-h-11 items-center underline underline-offset-4"
                href={`/teacher/units/${nextLesson.unitNumber}/lessons/${nextLesson.id}`}
              >
                Open lesson plan
              </Link>
            </CardHeader>
          </Card>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Unit progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {viewModel.unitSummaries.length === 0 ? (
              <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                No published unit data is available yet.
              </div>
            ) : (
              viewModel.unitSummaries.map((unit) => (
                <div key={unit.unitNumber} className="rounded-lg border p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {formatCurriculumSegmentLabel(unit.unitNumber)}
                      </p>
                      {unit.unitTitle !== `Unit ${unit.unitNumber}` &&
                        unit.unitTitle !== formatCurriculumSegmentLabel(unit.unitNumber) && (
                          <p className="font-semibold text-foreground">{unit.unitTitle}</p>
                        )}
                      <p className="text-sm text-muted-foreground">
                        {unit.completedLessons} of {unit.totalLessons}{" "}
                        {unit.totalLessons === 1 ? "lesson" : "lessons"} complete
                      </p>
                    </div>
                    <Badge variant="outline">
                      {formatTeacherProgressPercentage(unit.progressPercentage)}
                    </Badge>
                  </div>
                  {unit.nextLesson && unit.nextLesson.id !== nextLesson?.id && (
                    <Link
                      className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
                      href={`/teacher/units/${unit.unitNumber}/lessons/${unit.nextLesson.id}`}
                    >
                      Lesson plan · {unit.nextLesson.title}
                    </Link>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export const metadata = { title: "Student progress" };
