import { studentPrerequisitePath } from "@/lib/courses/prerequisites";
import { rosterHref } from "@/components/teacher/TeacherRosterFilter";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";
import { LessonChecks } from "@math-platform/lesson-renderer/components";
import { LessonGlossary } from "@/components/lesson/LessonGlossary";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { IntegratedKey } from "@/lib/courses/checkpoints";
import { getCourse } from "@/lib/courses/registry";
import { coursePath } from "@/lib/courses/paths";
import { lessonChecks as early } from "@/lib/courses/im1/lesson-checks-1-5";
import { lessonChecks as middle } from "@/lib/courses/im1/lesson-checks-6-9";
import { lessonChecks as later } from "@/lib/courses/im1/lesson-checks-10-14";
import { lessonChecks as second } from "@/lib/courses/im2/lesson-checks";
import { worksheetPath, worksheetNote } from "@/lib/courses/im2/student-directions";
import first from "@/curriculum/im1/lesson-practice.json";
import paper from "@/curriculum/im2/independent-paper.json";
import questions from "@/curriculum/im2/questions.json";
import review from "@/curriculum/im2/checkpoint-review.json";
import { CompleteReading, CourseCheckpoint, type CheckpointState } from "./CourseCheckpoint";

type Request = {
  profileId: string;
  courseKey: IntegratedKey;
  lessonSlug: string;
  teacher: boolean;
  classId?: string;
};
type FirstLesson = Pick<(typeof first)[keyof typeof first], "checkpoint" | "paper" | "review"> & {
  mathematicalPractice?: string;
  workedExample?: string;
  construction?: { prompt: string; solution: string; criteria: string };
};
type Notes = {
  title: string;
  unit: number;
  number: number;
  canSave: boolean;
  state: CheckpointState;
  standards: { code: string; description: string; primary: boolean }[];
  phases: { title: string; phaseNumber: number; sections: string[]; complete: boolean }[];
};
const markdown =
  "my-4 leading-7 [&_img]:max-w-full [&_p]:my-3 [&_li]:my-1 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_table]:block [&_table]:overflow-x-auto [&_.katex-display]:overflow-x-auto";
