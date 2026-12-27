"use client";
import { useRef, useState } from "react";
import { WorkedAcknowledgementSchema } from "@math-platform/practice-core/submission-schema";
import { PracticeHeading } from "./PracticeHeading";
import { useRouter } from "next/navigation";
import { gradeQuestion } from "@/lib/practice/question";

type Item = {
  activityId: string;
  mode: "worked_example" | "guided_practice" | "independent_practice";
  prompt: string;
  attemptNumber?: number;
  lastQuestion?: boolean;
  correctionPrompt?: string;
  resume?: "next" | "retry";
  answer?: number;
  hint?: string;
  stepPrompts?: string[];
  hints?: string[];
  revealPolicy?: "after_attempt";
  solutionSteps?: Array<{ description: string; expression?: string }>;
};
function DistanceReview() {
  const [step, setStep] = useState<"distances" | "collect" | "solve" | "return">("distances");
  const [feedback, setFeedback] = useState("");
  const collect = step === "collect";
  const prompt = collect
    ? "Start with 2x + 11 = 5x − 4. Subtract 2x from each side. What coefficient of x remains on the right?"
    : "The equation is now 11 = 3x − 4. Add 4 to both sides to get 15 = 3x. What is x?";
  return (
    <aside aria-label="Practice with help" className="space-y-3">
      <h3>Practice with help</h3>
      {step === "distances" ? (
        <>
          <p>P is on the perpendicular bisector of AB. Which distances must be equal?</p>
          {["PA = AB", "PA = PB", "AB = PB"].map((pair) => (
            <button
              type="button"
              className="btn-secondary min-h-11"
              key={pair}
              onClick={() => {
                if (pair !== "PA = PB") {
                  setFeedback("Measure from P to each endpoint. AB joins the endpoints.");
                  return;
                }
                setFeedback("");
                setStep("collect");
              }}
            >
              {pair}
            </button>
          ))}
        </>
      ) : step === "return" ? (
        <p>
          Both lengths are 21 when x = 5. Return to the original problem. Check both lengths with
          your answer.
        </p>
      ) : (
        <form
          key={step}
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            const answer = String(new FormData(event.currentTarget).get("step"));
            const hint = collect
              ? "Subtract 2x from both sides. The coefficient on the right is the difference 5 − 2."
              : "Divide both sides by 3. Check the result in both expressions.";
            const result = gradeQuestion(
              { kind: "numeric", prompt, answer: collect ? 3 : 5, explanation: hint },
              answer,
            );
            if (!result.score) {
              setFeedback(hint);
              return;
            }
            setFeedback("");
            setStep(collect ? "solve" : "return");
          }}
        >
          <p>PA = 2x + 11 and PB = 5x − 4. The two lengths are equal.</p>
          <p>{prompt}</p>
          <label className="block">
            {collect ? "Coefficient of x" : "Value of x"}
            <input className="input-field min-h-11 w-full min-w-0" name="step" required />
          </label>
          <button className="btn-secondary min-h-11">Check this step</button>
        </form>
      )}
      <p role="status">{feedback}</p>
    </aside>
  );
}

export function PerpendicularBisectorPilot({ items }: { items: Item[] }) {
  const [correcting, setCorrecting] = useState(false);
  // Switching equations starts a separate answer and help history.
  return (
    <PracticeSequence
      key={correcting ? "correction" : "fresh"}
      items={
        correcting
          ? items.map((item) =>
              item.correctionPrompt
                ? {
                    ...item,
                    prompt: item.correctionPrompt,
                    resume: "retry" as const,
                    lastQuestion: false,
                  }
                : item,
            )
          : items
      }
      onSwitchProblem={() => setCorrecting(!correcting)}
    />
  );
}

