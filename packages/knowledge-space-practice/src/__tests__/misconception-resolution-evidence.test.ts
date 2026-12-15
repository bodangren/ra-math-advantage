import { describe, expect, it } from "vitest";
import {
  buildPracticeSubmissionEnvelope,
  type PracticeSubmissionEnvelope,
  type PracticeSubmissionPart,
} from "@math-platform/practice-core/contract";
import { runRealT6Loop, type StudentMisconceptionLoopState } from "../misconception-loop";

const signError = "sign-error-in-factored-form";
const inequalityError = "inequality-direction-error";
const factoring = "skill.factor-quadratic";
const zeroProduct = "skill.apply-zero-product-property";
const inequality = "skill.solve-linear-inequality";

const affectedSkillsByMisconception = new Map([
  [signError, [factoring, zeroProduct]],
  [inequalityError, [inequality]],
]);

const verifiedSkillIdsByPart = new Map([
  ["factor", [factoring]],
  ["solve", [zeroProduct]],
  ["inequality", [inequality]],
]);

const correctPart: PracticeSubmissionPart = {
  partId: "factor",
  rawAnswer: "(x + 1)(x - 2)",
  isCorrect: true,
  hintsUsed: 0,
  revealStepsSeen: 0,
};

function makeSubmission(
  parts: PracticeSubmissionPart[] = [correctPart],
  overrides: Partial<Pick<PracticeSubmissionEnvelope, "mode" | "status">> = {},
) {
  return buildPracticeSubmissionEnvelope({
    activityId: "factoring-activity",
    mode: "independent_practice",
    status: "graded",
    answers: Object.fromEntries(parts.map((part) => [part.partId, part.rawAnswer])),
    parts,
    ...overrides,
  });
}

function applySubmission(submission: PracticeSubmissionEnvelope, streak = 2) {
  const input = {
    submission,
    state: { active: [signError, inequalityError], cleanStreaks: { [signError]: streak } },
    resolutionThreshold: 3,
    affectedSkillsByMisconception,
    verifiedSkillIdsByPart,
  };

  return runRealT6Loop(input);
}

describe("misconception resolution evidence", () => {
  it("leaves an active error in place after repeated untagged errors", () => {
    let state: StudentMisconceptionLoopState = {
      active: [signError],
      cleanStreaks: { [signError]: 0 },
    };
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      const input = {
        submission: makeSubmission([{ ...correctPart, isCorrect: false }]),
        state,
        resolutionThreshold: 3,
        affectedSkillsByMisconception,
        verifiedSkillIdsByPart,
      };
      const result = runRealT6Loop(input);
      expect(result.resolved).toEqual([]);
      state = result.updatedState;
    }
    expect(state.active).toEqual([signError]);
    expect(state.cleanStreaks[signError]).toBe(0);
  });

  it("keeps the streak for a different skill after a correct response", () => {
    const result = applySubmission(makeSubmission([{ ...correctPart, partId: "inequality" }]));
    expect(result.resolved).toEqual([]);
    expect(result.updatedState.cleanStreaks).toEqual({ [signError]: 2, [inequalityError]: 1 });
  });

  it.each([
    ["an unscored part", { isCorrect: undefined }],
    ["a hint", { hintsUsed: 1 }],
    ["a revealed step", { revealStepsSeen: 1 }],
    ["missing assistance evidence", { revealStepsSeen: undefined }],
  ] satisfies [string, Partial<PracticeSubmissionPart>][])(
    "keeps the streak when a relevant part has %s",
    (_name, part) => {
      const result = applySubmission(makeSubmission([{ ...correctPart, ...part }]));
      expect(result.resolved).toEqual([]);
      expect(result.updatedState.cleanStreaks[signError]).toBe(2);
    },
  );

  it.each([
    { mode: "guided_practice" },
    { mode: "worked_example" },
    { status: "draft" },
    { status: "submitted" },
    { status: "returned" },
  ] satisfies Partial<Pick<PracticeSubmissionEnvelope, "mode" | "status">>[])(
    "requires a final independent submission (%j)",
    (overrides) => {
      const result = applySubmission(makeSubmission([correctPart], overrides));
      expect(result.resolved).toEqual([]);
      expect(result.updatedState.cleanStreaks[signError]).toBe(2);
    },
  );

  it("requires both a verified part and the affected skill mapping", () => {
    const input = {
      submission: makeSubmission(),
      state: { active: [signError], cleanStreaks: { [signError]: 2 } },
      resolutionThreshold: 3,
    };
    for (const mapping of [{ affectedSkillsByMisconception }, { verifiedSkillIdsByPart }]) {
      const result = runRealT6Loop({ ...input, ...mapping });
      expect(result.resolved).toEqual([]);
      expect(result.updatedState.cleanStreaks[signError]).toBe(2);
    }
  });

  it("resets the streak when another affected part is incorrect", () => {
    const result = applySubmission(
      makeSubmission([correctPart, { ...correctPart, partId: "solve", isCorrect: false }]),
    );
    expect(result.resolved).toEqual([]);
    expect(result.updatedState.cleanStreaks[signError]).toBe(0);
  });

  it("keeps the streak when a clean part is paired with an assisted part on the same error", () => {
    const result = applySubmission(
      makeSubmission([correctPart, { ...correctPart, partId: "solve", hintsUsed: 1 }]),
    );
    expect(result.resolved).toEqual([]);
    expect(result.updatedState.cleanStreaks[signError]).toBe(2);
  });

  it("counts multiple clean parts as one attempt", () => {
    const result = applySubmission(
      makeSubmission([correctPart, { ...correctPart, partId: "solve" }]),
      0,
    );
    expect(result.resolved).toEqual([]);
    expect(result.updatedState.cleanStreaks[signError]).toBe(1);
  });

  it("resolves only the error covered by the clean response", () => {
    const result = applySubmission(
      makeSubmission([correctPart, { ...correctPart, partId: "inequality", isCorrect: false }]),
    );
    expect(result.resolved).toEqual([signError]);
    expect(result.active).toEqual([inequalityError]);
  });
});
