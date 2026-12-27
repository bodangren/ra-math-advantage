"use client";
import Link from "next/link";
import { useState, useRef } from "react";
import { numericAnswer } from "@math-platform/practice-core";
import type { publicProblem, checkProblem } from "@/lib/practice/im3-skills";

type Question = NonNullable<ReturnType<typeof publicProblem>>;
type SetData = {
  hasPrerequisite?: boolean;
  id: string;
  title: string;
  lessons: string[];
  forms: Question[];
};
type Result = NonNullable<ReturnType<typeof checkProblem>>;
type Point = [number, number];
const control =
  "block min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base";
function Diagram({ chart, answers }: { chart: NonNullable<Question["chart"]>; answers: string[] }) {
  const { points, kind, description } = chart;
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
  const xs = [0, ...points.map(([x]) => x)];
  const ys = [0, 1, ...data.map(([, y]) => y)];
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.floor(Math.min(...ys)),
    y1 = Math.ceil(Math.max(...ys));
  const x = (v: number) => 44 + (300 * (v - x0)) / (x1 - x0);
  const y = (v: number) => 190 - (166 * (v - y0)) / (y1 - y0);
  const line = (ps: Point[]) => ps.map(([a, b]) => x(a) + "," + y(b)).join(" ");
  const ticks = (a: number, b: number) => {
    const step = Math.max(1, Math.ceil((b - a) / 10));
    const first = Math.ceil(a / step) * step;
    return Array.from({ length: Math.floor((b - first) / step) + 1 }, (_, j) => first + j * step);
  };
  const reciprocal = chart.comparison && x0 < 0;
  return (
    <svg
      viewBox="0 0 380 218"
      className="mx-auto w-full max-w-lg"
      role="img"
      aria-label={
        submitted ? description + " " + data.map((p) => p.join(", ")).join(". ") : description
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
        />
      )}
      {kind === "histogram"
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
          ? (reciprocal
              ? [data.slice(0, data.length / 2), data.slice(data.length / 2)]
              : [data]
            ).map((ps, j) => (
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
type SavedAttempt = {
  id: string;
  form: number;
  answers: string[];
  correct: boolean[];
  attemptId: string;
  submittedAt: number;
};
function OptionalCheck({ set, form, correct }: { set: SetData; form: number; correct: boolean[] }) {
  if (!set.hasPrerequisite || !correct.includes(false)) return null;
  return (
    <Link
      className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
      href={`/student/im3/prerequisites?skill=${encodeURIComponent(set.id)}&form=${form}`}
    >
      Optional prerequisite practice for question {form + 1}
    </Link>
  );
}
function Attempt({
  set,
  form,
  onCheck,
}: {
  set: SetData;
  form: number;
  onCheck: (attempt: SavedAttempt) => void;
}) {
  const pending = useRef<string | null>(null);
  const problem = set.forms[form];
  const [answers, setAnswers] = useState<string[]>(() => problem.fields.map(() => ""));
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  function change(i: number, value: string) {
    pending.current = null;
    setAnswers(answers.map((old, j) => (i === j ? value : old)));
    setResult(null);
    setError(false);
  }
  return (
    <form
      className="space-y-5 rounded-xl border bg-card p-4 sm:p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError(false);
        setResult(null);
        try {
          pending.current ??= crypto.randomUUID();
          const attemptId = pending.current;
          const response = await fetch("/api/practice/im3-skills", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: set.id, form, answers, attemptId }),
          });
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
          setError(true);
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="text-xl font-semibold">{set.title}</h2>
      <p className="text-lg leading-relaxed">{problem.prompt}</p>
      {problem.chart && <Diagram answers={answers} chart={problem.chart} />}
      {problem.fields.some((f) => !f.options) && (
        <p className="text-muted-foreground">
          Use numbers or fractions such as 3/4. Round only when the question asks you to.
        </p>
      )}
      <fieldset className="grid gap-4 sm:grid-cols-2" disabled={busy}>
        <legend className="sr-only">Your answers</legend>
        {problem.fields.map(({ label, options }, i) => (
          <div key={i} className="flex flex-col justify-between gap-1">
            <label htmlFor={"answer-" + i} className="font-medium">
              {label}
            </label>
            {options ? (
              <select
                className={control}
                required
                id={"answer-" + i}
                value={answers[i]}
                onChange={(e) => change(i, e.target.value)}
              >
                <option value="">Choose an answer</option>
                {options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : (
              <input
                className={control}
                required
                id={"answer-" + i}
                maxLength={100}
                value={answers[i]}
                onChange={(e) => change(i, e.target.value)}
              />
            )}
            {result && (
              <span className="font-semibold">
                {result.correct[i] ? "Correct" : "Check this step"}
              </span>
            )}
          </div>
        ))}
      </fieldset>
      <button
        className="min-h-11 rounded-md bg-primary px-5 py-2 font-bold text-primary-foreground disabled:opacity-60"
        disabled={busy || !!result}
      >
        {busy ? "Checking…" : "Check answers"}
      </button>
      <div role="status">
        {result && (
          <p>
            {result.correct.filter(Boolean).length} of {answers.length} correct.{" "}
            {result.hint ?? "All steps are correct."}
          </p>
        )}
      </div>
      {result && <OptionalCheck set={set} form={form} correct={result.correct} />}
      {error && (
        <p role="alert">We could not check your answers. Check each field and try again.</p>
      )}
    </form>
  );
}
export function Im3SkillPractice({
  sets,
  history = [],
  initial,
}: {
  sets: SetData[];
  history?: SavedAttempt[];
  initial?: { id: string; form: number };
}) {
  const [recent, setRecent] = useState(history);
  const [id, setId] = useState(initial?.id ?? sets[0].id);
  const [form, setForm] = useState(initial?.form ?? 0);
  const set = sets.find((item) => item.id === id)!;
  return (
    <div className="space-y-4">
      <label className="block font-semibold">
        Skill
        <select
          className={control}
          value={id}
          onChange={(e) => {
            setId(e.target.value);
            setForm(0);
          }}
        >
          {sets.map((item) => (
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
            onClick={() => setForm(j)}
          >
            Question {j + 1}
          </button>
        ))}
      </div>
      <Attempt
        key={id + form}
        set={set}
        form={form}
        onCheck={(attempt) =>
          setRecent((old) =>
            [attempt, ...old.filter((row) => row.attemptId !== attempt.attemptId)].slice(0, 24),
          )
        }
      />
      {recent.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xl font-bold">Recent practice</h2>
          <p>Review your last 24 attempts. Each correction has its own result.</p>
          {recent.map((attempt) => {
            const skill = sets.find((s) => s.id === attempt.id);
            const problem = skill?.forms[attempt.form];
            if (!skill || !problem) return null;
            return (
              <details key={attempt.attemptId} className="rounded-lg border p-3">
                <summary className="cursor-pointer py-2">
                  {skill.title} · Question {attempt.form + 1} ·{" "}
                  {attempt.correct.filter(Boolean).length} of {attempt.correct.length} correct
                </summary>
                <time dateTime={new Date(attempt.submittedAt).toISOString()}>
                  {new Date(attempt.submittedAt).toISOString().slice(0, 16).replace("T", " ")} UTC
                </time>
                <p className="my-3">{problem.prompt}</p>
                {problem.chart && <Diagram chart={problem.chart} answers={attempt.answers} />}
                <ul className="space-y-1 break-words">
                  {problem.fields.map((field, j) => (
                    <li key={j}>
                      {field.label} · {attempt.answers[j]} ·{" "}
                      {attempt.correct[j] ? "Correct" : "Incorrect"}
                    </li>
                  ))}
                </ul>
                <OptionalCheck set={skill} form={attempt.form} correct={attempt.correct} />
              </details>
            );
          })}
        </section>
      )}
    </div>
  );
}
