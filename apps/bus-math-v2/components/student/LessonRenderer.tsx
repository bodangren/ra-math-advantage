"use client";

import Link from "next/link";
import { useEffect, useRef, useReducer } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { LessonStepper, type StepperPhase } from "@/components/lesson/LessonStepper";
import { PhaseRenderer } from "@/components/lesson/PhaseRenderer";
import { PhaseGuidanceCard } from "@/components/student/PhaseGuidanceCard";
import { usePhaseProgress } from "@/hooks/usePhaseProgress";
import { usePhaseCompletion } from "@/hooks/usePhaseCompletion";
import { Button } from "@/components/ui/button";
import type { LessonLinks } from "@/lib/student/lesson-runtime";
import type { DashboardLessonActionLink } from "@/lib/student/dashboard-presentation";
import { formatCurriculumSegmentLabel } from "@/lib/curriculum/segment-labels";
import {
  getLessonPhaseGuidance,
  isSkippablePhaseType,
  type PhaseGuidance,
} from "@/lib/curriculum/phase-guidance";
import {
  studentDashboardPath,
  studentLessonPath,
  studentLessonPhasePath,
  studentUnitAnchor,
  teacherDashboardPath,
} from "@/lib/student/navigation";

import { LessonChatbot } from "@/components/student/LessonChatbot";
import { useAuth } from "@/components/auth/AuthProvider";
import type { ContentBlock, LessonMetadata, PhaseMetadata } from "@/types/curriculum";

export interface Phase {
  id: string;
  phaseNumber: number;
  title: string;
  contentBlocks?: ContentBlock[];
  estimatedMinutes: number | null;
  metadata?: PhaseMetadata;
}

interface Lesson {
  id: string;
  unitNumber: number;
  title: string;
  slug: string;
  description: string | null;
  learningObjectives: string[] | null;
  orderIndex: number;
  metadata: LessonMetadata | null;
}

interface LessonRendererProps {
  lesson: Lesson;
  capstoneReview?: React.ReactNode;
  phases: Phase[];
  currentPhaseNumber: number;
  lessonSlug: string;
  preview?: boolean;
  isLessonComplete?: boolean;
  lessonLinks?: LessonLinks;
  recommendedLesson?: DashboardLessonActionLink | null;
}

/**
 * Builds a fallback phase guidance object when no curriculum-defined guidance exists.
 *
 * @param phase - The current phase.
 * @param lesson - The parent lesson.
 * @returns A PhaseGuidance with generic goal and success criteria.
 */
function buildFallbackPhaseGuidance(phase: Phase, lesson: Lesson): PhaseGuidance {
  return {
    lessonType: "accounting",
    phaseNumber: phase.phaseNumber,
    phaseLabel: phase.title,
    goal: `Work through ${phase.title.toLowerCase()} in a way that advances the lesson objective.`,
    successCriteria: lesson.learningObjectives?.length
      ? [`Connect your work in this phase to at least one lesson objective.`]
      : ["Complete the current phase and be ready to explain your thinking."],
  };
}

/**
 * Renders a single phase of a lesson with navigation
 * Integrates LessonStepper and enforces phase locking on the client side
 */
