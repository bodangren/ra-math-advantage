"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowDown } from "lucide-react";
import { computeCompetencyColor } from "@math-platform/teacher-reporting-core";
import { cellBgClass, sortRowsByName } from "@/lib/teacher/gradebook";

interface CompetencyHeatmapGridProps {
  label: string;
  columns: { id: string; code: string; title: string }[];
  rows: { studentId: string; displayName: string; username: string; scores: (number | null)[] }[];
}

export function CompetencyHeatmapGrid({ label, rows, columns }: CompetencyHeatmapGridProps) {
  const [ascending, setAscending] = useState(true);
  const sorted = sortRowsByName(rows);
  if (!ascending) sorted.reverse();
  const Arrow = ascending ? ArrowUp : ArrowDown;

  return (
    <div
      className="overflow-x-auto border-t"
      role="region"
      aria-label={label + " results"}
      tabIndex={0}
    >
      <table className="min-w-full border-collapse text-sm" aria-label={label}>
        <thead className="bg-muted">
          <tr>
            <th
              scope="col"
              aria-sort={ascending ? "ascending" : "descending"}
              className="sticky left-0 bg-muted px-3 py-2 text-left"
            >
              <button
                type="button"
                onClick={() => setAscending((value) => !value)}
                aria-label="Sort by student name"
                className="flex items-center gap-1 py-2 focus-visible:ring-2 focus-visible:ring-ring"
              >
                Student
                <Arrow className="size-4" aria-hidden="true" />
              </button>
            </th>
            {columns.map(({ id, title, code }) => (
              <th key={id} scope="col" className="min-w-40 px-3 py-2 align-bottom font-medium">
                {title}
                <span className="block text-xs font-normal text-muted-foreground">{code}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {sorted.map((row) => (
            <tr key={row.studentId}>
              <th scope="row" className="sticky left-0 bg-card px-3 py-2 text-left font-medium">
                <Link
                  href={`/teacher/students/${row.studentId}/competency`}
                  className="block w-24 [overflow-wrap:anywhere] focus-visible:ring-2 focus-visible:ring-ring sm:w-40"
                >
                  <span className="underline underline-offset-4">{row.displayName}</span>
                  {row.displayName !== row.username && (
                    <span className="block text-xs font-normal text-muted-foreground">
                      @{row.username}
                    </span>
                  )}
                </Link>
              </th>
              {row.scores.map((score, i) => (
                <td
                  key={columns[i].id}
                  className={`px-3 py-2 text-center font-medium tabular-nums ${cellBgClass(computeCompetencyColor(score))}`}
                >
                  {score === null ? "No result" : `${score}%`}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
