import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";
import type { IntegratedKey } from "@/lib/courses/checkpoints";
import { independentLesson } from "@/lib/courses/independent";
import { IndependentWork, type IndependentWorkData } from "./IndependentWork";

// This component runs only on the server. The key goes only to the teacher page.
function TeacherKey({ courseKey, lessonSlug }: { courseKey: IntegratedKey; lessonSlug: string }) {
  const work = independentLesson(courseKey, lessonSlug);
  if (!work) return null;
  return (
    <>
      {work.prompt && <LessonMarkdownRenderer content={work.prompt} />}
      <ol className="list-decimal space-y-2 pl-6">
        {work.questions.map(({ id, question, options }) => (
          <li key={id}>
            {question}
            {options && <p>Choices: {options.join(" · ")}</p>}
          </li>
        ))}
      </ol>
      <details>
        <summary className="cursor-pointer py-2 font-semibold">Independent work key</summary>
        <ol className="list-decimal space-y-2 pl-6">
          {work.questions.map(({ id, hint, explanation }) => (
            <li key={id}>
              <p>{explanation}</p>
              <p>Hint: {hint}</p>
            </li>
          ))}
        </ol>
      </details>
    </>
  );
}

export function IndependentSection({
  work,
  lesson: { profileId, courseKey, lessonSlug },
  teacher,
  canSave,
}: {
  work?: IndependentWorkData | null;
  lesson: { profileId: string; courseKey: IntegratedKey; lessonSlug: string };
  teacher: boolean;
  canSave: boolean;
}) {
  if (!work) return null;
  const open = canSave || work.feedback.length > 0;
  return (
    <section id="independent" className="space-y-3 border-t border-border py-5">
      <h2 className="font-display text-xl font-semibold">Independent work</h2>
      {teacher && <TeacherKey courseKey={courseKey} lessonSlug={lessonSlug} />}
      {!teacher && open && (
        <>
          <p>
            Do this work without help. The app checks your answers and saves your first answers. You
            can correct your answers after you submit.
          </p>
          <IndependentWork work={work} profileId={profileId} canSave={canSave} />
        </>
      )}
      {!teacher && !open && <p>You have no saved answers. This course is closed.</p>}
    </section>
  );
}
