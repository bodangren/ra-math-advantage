import type { DashboardLessonActionLink } from "@/lib/student/dashboard-presentation";
import {
  selectNextLesson,
  toLessonAction,
  type StudentDashboardUnit,
} from "@/lib/student/dashboard";

/**
 * Determines the landing phase for a student entering a lesson.
 * Returns the first incomplete phase, or phase 1 for review.
 * @param totalPhases - Total number of phases in the lesson
 * @param completedPhaseNumbers - Set of completed phase numbers
 * @returns The recommended phase number to land on
 */
export function resolveLessonLandingPhase({
  totalPhases,
  completedPhaseNumbers,
}: {
  totalPhases: number;
  completedPhaseNumbers: ReadonlySet<number>;
}) {
  if (totalPhases <= 1) {
    return Math.max(totalPhases, 1);
  }

  for (let phaseNumber = 1; phaseNumber <= totalPhases; phaseNumber += 1) {
    if (!completedPhaseNumbers.has(phaseNumber)) {
      return phaseNumber;
    }
  }

  return 1;
}

/**
 * Builds the state for the lesson continue prompt shown to students.
 * @param units - Dashboard units containing lesson information
 * @param currentLessonSlug - The currently viewed lesson slug
 * @returns Object with recommendedLesson or null if none available
 */
export function buildLessonContinueState(
  units: StudentDashboardUnit[],
  currentLessonSlug: string,
): { recommendedLesson: DashboardLessonActionLink | null } {
  const nextLesson = selectNextLesson(
    units.flatMap((unit) => unit.lessons.map(toLessonAction)),
    currentLessonSlug,
  );

  if (!nextLesson || nextLesson.slug === currentLessonSlug) {
    return { recommendedLesson: null };
  }

  return {
    recommendedLesson: {
      unitNumber: nextLesson.unitNumber,
      title: nextLesson.title,
      slug: nextLesson.slug,
      description: nextLesson.description,
      actionLabel: nextLesson.actionLabel,
    },
  };
}

type LessonLink = { slug: string; title: string };

export function buildLessonLinks(units: { lessons: LessonLink[] }[], slug: string) {
  const unit = units.find(({ lessons }) => lessons.some((lesson) => lesson.slug === slug));
  if (!unit) return null;
  const lessons = units.flatMap((unit) => unit.lessons.map(({ slug, title }) => ({ slug, title })));
  const index = lessons.findIndex((lesson) => lesson.slug === slug);
  return {
    position: unit.lessons.findIndex((lesson) => lesson.slug === slug) + 1,
    total: unit.lessons.length,
    previous: lessons[index - 1] ?? null,
    next: lessons[index + 1] ?? null,
  };
}

export type LessonLinks = ReturnType<typeof buildLessonLinks>;
