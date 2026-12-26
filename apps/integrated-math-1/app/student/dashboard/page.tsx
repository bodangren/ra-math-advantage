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
  return (
    <section className="max-w-3xl mx-auto px-6 py-16">
      <p className="text-secondary-text mb-2">Integrated Math 1</p>
      <h1 className="text-primary-text font-display text-3xl font-bold">Student dashboard</h1>
      <section
        className="my-8 space-y-4 rounded-panel border border-subtle bg-surface p-6 [overflow-wrap:anywhere]"
        aria-labelledby="classes"
      >
        <h2 id="classes" className="text-2xl font-display font-semibold">
          Class lessons
        </h2>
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
        {join === "joined" && <p role="status">You are enrolled in the class.</p>}
        {join === "closed" && <p role="alert">Enrollment is closed. Ask your teacher for help.</p>}
        {join === "limited" && <p role="alert">Too many attempts. Wait one minute.</p>}
        {join === "invalid" && <p role="alert">Check the class code with your teacher.</p>}
        {join === "unavailable" && <p role="alert">Could not join the class. Try again.</p>}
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
                      href={`/curriculum/${task.slug}?assignment=${task.id}#${task.checkpoint === "in_progress" ? "checkpoint" : "practice"}`}
                      className="inline-block py-3 font-semibold underline"
                    >
                      {task.checkpoint === "in_progress" && "Continue "}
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
      <div className="my-8 rounded-panel border border-subtle bg-surface p-6">
        <h2 className="text-2xl font-display font-semibold mb-3">Daily practice</h2>
        <p className="text-secondary-text mb-6">
          Open your practice session to see the activities available today. If you need help, review
          the steps and try the question again.
        </p>
        <Link href="/student/practice" className="btn-primary">
          Open daily practice
        </Link>
      </div>
      <Link href="/curriculum" className="btn-secondary">
        View curriculum
      </Link>
    </section>
  );
}
