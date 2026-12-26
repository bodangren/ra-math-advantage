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
      { courseKey: "integrated-math-1", masteryNodeId: nodeId, policy: "supporting", priority: 1 },
    ],
    competency_standards: [],
    activity_submissions: [],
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
          order(direction: string) {
            if (direction === "desc") matches.reverse();
            return this;
          },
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
        objectivePriority: "supporting",
        card: { cardId: "card-1", objectiveId: nodeId, variantKey: key },
        activityId: "activity-1",
        mode: "independent_practice",
        attemptNumber: 1,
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

  it.each([variant, legacy])(
    "offers the same fresh translation on scheduled visits for %s",
    async (key) => {
      const { load, rows } = context(key);
      const history = rows.activity_submissions;
      const prior = {
        _id: "prior",
        userId: studentId,
        activityId: "activity-1",
        attemptOrdinal: 1,
        score: 0,
        maxScore: 1,
        submissionData: {
          mode: "independent_practice",
          rawResponse: "17 * 25 - 7",
          seed: 1103,
          difficulty: 1,
          hintsUsed: 0,
          revealStepsSeen: 0,
        },
      };
      history.push(
        prior,
        { ...prior, userId: "different", attemptOrdinal: 10 },
        { ...prior, activityId: "elsewhere", attemptOrdinal: 12 },
      );
      const [fresh] = await load();
      expect(fresh).toMatchObject({
        attemptNumber: 2,
        props: projectIM1VerbalToNumerical(
          { nodeId, seed: 1121, difficulty: 1 },
          "independent_practice",
          variant,
        ).props,
      });
      expect(fresh).not.toHaveProperty("seed");
      expect(JSON.stringify(fresh.props)).not.toContain("correctAnswer");
      expect(await load()).toEqual([fresh]);
      history.push({
        ...prior,
        _id: "last",
        attemptOrdinal: 96,
        submissionData: { ...prior.submissionData, seed: 1846 },
      });
      expect(await load()).toEqual([]);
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

  it.each(["6.EE.A.1", "6.EE.A.2", nodeId])(
    "cannot use standard %s to schedule translation",
    async (code) => {
      const { load, rows } = context();
      rows.competency_standards.push({ _id: "standard", code });
      rows.objective_policies = [
        {
          courseKey: "integrated-math-1",
          standardId: "standard",
          policy: "essential",
          priority: 1,
        },
      ];
      expect(await load()).toEqual([]);
    },
  );

  it("keeps a standard review separate from the skill review", async () => {
    const { load, rows } = context();
    const code = "A-REI.B.3";
    rows.competency_standards.push({ _id: "standard", code });
    const policy = {
      courseKey: "integrated-math-1",
      standardId: "standard",
      policy: "extension",
      priority: 1,
    };
    rows.objective_policies.push(policy);
    rows.srs_cards.push({
      ...rows.srs_cards[0],
      _id: "card-2",
      objectiveId: code,
      problemFamilyId: "equations",
    });
    rows.practice_items.push({ problemFamilyId: "equations", activityId: "activity-2" });
    rows.activities.push({ _id: "activity-2", componentKey: "equation", props: {} });
    const queue = await load();
    expect(queue).toHaveLength(2);
    expect(
      Object.fromEntries(queue.map((item) => [item.card.objectiveId, item.objectivePriority])),
    ).toEqual({
      [code]: "extension",
      [nodeId]: "supporting",
    });
    policy.policy = "triaged";
    expect((await load()).map((item) => item.card.objectiveId)).toEqual([nodeId]);
  });

  it("withholds the skill without a single valid policy", async () => {
    const { load, rows } = context();
    const policy = rows.objective_policies.pop()!;
    expect(await load()).toEqual([]);
    rows.objective_policies.push({ ...policy, policy: "unknown" });
    expect(await load()).toEqual([]);
    rows.objective_policies = [{ ...policy, policy: "triaged" }, policy];
    expect(await load()).toEqual([]);
  });

  it("does not schedule Guided work even when its card, link and activity match", async () => {
    const guided = nodeId + ".guided_practice";
    const { load, rows } = context(guided);
    Object.assign(rows.practice_items[0], {
      practiceItemId: guided,
      problemFamilyId: guided,
      variantLabel: "guided_practice",
    });
    Object.assign(rows.activities[0], {
      stableActivityId: guided,
      learningEvidenceMode: "guided_practice",
    });
    expect(await load()).toEqual([]);
  });

  it("finds the scheduled translation after the first hundred unrelated cards", async () => {
    const { load, rows } = context();
    rows.srs_cards.unshift(
      ...Array.from({ length: 100 }, (_, i) => ({
        ...rows.srs_cards[0],
        _id: "old-" + i,
        objectiveId: "other-" + i,
      })),
    );
    expect((await load()).map((item) => item.card.cardId)).toEqual(["card-1"]);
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
    rows.competency_standards.push({ _id: "standard", code: "other" });
    rows.objective_policies.push({
      courseKey: "integrated-math-1",
      standardId: "standard",
      policy: "essential",
      priority: 1,
    });
    expect(await load()).toEqual([]);
  });
});
