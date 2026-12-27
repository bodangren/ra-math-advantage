import { describe, expect, it, vi } from "vitest";
import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";

import { seedPracticeItems } from "@/convex/seed/seed_practice_items";

const SEED_VARIANT_KEY = "comprehension-quiz:quadratic-vocabulary";
const ACTIVITY_ID = "im3-seed-activity-document";

type SeedResult = {
  practiceItemId: string;
  activityId: string;
  variantKey: string;
  success: boolean;
  error?: string;
};

type SeedHandler = (ctx: unknown) => Promise<SeedResult[]>;

const seedPracticeItemsHandler = (seedPracticeItems as unknown as { _handler: SeedHandler })
  ._handler;

function makeSeedContext() {
  const practiceItems: Array<Record<string, unknown>> = [];
  const insert = vi.fn(async (_tableName: string, value: Record<string, unknown>) => {
    practiceItems.push(value);
    return `practice-item-${practiceItems.length}`;
  });

  const query = vi.fn((tableName: string) => {
    if (tableName === "phase_sections") return { withIndex: () => [] };
    if (tableName === "practice_variants") {
      return {
        withIndex: (
          _indexName: string,
          callback: (q: { eq: (field: string, value: string) => unknown }) => void,
        ) => {
          let variantKey = "";
          callback({
            eq(field: string, value: string) {
              if (field === "variantKey") variantKey = value;
              return this;
            },
          });
          return {
            take: async () =>
              IM3_PROBLEM_FAMILIES.filter((family) => family.variantKey === variantKey),
            unique: async () =>
              variantKey === SEED_VARIANT_KEY
                ? IM3_PROBLEM_FAMILIES.find((family) => family.variantKey === variantKey)
                : null,
          };
        },
      };
    }

    if (tableName === "competency_standards") {
      return {
        withIndex: (
          _indexName: string,
          callback: (q: { eq: (field: string, value: string) => unknown }) => void,
        ) => {
          let code = "";
          callback({
            eq: (_field, value) => {
              code = value;
              return {};
            },
          });
          return {
            unique: async () => (code === "HSA-SSE.B.3" ? { _id: "im3-seed-standard" } : null),
          };
        },
      };
    }

    if (tableName === "activities") {
      return {
        withIndex: (index: string) => {
          expect(index).toBe("by_standard");
          return {
            take: async () => [
              {
                _id: ACTIVITY_ID,
                standardId: "im3-seed-standard",
                componentKey: "comprehension-quiz",
                srsEligible: true,
              },
            ],
          };
        },
      };
    }

    if (tableName === "practice_items") {
      return {
        withIndex: (
          _indexName: string,
          callback: (q: { eq: (field: string, value: string) => unknown }) => void,
        ) => {
          let activityId = "";
          callback({
            eq: (_field, value) => {
              activityId = value;
              return {};
            },
          });
          return {
            take: async (limit: number) =>
              practiceItems.filter((item) => item.activityId === activityId).slice(0, limit),
          };
        },
      };
    }

    throw new Error(`Unexpected seed query table: ${tableName}`);
  });

  return {
    ctx: { db: { query, insert, get: vi.fn() } },
    insert,
    practiceItems,
  };
}

describe("seedPracticeItems", () => {
  it("is idempotent when the standalone seed runs twice", async () => {
    const { ctx, insert, practiceItems } = makeSeedContext();

    const first = await seedPracticeItemsHandler(ctx);
    const second = await seedPracticeItemsHandler(ctx);
    const expected = {
      practiceItemId: `${SEED_VARIANT_KEY}:${ACTIVITY_ID}`,
      activityId: ACTIVITY_ID,
      variantKey: SEED_VARIANT_KEY,
      success: true,
    };

    expect(first).toContainEqual(expected);
    expect(second).toContainEqual(expected);
    expect(insert).toHaveBeenCalledTimes(1);
    expect(practiceItems).toHaveLength(1);
    expect(practiceItems[0]).toMatchObject({
      practiceItemId: expected.practiceItemId,
      activityId: ACTIVITY_ID,
      variantKey: SEED_VARIANT_KEY,
      legacyProblemFamilyId: SEED_VARIANT_KEY,
      migrationVersion: "kst-srs.v3.2",
      variantLabel: "Set A",
    });
  });
});
