"use client";

import React from "react";
import { RateOfChangeCalculator } from "@math-platform/activity-components/roc";
import type { RateOfChangeCalculatorProps } from "@/lib/activities/schemas/rate-of-change-calculator.schema";

export interface RateOfChangeCalculatorActivityProps extends RateOfChangeCalculatorProps {
  activityId: string;
  mode: "teaching" | "guided" | "practice";
  onSubmit?: (payload: unknown) => void | Promise<void>;
  rateSaved?: boolean;
  onComplete?: () => void;
}

/**
 * Renders a rate-of-change calculator activity for various source types.
 *
 * @param {RateOfChangeCalculatorActivityProps} props - Activity configuration with source type, data, and interval.
 * @returns {JSX.Element} A rate-of-change calculator activity.
 */
export function RateOfChangeCalculatorActivity({
  activityId,
  mode,
  sourceType,
  data,
  interval,
  rateSaved,
  onSubmit,
  onComplete,
}: RateOfChangeCalculatorActivityProps) {
  const handleSubmit = (payload: unknown) => {
    return onSubmit?.({ ...(payload as Record<string, unknown>), activityId });
  };

  return (
    <RateOfChangeCalculator
      activityId={activityId}
      mode={mode}
      sourceType={sourceType}
      data={data}
      interval={interval}
      rateSaved={rateSaved}
      onSubmit={handleSubmit}
      onComplete={onComplete}
    />
  );
}
