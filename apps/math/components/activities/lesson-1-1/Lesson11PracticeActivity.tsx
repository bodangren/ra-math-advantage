"use client";

import { outcomeText } from "@/lib/practice/outcome";
import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  GraphingCanvas,
  type FunctionPlot,
  type Point,
} from "@math-platform/activity-components/graphing";
import { evaluateFunction } from "@math-platform/graphing-core/canvas-utils";
import { MathText } from "@math-platform/activity-components/algebraic";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import {
  buildPracticeSubmissionEnvelope,
  type PracticeSubmissionEnvelope,
} from "@math-platform/practice-core/contract";
import {
  bisectGraphIntersection,
  bisectPolynomialIntersection,
  expandedPolynomialCoefficients,
  FREE_PLOT_LIMIT,
  degreeInput,
  divisionInput,
  lesson11NumericInput,
  lesson11TableInputs,
  lessonZeroEstimate,
  practicePolynomial,
  lessonKeyboardInput,
  lessonEquationInput,
  rationalAsymptoteInput,
  type Lesson11PublicProps,
} from "@/lib/activities/lesson-1-1-practice";
import {
  getLessonPracticeReceipt,
  LESSON_ANSWER_CHANGED,
  LESSON_PRACTICE_CHANGED,
  LESSON_SIGN_IN_REQUIRED,
  type LessonActivitySubmitResult,
  type LessonPracticeReceipt,
} from "@/lib/activities/submission";
import { FrequencyChart, NormalCurve, StandardNormalTable } from "./StatisticalDisplays";
import {
  areaBetweenNormalBounds,
  normalRegionFromInputs,
} from "@/lib/activities/statistical-display";
import { formatRadianTick, readPiMultiple } from "@/lib/activities/angle-expressions";
import {
  reconstructAsymptoticBranches,
  reconstructSinusoid,
} from "@/lib/activities/trigonometric-plot";
import { StandardPositionAngle } from "./StandardPositionAngle";
import { answerExample, needsExactHelp, needsPowerHelp } from "@/lib/activities/answer-example";
import { quadraticGradeAdvice } from "@/lib/activities/lesson-review";
import { FieldVerdict } from "./FieldVerdict";
import { AttemptComparison } from "./AttemptComparison";
import { StepProgress } from "./StepProgress";
import { StudentReview } from "./StudentReview";
import { PopulationStatisticsTool } from "./PopulationStatisticsTool";
import { PracticeSimulation } from "./PracticeSimulation";
import {
  PROBABILITY_SIMULATION_SEED,
  readPracticeSimulation,
  runPracticeSimulation,
} from "@/lib/activities/probability-simulation";
import { IntervalSolutionPlot } from "./IntervalSolutionPlot";
import { ModelFamilyRegressionControls } from "./ModelFamilyRegressionControls";
import {
  fitModelFamilyRegression,
  type ModelFamily,
} from "@/lib/activities/model-family-regression";
import {
  polynomialDegrees,
  PolynomialRegressionControls,
  type PolynomialDegree,
} from "./PolynomialRegressionControls";
import {
  fitPolynomialRegression,
  type PolynomialRegression,
} from "@/lib/activities/polynomial-regression";
import {
  parseClosedDomainRay,
  parseDomainRay,
  parseRestrictedInverseExpression,
  type DomainRay,
} from "@/lib/activities/restricted-inverse-graph";
import { parseRadicalFunction } from "@/lib/activities/radical-function";
import { parseExponentialFunction } from "@/lib/activities/exponential-function";
import { parseLogarithmicFunction } from "@/lib/activities/logarithmic-function";
import { parseRationalFunction, rationalLineExpression } from "@/lib/activities/rational-function";

type Props = Lesson11PublicProps & {
  onOpenCheck?: (index: number, href: string) => void;
  optionalCheck?: {
    number: number;
    title: string;
    imaginaryRoots?: { number: number; title: string };
  };
  anglePractice?: string;
  practiceOnly?: boolean;
  lessonUser?: string;
  activityId: string;
  mode: "teaching" | "guided" | "practice";
  onSubmit?: (payload: unknown) => LessonActivitySubmitResult | Promise<LessonActivitySubmitResult>;
  onSubmissionRestored?: () => void;
  onDraftStart?: () => () => void;
  onCorrectionChange?: (editing: boolean) => void;
  onComplete?: () => void;
  onOpenExample?: () => void;
};

const tableCell = (column: "inputs" | "table", index: number) =>
  index ? `${column}-${index + 1}` : column;
const pointLabel = (point: Point) => `(${point.x}, ${point.y})`;
const roundedPointLabel = ({ x, y }: Point) =>
  pointLabel({ x: Number(x.toFixed(3)), y: Number(y.toFixed(3)) });
const inputClass =
  "min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-foreground aria-invalid:border-2 aria-invalid:border-destructive";
const toolButton =
  "min-h-11 rounded-md border border-current bg-secondary px-3 py-2 text-secondary-foreground disabled:opacity-60";
const hintSummary = "flex min-h-11 w-fit cursor-pointer items-center underline";
const mathInputProps = {
  inputMode: "text",
  autoCapitalize: "none",
  autoCorrect: "off",
  spellCheck: false,
} as const;
const curveColors = ["#a44216", "#1d4ed8", "#12665a"];
const exponentialColors = ["#12665a", "#a44216"];
const inequalityChoices: Record<string, readonly string[]> = {
  "boundary-style": ["Solid", "Dashed"],
  "test-satisfies": ["True", "False"],
  "shade-side": ["Above", "Below"],
};
const intervalChoices: Record<string, readonly string[]> = {
  region: ["Between", "Outside"],
  endpoints: ["Open", "Closed"],
};

