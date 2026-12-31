"use client";

import { useCallback, useState } from "react";
import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StudentDashboardRow } from "@/lib/teacher/intervention";
import { buildCsvFilename, studentRowsToCsv } from "./csvUtils";

interface TeacherCsvExportButtonProps {
  students: StudentDashboardRow[];
  asOf?: number;
}

/**
 * Renders a button that exports student dashboard data to a CSV file download.
 *
 * @param props - Component props.
 * @param props.students - Array of student dashboard rows to export.
 * @returns A styled export button.
 */
export function TeacherCsvExportButton({ students, asOf }: TeacherCsvExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  /**
   * Generates a CSV from student data and triggers a file download.
   */
  const handleExport = useCallback(() => {
    if (isExporting) {
      return;
    }

    setIsExporting(true);

    try {
      const csv = studentRowsToCsv(students, asOf);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);

      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = buildCsvFilename();
      anchor.style.display = "none";

      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  }, [isExporting, students, asOf]);

  return (
    <Button
      type="button"
      variant="outline"
      className="gap-2"
      aria-label="Export student progress to CSV"
      aria-busy={isExporting}
      onClick={handleExport}
    >
      <FileDown className="size-4" aria-hidden="true" />
      {isExporting ? "Preparing..." : "Export CSV"}
    </Button>
  );
}
