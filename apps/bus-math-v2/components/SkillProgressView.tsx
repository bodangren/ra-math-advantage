"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SkillProgress } from "@/lib/learning-evidence/skill-progress";
import { studentDashboardPath, studentLessonPath } from "@/lib/student/navigation";

const labels = {
  unseen: "No result yet",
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
type ClassSkill = Pick<SkillProgress, "nodeId" | "lesson" | "title" | "teachingVersion"> & {
  revise: string[];
  missed?: string[];
  unscored: string[];
  pending: { studentId: string; pendingAttemptId?: string }[];
};

function reviewPath(unit: string, lesson: number, studentId: string, attemptId?: string) {
  return attemptId
    ? "/teacher/workbooks?attempt=" + encodeURIComponent(attemptId) + "#review"
    : "/teacher/units/" + unit + "#review-" + encodeURIComponent(studentId) + "-" + lesson;
}

export function SkillProgressView({
  students,
  initialStudentId,
  initialUnit = "1",
}: {
  students?: Student[];
  initialStudentId?: string;
  initialUnit?: string;
}) {
  const [studentId, setStudentId] = useState(initialStudentId ?? "");
  const [unit, setUnit] = useState(initialUnit);
  const url =
    students && !studentId
      ? "/api/teacher/skills?unit=" + unit
      : "/api/skills?unit=" +
        unit +
        (students ? "&studentId=" + encodeURIComponent(studentId) : "");

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 md:px-10">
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
          <h1
            className={
              students
                ? "text-2xl font-semibold tracking-tight"
                : "font-serif text-3xl font-bold sm:text-4xl"
            }
          >
            Skill progress
          </h1>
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
                <option value="">All students</option>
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
      {students && (
        <div className="space-y-2 text-sm">
          <p>The capstone has no separate skills. Check its grade and defense in the gradebook.</p>
          <p>
            <Link
              className="font-semibold underline underline-offset-4"
              href={
                studentId
                  ? "/teacher/students/" + encodeURIComponent(studentId) + "/competency"
                  : "/teacher/competency"
              }
            >
              Competency report
            </Link>{" "}
            · Compare results by course standard.
          </p>
        </div>
      )}
      {students?.length === 0 ? (
        <p>No active students are assigned to you.</p>
      ) : (
        <UnitSkills key={url} url={url} unit={unit} students={students} studentId={studentId} />
      )}
    </div>
  );
}

