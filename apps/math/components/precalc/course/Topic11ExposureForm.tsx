"use client";

import { ConfirmInstruction, InstructionTime } from "@math-platform/app-shell/components";
import { useRef, useState } from "react";

export type PracticeReviewStatus = "draft" | "unavailable" | "pending" | "confirmed";

type Props = {
  studentId: string;
  studentName: string;
  submissionId: string;
  lessonTitle: string;
  submittedAt: number;
  teacherConfirmed?: boolean;
  onConfirmed?: (submissionId: string) => void;
  practiceReview?: { topic: string; status: PracticeReviewStatus };
  classes: { id: string; name: string }[];
};

export function Topic11ExposureForm({
  studentId,
  studentName,
  submissionId,
  lessonTitle,
  submittedAt,
  classes,
  teacherConfirmed = false,
  onConfirmed,
  practiceReview,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<"unknown" | "rejected" | null>(null);
  const [retryLocked, setRetryLocked] = useState(false);
  const pending = useRef(false);
  const retryBody = useRef<string | null>(null);
  const reviewed = new Date(submittedAt);
  const validTime = Number.isFinite(reviewed.getTime());
  return (
    <section className="my-4 rounded-panel border border-subtle p-4">
      <h4>
        {practiceReview
          ? `Topic ${practiceReview.topic} · ${lessonTitle}`
          : `Unit 1 Topic 1.1: ${lessonTitle}`}
      </h4>
      <p>{studentName}</p>
      {!practiceReview && <p>Worked example: Intervals of increase and decrease</p>}
      {validTime && (
        <p>
          {practiceReview ? "Student reviewed the worked example on " : "Submitted: "}
          <InstructionTime submittedAt={submittedAt} />
        </p>
      )}
      {practiceReview?.status === "draft" ? (
        <p>Practice only. Curriculum approval is pending.</p>
      ) : !validTime ||
        (practiceReview &&
          practiceReview.status !== "pending" &&
          practiceReview.status !== "confirmed") ? (
        <p>Ask the student to review the approved example in the current assigned lesson.</p>
      ) : confirmed || teacherConfirmed || practiceReview?.status === "confirmed" ? (
        <ConfirmInstruction status="saved" />
      ) : (
        <>
          <p>The student reviewed the example.</p>
          {classes.length === 0 ? (
            <p>No active class has this lesson assigned.</p>
          ) : (
            <form
              className="mt-3 grid gap-3"
              onSubmit={async (event) => {
                event.preventDefault();
                if (pending.current) return;
                const classId = new FormData(event.currentTarget).get("classId");
                const body =
                  retryBody.current ??
                  JSON.stringify({
                    action: practiceReview ? "recordPracticeExposure" : "recordTopic11Exposure",
                    classId,
                    studentId,
                    submissionId,
                  });
                retryBody.current = body;
                setRetryLocked(true);
                pending.current = true;
                setSaving(true);
                setError(null);
                try {
                  const response = await fetch("/api/precalc/teacher/course", {
                    method: "POST",
                    signal: AbortSignal.timeout(30_000),
                    headers: { "Content-Type": "application/json" },
                    body,
                  });
                  if (!response.ok) {
                    setError(
                      response.status >= 400 && response.status < 500 ? "rejected" : "unknown",
                    );
                    return;
                  }
                  const result: unknown = await response.json().catch(() => null);
                  if (
                    !result ||
                    typeof result !== "object" ||
                    Array.isArray(result) ||
                    Object.keys(result).length !== 1 ||
                    !("delivery" in result) ||
                    (result.delivery !== "new" && result.delivery !== "replay")
                  ) {
                    throw new Error("Invalid confirmation receipt");
                  }
                  retryBody.current = null;
                  setRetryLocked(false);
                  setConfirmed(true);
                  onConfirmed?.(submissionId);
                } catch {
                  setError("unknown");
                } finally {
                  pending.current = false;
                  setSaving(false);
                }
              }}
            >
              <label>
                Class
                <select
                  name="classId"
                  className="input-field w-full"
                  disabled={saving || retryLocked}
                  required
                >
                  {classes.map((classroom) => (
                    <option key={classroom.id} value={classroom.id}>
                      {classroom.name}
                    </option>
                  ))}
                </select>
              </label>
              <p>Confirm only if you taught this skill to this student in the selected class.</p>
              <ConfirmInstruction status={saving ? "saving" : (error ?? "idle")} />
            </form>
          )}
        </>
      )}
    </section>
  );
}
