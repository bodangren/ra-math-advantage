import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import { AUTHORED_LESSON_EXAMPLES, authoredPractice } from "@/lib/activities/server-grading";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { lesson15Examples } from "@/curriculum/im3/lesson-1-5-revised";
import { lesson22Examples } from "@/curriculum/im3/lesson-2-2-revised";
import { lesson16Examples } from "@/curriculum/im3/lesson-1-6-revised";
import { lesson71Examples } from "@/curriculum/im3/lesson-7-1-revised";
import { lesson74Examples } from "@/curriculum/im3/lesson-7-4-revised";
import { lesson75Examples } from "@/curriculum/im3/lesson-7-5-revised";
import { lesson91Examples } from "@/curriculum/im3/lesson-9-1-revised";
import exerciseSkills from "@/curriculum/im3/exercise-skills.json";
import { getSkill } from "@/lib/mastery/graph";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { reviewChecks } from "@/lib/activities/lesson-review";
import { getFunctionName, type FunctionReference } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { KnowledgeSpaceNode } from "@math-platform/knowledge-space-core";
import type { PracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";

const transport = vi.hoisted(() => ({
  auth: vi.fn(),
  mutate: vi.fn(),
  query: vi.fn(),
}));

vi.mock("@/lib/auth/server", () => ({
  requireStudentRequestClaims: transport.auth,
}));

vi.mock("@/lib/convex/server", async () => ({
  internal: (await import("@/convex/_generated/api")).internal,
  fetchInternalMutation: transport.mutate,
  fetchInternalQuery: transport.query,
}));

import { POST as stepPractice } from "@/app/api/activities/step-practice/route";
import { POST as share } from "@/app/api/activities/steps/route";
import { GET, POST } from "@/app/api/activities/submit/route";
import type { Id } from "@/convex/_generated/dataModel";
import type { MutationCtx, QueryCtx } from "@/convex/_generated/server";
import {
  submitStepPractice,
  shareLessonStep,
  getLessonPracticeReceipt,
  submitActivity,
} from "@/convex/activities";
import { gradeStepCheck } from "@/convex/lib/independent_history";
import { resolveDailyPracticeQueue } from "@/convex/queue/queue";
import { getCardByStudentAndVariantHandler } from "@/convex/srs/cards";
import { processSubmissionSrsHandler } from "@/convex/srs/submissionSrs";
import * as lessons from "@/convex/student";
import { studentResults } from "@/convex/mastery";
import { getNextIndependent } from "@/convex/student/knowledge_state";
import * as skillGraph from "@/lib/curriculum/skill-graph-loader";

const learner = "profiles:fixture-learner" as Id<"profiles">;
const otherLearner = "profiles:fixture-other" as Id<"profiles">;
const activityId = "activities:fixture-long-division" as Id<"activities">;
const objectiveId = "math.us-hs.skill.divide-polynomials-by-using-long-division";
const wrongObjectiveId = "math.im3.skill.2.4.divide-polynomials-by-using-long-division";
const variantKey = "math.im3.lesson.2.4.example-2.independent";
const submittedAt = "2026-12-03T09:00:00.000Z";

const stagedNode: KnowledgeSpaceNode = {
  id: objectiveId,
  kind: "skill",
  title: "2g: Divide polynomials by using long division",
  domain: "math.us-hs",
  reviewStatus: "draft",
  metadata: { legacyIds: [wrongObjectiveId], lesson: "4", module: "2" },
};

const answers = {
  "first-term": "n",
  "first-product": "n^2+5n",
  "first-row": "2n+10",
  "second-term": "2",
  "second-product": "2n+10",
  remainder: "0",
  quotient: "n+2",
  restriction: "-5",
};

function submissionRequest(responses: Record<string, unknown> = answers, attemptNumber = 1) {
  return new Request("http://localhost/api/activities/submit", {
    method: "POST",
    headers: {
      "x-lesson-user": learner,
      "Idempotency-Key": "fixture-long-division",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      contractVersion: "practice.v1",
      activityId,
      mode: "independent_practice",
      status: "submitted",
      attemptNumber,
      submittedAt,
      answers: responses,
      parts: Object.entries(responses).map(([partId, rawAnswer]) => ({ partId, rawAnswer })),
    }),
  });
}

function receiptRequest(studentId = learner) {
  return new Request(`http://localhost/api/activities/submit?activityId=${activityId}`, {
    headers: { "x-lesson-user": studentId },
  });
}

type Row = Record<string, unknown>;
type SubmitArgs = {
  userId: Id<"profiles">;
  activityId: Id<"activities">;
  submissionData: PracticeSubmissionEnvelope;
  idempotencyKey: string;
};
type ReceiptArgs = { userId: Id<"profiles">; activityId: string };
type Scheduled = Parameters<typeof processSubmissionSrsHandler>[1];

function fixture(linkedObjective?: string) {
  const stamp = Date.parse(submittedAt);
  const previousKeys = ["fixture-long-division-prior-a", "fixture-long-division-prior-b"];
  const variant = (key: string, owner: string) => ({
    variantKey: key,
    objectiveIds: [owner],
    componentKey: "lesson-1-1-practice",
    displayName: "Fixture long division",
    description: "In-memory verification",
    difficulty: "medium",
  });

  const tables: Record<string, Row[]> = {
    activities: [
      {
        _id: activityId,
        stableActivityId: variantKey,
        get props() {
          const [, lesson, number] = /^math\.im3\.lesson\.(\d+\.\d+)\.example-(\d+)/.exec(
            String(this.stableActivityId),
          )!;
          return publicLesson11Practice(
            AUTHORED_LESSON_EXAMPLES[lesson].find((e) => e.number === Number(number))!.independent,
          );
        },
        componentKey: "lesson-1-1-practice",
        srsEligible: false,
        gradingConfig: { autoGrade: true, partialCredit: true },
      },
    ],
    practice_items: linkedObjective
      ? [
          {
            activityId,
            variantKey,
            practiceItemId: variantKey,
            variantLabel: "Fixture",
          },
        ]
      : [],
    practice_variants: [
      ...previousKeys.map((key) => variant(key, objectiveId)),
      ...(linkedObjective ? [variant(variantKey, linkedObjective)] : []),
    ],
    srs_cards: previousKeys.map((key, index) => ({
      _id: `srs_cards:fixture-prior-${index}`,
      studentId: learner,
      objectiveId,
      variantKey: key,
      stability: 10,
      difficulty: 3,
      state: "review",
      reps: 4,
      lapses: 0,
      elapsedDays: 0,
      scheduledDays: 1,
      lastReview: submittedAt,
      dueDate: submittedAt,
      createdAt: stamp,
      updatedAt: stamp,
    })),
  };
  const rows = (table: string) => (tables[table] ??= []);
  const db = {
    async get(id: string) {
      return (
        Object.values(tables)
          .flat()
          .find((row) => row._id === id) ?? null
      );
    },
    query(table: string) {
      let selected = [...rows(table)];
      const index = {
        eq(field: string, value: unknown) {
          selected = selected.filter((row) => row[field] === value);
          return index;
        },
        gte: () => index,
        lte: () => index,
      };
      const query = {
        withIndex(_name: string, filter: (value: typeof index) => unknown) {
          filter(index);
          return query;
        },
        order(direction: string) {
          if (direction === "desc") selected.reverse();
          return query;
        },
        async *[Symbol.asyncIterator]() {
          yield* selected;
        },
        async collect() {
          return selected;
        },
        async first() {
          return selected[0] ?? null;
        },
        async unique() {
          expect(selected.length).toBeLessThanOrEqual(1);
          return selected[0] ?? null;
        },
        async take(count: number) {
          return selected.slice(0, count);
        },
      };
      return query;
    },
    async patch(id: string, patch: Row) {
      const target = await db.get(id);
      if (!target) throw Error("No submission");
      Object.assign(target, patch);
    },
    async replace(id: string, value: Row) {
      const target = await db.get(id);
      if (!target) throw Error("No row");
      for (const key of Object.keys(target)) if (key !== "_id") delete target[key];
      Object.assign(target, value);
    },
    async insert(table: string, value: Row) {
      const _id = `${table}:fixture-${rows(table).length + 1}`;
      rows(table).push({ ...value, _id });
      return _id;
    },
  };

  const scheduled: Scheduled[] = [];
  const ctx = {
    db,
    async runQuery(
      reference: FunctionReference<"query", "internal">,
      args: Parameters<typeof getCardByStudentAndVariantHandler>[1],
    ) {
      expect(getFunctionName(reference)).toBe("srs/cards:getCardByStudentAndVariant");
      return getCardByStudentAndVariantHandler(ctx as unknown as QueryCtx, args);
    },
    scheduler: {
      async runAfter(
        delay: number,
        reference: FunctionReference<"mutation", "internal">,
        args: Scheduled,
      ) {
        expect(delay).toBe(0);
        expect(getFunctionName(reference)).toBe("srs/submissionSrs:processSubmissionSrs");
        scheduled.push(args);
      },
    },
  } as unknown as MutationCtx;

  const submit = submitActivity as unknown as {
    _handler: (ctx: MutationCtx, args: SubmitArgs) => Promise<unknown>;
  };
  const receipt = getLessonPracticeReceipt as unknown as {
    _handler: (ctx: QueryCtx, args: ReceiptArgs) => Promise<unknown>;
  };
  transport.mutate.mockImplementation(
    (reference: FunctionReference<"mutation", "internal">, args: SubmitArgs) => {
      if (getFunctionName(reference) === "activities:submitStepPractice") {
        return (
          submitStepPractice as unknown as {
            _handler(ctx: MutationCtx, args: unknown): Promise<unknown>;
          }
        )._handler(ctx, args);
      }
      if (getFunctionName(reference) === "activities:shareLessonStep") {
        const fn = shareLessonStep as unknown as {
          _handler(ctx: MutationCtx, args: unknown): Promise<boolean>;
        };
        return fn._handler(ctx, args);
      }
      expect(getFunctionName(reference)).toBe("activities:submitActivity");
      return submit._handler(ctx, args);
    },
  );
  transport.query.mockImplementation(
    (reference: FunctionReference<"query", "internal">, args: ReceiptArgs) => {
      expect(getFunctionName(reference)).toBe("activities:getLessonPracticeReceipt");
      return receipt._handler(ctx, args);
    },
  );

  return {
    submit: (args: SubmitArgs) => submit._handler(ctx, args),
    rows,
    scheduled,
    next: (studentId = learner) =>
      (
        getNextIndependent as unknown as {
          _handler(ctx: QueryCtx, args: { studentId: Id<"profiles"> }): Promise<unknown>;
        }
      )._handler(ctx, { studentId }),
    queue: () => resolveDailyPracticeQueue(ctx, { studentId: learner }),
    results: (studentId = learner) => studentResults(ctx, studentId),
    drain: async () => {
      const job = scheduled.shift();
      if (!job) throw new Error("Expected one SRS job");
      return processSubmissionSrsHandler(ctx, job);
    },
  };
}

