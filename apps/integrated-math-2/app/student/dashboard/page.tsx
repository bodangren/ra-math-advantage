import { StudentDashboardLayout } from "@math-platform/app-shell/layout";
import Link from "next/link";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import type { Id } from "@/convex/_generated/dataModel";
import { assignedLessons, lessonPath } from "@/lib/assigned-lessons";
import { joinClass } from "./actions";
export default async function StudentDashboard({
  searchParams,
}: {
  searchParams: Promise<{ join?: string }>;
}) {
  const { join } = await searchParams;
  const claims = await requireStudentSessionClaims("/student/dashboard");
  const lessons = await assignedLessons(claims.sub as Id<"profiles">);
  const next =
    lessons.find((lesson) => lesson.completed > 0 && lesson.completed < lesson.total) ??
    lessons.find((lesson) => lesson.completed < lesson.total);
  const joinError =
    join === "invalid_class"
      ? "This code is not valid for your account. Ask your teacher for the class code."
      : join === "enrollment_closed"
        ? "Your enrollment is closed. Contact your teacher."
        : join === "limited"
          ? "Too many attempts. Wait one minute."
          : join === "unavailable"
            ? "Enrollment is unavailable. Try again."
            : null;
  const form = (
    <form action={joinClass} className="mt-3 flex flex-wrap items-end gap-3">
      <div className="min-w-0">
        <label htmlFor="class-code" className="block">
          Class code
        </label>
        <input
          id="class-code"
          name="classCode"
          required
          minLength={8}
          maxLength={80}
          autoComplete="off"
          className="w-full border rounded px-3 py-2"
        />
      </div>
      <button type="submit" className="btn-primary">
        Join class
      </button>
    </form>
  );
  return (
    <StudentDashboardLayout
      nextWork={
        <>
          {join === "joined" && (
            <p className="mb-4" role="status">
              You are enrolled in the class.
            </p>
          )}
          {joinError && (
            <p className="mb-4" role="alert">
              {joinError}
            </p>
          )}
          {next && (
            <p className="mb-6">
              <Link
                className="btn-primary inline-block max-w-full [overflow-wrap:anywhere]"
                href={lessonPath(next)}
              >
                Continue {next.className} · {next.title}
              </Link>
            </p>
          )}
          {lessons.length === 0 && (
            <>
              <section className="card-surface p-5 mb-6" aria-labelledby="join-class-heading">
                <h2 id="join-class-heading" className="text-xl">
                  Join a class
                </h2>
                {form}
              </section>
              <p>
                No lessons are available yet. If you have joined a class, ask your teacher to assign
                a lesson.
              </p>
            </>
          )}
        </>
      }
      practice={
        <Link className="btn-secondary inline-flex items-center min-h-11" href="/student/practice">
          Practice
        </Link>
      }
    >
      {lessons.length > 0 && (
        <>
          <h2 className="text-2xl font-display">My lessons</h2>
          <ul className="space-y-4">
            {lessons.map((lesson) => (
              <li className="card-surface p-5 [overflow-wrap:anywhere]" key={lesson.assignmentId}>
                <Link className="underline" href={lessonPath(lesson)}>
                  {lesson.className} · {lesson.unitNumber}.{lesson.orderIndex} {lesson.title}
                </Link>
                <p>
                  {lesson.completed} of {lesson.total} phases complete
                </p>
                <progress
                  className="mt-2 block h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-muted accent-primary dark:bg-foreground/15 [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary"
                  aria-label={`${lesson.className} · ${lesson.title} progress`}
                  value={lesson.completed}
                  max={lesson.total || 1}
                />
              </li>
            ))}
          </ul>
          <details className="card-surface p-5 mt-6" open={!!joinError}>
            <summary className="cursor-pointer text-xl">Join another class</summary>
            {form}
          </details>
        </>
      )}
    </StudentDashboardLayout>
  );
}
