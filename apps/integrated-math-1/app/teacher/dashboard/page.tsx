import Link from "next/link";
import { StudentPasswordReset, ClassCode } from "@math-platform/app-shell/components";
import type { FunctionReturnType } from "convex/server";
import { ClassAnswers } from "@/components/teacher/ClassAnswers";
import { lessonName } from "@/components/lesson-name";
import { createClass, assignLesson } from "./actions";
import { TranslationExposureForm } from "@/components/teacher/TranslationExposureForm";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { requireTeacherSessionClaims } from "@/lib/auth/server";

export default async function TeacherDashboard({
  searchParams,
}: {
  searchParams?: Promise<{
    classId?: string;
    assignment?: string;
    cursor?: string;
    confirmation?: string;
    error?: string;
  }>;
} = {}) {
  const claims = await requireTeacherSessionClaims("/teacher/dashboard");
  const params = await searchParams;
  const teacherId = claims.sub as Id<"profiles">;
  const classId = typeof params?.classId === "string" ? params.classId : undefined;
  const { classes, selected }: FunctionReturnType<typeof internal.teacher.getTeacherDashboardData> =
    await fetchInternalQuery(internal.teacher.getTeacherDashboardData, { teacherId, classId });
  const assignment = selected?.assignments.find((task) => task.id === params?.assignment)?.id;
  const candidates = selected?.assignments.some((task) => task.slug === "module-1-lesson-1")
    ? await fetchInternalQuery(internal.activities.getTeacherTranslationExposureCandidates, {
        teacherId,
        classId: selected.id,
      })
    : [];
  return (
    <div className="max-w-content mx-auto px-4 py-5 space-y-4 [overflow-wrap:anywhere]">
      <h1 className="font-display text-3xl font-bold">My classes</h1>
      {classes.length > 0 && (
        <nav className="flex gap-4 overflow-x-auto py-2" aria-label="Your classes">
          {classes.map((cls) => (
            <Link
              key={cls.id}
              href={`/teacher/dashboard?classId=${cls.id}`}
              aria-current={cls.id === selected?.id ? "page" : undefined}
              className="shrink-0 rounded px-2 py-1 font-semibold underline aria-[current=page]:bg-muted"
            >
              {cls.name}
            </Link>
          ))}
        </nav>
      )}
      {classId && !selected && <p role="alert">This class is unavailable.</p>}
      {!classes.length && <p>Create a class to see student work.</p>}
      {selected && (
        <TranslationExposureForm
          key={selected.id + (params?.confirmation ?? "")}
          candidates={candidates}
          initialSubmissionId={params?.confirmation}
          checkIn={
            <>
              {selected.checkIns.map(({ studentId, inactive, unfinished, paper, worked }) => {
                const student = selected.students.find((s) => s.id === studentId)!;
                const task = selected.assignments.find((t) => t.id === unfinished);
                const paperTask =
                  paper && selected.assignments.find((t) => t.id === paper.assignment);
                const workedTask =
                  worked && selected.assignments.find((t) => t.id === worked.assignment);
                const label =
                  student.name === student.username
                    ? student.name
                    : student.name + " (@" + student.username + ")";
                return (
                  <p key={studentId}>
                    {(inactive || task) && (
                      <a
                        className="underline"
                        href={
                          task
                            ? `/teacher/dashboard?classId=${selected.id}&assignment=${task.id}#answers`
                            : `#student-${studentId}`
                        }
                      >
                        <strong>{label}</strong>
                        {inactive && " · No saved class work in 7 days."}
                        {task && " · Unfinished checkpoint for " + lessonName(task)}
                      </a>
                    )}
                    {worked && workedTask && (
                      <a
                        className="block underline"
                        href={`/teacher/dashboard?classId=${selected.id}&assignment=${workedTask.id}#answers`}
                      >
                        <strong>{label}</strong> · {lessonName(workedTask)} · Attempt{" "}
                        {worked.attemptNumber} · The app showed the solution for{" "}
                        {worked.stage === "both"
                          ? "the earlier step and the follow-up problem"
                          : worked.stage === "step"
                            ? "the earlier step"
                            : "the follow-up problem"}
                        . Ask the student to solve a new problem on paper without help.
                      </a>
                    )}
                    {paper && paperTask && (
                      <a
                        className="block underline"
                        href={`/teacher/dashboard?classId=${selected.id}&assignment=${paperTask.id}#answers`}
                      >
                        <strong>{label}</strong> · Paper follow-up for {lessonName(paperTask)} ·
                        Attempt {paper.attemptNumber} ·{" "}
                        {paper.outcome === "assisted"
                          ? "Correct with help"
                          : "Method needs more work"}
                      </a>
                    )}
                  </p>
                );
              })}
              {selected.limited && (
                <p>Some checkpoint records are incomplete. Check the saved answers.</p>
              )}
              {selected.paperLimited && (
                <p>
                  Some paper records are incomplete. Check earlier attempts in the saved answers.
                </p>
              )}
              {!selected.checkIns.length && !selected.limited && !selected.paperLimited && (
                <p>No check-ins for this class.</p>
              )}
            </>
          }
        />
      )}
      <div className="flex flex-wrap gap-3">
        <Link href="/curriculum" className="btn-secondary">
          View Curriculum
        </Link>
        <Link href="/teacher/assessments" className="btn-secondary">
          Tests and retakes
        </Link>
        <Link href="/teacher/assessments#standards" className="btn-secondary">
          Common Core checks
        </Link>
      </div>
      <section className="rounded-panel border p-5 space-y-4" aria-labelledby="classes">
        <h2 id="classes" className="font-display text-2xl font-semibold">
          Manage classes
        </h2>
        <form action={createClass} className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-56">
            New class name
            <input
              name="name"
              required
              maxLength={100}
              className="mt-1 block w-full rounded-md border px-3 py-2"
            />
          </label>
          <button className="btn-secondary" type="submit">
            Create class
          </button>
        </form>
        {params?.error === "name" && (
          <p role="alert">Enter a class name of up to 100 characters.</p>
        )}
        {params?.error === "create" && <p role="alert">Could not create the class. Try again.</p>}
        {params?.error === "assign" && (
          <p role="alert">Could not assign the lesson. Check the class and lesson.</p>
        )}
        {selected && (
          <div id="class" className="space-y-3 border-t pt-4">
            <h3 className="text-xl font-semibold">{selected.name}</h3>
            {selected.joinCode && (
              <div>
                <p>Class code</p>
                <ClassCode key={selected.id} code={selected.joinCode} />
                <p>Students enter this code on their dashboard.</p>
              </div>
            )}
            <details>
              <summary className="cursor-pointer font-semibold">
                Students ({selected.students.length})
              </summary>
              <ul className="divide-y">
                {selected.students.map(({ id, name, username }) => (
                  <li key={id} id={`student-${id}`} className="break-words pt-3" tabIndex={-1}>
                    <p className="font-semibold">{name}</p>
                    {name !== username && <p>Username {username}</p>}
                    <StudentPasswordReset
                      studentId={id}
                      username={username}
                      classId={selected.id}
                    />
                  </li>
                ))}
              </ul>
            </details>
            {selected.available.length ? (
              <form action={assignLesson} className="space-y-2">
                <input type="hidden" name="classId" value={selected.id} />
                <label htmlFor="lesson" className="block font-semibold">
                  Lesson
                </label>
                <select
                  required
                  id="lesson"
                  name="slug"
                  className="block w-full rounded-md border px-3 py-2"
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select a lesson
                  </option>
                  {selected.available.map((task) => (
                    <option key={task.slug} value={task.slug}>
                      {lessonName(task)}
                    </option>
                  ))}
                </select>
                <button className="btn-primary" type="submit">
                  Assign lesson
                </button>
              </form>
            ) : (
              <p>No additional lessons are available.</p>
            )}
            {selected.assignments.length > 0 && (
              <ul className="divide-y">
                {selected.assignments.map((task) => (
                  <li key={task.id} className="flex flex-wrap justify-between gap-2 py-3">
                    <Link href={`/curriculum/${task.slug}#practice`} className="underline">
                      {lessonName(task)}
                    </Link>
                    <Link
                      href={`/teacher/dashboard?classId=${selected.id}&assignment=${task.id}#answers`}
                      className="font-semibold underline"
                      aria-label={`Review answers for ${lessonName(task)}`}
                    >
                      Review answers
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
      {assignment && (
        <ClassAnswers
          assignment={assignment}
          teacherId={teacherId}
          cursor={typeof params?.cursor === "string" ? params.cursor : undefined}
        />
      )}
    </div>
  );
}
