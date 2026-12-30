"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useReducer, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { LessonStepper, type StepperPhase } from "@/components/lesson/LessonStepper";
import { PhaseRenderer } from "@/components/lesson/PhaseRenderer";
import { usePhaseProgress } from "@/hooks/usePhaseProgress";
import { usePhaseCompletion } from "@/hooks/usePhaseCompletion";
import { Button } from "@/components/ui/button";
import type { LessonLinks } from "@/lib/student/lesson-runtime";
import type { DashboardLessonActionLink } from "@/lib/student/dashboard-presentation";
import { formatCurriculumSegmentLabel } from "@/lib/curriculum/segment-labels";
import { isSkippablePhaseType } from "@/lib/curriculum/phase-guidance";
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
  serverStudentId?: string;
  isLessonComplete?: boolean;
  lessonLinks?: LessonLinks;
  recommendedLesson?: DashboardLessonActionLink | null;
}

/**
 * Renders a single phase of a lesson with navigation
 * Integrates LessonStepper and enforces phase locking on the client side
 */
export function LessonRenderer(props: LessonRendererProps) {
  const { user, profile } = useAuth();
  // Use the verified page identity if the session request fails. After sign-in,
  // a missing profile means sign-out and must clear the student's work.
  const [hadProfile, setHadProfile] = useState(!!profile);
  if (profile && !hadProfile) setHadProfile(true);
  const account = profile?.role === "student" ? (profile.id ?? user?.id) : undefined;
  const studentId = props.preview ? undefined : hadProfile ? account : props.serverStudentId;
  if (!studentId) return <LessonContent {...props} />;
  return <StudentLesson key={studentId} {...props} studentId={studentId} />;
}

function StudentLesson(props: LessonRendererProps & { studentId: string }) {
  const { studentId } = props;
  // Another tab can change the session while this lesson is in the background.
  const [access, setAccess] = useState<"ready" | "checking" | "retry" | "changed">("ready");
  const request = useRef<AbortController | null>(null);
  // A shared sign-in timestamp only controls the privacy cover. Always check the server.
  const signIn = () =>
    document.cookie.split("; ").find((cookie) => cookie.startsWith("bm-signin="));
  const verified = useRef<string | undefined>(undefined);
  const resume = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (access === "ready" && resume.current) {
      resume.current.focus({ preventScroll: true });
      resume.current = null;
    }
  }, [access]);
  const checkStudent = useCallback(async () => {
    request.current?.abort();
    if (document.hidden) return;
    const current = signIn();
    function pauseLesson(reason: "checking" | "retry") {
      if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body)
        resume.current ??= document.activeElement;
      setAccess(reason);
    }
    if (!current || current !== verified.current) pauseLesson("checking");
    const controller = new AbortController();
    request.current = controller;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const result = await fetch("/api/auth/session", {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]),
        });
        if (!result.ok) throw new Error();
        const session = await result.json();
        if (controller.signal.aborted) return;
        if (!session.authenticated || session.user?.id !== studentId) setAccess("changed");
        else {
          verified.current = current;
          setAccess("ready");
        }
        return;
      } catch {
        if (controller.signal.aborted) return;
      }
    }
    pauseLesson("retry");
  }, [studentId]);
  const changed = access === "changed";
  useEffect(() => {
    if (changed) return;
    verified.current = signIn();
    const checkWindow = () => {
      if (verified.current !== signIn()) void checkStudent();
    };
    window.addEventListener("focus", checkWindow);
    window.cookieStore?.addEventListener("change", checkWindow);
    document.addEventListener("visibilitychange", checkStudent);
    return () => {
      request.current?.abort();
      window.removeEventListener("focus", checkWindow);
      window.cookieStore?.removeEventListener("change", checkWindow);
      document.removeEventListener("visibilitychange", checkStudent);
    };
  }, [checkStudent, changed]);

  if (changed)
    return <a href={studentDashboardPath()}>Your account changed. Open the lesson again.</a>;
  return (
    <>
      {access === "retry" && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background">
          <Button onClick={checkStudent}>Check sign-in again</Button>
        </div>
      )}
      <div
        inert={access !== "ready"}
        style={access === "ready" ? undefined : { opacity: 0, pointerEvents: "none" }}
      >
        <LessonContent {...props} />
      </div>
    </>
  );
}

