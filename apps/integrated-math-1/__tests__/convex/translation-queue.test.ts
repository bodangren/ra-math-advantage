import { beforeEach, describe, expect, it, vi } from "vitest";
import { projectIM1VerbalToNumerical } from "@math-platform/math-content/knowledge-space";
import { IM1_TRANSLATION_NODE_ID as nodeId } from "@/convex/activities";
import { resolveDailyPracticeQueue } from "@/convex/queue/queue";

const publication = vi.hoisted(() => ({ ready: false }));
vi.mock("@/convex/activities", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/convex/activities")>()),
  isTranslationPilotReady: () => publication.ready,
}));

const variant = `${nodeId}.independent_practice`;
const legacy = "im1-verbal-to-numerical";
const studentId = "student-1";
const asOfDate = "2026-09-07T00:00:00.000Z";
type Row = Record<string, unknown>;

function context(problemFamilyId = variant) {
  const rows: Record<string, Row[]> = {
    srs_cards: [
      {
        _id: "card-1",
        studentId,
        problemFamilyId,
        objectiveId: nodeId,
        state: "review",
        dueDate: asOfDate,
        stability: 2,
        difficulty: 5,
        reps: 1,
        lapses: 0,
        elapsedDays: 1,
        scheduledDays: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    ],
    objective_policies: [
      { courseKey: "integrated-math-1", standardId: "standard", policy: "essential" },
    ],
    competency_standards: [{ _id: "standard", code: nodeId }],
    practice_items: [
      {
        activityId: "activity-1",
        practiceItemId: variant,
        problemFamilyId: variant,
        variantLabel: "independent_practice",
      },
    ],
    activities: [
      {
        _id: "activity-1",
        stableActivityId: variant,
        masteryNodeId: nodeId,
        learningEvidenceMode: "independent_practice",
        componentKey: "fill-in-the-blank",
        generatorSeed: 1103,
        generatorDifficulty: 1,
        approval: { status: "approved" },
        srsEligible: true,
        props: { expectedAnswer: "private stale answer" },
      },
    ],
  };
  const db = {
    get: async (id: string) =>
      Object.values(rows)
        .flat()
        .find((row) => row._id === id) ?? null,
    query: (table: string) => ({
      withIndex(_name: string, build: (q: unknown) => void) {
        let matches = [...rows[table]];
        const q = {
          eq(field: string, value: unknown) {
            matches = matches.filter((row) => row[field] === value);
            return q;
          },
        };
        build(q);
        return {
          take: async (count: number) => matches.slice(0, count),
          collect: async () => matches,
          first: async () => matches[0] ?? null,
        };
      },
    }),
  };
  return { rows, load: () => resolveDailyPracticeQueue({ db } as never, { studentId, asOfDate }) };
}

describe("IM1 translation daily queue boundary", () => {
  beforeEach(() => {
    publication.ready = true;
  });

  it.each([variant, legacy])(
    "resolves a due card with key %s without changing its identity",
    async (key) => {
      const { load } = context(key);
      const queue = await load();
      expect(queue).toHaveLength(1);
      expect(queue[0]).toMatchObject({
        card: { cardId: "card-1", objectiveId: nodeId, variantKey: key },
        activityId: "activity-1",
        mode: "independent_practice",
        stableActivityId: variant,
      });
      expect(queue[0].props).toEqual(
        projectIM1VerbalToNumerical(
          { nodeId, seed: 1103, difficulty: 1 },
          "independent_practice",
          variant,
        ).props,
      );
    },
  );

  it.each([variant, legacy])("requires curriculum approval and readiness for %s", async (key) => {
    publication.ready = false;
    expect(await context(key).load()).toEqual([]);
  });

  it.each([
    ["srs_cards", { dueDate: "2026-09-08T00:00:00.000Z" }],
    ["objective_policies", { policy: "triaged" }],
    ["objective_policies", { courseKey: "another-course" }],
    ["practice_items", { practiceItemId: "other" }],
    ["practice_items", { variantLabel: "guided_practice" }],
    ["practice_items", { activityId: "absent" }],
    ["activities", { approval: { status: "unreviewed" } }],
    ["activities", { srsEligible: false }],
    ["activities", { masteryNodeId: undefined, stableActivityId: undefined }],
    ["activities", { masteryNodeId: "other" }],
    [
      "activities",
      { stableActivityId: `${nodeId}.guided_practice`, learningEvidenceMode: "guided_practice" },
    ],
  ] as const)("omits unavailable or mismatched work in %s %j", async (table, change) => {
    const { load, rows } = context();
    Object.assign(rows[table][0], change);
    expect(await load()).toEqual([]);
  });

  it("does not use an unrelated activity that shares the legacy key", async () => {
    const { load, rows } = context(legacy);
    rows.practice_items[0].problemFamilyId = legacy;
    expect(await load()).toEqual([]);
  });

  it("does not treat similar variant names as the Independent pilot", async () => {
    const { load, rows } = context(legacy + "-other");
    rows.practice_items[0].problemFamilyId = legacy + "-other";
    expect(await load()).toEqual([]);
  });

  it("does not choose between duplicate practice links", async () => {
    const { load, rows } = context();
    rows.practice_items.push({ ...rows.practice_items[0], activityId: "other" });
    expect(await load()).toEqual([]);
  });

  it("does not offer reviews that cannot update a unique card", async () => {
    const { load, rows } = context();
    rows.srs_cards.push({ ...rows.srs_cards[0], _id: "older", problemFamilyId: legacy });
    expect(await load()).toEqual([]);
  });

  it("does not use the legacy family for another objective", async () => {
    const { load, rows } = context(legacy);
    rows.srs_cards[0].objectiveId = "other";
    rows.competency_standards[0].code = "other";
    expect(await load()).toEqual([]);
  });
});
