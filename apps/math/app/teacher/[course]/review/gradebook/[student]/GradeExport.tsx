"use client";

import { useState } from "react";
import { EvidenceRows } from "@math-platform/lesson-renderer/components";
import { CurriculumReviewDownload } from "@/components/teacher/CurriculumReviewDownload";

export function GradeExport({
  grades,
}: {
  grades: { id: string; label: string; value: string }[];
}) {
  const [selected, setSelected] = useState(grades[0]?.id);
  const grade = grades.find((item) => item.id === selected);
  if (!grades.length) return null;
  const all = grades.length > 1 && selected === "all";
  const value = all ? grades.map((item) => item.value).join("\n") : grade?.value;
  return (
    <details className="my-4 space-y-3 rounded-panel border border-subtle p-3">
      <summary className="cursor-pointer font-semibold">Export</summary>
      <CurriculumReviewDownload section="Review AP Precalculus grades" />
      <label className="block">
        Graded response
        <select
          className="input-field block w-full"
          value={value ? selected : ""}
          onChange={(event) => setSelected(event.target.value)}
        >
          {!value && <option value="">Select a response</option>}
          {grades.length > 1 && <option value="all">All valid grades on this page</option>}
          {grades.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {value && (
        <EvidenceRows
          key={selected}
          label={all ? "AP Precalculus grade rows" : "AP Precalculus grade row"}
          className="input-field block w-full select-all font-mono text-sm"
          rows={3}
          copy
          value={value}
        />
      )}
    </details>
  );
}
