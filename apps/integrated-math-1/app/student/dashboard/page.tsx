import { StudentDashboardLayout } from "@math-platform/app-shell/layout";
import Link from "next/link";
import type { FunctionReturnType } from "convex/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { lessonName } from "@/components/lesson-name";
import { joinClass } from "./actions";
import { requireStudentSessionClaims } from "@/lib/auth/server";

const checkpointLabels = {
  not_started: "Checkpoint not started",
  in_progress: "Checkpoint in progress",
  solved: "Checkpoint solved",
};

async function loadClasses(
  studentId: string,
): Promise<FunctionReturnType<typeof internal.teacher.getAssignments>> {
  return fetchInternalQuery(internal.teacher.getAssignments, { studentId, asOf: Date.now() });
}

export default async function StudentDashboard({
  searchParams,
}: { searchParams?: Promise<{ join?: string }> } = {}) {
  const claims = await requireStudentSessionClaims("/student/dashboard");
  const join = (await searchParams)?.join;
  const classes = await loadClasses(claims.sub);
  const assigned = classes.flatMap((cls) =>
    cls.assignments.map((task) => ({ ...task, className: cls.name })),
  );
  const next =
    assigned.find((task) => task.checkpoint === "in_progress") ??
    assigned.find((task) => task.checkpoint === "not_started");
  const lessonPath = (task: (typeof classes)[number]["assignments"][number]) =>
    `/curriculum/${task.slug}?assignment=${task.id}#${task.checkpoint === "in_progress" ? "checkpoint" : "practice"}`;
  const form = (
    <form action={joinClass} className="flex flex-wrap items-end gap-3">
      <label className="min-w-0 flex-1 basis-56" htmlFor="class-code">
        Class code
        <input
          id="class-code"
          className="mt-1 block w-full rounded-md border px-3 py-2"
          name="classCode"
          required
          minLength={8}
          maxLength={80}
          autoComplete="off"
        />
      </label>
      <button type="submit" className="btn-secondary">
        Join class
      </button>
    </form>
  );
  return (
    <StudentDashboardLayout
      nextWork={
        <>
          {join === "joined" && <p role="status">You are enrolled in the class.</p>}
          {join === "closed" && (
            <p role="alert">Enrollment is closed. Ask your teacher for help.</p>
          )}
          {join === "limited" && <p role="alert">Too many attempts. Wait one minute.</p>}
          {join === "invalid" && <p role="alert">Check the class code with your teacher.</p>}
          {join === "unavailable" && <p role="alert">Could not join the class. Try again.</p>}

          {next && (
            <Link className="btn-primary inline-block max-w-full" href={lessonPath(next)}>
              {next.checkpoint === "in_progress" ? "Continue" : "Start"} {next.className} ·{" "}
              {lessonName(next)}
            </Link>
          )}
          {!assigned.length && (
            <section aria-labelledby="join-class-heading" className="space-y-3">
              <h2 id="join-class-heading" className="text-xl font-semibold">
                Join a class
              </h2>
              {form}
            </section>
          )}
        </>
      }
      practice={
        <Link href="/student/practice" className="btn-secondary inline-flex min-h-11 items-center">
          Open daily practice
        </Link>
      }
    >
      <section
        className="space-y-4 rounded-panel border border-subtle bg-surface p-5"
        aria-labelledby="classes"
      >
        <h2 id="classes" className="text-2xl font-display font-semibold">
          Class lessons
        </h2>
        {!classes.length && <p>Enter your class code to see assigned lessons.</p>}
        {classes.length > 0 && (
          <p>Open a lesson here to share your answers with the class teacher.</p>
        )}
        {classes.map((cls) => (
          <div key={cls.id} className="space-y-2">
            <h3 className="text-lg font-semibold">{cls.name}</h3>
            {!cls.assignments.length ? (
              <p>No lessons are assigned yet.</p>
            ) : (
              <ul className="space-y-2">
                {cls.assignments.map((task) => (
                  <li key={task.id} className="flex flex-wrap items-center justify-between gap-x-4">
                    <Link
                      href={lessonPath(task)}
                      className="inline-block py-3 font-semibold underline"
                    >
                      {lessonName(task)}
                    </Link>
                    <span className="text-sm text-secondary-text">
                      {checkpointLabels[task.checkpoint]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>
      {assigned.length > 0 && (
        <details open={!!join && join !== "joined"} className="space-y-3">
          <summary className="cursor-pointer text-xl font-semibold">Join another class</summary>
          {form}
        </details>
      )}
      <Link href="/curriculum" className="btn-secondary">
        View curriculum
      </Link>
    </StudentDashboardLayout>
  );
}
