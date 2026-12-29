"use client";

import { useCallback } from "react";
import {
  buildGradebookCsv,
  type GradebookRow,
  type GradebookLesson,
} from "@math-platform/teacher-reporting-core";

interface GradebookExportButtonProps {
  rows: GradebookRow[];
  lessons: GradebookLesson[];
}

/**
 * Renders a button that exports gradebook data as a CSV file download.
 *
 * @param {GradebookExportButtonProps} props - Gradebook export button configuration.
 * @returns {JSX.Element} An export button.
 */
export function GradebookExportButton({ rows, lessons }: GradebookExportButtonProps) {
  const handleExport = useCallback(() => {
    const csv = buildGradebookCsv(rows, lessons, {
      includeMasteryLevel: false,
      includeColorCoding: true,
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "lesson-progress.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [rows, lessons]);

  return (
    <button
      onClick={handleExport}
      className="px-4 py-2 text-sm font-medium rounded-md border border-border bg-card hover:bg-muted/40 transition-colors"
    >
      Export CSV
    </button>
  );
}
