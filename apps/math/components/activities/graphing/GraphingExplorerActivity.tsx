"use client";

import {
  GraphingCanvas,
  GraphingExplorerActivity as SharedGraphingExplorerActivity,
  type GraphingExplorerActivityProps as SharedGraphingExplorerActivityProps,
} from "@math-platform/activity-components/graphing";
import { evaluateFunction } from "@math-platform/graphing-core/canvas-utils";
import { MathText } from "@math-platform/activity-components/algebraic";
import { useState } from "react";
import { IM3_MASTERY_ADVANTAGE_ACTIVITY_ID } from "../../../lib/practice/learning-evidence-pilot";

export interface ActivityComponentProps extends SharedGraphingExplorerActivityProps {
  /** Stable activity identity supplied by the server-owned queue. */
  stableActivityId?: string;
  masteryNodeId?: string;
  srsEligible?: boolean;
  answerSchema?: Record<string, string>;
}

// These explorations use the same expression for the readout and the curve.
// A slider position is a sample, not a graded response.
function LessonExplore({
  equation,
  linearEquation,
  domain,
  range,
}: Pick<ActivityComponentProps, "linearEquation" | "domain" | "range"> & { equation: string }) {
  const rule = equation.replace(/^\s*(?:y|f\(x\))\s*=\s*/, "").replaceAll(" ", "");
  const sequence = rule === "a*r^(x-1)";
  const trig = rule === "sin(x)" || rule === "tan(x)";
  const sum = rule === "f(x)+g(x)";
  const rectangle = rule === "kx";
  const exponential = rule === "b^x" || rule === "a*b^x";
  const logarithm = rule === "log_b(x)";
  const [sample, setSample] = useState(trig ? 30 : 1);
  const [parameter, setParameter] = useState(trig ? 1 : 2);
  const [scale, setScale] = useState(trig ? 1 : 2);
  const [shift, setShift] = useState(0);
  const [compare, setCompare] = useState(false);
  const [reciprocal, setReciprocal] = useState(rule === "a*b^x");
  const base = reciprocal ? 1 / parameter : parameter;
  const x = trig ? (sample * Math.PI) / 180 : sample;
  const xBounds: [number, number] =
    domain ??
    (sequence ? [0, 7] : trig ? [-2 * Math.PI, 2 * Math.PI] : rectangle ? [0, 6] : [-6, 6]);
  const terms = (n: number) => scale * parameter ** (n - 1);
  const extent = sequence
    ? Math.max(4, Math.ceil(Math.abs(terms(6)) * 1.1), scale + 1)
    : trig && rule === "sin(x)"
      ? Math.max(2, Math.abs(scale) + Math.abs(shift) + 1)
      : 10;
  const yBounds: [number, number] = range ?? [-extent, extent];
  const op = (n: number) => (n < 0 ? " - " + Math.abs(n) : n > 0 ? " + " + n : "");
  const rules = [equation];
  const labels = [equation];
  if (sum) {
    rules.splice(0, 1, "x", parameter + "*x", 1 + parameter + "*x");
    labels.splice(
      0,
      1,
      "f(x) = x",
      "g(x) = " + parameter + "x",
      "f(x) + g(x) = " + (1 + parameter) + "x",
    );
  } else if (linearEquation) {
    const line = linearEquation === "y = x + 2" ? "y = x" + op(parameter) : linearEquation;
    rules.push(line);
    labels.push(line);
  } else if (trig) {
    const functions = rule === "tan(x)" ? ["tan"] : compare ? ["sin", "cos"] : ["sin"];
    functions.forEach((fn, i) => {
      rules[i] = scale + "*" + fn + "(" + parameter + "*x)" + op(shift);
      labels[i] = "y = " + scale + " " + fn + "(" + parameter + "x)" + op(shift);
    });
  } else if (logarithm) {
    rules[0] = "ln(x)/ln(" + base + ")" + op(shift);
    labels[0] = "y = log base " + (reciprocal ? "1/" + parameter : base) + " of (x)" + op(shift);
  } else if (exponential) {
    const initial = rule === "a*b^x" ? scale : 1;
    rules[0] = initial + "*(" + base + ")^x" + op(shift);
    labels[0] =
      "y = " + initial + " × (" + (reciprocal ? "1/" + parameter : base) + ")^x" + op(shift);
  } else if (sequence) {
    labels[0] = "y = " + scale + " × (" + parameter + ")^(x − 1)";
  } else if (rectangle) {
    rules[0] = parameter + "*x";
    labels[0] = "Area = " + parameter + " × x";
  } else if (rule === "e^{0.1x}") {
    rules[0] = "e^(0.1*x)";
    labels[0] = "y = e^(0.1x)";
  } else if (rule === "x^3" && compare) {
    rules.push("cbrt(x)");
    labels.push("y = ∛x");
  }
  const values = rules.map((r) =>
    sequence
      ? terms(x)
      : rule === "tan(x)" && Math.abs(Math.cos(parameter * x)) < 1e-10
        ? NaN
        : evaluateFunction(r, x),
  );
  const points = sequence
    ? Array.from({ length: 6 }, (_, i) => ({ x: i + 1, y: terms(i + 1) }))
    : values.map((y) => ({ x, y }));
  const slider = (
    label: string,
    value: number,
    change: (v: number) => void,
    min: number,
    max: number,
    step = 1,
  ) => (
    <label className="block text-sm font-medium">
      {label} = {value}
      <input
        type="range"
        className="block w-full"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => change(Number(e.target.value))}
      />
    </label>
  );
  return (
    <section aria-label="Explore the graph" className="space-y-4">
      <h3 className="font-semibold">Parameter Controls</h3>
      {sequence
        ? slider("Term number", sample, setSample, 1, 6)
        : trig
          ? slider("Angle (degrees)", sample, setSample, -360, 360, 15)
          : slider("Input x", sample, setSample, xBounds[0], xBounds[1], 0.25)}
      {linearEquation === "y = x + 2" &&
        slider("Line intercept", parameter, setParameter, -4, 4, 0.25)}
      {sum && slider("Slope of g", parameter, setParameter, -3, 3, 0.5)}
      {rectangle && slider("Width k", parameter, setParameter, 1, 5)}
      {sequence && slider("Common ratio r", parameter, setParameter, -2, 2, 0.5)}
      {(sequence || rule === "a*b^x") && slider("Initial value a", scale, setScale, 1, 4)}
      {trig && (
        <>
          {slider("Multiplier a", scale, setScale, -4, 4)}
          {slider("Frequency factor b", parameter, setParameter, 1, 4)}
          <p>
            The horizontal axis uses radians. The selected angle is {Number(x.toFixed(4))} radians.
          </p>
        </>
      )}
      {(logarithm || exponential) && (
        <>
          {slider("Base b", parameter, setParameter, 2, 5)}
          <label className="block">
            <input
              type="checkbox"
              checked={reciprocal}
              onChange={(e) => setReciprocal(e.target.checked)}
            />{" "}
            Use the reciprocal of b as the base
          </label>
        </>
      )}
      {(trig || logarithm || exponential) && slider("Vertical shift", shift, setShift, -3, 3)}
      {(rule === "x^3" || rule === "sin(x)") && (
        <label className="block">
          <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} />{" "}
          {rule === "x^3" ? "Show the cube root" : "Show cosine"}
        </label>
      )}
      <div role="status" aria-label="Graph values" className="space-y-1">
        {labels.map((label, i) => (
          <p key={label} className="break-words">
            {labels.length > 1 && ["Blue curve · ", "Dashed curve · ", "Green curve · "][i]}
            <MathText text={label} /> ·{" "}
            {Number.isFinite(values[i]) ? "y = " + Number(values[i].toFixed(4)) : "undefined"}
          </p>
        ))}
      </div>
      <GraphingCanvas
        readonly
        domain={xBounds}
        range={yBounds}
        functions={
          sequence
            ? []
            : rules.map((expression, i) => ({
                expression,
                color: ["#1d4ed8", "#b45309", "#047857"][i],
                dashed: i === 1,
              }))
        }
        points={points.filter(
          (p) => Number.isFinite(p.y) && p.y >= yBounds[0] && p.y <= yBounds[1],
        )}
      />
    </section>
  );
}

