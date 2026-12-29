import { LocalTime } from "@/components/student/LocalTime";
import { outcomeText } from "@/lib/practice/outcome";
import { PrerequisitePrompt } from "@/components/courses/PrerequisitePrompt";
import { EvidenceRows } from "@math-platform/lesson-renderer/components";
import { CurriculumReviewDownload } from "@/components/teacher/CurriculumReviewDownload";
import prerequisiteLessons from "@/curriculum/prerequisite-lessons.json";
import { coursePath } from "@/lib/courses/paths";
import type { CourseEntry } from "@/lib/courses/registry";
import { PaperResults } from "@/components/teacher/PaperResults";
import type { StudentPractice } from "@/components/teacher/ClassPractice";
import { ObjectiveStates, type ObjectiveRow } from "@/components/courses/ObjectiveStates";
import im1Practice from "@/curriculum/im1/lesson-practice.json";
import { strand } from "@/lib/courses/ccss";
import { links } from "@/curriculum/prerequisite-practice.json";
import {
  publicFields,
  recentPrerequisiteLimit,
  type Stage,
} from "@/lib/practice/prerequisite-fields";
import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";
import { PracticeAttemptDetail, type SavedAttempt } from "@/components/student/Im3SkillPractice";
import { im3SkillSets, publicProblem } from "@/lib/practice/im3-skills";
import {
  TeacherRosterFilter,
  rosterHref,
  type RosterFilter,
} from "@/components/teacher/TeacherRosterFilter";
import { formatSchoolDate, StudentPasswordReset } from "@math-platform/app-shell/components";
import Link from "next/link";
import { getModuleConfig } from "@/lib/practice-tests/modules";
import type { SubmissionEvidence } from "@math-platform/practice-core/error-analysis";
import { readProgressReport, teacherReportScope } from "@/app/teacher/roster";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { SubmissionReviewPanel } from "@/components/teacher/SubmissionReviewPanel";
import {
  Im3GraphExposureForm,
  type Im3GraphExposureCandidate,
} from "@/components/teacher/Im3GraphExposureForm";

import { AssignmentStatus, type AssignedWork } from "@/components/teacher/AssignmentStatus";

interface StudentRow extends AssignedWork {
  id: string;
  username: string;
  displayName: string | null;
  completedPhases: number;
  totalPhases: number;
  progressPercentage: number;
  lastActive: string | null;
  currentLesson: string | null;
}

interface StudentDetailLesson {
  hasSavedWork: boolean;
  hasResponses: boolean;
  id: string;
  unitNumber: number;
  title: string;
  slug: string;
  description: string | null;
  totalPhases: number;
  completedPhases: number;
  progressPercentage: number;
}

interface StudentDetailUnit {
  unitNumber: number;
  unitTitle: string;
  beforeStart?: boolean;
  lessons: StudentDetailLesson[];
}

interface StudentDetail {
  practice?: SavedAttempt[];
  objectives?: ObjectiveRow[] | null;
  lessonStandards?: Record<string, string[]>;
  usedUp?: StudentPractice["usedUp"];
  prerequisites?: {
    pair: string;
    stage: Stage;
    attemptId: string;
    submittedAt: number;
    answers: string[];
    correct: boolean[];
  }[];
  status: "success" | "unauthorized" | "not_found";
  organizationName?: string;
  canResetPassword?: boolean;
  student?: { id: string; username: string; displayName: string | null };
  snapshot?: {
    completedPhases: number;
    totalPhases: number;
    progressPercentage: number;
    lastActive: string | null;
    currentLesson: string | null;
  };
  currentLessonId?: string | null;
  units?: StudentDetailUnit[];
}

interface PageProps {
  searchParams: Promise<RosterFilter & { id?: string; lesson?: string; reviewLesson?: string }>;
}

type LessonReview = {
  phases: { phaseId: string; title: string; evidence: SubmissionEvidence[] }[];
};

