"use client";
import { useId, useRef, useState } from "react";
import { lesson11NumericInput } from "@/lib/activities/lesson-1-1-practice";
import type { LessonPracticeReceipt, SharedStep } from "@/lib/activities/submission";

type Task = NonNullable<LessonPracticeReceipt["writtenReview"]>;
type Check = NonNullable<Task["check"]>;

function RatePractice() {
  const prompt = useId();
  const help = useId();
  const input = useRef<HTMLInputElement>(null);
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  function checkRate() {
    const rate = lesson11NumericInput(answer);
    if (!Number.isFinite(rate)) setMessage("Enter a number or a fraction.");
    else if (rate === 10) setMessage("Divide the output change by the input change.");
    else if (rate === -2.5)
      setMessage(
        "Use the same order for both changes. The final output is greater than the first output.",
      );
    else if (rate !== 2.5)
      setMessage("Subtract the first output from the last output. Divide by the change in x.");
    else
      setMessage(
        "Correct. The rate is (2 − (−8))/(1 − (−3)) = 10/4 = 5/2. Check your original rate.",
      );
    input.current?.focus();
  }
  return (
    <div className="space-y-2">
      <p id={prompt}>
        A function has g(−3) = −8 and g(1) = 2. Find the average rate of change on [−3, 1].
      </p>
      <label className="block">
        New average rate
        <input
          ref={input}
          className="mt-1 block w-full max-w-xs rounded-md border bg-background p-2"
          aria-describedby={prompt + " " + help}
          maxLength={100}
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value);
            setMessage("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              if (answer.trim()) checkRate();
            }
          }}
        />
      </label>
      <button
        type="button"
        className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
        disabled={!answer.trim()}
        onClick={checkRate}
      >
        Check rate
      </button>
      <p id={help} role="status">
        {message}
      </p>
    </div>
  );
}

// These questions are optional. A response here cannot modify the submitted work.
function ShortCheck({
  check,
  partId,
  onChecked,
  teacher,
  otherChecks,
}: {
  check: Check;
  partId: string;
  onChecked?: (check: SharedStep) => void;
  teacher?: boolean;
  otherChecks?: Task["otherChecks"];
}) {
  const name = useId();
  const [choice, setChoice] = useState("");
  const [miss, setMiss] = useState("");
  const [result, setResult] = useState("");
  function checkChoice() {
    if (!choice || result) return;
    if (choice !== check.answer && !miss) {
      setMiss(choice);
      setChoice("");
      return;
    }
    setResult(
      choice !== check.answer
        ? "Review the solution."
        : miss
          ? "Correct after a hint."
          : "Correct on the first attempt.",
    );
    onChecked?.({
      step: partId,
      prompt: check.prompt,
      first: [miss || choice],
      ...(miss ? { retry: [choice] } : {}),
    });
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
      {!teacher && result && partId === "average-rate" && <RatePractice />}
      {(teacher || result) && !!otherChecks?.length && (
        <>
          <p>
            One error can affect later answers.{" "}
            {teacher
              ? "Check another step only if the student still needs help."
              : "Check another step only if you still need help."}
          </p>
          {otherChecks.map(({ partId, step, check: next }) => (
            <details key={partId + next.prompt}>
              <summary className="cursor-pointer font-medium text-primary">
                Check another step · {step}
              </summary>
              <ShortCheck partId={partId} check={next} teacher={teacher} onChecked={onChecked} />
            </details>
          ))}
        </>
      )}
    </div>
  );
}

export function WrittenReview({
  task,
  teacher,
  onChecked,
}: {
  task: Task;
  teacher?: boolean;
  onChecked?: (check: SharedStep) => void;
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
        This review does not change the saved result.
      </p>
      {task.check && (
        <ShortCheck
          key={task.partId + task.check.prompt + task.problem + (teacher ? "teacher" : "student")}
          partId={task.partId}
          onChecked={onChecked}
          check={task.check}
          teacher={teacher}
          otherChecks={task.otherChecks}
        />
      )}
      {teacher && task.teacherCheck && (
        <p>
          For <strong>{task.teacherCheck.step}</strong>, check the work first. If you need more
          evidence,{" "}
          <a
            className="font-medium text-primary underline"
            target="_blank"
            rel="noopener noreferrer"
            href={"/teacher/assessments?standard=" + task.teacherCheck.code}
          >
            open skill check {task.teacherCheck.code} in a new tab
          </a>
          . Use only the part that matches the error. This draft gives no automatic credit.
        </p>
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
