"use client";
import { useId, useState } from "react";
import type { LessonPracticeReceipt } from "@/lib/activities/submission";

type Check = NonNullable<NonNullable<LessonPracticeReceipt["writtenReview"]>["check"]>;

// These questions are optional. A response here cannot modify the submitted work.
function ShortCheck({ check, teacher }: { check: Check; teacher?: boolean }) {
  const name = useId();
  const [choice, setChoice] = useState("");
  const [miss, setMiss] = useState("");
  const [result, setResult] = useState("");
  function checkChoice() {
    if (!choice || result) return;
    if (choice === check.answer)
      setResult(miss ? "Correct after a hint." : "Correct on the first attempt.");
    else if (miss) setResult("Review the solution.");
    else {
      setMiss(choice);
      setChoice("");
    }
  }
  return (
    <div className="space-y-2 border-y py-3">
      <p className="font-semibold">Check the marked step</p>
      <p>{check.source}</p>
      {teacher ? (
        <>
          <p>{check.prompt}</p>
          <details>
            <summary className="cursor-pointer font-medium text-primary">
              Show the check and answer
            </summary>
            <p>{check.hint}</p>
            <p>{check.answer}</p>
            <p>{check.explanation}</p>
          </details>
          <p>
            Ask the student to explain the choice. This question alone cannot confirm a skill gap.
          </p>
        </>
      ) : (
        <>
          <fieldset disabled={!!result} className="min-w-0">
            <legend>{check.prompt}</legend>
            {check.choices.map((option) => (
              <label className="flex gap-2 items-center py-2" key={option}>
                <input
                  type="radio"
                  name={name}
                  value={option}
                  checked={choice === option}
                  disabled={option === miss}
                  onChange={() => setChoice(option)}
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          {!result && (
            <button
              type="button"
              className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
              disabled={!choice}
              onClick={checkChoice}
            >
              Check my answer
            </button>
          )}
          <div role="status">
            {result ? (
              <>
                <p className="font-medium">{result}</p>
                <p className="font-medium">Answer</p>
                <p>{check.answer}</p>
                <p>{check.explanation}</p>
                <p>Use this step in the paper problems below. Then check your original answer.</p>
              </>
            ) : (
              miss && (
                <>
                  <p>Try again.</p>
                  <p>{check.hint}</p>
                </>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}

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
      {task.check && (
        <ShortCheck key={task.partId + task.check.prompt} check={task.check} teacher={teacher} />
      )}
      <p className="font-semibold">{task.check ? "Practice on paper" : "Check one step"}</p>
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
