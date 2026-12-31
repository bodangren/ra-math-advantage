"use client";

import { localDate } from "@/lib/local-date";
import { useState } from "react";
import { Download, FileJson, FileSpreadsheet } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StudyHeader } from "./StudyHeader";
import { useExportData } from "@/hooks/useStudy";

/**
 * Triggers a file download by creating a temporary anchor element.
 *
 * @param data - The file content as a string.
 * @param filename - The desired download filename.
 * @param mimeType - The MIME type of the file.
 */
function downloadFile(data: string, filename: string, mimeType: string) {
  const blob = new Blob([data], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Converts headers and rows into a CSV string with proper escaping.
 *
 * @param headers - Array of column header strings.
 * @param rows - Array of row arrays with cell values.
 * @returns A complete CSV string.
 */
function toCSV(headers: string[], rows: (string | number | null | undefined)[][]) {
  const escapeCell = (cell: string | number | null | undefined) => {
    if (cell == null) return "";
    const str = String(cell);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  return [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ].join("\n");
}

function localTimestamp(value: number | undefined) {
  if (value === undefined) return "";
  const date = new Date(value);
  return localDate(date) + " " + date.toTimeString().slice(0, 8);
}

/**
 * Renders a study data export page with JSON and CSV download options.
 *
 * @returns An export page with download buttons for study data.
 */
export function ExportPage() {
  const exportData = useExportData();
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  /**
   * Downloads the export data as a formatted JSON file.
   */
  const handleDownloadJSON = () => {
    if (!exportData) return;
    setIsDownloading("json");
    try {
      const filename = `bus-math-study-data-${localDate(new Date())}.json`;
      downloadFile(JSON.stringify(exportData, null, 2), filename, "application/json");
    } finally {
      setIsDownloading(null);
    }
  };

  /**
   * Downloads the export data as a CSV file with term mastery and session sheets.
   */
  const handleDownloadCSV = () => {
    if (!exportData) return;
    setIsDownloading("csv");
    try {
      const termMasteryCSV = toCSV(
        [
          "termSlug",
          "masteryScore",
          "proficiencyBand",
          "seenCount",
          "correctCount",
          "incorrectCount",
          "lastReviewedAt",
        ],
        exportData.termMastery.map((t) => [
          t.termSlug,
          t.masteryScore,
          t.proficiencyBand,
          t.seenCount,
          t.correctCount,
          t.incorrectCount,
          localTimestamp(t.lastReviewedAt),
        ]),
      );
      const studySessionsCSV = toCSV(
        [
          "activityType",
          "startedAt",
          "endedAt",
          "itemsSeen",
          "itemsCorrect",
          "itemsIncorrect",
          "durationSeconds",
        ],
        exportData.studySessions.map((s) => [
          s.activityType,
          localTimestamp(s.startedAt),
          localTimestamp(s.endedAt),
          s.results?.itemsSeen,
          s.results?.itemsCorrect,
          s.results?.itemsIncorrect,
          s.results?.durationSeconds,
        ]),
      );
      const combinedCSV = `=== Term Mastery ===\n${termMasteryCSV}\n\n=== Study Sessions ===\n${studySessionsCSV}`;
      const filename = `bus-math-study-data-${localDate(new Date())}.csv`;
      downloadFile(combinedCSV, filename, "text/csv");
    } finally {
      setIsDownloading(null);
    }
  };

  return (
    <main className="min-h-screen bg-muted/20 py-10">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl space-y-8">
          <StudyHeader
            title="Export Study Data"
            description="Download your study data in JSON or CSV format."
          />
          <section aria-label="Export options">
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-border/60 bg-background">
                <CardHeader className="pb-2">
                  <FileJson className="h-6 w-6 text-primary" />
                  <CardTitle className="text-lg">JSON Export</CardTitle>
                </CardHeader>
                <CardDescription className="px-6 pb-4">
                  Full export including preferences, term mastery, due reviews, and study sessions.
                </CardDescription>
                <CardContent>
                  <Button
                    onClick={handleDownloadJSON}
                    disabled={!exportData || isDownloading === "json"}
                    className="w-full"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {isDownloading === "json" ? "Downloading..." : "Download JSON"}
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-background">
                <CardHeader className="pb-2">
                  <FileSpreadsheet className="h-6 w-6 text-primary" />
                  <CardTitle className="text-lg">CSV Export</CardTitle>
                </CardHeader>
                <CardDescription className="px-6 pb-4">
                  Tabular export of term mastery and study sessions for spreadsheet analysis.
                </CardDescription>
                <CardContent>
                  <Button
                    onClick={handleDownloadCSV}
                    disabled={!exportData || isDownloading === "csv"}
                    className="w-full"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {isDownloading === "csv" ? "Downloading..." : "Download CSV"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
