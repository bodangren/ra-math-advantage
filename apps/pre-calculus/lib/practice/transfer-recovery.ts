import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { changeRecovery } from "./change-recovery";
import { ratesRecovery } from "./rates-recovery";
import { tangentRecovery } from "./tangent-recovery";
import { rationalRecovery } from "./rational-recovery";
import { transformationsRecovery } from "./transformations-recovery";
import { selectionRecovery } from "./selection-recovery";
import { modelingRecovery } from "./modeling-recovery";
import { graphsRecovery } from "./graphs-recovery";
import { zerosRecovery } from "./zeros-recovery";
import { tailsRecovery } from "./tails-recovery";
import { sequencesRecovery } from "./sequences-recovery";
import { exponentsRecovery } from "./exponents-recovery";
import { fitRecovery } from "./fit-recovery";
import { compositionRecovery } from "./composition-recovery";
import { logarithmsRecovery } from "./logarithms-recovery";
import { logsolveRecovery } from "./logsolve-recovery";
import { semilogRecovery } from "./semilog-recovery";
import { periodicRecovery } from "./periodic-recovery";
import { circleRecovery } from "./circle-recovery";
import { wavesRecovery } from "./waves-recovery";
import { inverseRecovery } from "./inverse-recovery";
import { identitiesRecovery } from "./identities-recovery";
import { polarRecovery } from "./polar-recovery";
import { motionRecovery } from "./motion-recovery";
import { conicsRecovery, vertexHeight } from "./conics-recovery";
import { vectorsRecovery } from "./vectors-recovery";
import { matricesRecovery } from "./matrices-recovery";
import { representationsRecovery } from "./representations-recovery";
import { polynomialsRecovery } from "./polynomials-recovery";

// Several incorrect parts can point to the same operation.
export function recoveryChecks(row: number, missed: string[], attempt = 1) {
  const checks: Omit<LessonCheck, "entry">[] = [];
  // On parabola questions only x is squared. Check the added constant before k.
  const parabola = row === 932 && attempt % 4 === 3;
  for (const part of missed) {
    if (parabola && part === "k") continue;
    const check =
      changeRecovery(row, part) ??
      ratesRecovery(row, part) ??
      polynomialsRecovery(row, part) ??
      rationalRecovery(row, part) ??
      representationsRecovery(row, part) ??
      transformationsRecovery(row, part) ??
      selectionRecovery(row, part) ??
      modelingRecovery(row, part) ??
      graphsRecovery(row, part) ??
      zerosRecovery(row, part) ??
      tailsRecovery(row, part) ??
      sequencesRecovery(row, part) ??
      exponentsRecovery(row, part) ??
      fitRecovery(row, part) ??
      compositionRecovery(row, part) ??
      logarithmsRecovery(row, part) ??
      logsolveRecovery(row, part) ??
      semilogRecovery(row, part) ??
      periodicRecovery(row, part) ??
      circleRecovery(row, part) ??
      wavesRecovery(row, part) ??
      inverseRecovery(row, part) ??
      identitiesRecovery(row, part) ??
      polarRecovery(row, part) ??
      motionRecovery(row, part) ??
      conicsRecovery(row, part) ??
      vectorsRecovery(row, part) ??
      matricesRecovery(row, part) ??
      tangentRecovery(row, part);
    if (check && !checks.some((c) => c.title === check.title)) {
      const { title, earlierLesson, step, retry, returnTask } = check;
      checks.push({ title, earlierLesson, step, retry, returnTask });
    }
  }
  if (parabola && missed.includes("k")) checks.push(vertexHeight);
  return checks;
}
