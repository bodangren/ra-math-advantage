import { outcomeText } from "@/lib/practice/outcome";
import { parabolaWidthQuestion, polynomialExplore } from "@/lib/curriculum/student-language";
import {
  checkQuadraticFormulaDiscriminant,
  type LessonActivitySubmitResult,
  type QuadraticFormulaAttempt,
  type QuadraticFormulaPendingAttempt,
} from "@/lib/activities/submission";
import Image from "next/image";
import type { PhaseType } from "@math-platform/activity-runtime/phase-types";
import { PhaseContainer } from "@/components/textbook/PhaseContainer";
import { CalloutBox } from "@/components/textbook/CalloutBox";
import dynamic from "next/dynamic";
import { VideoPlayer } from "./VideoPlayer";
import { SamplingExplore } from "./SamplingExplore";
import {
  Lesson16Quiz,
  type useLesson16Submission,
} from "@/components/activities/quiz/Lesson16Quiz";
import { MathText, WorkedSteps } from "@math-platform/activity-components/algebraic";
import { groupWorkedSteps } from "./worked-steps";
import { LessonGlossary } from "./LessonGlossary";
import { ActivityRenderer } from "./ActivityRenderer";
import { ContentBlockErrorBoundary } from "./ContentBlockErrorBoundary";

const quadraticFields = [
  ["discriminant", "Discriminant"],
  ["x1", "First root"],
  ["x2", "Second root"],
] as const;

const LessonMarkdownRenderer = dynamic(
  () => import("./MarkdownRenderer").then((m) => ({ default: m.LessonMarkdownRenderer })),
  {
    ssr: true,
    loading: () => <div className="animate-pulse bg-muted/50 h-24 rounded-md" />,
  },
);

// ── Section type definitions ─────────────────────────────────────────────────

export interface TextSection {
  id: string;
  sequenceOrder: number;
  sectionType: "text";
  content: { markdown: string };
}

export interface CalloutSection {
  id: string;
  sequenceOrder: number;
  sectionType: "callout";
  content: { variant: "important" | "tip" | "remember" | "caution"; text: string };
}

export interface VideoSection {
  id: string;
  sequenceOrder: number;
  sectionType: "video";
  content: { videoUrl: string; duration: number; transcript?: string; thumbnailUrl?: string };
}

export interface ActivitySection {
  optionalExample?: number;
  openExample?: boolean;
  id: string;
  sequenceOrder: number;
  sectionType: "activity";
  content: {
    componentKey: string;
    activityId: string;
    activityProps?: Record<string, unknown>;
    [key: string]: unknown;
  };
}

export interface ImageSection {
  id: string;
  sequenceOrder: number;
  sectionType: "image";
  content: { imageUrl: string; alt: string; caption?: string };
}

export type PhaseSection =
  | TextSection
  | CalloutSection
  | VideoSection
  | ActivitySection
  | ImageSection;

export type QuadraticFormulaSaveView = Omit<QuadraticFormulaPendingAttempt, "state"> & {
  answers: Record<string, unknown>;
} & (
    | { state: "saving-submission" }
    | { state: "retry-submission" }
    | {
        state: "saved-awaiting-details";
        score?: number;
        maxScore?: number;
        submissionId: string;
      }
  );

export type QuadraticFormulaAttemptView = QuadraticFormulaAttempt | QuadraticFormulaSaveView;

const IM3_QF_NODE = "math.im3.skill.1.6.use-the-quadratic-formula-to-solve-equations";
const IM3_QF_GUIDED_ACTIVITY_ID = `${IM3_QF_NODE}.guided_practice`;
const IM3_QF_INDEPENDENT_ACTIVITY_ID = `${IM3_QF_NODE}.independent_practice`;

export function getQuadraticFormulaSectionMode(
  content: ActivitySection["content"],
): "guided" | "practice" | "invalid" | null {
  const hasIdentitySignal =
    content.componentKey === "quadratic-formula" ||
    content.masteryNodeId === IM3_QF_NODE ||
    content.stableActivityId === IM3_QF_GUIDED_ACTIVITY_ID ||
    content.stableActivityId === IM3_QF_INDEPENDENT_ACTIVITY_ID;
  if (!hasIdentitySignal) return null;
  const guided =
    content.componentKey === "quadratic-formula" &&
    content.masteryNodeId === IM3_QF_NODE &&
    content.stableActivityId === IM3_QF_GUIDED_ACTIVITY_ID &&
    content.learningEvidenceMode === "guided_practice" &&
    content.srsEligible === false &&
    (content.activityProps as { presentationMode?: unknown } | undefined)?.presentationMode ===
      "guided";
  if (guided) return "guided";
  const independent =
    content.componentKey === "quadratic-formula" &&
    content.masteryNodeId === IM3_QF_NODE &&
    content.stableActivityId === IM3_QF_INDEPENDENT_ACTIVITY_ID &&
    content.learningEvidenceMode === "independent_practice" &&
    content.srsEligible === false &&
    (content.activityProps as { presentationMode?: unknown } | undefined)?.presentationMode ===
      "independent";
  return independent ? "practice" : "invalid";
}