export function LessonRenderer({
  lesson,
  capstoneReview,
  phases,
  currentPhaseNumber,
  lessonSlug,
  preview = false,
  isLessonComplete = false,
  recommendedLesson = null,
  lessonLinks = null,
}: LessonRendererProps) {
  const router = useRouter();
  const { profile, loading: authLoading } = useAuth();
  const isStudent = !preview && !authLoading && profile?.role === "student";
  const {
    data: progressData,
    isLoading,
    isError,
    refetch,
  } = usePhaseProgress(isStudent ? lesson.slug : undefined);
  const attemptedPhase = useRef<string | null>(null);

  // Find the current phase
  const currentPhase = phases.find((p) => p.phaseNumber === currentPhaseNumber);

  // Determine if it's a "Read" phase (no required activity).
  // Computed before hooks so values are stable regardless of early-return path.
  const requiredIds =
    currentPhase?.contentBlocks?.flatMap((block) =>
      block.type === "activity" && block.required ? [block.activityId] : [],
    ) ?? [];
  const isReadPhase = requiredIds.length === 0;
  const multiple = requiredIds.length > 1;
  // LessonRendererClient mounts a new instance for each lesson and phase.
  const [saved, recordSave] = useReducer(
    (ids: string[], id: string) => (ids.includes(id) ? ids : [...ids, id]),
    [],
  );
  const count = requiredIds.filter((id) => saved.includes(id)).length;
  const ready = isReadPhase || (multiple && count === requiredIds.length);
  const isSkippable = isSkippablePhaseType(currentPhase?.metadata?.phaseType);

  // Get current phase completion status (safe with optional chaining when phase is absent)
  const currentPhaseProgress = progressData?.phases.find((p) => p.phaseId === currentPhase?.id);
  const isCurrentPhaseCompleted = currentPhaseProgress?.status === "completed";
  const phaseGuidance = currentPhase
    ? (getLessonPhaseGuidance(lesson.orderIndex, currentPhase.phaseNumber) ??
      buildFallbackPhaseGuidance(currentPhase, lesson))
    : null;

  // Hooks must be called unconditionally — placed before any early return.
  const {
    completePhase: autoMarkComplete,
    isCompleting: isAutoCompleting,
    error: progressError,
  } = usePhaseCompletion({
    lessonId: lesson.slug,
    phaseNumber: currentPhaseNumber,
    phaseType: isReadPhase ? "read" : "do",
    disabled: !isStudent || isLoading || isError,
    // The automatic update below reuses the queued request for this phase.
    replayQueue: (isReadPhase || multiple) && !isCurrentPhaseCompleted ? "others" : true,
    onSuccess: () => {
      // Refetch progress to update stepper and navigation
      refetch();
    },
  });

  useEffect(() => {
    if (
      !isStudent ||
      !currentPhase ||
      !ready ||
      !currentPhaseProgress ||
      currentPhaseProgress.status === "locked" ||
      isCurrentPhaseCompleted ||
      isLoading ||
      isError ||
      attemptedPhase.current === currentPhase.id
    )
      return;
    attemptedPhase.current = currentPhase.id;
    void autoMarkComplete();
  }, [
    isStudent,
    currentPhase,
    ready,
    currentPhaseProgress,
    isCurrentPhaseCompleted,
    isLoading,
    isError,
    autoMarkComplete,
  ]);

  // Early return after all hooks have been called
  if (!currentPhase) {
    return (
      <div className="container mx-auto px-3 py-5 sm:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center text-muted-foreground py-12 border rounded-lg">
            Phase not found.
          </div>
        </div>
      </div>
    );
  }

  // Transform phases data for LessonStepper and navigation logic
  const stepperPhases: StepperPhase[] = phases.map((phase) => {
    const phaseProgress = progressData?.phases.find((p) => p.phaseId === phase.id);
    return {
      phaseNumber: phase.phaseNumber,
      phaseId: phase.id,
      title: phase.title,
      status: preview ? "available" : phaseProgress?.status || "locked",
    };
  });

  // Handle phase navigation
  /**
   * Navigates to a specific phase by number.
   *
   * @param phaseNumber - The phase number to navigate to.
   */
  const handlePhaseClick = (phaseNumber: number) => {
    router.push(`/student/lesson/${lessonSlug}?phase=${phaseNumber}`);
  };

  // Determine if previous/next navigation is available
  const canGoPrevious = currentPhaseNumber > 1;
  const canGoNext = currentPhaseNumber < phases.length;
  const savedAllPhases = stepperPhases.every((phase) => phase.status === "completed");
  const showLessonCompletePanel = !preview && !canGoNext && (isLessonComplete || savedAllPhases);
  const unfinished = stepperPhases.find(
    (phase) => phase.status !== "completed" && phase.status !== "locked",
  );
  const showActivityHint =
    isStudent && !isLoading && !isError && !isReadPhase && !isCurrentPhaseCompleted && !isSkippable;
  const nextLesson = lessonLinks?.next;
  const previousLesson = lessonLinks?.previous;

  const nextPhaseStatus = stepperPhases.find(
    (p) => p.phaseNumber === currentPhaseNumber + 1,
  )?.status;
  const isNextPhaseUnlocked =
    preview ||
    isCurrentPhaseCompleted ||
    isSkippable ||
    nextPhaseStatus === "available" ||
    nextPhaseStatus === "current" ||
    nextPhaseStatus === "completed";

  /**
   * Navigates to the previous phase if available.
   */
  const handlePrevious = () => {
    if (canGoPrevious) {
      router.push(`/student/lesson/${lessonSlug}?phase=${currentPhaseNumber - 1}`);
    }
  };

  /**
   * Navigates to the next phase if unlocked.
   */
  const handleNext = () => {
    if (canGoNext && isNextPhaseUnlocked) {
      router.push(`/student/lesson/${lessonSlug}?phase=${currentPhaseNumber + 1}`);
    }
  };

  return (
    <div className="container mx-auto px-3 py-5 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb Navigation */}
        <nav
          className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-4"
          aria-label="Breadcrumb"
        >
          <Link
            href={preview ? teacherDashboardPath() : studentDashboardPath()}
            className="hover:text-foreground"
          >
            Dashboard
          </Link>
          <ArrowRight className="size-3" aria-hidden="true" />
          {preview ? (
            <span>{formatCurriculumSegmentLabel(lesson.unitNumber)}</span>
          ) : (
            <Link
              className="underline underline-offset-4"
              href={studentUnitAnchor(lesson.unitNumber)}
            >
              {formatCurriculumSegmentLabel(lesson.unitNumber)}
            </Link>
          )}
          {lessonLinks && lessonLinks.total > 1 && (
            <>
              <ArrowRight className="size-3" aria-hidden="true" />
              <span aria-current="page">
                Lesson {lessonLinks.position} of {lessonLinks.total}
              </span>
            </>
          )}
        </nav>

        {/* Lesson Header */}
        <div className="mb-8">
          {preview && <p className="font-semibold text-primary">Teacher preview</p>}
          <h1 className="text-2xl sm:text-4xl font-bold mb-4">{lesson.title}</h1>
          {lesson.description && (
            <p className="text-lg text-muted-foreground mb-4">{lesson.description}</p>
          )}
          {lesson.learningObjectives && lesson.learningObjectives.length > 0 && (
            <div className="border rounded-lg p-4 bg-muted/50">
              <h2 className="font-semibold mb-2">Learning Objectives</h2>
              <ul className="list-disc list-inside space-y-1">
                {lesson.learningObjectives.map((objective, index) => (
                  <li key={index} className="text-sm">
                    {objective}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {capstoneReview}
        </div>

        {/* Lesson Stepper */}
        {(preview || !isLoading) && stepperPhases.length > 0 && (
          <div className="mb-8">
            <LessonStepper
              phases={stepperPhases}
              currentPhase={currentPhaseNumber}
              onPhaseClick={handlePhaseClick}
            />
          </div>
        )}

        {/* Current Phase */}
        <div className="space-y-8">
          <div className="border rounded-lg p-3 sm:p-6">
            <div className="flex flex-wrap items-baseline gap-3 mb-4">
              <span className="text-sm font-semibold text-primary">
                Phase {currentPhase.phaseNumber}
              </span>
              <h2 className="text-2xl font-bold">{currentPhase.title}</h2>
              {currentPhase.estimatedMinutes && (
                <span className="text-sm text-muted-foreground ml-auto">
                  {lesson.unitNumber === 9 && currentPhase.estimatedMinutes === 80
                    ? "2 × 40 min"
                    : currentPhase.estimatedMinutes + " min"}
                </span>
              )}
            </div>

            <div className="space-y-4">
              {phaseGuidance ? (
                <PhaseGuidanceCard
                  guidance={phaseGuidance}
                  learningObjectives={lesson.learningObjectives}
                />
              ) : null}
              <PhaseRenderer
                onActivitySaved={multiple && !preview ? recordSave : undefined}
                contentBlocks={currentPhase.contentBlocks ?? []}
                lessonId={lesson.slug}
                phaseNumber={currentPhase.phaseNumber}
                preview={preview}
                activityInitialStatus={currentPhaseProgress?.status}
                onActivityStatusChange={() => refetch()}
              />
            </div>

            <div className="mt-6 flex justify-end">
              {isStudent && isError && (
                <div role="alert">
                  <p>Could not load your progress.</p>
                  <Button onClick={() => void refetch()} disabled={isLoading}>
                    Try again
                  </Button>
                </div>
              )}
              {isStudent && ready && !isCurrentPhaseCompleted && !isError && progressError && (
                <div role="alert">
                  <p>
                    {isReadPhase
                      ? "Progress was not saved."
                      : "Your work is saved. We could not update your progress."}
                  </p>
                  <Button
                    onClick={() => void autoMarkComplete()}
                    disabled={isAutoCompleting || isLoading}
                  >
                    {isReadPhase ? "Try again" : "Update progress"}
                  </Button>
                </div>
              )}
              {isStudent && ready && isAutoCompleting && (
                <div className="text-sm text-muted-foreground animate-pulse">
                  Recording progress...
                </div>
              )}
              {isStudent && (isReadPhase || multiple) && isCurrentPhaseCompleted && (
                <div className="text-sm text-green-600 flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" />
                  Phase complete
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <Button variant="outline" onClick={handlePrevious} disabled={!canGoPrevious}>
            <ChevronLeft aria-hidden="true" />
            Previous Phase
          </Button>
          {canGoNext && (
            <Button
              onClick={handleNext}
              disabled={!isNextPhaseUnlocked}
              aria-describedby={
                !isNextPhaseUnlocked && showActivityHint ? "phase-action" : undefined
              }
            >
              {!preview && isSkippable && !isCurrentPhaseCompleted ? "Skip Phase" : "Next Phase"}
              <ChevronRight aria-hidden="true" />
            </Button>
          )}
          {!canGoNext && !showLessonCompletePanel && isCurrentPhaseCompleted && unfinished && (
            <Link
              className="underline"
              href={studentLessonPhasePath(lessonSlug, unfinished.phaseNumber)}
            >
              Return to phase {unfinished.phaseNumber}
            </Link>
          )}
        </div>
        {showActivityHint && (!canGoNext || !isNextPhaseUnlocked) && (
          <p id="phase-action" className="mt-2 text-sm text-right">
            {multiple ? (
              <span role="status">
                {count} of {requiredIds.length} required activities complete.
              </span>
            ) : (
              "Submit the activity above to continue."
            )}
          </p>
        )}
        {showLessonCompletePanel && (
          <section className="mt-5 rounded-lg border bg-muted p-4">
            <h2 role="status" className="font-semibold">
              Lesson complete
            </h2>
            <div className="mt-3 flex flex-wrap gap-3">
              {recommendedLesson && (
                <Button asChild className="h-auto min-h-11 max-w-full whitespace-normal">
                  <Link href={studentLessonPath(recommendedLesson.slug)}>
                    {recommendedLesson.actionLabel === "Resume Lesson"
                      ? "Resume lesson"
                      : "Next lesson"}{" "}
                    · {recommendedLesson.title}
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline">
                <Link href={studentDashboardPath()}>Back to Dashboard</Link>
              </Button>
            </div>
          </section>
        )}
        {!preview && lessonLinks && (
          <nav aria-label="Lessons" className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            {previousLesson && (
              <Link
                className="underline underline-offset-4"
                href={studentLessonPath(previousLesson.slug)}
              >
                Previous lesson · {previousLesson.title}
              </Link>
            )}
            {nextLesson &&
              !(showLessonCompletePanel && recommendedLesson?.slug === nextLesson.slug) && (
                <Link
                  className="underline underline-offset-4 sm:col-start-2 sm:text-right"
                  href={studentLessonPath(nextLesson.slug)}
                >
                  Next lesson · {nextLesson.title}
                </Link>
              )}
          </nav>
        )}
      </div>

      {isStudent && <LessonChatbot lessonId={lesson.slug} phaseNumber={currentPhaseNumber} />}
    </div>
  );
}
