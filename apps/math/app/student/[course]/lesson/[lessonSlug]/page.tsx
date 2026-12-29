import { lessonPageTitle } from "@/lib/student/page-title";
import { practiceOrigin } from "@/lib/precalc/practice/dashboard-checks";
import {
  referenceAnglePair,
  referenceAngleReview,
  studentPrerequisitePath,
} from "@/lib/courses/prerequisites";
import { isCourseKey } from "@/lib/courses/registry";
import { LessonDraftOwner } from "@/components/precalc/course/LessonResponse";
import { IntegratedLesson } from "@/components/courses/IntegratedLesson";
import { coursePath } from "@/lib/courses/paths";
import { resolveRoleModel } from "@math-platform/ai-tutoring";
import { independentExtensions } from "@/curriculum/im3/independent-extensions";
import { notFound } from "next/navigation";
import { requireCourse } from "@/lib/courses/access";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { LessonRenderer, type LessonPhase } from "@/components/lesson/LessonRenderer";
import { getPhaseDisplayInfo, type PhaseType } from "@math-platform/activity-runtime/phase-types";
import type { PhaseSection } from "@/components/lesson/PhaseRenderer";
import { quizOrderSeed } from "@/lib/activities/quiz-order";
import { lessonChecks } from "@/lib/lesson-checks";
import exerciseChecks from "@/curriculum/im3/exercise-checks.json";

interface PhaseProgressWithSections {
  title?: string;
  exampleNumber?: number;
  phaseNumber: number;
  phaseId: string;
  phaseType: PhaseType;
  status: LessonPhase["status"];
  savedSkip?: true;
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
  params: Promise<{ course: string; lessonSlug: string }>;
  searchParams?: Promise<{ review?: string | string[]; exercise?: string | string[] }>;
}

export async function generateMetadata({ params }: { params: PageProps["params"] }) {
  const { course, lessonSlug } = await params;
  return { title: lessonPageTitle(course, lessonSlug) };
}

/**
 * Renders an individual lesson page with its phase-based progression,
 * fetching lesson data and phase sections from the server.
 *
 * @returns {JSX.Element} The rendered StudentLessonPage JSX.
 */
