"use client";

import React, { useState, useCallback, useRef } from "react";
import InlineMath from "@matejmazur/react-katex";
import "katex/dist/katex.min.css";
import { GraphingCanvas, Point, FunctionPlot } from "./GraphingCanvas";
import { InteractiveTableOfValues } from "./InteractiveTableOfValues";
import { HintPanel, HintData } from "./HintPanel";
import { practiceOption, practiceSecondary } from "../practice-controls";
import { MathText } from "../math-text";
import { InterceptIdentification, InterceptData } from "./InterceptIdentification";
import { toConvexActivityId } from "@math-platform/practice-core";
import type { PracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import {
  evaluateFunction,
  parseQuadratic,
  graphAnswerCorrect,
  graphAnswerFields,
  graphIntersections,
} from "@math-platform/graphing-core";

export interface GraphingExplorerProps {
  activityId: string;
  mode: "teaching" | "guided" | "practice" | "explore";
  onSubmit?: (payload: PracticeSubmissionEnvelope) => void | Promise<void | "retry">;
  variant?: "plot_from_equation" | "compare_functions" | "find_intercepts" | "graph_system";
  responseVariant?: "quadratic_features" | "table_graph" | "one_real_solution";
  equation: string;
  domain?: [number, number];
  range?: [number, number];
  points?: [number, number][];
  comparisonEquation?: string;
  comparisonQuestion?: string;
  comparisonAnswer?: "first" | "second";
  linearEquation?: string;
  exploreQuestion?: string;
  explorationPrompts?: string[];
  sliderDefaults?: { a: number; b: number; c: number };
}

const DEFAULT_DOMAIN: [number, number] = [-10, 10];
const DEFAULT_RANGE: [number, number] = [-10, 10];
const TABLE_INPUTS = [-2, -1, 0, 1, 2];

/**
 * Render an interactive graphing explorer with multiple activity variants.
 * @param {GraphingExplorerProps} props - The explorer configuration including equation, variant, and callbacks
 * @returns {React.JSX.Element} The graphing explorer component JSX
 */
export function GraphingExplorer({
  activityId,
  mode,
  onSubmit,
  variant = "plot_from_equation",
  responseVariant,
  equation,
  domain = DEFAULT_DOMAIN,
  range = DEFAULT_RANGE,
  points: initialPoints = [],
  comparisonEquation,
  comparisonQuestion,
  comparisonAnswer,
  linearEquation,
  exploreQuestion = "Move one slider at a time. How does each slider change the graph?",
  explorationPrompts,
  sliderDefaults,
}: GraphingExplorerProps) {
  const [placedPoints, setPlacedPoints] = useState<Point[]>([]);
  const [tableComplete, setTableComplete] = useState(false);
  const [tableValues, setTableValues] = useState<Array<{ x: number; y: number }>>([]);
  const [hints, setHints] = useState<HintData[]>([]);
  const [intercepts, setIntercepts] = useState<InterceptData[]>([]);
  const [interactionHistory, setInteractionHistory] = useState<
    Array<{ type: string; timestamp: number; data?: unknown }>
  >([]);
  const [showSolution, setShowSolution] = useState(false);
  const [deferredSubmitted, setDeferredSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const savingRef = useRef(false);
  const [comparisonAnswerSelected, setComparisonAnswerSelected] = useState<
    "first" | "second" | null
  >(null);
  const [noIntersections, setNoIntersections] = useState(false);
  const [waitingForRetry, setWaitingForRetry] = useState(false);
  const [sliderA, setSliderA] = useState(sliderDefaults?.a ?? 1);
  const [sliderB, setSliderB] = useState(sliderDefaults?.b ?? 0);
  const [sliderC, setSliderC] = useState(sliderDefaults?.c ?? 0);
  // Single polite live-region message for the whole GraphingExplorer surface.
  // GraphingCanvas announces via onAnnounce (point placement), and handleSubmit
  // sets the comparison/submit feedback. Colocating them in one region prevents
  // screen readers from missing announcements when multiple status regions
  // exist on the same surface.
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const isDeferredTableGraph =
    (mode === "practice" || mode === "guided") &&
    responseVariant === "table_graph" &&
    variant === "plot_from_equation";

  const addInteraction = useCallback((type: string, data?: unknown) => {
    setInteractionHistory((prev) => [...prev, { type, timestamp: Date.now(), data }]);
  }, []);

  const handlePointAdd = useCallback(
    (point: Point) => {
      setPlacedPoints((prev) => [
        ...prev,
        { ...point, label: `${point.x.toFixed(1)}, ${point.y.toFixed(1)}` },
      ]);
      addInteraction("point_placed", point);

      setNoIntersections(false);
    },
    [addInteraction],
  );

  const handlePointRemove = useCallback(
    (label: string) => {
      setPlacedPoints((prev) => prev.filter((p) => p.label !== label));
      addInteraction("point_removed", { label });
    },
    [addInteraction],
  );

  const handleTableComplete = useCallback(
    (points: Array<{ x: number; y: number }>) => {
      setTableValues(points);
      setTableComplete(points.length > 0);
      addInteraction("table_complete", { points });
    },
    [addInteraction],
  );

  const handleHintUsed = useCallback(
    (hint: HintData) => {
      setHints((prev) => [...prev, hint]);
      addInteraction("hint_used", { hintType: hint.type, data: hint.data });
    },
    [addInteraction],
  );

  const handleIntercepts = (values: InterceptData[]) => {
    setIntercepts(values);
    addInteraction("intercepts_changed", values);
  };

  const handleComparisonAnswerSelect = useCallback(
    (answer: "first" | "second") => {
      setComparisonAnswerSelected(answer);
      addInteraction("comparison_answer_selected", { answer });
    },
    [addInteraction],
  );

  const submittedPoints = placedPoints.map(({ x, y }) => ({ x, y }));
  const { partId, key } = graphAnswerFields(variant);
  const answer =
    variant === "compare_functions"
      ? comparisonAnswerSelected
      : variant === "find_intercepts"
        ? intercepts
        : variant === "graph_system" && noIntersections
          ? "none"
          : submittedPoints;
  const problem = { equation, variant, points: initialPoints, linearEquation, comparisonAnswer };
  const correct = showSolution && graphAnswerCorrect(problem, answer);
  const locked = isSaving || showSolution || waitingForRetry;
  const canPlot =
    !locked &&
    (isDeferredTableGraph
      ? tableComplete
      : mode === "practice" || tableComplete || variant === "graph_system");
  const handleSubmit = async () => {
    if (savingRef.current || locked) return;
    const isCorrect = !isDeferredTableGraph && graphAnswerCorrect(problem, answer);
    const table = tableValues.map(({ x, y }) => ({ x, y }));
    const envelope: PracticeSubmissionEnvelope = {
      contractVersion: "practice.v1",
      activityId: toConvexActivityId(activityId),
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      status: "submitted",
      attemptNumber: 1,
      submittedAt: new Date().toISOString(),
      answers: isDeferredTableGraph
        ? { table_values: table, placed_points: submittedPoints }
        : { [key]: answer },
      parts: isDeferredTableGraph
        ? [
            { partId: "table_values", rawAnswer: table, hintsUsed: 0 },
            { partId: "placed_points", rawAnswer: submittedPoints, hintsUsed: hints.length },
          ]
        : [{ partId, rawAnswer: answer, isCorrect, hintsUsed: hints.length }],
      artifact: {
        graphState: isDeferredTableGraph
          ? { equation, tableValues: table, placedPoints: submittedPoints }
          : {
              equation,
              comparisonEquation,
              linearEquation,
              domain,
              range,
              placedPoints,
              intercepts,
            },
      },
      interactionHistory,
    };
    savingRef.current = true;
    setIsSaving(true);
    setSaveError(false);
    setFeedbackMessage("Saving your submission.");
    setDeferredSubmitted(false);
    try {
      if (isDeferredTableGraph && !onSubmit) throw new Error("Missing submission handler");
      const result = onSubmit?.(envelope);
      if (result && (await result) === "retry") {
        setWaitingForRetry(true);
        setFeedbackMessage("");
        return;
      }
      if (isDeferredTableGraph) {
        setFeedbackMessage("Submission recorded for grading.");
        setDeferredSubmitted(true);
      } else {
        setShowSolution(true);
        setFeedbackMessage(isCorrect ? "Your answer is correct." : "Your answer is not correct.");
      }
    } catch {
      setFeedbackMessage("Your submission could not be saved. Try again.");
      setSaveError(true);
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const functions: FunctionPlot[] = [
    {
      expression: equation,
      color: "#3b82f6",
    },
    ...(variant === "compare_functions" && comparisonEquation
      ? [
          {
            expression: comparisonEquation,
            color: "#ef4444",
          },
        ]
      : []),
    ...(variant === "graph_system" && linearEquation
      ? [
          {
            expression: linearEquation,
            color: "#10b981",
          },
        ]
      : []),
  ];

  const solutionPoints =
    showSolution && (variant === "find_intercepts" || variant === "graph_system")
      ? graphIntersections(equation, variant === "graph_system" ? linearEquation : undefined)
      : undefined;
  const preSetPoints: Point[] = initialPoints.map(([x, y]) => ({
    x,
    y,
    label: `${x.toFixed(1)}, ${y.toFixed(1)}`,
    type: "vertex",
  }));

  const isTeaching = mode === "teaching";
  const isGuided = mode === "guided";
  const isPractice = mode === "practice";
  const isExplore = mode === "explore";

  // Keep fractional answers reachable when a task needs them.
  const snapToGrid = (() => {
    if (isGuided) return variant === "plot_from_equation";
    if (!isPractice || locked) return false;
    if (variant === "graph_system" && linearEquation) {
      const points = graphIntersections(equation, linearEquation);
      return (
        !!points?.length && points.every(({ x, y }) => Number.isInteger(x) && Number.isInteger(y))
      );
    }
    if (variant !== "plot_from_equation") return false;
    if (initialPoints.length)
      return initialPoints.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y));
    return TABLE_INPUTS.every((x) => {
      const y = evaluateFunction(equation, x);
      return (
        x >= domain[0] && x <= domain[1] && Number.isInteger(y) && y >= range[0] && y <= range[1]
      );
    });
  })();

  const workedExample = (() => {
    if (!isTeaching || variant !== "plot_from_equation") return null;
    const coefficients = parseQuadratic(equation);
    if (!coefficients || coefficients.a === 0) return null;

    let axisX = -coefficients.b / (2 * coefficients.a);
    if (Object.is(axisX, -0)) axisX = 0;
    const vertexY = evaluateFunction(equation, axisX);
    const xValues = Array.from({ length: 5 }, (_, index) => axisX + index - 2);
    const points: Point[] = xValues.map((x) => ({
      x,
      y: evaluateFunction(equation, x),
      label: `${x}, ${evaluateFunction(equation, x)}`,
      type: x === axisX ? "vertex" : undefined,
    }));

    return {
      coefficients,
      axisX,
      vertexY,
      xValues,
      points,
      preFilledValues: Object.fromEntries(points.map((point) => [point.x, point.y])),
    };
  })();

  const formatNumber = (value: number): string => {
    const rounded = Number(value.toFixed(4));
    return String(Object.is(rounded, -0) ? 0 : rounded);
  };

  const formatCoefficient = (coeff: number, variable: string, isFirst: boolean): string => {
    if (coeff === 0) return "";
    const sign = coeff > 0 ? (isFirst ? "" : " + ") : " - ";
    const absCoeff = Math.abs(coeff);
    const coeffStr = absCoeff === 1 && variable ? "" : absCoeff.toString();
    return `${sign}${coeffStr}${variable}`;
  };

  const exploreEquation = (() => {
    let result = "y = ";
    const aPart = formatCoefficient(sliderA, "x²", true);
    const bPart = formatCoefficient(sliderB, "x", !aPart);
    const cPart = formatCoefficient(sliderC, "", !aPart && !bPart);
    result += aPart + bPart + cPart;
    return result || "y = 0";
  })();

  const handleSliderReset = () => {
    setSliderA(sliderDefaults?.a ?? 1);
    setSliderB(sliderDefaults?.b ?? 0);
    setSliderC(sliderDefaults?.c ?? 0);
  };

  const exploreFunctions: FunctionPlot[] = [{ expression: exploreEquation, color: "#3b82f6" }];

  return (
    <div className="space-y-6">
      {isExplore ? (
        <>
          {exploreQuestion && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-lg font-medium text-blue-900">{exploreQuestion}</p>
            </div>
          )}

          <div className="bg-card text-foreground border border-border rounded-md p-4 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-foreground">Parameter Controls</h3>
              <button type="button" onClick={handleSliderReset} className={practiceSecondary}>
                Reset
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="w-24 font-medium text-foreground">
                  a: <span className="font-mono">{sliderA.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min="-5"
                  max="5"
                  step="0.1"
                  value={sliderA}
                  onChange={(e) => setSliderA(parseFloat(e.target.value))}
                  className="flex-1 min-w-0 h-11 accent-primary rounded-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  aria-label="Coefficient a"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="w-24 font-medium text-foreground">
                  b: <span className="font-mono">{sliderB.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min="-10"
                  max="10"
                  step="0.5"
                  value={sliderB}
                  onChange={(e) => setSliderB(parseFloat(e.target.value))}
                  className="flex-1 min-w-0 h-11 accent-primary rounded-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  aria-label="Coefficient b"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="w-24 font-medium text-foreground">
                  c: <span className="font-mono">{sliderC.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min="-10"
                  max="10"
                  step="0.5"
                  value={sliderC}
                  onChange={(e) => setSliderC(parseFloat(e.target.value))}
                  className="flex-1 min-w-0 h-11 accent-primary rounded-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  aria-label="Coefficient c"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-border">
              <p className="text-lg font-mono text-center text-foreground" aria-hidden="true">
                {exploreEquation}
              </p>
              <div
                data-testid="explore-equation-live"
                aria-live="polite"
                aria-atomic="true"
                className="sr-only"
              >
                Current equation: {exploreEquation}
              </div>
            </div>
          </div>

          {explorationPrompts && explorationPrompts.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-md p-4">
              <h4 className="font-medium text-amber-900 mb-2">Explore Further:</h4>
              <ul className="space-y-2">
                {explorationPrompts.map((prompt, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      id={`prompt-${index}`}
                      className="mt-1 w-4 h-4 text-amber-600 border-amber-300 rounded focus:ring-amber-500"
                    />
                    <label htmlFor={`prompt-${index}`} className="text-amber-800 cursor-pointer">
                      {prompt}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <GraphingCanvas
            domain={domain}
            range={range}
            functions={exploreFunctions}
            points={[]}
            readonly={true}
            onAnnounce={setFeedbackMessage}
          />
        </>
      ) : (
        <>
          <div>
            {workedExample && (
              <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-primary">
                Worked example
              </p>
            )}
            <h2 className="text-xl font-semibold text-foreground mb-2">
              {workedExample
                ? "Graph a Quadratic Function by Using a Table"
                : variant === "compare_functions"
                  ? "Compare the Functions"
                  : variant === "find_intercepts"
                    ? "Find the X-Intercepts"
                    : variant === "graph_system"
                      ? "Graph the System of Equations"
                      : "Graph the Function"}
            </h2>
            <div
              className="text-muted-foreground"
              data-testid={workedExample ? "worked-equation" : "graphing-equation"}
            >
              <InlineMath math={equation} />
              {variant === "compare_functions" && comparisonEquation && (
                <>
                  <br />
                  <InlineMath math={comparisonEquation} />
                </>
              )}
              {variant === "graph_system" && linearEquation && (
                <>
                  <br />
                  <InlineMath math={linearEquation} />
                </>
              )}
            </div>
          </div>

          {workedExample && (
            <section className="space-y-3 rounded-lg border border-border bg-card p-4 text-foreground">
              <h3 className="text-lg font-semibold">Step 1: Analyze the function</h3>
              <p>
                <InlineMath
                  math={`a = ${formatNumber(workedExample.coefficients.a)},\\quad b = ${formatNumber(workedExample.coefficients.b)},\\quad c = ${formatNumber(workedExample.coefficients.c)}`}
                />
              </p>
              <p>
                The y-intercept is{" "}
                <InlineMath math={`${formatNumber(workedExample.coefficients.c)}`} />.
              </p>
              <p data-testid="worked-axis">
                Axis of symmetry:{" "}
                <InlineMath math={`x = -\\frac{b}{2a} = ${formatNumber(workedExample.axisX)}`} />
              </p>
              <p>
                The vertex is{" "}
                <InlineMath
                  math={`(${formatNumber(workedExample.axisX)}, ${formatNumber(workedExample.vertexY)})`}
                />
                . The parabola opens {workedExample.coefficients.a > 0 ? "upward" : "downward"}, so
                the vertex is a {workedExample.coefficients.a > 0 ? "minimum" : "maximum"}.
              </p>
            </section>
          )}

          {variant === "graph_system" && (
            <p className="text-sm text-muted-foreground">Find the intersection points</p>
          )}

          {isDeferredTableGraph && (
            <p>Complete the table. Then plot the five points on the graph.</p>
          )}

          {(isDeferredTableGraph ||
            (isGuided && variant === "plot_from_equation" && !tableComplete)) && (
            <InteractiveTableOfValues
              xValues={TABLE_INPUTS}
              functionExpression={equation}
              onTableComplete={handleTableComplete}
              assessmentMode={isDeferredTableGraph ? "deferred" : undefined}
              readonly={isTeaching}
            />
          )}

          {workedExample && (
            <section aria-labelledby="worked-graph-step" className="space-y-3">
              <h3 id="worked-graph-step" className="text-lg font-semibold text-foreground">
                Step 2: Graph the function
              </h3>
              <InteractiveTableOfValues
                xValues={workedExample.xValues}
                functionExpression={equation}
                onTableComplete={() => undefined}
                preFilledValues={workedExample.preFilledValues}
                readonly
              />
            </section>
          )}

          {isGuided && tableComplete && (
            <div className="bg-green-50 border border-green-200 rounded-md p-3">
              <p className="text-green-800 text-sm">
                The table is complete. Plot your points on the graph.
              </p>
            </div>
          )}

          {isGuided && (
            <HintPanel
              functionExpression={equation}
              onHintUsed={handleHintUsed}
              readonly={locked}
            />
          )}

          {variant === "find_intercepts" && !isTeaching ? (
            <InterceptIdentification
              functionExpression={equation}
              domain={domain}
              range={range}
              onChange={handleIntercepts}
              readonly={locked}
              showSolution={showSolution}
              onAnnounce={setFeedbackMessage}
            />
          ) : (
            <>
              {!isTeaching && !isDeferredTableGraph && variant === "plot_from_equation" && (
                <p>
                  {initialPoints.length
                    ? "Plot the function at x = " + initialPoints.map(([x]) => x).join(", ") + "."
                    : "Plot at least three points with different x-values."}
                </p>
              )}
              {!isTeaching && variant === "graph_system" && (
                <button
                  type="button"
                  className="min-h-11 rounded border border-border px-3 aria-pressed:bg-secondary"
                  aria-pressed={noIntersections}
                  disabled={locked}
                  onClick={() => {
                    setPlacedPoints([]);
                    setNoIntersections(!noIntersections);
                  }}
                >
                  No real intersections
                </button>
              )}
              <GraphingCanvas
                domain={domain}
                range={range}
                functions={isTeaching || showSolution ? functions : []}
                points={
                  workedExample
                    ? [
                        ...workedExample.points,
                        ...preSetPoints.filter(
                          (point) =>
                            !workedExample.points.some(
                              (workedPoint) =>
                                workedPoint.x === point.x && workedPoint.y === point.y,
                            ),
                        ),
                      ]
                    : isTeaching
                      ? preSetPoints
                      : placedPoints
                }
                onPointAdd={canPlot ? handlePointAdd : undefined}
                onPointRemove={canPlot ? handlePointRemove : undefined}
                readonly={isTeaching || locked}
                snapToGrid={snapToGrid}
                onAnnounce={setFeedbackMessage}
              />
            </>
          )}

          {workedExample && (
            <section className="space-y-2 rounded-lg border border-border bg-card p-4 text-foreground">
              <h3 className="text-lg font-semibold">Step 3: Analyze the graph</h3>
              <p>The domain is all real numbers.</p>
              <p data-testid="worked-range">
                Range:{" "}
                <InlineMath
                  math={
                    workedExample.coefficients.a > 0
                      ? `\\{y \\mid y \\ge ${formatNumber(workedExample.vertexY)}\\}`
                      : `\\{y \\mid y \\le ${formatNumber(workedExample.vertexY)}\\}`
                  }
                />
              </p>
            </section>
          )}

          {variant === "compare_functions" && comparisonQuestion && (
            <div className="bg-card text-foreground border border-border rounded-md p-4">
              <p className="font-medium text-foreground mb-3">{comparisonQuestion}</p>
              {!isTeaching ? (
                <div className="space-y-2">
                  <label className={practiceOption}>
                    <input
                      type="radio"
                      name="comparison"
                      disabled={locked}
                      value="first"
                      checked={comparisonAnswerSelected === "first"}
                      onChange={(e) =>
                        handleComparisonAnswerSelect(e.target.value as "first" | "second")
                      }
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-foreground">
                      <MathText text={`First function: ${equation}`} />
                    </span>
                  </label>
                  <label className={practiceOption}>
                    <input
                      type="radio"
                      name="comparison"
                      disabled={locked}
                      value="second"
                      checked={comparisonAnswerSelected === "second"}
                      onChange={(e) =>
                        handleComparisonAnswerSelect(e.target.value as "first" | "second")
                      }
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-foreground">
                      <MathText text={`Second function: ${comparisonEquation ?? ""}`} />
                    </span>
                  </label>
                </div>
              ) : (
                <p className="text-sm text-foreground font-medium">
                  Correct answer: {comparisonAnswer === "first" ? "First" : "Second"} function
                </p>
              )}
            </div>
          )}

          {showSolution && (
            <section className="rounded-md border border-border bg-card p-4">
              <h3 className="font-semibold">{correct ? "Correct!" : "Incorrect"}</h3>
              <h4 className="mt-2 font-medium">Correct Solution</h4>
              {variant === "compare_functions" && comparisonAnswer && (
                <p>
                  The correct answer is: {comparisonAnswer === "first" ? "First" : "Second"}{" "}
                  function
                </p>
              )}
              {solutionPoints?.length === 0 && (
                <p>
                  {variant === "graph_system"
                    ? "There are no real intersections."
                    : "There are no real x-intercepts."}
                </p>
              )}
              {(solutionPoints ?? (variant === "plot_from_equation" ? preSetPoints : [])).map(
                ({ x, y }, index) => (
                  <div key={index}>
                    Point: ({formatNumber(x)}, {formatNumber(y)})
                  </div>
                ),
              )}
            </section>
          )}

          {!isTeaching &&
            (variant === "compare_functions"
              ? comparisonAnswerSelected
              : variant === "find_intercepts"
                ? intercepts.length > 0
                : variant === "graph_system" ||
                  (isDeferredTableGraph ? tableComplete : isPractice || tableComplete)) && (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={locked}
                className="min-h-11 px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              >
                Submit
              </button>
            )}
        </>
      )}
      {/* Always-present polite live region — colocates GraphingCanvas point-
          placement announcements (via onAnnounce) and submit/compare feedback
          so there is exactly ONE polite region per surface. */}
      <div role="status" aria-live="polite" className="sr-only">
        {feedbackMessage}
      </div>
      {saveError && <p role="alert">Your submission could not be saved. Try again.</p>}
      {isDeferredTableGraph && deferredSubmitted && (
        <p className="text-sm text-muted-foreground" data-testid="deferred-submission-recorded">
          Submission recorded for grading.
        </p>
      )}
    </div>
  );
}