function UnitSkills({
  url,
  unit,
  students,
  studentId,
}: {
  url: string;
  unit: string;
  students?: Student[];
  studentId: string;
}) {
  const teacher = students !== undefined;
  const [progress, setProgress] = useState<{
    enabled: boolean;
    skills: (SkillProgress | ClassSkill)[];
  }>();
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    nodeId: string;
    ordinal: number;
    correct: boolean;
    explanation: string;
  }>();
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
        if (students && !studentId) {
          const ids = new Set<string>(data.studentIds);
          if (ids.size !== students.length || students.some((s) => !ids.has(s.id)))
            throw new Error("The class changed. Reload this page to see the current students.");
        }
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
  }, [url, revision, students, studentId]);

  useEffect(() => {
    if (!progress || revision || document.activeElement !== document.body) return;
    const id = window.location.hash.slice(1);
    if (id && progress.skills.some((skill) => skill.nodeId === id)) {
      document.getElementById(id)?.focus();
    }
  }, [progress, revision]);

  function refresh() {
    if (error) setProgress(undefined);
    setError("");
    setRevision((value) => value + 1);
  }

  const names = new Map(students?.map((s) => [s.id, s.name]));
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
          Practice is not open. You can see lesson results.
        </p>
      )}
      <ol className="divide-y divide-border rounded-lg border bg-card">
        {progress.skills.map((skill) => {
          const lesson = unit + "." + skill.lesson;
          if ("revise" in skill) {
            const count = skill.revise.length;
            const studentLink = (id: string) => (
              <li key={id}>
                <Link
                  className="inline-flex min-h-11 items-center font-medium underline underline-offset-4 [overflow-wrap:anywhere]"
                  href={
                    "/teacher/skills?studentId=" +
                    encodeURIComponent(id) +
                    "&unit=" +
                    unit +
                    "#" +
                    skill.nodeId
                  }
                >
                  {names.get(id)}
                </Link>
              </li>
            );
            return (
              <li
                key={skill.nodeId}
                id={skill.nodeId}
                tabIndex={-1}
                className="scroll-m-16 space-y-3 p-4 sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-serif text-xl font-semibold">
                    <span className="mr-3 font-mono text-base text-primary">{lesson}</span>
                    <span>{skill.title}</span>
                  </h2>
                  <Badge variant={count ? "destructive" : "secondary"}>
                    {count === 0
                      ? "0 students marked for revision"
                      : count === 1
                        ? "1 student needs revision"
                        : count + " students need revision"}
                  </Badge>
                </div>
                {count > 0 && (
                  <ul
                    aria-label={"Revision for lesson " + lesson}
                    className="flex flex-wrap gap-x-5"
                  >
                    {skill.revise.map(studentLink)}
                  </ul>
                )}
                {skill.missed && skill.missed.length > 0 && (
                  <div className="rounded-md bg-muted px-3 pt-3">
                    <p className="font-semibold">Missed checks ({skill.missed.length})</p>
                    <p className="text-sm">
                      These students answered their most recent independent check incorrectly.
                    </p>
                    <ul
                      aria-label={"Missed checks for lesson " + lesson}
                      className="flex flex-wrap gap-x-5"
                    >
                      {skill.missed.map(studentLink)}
                    </ul>
                  </div>
                )}
                {skill.pending.length > 0 && (
                  <div className="rounded-md bg-muted px-3 pt-3">
                    <p className="font-semibold">Teacher review pending ({skill.pending.length})</p>
                    <ul className="flex flex-wrap gap-x-5">
                      {skill.pending.map(({ studentId: id, pendingAttemptId }) => (
                        <li key={id}>
                          <Link
                            className="inline-block min-h-11 py-2.5 underline underline-offset-4 [overflow-wrap:anywhere]"
                            href={reviewPath(unit, skill.lesson, id, pendingAttemptId)}
                          >
                            Review {names.get(id)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {skill.unscored.length > 0 && (
                  <div className="rounded-md bg-muted px-3 pt-3">
                    <p className="font-semibold">
                      Grades without criterion scores ({skill.unscored.length})
                    </p>
                    <p className="text-sm">A total alone gives no skill credit.</p>
                    <ul
                      aria-label={"Grades without criterion scores for lesson " + lesson}
                      className="flex flex-wrap gap-x-5"
                    >
                      {skill.unscored.map((id) => (
                        <li key={id}>
                          <Link
                            className="inline-block min-h-11 py-2.5 underline underline-offset-4 [overflow-wrap:anywhere]"
                            href={reviewPath(unit, skill.lesson, id)}
                          >
                            Check grade for {names.get(id)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {students && progress.enabled && skill.teachingVersion && (
                  <RecordInstruction
                    lesson={lesson}
                    nodeId={skill.nodeId}
                    version={skill.teachingVersion}
                    students={students}
                    onRecorded={refresh}
                  />
                )}
              </li>
            );
          }
          const question = skill.question;
          const submitted =
            result?.nodeId === skill.nodeId &&
            (question
              ? result.ordinal === question.ordinal
              : skill.status === "practicing" || skill.status === "mastered")
              ? result
              : undefined;
          const explanation = submitted?.explanation ?? (!question && skill.remediation);
          const missed = !question && !submitted?.correct && skill.missedCheck;
          return (
            <li
              key={skill.nodeId}
              id={skill.nodeId}
              tabIndex={-1}
              className="grid scroll-m-16 gap-3 p-4 sm:grid-cols-[4rem_minmax(0,1fr)] sm:p-6"
            >
              <span className="font-mono font-semibold text-primary">{lesson}</span>
              <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="max-w-xl font-serif text-xl font-semibold">{skill.title}</h2>
                  <Badge variant={skill.status === "revise" ? "destructive" : "secondary"}>
                    {labels[skill.status]}
                  </Badge>
                </div>
                {teacher && skill.status === "pending" && (
                  <Link
                    className="inline-block min-h-11 py-2.5 underline underline-offset-4"
                    href={reviewPath(unit, skill.lesson, studentId, skill.pendingAttemptId)}
                  >
                    Review submission
                  </Link>
                )}
                {skill.status === "unscored" &&
                  (teacher ? (
                    <div className="text-sm">
                      <p>
                        Open the workbook in the gradebook. Select Correct grade to enter criterion
                        scores.
                      </p>
                      <Link
                        className="inline-block min-h-11 py-2.5 underline underline-offset-4"
                        href={reviewPath(unit, skill.lesson, studentId)}
                      >
                        Check grade in gradebook
                      </Link>
                    </div>
                  ) : (
                    <p className="text-sm">
                      Your workbook has a final grade. Ask your teacher for criterion scores to
                      check this skill.
                    </p>
                  ))}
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
                      {skill.gaps.map((gap) => {
                        const matches = progress.skills.filter(
                          (candidate) => candidate.title === gap,
                        );
                        if (matches.length !== 1) return <li key={gap}>{gap}</li>;
                        return (
                          <li key={gap}>
                            <button
                              type="button"
                              className="min-h-11 cursor-pointer text-left font-medium text-primary underline underline-offset-4 focus-visible:outline-primary"
                              onClick={() => document.getElementById(matches[0].nodeId)?.focus()}
                            >
                              {gap}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                {skill.status === "revise" && (
                  <p className="text-sm font-medium text-destructive">
                    {teacher
                      ? "Review the incomplete answers with this student."
                      : "Review the incomplete answers in the lesson. If you have an attempt left, correct your work and submit it. Otherwise, ask your teacher what to do next."}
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
                      Memory estimate{" "}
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
                {explanation && (
                  <div
                    ref={submitted ? feedback : undefined}
                    tabIndex={submitted ? -1 : undefined}
                    role={submitted ? "status" : undefined}
                    className="space-y-2 rounded-md bg-secondary p-3 [overflow-wrap:anywhere]"
                  >
                    <strong>
                      {submitted
                        ? submitted.correct
                          ? "Correct."
                          : "Check your reasoning."
                        : "Review the last incorrect answer."}
                    </strong>
                    {missed ? (
                      <dl>
                        <dt className="text-sm font-semibold">Question</dt>
                        <dd>{missed.prompt}</dd>
                        <dt className="mt-2 text-sm font-semibold">Selected answer</dt>
                        <dd>{missed.selectedAnswer}</dd>
                        <dt className="mt-2 text-sm font-semibold">Explanation</dt>
                        <dd>{explanation}</dd>
                      </dl>
                    ) : (
                      <p>{explanation}</p>
                    )}
                  </div>
                )}
                {!teacher &&
                  progress.enabled === true &&
                  skill.taughtAt !== undefined &&
                  question &&
                  !submitted && (
                    <SkillQuestion
                      key={question.ordinal}
                      nodeId={skill.nodeId}
                      question={question}
                      onResult={(answer) => {
                        setResult({ nodeId: skill.nodeId, ordinal: question.ordinal, ...answer });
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
