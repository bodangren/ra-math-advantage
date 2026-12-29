import { SemiLogGraph, type SemiLogData } from "./SemiLogGraph";
import { PolynomialGraph } from "./PolynomialGraph";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { AssessmentParams } from "./AssessmentForms";

type Params = AssessmentParams & { standard?: string };
export type WaveData = { points: number[][]; pi: boolean };
type Question = {
  wave?: WaveData;
  prompt: string;
  solution: string;
  graph?: { xLabel: string; yLabel: string } & (
    | SemiLogData
    | { points: number[][] }
    | { coefficients: number[]; min: number; max: number; tails: boolean }
    | { centerX: number; centerY: number; scale: number }
    | { start: number; quarter: number; midline: number; offset: number; wave?: WaveData }
  );
};
type Check = {
  title: string;
  lesson: string;
  // A null row identifies a separate written exercise check in Integrated Math 3.
  row?: number | null;
  creditNote?: string;
  teaching?: { worked: string; hint: string; prompt?: string; solution?: string };
  criteria: string;
  check: string;
  help: string;
  entry: Question;
  return: Question;
  confirmation: Question;
};
type Reference = { lesson: string; source: string; note: string };
type Original = { prompt: string; solution: string; criteria: string };
const stages = {
  entry: "Direct entry",
  return: "Return after help",
  confirmation: "Independent confirmation",
};
const root = "/teacher/assessments";
const path = (code: string, base = root) => base + "?standard=" + code;
function angleLabel(x: number) {
  if (!x) return "0";
  const n = Math.abs(x);
  const denominator = Number.isInteger(n) ? 1 : Number.isInteger(n * 2) ? 2 : 4;
  const k = n * denominator;
  return (
    (x < 0 ? "−" : "") + (k === 1 ? "" : k) + "π" + (denominator === 1 ? "" : "/" + denominator)
  );
}

// Each marked input advances one quarter of a cycle.
export function WaveGraph({ wave }: { wave: WaveData }) {
  const [[start, first], [secondX, second]] = wave.points;
  const values = wave.points.map(([, y]) => y);
  const midline = (Math.min(...values) + Math.max(...values)) / 2;
  return (
    <QuestionGraph
      graph={{
        start,
        quarter: secondX - start,
        midline,
        offset: (first === midline ? second : first) - midline,
        wave,
        xLabel: wave.pi ? "Input (radians)" : "Input",
        yLabel: "Output",
      }}
    />
  );
}
// Describe the position between grid lines without giving the teacher's exact readings.
function verticalReading(value: number) {
  const lower = Math.floor(value / 10) * 10;
  const gap = value - lower;
  if (gap === 0) return lower;
  if (gap === 1) return "just above " + lower;
  if (gap === 9) return "just below " + (lower + 10);
  const position =
    gap < 4
      ? "about a quarter"
      : gap > 6
        ? "about three quarters"
        : gap === 5
          ? "halfway"
          : "about halfway";
  return position + " from " + lower + " to " + (lower + 10);
}