function PracticeSequence({
  items,
  onReviewComplete,
  onSwitchProblem,
}: {
  items: Item[];
  onReviewComplete?: () => void;
  onSwitchProblem?: () => void;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(() =>
      Math.max(
        0,
        items.findIndex(
          (item) =>
            (!onReviewComplete && item.resume !== undefined) ||
            (item.mode === "independent_practice" && (item.attemptNumber ?? 1) > 1),
        ),
      ),
    ),
    [answer, setAnswer] = useState(""),
    [message, setMessage] = useState(""),
    [hintsUsed, setHintsUsed] = useState(0),
    [guidedAttempted, setGuidedAttempted] = useState(items[index]?.resume === "retry"),
    [missed, setMissed] = useState(
      items[index]?.mode === "independent_practice" && items[index]?.resume === "retry",
    );
  const keys = useRef(new Map<string, { key: string; body: string }>()),
    item = items[index];
  const pendingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [attemptNumber, setAttemptNumber] = useState(item?.attemptNumber ?? 1);
  const [offerNewProblem, setOfferNewProblem] = useState(missed);
  const [conflict, setConflict] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [reviewAssisted, setReviewAssisted] = useState(false);
  const [independentStarted, setIndependentStarted] = useState(false);
  const lastQuestion = items.find((entry) => entry.mode === "independent_practice")?.lastQuestion;
  const lessonExamples = items.filter((entry) => entry.mode !== "independent_practice");
  const newProblemButton =
    offerNewProblem &&
    (lastQuestion && !conflict ? (
      <p>No new problem is available.</p>
    ) : (
      <button
        type="button"
        className="btn-secondary min-h-11"
        disabled={isSaving}
        onClick={() => {
          // The fresh question is still current until the correction is submitted.
          if (
            !conflict &&
            item?.correctionPrompt &&
            attemptNumber === item.attemptNumber &&
            onSwitchProblem
          ) {
            onSwitchProblem();
            return;
          }
          if (conflict && item) {
            keys.current.delete(item.activityId);
            setAttemptNumber(item.attemptNumber ?? 1);
            setConflict(false);
            setMessage("");
            setOfferNewProblem(missed);
          }
          router.refresh();
        }}
      >
        {conflict ? "Refresh current problem" : "Try a new problem"}
      </button>
    ));
  if (reviewing)
    return (
      <section aria-label="Worked and Guided examples" className="space-y-3">
        <PracticeSequence items={lessonExamples} onReviewComplete={() => setReviewing(false)} />
      </section>
    );
  if (!item)
    return (
      <>
        <p role="status">
          {items.length ? message || "Practice complete." : "This practice is not available."}
        </p>
        {newProblemButton}
      </>
    );
  async function submit(rawResponse: string) {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setIsSaving(true);
    try {
      const independent = item.mode === "independent_practice";
      const assistance = hintsUsed + Number(independent && reviewAssisted);
      const body = JSON.stringify({
        rawResponse,
        hintsUsed: assistance,
        revealStepsSeen: 0,
        ...(independent && { attemptNumber, prompt: item.prompt }),
      });
      let request = keys.current.get(item.activityId);
      if (!request || request.body !== body) {
        request = { key: crypto.randomUUID(), body };
        keys.current.set(item.activityId, request);
      }
      const response = await fetch(
        `/api/activities/${encodeURIComponent(item.activityId)}/submissions`,
        {
          method: "POST",
          signal: AbortSignal.timeout(30_000),
          headers: { "content-type": "application/json", "Idempotency-Key": request.key },
          body,
        },
      );
      if (independent && response.status === 409) {
        setOfferNewProblem(true);
        setConflict(true);
        return setMessage("Refresh your practice to get the current problem.");
      }
      if (!response.ok) throw new Error();
      const result = (await response.json()) as {
        kind?: string;
        score?: number;
        maxScore?: number;
        feedback?: string;
        evidencePersisted?: boolean;
      };
      if (item.mode === "worked_example") {
        if (!WorkedAcknowledgementSchema.safeParse(result).success) throw new Error();
      } else {
        if (
          result.kind !== "graded" ||
          result.maxScore !== 1 ||
          (result.score !== 0 && result.score !== 1)
        )
          return setMessage("The server response is invalid.");
        if (independent) setAttemptNumber((value) => value + 1);
        if (result.score < result.maxScore) {
          keys.current.delete(item.activityId);
          if (item.mode === "guided_practice") setGuidedAttempted(true);
          else {
            setMissed(true);
            setOfferNewProblem(true);
          }
          setMessage(result.feedback ?? "Check your answer and try again.");
          return;
        }
      }
      keys.current.delete(item.activityId);
      const uncredited =
        independent && (missed || assistance > 0 || result.evidencePersisted !== true);
      setOfferNewProblem(uncredited);
      if (uncredited && assistance > 0) {
        setMessage("Correct with help. This answer does not count toward independent mastery.");
      } else if (uncredited && missed) {
        setMessage("Your corrected answer does not count toward independent mastery.");
      } else if (uncredited) {
        setMessage("Correct. This answer does not count toward independent mastery.");
      } else {
        setMessage("");
      }
      setMissed(false);
      setAnswer("");
      setHintsUsed(0);
      setGuidedAttempted(false);
      setIndex((value) => value + 1);
      if (index + 1 === items.length) onReviewComplete?.();
    } catch {
      const action = item.mode === "worked_example" ? "Continue" : "Check answer";
      setMessage(`We could not confirm the save. Select ${action} again.`);
    } finally {
      pendingRef.current = false;
      setIsSaving(false);
    }
  }
  const hints = item.hints ?? (item.hint ? [item.hint] : []);
  const visibleHints = guidedAttempted ? hints.slice(0, hintsUsed) : [];
  const hintReason = isSaving
    ? "Wait for the answer check."
    : !guidedAttempted
      ? "Check an answer first to get a hint."
      : hintsUsed >= hints.length
        ? "All hints are visible."
        : null;
  return (
    <section className="card-surface p-4 sm:p-6 space-y-4 [overflow-wrap:anywhere]">
      <PracticeHeading task="Find x from equal distances" mode={item.mode} />
      {onReviewComplete && (
        <button
          type="button"
          className="btn-secondary min-h-11"
          disabled={isSaving}
          onClick={onReviewComplete}
        >
          Return to Independent practice
        </button>
      )}
      {item.correctionPrompt && !missed && !independentStarted && (
        <button
          type="button"
          className="btn-secondary min-h-11"
          disabled={isSaving || conflict}
          onClick={onSwitchProblem}
        >
          Correct the previous problem
        </button>
      )}
      <p>{item.prompt}</p>
      {item.mode === "independent_practice" && lessonExamples.length > 0 && (
        <>
          {independentStarted && !missed && (
            <p>Check your answer before you review the examples.</p>
          )}
          {missed && <p>Reviewing the examples now counts as help on this problem.</p>}
          <button
            type="button"
            className="btn-secondary min-h-11"
            disabled={isSaving || (independentStarted && !missed)}
            onClick={() => {
              if (missed) setReviewAssisted(true);
              setReviewing(true);
            }}
          >
            Review Worked and Guided examples
          </button>
        </>
      )}
      {item.mode === "worked_example" ? (
        <>
          <ol className="list-decimal pl-5 space-y-2">
            {item.solutionSteps?.map((step) => (
              <li key={step.description}>
                {step.description} {step.expression}
              </li>
            ))}
          </ol>
          <p>Answer: {item.answer}</p>
          <button
            type="button"
            className="btn-primary min-h-11"
            disabled={isSaving}
            onClick={() => void submit("")}
          >
            Continue
          </button>
        </>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (isSaving || conflict || !answer.trim()) return;
            void submit(answer);
          }}
        >
          {item.mode === "guided_practice" && (
            <ol className="list-decimal pl-5 space-y-2">
              {item.stepPrompts?.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
          <label className="block" htmlFor={item.activityId}>
            Your answer
          </label>
          <input
            id={item.activityId}
            disabled={isSaving}
            value={answer}
            onChange={(event) => {
              if (item.mode === "independent_practice" && event.target.value.trim())
                setIndependentStarted(true);
              setAnswer(event.target.value);
            }}
            className="input-field min-h-11 w-full min-w-0"
          />
          {item.mode === "guided_practice" && hints.length ? (
            <>
              <button
                className="btn-secondary min-h-11"
                type="button"
                disabled={hintReason !== null}
                aria-describedby={hintReason ? item.activityId + "-hint-reason" : undefined}
                onClick={() => setHintsUsed((value) => value + 1)}
              >
                Show next hint
              </button>
              {hintReason && <p id={item.activityId + "-hint-reason"}>{hintReason}</p>}
            </>
          ) : null}
          {visibleHints?.map((hint) => (
            <p key={hint}>{hint}</p>
          ))}
          <button
            className="btn-primary min-h-11"
            disabled={isSaving || conflict || !answer.trim()}
            type="submit"
          >
            Check answer
          </button>
        </form>
      )}
      <p role="status">{message}</p>
      {missed && (
        <p>
          You can correct this answer for practice.
          {!lastQuestion && " Use a new problem for independent mastery."}
        </p>
      )}
      {newProblemButton}
      {missed && (
        <>
          <p>
            These checks have no grade. If you open them, retries in this session count as work with
            help.
          </p>
          {hintsUsed === 0 ? (
            <button
              type="button"
              className="btn-secondary min-h-11"
              disabled={isSaving}
              onClick={() => setHintsUsed(1)}
            >
              Check equal distances
            </button>
          ) : (
            <DistanceReview />
          )}
        </>
      )}
    </section>
  );
}
