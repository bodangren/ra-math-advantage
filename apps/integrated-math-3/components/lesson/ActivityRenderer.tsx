"use client";

import type { LessonActivitySubmitResult } from "@/lib/activities/submission";
import React, { useCallback, Suspense, useMemo } from "react";
import { LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";
import { getActivityComponent } from "@/lib/activities/registry";
import { usePracticeTiming } from "@/components/practice-timing";
import {
  practiceSubmissionEnvelopeSchema,
  type PracticeSubmissionEnvelope,
} from "@math-platform/practice-core/contract";

export interface ActivityRendererProps {
  componentKey: string;
  activityId: string;
  lessonId?: string;
  phaseNumber?: number;
  mode?: "teaching" | "guided" | "practice" | "explore";
  onSubmit?: (payload: unknown) => LessonActivitySubmitResult | Promise<LessonActivitySubmitResult>;
  onComplete?: () => void;
  onSubmissionRestored?: () => void;
  /** Optional activity-specific configuration props (e.g. equation, questions,
   *  template). Forwarded to the registered activity component via spread, so
   *  authored/previewed content reaches the same rendering path a student sees. */
  activityProps?: Record<string, unknown>;
}

/**
 * Delegates to the activity registry by componentKey.
 * Shows a placeholder if the component is not yet registered.
 * In student contexts (mode !== 'teaching'), injects timing telemetry
 * into practice.v1 submission envelopes.
 */
export function ActivityRenderer({
  componentKey,
  activityId,
  mode = "practice",
  onSubmit,
  onComplete,
  onSubmissionRestored,
  activityProps,
}: ActivityRendererProps) {
  const isStudentContext = mode !== "teaching";
  const { getTiming } = usePracticeTiming();

  const handleSubmit = useCallback(
    (payload: unknown) => {
      const parsed = practiceSubmissionEnvelopeSchema.safeParse(payload);
      if (isStudentContext && parsed.success && !parsed.data.timing) {
        const timing = getTiming();
        if (timing) {
          const timedPayload: PracticeSubmissionEnvelope = {
            ...parsed.data,
            timing,
          };
          return onSubmit?.(timedPayload);
        }
      }
      return onSubmit?.(payload);
    },
    [isStudentContext, getTiming, onSubmit],
  );

  const ActivityComponent = useMemo(() => getActivityComponent(componentKey), [componentKey]);

  if (!ActivityComponent) {
    return (
      <div className="my-4 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
        <p className="text-sm text-yellow-700">This activity is not available.</p>
      </div>
    );
  }

  return (
    <div className="my-4">
      <Suspense
        fallback={<div className="p-4 text-sm text-muted-foreground">Loading activity…</div>}
      >
        {React.createElement(ActivityComponent, {
          ...(activityProps ?? {}),
          activityId,
          mode,
          ...(componentKey === LESSON11_COMPONENT ? { key: activityId, onSubmissionRestored } : {}),
          onSubmit: handleSubmit,
          onComplete,
        })}
      </Suspense>
    </div>
  );
}