// ── Props ─────────────────────────────────────────────────────────────────────

export interface PhaseRendererProps {
  phaseType: PhaseType;
  sections: PhaseSection[];
  lessonId?: string;
  phaseNumber?: number;
  mode?: "teaching" | "guided" | "practice";
  onActivitySubmit?: (
    activityId: string,
    payload: unknown,
  ) => LessonActivitySubmitResult | Promise<LessonActivitySubmitResult>;
  onActivityComplete?: (activityId: string) => void;
  onActivityRestore?: (activityId: string) => void;
  onOpenExample?: () => void;
  quizSubmission?: ReturnType<typeof useLesson16Submission>;
  quadraticFormulaAttempt?: QuadraticFormulaAttemptView;
}

// ── Component ─────────────────────────────────────────────────────────────────

/**
 * Renders a phase's content sections (text, callout, video, activity, image) inside a PhaseContainer.
 *
 * @param {PhaseRendererProps} props - Phase renderer configuration.
 * @returns {JSX.Element} A rendered phase with all its sections.
 */
export function PhaseRenderer({
  phaseType,
  sections,
  lessonId,
  phaseNumber,
  mode = "practice",
  onActivitySubmit,
  onActivityComplete,
  onActivityRestore,
  onOpenExample,
  quizSubmission,
  quadraticFormulaAttempt,
}: PhaseRendererProps) {
  if (sections.length === 0) {
    return (
      <PhaseContainer phaseType={phaseType}>
        <p className="text-muted-foreground text-sm py-4 text-center">
          No content available for this phase.
        </p>
      </PhaseContainer>
    );
  }

  const renderSection = (section: PhaseSection) => {
    const block = (
      <ContentBlockErrorBoundary key={section.id}>
        <SectionBlock
          section={section}
          phaseType={phaseType}
          lessonId={lessonId}
          phaseNumber={phaseNumber}
          mode={mode}
          onActivitySubmit={onActivitySubmit}
          onActivityComplete={onActivityComplete}
          onActivityRestore={onActivityRestore}
          onOpenExample={onOpenExample}
          quizSubmission={quizSubmission}
          quadraticFormulaAttempt={quadraticFormulaAttempt}
        />
      </ContentBlockErrorBoundary>
    );
    if (section.sectionType !== "activity" || section.optionalExample === undefined) return block;
    return (
      <details
        key={section.id}
        id={"optional-" + section.content.activityId}
        open={section.openExample}
        className="rounded-lg border p-4"
      >
        <summary className="cursor-pointer py-2 font-semibold text-primary">
          Optional question · Example {section.optionalExample}
        </summary>
        <p className="mt-2 text-sm">
          The app saves this question separately. You can finish the lesson without it.
        </p>
        {block}
      </details>
    );
  };
  const selected = sections.find((s) => s.sectionType === "activity" && s.openExample);
  const ordered = selected ? [selected, ...sections.filter((s) => s !== selected)] : sections;
  const groups = phaseType === "worked_example" ? groupWorkedSteps(sections) : [];
  return (
    <PhaseContainer phaseType={phaseType}>
      {groups.length > 1 ? (
        <WorkedSteps
          key={[lessonId, phaseNumber, sections[0].id].join(":")}
          steps={groups.map((group) => group.map(renderSection))}
        />
      ) : (
        <div className="space-y-4">{ordered.map(renderSection)}</div>
      )}
    </PhaseContainer>
  );
}

// ── Per-section renderer ──────────────────────────────────────────────────────

/**
 * Renders the appropriate content block for a single section type.
 *
 * @param {{ section: PhaseSection; lessonId?: string; phaseNumber?: number; mode: 'teaching' | 'guided' | 'practice'; onActivitySubmit?: (activityId: string, payload: unknown) => LessonActivitySubmitResult | Promise<LessonActivitySubmitResult>; onActivityComplete?: (activityId: string) => void; }} props - Section block configuration.
 * @returns {JSX.Element} A rendered section block.
 */
