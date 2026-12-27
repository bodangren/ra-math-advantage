import { describe, expect, it, vi } from "vitest";
import {
  mapPracticeToSrsRating,
  mapPracticeToSrsRatingV31,
} from "@math-platform/practice-core/srs-rating";
import { createCard, reviewCard } from "@math-platform/srs-engine";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import {
  getStudentProficiencySummaryHandler,
  getObjectiveProficiencyHandler,
  getTeacherClassProficiencyHandler,
} from "@/convex/objectiveProficiency";
import type { Id } from "@/convex/_generated/dataModel";
import { getStudentKnowledgeStateHandler } from "@/convex/student/knowledge_state";
import * as studentKnowledgeState from "@/convex/student/knowledge_state";
import { getStudentVisualizationHandler } from "@/convex/student";
import { projectParentVisualizationHandler } from "@/convex/parent/visualization";
import prereleaseTitles from "@/curriculum/im3/skill-graph/prerelease-skill-titles.json";
import { loadFullCurriculumGraph } from "@/lib/curriculum/skill-graph-loader";
import * as skillGraphLoader from "@/lib/curriculum/skill-graph-loader";
import type { KnowledgeSpaceNode, KnowledgeSpaceEdge } from "@math-platform/knowledge-space-core";

const STUDENT_ID = "profiles_readiness_student" as Id<"profiles">;
const PARENT_ID = "profiles_readiness_parent" as Id<"profiles">;

function mockCtx(rows: Record<string, Array<Record<string, unknown>>> = {}) {
  const query = vi.fn((table: string) => {
    let selected = [...(rows[table] ?? [])];
    const chain = {
      eq(field: string, value: unknown) {
        selected = selected.filter((row) => row[field] === value);
        return chain;
      },
    };
    return {
      withIndex(_name: string, select?: (value: typeof chain) => unknown) {
        select?.(chain);
        return {
          collect: async () => selected,
          first: async () => selected[0] ?? null,
          unique: async () => selected[0] ?? null,
          take: async () => selected,
        };
      },
      collect: async () => selected,
      first: async () => selected[0] ?? null,
      unique: async () => selected[0] ?? null,
    };
  });
  return {
    runQuery: async () => [{ courseKey: "im3", status: "active" }],
    db: {
      query,
      get: vi.fn(async (id: unknown) =>
        id === "class"
          ? { _id: id, courseKey: "im3" }
          : id === STUDENT_ID
            ? { _id: STUDENT_ID, role: "student" }
            : id === PARENT_ID
              ? { _id: PARENT_ID, role: "parent" }
              : null,
      ),
    },
  };
}

