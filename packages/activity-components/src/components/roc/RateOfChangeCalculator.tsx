"use client";

import React, { useId, useState } from "react";
import { evaluateFunction } from "@math-platform/graphing-core";
import { toConvexActivityId } from "@math-platform/practice-core";
import type { PracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import type { RateOfChangeCalculatorProps } from "../../schemas/rate-of-change-calculator.schema";
import { MathText } from "../math-text";
import { GraphingCanvas } from "../graphing/GraphingCanvas";
import { practiceInput, practicePrimary, practiceSecondary } from "../practice-controls";

interface CalculatorProps extends RateOfChangeCalculatorProps {
  activityId?: string;
  mode: "teaching" | "guided" | "practice";
  onSubmit?: (payload: unknown) => void | Promise<void>;
  /** Daily practice shows the server verdict and owns retries. */
  rateSaved?: boolean;
  onComplete?: () => void;
}

function valueAt(data: CalculatorProps["data"], x: number) {
  if ("expression" in data) return evaluateFunction(data.expression, x);
  if ("points" in data) return data.points.find(([input]) => input === x)?.[1] ?? NaN;
  return data.y[data.x.indexOf(x)] ?? NaN;
}

function bounds(values: number[]): [number, number] {
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const margin = (max - min) / 6 || 1;
  return [min - margin, max + margin];
}

function Source({ data, interval: { start, end }, mode }: CalculatorProps) {
  if ("expression" in data) {
    return (
      <p className="rounded-lg bg-blue-50 p-4 font-mono text-lg text-gray-900 break-words">
        <MathText text={data.expression} />
      </p>
    );
  }

  if ("points" in data) {
    const points = data.points.map(([x, y]) => ({ x, y }));
    return (
      <figure className="space-y-2 rounded-lg border bg-white p-2 text-gray-900 [&_svg]:pointer-events-none">
        <GraphingCanvas
          readonly
          exactPointLabels
          axisLabels={["x", "y"]}
          domain={bounds(points.map((p) => p.x))}
          range={bounds(points.map((p) => p.y))}
          points={points}
        />
        <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {points.map(({ x, y }, index) => (
            <span key={index} className={x === start || x === end ? "font-semibold" : undefined}>
              ({x}, {y}){x === start ? " (start)" : x === end ? " (end)" : ""}
            </span>
          ))}
        </figcaption>
      </figure>
    );
  }

  return (
    <div role="region" tabIndex={0} aria-label="Table of values" className="overflow-x-auto">
      <table className="min-w-full border-collapse">
        <tbody>
          {(["x", "y"] as const).map((axis) => (
            <tr key={axis}>
              <th scope="row" className="border bg-gray-100 px-4 py-2 text-gray-900">
                {axis}
              </th>
              {data[axis].map((value, index) => {
                const highlight =
                  mode === "teaching" && data.x[index] >= start && data.x[index] <= end;
                return (
                  <td
                    key={index}
                    data-testid={highlight && axis === "x" ? "highlighted" : undefined}
                    className={`border px-4 py-2 text-center ${highlight ? "bg-yellow-100 font-bold text-gray-900" : ""}`}
                  >
                    {value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function difference(end: number | string, start: number | string) {
  const subtracted = Number(start) < 0 ? `(${start})` : start;
  return `(${end} - ${subtracted})`;
}

// The IM3 equation rubric checks each part within 0.01. This local check is
// only for display when the host confirms the save without returning a grade.
function matches(input: string, expected: number) {
  const actual = Number(input);
  return (
    Number.isFinite(actual) &&
    Math.abs(actual - expected) <=
      0.01 + Number.EPSILON * Math.max(1, Math.abs(actual), Math.abs(expected))
  );
}

export function RateOfChangeCalculator(props: CalculatorProps) {
  return <RateProblem key={`${props.activityId}:${props.mode}`} {...props} />;
}

function RateProblem(props: CalculatorProps) {
  const {
    activityId,
    mode,
    data,
    interval: { start, end },
    onSubmit,
    onComplete,
  } = props;
  const id = useId();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ fA: "", fB: "", rate: "" });
  const [wrongStep, setWrongStep] = useState(false);
  const [status, setStatus] = useState<"editing" | "saving" | "failed" | "correct" | "incorrect">(
    "editing",
  );
  const guided = mode === "guided";
  const submitted = props.rateSaved ?? (status === "correct" || status === "incorrect");
  const locked = submitted || status === "saving";
  const first = valueAt(data, start);
  const last = valueAt(data, end);
  const deltaX = end - start;
  const rate = (last - first) / deltaX;
  if (!Number.isFinite(rate) || deltaX <= 0) {
    return <p role="alert">Check the interval. Both endpoints must have defined values.</p>;
  }

  const calculation = `${difference(last, first)} / ${difference(end, start)} = ${rate}`;
  const fields = [
    { key: "fA", label: `f(${start})`, x: start, value: first },
    { key: "fB", label: `f(${end})`, x: end, value: last },
    { key: "rate", label: "Average rate of change", x: end, value: rate },
  ] as const;
  const finalStep = !guided || step === fields.length - 1;
  const visible = guided ? [fields[step]] : fields;
  const current = fields[step];
  const complete = visible.every(({ key }) => answers[key].trim() !== "");

  async function submit() {
    if (locked || !complete || !activityId?.trim() || !onSubmit) return;
    const envelope: PracticeSubmissionEnvelope = {
      contractVersion: "practice.v1",
      activityId: toConvexActivityId(activityId),
      mode: guided ? "guided_practice" : "independent_practice",
      status: "submitted",
      attemptNumber: 1,
      submittedAt: new Date().toISOString(),
      answers,
      parts: [
        { partId: "f_a", rawAnswer: answers.fA },
        { partId: "f_b", rawAnswer: answers.fB },
        { partId: "rate", rawAnswer: answers.rate },
      ],
    };

    setStatus("saving");
    let receipt: unknown;
    try {
      receipt = await onSubmit(envelope);
    } catch {
      setStatus("failed");
      return;
    }
    if (receipt === "retry") {
      setStatus("failed");
      return;
    }
    if (props.rateSaved !== undefined) {
      onComplete?.();
      return;
    }
    const correct =
      receipt &&
      typeof receipt === "object" &&
      "score" in receipt &&
      typeof receipt.score === "number" &&
      "maxScore" in receipt &&
      typeof receipt.maxScore === "number" &&
      receipt.maxScore > 0
        ? receipt.score === receipt.maxScore
        : matches(answers.fA, first) && matches(answers.fB, last) && matches(answers.rate, rate);
    setStatus(correct ? "correct" : "incorrect");
    onComplete?.();
  }

  const deltaY = Number(answers.fB) - Number(answers.fA);
  return (
    <div className="min-w-0 space-y-4 p-4 text-foreground">
      <h2 className="text-xl font-bold">Rate of Change Calculator</h2>
      <p>
        Calculate the average rate of change from x = {start} to x = {end}.
      </p>
      <Source {...props} />
      {mode === "teaching" ? (
        <div className="space-y-2 rounded-lg bg-blue-50 p-4 text-gray-900">
          {"points" in data && (
            <div>
              <p className="font-semibold">Estimation</p>
              <p>Use the two endpoints to estimate the slope.</p>
            </div>
          )}
          <p className="font-semibold">Formula</p>
          <p className="text-gray-900">Average Rate of Change = (f(b) - f(a)) / (b - a)</p>
          <p className="text-gray-900">
            f({start}) = {first}
          </p>
          <p className="text-gray-900">
            f({end}) = {last}
          </p>
          <p className="font-semibold">Exact Value</p>
          <p className="break-words font-mono text-gray-900">{calculation}</p>
        </div>
      ) : (
        <>
          {guided && (
            <div aria-live="polite" className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Step {step + 1} of {fields.length}
              </p>
              {step === 0 && <p>Use a = {start} as the starting x-value.</p>}
              {step === 1 && <p>Use b = {end} as the ending x-value.</p>}
              {finalStep && (
                <div className="space-y-2 rounded-lg bg-blue-50 p-4 text-gray-900">
                  <p>Divide the change in y by the change in x.</p>
                  <p className="break-words font-mono text-gray-900">
                    (f(b) - f(a)) / (b - a) = {difference(answers.fB, answers.fA)} /{" "}
                    {difference(end, start)}
                  </p>
                  {Number.isFinite(deltaY) && <p>Change in y = {deltaY}</p>}
                  <p>Change in x = {deltaX}</p>
                </div>
              )}
            </div>
          )}
          {visible.map(({ key, label }) => (
            <div key={key}>
              <label className="mb-1 block font-medium" htmlFor={id + key}>
                {label}
              </label>
              <input
                id={id + key}
                className={practiceInput}
                type="text"
                value={answers[key]}
                disabled={locked}
                onChange={(e) => {
                  setAnswers({ ...answers, [key]: e.target.value });
                  setWrongStep(false);
                }}
              />
            </div>
          ))}
          {wrongStep && (
            <p role="alert">
              Check {current.label}.{" "}
              {!Number.isFinite(Number(answers[current.key]))
                ? "Type a number, such as 0.5."
                : "expression" in data
                  ? `Replace x with ${current.x}. Then calculate.`
                  : `Find the y-value at x = ${current.x}.`}
            </p>
          )}
          {!submitted && (
            <div className="flex flex-wrap gap-3">
              {guided && step > 0 && (
                <button
                  type="button"
                  className={practiceSecondary}
                  disabled={locked}
                  onClick={() => {
                    setWrongStep(false);
                    setStep(step - 1);
                  }}
                >
                  Back
                </button>
              )}
              {finalStep ? (
                <button
                  type="button"
                  className={practicePrimary}
                  disabled={locked || !complete}
                  onClick={submit}
                >
                  {status === "saving" ? "Saving…" : guided ? "Submit Answer" : "Submit"}
                </button>
              ) : (
                <button
                  type="button"
                  className={practicePrimary}
                  disabled={!complete}
                  onClick={() => {
                    if (matches(answers[current.key], current.value)) setStep(step + 1);
                    else setWrongStep(true);
                  }}
                >
                  Next
                </button>
              )}
            </div>
          )}
          {props.rateSaved === undefined && status === "failed" && (
            <p role="alert">We could not confirm the save. Try again.</p>
          )}
          {submitted && (
            <div
              role="status"
              aria-label="Answer check"
              className="space-y-1 rounded-lg bg-blue-50 p-4 text-gray-900"
            >
              {props.rateSaved === undefined && (
                <p className="font-bold text-gray-900">
                  {status === "correct" ? "Correct." : "Not correct."}
                </p>
              )}
              <p>
                f({start}) = {first}
              </p>
              <p>
                f({end}) = {last}
              </p>
              <p className="break-words font-mono">Average rate of change = {calculation}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
