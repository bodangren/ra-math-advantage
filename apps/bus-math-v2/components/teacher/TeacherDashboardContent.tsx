"use client";

import { TeacherStudentActions } from "./TeacherStudentActions";
import { TeacherLastActive } from "./TeacherLastActive";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  applyInterventionFilter,
  buildInterventionSummary,
  interventionStatusLabel,
  type InterventionFilter,
  type StudentDashboardRow,
} from "@/lib/teacher/intervention";
import { formatTeacherLastActive } from "@/lib/teacher/progress";
import { TeacherCsvExportButton } from "./TeacherCsvExportButton";
import { TeacherCreateStudentDialog } from "./TeacherCreateStudentDialog";
import { TeacherBulkImportDialog } from "./TeacherBulkImportDialog";

interface TeacherDashboardContentProps {
  teacher: { username: string; organizationName: string };
  students: StudentDashboardRow[];
  asOf?: number;
  deactivated?: Pick<StudentDashboardRow, "id" | "username" | "displayName">[];
}

const filters: InterventionFilter[] = ["all", "inactive", "no_activity", "recent", "completed"];
export const formatLastActive = formatTeacherLastActive;

export function TeacherDashboardContent({
  teacher,
  students,
  deactivated = [],
  asOf,
}: TeacherDashboardContentProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState(false);
  const [notice, setNotice] = useState("");

  const searchInput = useRef<HTMLInputElement>(null);
  async function restore(studentId: string, name: string, username: string) {
    if (restoring) return;
    setRestoreError(false);
    setRestoring(true);
    try {
      const response = await fetch("/api/users/update-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, deactivate: false }),
      });
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (result.studentId !== studentId || result.deactivated !== false) throw new Error();
      setSelected(null);
      setNotice("Restored access for " + name + ".");
      setFilter("all");
      setClassId("");
      setSearch(username);
      searchInput.current?.focus();
      router.refresh();
    } catch {
      setRestoreError(true);
    } finally {
      setRestoring(false);
    }
  }
  const [filter, setFilter] = useState<InterventionFilter>("all");
  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState("");
  const classes = new Map(
    students.flatMap((s) => (s.classes ?? []).map((c) => [c.id, c.name] as const)),
  );
  const query = search.trim().toLowerCase();
  const matches = students.filter(
    (s) =>
      (!classId || s.classes?.some((c) => c.id === classId)) &&
      (!query ||
        s.username.toLowerCase().includes(query) ||
        s.displayName?.toLowerCase().includes(query)),
  );
  const counts = buildInterventionSummary(matches, asOf);
  const visible = applyInterventionFilter(matches, filter, asOf);
  const pending = students.reduce((sum, s) => sum + (s.pendingWorkbooks ?? 0), 0);
  const accountActions = (
    <>
      <TeacherCreateStudentDialog organizationName={teacher.organizationName} />
      <TeacherBulkImportDialog organizationName={teacher.organizationName} />
    </>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <p className="text-sm text-muted-foreground">{teacher.organizationName}</p>
          <h1 className="text-2xl font-semibold tracking-tight">Teacher dashboard</h1>
        </div>
        {students.length > 0 && (
          <Button asChild className="min-h-11">
            <Link href="/teacher/workbooks" prefetch={false}>
              {pending} {pending === 1 ? "workbook" : "workbooks"} to review{" "}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        )}
      </header>
      {notice && <p role="status">{notice}</p>}
      {deactivated.length > 0 && (
        <details className="rounded-lg border bg-card">
          <summary className="cursor-pointer px-4 py-3 font-medium">
            Deactivated students ({deactivated.length})
          </summary>
          <ul className="divide-y">
            {deactivated.map((student) => {
              const name = student.displayName || student.username;
              return (
                <li
                  key={student.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <p className="min-w-0 [overflow-wrap:anywhere]">
                    {name}{" "}
                    {student.displayName && (
                      <span className="text-muted-foreground">@{student.username}</span>
                    )}
                  </p>
                  <Button
                    variant="outline"
                    className="min-h-11"
                    aria-label={"Reactivate " + name}
                    aria-expanded={selected === student.id}
                    disabled={restoring}
                    onClick={() => {
                      setSelected(student.id);
                      setRestoreError(false);
                      setNotice("");
                    }}
                  >
                    Reactivate
                  </Button>
                  {selected === student.id && (
                    <div className="w-full space-y-2 [overflow-wrap:anywhere]">
                      <p>Restore access for {name}? This student can sign in again.</p>
                      {restoreError && (
                        <p role="alert">
                          Could not restore access. Check the class roster and try again.
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          disabled={restoring}
                          onClick={() => setSelected(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          disabled={restoring}
                          onClick={() => void restore(student.id, name, student.username)}
                        >
                          {restoring ? "Restoring…" : "Restore access"}
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      )}
      {!students.length ? (
        <section className="space-y-4 rounded-lg border bg-card p-5">
          <p>{deactivated.length ? "You have no active students." : "You have no students yet."}</p>
          <div className="flex flex-wrap gap-3">{accountActions}</div>
        </section>
      ) : (
        <>
          <div className="grid grid-cols-2 items-start gap-3">
            <details className="min-w-0 rounded-lg border bg-card">
              <summary className="min-h-11 cursor-pointer px-3 py-2.5 font-medium">Reports</summary>
              <nav
                aria-label="Reports"
                className="grid px-3 pb-2 text-sm underline underline-offset-4 sm:grid-cols-2"
              >
                <Link className="py-3" href="/teacher/gradebook">
                  Gradebook
                </Link>
                <Link className="py-3" href="/teacher/skills">
                  Skills
                </Link>
                <Link className="py-3" href="/teacher/srs">
                  Review practice
                </Link>
              </nav>
            </details>
            <details className="min-w-0 rounded-lg border bg-card">
              <summary className="min-h-11 cursor-pointer px-3 py-2.5 font-medium">
                Accounts
              </summary>
              <div className="flex flex-wrap gap-2 p-2 [&>button]:h-auto [&>button]:min-h-11 [&>button]:max-w-full [&>button]:whitespace-normal">
                {accountActions}
                <TeacherCsvExportButton students={students} asOf={asOf} />
              </div>
            </details>
          </div>
          <section aria-label="Student filters" className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-medium">
                Find a student
                <Input
                  ref={searchInput}
                  type="search"
                  placeholder="Name or username"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-11"
                />
              </label>
              <label className="grid min-w-0 gap-1 text-sm font-medium">
                Class
                <select
                  className="min-h-11 w-full min-w-0 rounded-md border bg-background px-3"
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                >
                  <option value="">All classes</option>
                  {Array.from(classes, ([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Progress">
              {filters.map((value) => (
                <Button
                  key={value}
                  type="button"
                  aria-pressed={filter === value}
                  variant={filter === value ? "default" : "outline"}
                  className="min-h-11 px-3"
                  onClick={() => setFilter(value)}
                >
                  {value === "all" ? "All" : interventionStatusLabel(value)}{" "}
                  <span className="tabular-nums">
                    {value === "all" ? counts.total : counts[value]}
                  </span>
                </Button>
              ))}
            </div>
          </section>
          {visible.length === 0 ? (
            <div>
              <p role="status">No students match these filters.</p>
              <Button
                variant="outline"
                className="mt-3"
                onClick={() => {
                  setFilter("all");
                  setClassId("");
                  setSearch("");
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <ul aria-label="Students" className="divide-y rounded-lg border bg-card">
              {visible.map((s) => (
                <li
                  key={s.id}
                  className="grid items-center gap-2 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto]"
                >
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <Link
                      className="py-2 font-semibold underline underline-offset-4 focus-visible:outline-2"
                      prefetch={false}
                      href={"/teacher/students/" + s.id}
                    >
                      {s.displayName || s.username}
                    </Link>
                    {s.displayName && (
                      <p className="text-sm text-muted-foreground">@{s.username}</p>
                    )}
                  </div>
                  <div className="text-sm">
                    <p className="font-medium">{interventionStatusLabel(s.status)}</p>
                    {s.lastActive && (
                      <span className="text-muted-foreground">
                        <TeacherLastActive value={s.lastActive} />
                      </span>
                    )}
                  </div>
                  <div className="text-sm tabular-nums sm:text-right">
                    <p>
                      {s.completedPhases} of {s.totalPhases} phases
                    </p>
                    {!!s.pendingWorkbooks && (
                      <p className="font-medium">
                        {s.pendingWorkbooks} pending{" "}
                        {s.pendingWorkbooks === 1 ? "workbook" : "workbooks"}
                      </p>
                    )}
                  </div>
                  <TeacherStudentActions
                    studentId={s.id}
                    username={s.username}
                    displayName={s.displayName ?? ""}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
