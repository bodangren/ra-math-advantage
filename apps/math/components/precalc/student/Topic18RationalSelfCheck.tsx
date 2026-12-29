"use client";

import { outcomeText } from "@/lib/practice/outcome";
import { useEffect, useId, useRef, useState } from "react";
import { FieldVerdict } from "@/components/activities/lesson-1-1/FieldVerdict";
import { MathInline } from "@math-platform/lesson-renderer/textbook";

function showFraction(text: string) {
  const fraction = /\((.+)\)\/\((.+)\)/.exec(text);
  if (!fraction) return text;
  return (
    <>
      {text.slice(0, fraction.index)}
      <MathInline math={`\\frac{${fraction[1]}}{${fraction[2]}}`} />
      {text.slice(fraction.index + fraction[0].length)}
    </>
  );
}

const skills = ["restrictions", "cancellation", "zeros"] as const;
export type RationalReview = (typeof skills)[number];

const checks = {
  restrictions: {
    title: "Original restrictions",
    recommendation: "Keep the original restrictions.",
    help: "Set the original denominator equal to zero. Exclude each solution even if its factor later cancels.",
    questions: [
      {
        prompt: "Which inputs are excluded from (x − 2)/((x − 2)(x + 5))?",
        choices: ["2 only", "−5 and 2", "−2 and 5"],
        answer: "−5 and 2",
      },
      {
        prompt: "Which inputs are excluded from (x + 7)/((x + 7)(x − 4))?",
        choices: ["−7 and 4", "4 only", "−4 and 7"],
        answer: "−7 and 4",
      },
    ],
  },
  cancellation: {
    title: "Cancel common factors",
    recommendation: "Reduce the expression.",
    help: "Factor each polynomial. Cancel only a factor that divides both the whole numerator and the whole denominator. Keep all original restrictions.",
    questions: [
      {
        prompt: "On the original domain, which rule remains for ((x + 1)(x − 6))/((x + 1)(x + 4))?",
        choices: ["(x + 1)/(x + 4)", "(x + 4)/(x − 6)", "(x − 6)/(x + 4)"],
        answer: "(x − 6)/(x + 4)",
      },
      {
        prompt: "On the original domain, which rule remains for ((x − 3)(x + 8))/((x − 3)(x − 2))?",
        choices: ["(x + 8)/(x − 2)", "(x + 8)/(x − 3)", "(x − 8)/(x − 2)"],
        answer: "(x + 8)/(x − 2)",
      },
    ],
  },
  zeros: {
    title: "Find valid zeros",
    recommendation: "Test which numerator zeros are valid.",
    help: "A zero must be in the original domain. Set the numerator equal to zero and discard every input that makes the original denominator zero.",
    questions: [
      {
        prompt: "At which input is ((x + 3)(x − 7))/((x + 3)(x − 2)) equal to zero?",
        choices: ["−3", "7", "−3 and 7"],
        answer: "7",
      },
      {
        prompt: "At which input is ((x − 1)(x + 6))/((x − 1)(x − 4)) equal to zero?",
        choices: ["−6 and 1", "1", "−6"],
        answer: "−6",
      },
    ],
  },
} as const;

const returnProblems = [
  {
    expression: "(x² − 16)/(x² − x − 12)",
    restrictions: {
      prompt: "Which inputs make the original expression undefined?",
      choices: ["−4 and 4", "−3 and 4", "−3 only"],
      answer: "−3 and 4",
    },
    cancellation: {
      prompt: "Which expression is the reduced rule?",
      choices: ["(x − 4)/(x + 3)", "(x + 4)/(x − 4)", "(x + 4)/(x + 3)"],
      answer: "(x + 4)/(x + 3)",
    },
    zeros: {
      prompt: "Which inputs are zeros of f?",
      choices: ["−4", "4", "−4 and 4"],
      answer: "−4",
    },
  },
  {
    expression: "(x² − 9)/(x² − 2x − 3)",
    restrictions: {
      prompt: "Which inputs make the original expression undefined?",
      choices: ["−1 and 3", "−3 and 3", "−1 only"],
      answer: "−1 and 3",
    },
    cancellation: {
      prompt: "Which expression is the reduced rule?",
      choices: ["(x − 3)/(x + 1)", "(x + 3)/(x + 1)", "(x + 3)/(x − 1)"],
      answer: "(x + 3)/(x + 1)",
    },
    zeros: {
      prompt: "Which inputs are zeros of f?",
      choices: ["3", "−3 and 3", "−3"],
      answer: "−3",
    },
  },
] as const;

type Round = { kind: "check" | "return"; version: 0 | 1; skills: readonly RationalReview[] };

