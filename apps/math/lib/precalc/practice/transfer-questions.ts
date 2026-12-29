/** The AP Precalculus skill checks. Each skill has 12 seeds. */
import { changeTransfer } from "./change-transfer";
import { polynomialsTransfer } from "./polynomials-transfer";
import { tangentTransfer } from "./tangent-transfer";
import { rationalTransfer } from "./rational-transfer";
import { transformationsTransfer } from "./transformations-transfer";
import { selectionTransfer } from "./selection-transfer";
import { modelingTransfer } from "./modeling-transfer";
import { graphsTransfer } from "./graphs-transfer";
import { unmatchedZero, zerosTransfer } from "./zeros-transfer";
import { tailsTransfer } from "./tails-transfer";
import { sequencesTransfer } from "./sequences-transfer";
import { exponentsTransfer } from "./exponents-transfer";
import { fitTransfer } from "./fit-transfer";
import { compositionTransfer } from "./composition-transfer";
import { logarithmsTransfer } from "./logarithms-transfer";
import { logsolveTransfer } from "./logsolve-transfer";
import { semilogTransfer } from "./semilog-transfer";
import { periodicTransfer } from "./periodic-transfer";
import { circleTransfer } from "./circle-transfer";
import { wavesTransfer } from "./waves-transfer";
import { inverseTransfer } from "./inverse-transfer";
import { identitiesTransfer } from "./identities-transfer";
import { polarTransfer } from "./polar-transfer";
import { motionTransfer } from "./motion-transfer";
import { conicsTransfer } from "./conics-transfer";
import { vectorsTransfer } from "./vectors-transfer";
import { matricesTransfer } from "./matrices-transfer";
import { representationsTransfer } from "./representations-transfer";
import { ratesTransfer } from "./rates-transfer";
import type { TransferQuestion } from "./transfer-question";
import change from "../../../curriculum/precalc/skill-checks/change.json";
import rates from "../../../curriculum/precalc/skill-checks/rates.json";
import polynomials from "../../../curriculum/precalc/skill-checks/polynomials.json";
import tangent from "../../../curriculum/precalc/skill-checks/tangent.json";
import rational from "../../../curriculum/precalc/skill-checks/rational.json";
import transformations from "../../../curriculum/precalc/skill-checks/transformations.json";
import selection from "../../../curriculum/precalc/skill-checks/selection.json";
import modeling from "../../../curriculum/precalc/skill-checks/modeling.json";
import graphs from "../../../curriculum/precalc/skill-checks/graphs.json";
import zeros from "../../../curriculum/precalc/skill-checks/zeros.json";
import tails from "../../../curriculum/precalc/skill-checks/tails.json";
import sequences from "../../../curriculum/precalc/skill-checks/sequences.json";
import exponents from "../../../curriculum/precalc/skill-checks/exponents.json";
import fit from "../../../curriculum/precalc/skill-checks/fit.json";
import composition from "../../../curriculum/precalc/skill-checks/composition.json";
import logarithms from "../../../curriculum/precalc/skill-checks/logarithms.json";
import logsolve from "../../../curriculum/precalc/skill-checks/logsolve.json";
import semilog from "../../../curriculum/precalc/skill-checks/semilog.json";
import periodic from "../../../curriculum/precalc/skill-checks/periodic.json";
import circle from "../../../curriculum/precalc/skill-checks/circle.json";
import waves from "../../../curriculum/precalc/skill-checks/waves.json";
import inverse from "../../../curriculum/precalc/skill-checks/inverse.json";
import identities from "../../../curriculum/precalc/skill-checks/identities.json";
import polar from "../../../curriculum/precalc/skill-checks/polar.json";
import motion from "../../../curriculum/precalc/skill-checks/motion.json";
import conics from "../../../curriculum/precalc/skill-checks/conics.json";
import vectors from "../../../curriculum/precalc/skill-checks/vectors.json";
import matrices from "../../../curriculum/precalc/skill-checks/matrices.json";

// Reuse the written checks' exact node and lesson. No teacher content leaves the server.
export const transferSkills = Object.entries({
  ...change,
  ...rates,
  ...polynomials,
  ...tangent,
  ...rational,
  ...transformations,
  ...selection,
  ...modeling,
  ...graphs,
  ...zeros,
  ...tails,
  ...sequences,
  ...exponents,
  ...fit,
  ...composition,
  ...logarithms,
  ...logsolve,
  ...semilog,
  ...periodic,
  ...circle,
  ...waves,
  ...inverse,
  ...identities,
  ...polar,
  ...motion,
  ...conics,
  ...vectors,
  ...matrices,
}).map(([nodeId, { row, title, lesson }]) => ({
  nodeId,
  row,
  title,
  topic: lesson.slice(6),
}));
export type TransferSkill = (typeof transferSkills)[number];

export const transferSeed = (attempt: number) => (attempt - 1) % 12;

export function transferTask(
  row: number,
  attempt: number,
  saved?: { submissionData?: { parts?: { partId?: unknown }[] } },
): TransferQuestion {
  const seed = transferSeed(attempt);
  // Use each seed once per question type. Older 776 attempts always started with "real".
  // Only a stored attempt can select the old question. Never infer it from incoming answers.
  if (row === 776 && saved?.submissionData?.parts?.[0]?.partId !== "real") {
    const firstCycle = (attempt - 1) % 24 < 12;
    if ((attempt % 2 === 0) === firstCycle) return unmatchedZero(seed);
  }
  const task =
    changeTransfer(row, seed) ??
    ratesTransfer(row, seed) ??
    polynomialsTransfer(row, seed) ??
    rationalTransfer(row, seed) ??
    representationsTransfer(row, seed) ??
    transformationsTransfer(row, seed) ??
    selectionTransfer(row, seed) ??
    modelingTransfer(row, seed) ??
    graphsTransfer(row, seed) ??
    zerosTransfer(row, seed) ??
    tailsTransfer(row, seed) ??
    sequencesTransfer(row, seed) ??
    exponentsTransfer(row, seed) ??
    fitTransfer(row, seed) ??
    compositionTransfer(row, seed) ??
    logarithmsTransfer(row, seed) ??
    logsolveTransfer(row, seed) ??
    semilogTransfer(row, seed) ??
    periodicTransfer(row, seed) ??
    circleTransfer(row, seed) ??
    wavesTransfer(row, seed) ??
    inverseTransfer(row, seed) ??
    identitiesTransfer(row, seed) ??
    // The original six-part polar check put the ray immediately after the marked radius.
    polarTransfer(row, seed, saved?.submissionData?.parts?.[2]?.partId === "ray") ??
    motionTransfer(row, seed) ??
    conicsTransfer(row, seed) ??
    vectorsTransfer(row, seed) ??
    // Earlier checks had a fixed zero inverse entry or asked for only the second basis image.
    matricesTransfer(
      row,
      seed,
      row === 939
        ? saved?.submissionData?.parts?.[0]?.partId === "basis"
        : saved?.submissionData?.parts?.[2]?.partId === "first",
    ) ??
    // Only saved attempts can use the original question that supplied the coordinates.
    tangentTransfer(row, seed, saved?.submissionData?.parts?.[0]?.partId === "slope");
  if (!task) throw new Error("Unknown transfer question");
  return task;
}
