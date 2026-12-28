"use client";
import { coursePath } from "@/lib/courses/paths";

import { getCourse } from "@/lib/courses/registry";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CompetencyHeatmapGrid } from "@/components/teacher/CompetencyHeatmapGrid";
import {
  TeacherRosterFilter,
  rosterHref,
  type RosterFilter,
} from "@/components/teacher/TeacherRosterFilter";
import type { CompetencyHeatmapResponse } from "@math-platform/teacher-reporting-core";

interface CompetencyHeatmapClientProps {
  heatmapData: CompetencyHeatmapResponse & { classes?: { id: string; name: string }[] };
  courseKey?: string;
  filter?: RosterFilter;
}

/**
 * Client component that renders the competency heatmap view with a
 * clickable grid for navigating to individual student competency pages.
 *
 * @param {CompetencyHeatmapResponse} heatmapData - The heatmap response containing rows and standards data.
 * @returns {JSX.Element} The competency heatmap page JSX element.
 */
export default function CompetencyHeatmapClient({
  heatmapData,
  courseKey = "im3",
  filter = {},
}: CompetencyHeatmapClientProps) {
  const { rows, standards, classes = [] } = heatmapData;

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-8">
      <header className="space-y-2">
        <Link
          href={rosterHref("/teacher/dashboard", filter)}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Teacher dashboard
        </Link>
        <p>{getCourse(courseKey).title}</p>
        <h1 className="text-3xl font-display font-bold text-foreground">Scores by standard</h1>
        <p className="text-sm text-muted-foreground">
          A standard is one learning goal of the course. A score appears after the app or a teacher
          records evidence for that standard.
        </p>
      </header>
      <TeacherRosterFilter
        classes={classes}
        filter={filter}
        page={coursePath("teacher", courseKey, "competency")}
      />
      <section aria-label="Scores by standard" data-testid="teacher-competency-heatmap">
        <CompetencyHeatmapGrid
          courseKey={courseKey}
          rows={rows}
          standards={standards}
          filter={filter}
        />
      </section>
    </div>
  );
}
