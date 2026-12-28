import { IntegratedLesson } from "@/components/courses/IntegratedLesson";
import { requireCourse } from "@/lib/courses/access";
import { studentMarkdown } from "@/lib/curriculum/student-language";
import { notFound } from "next/navigation";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { LessonRenderer, type LessonPhase } from "@/components/lesson/LessonRenderer";
import { getPhaseDisplayInfo, type PhaseType } from "@math-platform/activity-runtime/phase-types";
import type { PhaseSection } from "@/components/lesson/PhaseRenderer";
import { teacherKey } from "@/app/teacher/[course]/review/gradebook/[student]/teacherKey";
import type { Id } from "@/convex/_generated/dataModel";

interface PhaseProgressWithSections {
  phaseNumber: number;
  phaseId: string;
  phaseType: PhaseType;
  status: "completed" | "current" | "available" | "locked" | "skipped";
  title: string;
  exampleNumber?: number;
  sections: PhaseSection[];
  completed: boolean;
}

interface LessonProgressResult {
  lessonTitle: string;
  unitNumber: number;
  lessonNumber: number;
  phases: PhaseProgressWithSections[];
}

interface PageProps {
  searchParams?: Promise<{ classId?: string }>;
  params: Promise<{ course: string; lessonSlug: string }>;
}

/**
 * Renders a teacher-facing preview of a single lesson, showing its phase
 * progression and section content for review purposes.
 *
 * @returns {JSX.Element} The rendered TeacherLessonPreviewPage JSX.
 */
export default async function TeacherLessonPreviewPage({ params, searchParams }: PageProps) {
  const { lessonSlug } = await params;
  const { claims, courseKey, unitLabel } = await requireCourse("teacher", params, "/auth/login");

  if (courseKey === "im1" || courseKey === "im2")
    return IntegratedLesson({
      profileId: claims.sub,
      lessonSlug,
      courseKey,
      teacher: true,
      classId: (await searchParams)?.classId,
    });
  const result: LessonProgressResult | null = await fetchInternalQuery(
    internal.teacher.getTeacherLessonPreview,
    { lessonIdentifier: lessonSlug, courseKey, userId: claims.sub as Id<"profiles"> },
  );

  if (!result) {
    notFound();
  }

  const keySection = (phase: PhaseProgressWithSections): PhaseSection[] => {
    if (courseKey !== "precalc") return [];
    const topic = `${result.unitNumber}.${result.lessonNumber}`;
    const key = phase.sections
      .map((s) =>
        s.sectionType === "text"
          ? teacherKey({ topic, phaseTitle: phase.title, prompts: [s.content.markdown] })
          : null,
      )
      .find(Boolean);
    if (!key) return [];
    return [
      {
        id: phase.phaseId + "-teacher-key",
        sequenceOrder: phase.sections.length + 1,
        sectionType: "text",
        content: { markdown: "## Teacher key\n\nStudents do not see this key.\n\n" + key },
      },
    ];
  };

  const phases: LessonPhase[] = result.phases.map((p) => ({
    phaseId: p.phaseId,
    phaseNumber: p.phaseNumber,
    phaseType: p.phaseType,
    exampleNumber: p.exampleNumber,
    title: p.title?.trim() || getPhaseDisplayInfo(p.phaseType).label,
    sections: [
      ...p.sections.map<PhaseSection>((section) => {
        // Never mount student controls if an older query still returns activities.
        if (section.sectionType === "activity") {
          return {
            id: section.id,
            sequenceOrder: section.sequenceOrder,
            sectionType: "text",
            content: { markdown: "This activity is available in the student lesson." },
          };
        }
        if (
          section.sectionType === "text" &&
          section.sequenceOrder === 1 &&
          lessonSlug === `module-${result.unitNumber}-lesson-${result.lessonNumber}` &&
          (p.phaseType === "explore" || p.phaseType === "worked_example") &&
          typeof section.content.markdown === "string"
        ) {
          return {
            ...section,
            content: {
              markdown: studentMarkdown(
                `${result.unitNumber}.${result.lessonNumber}`,
                p.phaseType,
                section.content.markdown,
              ),
            },
          };
        }
        return section;
      }),
      ...keySection(p),
    ],
    status: "available",
    completed: false,
  }));

  return (
    <LessonRenderer
      key={lessonSlug}
      lessonId={lessonSlug}
      goals={
        "Read-only preview. Activities show questions without submission controls." +
        (courseKey === "precalc" ? " Teacher keys follow the questions." : "")
      }
      lessonTitle={result.lessonTitle}
      moduleLabel={`${unitLabel} ${result.unitNumber}`}
      lessonNumber={result.lessonNumber}
      phases={phases}
      mode="teaching"
      showTeacherPreviewBadge
    />
  );
}
