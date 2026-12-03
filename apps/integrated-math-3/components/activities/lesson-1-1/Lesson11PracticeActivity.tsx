"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, type FormEvent } from "react";
import {
  GraphingCanvas,
  type FunctionPlot,
  type Point,
} from "@math-platform/activity-components/graphing";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import {
  buildPracticeSubmissionEnvelope,
  type PracticeSubmissionEnvelope,
} from "@math-platform/practice-core/contract";
import {
  lesson11NumericInput,
  lesson11TableInputs,
  lessonZeroEstimate,
  practicePolynomial,
  type Lesson11PublicProps,
} from "@/lib/activities/lesson-1-1-practice";
import {
  getLessonPracticeReceipt,
  type LessonActivitySubmitResult,
  type LessonPracticeReceipt,
} from "@/lib/activities/submission";

type Props = Lesson11PublicProps & {
  activityId: string;
  mode: "teaching" | "guided" | "practice";
  onSubmit?: (payload: unknown) => LessonActivitySubmitResult | Promise<LessonActivitySubmitResult>;
  onSubmissionRestored?: () => void;
  onComplete?: () => void;
};

const pointLabel = (point: Point) => `(${point.x}, ${point.y})`;
const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-foreground";

function throughPoints(points: Point[]): FunctionPlot[] {
  if (points.length < 3 || new Set(points.map(({ x }) => x)).size !== points.length) return [];
  const three = points.slice(0, 3);
  const terms = three.map((point, index) => {
    const others = three.filter((_, i) => i !== index);
    const coefficient = point.y / others.reduce((n, other) => n * (point.x - other.x), 1);
    return { coefficient, others };
  });
  const consistent = points.every(
    ({ x, y }) =>
      Math.abs(
        terms.reduce(
          (sum, { coefficient, others }) =>
            sum + coefficient * others.reduce((n, other) => n * (x - other.x), 1),
          0,
        ) - y,
      ) < 0.001,
  );
  if (!consistent || Math.abs(terms.reduce((sum, { coefficient }) => sum + coefficient, 0)) < 1e-8)
    return [];
  return [
    {
      color: "#12665a",
      expression: terms
        .map(
          ({ coefficient, others }) =>
            `(${coefficient})*${others.map(({ x }) => `(x-(${x}))`).join("*")}`,
        )
        .join("+"),
    },
  ];
}

