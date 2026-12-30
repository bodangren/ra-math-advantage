"use client";

import {
  Suspense,
  lazy,
  createElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Loader2 } from "lucide-react";

import { getActivityComponent } from "@/lib/activities/registry";
import type { Activity } from "@/lib/schemas/validators";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRetest } from "@/hooks/useRetest";
import { usePhaseCompletion } from "@/hooks/usePhaseCompletion";
import {
  isPracticeSubmissionEnvelope,
  type PracticeSubmissionCallbackPayload,
} from "@math-platform/practice-core/contract";
import type { QuizReview } from "@/lib/assessments/scoring";
import type { SpreadsheetData } from "@/components/activities/spreadsheet/SpreadsheetWrapper";
import type { WorkbookSheet } from "@/lib/activities/spreadsheet-validation";
import { PhaseCompletionError } from "@/lib/phase-completion/client";

const WorkbookGrid = lazy(() =>
  import("@/components/activities/spreadsheet/WorkbookGrid").then((module) => ({
    default: module.WorkbookGrid,
  })),
);

interface ActivityRendererProps {
  preview?: boolean;
  activityId: string;
  lessonId: string;
  phaseNumber: number;
  required?: boolean;
  initialStatus?: "not_started" | "in_progress" | "completed" | "current" | "available" | "locked";
  onStatusChange?: () => void;
  onActivitySaved?: (id: string) => void;
  studentId?: string;
  onActivityEdit?: (id: string, changed: boolean) => void;
  /** Standard code to credit in student_competency when this activity is completed */
  linkedStandardId?: string;
}

type ActivitySubmissionPayload = PracticeSubmissionCallbackPayload;

const ACCOUNTING_EQUATION_EVENT_KEY = "accounting-equation-event";

function isWorkedEventAcknowledgement(
  payload: ActivitySubmissionPayload,
  expectedActivityId: string,
): boolean {
  if (
    !isPracticeSubmissionEnvelope(payload) ||
    payload.activityId !== expectedActivityId ||
    payload.mode !== "worked_example" ||
    payload.status !== "submitted" ||
    Array.isArray(payload.answers) ||
    typeof payload.answers !== "object" ||
    payload.answers === null ||
    Object.keys(payload.answers).length !== 0 ||
    !Array.isArray(payload.parts) ||
    payload.parts.length !== 0
  )
    return false;
  const artifact = payload.artifact;
  return (
    typeof artifact === "object" &&
    artifact !== null &&
    !Array.isArray(artifact) &&
    (artifact as { kind?: unknown }).kind === "accounting-equation-event-acknowledgement"
  );
}

interface AssessmentResponse {
  attemptOrdinal?: number;
  score: number;
  maxScore: number;
  percentage: number;
  feedback?: string;
  missedNoteIds?: string[];
  missedParts?: string[];
}

/**
 * ActivityRenderer fetches an activity from the database by ID
 * and renders it using the activity registry.
 */