/**
 * Bind the exact IM3 pilot identity to the shared table-and-graph response.
 */
export function GraphingExplorerActivity({
  activityId,
  mode,
  onSubmit,
  onComplete,
  equation,
  originalEquation,
  variant,
  domain,
  range,
  points,
  comparisonEquation,
  comparisonQuestion,
  comparisonAnswer,
  linearEquation,
  responseVariant,
  vertex,
  yIntercept,
  sum,
  product,
  stableActivityId,
}: ActivityComponentProps) {
  if (mode === "explore" && equation && (equation !== "y = x^2" || linearEquation)) {
    return (
      <LessonExplore
        key={activityId}
        equation={equation}
        linearEquation={linearEquation}
        domain={domain}
        range={range}
      />
    );
  }
  return (
    <SharedGraphingExplorerActivity
      activityId={activityId}
      mode={mode}
      onSubmit={onSubmit}
      onComplete={onComplete}
      equation={equation}
      originalEquation={originalEquation}
      variant={variant}
      domain={domain}
      range={range}
      points={points}
      comparisonEquation={comparisonEquation}
      comparisonQuestion={comparisonQuestion}
      comparisonAnswer={comparisonAnswer}
      linearEquation={linearEquation}
      responseVariant={
        responseVariant ??
        (stableActivityId === IM3_MASTERY_ADVANTAGE_ACTIVITY_ID ? "table_graph" : undefined)
      }
      vertex={vertex}
      yIntercept={yIntercept}
      sum={sum}
      product={product}
    />
  );
}
