import Link from "next/link";
import { redirect } from "next/navigation";
import type { StudentCheckpoints } from "@/convex/integrated";
import { studentPrerequisitePath } from "@/lib/courses/prerequisites";
import { getCourse, isCourseKey } from "@/lib/courses/registry";
import { coursePath } from "@/lib/courses/paths";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { fetchInternalQuery, fetchInternalMutation, internal } from "@/lib/convex/server";
import { PracticeSessionProvider } from "@/components/student/PracticeSessionProvider";
import { EmptyPracticeState } from "@/components/student/EmptyPracticeState";
import { studentDashboardPath } from "@/lib/student/navigation";
import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "@/lib/student/dashboard";
import type { SrsSession } from "@math-platform/srs-engine/contract";
import type { ResolvedQueueItem } from "@/convex/queue/queue";

interface SessionData {
  session: SrsSession;
  queue: ResolvedQueueItem[];
}

export const metadata = { title: "Practice" };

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

  // The AP Precalculus dashboard shows the due reviews and the practice links.
  if (courseKey === "precalc") redirect(studentDashboardPath(courseKey));

  if (courseKey !== "im3") {
    const practice: StudentCheckpoints | null = await fetchInternalQuery(
      internal.integrated.studentCheckpoints,
      { profileId: claims.sub, courseKey },
    );
    if (!practice) redirect(studentDashboardPath(courseKey));
    const { canSave, lessons } = practice;
    const groups = [
      {
        title: canSave ? "Try again" : "Needs review",
        items: lessons.filter((row) => row.status === "open"),
      },
      { title: "Not started", items: lessons.filter((row) => row.status === "none") },
      {
        title: "Solved",
        items: lessons.filter((row) => row.status === "first" || row.status === "recovered"),
      },
    ];
    const score = {
      open: "Score 0 of 1",
      first: "Score 1 of 1 on the first try",
      recovered: "Score 1 of 1 after correction",
    };
    const linkStyle = "inline-flex min-h-11 items-center text-primary underline underline-offset-4";
    return (
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        <header className="space-y-2">
          <Link className={linkStyle} href={studentDashboardPath(courseKey)}>
            Back to dashboard
          </Link>
          <p className="text-muted-foreground">{getCourse(courseKey).title}</p>
          <h1 className="font-display text-3xl font-bold">Practice checkpoints</h1>
          {!canSave ? (
            <p>You can review this course. You cannot save new answers.</p>
          ) : !lessons.length ? (
            <p>
              {courseKey === "im2"
                ? "Ask your teacher to assign a lesson."
                : "No checkpoints are available."}
            </p>
          ) : (
            groups[0].items.length > 0 && (
              <p>Open a missed checkpoint to continue from your last saved step.</p>
            )
          )}
        </header>
        {groups.map(
          ({ title, items }) =>
            items.length > 0 && (
              <section key={title} className="space-y-2">
                <h2 className="font-display text-xl font-semibold">
                  {title} ({items.length})
                </h2>
                <ul className="divide-y divide-border">
                  {items.map(({ slug, number, title: lessonTitle, status }) => {
                    const earlier = studentPrerequisitePath(courseKey, slug);
                    return (
                      <li key={slug} className="py-2">
                        <Link
                          className={`${linkStyle} font-semibold`}
                          prefetch={false}
                          href={coursePath("student", courseKey, `lesson/${slug}#checkpoint`)}
                        >
                          Lesson {number} · {lessonTitle}
                        </Link>
                        <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
                          {status !== "none" && <span>{score[status]}</span>}
                          {earlier && (
                            <Link href={earlier} prefetch={false} className={linkStyle}>
                              Practice earlier skills
                              <span className="sr-only"> for Lesson {number}</span>
                            </Link>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ),
        )}
      </main>
    );
  }
  const skillLink = (
    <div className="mx-auto flex max-w-3xl flex-wrap gap-x-6 px-4">
      <Link
        className="inline-flex min-h-11 items-center text-primary underline"
        href="/student/im3/practice/skills"
      >
        Practice a specific skill
      </Link>
      <Link
        className="inline-flex min-h-11 items-center text-primary underline"
        href="/student/im3/practice/skills?topics=1"
      >
        Practice by topic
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
        <EmptyPracticeState
          courseKey={courseKey}
          continueUrl={continueUrl}
          courseComplete={allLessonsComplete}
        />
      </>
    );
  }

  return (
    <>
      {skillLink}
      <PracticeSessionProvider
        courseKey={courseKey}
        session={session}
        queue={queue}
        studentId={claims.sub}
      />
    </>
  );
}
