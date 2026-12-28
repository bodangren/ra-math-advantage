"use client";

import type { SharedCheckHistory } from "@/convex/teacher";
import type { LessonPracticeReceipt } from "@/lib/activities/submission";
import { AttemptComparison } from "@/components/activities/lesson-1-1/AttemptComparison";
import { StepProgress } from "@/components/activities/lesson-1-1/StepProgress";
import { WrittenReview } from "@/components/activities/lesson-1-1/WrittenReview";
import { OtherReviewSteps } from "./OtherReviewSteps";
import { LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";
import { quadraticGradeAdvice, teacherReview } from "@/lib/activities/lesson-review";
import { useState } from "react";
import { WrittenPracticeResponses } from "@/components/teacher/WrittenPracticeResponses";
import type {
  SubmissionEvidence,
  DeterministicErrorSummary,
} from "@math-platform/practice-core/error-analysis";
import { formatSchoolTime } from "@math-platform/app-shell/components";
import { getIm3MisconceptionTag } from "@/lib/practice/misconception-taxonomy";

function misconceptionLabel(tag: string) {
  const label = getIm3MisconceptionTag(tag)?.label;
  if (label) return label;
  const words = tag.replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function displayAnswer(partId: string, answer: unknown, graph: boolean): string {
  if (answer == null || answer === "") return "No answer recorded.";
  if (Array.isArray(answer)) {
    if (!answer.length) return "No answer recorded.";
    return answer
      .map((value) =>
        graph &&
        partId === "root_intervals" &&
        Array.isArray(value) &&
        value.length === 2 &&
        value.every(Number.isFinite)
          ? `[${value[0]}, ${value[1]}]`
          : displayAnswer(partId, value, graph),
      )
      .join(", ");
  }
  if (graph) {
    if (partId === "domain" && answer === "all_real_numbers") return "All real numbers";
    if (partId === "intersections" && answer === "none") return "No intersections";
    if (partId === "comparison" && (answer === "first" || answer === "second"))
      return answer === "first" ? "First function" : "Second function";
    if (partId === "greater_maximum" && (answer === "first" || answer === "second"))
      return answer === "first" ? "f(x)" : "g(x)";
  }
  if (typeof answer !== "object") return String(answer);
  if (graph && partId === "intercepts" && "type" in answer && "data" in answer) {
    if (answer.type === "no_intercepts" && answer.data === null) return "No x-intercepts";
    if (answer.type === "intercept") return displayAnswer(partId, answer.data, graph);
  }
  if (
    graph &&
    partId === "range" &&
    "relation" in answer &&
    "boundary" in answer &&
    (answer.relation === "lte" || answer.relation === "gte") &&
    Number.isFinite(answer.boundary)
  )
    return `y ${answer.relation === "lte" ? "≤" : "≥"} ${answer.boundary}`;
  if ("x" in answer && "y" in answer && Number.isFinite(answer.x) && Number.isFinite(answer.y))
    return `(${answer.x}, ${answer.y})`;
  return "This answer cannot be displayed.";
}

function checkpointQuestion(data: SubmissionEvidence["submissionData"]) {
  const { artifact, mode } = data ?? {};
  if (
    !artifact ||
    typeof artifact !== "object" ||
    !("stage" in artifact) ||
    !("prompt" in artifact)
  )
    return null;
  const { stage, prompt } = artifact;
  if (typeof prompt !== "string" || !prompt.trim()) return null;
  let label: string;
  if (mode === "assessment" && stage === "checkpoint") label = "Checkpoint question";
  else if (mode === "guided_practice" && stage === "step") label = "Guided step";
  else if (mode === "guided_practice" && stage === "retry") label = "Guided retry";
  else return null;
  return (
    <div className="space-y-1">
      <h4 className="text-sm font-medium">{label}</h4>
      <p>{prompt}</p>
    </div>
  );
}

function timeSpent(timing: unknown) {
  if (!timing || typeof timing !== "object" || !("activeMs" in timing)) return null;
  const { activeMs } = timing;
  if (
    typeof activeMs !== "number" ||
    !Number.isFinite(activeMs) ||
    activeMs < 0 ||
    ("wallClockMs" in timing &&
      (typeof timing.wallClockMs !== "number" ||
        !Number.isFinite(timing.wallClockMs) ||
        activeMs > timing.wallClockMs))
  )
    return null;
  const seconds = Math.floor(activeMs / 1000);
  return seconds >= 60 ? `${Math.floor(seconds / 60)} min ${seconds % 60} s` : `${seconds} s`;
}

function SharedChecks({ history }: { history: SharedCheckHistory }) {
  return (
    <section
      aria-label="Shared practice checks"
      className="space-y-2 text-sm [overflow-wrap:anywhere]"
    >
      <p>
        These checks do not change the grade. Check independent work on a different problem before
        you decide on mastery.
      </p>
      {history.hasOlder && <p>Only the five most recent shared attempts appear here.</p>}
      {history.attempts.map(({ attempt, steps }) => (
        <details key={attempt} className="rounded-lg border p-3">
          <summary className="cursor-pointer font-medium">
            Shared checks · Attempt {attempt}
          </summary>
          {steps.map(
            ({ step, source, prompt, labels, first, firstCorrect, retry, retryCorrect }) => (
              <div key={step} className="mt-2 space-y-1 border-t pt-2">
                <p className="font-medium">{source}</p>
                <p>{prompt}</p>
                <p className="font-medium">
                  First answer · {firstCorrect ? "Correct" : "Incorrect"}
                </p>
                {labels.map((label, i) => (
                  <p key={label}>
                    {label} · {first[i]}
                  </p>
                ))}
                {retry && (
                  <>
                    <p className="font-medium">
                      Retry after help · {retryCorrect ? "Correct" : "Incorrect"}
                    </p>
                    {labels.map((label, i) => (
                      <p key={label}>
                        {label} · {retry[i]}
                      </p>
                    ))}
                    {retryCorrect === false && (
                      <p className="font-medium">Check this step with the student.</p>
                    )}
                  </>
                )}
              </div>
            ),
          )}
        </details>
      ))}
    </section>
  );
}

interface SubmissionReviewPanelProps {
  evidence:
    | (SubmissionEvidence & { exerciseCheck?: string; sharedChecks?: SharedCheckHistory } & Pick<
          LessonPracticeReceipt,
          "review" | "otherReviews" | "writtenReview" | "comparison" | "stepProgress"
        >)
    | null;
  errorSummary: DeterministicErrorSummary | null;
  onOpenReview?: (evidence: SubmissionEvidence) => void;
  isOpen?: boolean;
}

/**
 * Show the saved answer before the grade and any follow-up checks.
 *
 * @param {SubmissionReviewPanelProps} props - Submission review panel configuration.
 * @returns {JSX.Element} A styled submission review panel.
 */
export function SubmissionReviewPanel({
  evidence,
  errorSummary,
  onOpenReview,
  isOpen = false,
}: SubmissionReviewPanelProps) {
  const [opened, setOpened] = useState(false);

  if (!evidence) {
    return <div data-testid="teacher-submission-review" />;
  }
  const guidedCheckpoint =
    evidence.componentKey === "course-checkpoint" &&
    evidence.submissionData?.mode === "guided_practice";
  const submitted = new Date(evidence.submittedAt);
  const submittedAt = Number.isFinite(submitted.getTime()) ? submitted.toISOString() : null;

  const handleReviewClick = () => {
    if (onOpenReview) {
      onOpenReview(evidence);
    }
    setOpened(true);
  };

  const renderScore = () => {
    if (Number.isFinite(evidence.score) && Number.isFinite(evidence.maxScore)) {
      return (
        <span className="font-mono-num text-sm">
          Score: {evidence.score}/{evidence.maxScore}
        </span>
      );
    }
    return null;
  };

  const renderStudentAnswers = () => {
    if (evidence.kind === "practice" && evidence.submissionData) {
      const data = evidence.submissionData as {
        parts?: Array<{
          partId: string;
          rawAnswer: unknown;
          isCorrect?: boolean;
          hintsUsed?: number;
          misconceptionTags?: string[];
        }>;
      };
      if (!data.parts?.length) {
        const answers = Object.entries(evidence.submissionData.answers ?? {});
        if (
          evidence.componentKey === LESSON11_COMPONENT &&
          answers.some(([, value]) => typeof value === "string" && value.trim())
        )
          return <WrittenPracticeResponses evidence={evidence} />;
        if (answers.length)
          return (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Student answers</h4>
              {answers.map(([id, value]) => {
                const raw =
                  value && typeof value === "object" && "answer" in value ? value.answer : value;
                return (
                  <p key={id} className="whitespace-pre-wrap">
                    {displayAnswer(id, raw, evidence.componentKey === "graphing-explorer")}
                  </p>
                );
              })}
            </div>
          );
      }
      if (Array.isArray(data.parts) && data.parts.length) {
        const missed =
          evidence.componentKey === LESSON11_COMPONENT
            ? data.parts.filter((p) => p.isCorrect === false).map((p) => p.partId)
            : [];
        return (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-foreground">Student answers</h4>
            {data.parts.map((part, index) => (
              <div
                key={part.partId}
                className={[
                  "p-3 rounded-lg border",
                  typeof part.isCorrect !== "boolean"
                    ? "border-border"
                    : part.isCorrect
                      ? "border-green-200 bg-green-50 text-green-950"
                      : "border-red-200 bg-red-50 text-red-950",
                ].join(" ")}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium [overflow-wrap:anywhere]">
                    Part {index + 1}
                    {evidence.writtenReview?.partId === part.partId &&
                      " · " + evidence.writtenReview.step}
                  </span>
                  <div className="flex items-center gap-2">
                    {part.hintsUsed !== undefined && part.hintsUsed > 0 && (
                      <span className="text-xs">Hints used: {part.hintsUsed}</span>
                    )}
                    <span
                      className={[
                        "px-2 py-0.5 rounded text-xs font-medium",
                        typeof part.isCorrect !== "boolean"
                          ? "bg-muted"
                          : part.isCorrect
                            ? "bg-green-200 text-green-800"
                            : "bg-red-200 text-red-800",
                      ].join(" ")}
                    >
                      {typeof part.isCorrect !== "boolean"
                        ? "Ungraded"
                        : part.isCorrect
                          ? "Correct"
                          : quadraticGradeAdvice(part.partId, missed) || "Incorrect"}
                    </span>
                  </div>
                </div>
                <p className="text-sm mt-1 font-mono-num whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {displayAnswer(
                    part.partId,
                    part.rawAnswer,
                    evidence.componentKey === "graphing-explorer",
                  )}
                </p>
                {part.misconceptionTags && part.misconceptionTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {part.misconceptionTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-orange-100 text-orange-800 rounded text-xs"
                      >
                        {misconceptionLabel(tag)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <WrittenPracticeResponses evidence={evidence} />
          </div>
        );
      }
    }
    return evidence.kind === "spreadsheet" ? (
      <p>Spreadsheet submitted.</p>
    ) : (
      <p>No individual answers are available.</p>
    );
  };

  const duration =
    evidence.kind === "practice" && evidence.submissionData && "timing" in evidence.submissionData
      ? timeSpent(evidence.submissionData.timing)
      : null;
  const renderErrorSummary = () => {
    if (!errorSummary) return null;

    return (
      <div className="mt-4 p-4 bg-muted/50 rounded-lg space-y-3">
        <h4 className="text-sm font-semibold text-foreground">Error Analysis</h4>

        <div className="text-sm">
          <span className="text-muted-foreground">Class Average: </span>
          <span className="font-mono-num font-medium">
            {Math.round(errorSummary.averageAccuracy * 100)}% accuracy
          </span>
        </div>

        {errorSummary.topMisconceptions.length > 0 && (
          <div>
            <span className="text-sm text-muted-foreground">Top Misconceptions: </span>
            <div className="flex flex-wrap gap-1 mt-1">
              {errorSummary.topMisconceptions.slice(0, 5).map((m) => (
                <span
                  key={m.tag}
                  className="px-2 py-0.5 bg-orange-100 text-orange-800 rounded text-xs"
                  title={`Affects ${m.affectedStudents.length} students`}
                >
                  {misconceptionLabel(m.tag)} ({m.count})
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-2 [overflow-wrap:anywhere]" data-testid="teacher-submission-review">
      {!isOpen && !opened ? (
        <button
          type="button"
          onClick={handleReviewClick}
          className="min-h-11 px-3 py-2 text-sm font-medium rounded-md bg-primary/10 text-primary hover:bg-primary/20"
        >
          Review
        </button>
      ) : (
        <div className="border rounded-lg p-4 space-y-4">
          <h3 className="font-medium text-foreground">{evidence.activityTitle}</h3>
          {evidence.componentKey === "course-checkpoint" &&
            checkpointQuestion(evidence.submissionData)}
          {evidence.componentKey === LESSON11_COMPONENT &&
            evidence.submissionData?.mode === "guided_practice" && (
              <p className="text-sm">
                Guided practice. Check independent work on a different problem before you record
                mastery.
              </p>
            )}
          {guidedCheckpoint && (
            <p className="text-sm">
              Guided practice. This answer does not change the checkpoint score.
            </p>
          )}
          {renderStudentAnswers()}
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {evidence.attemptNumber !== undefined && <span>Attempt {evidence.attemptNumber}</span>}
            {!guidedCheckpoint && renderScore()}
            {submittedAt && <time dateTime={submittedAt}>{formatSchoolTime(submittedAt)}</time>}
            {duration && <span>Time spent: {duration}</span>}
          </div>
          {evidence.comparison && <AttemptComparison comparison={evidence.comparison} />}
          <StepProgress steps={evidence.stepProgress} />
          {evidence.sharedChecks && <SharedChecks history={evidence.sharedChecks} />}
          {evidence.exerciseCheck && (
            <p className="text-sm">
              This exercise gives no automatic mastery credit. Check the student&apos;s work first.
              If you need more evidence,{" "}
              <a
                className="underline font-medium text-primary"
                target="_blank"
                rel="noopener noreferrer"
                href={"/teacher/assessments?standard=" + evidence.exerciseCheck}
              >
                open exercise check {evidence.exerciseCheck} in a new tab
              </a>
              .
            </p>
          )}
          {evidence.writtenReview && <WrittenReview task={evidence.writtenReview} teacher />}
          {evidence.review && (
            <div className="rounded-lg border p-3">
              <h5 className="font-medium">Suggested prerequisite check</h5>
              <p>{teacherReview(evidence.review)}</p>
              <OtherReviewSteps steps={evidence.otherReviews} />
              <p className="text-sm">
                Confirm the difficulty before assigning review. Then ask the student to try a new
                problem.
              </p>
            </div>
          )}
          {renderErrorSummary()}
        </div>
      )}
    </div>
  );
}
