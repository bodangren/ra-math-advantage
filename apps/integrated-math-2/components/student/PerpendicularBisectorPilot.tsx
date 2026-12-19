"use client";
import { useRef, useState } from "react";
import { gradeQuestion } from "@/lib/practice/question";

type Item = {
  activityId: string;
  mode: "worked_example" | "guided_practice" | "independent_practice";
  prompt: string;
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
              className="btn-secondary"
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
            <input className="input-field w-full" name="step" required />
          </label>
          <button className="btn-secondary">Check this step</button>
        </form>
      )}
      <p role="status">{feedback}</p>
    </aside>
  );
}

export function PerpendicularBisectorPilot({ items }: { items: Item[] }) {
  const [index, setIndex] = useState(0),
    [answer, setAnswer] = useState(""),
    [message, setMessage] = useState(""),
    [hintsUsed, setHintsUsed] = useState(0),
    [guidedAttempted, setGuidedAttempted] = useState(false),
    [missed, setMissed] = useState(false);
  const keys = useRef(new Map<string, { key: string; body: string }>()),
    item = items[index];
  const pendingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  if (!item)
    return (
      <p role="status">
        {items.length ? message || "Practice complete." : "This practice is not available."}
      </p>
    );
  async function submit(rawResponse: string) {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setIsSaving(true);
    try {
      const body = JSON.stringify({ rawResponse, hintsUsed, revealStepsSeen: 0 });
      let request = keys.current.get(item.activityId);
      if (!request || request.body !== body) {
        request = { key: crypto.randomUUID(), body };
        keys.current.set(item.activityId, request);
      }
      const response = await fetch(
        `/api/activities/${encodeURIComponent(item.activityId)}/submissions`,
        {
          method: "POST",
          headers: { "content-type": "application/json", "Idempotency-Key": request.key },
          body,
        },
      );
      if (!response.ok) throw new Error("Your response was not saved. Submit it again.");
      const result = (await response.json()) as {
        kind?: string;
        score?: number;
        maxScore?: number;
        feedback?: string;
      };
      if (item.mode === "worked_example") {
        if (result.kind !== "acknowledged") throw new Error("The server response is invalid.");
      } else {
        if (
          result.kind !== "graded" ||
          result.maxScore !== 1 ||
          (result.score !== 0 && result.score !== 1)
        )
          throw new Error("The server response is invalid.");
        if (result.score < result.maxScore) {
          keys.current.delete(item.activityId);
          if (item.mode === "guided_practice") setGuidedAttempted(true);
          else setMissed(true);
          setMessage(result.feedback ?? "Check your answer and try again.");
          return;
        }
      }
      keys.current.delete(item.activityId);
      setMissed(false);
      setAnswer("");
      setHintsUsed(0);
      setGuidedAttempted(false);
      setMessage(
        item.mode === "independent_practice" && hintsUsed > 0
          ? "Correct with help. This answer does not count toward independent mastery."
          : "",
      );
      setIndex((value) => value + 1);
    } finally {
      pendingRef.current = false;
      setIsSaving(false);
    }
  }
  const hints = item.hints ?? (item.hint ? [item.hint] : []);
  const visibleHints = guidedAttempted ? hints.slice(0, hintsUsed) : [];
  return (
    <section className="card-surface p-6 space-y-4">
      <h2>{item.mode.replaceAll("_", " ")}</h2>
      <p>{item.prompt}</p>
      {item.mode === "worked_example" ? (
        <>
          <p>Answer: {item.answer}</p>
          <ol>
            {item.solutionSteps?.map((step) => (
              <li key={step.description}>
                {step.description} {step.expression}
              </li>
            ))}
          </ol>
          <button
            className="btn-primary"
            disabled={isSaving}
            onClick={() => void submit("").catch((error) => setMessage(error.message))}
          >
            Continue
          </button>
        </>
      ) : (
        <>
          <>
            {item.mode === "guided_practice" && (
              <ol>
                {item.stepPrompts?.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
          </>
          <label htmlFor={item.activityId}>Your answer</label>
          <input
            id={item.activityId}
            disabled={isSaving}
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            className="input-field"
          />
          {item.mode === "guided_practice" && hints.length ? (
            <button
              className="btn-secondary"
              disabled={isSaving || !guidedAttempted || hintsUsed >= hints.length}
              onClick={() => setHintsUsed((value) => value + 1)}
            >
              Show next hint
            </button>
          ) : null}
          {visibleHints?.map((hint) => (
            <p key={hint}>{hint}</p>
          ))}
          <button
            className="btn-primary"
            disabled={isSaving || !answer.trim()}
            onClick={() => void submit(answer).catch((error) => setMessage(error.message))}
          >
            Check answer
          </button>
        </>
      )}
      <p role="status">{message}</p>
      {missed && (
        <>
          <p>
            These checks have no grade. If you open them, retries in this session count as work with
            help.
          </p>
          {hintsUsed === 0 ? (
            <button
              type="button"
              className="btn-secondary"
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
