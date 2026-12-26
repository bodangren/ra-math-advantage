"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { DAILY_PRACTICE_TOPICS } from "@/lib/srs/contract";
import Link from "next/link";
import { ClassHealthCard, type ClassHealthSummary } from "./ClassHealthCard";
import { WeakFamiliesPanel, type FamilyPerformance } from "./WeakFamiliesPanel";
import { StrugglingStudentsPanel, type StudentStruggleMetrics } from "./StrugglingStudentsPanel";
import { ResetCardModal } from "./ResetCardModal";
import { BumpPriorityModal } from "./BumpPriorityModal";

interface TeacherClass {
  id: string;
  name: string;
  description: string | null;
  academicYear: string | null;
}

interface TeacherSRSDashboardClientProps {
  organizationName: string;
  classes: TeacherClass[];
  initialClassId?: string;
}

interface ClassReport {
  health: ClassHealthSummary;
  families: FamilyPerformance[];
  students: StudentStruggleMetrics[];
}

export function TeacherSRSDashboardClient({
  organizationName,
  classes,
  initialClassId,
}: TeacherSRSDashboardClientProps) {
  const [selected, setSelected] = useState(initialClassId);
  const classId = classes.find((c) => c.id === selected)?.id ?? classes[0]?.id;
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 space-y-2 break-words">
          <Link
            href="/teacher"
            className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
          >
            Back to dashboard
          </Link>
          <p className="text-sm text-muted-foreground">{organizationName}</p>
          <h1 className="text-3xl font-semibold tracking-tight">Review practice</h1>
        </div>
        {classId && (
          <label className="w-full min-w-0 text-sm font-medium sm:w-72">
            Class
            <select
              value={classId}
              onChange={(e) => setSelected(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-md border border-input bg-background px-3"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                  {cls.academicYear ? " (" + cls.academicYear + ")" : ""}
                </option>
              ))}
            </select>
          </label>
        )}
      </header>
      {classId ? (
        <ClassPractice key={classId} classId={classId} />
      ) : (
        <p>
          <Link href="/teacher" className="text-primary underline underline-offset-4">
            Add students on the dashboard
          </Link>{" "}
          to see practice results.
        </p>
      )}
    </main>
  );
}

function ClassPractice({ classId }: { classId: string }) {
  const [report, setReport] = useState<ClassReport>();
  const [loadFailed, setLoadFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [topic, setTopic] = useState<string>(DAILY_PRACTICE_TOPICS[0].problemFamilyId);
  const [bump, setBump] = useState<string>();
  const [student, setStudent] = useState<{ id: string; name: string }>();
  const [assigning, setAssigning] = useState(false);
  const [assignFailed, setAssignFailed] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const response = await fetch("/api/teacher/srs?classId=" + encodeURIComponent(classId), {
          cache: "no-store",
          signal,
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (
          data?.health?.classId !== classId ||
          !Array.isArray(data.families) ||
          !Array.isArray(data.students)
        )
          throw new Error();
        if (!signal.aborted) setReport(data);
      } catch {
        if (!signal.aborted) {
          setReport(undefined);
          setLoadFailed(true);
        }
      }
    }
    void load();
    return () => controller.abort();
  }, [classId, revision]);

  async function save(action: "assign" | "bump" | "reset", problemFamilyId: string) {
    const current = DAILY_PRACTICE_TOPICS.find((t) => t.problemFamilyId === problemFamilyId);
    if (!current || (action === "reset" && !student)) throw new Error("Select a topic.");
    setNotice("");
    setAssignFailed(false);
    const response = await fetch("/api/teacher/srs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        action === "reset"
          ? { action, studentId: student?.id, problemFamilyId }
          : { action, classId, problemFamilyId },
      ),
    });
    const result = response.ok ? await response.json() : null;
    if (result?.success !== true) throw new Error("Could not confirm the change.");
    if (action === "reset") {
      setNotice("Restarted " + current.displayName + " for " + student?.name + ".");
    } else {
      const count = result.affectedCount;
      if (!Number.isSafeInteger(count) || count < 0)
        throw new Error("Could not confirm the student count.");
      setNotice(
        (action === "assign" ? "Assigned to " : "Due now for ") +
          count +
          (count === 1 ? " student." : " students."),
      );
    }
    setRevision((n) => n + 1);
  }

  return (
    <>
      {notice && (
        <p role="status" className="break-words font-medium">
          {notice}
        </p>
      )}
      {loadFailed ? (
        <div className="space-y-3">
          <p role="alert">Could not load practice results for this class.</p>
          <Button
            type="button"
            onClick={() => {
              setLoadFailed(false);
              setRevision((n) => n + 1);
            }}
          >
            Try again
          </Button>
        </div>
      ) : !report ? (
        <p role="status">Loading practice results…</p>
      ) : (
        <>
          <form
            className="space-y-2 rounded-xl border bg-card p-4"
            onSubmit={async (event) => {
              event.preventDefault();
              if (assigning) return;
              setAssigning(true);
              try {
                await save("assign", topic);
              } catch {
                setAssignFailed(true);
              } finally {
                setAssigning(false);
              }
            }}
          >
            <div className="flex flex-wrap items-end gap-3">
              <label className="w-full min-w-0 text-sm font-medium sm:w-72">
                Practice topic
                <select
                  value={topic}
                  onChange={(e) => {
                    setTopic(e.target.value);
                    setNotice("");
                    setAssignFailed(false);
                  }}
                  disabled={assigning}
                  className="mt-1 min-h-11 w-full rounded-md border border-input bg-background px-3"
                >
                  {DAILY_PRACTICE_TOPICS.map((t) => (
                    <option key={t.problemFamilyId} value={t.problemFamilyId}>
                      {t.displayName}
                    </option>
                  ))}
                </select>
              </label>
              <Button type="submit" disabled={assigning} className="min-h-11">
                {assigning ? "Assigning…" : "Assign practice"}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              This adds the topic to Daily Practice for students who do not have it yet. Existing
              schedules stay unchanged.
            </p>
            {assignFailed && (
              <p role="alert">
                Could not confirm the assignment. Check the class results before trying again.
              </p>
            )}
          </form>
          <ClassHealthCard health={report.health} />
          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <WeakFamiliesPanel
              families={report.families}
              onBumpPriority={assigning ? undefined : setBump}
            />
            <StrugglingStudentsPanel
              students={report.students}
              onResetCard={assigning ? undefined : (id, name) => setStudent({ id, name })}
            />
          </div>
          <ResetCardModal
            isOpen={!!student}
            onClose={() => setStudent(undefined)}
            studentId={student?.id ?? ""}
            studentName={student?.name ?? ""}
            families={DAILY_PRACTICE_TOPICS}
            onReset={(id) => save("reset", id)}
          />
          <BumpPriorityModal
            isOpen={!!bump}
            onClose={() => setBump(undefined)}
            families={DAILY_PRACTICE_TOPICS.filter((t) =>
              report.families.some((f) => f.problemFamilyId === t.problemFamilyId),
            )}
            initialFamilyId={bump}
            onBump={(id) => save("bump", id)}
          />
        </>
      )}
    </>
  );
}
