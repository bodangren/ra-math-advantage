import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CompetencyHeatmapGrid } from "@/components/teacher/CompetencyHeatmapGrid";
import { businessSkills } from "@/lib/learning-evidence/skill-progress";
import {
  groupStandardsByUnit,
  standardHeading,
  type CompetencyHeatmapResponse,
} from "@/lib/teacher/competency-heatmap";
import { cellBgClass } from "@/lib/teacher/gradebook";

const legend = [
  ["green", "80% or more"],
  ["yellow", "50% to 79%"],
  ["red", "Below 50%"],
  ["gray", "No result"],
] as const;

export default function CompetencyHeatmapClient({
  heatmapData,
}: {
  heatmapData: CompetencyHeatmapResponse;
}) {
  const { rows, standards } = heatmapData;
  const groups = groupStandardsByUnit(
    standards.map((standard) => ({
      id: standard.id,
      ...standardHeading(
        standard.code,
        standard.studentFriendlyDescription || standard.description,
      ),
    })),
  );
  const results = rows.map((row) => ({
    studentId: row.studentId,
    displayName: row.displayName.trim() || row.username,
    username: row.username,
    levels: new Map(row.cells.map((cell) => [cell.standardId, cell.masteryLevel])),
  }));

  return (
    <div className="min-h-screen bg-muted/10 py-10">
      <div className="container mx-auto px-4 space-y-6">
        <header className="space-y-3">
          <Link href="/teacher" className="inline-flex items-center gap-1 text-sm underline">
            <ChevronLeft className="size-4" aria-hidden="true" />
            Teacher dashboard
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">Class standards</h1>
          <p className="text-sm">
            {rows.length} {rows.length === 1 ? "student" : "students"} · {standards.length} course{" "}
            {standards.length === 1 ? "standard" : "standards"}
          </p>
          <p className="text-sm">
            These percentages show progress on course standards.{" "}
            <Link href="/teacher/skills" className="font-semibold underline underline-offset-4">
              Check evidence for {businessSkills.length} individual skills.
            </Link>
          </p>
          <ul aria-label="Standard results" className="flex flex-wrap gap-2 text-sm">
            {legend.map(([color, label]) => (
              <li
                key={color}
                className={`rounded-full border px-3 py-1 font-medium ${cellBgClass(color)}`}
              >
                {label}
              </li>
            ))}
          </ul>
        </header>
        {!rows.length ? (
          <p>No students are assigned to you.</p>
        ) : !standards.length ? (
          <p>No course standards are available.</p>
        ) : (
          <div className="space-y-3">
            {!rows.some((row) => row.cells.some((cell) => cell.masteryLevel !== null)) && (
              <p>No standard results yet.</p>
            )}
            {groups.map(([label, columns]) => {
              const students = results.map(({ levels, ...student }) => ({
                ...student,
                scores: columns.map(({ id }) => levels.get(id) ?? null),
              }));
              const hasResults = students.some((student) =>
                student.scores.some((score) => score !== null),
              );
              return (
                <details key={label} open={hasResults} className="rounded-lg border bg-card">
                  <summary className="cursor-pointer p-3 font-semibold">
                    <span>{label}</span>
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      {columns.length} {columns.length === 1 ? "standard" : "standards"}
                      {!hasResults && " · No results"}
                    </span>
                  </summary>
                  <CompetencyHeatmapGrid label={label} columns={columns} rows={students} />
                </details>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
