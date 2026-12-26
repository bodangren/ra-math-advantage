"use client";

import { TeacherPriorities } from "@math-platform/app-shell/components";
import { useRef, useState, type ReactNode } from "react";

type Candidate = {
  classId: string;
  studentId: string;
  submissionId: string;
  className: string;
  studentName: string;
  lessonTitle: string;
  answer: string;
  score: number;
  maxScore: number;
  submittedAt: number;
};

export function TranslationExposureForm({
  candidates,
  checkIn,
  initialSubmissionId,
}: {
  candidates: Candidate[];
  checkIn?: ReactNode;
  initialSubmissionId?: string;
}) {
  const [message, setMessage] = useState("");
  const [selectedId, setSelectedId] = useState(initialSubmissionId ?? "");
  const [confirmedIds, setConfirmedIds] = useState<string[]>([]);
  const requestKey = useRef<{ identity: string; value: string } | null>(null);
  const [pending, setPending] = useState(false);
  const available = candidates.filter(
    (candidate) => !confirmedIds.includes(candidate.submissionId),
  );
  const selected = selectedId
    ? available.find((candidate) => candidate.submissionId === selectedId)
    : available[0];

  async function submit() {
    if (pending || !selected) return;
    const body = JSON.stringify({
      classId: selected.classId,
      studentId: selected.studentId,
      submissionId: selected.submissionId,
    });
    if (requestKey.current?.identity !== body) {
      requestKey.current = { identity: body, value: crypto.randomUUID() };
    }
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/teacher/translation-exposure", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "Idempotency-Key": requestKey.current.value,
        },
        body,
      });
      if (!response.ok) throw new Error("Save failed");
      requestKey.current = null;
      setSelectedId("");
      setConfirmedIds((current) => [...current, selected.submissionId]);
      setMessage("Instruction confirmed.");
    } catch {
      setMessage("Instruction could not be saved. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <TeacherPriorities
        checkIn={checkIn}
        review={
          available.length ? (
            available.map((candidate) => (
              <p key={candidate.submissionId}>
                <a
                  className="underline"
                  href={`/teacher/dashboard?classId=${candidate.classId}&confirmation=${candidate.submissionId}#guided-answer`}
                  aria-disabled={pending}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    if (pending) return;
                    setSelectedId(candidate.submissionId);
                    setMessage("");
                    document.getElementById("guided-answer")?.focus();
                  }}
                >
                  <strong>{candidate.studentName}</strong> · Confirm guided instruction for{" "}
                  {candidate.lessonTitle} · {new Date(candidate.submittedAt).toISOString()}
                </a>
              </p>
            ))
          ) : (
            <p>No Guided submissions are ready for review.</p>
          )
        }
      />
      {(selectedId || message || selected) && (
        <div id="guided-answer" tabIndex={-1}>
          {selectedId && !selected && (
            <p>This submission is no longer available. Select another submission.</p>
          )}
          {selected && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void submit();
              }}
              className="space-y-3"
            >
              <h2 className="text-xl font-display">Confirm guided instruction</h2>
              <p>Confirm only if you taught this skill to the selected student.</p>
              <label className="block">
                Guided submission
                <select
                  className="input-field block max-w-full"
                  value={selected.submissionId}
                  disabled={pending}
                  onChange={(event) => {
                    setSelectedId(event.target.value);
                    setMessage("");
                  }}
                >
                  {available.map((candidate) => (
                    <option
                      key={`${candidate.classId}-${candidate.submissionId}`}
                      value={candidate.submissionId}
                    >
                      {candidate.className}: {candidate.studentName}, {candidate.lessonTitle}
                    </option>
                  ))}
                </select>
              </label>
              <p>Student answer: {selected.answer}</p>
              <p>
                Score: {selected.score}/{selected.maxScore}
              </p>
              <p>
                Submitted:{" "}
                <time dateTime={new Date(selected.submittedAt).toISOString()}>
                  {new Date(selected.submittedAt).toISOString()}
                </time>
              </p>
              <button className="btn-primary" type="submit" disabled={pending}>
                {pending ? "Saving instruction…" : "Confirm instruction"}
              </button>
            </form>
          )}
          {message && <p role="status">{message}</p>}
        </div>
      )}
    </>
  );
}