function QuestionGraph({ graph }: { graph: NonNullable<Question["graph"]> }) {
  if ("logBase" in graph) return <SemiLogGraph graph={graph} />;
  if ("coefficients" in graph) return <PolynomialGraph graph={graph} />;
  const { xLabel, yLabel } = graph;
  const series = "points" in graph;
  const ticks = series ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4];
  const x = (i: number) => 40 + (series ? 52 : 78) * i;
  const y = (i: number) => 232 - (series ? 34 : 51) * i;
  const xTick = (i: number) =>
    series ? i : "centerX" in graph ? graph.centerX + 4 * (i - 2) : graph.start + i * graph.quarter;
  const yTick = (i: number) =>
    series
      ? 10 * i
      : "centerY" in graph
        ? graph.centerY + (i - 2) * Math.abs(graph.scale)
        : graph.midline + ((i - 2) * Math.abs(graph.offset)) / 2;
  const wave = "wave" in graph ? graph.wave : undefined;
  const readings = series
    ? graph.points.map(([a, b]) => "(" + a + ", " + verticalReading(b) + ")")
    : "centerX" in graph
      ? [-2, 0, 2].map(
          (t) => "(" + (graph.centerX + t ** 3) + ", " + (graph.centerY + t * graph.scale) + ")",
        )
      : [1, 0, -1, 0, 1].map(
          (sign, i) => "(" + xTick(i) + ", " + (graph.midline + sign * graph.offset) + ")",
        );
  const description = wave
    ? "Sinusoidal graph. Marked points in order are " +
      wave.points.map(([a, b]) => "(" + (wave.pi ? angleLabel(a) : a) + ", " + b + ")").join(", ") +
      "."
    : yLabel + " plotted against " + xLabel + ". Points in order are " + readings.join(", ") + ".";
  const startsAtMidline = "midline" in graph && wave?.points[0][1] === graph.midline;
  const points = series
    ? graph.points.map(([a, b]) => [x(a), y(b / 10)])
    : Array.from({ length: 129 }, (_, i) => {
        if ("centerX" in graph) {
          // Parameterize by the root so that the curve stays smooth near the vertical tangent.
          const t = i / 32 - 2;
          return [x(2 + t ** 3 / 4), y(2 + Math.sign(graph.scale) * t)];
        }
        const ordinate = startsAtMidline ? Math.sin : Math.cos;
        return [x(i / 32), y(2 + 2 * Math.sign(graph.offset) * ordinate((i * Math.PI) / 64))];
      });
  return (
    <svg
      viewBox="0 0 378 277"
      role="img"
      aria-label={description}
      className="w-full max-w-md text-foreground print:max-w-xs"
      fill="currentColor"
      fontSize="14"
    >
      <text x="40" y="16">
        {yLabel}
      </text>
      {ticks.map((i) => (
        <g key={i}>
          <path
            d={`M${x(i)} 28v204 M40 ${y(i)}h312`}
            stroke="currentColor"
            opacity={i === 0 ? 1 : 0.32}
          />
          <text x="31" y={y(i) + 5} textAnchor="end">
            {yTick(i)}
          </text>
          <text x={x(i)} y="249" textAnchor="middle">
            {wave?.pi ? angleLabel(xTick(i)) : xTick(i)}
          </text>
        </g>
      ))}
      <text x="196" y="272" textAnchor="middle">
        {xLabel}
      </text>
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        points={points.map((point) => point.join(",")).join(" ")}
      />
      {wave &&
        ticks.map((i) => <circle key={i} cx={points[i * 32][0]} cy={points[i * 32][1]} r="4" />)}
      {series && points.map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="3.5" />)}
    </svg>
  );
}

