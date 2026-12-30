"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import {
  buildTeacherLessonMonitoringViewModel,
  type TeacherLessonMonitoringViewModel,
} from "@/lib/teacher/lesson-monitoring";
import { TeacherLessonPlan } from "@/components/teacher/TeacherLessonPlan";
import { LessonErrorSummary } from "@/components/teacher/LessonErrorSummary";
import { formatCurriculumSegmentLabel } from "@/lib/curriculum/segment-labels";

type TeacherLessonPlanPageContentProps = TeacherLessonMonitoringViewModel & {
  unitNumber: number;
  capstoneReview?: React.ReactNode;
};

/**
 * Renders the lesson plan page content with breadcrumb navigation, lesson plan,
 * and error summary. Handles lesson switching and phase navigation.
 *
 * @param props - Component props including lesson data, phases, and navigation state.
 * @returns The full lesson plan page layout.
 */
export function TeacherLessonPlanPageContent({
  lesson,
  phases,
  lessonNumber,
  availableLessons,
  lessonHrefByNumber,
  previousLessonHref,
  nextLessonHref,
  empty,
  unitNumber,
  capstoneReview,
}: TeacherLessonPlanPageContentProps) {
  const router = useRouter();

  /**
   * Navigates to the given href if it is non-null.
   *
   * @param href - The target URL, or null to skip navigation.
   */
  function navigateToHref(href: string | null) {
    if (!href) {
      return;
    }

    router.push(href);
  }

  /**
   * Navigates to a different lesson by its number.
   *
   * @param nextLessonNumber - The lesson number to navigate to.
   */
  function handleLessonChange(nextLessonNumber: number) {
    const href = lessonHrefByNumber[nextLessonNumber];
    if (href) {
      router.push(href);
    }
  }

  return (
    <div className="teacher-lesson-plan min-h-screen bg-muted/10 py-10">
      <div className="container mx-auto max-w-6xl px-4 space-y-6">
        <header className="space-y-6 print:hidden">
          <nav
            className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
            aria-label="Breadcrumb"
          >
            <Link href="/teacher" className="hover:text-foreground">
              Teacher dashboard
            </Link>
            <ChevronLeft className="size-3 rotate-180" aria-hidden="true" />
            <Link href="/teacher/gradebook" className="hover:text-foreground">
              Course Gradebook
            </Link>
            <ChevronLeft className="size-3 rotate-180" aria-hidden="true" />
            <Link href={`/teacher/units/${unitNumber}`} className="hover:text-foreground">
              {formatCurriculumSegmentLabel(unitNumber)} Gradebook
            </Link>
            <ChevronLeft className="size-3 rotate-180" aria-hidden="true" />
            <span className="text-foreground font-medium">Lesson {lessonNumber}</span>
          </nav>
          {capstoneReview}
        </header>

        <TeacherLessonPlan
          lesson={lesson}
          phases={phases}
          lessonNumber={lessonNumber}
          availableLessons={availableLessons}
          onLessonChange={handleLessonChange}
          onNavigate={(direction) =>
            navigateToHref(direction === "prev" ? previousLessonHref : nextLessonHref)
          }
        />

        {!empty && (
          <div className="print:hidden">
            <LessonErrorSummary lessonId={lesson.id} />
          </div>
        )}
      </div>
    </div>
  );
}

export const __private__ = {
  buildTeacherLessonMonitoringViewModel,
};
