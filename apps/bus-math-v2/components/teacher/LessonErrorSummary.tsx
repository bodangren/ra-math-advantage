"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Loader2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getMisconceptionTag } from "@/lib/practice/misconception-taxonomy";

// ---------------------------------------------------------------------------
// Lesson class results
// ---------------------------------------------------------------------------

interface MisconceptionSummary {
  tag: string;
  count: number;
  affectedStudents: string[];
}

interface PartOutcomeSummary {
  partId: string;
  activityTitle: string;
  questionNumber: number;
  missedStudents: { id: string; name: string }[];
  totalAttempts: number;
  correctCount: number;
  incorrectCount: number;
  accuracyRate: number;
}

interface DeterministicErrorSummary {
  type: "deterministic";
  lessonId: string;
  pendingCount: number;
  partSummaries: PartOutcomeSummary[];
  topMisconceptions: MisconceptionSummary[];
  studentCount: number;
  averageAccuracy: number | null;
}

interface LessonErrorSummaryProps {
  lessonId: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Formats an accuracy rate as a percentage string with no decimal places.
 *
 * @param rate - Accuracy rate as a decimal (0 to 1).
 * @returns A formatted percentage string (e.g. "85%").
 */
function formatAccuracy(rate: number): string {
  return `${(rate * 100).toFixed(0)}%`;
}

/**
 * Returns a Tailwind text color class based on an accuracy rate threshold.
 *
 * @param rate - Accuracy rate as a decimal (0 to 1).
 * @returns A Tailwind text color class string.
 */
function accuracyColor(rate: number): string {
  if (rate >= 0.8) return "text-green-700";
  if (rate >= 0.6) return "text-amber-600";
  return "text-red-600";
}

/**
 * Returns a Tailwind progress bar color class based on an accuracy rate threshold.
 *
 * @param rate - Accuracy rate as a decimal (0 to 1).
 * @returns A Tailwind class for the progress bar fill color.
 */
function progressColor(rate: number): string {
  if (rate >= 0.8) return "[&>div]:bg-green-500";
  if (rate >= 0.6) return "[&>div]:bg-amber-500";
  return "[&>div]:bg-red-500";
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function mistakeLabel(tag: string) {
  const known = getMisconceptionTag(tag);
  if (known?.label) return known.label;
  const words = tag
    .replace(/[_:.\-]+/g, " ")
    .replace(/([a-z])([0-9])/gi, "$1 $2")
    .replace(/\bddb\b/gi, "double-declining balance")
    .trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "Other error";
}

/**
 * Renders a single misconception row with a name and student count.
 *
 * @param props - Component props.
 * @param props.misconception - The misconception summary to display.
 * @returns A styled misconception row element.
 */
function MisconceptionRow({ misconception }: { misconception: MisconceptionSummary }) {
  const tagDef = getMisconceptionTag(misconception.tag);
  const label = mistakeLabel(misconception.tag);

  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-foreground">{label}</span>
          {tagDef?.category && (
            <Badge variant="secondary" className="text-[10px] uppercase">
              {tagDef.category}
            </Badge>
          )}
        </div>
        {tagDef?.description ? (
          <p className="mt-0.5 text-xs text-muted-foreground">{tagDef.description}</p>
        ) : null}
      </div>
      <div className="shrink-0 text-right">
        <div className="text-sm font-semibold text-foreground">{misconception.count}</div>
        <div className="text-[10px] text-muted-foreground">
          {misconception.affectedStudents.length} student
          {misconception.affectedStudents.length === 1 ? "" : "s"}
        </div>
      </div>
    </div>
  );
}

/**
 * Renders a single part accuracy row with a progress bar and correct/total counts.
 *
 * @param props - Component props.
 * @param props.part - The part outcome summary to display.
 * @returns A styled part accuracy element.
 */
function PartAccuracyRow({ part }: { part: PartOutcomeSummary }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 text-sm text-foreground [overflow-wrap:anywhere]">
          {part.activityTitle} · Question {part.questionNumber}
        </span>
        <span className={`text-sm font-medium tabular-nums ${accuracyColor(part.accuracyRate)}`}>
          {formatAccuracy(part.accuracyRate)}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Progress
          value={part.accuracyRate * 100}
          className={`h-1.5 flex-1 ${progressColor(part.accuracyRate)}`}
        />
        <span className="w-20 text-right text-[11px] text-muted-foreground">
          {part.correctCount}/{part.totalAttempts} correct
        </span>
      </div>
      {part.missedStudents.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 text-sm">
          <span>Incorrect answers</span>
          {part.missedStudents.map((student) => (
            <Link
              key={student.id}
              className="inline-flex min-h-11 items-center underline underline-offset-4 [overflow-wrap:anywhere]"
              href={"/teacher/students/" + encodeURIComponent(student.id)}
            >
              {student.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// LessonErrorSummary
// ---------------------------------------------------------------------------

/**
 * Class-wide error summary for a lesson, showing misconception overview
 * and per-part accuracy rates. Fetches from /api/teacher/error-summary.
 * Displays gracefully when no practice submissions exist yet.
 */
export function LessonErrorSummary({ lessonId }: LessonErrorSummaryProps) {
  const [summary, setSummary] = useState<DeterministicErrorSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (!cancelled) {
        setIsLoading(true);
        setError(null);
        setSummary(null);
      }
    });

    fetch(`/api/teacher/error-summary?lessonId=${encodeURIComponent(lessonId)}`, {
      cache: "no-store",
    })
      .then((res) => {
        if (res.status === 404) {
          return null;
        }
        if (!res.ok) {
          return res.json().then((body) => {
            throw new Error(body?.error ?? `HTTP ${res.status}`);
          });
        }
        return res.json();
      })
      .then((data: DeterministicErrorSummary | null) => {
        if (!cancelled) {
          setSummary(data);
          setIsLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setError(err.message);
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  if (isLoading) {
    return (
      <Card className="border-border/80">
        <CardContent className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          <span className="text-sm">Loading error summary…</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-border/80">
        <CardContent className="py-6 text-sm text-destructive">{error}</CardContent>
      </Card>
    );
  }

  if (!summary) {
    return (
      <Card className="border-border/80 border-dashed">
        <CardContent className="py-8 text-center">
          <p className="text-sm text-muted-foreground">
            No practice submissions recorded for this lesson yet.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Error analysis will appear once students submit practice work.
          </p>
        </CardContent>
      </Card>
    );
  }

  const hasPartSummaries = summary.partSummaries.length > 0;
  const hasMisconceptions = summary.topMisconceptions.length > 0;

  return (
    <div className="space-y-4">
      {/* Overview stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="border-border/80">
          <CardContent className="px-4 py-3">
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Students
            </div>
            <div className="mt-1 flex items-center gap-2">
              <Users className="size-4 text-muted-foreground" />
              <span className="text-lg font-semibold text-foreground">{summary.studentCount}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="px-4 py-3">
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Class Accuracy
            </div>
            {summary.averageAccuracy === null ? (
              <p className="mt-1 text-sm">No marked questions</p>
            ) : (
              <div
                className={`mt-1 text-lg font-semibold ${accuracyColor(summary.averageAccuracy)}`}
              >
                {formatAccuracy(summary.averageAccuracy)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="px-4 py-3">
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Top Misconception
            </div>
            <div className="mt-1 text-sm font-medium text-foreground">
              {hasMisconceptions ? mistakeLabel(summary.topMisconceptions[0].tag) : "None detected"}
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="text-sm text-muted-foreground">
        Accuracy uses marked questions from each student’s latest submission for each activity.
      </p>
      {summary.pendingCount > 0 && (
        <p className="font-medium">
          {summary.pendingCount === 1
            ? "1 submission awaits review."
            : summary.pendingCount + " submissions await review."}
        </p>
      )}

      {/* Misconception overview */}
      {hasMisconceptions ? (
        <Card className="border-border/80">
          <CardHeader className="px-4 py-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="size-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Misconception Overview</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 px-4 pb-4">
            {summary.topMisconceptions.map((misconception) => (
              <MisconceptionRow key={misconception.tag} misconception={misconception} />
            ))}
          </CardContent>
        </Card>
      ) : null}

      {/* Per-part accuracy */}
      {hasPartSummaries ? (
        <Card className="border-border/80">
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-sm font-semibold">Per-Part Accuracy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-4 pb-4">
            {summary.partSummaries.map((part) => (
              <PartAccuracyRow key={part.partId} part={part} />
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