export function Topic18RationalSelfCheck({
  recommendation,
  writtenWorkAnchor,
}: {
  recommendation?: RationalReview;
  writtenWorkAnchor: string;
}) {
  const id = useId();
  const [round, setRound] = useState<Round>({
    kind: "check",
    version: 0,
    skills: recommendation ? [recommendation] : skills,
  });
  const [answers, setAnswers] = useState<Partial<Record<RationalReview, string>>>({});
  const [feedback, setFeedback] = useState<"missing" | RationalReview[] | null>(null);
  const firstQuestion = useRef<HTMLFieldSetElement>(null);
  const firstMiss = useRef<HTMLFieldSetElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const focusQuestion = useRef(false);
  const checked = Array.isArray(feedback);
  const returning = round.kind === "return";
  const problem = returnProblems[round.version];

  useEffect(() => {
    if (focusQuestion.current) {
      focusQuestion.current = false;
      firstQuestion.current?.focus();
    }
  }, [round]);

  useEffect(() => {
    // The result replaces the submit button. Continue from the first mistake or the result.
    if (Array.isArray(feedback)) (feedback.length ? firstMiss : result).current?.focus();
  }, [feedback]);

  function startRound(next: Round) {
    focusQuestion.current = true;
    setRound(next);
    setAnswers({});
    setFeedback(null);
  }

  return (
    <section className="rounded-panel border border-subtle my-6 p-6" aria-labelledby={id}>
      <h3 id={id}>Rational zeros self-check</h3>
      <p className="mt-2">This check is optional. Your answers stay on this page.</p>
      {recommendation && (
        <aside
          className="mt-3 rounded-panel border border-subtle p-3"
          aria-label="Teacher recommendation"
        >
          <p className="font-semibold">Teacher recommendation</p>
          <p>{checks[recommendation].recommendation}</p>
        </aside>
      )}
      <form
        className="mt-4 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (checked) return;
          if (round.skills.some((skill) => !answers[skill])) {
            setFeedback("missing");
            return;
          }
          setFeedback(
            round.skills.filter(
              (skill) =>
                answers[skill] !==
                (returning ? problem[skill].answer : checks[skill].questions[round.version].answer),
            ),
          );
        }}
      >
        {returning && (
          <div id={id + "-problem"}>
            <h4>Return problem</h4>
            <p>Find all zeros of f(x) = {showFraction(problem.expression)}.</p>
            <p>
              Factor first. Write the restrictions, reduced rule and zeros before you select
              answers.
            </p>
          </div>
        )}
        {round.skills.map((skill, index) => {
          const question = returning ? problem[skill] : checks[skill].questions[round.version];
          const promptId = id + "-" + skill;
          const missed = checked && feedback.includes(skill);
          const describedBy = returning ? id + "-problem " + promptId : promptId;
          return (
            <fieldset
              key={skill}
              ref={(node) => {
                if (index === 0) firstQuestion.current = node;
                if (checked && feedback[0] === skill) firstMiss.current = node;
              }}
              aria-describedby={checked ? `${describedBy} ${promptId}-result` : describedBy}
              tabIndex={-1}
              className="rounded-panel border border-subtle p-4"
            >
              <legend className="px-2">{checks[skill].title}</legend>
              <p id={promptId}>{showFraction(question.prompt)}</p>
              {question.choices.map((choice) => (
                <label
                  key={choice}
                  className="mt-2 flex min-h-11 items-center gap-2 rounded-md border border-current/50 px-3 py-2 has-checked:border-current has-checked:bg-surface focus-within:outline-2 focus-within:outline-offset-2"
                >
                  <input
                    type="radio"
                    className="size-5 shrink-0"
                    name={promptId}
                    aria-label={choice}
                    value={choice}
                    disabled={checked}
                    checked={answers[skill] === choice}
                    onChange={() => setAnswers({ ...answers, [skill]: choice })}
                  />
                  {showFraction(choice)}
                </label>
              ))}
              {checked && (
                <div id={promptId + "-result"} className="mt-3 space-y-2">
                  <FieldVerdict id={promptId + "-verdict"} correct={!missed} />
                  {missed && <p>{checks[skill].help}</p>}
                </div>
              )}
            </fieldset>
          );
        })}
        <div role="status" ref={result} tabIndex={-1}>
          {feedback === "missing" && <p>Select an answer for each question.</p>}
          {checked &&
            (feedback.length > 0 ? (
              <p>{outcomeText(round.skills.length - feedback.length, round.skills.length)}</p>
            ) : (
              <p>{returning ? "Your return answers are correct." : "Your answers are correct."}</p>
            ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {!checked ? (
            <button type="submit" className="btn-primary min-h-11">
              Check answers
            </button>
          ) : feedback.length > 0 ? (
            <button
              type="button"
              className="btn-primary min-h-11"
              onClick={() =>
                startRound({
                  ...round,
                  version: round.version === 0 ? 1 : 0,
                  skills: returning ? skills : feedback,
                })
              }
            >
              {returning
                ? "Try another return problem"
                : feedback.length === 1
                  ? "Try a new question"
                  : "Try new questions"}
            </button>
          ) : !returning ? (
            <button
              type="button"
              className="btn-primary min-h-11"
              onClick={() => startRound({ kind: "return", version: 0, skills })}
            >
              Try the return problem
            </button>
          ) : null}
          {!returning && round.skills.length < skills.length && (
            <button
              type="button"
              className="btn-secondary min-h-11"
              onClick={() => startRound({ kind: "check", version: 0, skills })}
            >
              Check all three steps
            </button>
          )}
          <a href={"#" + writtenWorkAnchor} className="inline-flex min-h-11 items-center underline">
            Continue to written work
          </a>
        </div>
      </form>
    </section>
  );
}
