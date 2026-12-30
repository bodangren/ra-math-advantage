"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Loader2, X } from "lucide-react";
import {
  SpreadsheetWrapper,
  type SpreadsheetData,
} from "@/components/activities/spreadsheet/SpreadsheetWrapper";
import {
  BM2_ACCOUNTING_EQUATION_EVENT_COMPONENT_KEY,
  getBm2AccountingEquationEventActivity,
  getBm2AccountingEquationEventProps,
} from "@/lib/practice/drafts/accounting-equation-event";
import { getMisconceptionTag } from "@/lib/practice/misconception-taxonomy";
import { WorkbookGradeReview } from "@/components/teacher/WorkbookGradeReview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PhaseDetail,
  SpreadsheetEvidence,
  SubmissionDetail,
  SubmissionEvidence,
  UnitRetest,
} from "@/lib/teacher/submission-detail";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ModeFilter = "all" | "guided_practice" | "independent_practice" | "assessment";

export interface SelectedCell {
  studentId: string;
  studentName: string;
  lessonId: string;
  lessonTitle: string;
  independentPractice: {
    completed: boolean;
    score: number | null;
    maxScore: number | null;
  } | null;
  assessment: {
    completed: boolean;
    score: number | null;
    maxScore: number | null;
    gradedAt?: number | null;
  } | null;
}

interface SubmissionDetailModalProps {
  selected: SelectedCell;
  onClose: () => void;
  onGradeSaved?: () => void;
}

