"use client";
import { SegmentGraph } from "./SegmentGraph";
import {
  formatSchoolTime,
  PolynomialGraph,
  TeacherPriorities,
  SemiLogGraph,
  StudentPasswordReset,
  WaveGraph,
} from "@math-platform/app-shell/components";
import { firstStepAdvice, recoveryChecks } from "@/lib/practice/transfer-recovery";
import type { TransferReview } from "@/lib/practice/transfer-question";
import { formBLabel } from "@/lib/practice/independent-form";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_NODE_ID } from "@/lib/learning-evidence/precalc-pilot";
import { dashboardChecks } from "@/lib/practice/dashboard-checks";
import { lessonChecks } from "@/lib/lesson-checks";
import { Topic11ExposureForm, type PracticeReviewStatus } from "./Topic11ExposureForm";

type Classroom = { _id: string; name: string };
type Student = {
  id: string;
  name: string;
  username: string;
  checkIns?: { classId: string; remaining: string[]; earlier?: string[]; inactive: boolean }[];
  pending?: { id: string; createdAt: number }[] | null;
  competencies: { _id: string; standardId: string; masteryLevel: number; lastUpdated: number }[];
  submissions: {
    _id: string;
    score?: number;
    maxScore?: number;
    feedback?: string;
    stableActivityId?: string;
    skillTitle?: string;
    alternate?: true;
    transferReview?: TransferReview;
    submittedAt: number;
    topic11TeacherConfirmed?: boolean;
    dashboardIntroduction?: {
      topic: string;
      skillTitle: string;
      status: PracticeReviewStatus;
      classChoices: { classId: string; className: string }[];
    };
  }[];
};
export type Topic11TeacherCandidate = {
  learnerId: string;
  learnerName: string;
  submissionId: string;
  acknowledgedAt: number;
  lessonLabel: string;
  classChoices: { classId: string; className: string }[];
};
export type TeacherData = {
  standards: { _id: string; code: string; description: string }[];
  enrollments: {
    _id: string;
    classId: string;
    studentId: string;
    status: string;
    enrolledAt: number;
  }[];
  classes: Classroom[];
  students: Student[];
  lessons: { _id: string; title: string; unitNumber: number; orderIndex: number }[];
  assignments: { _id: string; classId: string; lessonId: string; assignedAt: number }[];
};
const actionText = {
  createClass: ["Create class", "Class created."],
  enrollStudent: ["Enroll student", "Student enrolled."],
  assignLesson: ["Assign lesson", "Lesson assigned."],
  setEnrollmentStatus: ["Update enrollment", "Enrollment updated."],
  recordCompetency: ["Record mastery", "Mastery recorded."],
  gradeResponse: ["Save grade", "Grade saved."],
} as const;

