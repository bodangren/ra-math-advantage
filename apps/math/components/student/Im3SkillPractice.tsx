"use client";
import { outcomeText } from "@/lib/practice/outcome";
import Link from "next/link";
import { AnswerFields, useFormReady } from "./AnswerFields";
import { LocalTime } from "./LocalTime";
import { PolarPlot } from "./PolarPlot";
import { useState, useRef } from "react";
import { numericAnswer } from "@math-platform/practice-core";
import type { publicProblem, checkProblem, im3SkillSets } from "@/lib/practice/im3-skills";

type Question = NonNullable<ReturnType<typeof publicProblem>>;
type SetData = Pick<
  (typeof im3SkillSets)[number],
  "id" | "title" | "lessons" | "prerequisiteTarget" | "prerequisiteSources"
> & {
  forms: Question[];
  earlier?: Question[];
};
type Result = NonNullable<ReturnType<typeof checkProblem>>;
type Point = [number, number];
const control =
  "block min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base";
export function Diagram({
  chart,
  answers,
}: {
  chart: NonNullable<Question["chart"]>;
  answers: string[];
}) {
  const { points, kind, description } = chart;
  if (kind === "polar") return <PolarPlot chart={chart} answers={answers} />;
  if (kind === "rays") {
    // The form asks for the right rule first. Plot each ray only when both coefficients exist.
    const heights = points.map(([x], i) => {
      const j = i % 2 === 0 ? 2 : 0;
      const a = numericAnswer(answers[j] ?? "");
      const b = numericAnswer(answers[j + 1] ?? "");
      return a === undefined || b === undefined ? "" : String(a * x + b);
    });
    return <Diagram chart={{ ...chart, kind: "pieces" }} answers={[...heights, "Right"]} />;
  }
  if (kind === "steps" && chart.pieces) {
    const { middle, end } = chart.pieces;
    return (
      <div className="grid gap-3 md:grid-cols-2">
        <figure>
          <figcaption>Steps of g</figcaption>
          <Diagram chart={{ ...chart, pieces: undefined }} answers={answers} />
        </figure>
        <figure>
          <figcaption>Pieces of f</figcaption>
          <Diagram
            chart={{
              kind: "pieces",
              description: "The two pieces of f.",
              pieces: chart.pieces,
              points: [
                [middle, 0],
                [middle, 0],
                [end ? 0 : middle - 1, 0],
                [end ?? middle + 1, 0],
              ],
              inputStart: 0,
            }}
            answers={answers.slice(4, 8).concat(answers[3])}
          />
        </figure>
      </div>
    );
  }
  if (kind === "space") {
    const coords = answers.slice(0, 3).map(numericAnswer);
    const complete = coords.length === 3 && coords.every((v) => v !== undefined);
    const step = complete ? Math.max(1, Math.ceil(Math.max(...coords.map(Math.abs)) / 4)) : 1;
    // One tick along x, y or z projects to (20, 0), (11, −8) or (0, −20).
    const [x, y, z] = complete ? coords.map((v) => v / step) : [0, 0, 0];
    const px = 20 * x + 11 * y;
    const py = -8 * y - 20 * z;
    const label = complete
      ? `M (${coords.join(", ").replaceAll("-", "−")})`
      : "Enter all three coordinates to plot M.";
    return (
      <figure>
        <svg
          viewBox="-180 -130 360 260"
          className="mx-auto w-full max-w-lg"
          role="img"
          aria-label={description + " " + label}
          fill="currentColor"
        >
          <g stroke="currentColor" fill="none" opacity=".65">
            <path d="M-145 0H145m-6 -4 6 4 -6 4 M-132 96L132 -96l-8 1m8 -1 -3 7 M0 115V-115m-4 6 4 -6 4 6" />
            {[-4, -3, -2, -1, 1, 2, 3, 4].map((t) => (
              <path
                key={t}
                d={`M${20 * t} -3v6 M${11 * t - 2} ${-8 * t - 3}l4 6 M-3 ${-20 * t}h6`}
              />
            ))}
          </g>
          <text x="153" y="5">
            x
          </text>
          <text x="139" y="-97">
            y
          </text>
          <text x="9" y="-110">
            z
          </text>
          {complete && (
            <g className="text-primary">
              <path
                d={`M0 0H${20 * x}L${px} ${-8 * y}V${py}`}
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray="5 3"
                fill="none"
              />
              <circle cx={px} cy={py} r="5" fill="currentColor" />
              <text x={px + 7} y={py + 5} fill="currentColor">
                M
              </text>
            </g>
          )}
        </svg>
        <figcaption className="text-center">
          {label} {complete && `Each tick is ${step} ${step === 1 ? "unit" : "units"}.`}
        </figcaption>
      </figure>
    );
  }
  if (kind === "angle") {
    const sign = answers[0] === "Clockwise" ? -1 : 1;
    const degrees =
      sign *
      (360 * (numericAnswer(answers[1] ?? "") ?? 0) + (numericAnswer(answers[2] ?? "") ?? 0));
    const angle = (Math.max(-1440, Math.min(1440, degrees)) * Math.PI) / 180;
    const path = Array.from({ length: 161 }, (_, i) => {
      const r = 16 + 0.4 * i,
        t = (i * angle) / 160;
      return `${130 + r * Math.cos(t)},${110 - r * Math.sin(t)}`;
    });
    return (
      <svg
        viewBox="0 0 260 220"
        className="mx-auto max-w-sm"
        role="img"
        aria-label={description + " Current rotation is " + degrees + " degrees."}
      >
        <path stroke="currentColor" d="M20 110H240 M130 10V210" opacity=".5" />
        <text x="233" y="103" fill="currentColor">
          x
        </text>
        <text x="137" y="16" fill="currentColor">
          y
        </text>
        <polyline points={path.join(" ")} stroke="currentColor" strokeWidth="2" fill="none" />
        <line
          x1="130"
          y1="110"
          x2={130 + 93 * Math.cos(angle)}
          y2={110 - 93 * Math.sin(angle)}
          stroke="currentColor"
          strokeWidth="3"
        />
      </svg>
    );
  }
  const submitted = chart.inputStart !== undefined;
  const data: Point[] = submitted
    ? points.flatMap(([x], j) => {
        const y = numericAnswer(answers[j] ?? "");
        return y === undefined || Math.abs(y) > 100000 ? [] : [[x, y] as Point];
      })
    : points;
  const vertices = (chart.comparison?.length ?? 1) - 1;
  if (kind === "polygon") {
    if (chart.given) data.push(chart.given);
    const pairs = vertices - data.length;
    for (let i = 0; i < pairs; i++) {
      const a = numericAnswer(answers[2 * i] ?? "");
      const b = numericAnswer(answers[2 * i + 1] ?? "");
      if (a !== undefined && b !== undefined && Math.max(Math.abs(a), Math.abs(b)) <= 100000)
        data.push([a, b]);
    }
  }
  const boundary = kind === "steps" ? points[0][0] + 0.5 : 0;
  const closed = kind === "steps" && answers[2];
  const included = kind === "pieces" && answers[4];
  const xs =
    kind === "pieces"
      ? points.map(([x]) => x)
      : kind === "steps"
        ? [boundary - 1, boundary + 1]
        : [
            0,
            ...points.map(([x]) => x),
            ...data.map(([x]) => x),
            ...(chart.comparison ?? []).map(([x]) => x),
          ];
  const ys =
    (kind === "steps" || kind === "pieces") && data.length
      ? data.flatMap(([, y]) => [y - 0.5, y + 0.5])
      : [0, 1, ...data.map(([, y]) => y), ...(chart.comparison ?? []).map(([, y]) => y)];
  let x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.floor(Math.min(...ys)),
    y1 = Math.ceil(Math.max(...ys));
  if (kind === "polygon") {
    // Keep horizontal and vertical units equal so the image has the right shape.
    const scale = Math.max((x1 - x0) / 300, (y1 - y0) / 166);
    x0 = (x0 + x1 - 300 * scale) / 2;
    x1 = x0 + 300 * scale;
    y0 = (y0 + y1 - 166 * scale) / 2;
    y1 = y0 + 166 * scale;
  }
  const x = (v: number) => 44 + (300 * (v - x0)) / (x1 - x0);
  const y = (v: number) => 190 - (166 * (v - y0)) / (y1 - y0);
  const line = (ps: Point[]) => ps.map(([a, b]) => x(a) + "," + y(b)).join(" ");
  const ticks = (a: number, b: number) => {
    const step = Math.max(1, Math.ceil((b - a) / 10));
    const first = Math.ceil(a / step) * step;
    return Array.from({ length: Math.floor((b - first) / step) + 1 }, (_, j) => first + j * step);
  };
  const segments = chart.split ? [data.slice(0, chart.split), data.slice(chart.split)] : [data];
  return (
    <svg
      viewBox="0 0 380 218"
      className="mx-auto w-full max-w-lg"
      role="img"
      aria-label={
        submitted
          ? description +
            " " +
            data.map((p) => p.join(", ")).join(". ") +
            (closed ? ". " + closed + " step includes x = " + boundary + "." : "") +
            (included ? ". " + included + " piece includes x = " + chart.pieces!.middle + "." : "")
          : description
      }
    >
      {ticks(x0, x1).map((t) => (
        <g key={t}>
          <path d={`M${x(t)} 20V190`} stroke="currentColor" opacity={t === 0 ? 0.7 : 0.16} />
          <text x={x(t)} y="207" textAnchor="middle" fontSize="11" fill="currentColor">
            {t}
          </text>
        </g>
      ))}
      {ticks(y0, y1).map((t) => (
        <g key={t}>
          <path d={`M44 ${y(t)}H354`} stroke="currentColor" opacity={t === 0 ? 0.7 : 0.16} />
          <text x="39" y={y(t) + 4} textAnchor="end" fontSize="11" fill="currentColor">
            {t}
          </text>
        </g>
      ))}
      {chart.comparison && (
        <polyline
          points={line(chart.comparison)}
          stroke="currentColor"
          strokeDasharray="5 4"
          strokeWidth="2"
          fill="none"
        />
      )}
      {kind === "polygon" && data.length === vertices && (
        <polygon points={line(data)} stroke="currentColor" strokeWidth="2" fill="none" />
      )}
      {kind === "pieces"
        ? [0, 1].map((i) => {
            const at = numericAnswer(answers[i] ?? "");
            const away = numericAnswer(answers[i + 2] ?? "");
            if (
              at === undefined ||
              away === undefined ||
              Math.max(Math.abs(at), Math.abs(away)) > 100000
            )
              return null;
            const cx = x(points[i][0]),
              cy = y(at),
              toX = x(points[i + 2][0]),
              toY = y(away);
            const open = "oklch(var(--background))";
            const fill = included === (i === 0 ? "Left" : "Right") ? "currentColor" : open;
            const same = at === numericAnswer(answers[1 - i] ?? "");
            return (
              <g key={i} stroke="currentColor" strokeWidth="2">
                <line x1={cx} y1={cy} x2={toX} y2={toY} />
                {included && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="5"
                    fill={same && included !== "Neither" ? "currentColor" : fill}
                  />
                )}
                {chart.pieces!.end ? (
                  <circle cx={toX} cy={toY} r="5" fill={i === 0 ? open : "currentColor"} />
                ) : (
                  <path
                    d="M-8 -4L0 0L-8 4"
                    fill="none"
                    transform={`translate(${toX} ${toY}) rotate(${(Math.atan2(toY - cy, toX - cx) * 180) / Math.PI})`}
                  />
                )}
              </g>
            );
          })
        : kind === "steps"
          ? data.map(([a, b]) => (
              <g key={a} stroke="currentColor" strokeWidth="2">
                <line x1={x(a - 0.5)} x2={x(a + 0.5)} y1={y(b)} y2={y(b)} />
                {closed && (
                  <>
                    <circle
                      cx={x(a - 0.5)}
                      cy={y(b)}
                      r="5"
                      fill={closed === "Right" ? "currentColor" : "oklch(var(--background))"}
                    />
                    <circle
                      cx={x(a + 0.5)}
                      cy={y(b)}
                      r="5"
                      fill={closed === "Left" ? "currentColor" : "oklch(var(--background))"}
                    />
                  </>
                )}
              </g>
            ))
          : kind === "histogram"
            ? data.map(([a, b]) => (
                <rect
                  key={a}
                  x={x(a) - 28}
                  y={y(b)}
                  width={56}
                  height={y(0) - y(b)}
                  fill="currentColor"
                />
              ))
            : kind === "curve"
              ? segments.map((ps, j) => (
                  <polyline
                    key={j}
                    points={line(ps)}
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                  />
                ))
              : data.map(([a, b], i) => (
                  <circle key={i} cx={x(a)} cy={y(b)} r="4" fill="currentColor" />
                ))}
    </svg>
  );
}
export type SavedAttempt = {
  id: string;
  form: number;
  answers: string[];
  correct: boolean[];
  attemptId: string;
  submittedAt: number;
};
function OptionalCheck({ set, form, correct }: { set: SetData; form: number; correct: boolean[] }) {
  const { prerequisiteTarget, prerequisiteSources } = set;
  const firstMiss = correct.indexOf(false);
  if (!prerequisiteTarget || firstMiss < 0) return null;
  // The unit circle check covers ratios. Only the first field asks for the reference angle.
  if (
    prerequisiteTarget === 913 &&
    firstMiss === 0 &&
    correct.length === 4 &&
    correct.slice(1).every(Boolean)
  ) {
    return (
      <div>
        <a
          className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          href={`/student/im3/practice/skills?skill=math.us-hs.skill.find-a-reference-angle&form=${form}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Practice finding a reference angle in a new tab
        </a>
        <p>Return to the original tab to review question {form + 1}.</p>
      </div>
    );
  }
  const source = prerequisiteSources?.[firstMiss];
  const pair =
    source &&
    prerequisiteSources?.length === correct.length &&
    correct.every((ok, i) => ok || prerequisiteSources[i] === source)
      ? `&pair=${source}-${prerequisiteTarget}`
      : "";
  return (
    <Link
      className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
      href={`/student/im3/prerequisites?skill=${encodeURIComponent(set.id)}&form=${form}${pair}`}
    >
      Optional prerequisite practice for question {form + 1}
    </Link>
  );
}
function Attempt({
  set,
  form,
  onCheck,
  studentId,
  prior,
  onEarlier,
  onReturn,
}: {
  studentId?: string;
  prior?: SavedAttempt;
  onEarlier?: () => void;
  onReturn?: () => void;
  set: SetData;
  form: number;
  onCheck: (attempt: SavedAttempt) => void;
}) {
  const pending = useRef<string | null>(null);
  const problem = set.forms[form];
  const [answers, setAnswers] = useState<string[]>(
    () => prior?.answers ?? problem.fields.map(() => ""),
  );
  const [result, setResult] = useState<Result | null>(() =>
    prior ? { correct: prior.correct, hint: undefined } : null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  function change(i: number, value: string) {
    pending.current = null;
    setAnswers(answers.map((old, j) => (i === j ? value : old)));
    setResult(null);
    setError("");
  }
  return (
    <form
      data-question-version={problem.version}
      className="space-y-5 rounded-xl border bg-card p-4 sm:p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        setResult(null);
        try {
          pending.current ??= crypto.randomUUID();
          const attemptId = pending.current;
          const response = await fetch("/api/practice/im3-skills", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(studentId && { "x-lesson-user": studentId }),
            },
            body: JSON.stringify({
              id: set.id,
              form,
              version: problem.version,
              answers,
              attemptId,
            }),
          });
          if (response.status === 409) {
            setError("The question changed. Reload the page.");
            return;
          }
          if (!response.ok) throw new Error("Unable to check answers.");
          const checked = await response.json();
          setResult(checked);
          onCheck({
            id: set.id,
            form,
            answers,
            attemptId,
            correct: checked.correct,
            submittedAt: checked.submittedAt,
          });
        } catch {
          setError("We could not check your answers. Check each field and try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="text-xl font-semibold">{set.title}</h2>
      <p className="text-lg leading-relaxed">{problem.prompt}</p>
      {problem.chart && <Diagram answers={answers} chart={problem.chart} />}
      <AnswerFields
        fields={problem.fields}
        change={change}
        correct={result?.correct}
        answers={answers}
        busy={busy}
      />
      <button
        className="min-h-11 rounded-md bg-primary px-5 py-2 font-bold text-primary-foreground disabled:opacity-60"
        disabled={busy || !!result}
      >
        {busy ? "Checking…" : "Check answers"}
      </button>
      <div role="status">
        {result && (
          <p>
            {outcomeText(result.correct.filter(Boolean).length, answers.length)}.{" "}
            {result.hint ??
              (result.correct.every(Boolean)
                ? "All steps are correct."
                : "Review the marked steps.")}
          </p>
        )}
      </div>
      {result && <OptionalCheck set={set} form={form} correct={result.correct} />}
      {onEarlier && result?.correct.includes(false) && (
        <button
          type="button"
          className="min-h-11 rounded-md border px-4 font-semibold"
          onClick={onEarlier}
        >
          Check an earlier step
        </button>
      )}
      {onReturn && (
        <button
          type="button"
          disabled={busy}
          className="min-h-11 rounded-md border px-4 font-semibold"
          onClick={onReturn}
        >
          Return to question {form + 1}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
export function Im3SkillPractice({
  sets,
  history = [],
  initial,
  studentId,
}: {
  studentId?: string;
  sets: SetData[];
  history?: SavedAttempt[];
  initial?: { id: string; form: number };
}) {
  const ready = useFormReady();
  const topics = !!sets[0].earlier;
  const options = sets.flatMap((set) =>
    set.earlier
      ? [
          set,
          {
            id: "earlier:" + set.id,
            title: "Earlier step · " + set.title,
            lessons: set.lessons,
            forms: set.earlier,
          },
        ]
      : [set],
  );
  const [recent, setRecent] = useState(() =>
    history.slice(0, 24).filter((row) => options.some((item) => item.id === row.id)),
  );
  const last = topics ? recent[0] : undefined;
  const [earlier, setEarlier] = useState(false);
  const [id, setId] = useState(initial?.id ?? last?.id.replace(/^earlier:/, "") ?? sets[0].id);
  const [form, setForm] = useState(initial?.form ?? last?.form ?? 0);
  const set = options.find((item) => item.id === (earlier ? "earlier:" + id : id))!;
  const [linked, setLinked] = useState(() =>
    history.find((row) => row.id === initial?.id && row.form === initial.form),
  );
  const prior = topics
    ? recent.find((row) => row.id === set.id && row.form === form)
    : linked?.id === set.id && linked.form === form && linked.correct.includes(false)
      ? linked
      : undefined;
  return (
    <div className="space-y-4">
      <fieldset disabled={!ready} className="min-w-0 space-y-4">
        <legend className="sr-only">Practice questions</legend>
        <label className="block font-semibold">
          {topics ? "Topic" : "Skill"}
          <select
            className={control}
            value={id}
            onChange={(e) => {
              setEarlier(false);
              setId(e.target.value);
              setForm(0);
            }}
          >
            {topics
              ? Object.entries(Object.groupBy(sets, (item) => item.lessons[0])).map(
                  ([label, group]) => (
                    <optgroup key={label} label={label}>
                      {group?.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title}
                        </option>
                      ))}
                    </optgroup>
                  ),
                )
              : sets.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.lessons.join(", ")} · {item.title}
                  </option>
                ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          {set.forms.map((_, j) => (
            <button
              key={j}
              className="min-h-11 rounded-md border px-3 py-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              type="button"
              aria-pressed={form === j}
              onClick={() => {
                setEarlier(false);
                setForm(j);
              }}
            >
              Question {j + 1}
            </button>
          ))}
        </div>
        <Attempt
          key={set.id + form}
          studentId={studentId}
          prior={prior}
          onEarlier={topics && !earlier ? () => setEarlier(true) : undefined}
          onReturn={earlier ? () => setEarlier(false) : undefined}
          set={set}
          form={form}
          onCheck={(attempt) => {
            if (initial?.id === attempt.id && initial.form === attempt.form) setLinked(attempt);
            setRecent((old) =>
              [attempt, ...old.filter((row) => row.attemptId !== attempt.attemptId)].slice(0, 24),
            );
          }}
        />
      </fieldset>
      {recent.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xl font-bold">Recent practice</h2>
          <p>This list shows recent answers from this page. Each correction has its own result.</p>
          {recent.map((attempt) => {
            const skill = options.find((s) => s.id === attempt.id);
            const problem = skill?.forms[attempt.form];
            if (!skill || !problem) return null;
            return (
              <PracticeAttemptDetail
                key={attempt.attemptId}
                title={skill.title}
                attempt={attempt}
                problem={problem}
              >
                <OptionalCheck set={skill} form={attempt.form} correct={attempt.correct} />
              </PracticeAttemptDetail>
            );
          })}
        </section>
      )}
    </div>
  );
}

export function PracticeAttemptDetail({
  title,
  attempt,
  problem,
  children,
}: {
  title: string;
  attempt: SavedAttempt;
  problem: Question;
  children?: React.ReactNode;
}) {
  return (
    <details className="rounded-lg border p-3">
      <summary className="cursor-pointer py-2">
        {title} · Question {attempt.form + 1} ·{" "}
        {outcomeText(attempt.correct.filter(Boolean).length, attempt.correct.length)}
      </summary>
      <LocalTime at={attempt.submittedAt} />
      <p className="my-3">{problem.prompt}</p>
      {problem.chart && <Diagram chart={problem.chart} answers={attempt.answers} />}
      <ul className="space-y-1 break-words">
        {problem.fields.map((field, j) => (
          <li key={j}>
            {field.label} · {attempt.answers[j]} · {attempt.correct[j] ? "Correct" : "Not correct"}
          </li>
        ))}
      </ul>
      {children}
    </details>
  );
}
