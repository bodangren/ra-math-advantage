"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { MathInline } from "../textbook/MathInline";

// Only typeset powers. Keep the original question and choice strings for grading and sharing.
function showText(text: string) {
  const parts = text
    .replace(/<=/g, "≤")
    .replace(/>=/g, "≥")
    .split(/((?:\([^()]+\)|\d+(?:\.\d+)?|[a-z])\^(?:\([^()]+\)|[−-]?\d+|[a-z]\b))/i);
  return parts.map((part, i) =>
    i % 2 ? <MathInline key={i} math={part.replace(/\^\(?([^()]*)\)?$/, "^{$1}")} /> : part,
  );
}

type Question = {
  prompt: string;
  choices: string[];
  answer: string;
  choiceChecks?: Record<string, string>;
  choicePractice?: Record<string, EarlierPractice>;
  explanation: string;
};

type EarlierPractice = {
  earlierLesson: string;
  step: Question;
  retry: Question;
};

export type LessonCheck = EarlierPractice & {
  title: string;
  savedPracticePath?: string;
  entry: Question;
  returnTask: Question;
  confirmation?: Question;
};

const stages = {
  entry: "Try the problem",
  step: "Check an earlier step",
  retry: "Try the step again",
  returnTask: "Try a new problem",
  confirmation: "Check the method on a fresh problem",
};

function Choices({
  question,
  name,
  choice,
  setChoice,
}: {
  question: Question;
  name: string;
  choice: string;
  setChoice: (value: string) => void;
}) {
  return question.choices.map((option) => (
    <label
      key={option}
      className="flex min-h-11 items-center gap-3 rounded-md border px-3 py-2 has-checked:border-current"
    >
      <input
        type="radio"
        name={name}
        aria-label={option}
        value={option}
        checked={choice === option}
        onChange={() => setChoice(option)}
      />
      <span>{showText(option)}</span>
    </label>
  ));
}

function PracticeRetry({ question }: { question: Question }) {
  const name = useId();
  const [choice, setChoice] = useState<string>();
  const [checked, setChecked] = useState(false);
  const prompt = useRef<HTMLLegendElement>(null);
  const feedback = useRef<HTMLDivElement>(null);

  const started = choice !== undefined;
  useEffect(() => {
    if (checked) feedback.current?.focus();
    else if (started) prompt.current?.focus();
  }, [started, checked]);

  if (!started)
    return (
      <>
        <p className="font-semibold">Review the problem</p>
        <p>{showText(question.prompt)}</p>
        <details>
          <summary className="min-h-11 cursor-pointer py-2 underline">Show explanation</summary>
          <p>{showText(question.explanation)}</p>
        </details>
        <button
          type="button"
          className="min-h-11 rounded-md border px-4 py-2 font-semibold"
          onClick={() => setChoice("")}
        >
          Try the question again
        </button>
      </>
    );

  return (
    <div className="space-y-2 border-t pt-3">
      <p id={name}>This retry is for practice. It does not change your first answer.</p>
      <fieldset className="min-w-0 space-y-2" disabled={checked}>
        <legend ref={prompt} aria-describedby={name} tabIndex={-1} className="w-full pb-1">
          {showText(question.prompt)}
        </legend>
        <Choices question={question} name={name} choice={choice} setChoice={setChoice} />
      </fieldset>
      {checked ? (
        <div tabIndex={-1} ref={feedback}>
          <p className="font-semibold">
            {choice === question.answer ? "Correct." : "That answer is incorrect."}
          </p>
          <p>{showText(question.explanation)}</p>
        </div>
      ) : (
        <button
          type="button"
          disabled={!choice}
          className="min-h-11 rounded-md border px-4 py-2 font-semibold disabled:opacity-60"
          onClick={() => setChecked(true)}
        >
          Check answer
        </button>
      )}
    </div>
  );
}