export function renderStandardCheck(
  { standard, form = "entry", view = "questions", block }: Params,
  course: string,
  checks: Record<string, Check>,
  assessments = root,
) {
  if (
    block !== undefined ||
    typeof standard !== "string" ||
    !Object.prototype.hasOwnProperty.call(checks, standard) ||
    (form !== "entry" && form !== "return" && form !== "confirmation") ||
    (view !== "questions" && view !== "key")
  )
    notFound();
  const item = checks[standard];
  const question = item[form];
  const teaching = form === "entry" ? item.teaching : undefined;
  const key = view === "key";
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-6 py-10 leading-relaxed [overflow-wrap:anywhere] print:p-0 print:space-y-3">
      <nav
        aria-label="Standard checks"
        className="print:hidden flex flex-wrap gap-x-5 gap-y-3 underline"
      >
        <Link href={assessments + "#standards"}>All checks</Link>
        {Object.entries(stages).map(([stage, name]) => (
          <Link
            key={stage}
            aria-current={form === stage ? "page" : undefined}
            className="aria-[current=page]:font-bold"
            href={path(standard, assessments) + "&form=" + stage + (key ? "&view=key" : "")}
          >
            {name}
          </Link>
        ))}
        <Link href={path(standard, assessments) + "&form=" + form + (key ? "" : "&view=key")}>
          {key ? "Open student copy" : "Open teacher key"}
        </Link>
      </nav>
      <p className="print:hidden">
        {!key && item.creditNote && <strong>{item.creditNote} </strong>}
        Review this draft before you print it from your browser.{" "}
        {key ? "Keep this key private." : "Give students the printed question only."}
      </p>
      <p className="font-semibold">
        {course} · {standard === String(item.row) ? item.lesson : standard} ·{" "}
        {key ? "Teacher key" : "Student copy"}
      </p>
      <h1 className="font-display text-2xl">
        {item.title} · {stages[form]}
      </h1>
      {!key && (
        <>
          <p>Name ________________________ &nbsp; Date ____________</p>
          <p>Use separate paper. Show your reasoning. Label all graphs and include units.</p>
        </>
      )}
      <p className="whitespace-pre-line">{question.prompt}</p>
      {question.wave && <WaveGraph wave={question.wave} />}
      {question.graph && <QuestionGraph graph={question.graph} />}
      {key && (
        <>
          <h2 className="font-display text-lg font-semibold">Solution</h2>
          <p>{question.solution}</p>
          <h2 className="font-display text-lg font-semibold">Evidence to check</h2>
          <p>{item.criteria}</p>
          {item.row === null && (
            <p>
              <strong>{item.creditNote}</strong> It does not change the score or mastery evidence
              from the original Independent submission.{" "}
              {form === "entry"
                ? "Give this problem without hints. Check each step before you offer help."
                : form === "return"
                  ? "Check only the steps in the return problem. It can repeat earlier practice. Give a fresh problem on another day."
                  : "Check this problem without help. Replace it if the student has seen it before."}
            </p>
          )}
          {(!teaching || teaching.prompt) && (
            <>
              <h2 className="font-display text-lg font-semibold">Check one step · {item.lesson}</h2>
              <p>{item.check}</p>
              <p>{item.help}</p>
            </>
          )}
          {teaching && (
            <section className="space-y-2 border-t pt-4">
              <h2 className="font-display text-lg font-semibold">Worked example</h2>
              <p>{teaching.worked}</p>
              <h2 className="font-display text-lg font-semibold">
                Guided practice{!teaching.prompt && " · " + item.lesson}
              </h2>
              <p>Ask for each step before giving the hint. Record any help separately.</p>
              <p>{teaching.prompt ?? item.check}</p>
              <p>
                <strong>Hint</strong> · {teaching.hint}
              </p>
              <p>
                <strong>Teacher check</strong> · {teaching.solution ?? item.help}
              </p>
              <p>
                Use Return after help for a different problem. Keep Independent confirmation for
                another day.
              </p>
            </section>
          )}
          <p>
            Keep correct work. Review only the missed operation. Check a new problem without help
            {form === "confirmation" && " on another day"} before you record a decision.
          </p>
          {form === "confirmation" && (
            <p>
              <strong>Teacher decision</strong> · Review any later work that conflicts with this
              result.{" "}
              {item.row === null
                ? "Use this result to choose the next practice problem."
                : "Decide which practice the student may skip and which work remains. This check gives no automatic credit."}
            </p>
          )}
        </>
      )}
    </article>
  );
}

const areas = {
  A: "Algebra",
  F: "Functions",
  G: "Geometry",
  N: "Number and quantity",
  S: "Statistics and probability",
};