export async function IntegratedLesson({
  profileId,
  courseKey,
  lessonSlug,
  teacher,
  classId,
}: Request) {
  const lesson = { profileId, courseKey, lessonSlug };
  const result: Notes | { unassigned: true } | null = await fetchInternalQuery(
    internal.integrated.getLesson,
    lesson,
  );
  if (!result) notFound();
  if ("unassigned" in result)
    return (
      <section className="mx-auto max-w-3xl space-y-4 p-8">
        <h1 className="text-2xl font-semibold">Lesson assignment required</h1>
        <p>Ask your teacher to assign this lesson.</p>
        <Link href="/student/dashboard" className="underline">
          My courses
        </Link>
      </section>
    );
  const { unit, number, state, phases, standards } = result;
  const course = getCourse(courseKey);
  const prerequisite = !teacher && studentPrerequisitePath(courseKey, lessonSlug);
  const checks =
    courseKey === "im1"
      ? (early[lessonSlug] ?? middle[lessonSlug] ?? later[lessonSlug])
      : second[lessonSlug];
  const item: FirstLesson | undefined =
    courseKey === "im1" ? first[lessonSlug as keyof typeof first] : undefined;
  const task = item?.paper ?? paper[lessonSlug as keyof typeof paper];
  const key = item?.checkpoint ?? questions[lessonSlug as keyof typeof questions];
  const guide = item?.review ?? review[lessonSlug as keyof typeof review];
  return (
    <article
      key={profileId + courseKey + lessonSlug}
      className="mx-auto max-w-3xl space-y-6 px-4 py-8 [overflow-wrap:anywhere]"
    >
      <a
        className="inline-block py-2 font-semibold text-primary underline"
        href={
          teacher
            ? rosterHref(coursePath("teacher", courseKey, "lessons"), { classId })
            : `/student/dashboard?course=${courseKey}`
        }
      >
        {teacher ? "Lesson assignments" : "My courses"}
      </a>
      <header className="space-y-3">
        <p className="font-semibold text-primary">
          {course.title} · Lesson {unit}.{number}
        </p>
        <h1 className="font-display text-3xl font-bold">{result.title}</h1>
        {teacher && <p>Teacher preview</p>}
        {prerequisite && (
          <a
            href={prerequisite}
            className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          >
            Practice earlier skills
          </a>
        )}
        {item?.mathematicalPractice && <p>Mathematical practice {item.mathematicalPractice}</p>}
        {standards.length > 0 && (
          <details>
            <summary className="cursor-pointer py-2 font-semibold">Lesson standards</summary>
            <ul className="space-y-2">
              {standards.map((row) => (
                <li key={row.code}>
                  <strong>{row.code}</strong> · {row.primary ? "Primary" : "Supporting"} ·{" "}
                  {row.description}
                </li>
              ))}
            </ul>
          </details>
        )}
        <a className="inline-block py-2 font-semibold text-primary underline" href="#checkpoint">
          Go to checkpoint
        </a>
      </header>
      <div id="lesson-work" tabIndex={-1}>
        {phases.map((phase) => (
          <section
            key={phase.phaseNumber}
            className="border-t border-border py-5"
            id={`section-${phase.phaseNumber}`}
          >
            <h2 className="font-display text-xl font-semibold">{phase.title}</h2>
            <LessonGlossary
              course={courseKey}
              topic={unit + "." + number}
              content={phase.sections.join("\n")}
            />
            {phase.sections.map((text, index) => (
              <LessonMarkdownRenderer
                key={index}
                className={markdown}
                content={text.replace(/^##\s+([^\n]+)\n+/, (heading, title: string) =>
                  title.trim() === phase.title ? "" : heading,
                )}
              />
            ))}
            {!teacher && result.canSave && (
              <CompleteReading
                lesson={lesson}
                phaseNumber={phase.phaseNumber}
                complete={phase.complete}
              />
            )}
          </section>
        ))}
        {item?.workedExample && (
          <LessonMarkdownRenderer
            content={item.workedExample.replaceAll(
              "/curriculum/module-",
              "/curriculum/im1/module-",
            )}
            className={markdown}
          />
        )}
        {item?.construction && (
          <section>
            <h2 className="font-display text-xl font-semibold">Construction on paper</h2>
            <p>{item.construction.prompt}</p>
          </section>
        )}
        {courseKey === "im2" && (
          <p>
            {worksheetNote(unit, number)}{" "}
            <a
              className="inline-block py-3 text-primary underline"
              href={worksheetPath(unit, number)}
              target="_blank"
              rel="noreferrer"
            >
              Open the worksheet and figures (PDF)
            </a>
          </p>
        )}
        {teacher || !result.canSave ? (
          <section id="checkpoint" className="space-y-3 rounded-xl border border-border p-5">
            <h2 className="text-xl font-semibold">Checkpoint</h2>
            <p>{state.prompt}</p>
            {state.feedback && <p>{state.feedback}</p>}
            {teacher && (
              <details>
                <summary className="cursor-pointer py-2 font-semibold">Teacher key</summary>
                <p>{task.solution}</p>
                <p>{task.criteria}</p>
                {item?.construction && (
                  <p>
                    {item.construction.solution} {item.construction.criteria}
                  </p>
                )}
                <p>{key.explanation}</p>
                <p>{guide.teacher}</p>
                <p>{guide.specific.teacher}</p>
              </details>
            )}
          </section>
        ) : (
          <CourseCheckpoint lesson={lesson} initial={state} />
        )}
      </div>
      {checks && <LessonChecks checks={checks} returnId="lesson-work" />}
      <a className="inline-block py-3 text-primary underline" href="#lesson-work">
        Back to the lesson
      </a>
    </article>
  );
}
