import { describe, expect, it } from "vitest";
import {
  upsertAuthoredIndependentCredit,
  withdrawAuthoredIndependentCredit,
} from "@/convex/seed/authored_practice_credit";
import { lookupVariantForScheduling } from "@/convex/srs/submissionSrs";
import type { Id } from "@/convex/_generated/dataModel";
import type { MutationCtx } from "@/convex/_generated/server";

const stableActivityId = "math.im3.lesson.2.4.example-2.independent";
const activityId = "physical-activity" as Id<"activities">;
const skillId = "math.us-hs.skill.divide-polynomials-by-using-long-division";

function fixture() {
  type Row = Record<string, unknown>;
  const rows: Record<string, Row[]> = {
    activities: [
      {
        _id: activityId,
        stableActivityId,
        componentKey: "lesson-1-1-practice",
        srsEligible: false,
        description: "Divide two polynomials",
      },
    ],
    phase_sections: [],
    practice_items: [],
    practice_variants: [],
    competency_standards: [],
  };
  const db = {
    query: (table: string) => ({
      withIndex: (
        _index: string,
        where: (q: { eq: (field: string, value: unknown) => void }) => void,
      ) => {
        let found = rows[table];
        where({
          eq(field, value) {
            found = found.filter((row) => row[field] === value);
            return this;
          },
        });
        return {
          unique: async () => {
            if (found.length > 1) throw new Error("Duplicate index match");
            return found[0] ?? null;
          },
          async *[Symbol.asyncIterator]() {
            yield* found;
          },
          take: async (n: number) => found.slice(0, n),
          first: async () => found[0] ?? null,
        };
      },
    }),
    insert: async (table: string, record: Row) =>
      rows[table].push({ ...record, _id: table + rows[table].length }),
    patch: async (id: string, changes: Row) => {
      const row = Object.values(rows)
        .flat()
        .find(({ _id }) => _id === id);
      if (!row) throw new Error("Missing fixture record");
      Object.assign(row, changes);
    },
  };
  const ctx = { db } as unknown as MutationCtx;
  return {
    ctx,
    rows,
    register: () => upsertAuthoredIndependentCredit(ctx, activityId, stableActivityId, skillId),
  };
}

describe("authored Independent credit", () => {
  it("withdraws only the IM3 variant when another course uses its key", async () => {
    const { ctx, rows, register } = fixture();
    const other = {
      _id: "another-course",
      variantKey: stableActivityId,
      courseKey: "im1",
      objectiveIds: ["other"],
    };
    rows.practice_variants.push(other);
    await register();
    await withdrawAuthoredIndependentCredit(ctx, stableActivityId, skillId);
    expect(rows.practice_variants).toMatchObject([
      { courseKey: "im1", objectiveIds: ["other"] },
      { courseKey: "im3", objectiveIds: [] },
    ]);
  });
  it("withdraws the former objective and preserves the physical and variant records", async () => {
    const { ctx, rows, register } = fixture();
    await withdrawAuthoredIndependentCredit(ctx, stableActivityId, skillId);
    expect(rows.practice_variants).toHaveLength(0);
    await register();
    const [variant] = rows.practice_variants;
    const [item] = rows.practice_items;
    await withdrawAuthoredIndependentCredit(ctx, stableActivityId, skillId);
    await withdrawAuthoredIndependentCredit(ctx, stableActivityId, skillId);
    expect(rows.practice_variants).toEqual([variant]);
    expect(variant.objectiveIds).toEqual([]);
    expect(rows.practice_items).toEqual([item]);
    expect(await lookupVariantForScheduling(ctx, activityId)).toBeNull();
  });

  it("keeps a variant with a different objective", async () => {
    const { ctx, rows, register } = fixture();
    await register();
    const before = structuredClone(rows);
    await expect(
      withdrawAuthoredIndependentCredit(ctx, stableActivityId, "another-objective"),
    ).rejects.toThrow();
    expect(rows).toEqual(before);
  });

  it("registers exactly one ordinary scheduling relation on repeated seeds", async () => {
    const { ctx, rows, register } = fixture();
    await register();
    await register();
    expect(rows.practice_items).toHaveLength(1);
    expect(rows.practice_variants).toHaveLength(1);
    expect(rows.activities[0].srsEligible).toBe(false);
    expect(rows.practice_variants[0].displayName).toBe(
      "2g: Divide polynomials by using long division",
    );
    expect(await lookupVariantForScheduling(ctx, activityId)).toMatchObject({
      variantKey: stableActivityId,
      objectiveId: skillId,
    });
  });

  it.each(["practice_items", "practice_variants"])(
    "repairs a missing matching %s row",
    async (table) => {
      const { rows, register } = fixture();
      await register();
      rows[table] = [];
      await register();
      expect(rows.practice_items).toHaveLength(1);
      expect(rows.practice_variants).toHaveLength(1);
    },
  );

  it.each([
    ["practice_variants", "objectiveIds", [skillId, "unrelated"]],
    ["practice_variants", "componentKey", "other-component"],
    ["practice_variants", "legacyProblemFamilyId", "another-variant"],
    ["practice_items", "activityId", "another-activity"],
    ["practice_items", "variantKey", "another-variant"],
    ["practice_items", "legacyProblemFamilyId", "another-variant"],
    ["practice_items", "practiceItemId", "another-item"],
  ] as const)("preserves conflicting %s.%s", async (table, field, value) => {
    const { rows, register } = fixture();
    await register();
    rows[table][0][field] = value;
    const other = table === "practice_items" ? "practice_variants" : "practice_items";
    rows[other] = [];
    const before = structuredClone(rows);
    await expect(register()).rejects.toThrow();
    expect(rows).toEqual(before);
  });

  it.each([{ masteryNodeId: "another-node" }, { learningEvidenceMode: "worked_example" }])(
    "preserves unrelated activity evidence",
    async (fields) => {
      const { rows, register } = fixture();
      Object.assign(rows.activities[0], fields);
      await expect(register()).rejects.toThrow();
      expect(rows.practice_items).toEqual([]);
      expect(rows.practice_variants).toEqual([]);
    },
  );

  it.each(["activities", "practice_items", "practice_variants"])(
    "rejects duplicate %s",
    async (table) => {
      const { rows, register } = fixture();
      await register();
      rows[table].push({ ...rows[table][0], _id: "duplicate" });
      await expect(register()).rejects.toThrow();
    },
  );

  it.each([
    ["missing-physical-id", stableActivityId, skillId, false, "lesson-1-1-practice"],
    [
      activityId,
      stableActivityId.replace("independent", "guided"),
      skillId,
      false,
      "lesson-1-1-practice",
    ],
    [activityId, stableActivityId, "unknown-skill", false, "lesson-1-1-practice"],
    [activityId, stableActivityId, skillId, true, "lesson-1-1-practice"],
    [activityId, stableActivityId, skillId, false, "some-other-component"],
  ] as const)(
    "rejects an invalid activity or objective binding",
    async (id, stableId, skill, eligible, component) => {
      const { ctx, rows } = fixture();
      Object.assign(rows.activities[0], {
        stableActivityId: stableId,
        srsEligible: eligible,
        componentKey: component,
      });
      await expect(
        upsertAuthoredIndependentCredit(ctx, id as Id<"activities">, stableId, skill),
      ).rejects.toThrow();
      expect(rows.practice_items).toEqual([]);
      expect(rows.practice_variants).toEqual([]);
    },
  );
});