export function LessonCheckPanel({
  check,
  returnId,
  exerciseHref,
  savedPracticeHref,
  number,
  target,
  renderShare,
}: {
  renderShare?: (answers: { prompt: string; choice: string }[]) => ReactNode;
  target?: string;
  check: Omit<LessonCheck, "entry"> & { entry?: Question };
  returnId: string;
  exerciseHref?: string;
  savedPracticeHref?: string;
  number: number;
}) {
  const name = useId();
  const recovery = !check.entry;
  const anchor = recovery ? `earlier-step-${number}` : `optional-practice-${number}`;
  const panel = useRef<HTMLDetailsElement>(null);
  const prompt = useRef<HTMLLegendElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<keyof typeof stages>(target || recovery ? "step" : "entry");
  const [choice, setChoice] = useState("");
  const [checked, setChecked] = useState(false);
  const [review, setReview] = useState<"entry" | "returnTask" | "requested" | undefined>(
    target || recovery ? "requested" : undefined,
  );
  const [selectedPractice, setSelectedPractice] = useState<EarlierPractice>();
  const previousStage = useRef(stage);
  const practice = selectedPractice ?? check;
  const earlier = stage === "step" || stage === "retry";
  const question = earlier ? practice[stage] : (check[stage] ?? check.step);
  const correct = choice === question.answer;
  const choiceCheck = checked && !correct ? question.choiceChecks?.[choice] : undefined;
  const nextPractice = question.choicePractice?.[choice];
  const newOperation =
    stage === "returnTask" && (nextPractice ?? check).step.prompt !== practice.step.prompt;
  const needsStep =
    !correct && (stage === "entry" || (stage === "returnTask" && (!review || newOperation)));
  const needsRetry = stage === "step" && !correct;
  function nextStage() {
    if (stage === "confirmation") return null;
    if (needsStep) return "step";
    if (needsRetry) return "retry";
    if (stage === "returnTask" && correct) return null;
    if (stage === "returnTask" || review === "returnTask") {
      return check.confirmation ? "confirmation" : null;
    }
    return "returnTask";
  }
  const next = nextStage();
  const response = {
    stage,
    lesson: earlier ? practice.earlierLesson : undefined,
    prompt: question.prompt,
    choice,
    correct,
  };
  const [previous, setPrevious] = useState<(typeof response)[]>([]);
  const missedRetries = previous.filter((item) => item.stage === "retry" && !item.correct);
  const showHistory = recovery || !!check.confirmation || missedRetries.length > 0;

  function requestStep() {
    setReview("requested");
    setStage("step");
  }

  useEffect(() => {
    if (stage === "entry" && !choice && panel.current && window.location.hash === "#" + anchor) {
      panel.current.open = true;
      requestStep();
    }
  }, [anchor, choice, stage]);

  useEffect(() => {
    if (checked) feedback.current?.focus();
    else if (stage !== previousStage.current) prompt.current?.focus();
    previousStage.current = stage;
  }, [checked, stage]);

  function advance() {
    if (!next) return;
    setPrevious([...previous, response]);
    if (needsStep) {
      setReview(stage);
      setSelectedPractice(nextPractice);
    }
    setChoice("");
    setChecked(false);
    setStage(next);
  }

  return (
    <details
      ref={panel}
      open={target ? true : undefined}
      className="my-3 rounded-lg border p-4 [overflow-wrap:anywhere]"
    >
      <summary id={anchor} className="cursor-pointer py-1 font-semibold">
        {target && "Teacher recommendation · "}
        {check.title}
      </summary>
      <div className="mt-3 space-y-3">
        {target && (
          <p>
            Your teacher recommends this step. Then try a new problem and return to{" "}
            {target === "exit ticket" ? "the exit ticket" : target}.
          </p>
        )}
        {renderShare ? (
          <p>
            To share your answers, finish this check and open Review your steps. Reloading clears
            unshared answers.
          </p>
        ) : (
          <p>The app does not save these answers.</p>
        )}
        <div id={name}>
          <p className="font-semibold">{stages[stage]}</p>
          {earlier && <p>{practice.earlierLesson}</p>}
        </div>
        <fieldset className="min-w-0 space-y-2" disabled={checked}>
          <legend ref={prompt} aria-describedby={name} tabIndex={-1} className="w-full pb-1">
            {showText(question.prompt)}
          </legend>
          <Choices question={question} name={name} choice={choice} setChoice={setChoice} />
        </fieldset>
        <div ref={feedback} tabIndex={-1} className="space-y-2">
          {checked && (
            <>
              <p className="font-semibold">{correct ? "Correct." : "That answer is incorrect."}</p>
              {choiceCheck && <p>{showText(choiceCheck)}</p>}
              {needsStep && !choiceCheck && <p>Check one step to find out where you need help.</p>}
              {!needsStep && stage !== "entry" && <p>{showText(question.explanation)}</p>}
              {earlier && review && review !== "requested" && check[review] && !needsRetry && (
                <PracticeRetry question={check[review]} />
              )}
              {!correct && !needsStep && !needsRetry && (
                <p>Ask your teacher to check your work on this problem.</p>
              )}
              {!correct && stage === "retry" && !selectedPractice && savedPracticeHref && (
                <div>
                  <a
                    className="inline-flex min-h-11 items-center underline"
                    href={savedPracticeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Try a saved check (opens in a new tab)
                  </a>
                  <p>
                    Your teacher can see the saved answers. This check does not change your mastery.
                    Return to this tab to continue.
                  </p>
                </div>
              )}
              {!next &&
                missedRetries.length > 0 &&
                (recovery ? (
                  <p>Show your teacher both earlier answers. Ask for help with that step.</p>
                ) : (
                  <>
                    <p>Open Review your steps. Show your teacher where you need help.</p>
                    {missedRetries.map((item, index) => (
                      <p key={index}>Missed retry · {showText(item.prompt)}</p>
                    ))}
                  </>
                ))}
              {!next && !recovery && (
                <p>
                  Return to the {exerciseHref ? "exercise" : "lesson"}. Show your work on a
                  different problem.
                </p>
              )}
            </>
          )}
        </div>
        {checked && !next && review && showHistory && (
          <details className="rounded-md border p-3">
            <summary className="cursor-pointer py-2 font-semibold">Review your steps</summary>
            {!renderShare && (
              <p>
                Show your teacher which step you tried. This review clears when you reload the page.
              </p>
            )}
            <ol className="list-decimal space-y-2 pl-5">
              {[...previous, response].map((item, index) => (
                <li key={index}>
                  <p className="font-semibold">{stages[item.stage]}</p>
                  {item.lesson && <p>{item.lesson}</p>}
                  <p>{showText(item.prompt)}</p>
                  <p>
                    You chose {showText(item.choice)} · {item.correct ? "Correct" : "Incorrect"}
                  </p>
                </li>
              ))}
            </ol>
            {renderShare?.(
              [...previous, response].map(({ prompt, choice }) => ({ prompt, choice })),
            )}
          </details>
        )}
        <div className="flex flex-wrap items-center gap-4">
          {(!checked || next) && (
            <button
              type="button"
              className="min-h-11 rounded-md border border-current px-4 py-2 font-semibold disabled:opacity-60"
              disabled={!choice}
              onClick={checked ? advance : () => setChecked(true)}
            >
              {checked && next ? stages[next] : "Check answer"}
            </button>
          )}
          {stage === "entry" && !choice && (
            <button type="button" className="min-h-11 underline" onClick={requestStep}>
              Practice an earlier step first
            </button>
          )}
          <a className="underline" href={exerciseHref ?? `#${returnId}`}>
            {recovery
              ? "Return to the skill check"
              : exerciseHref
                ? "Return to the exercise"
                : "Return to the lesson"}
          </a>
        </div>
      </div>
    </details>
  );
}

export function LessonChecks({
  checks,
  returnId,
  savedPracticeBase,
  exerciseReturn,
  recommendation,
}: {
  checks?: LessonCheck[];
  returnId: string;
  savedPracticeBase?: string;
  exerciseReturn?: { index: number; href: string };
  recommendation?: { index: number; target: string; returnId: string };
}) {
  if (!checks?.length) return null;
  return (
    <section id="optional-practice" tabIndex={-1} aria-label="Optional practice" className="my-5">
      <h2 className="text-lg font-semibold">Optional practice</h2>
      {checks.map((check, index) => {
        const selected = recommendation?.index === index ? recommendation : undefined;
        return (
          <LessonCheckPanel
            number={index + 1}
            key={check.entry.prompt + (selected?.returnId ?? "")}
            check={check}
            target={selected?.target}
            savedPracticeHref={
              savedPracticeBase && check.savedPracticePath
                ? savedPracticeBase + check.savedPracticePath
                : undefined
            }
            exerciseHref={
              !selected && exerciseReturn?.index === index ? exerciseReturn.href : undefined
            }
            returnId={selected?.returnId ?? returnId}
          />
        );
      })}
    </section>
  );
}
