"use client";

import type { SharedCheckHistory } from "@/convex/teacher";
import type { LessonPracticeReceipt } from "@/lib/activities/submission";
import { AttemptComparison } from "@/components/activities/lesson-1-1/AttemptComparison";
import { WrittenReview } from "@/components/activities/lesson-1-1/WrittenReview";
import { OtherReviewSteps } from "./OtherReviewSteps";
import { teacherReview } from "@/lib/activities/lesson-review";
import { useState } from "react";
import { WrittenPracticeResponses } from "@/components/teacher/WrittenPracticeResponses";
import type {
  SubmissionEvidence,
  DeterministicErrorSummary,
} from "@math-platform/practice-core/error-analysis";
import { ActivityRenderer } from "@/components/lesson/ActivityRenderer";

function displayAnswer(partId: string, answer: unknown) {
  if (partId !== "plot" || !Array.isArray(answer)) return String(answer);
  return answer
    .map((point: unknown) =>
      point &&
      typeof point === "object" &&
      "x" in point &&
      "y" in point &&
      Number.isFinite(point.x) &&
      Number.isFinite(point.y)
        ? `(${point.x}, ${point.y})`
        : "Invalid point",
    )
    .join(", ");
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
          "review" | "otherReviews" | "writtenReview" | "comparison"
        >)
    | null;
  errorSummary: DeterministicErrorSummary | null;
  onOpenReview?: (evidence: SubmissionEvidence) => void;
  isOpen?: boolean;
}

/**
 * Renders an expandable review panel showing submission evidence and error analysis.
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
  const [expanded, setExpanded] = useState(isOpen);

  if (!evidence) {
    return <div data-testid="teacher-submission-review" />;
  }
  const submitted = new Date(evidence.submittedAt);
  const submittedAt = Number.isFinite(submitted.getTime()) ? submitted.toISOString() : null;

  const handleReviewClick = () => {
    if (onOpenReview) {
      onOpenReview(evidence);
    }
    setExpanded(!expanded);
  };

  const renderScore = () => {
    if (evidence.score !== null && evidence.maxScore !== null) {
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
      if (data.parts) {
        return (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-foreground">Student Answers</h4>
            {evidence.comparison && <AttemptComparison comparison={evidence.comparison} />}
            {evidence.sharedChecks && <SharedChecks history={evidence.sharedChecks} />}
            {evidence.exerciseCheck && (
              <p className="text-sm">
                This exercise gives no automatic mastery credit. Check the student&apos;s work
                first. If you need more evidence,{" "}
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
            {data.parts.map((part, index) => (
              <div
                key={part.partId}
                className={[
                  "p-3 rounded-lg border",
                  typeof part.isCorrect !== "boolean"
                    ? "border-border"
                    : part.isCorrect
                      ? "border-green-200 bg-green-50"
                      : "border-red-200 bg-red-50",
                ].join(" ")}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium [overflow-wrap:anywhere]">
                    Part {index + 1}
                    {evidence.writtenReview?.partId === part.partId &&
                      " · " + evidence.writtenReview.step}
                  </span>
                  <div className="flex items-center gap-2">
                    {part.hintsUsed !== undefined && part.hintsUsed > 0 && (
                      <span className="text-xs text-muted-foreground">
                        Hints used: {part.hintsUsed}
                      </span>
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
                          : "Incorrect"}
                    </span>
                  </div>
                </div>
                <p className="text-sm mt-1 font-mono-num [overflow-wrap:anywhere]">
                  {displayAnswer(part.partId, part.rawAnswer)}
                </p>
                {part.misconceptionTags && part.misconceptionTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {part.misconceptionTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-orange-100 text-orange-800 rounded text-xs"
                      >
                        {tag}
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
    return null;
  };

  const renderTimingSummary = () => {
    if (evidence.kind !== "practice" || !evidence.submissionData) return null;
    const data = evidence.submissionData as { timing?: PracticeTimingEvidence };
    if (!data.timing) return null;

    const { wallClockMs, activeMs, idleMs, confidence, confidenceReasons } = data.timing;
    const formatDuration = (ms: number) => {
      const seconds = Math.floor(ms / 1000);
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      if (minutes > 0) {
        return `${minutes}m ${remainingSeconds}s`;
      }
      return `${seconds}s`;
    };

    const confidenceColor =
      confidence === "high"
        ? "bg-green-100 text-green-800"
        : confidence === "medium"
          ? "bg-yellow-100 text-yellow-800"
          : "bg-red-100 text-red-800";

    return (
      <div className="mt-4 p-4 bg-muted/50 rounded-lg space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-foreground">Timing Evidence</h4>
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${confidenceColor}`}>
            {confidence} confidence
          </span>
        </div>

        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Wall Clock</span>
            <p className="font-mono-num font-medium">{formatDuration(wallClockMs)}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Active Time</span>
            <p className="font-mono-num font-medium">{formatDuration(activeMs)}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Idle Time</span>
            <p className="font-mono-num font-medium">{formatDuration(idleMs)}</p>
          </div>
        </div>

        {confidenceReasons && confidenceReasons.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {confidenceReasons.map((reason) => (
              <span
                key={reason}
                className="px-2 py-0.5 bg-orange-100 text-orange-800 rounded text-xs"
              >
                {reason.replace("_", " ")}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  };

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
                  {m.tag} ({m.count})
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  interface PracticeTimingEvidence {
    wallClockMs: number;
    activeMs: number;
    idleMs: number;
    confidence: "high" | "medium" | "low";
    confidenceReasons?: string[];
  }

  return (
    <div className="space-y-2" data-testid="teacher-submission-review">
      <button
        onClick={handleReviewClick}
        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
      >
        <span>Review</span>
        <svg
          className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="border rounded-lg p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-foreground">{evidence.activityTitle}</h3>
              <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                <span>Attempt {evidence.attemptNumber ?? 1}</span>
                {renderScore()}
                {submittedAt && <time dateTime={submittedAt}>{submittedAt.slice(0, 10)} UTC</time>}
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-foreground mb-3">Correct Solution</h4>
            <ActivityRenderer
              componentKey={evidence.componentKey}
              activityId={evidence.activityId}
              mode="teaching"
            />
          </div>

          {renderStudentAnswers()}
          {renderTimingSummary()}
          {renderErrorSummary()}
        </div>
      )}
    </div>
  );
}
