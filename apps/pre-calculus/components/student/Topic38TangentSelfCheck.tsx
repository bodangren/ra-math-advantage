"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  {
    label: "Signed coordinates",
    explanation:
      "Write the horizontal coordinate first. Use negative x to the left of the origin. Use negative y below the origin.",
    questions: [
      {
        prompt:
          "A point on the terminal ray is 4 units to the left of the origin. It is 3 units above the origin. What are its coordinates?",
        choices: ["(4, 3)", "(-4, 3)", "(3, -4)", "(-4, -3)"],
        answer: "(-4, 3)",
      },
      {
        prompt:
          "A point on the terminal ray is 2 units to the right of the origin. It is 5 units below the origin. What are its coordinates?",
        choices: ["(-2, 5)", "(2, 5)", "(-5, 2)", "(2, -5)"],
        answer: "(2, -5)",
      },
    ],
  },
  {
    label: "Terminal slope",
    explanation: "Divide the vertical change by the horizontal change. Keep the signs.",
    questions: [
      {
        prompt: "The terminal ray passes through (4, -3). What is its slope from the origin?",
        choices: ["-3/4", "-4/3", "3/4", "4/3"],
        answer: "-3/4",
      },
      {
        prompt: "The terminal ray passes through (-5, 2). What is its slope from the origin?",
        choices: ["-5/2", "2/5", "-2/5", "5/2"],
        answer: "-2/5",
      },
    ],
  },
  {
    label: "Undefined tangent",
    explanation:
      "A vertical ray has zero horizontal change. Division by zero is undefined. Tangent is the slope of the terminal ray.",
    questions: [
      {
        prompt: "The terminal ray passes through (0, -1). What is the tangent of the angle?",
        choices: [
          "Zero because the point is on an axis.",
          "Negative one because the point is one unit below the origin.",
          "Undefined because the horizontal change is zero.",
        ],
        answer: "Undefined because the horizontal change is zero.",
      },
      {
        prompt: "The terminal ray passes through (0, 1). What is the tangent of the angle?",
        choices: [
          "Undefined because the horizontal change is zero.",
          "Zero because the point is on an axis.",
          "Positive one because the point is one unit above the origin.",
        ],
        answer: "Undefined because the horizontal change is zero.",
      },
    ],
  },
] as const;

type Step = (typeof steps)[number];

export function Topic38TangentSelfCheck({ lessonAnchor }: { lessonAnchor: string }) {
  const [round, setRound] = useState<{ version: 0 | 1; steps: readonly Step[] }>({
    version: 0,
    steps,
  });
  const [answers, setAnswers] = useState<Partial<Record<Step["label"], string>>>({});
  const [feedback, setFeedback] = useState<"missing" | Step[] | null>(null);
  const firstQuestion = useRef<HTMLFieldSetElement>(null);
  const checked = Array.isArray(feedback);

  useEffect(() => {
    if (round.steps !== steps) firstQuestion.current?.focus();
  }, [round]);

  return (
    <section
      className="rounded-panel border border-subtle my-6 p-6"
      aria-labelledby="tangent-check"
    >
      <h2 id="tangent-check">Tangent self-check</h2>
      <p className="mt-2">This check is optional. Your answers stay on this page.</p>
      <form
        className="mt-4 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (checked) return;
          if (round.steps.some((step) => !answers[step.label])) {
            setFeedback("missing");
            return;
          }
          setFeedback(
            round.steps.filter(
              (step) => answers[step.label] !== step.questions[round.version].answer,
            ),
          );
        }}
      >
        {round.steps.map((step, index) => {
          const question = step.questions[round.version];
          return (
            <fieldset
              key={step.label}
              ref={index === 0 ? firstQuestion : undefined}
              tabIndex={-1}
              disabled={checked}
              className="rounded-panel border border-subtle p-4"
            >
              <legend className="px-2">{step.label}</legend>
              <p>{question.prompt}</p>
              {question.choices.map((choice) => (
                <label key={choice} className="mt-2 flex items-start gap-2">
                  <input
                    type="radio"
                    className="mt-1"
                    name={step.label}
                    value={choice}
                    checked={answers[step.label] === choice}
                    onChange={() => setAnswers({ ...answers, [step.label]: choice })}
                  />
                  {choice}
                </label>
              ))}
            </fieldset>
          );
        })}
        <div role="status">
          {feedback === "missing" && <p>Select an answer for each question.</p>}
          {checked &&
            (feedback.length > 0 ? (
              <ul className="list-disc space-y-2 pl-5">
                {feedback.map((step) => (
                  <li key={step.label}>{step.explanation}</li>
                ))}
              </ul>
            ) : (
              <p>All three answers are correct.</p>
            ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {checked ? (
            feedback.length > 0 && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setRound({ version: round.version === 0 ? 1 : 0, steps: feedback });
                  setAnswers({});
                  setFeedback(null);
                }}
              >
                {feedback.length === 1 ? "Try a new question" : "Try new questions"}
              </button>
            )
          ) : (
            <button type="submit" className="btn-primary">
              Check answers
            </button>
          )}
          <a href={`#${lessonAnchor}`} className="underline">
            Continue to the lesson
          </a>
        </div>
      </form>
    </section>
  );
}
