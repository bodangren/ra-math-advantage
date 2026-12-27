import Link from "next/link";
import { redirect } from "next/navigation";
import { isCourseKey } from "@/lib/courses/registry";
import { coursePath } from "@/lib/courses/paths";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { fetchInternalQuery, fetchInternalMutation, internal } from "@/lib/convex/server";
import { PracticeSessionProvider } from "@/components/student/PracticeSessionProvider";
import { EmptyPracticeState } from "@/components/student/EmptyPracticeState";
import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "@/lib/student/dashboard";
import type { SrsSession } from "@math-platform/srs-engine/contract";
import type { ResolvedQueueItem } from "@/convex/queue/queue";

interface SessionData {
  session: SrsSession;
  queue: ResolvedQueueItem[];
}

/**
 * Renders the daily SRS practice session page, fetching or creating an
 * active session and displaying the practice session provider.
 *
 * @returns {JSX.Element} The rendered StudentPracticePage JSX.
 */
export default async function StudentPracticePage({ params }: { params: CourseParams }) {
  const { course } = await params;
  const { claims, courseKey } = await requireCourse(
    "student",
    params,
    coursePath("student", isCourseKey(course) ? course : "im3", "practice"),
  );

  if (courseKey === "precalc") {
    const { default: PrecalcDashboard } = await import("@/components/precalc/Dashboard");
    return <PrecalcDashboard learnerId={claims.sub} />;
  }

  if (courseKey !== "im3") redirect(`/student/dashboard?course=${courseKey}`);
  const skillLink = (
    <div className="mx-auto max-w-3xl px-4">
      <Link
        className="inline-flex min-h-11 items-center text-primary underline"
        href="/student/im3/practice/skills"
      >
        Practice a specific skill
      </Link>
    </div>
  );
  const sessionData: SessionData | null = await fetchInternalQuery(
    internal.queue.sessions.getActiveSession,
    { studentId: claims.sub },
  );

  const activeSessionData: SessionData | null =
    sessionData ??
    (await fetchInternalMutation(internal.queue.sessions.startDailySession, {
      studentId: claims.sub,
    }));

  if (!activeSessionData) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4 text-center">
        <h1 className="text-2xl font-display font-bold text-foreground">Daily Practice</h1>
        <p className="mt-4 text-muted-foreground">
          Unable to start a practice session. Please try again later.
        </p>
        {skillLink}
      </div>
    );
  }

  const { session, queue } = activeSessionData;
  if (queue.length === 0) {
    const units: StudentDashboardUnit[] = await fetchInternalQuery(
      internal.student.getDashboardData,
      { userId: claims.sub, courseKey },
    );
    const { continueUrl, allLessonsComplete } = buildStudentDashboardViewModel(units);
    return (
      <>
        {skillLink}
        <EmptyPracticeState continueUrl={continueUrl} courseComplete={allLessonsComplete} />
      </>
    );
  }

  return (
    <>
      {skillLink}
      <PracticeSessionProvider session={session} queue={queue} studentId={claims.sub} />
    </>
  );
}
