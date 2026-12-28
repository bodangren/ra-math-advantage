"use client";

import { CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { buttonVariants } from "@/components/ui/button";
import { studentDashboardPath, studentLessonPath } from "@/lib/student/navigation";
import { cn } from "@/lib/utils";

export type NextLesson = { slug: string; title: string; number: string };

interface LessonCompleteScreenProps {
  courseKey?: string;
  lessonTitle: string;
  lessonNumber: number;
  phasesCompleted: number;
  totalPhases: number;
  phasesSkipped?: number;
  nextLesson?: NextLesson | null;
  className?: string;
}

/**
 * Renders a lesson completion screen with checkmark, progress summary, and links to continue studying.
 *
 * @param {LessonCompleteScreenProps} props - Lesson complete screen configuration.
 * @returns {JSX.Element} A lesson completion screen.
 */
export function LessonCompleteScreen({
  courseKey,
  lessonTitle,
  lessonNumber,
  phasesCompleted,
  totalPhases,
  phasesSkipped = 0,
  nextLesson,
  className,
}: LessonCompleteScreenProps) {
  const isFullyComplete = phasesCompleted === totalPhases;
  const screenRef = useRef<HTMLDivElement>(null);
  useEffect(() => screenRef.current?.focus(), []);

  return (
    <div
      ref={screenRef}
      tabIndex={-1}
      className={cn(
        "flex flex-col items-center justify-center space-y-6 py-12 text-center",
        className,
      )}
      data-testid="lesson-complete-screen"
    >
      <CheckCircle2 className="h-16 w-16 text-green-500" />

      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Lesson {lessonNumber} Complete!</h2>
        <p className="text-lg font-medium text-foreground">{lessonTitle}</p>
      </div>

      <div className="space-y-1 text-muted-foreground">
        <p>
          {phasesCompleted} / {totalPhases} phases completed
        </p>
        {phasesSkipped > 0 && (
          <p>
            {phasesSkipped} optional {phasesSkipped === 1 ? "phase" : "phases"} skipped
          </p>
        )}
        {isFullyComplete && <p className="text-green-600 font-medium">All phases complete!</p>}
      </div>

      <div className="flex max-w-full flex-wrap items-center justify-center gap-3">
        {nextLesson && (
          <Link
            href={studentLessonPath(nextLesson.slug)}
            className={cn(buttonVariants(), "min-h-11 h-auto whitespace-normal break-words")}
            data-testid="lesson-complete-continue-btn"
          >
            Next lesson: {nextLesson.number} {nextLesson.title}
            <ArrowRight aria-hidden="true" />
          </Link>
        )}
        <Link
          href={studentDashboardPath(courseKey)}
          className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
