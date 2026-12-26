"use client";

import {
  TeacherPriorities,
  ConfirmInstruction,
  InstructionTime,
  useInstructionConfirmation,
} from "@math-platform/app-shell/components";
import { useState, type ReactNode } from "react";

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
  const [selectedId, setSelectedId] = useState(initialSubmissionId ?? "");
  const { status, confirm, confirmed, clear } = useInstructionConfirmation(
    "/api/teacher/translation-exposure",
  );
  const pending = status === "saving";
  const saved =
    status === "saved"
      ? candidates.find((candidate) => candidate.submissionId === confirmed.at(-1))
      : undefined;
  const available = candidates.filter((candidate) => !confirmed.includes(candidate.submissionId));
  const selected = selectedId
    ? available.find((candidate) => candidate.submissionId === selectedId)
    : available[0];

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
                    clear();
                    document.getElementById("guided-answer")?.focus();
                  }}
                >
                  <strong>{candidate.studentName}</strong> · Confirm guided instruction for{" "}
                  {candidate.lessonTitle} · <InstructionTime submittedAt={candidate.submittedAt} />
                </a>
              </p>
            ))
          ) : (
            <p>No Guided submissions are ready for review.</p>
          )
        }
      />
      {(selectedId || saved || selected) && (
        <div id="guided-answer" tabIndex={-1}>
          {selectedId && !selected && (
            <p>This submission is no longer available. Select another submission.</p>
          )}
          {saved && (
            <ConfirmInstruction
              status="saved"
              savedFor={`${saved.className} · ${saved.studentName}`}
            />
          )}
          {selected && (
            <form
              onSubmit={async (event) => {
                event.preventDefault();
                if (await confirm(selected)) setSelectedId("");
              }}
              className="space-y-3"
            >
              <h2 className="text-xl font-display">Guided practice</h2>
              <p>Confirm only if you taught this skill to the selected student.</p>
              <label className="block">
                Guided submission
                <select
                  className="input-field block max-w-full"
                  value={selected.submissionId}
                  disabled={pending}
                  onChange={(event) => {
                    setSelectedId(event.target.value);
                    clear();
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
                Submitted: <InstructionTime submittedAt={selected.submittedAt} />
              </p>
              <ConfirmInstruction status={status === "saved" ? "idle" : status} />
            </form>
          )}
        </div>
      )}
    </>
  );
}