export default async function StudentLessonPage({ params, searchParams }: PageProps) {
  const { lessonSlug, course } = await params;
  const { review: value, exercise } = (await searchParams) ?? {};
  const review = typeof value === "string" && /^[1-9]\d?$/.test(value) ? value : undefined;
  const query =
    course === "precalc"
      ? practiceOrigin(lessonSlug, exercise).query
      : review
        ? "?review=" + review
        : "";
  const returnPath =
    isCourseKey(course) && /^[\w-]+(?:\.[\w-]+)*$/.test(lessonSlug)
      ? coursePath("student", course, `lesson/${lessonSlug}${query}`)
      : "/student/dashboard";
  const { claims, courseKey, unitLabel, completed } = await requireCourse(
    "student",
    params,
    returnPath,
  );
  const savedPracticeBase = completed ? undefined : coursePath("student", courseKey, "");

  if (courseKey === "precalc") {
    const { default: PrecalcLesson } = await import("@/components/precalc/Lesson");
    return (
      <LessonDraftOwner learnerId={claims.sub}>
        <PrecalcLesson
          lessonSlug={lessonSlug}
          learnerId={claims.sub}
          exercise={exercise}
          savedPracticeBase={savedPracticeBase}
        />
      </LessonDraftOwner>
    );
  }
  if (courseKey === "im1" || courseKey === "im2")
    return IntegratedLesson({ profileId: claims.sub, lessonSlug, courseKey, teacher: false });
  const readLesson = (): Promise<LessonProgressResult | null> =>
    fetchInternalQuery(internal.student.getLessonProgress, {
      userId: claims.sub,
      lessonIdentifier: lessonSlug,
      courseKey,
    });
  // A class can open one lesson at the same time. Retry only this read.
  const result = await readLesson().catch((error: unknown) => {
    if (!(error instanceof Error) || !/Server Error[\s\S]*timed out/i.test(error.message))
      throw error;
    console.warn("IM3 lesson read timed out. Retrying once.");
    return readLesson();
  });

  if (!result) {
    notFound();
  }

  // Students can read shared lessons without the active assignment required for chat.
  const helpConfigured =
    Boolean(process.env.OPENROUTER_API_KEY?.trim()) && resolveRoleModel("studentTutor").ok;
  const [nextLesson, canUseHelp] = await Promise.all([
    fetchInternalQuery(internal.student.getNextLesson, {
      userId: claims.sub,
      unitNumber: result.unitNumber,
      lessonNumber: result.lessonNumber,
      courseKey,
    }).catch(() => null),
    helpConfigured &&
      fetchInternalQuery(internal.student.isStudentEnrolledInClassForLesson, {
        studentId: claims.sub,
        lessonId: lessonSlug,
      }).catch(() => false),
  ]);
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
      if (section.content.componentKey === "lesson-1-1-practice") {
        section = {
          ...section,
          content: {
            ...section.content,
            activityProps: { ...section.content.activityProps, lessonUser: claims.sub },
          },
        };
      }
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
        p.phaseType !== "independent_practice" ||
        content.componentKey !== "lesson-1-1-practice" ||
        typeof content.stableActivityId !== "string"
      ) {
        return section;
      }
      const match = /^math\.im3\.lesson\.(\d+\.\d+)\.example-([1-9]\d*)\.independent$/.exec(
        content.stableActivityId,
      );
      if (match?.[1] !== lesson) return section;
      const example = Number(match[2]);
      const key = lesson + "-" + example;
      const extension = Object.hasOwn(independentExtensions, key)
        ? independentExtensions[key]
        : undefined;
      if (extension && !(extension.after === p.exampleNumber && section.sequenceOrder > 1))
        return section;
      // Only the check comes from the parent. The extension keeps its own saved exercise.
      const checkExample = extension?.after ?? example;
      const index = checks?.findIndex((check) => check.examples?.includes(checkExample)) ?? -1;
      const rootsIndex =
        lesson === "1.5" && checkExample === 8
          ? checks.findIndex((check) => check.savedPracticePath === "prerequisites?pair=750-755")
          : -1;
      const angle = lesson === "9.2" && referenceAngleReview(referenceAnglePair, match[2]);
      const practiceOnly = !extension && Object.hasOwn(exerciseChecks, key);
      if (!extension && index < 0 && !practiceOnly && !angle) return section;
      return {
        ...section,
        ...(extension && {
          optionalExample: example,
          openExample: review === match[2] && p.status !== "locked" && p.status !== "skipped",
        }),
        content: {
          ...content,
          activityProps: {
            ...content.activityProps,
            ...(angle && {
              anglePractice: `/student/im3/prerequisites?pair=${referenceAnglePair}&review=${angle}`,
            }),
            ...(practiceOnly && { practiceOnly }),
            ...(index >= 0 && {
              optionalCheck: {
                number: index + 1,
                title: checks[index].title,
                ...(rootsIndex >= 0 && {
                  imaginaryRoots: { number: rootsIndex + 1, title: checks[rootsIndex].title },
                }),
              },
            }),
          },
        },
      };
    }),
    savedActivity: p.savedActivity,
    status: p.status,
    ...(p.savedSkip && { savedSkip: p.savedSkip }),
    completed: p.status === "completed",
  }));

  // Match the published activity, not a phase number that can move between editions.
  let reviewPhaseId: string | null | undefined;
  if (review) {
    const stable = `math.im3.lesson.${lesson}.example-${review}.independent`;
    const matches = phases.filter(
      (phase) =>
        phase.phaseType === "independent_practice" &&
        phase.sections.some(
          (section) =>
            section.sectionType === "activity" &&
            section.content.componentKey === "lesson-1-1-practice" &&
            section.content.stableActivityId === stable,
        ),
    );
    const match = matches.length === 1 ? matches[0] : undefined;
    reviewPhaseId =
      match && match.status !== "locked" && match.status !== "skipped" ? match.phaseId : null;
  }

  return (
    <LessonRenderer
      key={claims.sub + ":" + lessonSlug + ":" + (review ?? "")}
      studentId={claims.sub}
      courseKey={courseKey}
      reviewPhaseId={reviewPhaseId}
      nextLesson={nextLesson}
      lessonId={lessonSlug}
      prerequisite={studentPrerequisitePath(courseKey, lessonSlug)}
      lessonTitle={result.lessonTitle}
      moduleLabel={`${unitLabel} ${result.unitNumber}`}
      lessonNumber={result.lessonNumber}
      checks={checks}
      savedPracticeBase={savedPracticeBase}
      phases={phases}
      mode="practice"
      lessonHelpAvailable={canUseHelp === true}
    />
  );
}
