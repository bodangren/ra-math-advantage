"use client";

import { outcomeText, stepLeftText } from "@/lib/practice/outcome";
import { SemiLogGraph, WaveGraph } from "@math-platform/app-shell/components";
import { PolarPlot } from "@/components/student/PolarPlot";
import Link from "next/link";
import { SegmentGraph } from "../course/SegmentGraph";
import { LessonCheckPanel } from "@math-platform/lesson-renderer/components";
import { dashboardChecks } from "@/lib/precalc/practice/dashboard-checks";
import { vertexHeight } from "@/lib/precalc/practice/conics-recovery";
import { rayPracticeNote } from "@/lib/precalc/practice/polar-recovery";
import {
  firstStepAdvice,
  needsEarlierPractice,
  progressCheck,
  recoveryChecks,
  stepInputs,
} from "@/lib/precalc/practice/transfer-recovery";
import { numericAnswer } from "@math-platform/practice-core";
import { type ReactNode, useState, useEffect, useRef, type FormEvent } from "react";
import {
  freshStepCheck,
  polarSamples,
  stepHistoryTitle,
  type TransferResult,
  type TransferTask,
} from "@/lib/precalc/practice/transfer-question";

const TRANSFER_REQUEST_TIMEOUT_MS = 30_000;

function SignInAgain({ action }: { action: "Check answers" | "Share these steps" }) {
  return (
    <>
      {action === "Check answers" ? "Your answers were not saved." : "Your steps were not shared."}{" "}
      Keep this page open.{" "}
      <a className="font-semibold underline" href="/auth/login" target="_blank" rel="noreferrer">
        Sign in again
      </a>{" "}
      in a new tab. Use the same account. Return here and select {action}.
    </>
  );
}

function ShareSteps({
  lessonUser,
  busy,
  start,
  finish,
  ...data
}: {
  lessonUser: string;
  busy: boolean;
  start: () => boolean;
  finish: () => void;
  row: number;
  submissionId: string;
  attempt: number;
  title: string;
  responses: { prompt: string; choice: string }[];
}) {
  const [state, setState] = useState<
    "ready" | "saving" | "shared" | "changed" | "signIn" | "error"
  >("ready");

  async function share() {
    if (!start()) return;
    setState("saving");
    try {
      const res = await fetch("/api/precalc/activities/transfer/steps", {
        method: "POST",
        signal: AbortSignal.timeout(TRANSFER_REQUEST_TIMEOUT_MS),
        headers: { "Content-Type": "application/json", "x-lesson-user": lessonUser },
        body: JSON.stringify(data),
      });
      if (res.status === 401) {
        setState("signIn");
        return;
      }
      if (res.status === 409) {
        setState("changed");
        return;
      }
      if (!res.ok || (await res.json())?.title !== data.title) throw Error();
      setState("shared");
    } catch {
      setState("error");
    } finally {
      finish();
    }
  }

  if (state === "shared") return <p role="status">You shared these steps.</p>;
  if (state === "changed")
    return (
      <p role="alert">
        The attempt or the saved steps changed. Reload the page to see the current result.
      </p>
    );
  return (
    <div className="mt-3 space-y-2">
      <p>
        Teachers who can view this attempt will see the answers above if you share them. Sharing
        saves these answers with attempt {data.attempt}. It does not change your saved result.
      </p>
      <button
        type="button"
        className="min-h-11 rounded-md border px-4 py-2 font-semibold"
        disabled={busy}
        onClick={share}
      >
        {state === "saving" ? "Sharing…" : "Share these steps"}
      </button>
      {state === "signIn" && (
        <p role="alert">
          <SignInAgain action="Share these steps" />
        </p>
      )}
      {state === "error" && (
        <p role="alert">The server did not confirm sharing. Select Share these steps again.</p>
      )}
    </div>
  );
}

function PolarGraph({ attempt, radii }: { attempt: number; radii: string[] }) {
  const { turns, order } = polarSamples((attempt - 1) % 12);
  return (
    <PolarPlot
      chart={{
        kind: "polar",
        turns,
        points: [0, 1, 2, 3].map((h) => [h, 0]),
        description: "The polar graph uses your four signed radii.",
      }}
      answers={order.map((_, h) => radii[order.indexOf(h)] ?? "")}
    />
  );
}

