import { outcomeText } from "@/lib/practice/outcome";
import type { FunctionReturnType } from "convex/server";
import { studentPrerequisitePath } from "@/lib/courses/prerequisites";
import { studentDashboardPath } from "@/lib/student/navigation";
import { loadTopicPractice } from "@/components/precalc/student/TopicPractice";
import { WorkedExampleLinks } from "@/components/precalc/student/WorkedExampleLinks";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonWrittenResponse } from "@/components/precalc/course/LessonWrittenResponse";

import { LessonGlossary } from "@/components/lesson/LessonGlossary";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { PrecalculusTopic11DailyCurriculumPilot } from "@/components/precalc/student/PrecalculusTopic11DailyCurriculumPilot";
import {
  PrecalculusMasteryAdvantagePilot,
  SavedPrecalculusPracticeResult,
} from "@/components/precalc/student/PrecalculusMasteryAdvantagePilot";
import { Topic18RationalSelfCheck } from "@/components/precalc/student/Topic18RationalSelfCheck";
import { Topic38TangentSelfCheck } from "@/components/precalc/student/Topic38TangentSelfCheck";
import { LessonResponse } from "@/components/precalc/course/LessonResponse";
import { LessonChecks } from "@math-platform/lesson-renderer/components";
import { studentLessonText, writtenPrompt } from "@/lib/precalc/lesson-source";
import { matchesWrittenPrompt, writtenChecks, phaseTitleFor } from "@/lib/precalc/written-checks";
import { practiceReturn } from "@/lib/precalc/practice/dashboard-checks";
import { lessonChecks } from "@/lib/precalc/lesson-checks";
import type { IntervalClassificationProps } from "@math-platform/math-content/schemas";

type ResponseRow = {
  _id: string;
  response: string;
  score?: number;
  maxScore?: number;
  feedback?: string;
  rationalReview?: unknown;
  writtenReview?: string;
};
type Phase = {
  phaseNumber: number;
  phaseType: string;
  _id: string;
  title: string;
  canReviewRationalZeros?: boolean;
  sections: {
    _id: string;
    sectionType: string;
    content: { markdown?: string; activityId?: string; componentKey?: string };
  }[];
  responses: ResponseRow[];
};

// These introductions explain their own examples. Other Explore phases ask for work,
// including derivations and calculations without a question mark.
const readingOnlyExplore = new Set([
  "1.1",
  "1.3",
  "1.5",
  "1.6",
  "1.11",
  "1.13",
  "2.9",
  "2.10",
  "2.13",
  "2.14",
  "2.15",
  "4.4",
  "4.6",
  "4.8",
  "4.9",
  "4.13",
]);

function asksForWork(topic: string, phase: Phase) {
  if (phase.phaseType === "explore") return !readingOnlyExplore.has(topic);
  if (phase.phaseType === "worked_example")
    return phase.sections.some((section) => section.sectionType === "activity");
  return phase.phaseType !== "vocabulary" && phase.phaseType !== "learn";
}

