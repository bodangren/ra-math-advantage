"use client";
import { coursePath } from "@/lib/courses/paths";
import { studentDashboardPath } from "@/lib/student/navigation";

import Link from "next/link";

/** Shows one available destination when no practice is due. */
export function EmptyPracticeState({
  courseKey,
  continueUrl,
  courseComplete,
}: {
  courseKey?: string;
  continueUrl?: string | null;
  courseComplete?: boolean;
}) {
  return (
    <div className="max-w-2xl mx-auto py-12 px-4 text-center">
      <div className="rounded-xl border border-border bg-card p-8">
        <h1 className="text-2xl font-display font-bold text-foreground mb-4">Daily Practice</h1>
        <p className="text-lg text-foreground mb-6">No practice is due today.</p>
        <Link
          href={
            continueUrl ??
            (courseComplete
              ? coursePath("student", "im3", "study")
              : studentDashboardPath(courseKey))
          }
          className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          {continueUrl ? "Continue lesson" : courseComplete ? "Study Hub" : "Dashboard"}
        </Link>
      </div>
    </div>
  );
}
