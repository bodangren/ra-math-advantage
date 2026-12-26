export const SKIPPABLE_PHASE_TYPES = ['explore', 'discourse'] as const;
export type SkippablePhaseType = typeof SKIPPABLE_PHASE_TYPES[number];

/**
 * Checks if skippable phase type
 * @param phaseType - phase type
 * @returns True if the condition is met
 */
export function isSkippablePhaseType(phaseType: string | undefined): boolean {
  return SKIPPABLE_PHASE_TYPES.includes(phaseType as SkippablePhaseType);
}
