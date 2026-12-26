import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LessonRendererClient } from "@/components/lesson/LessonRendererClient";
import { getServerSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, fetchQuery, api, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import {
  studentDashboardPath,
  studentLessonPath,
  studentLessonPhasePath,
} from "@/lib/student/navigation";
import {
  fallbackPublishedPhaseTitle,
  publishedPhaseMetadata,
  toPublishedContentBlock,
} from "@/lib/curriculum/published-lesson-presentation";
import {
  buildLessonLinks,
  buildLessonContinueState,
  resolveLessonLandingPhase,
} from "@/lib/student/lesson-runtime";
import type { StudentDashboardUnit } from "@/lib/student/dashboard";
import { capstoneSlug } from "@/lib/curriculum/capstone-calendar";
import { capstoneWeeks } from "@/lib/curriculum/capstone-weeks";
import { businessSkills } from "@/lib/learning-evidence/skill-progress";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const apiAny = api as any;

function CapstoneReview({ week }: { week: number }) {
  const current = capstoneWeeks[week - 1];
  if (!current) return null;
  return (
    <nav aria-label="Capstone review" className="mt-3 text-sm">
      {week > 1 && (
        <Link
          href={studentLessonPhasePath(capstoneSlug(week - 1), 3)}
          className="inline-block min-h-11 py-3 text-primary underline underline-offset-4"
        >
          Open Week {week - 1} workbook
        </Link>
      )}
      <details>
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary">
          Individual skill practice
        </summary>
        <p>
          If time permits, use up to 5 extra minutes to practice a skill on your own. Group work
          earns no mastery credit.
        </p>
        <ul className="mt-1">
          {current.skills.map((id) => {
            const skill = businessSkills.find((item) => item.id === id);
            if (!skill) return null;
            return (
              <li key={id}>
                <Link
                  className="inline-block min-h-11 py-3 text-primary underline underline-offset-4"
                  href={"/student/skills?unit=" + skill.metadata.module + "#" + id}
                >
                  {skill.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </details>
    </nav>
  );
}

interface LessonPageProps {
  params: Promise<{
    lessonSlug: string;
  }>;
  searchParams: Promise<{
    phase?: string;
  }>;
}

/**
 * Error component displayed when a lesson has no phases configured.
 *
 * @param props - The component props.
 * @param props.lessonTitle - The title of the lesson with missing phases.
 * @returns An error message with a link back to the dashboard.
 */
function NoPhaseError({ lessonTitle }: { lessonTitle: string }) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto bg-red-50 border border-red-200 rounded-lg p-6">
        <h1 className="text-2xl font-bold text-red-900 mb-4">Lesson Not Available</h1>
        <p className="text-red-700 mb-4">
          The lesson &ldquo;{lessonTitle}&rdquo; does not have any phases configured. Please contact
          your instructor.
        </p>
        <a
          href={studentDashboardPath()}
          className="inline-block bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Return to Dashboard
        </a>
      </div>
    </div>
  );
}

/**
 * Error component displayed when the access check for a lesson fails.
 *
 * @param props - The component props.
 * @param props.lessonTitle - The title of the lesson that failed access verification.
 * @returns An error message with a link back to the dashboard.
 */
function AccessCheckError({ lessonTitle }: { lessonTitle: string }) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto bg-red-50 border border-red-200 rounded-lg p-6">
        <h1 className="text-2xl font-bold text-red-900 mb-4">Unable to Verify Access</h1>
        <p className="text-red-700 mb-4">
          We encountered an error while checking your access to &ldquo;{lessonTitle}&rdquo;. This
          may be due to a temporary server issue.
        </p>
        <p className="text-red-700 mb-4">
          Please try again in a few moments. If problem persists, contact your instructor.
        </p>
        <a
          href={studentDashboardPath()}
          className="inline-block bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Return to Dashboard
        </a>
      </div>
    </div>
  );
}

/**
 * Lesson page for a student, resolving the lesson content, phase progress,
 * and access checks before rendering the lesson renderer.
 *
 * @param props - The page props including route and search params.
 * @param props.params - Promise resolving to the route parameters containing lessonSlug.
 * @param props.searchParams - Promise resolving to query parameters including optional phase.
 * @returns The lesson renderer component or an error/redirect.
 */
export default async function LessonPage({ params, searchParams }: LessonPageProps) {
  const { lessonSlug } = await params;
  const { phase: phaseParam } = await searchParams;

  const claims = await getServerSessionClaims();
  if (!claims) {
    const slug = encodeURIComponent(lessonSlug);
    const path =
      typeof phaseParam === "string" && /^[1-9]\d*$/.test(phaseParam)
        ? studentLessonPhasePath(slug, Number(phaseParam))
        : studentLessonPath(slug);
    return redirect("/auth/login?redirect=" + encodeURIComponent(path));
  }

  const userId = claims.sub as Id<"profiles">;

  // Fetch full lesson content (lesson + phases + sections) from Convex
  const data = await fetchQuery(apiAny.api.getLessonWithContent, { slug: lessonSlug });

  // Legacy URLs like unit01-lesson01 may not match current seeded slugs.
  if (!data && /^unit\d{2}-lesson\d{2}$/i.test(lessonSlug)) {
    const firstSlug: string | null = await fetchQuery(apiAny.api.getFirstLessonSlug, {});
    if (firstSlug) {
      return redirect(`/student/lesson/${firstSlug}?phase=1`);
    }
    return redirect("/preface");
  }

  if (!data) {
    notFound();
  }

  const { lesson, phases: rawPhases } = data;

  if (rawPhases.length === 0) {
    return <NoPhaseError lessonTitle={lesson.title} />;
  }

  // Map raw Convex sections into typed ContentBlock arrays
  const lessonPhases = rawPhases.map(
    (phase: {
      _id: string;
      phaseNumber: number;
      title?: string;
      estimatedMinutes?: number;
      createdAt: number;
      sections: Array<{ _id: string; sectionType: string; content: unknown }>;
    }) => ({
      id: phase._id,
      lessonId: lesson._id,
      phaseNumber: phase.phaseNumber,
      title: phase.title ?? fallbackPublishedPhaseTitle(phase.phaseNumber),
      contentBlocks: phase.sections.map((s, idx) => toPublishedContentBlock(s, idx + 1)),
      estimatedMinutes: phase.estimatedMinutes,
      metadata: publishedPhaseMetadata(phase.phaseNumber),
      createdAt: new Date(phase.createdAt),
      updatedAt: new Date(lesson.updatedAt),
    }),
  );

  // Fetch user profile from Convex to check role
  let userProfile: { role?: string } | null = null;
  try {
    userProfile = await fetchInternalQuery(internal.activities.getProfileById, {
      profileId: userId,
    });
  } catch (profileError) {
    console.error("Error loading user profile from Convex:", profileError);
  }

  const isBypassRole = userProfile?.role === "teacher" || userProfile?.role === "admin";

  const requestedPhaseNumber = phaseParam ? parseInt(phaseParam, 10) : 1;
  let effectivePhaseNumber = requestedPhaseNumber;
  let isLessonComplete = false;
  let recommendedLesson = null;
  let lessonLinks = null;

  if (
    isNaN(requestedPhaseNumber) ||
    requestedPhaseNumber < 1 ||
    requestedPhaseNumber > lessonPhases.length
  ) {
    effectivePhaseNumber = 1;
  }

  if (!isBypassRole) {
    let convexLesson: { _id: string } | null = null;
    try {
      convexLesson = await fetchQuery(apiAny.api.getLessonBySlugOrId, {
        identifier: lesson.slug,
      });
    } catch (convexLessonError) {
      console.error("Error resolving lesson in Convex:", convexLessonError);
      return <AccessCheckError lessonTitle={lesson.title} />;
    }

    if (!convexLesson) {
      console.error("Lesson was not found in Convex for slug:", lesson.slug);
      return <AccessCheckError lessonTitle={lesson.title} />;
    }

    const convexLessonId = convexLesson._id as Id<"lessons">;

    try {
      const progress = await fetchInternalQuery(internal.student.getLessonProgress, {
        userId,
        lessonIdentifier: lesson.slug,
      });
      const completedPhaseNumbers = new Set<number>(
        (progress?.phases ?? [])
          .filter((phase: { status?: string }) => phase.status === "completed")
          .map((phase: { phaseNumber: number }) => phase.phaseNumber),
      );
      isLessonComplete = lessonPhases.every((phase: { phaseNumber: number }) =>
        completedPhaseNumbers.has(phase.phaseNumber),
      );
      if (!phaseParam) {
        effectivePhaseNumber = resolveLessonLandingPhase({
          totalPhases: lessonPhases.length,
          completedPhaseNumbers,
        });
      }
    } catch {
      return <AccessCheckError lessonTitle={lesson.title} />;
    }

    let canAccess = false;
    try {
      canAccess = await fetchInternalQuery(internal.api.canAccessPhase, {
        userId,
        lessonId: convexLessonId,
        phaseNumber: effectivePhaseNumber,
      });
    } catch (accessError) {
      console.error("Error checking phase access:", accessError);
      return <AccessCheckError lessonTitle={lesson.title} />;
    }

    if (!canAccess) {
      let latestAccessiblePhase = 1;

      for (let i = lessonPhases.length; i >= 1; i--) {
        try {
          const phaseAccess = await fetchInternalQuery(internal.api.canAccessPhase, {
            userId,
            lessonId: convexLessonId,
            phaseNumber: i,
          });

          if (phaseAccess) {
            latestAccessiblePhase = i;
            break;
          }
        } catch (phaseAccessError) {
          console.error("Error checking latest accessible phase:", phaseAccessError);
          return <AccessCheckError lessonTitle={lesson.title} />;
        }
      }

      effectivePhaseNumber = latestAccessiblePhase;
    }

    // Only the last phase needs the student's full progress for a recommendation.
    try {
      if (effectivePhaseNumber === lessonPhases.length) {
        const units = (await fetchInternalQuery(internal.student.getDashboardData, {
          userId,
        })) as StudentDashboardUnit[];
        lessonLinks = buildLessonLinks(units, lesson.slug);
        recommendedLesson = buildLessonContinueState(units, lesson.slug).recommendedLesson;
      } else {
        const units = await fetchQuery(api.public.getCurriculum, {});
        lessonLinks = buildLessonLinks(units ?? [], lesson.slug);
      }
    } catch {
      // A missing directory must not block access to the lesson.
      console.warn("Lesson links are unavailable.");
    }
  }

  return (
    <LessonRendererClient
      lesson={lesson}
      capstoneReview={
        !isBypassRole && lesson.unitNumber === 9 && <CapstoneReview week={lesson.orderIndex} />
      }
      preview={isBypassRole}
      phases={lessonPhases}
      currentPhaseNumber={effectivePhaseNumber}
      lessonSlug={lessonSlug}
      isLessonComplete={isLessonComplete}
      recommendedLesson={recommendedLesson}
      lessonLinks={lessonLinks}
    />
  );
}