export function Lesson11PracticeActivity({
  activityId,
  mode,
  prompt,
  fields = [],
  graph,
  quadraticTable,
  plot,
  pointCount,
  verification,
  table,
  zeroTool,
  onSubmit,
  onComplete,
  onSubmissionRestored,
}: Props) {
  const id = useId();
  const [draftAnswers, setAnswers] = useState<Record<string, string>>({});
  const [draftOffsets, setOffsets] = useState<[string, string]>(["", ""]);
  const [draftInputs, setStudentInputs] = useState<Record<number, string>>({});
  const [draftOutputs, setOutputs] = useState<Record<number, string>>({});
  const [draftPoints, setPoints] = useState<Point[]>([]);
  const [startedVerification, setShowVerification] = useState(false);
  const [sending, setSending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);
  const [draftZeroResult, setZeroResult] = useState<number | null>();
  const pending = useRef<PracticeSubmissionEnvelope | null>(null);
  const teaching = mode === "teaching";
  const [receipt, setReceipt] = useState<LessonPracticeReceipt>();
  const restoreSubmission = Boolean(onSubmissionRestored) && !teaching;
  const [readStatus, setReadStatus] = useState<"loading" | "ready" | "error">(
    restoreSubmission ? "loading" : "ready",
  );
  const [readAttempt, setReadAttempt] = useState(0);
  const restore = useEffectEvent((result: LessonPracticeReceipt) => {
    setReceipt(result);
    setSaved(true);
    onSubmissionRestored?.();
  });

  useEffect(() => {
    if (!restoreSubmission) return;
    let cancelled = false;
    void getLessonPracticeReceipt(activityId).then(
      (result) => {
        if (cancelled) return;
        if (result) restore(result);
        setReadStatus("ready");
      },
      () => {
        if (!cancelled) setReadStatus("error");
      },
    );
    return () => {
      cancelled = true;
    };
  }, [activityId, readAttempt, restoreSubmission]);

  const answers = receipt
    ? Object.fromEntries(
        Object.entries(receipt.answers).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string",
        ),
      )
    : draftAnswers;
  const savedOffsets = receipt?.answers.offsets;
  const offsets: [string, string] = Array.isArray(savedOffsets)
    ? [String(savedOffsets[0] ?? ""), String(savedOffsets[1] ?? "")]
    : draftOffsets;
  const savedInputs = receipt?.answers.inputs;
  const studentInputs = Array.isArray(savedInputs) ? savedInputs.map(String) : draftInputs;
  const savedPoints = receipt?.answers.plot;
  const points = Array.isArray(savedPoints)
    ? savedPoints.filter(
        (point): point is Point =>
          point && typeof point.x === "number" && typeof point.y === "number",
      )
    : draftPoints;
  const showVerification = startedVerification || Boolean(receipt);
  const canEdit = !teaching && !sending && !saved && !failed && readStatus === "ready";
  const interactive = Boolean(plot && canEdit);
  const inputs = quadraticTable ? lesson11TableInputs(answers.axis, offsets) : [];
  const savedOutputs = receipt?.answers.table;
  const outputs = Array.isArray(savedOutputs)
    ? Object.fromEntries(inputs.map((x, index) => [x, String(savedOutputs[index] ?? "")]))
    : draftOutputs;
  const independentTable = mode === "practice" && Boolean(quadraticTable);
  const plotCount = pointCount ?? (quadraticTable ? 5 : 3);
  const height = zeroTool ? practicePolynomial(answers.height) : undefined;
  const leftBound = lesson11NumericInput(answers["left-bound"]);
  const rightBound = lesson11NumericInput(answers["right-bound"]);
  const zeroResult =
    receipt && height ? lessonZeroEstimate(height, leftBound, rightBound) : draftZeroResult;
  const correctParts = new Map(receipt?.parts.map(({ partId, isCorrect }) => [partId, isCorrect]));
  const mark = (partId: string) => {
    const correct = correctParts.get(partId);
    if (correct === undefined) return null;
    return <span id={`${id}-grade-${partId}`}>{correct ? "Correct" : "Incorrect"}</span>;
  };
  const complete =
    fields.every(({ id: field }) => answers[field]?.trim()) &&
    (!quadraticTable ||
      (inputs.length === 5 &&
        inputs.every((x) => outputs[x]?.trim()) &&
        (!independentTable || inputs.every((_, index) => studentInputs[index]?.trim())))) &&
    (!plot || points.length === plotCount) &&
    (!zeroTool || typeof zeroResult === "number") &&
    (!verification || showVerification);
  const visibleFields = verification && !showVerification ? fields.slice(0, 1) : fields;
  const update = (field: string, value: string) => {
    if (zeroTool && ["height", "left-bound", "right-bound"].includes(field)) {
      setZeroResult(undefined);
    }
    setAnswers((current) => ({ ...current, [field]: value }));
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || saved || readStatus !== "ready" || !complete || !onSubmit) return;
    pending.current ??= buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...answers,
        ...(quadraticTable ? { offsets, table: inputs.map((x) => outputs[x]) } : {}),
        ...(independentTable ? { inputs: inputs.map((_, index) => studentInputs[index]) } : {}),
        ...(plot ? { plot: points.map(({ x, y }) => ({ x, y })) } : {}),
      },
    });
    setSending(true);
    setFailed(false);
    try {
      const result = await onSubmit(pending.current);
      if (result) setReceipt(result);
      setSaved(true);
      onComplete?.();
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  const chart = graph && (
    <figure className="space-y-2">
      {graph.instruction && <figcaption>{graph.instruction}</figcaption>}
      {plot && !saved && (
        <p className="text-sm">
          Select a location on the graph to plot a point. Use arrow keys and Enter to plot with a
          keyboard.
        </p>
      )}
      {plot && mark("plot")}
      <GraphingCanvas
        domain={graph.domain}
        range={graph.range}
        functions={[
          ...(graph.functions ?? []).map(({ expression, color }) => ({
            expression,
            color: color ?? "#a44216",
          })),
          ...throughPoints(points),
          ...(height
            ? [
                {
                  expression: `(${height[2]})*x^2+(${height[1]})*x+(${height[0]})`,
                  color: "#12665a",
                },
              ]
            : []),
        ]}
        points={[
          ...(graph.points ?? []).map(({ x, y, label }) => ({
            x,
            y,
            label: label ? pointLabel({ x, y }) : undefined,
          })),
          ...points.map((point) => ({ ...point, label: pointLabel(point) })),
          ...(typeof zeroResult === "number" ? [{ x: zeroResult, y: 0 }] : []),
        ]}
        readonly={!interactive}
        snapToGrid={interactive}
        onPointAdd={(point) =>
          setPoints((current) =>
            current.length >= plotCount ||
            current.some(({ x, y }) => x === point.x && y === point.y)
              ? current
              : [...current, { x: point.x, y: point.y }],
          )
        }
        onPointRemove={(label) =>
          setPoints((current) => current.filter((point) => pointLabel(point) !== label))
        }
      />
      {plot && (
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <p>
            {points.length} of {plotCount} points plotted
          </p>
          <button
            type="button"
            className="underline"
            disabled={!interactive || !points.length}
            onClick={() => setPoints([])}
          >
            Clear plotted points
          </button>
        </div>
      )}
    </figure>
  );

  if (teaching) return chart;

  const fieldInputs = visibleFields.map((field) => (
    <div className="space-y-1" key={field.id}>
      <label className="block font-medium" htmlFor={`${id}-${field.id}`}>
        {field.label}
      </label>
      <input
        id={`${id}-${field.id}`}
        className={inputClass}
        aria-describedby={correctParts.has(field.id) ? `${id}-grade-${field.id}` : undefined}
        value={answers[field.id] ?? ""}
        maxLength={240}
        onChange={(event) => update(field.id, event.target.value)}
        readOnly={Boolean(verification && showVerification && field.id === fields[0]?.id)}
      />
      {mark(field.id)}
      {mode === "guided" && field.hint && (
        <details className="text-sm">
          <summary className="w-fit cursor-pointer">Hint for {field.label}</summary>
          <p>{field.hint}</p>
        </details>
      )}
    </div>
  ));
  const tableIds = new Set(table?.rows.map(({ fieldId }) => fieldId));
  const firstTableField = visibleFields.findIndex(({ id: fieldId }) => tableIds.has(fieldId));
  const primaryInputs = quadraticTable
    ? fieldInputs.slice(0, 2)
    : zeroTool
      ? fieldInputs.filter((_, index) =>
          ["height", "left-bound", "right-bound"].includes(visibleFields[index].id),
        )
      : table && firstTableField >= 0
        ? fieldInputs.slice(0, firstTableField)
        : fieldInputs;
  const finalInputs = zeroTool
    ? fieldInputs.filter(
        (_, index) => !["height", "left-bound", "right-bound"].includes(visibleFields[index].id),
      )
    : table && firstTableField >= 0
      ? fieldInputs.filter(
          (_, index) => index >= firstTableField && !tableIds.has(visibleFields[index].id),
        )
      : quadraticTable
        ? fieldInputs.slice(2)
        : [];

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        void submit(event);
      }}
    >
      {prompt && <LessonMarkdownRenderer content={prompt} />}
      {readStatus === "loading" && <p role="status">Loading saved responses…</p>}
      {readStatus === "error" && (
        <div role="alert">
          <p>We could not load your saved responses.</p>
          <button
            type="button"
            className="underline"
            onClick={() => {
              setReadStatus("loading");
              setReadAttempt((attempt) => attempt + 1);
            }}
          >
            Retry loading
          </button>
        </div>
      )}
      {verification && chart}
      <fieldset className="space-y-4" disabled={!canEdit}>
        <legend className="font-semibold">Your responses</legend>
        {verification && showVerification && <LessonMarkdownRenderer content={verification} />}
        {primaryInputs}
        {verification && !showVerification && (
          <button
            type="button"
            className="underline"
            disabled={!Number.isFinite(lesson11NumericInput(answers[fields[0]?.id]))}
            onClick={() => setShowVerification(true)}
          >
            Continue to exact calculation
          </button>
        )}
        {quadraticTable && (
          <fieldset className="space-y-3">
            <legend className="font-medium">Choose two different offsets from 1 to 3</legend>
            {mark("offsets")}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {offsets.map((offset, index) => (
                <label key={index}>
                  Offset {index + 1}
                  <input
                    className={inputClass}
                    type="number"
                    min={1}
                    max={3}
                    step={1}
                    value={offset}
                    onChange={(event) => {
                      const updated: [string, string] = [...offsets];
                      updated[index] = event.target.value;
                      setOffsets(updated);
                    }}
                  />
                </label>
              ))}
            </div>
            {inputs.length > 0 ? (
              <table className="w-full max-w-sm border-collapse text-left">
                <caption className="text-left font-medium">
                  {independentTable
                    ? "Enter your five inputs from least to greatest."
                    : "Table of values"}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Input x {mark("inputs")}</th>
                    <th scope="col">Output {mark("table")}</th>
                  </tr>
                </thead>
                <tbody>
                  {inputs.map((x, index) => (
                    <tr key={x} className="border-b">
                      <th scope="row">
                        {independentTable ? (
                          <input
                            className={inputClass}
                            aria-label={`Input x for row ${index + 1}`}
                            inputMode="decimal"
                            maxLength={40}
                            value={studentInputs[index] ?? ""}
                            onChange={(event) =>
                              setStudentInputs((all) => ({ ...all, [index]: event.target.value }))
                            }
                          />
                        ) : (
                          x
                        )}
                      </th>
                      <td>
                        <input
                          className={inputClass}
                          aria-label={
                            independentTable ? `Output for row ${index + 1}` : `Output at x = ${x}`
                          }
                          inputMode="decimal"
                          maxLength={40}
                          value={outputs[x] ?? ""}
                          onChange={(event) =>
                            setOutputs((all) => ({ ...all, [x]: event.target.value }))
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm">
                Enter the axis and two different offsets to set up your table.
              </p>
            )}
          </fieldset>
        )}
        {table && (
          <table className="w-full max-w-lg border-collapse text-left">
            <caption className="text-left font-medium">Table of values</caption>
            <thead>
              <tr>
                <th scope="col">Input</th>
                <th scope="col">Output</th>
              </tr>
            </thead>
            <tbody>
              {table.rows.map(({ input, fieldId }) => (
                <tr key={fieldId} className="border-b">
                  <th scope="row" className="pe-3">
                    {input}
                  </th>
                  <td className="py-2">
                    {fieldInputs[visibleFields.findIndex((field) => field.id === fieldId)]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!verification && chart}
        {zeroTool && (
          <div className="space-y-2">
            <button
              type="button"
              className="underline"
              disabled={!height || !Number.isFinite(leftBound) || !Number.isFinite(rightBound)}
              onClick={() =>
                setZeroResult(height ? lessonZeroEstimate(height, leftBound, rightBound) : null)
              }
            >
              Find zero in this interval
            </button>
            {zeroResult === null && (
              <p role="status">Use bounds on opposite sides of a crossing.</p>
            )}
            {typeof zeroResult === "number" && (
              <p role="status">The calculator estimates the zero at {zeroResult.toFixed(3)}.</p>
            )}
          </div>
        )}
        {finalInputs}
      </fieldset>
      <button
        className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-60"
        type="submit"
        disabled={!complete || sending || saved || readStatus !== "ready"}
      >
        {sending ? "Sending…" : failed ? "Retry submission" : "Submit responses"}
      </button>
      {failed && <p role="alert">We could not save your responses. Try again.</p>}
      {saved && (
        <p role="status">
          {receipt ? `Score ${receipt.score} of ${receipt.maxScore}` : "Responses submitted."}
        </p>
      )}
    </form>
  );
}