export default async function PrecalcLesson({
  lessonSlug,
  learnerId,
  completed,
  savedPracticeBase,
  exercise,
}: {
  lessonSlug: string;
  learnerId: string;
  completed?: boolean;
  savedPracticeBase?: string;
  exercise?: string | string[];
}) {
  const slug = /^([1-4])-([1-9]\d?)-[a-z0-9-]+$/.exec(lessonSlug);
  const topic = slug ? slug[1] + "." + slug[2] : lessonSlug;
  const source = practiceReturn(topic, exercise);
  if (!/^[1-4]\.\d{1,2}$/.test(topic)) notFound();
  const [unit, number] = topic.split(".").map(Number);
  const selectedTopic = unit === 1 && number === 1;
  const tangentLessonAnchor = unit === 3 && number === 8 ? "tangent-lesson-phases" : undefined;
  const lessonAnchor = tangentLessonAnchor ?? "lesson-phases";
  const lesson: {
    title: string;
    slug: string;
    version: number;
    previousTopic: string | null;
    nextTopic: string | null;
    phases: Phase[];
    transferChecks?: { row: number; title: string; sourceTopic?: string }[];
    topic11?: NonNullable<FunctionReturnType<typeof internal.precalc.course.getLesson>>["topic11"];
  } | null = await fetchInternalQuery(internal.precalc.course.getLesson, {
    learnerId,
    unit,
    topic: number,
  });
  if (!lesson || (slug && lesson.slug !== lessonSlug)) notFound();
  const { workedSource, deliveryState, approvedPilot = [], savedPractice } = lesson.topic11 ?? {};
  const prerequisite = studentPrerequisitePath("precalc", lesson.slug);
  const id = `${unit}.${number}`;
  const workedPhases = lesson.phases.filter((p) => p.phaseNumber === 4);
  const examplePhase =
    workedPhases.length === 1 && workedPhases[0].phaseType === "worked_example"
      ? workedPhases[0]
      : undefined;
  const { practice, selectedState } = await loadTopicPractice(id, learnerId, Boolean(examplePhase));
  // The interval exercise in Topic 1.1 is available only after teacher confirmation.
  const intervalUnavailable =
    selectedTopic &&
    source?.index === 0 &&
    (deliveryState !== "ready_for_practice" ||
      !selectedState ||
      !approvedPilot.some(
        (item: { mode: string }) => exercise === `${selectedState.nodeId}-${item.mode}`,
      ));
  const optional = lessonChecks[id] ?? [];
  const check = writtenChecks[id];
  const candidates = check
    ? lesson.phases.filter((p) => p.title === phaseTitleFor(check.target))
    : [];
  const phase = candidates.length === 1 ? candidates[0] : undefined;
  const current =
    check &&
    lesson.version === check.version &&
    phase &&
    phase.sections.length === 1 &&
    phase.sections[0].sectionType === "text" &&
    matchesWrittenPrompt(id, phase.title, phase.sections[0].content.markdown, writtenPrompt(id));
  const latest = phase?.responses[0];
  const recommendation =
    current &&
    latest?.writtenReview === check.title &&
    latest.response.trim() &&
    latest.score !== undefined &&
    latest.maxScore !== undefined &&
    Number.isFinite(latest.score) &&
    Number.isFinite(latest.maxScore) &&
    latest.score >= 0 &&
    latest.score < latest.maxScore
      ? { index: optional.length, target: check.target, returnId: "phase-" + phase._id }
      : undefined;
  const rationalPhase =
    id === "1.8" ? lesson.phases.find((p) => p.canReviewRationalZeros === true) : undefined;
  const writtenWorkAnchor = rationalPhase
    ? `phase-${rationalPhase._id}${completed ? "" : "-written-work"}`
    : undefined;
  const rationalAnswer = rationalPhase?.responses[0];
  const review = rationalAnswer?.rationalReview;
  const rationalRecommendation =
    rationalAnswer &&
    (review === "restrictions" || review === "cancellation" || review === "zeros") &&
    rationalAnswer.score !== undefined &&
    rationalAnswer.maxScore !== undefined &&
    Number.isFinite(rationalAnswer.score) &&
    Number.isFinite(rationalAnswer.maxScore) &&
    rationalAnswer.score >= 0 &&
    rationalAnswer.score < rationalAnswer.maxScore
      ? review
      : undefined;
  return (
    <div key={learnerId} className="max-w-4xl mx-auto p-6">
      <nav aria-label="Course" className="flex flex-wrap gap-x-4">
        <Link
          href={studentDashboardPath("precalc")}
          className="inline-flex min-h-11 items-center underline"
        >
          Dashboard
        </Link>
        <Link
          href="/student/precalc/lesson"
          className="inline-flex min-h-11 items-center underline"
        >
          All lessons
        </Link>
        <Link
          href="/student/precalc/assessments"
          className="inline-flex min-h-11 items-center underline"
        >
          All practice and skill checks
        </Link>
        <Link
          href="/student/precalc/lesson?view=history"
          className="inline-flex min-h-11 items-center underline"
        >
          My written work
        </Link>
      </nav>
      <h1 className="mt-6">
        {topic} {lesson.title}
      </h1>
      {completed && <p>You completed this course. You can review your submitted work.</p>}
      <div>
        {prerequisite && (
          <Link
            href={prerequisite}
            prefetch={false}
            className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          >
            Practice earlier skills
          </Link>
        )}
      </div>
      {unit === 4 && <p>Unit 4 is not assessed on the AP Exam.</p>}
      <nav
        id={lessonAnchor}
        tabIndex={-1}
        aria-label="Lesson phases"
        className="flex flex-wrap gap-4 my-6"
      >
        {lesson.phases.map((phase) => (
          <a className="underline" key={phase._id} href={`#phase-${phase._id}`}>
            {phase.title}
          </a>
        ))}
      </nav>
      {lesson.phases.map((phase) => {
        const selectedWorkedOnly = Boolean(
          selectedTopic &&
          workedSource &&
          phase.sections.length === 1 &&
          phase.sections[0]?.sectionType === "activity" &&
          phase.sections[0]?.content.activityId === workedSource?.activityId &&
          phase.sections[0]?.content.componentKey === workedSource.componentKey,
        );
        return (
          <section
            key={phase._id}
            id={`phase-${phase._id}`}
            tabIndex={-1}
            className="rounded-panel border border-subtle p-6 my-6"
          >
            <h2>{phase.title}</h2>
            <LessonGlossary
              course="precalc"
              topic={topic}
              content={phase.sections
                .map((s) =>
                  s.sectionType === "text" && s.content.markdown
                    ? studentLessonText(id, phase.title, s.content.markdown)
                    : "",
                )
                .join("\n")}
            />
            {phase.sections.map((section) =>
              section.sectionType === "text" && section.content.markdown ? (
                <LessonWrittenResponse
                  key={section._id}
                  content={studentLessonText(id, phase.title, section.content.markdown)}
                />
              ) : section.sectionType === "activity" &&
                section.content.componentKey === "precalculus-topic-1-1-daily-curriculum" ? (
                deliveryState === "needs_acknowledgement" &&
                workedSource &&
                section.content.activityId === workedSource.activityId &&
                section.content.componentKey === workedSource.componentKey ? (
                  <fieldset key={section._id} disabled={completed} className="min-w-0">
                    <PrecalculusTopic11DailyCurriculumPilot
                      stableActivityId={workedSource.stableActivityId}
                      activityProps={workedSource.props as IntervalClassificationProps}
                    />
                  </fieldset>
                ) : deliveryState === "awaiting_teacher_confirmation" ? (
                  <p key={section._id} role="status">
                    Your acknowledgement is saved.{" "}
                    {!completed && (
                      <>
                        Wait for your teacher to confirm the lesson before you start practice.{" "}
                        {/* oxlint-disable-next-line next/no-html-link-for-pages -- Request current teacher state from the server on this same lesson URL. */}
                        <a className="underline" href="/student/precalc/lesson/1.1">
                          Check lesson status
                        </a>
                      </>
                    )}
                  </p>
                ) : deliveryState === "ready_for_practice" ||
                  (phase === examplePhase &&
                    phase.sections.some(
                      (s) => s.sectionType === "text" && s.content.markdown?.trim(),
                    )) ? null : (
                  <div key={section._id}>
                    <p>This worked example is not available.</p>
                    {!completed && !selectedWorkedOnly && (
                      <p>
                        A written response goes to your teacher for review. It does not unlock
                        practice.
                      </p>
                    )}
                  </div>
                )
              ) : null,
            )}
            {!completed &&
              (phase === rationalPhase ? (
                <div id={writtenWorkAnchor} tabIndex={-1}>
                  <LessonResponse phaseId={phase._id} />
                </div>
              ) : (
                !selectedWorkedOnly &&
                asksForWork(id, phase) && <LessonResponse phaseId={phase._id} />
              ))}
            {phase === examplePhase && <WorkedExampleLinks topic={id} />}
            {phase.responses.length > 0 && (
              <details className="mt-4">
                <summary>Your submitted work ({phase.responses.length})</summary>
                {phase.responses.map((response) => (
                  <article className="border-t border-subtle mt-3 pt-3" key={response._id}>
                    <p className="whitespace-pre-wrap">{response.response}</p>
                    <p>
                      {response.score === undefined || response.maxScore === undefined
                        ? "Awaiting teacher review"
                        : outcomeText(response.score, response.maxScore)}
                    </p>
                    <p>{response.feedback}</p>
                  </article>
                ))}
              </details>
            )}
          </section>
        );
      })}
      {(practice || selectedTopic) && (
        <fieldset disabled={completed} className="min-w-0">
          {completed && <legend>Review only. You cannot submit new answers.</legend>}
          {practice}
          {deliveryState === "ready_for_practice" &&
            approvedPilot.map((item) =>
              item.mode === "worked_example" ? null : (
                <PrecalculusMasteryAdvantagePilot
                  key={item.mode}
                  knowledgeState={selectedState}
                  mode={item.mode}
                  seed={item.mode === "guided_practice" ? 0 : 2}
                  stableActivityId={item.stableActivityId}
                  activityProps={item.props}
                  savedResult={
                    item.mode === "guided_practice"
                      ? savedPractice?.guidedPractice
                      : savedPractice?.independentPractice
                  }
                />
              ),
            )}
          {savedPractice &&
            [savedPractice.guidedPractice, savedPractice.independentPractice]
              .filter((item) => item !== null)
              .filter(
                (item) =>
                  deliveryState !== "ready_for_practice" ||
                  !approvedPilot.some((activity: { mode: string }) => activity.mode === item.mode),
              )
              .map((item) => (
                <SavedPrecalculusPracticeResult
                  key={`${item.submissionId}:${item.deliveryState}`}
                  result={item}
                />
              ))}
        </fieldset>
      )}
      {(lesson.previousTopic || lesson.nextTopic) && (
        <nav aria-label="Adjacent topics" className="my-6 flex flex-wrap justify-between gap-3">
          {lesson.previousTopic && (
            <Link
              className="inline-flex min-h-11 items-center underline"
              href={`/student/precalc/lesson/${lesson.previousTopic}`}
            >
              Previous topic {lesson.previousTopic}
            </Link>
          )}
          {lesson.nextTopic && (
            <Link
              className="ml-auto inline-flex min-h-11 items-center underline"
              href={`/student/precalc/lesson/${lesson.nextTopic}`}
            >
              Next topic {lesson.nextTopic}
            </Link>
          )}
        </nav>
      )}
      <LessonChecks
        checks={current ? [...optional, check] : optional}
        savedPracticeBase={savedPracticeBase}
        recommendation={recommendation}
        exerciseReturn={intervalUnavailable ? undefined : source}
        returnId={lessonAnchor}
      />
      {!!lesson.transferChecks?.length && (
        <nav id="independent-checks" aria-label="Independent skill checks" className="my-6">
          <h2>Independent skill checks</h2>
          {completed ? (
            <p>Open a check in a new tab to review your saved answers.</p>
          ) : (
            <p>
              Try a new problem without help. Your teacher can see the result. The result is
              evidence for your objectives. Each check opens in a new tab.
            </p>
          )}
          <ul className="mt-3 space-y-2">
            {lesson.transferChecks.map(({ row, title, sourceTopic }) => (
              <li key={row}>
                <Link
                  className="underline"
                  prefetch={false}
                  target="_blank"
                  rel="noopener"
                  href={`/student/precalc/lesson/${sourceTopic ?? id}/checks/${row}${sourceTopic ? "?from=" + id : ""}`}
                >
                  {sourceTopic && "Topic " + sourceTopic + " · "}
                  {title}
                </Link>
                {sourceTopic && (
                  <p>
                    This opens your earlier coordinate practice. Check negative radii and complex
                    numbers separately in this lesson.
                  </p>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
      {tangentLessonAnchor && <Topic38TangentSelfCheck lessonAnchor={tangentLessonAnchor} />}
      {writtenWorkAnchor && (
        <Topic18RationalSelfCheck
          key={
            rationalAnswer && rationalRecommendation
              ? rationalAnswer._id + rationalRecommendation
              : writtenWorkAnchor
          }
          recommendation={rationalRecommendation}
          writtenWorkAnchor={writtenWorkAnchor}
        />
      )}
    </div>
  );
}