function formatTimestamp(value: string | null) {
  if (!value) return "No submission time";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

/**
 * Extracts submission evidence from a phase, synthesizing a spreadsheet entry
 * if the phase has spreadsheet data but no explicit evidence array.
 *
 * @param phase - The phase detail to normalize.
 * @returns An array of submission evidence items for the phase.
 */
function normalizeEvidence(phase: PhaseDetail): SubmissionEvidence[] {
  if (phase.evidence && phase.evidence.length > 0) {
    return phase.evidence;
  }

  if (!phase.spreadsheetData) {
    return [];
  }

  return [
    {
      kind: "spreadsheet",
      activityId: phase.phaseId,
      activityTitle: `${phase.title} spreadsheet`,
      componentKey: "spreadsheet",
      submittedAt: null,
      spreadsheetData: phase.spreadsheetData,
    } satisfies SpreadsheetEvidence,
  ];
}

const filters = {
  all: "All",
  guided_practice: "Guided Practice",
  independent_practice: "Independent Practice",
  assessment: "Assessment",
};

function needsReview(entry: SubmissionEvidence) {
  if (entry.kind === "spreadsheet") return entry.review?.status === "pending";
  if (entry.earlierVersion !== undefined) return false;
  return (
    entry.componentKey === BM2_ACCOUNTING_EQUATION_EVENT_COMPONENT_KEY &&
    entry.submissionData.mode === "independent_practice" &&
    !entry.teacherVerified &&
    entry.submissionData.status !== "returned"
  );
}

function visibleWork(detail: SubmissionDetail, filter: ModeFilter) {
  return detail.phases
    .flatMap((phase) =>
      normalizeEvidence(phase)
        .filter((entry) => {
          if (entry.kind === "practice")
            return (
              entry.submissionData.status !== "draft" &&
              (filter === "all" || entry.submissionData.mode === filter)
            );
          return (
            filter === "all" ||
            (filter === "assessment" && Boolean(entry.review || entry.earlierVersion))
          );
        })
        .map((entry) => ({ entry, phaseId: phase.phaseId })),
    )
    .sort(
      (a, b) =>
        Number(needsReview(b.entry)) - Number(needsReview(a.entry)) ||
        Number(!!a.entry.earlierVersion) - Number(!!b.entry.earlierVersion) ||
        Date.parse(b.entry.submittedAt ?? "1970-01-01") -
          Date.parse(a.entry.submittedAt ?? "1970-01-01") ||
        (b.entry.attemptNumber ?? 0) - (a.entry.attemptNumber ?? 0),
    );
}

// Show only the latest attempt for each current activity in the points total.
// Keep all submitted attempts available to review and correct.
function summary(detail: SubmissionDetail, work: ReturnType<typeof visibleWork>) {
  const completed = detail.phases.filter((p) => p.status === "completed").length;
  const total = detail.phases.length;
  const pieces = [`Completed ${completed} of ${total} ${total === 1 ? "phase" : "phases"}`];
  const latest = new Map<string, SubmissionEvidence>();
  let time: string | null = null;
  for (const { entry } of work) {
    if (entry.earlierVersion !== undefined) continue;
    if (entry.submittedAt && (!time || Date.parse(entry.submittedAt) > Date.parse(time)))
      time = entry.submittedAt;
    const previous = latest.get(entry.activityId);
    if (!previous || (previous.attemptNumber ?? 0) < (entry.attemptNumber ?? 0))
      latest.set(entry.activityId, entry);
  }
  let score = 0,
    max = 0;
  for (const entry of latest.values()) {
    if (needsReview(entry)) continue;
    if (
      entry.kind === "practice" &&
      (entry.submissionData.mode === "worked_example" || entry.submissionData.status === "returned")
    )
      continue;
    const grade = entry.kind === "practice" ? entry : entry.review;
    if (
      typeof grade?.score === "number" &&
      typeof grade.maxScore === "number" &&
      grade.maxScore > 0
    ) {
      score += grade.score;
      max += grade.maxScore;
    }
  }
  if (max) pieces.push(`${score} / ${max} points`);
  if (time) pieces.push("Last submitted " + formatTimestamp(time));
  return pieces.join(" · ");
}

function readableLabel(text: string) {
  return text
    .replace(/[_.-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (x) => x.toUpperCase());
}

function EvidenceValue({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === "") return <span>Blank</span>;
  if (typeof value !== "object")
    return <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{String(value)}</span>;
  if (Array.isArray(value))
    return (
      <ul className="space-y-1">
        {value.map((item, index) => (
          <li key={index}>
            <EvidenceValue value={item} />
          </li>
        ))}
      </ul>
    );
  return (
    <dl className="space-y-1">
      {Object.entries(value).map(([key, item]) => (
        <div key={key} className="flex flex-wrap gap-x-3">
          <dt className="text-muted-foreground">{readableLabel(key)}</dt>
          <dd>
            <EvidenceValue value={item} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function PartRow({
  part,
  index,
  event,
}: {
  part: Record<string, unknown>;
  index: number;
  event: boolean;
}) {
  const label =
    event && typeof part.partId === "string"
      ? readableLabel(part.partId)
      : "Question " + (index + 1);
  const scored =
    typeof part.score === "number" && typeof part.maxScore === "number" && part.maxScore > 0;
  const tags = Array.isArray(part.misconceptionTags)
    ? part.misconceptionTags.filter(
        (tag): tag is string => typeof tag === "string" && tag.trim() !== "",
      )
    : [];
  return (
    <div className="space-y-1 border-t py-3 text-sm first:border-0">
      <div className="flex flex-wrap items-center gap-2">
        <strong>{label}</strong>
        {typeof part.isCorrect === "boolean" && (
          <Badge variant={part.isCorrect ? "secondary" : "destructive"}>
            {part.isCorrect ? "Correct" : "Incorrect"}
          </Badge>
        )}
        {scored && (
          <span>
            {String(part.score)} / {String(part.maxScore)}
          </span>
        )}
      </div>
      <EvidenceValue value={part.rawAnswer} />
      {tags.map((tag) => (
        <p key={tag} className="text-muted-foreground">
          {getMisconceptionTag(tag)?.label ?? readableLabel(tag)}
        </p>
      ))}
    </div>
  );
}

function RetestControl({
  test,
  selected,
  submissionId,
  onReload,
}: {
  test: UnitRetest;
  selected: SelectedCell;
  submissionId: string;
  onReload: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [opened, setOpened] = useState(false);
  const [error, setError] = useState("");
  const status = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (opened) status.current?.focus();
  }, [opened]);
  const warning = test.previousClassPending
    ? "A workbook attempt from a previous class has no grade. It stays in the student's history. "
    : "";
  async function grant() {
    if (
      saving ||
      !window.confirm(
        `${warning}Give ${selected.studentName} one more attempt on ${test.part}? The new result will count after submission.`,
      )
    )
      return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/retest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selected.studentId,
          lessonId: selected.lessonId,
          submissionId,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.retestOpen) {
        setError(result.error || "Could not open the retest. Try again.");
        return;
      }
      setOpened(true);
      onReload();
    } catch {
      setError("Could not confirm the retest. Try again.");
    } finally {
      setSaving(false);
    }
  }
  if (opened || test.status === "open")
    return (
      <p role="status" ref={status} tabIndex={-1}>
        {warning}Retest open for {test.part}.
      </p>
    );
  if (test.status === "pending")
    return (
      <p>
        {warning}Grade each {test.part} attempt in this class before you open a retest.
      </p>
    );
  return (
    <>
      {warning && <p>{warning}</p>}
      <Button
        type="button"
        variant="outline"
        disabled={saving}
        className="h-auto min-h-11 whitespace-normal"
        onClick={grant}
      >
        Open retest for {test.part}
      </Button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}

function resultText(evidence: SubmissionEvidence) {
  const grade = evidence.kind === "practice" ? evidence : evidence.review;
  return grade?.score != null ? grade.score + " / " + grade.maxScore : "Pending";
}

/**
 * Renders a card displaying a single piece of submission evidence, including
 * part-by-part answers, spreadsheet data, AI feedback, and teacher overrides.
 *
 * @param props - Component props.
 * @param props.evidence - The submission evidence to display.
 * @returns A card element with the evidence details.
 */
function PracticeEvidenceCard({
  evidence,
  selected,
  previous,
  onReload,
}: {
  evidence: SubmissionEvidence;
  selected: SelectedCell;
  previous?: SubmissionEvidence;
  onReload: () => void;
}) {
  const learnerId = selected.studentId;
  const [showAllParts, setShowAllParts] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [verified, setVerified] = useState(
    evidence.kind === "practice" && evidence.teacherVerified === true,
  );
  const isPractice = evidence.kind === "practice";
  const isSpreadsheet = evidence.kind === "spreadsheet";
  const submissionData = isPractice ? (evidence.submissionData as Record<string, unknown>) : null;
  const parts =
    isPractice && Array.isArray(submissionData?.parts)
      ? (submissionData.parts as Record<string, unknown>[])
      : [];
  const answers =
    isPractice && submissionData?.answers && typeof submissionData.answers === "object"
      ? (submissionData.answers as Record<string, unknown>)
      : {};
  const spreadsheetData = isSpreadsheet ? evidence.spreadsheetData : null;
  const canVerifyBm2 =
    isPractice &&
    evidence.stableActivityId === "d6b57545-65f6-4c39-80d5-000100001002" &&
    evidence.submissionId &&
    evidence.earlierVersion === undefined &&
    submissionData?.mode === "guided_practice";

  const event =
    isPractice && evidence.componentKey === BM2_ACCOUNTING_EQUATION_EVENT_COMPONENT_KEY
      ? getBm2AccountingEquationEventActivity(evidence.stableActivityId ?? "")
      : null;
  const [returned, setReturned] = useState(submissionData?.status === "returned");
  const verifyBm2 = async (eventReview?: "approve" | "revise") => {
    if (!isPractice || !evidence.submissionId) return;
    setVerifying(true);
    setVerificationError(null);
    try {
      const response = await fetch("/api/teacher/learning-evidence/bm2-pilot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ learnerId, submissionId: evidence.submissionId, eventReview }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to verify teacher exposure");
      if (eventReview && result?.accepted !== true) throw new Error("The decision was not saved.");
      if (eventReview === "revise") setReturned(true);
      else setVerified(true);
      if (eventReview) onReload();
    } catch (error) {
      setVerificationError(
        error instanceof Error ? error.message : "Unable to verify teacher exposure",
      );
    } finally {
      setVerifying(false);
    }
  };

  const score = isPractice ? evidence.score : null;
  const maxScore = isPractice ? evidence.maxScore : null;
  const hints = new Map<string, number>();
  for (const [i, part] of parts.entries()) {
    const key = event ? String(part.partId).split(".")[0] : String(i);
    if (typeof part.hintsUsed === "number")
      hints.set(key, Math.max(hints.get(key) ?? 0, part.hintsUsed));
  }
  const used = [...hints.values()].reduce((sum, value) => sum + value, 0);
  const responses: Record<string, unknown>[] = parts.length
    ? parts.map((part) => ({ ...part, rawAnswer: part.rawAnswer ?? answers[String(part.partId)] }))
    : Object.entries(answers).map(([partId, rawAnswer]) => ({ partId, rawAnswer }));
  const explanation = event
    ? (answers.explanation ?? responses.find((part) => part.partId === "explanation")?.rawAnswer)
    : null;
  const peer = evidence.componentKey === "peer-critique-form";
  const group = peer && typeof answers.peerName === "string" ? answers.peerName.trim() : "";
  const visibleAnswers = responses.filter(
    (part) => !(event && part.partId === "explanation") && !(peer && part.partId === "peerName"),
  );

  return (
    <Card className="min-w-0 gap-0 overflow-hidden border-border bg-background py-0 [overflow-wrap:anywhere]">
      <CardHeader className="border-b border-border px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold text-foreground">
            {evidence.activityTitle.replace(/ \(earlier lesson version \d+\)$/i, "")}
          </CardTitle>
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            {evidence.earlierVersion !== undefined && <Badge variant="outline">Earlier work</Badge>}
            {evidence.attemptNumber && <span>Attempt {evidence.attemptNumber}</span>}
            {evidence.submittedAt && <span>{formatTimestamp(evidence.submittedAt)}</span>}
            {isPractice &&
              submissionData?.mode !== "worked_example" &&
              score !== null &&
              maxScore !== null &&
              maxScore > 0 && (
                <span>
                  {score} / {maxScore}
                  {event && (!verified || returned) ? " automatic points" : " points"}
                </span>
              )}
            {used > 0 && (
              <span>
                {used} {used === 1 ? "hint" : "hints"} used
              </span>
            )}
          </div>
        </div>
        {evidence.retest && evidence.submissionId && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            {previous && (
              <p>
                Latest score {resultText(evidence)} · Previous score {resultText(previous)}
              </p>
            )}
            <RetestControl
              test={evidence.retest}
              selected={selected}
              submissionId={evidence.submissionId}
              onReload={onReload}
            />
          </div>
        )}
      </CardHeader>

      <CardContent className="min-w-0 space-y-4 px-4 py-4">
        {isPractice && event && submissionData?.mode === event.mode && (
          <div className="space-y-2 rounded-md border p-3 text-sm">
            {getBm2AccountingEquationEventProps(event).cases.map((item) => (
              <div key={item.id}>
                <p>{item.eventNarrative}</p>
                <p>
                  Starting amounts in dollars. Assets {item.startingTotals.assets}, liabilities{" "}
                  {item.startingTotals.liabilities}, equity {item.startingTotals.equity}.
                </p>
              </div>
            ))}
            {explanation !== null && explanation !== undefined && (
              <div>
                <strong>Student explanation</strong>
                <p>
                  <EvidenceValue value={explanation} />
                </p>
              </div>
            )}
            {event.canCreateApplicationEvidence &&
              evidence.submissionId &&
              evidence.earlierVersion === undefined &&
              (returned ? (
                <p role="status">Revision requested.</p>
              ) : verified ? (
                <p role="status">Model and explanation approved.</p>
              ) : (
                <>
                  <p>
                    Check each account change and the ending totals below. The explanation must show
                    why assets equal liabilities plus equity.
                  </p>

                  <p>Teacher review pending. This decision does not change mastery.</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      disabled={
                        verifying ||
                        !maxScore ||
                        score !== maxScore ||
                        typeof explanation !== "string" ||
                        !explanation.trim()
                      }
                      onClick={() => verifyBm2("approve")}
                    >
                      Approve model and explanation
                    </Button>
                    <Button
                      disabled={verifying}
                      variant="outline"
                      onClick={() => verifyBm2("revise")}
                    >
                      Request revision
                    </Button>
                  </div>
                  {verificationError && <p role="alert">{verificationError}</p>}
                </>
              ))}
          </div>
        )}
        {canVerifyBm2 ? (
          <div className="rounded-md border p-3">
            <p className="text-sm font-medium">Accounting equation lesson review</p>
            <p className="text-xs text-muted-foreground">
              {verified
                ? "Teacher exposure verified."
                : "Verify that you reviewed this Guided lesson submission. This records lesson exposure. It does not record mastery."}
            </p>
            {!verified ? (
              <Button className="mt-2" onClick={() => verifyBm2()} disabled={verifying}>
                {verifying ? "Verifying…" : "Verify teacher exposure"}
              </Button>
            ) : null}
            {verificationError ? (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {verificationError}
              </p>
            ) : null}
          </div>
        ) : null}
        {isSpreadsheet && evidence.review && evidence.attemptId ? (
          <WorkbookGradeReview
            evidence={evidence}
            attemptId={evidence.attemptId}
            review={evidence.review}
            onGradeSaved={onReload}
            onReload={onReload}
          />
        ) : isSpreadsheet ? (
          <div className="space-y-3">
            <div className="overflow-x-auto rounded-md border border-border">
              <SpreadsheetWrapper
                readOnly
                className="text-xs"
                initialData={spreadsheetData as SpreadsheetData}
              />
            </div>
            <div className="text-xs text-muted-foreground">
              Spreadsheet evidence is read-only and preserved as submitted.
            </div>

            {/* AI Feedback section */}
            {evidence.aiFeedback ? (
              <Card>
                <CardHeader className="px-4 py-3">
                  <CardTitle className="text-sm font-semibold">
                    AI Preliminary Feedback
                    {evidence.aiFeedback.preliminaryScore !== undefined ? (
                      <Badge variant="secondary" className="ml-2">
                        {evidence.aiFeedback.preliminaryScore} / 40 (AI Preliminary)
                      </Badge>
                    ) : null}
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 py-3 space-y-3">
                  {evidence.aiFeedback.strengths && evidence.aiFeedback.strengths.length > 0 ? (
                    <div>
                      <h4 className="text-xs font-semibold mb-1">Strengths</h4>
                      <ul className="list-disc list-inside text-xs">
                        {evidence.aiFeedback.strengths.map((strength, i) => (
                          <li key={i}>{strength}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {evidence.aiFeedback.improvements &&
                  evidence.aiFeedback.improvements.length > 0 ? (
                    <div>
                      <h4 className="text-xs font-semibold mb-1">Improvements</h4>
                      <ul className="list-disc list-inside text-xs">
                        {evidence.aiFeedback.improvements.map((improvement, i) => (
                          <li key={i}>{improvement}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {evidence.aiFeedback.nextSteps && evidence.aiFeedback.nextSteps.length > 0 ? (
                    <div>
                      <h4 className="text-xs font-semibold mb-1">Next Steps</h4>
                      <ul className="list-disc list-inside text-xs">
                        {evidence.aiFeedback.nextSteps.map((nextStep, i) => (
                          <li key={i}>{nextStep}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ) : null}

            {/* Teacher Override section */}
            {evidence.teacherScoreOverride != null || evidence.teacherFeedbackOverride ? (
              <Card>
                <CardHeader className="px-4 py-3">
                  <CardTitle className="text-sm font-semibold">Teacher Review</CardTitle>
                </CardHeader>
                <CardContent className="px-4 py-3 space-y-3">
                  {evidence.teacherScoreOverride != null ? (
                    <div>
                      <h4 className="text-xs font-semibold mb-1">Score</h4>
                      <Badge variant="secondary">
                        {evidence.teacherScoreOverride} / 40 (Teacher Reviewed)
                      </Badge>
                    </div>
                  ) : null}
                  {evidence.teacherFeedbackOverride ? (
                    <div>
                      <h4 className="text-xs font-semibold mb-1">Feedback</h4>
                      <p className="text-xs">{evidence.teacherFeedbackOverride}</p>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ) : null}
          </div>
        ) : (
          <>
            {group && group !== "Partner group" && (
              <p className="text-sm font-medium">Group reviewed · {group}</p>
            )}
            {visibleAnswers.slice(0, event || showAllParts ? undefined : 4).map((part, index) => (
              <PartRow key={index} part={part} index={index} event={!!event} />
            ))}
            {!event && visibleAnswers.length > 4 && (
              <Button
                type="button"
                variant="outline"
                aria-expanded={showAllParts}
                onClick={() => setShowAllParts(!showAllParts)}
              >
                {showAllParts ? "Show fewer answers" : "Show all answers"}
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// SubmissionDetailModal
// ---------------------------------------------------------------------------

/**
 * Modal dialog showing detailed submission evidence for a single student/lesson
 * cell, with filtering by practice mode and summary metrics.
 *
 * @param props - Component props.
 * @param props.selected - The selected cell containing student and lesson info.
 * @param props.onClose - Callback invoked when the modal requests to close.
 * @returns A full-screen modal with submission detail content.
 */
export function SubmissionDetailModal({
  selected,
  onClose,
  onGradeSaved,
}: SubmissionDetailModalProps) {
  const [activeTab, setActiveTab] = useState<ModeFilter>("all");
  const [detail, setDetail] = useState<SubmissionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const loadDetail = useCallback(
    async (background = false) => {
      if (!background) setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          studentId: selected.studentId,
          lessonId: selected.lessonId,
        });
        const response = await fetch(`/api/teacher/submission-detail?${params}`, {
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Failed to load submission data");
        if (Array.isArray(result?.phases)) {
          setDetail(result as SubmissionDetail);
        } else {
          setError("No submission data found for this student");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load submission data");
      } finally {
        setLoading(false);
      }
    },
    [selected.studentId, selected.lessonId],
  );

  useEffect(() => {
    queueMicrotask(() => loadDetail());
  }, [loadDetail]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const opener = document.activeElement;
    dialog.showModal();
    closeBtnRef.current?.focus();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  const work = detail ? visibleWork(detail, activeTab) : [];
  const transfers =
    activeTab === "all" || activeTab === "assessment" ? detail?.transferredRetests : undefined;
  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label={selected.studentName + " · " + selected.lessonTitle}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-6xl overflow-y-auto rounded-lg border border-border bg-background p-0 text-foreground shadow-lg backdrop:bg-black/50 [overflow-wrap:anywhere]"
    >
      <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b bg-background px-4 py-3">
        <div>
          <h2 className="font-semibold">{selected.studentName}</h2>
          <p className="text-sm text-muted-foreground">{selected.lessonTitle}</p>
        </div>
        <Button
          ref={closeBtnRef}
          type="button"
          variant="outline"
          className="size-11 shrink-0"
          onClick={onClose}
          aria-label="Close submission detail"
        >
          <X aria-hidden="true" className="size-4" />
        </Button>
      </header>
      <div className="space-y-3 p-3 sm:p-4">
        {loading && (
          <p role="status" className="flex items-center gap-2">
            <Loader2 aria-hidden="true" className="size-5 animate-spin" />
            Loading submissions…
          </p>
        )}
        {error && (
          <div className="space-y-2">
            <p role="alert" className="text-destructive">
              {error}
            </p>
            <Button variant="outline" onClick={() => void loadDetail()}>
              Reload submissions
            </Button>
          </div>
        )}
        {detail && (
          <>
            <p className="text-sm">{summary(detail, work)}</p>
            <div role="group" aria-label="Filter submissions" className="flex flex-wrap gap-2">
              {(Object.keys(filters) as ModeFilter[]).map((mode) => (
                <Button
                  key={mode}
                  type="button"
                  className="min-h-11"
                  aria-pressed={activeTab === mode}
                  variant={activeTab === mode ? "default" : "outline"}
                  onClick={() => setActiveTab(mode)}
                >
                  {filters[mode]}
                </Button>
              ))}
            </div>
            <div data-testid="phase-list" className="min-w-0 space-y-4">
              {!!transfers?.length && (
                <section className="space-y-2 rounded-md border p-3">
                  <h3 className="font-medium">Unit test from a previous class</h3>
                  <p>Answers and grades from that class are private.</p>
                  {transfers.map((test) => (
                    <div key={test.submissionId}>
                      <RetestControl
                        test={test}
                        selected={selected}
                        submissionId={test.submissionId}
                        onReload={() => void loadDetail(true)}
                      />
                    </div>
                  ))}
                </section>
              )}
              {!work.length && !transfers?.length && (
                <p role="status">
                  {activeTab === "all"
                    ? "No submissions yet."
                    : "No " + filters[activeTab].toLowerCase() + " work yet."}
                </p>
              )}
              {work.map(({ phaseId, entry }) => (
                <PracticeEvidenceCard
                  key={
                    (entry.kind === "spreadsheet" ? entry.attemptId : entry.submissionId) ??
                    [phaseId, entry.activityId, entry.attemptNumber, entry.earlierVersion].join("-")
                  }
                  evidence={entry}
                  selected={selected}
                  previous={
                    entry.retest
                      ? work.find(
                          ({ entry: other }) =>
                            other.activityId === entry.activityId &&
                            other.earlierVersion === undefined &&
                            other.attemptNumber === (entry.attemptNumber ?? 0) - 1,
                        )?.entry
                      : undefined
                  }
                  onReload={() => {
                    void loadDetail(true);
                    onGradeSaved?.();
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
