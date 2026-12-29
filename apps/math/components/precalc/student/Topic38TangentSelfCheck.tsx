"use client";

import { outcomeText } from "@/lib/practice/outcome";
import { useEffect, useRef, useState } from "react";
import { FieldVerdict } from "@/components/activities/lesson-1-1/FieldVerdict";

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
    label: "Tangent ratio",
    explanation:
      "To find tan θ, divide y by x. Keep both signs. Dividing by the radius gives sine or cosine.",
    questions: [
      {
        prompt: "The terminal ray of angle θ passes through (-12, 5). What is tan θ?",
        choices: ["-12/5", "5/13", "5/12", "-5/12", "-12/13"],
        answer: "-5/12",
      },
      {
        prompt: "The terminal ray of angle θ passes through (8, -15). What is tan θ?",
        choices: ["-15/17", "-15/8", "8/17", "-8/15", "15/8"],
        answer: "-15/8",
      },
    ],
  },
  {
    label: "Horizontal ray",
    explanation:
      "On a horizontal ray, y is zero and x is nonzero. Zero divided by a nonzero number is zero.",
    questions: [
      {
        prompt: "The terminal ray of angle θ passes through (-1, 0). What is tan θ?",
        choices: ["-1", "0", "1", "Undefined"],
        answer: "0",
      },
      {
        prompt: "The terminal ray of angle θ passes through (1, 0). What is tan θ?",
        choices: ["Undefined", "1", "-1", "0"],
        answer: "0",
      },
    ],
  },
  {
    label: "Vertical ray",
    explanation:
      "On a vertical ray, x is zero. Division by zero is undefined, so tan θ is undefined.",
    questions: [
      {
        prompt: "The terminal ray of angle θ passes through (0, -1). What is tan θ?",
        choices: ["-1", "0", "1", "Undefined"],
        answer: "Undefined",
      },
      {
        prompt: "The terminal ray of angle θ passes through (0, 1). What is tan θ?",
        choices: ["Undefined", "1", "-1", "0"],
        answer: "Undefined",
      },
    ],
  },
] as const;

const graph = {
  label: "Tangent graph",
  explanation:
    "On the graph of y = tan θ, a horizontal terminal ray gives a zero. A vertical ray gives a vertical asymptote. Locate each angle on the unit circle.",
  questions: [
    {
      prompt: "What does the graph of y = tan θ have at θ = π and θ = π/2?",
      choices: [
        "A vertical asymptote at π and a zero at π/2.",
        "A zero at both angles.",
        "A zero at π and a vertical asymptote at π/2.",
        "A vertical asymptote at both angles.",
      ],
      answer: "A zero at π and a vertical asymptote at π/2.",
    },
    {
      prompt: "What does the graph of y = tan θ have at θ = 3π/2 and θ = 2π?",
      choices: [
        "A vertical asymptote at 3π/2 and a zero at 2π.",
        "A vertical asymptote at both angles.",
        "A zero at 3π/2 and a vertical asymptote at 2π.",
        "A zero at both angles.",
      ],
      answer: "A vertical asymptote at 3π/2 and a zero at 2π.",
    },
  ],
} as const;

type Step = (typeof steps)[number] | typeof graph;

function successMessage(questions: readonly Step[]) {
  if (questions[0] === graph) return "Your graph answer is correct.";
  if (questions === steps) return "Your answers are correct.";
  return questions.length === 1
    ? "You corrected the step you practiced."
    : "You corrected the steps you practiced.";
}

export function Topic38TangentSelfCheck({ lessonAnchor }: { lessonAnchor: string }) {
  const [round, setRound] = useState<{ version: 0 | 1; steps: readonly Step[] }>({
    version: 0,
    steps,
  });
  const [answers, setAnswers] = useState<Partial<Record<Step["label"], string>>>({});
  const [feedback, setFeedback] = useState<"missing" | Step[] | null>(null);
  const firstQuestion = useRef<HTMLFieldSetElement>(null);
  const firstMiss = useRef<HTMLFieldSetElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const checked = Array.isArray(feedback);

  function startRound(questions: readonly Step[], version: 0 | 1) {
    setRound({ steps: questions, version });
    setAnswers({});
    setFeedback(null);
  }

  useEffect(() => {
    if (round.steps !== steps) firstQuestion.current?.focus();
  }, [round]);

  useEffect(() => {
    // The result replaces the submit button. Continue from the first mistake or the result.
    if (Array.isArray(feedback)) (feedback.length ? firstMiss : result).current?.focus();
  }, [feedback]);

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
          const missed = checked && feedback.includes(step);
          return (
            <fieldset
              key={step.label}
              ref={(node) => {
                if (index === 0) firstQuestion.current = node;
                if (checked && feedback[0] === step) firstMiss.current = node;
              }}
              aria-describedby={`tangent-prompt-${index}${checked ? ` tangent-result-${index}` : ""}`}
              tabIndex={-1}
              className="rounded-panel border border-subtle p-4"
            >
              <legend className="px-2">{step.label}</legend>
              <p id={`tangent-prompt-${index}`}>{question.prompt}</p>
              {question.choices.map((choice) => (
                <label key={choice} className="mt-2 flex items-start gap-2">
                  <input
                    type="radio"
                    className="mt-1"
                    name={step.label}
                    value={choice}
                    disabled={checked}
                    checked={answers[step.label] === choice}
                    onChange={() => setAnswers({ ...answers, [step.label]: choice })}
                  />
                  {choice}
                </label>
              ))}
              {checked && (
                <div id={`tangent-result-${index}`} className="mt-3 space-y-2">
                  <FieldVerdict id={`tangent-verdict-${index}`} correct={!missed} />
                  {missed && <p>{step.explanation}</p>}
                </div>
              )}
            </fieldset>
          );
        })}
        <div role="status" ref={result} tabIndex={-1}>
          {feedback === "missing" && <p>Select an answer for each question.</p>}
          {checked &&
            (feedback.length > 0 ? (
              <p>{outcomeText(round.steps.length - feedback.length, round.steps.length)}</p>
            ) : (
              <p>{successMessage(round.steps)}</p>
            ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {checked ? (
            feedback.length > 0 && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => startRound(feedback, round.version === 0 ? 1 : 0)}
              >
                {feedback.length === 1 ? "Try a new question" : "Try new questions"}
              </button>
            )
          ) : (
            <button type="submit" className="btn-primary">
              Check answers
            </button>
          )}
          {checked && feedback.length === 0 && round.steps[0] !== graph && (
            <button type="button" className="btn-primary" onClick={() => startRound([graph], 0)}>
              Apply to the graph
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
