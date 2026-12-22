"use client";

import { useState } from "react";
import {
  cellBgClass,
  type CompetencyHeatmapRow,
  type CompetencyStandard,
} from "@math-platform/teacher-reporting-core";

interface CompetencyHeatmapGridProps {
  rows: CompetencyHeatmapRow[];
  standards: CompetencyStandard[];
}

/**
 * Sorts heatmap rows alphabetically by display name.
 *
 * @param {CompetencyHeatmapRow[]} rows - Rows to sort.
 * @returns {CompetencyHeatmapRow[]} Sorted rows array.
 */
function sortRowsByName(rows: CompetencyHeatmapRow[]): CompetencyHeatmapRow[] {
  return [...rows].sort((a, b) =>
    a.displayName.toLowerCase().localeCompare(b.displayName.toLowerCase()),
  );
}

/**
 * Renders a sortable heatmap table of student scores by standard.
 *
 * @param {CompetencyHeatmapGridProps} props - Competency heatmap grid configuration.
 * @returns {JSX.Element} A styled heatmap grid.
 */
export function CompetencyHeatmapGrid({ rows, standards }: CompetencyHeatmapGridProps) {
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  if (rows.length === 0 || standards.length === 0) {
    return (
      <div
        className="rounded-xl border border-border overflow-x-auto"
        aria-label="Scroll horizontally for more columns"
      >
        <table className="w-full text-xs">
          <tbody>
            <tr>
              <td className="px-4 py-8 text-center text-muted-foreground">
                No competency data available.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  const sorted = sortRowsByName(rows);
  const displayRows = sortDir === "asc" ? sorted : [...sorted].reverse();

  return (
    <div
      className="rounded-xl border border-border overflow-x-auto"
      aria-label="Scroll horizontally for more columns"
    >
      <table
        className="w-full text-xs"
        aria-label="Competency heatmap — recorded scores by standard"
      >
        <thead className="bg-muted/50 border-b border-border">
          <tr>
            <th
              scope="col"
              className="text-left px-4 py-3 font-medium text-muted-foreground min-w-32 sticky left-0 bg-muted/50"
            >
              <button
                type="button"
                onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
                aria-label="Sort by student name"
                className="flex items-center gap-1 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[44px] min-w-[44px]"
              >
                Student
                <span className="text-[10px]">{sortDir === "asc" ? "▲" : "▼"}</span>
              </button>
            </th>

            {standards.map((standard) => (
              <th
                key={standard.id}
                scope="col"
                className="text-center px-2 py-3 font-medium text-muted-foreground min-w-20"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold">{standard.code}</div>
                  {standard.category && (
                    <div className="text-xs font-normal">{standard.category}</div>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {displayRows.map((row) => (
            <tr key={row.studentId} className="hover:bg-muted/10 transition-colors">
              <th
                scope="row"
                className="text-left px-4 py-2 font-medium text-foreground sticky left-0 bg-card"
              >
                <a
                  href={`/teacher/students/${row.studentId}/competency`}
                  className="flex min-h-[44px] flex-col justify-center hover:text-primary hover:underline transition-colors text-left w-full"
                >
                  <div>{row.displayName}</div>
                  <div className="text-xs text-muted-foreground font-normal">@{row.username}</div>
                </a>
              </th>

              {row.cells.map((cell) => {
                const score = cell.masteryLevel === null ? "—" : `${cell.masteryLevel}%`;
                return (
                  <td
                    key={cell.standardId}
                    className={`text-center font-medium tabular-nums ${cellBgClass(cell.color)}`}
                  >
                    <a
                      href={`/teacher/students/${row.studentId}/competency#standard-${cell.standardId}`}
                      aria-label={`${row.displayName}, ${cell.standardCode}, ${cell.masteryLevel === null ? "no score" : score}`}
                      className="flex items-center justify-center w-full min-w-[44px] min-h-[44px] px-2 py-2 hover:underline focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                      {score}
                    </a>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
