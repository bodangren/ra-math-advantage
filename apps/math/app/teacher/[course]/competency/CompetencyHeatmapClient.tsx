"use client";
import { coursePath } from "@/lib/courses/paths";

import { getCourse } from "@/lib/courses/registry";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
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
  children?: React.ReactNode;
}

/**
 * The frame of the class mastery report: the title, the class filter and the report.
 */
export default function CompetencyHeatmapClient({
  heatmapData,
  courseKey = "im3",
  filter = {},
  children,
}: CompetencyHeatmapClientProps) {
  const { classes = [] } = heatmapData;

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
        <h1 className="text-3xl font-display font-bold text-foreground">Class mastery</h1>
        <p className="text-sm text-muted-foreground">
          The states come from independent answers only. They are not grades.
        </p>
      </header>
      <TeacherRosterFilter
        classes={classes}
        filter={filter}
        page={coursePath("teacher", courseKey, "competency")}
      />
      {children}
    </div>
  );
}
