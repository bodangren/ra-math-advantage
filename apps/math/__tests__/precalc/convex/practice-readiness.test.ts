import { expect, it } from "vitest";
import type { Id } from "@/convex/_generated/dataModel";
import type { QueryCtx } from "@/convex/_generated/server";
import { getPracticeReadiness } from "@/convex/precalc/learningEvidence";
import { PRECALCULUS_PILOT_NODE_ID } from "@/lib/precalc/learning-evidence/precalc-pilot";
import type { PersistedVariantIdentity } from "@/lib/srs/v3-runtime-contract";

const learnerId = "learner" as Id<"profiles">;
const target = "math.precalc.skill.1.2.identify-least-pointwise-rate-of-change-from-graphs";
const prerequisite = "math.precalc.skill.1.2.compare-pointwise-rates-of-change-from-graphs";
const now = Date.parse("2026-09-07T00:00:00Z");
function context(
  introduced: boolean,
  reviewed: boolean,
  sourceId = prerequisite,
  families: (string | PersistedVariantIdentity)[] = ["guided_practice", "independent_practice"],
  record: Record<string, unknown> = {},
) {
  return {
    db: {
      query: (table: string) => ({
        withIndex: () => {
          const result = {
            order: () => result,
            take: async () =>
              table === "learning_evidence"
                ? introduced
                  ? [{ origin: "teacher_led", mode: "teaching", occurredAt: now, ...record }]
                  : []
                : reviewed
                  ? families.map((mode) => ({
                      ...(typeof mode === "string"
                        ? { problemFamilyId: `${sourceId}.${mode}` }
                        : mode),
                      stability: 30,
                      elapsedDays: 0,
                      lastReview: new Date(now).toISOString(),
                      difficulty: 5,
                      reps: 20,
                      lapses: 0,
                    }))
                  : [],
          };
          return result;
        },
      }),
    },
  } as unknown as QueryCtx;
}
it("requires teacher introduction", async () =>
  expect(await getPracticeReadiness(context(false, true), learnerId, target, now)).toBe(
    "awaiting_teacher_exposure",
  ));
it("blocks a reviewed prerequisite until it is proficient", async () =>
  expect(await getPracticeReadiness(context(true, false), learnerId, target, now)).toBe("blocked"));
it.each([
  {},
  { problemFamilyId: " " },
  { variantKey: `${prerequisite}.independent_practice`, legacyProblemFamilyId: "other" },
])("ignores invalid prerequisite IDs without granting credit %j", async (identity) => {
  const ctx = context(true, true, prerequisite, [identity, "independent_practice"]);
  await expect(getPracticeReadiness(ctx, learnerId, target, now)).resolves.toBe("blocked");
});
it("requires two Independent families even after strong Guided practice", async () =>
  expect(await getPracticeReadiness(context(true, true), learnerId, target, now)).toBe("blocked"));
it("accepts a teacher introduction on a skill with no prior requirements", async () =>
  expect(
    await getPracticeReadiness(context(true, false), learnerId, PRECALCULUS_PILOT_NODE_ID, now),
  ).toBe("ready"));
it.each([
  { mode: "worked_example" },
  { mode: "independent_practice" },
  { occurredAt: now + 1 },
  { gradedEvidence: { score: 1, maxScore: 1 } },
])("rejects a false teacher introduction %j", async (record) => {
  const ctx = context(true, false, prerequisite, [], record);
  expect(await getPracticeReadiness(ctx, learnerId, PRECALCULUS_PILOT_NODE_ID, now)).toBe(
    "awaiting_teacher_exposure",
  );
});

it.each([
  "1.2.compare-rates-of-change-across-intervals",
  "1.4.identify-relative-and-absolute-extrema-from-graphs",
  "1.4.describe-rate-of-change-behavior-on-intervals",
  "1.5.solve-polynomial-inequalities-using-sign-charts",
  "1.6.determine-polynomial-end-behavior-from-equations",
  "1.7.classify-rational-end-behavior-three-cases",
])("keeps %s open after introduction without requiring draft or optional work", async (skill) => {
  const nodeId = "math.precalc.skill." + skill;
  await expect(getPracticeReadiness(context(false, false), learnerId, nodeId, now)).resolves.toBe(
    "awaiting_teacher_exposure",
  );
  await expect(getPracticeReadiness(context(true, false), learnerId, nodeId, now)).resolves.toBe(
    "ready",
  );
});

it("keeps a leading term check separate from evidence of degree and leading coefficient", async () => {
  const nodeId = "math.precalc.skill.1.4.determine-end-behavior-from-leading-term";
  const source = "math.precalc.skill.1.4.identify-polynomial-degree-and-leading-coefficient";
  await expect(
    getPracticeReadiness(context(true, true, source), learnerId, nodeId, now),
  ).resolves.toBe("blocked");
});

it("keeps Topic 1.5 degree scores separate from evidence for conjugate zeros", async () => {
  const degree =
    "math.precalc.skill.1.5.determine-least-polynomial-degree-from-zeros-and-conjugate-pairs";
  const conjugates = "math.precalc.skill.1.5.apply-complex-conjugate-zeros-theorem";
  const readiness = (ctx: QueryCtx) => getPracticeReadiness(ctx, learnerId, degree, now);
  await expect(readiness(context(false, true, conjugates))).resolves.toBe(
    "awaiting_teacher_exposure",
  );
  await expect(readiness(context(true, true, degree))).resolves.toBe("blocked");
  await expect(
    readiness(context(true, true, conjugates, ["independent_practice", "independent_practice"])),
  ).resolves.toBe("blocked");
  await expect(readiness(context(true, true, conjugates))).resolves.toBe("blocked");
});
