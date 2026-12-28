"use client";

import type { CheckpointSummary } from "@/convex/integrated";
import { getCourse } from "@/lib/courses/registry";
import { useState } from "react";
import { ObjectiveStates, type ObjectiveRow } from "@/components/courses/ObjectiveStates";
import { StudentSwitcher, type StudentOption } from "./StudentSwitcher";
import { ParentEmptyStates, type ParentEmptyStateLink } from "./ParentEmptyStates";

export interface ParentPortalClientProps {
  /** All active links for this parent (status === 'active'). */
  activeLinks: ParentEmptyStateLink[];
  checkpointsByStudentId?: Record<string, CheckpointSummary[] | null>;
  /** Active and completed courses for each student. */
  courseKeysByStudentId: Record<string, string[]>;
  /** The objective states for the key "student ID, space, course key". */
  objectives?: Record<string, ObjectiveRow[] | null>;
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
 * already-fetched link list, course keys, and student options. This
 * component holds the selected-student state on the client so clicking a
 * switcher button instantly re-renders the page without a full page
 * reload — the privacy boundary stays on the server (no additional Convex
 * calls are made from the client).
 */
export function ParentPortalClient({
  activeLinks,
  courseKeysByStudentId,
  checkpointsByStudentId,
  objectives,
  studentOptions,
  initialSelectedStudentId,
  studentNamesById,
}: ParentPortalClientProps) {
  const [selectedStudentId, setSelectedStudentId] = useState(initialSelectedStudentId);

  // If the requested id is missing, fall back to the first student.
  const studentIds = studentOptions.map((s) => s.studentId);
  const safeSelectedId = studentIds.includes(selectedStudentId)
    ? selectedStudentId
    : (studentIds[0] ?? "");

  const [courseKey, setCourseKey] = useState("");
  const courses = courseKeysByStudentId[safeSelectedId] ?? [];
  const selected = courses.find((key) => key === courseKey) ?? courses[0];

  if (!selected) {
    return <ParentEmptyStates links={activeLinks} hasCourses={false} />;
  }

  const checkpoints = checkpointsByStudentId?.[safeSelectedId];
  const checkpoint = checkpoints?.find((row) => row.courseKey === selected);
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
      <h1 className="text-3xl font-display font-bold text-foreground">{displayName}</h1>
      {courses.length > 1 ? (
        <label className="flex flex-wrap items-center gap-3 font-semibold">
          Course
          <select
            className="min-h-11 rounded-md border bg-background px-3"
            value={selected}
            onChange={(event) => setCourseKey(event.target.value)}
          >
            {courses.map((key) => (
              <option key={key} value={key}>
                {getCourse(key).title}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <h2 className="text-xl font-semibold">{getCourse(selected).title}</h2>
      )}
      <section className="card-workbook p-5 space-y-3">
        <h2 className="text-xl font-semibold">Objectives</h2>
        <ObjectiveStates rows={objectives?.[`${safeSelectedId} ${selected}`] ?? null} />
      </section>
      {checkpoints === null && <p role="status">Checkpoint results are unavailable.</p>}
      {checkpoint && (
        <section className="card-workbook p-5 space-y-3">
          <h2 className="text-xl font-semibold">Lesson checkpoints</h2>
          <p>
            {checkpoint.first} correct on the first try · {checkpoint.recovered} correct after
            review · {checkpoint.open} still in progress
          </p>
        </section>
      )}
    </div>
  );
}
