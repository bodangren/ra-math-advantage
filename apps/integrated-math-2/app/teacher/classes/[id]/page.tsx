import Link from "next/link";
import { ClassCode } from "@math-platform/app-shell/components";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, fetchQuery, internal, api } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { assignLesson } from "../../actions";
export default async function ClassPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ cursor?: string }>;
}) {
  const { cursor } = await searchParams;
  const { id } = await params;
  const claims = await requireTeacherSessionClaims(`/teacher/classes/${id}`);
  const [classroom, curriculum] = await Promise.all([
    fetchInternalQuery(internal.classes.getClass, {
      teacherId: claims.sub as Id<"profiles">,
      classId: id as Id<"classes">,
      cursor,
    }),
    fetchQuery(api.public.getCurriculum, {}),
  ]);
  const assigned = curriculum
    .flatMap((unit) => unit.lessons)
    .filter((lesson) => classroom.assignedLessonIds.includes(lesson.id));
  const lessons = curriculum
    .flatMap((unit) => unit.lessons)
    .filter((lesson) => !classroom.assignedLessonIds.includes(lesson.id));
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link className="underline" href="/teacher/dashboard">
        My classes
      </Link>
      <Link href={`/teacher/gradebook?classId=${id}`} className="ml-4 underline">
        Gradebook
      </Link>
      <h1 className="text-3xl font-display my-6 [overflow-wrap:anywhere]">{classroom.name}</h1>
      {classroom.joinCode ? (
        <div className="space-y-2">
          <p>Students enter this class code when they register or on their dashboard.</p>
          <ClassCode key={id} code={classroom.joinCode} />
        </div>
      ) : (
        <p>This class has no registration code.</p>
      )}
      <h2 className="text-2xl mt-8 mb-4">Assign a lesson</h2>
      {lessons.length ? (
        <form action={assignLesson} className="space-y-4">
          <input type="hidden" name="classId" value={id} />
          <label htmlFor="lesson">Published lesson</label>
          <select id="lesson" name="lessonId" className="input-field w-full">
            {lessons.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.title}
              </option>
            ))}
          </select>
          <button className="btn-primary">Assign lesson</button>
        </form>
      ) : (
        <p>No additional published lessons are available.</p>
      )}
      <h2 className="text-2xl mt-8 mb-4">Assigned lessons</h2>
      <ul className="space-y-3">
        {assigned.map((lesson) => {
          const task = classroom.paperTasks.find((entry) => entry.lessonId === lesson.id);
          return (
            <li key={lesson.id}>
              {task ? (
                <details className="card-surface p-4 space-y-3">
                  <summary className="cursor-pointer font-medium">
                    <span>{lesson.title}</span> · Paper task
                  </summary>
                  <p>
                    Use this task before the checkpoint. The lesson can show the same prompt. If the
                    student has seen it, use a new problem to check independent work.
                  </p>
                  <p>{task.prompt}</p>
                  <details className="space-y-2">
                    <summary className="cursor-pointer font-medium">Teacher key</summary>
                    <h3 className="font-medium">Worked solution</h3>
                    <p>{task.solution}</p>
                    <h3 className="font-medium">What to check</h3>
                    <p>{task.criteria}</p>
                  </details>
                </details>
              ) : (
                <span>
                  {lesson.title} · Check the published paper task. No matching key is available.
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <h2 className="text-2xl mt-8 mb-4">Students</h2>
      {classroom.students.length === 0 ? (
        <p>No enrolled students on this page.</p>
      ) : (
        <ul>
          {classroom.students.map((student) => (
            <li key={student.id} className="[overflow-wrap:anywhere]">
              <Link className="underline" href={`/teacher/students/${student.id}?classId=${id}`}>
                {student.name}
              </Link>
              {student.signInUnavailable && (
                <span className="ml-2 text-sm">Sign-in unavailable</span>
              )}
            </li>
          ))}
        </ul>
      )}
      {classroom.nextCursor && (
        <Link
          className="underline"
          href={`/teacher/classes/${id}?cursor=${encodeURIComponent(classroom.nextCursor)}`}
        >
          More students
        </Link>
      )}
    </div>
  );
}
