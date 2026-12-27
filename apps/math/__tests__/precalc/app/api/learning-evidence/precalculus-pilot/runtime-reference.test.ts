import { describe, expect, it } from "vitest";
import { getFunctionName } from "convex/server";
import { internal } from "@/convex/_generated/api";

describe("selected Topic 1.1 evidence runtime reference", () => {
  it("targets the selected AP evidence handler in the unified app", () => {
    expect(getFunctionName(internal.precalc.selectedLearningEvidence.submitRouted)).toBe(
      "precalc/selectedLearningEvidence:submitRouted",
    );
  });
});