function SectionBlock({
  section,
  phaseType,
  lessonId,
  phaseNumber,
  mode,
  onActivitySubmit,
  onActivityComplete,
  onActivityRestore,
  onOpenExample,
  quizSubmission,
  quadraticFormulaAttempt,
}: {
  section: PhaseSection;
  phaseType: PhaseType;
  lessonId?: string;
  phaseNumber?: number;
  mode: "teaching" | "guided" | "practice";
  onActivitySubmit?: (
    activityId: string,
    payload: unknown,
  ) => LessonActivitySubmitResult | Promise<LessonActivitySubmitResult>;
  onActivityComplete?: (activityId: string) => void;
  onActivityRestore?: (activityId: string) => void;
  onOpenExample?: () => void;
  quizSubmission?: ReturnType<typeof useLesson16Submission>;
  quadraticFormulaAttempt?: QuadraticFormulaAttemptView;
}) {
  switch (section.sectionType) {
    case "text":
      return (
        <>
          <LessonMarkdownRenderer content={section.content.markdown} />
          <LessonGlossary
            course="im3"
            topic={lessonId
              ?.match(/^module-(\d+)-lesson-(\d+)$/)
              ?.slice(1)
              .join(".")}
            content={section.content.markdown}
          />
        </>
      );

    case "callout":
      return <CalloutBox variant={section.content.variant}>{section.content.text}</CalloutBox>;

    case "video":
      return (
        <VideoPlayer
          videoUrl={section.content.videoUrl}
          duration={section.content.duration}
          transcript={section.content.transcript}
          thumbnailUrl={section.content.thumbnailUrl}
        />
      );

    case "activity": {
      const activityId = section.content.activityId as string;
      if (!activityId) return <p role="alert">This activity is unavailable.</p>;
      if (
        lessonId === "module-1-lesson-6" &&
        phaseType === "discourse" &&
        section.sequenceOrder === 2 &&
        section.content.componentKey === "comprehension-quiz"
      ) {
        return (
          <Lesson16Quiz
            key={activityId}
            activityId={activityId}
            questions={section.content.activityProps?.questions}
            quizSeed={
              typeof section.content.activityProps?.quizSeed === "number"
                ? section.content.activityProps.quizSeed
                : undefined
            }
            onSaved={onActivityRestore}
            submission={quizSubmission}
          />
        );
      }
      const handleSubmit = (payload: unknown) => {
        return onActivitySubmit?.(activityId, payload);
      };
      const handleComplete = () => {
        onActivityComplete?.(activityId);
      };
      const quadraticMode = getQuadraticFormulaSectionMode(section.content);
      if (quadraticMode) {
        if (quadraticMode === "invalid" || mode === "teaching") {
          return <p role="alert">This activity is unavailable.</p>;
        }
        const attempt = quadraticFormulaAttempt;
        if (!attempt) return <p role="status">Loading activity…</p>;
        if (attempt.state === "unavailable") {
          return <p role="alert">This activity is unavailable. Try again.</p>;
        }
        if (attempt.state === "no_attempt") return <p>Start this activity when you are ready.</p>;
        if (attempt.state === "exhausted") return <p>All attempts are complete.</p>;
        if (
          attempt.activityId !== activityId ||
          attempt.mode !== (quadraticMode === "guided" ? "guided_practice" : "independent_practice")
        ) {
          return <p role="alert">This activity is unavailable.</p>;
        }
        if (attempt.state === "pending") {
          return (
            <ActivityRenderer
              key={attempt.pendingSubmissionId}
              componentKey={section.content.componentKey}
              activityId={activityId}
              lessonId={lessonId}
              phaseNumber={phaseNumber}
              mode={quadraticMode}
              activityProps={attempt.props}
              pendingSubmissionId={attempt.pendingSubmissionId}
              attemptOrdinal={attempt.attemptOrdinal}
              onSubmit={onActivitySubmit ? handleSubmit : undefined}
              onComplete={handleComplete}
              onCheckDiscriminant={
                quadraticMode === "guided"
                  ? (rawAnswer) =>
                      checkQuadraticFormulaDiscriminant({
                        activityId,
                        pendingSubmissionId: attempt.pendingSubmissionId,
                        rawAnswer,
                      })
                  : undefined
              }
            />
          );
        }

        const saved = attempt.state === "final" || attempt.state === "saved-awaiting-details";
        return (
          <section
            aria-label={
              saved ? "Quadratic Formula saved result" : "Quadratic Formula submitted answers"
            }
            className="space-y-2"
          >
            <p>
              <MathText text={attempt.props.equation} />
            </p>
            <p>Attempt {attempt.attemptOrdinal}</p>
            {saved && (
              <p>
                {attempt.score === undefined || attempt.maxScore === undefined
                  ? "Answer saved."
                  : `Result · ${outcomeText(attempt.score, attempt.maxScore)}`}
              </p>
            )}
            {attempt.state === "saving-submission" && <p role="status">Saving answer…</p>}
            {attempt.state === "retry-submission" && (
              <p role="alert">Your answer could not be saved. Try again.</p>
            )}
            <dl className="space-y-3">
              {quadraticFields.map(([field, label]) => {
                const part =
                  attempt.state === "final"
                    ? attempt.parts.find((item) => item.partId === field)
                    : undefined;
                return (
                  <div key={field}>
                    <dt className="font-semibold">{label}</dt>
                    <dd className="break-words">
                      {String(attempt.answers[field] ?? "").trim() || "Left blank"}
                    </dd>
                    {part && (
                      <dd>
                        {part.isCorrect ? "Correct" : "Incorrect"}
                        {field === "x2" &&
                          part.maxScore === 0 &&
                          ". A repeated root needs only one answer."}
                      </dd>
                    )}
                  </div>
                );
              })}
            </dl>
          </section>
        );
      }
      // Both versions of Lesson 8.1 use a reciprocal graph for the sampling activity.
      const props = section.content.activityProps;
      if (
        lessonId === "module-8-lesson-1" &&
        phaseType === "explore" &&
        section.content.componentKey === "graphing-explorer" &&
        props?.equation === "y = 1/x" &&
        (props.variant === undefined || props.variant === "explore") &&
        props.responseVariant === undefined
      ) {
        return <SamplingExplore key={activityId} />;
      }
      const activity = (
        <ActivityRenderer
          componentKey={section.content.componentKey}
          activityId={activityId}
          activityProps={
            onOpenExample &&
            section.optionalExample === undefined &&
            section.content.componentKey === "lesson-1-1-practice"
              ? { ...props, onOpenExample }
              : props
          }
          lessonId={lessonId}
          phaseNumber={phaseNumber}
          mode={
            phaseType === "worked_example"
              ? "teaching"
              : phaseType === "guided_practice"
                ? "guided"
                : phaseType === "explore" && section.content.componentKey === "graphing-explorer"
                  ? "explore"
                  : mode
          }
          onSubmit={
            section.content.componentKey === "comprehension-quiz" && !onActivitySubmit
              ? undefined
              : handleSubmit
          }
          onComplete={handleComplete}
          onSubmissionRestored={onActivityRestore && (() => onActivityRestore(activityId))}
        />
      );
      const opening = lessonId && polynomialExplore[lessonId];
      if (
        opening &&
        phaseNumber === 1 &&
        phaseType === "explore" &&
        section.content.componentKey === "graphing-explorer" &&
        props?.equation === opening[0] &&
        !props.linearEquation &&
        !props.responseVariant
      ) {
        return (
          <>
            <p className="mb-4 text-foreground">{opening[1]}</p>
            {activity}
          </>
        );
      }
      if (
        lessonId === "module-1-lesson-1" &&
        phaseNumber === 1 &&
        phaseType === "explore" &&
        section.content.componentKey === "graphing-explorer" &&
        props?.equation === "y = x^2" &&
        props.variant === "plot_from_equation" &&
        !props.linearEquation &&
        !props.responseVariant
      ) {
        return (
          <>
            <p className="mb-4 text-foreground">
              Move slider a from 1 to 2 with b and c at 0. {parabolaWidthQuestion}
            </p>
            {activity}
          </>
        );
      }
      return activity;
    }

    case "image":
      return (
        <figure className="my-4">
          <div className="relative w-full">
            <Image
              src={section.content.imageUrl}
              alt={section.content.alt}
              width={800}
              height={600}
              className="rounded-lg w-full h-auto"
            />
          </div>
          {section.content.caption && (
            <figcaption className="text-sm text-muted-foreground text-center mt-2">
              {section.content.caption}
            </figcaption>
          )}
        </figure>
      );

    default: {
      const _exhaustive: never = section;
      console.error("Unknown section type:", _exhaustive);
      return null;
    }
  }
}
