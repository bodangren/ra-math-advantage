import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { changeRecovery } from "./change-recovery";
import { ratesRecovery } from "./rates-recovery";
import { tangentRecovery } from "./tangent-recovery";
import { polynomialsRecovery } from "./polynomials-recovery";

// Several incorrect parts can point to the same operation.
export function recoveryChecks(row: number, missed: string[]) {
  const checks: Omit<LessonCheck, "entry">[] = [];
  for (const part of missed) {
    const check =
      changeRecovery(row, part) ??
      ratesRecovery(row, part) ??
      polynomialsRecovery(row, part) ??
      tangentRecovery(row, part);
    if (check && !checks.some((c) => c.title === check.title)) {
      const { title, earlierLesson, step, retry, returnTask } = check;
      checks.push({ title, earlierLesson, step, retry, returnTask });
    }
  }
  return checks;
}