describe("IM3 production readiness consumers", () => {
  const score = (isCorrect: boolean, hintsUsed = 0, revealStepsSeen = 0, slow = false) =>
    mapPracticeToSrsRating({
      parts: [{ isCorrect, hintsUsed, revealStepsSeen, misconceptionTags: [] }],
      timingFeatures: {
        hasReliableTiming: true,
        speedBand: slow ? "slow" : "expected",
        confidence: "high",
        reasons: [],
      },
    });
  const pass = score(true);
  const miss = score(false);
  const cappedHint = mapPracticeToSrsRatingV31({
    parts: [
      {
        partId: "x",
        isCorrect: true,
        hintsUsed: 1,
        revealStepsSeen: 0,
        totalRevealSteps: 3,
        misconceptionTags: [],
      },
    ],
    severityByTag: {},
  });

  it.each([
    ["three wrong answers", miss, [miss], false, false],
    ["three independent answers", pass, [pass], false, true],
    ["slow independent work", pass, [score(true, 0, 0, true)], false, true],
    ["a hinted answer", pass, [score(true, 1)], false, false],
    ["a hint with a Good rating", pass, [cappedHint], false, false],
    ["a revealed step", pass, [score(true, 0, 1)], false, false],
    ["a missing review", pass, [], false, false],
    ["a more recent error", pass, [pass, miss], false, false],
    ["a later independent success", pass, [miss, pass], false, true],
    ["a simultaneous error", pass, [pass, miss], true, false],
    ["a simultaneous pass", pass, [miss, pass], true, false],
  ] as const)(
    "reports Lesson 1.8 consistently for %s",
    async (_, firstTwo, last, tied, mastered) => {
      const objectiveId = credit.assigned["1.8-1"];
      const now = Date.now();
      const reviews: Record<string, unknown>[] = [];
      const cards = [[firstTwo], [firstTwo], last].map((history, index) => {
        const variantKey = `math.im3.lesson.1.8.example-${index + 1}.independent`;
        const _id = "card-" + index;
        let card = createCard({
          studentId: STUDENT_ID,
          objectiveId,
          variantKey,
          now: new Date(now - 1000).toISOString(),
        });
        for (const [i, result] of history.entries()) {
          const reviewedAt = !tied && i < history.length - 1 ? now - 1000 : now;
          const { rating, baseRating, timingAdjusted, reasons } = result;
          card = reviewCard(card, rating, new Date(reviewedAt).toISOString());
          reviews.push({
            studentId: STUDENT_ID,
            cardId: _id,
            reviewedAt,
            rating,
            evidence: { baseRating, timingAdjusted, reasons },
          });
        }
        // Keep a scheduled card even when its score is missing.
        if (!history.length) card = reviewCard(card, "Good", new Date(now).toISOString());
        return { ...card, _id };
      });
      const ctx = mockCtx({
        srs_cards: cards,
        srs_review_log: reviews,
        practice_variants: cards.map(({ variantKey }) => ({
          variantKey,
          objectiveIds: [objectiveId, "separate-component"],
        })),
        parent_links: [{ parentId: PARENT_ID, studentId: STUDENT_ID, status: "active" }],
      }) as never;
      const student = await getStudentKnowledgeStateHandler(ctx, { studentId: STUDENT_ID });
      expect(student.mastered.some(({ nodeId }) => nodeId === objectiveId)).toBe(mastered);
      const [{ projection: parent }] = await projectParentVisualizationHandler(ctx, {
        studentId: STUDENT_ID,
        parentProfileId: PARENT_ID,
      });
      if (mastered) {
        const title = "Solve systems involving a linear and a quadratic equation";
        expect(student.mastered[0].title).toBe(title);
        expect(parent.nodes[0].title).toBe(title);
        expect(parent.canDoSummary).toBe("Can " + title);
      }
      expect(
        parent.nodes.some((node) => node.nodeId === objectiveId && node.state === "mastered"),
      ).toBe(mastered);
      const [teacher] = await getTeacherClassProficiencyHandler(ctx, {
        classId: "class",
        studentIds: [STUDENT_ID],
      });
      expect(teacher.classProficientCount).toBe(Number(mastered));
      const objective = await getObjectiveProficiencyHandler(ctx, {
        studentId: STUDENT_ID,
        objectiveId,
      });
      const summary = await getStudentProficiencySummaryHandler(ctx, { studentId: STUDENT_ID });
      expect.soft(objective.isProficient).toBe(mastered);
      expect
        .soft(
          summary.find((row) => row.objectiveId === objectiveId)?.proficiencyLabel === "proficient",
        )
        .toBe(mastered);
    },
  );

  it.each([1, 3])(
    "updates live class retention after %i independent answers without changing proficiency",
    async (count) => {
      const objectiveId = credit.assigned["1.1-1"];
      const at = Date.parse("2026-10-01T12:00:00Z");
      const day = 86_400_000;
      const cards = [1, 7, 8].slice(0, count).map((example) => ({
        _id: "card-" + example,
        studentId: STUDENT_ID,
        objectiveId,
        variantKey: `math.im3.lesson.1.1.example-${example}.independent`,
        lastReview: new Date(at).toISOString(),
        stability: 2,
        elapsedDays: 0,
        reps: 1,
      }));
      const ctx = mockCtx({
        srs_cards: cards,
        srs_review_log: cards.map(({ _id }) => ({
          cardId: _id,
          studentId: STUDENT_ID,
          reviewedAt: at,
          rating: "Good",
          evidence: { baseRating: "Good" },
        })),
        practice_variants: cards.map(({ variantKey }) => ({
          variantKey,
          objectiveIds: [objectiveId],
        })),
      }) as never;
      const report = async (now: number) =>
        (
          await getTeacherClassProficiencyHandler(ctx, {
            classId: "class",
            studentIds: [STUDENT_ID],
            now,
          })
        )[0];
      const classProficientCount = count === 3 ? 1 : 0;
      expect(await report(at)).toMatchObject({ classProficientCount, classAvgRetention: 1 });
      expect(await report(at + 30 * day)).toMatchObject({
        classProficientCount,
        classAvgRetention: 0.47,
      });
      // A previous interval between attempts does not reduce today's assessment.
      for (const card of cards) card.elapsedDays = 30;
      expect(await report(at)).toMatchObject({ classProficientCount, classAvgRetention: 1 });
    },
  );

  it("keeps mathematical numbers in skill titles without changing the curriculum", () => {
    const raw = loadFullCurriculumGraph().nodes.find(
      (node) => node.title === "1s: Solve systems involving a linear and a quadratic equation",
    )!;
    const titles = [
      raw.title,
      "11c: Multiply 3x by 2x",
      "3x: 2y and 6x: 4y",
      "2:1 scale drawings",
      "3D distance",
    ];
    const nodes = titles.map((title, i) => (i === 0 ? raw : { ...raw, id: "number-" + i, title }));
    const display = skillGraphLoader.includeHistoricalEvidenceNodes(
      { nodes: [], edges: [] },
      { nodes, edges: [] },
      new Set(nodes.map(({ id }) => id)),
    );
    expect(display.nodes.map(({ title }) => title)).toEqual([
      "Solve systems involving a linear and a quadratic equation",
      "Multiply 3x by 2x",
      ...titles.slice(2),
    ]);
    expect(nodes.map(({ title }) => title)).toEqual(titles);
  });

  it("main handler displays historical mastery and review due without recommending a draft node", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.parse("2026-09-01T00:00:00Z"));
    const draftSkill = loadFullCurriculumGraph().nodes.find(
      (node) => node.kind === "skill" && node.reviewStatus === "draft",
    );
    expect(draftSkill).toBeDefined();
    const cards = [1, 2, 3].map((index) => ({
      _id: `srs_cards_history_${index}`,
      studentId: STUDENT_ID,
      objectiveId: draftSkill!.id,
      variantKey: `historical-${index}`,
      stability: 10,
      difficulty: 0.3,
      state: "review",
      dueDate: new Date().toISOString(),
      elapsedDays: 1,
      scheduledDays: 1,
      reps: 4,
      lapses: 0,
      lastReview: new Date().toISOString(),
    }));
    const ctx = mockCtx({
      srs_cards: cards,
      practice_variants: cards.map((card) => ({
        variantKey: card.variantKey,
        objectiveIds: [draftSkill!.id],
      })),
    });
    try {
      const mastered = await getStudentKnowledgeStateHandler(ctx as never, {
        studentId: STUDENT_ID,
      });
      expect(mastered.mastered.map((node) => node.nodeId)).toContain(draftSkill!.id);
      expect(mastered.recommendedNext).toEqual([]);
      vi.setSystemTime(Date.parse("2026-12-10T00:00:00Z"));
      const decayed = await getStudentKnowledgeStateHandler(ctx as never, {
        studentId: STUDENT_ID,
      });
      expect(decayed.reviewDue.map((node) => node.nodeId)).toContain(draftSkill!.id);
    } finally {
      vi.useRealTimers();
    }
  });

  it("main handler changes an approved target from blocked to ready after prerequisite mastery", async () => {
    const node = (id: string): KnowledgeSpaceNode => ({
      id,
      kind: "skill",
      title: id,
      domain: "test",
      reviewStatus: "approved",
      metadata: {},
    });
    const source = node("approved.source");
    const target = node("approved.target");
    const prerequisite: KnowledgeSpaceEdge = {
      id: "approved.edge",
      type: "prerequisite_for",
      sourceId: source.id,
      targetId: target.id,
      weight: 1,
      confidence: "high",
      reviewStatus: "approved",
    };
    const spy = vi.spyOn(skillGraphLoader, "loadMathGraph").mockReturnValue({
      nodes: [{ ...node("math.im3"), kind: "domain" }, source, target],
      edges: [
        prerequisite,
        ...[source, target].map((skill) => ({
          ...prerequisite,
          id: "contains-" + skill.id,
          type: "contains" as const,
          sourceId: "math.im3",
          targetId: skill.id,
        })),
      ],
    });
    try {
      const empty = await getStudentKnowledgeStateHandler(mockCtx() as never, {
        studentId: STUDENT_ID,
      });
      expect(empty.ready.map((node) => node.nodeId)).not.toContain(target.id);
      const cards = [1, 2, 3].map((index) => ({
        _id: `card-${index}`,
        studentId: STUDENT_ID,
        objectiveId: source.id,
        variantKey: `variant-${index}`,
        stability: 10,
        difficulty: 0.3,
        state: "review",
        dueDate: new Date().toISOString(),
        elapsedDays: 1,
        scheduledDays: 1,
        reps: 4,
        lapses: 0,
        lastReview: new Date().toISOString(),
      }));
      const ctx = mockCtx({
        srs_cards: cards,
        practice_variants: cards.map((card) => ({
          variantKey: card.variantKey,
          objectiveIds: [source.id],
        })),
      });
      const learned = await getStudentKnowledgeStateHandler(ctx as never, {
        studentId: STUDENT_ID,
      });
      expect(learned.ready.map((node) => node.nodeId)).toContain(target.id);
    } finally {
      spy.mockRestore();
    }
  });

  it("legacy placement handler does not recommend a draft target", async () => {
    const draftSkill = loadFullCurriculumGraph().nodes.find(
      (node) => node.kind === "skill" && node.reviewStatus === "draft",
    )!;
    const ctx = mockCtx({
      placement_results: [{ studentId: STUDENT_ID, nodeId: draftSkill.id, masteryEstimate: 0.5 }],
    });
    const result = await getStudentVisualizationHandler(ctx as never, { userId: STUDENT_ID });
    expect(result.recommendedNext).toEqual([]);
    expect(result.ready).toEqual([]);
  });

  it("legacy handler keeps a mastered draft placement visible as history", async () => {
    const draftSkill = loadFullCurriculumGraph().nodes.find(
      (node) => node.kind === "skill" && node.reviewStatus === "draft",
    )!;
    const result = await getStudentVisualizationHandler(
      mockCtx({
        placement_results: [
          {
            studentId: STUDENT_ID,
            nodeId: draftSkill.id,
            masteryEstimate: 0.9,
            confidence: "medium",
          },
        ],
      }) as never,
      { userId: STUDENT_ID },
    );
    expect(result.mastered.map((node) => node.nodeId)).toContain(draftSkill.id);
    expect(result.recommendedNext).toEqual([]);
  });

  it("parent handler uses the same empty approved readiness boundary", async () => {
    const ctx = mockCtx({
      parent_links: [{ parentId: PARENT_ID, studentId: STUDENT_ID, status: "active" }],
    });
    const [{ projection: result }] = await projectParentVisualizationHandler(ctx as never, {
      studentId: STUDENT_ID,
      parentProfileId: PARENT_ID,
    });
    expect(result.nextFocus).toBe("Continue current practice");
    expect(result.nodes).toEqual([]);
  });

  it.each([
    loadFullCurriculumGraph().nodes.find(
      (node) => node.kind === "skill" && node.reviewStatus === "draft",
    )!,
    ...Object.entries(prereleaseTitles).map(([id, title]) => ({ id, title })),
  ])("parent history %# for $id", async (draftSkill) => {
    const cards = [1, 2, 3].map((index) => ({
      _id: `parent-card-${index}`,
      studentId: STUDENT_ID,
      objectiveId: draftSkill.id,
      variantKey: `parent-variant-${index}`,
      stability: 10,
      difficulty: 0.3,
      state: "review",
      dueDate: new Date().toISOString(),
      elapsedDays: 1,
      scheduledDays: 1,
      reps: 4,
      lapses: 0,
      lastReview: new Date().toISOString(),
    }));
    const ctx = mockCtx({
      parent_links: [{ parentId: PARENT_ID, studentId: STUDENT_ID, status: "active" }],
      srs_cards: cards,
      practice_variants: cards.map((card) => ({
        variantKey: card.variantKey,
        objectiveIds: [draftSkill.id],
      })),
    });
    const read = async () =>
      (
        await projectParentVisualizationHandler(ctx as never, {
          studentId: STUDENT_ID,
          parentProfileId: PARENT_ID,
        })
      )[0].projection;
    const result = await read();
    const displayTitle = draftSkill.title.split(": ").at(-1)!;
    expect(result.nodes).toEqual([
      expect.objectContaining({
        nodeId: draftSkill.id,
        title: displayTitle,
        state: "mastered",
      }),
    ]);
    expect(result.canDoSummary).toContain(displayTitle);
    expect(result.nextFocus).toBe("Continue current practice");
    for (const card of cards) card.lastReview = "2025-01-01T00:00:00.000Z";
    const due = await read();
    expect(due.nodes).toEqual([
      expect.objectContaining({ nodeId: draftSkill.id, title: displayTitle, state: "review_due" }),
    ]);
    expect(due.canDoSummary).not.toContain(displayTitle);
    expect(due.nextFocus).toBe("Continue current practice");
    cards.splice(1);
    cards[0].lastReview = new Date().toISOString();
    expect((await read()).nodes).toEqual([]);
  });

  it("parent handler does not recommend a canonical nearly-ready node", async () => {
    const approved: KnowledgeSpaceNode = {
      id: "approved.nearly",
      kind: "skill",
      title: "Approved nearly ready",
      domain: "test",
      reviewStatus: "approved",
      metadata: {},
    };
    const graphSpy = vi
      .spyOn(skillGraphLoader, "projectApprovedReadinessGraph")
      .mockReturnValue({ nodes: [approved], edges: [] });
    const courseSpy = vi
      .spyOn(skillGraphLoader, "courseView")
      .mockReturnValue({ nodes: [approved], edges: [] });
    const stateSpy = vi
      .spyOn(studentKnowledgeState, "getStudentKnowledgeStateHandler")
      .mockResolvedValue({
        schemaVersion: "v1",
        mastered: [],
        ready: [],
        nearlyReady: [
          {
            nodeId: approved.id,
            title: approved.title,
            state: "nearly_ready",
            domain: approved.domain,
          },
        ],
        blocked: [],
        reviewDue: [],
        recommendedNext: [],
        edges: [],
        activeMisconceptionCount: 0,
      });
    try {
      const ctx = mockCtx({
        parent_links: [{ parentId: PARENT_ID, studentId: STUDENT_ID, status: "active" }],
      });
      const [{ projection: result }] = await projectParentVisualizationHandler(ctx as never, {
        studentId: STUDENT_ID,
        parentProfileId: PARENT_ID,
      });
      expect(result.nextFocus).toBe("Continue current practice");
    } finally {
      stateSpy.mockRestore();
      courseSpy.mockRestore();
      graphSpy.mockRestore();
    }
  });
});

it.each(["im1", "im2", "precalc"] as const)(
  "limits the full graph to %s after computing readiness",
  async (courseKey) => {
    const graph = skillGraphLoader.loadMathGraph();
    const members = new Set(skillGraphLoader.courseView(graph, courseKey).nodes.map((n) => n.id));
    const eligible = skillGraphLoader
      .projectApprovedReadinessGraph(graph)
      .nodes.filter((n) => members.has(n.id));
    const query = Reflect.get(studentKnowledgeState.getStudentKnowledgeState, "_handler");
    const progress = await query(mockCtx(), { studentId: STUDENT_ID, courseKey });
    expect(progress.mastered).toEqual([]);
    expect(progress.ready.length > 0).toBe(eligible.length > 0);
    for (const list of [
      progress.ready,
      progress.reviewDue,
      progress.blocked,
      progress.nearlyReady,
      progress.recommendedNext,
    ])
      for (const item of list) expect(members.has(item.nodeId)).toBe(true);
  },
);