function Question({
  task,
  children,
}: {
  task: Pick<TransferTask, "prompt" | "wave" | "semiLog" | "points">;
  children?: ReactNode;
}) {
  return (
    <>
      <p>{task.prompt}</p>
      {children}
      {task.wave && <WaveGraph wave={task.wave} />}
      {task.semiLog && <SemiLogGraph graph={task.semiLog} />}
      {task.points && <SegmentGraph points={task.points} />}
    </>
  );
}

function Options({ id, choices, selected }: { id: string; choices: string[]; selected?: string }) {
  return (
    <>
      {choices.map((c) => (
        <label key={c} className="flex items-start gap-3 py-2">
          <input
            required={selected === undefined}
            defaultChecked={c === selected}
            type="radio"
            name={id}
            value={c}
            className="mt-1.5"
          />
          <span>{c}</span>
        </label>
      ))}
    </>
  );
}

// A new submission includes the per-part review. Older results on reload can omit it.
function confirmsSubmission(
  saved: TransferResult | null,
  task: TransferTask,
  answers: Record<string, FormDataEntryValue>,
) {
  const review = saved?.review;
  if (
    !saved ||
    saved.attempt !== task.attempt ||
    typeof saved.submissionId !== "string" ||
    !saved.submissionId.trim() ||
    saved.submissionId === task.last?.submissionId ||
    saved.maxScore !== task.parts.length ||
    typeof saved.feedback !== "string" ||
    !Array.isArray(saved.missed) ||
    review?.prompt !== task.prompt ||
    !Array.isArray(review.parts) ||
    review.parts.length !== task.parts.length
  )
    return false;
  let missed = 0;
  for (const [index, { id, label }] of task.parts.entries()) {
    const part = review.parts[index];
    if (
      part?.id !== id ||
      part.label !== label ||
      part.rawAnswer !== answers[id] ||
      typeof part.explanation !== "string" ||
      typeof part.isCorrect !== "boolean"
    )
      return false;
    if (!part.isCorrect && saved.missed[missed++] !== id) return false;
  }
  return missed === saved.missed.length && saved.score === saved.maxScore - missed;
}

export type CheckLink = Pick<TransferTask, "row" | "topic" | "title">;

