import Link from "next/link";
import { businessSkills } from "@/lib/learning-evidence/skill-progress";
import {
  computeCompetencyColor,
  groupStandardsByUnit,
  standardHeading,
  type StudentCompetencyDetail,
} from "@/lib/teacher/competency-heatmap";
import { cellBgClass } from "@/lib/teacher/gradebook";

export function StudentCompetencyDetailGrid({ detail }: { detail: StudentCompetencyDetail }) {
  const { displayName, username, competencies } = detail;
  const standards = competencies.map((item) => ({
    ...item,
    ...standardHeading(item.standardCode, item.standardDescription, item.unitNumber),
  }));
  const results = standards
    .filter((item) => item.masteryLevel !== null)
    .sort((a, b) => a.masteryLevel! - b.masteryLevel!);
  const missing = groupStandardsByUnit(standards.filter((item) => item.masteryLevel === null));

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">
        {displayName} (@{username})
      </h2>
      <p className="text-sm">
        {results.length} of {standards.length} course standards have results.{" "}
        <Link
          href={`/teacher/skills?studentId=${encodeURIComponent(detail.studentId)}`}
          className="font-semibold underline underline-offset-4"
        >
          Check evidence for {businessSkills.length} individual skills.
        </Link>
      </p>
      {results.length ? (
        <table className="w-full border-collapse text-sm" aria-label="Standard results">
          <thead className="bg-muted">
            <tr>
              <th scope="col" className="px-3 py-2 text-left">
                Course standard
              </th>
              <th scope="col" aria-sort="ascending" className="px-3 py-2">
                Progress
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {results.map((item) => (
              <tr key={item.standardId}>
                <th scope="row" className="px-3 py-2 text-left font-medium">
                  {item.title}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {item.label} · {item.code}
                  </span>
                  {item.lessonTitle && item.lessonTitle !== item.title && (
                    <span className="block font-normal text-muted-foreground">
                      {item.lessonTitle}
                    </span>
                  )}
                </th>
                <td
                  className={`px-3 py-2 text-center font-medium tabular-nums ${cellBgClass(computeCompetencyColor(item.masteryLevel))}`}
                >
                  {item.masteryLevel}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No standard results yet.</p>
      )}
      {missing.length > 0 && <h3 className="font-semibold">Standards without results</h3>}
      {missing.map(([label, items]) => (
        <details key={label} className="rounded-lg border bg-card">
          <summary className="cursor-pointer p-3 font-semibold">
            <span>{label}</span>
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              {items.length} {items.length === 1 ? "standard" : "standards"}
            </span>
          </summary>
          <ul className="divide-y border-t text-sm">
            {items.map((item) => (
              <li key={item.standardId} className="px-3 py-2">
                {item.title} <span className="text-xs text-muted-foreground">{item.code}</span>
                {item.lessonTitle && item.lessonTitle !== item.title && (
                  <span className="block text-muted-foreground">{item.lessonTitle}</span>
                )}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
