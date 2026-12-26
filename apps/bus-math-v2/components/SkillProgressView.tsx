"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SkillProgress } from "@/lib/learning-evidence/skill-progress";
import { studentDashboardPath, studentLessonPath } from "@/lib/student/navigation";

const labels = {
  unseen: "No evidence yet",
  pending: "Teacher review pending",
  unscored: "Final grade without criterion scores",
  revise: "Revision needed",
  awaiting_instruction: "Awaiting instruction",
  introduced: "Introduced",
  practicing: "In practice",
  mastered: "Mastered",
  due: "Review due",
};

const selectClass =
  "mt-1 block min-h-11 w-full rounded-md border border-input bg-background px-3 text-base font-normal focus-visible:outline-primary";

type Student = { id: string; name: string };

export function SkillProgressView({
  students,
  initialStudentId,
  initialUnit = "1",
}: {
  students?: Student[];
  initialStudentId?: string;
  initialUnit?: string;
}) {
  const [studentId, setStudentId] = useState(initialStudentId ?? students?.[0]?.id);
  const [unit, setUnit] = useState(initialUnit);
  const url =
    "/api/skills?unit=" +
    unit +
    (students ? "&studentId=" + encodeURIComponent(studentId ?? "") : "");

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 md:px-10">
      <Link
        className="inline-flex items-center gap-2 text-sm underline underline-offset-4"
        href={students ? "/teacher" : studentDashboardPath()}
      >
        <ArrowLeft aria-hidden="true" size={16} />
        {students ? "Teacher dashboard" : "Student dashboard"}
      </Link>
      <header className="flex flex-wrap items-end justify-between gap-5 border-b-2 border-primary pb-5">
        <div>
          <p className="mb-1 text-sm font-semibold text-primary">Business Math</p>
          <h1 className="font-serif text-3xl font-bold sm:text-4xl">Skill progress</h1>
        </div>
        <div className="flex max-w-full flex-wrap gap-3">
          {students && students.length > 0 && (
            <label className="min-w-0 flex-auto text-sm font-medium">
              Student
              <select
                className={selectClass}
                value={studentId}
                onChange={(event) => setStudentId(event.target.value)}
              >
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="text-sm font-medium">
            Unit
            <select
              className={selectClass}
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
            >
              {Array.from({ length: 8 }, (_, index) => (
                <option key={index} value={index + 1}>
                  Unit {index + 1}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>
      {students && !studentId ? (
        <p>No active students are assigned to you.</p>
      ) : (
        <UnitSkills key={url} url={url} unit={unit} students={students} />
      )}
    </main>
  );
}

function UnitSkills({ url, unit, students }: { url: string; unit: string; students?: Student[] }) {
  const teacher = students !== undefined;
  const [progress, setProgress] = useState<{ enabled: boolean; skills: SkillProgress[] }>();
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{ nodeId: string; correct: boolean; explanation: string }>();
  const feedback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) feedback.current?.focus();
  }, [result]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch(url, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok || !Array.isArray(data?.skills))
          throw new Error(data?.error || "Could not load skill progress.");
        if (active) setProgress(data);
      } catch (reason) {
        if (active)
          setError(reason instanceof Error ? reason.message : "Could not load skill progress.");
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [url, revision]);

  function refresh() {
    if (error) setProgress(undefined);
    setError("");
    setRevision((value) => value + 1);
  }

  if (error)
    return (
      <div className="space-y-3">
        <p role="alert">{error}</p>
        <Button onClick={refresh}>Try again</Button>
      </div>
    );
  if (!progress) return <p role="status">Loading skills…</p>;
  if (!progress.skills.length) return <p>No skills are available for this unit.</p>;
  return (
    <section aria-label={"Unit " + unit + " skills"}>
      {!progress.enabled && (
        <p className="mb-4 border-l-4 border-accent bg-muted p-3 text-sm">
          Skill practice is off. You can still review lesson results.
        </p>
      )}
      <ol className="divide-y divide-border rounded-lg border bg-card">
        {progress.skills.map((skill) => {
          const lesson = unit + "." + skill.lesson;
          return (
            <li
              key={skill.nodeId}
              className="grid gap-3 p-4 sm:grid-cols-[4rem_minmax(0,1fr)] sm:p-6"
            >
              <span className="font-mono font-semibold text-primary">{lesson}</span>
              <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="max-w-xl font-serif text-xl font-semibold">{skill.title}</h2>
                  <Badge variant={skill.status === "revise" ? "destructive" : "secondary"}>
                    {labels[skill.status]}
                  </Badge>
                </div>
                {skill.taughtAt !== undefined ? (
                  <p className="text-sm">
                    Instruction recorded on{" "}
                    <time dateTime={new Date(skill.taughtAt).toISOString()}>
                      {new Date(skill.taughtAt).toLocaleDateString()}
                    </time>
                  </p>
                ) : (
                  progress.enabled && (
                    <p className="text-sm">
                      {teacher
                        ? "Record instruction before this student can practice."
                        : "Your teacher must record instruction before you can practice."}
                    </p>
                  )
                )}
                {students && progress.enabled && skill.teachingVersion && (
                  <RecordInstruction
                    key={skill.teachingVersion}
                    lesson={lesson}
                    nodeId={skill.nodeId}
                    version={skill.teachingVersion}
                    students={students}
                    onRecorded={refresh}
                  />
                )}
                {skill.gaps.length > 0 && (
                  <div className="border-l-2 border-accent pl-3 text-sm">
                    <p className="font-semibold">Review these skills first.</p>
                    <ul className="list-disc pl-5">
                      {skill.gaps.map((gap) => (
                        <li key={gap}>{gap}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {skill.status === "revise" && (
                  <p className="text-sm font-medium text-destructive">
                    {teacher
                      ? "Review the incomplete answers with this student."
                      : "Correct the incomplete answers in the lesson. Submit a new attempt."}
                  </p>
                )}
                {skill.criteria.length > 0 && (
                  <dl className="divide-y divide-border text-sm">
                    {skill.criteria.map((criterion, index) => (
                      <div key={index} className="flex flex-wrap justify-between gap-2 py-2">
                        <dt>{criterion.description}</dt>
                        <dd
                          className={
                            criterion.missing || criterion.points < criterion.maxPoints
                              ? "font-medium text-destructive"
                              : "font-mono"
                          }
                        >
                          {criterion.missing
                            ? "Missing evidence"
                            : criterion.points + " / " + criterion.maxPoints}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                {skill.history.length > 0 && (
                  <p className="text-sm">
                    Recent checks ·{" "}
                    {skill.history
                      .slice(-5)
                      .map((entry) => (entry.correct ? "Correct" : "Incorrect"))
                      .join(" · ")}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  {skill.retention !== null && (
                    <span>
                      Estimated retention{" "}
                      <strong className="font-mono">{Math.round(100 * skill.retention)}%</strong>
                    </span>
                  )}
                  {skill.dueAt !== null && (
                    <span>
                      Next review{" "}
                      <time dateTime={new Date(skill.dueAt).toISOString()}>
                        {new Date(skill.dueAt).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </time>
                    </span>
                  )}
                  {!teacher && (
                    <Link
                      className="inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4"
                      href={studentLessonPath(skill.lessonSlug)}
                    >
                      Open lesson {lesson}
                      <ArrowUpRight aria-hidden="true" size={16} />
                    </Link>
                  )}
                </div>
                {result?.nodeId === skill.nodeId ? (
                  <div
                    ref={feedback}
                    tabIndex={-1}
                    role="status"
                    className="rounded-md bg-secondary p-3"
                  >
                    <strong>{result.correct ? "Correct." : "Check your reasoning."}</strong>
                    <p>{result.explanation}</p>
                  </div>
                ) : (
                  skill.remediation && (
                    <div className="rounded-md bg-secondary p-3">
                      <strong>Review the last incorrect answer.</strong>
                      <p>{skill.remediation}</p>
                    </div>
                  )
                )}
                {!teacher &&
                  progress.enabled === true &&
                  skill.taughtAt !== undefined &&
                  skill.question && (
                    <SkillQuestion
                      key={skill.question.ordinal}
                      nodeId={skill.nodeId}
                      question={skill.question}
                      onResult={(answer) => {
                        setResult({ nodeId: skill.nodeId, ...answer });
                        refresh();
                      }}
                    />
                  )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function RecordInstruction({
  lesson,
  nodeId,
  version,
  students,
  onRecorded,
}: {
  lesson: string;
  nodeId: string;
  version: string;
  students: Student[];
  onRecorded: () => void;
}) {
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [studentIds, setStudentIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [recorded, setRecorded] = useState<number>();
  const tooMany = studentIds.length > 100;
  const canConfirm = !saving && studentIds.length > 0 && !tooMany;

  async function confirm() {
    if (!canConfirm) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodeId, version, studentIds }),
      });
      const data = await response.json();
      if (!response.ok || !Number.isInteger(data?.recorded))
        throw new Error(data?.error || "Could not record instruction.");
      setRecorded(data.recorded);
      setOpen(false);
      setStudentIds([]);
      toggle.current?.focus();
      onRecorded();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not record instruction.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-2 text-sm">
      <Button
        ref={toggle}
        variant="outline"
        className="h-auto whitespace-normal"
        aria-expanded={open}
        aria-disabled={saving}
        onClick={() => {
          if (saving) return;
          setOpen(!open);
          setStudentIds([]);
          setError("");
          setRecorded(undefined);
        }}
      >
        Record instruction for lesson {lesson}
      </Button>
      {open && (
        <fieldset disabled={saving} className="min-w-0 space-y-2 rounded-md border p-3">
          <legend className="font-medium">Students taught in lesson {lesson}</legend>
          <p>Select only the students you taught in this lesson. This does not award mastery.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setStudentIds(students.map((s) => s.id))}>
              Select all students
            </Button>
            <Button variant="outline" onClick={() => setStudentIds([])}>
              Clear selection
            </Button>
          </div>
          <div className="grid sm:grid-cols-2">
            {students.map(({ id, name }) => (
              <label key={id} className="flex min-h-11 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={studentIds.includes(id)}
                  onChange={(event) =>
                    setStudentIds(
                      event.target.checked
                        ? [...studentIds, id]
                        : studentIds.filter((selected) => selected !== id),
                    )
                  }
                />
                {name}
              </label>
            ))}
          </div>
          <p>
            {studentIds.length} of {students.length} selected
          </p>
          {tooMany && (
            <p role="alert" className="text-destructive">
              Select up to 100 students at a time.
            </p>
          )}
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <Button disabled={!canConfirm} onClick={confirm}>
            {saving ? "Saving…" : "Confirm instruction"}
          </Button>
        </fieldset>
      )}
      {recorded !== undefined && (
        <p role="status">
          {recorded === 0
            ? "Instruction was already recorded for the selected students."
            : `Recorded instruction for ${recorded} ${recorded === 1 ? "student" : "students"}.`}
        </p>
      )}
    </div>
  );
}

function SkillQuestion({
  nodeId,
  question,
  onResult,
}: {
  nodeId: string;
  question: NonNullable<SkillProgress["question"]>;
  onResult: (result: { correct: boolean; explanation: string }) => void;
}) {
  const [choice, setChoice] = useState<number>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function check() {
    if (saving || choice === undefined) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodeId, ordinal: question.ordinal, choice }),
      });
      const data = await response.json();
      if (
        !response.ok ||
        typeof data?.correct !== "boolean" ||
        typeof data.explanation !== "string"
      )
        throw new Error(data?.error || "Could not check this answer.");
      onResult({ correct: data.correct, explanation: data.explanation });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not check this answer.");
      setSaving(false);
    }
  }

  return (
    <fieldset disabled={saving} className="min-w-0 space-y-3 border-t pt-3">
      <legend className="font-medium">{question.prompt}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {question.choices.map((answer, index) => (
          <label
            key={index}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border p-3 has-checked:border-primary has-checked:bg-secondary"
          >
            <input
              type="radio"
              className="accent-primary"
              name={nodeId}
              checked={choice === index}
              onChange={() => setChoice(index)}
            />
            {answer}
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <Button disabled={saving || choice === undefined} onClick={check}>
        {saving ? "Saving…" : "Check answer"}
      </Button>
    </fieldset>
  );
}