export function TransferPractice({
  lessonUser,
  completed = false,
  task,
  earlierCheck,
  returnCheck,
  prerequisites = [],
  returnToPolar,
  exercise,
  children,
  previousGraph,
}: {
  lessonUser: string;
  completed?: boolean;
  task: TransferTask;
  earlierCheck?: CheckLink & { parts: string[] };
  returnCheck?: CheckLink;
  prerequisites?: { pair: string; title: string; parts: string[] }[];
  returnToPolar?: boolean;
  exercise?: string;
  children?: ReactNode;
  previousGraph?: ReactNode;
}) {
  const [pending, setPending] = useState<"share" | "submit" | null>(null);
  // The form and the review can both receive an event before React disables the controls.
  const busy = useRef(false);
  function start(action: "share" | "submit") {
    if (busy.current) return false;
    busy.current = true;
    setPending(action);
    return true;
  }
  function finish() {
    busy.current = false;
    setPending(null);
  }
  const [result, setResult] = useState<TransferResult | null>(null);
  const [radii, setRadii] = useState<string[]>([]);
  const [error, setError] = useState<ReactNode>(null);
  const status = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (result) status.current?.focus();
  }, [result]);
  const latest = result ?? task.last;
  const source = returnToPolar ? "3.13" : returnCheck?.row;
  const query = source ? "?from=" + source : exercise ? "?exercise=" + exercise : "";
  const target = dashboardChecks.find((route) => route[4]?.row === task.row);
  const guided = exercise?.endsWith("-guided_practice");
  const back = target && (
    <a
      className="inline-flex min-h-11 items-center underline"
      href={`/student/precalc/lesson/${target[0].split(".").slice(3, 5).join(".")}#${exercise ?? target[0] + "-independent_practice"}`}
    >
      {guided ? "Return to guided practice" : "Return to independent practice"}
    </a>
  );
  const hasExercise = dashboardChecks.some(([id]) => id === task.nodeId);
  const checks =
    latest && latest.score < latest.maxScore
      ? recoveryChecks(task.row, latest.missed, latest.attempt)
      : [];
  // Link only the current miss. A wrong input can explain a later error.
  const missed =
    latest && latest.score < latest.maxScore
      ? latest.missed.filter(
          (part) =>
            !stepInputs(task.row, part, latest.attempt).some((id) => latest.missed.includes(id)),
        )
      : [];
  const suggested = prerequisites.filter(({ parts }) =>
    missed.some((part) => parts.includes(part)),
  );
  const advice = latest && firstStepAdvice(task.row, latest.missed, latest.attempt);

  const historyTitle = latest && stepHistoryTitle(task.row, latest.attempt);
  const progress = latest?.stepProgress?.filter(
    (step) =>
      step.missedAt < latest.attempt &&
      !checks.some((check) => progressCheck(task.row, check, latest.attempt).title === step.title),
  );

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current || result) return;
    const answers = Object.fromEntries(new FormData(e.currentTarget));
    const invalid = task.parts.find(
      ({ choices, id }) => !choices && numericAnswer(String(answers[id])) === undefined,
    );
    if (invalid) {
      setError(
        invalid.label +
          " — Enter a number or a fraction, such as -1.5 or -3/2. Do not use 0 as a denominator. Do not type π or units.",
      );
      const field = e.currentTarget.elements.namedItem(invalid.id);
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }
    start("submit");
    setError(null);
    try {
      const res = await fetch("/api/precalc/activities/transfer/submissions", {
        method: "POST",
        signal: AbortSignal.timeout(TRANSFER_REQUEST_TIMEOUT_MS),
        headers: { "Content-Type": "application/json", "x-lesson-user": lessonUser },
        body: JSON.stringify({
          row: task.row,
          attempt: task.attempt,
          version: task.version,
          answers,
        }),
      });
      if (res.status === 401) {
        setError(<SignInAgain action="Check answers" />);
      } else if (res.status === 409) {
        setError(
          "This question has changed or is no longer available. Reload the page to check your last result.",
        );
      } else if (res.status === 400) {
        setError("Check each answer. Use numbers or fractions for amounts. Omit units.");
      } else if (!res.ok) throw Error();
      else {
        const saved: TransferResult | null = await res.json();
        if (!confirmsSubmission(saved, task, answers)) throw Error();
        setResult(saved);
      }
    } catch {
      setError(
        "The server did not confirm your result. Keep the same answers. Select Check answers again.",
      );
    } finally {
      finish();
    }
  }
  return (
    <section className="mt-5 space-y-4">
      <p>
        Your teacher can see your submitted answers. Your answers are evidence for your objectives.
        A question counts as correct only if all parts are correct.
      </p>
      {completed && (
        <p id="skill-check" tabIndex={-1}>
          You completed this course.{" "}
          {latest
            ? "You can review your saved answers."
            : "No saved result is available for this skill check."}
        </p>
      )}
      {!latest && exercise && back}
      {latest && (
        <section className="rounded-lg border p-4 space-y-3">
          <div role="status" ref={status} tabIndex={-1}>
            <h2>
              {result ? "Result" : "Previous result"} · {outcomeText(latest.score, latest.maxScore)}
            </h2>
            {!latest.review && <p className="whitespace-pre-line">{latest.feedback}</p>}
          </div>
          {latest.review && (
            <section
              aria-label={`Answers for attempt ${latest.attempt}`}
              className="space-y-4 [overflow-wrap:anywhere]"
            >
              <h3>Attempt {latest.attempt}</h3>
              <Question task={latest.review}>{result ? children : previousGraph}</Question>
              {task.row === 925 && latest.review.parts[2]?.id === "r1" && (
                <PolarGraph
                  attempt={latest.attempt}
                  radii={latest.review.parts.slice(1, 5).map((p) => p.rawAnswer)}
                />
              )}
              {latest.review.parts.map(({ id, label, rawAnswer, isCorrect, explanation }) => {
                const choices = result && task.parts.find((part) => part.id === id)?.choices;
                return (
                  <fieldset key={id} disabled className="min-w-0 space-y-1 border-t pt-2">
                    <legend className="font-medium">{label}</legend>
                    <p className="font-semibold">{isCorrect ? "Correct" : "Not correct"}</p>
                    <p>Your answer is {rawAnswer}</p>
                    <p>{explanation}</p>
                    {choices && <Options id={id} choices={choices} selected={rawAnswer} />}
                  </fieldset>
                );
              })}
            </section>
          )}
          {checks.length > 0 && (
            <section aria-label="Earlier steps to check">
              <h3>Earlier steps to check</h3>
              {advice && <p>{advice}</p>}
              <p>
                Open a check for a part you missed. If you can do that step, try the new problem.{" "}
                {!completed && "Only you can see these step answers unless you share them. "}
                These checks do not change your saved result.
              </p>
              {latest.sharedSteps?.map((step) => (
                <details
                  key={step.title}
                  className="my-3 rounded-lg border p-4 [overflow-wrap:anywhere]"
                >
                  <summary className="cursor-pointer py-1 font-semibold">
                    Shared steps · {step.title}
                  </summary>
                  <p>
                    {step.earlierLesson} · Attempt {latest.attempt}
                  </p>
                  <ol className="list-decimal space-y-2 pl-5">
                    {step.responses.map((item, index) => (
                      <li key={index}>
                        <p>
                          {item.stage === "step"
                            ? item.earlierLesson
                              ? "Additional step · " + item.earlierLesson
                              : "First answer"
                            : item.stage === "retry"
                              ? "Retry"
                              : "New problem"}
                        </p>
                        <p>{item.prompt}</p>
                        <p>
                          You chose {item.choice} · {item.correct ? "Correct" : "Incorrect"}
                        </p>
                      </li>
                    ))}
                  </ol>
                </details>
              ))}
              {checks.map((check, index) => (
                <LessonCheckPanel
                  key={(latest.submissionId ?? latest.attempt) + "-" + check.title}
                  renderShare={
                    !completed &&
                    latest.submissionId &&
                    !latest.sharedSteps?.some((step) => step.title === check.title)
                      ? (responses) => (
                          <ShareSteps
                            lessonUser={lessonUser}
                            busy={!!pending}
                            start={() => start("share")}
                            finish={finish}
                            row={task.row}
                            attempt={latest.attempt}
                            submissionId={latest.submissionId!}
                            title={check.title}
                            responses={responses}
                          />
                        )
                      : undefined
                  }
                  check={check}
                  number={index + 1}
                  returnId="skill-check"
                />
              ))}
            </section>
          )}
          {!!progress?.length && (
            <section aria-label="Progress on earlier steps" className="space-y-3">
              <h3>{historyTitle ?? "Progress on earlier steps"}</h3>
              {historyTitle && <p>Repeated questions do not change these counts.</p>}
              <p>
                Each full question counts once. A correct step counts toward the goal only if the
                answers it uses are correct. Different questions can repeat the same step and
                answer. These counts give no mastery credit.
              </p>
              {task.row === 925 && progress.some((s) => s.partId === "ray") && (
                <p>{rayPracticeNote}</p>
              )}
              {progress.map((step, index) => {
                const check =
                  step.correct < 3 &&
                  recoveryChecks(task.row, [step.partId], step.missedAt)
                    .map((item) => progressCheck(task.row, item, step.missedAt))
                    .find((item) => item.title === step.title);
                return (
                  <div key={step.missedAt + "-" + step.title} className="border-t pt-3">
                    <p>
                      {step.earlierLesson} · Missed on attempt {step.missedAt}
                    </p>
                    {step.title === vertexHeight.title ? (
                      <p>
                        Only questions 3, 7 and 11 check this step. Ask your teacher for a new
                        parabola to check your work.
                      </p>
                    ) : (
                      <p>{stepLeftText(step.correct)}</p>
                    )}
                    {check ? (
                      <LessonCheckPanel
                        check={check}
                        number={checks.length + index + 1}
                        returnId="skill-check"
                      />
                    ) : (
                      <p>{step.title}</p>
                    )}
                    {!historyTitle && step.correct === 3 && (
                      <p>
                        <strong>Practice goal met</strong>.{" "}
                        {freshStepCheck(task.row, step.partId) ??
                          "Explain this step in a different problem."}
                      </p>
                    )}
                  </div>
                );
              })}
            </section>
          )}
          {suggested.length > 0 && (
            <section aria-label="Optional prerequisite practice">
              <h3>Optional prerequisite practice</h3>
              {!completed && <p>Your teacher can see the answers you submit in this practice.</p>}
              {suggested.map(({ pair, title }) => (
                <Link
                  key={pair}
                  prefetch={false}
                  className="flex min-h-11 items-center underline"
                  href={"/student/precalc/prerequisites?pair=" + pair + query.replace("?", "&")}
                >
                  {title}
                </Link>
              ))}
            </section>
          )}
          {earlierCheck && needsEarlierPractice(task.row, latest, earlierCheck.parts) && (
            <>
              <Link
                prefetch={false}
                className="flex min-h-11 items-center underline"
                href={`/student/precalc/lesson/${earlierCheck.topic}/checks/${earlierCheck.row}?from=${task.row}`}
                target={returnCheck ? "_blank" : undefined}
                rel={returnCheck ? "noopener noreferrer" : undefined}
              >
                {earlierCheck.row === 942
                  ? "Practice tangent in Topic 3.2"
                  : earlierCheck.row === 753
                    ? "Practice finding real zeros"
                    : `${earlierCheck.title} · Topic ${earlierCheck.topic}`}{" "}
                {returnCheck ? "(optional, opens in a new tab)" : "(optional)"}
              </Link>
              {returnCheck && <p>Return to this tab for the link to Topic {returnCheck.topic}.</p>}
            </>
          )}
          {!completed && task.row === 942 && returnCheck && (
            <p>
              {latest.attempt % 2
                ? "This question used a vertical ray. Try the next question to check a horizontal ray."
                : "This question used a horizontal ray. Try the next question to check a vertical ray."}
            </p>
          )}
          {target?.[4] && (
            <nav
              aria-label={guided ? "Practice links" : "Independent practice links"}
              className="flex flex-col items-start"
            >
              {!completed && hasExercise && (
                <a
                  className="inline-flex min-h-11 items-center underline"
                  href={`/student/precalc/lesson/${task.topic}#${task.nodeId}-independent_practice`}
                >
                  Try another exercise · {target[4].title}
                </a>
              )}
              {back}
            </nav>
          )}
          {task.row === 776 && <p>Some questions give a list of zeros. Others give one zero.</p>}
          {!completed && result && (
            <a
              id="skill-check"
              className="inline-block underline"
              href={`/student/precalc/lesson/${task.topic}/checks/${task.row}${query}`}
            >
              Try another question
            </a>
          )}
        </section>
      )}
      {returnToPolar && (
        <Link
          prefetch={false}
          className="inline-flex min-h-11 items-center underline"
          href="/student/precalc/lesson/3.13#optional-practice"
        >
          Return to Topic 3.13
        </Link>
      )}
      {!completed && returnCheck?.row === 760 && (
        <p>
          Find the zeros of the two linear factors. You can return to the inequality without solving
          the quadratic factor. To save this optional check, answer all four questions.
        </p>
      )}
      {returnCheck && (
        <Link
          prefetch={false}
          className="inline-flex min-h-11 items-center underline"
          href={`/student/precalc/lesson/${returnCheck.topic}/checks/${returnCheck.row}#skill-check`}
        >
          {returnCheck.row === 919
            ? "Return to the tangent graph in Topic 3.8"
            : returnCheck.row === 760
              ? "Return to the polynomial inequality in Topic 1.5"
              : `Return to Topic ${returnCheck.topic} · ${returnCheck.title}`}
        </Link>
      )}
      {!completed && !result && (
        <>
          <h2 id="skill-check" tabIndex={-1}>
            Attempt {task.attempt}
          </h2>
          {task.attempt > 12 && (
            <p>
              {task.row === 776
                ? "You may have seen this question before. Use repeated questions for review."
                : "This question repeats an earlier question. Use it for review."}
            </p>
          )}
          <Question task={task}>{children}</Question>
          {task.row === 925 && <PolarGraph attempt={task.attempt} radii={radii} />}
          {task.parts.some((p) => !p.choices) && (
            <p>
              Enter exact numbers or fractions. Round only when the question asks you to. Omit
              units.
            </p>
          )}
          <form
            className="space-y-5"
            onSubmit={submit}
            onChange={
              task.row === 925
                ? (event) => {
                    const values = new FormData(event.currentTarget);
                    setRadii(task.parts.slice(1, 5).map(({ id }) => String(values.get(id) ?? "")));
                  }
                : undefined
            }
          >
            <fieldset disabled={pending === "submit"} className="min-w-0 space-y-5">
              {task.parts.map(({ id, label, choices }) =>
                choices ? (
                  <fieldset className="min-w-0" key={id}>
                    <legend className="font-medium">{label}</legend>
                    <Options id={id} choices={choices} />
                  </fieldset>
                ) : (
                  <label key={id} className="block font-medium">
                    {label}
                    <input
                      className="input-field block w-full max-w-sm mt-1"
                      name={id}
                      autoComplete="off"
                      required
                      maxLength={60}
                    />
                  </label>
                ),
              )}
              <p>Select Check answers to save this skill check.</p>
              <button className="btn-primary" type="submit" disabled={!!pending}>
                {pending === "submit" ? "Checking…" : "Check answers"}
              </button>
            </fieldset>
            {error && <p role="alert">{error}</p>}
          </form>
        </>
      )}
    </section>
  );
}