function ActionForm({
  action,
  children,
  withdrawal,
}: {
  action: keyof typeof actionText;
  children: React.ReactNode;
  withdrawal?: string;
}) {
  const [label, success] = actionText[action];
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  return (
    <form
      className="grid gap-3 my-4"
      onChange={() => setMessage("")}
      onSubmit={async (event) => {
        event.preventDefault();
        if (saving) return;
        const form = event.currentTarget;
        const body: Record<string, unknown> = Object.fromEntries(new FormData(form));
        setMessage("");
        if (body.status === "withdrawn" && withdrawal && !window.confirm(withdrawal)) {
          form.reset();
          return;
        }
        setSaving(true);
        body.action = action;
        if (action === "recordCompetency") body.masteryLevel = Number(body.masteryLevel);
        if (action === "gradeResponse") {
          body.score = Number(body.score);
          body.maxScore = Number(body.maxScore);
          if (body.rationalReview === "") delete body.rationalReview;
        }
        try {
          const response = await fetch("/api/teacher/course", {
            method: "POST",
            signal: AbortSignal.timeout(30_000),
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          if (!response.ok) {
            const result = await response.json();
            setMessage(
              result.error ??
                (action === "setEnrollmentStatus"
                  ? "Could not update enrollment. Try again."
                  : "Could not save. Try again."),
            );
            return;
          }
          if ((await response.json())?.ok !== true) throw new Error("Missing confirmation");
          // Keep the selected class or standard for the next entry.
          const input = form.querySelector<HTMLInputElement>(
            'input[name="name"], input[name="username"], input[name="masteryLevel"]',
          );
          if (input && input.value === String(body[input.name])) input.value = "";
          setMessage(success);
          if (action === "setEnrollmentStatus" && body.status === "withdrawn") {
            router.replace("/teacher/dashboard");
          } else {
            router.refresh();
          }
        } catch {
          setMessage("We could not confirm the save. Check the saved record before you try again.");
        } finally {
          setSaving(false);
        }
      }}
    >
      <fieldset className="grid min-w-0 gap-3" disabled={saving}>
        {children}
      </fieldset>
      <button type="submit" className="btn-primary" disabled={saving}>
        {saving ? "Saving..." : label}
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
export function ResponseGradeForm({
  response,
  practice,
}: {
  practice?: { topic: string; target: string; title: string };
  response: {
    _id: string;
    score?: number;
    maxScore?: number;
    feedback?: string;
    canReviewRationalZeros?: boolean;
    writtenReview?: string;
    rationalReview?: "restrictions" | "cancellation" | "zeros";
  };
}) {
  const [score, setScore] = useState(String(response.score ?? ""));
  const [maxScore, setMaxScore] = useState(String(response.maxScore ?? 4));
  const [review, setReview] = useState<string>(
    practice && response.writtenReview === practice.title
      ? practice.topic
      : (response.rationalReview ?? ""),
  );
  const partial = score !== "" && Number(score) >= 0 && Number(score) < Number(maxScore);

  return (
    <ActionForm action="gradeResponse">
      <input type="hidden" name="responseId" value={response._id} />
      <label>
        Score
        <input
          className="input-field w-full"
          name="score"
          type="number"
          min="0"
          step="any"
          value={score}
          onChange={(event) => {
            const value = event.target.value;
            setScore(value);
            if (value !== "" && maxScore !== "" && Number(value) >= Number(maxScore)) setReview("");
          }}
          required
        />
      </label>
      <label>
        Maximum score
        <input
          className="input-field w-full"
          name="maxScore"
          type="number"
          min="0.01"
          step="any"
          value={maxScore}
          onChange={(event) => {
            const value = event.target.value;
            setMaxScore(value);
            if (score !== "" && value !== "" && Number(score) >= Number(value)) setReview("");
          }}
          required
        />
      </label>
      {practice && (
        <div>
          <label className="flex gap-2 items-start">
            <input
              type="checkbox"
              name="writtenReview"
              value={practice.topic}
              disabled={!partial}
              checked={partial && review === practice.topic}
              onChange={(event) => setReview(event.target.checked ? practice.topic : "")}
              aria-describedby={response._id + "-step"}
            />
            Recommend “{practice.title}” for the {practice.target}.
          </label>
          <p id={response._id + "-step"}>
            Select this only if the work shows the error in the teacher key. The practice does not
            change the grade.
          </p>
        </div>
      )}
      {response.canReviewRationalZeros === true && (
        <div>
          <label>
            Topic 1.8 Independent Problem 2 review
            <select
              name="rationalReview"
              aria-describedby={response._id + "-review-help"}
              className="input-field w-full"
              value={partial ? review : ""}
              disabled={!partial}
              onChange={(event) => setReview(event.target.value)}
            >
              <option value="">No step selected</option>
              <option value="restrictions">
                Find the values excluded by the original denominator
              </option>
              <option value="cancellation">Cancel the common factor</option>
              <option value="zeros">Find the zeros in the domain</option>
            </select>
          </label>
          <p id={response._id + "-review-help"}>
            Check the student&apos;s work before selecting one missed step in Problem 2. Leave this
            blank if the work does not show a specific error.
          </p>
          <p>Exclude x = −3 and x = 5. Cancel x + 3. The only zero is x = 3.</p>
          <p>
            Use Integrated Math 3 (IM3) Lesson 7.1 Example 1 for cancellation and original
            exclusions. Use IM3 Lesson 7.4 Example 2 for algebraic zeros.
          </p>
        </div>
      )}
      <label>
        Feedback
        <textarea
          className="input-field w-full"
          name="feedback"
          maxLength={5000}
          defaultValue={response.feedback ?? ""}
        />
      </label>
    </ActionForm>
  );
}
function PracticeReview({ check }: { check: Omit<LessonCheck, "entry"> }) {
  return (
    <details className="my-2 rounded-panel border border-subtle p-3">
      <summary>Check one possible earlier step · {check.title}</summary>
      <p className="mt-2">
        A score alone cannot identify the error. Ask the student to show the work.
      </p>
      {(
        [
          [check.earlierLesson, check.step],
          ["If needed, explain the step and try again", check.retry],
          ["Return to the lesson with a new problem", check.returnTask],
        ] as const
      ).map(([label, question]) => (
        <div className="mt-3" key={label}>
          <strong>{label}</strong>
          <p>{question.prompt}</p>
          <p>{question.choices.join(" · ")}</p>
          <p>
            <strong>Answer</strong> {question.answer}
          </p>
          <p>{question.explanation}</p>
        </div>
      ))}
    </details>
  );
}

const sharedLabels = { step: "First answer", retry: "Retry", returnTask: "Return problem" };

export function SharedStepReview({ steps }: { steps: TransferReview["sharedSteps"] }) {
  return steps?.map(({ title, earlierLesson, responses }) => (
    <details
      key={title}
      className="rounded-panel border border-subtle p-3 [overflow-wrap:anywhere]"
    >
      <summary className="cursor-pointer py-2 font-semibold">Shared steps · {title}</summary>
      <p>{earlierLesson}</p>
      <ol className="mt-2 space-y-3">
        {responses.map(({ stage, prompt, choice, correct, earlierLesson: source }, index) => (
          <li key={index}>
            <strong>{source ? "Additional step" : sharedLabels[stage]}</strong>
            {source && <p>{source}</p>}
            {stage === "retry" &&
              !correct &&
              responses[index - 1]?.stage === "step" &&
              !responses[index - 1].correct && (
                <p className="mt-2 font-semibold">
                  Check this step with the student. Both earlier answers were incorrect.
                </p>
              )}
            <p>{prompt}</p>
            <p>
              Student answer · {choice} · {correct ? "Correct" : "Incorrect"}
            </p>
          </li>
        ))}
      </ol>
    </details>
  ));
}

type PracticeAttempt = Student["submissions"][number];

function latestScoredAttempt(attempts: PracticeAttempt[], max: number) {
  const time = Math.max(...attempts.map((s) => s.submittedAt));
  const latest = attempts.filter((s) => s.submittedAt === time);
  if (latest.length !== 1) return;
  const [attempt] = latest;
  const { score, maxScore } = attempt;
  if (
    maxScore === max &&
    score !== undefined &&
    Number.isSafeInteger(score) &&
    score >= 0 &&
    score <= max
  )
    return attempt;
}

function currentTransferMiss(s: PracticeAttempt, submissions: PracticeAttempt[]) {
  const review = s.transferReview;
  if (!review?.missed.length || !Number.isSafeInteger(s.submittedAt) || s.submittedAt <= 0)
    return false;

  // Attempt numbers distinguish submissions saved in the same millisecond.
  return submissions.every(
    (other) =>
      other === s ||
      other.stableActivityId !== s.stableActivityId ||
      (other.submittedAt <= s.submittedAt &&
        (other.transferReview
          ? other.transferReview.attempt < review.attempt
          : other.submittedAt < s.submittedAt)),
  );
}

function submissionTime(value: number) {
  const date = new Date(value);
  return Number.isSafeInteger(value) && value > 0 && Number.isFinite(date.getTime())
    ? formatSchoolTime(value)
    : "Submission time unavailable";
}

function practiceMode(activity?: string) {
  if (activity?.endsWith(".guided_practice")) return "Guided practice";
  if (activity?.endsWith(".independent_practice")) return "Independent practice";
  if (activity?.endsWith(".worked_example")) return "Worked example";
  if (activity?.endsWith(".transfer.v1")) return "Skill check";
  return "Practice";
}

function PracticeResults({
  student,
  onConfirmed,
}: {
  student: Student;
  onConfirmed: (id: string) => void;
}) {
  const { submissions } = student;
  const reviews = new Map<
    PracticeAttempt,
    { node: string; check?: LessonCheck; earlier?: (typeof dashboardChecks)[number][4] }
  >();
  let degreeResult: PracticeAttempt | undefined;
  for (const [node, max, topic, index, earlier] of dashboardChecks) {
    const check = lessonChecks[topic][index];
    const attempts = submissions.filter(
      (s) =>
        s.stableActivityId === `${node}.guided_practice` ||
        s.stableActivityId === `${node}.independent_practice`,
    );
    // Do not fall back to a stale score if the latest result is unclear.
    if (attempts.some((s) => !Number.isSafeInteger(s.submittedAt) || s.submittedAt <= 0)) continue;
    const latest = latestScoredAttempt(attempts, max);
    if (!latest) continue;
    if (node === PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_NODE_ID) degreeResult = latest;
    // A correct Guided answer cannot resolve an Independent error.
    const result =
      latest.score === max && latest.stableActivityId === `${node}.guided_practice`
        ? latestScoredAttempt(
            attempts.filter((s) => s.stableActivityId === `${node}.independent_practice`),
            max,
          )
        : latest;
    const selected = result ?? latest;
    reviews.set(selected, selected.score === max ? { node } : { node, check, earlier });
  }
  return (
    <ul>
      {submissions.map((s) => {
        const review = s.dashboardIntroduction;
        if (review) {
          return (
            <li key={s._id}>
              <Topic11ExposureForm
                studentId={student.id}
                studentName={student.name}
                submissionId={s._id}
                lessonTitle={review.skillTitle}
                submittedAt={s.submittedAt}
                practiceReview={review}
                onConfirmed={onConfirmed}
                classes={review.classChoices.map(({ classId, className }) => ({
                  id: classId,
                  name: className,
                }))}
              />
            </li>
          );
        }
        const topic = s.stableActivityId?.match(/^math\.precalc\.skill\.(\d+\.\d+)\./)?.[1];
        const transfer = s.transferReview;
        if (s.stableActivityId?.endsWith(".transfer.v1")) {
          if (
            !transfer ||
            s.maxScore !== transfer.parts.length ||
            s.score !== transfer.parts.filter((part) => part.isCorrect).length ||
            s.score + transfer.missed.length !== s.maxScore
          ) {
            return (
              <li key={s._id}>
                <strong>{topic && `Topic ${topic} · `}Skill check</strong>
                <p>{submissionTime(s.submittedAt)}</p>
                <p>Cannot verify this score. Check fresh work before you decide on practice.</p>
              </li>
            );
          }
          const skill = s.stableActivityId.slice(0, -".transfer.v1".length);
          const current = currentTransferMiss(s, submissions);
          const advice = current
            ? firstStepAdvice(transfer.row, transfer.missed, transfer.attempt)
            : "";
          return (
            <li key={s._id} className="space-y-2">
              <strong>
                {topic && `Topic ${topic} · `}
                {transfer.title} · Attempt {transfer.attempt} · {s.score}/{s.maxScore}
              </strong>
              <p>{submissionTime(s.submittedAt)}</p>
              <p>Practice only. This score gives no mastery credit.</p>
              <p>{transfer.prompt}</p>
              {transfer.wave && <WaveGraph wave={transfer.wave} />}
              {transfer.semiLog && <SemiLogGraph graph={transfer.semiLog} />}
              {transfer.points && <SegmentGraph points={transfer.points} />}
              {transfer.curve && <PolynomialGraph graph={transfer.curve} />}
              <ul>
                {transfer.parts.map(({ label, rawAnswer, isCorrect }) => (
                  <li key={label}>
                    {label} · {rawAnswer} · {isCorrect ? "Correct" : "Check"}
                  </li>
                ))}
              </ul>
              <p className="whitespace-pre-line">{s.feedback}</p>
              <SharedStepReview steps={transfer.sharedSteps} />
              {current && (
                <>
                  {advice && <p>{advice}</p>}
                  <p>
                    The student can share a completed check from Review your steps. Unshared answers
                    stay private. Compare the first answer with any retry.
                  </p>
                  {recoveryChecks(transfer.row, transfer.missed, transfer.attempt).map((check) => (
                    <PracticeReview key={check.title} check={check} />
                  ))}
                </>
              )}
              <Link
                href={"/teacher/assessments?skill=" + skill}
                className="underline block my-2"
                prefetch={false}
              >
                Open written checks for this skill
              </Link>
            </li>
          );
        }
        const written = reviews.get(s);
        return (
          <li key={s._id}>
            <strong>
              {topic && s.skillTitle && `Topic ${topic} · `}
              {s.skillTitle || "Skill unavailable"} · {practiceMode(s.stableActivityId)}
            </strong>{" "}
            {s.score ?? "Ungraded"}/{s.maxScore ?? "—"} · {submissionTime(s.submittedAt)}
            {s.feedback && <p className="whitespace-pre-line">{s.feedback}</p>}
            {s.alternate && <p>{formBLabel}</p>}
            {s === degreeResult && (
              <p className="mt-2">
                This score checks only the least degree. In Topic 1.5 Independent Practice, Problem
                2, check both conjugates and the count with multiplicities. Give the Day 16
                polynomial from the teacher key. Ask for a separate written response that shows the
                complete factorization with all four linear factors.
              </p>
            )}
            {written?.check && <PracticeReview check={written.check} />}
            {written?.earlier && (
              <p className="my-2">
                <Link
                  href={"/teacher/assessments?standard=" + written.earlier.row}
                  prefetch={false}
                  className="underline"
                >
                  Check the earlier skill · {written.earlier.title}
                </Link>{" "}
                Use separate written work. This score gives no automatic credit for the earlier
                skill.
              </p>
            )}
            {written && (
              <Link
                href={"/teacher/assessments?skill=" + written.node}
                prefetch={false}
                className="underline block my-2"
              >
                Open written checks for this skill
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function openPractice(studentId: string) {
  const panel = document.getElementById("practice-" + studentId);
  if (panel instanceof HTMLDetailsElement) {
    panel.open = true;
    panel.querySelector("summary")?.focus();
  }
}

export function TeacherCourse({
  data,
  topic11Candidates,
  gradebook = false,
}: {
  data: TeacherData;
  topic11Candidates: Topic11TeacherCandidate[];
  gradebook?: boolean;
}) {
  const roster = new Map(data.classes.map(({ _id }) => [_id, new Map<string, string>()]));
  const practiceClass = new Map<string, string>();
  for (const { _id, classId, studentId, status } of data.enrollments) {
    const members = roster.get(classId);
    if (!members || status !== "active") continue;
    members.set(studentId, _id);
    if (!practiceClass.has(studentId)) practiceClass.set(studentId, classId);
  }
  const [confirmed, setConfirmed] = useState<string[]>([]);
  function onConfirmed(id: string) {
    setConfirmed((previous) => [...previous, id]);
  }
  const introductions = topic11Candidates.filter(
    (candidate) => !confirmed.includes(candidate.submissionId),
  );
  const pendingReviews = data.students.filter((student) =>
    student.submissions.some(
      ({ _id, dashboardIntroduction }) =>
        !confirmed.includes(_id) &&
        dashboardIntroduction?.status === "pending" &&
        dashboardIntroduction.classChoices.length > 0,
    ),
  );
  const answers = data.students.flatMap((student) =>
    (student.pending ?? []).map((answer) => ({ ...answer, student })),
  );
  answers.sort((a, b) => a.createdAt - b.createdAt);
  const checkIns = data.students.flatMap((student) =>
    (student.checkIns ?? []).map((entry) => ({ ...entry, student })),
  );
  checkIns.sort(
    (a, b) => Number(b.inactive) - Number(a.inactive) || b.remaining.length - a.remaining.length,
  );
  return (
    <div className="grid gap-6">
      <TeacherPriorities
        review={
          <>
            <h3>Answers to review ({answers.length})</h3>
            {answers.length > 0 && (
              <ol className="divide-y divide-subtle">
                {answers.map(({ id, student, createdAt }, index) => (
                  <li key={id}>
                    <Link
                      className="flex flex-wrap justify-between gap-x-4 rounded py-3 underline"
                      prefetch={false}
                      href={`/teacher/gradebook/${encodeURIComponent(student.id)}?response=${encodeURIComponent(id)}`}
                    >
                      <span>
                        {index + 1}. {student.name} ({student.username})
                      </span>
                      <span>{submissionTime(createdAt)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
            <h3>
              {pendingReviews.length
                ? "Classroom introductions"
                : "Topic 1.1 classroom introductions"}
            </h3>
            {pendingReviews.length
              ? pendingReviews.map((student) => (
                  <button
                    key={student.id}
                    type="button"
                    className="block py-2 underline"
                    onClick={() => openPractice(student.id)}
                  >
                    Review introductions for {student.name} ({student.username})
                  </button>
                ))
              : introductions.length === 0 && (
                  <p>No Topic 1.1 classroom introductions are waiting for confirmation.</p>
                )}
            {introductions.map((candidate) => (
              <a
                key={candidate.submissionId}
                className="block py-2 underline"
                href={"#introduction-" + candidate.submissionId}
              >
                Review introduction for {candidate.learnerName}
              </a>
            ))}
          </>
        }
        checkIn={
          checkIns.length ? (
            <ul className="divide-y divide-subtle">
              {checkIns.map(({ student, classId, inactive, remaining, earlier }) => (
                <li key={student.id + ":" + classId} className="py-2">
                  <Link
                    href={"/teacher/gradebook/" + encodeURIComponent(student.id)}
                    prefetch={false}
                    className="font-semibold underline"
                  >
                    {student.name} ({student.username})
                  </Link>
                  <p>{data.classes.find((c) => c._id === classId)?.name}</p>
                  {inactive && <p>No saved AP work in 7 days.</p>}
                  {earlier && earlier.length > 0 && (
                    <p>
                      {earlier.length === 1
                        ? "Earlier reflection for Topic"
                        : "Earlier reflections for Topics"}{" "}
                      {earlier.join(", ")}. Check the earlier work before you request a new
                      reflection.
                    </p>
                  )}
                  {remaining.length > 0 && (
                    <p>
                      {remaining.length} assigned{" "}
                      {remaining.length === 1 ? "reflection" : "reflections"} missing. Start with
                      Topic {remaining[0]}.
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>No check-ins for the current class roster.</p>
          )
        }
      />
      {topic11Candidates.map((candidate) => (
        <div
          key={candidate.submissionId}
          id={"introduction-" + candidate.submissionId}
          tabIndex={-1}
        >
          <Topic11ExposureForm
            onConfirmed={onConfirmed}
            studentId={candidate.learnerId}
            studentName={candidate.learnerName}
            submissionId={candidate.submissionId}
            lessonTitle={candidate.lessonLabel}
            submittedAt={candidate.acknowledgedAt}
            classes={candidate.classChoices.map((classroom) => ({
              id: classroom.classId,
              name: classroom.className,
            }))}
          />
        </div>
      ))}
      <section>
        <h2>{gradebook ? "Student work and grades" : "Class roster"}</h2>
        {data.students.length === 0 && (
          <p>
            No students are enrolled in your active classes.{" "}
            <Link href="/teacher/classes" className="underline">
              {data.classes.length ? "Enroll a student" : "Create a class"}
            </Link>
          </p>
        )}
        {data.classes.length > 1 && (
          <nav
            aria-label="Class rosters"
            className="flex flex-wrap gap-4 my-3 [overflow-wrap:anywhere]"
          >
            {data.classes.map(({ _id, name }) => (
              <a key={_id} href={"#roster-" + _id} className="underline">
                {name}
              </a>
            ))}
          </nav>
        )}
        {data.classes.map(({ _id: classId, name }) => {
          const members = roster.get(classId)!;
          const students = data.students.filter((student) => members.has(student.id));
          return (
            <section
              key={classId}
              aria-labelledby={"roster-" + classId}
              className="mt-5 [overflow-wrap:anywhere]"
            >
              <h3 id={"roster-" + classId} tabIndex={-1} className="text-lg font-semibold">
                {name}
              </h3>
              {!students.length && <p>No students are enrolled in this class.</p>}
              {students.map((student) => {
                const primary = practiceClass.get(student.id) === classId;
                return (
                  <details
                    id={primary ? "practice-" + student.id : undefined}
                    key={student.id}
                    className="border border-subtle rounded-panel p-4 my-3"
                  >
                    <summary className="cursor-pointer">
                      {student.name} ({student.username})
                    </summary>
                    <StudentPasswordReset
                      studentId={student.id}
                      username={student.username}
                      classId={classId}
                    />
                    <Link
                      href={`/teacher/students/${encodeURIComponent(student.id)}#enrollment-${members.get(student.id)}`}
                      prefetch={false}
                      className="block my-3 underline"
                    >
                      Manage {student.name} ({student.username}) in {name}
                    </Link>
                    <Link
                      href={`/teacher/gradebook/${student.id}`}
                      prefetch={false}
                      className="underline"
                    >
                      Review written responses for {student.name} ({student.username})
                    </Link>
                    {primary ? (
                      <>
                        <h4 className="mt-4">Practice results</h4>
                        <p>
                          These results include work from all AP Precalculus classes for this
                          student.
                        </p>
                        <p>
                          These scores can include draft activities. Check independent work before
                          recording mastery. A saved worked example does not confirm classroom
                          instruction.
                        </p>
                        <Link
                          href={`/teacher/gradebook/${encodeURIComponent(student.id)}?practice=1`}
                          prefetch={false}
                          className="my-2 block underline"
                        >
                          Review all skill checks for {student.name}
                        </Link>
                        <PracticeResults student={student} onConfirmed={onConfirmed} />
                        <p className="text-sm mt-4">Shows the latest 100 practice submissions.</p>
                      </>
                    ) : (
                      <a
                        className="mt-3 block underline"
                        href={"#practice-" + student.id}
                        onClick={(event) => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                            return;
                          event.preventDefault();
                          openPractice(student.id);
                        }}
                      >
                        Open shared practice results for {student.name} ({student.username})
                      </a>
                    )}
                  </details>
                );
              })}
            </section>
          );
        })}
      </section>
    </div>
  );
}

export function ClassSetup({ data }: { data: TeacherData }) {
  const classSelect = (
    <label>
      Class
      <select aria-label="Class" name="classId" className="input-field w-full" required>
        {data.classes.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="grid gap-6">
      <section>
        <h2>Create a class</h2>
        <ActionForm action="createClass">
          <label>
            Class name
            <input className="input-field w-full" name="name" required maxLength={100} />
          </label>
        </ActionForm>
      </section>
      {data.classes.length > 0 && (
        <>
          <section>
            <h2>Enroll a student</h2>
            <p>Enter an existing student username in your organization.</p>
            <ActionForm action="enrollStudent">
              {classSelect}
              <label>
                Student username
                <input className="input-field w-full" name="username" required maxLength={255} />
              </label>
            </ActionForm>
          </section>
          <section>
            <h2>Assign a lesson</h2>
            <ActionForm action="assignLesson">
              {classSelect}
              <label>
                Lesson
                <select aria-label="Lesson" className="input-field w-full" name="lessonId" required>
                  {data.lessons.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.unitNumber}.{l.orderIndex} {l.title}
                    </option>
                  ))}
                </select>
              </label>
            </ActionForm>
            <ul>
              {data.assignments.map((a) => (
                <li key={a._id}>
                  {data.classes.find((c) => c._id === a.classId)?.name}:{" "}
                  {data.lessons.find((l) => l._id === a.lessonId)?.title}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

export function StudentControls({ data, student }: { data: TeacherData; student: Student }) {
  return (
    <>
      <h2 className="mt-4">Class enrollment</h2>
      {data.enrollments
        .filter((e) => e.studentId === student.id)
        .map((enrollment) => (
          <ActionForm
            key={enrollment._id}
            action="setEnrollmentStatus"
            withdrawal={`Withdraw ${student.name} (${student.username}) from ${data.classes.find((c) => c._id === enrollment.classId)?.name ?? "this class"}?`}
          >
            <p id={"enrollment-" + enrollment._id} tabIndex={-1}>
              {data.classes.find((c) => c._id === enrollment.classId)?.name}
            </p>
            <input type="hidden" name="enrollmentId" value={enrollment._id} />
            <label>
              Enrollment status
              <select
                aria-label="Enrollment status"
                className="input-field w-full"
                name="status"
                defaultValue={enrollment.status}
              >
                <option value="active">Active</option>
                <option value="withdrawn">Withdrawn</option>
              </select>
            </label>
          </ActionForm>
        ))}
      <h2 className="mt-4">Competency review</h2>
      <p>
        Each new level replaces the previous level for that standard. Use the date of the student’s
        independent work when you compare progress across courses.
      </p>
      <ul>
        {student.competencies.map((c) => (
          <li key={c._id}>
            <span>
              {data.standards.find((s) => s._id === c.standardId)?.code ?? "Standard unavailable"}:{" "}
              {c.masteryLevel}/4
            </span>
            <span className="block text-sm">Last saved · {formatSchoolTime(c.lastUpdated)}</span>
          </li>
        ))}
      </ul>
      <ActionForm action="recordCompetency">
        <input type="hidden" name="studentId" value={student.id} />
        <label>
          Standard
          <select
            aria-label="Standard"
            className="input-field w-full"
            name="standardId"
            defaultValue=""
            required
          >
            <option value="" disabled>
              Select a standard
            </option>
            {data.standards.map((s) => (
              <option key={s._id} value={s._id}>
                {s.code}: {s.description}
              </option>
            ))}
          </select>
        </label>
        <label>
          Mastery level (0 to 4)
          <input
            className="input-field w-full"
            type="number"
            name="masteryLevel"
            min="0"
            max="4"
            step="1"
            required
          />
        </label>
      </ActionForm>
    </>
  );
}