export function ActivityRenderer({
  activityId,
  lessonId,
  phaseNumber,
  required = false,
  preview = false,
  initialStatus = "not_started",
  onStatusChange,
  onActivitySaved,
  studentId,
  onActivityEdit,
  linkedStandardId,
}: ActivityRendererProps) {
  const [editNumber, setEditNumber] = useState(0);
  const [savedEdit, setSavedEdit] = useState(0);
  const changed = editNumber > savedEdit;
  useLayoutEffect(() => {
    onActivityEdit?.(activityId, changed);
  }, [activityId, changed, onActivityEdit]);
  const [pendingSubmission, setPendingSubmission] = useState<ActivitySubmissionPayload | null>(
    null,
  );
  const [activity, setActivity] = useState<
    | (Activity & {
        stableActivityId?: string;
        quizReview?: QuizReview;
        eventReview?: {
          score: number;
          maxScore: number;
          feedback: string;
          missedParts: string[];
          answers?: Record<string, unknown>;
        };
      })
    | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState<"retry" | "signin" | "unavailable">();
  const [reload, setReload] = useState(0);
  const quizContent = useRef<HTMLDivElement>(null);
  const focusReview = useRef(false);
  useLayoutEffect(() => {
    if (!focusReview.current || !activity?.quizReview) return;
    focusReview.current = false;
    const status = quizContent.current?.querySelector<HTMLElement>('[role="status"]');
    if (status) {
      status.tabIndex = -1;
      status.focus();
    }
  }, [activity?.quizReview]);
  const title = useRef<HTMLDivElement>(null);
  const [submissionResult, setSubmissionResult] = useState<AssessmentResponse | null>(null);
  const checkStatus = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (submissionResult && activity?.componentKey === "spreadsheet") checkStatus.current?.focus();
  }, [submissionResult, activity?.componentKey]);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [remainingWork, setRemainingWork] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const review = activity?.quizReview;
  useRetest<QuizReview>(
    "/api/activities/" + activityId,
    studentId,
    !preview && !submitting && review?.maxAttempts && !review.retestOpen ? review.attempts : 0,
    (quizReview) => {
      setActivity((current) =>
        current && current.quizReview?.attempts === quizReview.attempts
          ? { ...current, quizReview }
          : current,
      );
    },
  );

  const [phaseComplete, setPhaseComplete] = useState(initialStatus === "completed");

  const { completePhase, isCompleting } = usePhaseCompletion({
    studentId,
    lessonId,
    phaseNumber,
    phaseType: "do",
    replayQueue: false,
    disabled: preview,
    linkedStandardId,
    onSuccess: () => {
      setRemainingWork(false);
      setPhaseComplete(true);
      setSubmissionError(null);
      // Notify parent to refresh progress
      onStatusChange?.();
    },
    onError: (completionError) => {
      setPhaseComplete(false);
      if (
        completionError instanceof PhaseCompletionError &&
        completionError.status === 409 &&
        (completionError.details as { code?: string } | null)?.code ===
          "required_activity_incomplete"
      ) {
        setRemainingWork(true);
        return;
      }
      setSubmissionError("Your work is saved. We could not update your progress.");
    },
  });

  useEffect(() => {
    let active = true;
    async function fetchActivity() {
      try {
        setLoading(true);
        setFailure(undefined);
        const response = await fetch(`/api/activities/${activityId}`, {
          cache: "no-store",
          ...(studentId && { headers: { "X-Activity-Student": studentId } }),
          signal: AbortSignal.timeout(20_000),
        });
        if (!active) return;
        if (!response.ok) {
          if (response.status === 401 || response.status === 409) setFailure("signin");
          else if ([400, 403, 404].includes(response.status)) setFailure("unavailable");
          else setFailure("retry");
          return;
        }
        const data = await response.json();
        if (!active) return;
        if (!data) {
          setFailure("unavailable");
          return;
        }
        setActivity(data);
        if (
          !preview &&
          (data.quizReview?.hasPassed ||
            data.quizReview?.passed ||
            data.peerReview ||
            data.journalReview?.submitted)
        )
          onActivitySaved?.(activityId);
      } catch {
        if (active) setFailure("retry");
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchActivity();
    return () => {
      active = false;
    };
  }, [activityId, onActivitySaved, preview, reload, studentId]);

  useEffect(() => {
    if (reload && !loading && document.activeElement === document.body) title.current?.focus();
  }, [reload, loading]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSubmissionResult(null);
      setSubmissionError(null);
      setSubmitting(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [activityId]);

  const handleAssessmentSubmit = useCallback(
    async (payload: ActivitySubmissionPayload): Promise<boolean | "below-passing"> => {
      if (preview) return true;
      if (!activity) {
        return false;
      }

      if (!isPracticeSubmissionEnvelope(payload)) {
        return false;
      }

      // A response for an earlier edit cannot clear a more recent change.
      const markSaved = () => setSavedEdit((previous) => Math.max(previous, editNumber));
      const canonicalSubmission = payload;
      const answers = canonicalSubmission.answers;
      const isAccountingEquationEvent = activity.componentKey === ACCOUNTING_EQUATION_EVENT_KEY;
      const eventId = activity.stableActivityId ?? activityId;
      if (isAccountingEquationEvent && canonicalSubmission.activityId !== eventId) return false;
      const isWorkedAcknowledgement =
        isAccountingEquationEvent && isWorkedEventAcknowledgement(canonicalSubmission, eventId);
      if (
        !isWorkedAcknowledgement &&
        (!answers ||
          typeof answers !== "object" ||
          Array.isArray(answers) ||
          Object.keys(answers).length === 0)
      ) {
        setSubmissionError("Please complete the assessment before submitting.");
        setSubmissionResult(null);
        return false;
      }

      setRemainingWork(false);
      setSubmitting(true);
      setSubmissionError(null);
      setSubmissionResult(null);

      try {
        const response = await fetch("/api/progress/assessment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(studentId && { "X-Activity-Student": studentId }),
            "Idempotency-Key": canonicalSubmission.submittedAt,
          },
          body: JSON.stringify(canonicalSubmission),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error ?? "Unable to submit assessment");
        }

        // After the server saves an attempt, retry only the phase update.
        setPendingSubmission(null);
        if (data.quizReview) {
          markSaved();
          focusReview.current = true;
          setActivity({ ...activity, quizReview: data.quizReview });
          return data.quizReview.hasPassed || data.quizReview.passed;
        }
        if (isWorkedAcknowledgement) {
          if (data?.acknowledged !== true) {
            throw new Error("The acknowledgement was not saved.");
          }
          setSubmissionResult(null);
        } else {
          if (
            isAccountingEquationEvent &&
            (typeof data?.score !== "number" ||
              typeof data?.maxScore !== "number" ||
              typeof data?.percentage !== "number")
          ) {
            throw new Error("The saved assessment result is invalid.");
          }
          markSaved();
          if (activity.componentKey === "reflection-journal" && payload.status === "draft")
            return true;
          setSubmissionResult({
            attemptOrdinal: data.attemptOrdinal,
            score: data.score,
            maxScore: data.maxScore,
            percentage: data.percentage,
            feedback: data.feedback,
            missedNoteIds: data.missedNoteIds,
            missedParts: data.missedParts,
          });
          if (activity.componentKey === "notebook-organizer" && data.notebookPassed !== true) {
            return "below-passing";
          }
          if (activity.componentKey === "spreadsheet" && data.percentage < 100) return false;
        }
        return true;
      } catch (submitError) {
        setSubmissionResult(null);
        setSubmissionError(
          submitError instanceof Error ? submitError.message : "Unable to submit assessment",
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [activity, activityId, preview, editNumber, studentId],
  );

  /**
   * Trigger canonical phase completion flow for activity phases.
   */
  const handleActivityComplete = useCallback(async () => {
    if (preview || !activity || phaseComplete) {
      return;
    }

    setRemainingWork(false);
    setSubmissionError(null);
    if (onActivitySaved) onActivitySaved(activityId);
    else await completePhase();
  }, [activity, activityId, completePhase, phaseComplete, onActivitySaved, preview]);

  const didPayloadCompleteActivity = useCallback((payload: ActivitySubmissionPayload): boolean => {
    return isPracticeSubmissionEnvelope(payload) && payload.status !== "draft";
  }, []);

  const handleActivitySubmit = useCallback(
    async (payload: ActivitySubmissionPayload) => {
      setPendingSubmission(payload);
      const assessmentWasRecorded = await handleAssessmentSubmit(payload);
      if (!assessmentWasRecorded) return false;

      if (assessmentWasRecorded === "below-passing" || !didPayloadCompleteActivity(payload)) {
        return true;
      }

      await handleActivityComplete();
      return true;
    },
    [didPayloadCompleteActivity, handleActivityComplete, handleAssessmentSubmit],
  );

  const handleAccountingEquationEventSubmit = useCallback(
    async (payload: ActivitySubmissionPayload): Promise<void> => {
      setPendingSubmission(payload);
      const assessmentWasRecorded = await handleAssessmentSubmit(payload);
      if (!assessmentWasRecorded) {
        throw new Error("The event response was not saved.");
      }
    },
    [handleAssessmentSubmit],
  );

  if (loading) {
    return (
      <Card className="my-4">
        <CardContent role="status" className="py-8 flex items-center justify-center gap-2">
          <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin text-muted-foreground" />
          Loading activity…
        </CardContent>
      </Card>
    );
  }

  if (failure || !activity) {
    return (
      <Card className="my-4">
        <CardContent className="space-y-3 py-4">
          <p role="alert" className="text-destructive">
            {failure === "signin"
              ? "Sign in again to open this activity."
              : failure === "retry"
                ? "We could not load this activity. Check your connection and try again."
                : "This activity is unavailable. Ask your teacher for help."}
          </p>
          {failure === "retry" && (
            <Button
              type="button"
              className="min-h-11"
              onClick={() => setReload((value) => value + 1)}
            >
              Retry activity
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  const activityComponent = getActivityComponent(activity.componentKey);
  // The workbook displays the status of the selected attempt, including a pending review.
  const peer = activity.componentKey === "peer-critique-form";
  const notebook = activity.componentKey === "notebook-organizer";
  const spreadsheet =
    activity.componentKey === "spreadsheet" || activity.componentKey === "spreadsheet-evaluator";
  const reviewedWorkbook =
    activity.componentKey === "spreadsheet-evaluator" &&
    (activity.props as { teacherReview?: boolean }).teacherReview === true;
  const isAccountingEquationEvent = activity.componentKey === ACCOUNTING_EQUATION_EVENT_KEY;

  if (preview && spreadsheet) {
    const { instructions, description, initialData, sheets } = activity.props as {
      instructions?: string;
      description?: string;
      initialData?: SpreadsheetData;
      sheets?: WorkbookSheet[];
    };
    return (
      <Card className="my-4">
        <CardHeader>
          <CardTitle ref={title} tabIndex={-1}>
            {activity.displayName}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>{instructions ?? description ?? activity.description}</p>
          {initialData?.[0]?.length ? (
            <Suspense fallback={<p role="status">Loading workbook…</p>}>
              <WorkbookGrid data={initialData} sheets={sheets} disabled onChange={() => {}} />
            </Suspense>
          ) : null}
        </CardContent>
      </Card>
    );
  }

  if (!activityComponent) {
    return (
      <Card className="my-4 border-destructive">
        <CardContent className="py-4">
          <p className="text-destructive">Activity component not found: {activity.componentKey}</p>
        </CardContent>
      </Card>
    );
  }

  const props = activity.props as { title?: string };
  const innerTitle = props.title;
  const quiz = activity.componentKey === "comprehension-quiz";
  const shortTitle =
    quiz &&
    innerTitle &&
    (activity.displayName === innerTitle + " practice"
      ? "Practice"
      : activity.displayName === innerTitle + " check"
        ? "Check"
        : undefined);
  const hasTitleInside =
    innerTitle &&
    (quiz ||
      notebook ||
      isAccountingEquationEvent ||
      activity.componentKey === "tiered-assessment" ||
      activity.componentKey === "fill-in-the-blank" ||
      activity.componentKey === "spreadsheet");

  const trackEdit = () => {
    if (!onActivityEdit || spreadsheet || preview) return;
    setEditNumber((current) => current + 1);
    if (pendingSubmission && !submitting) {
      // Retry must not send the previous answers after an edit.
      setPendingSubmission(null);
      setSubmissionError(null);
    }
  };
  return (
    <Card
      className="my-4"
      ref={hasTitleInside ? title : undefined}
      tabIndex={hasTitleInside ? -1 : undefined}
      role={hasTitleInside ? "group" : undefined}
      aria-label={hasTitleInside ? shortTitle || innerTitle : undefined}
      onChangeCapture={trackEdit}
      onClickCapture={(event) => {
        if (
          (peer ||
            activity.componentKey === "comprehension-quiz" ||
            activity.componentKey === "tiered-assessment") &&
          event.target instanceof Element &&
          event.target.closest('button[aria-pressed="false"]')
        )
          trackEdit();
      }}
    >
      {(!hasTitleInside || required) && (
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {!hasTitleInside && (
              <CardTitle ref={title} tabIndex={-1}>
                {reviewedWorkbook ? "Workbook" : activity.displayName}
              </CardTitle>
            )}
            {required && <Badge variant="outline">Required</Badge>}
          </div>
          {!hasTitleInside && activity.description && (
            <p className="text-sm text-muted-foreground">{activity.description}</p>
          )}
        </CardHeader>
      )}
      <CardContent ref={quizContent} className="space-y-4">
        {isAccountingEquationEvent && activity.eventReview && !submissionResult && (
          <Alert>
            <AlertTitle>
              Last attempt · {activity.eventReview.score}/{activity.eventReview.maxScore}
            </AlertTitle>
            <AlertDescription>
              <p>{activity.eventReview.feedback}</p>
              {activity.eventReview.missedParts.length > 0 && (
                <p>Check these answers. {activity.eventReview.missedParts.join(", ")}</p>
              )}
            </AlertDescription>
          </Alert>
        )}
        <Suspense fallback={<p role="status">Loading activity...</p>}>
          {createElement(
            activityComponent,
            isAccountingEquationEvent
              ? {
                  ...(activity.props as Record<string, unknown>),
                  key: activityId,
                  savedAnswers: activity.eventReview?.answers,
                  onEdit: trackEdit,
                  onRetry: () => {
                    setSubmissionResult(null);
                    setPhaseComplete(false);
                    setRemainingWork(false);
                    setActivity({ ...activity, eventReview: undefined });
                  },
                  onSubmit: handleAccountingEquationEventSubmit,
                  onComplete: handleActivityComplete,
                }
              : {
                  key: activityId + ":" + (activity.quizReview?.attempts ?? 0),
                  activity: shortTitle
                    ? { ...activity, props: { ...props, title: shortTitle } }
                    : activity,
                  ...((peer || activity.componentKey === "reflection-journal") && { preview }),
                  ...(notebook && {
                    preview,
                    onEdit: trackEdit,
                    missedNoteIds: submissionResult?.missedNoteIds,
                    submissionError,
                  }),
                  ...(spreadsheet && { studentId }),
                  ...(reviewedWorkbook && { onRestored: onActivitySaved }),
                  onSubmit:
                    activity.componentKey === "spreadsheet-evaluator"
                      ? undefined
                      : handleActivitySubmit,
                  onComplete: handleActivityComplete,
                },
          )}
        </Suspense>
        {((submitting && !peer) || isCompleting) && (
          <p role="status" className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            {submitting ? "Saving your work…" : "Saving your progress…"}
          </p>
        )}
        {remainingWork && initialStatus !== "completed" && (
          <p role="status">Work saved. Finish the remaining required activities to continue.</p>
        )}
        {submissionResult && !peer && (
          <Alert tabIndex={-1} ref={checkStatus}>
            <AlertTitle>Work saved</AlertTitle>
            <AlertDescription>
              {submissionResult.maxScore > 0 && (
                <p>
                  Score: {submissionResult.score}/{submissionResult.maxScore} (
                  {submissionResult.percentage}%)
                </p>
              )}
              {submissionResult.attemptOrdinal && <p>Attempt {submissionResult.attemptOrdinal}</p>}
              {!!submissionResult.missedParts?.length && (
                <p>Check these answers. {submissionResult.missedParts.join(", ")}</p>
              )}
              {submissionResult.feedback && <p>{submissionResult.feedback}</p>}
            </AlertDescription>
          </Alert>
        )}
        {phaseComplete &&
          initialStatus !== "completed" &&
          !preview &&
          !reviewedWorkbook &&
          !isAccountingEquationEvent &&
          !peer &&
          !submissionResult &&
          !activity.quizReview && <p role="status">Work saved</p>}
        {required &&
          !preview &&
          !onActivitySaved &&
          (activity.quizReview?.hasPassed || activity.quizReview?.passed) &&
          !remainingWork &&
          initialStatus !== "completed" &&
          initialStatus !== "locked" &&
          !phaseComplete &&
          !submissionError &&
          !submitting &&
          !isCompleting && (
            <button
              type="button"
              className="mt-2 text-sm underline"
              onClick={handleActivityComplete}
            >
              Update progress
            </button>
          )}
        {submissionError &&
          !submitting &&
          !isCompleting &&
          (!(isAccountingEquationEvent || peer || notebook) || !pendingSubmission) && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                <p>{submissionError}</p>
                {!(activity.componentKey === "reflection-journal" && pendingSubmission) && (
                  <button
                    onClick={() =>
                      pendingSubmission
                        ? handleActivitySubmit(pendingSubmission)
                        : handleActivityComplete()
                    }
                    className="mt-2 text-sm underline hover:no-underline"
                  >
                    {pendingSubmission ? "Try again" : "Update progress"}
                  </button>
                )}
              </AlertDescription>
            </Alert>
          )}
      </CardContent>
    </Card>
  );
}
