import type { LessonPracticeReceipt } from "@/lib/activities/submission";

export function WrittenReview({
  task,
  teacher,
}: {
  task: NonNullable<LessonPracticeReceipt["writtenReview"]>;
  teacher?: boolean;
}) {
  return (
    <section
      aria-label="Written review"
      className="my-3 space-y-3 rounded-lg border p-4 text-sm [overflow-wrap:anywhere]"
    >
      <p>
        Check the marked answer for <strong>{task.step}</strong>.
      </p>
      <p>
        {teacher
          ? "Ask the student to explain this answer. Check the work before you assign more practice."
          : "Explain how you found this answer. Solve both problems on paper. Ask your teacher to check your work."}{" "}
        This review does not change the score.
      </p>
      <p className="font-semibold">Check one step</p>
      <p>{task.question}</p>
      <details>
        <summary className="cursor-pointer font-medium text-primary">Show the explanation</summary>
        <p className="mt-2">{task.explanation}</p>
      </details>
      <p className="font-semibold">Try a new problem</p>
      <p>{task.problem}</p>
      <details>
        <summary className="cursor-pointer font-medium text-primary">Show the solution</summary>
        <p className="mt-2">{task.solution}</p>
      </details>
    </section>
  );
}
