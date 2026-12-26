"use client";

import { useState } from "react";
import { EvidenceRows } from "@math-platform/lesson-renderer/components";

export function PracticeExport({
  attempts,
}: {
  attempts: { label: string; value: string; dated: boolean }[];
}) {
  const [choice, setChoice] = useState("");
  const selected = choice === "" ? undefined : attempts[Number(choice)];
  return (
    <details className="space-y-3 rounded-panel border p-4">
      <summary className="cursor-pointer font-semibold">Export</summary>
      <p>
        In the high school report, open Student progress and paste this row under Review IM1
        practice.
      </p>
      <label className="block">
        Student and attempt
        <select
          autoComplete="off"
          className="mt-1 block min-h-11 w-full rounded-md border p-2"
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
        >
          <option value="">Select an attempt</option>
          {attempts.map(({ label }, index) => (
            <option key={index} value={index}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {selected && (
        <>
          <p className="text-sm">
            {selected.dated ? "Dates for all answers" : "Date for the first answer only"}
          </p>
          <EvidenceRows
            key={choice}
            copy
            label="IM1 practice row"
            rows={3}
            className="block w-full select-all rounded-panel border p-2 font-mono text-sm"
            value={selected.value}
          />
        </>
      )}
    </details>
  );
}
