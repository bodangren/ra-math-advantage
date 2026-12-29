"use client";

import { outcomeText } from "@/lib/practice/outcome";
import {
  ConfirmInstruction,
  InstructionTime,
  useInstructionConfirmation,
} from "@math-platform/app-shell/components";
import { useState } from "react";

export type Im3GraphExposureCandidate = {
  classId: string;
  studentId: string;
  submissionId: string;
  className: string;
  studentName: string;
  lessonTitle: string;
  response: string;
  score: number | null;
  maxScore: number | null;
  submittedAt: number;
};

export function Im3GraphExposureForm({ candidates }: { candidates: Im3GraphExposureCandidate[] }) {
  const [selectedIdentity, setSelectedIdentity] = useState("");
  const { status, confirm, confirmed, clear } = useInstructionConfirmation(
    "/api/teacher/graph-exposure",
  );
  const pending = status === "saving";
  const [savedIdentity, setSavedIdentity] = useState("");
  const available = candidates.filter((candidate) => !confirmed.includes(candidate.submissionId));
  const candidateIdentity = (candidate: Im3GraphExposureCandidate) =>
    JSON.stringify([candidate.classId, candidate.submissionId]);
  const saved =
    status === "saved"
      ? candidates.find((candidate) => candidateIdentity(candidate) === savedIdentity)
      : undefined;
  const selected =
    available.find((candidate) => candidateIdentity(candidate) === selectedIdentity) ??
    available[0];

  if (!selected && !saved) return null;
  return (
    <section
      className="card-workbook p-6 space-y-3"
      id="graph-confirmation"
      data-testid="im3-graph-exposure"
    >
      {saved && (
        <ConfirmInstruction status="saved" savedFor={`${saved.className} · ${saved.studentName}`} />
      )}
      {selected && (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (await confirm(selected)) {
              setSavedIdentity(candidateIdentity(selected));
              setSelectedIdentity("");
            }
          }}
          className="space-y-3"
        >
          <h3 className="text-lg font-semibold">Graph a quadratic function</h3>
          <label className="block">
            Student work
            <select
              className="block min-h-11 w-full rounded-md border border-current bg-background px-2"
              value={candidateIdentity(selected)}
              disabled={pending}
              onChange={(event) => {
                setSelectedIdentity(event.target.value);
                clear();
              }}
            >
              {available.map((candidate) => (
                <option key={candidateIdentity(candidate)} value={candidateIdentity(candidate)}>
                  {candidate.className}: {candidate.studentName}, {candidate.lessonTitle}
                </option>
              ))}
            </select>
          </label>
          <p>
            Graph <span className="font-mono-num">f(x) = x²</span> using a table.
          </p>
          <p>
            Submission status:{" "}
            {selected.score === null || selected.maxScore === null
              ? "Worked example reviewed"
              : outcomeText(selected.score, selected.maxScore)}
          </p>
          <p className="text-sm text-muted-foreground">
            Confirm only if you taught this skill to the selected student. This action does not
            confirm student mastery.
          </p>
          <p>
            Submitted: <InstructionTime submittedAt={selected.submittedAt} />
          </p>
          <ConfirmInstruction status={status === "saved" ? "idle" : status} />
        </form>
      )}
    </section>
  );
}
