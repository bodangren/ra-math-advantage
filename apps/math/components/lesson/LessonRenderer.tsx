"use client";

import { LessonStudent } from "@/components/auth/AuthProvider";
import { outcomeText } from "@/lib/practice/outcome";
import { phaseAllowsHelp } from "@/lib/progress/published-curriculum";
import { studentSkillsPath } from "@/lib/student/navigation";
import {
  useState,
  useContext,
  useEffect,
  useLayoutEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { LessonPageLayout, type PhaseNavItem } from "@/components/textbook/LessonPageLayout";
import { Button } from "@/components/ui/button";
import {
  LessonChecks,
  useFormReady,
  type LessonCheck,
} from "@math-platform/lesson-renderer/components";
import {
  PhaseRenderer,
  getQuadraticFormulaSectionMode,
  type PhaseSection,
  type QuadraticFormulaAttemptView,
  type QuadraticFormulaSaveView,
} from "./PhaseRenderer";
import { PhaseCompleteButton } from "./PhaseCompleteButton";
import { LessonSkeleton } from "./LessonSkeleton";
import { LessonCompleteScreen, type NextLesson } from "./LessonCompleteScreen";
import { useLesson16Submission } from "@/components/activities/quiz/Lesson16Quiz";
import { LessonChatbot } from "@/components/student/LessonChatbot";
import {
  createServerOwnedActivitySubmission,
  getSelectedWorkedAcknowledgement,
  LESSON_ANSWER_CHANGED,
  LESSON_PRACTICE_CHANGED,
  getQuadraticFormulaAttempt,
  startQuadraticFormulaAttempt,
  type QuadraticFormulaMode,
  type QuadraticFormulaPendingAttempt,
  submitActivity,
  type PracticeMode,
  type SubmitActivityInput,
} from "@/lib/activities/submission";
import { toConvexActivityId } from "@math-platform/practice-core";
import {
  isPracticeSubmissionEnvelope,
  type PracticeSubmissionEnvelope,
} from "@math-platform/practice-core/contract";
import type { PhaseType } from "@math-platform/activity-runtime/phase-types";
import {
  IM3_DOMAIN_RANGE_NODE,
  IM3_DOMAIN_RANGE_WORKED_ACTIVITY_ID,
  IM3_COMPARE_MAXIMUM_NODE,
  IM3_COMPARE_MAXIMUM_WORKED_ACTIVITY_ID,
  IM3_EQUATION_RATE_NODE,
  IM3_EQUATION_RATE_WORKED_ACTIVITY_ID,
  IM3_PILOT_NODE,
  IM3_PROFIT_MAXIMUM_NODE,
  IM3_PROFIT_MAXIMUM_WORKED_ACTIVITY_ID,
  IM3_PROFIT_MODEL_NODE,
  IM3_PROFIT_MODEL_WORKED_ACTIVITY_ID,
  IM3_SYMMETRY_NODE,
  IM3_SYMMETRY_WORKED_ACTIVITY_ID,
  IM3_TEACHER_LED_ACTIVITY_ID,
} from "@/lib/practice/learning-evidence-pilot";

export interface LessonPhase {
  exampleNumber?: number;
  phaseId: string;
  phaseNumber: number;
  phaseType: PhaseType;
  title: string;
  sections: PhaseSection[];
  savedActivity?: { activityId: string; score: number; maxScore: number };
  status: "completed" | "current" | "available" | "locked" | "skipped";
  savedSkip?: true;
  completed: boolean;
}

const exampleActions: Partial<Record<PhaseType, string>> = {
  worked_example: "See",
  guided_practice: "Try together",
  independent_practice: "Try alone",
};

function unfinished(phase: LessonPhase) {
  return phase.status !== "completed" && phase.status !== "skipped" && !phase.savedSkip;
}

export interface LessonRendererProps {
  courseKey?: string;
  lessonId: string;
  lessonTitle: string;
  moduleLabel: string;
  lessonNumber: number;
  checks?: LessonCheck[];
  savedPracticeBase?: string;
  nextLesson?: NextLesson | null;
  goals?: string;
  phases: LessonPhase[];
  reviewPhaseId?: string | null;
  mode?: "teaching" | "guided" | "practice";
  isLoading?: boolean;
  onLessonComplete?: (lessonId: string) => void;
  showTeacherPreviewBadge?: boolean;
  lessonHelpAvailable?: boolean;
  prerequisite?: string;
}

/**
 * Shows the lesson outline, active phase, and completion controls.
 *
 * @param {LessonRendererProps} props - Lesson renderer configuration.
 * @returns {JSX.Element} A complete lesson page.
 */
export function LessonRenderer({
  courseKey,
  lessonId,
  lessonTitle,
  moduleLabel,
  lessonNumber,
  checks,
  savedPracticeBase,
  goals,
  phases: serverPhases,
  reviewPhaseId,
  nextLesson,
  mode = "practice",
  isLoading = false,
  onLessonComplete,
  showTeacherPreviewBadge = false,
  prerequisite,
  lessonHelpAvailable = false,
}: LessonRendererProps) {
  const studentId = useContext(LessonStudent);
  const ready = useFormReady();
  const [savedPhases, setSavedPhases] = useState(() => new Map<string, "completed" | "skipped">());
  // A save can close a gap before phases the student already completed.
  const phases = useMemo(() => {
    if (!serverPhases.some((phase) => savedPhases.has(phase.phaseId))) return serverPhases;
    const next = serverPhases.find((phase) => !savedPhases.has(phase.phaseId) && unfinished(phase));
    return serverPhases.map((phase) => {
      if (phase.completed || phase.status === "completed") return phase;
      const status = savedPhases.get(phase.phaseId);
      if (status) return { ...phase, status, completed: status === "completed" };
      if (phase.savedSkip && (!next || phase.phaseNumber < next.phaseNumber))
        return { ...phase, status: "skipped" as const };
      if (phase === next && phase.status === "locked")
        return { ...phase, status: "available" as const };
      return phase;
    });
  }, [serverPhases, savedPhases]);
  const reviewPhase =
    mode === "practice" && reviewPhaseId
      ? serverPhases.find(
          (phase) =>
            phase.phaseId === reviewPhaseId &&
            phase.phaseType === "independent_practice" &&
            phase.status !== "locked" &&
            phase.status !== "skipped",
        )
      : undefined;
  const initialPhase =
    reviewPhase ??
    phases.find((p) => p.status === "current") ??
    (mode !== "teaching" ? phases.find((p) => p.status === "available") : undefined) ??
    phases[0];
  const [activePhaseNumber, setActivePhaseNumber] = useState(initialPhase?.phaseNumber ?? 1);

  const activePhase = phases.find((p) => p.phaseNumber === activePhaseNumber) ?? phases[0];
  const savedActivity = mode === "practice" ? activePhase?.savedActivity : undefined;

  const [exerciseReturn, setExerciseReturn] = useState<{
    phaseId: string;
    index: number;
    href: string;
  }>();
  const [completedActivities, setCompletedActivities] = useState<Set<string>>(new Set());
  const [showLessonComplete, setShowLessonComplete] = useState(false);
  // A phase switch remounts the quiz. The original request still belongs to this lesson.
  const quizSubmission = useLesson16Submission();
  const submissionKeys = useRef(new Map<string, string>());
  // Several optional questions can have first answers at the same time.
  const [drafts, setDrafts] = useState(0);
  const onDraftStart = useCallback(() => {
    setDrafts((count) => count + 1);
    return () => setDrafts((count) => count - 1);
  }, []);
  const [pendingPractice, setPendingPractice] = useState<SubmitActivityInput[]>([]);
  const [corrections, setCorrections] = useState<string[]>([]);
  const hasPendingPractice = pendingPractice.length > 0 || corrections.length > 0;
  const hasUnsavedAnswers = hasPendingPractice || drafts > 0;
  const confirmLeave = useCallback(
    () =>
      !hasUnsavedAnswers ||
      window.confirm(
        "Your answers may not be saved. Leave this phase and lose any unsaved answers?",
      ),
    [hasUnsavedAnswers],
  );
  const [savingPractice, setSavingPractice] = useState<SubmitActivityInput[]>([]);
  // After leaving, wait for the previous save before reading this phase's receipts again.
  const waitingForSave = savingPractice.some(
    (request) =>
      !pendingPractice.includes(request) &&
      activePhase?.sections.some(
        (section) =>
          section.sectionType === "activity" && section.content.activityId === request.activityId,
      ),
  );
  // The student can start a correction or change phases while completion is in flight.
  const canAdvanceFrom = useRef<(id: string) => boolean>(() => false);
  useLayoutEffect(() => {
    canAdvanceFrom.current = (id) =>
      id === activePhase?.phaseId && !hasPendingPractice && confirmLeave();
  }, [activePhase?.phaseId, hasPendingPractice, confirmLeave]);
  // Remove the exit warning before the student sees the saved score.
  useLayoutEffect(() => {
    if (!hasUnsavedAnswers) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsavedAnswers]);
  const autoSubmissionPayloads = useRef(new Map<string, PracticeSubmissionEnvelope>());
  const autoSubmissionInFlight = useRef(new Set<string>());
  const [autoSubmissionErrorActivityId, setAutoSubmissionErrorActivityId] = useState<string | null>(
    null,
  );
  const [savingWorkedActivityId, setSavingWorkedActivityId] = useState<string | null>(null);

  const [quadraticFormulaRequests, setQuadraticFormulaRequests] = useState(
    () => new Map<string, { input: SubmitActivityInput; view: QuadraticFormulaSaveView }>(),
  );
  const quadraticFormulaInFlight = useRef(new Map<string, Promise<void>>());
  const [quadraticFormulaAttemptState, setQuadraticFormulaAttemptState] = useState<{
    identity: string;
    attempt: QuadraticFormulaAttemptView;
  }>();
  const quadraticIdentity = useRef("");
  const quadraticPendingIdentity = useRef("");
  const quadraticRequestRevision = useRef(0);
  const quadraticStartInFlight = useRef(new Map<string, Promise<void>>());
  const [quadraticStartMessage, setQuadraticStartMessage] = useState<{
    identity: string;
    message: string;
  }>();

  const selectedQuadraticFormula = useMemo(() => {
    if (mode === "teaching" || showTeacherPreviewBadge) return null;
    const section = activePhase?.sections.find(
      (candidate): candidate is Extract<PhaseSection, { sectionType: "activity" }> =>
        candidate.sectionType === "activity" &&
        Boolean(getQuadraticFormulaSectionMode(candidate.content)),
    );
    if (!section) return null;
    const sectionMode = getQuadraticFormulaSectionMode(section.content);
    if (sectionMode !== "guided" && sectionMode !== "practice") return null;
    return {
      activityId: section.content.activityId,
      mode: (sectionMode === "guided"
        ? "guided_practice"
        : "independent_practice") as QuadraticFormulaMode,
    };
  }, [activePhase, mode, showTeacherPreviewBadge]);
  const selectedQfActivityId = selectedQuadraticFormula?.activityId;
  const selectedQfMode = selectedQuadraticFormula?.mode;
  const selectedQfIdentity =
    selectedQfActivityId && selectedQfMode ? `${selectedQfActivityId}:${selectedQfMode}` : "";

  const quadraticFormulaAttempt =
    quadraticFormulaAttemptState?.identity === selectedQfIdentity
      ? quadraticFormulaAttemptState.attempt
      : undefined;
  const selectedQuadraticRequest = quadraticFormulaRequests.get(selectedQfIdentity);
  const visibleQuadraticFormulaAttempt =
    selectedQuadraticRequest &&
    (!quadraticFormulaAttempt ||
      quadraticFormulaAttempt.state === "unavailable" ||
      (quadraticFormulaAttempt.state === "pending" &&
        quadraticFormulaAttempt.pendingSubmissionId ===
          selectedQuadraticRequest.view.pendingSubmissionId))
      ? selectedQuadraticRequest.view
      : quadraticFormulaAttempt;
  const setQuadraticFormulaAttempt = useCallback((attempt: QuadraticFormulaAttemptView) => {
    setQuadraticFormulaAttemptState({ identity: quadraticIdentity.current, attempt });
  }, []);

  useEffect(() => {
    if (!selectedQfActivityId || !selectedQfMode) {
      quadraticRequestRevision.current += 1;
      quadraticIdentity.current = "";
      quadraticPendingIdentity.current = "";
      return;
    }
    const identity = selectedQfIdentity;
    const requestRevision = ++quadraticRequestRevision.current;
    quadraticIdentity.current = identity;
    let active = true;
    void getQuadraticFormulaAttempt(selectedQfActivityId, selectedQfMode).then((result) => {
      if (
        active &&
        quadraticIdentity.current === identity &&
        quadraticRequestRevision.current === requestRevision
      ) {
        quadraticPendingIdentity.current =
          result.state === "pending"
            ? result.pendingSubmissionId
            : result.state === "final"
              ? result.submissionId
              : "";
        setQuadraticFormulaAttempt(result);
        if (result.state === "final")
          setCompletedActivities((previous) => new Set([...previous, selectedQfActivityId]));
      }
    });
    return () => {
      active = false;
    };
  }, [selectedQfActivityId, selectedQfIdentity, selectedQfMode, setQuadraticFormulaAttempt]);

  const startQuadraticFormula = useCallback(async () => {
    if (!selectedQuadraticFormula) return;
    const identity = `${selectedQuadraticFormula.activityId}:${selectedQuadraticFormula.mode}`;
    const startingPendingId = quadraticPendingIdentity.current;
    const requestIdentity = `${identity}:${startingPendingId}`;
    const existingRequest = quadraticStartInFlight.current.get(requestIdentity);
    if (existingRequest) return existingRequest;
    const requestRevision = ++quadraticRequestRevision.current;
    const prior = visibleQuadraticFormulaAttempt;
    const request = (async () => {
      const result = await startQuadraticFormulaAttempt(
        selectedQuadraticFormula.activityId,
        selectedQuadraticFormula.mode,
      );
      if (
        quadraticIdentity.current !== identity ||
        quadraticPendingIdentity.current !== startingPendingId ||
        quadraticRequestRevision.current !== requestRevision
      )
        return;
      if (
        (prior?.state === "final" || prior?.state === "saved-awaiting-details") &&
        (result.state === "exhausted" || result.state === "unavailable")
      ) {
        setQuadraticStartMessage({
          identity,
          message:
            result.state === "exhausted"
              ? "All attempts are complete."
              : "The next attempt is unavailable. Try again.",
        });
        return;
      }
      if (result.state === "pending") {
        quadraticPendingIdentity.current = result.pendingSubmissionId;
        setQuadraticFormulaRequests((previous) => {
          const next = new Map(previous);
          next.delete(identity);
          return next;
        });
        setQuadraticStartMessage(undefined);
        setQuadraticFormulaAttempt(result);
        setCompletedActivities((previous) => {
          const next = new Set(previous);
          next.delete(selectedQuadraticFormula.activityId);
          return next;
        });
      } else if (result.state === "exhausted" || result.state === "unavailable")
        setQuadraticFormulaAttempt(result);
    })();
    quadraticStartInFlight.current.set(requestIdentity, request);
    try {
      await request;
    } finally {
      if (quadraticStartInFlight.current.get(requestIdentity) === request)
        quadraticStartInFlight.current.delete(requestIdentity);
    }
  }, [visibleQuadraticFormulaAttempt, selectedQuadraticFormula, setQuadraticFormulaAttempt]);

  const requiredActivityIds = useMemo(() => {
    if (!activePhase) return [];
    return activePhase.sections
      .filter(
        (
          s,
        ): s is {
          sectionType: "activity";
          content: { componentKey: string; activityId: string };
          id: string;
          sequenceOrder: number;
        } =>
          s.sectionType === "activity" &&
          !(activePhase.phaseType === "independent_practice" && s.optionalExample !== undefined) &&
          !(
            (activePhase.phaseType === "worked_example" &&
              s.content.componentKey === "lesson-1-1-practice") ||
            (activePhase.phaseType === "explore" && s.content.componentKey === "graphing-explorer")
          ),
      )
      .map((s) => s.content.activityId);
  }, [activePhase]);

  const allActivitiesComplete = useMemo(() => {
    const quadraticSaved =
      visibleQuadraticFormulaAttempt?.state === "saved-awaiting-details" ||
      visibleQuadraticFormulaAttempt?.state === "final";
    return requiredActivityIds.every(
      (id) =>
        !!id &&
        (id === selectedQfActivityId
          ? quadraticSaved
          : completedActivities.has(id) || id === savedActivity?.activityId),
    );
  }, [
    requiredActivityIds,
    completedActivities,
    savedActivity,
    selectedQfActivityId,
    visibleQuadraticFormulaAttempt,
  ]);

  const isPhaseGated =
    requiredActivityIds.length > 0 && !allActivitiesComplete && !activePhase?.completed;
  const workedSource = useMemo<Extract<PhaseSection, { sectionType: "activity" }> | null>(() => {
    if (!activePhase || activePhase.phaseType !== "worked_example" || mode === "teaching") {
      return null;
    }

    const matches = activePhase.sections.filter(
      (section): section is Extract<PhaseSection, { sectionType: "activity" }> =>
        section.sectionType === "activity" &&
        ((section.content.componentKey === "graphing-explorer" &&
          section.content.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID &&
          section.content.masteryNodeId === IM3_PILOT_NODE &&
          section.content.learningEvidenceMode === "worked_example" &&
          section.content.srsEligible === false) ||
          (section.content.componentKey === "rate-of-change-calculator" &&
            section.content.stableActivityId === IM3_EQUATION_RATE_WORKED_ACTIVITY_ID &&
            section.content.masteryNodeId === IM3_EQUATION_RATE_NODE &&
            section.content.learningEvidenceMode === "worked_example" &&
            section.content.srsEligible === false) ||
          (section.content.componentKey === "graphing-explorer" &&
            section.content.stableActivityId === IM3_DOMAIN_RANGE_WORKED_ACTIVITY_ID &&
            section.content.masteryNodeId === IM3_DOMAIN_RANGE_NODE &&
            section.content.learningEvidenceMode === "worked_example" &&
            section.content.srsEligible === false) ||
          (section.content.componentKey === "graphing-explorer" &&
            section.content.stableActivityId === IM3_SYMMETRY_WORKED_ACTIVITY_ID &&
            section.content.masteryNodeId === IM3_SYMMETRY_NODE &&
            section.content.learningEvidenceMode === "worked_example" &&
            section.content.srsEligible === false) ||
          (section.content.componentKey === "graphing-explorer" &&
            section.content.stableActivityId === IM3_COMPARE_MAXIMUM_WORKED_ACTIVITY_ID &&
            section.content.masteryNodeId === IM3_COMPARE_MAXIMUM_NODE &&
            section.content.learningEvidenceMode === "worked_example" &&
            section.content.srsEligible === false) ||
          (section.content.componentKey === "fill-in-the-blank" &&
            section.content.stableActivityId === IM3_PROFIT_MODEL_WORKED_ACTIVITY_ID &&
            section.content.masteryNodeId === IM3_PROFIT_MODEL_NODE &&
            section.content.learningEvidenceMode === "worked_example" &&
            section.content.srsEligible === false) ||
          (section.content.componentKey === "fill-in-the-blank" &&
            section.content.stableActivityId === IM3_PROFIT_MAXIMUM_WORKED_ACTIVITY_ID &&
            section.content.masteryNodeId === IM3_PROFIT_MAXIMUM_NODE &&
            section.content.learningEvidenceMode === "worked_example" &&
            section.content.srsEligible === false)),
    );

    return matches.find((source) => !completedActivities.has(source.content.activityId)) ?? null;
  }, [activePhase, completedActivities, mode]);

  useEffect(() => {
    if (workedSource?.content.stableActivityId !== IM3_TEACHER_LED_ACTIVITY_ID) return;
    let active = true;
    void getSelectedWorkedAcknowledgement(workedSource.content.activityId).then((acknowledged) => {
      if (active && acknowledged) {
        setCompletedActivities(
          (previous) => new Set([...previous, workedSource.content.activityId]),
        );
      }
    });
    return () => {
      active = false;
    };
  }, [workedSource]);

  const lessonWork = useRef<HTMLDivElement>(null);
  const focusAfterAdvance = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (focusAfterAdvance.current === activePhaseNumber) {
      lessonWork.current?.focus({ preventScroll: true });
      lessonWork.current?.scrollIntoView?.({ block: "start" });
    }
    focusAfterAdvance.current = null;
  }, [activePhaseNumber]);

  const openPhase = useCallback(
    (number: number, focusWork = false) => {
      if (number !== activePhaseNumber && !confirmLeave()) return;
      if (number !== activePhaseNumber && hasPendingPractice) {
        for (const request of pendingPractice) {
          if (submissionKeys.current.get(request.activityId) === request.idempotencyKey)
            submissionKeys.current.delete(request.activityId);
        }
        setPendingPractice([]);
        setCorrections([]);
      }
      if (focusWork) focusAfterAdvance.current = number;
      setShowLessonComplete(false);
      setActivePhaseNumber(number);
    },
    [activePhaseNumber, confirmLeave, hasPendingPractice, pendingPractice],
  );

  const worked =
    activePhase?.exampleNumber !== undefined &&
    (activePhase.phaseType === "guided_practice" ||
      activePhase.phaseType === "independent_practice") &&
    phases.find(
      (phase) =>
        phase.phaseType === "worked_example" &&
        phase.exampleNumber === activePhase.exampleNumber &&
        phase.status !== "locked",
    );

  const markActivityComplete = useCallback((activityId: string) => {
    setCompletedActivities((previous) =>
      previous.has(activityId) ? previous : new Set([...previous, activityId]),
    );
  }, []);

  const restoreActivity = useCallback(
    (activityId: string) => {
      // The saved receipt confirms the previous attempt, even if its response was lost.
      submissionKeys.current.delete(activityId);
      markActivityComplete(activityId);
    },
    [markActivityComplete],
  );

  const saveQuadraticFormula = useCallback(
    async (attempt: Omit<QuadraticFormulaPendingAttempt, "state">, input: SubmitActivityInput) => {
      const { activityId, mode, pendingSubmissionId } = attempt;
      const identity = `${activityId}:${mode}`;
      const requestIdentity = `${identity}:${pendingSubmissionId}`;
      const activeAttempt = () =>
        quadraticIdentity.current === identity &&
        (!quadraticPendingIdentity.current ||
          quadraticPendingIdentity.current === pendingSubmissionId);
      if (!activeAttempt()) throw new Error("The quadratic-formula attempt is no longer active");

      const inFlight = quadraticFormulaInFlight.current.get(requestIdentity);
      if (inFlight) return inFlight;
      const saving: QuadraticFormulaSaveView = {
        ...attempt,
        state: "saving-submission",
        answers: input.answers,
      };
      setQuadraticFormulaRequests((previous) =>
        new Map(previous).set(identity, { input, view: saving }),
      );
      const updateSaveView = (view: QuadraticFormulaSaveView) => {
        setQuadraticFormulaRequests((previous) =>
          previous.get(identity)?.input === input
            ? new Map(previous).set(identity, { input, view })
            : previous,
        );
      };

      const request = (async () => {
        let result;
        try {
          result = await createServerOwnedActivitySubmission(input);
          if (!result.success) throw new Error(result.error);
          if (result.submissionId !== pendingSubmissionId) {
            throw new Error("Submission receipt does not match the pending attempt");
          }
        } catch (error) {
          updateSaveView({ ...saving, state: "retry-submission" });
          throw error;
        }

        const saved: QuadraticFormulaSaveView = {
          ...saving,
          state: "saved-awaiting-details",
          submissionId: result.submissionId,
          score: result.score,
          maxScore: result.maxScore,
        };
        updateSaveView(saved);
        if (!activeAttempt()) return;
        quadraticPendingIdentity.current = pendingSubmissionId;
        markActivityComplete(activityId);
        setQuadraticFormulaAttempt(saved);
        const details = await getQuadraticFormulaAttempt(activityId, mode);
        if (
          activeAttempt() &&
          details.state === "final" &&
          details.submissionId === pendingSubmissionId
        ) {
          setQuadraticFormulaAttempt(details);
        }
      })();
      quadraticFormulaInFlight.current.set(requestIdentity, request);
      try {
        await request;
      } finally {
        quadraticFormulaInFlight.current.delete(requestIdentity);
      }
    },
    [markActivityComplete, setQuadraticFormulaAttempt],
  );

  const handleActivitySubmit = useCallback(
    async (activityId: string, payload: unknown) => {
      if (
        workedSource?.content.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID &&
        workedSource.content.activityId === activityId
      )
        return;
      const section = activePhase?.sections.find(
        (candidate): candidate is Extract<PhaseSection, { sectionType: "activity" }> =>
          candidate.sectionType === "activity" && candidate.content.activityId === activityId,
      );
      const quadraticMode = section && getQuadraticFormulaSectionMode(section.content);
      if (quadraticMode) {
        const attempt = quadraticFormulaAttempt;
        if (
          quadraticMode === "invalid" ||
          selectedQuadraticFormula?.activityId !== activityId ||
          attempt?.state !== "pending" ||
          attempt.activityId !== activityId ||
          !isPracticeSubmissionEnvelope(payload) ||
          payload.activityId !== activityId ||
          payload.mode !== attempt.mode ||
          payload.attemptNumber !== attempt.attemptOrdinal
        ) {
          throw new Error("Submission does not match the pending quadratic-formula attempt");
        }
        const pendingId = attempt.pendingSubmissionId;
        const identity = `${activityId}:${attempt.mode}`;
        if (
          quadraticIdentity.current !== identity ||
          quadraticPendingIdentity.current !== pendingId
        ) {
          throw new Error("The quadratic-formula attempt is no longer active");
        }
        if (selectedQuadraticRequest?.view.pendingSubmissionId === pendingId) {
          throw new Error("Retry the original submission for this attempt");
        }
        const input = structuredClone({
          ...payload,
          idempotencyKey: attempt.idempotencyKey,
          pendingSubmissionId: pendingId,
        });
        return saveQuadraticFormula(attempt, input);
      }
      const idempotencyKey = submissionKeys.current.get(activityId) ?? crypto.randomUUID();
      submissionKeys.current.set(activityId, idempotencyKey);
      let input: SubmitActivityInput;
      if (isPracticeSubmissionEnvelope(payload)) {
        input = {
          activityId: payload.activityId,
          mode: payload.mode,
          answers: payload.answers,
          attemptNumber: payload.attemptNumber,
          submittedAt: payload.submittedAt,
          status: payload.status,
          parts: payload.parts,
          artifact: payload.artifact,
          interactionHistory: payload.interactionHistory,
          analytics: payload.analytics,
          studentFeedback: payload.studentFeedback,
          teacherSummary: payload.teacherSummary,
          timing: payload.timing,
          idempotencyKey,
        };
      } else {
        input = {
          activityId,
          mode: mode as PracticeMode,
          answers:
            payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {},
          attemptNumber: 1,
          status: "submitted",
          idempotencyKey,
        };
      }
      const lessonPractice = section?.content.componentKey === "lesson-1-1-practice";
      const lessonUser = section?.content.activityProps?.lessonUser;
      if (lessonPractice && typeof lessonUser === "string") input.lessonUser = lessonUser;
      // ActivityRenderer measures time on every submit. Retry the original request unchanged.
      const pending =
        lessonPractice &&
        pendingPractice.find((request) => request.idempotencyKey === idempotencyKey);
      if (lessonPractice && !pending) setPendingPractice((requests) => [...requests, input]);
      const request = pending || input;
      if (lessonPractice) setSavingPractice((requests) => [...requests, request]);
      let result;
      try {
        result = await submitActivity(request, request.lessonUser ?? studentId);
      } finally {
        if (lessonPractice)
          setSavingPractice((requests) => requests.filter((item) => item !== request));
      }
      if (
        lessonPractice &&
        (result.success ||
          result.error === LESSON_PRACTICE_CHANGED ||
          result.error === LESSON_ANSWER_CHANGED)
      ) {
        setPendingPractice((requests) => requests.filter((item) => item !== request));
      }
      if (!result.success) throw new Error(result.error);

      // A late response must not clear the key for a correction.
      if (submissionKeys.current.get(activityId) === idempotencyKey) {
        submissionKeys.current.delete(activityId);
      }
      markActivityComplete(activityId);
      return result.receipt;
    },
    [
      activePhase,
      markActivityComplete,
      studentId,
      pendingPractice,
      mode,
      quadraticFormulaAttempt,
      saveQuadraticFormula,
      selectedQuadraticFormula,
      selectedQuadraticRequest,
      workedSource,
    ],
  );

  const deliverEquationWorked = useCallback(async () => {
    if (!workedSource) return;

    const activityId = workedSource.content.activityId;
    if (autoSubmissionInFlight.current.has(activityId)) return;

    submissionKeys.current.set(activityId, `worked-example:${activityId}`);

    const payload =
      autoSubmissionPayloads.current.get(activityId) ??
      ({
        contractVersion: "practice.v1",
        activityId: toConvexActivityId(activityId),
        mode: "worked_example",
        status: "submitted",
        attemptNumber: 1,
        submittedAt: new Date().toISOString(),
        answers: {},
        parts: [],
      } satisfies PracticeSubmissionEnvelope);

    autoSubmissionPayloads.current.set(activityId, payload);
    autoSubmissionInFlight.current.add(activityId);
    setSavingWorkedActivityId(activityId);
    setAutoSubmissionErrorActivityId(null);

    try {
      const result =
        workedSource.content.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID
          ? await createServerOwnedActivitySubmission({
              activityId: payload.activityId,
              mode: payload.mode,
              status: payload.status,
              attemptNumber: payload.attemptNumber,
              submittedAt: payload.submittedAt,
              answers: payload.answers,
              parts: payload.parts,
              idempotencyKey: `worked-example:${activityId}`,
            })
          : await handleActivitySubmit(activityId, payload).then(() => ({
              success: true as const,
              submissionId: activityId,
            }));
      if (!result.success) throw new Error(result.error);
      if (workedSource.content.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID) {
        submissionKeys.current.delete(activityId);
        setCompletedActivities((prev) => new Set([...prev, activityId]));
      }
      autoSubmissionPayloads.current.delete(activityId);
      setAutoSubmissionErrorActivityId(null);
    } catch {
      const recovered =
        workedSource.content.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID &&
        (await getSelectedWorkedAcknowledgement(activityId));
      if (recovered) {
        autoSubmissionPayloads.current.delete(activityId);
        submissionKeys.current.delete(activityId);
        setCompletedActivities((prev) => new Set([...prev, activityId]));
        setAutoSubmissionErrorActivityId(null);
      } else {
        setAutoSubmissionErrorActivityId(activityId);
      }
    } finally {
      autoSubmissionInFlight.current.delete(activityId);
      setSavingWorkedActivityId(null);
    }
  }, [workedSource, handleActivitySubmit]);

  const handlePhaseStatusChange = useCallback(
    (status: "not_started" | "in_progress" | "completed" | "skipped") => {
      if ((status === "completed" || status === "skipped") && activePhase) {
        setSavedPhases((prev) => new Map(prev).set(activePhase.phaseId, status));
        if (!canAdvanceFrom.current(activePhase.phaseId)) return;
        const next = phases.find((p) => p.phaseId !== activePhase.phaseId && unfinished(p));
        if (next) {
          focusAfterAdvance.current = next.phaseNumber;
          setActivePhaseNumber((current) =>
            current === activePhase.phaseNumber ? next.phaseNumber : current,
          );
        } else {
          setShowLessonComplete(true);
          onLessonComplete?.(lessonId);
        }
      }
    },
    [activePhase, phases, lessonId, onLessonComplete],
  );

  const navPhases = phases.map((p) => ({
    phaseNumber: p.phaseNumber,
    exampleNumber: p.exampleNumber,
    disabled: !ready || (p.status === "locked" && mode !== "teaching"),
    phaseType: p.phaseType,
    label: p.exampleNumber === undefined ? p.title : (exampleActions[p.phaseType] ?? p.title),
    completed: p.completed,
    skipped: p.status === "skipped",
    isCurrent: p.phaseNumber === activePhaseNumber,
  })) satisfies PhaseNavItem[];

  const isTeachingMode = mode === "teaching";
  const activeIndex = phases.indexOf(activePhase);

  if (isLoading) {
    return (
      <LessonPageLayout
        courseKey={courseKey}
        lessonTitle={lessonTitle}
        moduleLabel={moduleLabel}
        lessonNumber={lessonNumber}
        goals={goals}
        phases={[]}
        showTeacherPreviewBadge={showTeacherPreviewBadge}
        onPhaseSelect={openPhase}
      >
        <LessonSkeleton phaseCount={phases.length || 4} />
      </LessonPageLayout>
    );
  }

  if (showLessonComplete) {
    return (
      <LessonPageLayout
        courseKey={courseKey}
        lessonTitle={lessonTitle}
        moduleLabel={moduleLabel}
        lessonNumber={lessonNumber}
        goals={goals}
        phases={navPhases}
        showTeacherPreviewBadge={showTeacherPreviewBadge}
        onPhaseSelect={openPhase}
      >
        <LessonCompleteScreen
          courseKey={courseKey}
          lessonTitle={lessonTitle}
          lessonNumber={lessonNumber}
          phasesCompleted={phases.filter((p) => p.completed).length}
          phasesSkipped={phases.filter((p) => p.status === "skipped").length}
          totalPhases={phases.length}
          nextLesson={nextLesson}
        />
      </LessonPageLayout>
    );
  }

  return (
    <>
      <LessonPageLayout
        courseKey={courseKey}
        lessonTitle={lessonTitle}
        moduleLabel={moduleLabel}
        lessonNumber={lessonNumber}
        goals={goals}
        phases={navPhases}
        showTeacherPreviewBadge={showTeacherPreviewBadge}
        help={
          lessonHelpAvailable &&
          !showTeacherPreviewBadge &&
          mode === "practice" &&
          activePhase &&
          phaseAllowsHelp(activePhase.phaseType) && (
            <LessonChatbot lessonId={lessonId} phaseNumber={activePhase.phaseNumber} />
          )
        }
        onPhaseSelect={openPhase}
      >
        <div ref={lessonWork} id="lesson-work" tabIndex={-1} className="space-y-6">
          {mode === "practice" && reviewPhaseId !== undefined && (
            <div>
              {/* Use document navigation to keep the warning for unsaved work. */}
              <a
                className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
                href={studentSkillsPath}
              >
                Back to My skills
              </a>
              {!reviewPhase && (
                <p role="status">
                  You cannot open this example now. Check your current lesson with your teacher.
                </p>
              )}
            </div>
          )}
          {prerequisite && (
            <a
              href={prerequisite}
              className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
            >
              Practice earlier skills
            </a>
          )}
          {!activePhase && <p role="status">This lesson is not ready yet.</p>}
          {waitingForSave && <p role="status">Saving your previous answers. Please wait.</p>}
          {activePhase && activePhase.status !== "locked" && !waitingForSave && (
            <PhaseRenderer
              phaseType={activePhase.phaseType}
              onOpenExample={worked ? () => openPhase(worked.phaseNumber, true) : undefined}
              sections={activePhase.sections.flatMap<PhaseSection>((section) => {
                if (section.sectionType !== "activity") return [section];
                const { content } = section;
                if (content.componentKey === "lesson-1-1-practice") {
                  // Each correction needs protection until the save request takes over.
                  const onCorrectionChange = (editing: boolean) =>
                    setCorrections((ids) =>
                      editing
                        ? [...ids, content.activityId]
                        : ids.filter((id) => id !== content.activityId),
                    );
                  const onOpenCheck = (index: number, href: string) =>
                    setExerciseReturn({ phaseId: activePhase.phaseId, index, href });
                  section = {
                    ...section,
                    content: {
                      ...content,
                      activityProps: {
                        ...content.activityProps,
                        onDraftStart,
                        onCorrectionChange,
                        ...(content.activityProps?.optionalCheck ? { onOpenCheck } : {}),
                      },
                    },
                  };
                  if (content.activityProps?.optionalCheck) return [section];
                }
                if (
                  !savedActivity ||
                  section.content.activityId !== savedActivity.activityId ||
                  completedActivities.has(savedActivity.activityId)
                ) {
                  return [section];
                }

                const allCorrect = savedActivity.score === savedActivity.maxScore;
                const result = `Saved result · ${outcomeText(savedActivity.score, savedActivity.maxScore)}.`;
                const notice = {
                  id: section.id + "-saved",
                  sequenceOrder: section.sequenceOrder,
                  sectionType: "callout" as const,
                  content: {
                    variant: "remember" as const,
                    text: allCorrect ? result : result + " Try again or mark this phase complete.",
                  },
                };
                return allCorrect ? [notice] : [notice, section];
              })}
              lessonId={lessonId}
              phaseNumber={activePhase.phaseNumber}
              mode={mode}
              onActivitySubmit={handleActivitySubmit}
              quadraticFormulaAttempt={visibleQuadraticFormulaAttempt}
              quizSubmission={quizSubmission}
              onActivityRestore={
                mode !== "teaching" && !showTeacherPreviewBadge ? restoreActivity : undefined
              }
            />
          )}

          {visibleQuadraticFormulaAttempt?.state === "retry-submission" &&
            selectedQuadraticRequest && (
              <Button
                className="min-h-11"
                type="button"
                onClick={() =>
                  void saveQuadraticFormula(
                    visibleQuadraticFormulaAttempt,
                    selectedQuadraticRequest.input,
                  ).catch(() => undefined)
                }
              >
                Try submit again
              </Button>
            )}
          {selectedQuadraticFormula && visibleQuadraticFormulaAttempt?.state === "no_attempt" && (
            <Button className="min-h-11" type="button" onClick={() => void startQuadraticFormula()}>
              Start activity
            </Button>
          )}
          {selectedQuadraticFormula &&
            (visibleQuadraticFormulaAttempt?.state === "final" ||
              visibleQuadraticFormulaAttempt?.state === "saved-awaiting-details") && (
              <Button
                className="min-h-11"
                type="button"
                onClick={() => void startQuadraticFormula()}
              >
                Start next attempt
              </Button>
            )}
          {selectedQuadraticFormula &&
            visibleQuadraticFormulaAttempt?.state === "saved-awaiting-details" && (
              <Button
                variant="outline"
                className="min-h-11 border-current"
                type="button"
                onClick={() =>
                  void getQuadraticFormulaAttempt(
                    selectedQuadraticFormula.activityId,
                    selectedQuadraticFormula.mode,
                  ).then((result) => {
                    if (
                      quadraticIdentity.current ===
                        `${selectedQuadraticFormula.activityId}:${selectedQuadraticFormula.mode}` &&
                      (!quadraticPendingIdentity.current ||
                        quadraticPendingIdentity.current ===
                          visibleQuadraticFormulaAttempt.pendingSubmissionId) &&
                      result.state === "final" &&
                      result.submissionId === visibleQuadraticFormulaAttempt.submissionId
                    )
                      setQuadraticFormulaAttempt(result);
                  })
                }
              >
                Retry result details
              </Button>
            )}
          {quadraticStartMessage?.identity === selectedQfIdentity && (
            <p role="alert">{quadraticStartMessage.message}</p>
          )}

          {workedSource && autoSubmissionErrorActivityId !== workedSource.content.activityId && (
            <button
              type="button"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              disabled={savingWorkedActivityId === workedSource.content.activityId}
              onClick={() => void deliverEquationWorked()}
            >
              {savingWorkedActivityId === workedSource.content.activityId
                ? "Saving your review…"
                : "I reviewed this worked example"}
            </button>
          )}

          {autoSubmissionErrorActivityId === workedSource?.content.activityId && (
            <div className="flex items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm">
              <p role="alert">We could not save your progress.</p>
              <button
                type="button"
                className="underline"
                onClick={() => void deliverEquationWorked()}
              >
                Try again
              </button>
            </div>
          )}

          {hasPendingPractice &&
            activePhase?.sections.map((section) => {
              if (section.sectionType !== "activity" || section.optionalExample === undefined)
                return null;
              const id = section.content.activityId;
              const editing = corrections.includes(id);
              if (!editing && !pendingPractice.some((request) => request.activityId === id))
                return null;
              return (
                <div key={section.id} className="flex flex-wrap items-center gap-2">
                  <p role="status">
                    {savingPractice.some((request) => request.activityId === id)
                      ? "Saving your answers."
                      : editing
                        ? "Submit or discard your correction to continue."
                        : "Try to save your answers again to continue."}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11"
                    onClick={() => {
                      const panel = document.getElementById("optional-" + id);
                      if (panel instanceof HTMLDetailsElement) {
                        panel.open = true;
                        panel.querySelector("summary")?.focus();
                      }
                    }}
                  >
                    Open Example {section.optionalExample}
                  </Button>
                </div>
              );
            })}
          {!isTeachingMode && activePhase && (
            <PhaseCompleteButton
              key={`${lessonId}-${activePhase.phaseId}-${activePhase.completed}`}
              lessonId={lessonId}
              phaseNumber={activePhase.phaseNumber}
              phaseType={activePhase.phaseType}
              initialStatus={
                activePhase.status === "skipped"
                  ? "skipped"
                  : activePhase.completed
                    ? "completed"
                    : "not_started"
              }
              disabled={activePhase.status === "locked" || hasPendingPractice || waitingForSave}
              activityIncomplete={isPhaseGated}
              onStatusChange={handlePhaseStatusChange}
            />
          )}
          {!isTeachingMode && activePhase && !unfinished(activePhase) && (
            <nav aria-label="Review phases" className="flex max-w-sm flex-wrap gap-3">
              {[
                { label: "Previous", phase: navPhases[activeIndex - 1] },
                { label: "Next", phase: navPhases[activeIndex + 1] },
              ].map(({ label, phase }) => (
                <Button
                  key={label}
                  type="button"
                  variant={label === "Previous" ? "outline" : "default"}
                  className="min-h-11 flex-1"
                  disabled={!phase || phase.disabled}
                  onClick={() => {
                    if (!phase || phase.disabled) return;
                    openPhase(phase.phaseNumber, true);
                  }}
                >
                  {label}
                </Button>
              ))}
              {!phases.some(unfinished) && (
                <Button
                  type="button"
                  className="min-h-11 basis-full"
                  disabled={!ready || hasPendingPractice || waitingForSave}
                  onClick={() => {
                    if (confirmLeave()) setShowLessonComplete(true);
                  }}
                >
                  Lesson summary
                </Button>
              )}
            </nav>
          )}
        </div>
        {activePhase && activePhase.status !== "locked" && (
          <LessonChecks
            key={lessonId}
            checks={checks}
            savedPracticeBase={savedPracticeBase}
            returnId="lesson-work"
            exerciseReturn={
              exerciseReturn?.phaseId === activePhase.phaseId ? exerciseReturn : undefined
            }
          />
        )}
      </LessonPageLayout>
    </>
  );
}
