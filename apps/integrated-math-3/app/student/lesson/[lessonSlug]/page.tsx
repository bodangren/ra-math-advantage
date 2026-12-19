import { notFound } from "next/navigation";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { LessonRenderer, type LessonPhase } from "@/components/lesson/LessonRenderer";
import { getPhaseDisplayInfo, type PhaseType } from "@math-platform/activity-runtime/phase-types";
import type { PhaseSection } from "@/components/lesson/PhaseRenderer";
import { lessonChecks } from "@/lib/lesson-checks";

interface PhaseProgressWithSections {
  phaseNumber: number;
  phaseId: string;
  phaseType: PhaseType;
  status: "completed" | "current" | "available" | "locked";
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

  const phases: LessonPhase[] = result.phases.map((p) => ({
    phaseId: p.phaseId,
    phaseNumber: p.phaseNumber,
    phaseType: p.phaseType,
    title: getPhaseDisplayInfo(p.phaseType).label,
    sections: p.sections,
    savedActivity: p.savedActivity,
    status: p.status,
    completed: p.status === "completed",
  }));

  return (
    <LessonRenderer
      lessonId={lessonSlug}
      lessonTitle={result.lessonTitle}
      moduleLabel={`Unit ${result.unitNumber}`}
      lessonNumber={result.lessonNumber}
      checks={lessonChecks[`${result.unitNumber}.${result.lessonNumber}`]}
      phases={phases}
      mode="practice"
    />
  );
}
