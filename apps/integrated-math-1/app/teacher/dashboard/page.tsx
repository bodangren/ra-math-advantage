import Link from "next/link";
import { StudentPasswordReset } from "@math-platform/app-shell/components";
import type { FunctionReturnType } from "convex/server";
import { ClassAnswers } from "@/components/teacher/ClassAnswers";
import { lessonName } from "@/components/lesson-name";
import { createClass, assignLesson } from "./actions";
import { TranslationExposureForm } from "@/components/teacher/TranslationExposureForm";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import blueprints from "@/curriculum/skill-graph/blueprints.json";
import skills from "@/curriculum/skill-graph/nodes.json";

function TranslationPracticePreview() {
  const blueprint = blueprints.blueprints.find(
    (item) => item.generatorKey === "1-1-verbal-to-numerical",
  );
  const skill = skills.nodes.find((item) => item.id === blueprint?.nodeId);
  const worked = blueprint?.workedExampleSpec?.rendererProps?.template;
  const guided = blueprint?.guidedPracticeSpec?.rendererProps?.template;
  const independent = blueprint?.independentPracticeSpec?.rendererProps?.template;
  if (!skill || !blueprint || !worked || !guided || !independent) return null;

  return (
    <details className="mx-auto mt-8 max-w-2xl rounded-panel border p-4 text-left">
      <summary className="cursor-pointer font-semibold">Preview Lesson 1.1 practice</summary>
      <div className="mt-3 space-y-2">
        <p>Skill review · {skill.reviewStatus}</p>
        <p>Practice review · {blueprint.reviewStatus}</p>
        <p>
          Ask which numbers to group before multiplying. Students need a new expression for each
          independent check. This preview shows the first expression. It does not publish practice
          or confirm instruction.
        </p>
        <ol className="space-y-2">
          {[
            ["Worked", worked],
            ["Guided", guided],
            ["Independent", independent],
          ].map(([mode, template]) => (
            <li key={mode}>
              <strong>{mode}</strong>
              <p>{template.replace(": {{blank:expression}}", ".")}</p>
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}

export default async function TeacherDashboard({
  searchParams,
}: {
  searchParams?: Promise<{
    classId?: string;
    assignment?: string;
    cursor?: string;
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
  const candidates = await fetchInternalQuery(
    internal.activities.getTeacherTranslationExposureCandidates,
    { teacherId: claims.sub as Id<"profiles"> },
  );
  return (
    <div className="max-w-content mx-auto px-6 py-16">
      <div className="text-center py-20">
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-panel mb-6"
          style={{ backgroundColor: "oklch(0.60 0.14 195 / 0.10)" }}
        >
          <span className="text-3xl" aria-hidden="true">
            👨‍🏫
          </span>
        </div>
        <h1
          className="text-primary-text mb-4 font-display"
          style={{ fontSize: "32px", fontWeight: 700 }}
        >
          Teacher Dashboard
        </h1>
        <p className="text-secondary-text text-lg mb-8 max-w-md mx-auto">
          Review saved Guided answers. Confirm the lesson only for students who received
          instruction.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/curriculum" className="btn-secondary">
            View Curriculum
          </Link>
          <Link href="/teacher/assessments" className="btn-secondary">
            Review tests and retakes
          </Link>
          <Link href="/teacher/assessments#standards" className="btn-secondary">
            Common Core checks
          </Link>
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
        <section
          className="mx-auto mt-8 max-w-3xl rounded-panel border p-5 text-left space-y-4 [overflow-wrap:anywhere]"
          aria-labelledby="classes"
        >
          <h2 id="classes" className="font-display text-2xl font-semibold">
            Classes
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
          {classes.length > 0 && (
            <nav className="flex flex-wrap gap-4" aria-label="Your classes">
              {classes.map((cls) => (
                <Link
                  key={cls.id}
                  href={`/teacher/dashboard?classId=${cls.id}#class`}
                  aria-current={cls.id === selected?.id ? "page" : undefined}
                  className="inline-block font-semibold underline"
                >
                  {cls.name}
                </Link>
              ))}
            </nav>
          )}
          {classId && !selected && <p role="alert">This class is unavailable.</p>}
          {selected && (
            <div id="class" className="space-y-3 border-t pt-4">
              <h3 className="text-xl font-semibold">{selected.name}</h3>
              {selected.joinCode && (
                <div>
                  <p>Class code</p>
                  <p className="select-all font-mono-num">{selected.joinCode}</p>
                </div>
              )}
              <details>
                <summary className="cursor-pointer font-semibold">
                  Students ({selected.students.length})
                </summary>
                <ul className="divide-y">
                  {selected.students.map(({ id, name, username }) => (
                    <li key={id} className="break-words pt-3">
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
        <TranslationPracticePreview />
        <TranslationExposureForm candidates={candidates} />
      </div>
    </div>
  );
}