/**
 * Renders a single lesson progress card within the student detail view,
 * showing completion percentage, phase counts, and a progress bar.
 *
 * @param {StudentDetailLesson} lesson - The lesson data including progress metrics.
 * @param {number} index - The lesson's index position in the list.
 * @param {number} scrollTarget - The index of the lesson to highlight as the scroll target.
 * @param {string} studentId - The authorized student record ID.
 * @param {LessonReview | null | undefined} review - Submission detail for the selected lesson.
 * @returns {JSX.Element} The lesson card JSX element.
 */
function LessonCard({
  filter,
  lesson,
  index,
  scrollTarget,
  studentId,
  review,
}: {
  filter: RosterFilter;
  lesson: StudentDetailLesson;
  index: number;
  scrollTarget: number;
  studentId: string;
  review?: LessonReview | null;
}) {
  const isTarget = index === scrollTarget;
  const progressColor =
    lesson.progressPercentage === 100
      ? "bg-green-500"
      : lesson.progressPercentage > 0
        ? "bg-yellow-500"
        : "bg-muted";

  return (
    <div
      id={`lesson-${index}`}
      data-lesson-index={index}
      data-testid="teacher-student-detail-lesson-card"
      className={[
        "card-workbook p-4 space-y-3 border",
        isTarget ? "border-primary/50 ring-2 ring-primary/20" : "border-border",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-medium text-foreground [overflow-wrap:anywhere]">{lesson.title}</h3>
          {lesson.description && (
            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
              {lesson.description}
            </p>
          )}
        </div>
        <span
          className={[
            "shrink-0 px-2 py-0.5 rounded-full text-xs font-medium",
            lesson.progressPercentage === 100
              ? "bg-green-100 text-green-800"
              : lesson.progressPercentage > 0
                ? "bg-yellow-100 text-yellow-800"
                : "bg-muted text-muted-foreground",
          ].join(" ")}
        >
          {lesson.completedPhases}/{lesson.totalPhases}
        </span>
      </div>

      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${progressColor}`}
          style={{ width: `${lesson.progressPercentage}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{lesson.progressPercentage}% complete</span>
        {lesson.totalPhases > 0 && (
          <span className="font-mono-num">
            {lesson.completedPhases} of {lesson.totalPhases} phases
          </span>
        )}
      </div>
      {lesson.hasResponses && (
        <Link
          href={rosterHref(
            `/teacher/students?${new URLSearchParams({ id: studentId, reviewLesson: lesson.id })}#lesson-responses`,
            filter,
          )}
          aria-label={`Review responses for ${lesson.title}`}
          aria-current={review !== undefined ? "true" : undefined}
          className="inline-block text-sm font-medium text-primary underline"
        >
          Review responses
        </Link>
      )}
      {review !== undefined && <LessonResponses review={review} />}
    </div>
  );
}

function LessonResponses({ review }: { review: LessonReview | null }) {
  const phases = review?.phases.filter((phase) => phase.evidence.length > 0);
  return (
    <section
      id="lesson-responses"
      className="space-y-3 border-t pt-3"
      aria-label="Lesson responses"
    >
      {phases?.length ? (
        phases.map((phase) => (
          <div key={phase.phaseId} className="space-y-2">
            <h4 className="text-sm font-medium">{phase.title}</h4>
            {phase.evidence.map((evidence) => (
              <SubmissionReviewPanel
                key={evidence.activityId}
                evidence={evidence}
                errorSummary={null}
                isOpen
              />
            ))}
          </div>
        ))
      ) : (
        <p className="text-sm text-muted-foreground">No submitted responses for this lesson.</p>
      )}
    </section>
  );
}

/**
 * Renders the full student detail view including a back link, summary
 * stats, per-unit lesson progress cards, and a submission review panel.
 * Displays an error message if the student data could not be loaded.
 *
 * @param {StudentDetail} detail - The student detail data from the server query.
 * @param {number} scrollTarget - The lesson index to scroll to on mount.
 * @param {{ lessonId: string; detail: LessonReview | null }} review - The selected lesson and its submission detail.
 * @returns {JSX.Element} The student detail view JSX element.
 */
function StudentDetailView({
  course,
  filter,
  detail,
  row,
  scrollTarget,
  review,
}: {
  course: CourseEntry;
  filter: RosterFilter;
  detail: StudentDetail;
  row?: StudentRow;
  scrollTarget: number;
  review?: { lessonId: string; detail: LessonReview | null };
}) {
  if (detail.status !== "success" || !detail.student || !detail.snapshot || !detail.units) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        {detail.status === "unauthorized"
          ? "You are not authorized to view this student."
          : detail.status === "not_found"
            ? "Student not found."
            : "Unable to load student details."}
      </div>
    );
  }

  const { student, units } = detail;
  const snapshot = row ?? detail.snapshot;
  const { courseKey, unitLabel } = course;
  const objectives = detail.objectives ?? [];
  // The standards link to a lesson. Its individual objectives can test different skills.
  const byLesson = Map.groupBy(
    objectives.flatMap(({ name, lessons }, index) =>
      lessons.map((lesson) => ({ lesson, name, index })),
    ),
    ({ lesson }) => lesson,
  );
  const practiceLessons = Object.entries(detail.lessonStandards ?? {}).filter(
    ([lesson]) => !byLesson.has(lesson),
  );
  const linkedLessons = [...byLesson].filter(
    ([lesson]) => detail.lessonStandards?.[lesson]?.length,
  );
  const byStandard = Map.groupBy(
    linkedLessons.flatMap(([lesson]) =>
      (detail.lessonStandards?.[lesson] ?? []).map((code) => ({ code, lesson })),
    ),
    ({ code }) => code,
  );
  const lessonPractices: Record<string, string> = {};
  if (courseKey === "im1") {
    for (const lesson of byLesson.keys()) {
      const slug = `module-${lesson.replace(".", "-lesson-")}`;
      const item = im1Practice[slug as keyof typeof im1Practice];
      if (item && "mathematicalPractice" in item)
        lessonPractices[lesson] = item.mathematicalPractice;
    }
  }
  const byStrand = Map.groupBy([...byStandard.keys()].sort(), strand);
  const checks = (detail.prerequisites ?? []).flatMap((attempt) => {
    const link = links.find((item) => item.from + ">" + item.to === attempt.pair);
    const lesson = prerequisiteLessons.find(
      (item) => item.course === courseKey && item.target && item.code === link?.target,
    );
    if (!link || !lesson) return [];
    const fields = publicFields(attempt.pair, attempt.stage);
    const label = {
      check: "Check this step",
      practice: "Try it",
      retry: "Return to the lesson skill",
    }[attempt.stage];
    return [{ ...attempt, link, lesson, fields, label }];
  });
  const history = checks.map(
    ({ link: row, label, fields, stage, attemptId, submittedAt, answers, correct }) => (
      <details className="rounded-lg border p-3" key={attemptId}>
        <summary className="cursor-pointer py-2">
          {row.title} · {label} · {outcomeText(correct.filter(Boolean).length, correct.length)}
        </summary>
        <p>
          {row.source} → {row.target} · <LocalTime at={submittedAt} />
        </p>
        <PrerequisitePrompt question={row[stage]} />
        <ul className="space-y-1 break-words">
          {fields.map(({ label }, i) => (
            <li key={i}>
              {label} · {answers[i]} · {correct[i] ? "Correct" : "Incorrect"}
            </li>
          ))}
        </ul>
      </details>
    ),
  );
  const older = history.slice(recentPrerequisiteLimit);
  // The first result for each step is the latest, even if it falls outside recent attempts.
  const latest = checks
    .filter(
      ({ pair, stage }, i) =>
        checks.findIndex((item) => item.pair === pair && item.stage === stage) === i,
    )
    .map((item) => ({
      ...item,
      missedFields: item.fields.filter((_, index) => item.correct[index] === false),
    }));
  const missed = latest.flatMap(({ stage, missedFields, link, lesson, label }) => {
    if (!missedFields.length) return [];
    const help = missedFields[0].help;
    const anchor = `prerequisite-${link.from}-${link.to}-${stage}`;
    const path = coursePath("teacher", courseKey, "assessments");
    const keys = `${path}?prerequisites=${encodeURIComponent(lesson.slug)}`;
    return [
      <li key={anchor}>
        <Link className="text-primary underline" prefetch={false} href={`${keys}#${anchor}`}>
          {link.title} · {label} · Teacher key
        </Link>
        <p>{missedFields.map((field) => field.label).join(" · ")}</p>
        {typeof help === "string" ? (
          <p>{help}</p>
        ) : help ? (
          <Link
            className="text-primary underline"
            prefetch={false}
            href={`${keys}#prerequisite-${help.id}-check`}
          >
            Check this step · {help.title}
          </Link>
        ) : null}
      </li>,
    ];
  });
  const lessons = units.flatMap((unit) => unit.lessons);
  const started = lessons.filter(
    (lesson) =>
      lesson.completedPhases < lesson.totalPhases &&
      (lesson.hasSavedWork || lesson.hasResponses || lesson.completedPhases > 0),
  );
  const current = started.find((lesson) => lesson.id === detail.currentLessonId);
  const otherStarted = started.filter((lesson) => lesson !== current);
  const target = review?.lessonId ?? lessons[scrollTarget]?.id;
  const card = (lesson: StudentDetailLesson) => (
    <LessonCard
      key={lesson.id}
      filter={filter}
      lesson={lesson}
      index={lessons.indexOf(lesson)}
      scrollTarget={scrollTarget}
      studentId={student.id}
      review={review?.lessonId === lesson.id ? review.detail : undefined}
    />
  );

  return (
    <div className="space-y-6" data-testid="teacher-student-detail">
      <div className="flex items-center gap-4">
        <Link
          href={rosterHref("/teacher/students", filter)}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          data-testid="teacher-student-detail-back-link"
        >
          {filter.classId || filter.q ? "← Back to results" : "← Back to all students"}
        </Link>
      </div>

      <div className="card-workbook p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-2xl font-display font-bold text-foreground">
              {student.displayName ?? student.username}
            </h2>
            <p className="text-sm text-muted-foreground">@{student.username}</p>
            {detail.canResetPassword && (
              <StudentPasswordReset studentId={student.id} username={student.username} />
            )}
          </div>
          {row && <AssignmentStatus work={row} />}
        </div>

        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-2xl font-bold font-mono-num text-primary">
              {snapshot.progressPercentage}%
            </p>
            <p className="text-xs text-muted-foreground">Course progress</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-2xl font-bold font-mono-num text-foreground">
              {snapshot.completedPhases}/{snapshot.totalPhases}
            </p>
            <p className="text-xs text-muted-foreground">Phases Completed</p>
          </div>
        </div>
        {snapshot.lastActive && (
          <p className="text-sm text-muted-foreground">
            Last active: {formatSchoolDate(snapshot.lastActive)}
          </p>
        )}
      </div>

      {current && (
        <section aria-label="Current" className="grid grid-cols-1 gap-2">
          <h2 className="font-semibold text-lg">Current</h2>
          {card(current)}
        </section>
      )}
      {checks.length > 0 && (
        <section className="space-y-2" aria-label="Prerequisite checks">
          <h2 className="text-lg font-semibold">Prerequisite checks</h2>
          <p>Review the written work before you decide on mastery.</p>
          {missed.length > 0 && (
            <>
              <h3 className="font-semibold">Steps to review</h3>
              <p>These fields were incorrect on the latest attempt for each step.</p>
              <ul aria-label="Steps to review" className="space-y-2">
                {missed}
              </ul>
            </>
          )}
          <h3 className="font-semibold">Recent attempts</h3>
          <p>
            This list shows up to {recentPrerequisiteLimit} recent attempts in this course,
            including corrections.
          </p>
          {history.slice(0, recentPrerequisiteLimit)}
          {older.length > 0 && (
            <details className="space-y-2">
              <summary className="min-h-11 cursor-pointer py-3 font-semibold">
                Older results ({older.length})
              </summary>
              <p>
                Each result shows the latest answer for a step missing from the recent attempts.
              </p>
              {older}
            </details>
          )}
        </section>
      )}
      {latest.length > 0 && (
        <details className="space-y-3 rounded-xl border p-4">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">
            Export prerequisite results
          </summary>
          <p>
            These rows show the latest result for each step in this course. They omit student
            answers. A correct result can follow practice or a correction.
          </p>
          <CurriculumReviewDownload section="Review prerequisite results" />
          <EvidenceRows
            key={courseKey + "-" + student.id}
            label="Prerequisite results"
            rows={5}
            copy
            className="block w-full select-all rounded-md border border-muted-foreground bg-card p-2 font-mono text-sm"
            value={latest
              .map(({ submittedAt, link, pair, stage, correct, missedFields }) =>
                [
                  new Date(submittedAt).toISOString(),
                  link.target,
                  pair,
                  stage,
                  correct.filter(Boolean).length + "/" + correct.length,
                  ...missedFields.map((field) => field.label),
                ].join("\t"),
              )
              .join("\n")}
          />
        </details>
      )}
      {(detail.objectives || practiceLessons.length > 0) && (
        <section id="objectives" aria-label="Objectives" className="card-workbook p-5 space-y-2">
          <h2 className="text-lg font-semibold">Objectives</h2>
          {detail.lessonStandards && (
            <>
              <p>
                {objectives.length > 0 &&
                  "Open Skills to see the Common Core links for the lesson. Each result applies to an objective. "}
                Review each standard separately before you record mastery.
              </p>
              {byStrand.size > 0 && (
                <details className="space-y-3 rounded-xl border px-3">
                  <summary className="min-h-11 cursor-pointer py-3 font-medium">
                    Lessons by strand and standard
                  </summary>
                  <p>
                    Choose a lesson to find its objectives. A lesson can cover several standards.
                  </p>
                  {Array.from(byStrand, ([name, codes]) => (
                    <section key={name} aria-label={name} className="space-y-2 pb-3">
                      <h3 className="font-semibold">{name}</h3>
                      {codes.map((code) => (
                        <div key={code}>
                          <h4 className="font-medium">{code}</h4>
                          <ul className="flex flex-wrap gap-x-4 text-sm">
                            {byStandard.get(code)?.map(({ lesson }) => (
                              <li key={lesson}>
                                <a
                                  className="inline-flex min-h-11 items-center underline"
                                  href={`#lesson-objectives-${lesson}`}
                                >
                                  Lesson {lesson}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </section>
                  ))}
                  <h3 className="font-semibold">Objectives by lesson</h3>
                  <p>Choose an objective to see the result and the skills that count toward it.</p>
                  {linkedLessons.map(([lesson, rows]) => (
                    <section
                      key={lesson}
                      id={`lesson-objectives-${lesson}`}
                      aria-label={`Lesson ${lesson}`}
                      className="scroll-mt-20 pb-3"
                    >
                      <h4 className="font-medium">Lesson {lesson}</h4>
                      <ul className="divide-y text-sm">
                        {rows.map(({ name, index }) => (
                          <li key={name}>
                            <a
                              className="inline-flex min-h-11 items-center underline"
                              href={`#objective-${index}`}
                            >
                              {name}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </details>
              )}
              <Link
                className="inline-flex min-h-11 items-center font-medium underline"
                href={rosterHref(
                  coursePath(
                    "teacher",
                    courseKey,
                    `students/${encodeURIComponent(student.id)}/competency`,
                  ),
                  filter,
                )}
              >
                Review standards for this student
              </Link>
            </>
          )}
          {(objectives.length > 0 || !practiceLessons.length) && (
            <ObjectiveStates
              rows={objectives}
              lessonStandards={detail.lessonStandards}
              lessonPractices={lessonPractices}
            />
          )}
          {practiceLessons.length > 0 && (
            <section aria-labelledby="practice-lessons" className="space-y-2">
              <h3 id="practice-lessons" className="font-semibold">
                Assigned lesson practice only
              </h3>
              <p>
                These lessons have no approved objective. These links do not show standard mastery.
              </p>
              <ul className="divide-y text-sm">
                {practiceLessons.map(([lesson, codes]) => (
                  <li key={lesson} className="py-2">
                    <p className="font-medium">Lesson {lesson}</p>
                    {codes.map((code) => (
                      <p key={code}>
                        {strand(code)} · {code}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </section>
      )}
      <PaperResults
        key={`${student.id} ${courseKey}`}
        studentId={student.id}
        courseKey={courseKey}
        skills={detail.usedUp ?? []}
      />
      {!!detail.practice?.length && (
        <section aria-label="Recent practice" className="space-y-2">
          <h2 className="text-lg font-semibold">Recent practice</h2>
          <p>
            Review up to 24 answers. Each correction has its own result. The first answer to a skill
            question can count toward mastery. Corrections and topic practice do not count.
          </p>
          {detail.practice.map((attempt) => {
            const { id, form } = attempt;
            const problem = publicProblem(id, form);
            const key = id.replace(/^earlier:/, "");
            const title =
              IM3_PROBLEM_FAMILIES.find((f) => f.variantKey === key)?.displayName ??
              im3SkillSets.find((s) => s.id === id)?.title;
            if (!problem || !title) return null;
            return (
              <PracticeAttemptDetail
                key={attempt.attemptId}
                title={id === key ? title : "Earlier step · " + title}
                attempt={attempt}
                problem={problem}
              />
            );
          })}
        </section>
      )}
      {otherStarted.length > 0 && (
        <section aria-label="Started" className="grid grid-cols-1 gap-2">
          <h2 className="font-semibold text-lg">Started</h2>
          {otherStarted.map(card)}
        </section>
      )}
      <div className="divide-y divide-border">
        {units.map((unit) => {
          const remaining = unit.lessons.filter((lesson) => !started.includes(lesson));
          if (!remaining.length) return null;
          const label = `${unitLabel} ${unit.unitNumber}`;
          const title =
            courseKey === "im3" ? getModuleConfig(unit.unitNumber)?.title : unit.unitTitle;
          const named = title && title !== label && title !== `Unit ${unit.unitNumber}`;
          return (
            <details key={unit.unitNumber} open={remaining.some((lesson) => lesson.id === target)}>
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-foreground">
                {unit.unitNumber === 0 ? "Teacher lessons" : named ? `${label} · ${title}` : label}
                {unit.beforeStart && " · Review before the class start"}
              </summary>
              <div className="grid grid-cols-1 gap-3 pb-3">{remaining.map(card)}</div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Teacher students list page showing all enrolled students with
 * progress summaries and a detail panel for the selected student.
 *
 * @param {PageProps["searchParams"]} searchParams - Optional student, scroll target, and lesson to review.
 * @returns {JSX.Element} The rendered students page JSX.
 */
export default async function StudentsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { filter, scope, query, course } = await teacherReportScope(params);
  const { id: selectedId, lesson: lessonParam, reviewLesson } = params;

  const scrollTarget = lessonParam != null ? parseInt(lessonParam, 10) - 1 : -1;

  const dashboardData: {
    classes: { id: string; name: string }[];
    teacher: { username: string; organizationName: string; organizationId: string };
    students: StudentRow[];
  } | null = await readProgressReport("students", (reportStart) =>
    fetchInternalQuery(internal.teacher.getTeacherDashboardData, {
      ...scope,
      ...query,
      reportStart,
    }),
  );

  if (!dashboardData) return <p role="alert">The student list is unavailable. Reload the page.</p>;
  const { students } = dashboardData;

  let detail: StudentDetail | null = null;
  let exposureCandidates: Im3GraphExposureCandidate[] | null | undefined = [];
  if (selectedId && students.some((s) => s.id === selectedId)) {
    [detail, exposureCandidates] = await Promise.all([
      fetchInternalQuery(internal.teacher.getTeacherStudentDetail, {
        ...scope,
        studentId: selectedId,
      }),
      course.courseKey === "im3"
        ? fetchInternalQuery(internal.learningEvidence.getIm3GraphTeacherExposureCandidates, {
            teacherId: scope.userId,
          }).catch(() => undefined)
        : [],
    ]);
  }

  const showDetail = detail?.status === "success";
  if (showDetail && detail?.usedUp?.some((item) => item.exampleForm !== undefined)) {
    const { publicQuestion } = await import("@/lib/practice/skill-questions");
    detail = {
      ...detail,
      usedUp: detail.usedUp.map((item) =>
        item.exampleForm === undefined
          ? item
          : { ...item, example: publicQuestion(item.skillId, item.exampleForm) },
      ),
    };
  }
  const reviewStudent = showDetail ? detail?.student : undefined;
  const reviewTarget =
    reviewStudent &&
    detail?.units?.flatMap(({ lessons }) => lessons).find(({ id }) => id === reviewLesson);
  const review =
    reviewStudent && reviewTarget
      ? {
          lessonId: reviewTarget.id,
          detail: reviewTarget.hasResponses
            ? await fetchInternalQuery(internal.teacher.getSubmissionDetail, {
                ...scope,
                studentId: reviewStudent.id,
                lessonId: reviewTarget.id,
                studentName: reviewStudent.displayName ?? reviewStudent.username,
              })
            : null,
        }
      : undefined;

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-8">
      <div className="space-y-1">
        <p>{course.title}</p>
        <h1 className="text-3xl font-display font-bold text-foreground">
          {showDetail
            ? (detail!.student?.displayName ?? detail!.student?.username ?? "Student")
            : "Students"}
        </h1>
        <p className="text-muted-foreground text-sm">
          {showDetail
            ? "Lesson progress detail"
            : `${students.length} ${filter.q ? "found" : "enrolled"}`}
        </p>
      </div>

      {!showDetail && (
        <TeacherRosterFilter
          filter={filter}
          page="/teacher/students"
          classes={dashboardData?.classes ?? []}
        />
      )}
      {showDetail ? (
        <>
          <StudentDetailView
            course={course}
            filter={filter}
            detail={detail!}
            row={students.find((student) => student.id === selectedId)}
            scrollTarget={scrollTarget}
            review={review}
          />
          {course.courseKey === "im3" &&
            exposureCandidates !== null &&
            (exposureCandidates === undefined ? (
              <p className="card-workbook p-6">
                Could not check graph confirmations. Reload the page to try again.
              </p>
            ) : (
              <Im3GraphExposureForm
                key={JSON.stringify([selectedId, filter.classId])}
                candidates={exposureCandidates.filter(
                  (candidate) =>
                    candidate.studentId === selectedId &&
                    (!filter.classId || candidate.classId === filter.classId),
                )}
              />
            ))}
        </>
      ) : (
        <div className="grid gap-3" data-testid="teacher-student-list">
          {students.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">
              {filter.classId || filter.q ? (
                "No students match these filters."
              ) : (
                <>
                  No students are enrolled.{" "}
                  <Link className="underline" href={rosterHref("/teacher/classes", filter)}>
                    Add students
                  </Link>
                </>
              )}
            </p>
          ) : (
            students.map((student) => {
              const isSelected = student.id === selectedId;
              return (
                <div
                  key={student.id}
                  data-testid="teacher-student-list-row"
                  className={[
                    "card-workbook p-4 space-y-2 transition-all",
                    isSelected ? "border-primary/50 bg-primary/5" : "",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <Link
                        href={rosterHref(`/teacher/students?id=${student.id}`, filter)}
                        className="font-medium text-foreground hover:text-primary transition-colors"
                      >
                        {student.displayName ?? student.username}
                      </Link>
                      <p className="text-xs text-muted-foreground">{student.username}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Course progress</p>
                      <p className="font-mono-num text-sm font-bold text-primary">
                        {student.progressPercentage}%
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {student.completedPhases}/{student.totalPhases} phases
                      </p>
                    </div>
                  </div>

                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${student.progressPercentage}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    {student.lastActive && (
                      <p className="text-xs text-muted-foreground">
                        Last active: {formatSchoolDate(student.lastActive)}
                      </p>
                    )}
                    <AssignmentStatus work={student} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
