import { ReactNode } from "react";
import { getPhaseDisplayInfo, type PhaseType } from "@math-platform/activity-runtime/phase-types";

export interface PhaseContainerProps {
  phaseType: PhaseType;
  children: ReactNode;
}

// Maps phaseType bgColor tokens (Tailwind) to matching border color
const borderColorMap: Record<string, string> = {
  "bg-blue-50": "border-blue-200",
  "bg-purple-50": "border-purple-200",
  "bg-amber-50": "border-amber-200",
  "bg-yellow-50": "border-yellow-200",
  "bg-green-50": "border-green-200",
  "bg-cyan-50": "border-cyan-200",
  "bg-indigo-50": "border-indigo-200",
  "bg-red-50": "border-red-200",
  "bg-pink-50": "border-pink-200",
  "bg-gray-50": "border-gray-200",
};

/**
 * Renders a phase container with phase-type-specific background and border colors.
 *
 * @param {PhaseContainerProps} props - Phase container configuration.
 * @returns {JSX.Element} A styled phase section container.
 */
export function PhaseContainer({ phaseType, children }: PhaseContainerProps) {
  const { label, color, bgColor } = getPhaseDisplayInfo(phaseType);
  const borderColor = borderColorMap[bgColor] ?? "border-border";

  return (
    <section
      aria-label={`${label} phase`}
      className={`my-6 rounded-lg border ${bgColor} ${borderColor} p-6 text-foreground dark:border-border dark:bg-card [&_.katex]:!text-foreground`}
    >
      <div className={`flex items-center gap-2 mb-4`}>
        <span
          className={`text-xs font-semibold uppercase tracking-widest font-mono-num ${color} dark:text-foreground`}
        >
          {label}
        </span>
      </div>
      <div>{children}</div>
    </section>
  );
}