describe("isolated staged long-division evidence", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(submittedAt));
    vi.spyOn(skillGraph, "loadFullCurriculumGraph").mockReturnValue({
      nodes: [stagedNode],
      edges: [],
    });
    transport.auth.mockResolvedValue({ sub: learner, username: "fixture", role: "student" });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.resetAllMocks();
  });

  function squarePractice() {
    const setup = fixture();
    const examples = [4, 5, 7, 8, 10];
    const id = (n: number) => (n === 4 ? activityId : "activities:ex" + n) as Id<"activities">;
    const [template] = setup.rows("activities").splice(0);
    for (const n of examples) {
      const stable = `math.im3.lesson.1.5.example-${n}.independent`;
      const practice = lesson15Examples.find((e) => e.number === n)!.independent;
      setup.rows("activities").push({
        ...template,
        _id: id(n),
        stableActivityId: stable,
        props: publicLesson11Practice(practice),
      });
      setup
        .rows("practice_items")
        .push({ _id: "item" + n, activityId: id(n), variantKey: stable, practiceItemId: stable });
      setup.rows("practice_variants").push({
        variantKey: stable,
        componentKey: template.componentKey,
        objectiveIds: [credit.assigned[("1.5-" + n) as keyof typeof credit.assigned]],
      });
    }
    async function save(n: number, wrong: string[] = [], key = "first", userId = learner) {
      vi.setSystemTime(Date.now() + 1000);
      const fields = lesson15Examples.find((e) => e.number === n)!.independent.fields;
      const answers = Object.fromEntries(
        fields.map(({ id, answer }) => [
          id,
          wrong.includes(id) ? "999" : Array.isArray(answer) ? answer[0] : answer,
        ]),
      );
      const result = await setup.submit({
        userId,
        activityId: id(n),
        idempotencyKey: key,
        submissionData: buildPracticeSubmissionEnvelope({
          activityId: id(n),
          // Both deliveries of the first request use the same key and attempt number.
          attemptNumber: key === "first" ? 1 : 2,
          mode: "independent_practice",
          submittedAt,
          answers,
        }),
      });
      expect(result).toMatchObject({
        score: fields.length - wrong.length,
        maxScore: fields.length,
      });
      return (result as { receipt: { stepProgress?: unknown } }).receipt.stepProgress;
    }
    const reload = async () => (await (await GET(receiptRequest())).json()).receipt.stepProgress;
    return { save, reload, rows: setup.rows, next: setup.next };
  }

  // Three fixed questions check this skill.
  function lessonExercises() {
    const setup = fixture();
    const skill = credit.assigned["1.5-4"];
    vi.mocked(skillGraph.loadFullCurriculumGraph).mockReturnValue({
      nodes: [{ ...stagedNode, id: skill }],
      edges: [],
    });
    setup.rows("srs_cards").splice(0);
    const examples = Object.entries(credit.assigned)
      .filter(([, id]) => id === skill)
      .map(([key]) => Number(key.split("-")[1]))
      .slice(0, 3);
    expect(examples).toHaveLength(3);
    const id = (n: number) => ("activities:ex" + n) as Id<"activities">;
    const [template] = setup.rows("activities").splice(0);
    for (const n of examples) {
      const stable = `math.im3.lesson.1.5.example-${n}.independent`;
      setup.rows("activities").push({
        ...template,
        _id: id(n),
        stableActivityId: stable,
        props: publicLesson11Practice(authoredPractice("1.5", n, "independent")!),
      });
      setup
        .rows("practice_items")
        .push({ _id: "item" + n, activityId: id(n), variantKey: stable, practiceItemId: stable });
      setup.rows("practice_variants").push({
        variantKey: stable,
        componentKey: template.componentKey,
        objectiveIds: [skill],
      });
    }
    const start = Date.parse("2027-01-05T03:00:00.000Z");
    async function answer(day: number, index: number, correct = true, attemptNumber = 1) {
      vi.setSystemTime(start + day * 86_400_000);
      const n = examples[index];
      const fields = authoredPractice("1.5", n, "independent")!.fields;
      const result = await setup.submit({
        userId: learner,
        activityId: id(n),
        idempotencyKey: `day-${day}-${n}-${attemptNumber}`,
        submissionData: buildPracticeSubmissionEnvelope({
          activityId: id(n),
          attemptNumber,
          mode: "independent_practice",
          submittedAt: new Date().toISOString(),
          answers: Object.fromEntries(
            fields.map(({ id, answer }) => [
              id,
              correct ? (Array.isArray(answer) ? answer[0] : answer) : "999",
            ]),
          ),
        }),
      });
      const scheduled = setup.scheduled.length;
      if (scheduled) await setup.drain();
      return { result, scheduled };
    }
    const queue = async (day: number) => {
      vi.setSystemTime(start + day * 86_400_000);
      const items = await setup.queue();
      return items.map((item) =>
        examples.indexOf(Number(/example-(\d+)/.exec(item.card.variantKey)![1])),
      );
    };
    return { answer, queue, setup };
  }

  it("never returns a fixed exercise in Daily Practice or accepts it as a new first answer", async () => {
    const { answer, queue, setup } = lessonExercises();
    for (const i of [0, 1, 2]) await answer(0, i);
    for (const day of [0, 1, 12, 60]) expect(await queue(day)).toEqual([]);
    await expect(answer(12, 0)).rejects.toThrow("lesson_answer_changed");
    // A correction stays in the history and adds no evidence.
    expect((await answer(12, 0, true, 2)).scheduled).toBe(0);
    expect(setup.rows("srs_review_log")).toHaveLength(3);
  });

  it("does not count the same saved answer twice when a job runs again", async () => {
    const { answer, setup } = lessonExercises();
    await answer(0, 0);
    const [submission] = setup.rows("activity_submissions");
    setup.scheduled.push({
      studentId: learner,
      activityId: String(submission.activityId),
      submission: submission.submissionData,
    });
    expect(await setup.drain()).toEqual({ ok: false, skipped: true, reason: "already_reviewed" });
    expect(setup.rows("srs_review_log")).toHaveLength(1);
  });

  it("keeps review and fresh questions on the exact assigned skill for all 388 scored examples", async () => {
    const ready = vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
    const entries = Object.entries(credit.assigned);
    const current: Record<string, string | null> = { ...credit.assigned, ...exerciseSkills };
    const forExample = (key: string) => getSkill(current[key] ?? "");
    const linked = new Set<string>();
    for (const [key, original] of entries) {
      const skill = forExample(key);
      const { rows, next } = fixture();
      // Include old matches so an unrelated task under the old assignment cannot pass.
      const group = entries.filter(
        ([k, value]) => value === original || (skill && forExample(k) === skill),
      );
      const [template] = rows("activities").splice(0);
      for (const [k, variantSkill] of group) {
        const [lesson, number] = k.split("-");
        const stable = `math.im3.lesson.${lesson}.example-${number}.independent`;
        const practice = authoredPractice(lesson, Number(number), "independent")!;
        const id = "activities:" + k;
        rows("activities").push({
          ...template,
          _id: id,
          stableActivityId: stable,
          props: publicLesson11Practice(practice),
        });
        rows("practice_items").push({
          _id: "item" + k,
          activityId: id,
          variantKey: stable,
          practiceItemId: stable,
        });
        rows("practice_variants").push({
          variantKey: stable,
          componentKey: template.componentKey,
          objectiveIds: [variantSkill],
        });
        if (k !== key) continue;
        // Isolate the choice of activity from the grading tests.
        const parts = gradeLesson11Practice(practice, {}, true).map(({ partId }) => ({
          partId,
          rawAnswer:
            partId === "plot"
              ? (practice.graph?.expectedPoints ??
                Array.from({ length: 5 }, (_, x) => ({ x, y: 1 })))
              : partId === "offsets"
                ? ["1", "2"]
                : partId === "inputs" || partId === "table"
                  ? ["1", "2", "3", "4", "5"]
                  : "1",
          isCorrect: true,
          score: 1,
          maxScore: 1,
        }));
        rows("activity_submissions").push({
          userId: learner,
          activityId: id,
          attemptOrdinal: 1,
          gradedAt: 1,
          score: parts.length,
          maxScore: parts.length,
          submissionData: {
            contractVersion: "practice.v1",
            activityId: id,
            status: "graded",
            mode: "independent_practice",
            attemptNumber: 1,
            parts,
            answers: Object.fromEntries(parts.map((p) => [p.partId, p.rawAnswer])),
          },
        });
      }
      const others = group.filter(([id]) => id !== key && skill && forExample(id) === skill);
      expect(others.length).toBeLessThanOrEqual(5);
      if (skill) linked.add(skill.id);
      if (others.length) ready.mockResolvedValueOnce(false);
      const expected = others.map(([id], index) => {
        const [lesson, number] = id.split("-");
        return { skill: skill!.title, lesson, example: Number(number), ready: index !== 0 };
      });
      expect(await next(), key).toEqual(expected.length ? [...expected.slice(1), expected[0]] : []);
      const [attempt] = rows("activity_submissions");
      const data = attempt.submissionData as PracticeSubmissionEnvelope;
      Object.assign(data.parts[0], { isCorrect: false, score: 0 });
      attempt.score = data.parts.length - 1;
      const [lesson, number] = key.split("-");
      expect(await next(), key).toEqual([
        {
          lesson,
          example: Number(number),
          skill: expect.any(String),
          ready: true,
          reviewStep: expect.stringMatching(/\S/),
        },
      ]);
    }
    expect([entries.length, linked.size]).toEqual([388, 162]);
  });

  it("keeps only the latest unanswered error alongside a fresh question until correction", async () => {
    const { save, next, rows } = squarePractice();
    const phase = vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
    await save(5, ["add"]);
    await save(7, ["square-term"], "first", otherLearner);
    await save(4);
    const previous = structuredClone(rows("activity_submissions"));
    const review = {
      lesson: "1.5",
      example: 5,
      skill: expect.any(String),
      ready: true,
      reviewStep: "Check the constant",
    };
    expect(await next()).toContainEqual(review);
    expect(rows("activity_submissions")).toEqual(previous);
    phase.mockResolvedValue(false);
    expect(await next()).not.toContainEqual(
      expect.objectContaining({ reviewStep: expect.anything() }),
    );
    phase.mockResolvedValue(true);
    await save(5, [], "second");
    expect(await next()).toEqual([
      { lesson: "1.5", example: 7, ready: true, skill: expect.any(String) },
    ]);
  });

  it("keeps the first missed constant while identifying a binomial error on the correction", async () => {
    const { save, reload, next } = squarePractice();
    vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
    const goal = [
      { lesson: "1.5", example: 4, title: "Complete the square", correct: 0, nextExample: 5 },
    ];
    expect(await save(4, ["constant"])).toMatchObject(goal);
    expect(await next()).toMatchObject([{ example: 4, reviewStep: "Check the constant" }]);
    expect(await save(4, ["binomial"], "second")).toMatchObject(goal);
    expect(await reload()).toMatchObject(goal);
    expect(await next()).toMatchObject([{ example: 4, reviewStep: "Expand a squared binomial" }]);
  });

  it("offers an earlier unresolved mistake when the latest review is unavailable", async () => {
    const { save, next } = squarePractice();
    const phase = vi
      .spyOn(lessons, "independentPhaseReady")
      .mockImplementation(async (_ctx, _student, _lesson, example) => example === 5);
    await save(5, ["add"]);
    await save(7, ["normalized"]);
    expect(await next()).toMatchObject([{ example: 5, reviewStep: "Check the constant" }]);
    phase.mockResolvedValue(true);
    expect(await next()).toMatchObject([{ example: 7, reviewStep: expect.any(String) }]);
    await save(5, [], "second");
    phase.mockResolvedValue(undefined);
    expect(await next()).toEqual([]);
  });

  it("rechecks the most recent miss and then returns to the previous unresolved one", async () => {
    const { save, next, rows } = squarePractice();
    vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
    await save(5, ["add"]);
    await save(7, ["normalized"]);
    expect(await next()).toMatchObject([{ example: 7, reviewStep: expect.any(String) }]);
    await save(7, [], "second");
    expect(await next()).toMatchObject([{ example: 5, reviewStep: "Check the constant" }]);
    rows("activities").find((a) => a._id === "activities:ex5")!.props = {};
    expect(await next()).toEqual([]);
  });

  it("suggests only a new graded example of the same skill after a correct answer or correction", async () => {
    const { save, next, rows } = squarePractice();
    const phase = vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
    expect(await next()).toEqual([]);
    await save(4);
    expect(await next()).toEqual([]);
    await save(5, ["add"]);
    const review = [
      {
        lesson: "1.5",
        example: 5,
        ready: true,
        skill: expect.any(String),
        reviewStep: "Check the constant",
      },
    ];
    expect(await next()).toEqual(review);
    await save(7, [], "first", otherLearner);
    expect(await next()).toEqual(review);
    await save(5, [], "second");
    const previous = structuredClone(rows("activity_submissions"));
    const candidate = {
      lesson: "1.5",
      example: 7,
      skill: expect.stringMatching(/completing the square/i),
      ready: true,
    };
    expect(await next()).toEqual([candidate]);
    expect(phase).toHaveBeenCalledWith(
      expect.anything(),
      learner,
      "1.5",
      7,
      expect.objectContaining({ _id: "activities:ex7" }),
    );
    phase.mockResolvedValueOnce(false);
    expect(await next()).toEqual([{ ...candidate, ready: false }]);
    phase.mockResolvedValueOnce(undefined);
    expect(await next()).toEqual([]);
    expect(rows("activity_submissions")).toEqual(previous);
    await save(7);
    expect(await next()).toEqual([]);
  });

  it("ignores stale, duplicate and mismatched graded exercises, even when a grade looks perfect", async () => {
    const { save, next, rows } = squarePractice();
    vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
    await save(5);
    expect(await next()).toMatchObject([{ lesson: "1.5", example: 7 }]);
    const activities = rows("activities");
    const target = activities.find((a) => a._id === "activities:ex7")!;
    activities.push({ ...target, _id: "activities:duplicate" });
    expect(await next()).toEqual([]);
    activities.pop();
    const [score] = rows("activity_submissions");
    const data = score.submissionData as PracticeSubmissionEnvelope;
    const original = structuredClone(data);
    const id = data.parts[0].partId;
    data.parts[0].partId = "obsolete";
    data.answers.obsolete = data.answers[id];
    expect(await next()).toEqual([]);
    score.submissionData = original;
    const source = activities.find((a) => a._id === "activities:ex5")!;
    source.props = {};
    expect(await next()).toEqual([]);
  });

  it("checks every earlier attempt even if it falls outside the recent scores", async () => {
    const { save, next, rows } = squarePractice();
    vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
    await save(7, ["square-term"]);
    for (let i = 0; i < 42; i++)
      rows("activity_submissions").push({
        userId: learner,
        submissionData: { mode: "guided_practice" },
      });
    await save(5);
    expect(await next()).toEqual([]);
  });

  it("keeps an earlier score separate when an unrelated question comes next", async () => {
    const { save, next } = squarePractice();
    vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
    await save(5);
    await save(8);
    expect(await next()).toEqual([]);
  });

  it.each([true, false])(
    "keeps the next assigned question after practice-only Example 6 (correct %s)",
    async (correct) => {
      const { save, next, rows } = squarePractice();
      vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
      rows("activities").push({
        ...rows("activities")[0],
        _id: "activities:ex6",
        stableActivityId: "math.im3.lesson.1.5.example-6.independent",
        props: publicLesson11Practice(authoredPractice("1.5", 6, "independent")!),
      });
      await save(5);
      await save(6, correct ? [] : ["model"]);
      const history = structuredClone(rows("activity_submissions"));
      expect(await next()).toEqual([
        { lesson: "1.5", example: 7, skill: expect.any(String), ready: true },
      ]);
      expect(rows("activity_submissions")).toEqual(history);
      const last = rows("activity_submissions").at(-1)!;
      last.stableActivityId = "math.im3.lesson.1.5.example-5.independent";
      expect(await next()).toEqual([]);
      delete last.stableActivityId;
      rows("activities").at(-1)!.props = {};
      expect(await next()).toEqual([]);
    },
  );

  it("keeps the IM3 window separate from AP independent submissions", async () => {
    const { save, next, rows } = squarePractice();
    vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
    await save(5);
    for (let i = 0; i < 40; i++) {
      rows("activity_submissions").push({
        userId: learner,
        courseKey: "precalc",
        activityId: "activities:ap",
        submissionData: { mode: "independent_practice" },
      });
    }
    expect(await next()).toMatchObject([{ lesson: "1.5", example: 7, ready: true }]);
  });

  it("does not reuse a perfect score past an assigned miss, invalid score or unknown activity", async () => {
    const { save, next, rows } = squarePractice();
    vi.spyOn(lessons, "independentPhaseReady").mockResolvedValue(true);
    await save(5);
    await save(8, ["square-term"]);
    expect(await next()).toMatchObject([{ example: 8, reviewStep: expect.any(String) }]);
    const last = rows("activity_submissions").at(-1)!;
    last.gradedAt = undefined;
    expect(await next()).toEqual([]);
    rows("activities").splice(
      rows("activities").findIndex((a) => a._id === last.activityId),
      1,
    );
    last.gradedAt = Date.now();
    expect(await next()).toEqual([]);
  });

  async function lateMiss(hold?: 7 | 8) {
    const { save, reload, rows } = squarePractice();
    const account = { role: "student", organizationId: "school", username: "fixture" };
    rows("profiles").push({ _id: learner, ...account });
    rows("auth_credentials").push({ profileId: learner, isActive: true, ...account });
    const held = hold ? rows("practice_items").splice(hold === 7 ? 2 : 3, 1) : [];
    for (const n of [4, 5, 7, 8]) if (n !== hold) await save(n);
    await save(10, ["square-term"]);
    const submissionId = rows("activity_submissions").at(-1)!._id;
    const restore = () => rows("practice_items").push(...held);
    async function practice(number: number, answer: string, extra = {}) {
      vi.setSystemTime(Date.now() + 1000);
      return stepPractice(
        new Request("http://localhost/api/activities/step-practice", {
          method: "POST",
          body: JSON.stringify({ submissionId, number, answer, ...extra }),
        }),
      );
    }
    return { practice, reload, rows, save, submissionId, restore };
  }

  it.each([
    ["225/4", 2],
    ["0", 1],
  ] as const)(
    "keeps extra answer %s before a restored assignment and continues with a new question",
    async (answer, count) => {
      const { practice, reload, save, restore, submissionId } = await lateMiss(7);
      expect((await practice(3, answer)).status).toBe(200);
      restore();
      expect(await reload()).toMatchObject([{ nextExample: 7 }]);
      expect((await practice(5, "289/4")).status).toBe(409);
      await save(7);
      expect(await reload()).toMatchObject([
        {
          example: 10,
          correct: count,
          lastCheck: { number: 3, answer },
          nextCheck: { number: 5, submissionId },
        },
      ]);
      expect((await practice(5, "289/4")).status).toBe(200);
      expect(await reload()).toMatchObject([{ correct: count + 1, lastCheck: { number: 5 } }]);
    },
  );

  it("does not send the student back to the same square when example 8 is restored", async () => {
    const { practice, reload, save, restore } = await lateMiss(8);
    restore();
    expect(await reload()).toMatchObject([{ example: 10, correct: 0, nextCheck: { number: 3 } }]);
    expect((await practice(3, "225/4")).status).toBe(200);
    await save(8);
    expect(await reload()).toMatchObject([{ example: 10, correct: 1, nextCheck: { number: 5 } }]);
  });

  it("keeps used question numbers after a new miss and refuses a retry on the wrong attempt", async () => {
    const { practice, reload, rows, save, restore } = await lateMiss(8);
    for (const [number, answer] of [
      [3, "225/4"],
      [5, "289/4"],
      [7, "361/4"],
    ] as const)
      expect((await practice(number, answer)).status).toBe(200);
    expect(await reload()).toMatchObject([{ correct: 3 }]);
    restore();
    await save(8, ["square-term"]);
    const submissionId = rows("activity_submissions")[4]._id;
    expect(await reload()).toMatchObject([
      {
        example: 8,
        correct: 0,
        nextCheck: { number: 8, submissionId },
      },
    ]);
    expect((await reload())[0].lastCheck).toBeUndefined();
    expect((await practice(8, "100")).status).toBe(409);
    expect((await practice(7, "361/4", { submissionId })).status).toBe(409);
    expect((await practice(8, "100", { submissionId })).status).toBe(200);
    expect((await practice(8, "100", { submissionId })).status).toBe(200);
    expect(await reload()).toMatchObject([
      {
        example: 8,
        correct: 1,
        lastCheck: { number: 8 },
        nextCheck: { number: 9, submissionId },
      },
    ]);
    expect(rows("activity_submissions")[3].stepChecks).toHaveLength(3);
    expect(rows("activity_submissions")[4].stepChecks).toHaveLength(1);
    expect(rows("student_competency")).toHaveLength(0);
  });

  function oldCheck(number: number, answer: string) {
    vi.setSystemTime(Date.now() + 1000);
    return gradeStepCheck("1.5", number, answer, new Date().toISOString())!;
  }

  it("keeps saved square grades and lost-response retries, then offers only fresh questions", async () => {
    const { practice, reload, rows } = await lateMiss();
    const missed = rows("activity_submissions")[4];
    const checks: PracticeSubmissionEnvelope[] = [];
    missed.stepChecks = checks;
    const keys = new Map([
      [1, "169/4"],
      [2, "49"],
      [4, "64"],
      [6, "81"],
      [12, "144"],
      [14, "169"],
    ]);
    for (let n = 1; n <= 14; n++) {
      const answer = keys.get(n) ?? "0";
      checks.push(oldCheck(n, answer));
      if (!keys.has(n)) continue;
      const original = structuredClone(checks);
      const step = (await reload())[0];
      expect(step).toMatchObject({
        correct: n === 2 ? 2 : 1,
        lastCheck: { number: n, answer, correct: true },
        nextCheck: { number: n === 1 ? 3 : n + 1 },
      });
      expect(await (await practice(n, answer)).json()).toEqual({ step });
      expect((await practice(n, "0")).status).toBe(409);
      expect(missed.stepChecks).toEqual(original);
    }
    expect((await practice(15, "729/4")).status).toBe(200);
    expect(await reload()).toMatchObject([{ correct: 2, nextCheck: { number: 16 } }]);
  });

  it("keeps completed square questions 11 and 19 and rejects a switch back to retired numbers", async () => {
    const { practice, reload, rows } = await lateMiss();
    const missed = rows("activity_submissions")[4];
    const numbers = [3, 5, 7, 8, 9, 10, 11, 13, 15, 16, 17, 18, 19];
    const checks = numbers.map((n) => oldCheck(n, n === 11 ? "529/4" : n === 19 ? "961/4" : "0"));
    missed.stepChecks = checks.slice(0, 7);
    for (const [number, answer, next] of [
      [11, "529/4", 13],
      [19, "961/4", 20],
    ] as const) {
      if (number === 19) missed.stepChecks = checks;
      const original = structuredClone(missed.stepChecks);
      const step = (await reload())[0];
      expect(step).toMatchObject({
        correct: 1,
        lastCheck: { number, answer, correct: true },
        nextCheck: { number: next },
      });
      expect(await (await practice(number, answer)).json()).toEqual({ step });
      expect(missed.stepChecks).toEqual(original);
    }
    missed.stepChecks = checks.filter((c) => !c.activityId.endsWith(".11"));
    expect(await reload()).toBeUndefined();
    missed.stepChecks = checks.filter((c) => !c.activityId.endsWith(".19"));
    expect((await practice(20, "256")).status).toBe(200);
    expect(await reload()).toMatchObject([{ correct: 1, nextCheck: { number: 21 } }]);
  });

  it("rejects invalid gaps and a return to retired questions after a fresh sequence starts", async () => {
    const { practice, rows, reload } = await lateMiss();
    const missed = rows("activity_submissions")[4];
    expect((await practice(1, "169/4")).status).toBe(409);
    expect((await practice(3, "225/4")).status).toBe(200);
    expect((await practice(4, "64")).status).toBe(409);
    expect((await practice(7, "361/4")).status).toBe(409);
    const checks = missed.stepChecks as PracticeSubmissionEnvelope[];
    for (const n of [4, 7]) {
      checks.push(oldCheck(n, "0"));
      expect(await reload()).toBeUndefined();
      checks.pop();
    }
    expect((await practice(5, "289/4")).status).toBe(200);
  });

  it("skips verified question numbers reused by the old app without giving credit", async () => {
    const { practice, reload, rows, save, restore } = await lateMiss(8);
    rows("activity_submissions")[3].stepChecks = [oldCheck(1, "169/4"), oldCheck(2, "49")];
    restore();
    await save(8, ["square-term"]);
    const original = rows("activity_submissions")[3].stepChecks as PracticeSubmissionEnvelope[];
    const latest = rows("activity_submissions")[4];
    const submissionId = latest._id;
    const repeated = structuredClone(original[0]);
    vi.setSystemTime(Date.now() + 1000);
    repeated.submittedAt = new Date().toISOString();
    latest.stepChecks = [repeated];
    expect(await reload()).toMatchObject([
      {
        example: 8,
        correct: 0,
        nextCheck: { number: 3, submissionId },
      },
    ]);
    expect((await practice(2, "49", { submissionId })).status).toBe(409);
    repeated.parts[0].isCorrect = false;
    expect(await reload()).toBeUndefined();
    repeated.parts[0].isCorrect = true;
    expect((await practice(3, "225/4", { submissionId })).status).toBe(200);
    expect(await reload()).toMatchObject([
      {
        example: 8,
        correct: 1,
        lastCheck: { number: 3 },
        nextCheck: { number: 5, submissionId },
      },
    ]);
  });

  it("rejects tied times and stale extra answers after a different assigned miss", async () => {
    const { practice, reload, rows, save, restore } = await lateMiss(8);
    await practice(3, "225/4");
    restore();
    await save(8, ["square-term"]);
    const checks = rows("activity_submissions")[3].stepChecks as PracticeSubmissionEnvelope[];
    const at = Date.now();
    for (const offset of [0, 1]) {
      vi.setSystemTime(at + offset);
      checks[0].submittedAt = new Date(at + offset).toISOString();
      expect(await reload()).toBeUndefined();
    }
  });

  it("grades fresh steps after the last miss without changing grades or giving mastery", async () => {
    const { practice, reload, rows, save, submissionId } = await lateMiss();
    const missed = rows("activity_submissions")[4];
    const original = JSON.stringify(missed.submissionData);
    const step = (await reload())[0];
    expect(step.nextCheck).toEqual({ submissionId, number: 3, prompt: expect.any(String) });
    expect(step.nextCheck.prompt).not.toContain("225/4");
    expect(step.lastCheck).toBeUndefined();
    expect((await practice(5, "289/4")).status).toBe(409);
    const first = await practice(3, " 225/4 ");
    expect(first.status).toBe(200);
    expect(first.headers.get("Cache-Control")).toContain("no-store");
    const data = await first.json();
    expect(data.step).toMatchObject({
      correct: 1,
      nextCheck: { number: 5 },
      lastCheck: {
        number: 3,
        prompt: step.nextCheck.prompt,
        correct: true,
        answer: "225/4",
        explain: expect.any(String),
      },
    });
    expect(await reload()).toEqual([data.step]);
    expect(await (await practice(3, "225/4")).json()).toEqual(data);
    expect((await practice(3, "0")).status).toBe(409);
    await save(10, [], "corrected");
    expect(await reload()).toEqual([data.step]);
    for (const [n, answer, count] of [
      [5, "289/4", 2],
      [7, "0", 0],
      [8, "100", 1],
      [9, "441/4", 2],
      [10, "121", 3],
    ] as const) {
      const response = await practice(n, answer);
      expect(response.status).toBe(200);
      const { step: saved } = await response.json();
      expect(saved.correct).toBe(count);
      expect(saved.lastCheck).toMatchObject({ number: n, answer, correct: count > 0 });
      expect(await reload()).toEqual([saved]);
    }
    expect((await reload())[0].nextCheck).toBeUndefined();
    expect((await practice(11, "529/4")).status).toBe(409);
    expect((await practice(3, "225/4")).status).toBe(409);
    expect(JSON.stringify(missed.submissionData)).toBe(original);
    expect(rows("activity_submissions")).toHaveLength(6);
    expect(rows("student_competency")).toHaveLength(0);
    const checks = missed.stepChecks as PracticeSubmissionEnvelope[];
    expect(checks).toHaveLength(6);
    expect(new Set(checks.map((c) => c.activityId)).size).toBe(6);
    expect(checks[2]).toMatchObject({
      contractVersion: "practice.v1",
      status: "graded",
      mode: "independent_practice",
      attemptNumber: 1,
      parts: [
        {
          rawAnswer: "0",
          isCorrect: false,
          score: 0,
          maxScore: 1,
          hintsUsed: 0,
          revealStepsSeen: 0,
        },
      ],
    });
  });

  it("withholds progress if a saved extra question has an invalid or conflicting time", async () => {
    const { practice, rows, reload } = await lateMiss();
    await practice(3, "225/4");
    await practice(5, "289/4");
    const missed = rows("activity_submissions")[4];
    const checks = missed.stepChecks as PracticeSubmissionEnvelope[];
    const actual = checks[1].submittedAt;
    for (const invalid of [
      "invalid",
      new Date(Number(missed.submittedAt)).toISOString(),
      checks[0].submittedAt,
      new Date(Date.now() + 60000).toISOString(),
      "",
    ]) {
      checks[1].submittedAt = invalid;
      expect.soft(await reload(), invalid).toBeUndefined();
    }
    checks[1].submittedAt = actual;
    expect(await reload()).toMatchObject([{ correct: 2 }]);
  });

  it("requires the current student, prompt and server grade for each new step", async () => {
    const { practice, rows, reload } = await lateMiss();
    for (const request of [
      practice(0, "1"),
      practice(1.5, "1"),
      practice(3, "  "),
      practice(3, "0".repeat(101)),
      practice(3, "1", { correct: true }),
      practice(3, "1", { userId: otherLearner }),
    ])
      expect((await request).status).toBe(400);
    transport.auth.mockResolvedValueOnce({ sub: otherLearner });
    expect((await practice(3, "0")).status).toBe(409);
    const [account] = rows("auth_credentials");
    account.isActive = false;
    expect((await practice(3, "0")).status).toBe(409);
    account.isActive = true;
    expect(
      (await practice(3, "0", { submissionId: rows("activity_submissions")[0]._id })).status,
    ).toBe(409);
    expect(rows("activity_submissions")[4].stepChecks).toBeUndefined();
    // The same square term occurs for both signs of the linear coefficient.
    // IM2 12.5 and IM3 1.5 already model or check these eight values.
    const fresh = [3, 5, 7, 8, 9, 10, 13, 15, 16, 17, 18, 20, 21, 22, 23, 24];
    for (let number = 1; number <= 24; number++) {
      if (!fresh.includes(number)) {
        expect((await practice(number, "-1")).status).toBe(409);
        continue;
      }
      const response = await practice(number, "-1");
      expect(response.status).toBe(200);
      const { step } = await response.json();
      expect(step.correct).toBe(0);
      expect(step.lastCheck.number).toBe(number);
      expect(step.nextCheck?.number).toBe(fresh[fresh.indexOf(number) + 1]);
    }
    expect((await practice(25, "0")).status).toBe(400);
    expect((await reload())[0].nextCheck).toBeUndefined();
    const checks = rows("activity_submissions")[4].stepChecks as PracticeSubmissionEnvelope[];
    checks[0].parts[0].isCorrect = true;
    expect(await reload()).toBeUndefined();
  });

  it("tracks only the first answer on different exercises after a missed square term", async () => {
    const { save, reload, rows } = squarePractice();
    const progress = (correct: number, nextExample?: number, example = 4) => [
      {
        lesson: "1.5",
        example,
        title: "Complete the square",
        correct,
        ...(nextExample ? { nextExample } : {}),
      },
    ];
    expect(await save(4, ["constant"])).toEqual(progress(0, 5));
    expect(await save(4, [], "correction")).toEqual(progress(0, 5));
    expect(await save(5, [], "first", otherLearner)).toBeUndefined();
    expect(await reload()).toEqual(progress(0, 5));
    expect(await save(5)).toEqual(progress(1, 7));
    expect(await save(5)).toEqual(progress(1, 7));
    expect(await save(7, ["root-one"])).toEqual(progress(2, 8));
    expect(await save(8)).toEqual(progress(3));
    expect(await reload()).toEqual(progress(3));
    expect(await save(10, ["square-term"])).toEqual([
      {
        ...progress(0, undefined, 10)[0],
        nextCheck: { number: 3, submissionId: expect.any(String), prompt: expect.any(String) },
      },
    ]);
    expect(await reload()).toEqual([
      {
        ...progress(0, undefined, 10)[0],
        nextCheck: { number: 3, submissionId: expect.any(String), prompt: expect.any(String) },
      },
    ]);
    expect(rows("activity_submissions")).toHaveLength(7);
    expect(rows("student_competency")).toHaveLength(0);
  });
  it("does not infer the square-term error from an incorrect earlier step", async () => {
    const { save } = squarePractice();
    expect(await save(4, ["half", "constant"])).toBeUndefined();
    expect(await save(5, ["add"])).toMatchObject([{ correct: 0, example: 5 }]);
    expect(await save(7, ["normalized"])).toMatchObject([{ correct: 0, example: 5 }]);
    expect(await save(8)).toMatchObject([{ correct: 1, example: 5 }]);
  });
  it("keeps the missed step through a hint and counts the next unassisted problem", async () => {
    const { save, reload, rows } = squarePractice();
    await save(4, ["constant"]);
    await save(5);
    const assisted = rows("activity_submissions")[1].submissionData as PracticeSubmissionEnvelope;
    assisted.parts[0].hintsUsed = 1;
    expect(await reload()).toMatchObject([{ correct: 0, nextExample: 7 }]);
    expect(await save(7)).toMatchObject([{ correct: 1, nextExample: 8 }]);
  });
  it("never accepts an uncertain first attempt as a clean new answer", async () => {
    const { save, reload, rows } = squarePractice();
    await save(4, ["constant"]);
    await save(5);
    const second = rows("activity_submissions")[1];
    const data = second.submissionData as PracticeSubmissionEnvelope;
    const part = data.parts.find((p) => p.partId === "add")!;
    for (const field of ["hintsUsed", "revealStepsSeen"] as const) {
      delete part[field];
      expect(await reload()).toMatchObject([{ correct: 0 }]);
      part[field] = 1;
      expect(await reload()).toMatchObject([{ correct: 0, nextExample: 7 }]);
      part[field] = 0;
    }
    expect(await reload()).toMatchObject([{ correct: 1 }]);
    for (const [table, change] of [
      ["activity_submissions", { ...second, _id: "copy" }],
      ["activities", { ...rows("activities")[1], _id: "copy" }],
    ] as const) {
      rows(table).push(change);
      expect(await reload()).toBeUndefined();
      rows(table).pop();
    }
    second.gradedBy = otherLearner;
    expect(await reload()).toBeUndefined();
    delete second.gradedBy;
    second.gradedAt = rows("activity_submissions")[0].gradedAt;
    expect(await reload()).toBeUndefined();
    second.gradedAt = second.submittedAt;
    const answer = part.rawAnswer;
    data.answers.add = part.rawAnswer = "999";
    expect(await reload()).toBeUndefined();
    data.answers.add = part.rawAnswer = answer;
    part.partId = "constant";
    expect(await reload()).toBeUndefined();
    part.partId = "add";
    rows("practice_variants").at(-4)!.objectiveIds = [wrongObjectiveId];
    expect(await reload()).toBeUndefined();
  });

  it("does not grade a changed prompt with the current rubric or queue its score", async () => {
    const setup = fixture();
    const task = setup.rows("activities")[0];
    setup.rows("activities")[0] = {
      ...task,
      props: { ...(task.props as object), prompt: "Use a different divisor." },
    };
    const response = await POST(submissionRequest());
    expect(response.status).toBe(409);
    expect((await response.json()).error).toMatch(/teacher/i);
    expect(setup.rows("activity_submissions")).toHaveLength(0);
    expect(setup.scheduled).toHaveLength(0);
  });

  it("returns the optional problem on submit and reload without saving another answer", async () => {
    const setup = fixture(objectiveId);
    const saved = await (await POST(submissionRequest())).json();
    expect(saved.receipt.score).toBe(saved.receipt.maxScore);
    expect(saved.receipt.extraPractice).toEqual({
      problem: expect.any(String),
      solution: expect.any(String),
    });
    expect(saved.receipt.followUp).toBeUndefined();
    expect(saved.receipt.share).toBeUndefined();
    const previous = structuredClone(setup.rows("activity_submissions"));
    expect(JSON.stringify(previous)).not.toContain(saved.receipt.extraPractice.problem);
    expect((await (await GET(receiptRequest())).json()).receipt).toEqual(saved.receipt);
    expect((await (await POST(submissionRequest())).json()).receipt).toEqual(saved.receipt);
    expect(setup.rows("activity_submissions")).toEqual(previous);
    expect(setup.scheduled).toHaveLength(1);
    const task = setup.rows("activities")[0];
    setup.rows("activities")[0] = {
      ...task,
      props: { ...(task.props as object), prompt: "Changed prompt" },
    };
    const archived = (await (await GET(receiptRequest())).json()).receipt;
    expect(archived.readOnly).toBe(true);
    expect(archived.extraPractice).toBeUndefined();
  });

  it("preserves saved work and replay without suggesting a check for a changed question", async () => {
    const setup = fixture();
    const task = setup.rows("activities")[0];
    task.stableActivityId = "math.im3.lesson.1.5.example-4.independent";
    const response = { half: "-9/2", constant: "81/4", binomial: "(x+9/2)^2" };
    const saved = await (await POST(submissionRequest(response))).json();
    const { review, share: source, ...points } = saved.receipt;
    expect(source).toEqual({ submissionId: saved.submissionId, attempt: 1, steps: [] });
    expect(review).toBe("binomial");
    const previous = structuredClone(setup.rows("activity_submissions"));
    const old = structuredClone(task.props as { fields: { label: string }[] });
    old.fields[0].label = "Different expression";
    setup.rows("activities")[0] = { ...task, props: old };
    expect(saved.receipt).not.toHaveProperty("readOnly");
    const archived = { ...points, readOnly: true };
    expect((await (await GET(receiptRequest())).json()).receipt).toEqual(archived);
    expect((await (await POST(submissionRequest(response))).json()).receipt).toEqual(archived);
    expect(setup.rows("activity_submissions")).toEqual(previous);
    expect(setup.scheduled).toHaveLength(1);
  });

  it.each([
    ["normalized", "divide"],
    ["square-term", "constant"],
    ["squared-form", "balance"],
    ["real-part", "shift"],
    ["radicand", "imaginary"],
    ["positive-branch", "branches"],
    ["negative-branch", "branches"],
    ["none", undefined],
  ])("returns only the relevant review after a %s error and replay", async (part, review) => {
    const setup = fixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.1.5.example-8.independent";
    const response: Record<string, string> = {
      normalized: "x^2+6x+19=0",
      "square-term": "9",
      "squared-form": "(x+3)^2=-10",
      "real-part": "-3",
      radicand: "10",
      "positive-branch": "1",
      "negative-branch": "-1",
    };
    if (part !== "none") response[part] = "20";
    if (part === "square-term") response["negative-branch"] = "20";
    const result = await (await POST(submissionRequest(response))).json();
    expect(result.success).toBe(true);
    expect(result.receipt.review).toBe(review);
    expect((await (await GET(receiptRequest())).json()).receipt).toEqual(result.receipt);
    expect(await (await POST(submissionRequest(response))).json()).toEqual(result);
    expect(setup.rows("activity_submissions")).toHaveLength(1);
    expect(setup.scheduled).toHaveLength(1);
    expect(setup.rows("student_competency")).toEqual([]);
  });

  it("checks feasible times separately after a lost reply without awarding a held skill", async () => {
    const setup = fixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.1.6.example-1.independent";
    const response = {
      "target-equation": "-16t^2+64t-48=0",
      discriminant: "1024",
      "negated-b": "-64",
      denominator: "-32",
      "time-1": "1",
      "time-2": "3",
      "earliest-time": "0",
      "feasible-count": "1",
    };
    const result = await (await POST(submissionRequest(response))).json();
    expect(result.receipt.score).toBe(7);
    expect(result.receipt.writtenReview).toMatchObject({
      partId: "feasible-count",
      check: { source: "IM1 Lesson 3.2", answer: "Both times" },
    });
    expect(result.receipt.writtenReview.otherChecks).toBeUndefined();
    expect(await (await POST(submissionRequest(response))).json()).toEqual(result);
    expect((await (await GET(receiptRequest())).json()).receipt).toEqual(result.receipt);
    expect(setup.rows("activity_submissions")).toHaveLength(1);
    expect(setup.scheduled).toHaveLength(1);
    expect(setup.rows("student_competency")).toEqual([]);
  });

  for (const [lesson, examples] of [
    ["7.5", lesson75Examples],
    ["9.1", lesson91Examples],
  ] as const) {
    for (const { number, independent } of examples) {
      it("returns paper feedback without credit for " + lesson + "-" + number, async () => {
        const key = lesson + "-" + number;
        expect(Object.hasOwn(credit.assigned, key)).toBe(false);
        expect(Object.hasOwn(credit.withdrawn, key)).toBe(false);
        const setup = fixture();
        setup.rows("activities")[0].stableActivityId =
          "math.im3.lesson." + lesson + ".example-" + number + ".independent";
        const answers = Object.fromEntries(independent.fields.map((field) => [field.id, "999"]));
        const { receipt } = await (await POST(submissionRequest(answers))).json();
        expect(receipt.score).toBe(0);
        expect(receipt.review).toBeUndefined();
        expect(receipt.writtenReview).toMatchObject({
          partId: independent.fields[0].id,
          step: independent.fields[0].label,
          question: expect.stringMatching(/\S/),
          explanation: expect.stringMatching(/\S/),
          problem: expect.stringMatching(/\S/),
          solution: expect.stringMatching(/\S/),
        });
        expect(receipt.writtenReview.problem).not.toBe(independent.prompt);
        expect((await (await GET(receiptRequest())).json()).receipt).toEqual(receipt);
        expect(setup.rows("student_competency")).toEqual([]);
      });
    }
  }

  it.each([
    ["0.1", "0.82", "independent-fresh-p0", "IM2 Lesson 7.2", "0.16"],
    ["0.8", "1", "independent-fresh-expected-value", "Current step", "$1.50"],
    ["0.1", "1", "independent-fresh-p0", "IM2 Lesson 7.2", "0.16"],
  ])(
    "checks probability before weighting a prize for %s and %s",
    async (p0, mean, partId, source, answer) => {
      const setup = fixture();
      setup.rows("activities")[0].stableActivityId = "math.im3.lesson.8.4.example-2.independent";
      const response = {
        "independent-fresh-p0": p0,
        "independent-fresh-p1": "0.12",
        "independent-fresh-p5": "0.06",
        "independent-fresh-p20": "0.02",
        "independent-fresh-expected-value": mean,
      };
      const { receipt } = await (await POST(submissionRequest(response))).json();
      expect(receipt.writtenReview).toMatchObject({ partId, check: { source, answer } });
      expect(receipt.score).toBe(3 + Number(p0 === "0.8") + Number(mean === "0.82"));
      const saved = setup.rows("activity_submissions")[0]
        .submissionData as PracticeSubmissionEnvelope;
      saved.parts.reverse();
      expect((await (await GET(receiptRequest())).json()).receipt.writtenReview).toEqual(
        receipt.writtenReview,
      );
      expect(setup.rows("activity_submissions")).toHaveLength(1);
      expect(setup.rows("student_competency")).toEqual([]);
    },
  );

  it.each([
    ["1/6", "√35/6", "sin θ"],
    ["-1/6", "√35/6", "cos θ"],
    ["1/6", "-√35/6", undefined],
    [" ", "√35/6", undefined],
  ] as const)("offers a separate unit circle check after %s and %s", async (cosine, sine, step) => {
    const setup = fixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.9.3.example-1.independent";
    const response = { cosine, sine };
    const result = await (await POST(submissionRequest(response))).json();
    expect(result.receipt.writtenReview?.step).toBe(step);
    expect(result.receipt.writtenReview?.check?.prompt).toEqual(
      step === "sin θ"
        ? expect.stringContaining("sin θ")
        : step === "cos θ"
          ? expect.stringContaining("cos θ")
          : undefined,
    );
    expect(result.receipt.review).toBeUndefined();
    const stored = setup.rows("activity_submissions")[0]
      .submissionData as PracticeSubmissionEnvelope;
    expect(stored).not.toHaveProperty("writtenReview");
    expect(stored).not.toHaveProperty("check");
    stored.parts.reverse();
    expect((await (await GET(receiptRequest())).json()).receipt.writtenReview).toEqual(
      result.receipt.writtenReview,
    );
    expect(setup.rows("activity_submissions")).toHaveLength(1);
    expect(setup.rows("student_competency")).toEqual([]);
    if (step) {
      for (const diff of [
        { partId: "other" },
        { partId: "cosine" },
        { score: 1 },
        { rawAnswer: "" },
        { hintsUsed: 1 },
      ]) {
        const original = stored.parts[0];
        stored.parts[0] = { ...original, ...diff };
        expect((await (await GET(receiptRequest())).json()).receipt.writtenReview).toBeUndefined();
        stored.parts[0] = original;
      }
      stored.answers.sine = "another answer";
      expect((await (await GET(receiptRequest())).json()).receipt.writtenReview).toBeUndefined();
      delete stored.answers.sine;
      expect((await (await GET(receiptRequest())).json()).receipt.writtenReview).toBeUndefined();
    }
  });
  it("uses a missed crossing as an error on a free plot", async () => {
    const setup = fixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.3.1.example-1.independent";
    const response = {
      "related-function": "x^3-4x^2+1",
      roots: "-0.47,0.54,3.94",
      plot: [
        { x: -0.47, y: 0 },
        { x: 0.54, y: 0 },
      ],
    };
    const result = await (await POST(submissionRequest(response))).json();
    expect(result.receipt.score).toBe(2);
    expect(result.receipt.writtenReview).toMatchObject({ step: "Plotted points", partId: "plot" });
    const stored = setup.rows("activity_submissions")[0]
      .submissionData as PracticeSubmissionEnvelope;
    const plot = stored.parts.find((p) => p.partId === "plot")!;
    for (const count of [0, 1, 12, 13]) {
      stored.answers.plot = plot.rawAnswer = Array.from({ length: count }, (_, i) => ({
        x: i / 10,
        y: 0,
      }));
      const { receipt } = await (await GET(receiptRequest())).json();
      expect(receipt.writtenReview?.partId).toBe(count > 0 && count <= 12 ? "plot" : undefined);
    }
  });

  it("replays a superseded guided graph as an earlier result without replacing the correction", async () => {
    const setup = fixture();
    const example = AUTHORED_LESSON_EXAMPLES["1.1"][0];
    setup.rows("activities")[0] = {
      ...setup.rows("activities")[0],
      stableActivityId: "math.im3.lesson.1.1.example-1.guided",
      props: publicLesson11Practice(example.guided),
    };
    const graph = (range: string, key: string, attemptNumber = 1) => {
      const submissionData = buildPracticeSubmissionEnvelope({
        activityId,
        attemptNumber,
        mode: "guided_practice",
        answers: {
          axis: "x=2",
          vertex: "(2,-3)",
          domain: "R",
          range,
          offsets: ["1", "2"],
          table: ["1", "-2", "-3", "-2", "1"],
          plot: [1, -2, -3, -2, 1].map((y, x) => ({ x, y })),
        },
      });
      return new Request("http://localhost/api/activities/submit", {
        method: "POST",
        headers: {
          "x-lesson-user": learner,
          "Idempotency-Key": key,
          "content-type": "application/json",
        },
        body: JSON.stringify(submissionData),
      });
    };
    const delayedFirst = graph("y>=1", "offline");
    const delayedCorrection = graph("y>=2", "other-tab", 2);
    const original = graph("y>=3", "original");
    const first = await (await POST(original.clone())).json();
    expect(first.receipt).toMatchObject({ score: 6, maxScore: 7 });
    expect(await (await POST(original.clone())).json()).toEqual(first);
    // The answer can stay the same on a second attempt. That attempt needs its own key.
    expect((await POST(graph("y>=3", "original", 2))).status).toBe(409);
    expect(setup.rows("activity_submissions")).toHaveLength(1);
    const correction = graph("y>=-3", "correction", 2);
    const latest = await (await POST(correction.clone())).json();
    expect(latest.receipt).toMatchObject({ score: 7, maxScore: 7 });
    expect(latest.receipt).not.toHaveProperty("readOnly");
    const saved = structuredClone(setup.rows("activity_submissions"));
    for (const stale of [delayedFirst, delayedCorrection, graph("y>=1", "skipped", 4)]) {
      const response = await POST(stale);
      expect(response.status).toBe(409);
      expect((await response.json()).error).toMatch(/reload the lesson/i);
    }
    expect(first.receipt.attemptNumber).toBe(1);
    expect(latest.receipt.attemptNumber).toBe(2);
    const replay = await (await POST(original)).json();
    expect(replay).toEqual({
      ...first,
      receipt: { ...first.receipt, readOnly: true, superseded: true },
    });
    expect((await POST(graph("y>=-3", "original"))).status).toBe(409);
    expect(await (await POST(correction)).json()).toEqual(latest);
    expect((await (await GET(receiptRequest())).json()).receipt).toEqual(latest.receipt);
    expect(setup.rows("activity_submissions")).toEqual(saved);
    expect(setup.scheduled).toHaveLength(1);
  });

  it("checks table inputs and point counts before it shows the paper task", async () => {
    const setup = fixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.1.1.example-1.independent";
    const plot = [1, 2, 3, 4, 5].map((x) => ({ x, y: 4 - (x - 3) ** 2 }));
    const response = {
      axis: "3",
      vertex: "(3,4)",
      domain: "R",
      range: "y<=4",
      offsets: ["1", "2"],
      inputs: ["1", "2", "3", "4", "5"],
      table: ["0", "3", "4", "3", "9"],
      plot,
    };
    const result = await (await POST(submissionRequest(response))).json();
    expect(result.receipt.writtenReview?.step).toBe("Table outputs");
    expect(await (await POST(submissionRequest(response))).json()).toEqual(result);
    for (const key of ["inputs", "table", "plot"] as const) {
      const reordered = [...response[key]];
      [reordered[0], reordered[1]] = [reordered[1], reordered[0]];
      const changed = await POST(submissionRequest({ ...response, [key]: reordered }));
      expect(changed.status, key).toBe(409);
    }
    expect(setup.rows("activity_submissions")).toHaveLength(1);
    expect(setup.scheduled).toHaveLength(1);
    expect((await (await GET(receiptRequest())).json()).receipt).toEqual(result.receipt);
    const stored = setup.rows("activity_submissions")[0]
      .submissionData as PracticeSubmissionEnvelope;
    for (const [id, rawAnswer] of [
      ["table", ["1"]],
      ["offsets", ["", "1"]],
      ["inputs", ["1", "2", {}, "4", "5"]],
      ["plot", plot.slice(1)],
    ] as const) {
      const part = stored.parts.find((p) => p.partId === id)!;
      const original = part.rawAnswer;
      stored.answers[id] = part.rawAnswer = rawAnswer;
      expect((await (await GET(receiptRequest())).json()).receipt.writtenReview).toBeUndefined();
      stored.answers[id] = part.rawAnswer = original;
    }
  });

  const common = [
    ["discriminant", "discriminant"],
    ["negated-b", "negate"],
    ["radical-factor", "radical"],
    ["radicand", "radical"],
    ["denominator", "denominator"],
  ] as const;
  for (const [lesson, number, checks] of [
    [
      "1.5",
      4,
      [
        ["half", "half"],
        ["constant", "constant"],
        ["binomial", "binomial"],
      ],
    ],
    [
      "1.5",
      5,
      [
        ["normalized", "move"],
        ["add", "constant"],
        ["square-form", "balance"],
        ["root-positive", "realBranches"],
        ["root-negative", "realBranches"],
        ["check", "substitute"],
      ],
    ],
    [
      "1.5",
      7,
      [
        ["normalized", "divide"],
        ["square-term", "constant"],
        ["squared-form", "balance"],
        ["root-one", "realBranches"],
        ["root-two", "realBranches"],
        ["check-one", "substitute"],
        ["check-two", "substitute"],
      ],
    ],
    [
      "1.5",
      10,
      [
        ["square-term", "constant"],
        ["vertex-form", "vertexForm"],
        ["axis", "axis"],
        ["vertex", "vertex"],
        ["extremum", "extremum"],
        ["extremum-value", "extremumValue"],
      ],
    ],
    [
      "1.6",
      2,
      [
        ...common,
        ["center", "quotient"],
        ["root-1", "rootCoefficients"],
        ["root-2", "rootCoefficients"],
      ],
    ],
    [
      "1.6",
      3,
      [
        ...common,
        ["real-part", "quotient"],
        ["positive-imaginary-root", "rootCoefficients"],
        ["negative-imaginary-root", "rootCoefficients"],
      ],
    ],
    [
      "1.6",
      4,
      ["square", "nonsquare", "zero", "negative"].flatMap((kind) => [
        [kind + "-d", "discriminant"],
        [kind + "-count", "realCount"],
        [kind + "-type", "rootType"],
      ]),
    ],
  ] as const) {
    const fields = (lesson === "1.5" ? lesson15Examples : lesson16Examples).find(
      (example) => example.number === number,
    )!.independent.fields;
    const valid = Object.fromEntries(
      fields.map((f) => [f.id, String(Array.isArray(f.answer) ? f.answer[0] : f.answer)]),
    );
    for (const [part, review] of [...checks, ["complete", undefined], ["blank", undefined]]) {
      it(
        "restores the exact Lesson " + lesson + " Example " + number + " check for " + part,
        async () => {
          const setup = fixture();
          setup.rows("activities")[0].stableActivityId =
            "math.im3.lesson." + lesson + ".example-" + number + ".independent";
          const response = { ...valid };
          if (part === "blank") response[fields[0].id] = " ";
          else if (part && part !== "complete") response[part] = "999";
          const result = await (await POST(submissionRequest(response))).json();
          expect(result.success).toBe(true);
          expect(result.receipt.score).toBe(fields.length - Number(part !== "complete"));
          expect(result.receipt.review).toBe(review);
          if (review) expect(reviewChecks[review as keyof typeof reviewChecks]).toBeTruthy();
          expect((await (await GET(receiptRequest())).json()).receipt).toEqual(result.receipt);
          expect(await (await POST(submissionRequest(response))).json()).toEqual(result);
          expect(setup.scheduled).toHaveLength(1);
          expect(setup.rows("activity_submissions")).toHaveLength(1);
          expect(setup.rows("student_competency")).toEqual([]);
        },
      );
    }
  }

  it.each([
    ["x+16", "all real numbers", "no", undefined],
    ["x+8/3", "all real numbers", "yes", "fnComposition"],
    ["x+16", "x>0", "yes", "fnLinearDomain"],
    ["x+16", " ", "yes", undefined],
  ] as const)(
    "restores the first actual miss for the inverse check with domain %s %s and decision %s",
    async (composition, domain, decision, review) => {
      const setup = fixture();
      setup.rows("activities")[0].stableActivityId = "math.im3.lesson.4.2.example-5.independent";
      const result = await (
        await POST(
          submissionRequest({
            "h-after-g": composition,
            "g-after-h": "x+8/3",
            "domain-h": domain,
            "domain-g": "all reals",
            "inverse-conclusion": decision,
          }),
        )
      ).json();
      expect(result.success).toBe(true);
      expect(result.receipt.score).toBe(decision === "no" ? 5 : 3);
      expect(result.receipt.review).toBe(review);
      expect((await (await GET(receiptRequest())).json()).receipt).toEqual(result.receipt);
      expect(setup.rows("activity_submissions")).toHaveLength(1);
      expect(setup.rows("student_competency")).toEqual([]);
    },
  );

  for (const [lesson, example, part, value, wrong] of [
    ["7.1", lesson71Examples[0], "independent-6-restrictions", "{0}", true],
    ["7.1", lesson71Examples[0], "independent-6-cancel", "y(y-4)", true],
    ["7.4", lesson74Examples[1], "independent-7-zero", "none", true],
    ["7.4", lesson74Examples[1], "independent-7-physical-domain", "x!=0", true],
    ["7.4", lesson74Examples[1], "independent-7-zero", "2/3", false],
    ["7.4", lesson74Examples[4], "withdrawn", "", false],
  ] as const) {
    it("keeps rational function feedback specific to " + part + " " + value, async () => {
      const setup = fixture();
      setup.rows("activities")[0].stableActivityId =
        "math.im3.lesson." + lesson + ".example-" + example.number + ".independent";
      const practice = example.independent;
      const answers: Record<string, unknown> = Object.fromEntries(
        practice.fields.map((field) => [
          field.id,
          String(Array.isArray(field.answer) ? field.answer[0] : field.answer),
        ]),
      );
      if (practice.graph?.expectedPoints) answers.plot = practice.graph.expectedPoints;
      if (part === "withdrawn") answers[practice.fields[0].id] = "999";
      else answers[part] = value;
      const result = await (await POST(submissionRequest(answers))).json();
      expect(result.success).toBe(true);
      const { receipt } = result;
      expect(receipt.score).toBe(receipt.maxScore - Number(wrong || part === "withdrawn"));
      if (part === "withdrawn") {
        expect(receipt.writtenReview?.partId).toBe(practice.fields[0].id);
        expect(receipt.writtenReview?.check.prompt).toBeTruthy();
        expect(receipt.exerciseCheck).toBeUndefined();
      } else expect(receipt.writtenReview).toBeUndefined();
      if (wrong) {
        expect(receipt.review).toBeTruthy();
        const check = reviewChecks[receipt.review as keyof typeof reviewChecks];
        expect("retry" in check && check.retry.fields.length).toBeGreaterThan(1);
      } else expect(receipt.review).toBeUndefined();
      expect((await (await GET(receiptRequest())).json()).receipt).toEqual(receipt);
      expect(setup.rows("activity_submissions")).toHaveLength(1);
      expect(setup.rows("student_competency")).toEqual([]);
    });
  }

  it("checks the plotted points before an incorrect slope estimate", async () => {
    const setup = fixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.2.2.example-5.independent";
    const plot = lesson22Examples[4].independent.graph!.expectedPoints!.map(({ x, y }) => ({
      x,
      y: y + 100,
    }));
    const result = await (
      await POST(
        submissionRequest({
          plot,
          estimate: "3000",
          change: "22500",
          elapsed: "5",
          rate: "4500",
          direction: "increase",
        }),
      )
    ).json();
    expect(result.receipt.score).toBe(4);
    expect(result.receipt.review).toBe("polyPlot");
  });

  it("checks a missed table value only after a complete set of coordinates", async () => {
    const setup = fixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.7.3.example-4.independent";
    const plot = [
      { x: 2, y: -6 },
      { x: 3, y: -7 },
      { x: 5, y: -3 },
      { x: 6, y: -4 },
    ];
    const result = await (
      await POST(
        submissionRequest({
          "independent-48-a": "2",
          "independent-48-h": "4",
          "independent-48-k": "-5",
          "independent-48-rule": "2/(x-4)-5",
          "independent-48-left-far": "-6",
          "independent-48-left-point": "7",
          "independent-48-right-point": "-3",
          "independent-48-right-far": "-4",
          "independent-48-vertical-asymptote": "x=4",
          "independent-48-horizontal-asymptote": "y=-5",
          "independent-48-domain": "x!=4",
          "independent-48-range": "y!=-5",
          plot,
        }),
      )
    ).json();
    expect(result.receipt.score).toBe(12);
    expect(result.receipt.review).toMatch(/^graph/);
    expect((await (await GET(receiptRequest())).json()).receipt).toEqual(result.receipt);
    const stored = setup.rows("activity_submissions")[0]
      .submissionData as PracticeSubmissionEnvelope;
    const graph = stored.parts.find((p) => p.partId === "plot")!;
    for (const invalid of [
      [],
      plot.slice(1),
      [...plot.slice(1), { x: 2 }],
      [...plot.slice(1), { x: 2, y: "-6" }],
      "not coordinates",
    ]) {
      graph.rawAnswer = invalid;
      expect((await (await GET(receiptRequest())).json()).receipt.review).toBeUndefined();
    }
  });

  it.each([6, 9, 11])(
    "keeps Lesson 1.5 Example %i on hold despite shared field names",
    async (number) => {
      const setup = fixture();
      setup.rows("activities")[0].stableActivityId =
        "math.im3.lesson.1.5.example-" + number + ".independent";
      const fields = lesson15Examples.find((e) => e.number === number)!.independent.fields;
      const response = Object.fromEntries(fields.map((f) => [f.id, "999"]));
      const result = await (await POST(submissionRequest(response))).json();
      expect(result.success).toBe(true);
      expect(result.receipt.score).toBe(0);
      expect(result.receipt.review).toBeUndefined();
      expect(result.receipt.writtenReview).toMatchObject({
        partId: fields[0].id,
        step: fields[0].label,
        check: { prompt: expect.stringMatching(/\S/) },
      });
      expect(Object.hasOwn(credit.assigned, "1.5-" + number)).toBe(false);
      expect(setup.rows("student_competency")).toEqual([]);
    },
  );

  it("requires the saved response and its score to agree before an interactive check", async () => {
    const setup = fixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.1.5.example-4.independent";
    const answers = { half: "-9/2", constant: "81/4", binomial: "(x+9/2)^2" };
    await POST(submissionRequest(answers));
    const stored = setup.rows("activity_submissions")[0]
      .submissionData as PracticeSubmissionEnvelope;
    const receipt = async () => (await (await GET(receiptRequest())).json()).receipt;
    expect((await receipt()).review).toBe("binomial");
    stored.answers.binomial = "(x-9/2)^2";
    expect((await receipt()).review).toBeUndefined();
    delete stored.answers.binomial;
    expect((await receipt()).review).toBeUndefined();
    stored.answers.binomial = answers.binomial;
    const part = stored.parts.find((p) => p.partId === "binomial")!;
    delete part.score;
    expect((await receipt()).review).toBeUndefined();
    part.score = 0;
    delete part.maxScore;
    expect((await receipt()).review).toBeUndefined();
    part.maxScore = 1;
    expect(await receipt()).toMatchObject({ score: 2, maxScore: 3, review: "binomial" });
    expect(setup.rows("student_competency")).toEqual([]);
  });

  it("does not suggest a check when the stored points contradict the grade", async () => {
    const setup = fixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.1.5.example-4.independent";
    const response = { half: "-9/2", constant: "81/4", binomial: "(x+9/2)^2" };
    const result = await (await POST(submissionRequest(response))).json();
    expect(result.receipt.review).toBe("binomial");
    const stored = setup.rows("activity_submissions")[0]
      .submissionData as PracticeSubmissionEnvelope;
    const part = stored.parts.find((p) => p.partId === "binomial")!;
    for (const points of [
      { score: 1, maxScore: 1 },
      { score: 0, maxScore: 2 },
    ]) {
      Object.assign(part, points);
      const receipt = (await (await GET(receiptRequest())).json()).receipt;
      expect(receipt.score).toBe(2);
      expect(receipt.review).toBeUndefined();
    }
  });

  it("does not diagnose a missing response as a prerequisite error", async () => {
    const setup = fixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.1.5.example-8.independent";
    const result = await (await POST(submissionRequest({ normalized: "x^2+6x+19=0" }))).json();
    expect(result.success).toBe(true);
    expect(result.receipt.review).toBeUndefined();
    expect((await (await GET(receiptRequest())).json()).receipt.review).toBeUndefined();
  });

  it("compares each marked answer with the first attempt and keeps current errors in review", async () => {
    const setup = fixture();
    const first = await (
      await POST(submissionRequest({ ...answers, remainder: "4", restriction: "5" }))
    ).json();
    expect(first.receipt.comparison).toBeUndefined();
    const retry = submissionRequest({ ...answers, remainder: "7", quotient: "n-2" }, 2);
    retry.headers.set("Idempotency-Key", "second-division");
    const { receipt } = await (await POST(retry)).json();
    expect(receipt.comparison).toMatchObject({
      attempt: 2,
      firstScore: 6,
      currentScore: 6,
      maxScore: 8,
      parts: expect.arrayContaining([
        expect.objectContaining({
          partId: "remainder",
          firstCorrect: false,
          currentCorrect: false,
          firstAnswer: "4",
          currentAnswer: "7",
        }),
        expect.objectContaining({
          partId: "quotient",
          firstCorrect: true,
          currentCorrect: false,
          firstAnswer: "n+2",
          currentAnswer: "n-2",
        }),
        expect.objectContaining({
          partId: "restriction",
          firstCorrect: false,
          currentCorrect: true,
          firstAnswer: "5",
          currentAnswer: "-5",
        }),
      ]),
    });
    expect(receipt.comparison.parts).toHaveLength(3);
    expect(receipt.followUp).toBeUndefined();
    expect(receipt.writtenReview).toBeDefined();
    const request = submissionRequest(answers, 3);
    request.headers.set("Idempotency-Key", "third-division");
    const third = (await (await POST(request)).json()).receipt;
    expect(third.comparison).toMatchObject({ attempt: 3, firstScore: 6, currentScore: 8 });
    expect(third.comparison.parts.map((p: { partId: string }) => p.partId)).toEqual([
      "remainder",
      "restriction",
    ]);
    const rows = setup.rows("activity_submissions");
    const read = async () => (await (await GET(receiptRequest())).json()).receipt;
    const original = rows[0];
    for (const change of [
      { userId: otherLearner },
      { activityId: "other" },
      { attemptOrdinal: 0 },
      { score: 8 },
      { gradedAt: undefined },
      { gradedAt: Number(rows[2].gradedAt) + 1 },
    ]) {
      rows[0] = { ...original, ...change };
      const saved = await read();
      expect(saved.comparison).toBeUndefined();
      expect(saved.followUp).toBeUndefined();
      expect(saved.score).toBe(8);
    }
    rows[0] = original;
    rows.unshift({ ...original });
    expect((await read()).comparison).toBeUndefined();
    rows.shift();
    expect(await read()).toEqual(third);
    rows[2].score = 0;
    expect((await read()).comparison).toBeUndefined();
    rows[2].score = 8;
    Object.defineProperty(setup.rows("activities")[0], "props", {
      value: { prompt: "New version" },
    });
    const stale = await read();
    expect(stale.readOnly).toBe(true);
    expect(stale.comparison).toBeUndefined();
    expect(stale.followUp).toBeUndefined();
  });

  function sharingFixture() {
    const setup = fixture();
    const account = { role: "student", organizationId: "school", username: "fixture" };
    setup.rows("profiles").push({ _id: learner, ...account });
    setup.rows("auth_credentials").push({ profileId: learner, isActive: true, ...account });
    return setup;
  }

  function shareStep(submissionId: string, check: unknown, extra = {}) {
    return share(
      new Request("http://localhost/api/activities/steps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, check, ...extra }),
      }),
    );
  }

  it("saves a missed step only by choice and keeps the source after a full correction", async () => {
    const setup = sharingFixture();
    const first = await (await POST(submissionRequest({ ...answers, restriction: "5" }))).json();
    const { submissionId, receipt } = first;
    expect(receipt.share).toEqual({ submissionId, attempt: 1, steps: [] });
    const { partId, check } = receipt.writtenReview;
    const other = check.choices.filter((c: string) => c !== check.answer);
    const step = { step: partId, prompt: check.prompt, first: [other[0]], retry: [check.answer] };
    const rows = setup.rows("activity_submissions");
    const original = structuredClone(rows[0]);
    expect(original.sharedSteps).toBeUndefined();
    for (const bad of [
      { ...step, retry: undefined },
      { ...step, prompt: "Changed" },
      { ...step, step: "quotient" },
      { ...step, retry: step.first },
    ]) {
      expect((await shareStep(submissionId, bad)).ok).toBe(false);
    }
    expect((await shareStep(submissionId, step, { userId: learner })).status).toBe(400);
    expect((await shareStep(submissionId, { ...step, firstCorrect: true })).status).toBe(400);
    transport.auth.mockResolvedValueOnce(new Response(null, { status: 401 }));
    expect((await shareStep(submissionId, step)).status).toBe(401);
    transport.auth.mockResolvedValueOnce({ sub: otherLearner });
    expect((await shareStep(submissionId, step)).ok).toBe(false);
    setup.rows("auth_credentials")[0].isActive = false;
    expect((await shareStep(submissionId, step)).ok).toBe(false);
    setup.rows("auth_credentials")[0].isActive = true;
    expect(rows).toEqual([original]);
    const correction = submissionRequest(answers, 2);
    correction.headers.set("Idempotency-Key", "corrected");
    const second = await (await POST(correction)).json();
    expect(second.receipt.share).toEqual(receipt.share);
    expect((await shareStep(second.submissionId, step)).ok).toBe(false);
    expect((await shareStep(submissionId, step)).ok).toBe(true);
    const saved = structuredClone(rows);
    expect(rows[0]).toEqual({ ...original, sharedSteps: [step], sharedStepAt: expect.any(Number) });
    expect(rows[1].sharedSteps).toBeUndefined();
    expect((await shareStep(submissionId, step)).ok).toBe(true);
    expect((await shareStep(submissionId, { ...step, retry: [other[1]] })).ok).toBe(false);
    expect(rows).toEqual(saved);
    expect((await (await GET(receiptRequest())).json()).receipt.share).toEqual({
      ...receipt.share,
      steps: [step],
    });
    expect(setup.scheduled).toHaveLength(1);
    expect(setup.rows("learning_evidence")).toEqual([]);
    expect(setup.rows("student_competency")).toEqual([]);
  });

  it("shares only a current check and preserves both numeric checks when the grade changes", async () => {
    const setup = sharingFixture();
    setup.rows("activities")[0].stableActivityId = "math.im3.lesson.1.5.example-8.independent";
    const wrong = {
      normalized: "x^2+6x+19=0",
      "square-term": "20",
      "squared-form": "(x+3)^2=-10",
      "real-part": "-3",
      radicand: "10",
      "positive-branch": "1",
      "negative-branch": "20",
    };
    const first = await (await POST(submissionRequest(wrong))).json();
    const next = submissionRequest(wrong, 2);
    next.headers.set("Idempotency-Key", "still-wrong");
    const { submissionId, receipt } = await (await POST(next)).json();
    expect(receipt.share).toEqual({ submissionId, attempt: 2, steps: [] });
    const a = {
      step: "constant",
      prompt: reviewChecks.constant.prompt,
      first: ["5"],
      retry: ["25"],
    };
    const b = { step: "branches", prompt: reviewChecks.branches.prompt, first: ["4", "-4"] };
    expect((await shareStep(first.submissionId, a)).ok).toBe(false);
    for (const step of [a, b]) expect((await shareStep(submissionId, step)).ok).toBe(true);
    const rows = setup.rows("activity_submissions");
    expect(rows[0].sharedSteps).toBeUndefined();
    expect(rows[1].sharedSteps).toEqual([a, b]);
    expect((await (await GET(receiptRequest())).json()).receipt.share.steps).toEqual([a, b]);
    const task = setup.rows("activities")[0];
    setup.rows("activities")[0] = {
      ...task,
      props: { ...(task.props as object), prompt: "Other exercise" },
    };
    expect((await shareStep(submissionId, a)).ok).toBe(false);
    expect((await (await GET(receiptRequest())).json()).receipt.share).toBeUndefined();
  });

  it("saves a corrected fixed task without giving a second review or mastery credit", async () => {
    const setup = fixture(objectiveId);
    const first = await (await POST(submissionRequest({ ...answers, restriction: "5" }))).json();
    expect(first.receipt.score).toBe(7);
    expect(setup.scheduled).toHaveLength(1);
    await setup.drain();
    const previous = structuredClone(setup.rows("activity_submissions")[0]);
    const original = structuredClone(setup.rows("srs_cards"));
    const retry = () => {
      const request = submissionRequest(answers, 2);
      request.headers.set("Idempotency-Key", "corrected-division");
      return POST(request).then((response) => response.json());
    };
    const late = submissionRequest({ ...answers, restriction: "7" });
    late.headers.set("Idempotency-Key", "late-division");
    const second = await retry();
    expect(second.receipt.score).toBe(8);
    expect((await POST(late)).status).toBe(409);
    expect((await (await GET(receiptRequest())).json()).receipt).toEqual(second.receipt);
    expect(second.receipt.writtenReview).toBeUndefined();
    expect(second.receipt.comparison).toEqual({
      attempt: 2,
      firstScore: 7,
      currentScore: 8,
      maxScore: 8,
      parts: [
        {
          partId: "restriction",
          label: "Excluded value of n",
          firstCorrect: false,
          currentCorrect: true,
          firstAnswer: "5",
          currentAnswer: "-5",
        },
      ],
    });
    expect(second.receipt.followUp).toEqual({
      writtenReview: first.receipt.writtenReview,
      parts: first.receipt.parts,
    });
    expect(second.receipt.followUp.writtenReview.problem).toBeTruthy();
    expect((await (await GET(receiptRequest())).json()).receipt).toEqual(second.receipt);
    expect(await retry()).toEqual(second);
    expect(setup.rows("activity_submissions").map((r) => r.attemptOrdinal)).toEqual([1, 2]);
    expect(setup.rows("activity_submissions")[0]).toEqual(previous);
    expect(setup.scheduled).toHaveLength(0);
    expect(setup.rows("srs_cards")).toEqual(original);
    expect(setup.rows("student_competency")).toEqual([]);
  });

  it("records one result for the exact skill and one review for the third fixture variant", async () => {
    const setup = fixture(objectiveId);
    setup.rows("activities")[0].standardId = "competency_standards:old";
    expect(await setup.results()).toEqual([]);

    const response = await POST(submissionRequest());
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result).toMatchObject({ success: true, score: 8, maxScore: 8 });
    expect(setup.scheduled).toHaveLength(1);

    expect(await setup.drain()).toMatchObject({ ok: true, skipped: false });
    expect(setup.rows("srs_cards")).toHaveLength(3);
    expect(setup.rows("srs_cards").at(-1)).toMatchObject({
      studentId: learner,
      objectiveId,
      variantKey,
      reps: 1,
    });
    expect(setup.rows("srs_review_log")).toHaveLength(1);

    const evidence = [
      {
        skillId: objectiveId,
        question: variantKey + ".all",
        correct: true,
        at: Date.parse(submittedAt),
      },
    ];
    expect(await setup.results()).toEqual(evidence);
    expect(stagedNode.reviewStatus).toBe("draft");
    expect(setup.rows("learning_evidence")).toEqual([]);
    expect(setup.rows("learning_evidence_receipts")).toEqual([]);
    expect(setup.rows("student_competency")).toEqual([]);

    await expect((await POST(submissionRequest())).json()).resolves.toEqual(result);
    expect(setup.rows("activity_submissions")).toHaveLength(1);
    expect(setup.scheduled).toEqual([]);
    expect(setup.rows("srs_review_log")).toHaveLength(1);
    expect(await setup.results()).toEqual(evidence);

    transport.auth.mockResolvedValue({ sub: otherLearner, username: "other", role: "student" });
    expect((await GET(receiptRequest())).status).toBe(401);
    await expect((await GET(receiptRequest(otherLearner))).json()).resolves.toEqual({
      receipt: null,
    });
    expect(await setup.results(otherLearner)).toEqual([]);
  });

  it.each([
    { name: "no link", linkedObjective: undefined },
    { name: "legacy objective ID", linkedObjective: wrongObjectiveId },
    { name: "another skill", linkedObjective: credit.assigned["1.1-1"] },
  ])("keeps the grade without scheduling a review for $name", async ({ linkedObjective }) => {
    const setup = fixture(linkedObjective);
    await expect((await POST(submissionRequest())).json()).resolves.toMatchObject({
      score: 8,
      maxScore: 8,
    });
    expect(await setup.drain()).toMatchObject({ ok: false, skipped: true });
    expect(setup.rows("srs_review_log")).toEqual([]);
    expect(setup.rows("srs_cards")).toHaveLength(2);
  });

  it("checks the assignment again if a second copy appears before the review", async () => {
    const setup = fixture(objectiveId);
    expect((await POST(submissionRequest())).status).toBe(200);
    const activities = setup.rows("activities");
    activities.push({ ...activities[0], _id: "activities:duplicate" });
    expect(await setup.drain()).toMatchObject({ skipped: true });
    expect(setup.rows("srs_review_log")).toEqual([]);
    expect(setup.rows("srs_cards")).toHaveLength(2);
  });

  it("keeps all held and withdrawn grades out of competency and review after stale links", async () => {
    const unexpected: string[] = [];
    let checked = 0;
    for (const [lesson, examples] of Object.entries(AUTHORED_LESSON_EXAMPLES)) {
      for (const { number, independent } of examples) {
        const key = lesson + "-" + number;
        if (Object.hasOwn(credit.assigned, key)) continue;
        const setup = fixture(objectiveId);
        const stable = "math.im3.lesson." + lesson + ".example-" + number + ".independent";
        Object.assign(setup.rows("activities")[0], {
          stableActivityId: stable,
          standardId: "competency_standards:old",
        });
        Object.assign(setup.rows("practice_items")[0], {
          variantKey: stable,
          practiceItemId: stable,
        });
        setup.rows("practice_variants").at(-1)!.variantKey = stable;
        const responses: Record<string, unknown> = Object.fromEntries(
          independent.fields.map(({ id, answer, reviewText }) => [
            id,
            reviewText
              ? "Written explanation for review."
              : String(Array.isArray(answer) ? answer[0] : answer),
          ]),
        );
        if (independent.graph?.expectedPoints) responses.plot = independent.graph.expectedPoints;
        const result = await (await POST(submissionRequest(responses))).json();
        expect(result.success, key).toBe(true);
        expect(result.maxScore, key).toBeGreaterThan(0);
        expect(setup.rows("activity_submissions"), key).toHaveLength(1);
        const job = await setup.drain();
        if (setup.rows("student_competency").length) unexpected.push(key + " competency");
        if (
          !job.skipped ||
          setup.rows("srs_cards").length !== 2 ||
          setup.rows("srs_review_log").length
        )
          unexpected.push(key + " review");
        checked++;
      }
    }
    expect(checked).toBe(88);
    expect(unexpected).toEqual([]);
  });

  it("refuses a request without a student session before scheduling", async () => {
    const setup = fixture(objectiveId);
    transport.auth.mockResolvedValue(new Response(null, { status: 401 }));
    expect((await POST(submissionRequest())).status).toBe(401);
    expect(transport.mutate).not.toHaveBeenCalled();
    expect(setup.scheduled).toEqual([]);
  });
});