export function renderStandardReview(
  params: Params,
  course: string,
  review: Record<string, Reference>,
  checks: Record<string, Check>,
  forms: Record<string, { initial: Original; retake: Original }>,
  paper: (slug: string) => Original,
  assessments = root,
) {
  const { standard, form, view, block } = params;
  if (standard === undefined)
    return (
      <section
        id="standards"
        className="mx-auto max-w-4xl space-y-5 px-6 pb-12 [overflow-wrap:anywhere]"
      >
        <h2 className="font-display text-3xl">Common Core checks</h2>
        <p>Check existing work before you give an extra question.</p>
        <details>
          <summary className="cursor-pointer py-2.5 font-semibold underline">
            How to review the evidence
          </summary>
          <p>
            Open one of the {Object.keys(review).length} standards to review the question, key and
            scoring guidance. Keep test questions and keys private.
          </p>
          <p>
            Use an extra check if a student has seen only a worked example or still needs to show
            part of the standard. Check independent work and any help before you record a decision
            in Student progress. These checks do not change placement.
          </p>
        </details>
        {Object.entries(areas).map(([prefix, area]) => (
          <details key={prefix} className="card-surface px-4">
            <summary className="cursor-pointer py-3 font-semibold">{area}</summary>
            <ul className="divide-y divide-border">
              {Object.entries(review)
                .filter(([code]) => code.startsWith(prefix + "-"))
                .map(([code, ref]) => (
                  <li key={code}>
                    <Link
                      href={path(code, assessments) + "&form=review&view=key"}
                      className="flex flex-wrap gap-x-5 py-3 underline"
                    >
                      <strong className="min-w-28">{code}</strong>
                      <span>
                        Lesson {ref.lesson} ·{" "}
                        {ref.source === "paper"
                          ? "Independent work"
                          : ref.source === "initial"
                            ? "Initial test"
                            : "Retake"}
                      </span>
                      {Object.prototype.hasOwnProperty.call(checks, code) && (
                        <span className="font-semibold">Extra checks</span>
                      )}
                    </Link>
                  </li>
                ))}
            </ul>
          </details>
        ))}
      </section>
    );
  if (form !== "review") return renderStandardCheck(params, course, checks, assessments);
  if (
    typeof standard !== "string" ||
    !Object.prototype.hasOwnProperty.call(review, standard) ||
    view !== "key" ||
    block !== undefined
  )
    notFound();
  const { lesson, source, note } = review[standard];
  const slug = "module-" + lesson.replace(".", "-lesson-");
  const task =
    source === "paper"
      ? paper(slug)
      : source === "initial" || source === "retake"
        ? forms[slug]?.[source]
        : undefined;
  if (!task) notFound();
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-6 py-10 leading-relaxed [overflow-wrap:anywhere] print:p-0 print:space-y-3">
      <nav className="underline print:hidden">
        <Link href={assessments + "#standards"}>All checks</Link>
      </nav>
      <p className="font-semibold">{course} · Teacher review · Keep private</p>
      <h1 className="font-display text-2xl">
        {standard} · Lesson {lesson}
      </h1>
      <h2 className="font-semibold">
        {source === "paper" ? "Independent work" : source === "initial" ? "Initial test" : "Retake"}
      </h2>
      <p className="whitespace-pre-line">{task.prompt}</p>
      <h2 className="font-semibold">Solution and checks</h2>
      <p>{task.solution}</p>
      <p>{task.criteria.replace(/\b(?:\d+|one|two) points? for /gi, "Check for ")}</p>
      <h2 className="font-semibold">What to check before recording mastery</h2>
      <p>{note}</p>
      {Object.prototype.hasOwnProperty.call(checks, standard) && (
        <section className="space-y-3">
          <h2 className="font-semibold">Extra checks · {checks[standard].title}</h2>
          <p>
            Try direct entry without hints. If a step is wrong, use the short question in the key.
            Review that step. Give the return question after instruction. Check a fresh problem
            without help on a separate occasion.
          </p>
          <nav
            aria-label="Extra checks"
            className="flex flex-wrap gap-x-5 gap-y-3 underline print:hidden"
          >
            {Object.entries(stages).map(([stage, name]) => (
              <Link
                key={stage}
                href={path(standard, assessments) + (stage === "entry" ? "" : "&form=" + stage)}
              >
                {name}
              </Link>
            ))}
          </nav>
        </section>
      )}
    </article>
  );
}
