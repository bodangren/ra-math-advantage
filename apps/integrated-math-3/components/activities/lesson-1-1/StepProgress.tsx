import type { LessonPracticeReceipt } from "@/lib/activities/submission";

export function StepProgress({ steps }: { steps?: LessonPracticeReceipt["stepProgress"] }) {
  if (!steps?.length) return null;
  return (
    <section
      aria-label="Progress on earlier steps"
      className="min-w-0 space-y-2 rounded-lg border p-3 text-sm [overflow-wrap:anywhere]"
    >
      <h3 className="font-semibold">Progress on earlier steps</h3>
      <p>
        Only first attempts without help count. Corrections do not count. This practice gives no
        mastery credit.
      </p>
      <ul className="divide-y">
        {steps.map(({ title, lesson, example, correct, nextExample }) => (
          <li key={lesson + "-" + title} className="py-2 last:pb-0">
            <strong>{title}</strong>
            <p>
              Missed in Lesson {lesson} · Example {example}
            </p>
            <p>Correct on {correct} of 3 new Independent exercises</p>
            {correct === 3 ? (
              <p className="font-semibold">Practice goal met</p>
            ) : (
              nextExample !== undefined && (
                <p>
                  Try Example {nextExample} in Lesson {lesson}.
                </p>
              )
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
