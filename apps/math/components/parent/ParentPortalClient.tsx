"use client";

import type { CheckpointSummary } from "@/convex/integrated";
import { getCourse } from "@/lib/courses/registry";
import { useState } from "react";
import { ParentDashboard } from "./ParentDashboard";
import { StudentSwitcher, type StudentOption } from "./StudentSwitcher";
import { ParentEmptyStates, type ParentEmptyStateLink } from "./ParentEmptyStates";
import type { ParentCourseProjection } from "@/convex/parent/visualization";

export interface ParentPortalClientProps {
  /** All active links for this parent (status === 'active'). */
  activeLinks: ParentEmptyStateLink[];
  /**
   * Map from studentId to its parent-safe projection. Only students for
   * which a projection was successfully fetched are in this map.
   */
  checkpointsByStudentId?: Record<string, CheckpointSummary[] | null>;
  projectionsByStudentId: Record<string, ParentCourseProjection[]>;
  /** Display options for the student switcher. */
  studentOptions: StudentOption[];
  /** The student to display initially (typically the first one or a search-param-selected one). */
  initialSelectedStudentId: string;
  /**
   * Map from studentId to a human-readable name (falls back to the
   * studentId if not provided).
   */
  studentNamesById?: Record<string, string>;
}

/**
 * Client-side dispatcher for the parent portal.
 *
 * The server component (`app/parent/page.tsx`) does all of the auth and
 * data fetching (Convex). It then renders this client component with the
 * already-fetched link list, projections, and student options. This
 * component holds the selected-student state on the client so clicking a
 * switcher button instantly re-renders the dashboard without a full page
 * reload — the privacy boundary stays on the server (no additional Convex
 * calls are made from the client).
 */
export function ParentPortalClient({
  activeLinks,
  projectionsByStudentId,
  checkpointsByStudentId,
  studentOptions,
  initialSelectedStudentId,
  studentNamesById,
}: ParentPortalClientProps) {
  const [selectedStudentId, setSelectedStudentId] = useState(initialSelectedStudentId);

  // Resolve the selected projection; if the requested id is missing or
  // unprojected, fall back to the first projected student.
  const projectedIds = studentOptions.map((s) => s.studentId);
  const safeSelectedId = projectedIds.includes(selectedStudentId)
    ? selectedStudentId
    : (projectedIds[0] ?? "");

  const [courseKey, setCourseKey] = useState("");
  const courses = projectionsByStudentId[safeSelectedId] ?? [];
  const selected = courses.find((course) => course.courseKey === courseKey) ?? courses[0];

  // Defensive: if no projections resolved at all, render the
  // no-activity empty state via the dispatcher.
  if (!selected) {
    return (
      <ParentEmptyStates
        links={activeLinks}
        hasProjectionNodes={false}
        studentName={safeSelectedId || undefined}
      />
    );
  }

  const checkpoints = checkpointsByStudentId?.[safeSelectedId];
  const checkpoint = checkpoints?.find((row) => row.courseKey === selected.courseKey);
  const displayName = studentNamesById?.[safeSelectedId] ?? safeSelectedId;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
      <StudentSwitcher
        students={studentOptions}
        selectedStudentId={safeSelectedId}
        onSelectStudent={(id) => {
          setSelectedStudentId(id);
          setCourseKey("");
        }}
      />
      {courses.length > 1 ? (
        <label className="flex flex-wrap items-center gap-3 font-semibold">
          Course
          <select
            className="min-h-11 rounded-md border bg-background px-3"
            value={selected.courseKey}
            onChange={(event) => setCourseKey(event.target.value)}
          >
            {courses.map(({ courseKey: key }) => (
              <option key={key} value={key}>
                {getCourse(key).title}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <h2 className="text-xl font-semibold">{getCourse(selected.courseKey).title}</h2>
      )}
      {checkpoints === null && <p role="status">Checkpoint results are unavailable.</p>}
      {checkpoint && (
        <section className="card-workbook p-5 space-y-3">
          <h2 className="text-xl font-semibold">Lesson checkpoints</h2>
          <p>
            {checkpoint.first} correct on the first try · {checkpoint.recovered} correct after
            review · {checkpoint.open} still in progress
          </p>
          <p className="text-sm text-muted-foreground">
            These counts show checkpoint results. Standard mastery requires separate evidence.
          </p>
        </section>
      )}
      <ParentDashboard
        payload={selected.projection}
        studentId={safeSelectedId}
        studentName={displayName}
      />
    </div>
  );
}
