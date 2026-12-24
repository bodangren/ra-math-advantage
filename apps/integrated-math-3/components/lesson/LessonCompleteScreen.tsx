"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface NextLesson {
  unitNumber: number;
  lessonNumber: number;
  title: string;
  slug: string;
}

interface LessonCompleteScreenProps {
  lessonTitle: string;
  lessonNumber: number;
  phasesCompleted: number;
  totalPhases: number;
  nextLesson: NextLesson | null;
  className?: string;
}

/**
 * Renders a lesson completion screen with checkmark, progress summary, and links to leave the lesson.
 *
 * @param {LessonCompleteScreenProps} props - Lesson complete screen configuration.
 * @returns {JSX.Element} A lesson completion screen.
 */
export function LessonCompleteScreen({
  lessonTitle,
  lessonNumber,
  phasesCompleted,
  totalPhases,
  nextLesson,
  className,
}: LessonCompleteScreenProps) {
  const isFullyComplete = phasesCompleted === totalPhases;
  // The student opens this screen from the end of a long page. Focus scrolls it into view.
  const screenRef = useRef<HTMLDivElement>(null);
  useEffect(() => screenRef.current?.focus(), []);

  return (
    <div
      ref={screenRef}
      tabIndex={-1}
      className={cn(
        "flex flex-col items-center justify-center space-y-6 py-12 text-center focus:outline-none",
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
        {isFullyComplete && <p className="text-green-600 font-medium">All phases complete!</p>}
      </div>

      <div className="mt-4 flex max-w-full flex-col items-center gap-3">
        {nextLesson && (
          <Button asChild className="h-auto min-h-11 whitespace-normal">
            <Link
              href={`/student/lesson/${nextLesson.slug}`}
              data-testid="lesson-complete-continue-btn"
            >
              Next lesson: {nextLesson.unitNumber}.{nextLesson.lessonNumber} {nextLesson.title}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
        )}
        <Button asChild variant={nextLesson ? "outline" : "default"} className="min-h-11">
          <Link href="/student/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