function LessonContent({
  studentId,
  lesson,
  capstoneReview,
  phases,
  currentPhaseNumber,
  lessonSlug,
  preview = false,
  isLessonComplete = false,
  recommendedLesson = null,
  lessonLinks = null,
}: LessonRendererProps & { studentId?: string }) {
  const router = useRouter();
  const isStudent = !!studentId;
  const {
    data: progressData,
    isLoading,
    isError,
    refetch,
  } = usePhaseProgress(isStudent ? lesson.slug : undefined);
  const attemptedPhase = useRef<string | null>(null);

  const [unsaved, setUnsaved] = useState<string[]>([]);
  const trackEdits = useCallback((id: string, changed: boolean) => {
    setUnsaved((ids) => {
      if (ids.includes(id) === changed) return ids;
      return changed ? [...ids, id] : ids.filter((item) => item !== id);
    });
  }, []);
  const needsWarning = isStudent && unsaved.length > 0;
  const confirmLeave = useCallback(
    () =>
      !needsWarning ||
      window.confirm("You have unsaved work. Leave this phase and lose your changes?"),
    [needsWarning],
  );
  useLayoutEffect(() => {
    if (!needsWarning) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    // Stop Back and trackpad swipes before the router can unmount the form.
    const url = window.location.href;
    const state = window.history.state;
    const index = window.navigation?.currentEntry?.index;
    let confirmed: boolean | undefined;
    const checkNavigation = (event: NavigateEvent) => {
      if (
        event.navigationType !== "traverse" ||
        !event.destination.sameDocument ||
        (index != null && event.destination.index === index)
      )
        return;
      confirmed = confirmLeave();
      if (!confirmed && event.cancelable) {
        event.preventDefault();
        confirmed = undefined;
      }
    };
    // Some browsers report Back only after the URL changes or cannot cancel
    // the first event. Restore the original entry without asking twice.
    const checkHistory = (event: PopStateEvent) => {
      const leave = confirmed;
      confirmed = undefined;
      if (window.location.href === url) {
        event.stopImmediatePropagation();
        return;
      }
      if (leave ?? confirmLeave()) return;
      event.stopImmediatePropagation();
      const current = window.navigation?.currentEntry?.index;
      if (index != null && current != null && index !== current) {
        window.history.go(index - current);
      } else {
        window.history.pushState(state, "", url);
      }
    };
    // The app router can open a link without unloading the document.
    const checkLink = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (
        !link ||
        (link.target && link.target !== "_self") ||
        link.hasAttribute("download") ||
        link.origin !== window.location.origin ||
        (link.pathname === window.location.pathname && link.search === window.location.search)
      )
        return;
      if (!confirmLeave()) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    window.navigation?.addEventListener("navigate", checkNavigation);
    window.addEventListener("popstate", checkHistory, true);
    document.addEventListener("click", checkLink, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.navigation?.removeEventListener("navigate", checkNavigation);
      window.removeEventListener("popstate", checkHistory, true);
      document.removeEventListener("click", checkLink, true);
    };
  }, [needsWarning, confirmLeave]);

  const phaseHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (
      new URLSearchParams(window.location.search).has("phase") &&
      document.activeElement === document.body
    ) {
      phaseHeading.current?.focus();
    }
  }, [currentPhaseNumber]);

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

  // Hooks must be called unconditionally — placed before any early return.
  const {
    completePhase: autoMarkComplete,
    isCompleting: isAutoCompleting,
    error: progressError,
  } = usePhaseCompletion({
    studentId,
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
    if (phaseNumber !== currentPhaseNumber && confirmLeave())
      router.push(studentLessonPhasePath(lessonSlug, phaseNumber));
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
      handlePhaseClick(currentPhaseNumber - 1);
    }
  };

  /**
   * Navigates to the next phase if unlocked.
   */
  const handleNext = () => {
    if (canGoNext && isNextPhaseUnlocked) {
      handlePhaseClick(currentPhaseNumber + 1);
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
          {currentPhaseNumber === 1 && lesson.description && (
            <p className="text-lg text-muted-foreground mb-4">{lesson.description}</p>
          )}
          {currentPhaseNumber === 1 &&
            lesson.learningObjectives &&
            lesson.learningObjectives.length > 0 && (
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
              <h2 ref={phaseHeading} tabIndex={-1} className="text-2xl font-bold">
                {currentPhase.title}
              </h2>
              {currentPhase.estimatedMinutes && (
                <span className="text-sm text-muted-foreground ml-auto">
                  {lesson.unitNumber === 9 && currentPhase.estimatedMinutes === 80
                    ? "2 × 40 min"
                    : currentPhase.estimatedMinutes + " min"}
                </span>
              )}
            </div>

            <div className="space-y-4">
              <PhaseRenderer
                studentId={studentId}
                onActivityEdit={isStudent ? trackEdits : undefined}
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
                <div className="text-sm text-primary flex items-center gap-1">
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
        {isStudent && <LessonChatbot lessonId={lesson.slug} phaseNumber={currentPhaseNumber} />}
      </div>
    </div>
  );
}
