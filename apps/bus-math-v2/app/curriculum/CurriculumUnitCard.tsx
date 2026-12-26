import Link from "next/link";
import {
  formatCurriculumSegmentLabel,
  isCapstoneUnitNumber,
} from "@/lib/curriculum/segment-labels";
import { studentLessonPath } from "@/lib/student/navigation";
import type { UnitCurriculum } from "./types";

export function CurriculumUnitCard({ unit }: { unit: UnitCurriculum }) {
  const capstone = isCapstoneUnitNumber(unit.unitNumber);
  return (
    <section
      id={`unit-${unit.unitNumber}`}
      tabIndex={-1}
      className="min-w-0 scroll-mt-24 rounded-lg border bg-card shadow-sm focus-visible:outline-2"
    >
      <div className="excel-header flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <h2 className="font-display text-lg font-semibold [overflow-wrap:anywhere]">
          {formatCurriculumSegmentLabel(unit.unitNumber)}
          {!capstone && <span className="block text-xl">{unit.title}</span>}
        </h2>
        <span className="text-sm text-muted-foreground">
          {unit.lessons.length} {capstone ? (unit.lessons.length===1 ? "week" : "weeks") : (unit.lessons.length === 1 ? "lesson" : "lessons")}
        </span>
      </div>
      <ol className="divide-y">
        {unit.lessons.map((lesson) => (
          <li key={lesson.id}>
            <Link
              href={studentLessonPath(lesson.slug)}
              prefetch={false}
              className="flex min-h-11 items-baseline gap-3 px-4 py-3 text-sm hover:bg-muted focus-visible:outline-2"
            >
              {!capstone && (
                <span className="font-mono-num w-10 shrink-0 text-muted-foreground">
                  {unit.unitNumber}.{lesson.orderIndex}
                </span>
              )}
              <span className="min-w-0 underline underline-offset-4 [overflow-wrap:anywhere]">
                {lesson.title}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      {capstone && (
        <Link href="/capstone" className="flex min-h-11 items-center border-t px-4 underline">
          Capstone overview
        </Link>
      )}
    </section>
  );
}