function throughPoints(points: Point[], degree = 2): FunctionPlot[] {
  const needed = degree + 1;
  if (points.length < needed || new Set(points.map(({ x }) => x)).size !== points.length) return [];
  const samples = points.slice(0, needed);
  const terms = samples.map((point, index) => {
    const others = samples.filter((_, i) => i !== index);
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

function polynomialPlotExpression(coefficients: number[]): string {
  const terms = coefficients.flatMap((coefficient, power) =>
    coefficient === 0
      ? []
      : [`(${coefficient})${power === 0 ? "" : `*x${power === 1 ? "" : `^${power}`}`}`],
  );
  return terms.length ? terms.join("+") : "0";
}

function domainEndpoint(ray: DomainRay, expression: string): Point | null {
  const y = evaluateFunction(expression, ray.endpoint);
  if (!Number.isFinite(y)) return null;
  return { x: ray.endpoint, y, type: ray.closed ? "closedEndpoint" : "openEndpoint" };
}

function signInMessage(action: string) {
  return (
    <>
      Keep this tab open.{" "}
      <a className="underline" href="/auth/login" target="_blank" rel="noreferrer">
        Sign in with the same account
      </a>{" "}
      in a new tab. Then return here and select {action}.
    </>
  );
}

export function Lesson11PracticeActivity({
  optionalCheck: defaultCheck,
  anglePractice,
  practiceOnly,
  lessonUser,
  onOpenCheck,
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
  regression,
  familyRegression,
  probabilitySimulation,
  populationStatistics,
  chartBuilder,
  angleDrawing,
  displayAngle,
  referenceChart,
  standardNormalTable,
  normalCdf,
  normalRegion,
  onSubmit,
  onComplete,
  onSubmissionRestored,
  onDraftStart,
  onCorrectionChange,
  onOpenExample,
}: Props) {
  const id = useId();
  const [draftAnswers, setAnswers] = useState<Record<string, string>>({});
  const [draftOffsets, setOffsets] = useState<[string, string]>(["", ""]);
  const [draftInputs, setStudentInputs] = useState<Record<number, string>>({});
  const [draftOutputs, setOutputs] = useState<Record<number, string>>({});
  const [draftPoints, setPoints] = useState<Point[]>([]);
  const [draftEndpoint, setDraftEndpoint] = useState("");
  const [intersectionBounds, setIntersectionBounds] = useState<[string, string]>(["", ""]);
  const [intersectionMessage, setIntersectionMessage] = useState("");
  const [coordinate, setCoordinate] = useState({ x: "", y: "" });
  const [draftFits, setFits] = useState<Partial<Record<PolynomialDegree, PolynomialRegression>>>(
    {},
  );
  const [ranModelFamilies, setRanModelFamilies] = useState<ModelFamily[]>([]);
  const [evaluatedModel, setEvaluatedModel] = useState(false);
  const [fitDegree, setFitDegree] = useState<PolynomialDegree>();
  const [showEstimate, setShowEstimate] = useState(false);
  const [startedVerification, setShowVerification] = useState(false);
  const [sending, setSending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const [failure, setFailure] = useState<"changed" | "stale" | "retry" | "sign-in">();
  const submissionBlocked = failure === "changed" || failure === "stale";
  const [draftZeroResult, setZeroResult] = useState<number | null>();
  const [draftSimulationSeed, setSimulationSeed] = useState<number>();
  const [calculatedNormal, setCalculatedNormal] = useState(false);
  const [calculatedLists, setCalculatedLists] = useState<Record<string, boolean>>({});
  const form = useRef<HTMLFormElement>(null);
  const focusScore = useRef(false);
  const scorePanel = useRef<HTMLParagraphElement>(null);
  const [sharing, setSharing] = useState(false);
  const [checking, setChecking] = useState(false);
  const savingStep = useRef(false);
  const [correction, setCorrection] = useState<LessonPracticeReceipt>();
  const pending = useRef<PracticeSubmissionEnvelope | null>(null);
  const teaching = mode === "teaching";
  const [receipt, setReceipt] = useState<LessonPracticeReceipt>();
  const restoreSubmission = Boolean(onSubmissionRestored) && !teaching;
  const [readStatus, setReadStatus] = useState<"loading" | "ready" | "error" | "sign-in">(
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
    void getLessonPracticeReceipt(activityId, lessonUser).then(
      (result) => {
        if (cancelled) return;
        if (result) restore(result);
        setReadStatus("ready");
      },
      (error) => {
        if (!cancelled)
          setReadStatus(
            error instanceof Error && error.message === LESSON_SIGN_IN_REQUIRED
              ? "sign-in"
              : "error",
          );
      },
    );
    return () => {
      cancelled = true;
    };
  }, [activityId, lessonUser, readAttempt, restoreSubmission]);

  useEffect(() => {
    // Restoring the lesson must keep focus. A submission or a discard returns to the score.
    if (saved && focusScore.current) {
      scorePanel.current?.focus();
      focusScore.current = false;
    }
  }, [saved]);

  useEffect(() => {
    if (!correction || !form.current) return;
    const missed = correction.parts.find((part) => !part.isCorrect);
    const input = document.getElementById(id + "-" + missed?.partId);
    const first = form.current.querySelector<HTMLElement>(
      "input:enabled, select:enabled, textarea:enabled, button:enabled",
    );
    (input ?? first)?.focus();
  }, [correction, id]);

  const answers = receipt
    ? Object.fromEntries(
        Object.entries(receipt.answers).flatMap(([id, value]) =>
          typeof value === "string" || Number.isFinite(value) ? [[id, String(value)] as const] : [],
        ),
      )
    : draftAnswers;
  const savedSimulationSeed = receipt?.answers[PROBABILITY_SIMULATION_SEED];
  const simulationSeed =
    typeof savedSimulationSeed === "number" ? savedSimulationSeed : draftSimulationSeed;
  const simulationModel = probabilitySimulation
    ? readPracticeSimulation(probabilitySimulation, (field) => lesson11NumericInput(answers[field]))
    : undefined;
  const simulationResult =
    simulationModel && simulationSeed !== undefined
      ? runPracticeSimulation(simulationModel, simulationSeed)
      : undefined;
  const selectedNormalRegion =
    normalCdf &&
    normalRegionFromInputs(
      lesson11NumericInput(answers[normalCdf.lowerFieldId]),
      normalCdf.upperFieldId ? lesson11NumericInput(answers[normalCdf.upperFieldId]) : NaN,
      answers[normalCdf.regionFieldId],
      normalCdf.mean,
      normalCdf.standardDeviation,
    );
  const readyNormal = Boolean(selectedNormalRegion && (calculatedNormal || receipt));
  const fixedStatisticsDiagram = referenceChart && (
    <FrequencyChart
      axes={referenceChart}
      heights={referenceChart.heights}
      label="Source distribution"
    />
  );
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
  const canEdit = !teaching && !sending && !saved && !failure && readStatus === "ready";
  const hasFirstAnswer =
    canEdit &&
    !correction &&
    (draftPoints.length > 0 ||
      draftSimulationSeed !== undefined ||
      [
        ...Object.values(draftAnswers),
        ...draftOffsets,
        ...Object.values(draftInputs),
        ...Object.values(draftOutputs),
        ...intersectionBounds,
        draftEndpoint,
        coordinate.x,
        coordinate.y,
      ].some((value) => value.trim()));
  useLayoutEffect(() => {
    if (hasFirstAnswer) return onDraftStart?.();
  }, [hasFirstAnswer, onDraftStart]);
  const rayPoint = graph?.rayFromOrigin ? (points[0] ?? graph.points?.[0]) : undefined;
  const terminalRay = rayPoint
    ? [
        {
          points: [
            { x: 0, y: 0 },
            { x: rayPoint.x * 1.15, y: rayPoint.y * 1.15 },
          ],
          color: "#12665a",
          label: "Terminal ray",
        },
      ]
    : [];
  const interactive = Boolean(plot && canEdit);
  const inputs = quadraticTable ? lesson11TableInputs(answers.axis, offsets) : [];
  // Independent rows use the student's x values. Only guided rows follow a computed x.
  const independentTable = mode === "practice" && Boolean(quadraticTable);
  const rowKeys = independentTable ? inputs.map((_, index) => index) : inputs;
  const savedOutputs = receipt?.answers.table;
  const outputs = Array.isArray(savedOutputs)
    ? Object.fromEntries(rowKeys.map((key, index) => [key, String(savedOutputs[index] ?? "")]))
    : draftOutputs;
  const freePlot = graph?.freePlot === true;
  const polygonSizes = graph?.polygonSizes;
  const polygonMode = Boolean(polygonSizes);
  const polygonPointCount = polygonSizes?.reduce((sum, size) => sum + size, 0);
  const plotCount =
    polygonPointCount ?? (freePlot ? FREE_PLOT_LIMIT : (pointCount ?? (quadraticTable ? 5 : 3)));
  const polygonVertices = teaching ? (graph?.points ?? []).map(({ x, y }) => ({ x, y })) : points;
  const polygonPolylines = polygonSizes
    ? polygonSizes.map((size, index) => {
        const start = polygonSizes.slice(0, index).reduce((sum, value) => sum + value, 0);
        const groupPoints = polygonVertices.slice(start, start + size);
        return {
          points: groupPoints,
          closed: groupPoints.length === size,
          label: index === 0 ? "Original polygon" : "Inverse polygon",
          color: index === 0 ? "#12665a" : "#a44216",
        };
      })
    : [];
  const activePolygonGroup = polygonSizes
    ? points.length < polygonSizes[0]
      ? 0
      : points.length < plotCount
        ? 1
        : -1
    : -1;
  const activePolygonSize =
    activePolygonGroup === 0
      ? polygonSizes?.[0]
      : activePolygonGroup === 1
        ? polygonSizes?.[1]
        : undefined;
  const activePolygonVertex =
    activePolygonGroup === 0
      ? points.length + 1
      : activePolygonGroup === 1 && polygonSizes
        ? points.length - polygonSizes[0] + 1
        : undefined;
  const interval = graph?.interval;
  const findIntersections = graph?.findIntersections === true;
  const restrictedFunctions = graph?.restrictedFunctions ?? [];
  const radicalFunctions = graph?.radicalFunctions ?? [];
  const exponentialFunctions = graph?.exponentialFunctions ?? [];
  const logarithmicFunctions = graph?.logarithmicFunctions ?? [];
  const rationalFunctions = graph?.rationalFunctions ?? [];
  const rationalAsymptotes = (graph?.rationalAsymptotes ?? []).map((line) => ({
    ...line,
    input: lessonEquationInput(
      answers[line.fieldId],
      line.axis ?? (line.orientation === "vertical" ? "x" : "y"),
    ),
  }));
  const rationalHoles = graph?.rationalHoles ?? [];
  const rationalGraph =
    rationalFunctions.length > 0 || rationalAsymptotes.length > 0 || rationalHoles.length > 0;
  const numberLineOnly = interval && !graph?.functions?.length;
  const plotInequality = graph?.plotInequality === true;
  const boundary = answers["boundary-style"];
  const shade = answers["shade-side"];
  const testX = lesson11NumericInput(divisionInput(answers["test-x"]));
  const testY = rationalAsymptoteInput(divisionInput(answers["test-y"]), "horizontal");
  const plotInputs =
    graph?.fitDegree === 1 && points.length >= 2
      ? [...points]
          .sort((a, b) => a.x - b.x)
          .filter((_, index) => index === 0 || index === points.length - 1)
      : points;
  const fitted =
    polygonMode ||
    freePlot ||
    graph?.discretePoints ||
    graph?.sinusoidMidlineFieldId ||
    graph?.trigBranches ||
    regression ||
    findIntersections ||
    restrictedFunctions.length ||
    radicalFunctions.length ||
    exponentialFunctions.length ||
    logarithmicFunctions.length ||
    rationalGraph ||
    (graph?.functionFields?.length && !graph.fitDegree)
      ? []
      : throughPoints(plotInputs, graph?.fitDegree);
  const fits: Partial<Record<PolynomialDegree, PolynomialRegression>> =
    regression && saved
      ? Object.fromEntries(
          polynomialDegrees.flatMap((degree) => {
            const fit = fitPolynomialRegression(regression.points, degree);
            return fit ? [[degree, fit] as const] : [];
          }),
        )
      : draftFits;
  const selectedDegree = saved
    ? (polynomialDegrees.find((degree) => degree === lesson11NumericInput(answers.degree)) ??
      fitDegree)
    : fitDegree;
  const selectedFit = selectedDegree ? fits[selectedDegree] : undefined;
  const modelFamily =
    familyRegression?.families.length === 1
      ? saved || ranModelFamilies.length > 0
        ? familyRegression.families[0]
        : undefined
      : familyRegression?.families.find((family) => family === answers["model-family"]);
  const repeatPoint = familyRegression?.repeatPoint;
  const regressionRows =
    repeatPoint && points.some(({ x, y }) => x === repeatPoint.x && y === repeatPoint.y)
      ? [...points, repeatPoint]
      : points;
  const modelFits = Object.fromEntries(
    (saved ? (familyRegression?.families ?? []) : ranModelFamilies).map((family) => [
      family,
      fitModelFamilyRegression(regressionRows, family),
    ]),
  );
  const modelFit = modelFamily ? modelFits[modelFamily] : undefined;
  const modelEvaluation = familyRegression?.evaluation;
  let modelEstimate: number | null | undefined;
  if (modelFit && modelEvaluation && (evaluatedModel || saved)) {
    const { axis, value } = modelEvaluation;
    const places = familyRegression?.coefficientPlaces;
    if (axis === "y") {
      const bounds = graph?.domain;
      modelEstimate = bounds
        ? (bisectGraphIntersection(modelFit.evaluate, () => value, bounds[0], bounds[1], bounds)
            ?.x ?? null)
        : null;
    } else if (
      places !== undefined &&
      (modelFit.family === "linear" || modelFit.family === "quadratic")
    ) {
      modelEstimate = modelFit.coefficients.reduceRight(
        (result, coefficient) => result * value + Number(coefficient.toFixed(places)),
        0,
      );
    } else {
      modelEstimate = modelFit.evaluate(value);
    }
  }
  const modelMark =
    typeof modelEstimate === "number" && Number.isFinite(modelEstimate) && modelEvaluation
      ? modelEvaluation.axis === "x"
        ? { x: modelEvaluation.value, y: modelEstimate }
        : { x: modelEstimate, y: modelEvaluation.value }
      : null;
  function plotCoordinate(raw: string, horizontal = false) {
    const value = divisionInput(raw);
    if (horizontal && graph?.axisLabels?.[0]?.includes("degrees")) return degreeInput(value);
    const numeric = horizontal
      ? lesson11NumericInput(value)
      : rationalAsymptoteInput(value, "horizontal");
    if (Number.isFinite(numeric) || !(graph?.sinusoidMidlineFieldId || graph?.trigBranches)) {
      return numeric;
    }
    const factor = readPiMultiple(value);
    return factor === undefined ? NaN : factor * Math.PI;
  }
  const graphX = plotCoordinate(coordinate.x, true);
  const graphY = plotCoordinate(coordinate.y);
  const midline = graph?.sinusoidMidlineFieldId
    ? rationalAsymptoteInput(
        lessonEquationInput(answers[graph.sinusoidMidlineFieldId], "y"),
        "horizontal",
      )
    : NaN;
  const sinusoidPoints = graph?.sinusoidMidlineFieldId ? [...points].sort((a, b) => a.x - b.x) : [];
  const sinusoid = graph?.sinusoidMidlineFieldId
    ? reconstructSinusoid(sinusoidPoints, midline, 2)
    : undefined;
  const sinusoidalPlots: FunctionPlot[] = [];
  if (Number.isFinite(midline)) {
    sinusoidalPlots.push({ expression: String(midline), dashed: true, color: "#64748b" });
  }
  if (sinusoid) {
    const [start, end] = sinusoid.points;
    const phase = `(2*pi/(${sinusoid.period}))*(x-(${start.x}))`;
    sinusoidalPlots.push({
      expression: `(${midline})+(${sinusoid.cosineCoefficient})*cos(${phase})+(${sinusoid.sineCoefficient})*sin(${phase})`,
      samplingBounds: [start.x, end.x],
      color: "#12665a",
    });
  }
  const trigBranches = graph?.trigBranches;
  const trigPoles = trigBranches
    ? trigBranches.poleFieldIds.map((id) =>
        plotCoordinate(
          String(lessonEquationInput(answers[id], "x") ?? "").replace(/^\s*x\s*=\s*/i, ""),
          true,
        ),
      )
    : [];
  const trigBranchMidline = trigBranches
    ? rationalAsymptoteInput(
        lessonEquationInput(answers[trigBranches.midlineFieldId], "y"),
        "horizontal",
      )
    : NaN;
  const trigConstruction =
    graph && trigBranches && trigPoles.every(Number.isFinite)
      ? reconstructAsymptoticBranches(trigBranches.kind, trigPoles, points, trigBranchMidline, {
          x: [
            Math.max(graph.domain[0], trigPoles[0]),
            Math.min(graph.domain[1], trigPoles[trigPoles.length - 1]),
          ],
          y: graph.range,
        })
      : null;
  const trigAsymptotes = trigPoles.filter(Number.isFinite).map((x): FunctionPlot => ({
    expression: String(x),
    orientation: "horizontal",
    dashed: true,
    color: "#64748b",
  }));
  const trigPolylines = (trigConstruction?.segments ?? []).map((points, index) => ({
    points,
    label: `Trigonometric graph segment ${index + 1}`,
    color: "#12665a",
  }));
  const target = graph?.horizontalTargetField
    ? rationalAsymptoteInput(
        lessonEquationInput(answers[graph.horizontalTargetField], "y"),
        "horizontal",
      )
    : NaN;
  const typedFunctions: FunctionPlot[] = (graph?.functionFields ?? []).flatMap((fieldId, index) => {
    const expression = rationalHoles.length
      ? rationalLineExpression(answers[fieldId])
      : answers[fieldId];
    const coefficients = expandedPolynomialCoefficients(expression);
    if (!coefficients) return [];
    return [
      {
        expression: polynomialPlotExpression(coefficients),
        color: curveColors[index % curveColors.length],
      },
    ];
  });
  const tableFunctions: FunctionPlot[] = (graph?.functionTables ?? []).flatMap(
    ({ rows, orientation }, index) => {
      const tablePoints = rows.map(({ input, fieldId }) => ({
        x: input,
        y: lesson11NumericInput(answers[fieldId]),
      }));
      if (!tablePoints.every(({ y }) => Number.isFinite(y))) return [];
      return throughPoints(tablePoints).map((curve) => ({
        ...curve,
        orientation,
        color: curveColors[index % curveColors.length],
      }));
    },
  );
  const restrictedPlots = restrictedFunctions.flatMap(
    ({ fieldId, domainFieldId, kind, showEndpoint }, index) => {
      const ray = showEndpoint
        ? parseDomainRay(lessonKeyboardInput(answers[domainFieldId]))
        : undefined;
      const bounds =
        ray?.bounds ?? parseClosedDomainRay(lessonKeyboardInput(answers[domainFieldId]));
      if (!graph || !bounds) return [];
      const lower = Math.max(bounds[0], graph.domain[0]);
      const upper = Math.min(bounds[1], graph.domain[1]);
      if (lower > upper) return [];
      const coefficients =
        kind === "polynomial" ? expandedPolynomialCoefficients(answers[fieldId]) : undefined;
      const expression =
        kind === "squareRoot"
          ? parseRestrictedInverseExpression(answers[fieldId])?.expression
          : coefficients && polynomialPlotExpression(coefficients);
      if (!expression) return [];
      const curve: FunctionPlot = {
        expression,
        samplingBounds: [lower, upper],
        color: showEndpoint ? "#a44216" : curveColors[index % curveColors.length],
        ...(showEndpoint ? { dashed: true } : {}),
      };
      return [{ curve, endpoint: ray && domainEndpoint(ray, expression) }];
    },
  );
  const enteredExponentials = exponentialFunctions.map(({ fieldId, variable }) =>
    parseExponentialFunction(lessonEquationInput(answers[fieldId]), variable),
  );
  const exponentialPlots = exponentialFunctions.flatMap(({ variable, domainFieldId }, index) => {
    const rule = enteredExponentials[index];
    if (!graph || !rule) return [];
    const ray = domainFieldId
      ? parseDomainRay(lessonKeyboardInput(answers[domainFieldId]), variable)
      : undefined;
    if (domainFieldId && !ray) return [];
    const lower = Math.max(graph.domain[0], ray?.bounds[0] ?? graph.domain[0]);
    const upper = Math.min(graph.domain[1], ray?.bounds[1] ?? graph.domain[1]);
    if (lower > upper) return [];
    const curve: FunctionPlot = {
      expression: rule.expression,
      ...(ray ? { samplingBounds: [lower, upper] } : {}),
      color: exponentialColors[index % exponentialColors.length],
      ...(index > 0 ? { dashed: true } : {}),
    };
    return [{ curve, endpoint: ray && domainEndpoint(ray, rule.expression) }];
  });
  const enteredLogarithms = logarithmicFunctions.map(({ fieldId }) =>
    parseLogarithmicFunction(lessonEquationInput(lessonKeyboardInput(answers[fieldId]))),
  );
  const logarithmicCurves: FunctionPlot[] = enteredLogarithms.flatMap((rule, index) => {
    if (!rule || !graph || rule.asymptote >= graph.domain[1]) return [];
    return [
      {
        expression: rule.expression,
        samplingBounds: [Math.max(rule.asymptote, graph.domain[0]), graph.domain[1]],
        color: curveColors[index % curveColors.length],
      },
    ];
  });
  const logarithmicAsymptotes = [
    ...new Set(enteredLogarithms.flatMap((rule) => (rule ? [rule.asymptote] : []))),
  ].filter((x) => graph && x >= graph.domain[0] && x <= graph.domain[1]);
  const rationalCurves: FunctionPlot[] = rationalFunctions.flatMap(
    ({ fieldId, variable, plot }, index) => {
      if (!graph || plot === false) return [];
      const rule = parseRationalFunction(answers[fieldId], variable);
      if (!rule) return [];
      const [left, right] = graph.domain;
      const cuts = [left, ...rule.excludedInputs.filter((x) => x > left && x < right), right];
      return cuts.slice(0, -1).map((start, cut) => ({
        expression: rule.expression,
        samplingBounds: [start, cuts[cut + 1]],
        color: curveColors[index % curveColors.length],
      }));
    },
  );
  const rationalLines: FunctionPlot[] = rationalAsymptotes.flatMap(
    ({ input, orientation, axis }) => {
      if (orientation === "slant") {
        const coefficients = expandedPolynomialCoefficients(rationalLineExpression(input));
        return coefficients?.length === 2
          ? [{ expression: polynomialPlotExpression(coefficients), dashed: true, color: "#64748b" }]
          : [];
      }
      const value = rationalAsymptoteInput(input, orientation, axis);
      if (!Number.isFinite(value)) return [];
      return [
        {
          expression: String(value),
          ...(orientation === "vertical" ? { orientation: "horizontal" as const } : {}),
          dashed: true,
          color: "#64748b",
        },
      ];
    },
  );
  const openHoles: Point[] = rationalHoles.flatMap(({ xFieldId, yFieldId }) => {
    const x = lesson11NumericInput(answers[xFieldId]);
    const y = rationalAsymptoteInput(answers[yFieldId], "horizontal");
    return Number.isFinite(x) && Number.isFinite(y)
      ? [{ x, y, type: "openEndpoint", label: pointLabel({ x, y }) }]
      : [];
  });
  const branchEndpoints = [...exponentialPlots, ...restrictedPlots]
    .flatMap(({ endpoint }) => (endpoint ? [endpoint] : []))
    .sort((a, b) => Number(a.type === "closedEndpoint") - Number(b.type === "closedEndpoint"));
  const enteredRadicals = radicalFunctions.map(({ fieldId, variable }) =>
    parseRadicalFunction(answers[fieldId], variable),
  );
  const radicalCurves: FunctionPlot[] = radicalFunctions.flatMap(
    ({ domainFieldId, variable }, index) => {
      const curve = enteredRadicals[index];
      if (!graph || !curve || (plotInequality && !boundary)) return [];
      const domain = domainFieldId
        ? parseClosedDomainRay(lessonKeyboardInput(answers[domainFieldId]), variable)
        : graph.domain;
      if (!domain) return [];
      const lower = Math.max(curve.bounds[0], domain[0], graph.domain[0]);
      const upper = Math.min(curve.bounds[1], domain[1], graph.domain[1]);
      if (lower > upper) return [];
      return [
        {
          expression: curve.expression,
          samplingBounds: [lower, upper],
          color: index === 0 ? "#12665a" : "#a44216",
          ...(index > 0 ? { dashed: true } : {}),
          ...(plotInequality && boundary ? { dashed: boundary === "dashed" } : {}),
          ...(plotInequality && boundary && (shade === "above" || shade === "below")
            ? { shade }
            : {}),
        },
      ];
    },
  );
  const testPoint =
    plotInequality && Number.isFinite(testX) && Number.isFinite(testY)
      ? { x: testX, y: testY, label: `Test point (${testX}, ${testY})`, type: "test" as const }
      : null;
  const height = zeroTool ? practicePolynomial(answers.height) : undefined;
  const leftBound = lesson11NumericInput(answers["left-bound"]);
  const rightBound = lesson11NumericInput(answers["right-bound"]);
  const zeroResult =
    receipt && height ? lessonZeroEstimate(height, leftBound, rightBound) : draftZeroResult;
  const intersectionLower = lesson11NumericInput(intersectionBounds[0]);
  const intersectionUpper = lesson11NumericInput(intersectionBounds[1]);
  const correctParts = new Map(receipt?.parts.map(({ partId, isCorrect }) => [partId, isCorrect]));
  // An earlier algebra error can change both roots. Check that work first.
  const optionalCheck =
    defaultCheck?.imaginaryRoots &&
    ["normalized", "square-term", "squared-form", "real-part", "radicand"].every(
      (id) => correctParts.get(id) === true,
    ) &&
    (correctParts.get("positive-branch") === false || correctParts.get("negative-branch") === false)
      ? defaultCheck.imaginaryRoots
      : defaultCheck;
  const missed =
    independentTable && receipt
      ? receipt.parts.filter((p) => !p.isCorrect).map((p) => p.partId)
      : [];
  const mark = (partId: string) => (
    <FieldVerdict
      id={`${id}-grade-${partId}`}
      correct={correctParts.get(partId)}
      advice={quadraticGradeAdvice(partId, missed)}
    />
  );
  const regressionReady =
    !regression || (polynomialDegrees.every((degree) => fits[degree]) && showEstimate);
  const modelReady = !familyRegression || Boolean(modelFit && modelMark);
  const zeroReady = !zeroTool || typeof zeroResult === "number";
  const calculatorReady =
    regressionReady &&
    modelReady &&
    zeroReady &&
    (!populationStatistics || populationStatistics.every(({ id }) => calculatedLists[id])) &&
    (!normalCdf || readyNormal);
  const needsIntercept =
    freePlot &&
    !findIntersections &&
    !points.length &&
    fields.some((field) => field.id === "count") &&
    lesson11NumericInput(answers.count) !== 0;
  const calculatorIds = new Set(populationStatistics?.map(({ id }) => id));
  const visibleFields =
    verification && !showVerification
      ? fields.slice(0, 1)
      : fields.filter(({ id }) => !calculatorIds.has(id));
  // Each part names the control that completes it. The student can open it from the list.
  const answerParts = [
    ...(populationStatistics ?? []).flatMap(({ id: list, label }) => [
      { label, target: list, done: Boolean(answers[list]?.trim()) },
      { label: `Run 1-Var Stats for ${label}`, target: list, done: calculatedLists[list] },
    ]),
    ...visibleFields.map(({ id: field, label }) => ({
      label,
      target: field,
      done: Boolean(answers[field]?.trim()),
    })),
    ...(quadraticTable
      ? [
          {
            label: "Axis of symmetry and two different offsets for the table",
            target: "offsets",
            done: inputs.length === 5,
          },
          ...rowKeys.flatMap((key, index) => [
            ...(independentTable
              ? [
                  {
                    label: `Input x for row ${index + 1}`,
                    target: tableCell("inputs", index),
                    done: Boolean(studentInputs[index]?.trim()),
                  },
                ]
              : []),
            {
              label: independentTable ? `Output for row ${index + 1}` : `Output at x = ${key}`,
              target: tableCell("table", index),
              done: Boolean(outputs[key]?.trim()),
            },
          ]),
        ]
      : []),
    ...(plot
      ? [
          {
            label: "Points on the graph",
            target: "plot",
            done:
              freePlot && !polygonMode
                ? !needsIntercept && (!findIntersections || points.length > 0)
                : points.length === plotCount,
          },
        ]
      : []),
    ...(probabilitySimulation
      ? [{ label: "Run the simulation", target: "simulation", done: Boolean(simulationResult) }]
      : []),
    ...(normalCdf ? [{ label: "Run normalcdf", target: "normal", done: readyNormal }] : []),
    ...(regression || familyRegression || zeroTool
      ? [
          {
            label: zeroTool ? "Find the zero with the calculator" : "Run the fit and the estimate",
            target: "calculator",
            done: regressionReady && modelReady && zeroReady,
          },
        ]
      : []),
    ...(verification
      ? [{ label: "Continue to exact calculation", target: "verify", done: showVerification }]
      : []),
  ];
  const missingParts = answerParts.filter(({ done }) => !done);
  const complete = missingParts.length === 0;
  const invalid = (target: string) =>
    (showMissing && canEdit && missingParts.some((part) => part.target === target)) || undefined;
  const openPart = (target: string) => document.getElementById(id + "-" + target)?.focus();
  function changeSimulation(seed?: number) {
    // The public exercise omits the grading bindings. Only the observation, frequency and comparison depend on this run.
    if (simulationSeed !== undefined) {
      setAnswers((current) => {
        const next = { ...current };
        for (const { id } of fields) {
          if (
            /-(observed-sales|observed-aces|experimental-probability|event-count|all-basketball-count|frequency|compare)$/.test(
              id,
            )
          )
            delete next[id];
        }
        return next;
      });
    }
    setSimulationSeed(seed);
  }
  const update = (field: string, value: string) => {
    if (probabilitySimulation?.requiredFields.includes(field)) changeSimulation();
    if (
      normalCdf &&
      [normalCdf.lowerFieldId, normalCdf.upperFieldId, normalCdf.regionFieldId].includes(field)
    ) {
      setCalculatedNormal(false);
    }
    if (zeroTool && ["height", "left-bound", "right-bound"].includes(field)) {
      setZeroResult(undefined);
    }
    if (
      findIntersections &&
      (field === graph?.functionFields?.[0] ||
        field === graph?.horizontalTargetField ||
        logarithmicFunctions.some(({ fieldId }) => field === fieldId) ||
        [...radicalFunctions, ...exponentialFunctions].some(
          ({ fieldId, domainFieldId }) => field === fieldId || field === domainFieldId,
        ))
    ) {
      setPoints([]);
      setIntersectionMessage("");
    }
    setAnswers((current) => ({ ...current, [field]: value }));
  };

  function resetModelComparison() {
    if (!familyRegression) return;
    setRanModelFamilies([]);
    setEvaluatedModel(false);
    update("model-family", "");
  }

  function addPlotPoint(location: Point) {
    const point = { x: location.x, y: interval ? 0 : location.y };
    setPoints((current) => {
      const groupStart = polygonSizes && current.length >= polygonSizes[0] ? polygonSizes[0] : 0;
      const duplicateGroup = polygonSizes ? current.slice(groupStart) : current;
      return current.length >= plotCount ||
        duplicateGroup.some(({ x, y }) => x === point.x && y === point.y)
        ? current
        : [...current, point];
    });
  }

  function markGraphIntersection() {
    if (!graph || !findIntersections) return;
    const functionField = graph?.functionFields?.[0];
    const coefficients = functionField
      ? expandedPolynomialCoefficients(answers[functionField])
      : undefined;
    const [firstRadical, secondRadical] = enteredRadicals;
    const [firstExponential] = enteredExponentials;
    const [firstLogarithm] = enteredLogarithms;
    if (enteredRadicals.length && enteredRadicals.some((curve) => !curve)) {
      setIntersectionMessage("Enter the radical function rules first.");
      return;
    }
    if (enteredExponentials.length && !firstExponential) {
      setIntersectionMessage("Enter a valid exponential rule first.");
      return;
    }
    if (logarithmicFunctions.length && !firstLogarithm) {
      setIntersectionMessage("Enter a valid logarithmic rule first.");
      return;
    }
    const evaluateFirst =
      firstRadical?.evaluate ?? firstExponential?.evaluate ?? firstLogarithm?.evaluate;
    if (!evaluateFirst && !coefficients) {
      setIntersectionMessage("Enter a valid polynomial in the first function field.");
      return;
    }
    const crossingTarget = graph?.horizontalTargetField ? target : 0;
    if (!Number.isFinite(crossingTarget)) {
      setIntersectionMessage("Enter a valid target value first.");
      return;
    }
    if (
      !Number.isFinite(intersectionLower) ||
      !Number.isFinite(intersectionUpper) ||
      intersectionLower >= intersectionUpper ||
      intersectionLower < graph.domain[0] ||
      intersectionUpper > graph.domain[1]
    ) {
      setIntersectionMessage(
        "Enter finite lower and upper x-bounds in order and inside the graph domain.",
      );
      return;
    }
    if (firstLogarithm && intersectionLower <= firstLogarithm.asymptote) {
      setIntersectionMessage("Both bounds must be to the right of the vertical asymptote.");
      return;
    }
    let crossing: Point | null = null;
    if (evaluateFirst) {
      const evaluateSecond = secondRadical?.evaluate ?? (() => crossingTarget);
      crossing = bisectGraphIntersection(
        evaluateFirst,
        evaluateSecond,
        intersectionLower,
        intersectionUpper,
        graph.domain,
        graph.intersectionDigits,
      );
    } else if (coefficients) {
      const x = bisectPolynomialIntersection(
        coefficients,
        crossingTarget,
        intersectionLower,
        intersectionUpper,
        graph.domain,
      );
      if (x !== null) crossing = { x, y: crossingTarget };
    }
    if (!crossing) {
      setIntersectionMessage("These bounds do not straddle a graph crossing.");
      return;
    }
    if (crossing.y < graph.range[0] || crossing.y > graph.range[1]) {
      setIntersectionMessage("The crossing is outside the graph window.");
      return;
    }
    if (
      points.some(({ x, y }) => Math.abs(x - crossing.x) < 1e-8 && Math.abs(y - crossing.y) < 1e-8)
    ) {
      setIntersectionMessage("This crossing is already marked.");
      return;
    }
    if (points.length >= plotCount) {
      setIntersectionMessage("This graph has reached its point limit.");
      return;
    }
    addPlotPoint(crossing);
    setIntersectionMessage("Crossing marked on the graph.");
  }

  function correctAnswers() {
    if (!receipt || savingStep.current || checking) return;
    // A restored grade can have no local draft. Copy only the student's work.
    setAnswers(answers);
    setOffsets(offsets);
    setStudentInputs({ ...studentInputs });
    setOutputs(outputs);
    setPoints(points);
    setSimulationSeed(simulationSeed);
    setShowVerification(false);
    setShowMissing(false);
    pending.current = null;
    onCorrectionChange?.(true);
    setCorrection(receipt);
    setReceipt(undefined);
    setSaved(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || saved || submissionBlocked || readStatus !== "ready") return;
    if (!complete) {
      setShowMissing(true);
      openPart(missingParts[0].target);
      return;
    }
    if (!onSubmit) return;
    pending.current ??= buildPracticeSubmissionEnvelope({
      activityId,
      attemptNumber: correction ? (correction.attemptNumber ?? 1) + 1 : 1,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...answers,
        ...(simulationSeed !== undefined ? { [PROBABILITY_SIMULATION_SEED]: simulationSeed } : {}),
        ...(quadraticTable ? { offsets, table: rowKeys.map((key) => outputs[key]) } : {}),
        ...(independentTable ? { inputs: inputs.map((_, index) => studentInputs[index]) } : {}),
        ...(plot ? { plot: points.map(({ x, y }) => ({ x, y })) } : {}),
      },
    });
    if (correction) onCorrectionChange?.(false);
    setSending(true);
    setFailure(undefined);
    try {
      const result = await onSubmit(pending.current);
      setCorrection(undefined);
      if (result) setReceipt(result);
      focusScore.current = true;
      setSaved(true);
      onComplete?.();
    } catch (error) {
      if (error instanceof Error && error.message === LESSON_SIGN_IN_REQUIRED)
        setFailure("sign-in");
      else if (error instanceof Error && error.message === LESSON_ANSWER_CHANGED)
        setFailure("stale");
      else
        setFailure(
          error instanceof Error && error.message === LESSON_PRACTICE_CHANGED ? "changed" : "retry",
        );
    } finally {
      setSending(false);
    }
  }

  // Compare the student's own entries. Only a submission checks the assigned function.
  function guidedGraphHint() {
    if (mode !== "guided" || !interactive || !points.length) return;
    if (quadraticTable || (rationalGraph && table)) {
      const rows = quadraticTable
        ? inputs.map((x) => ({ x, value: outputs[x] }))
        : table?.rows.map(({ input, fieldId }) => ({
            x: lesson11NumericInput(input),
            value: answers[fieldId],
          }));
      if (!rows?.length) return;
      for (const { x, y } of points) {
        if (
          rationalAsymptotes.some(
            ({ input, orientation, axis }) =>
              orientation === "vertical" &&
              Math.abs(x - rationalAsymptoteInput(input, orientation, axis)) <= 1e-8,
          )
        )
          return `The point at x = ${x} is on your vertical asymptote. Check both entries.`;
        const row = rows.find((r) => Math.abs(r.x - x) <= 1e-8);
        if (!row) return `Check x = ${x}. Use an x-coordinate from your table.`;
        const output = lesson11NumericInput(lessonKeyboardInput(divisionInput(row.value)));
        if (!Number.isFinite(output))
          return `Enter the table value for x = ${x} to check this point.`;
        if (Math.abs(output - y) > 1e-8)
          return `Check the y-coordinate at x = ${x} against your table.`;
      }
      return "The plotted points match your table. Check the table values with the function.";
    }
    if (!graph?.sinusoidMidlineFieldId || points.length < 2) return;
    const prefix = graph.sinusoidMidlineFieldId.replace(/midline$/, "");
    const readPeriod = graph.axisLabels?.[0]?.includes("degrees")
      ? degreeInput
      : lesson11NumericInput;
    const period = readPeriod(answers[prefix + "period"]);
    if (!(period > 0)) return "Enter a positive period to check the spacing of your points.";
    // Students can plot the landmarks in any order. Allow gaps for missing points.
    for (const [i, a] of sinusoidPoints.entries()) {
      for (const b of sinusoidPoints.slice(i + 1)) {
        const gap = b.x - a.x;
        const steps = Math.round((4 * gap) / period);
        if (steps < 1 || steps > 4 || Math.abs(gap - (steps * period) / 4) > 1e-8)
          return "Check the x-coordinates. Each step between consecutive landmarks is one quarter of your period.";
        if (steps === 4 && Math.abs(a.y - b.y) > 1e-8)
          return "Points one period apart must have the same height.";
        if (steps === 2 && Math.abs((a.y + b.y) / 2 - midline) > 1e-8)
          return "For points half a period apart, the mean of the two heights must equal your midline.";
      }
    }
    if (!Number.isFinite(midline)) return "Enter the midline to check the heights.";
    if (!sinusoid) return;
    const amplitude = lesson11NumericInput(answers[prefix + "amplitude"]);
    return Math.abs(sinusoid.amplitude - amplitude) <= 1e-8
      ? "The points match your period, midline and amplitude. Check the starting point and direction."
      : "Check your amplitude against the distance from the midline to the peak.";
  }
  const graphHint = guidedGraphHint();
  // Keep published editions intact. The graph orders the points by their x-coordinates.
  const orderedInstruction = "Plot the five landmarks in order.";
  const unorderedCycle =
    graph?.sinusoidMidlineFieldId && graph.instruction?.includes(orderedInstruction);

  // The crossing tool and the number line have their own entry fields.
  const enterPoint =
    graph && plot && !saved && !numberLineOnly && (graph.coordinateEntry || !findIntersections);
  const entryY = interval ? 0 : graphY;
  const chart = graph && (
    <figure
      id={plot ? id + "-plot" : undefined}
      tabIndex={plot ? -1 : undefined}
      className="space-y-2 scroll-mt-24"
    >
      {graph.instruction && (
        <figcaption>
          {unorderedCycle
            ? graph.instruction.replace(orderedInstruction, "Enter the points in any order.")
            : graph.instruction}
        </figcaption>
      )}
      {graph.functions?.some(({ label }) => label) && (
        <ul aria-label="Curve key" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {graph.functions.map(({ label, color, dashed }, index) =>
            label ? (
              <li key={label}>
                <span
                  aria-hidden="true"
                  className="mr-2 inline-block w-5 align-middle"
                  style={{
                    borderBottom: `2px ${dashed ? "dashed" : "solid"} ${color ?? curveColors[index % curveColors.length]}`,
                  }}
                />
                {label}
              </li>
            ) : null,
          )}
          {radicalFunctions.length > 0 && (
            <li>
              <span
                aria-hidden="true"
                className="mr-2 inline-block w-5 border-b-2 border-[#12665a] align-middle"
              />
              Your curve
            </li>
          )}
        </ul>
      )}
      {radicalFunctions.length === 2 && (
        <ul aria-label="Curve key" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <li>Solid line · First function</li>
          <li>Dashed line · Second function</li>
        </ul>
      )}
      {logarithmicFunctions.length > 0 && (
        <ul aria-label="Logarithm graph key" className="flex flex-wrap gap-4 text-sm">
          {logarithmicFunctions.map(({ fieldId }, index) => (
            <li key={fieldId}>
              <span
                aria-hidden="true"
                className="mr-2 inline-block w-4 border-b-2 align-middle"
                style={{ borderColor: curveColors[index % curveColors.length] }}
              />
              {logarithmicFunctions.length === 1
                ? "Logarithmic curve"
                : `Logarithmic curve ${index + 1}`}
            </li>
          ))}
          <li>
            <span
              aria-hidden="true"
              className="mr-2 inline-block w-4 border-b-2 border-dashed border-slate-500 align-middle"
            />
            Vertical asymptote
          </li>
        </ul>
      )}
      {(exponentialFunctions.length > 1 ||
        exponentialFunctions.some(({ label, domainFieldId }) => label || domainFieldId)) && (
        <ul aria-label="Learner curve key" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {exponentialFunctions.map(({ fieldId, label }, index) => (
            <li key={fieldId}>
              <span
                aria-hidden="true"
                className="mr-2 inline-block w-5 align-middle"
                style={{
                  borderBottom: `2px ${index === 0 ? "solid" : "dashed"} ${exponentialColors[index % exponentialColors.length]}`,
                }}
              />
              {label ?? (exponentialFunctions.length > 1 ? `Curve ${index + 1}` : "Your curve")}
            </li>
          ))}
          {restrictedFunctions.some(({ showEndpoint }) => showEndpoint) && (
            <li>Dashed line · Linear branch</li>
          )}
        </ul>
      )}
      {plot && !saved && !numberLineOnly && (
        <p className="text-sm">
          {interval
            ? "Select each x-intercept on the graph."
            : findIntersections
              ? "Use the crossing tool below or select graph points directly."
              : "Select a location on the graph to plot a point."}{" "}
          Use arrow keys and Enter to plot with a keyboard.
        </p>
      )}
      {plot && mark("plot")}
      {graphHint && (
        <p role="status" className="text-sm">
          {graphHint}
        </p>
      )}
      {!graphHint && graph.sinusoidMidlineFieldId && points.length === 5 && !sinusoid && (
        <p role="status" className="text-sm">
          Check the midline and quarter-period spacing of your points.
        </p>
      )}
      {trigBranches &&
        Number.isFinite(trigBranchMidline) &&
        trigPoles.every(Number.isFinite) &&
        points.length === plotCount &&
        !trigConstruction && (
          <p role="status" className="text-sm">
            Check the asymptotes and the points between them.
          </p>
        )}
      {polygonSizes && (
        <ul aria-label="Polygon key" className="flex flex-wrap gap-4 text-sm">
          <li>
            <span aria-hidden="true" className="mr-2 inline-block h-1 w-4 bg-[#12665a]" />
            Original polygon
          </li>
          <li>
            <span aria-hidden="true" className="mr-2 inline-block h-1 w-4 bg-[#a44216]" />
            Inverse polygon
          </li>
        </ul>
      )}
      {!numberLineOnly && (
        <GraphingCanvas
          domain={graph.domain}
          range={graph.range}
          functions={[
            ...(graph.functions ?? []).map((curve, index) => ({
              ...curve,
              color: curve.color ?? curveColors[index % curveColors.length],
            })),
            ...typedFunctions,
            ...sinusoidalPlots,
            ...trigAsymptotes,
            ...restrictedPlots.map(({ curve }) => curve),
            ...radicalCurves,
            ...exponentialPlots.map(({ curve }) => curve),
            ...logarithmicCurves,
            ...logarithmicAsymptotes.map((x): FunctionPlot => ({
              expression: String(x),
              orientation: "horizontal",
              dashed: true,
              color: "#64748b",
            })),
            ...rationalCurves,
            ...rationalLines,
            ...tableFunctions,
            ...(selectedFit ? [{ expression: selectedFit.expression, color: "#12665a" }] : []),
            ...(modelFit ? [{ expression: modelFit.expression, color: "#12665a" }] : []),
            ...(Number.isFinite(target) ? [{ expression: String(target), color: "#1d4ed8" }] : []),
            ...(!plotInequality
              ? fitted
              : boundary
                ? fitted.map((curve): FunctionPlot => ({
                    ...curve,
                    dashed: boundary === "dashed",
                    ...(shade === "above" || shade === "below" ? { shade } : {}),
                  }))
                : []),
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
            ...(graph.points ?? []).map(({ x, y, label, type }) => ({
              x,
              y,
              label: label ? pointLabel({ x, y }) : undefined,
              type,
            })),
            ...points.map((point, index) => ({
              ...point,
              label: polygonMode ? `polygon-vertex-${index}` : pointLabel(point),
            })),
            ...branchEndpoints,
            ...openHoles,
            ...(modelMark ? [{ ...modelMark, label: "Model estimate" }] : []),
            ...(testPoint ? [testPoint] : []),
            ...(typeof zeroResult === "number" ? [{ x: zeroResult, y: 0 }] : []),
          ]}
          polylines={[...polygonPolylines, ...terminalRay, ...trigPolylines]}
          readonly={!interactive}
          snapToGrid={interactive}
          unitGrid={Boolean(
            interval ||
            plotInequality ||
            graph.fitDegree ||
            graph.freePlot ||
            polygonMode ||
            graph.coordinateEntry ||
            (interactive && graph.axisLabels) ||
            graph.horizontalTargetField ||
            graph.functionFields ||
            restrictedFunctions.length ||
            exponentialFunctions.length ||
            graph.functionTables ||
            (graph.functions?.length ?? 0) > 1 ||
            graph.functions?.some(({ shade }) => shade),
          )}
          axisLabels={graph.axisLabels}
          xTickStep={graph.radianTicks ? Math.PI / graph.radianTicks : graph.xTickStep}
          formatXTick={
            graph.radianTicks ? (value) => formatRadianTick(value, graph.radianTicks!) : undefined
          }
          showPointLabels={
            (logarithmicFunctions.length === 0 || findIntersections) &&
            (!familyRegression || plotCount <= 8)
          }
          exactPointLabels={
            graph.exactPointLabels || graph.coordinateEntry || findIntersections || polygonMode
          }
          onPointAdd={
            findIntersections &&
            (radicalFunctions.length || exponentialFunctions.length || logarithmicFunctions.length)
              ? undefined
              : addPlotPoint
          }
          onPointRemove={(label) => {
            resetModelComparison();
            setPoints((current) =>
              polygonMode && label.startsWith("polygon-vertex-")
                ? current.slice(0, Number(label.slice("polygon-vertex-".length)))
                : current.filter((point) => pointLabel(point) !== label),
            );
          }}
        />
      )}
      {polygonMode && plot && !teaching && polygonSizes && (
        <section aria-label="Polygon placement progress" className="space-y-1 text-sm">
          <p role="status">
            {activePolygonGroup < 0
              ? "Both polygons are complete."
              : `${activePolygonGroup === 0 ? "Original polygon" : "Inverse polygon"}: place vertex ${activePolygonVertex} of ${activePolygonSize}.`}
          </p>
          <ul className="list-inside list-disc">
            <li>
              Original polygon: {Math.min(points.length, polygonSizes[0])} of {polygonSizes[0]}{" "}
              vertices.
            </li>
            <li>
              Inverse polygon: {Math.max(0, points.length - polygonSizes[0])} of {polygonSizes[1]}{" "}
              vertices.
            </li>
          </ul>
          {interactive && <p>Remove a vertex to remove it and all later vertices.</p>}
        </section>
      )}
      {plot && (
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {interactive && needsIntercept && answers.count?.trim() && (
            <p role="status">Mark the x-intercepts on the graph.</p>
          )}
          <p>{freePlot ? points.length : `${points.length} of ${plotCount}`} points plotted</p>
          {interactive && points.length > 0 && (
            <button
              type="button"
              className={toolButton}
              onClick={() => {
                resetModelComparison();
                setPoints(points.slice(0, -1));
              }}
            >
              Remove last point {roundedPointLabel(points[points.length - 1])}
            </button>
          )}
          <button
            type="button"
            className={toolButton}
            disabled={!interactive || !points.length}
            onClick={() => {
              resetModelComparison();
              setPoints([]);
            }}
          >
            Clear plotted points
          </button>
        </div>
      )}
      {plotInequality && !radicalFunctions.length && points.length >= 3 && fitted.length === 0 && (
        <p role="status">Select points with different x-values that lie on one parabola.</p>
      )}
      {interval && (
        <IntervalSolutionPlot
          domain={interval.domain}
          endpoints={interval.endpoints ?? points.map(({ x }) => x)}
          region={
            interval.region ??
            (answers.region === "between" || answers.region === "outside"
              ? answers.region
              : undefined)
          }
          closed={
            interval.closed ?? (answers.endpoints ? answers.endpoints === "closed" : undefined)
          }
          onSelect={numberLineOnly && interactive ? (x) => addPlotPoint({ x, y: 0 }) : undefined}
        />
      )}
      {numberLineOnly && plot && !saved && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="space-y-1">
            <span className="block">Endpoint coordinate</span>
            <input
              className={inputClass}
              type="number"
              min={interval.domain[0]}
              max={interval.domain[1]}
              disabled={!interactive || points.length >= plotCount}
              value={draftEndpoint}
              onChange={(event) => setDraftEndpoint(event.target.value)}
            />
          </label>
          <button
            type="button"
            className={toolButton}
            disabled={
              !interactive ||
              points.length >= plotCount ||
              !Number.isInteger(lesson11NumericInput(draftEndpoint)) ||
              Number(draftEndpoint) < interval.domain[0] ||
              Number(draftEndpoint) > interval.domain[1]
            }
            onClick={() => {
              addPlotPoint({ x: Number(draftEndpoint), y: 0 });
              setDraftEndpoint("");
            }}
          >
            Plot endpoint
          </button>
        </div>
      )}
      {graph.coordinateEntry && graph.radianTicks && plot && !saved && (
        <p className="text-sm">
          Use <code>pi</code> for π in an exact angle, such as <code>pi/8</code>.
        </p>
      )}
      {enterPoint && (
        <div className="flex flex-wrap items-end gap-2">
          {(interval ? (["x"] as const) : (["x", "y"] as const)).map((axis) => (
            <label key={axis} className="w-32 space-y-1">
              <span className="block">{axis}-coordinate</span>
              <input
                className={inputClass}
                {...mathInputProps}
                value={coordinate[axis]}
                disabled={!interactive || points.length >= plotCount}
                onChange={(event) => setCoordinate({ ...coordinate, [axis]: event.target.value })}
              />
            </label>
          ))}
          <button
            type="button"
            className={toolButton}
            disabled={
              !interactive ||
              points.length >= plotCount ||
              !Number.isFinite(graphX) ||
              !Number.isFinite(entryY) ||
              graphX < graph.domain[0] ||
              graphX > graph.domain[1] ||
              entryY < graph.range[0] ||
              entryY > graph.range[1]
            }
            onClick={() => {
              addPlotPoint({ x: graphX, y: entryY });
              setCoordinate({ x: "", y: "" });
            }}
          >
            Plot point
          </button>
        </div>
      )}
      {findIntersections && plot && !saved && (
        <section aria-label="Find a graph crossing" className="space-y-2">
          <p>Enter two x-bounds around one crossing, then mark it on the graph.</p>
          <p>
            The graph tool rounds the crossing coordinates to {graph.intersectionDigits ?? 2}{" "}
            decimal places.
          </p>
          <div className="flex flex-wrap items-end gap-2">
            {([0, 1] as const).map((index) => (
              <label key={index} className="w-36 space-y-1">
                <span className="block">{index === 0 ? "Lower x-bound" : "Upper x-bound"}</span>
                <input
                  className={inputClass}
                  type="number"
                  step="any"
                  min={graph.domain[0]}
                  max={graph.domain[1]}
                  value={intersectionBounds[index]}
                  disabled={!interactive}
                  onChange={(event) => {
                    const next: [string, string] = [...intersectionBounds];
                    next[index] = event.target.value;
                    setIntersectionBounds(next);
                    setIntersectionMessage("");
                  }}
                />
              </label>
            ))}
            <button
              type="button"
              className={toolButton}
              disabled={!interactive}
              onClick={markGraphIntersection}
            >
              Mark crossing on graph
            </button>
          </div>
          {intersectionMessage && <p role="status">{intersectionMessage}</p>}
        </section>
      )}
    </figure>
  );

  if (teaching)
    return (
      <>
        {chart}
        {fixedStatisticsDiagram}
        {normalRegion && <NormalCurve region={normalRegion} />}
        {displayAngle && <StandardPositionAngle {...displayAngle} />}
      </>
    );

  const fieldInputs = visibleFields.map((field) => {
    const graphChoices = plotInequality
      ? inequalityChoices[field.id]
      : interval
        ? intervalChoices[field.id]
        : undefined;
    // A closed select can hide the end of a long answer on a phone.
    const choices =
      graphChoices ??
      (field.options?.some((choice) => choice.length > "Choose an answer".length)
        ? field.options
        : undefined);
    const example =
      saved || choices || field.options || field.reviewText
        ? undefined
        : answerExample(field.label, prompt);
    const exampleId = `${id}-example-${field.id}`;
    // A previous text answer may not match any value in the new radio or select options.
    const options = graphChoices ?? field.options;
    const savedText = receipt && answers[field.id];
    const showText =
      savedText &&
      options &&
      !options.some((choice) => (graphChoices ? choice.toLowerCase() : choice) === savedText);
    return choices && !showText ? (
      <fieldset
        key={field.id}
        aria-invalid={invalid(field.id)}
        className="aria-invalid:border-l-4 aria-invalid:border-destructive aria-invalid:pl-3"
        aria-describedby={correctParts.has(field.id) ? `${id}-grade-${field.id}` : undefined}
      >
        <legend className="font-medium">
          <MathText text={field.label} />
        </legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {choices.map((choice, index) => {
            const value = graphChoices ? choice.toLowerCase() : choice;
            const checked = answers[field.id] === value;
            return (
              <label className="flex min-h-11 min-w-0 items-center gap-2 pr-2" key={choice}>
                <input
                  type="radio"
                  id={(answers[field.id] ? checked : index === 0) ? `${id}-${field.id}` : undefined}
                  name={`${id}-${field.id}`}
                  value={value}
                  checked={checked}
                  onChange={(event) => update(field.id, event.target.value)}
                />
                <span className="[overflow-wrap:anywhere]">
                  <MathText text={choice} />
                </span>
              </label>
            );
          })}
        </div>
        {mark(field.id)}
        {mode === "guided" && field.hint && (
          <details className="text-sm">
            <summary className={hintSummary}>
              Hint for <MathText text={field.label} />
            </summary>
            <p>{field.hint}</p>
          </details>
        )}
      </fieldset>
    ) : (
      <div className="space-y-1" key={field.id}>
        <label className="block font-medium" htmlFor={`${id}-${field.id}`}>
          <MathText text={field.label} />
        </label>
        {showText ? (
          <output
            id={`${id}-${field.id}`}
            className="block whitespace-pre-wrap [overflow-wrap:anywhere]"
          >
            {savedText}
          </output>
        ) : field.options ? (
          <select
            id={`${id}-${field.id}`}
            className={inputClass}
            aria-invalid={invalid(field.id)}
            aria-describedby={correctParts.has(field.id) ? `${id}-grade-${field.id}` : undefined}
            value={answers[field.id] ?? ""}
            onChange={(event) => update(field.id, event.target.value)}
          >
            <option value="" disabled>
              Choose an answer
            </option>
            {field.options.map((choice) => (
              <option key={choice} value={choice}>
                {choice}
              </option>
            ))}
          </select>
        ) : field.reviewText ? (
          <textarea
            id={`${id}-${field.id}`}
            className={inputClass}
            aria-invalid={invalid(field.id)}
            rows={3}
            value={answers[field.id] ?? ""}
            maxLength={240}
            onChange={(event) => update(field.id, event.target.value)}
          />
        ) : (
          <input
            id={`${id}-${field.id}`}
            className={inputClass}
            {...mathInputProps}
            aria-invalid={invalid(field.id)}
            aria-describedby={
              correctParts.has(field.id)
                ? `${id}-grade-${field.id}`
                : example
                  ? exampleId
                  : undefined
            }
            value={answers[field.id] ?? ""}
            maxLength={240}
            onChange={(event) => update(field.id, event.target.value)}
            readOnly={Boolean(verification && showVerification && field.id === fields[0]?.id)}
          />
        )}
        {example && (
          <p id={exampleId} className="text-sm text-muted-foreground">
            {example}
          </p>
        )}
        {field.reviewText && saved ? <span>Written response saved.</span> : mark(field.id)}
        {mode === "guided" && field.hint && (
          <details className="text-sm">
            <summary className={hintSummary}>
              Hint for <MathText text={field.label} />
            </summary>
            <p>{field.hint}</p>
          </details>
        )}
      </div>
    );
  });
  const tableIds = new Set(table?.rows.map(({ fieldId }) => fieldId));
  const firstTableField = visibleFields.findIndex(({ id: fieldId }) => tableIds.has(fieldId));
  const constructionIds = new Set([
    ...(graph?.functionFields ?? []),
    ...exponentialFunctions.flatMap(({ fieldId, domainFieldId }) =>
      domainFieldId ? [fieldId, domainFieldId] : [fieldId],
    ),
    ...radicalFunctions.flatMap(({ fieldId, domainFieldId }) =>
      domainFieldId ? [fieldId, domainFieldId] : [fieldId],
    ),
    ...logarithmicFunctions.map(({ fieldId }) => fieldId),
    ...rationalFunctions.map(({ fieldId }) => fieldId),
    ...rationalAsymptotes.map(({ fieldId }) => fieldId),
    ...rationalHoles.flatMap(({ xFieldId, yFieldId }) => [xFieldId, yFieldId]),
    ...(graph?.horizontalTargetField ? [graph.horizontalTargetField] : []),
  ]);
  const firstResultField = visibleFields.findIndex(
    ({ id: fieldId }) => !constructionIds.has(fieldId),
  );
  const primaryInputs =
    rationalGraph && !table
      ? fieldInputs.filter((_, index) => constructionIds.has(visibleFields[index].id))
      : (restrictedFunctions.length && !table) || polygonMode
        ? fieldInputs
        : quadraticTable
          ? fieldInputs.slice(0, 2)
          : zeroTool
            ? fieldInputs.filter((_, index) =>
                ["height", "left-bound", "right-bound"].includes(visibleFields[index].id),
              )
            : table && firstTableField >= 0
              ? fieldInputs.slice(0, firstTableField)
              : constructionIds.size && firstResultField >= 0
                ? fieldInputs.slice(0, firstResultField)
                : graph?.coordinateEntry
                  ? []
                  : fieldInputs;
  const finalInputs =
    rationalGraph && !table
      ? fieldInputs.filter((_, index) => !constructionIds.has(visibleFields[index].id))
      : (restrictedFunctions.length && !table) || polygonMode
        ? []
        : zeroTool
          ? fieldInputs.filter(
              (_, index) =>
                !["height", "left-bound", "right-bound"].includes(visibleFields[index].id),
            )
          : table && firstTableField >= 0
            ? fieldInputs.filter(
                (_, index) => index >= firstTableField && !tableIds.has(visibleFields[index].id),
              )
            : quadraticTable
              ? fieldInputs.slice(2)
              : constructionIds.size && firstResultField >= 0
                ? fieldInputs.slice(firstResultField)
                : graph?.coordinateEntry
                  ? fieldInputs
                  : [];

  const extraPractice =
    mode === "practice" &&
    saved &&
    receipt?.attemptNumber === 1 &&
    !receipt.readOnly &&
    !receipt.superseded &&
    !receipt.followUp &&
    receipt.score > 0 &&
    receipt.score === receipt.maxScore &&
    receipt.parts.length === receipt.maxScore &&
    receipt.parts.every((part) => part.isCorrect) &&
    receipt.extraPractice;
  const canCorrect =
    restoreSubmission &&
    onSubmit &&
    saved &&
    receipt &&
    !receipt.readOnly &&
    !receipt.superseded &&
    receipt.score < receipt.maxScore;
  const review = receipt?.followUp ?? receipt;
  const practiceReview =
    review && (review.writtenReview || review.review) ? (
      <StudentReview
        key={receipt?.share?.submissionId ?? activityId}
        review={review}
        share={receipt?.share}
        onSharing={(pending) => {
          savingStep.current = pending;
          setSharing(pending);
        }}
      />
    ) : null;

  return (
    <form
      ref={form}
      id={optionalCheck ? `exercise-${activityId}` : undefined}
      tabIndex={optionalCheck ? -1 : undefined}
      className="space-y-4"
      onKeyDown={(event) => {
        // Enter in one field must not submit unfinished work or move the student to another field.
        if (event.key === "Enter" && !complete && event.target instanceof HTMLInputElement)
          event.preventDefault();
      }}
      onSubmit={(event) => {
        void submit(event);
      }}
    >
      {saved && (
        <p
          ref={scorePanel}
          role="status"
          tabIndex={-1}
          className="scroll-mt-24 rounded-lg bg-secondary px-4 py-3 text-xl font-semibold text-secondary-foreground"
        >
          {receipt
            ? `Result · ${outcomeText(receipt.score, receipt.maxScore)}`
            : "Responses submitted."}
          {receipt?.superseded && " A newer answer is saved. Reload the lesson to see it."}
          {mode === "practice" && practiceOnly && (
            <span className="block text-base font-normal">
              This exercise is for practice only. It gives no automatic mastery credit.
            </span>
          )}
        </p>
      )}
      {extraPractice && (
        <details className="space-y-2 rounded-lg border p-4 [overflow-wrap:anywhere]">
          <summary className="cursor-pointer py-2 font-medium text-primary">
            Practice with a different problem
          </summary>
          <p>Try this optional problem on paper. It gives no extra credit.</p>
          <p>{extraPractice.problem}</p>
          <details>
            <summary className="cursor-pointer py-2 font-medium text-primary">
              Show the solution
            </summary>
            <p>{extraPractice.solution}</p>
          </details>
        </details>
      )}
      {prompt && (
        <LessonMarkdownRenderer
          content={unorderedCycle ? prompt.replace(/ in order\.$/, ".") : prompt}
        />
      )}
      {fixedStatisticsDiagram}
      {angleDrawing && (
        <StandardPositionAngle
          angle={(() => {
            const angle = degreeInput(answers[angleDrawing.angleFieldId]);
            return Math.abs(angle) < 360 ? angle : undefined;
          })()}
          revolutions={(() => {
            if (!angleDrawing.revolutionsFieldId) return undefined;
            const turns = lesson11NumericInput(answers[angleDrawing.revolutionsFieldId]);
            return Number.isInteger(turns) ? turns : undefined;
          })()}
          onChange={
            canEdit ? (angle) => update(angleDrawing.angleFieldId, String(angle)) : undefined
          }
        />
      )}
      {chartBuilder && (
        <FrequencyChart
          axes={chartBuilder}
          heights={chartBuilder.resultFieldIds.map((field) => {
            const value = lesson11NumericInput(answers[field]);
            return Number.isFinite(value) && value >= 0 ? value : undefined;
          })}
          label={chartBuilder.kind === "histogram" ? "Your histogram" : "Your probability bars"}
          showTable
        />
      )}
      {standardNormalTable && <StandardNormalTable />}
      {normalCdf && (
        <section
          id={id + "-normal"}
          tabIndex={-1}
          className="space-y-2 rounded-lg border p-3"
          aria-label="Normal probability calculator"
        >
          <p className="text-sm">
            Enter the score bounds and select the shaded region. Then run normalcdf.
          </p>
          <NormalCurve region={selectedNormalRegion} />
          <button
            type="button"
            className={toolButton}
            disabled={!canEdit || !selectedNormalRegion}
            onClick={() => setCalculatedNormal(true)}
          >
            Run normalcdf
          </button>
          {readyNormal && selectedNormalRegion && (
            <p role="status">Area {areaBetweenNormalBounds(selectedNormalRegion).toFixed(5)}</p>
          )}
        </section>
      )}
      {probabilitySimulation && (
        <div id={id + "-simulation"} tabIndex={-1}>
          <PracticeSimulation
            setup={probabilitySimulation}
            result={simulationResult}
            trialsPerRun={
              simulationModel?.kind === "bernoulli" ? simulationModel.trialsPerRun : undefined
            }
            enabled={
              canEdit &&
              probabilitySimulation.requiredFields.every((field) => answers[field]?.trim())
            }
            onRun={() => changeSimulation(crypto.getRandomValues(new Uint32Array(1))[0])}
          />
        </div>
      )}
      {readStatus === "loading" && <p role="status">Loading saved responses…</p>}
      {(readStatus === "error" || readStatus === "sign-in") && (
        <div role="alert">
          <p>
            {readStatus === "sign-in"
              ? signInMessage("Retry loading")
              : "We could not load your saved responses."}
          </p>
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
      {correction && (
        <p role="status">
          Previous result · {outcomeText(correction.score, correction.maxScore)}. Check your work
          and submit your changes.
          {!calculatorReady && " Run the calculator again before you submit."}
        </p>
      )}
      <fieldset className="space-y-4" disabled={!canEdit}>
        <legend className="font-semibold">Your responses</legend>
        {populationStatistics && (
          <PopulationStatisticsTool
            idPrefix={id}
            lists={populationStatistics}
            answers={answers}
            canEdit={canEdit}
            restored={Boolean(receipt)}
            grades={correctParts}
            onChange={update}
            onCalculate={(id, ready) =>
              setCalculatedLists((current) => ({ ...current, [id]: ready }))
            }
          />
        )}
        {!saved &&
          needsPowerHelp(
            visibleFields.flatMap((field) => (field.options ? [] : field.label)),
            prompt,
          ) && (
            <p className="text-sm text-muted-foreground">
              Type powers as x^2 and roots as sqrt(2).
            </p>
          )}
        {!saved &&
          needsExactHelp(
            visibleFields.flatMap((field) => (field.options ? [] : field.label)),
            prompt,
          ) && (
            <p className="text-sm text-muted-foreground">
              Do not round. Enter a repeating decimal as a fraction, for example 2/3.
            </p>
          )}
        {verification && showVerification && <LessonMarkdownRenderer content={verification} />}
        {primaryInputs}
        {verification && !showVerification && (
          <button
            id={id + "-verify"}
            type="button"
            className={toolButton}
            disabled={!Number.isFinite(lesson11NumericInput(answers[fields[0]?.id]))}
            onClick={() => setShowVerification(true)}
          >
            Continue to exact calculation
          </button>
        )}
        {quadraticTable && (
          <fieldset className="space-y-3">
            <legend className="font-medium">
              Choose two different integer offsets from 1 to 3
            </legend>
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
                    id={index === 0 ? id + "-offsets" : undefined}
                    aria-invalid={invalid("offsets")}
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
                  {rowKeys.map((key, index) => (
                    <tr key={key} className="border-b">
                      <th scope="row">
                        {independentTable ? (
                          <input
                            className={inputClass}
                            id={id + "-" + tableCell("inputs", index)}
                            aria-invalid={invalid(tableCell("inputs", index))}
                            aria-label={`Input x for row ${index + 1}`}
                            {...mathInputProps}
                            maxLength={40}
                            value={studentInputs[index] ?? ""}
                            onChange={(event) =>
                              setStudentInputs((all) => ({ ...all, [index]: event.target.value }))
                            }
                          />
                        ) : (
                          key
                        )}
                      </th>
                      <td>
                        <input
                          className={inputClass}
                          id={id + "-" + tableCell("table", index)}
                          aria-invalid={invalid(tableCell("table", index))}
                          aria-label={
                            independentTable
                              ? `Output for row ${index + 1}`
                              : `Output at x = ${key}`
                          }
                          {...mathInputProps}
                          maxLength={40}
                          value={outputs[key] ?? ""}
                          onChange={(event) =>
                            setOutputs((all) => ({ ...all, [key]: event.target.value }))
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
                <th scope="col" className="whitespace-nowrap pe-3">
                  Input
                </th>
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
        <div id={id + "-calculator"} tabIndex={-1} className="space-y-4 empty:hidden">
          {familyRegression &&
            (points.length === plotCount ? (
              <>
                <ModelFamilyRegressionControls
                  candidates={familyRegression.families}
                  fits={modelFits}
                  chosenFamily={modelFamily}
                  evaluationConfig={modelEvaluation}
                  coefficientPlaces={familyRegression.coefficientPlaces}
                  computedResult={modelEstimate}
                  onFit={(family) => {
                    setRanModelFamilies((current) =>
                      current.includes(family) ? current : [...current, family],
                    );
                  }}
                  onSelect={(family) => {
                    update("model-family", family);
                    setEvaluatedModel(false);
                  }}
                  onEvaluate={() => setEvaluatedModel(true)}
                />
                {mark("model-family")}
              </>
            ) : (
              <p>Plot all observations before you run the model fits.</p>
            ))}
          {regression && (
            <PolynomialRegressionControls
              fits={fits}
              degree={selectedDegree}
              forecastX={regression.forecastX}
              showEstimate={showEstimate || saved}
              onFit={(degree) => {
                const result = fitPolynomialRegression(regression.points, degree);
                if (!result) return;
                setFits((previous) => ({ ...previous, [degree]: result }));
                setFitDegree(degree);
                setShowEstimate(false);
              }}
              onEstimate={() => setShowEstimate(true)}
            />
          )}
          {zeroTool && (
            <div className="space-y-2">
              <button
                type="button"
                className={toolButton}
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
        </div>
        {finalInputs}
      </fieldset>
      {!saved && canEdit && !complete && answerParts.length > 1 && (
        <p className="text-sm">
          {answerParts.length - missingParts.length} of {answerParts.length} parts complete.
        </p>
      )}
      {showMissing && canEdit && !complete && (
        <div className="space-y-2 rounded-lg border border-destructive p-3">
          <p role="alert" className="font-semibold">
            Complete these parts. Then submit your answers.
          </p>
          <ul className="flex flex-wrap gap-2">
            {missingParts.map(({ label, target }) => (
              <li key={label + target}>
                <button
                  type="button"
                  className={toolButton + " text-left"}
                  aria-label={"Go to " + label}
                  onClick={() => openPart(target)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!saved && (
        <button
          className="min-h-11 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-60"
          type="submit"
          disabled={sending || submissionBlocked || readStatus !== "ready"}
        >
          {sending
            ? "Sending…"
            : failure === "retry" || failure === "sign-in"
              ? "Retry submission"
              : "Submit"}
        </button>
      )}
      {correction && canEdit && (
        <button
          type="button"
          className="block min-h-11 underline"
          onClick={() => {
            focusScore.current = true;
            setReceipt(correction);
            setCorrection(undefined);
            setSaved(true);
            onCorrectionChange?.(false);
          }}
        >
          Discard correction
        </button>
      )}
      {canCorrect && (
        <div className="space-y-2">
          <p>
            Try the same exercise again. This correction gives practice only. Your previous result
            stays in the record.
          </p>
          <button
            type="button"
            className="min-h-11 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground"
            disabled={sharing || checking}
            onClick={correctAnswers}
          >
            Correct my answers
          </button>
          {onOpenExample && (
            <button
              type="button"
              className="block min-h-11 text-left text-primary underline underline-offset-4"
              disabled={sharing || checking}
              onClick={onOpenExample}
            >
              See the matching worked example
            </button>
          )}
        </div>
      )}
      {failure && (
        <p role="alert">
          {failure === "changed"
            ? LESSON_PRACTICE_CHANGED
            : failure === "stale"
              ? LESSON_ANSWER_CHANGED
              : failure === "sign-in"
                ? signInMessage("Retry submission")
                : "We could not save your responses. Try again."}
        </p>
      )}
      {mode === "practice" && !receipt?.superseded && receipt?.comparison && (
        <AttemptComparison comparison={receipt.comparison} />
      )}
      {mode === "practice" && !receipt?.superseded && (
        <StepProgress
          steps={receipt?.stepProgress}
          student={saved && !receipt?.readOnly}
          onChecking={setChecking}
        />
      )}
      {mode === "practice" &&
        !receipt?.superseded &&
        (receipt?.followUp ? (
          <details key={activityId}>
            <summary className="cursor-pointer py-2 font-medium text-primary">
              Practice with a different problem
            </summary>
            <p className="mb-3">
              Use this optional practice to check a step from your first attempt. It gives no extra
              credit.
            </p>
            {practiceReview}
          </details>
        ) : (
          practiceReview
        ))}
      {canCorrect &&
        mode === "practice" &&
        anglePractice &&
        receipt.parts.some(
          (part) => part.partId === "reference-angle" && part.isCorrect === false,
        ) && (
          <a className="block min-h-11 py-2 text-primary underline" href={anglePractice}>
            Check the reference angle (optional)
          </a>
        )}
      {canCorrect && mode === "practice" && (practiceReview || !!receipt.stepProgress?.length) && (
        <button
          type="button"
          className="min-h-11 font-medium text-primary underline underline-offset-4"
          disabled={sharing || checking}
          onClick={correctAnswers}
        >
          Return to my answers
        </button>
      )}
      {optionalCheck &&
        restoreSubmission &&
        mode === "practice" &&
        saved &&
        receipt &&
        !receipt.readOnly && (
          <button
            type="button"
            className="block text-left underline"
            onClick={() => {
              const summary = document.getElementById("optional-practice-" + optionalCheck.number);
              const panel = summary?.closest("details");
              if (panel) {
                panel.open = true;
                if (form.current) onOpenCheck?.(optionalCheck.number - 1, "#" + form.current.id);
              }
              summary?.focus();
            }}
          >
            Practice this step · {optionalCheck.title}
          </button>
        )}
      {receipt?.readOnly && !receipt.superseded && <p role="status">{LESSON_PRACTICE_CHANGED}</p>}
    </form>
  );
}
