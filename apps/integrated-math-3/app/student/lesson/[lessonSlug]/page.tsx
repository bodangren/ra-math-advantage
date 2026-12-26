import { notFound } from "next/navigation";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { LessonRenderer, type LessonPhase } from "@/components/lesson/LessonRenderer";
import { getPhaseDisplayInfo, type PhaseType } from "@math-platform/activity-runtime/phase-types";
import type { PhaseSection } from "@/components/lesson/PhaseRenderer";
import { quizOrderSeed } from "@/lib/activities/quiz-order";
import { lessonChecks } from "@/lib/lesson-checks";

interface PhaseProgressWithSections {
  title?: string;
  exampleNumber?: number;
  phaseNumber: number;
  phaseId: string;
  phaseType: PhaseType;
  status: LessonPhase["status"];
  startedAt: string | null;
  completedAt: string | null;
  timeSpentSeconds: number | null;
  sections: PhaseSection[];
  savedActivity?: LessonPhase["savedActivity"];
}

interface LessonProgressResult {
  lessonTitle: string;
  unitNumber: number;
  lessonNumber: number;
  phases: PhaseProgressWithSections[];
}

interface PageProps {
  params: Promise<{ lessonSlug: string }>;
}

/**
 * Renders an individual lesson page with its phase-based progression,
 * fetching lesson data and phase sections from the server.
 *
 * @returns {JSX.Element} The rendered StudentLessonPage JSX.
 */
export default async function StudentLessonPage({ params }: PageProps) {
  const { lessonSlug } = await params;
  const returnPath = /^[\w-]+(?:\.[\w-]+)*$/.test(lessonSlug)
    ? `/student/lesson/${lessonSlug}`
    : "/student/dashboard";
  const claims = await requireStudentSessionClaims(returnPath);

  const result: LessonProgressResult | null = await fetchInternalQuery(
    internal.student.getLessonProgress,
    { userId: claims.sub, lessonIdentifier: lessonSlug },
  );

  if (!result) {
    notFound();
  }

  const nextLesson = await fetchInternalQuery(internal.student.getNextLesson, {
    unitNumber: result.unitNumber,
    lessonNumber: result.lessonNumber,
  });
  const lesson = `${result.unitNumber}.${result.lessonNumber}`;
  const checks = lessonChecks[lesson];
  const phases: LessonPhase[] = result.phases.map((p) => ({
    phaseId: p.phaseId,
    phaseNumber: p.phaseNumber,
    phaseType: p.phaseType,
    title: p.title?.trim() || getPhaseDisplayInfo(p.phaseType).label,
    exampleNumber: p.exampleNumber,
    sections: p.sections.map((section) => {
      if (section.sectionType !== "activity") return section;
      const { content } = section;
      if (content.componentKey === "comprehension-quiz" && content.activityId) {
        return {
          ...section,
          content: {
            ...content,
            activityProps: {
              ...content.activityProps,
              quizSeed: quizOrderSeed(claims.sub, content.activityId),
            },
          },
        };
      }
      if (
        !checks ||
        p.phaseType !== "independent_practice" ||
        content.componentKey !== "lesson-1-1-practice"
      ) {
        return section;
      }
      const index = checks.findIndex((check) =>
        check.examples?.some(
          (number) =>
            content.stableActivityId === `math.im3.lesson.${lesson}.example-${number}.independent`,
        ),
      );
      if (index < 0) return section;
      return {
        ...section,
        content: {
          ...content,
          activityProps: {
            ...content.activityProps,
            optionalCheck: { number: index + 1, title: checks[index].title },
          },
        },
      };
    }),
    savedActivity: p.savedActivity,
    status: p.status,
    completed: p.status === "completed",
  }));

  return (
    <LessonRenderer
      key={lessonSlug}
      nextLesson={nextLesson}
      lessonId={lessonSlug}
      lessonTitle={result.lessonTitle}
      moduleLabel={`Unit ${result.unitNumber}`}
      lessonNumber={result.lessonNumber}
      checks={checks}
      phases={phases}
      mode="practice"
    />
  );
}
