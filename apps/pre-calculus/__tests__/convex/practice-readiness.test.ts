import { expect, it } from "vitest";
import type { Id } from "@/convex/_generated/dataModel";
import type { QueryCtx } from "@/convex/_generated/server";
import { getPracticeReadiness } from "@/convex/learningEvidence";
import { PRECALCULUS_PILOT_NODE_ID } from "@/lib/learning-evidence/precalc-pilot";

const learnerId = "learner" as Id<"profiles">;
const target = "math.precalc.skill.1.2.compare-rates-of-change-across-intervals";
const prerequisite = "math.precalc.skill.1.2.compute-and-interpret-average-rate-of-change";
const now = Date.parse("2026-09-07T00:00:00Z");
function context(
  introduced: boolean,
  reviewed: boolean,
  sourceId = prerequisite,
  families = ["guided_practice", "independent_practice"],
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
                      problemFamilyId: `${sourceId}.${mode}`,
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

it("keeps the reviewed extrema prerequisite blocked with old Guided work and one Independent family", async () => {
  const extrema = "math.precalc.skill.1.4.identify-relative-and-absolute-extrema-from-graphs";
  await expect(
    getPracticeReadiness(context(true, true, PRECALCULUS_PILOT_NODE_ID), learnerId, extrema, now),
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
