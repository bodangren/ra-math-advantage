// @vitest-environment jsdom
import type { ReactNode } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Id } from "@/convex/_generated/dataModel";
import { createServerOwnedSubmissionHandler, submitActivity } from "@/convex/activities";
import { seedLesson1 } from "@/convex/seed/seed_lesson_1_1";
import { getLessonProgress, completePhase } from "@/convex/student";
import { LessonRenderer } from "@/components/lesson/LessonRenderer";
import { submitIm3PublishedEvidenceHandler } from "@/convex/learningEvidence";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import {
  IM3_MASTERY_ADVANTAGE_ACTIVITY_ID,
  IM3_PILOT_NODE,
  IM3_TEACHER_LED_ACTIVITY_ID,
} from "@/lib/practice/learning-evidence-pilot";

const { createServerOwnedActivitySubmission, graphNode, graphBlueprint } = vi.hoisted(() => ({
  createServerOwnedActivitySubmission: vi.fn(),
  graphNode: {
    id: "math.im3.skill.1.1.graph-quadratic-functions",
    kind: "skill",
    reviewStatus: "approved",
  },
  graphBlueprint: {
    nodeId: "math.im3.skill.1.1.graph-quadratic-functions",
    reviewStatus: "approved",
  },
}));
vi.mock("@/lib/activities/submission", () => ({
  createServerOwnedActivitySubmission,
  getSelectedWorkedAcknowledgement: vi.fn().mockResolvedValue(false),
  submitActivity: vi.fn(),
}));
vi.mock("@/components/textbook/LessonPageLayout", () => ({
  LessonPageLayout: ({ children }: { children: ReactNode }) => <main>{children}</main>,
}));
vi.mock("@/components/lesson/LessonStepper", () => ({ LessonStepper: () => null }));
vi.mock("@/components/student/LessonChatbot", () => ({ LessonChatbot: () => null }));
vi.mock("@/components/lesson/PhaseCompleteButton", () => ({
  PhaseCompleteButton: ({
    disabled,
    activityIncomplete,
  }: {
    disabled?: boolean;
    activityIncomplete?: boolean;
  }) => <button disabled={disabled || activityIncomplete}>Mark complete</button>,
}));
vi.mock("@/curriculum/im3/skill-graph/nodes.json", () => ({ default: { nodes: [graphNode] } }));
vi.mock("@/curriculum/im3/skill-graph/blueprints.json", () => ({
  default: { blueprints: [graphBlueprint] },
}));

function memoryContext() {
  const rows: Record<string, Array<Record<string, any>>> = {};
  let nextId = 1;
  const table = (name: string) => (rows[name] ??= []);
  const db = {
    normalizeId(_table: string, id: string) {
      return id;
    },
    async get(first: string, second?: string) {
      const id = second ?? first;
      return (
        Object.values(rows)
          .flat()
          .find((row) => row._id === id) ?? null
      );
    },
    query(name: string) {
      return {
        withIndex(
          _index: string,
          configure: (query: { eq(field: string, value: unknown): unknown }) => unknown,
        ) {
          const conditions = new Map<string, unknown>();
          let cutoff = Number.POSITIVE_INFINITY;
          const query = {
            lte(field: string, value: number) {
              expect(field).toBe("occurredAt");
              cutoff = value;
              return query;
            },
            eq(field: string, value: unknown) {
              conditions.set(field, value);
              return query;
            },
          };
          configure(query);
          const selected = () =>
            table(name).filter(
              (row) =>
                (cutoff === Number.POSITIVE_INFINITY || row.occurredAt <= cutoff) &&
                [...conditions].every(([field, value]) => row[field] === value),
            );
          return {
            async *[Symbol.asyncIterator]() {
              yield* selected().sort((a, b) => a.phaseNumber - b.phaseNumber);
            },
            unique: async () => {
              const matches = selected();
              if (matches.length > 1) throw new Error("Non-unique test query");
              return matches[0] ?? null;
            },
            first: async () => selected()[0] ?? null,
            collect: async () => selected(),
            take: async (count: number) => selected().slice(0, count),
            order: (_direction: string) => ({
              first: async () => selected().at(-1) ?? null,
              filter(
                predicate: (q: {
                  field: (field: string) => string;
                  eq: (field: string, value: string) => void;
                }) => unknown,
              ) {
                predicate({
                  field: (field) => field,
                  eq: (field, value) => conditions.set(field, value),
                });
                return { first: async () => selected().at(-1) ?? null };
              },
            }),
          };
        },
      };
    },
    async insert(name: string, document: Record<string, unknown>) {
      const id = `${name}:${nextId++}`;
      table(name).push({ _id: id, ...document });
      return id;
    },
    async patch(id: string, update: Record<string, unknown>) {
      const row = Object.values(rows)
        .flat()
        .find((candidate) => candidate._id === id);
      if (!row) throw new Error(`Missing row ${id}`);
      Object.assign(row, update);
    },
  };
  return { ctx: { db, scheduler: { runAfter: async () => undefined } }, rows, table };
}

async function seededFixture(useRevision: 1 | 2 = 1) {
  const store = memoryContext();
  const seed = seedLesson1 as unknown as { _handler(ctx: unknown): Promise<unknown> };
  await seed._handler(store.ctx);
  const phaseCount = store.table("phase_versions").length;
  await seed._handler(store.ctx);
  expect(store.table("phase_versions")).toHaveLength(phaseCount);
  const practiceRevision = store.table("lesson_versions").find((version) => version.version === 2);
  if (practiceRevision && useRevision === 1) practiceRevision.status = "archived";
  const studentId = "profiles:student";
  store
    .table("profiles")
    .push({ _id: studentId, username: "student", role: "student", organizationId: "org" });
  store.table("auth_credentials").push({
    _id: "credential:1",
    profileId: studentId,
    username: "student",
    role: "student",
    organizationId: "org",
    isActive: true,
  });
  const worked = store
    .table("activities")
    .find((row) => row.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID)!;
  worked.approval = { status: "approved" };
  return { ...store, studentId, worked };
}

const progressHandler = (
  getLessonProgress as unknown as { _handler(ctx: unknown, args: unknown): Promise<any> }
)._handler;
const completionHandler = (
  completePhase as unknown as { _handler(ctx: unknown, args: unknown): Promise<any> }
)._handler;
const completionArgs = (studentId: string) => ({
  userId: studentId,
  lessonId: "module-1-lesson-1",
  phaseNumber: 4,
  timeSpent: 60,
  idempotencyKey: "complete-phase-4",
});

async function readyForWorked(revision: 1 | 2 = 1) {
  const fixture = await seededFixture(revision);
  for (const phaseNumber of [1, 2, 3]) {
    await completionHandler(fixture.ctx, {
      ...completionArgs(fixture.studentId),
      phaseNumber,
      idempotencyKey: `complete-phase-${phaseNumber}`,
    });
  }
  return fixture;
}

describe("selected Worked lesson consumer", () => {
  beforeEach(() => {
    graphNode.reviewStatus = "approved";
    graphBlueprint.reviewStatus = "approved";
    createServerOwnedActivitySubmission.mockReset();
  });

  it("allows the revised Worked phase to finish and requires a graded response for revised practice", async () => {
    const { ctx, table, studentId } = await readyForWorked(2);
    await expect(completionHandler(ctx, completionArgs(studentId))).resolves.toMatchObject({
      success: true,
    });
    const cases = [
      {
        mode: "guided",
        phaseNumber: 5,
        axis: 2,
        vertex: "(2,-3)",
        range: "y>=-3",
        table: [1, -2, -3, -2, 1],
      },
      {
        mode: "independent",
        phaseNumber: 6,
        axis: 3,
        vertex: "(3,4)",
        range: "y<=4",
        table: [0, 3, 4, 3, 0],
      },
    ] as const;
    const submit = (
      submitActivity as unknown as {
        _handler(ctx: unknown, args: unknown): Promise<{ score: number; maxScore: number }>;
      }
    )._handler;
    for (const task of cases) {
      const args = {
        ...completionArgs(studentId),
        phaseNumber: task.phaseNumber,
        idempotencyKey: `complete-phase-${task.phaseNumber}`,
      };
      await expect(completionHandler(ctx, args)).rejects.toThrow("Submit your practice responses");
      const activity = table("activities").find(
        (row) => row.stableActivityId === `math.im3.lesson.1.1.example-1.${task.mode}`,
      );
      const activityId = activity?._id;
      const inputs = task.table.map((_, index) => task.axis - 2 + index);
      const grade = await submit(ctx, {
        userId: studentId,
        activityId,
        idempotencyKey: `attempt-${task.mode}`,
        submissionData: buildPracticeSubmissionEnvelope({
          activityId,
          mode: `${task.mode}_practice`,
          answers: {
            axis: `x=${task.axis}`,
            vertex: task.vertex,
            domain: "all real numbers",
            range: task.range,
            offsets: [1, 2],
            inputs,
            table: task.table,
            plot: inputs.map((x, index) => ({ x, y: task.table[index] })),
          },
        }),
      });
      expect(grade.maxScore).toBeGreaterThan(5);
      expect(grade.score).toBe(grade.maxScore);
      await expect(completionHandler(ctx, args)).resolves.toMatchObject({ success: true });
    }
  });

  it("passes the seeded query projection to the real LessonRenderer acknowledgement client", async () => {
    const { ctx, table, studentId, worked } = await seededFixture();
    for (const phase of table("phase_versions").filter((row) => row.phaseNumber < 4)) {
      table("student_progress").push({
        _id: `progress:${phase.phaseNumber}`,
        userId: studentId,
        phaseId: phase._id,
        status: "completed",
        startedAt: 1,
        completedAt: 2,
        timeSpentSeconds: 1,
      });
    }
    const phase4 = table("phase_versions").find((row) => row.phaseNumber === 4)!;
    table("student_progress").push({
      _id: "progress:4",
      userId: studentId,
      phaseId: phase4._id,
      status: "in_progress",
      startedAt: 3,
      completedAt: null,
      timeSpentSeconds: 0,
    });
    const result = await progressHandler(ctx, {
      userId: studentId,
      lessonIdentifier: "module-1-lesson-1",
    });
    createServerOwnedActivitySubmission.mockResolvedValue({ success: true });
    render(
      <LessonRenderer
        lessonId="module-1-lesson-1"
        lessonTitle={result.lessonTitle}
        moduleLabel="Module 1"
        lessonNumber={result.lessonNumber}
        phases={result.phases}
      />,
    );
    await act(async () => {
      await vi.dynamicImportSettled();
    });
    expect(
      (await screen.findAllByRole("heading", { level: 3, name: "Step 1: Analyze the function" }))
        .length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("heading", { level: 3, name: "Step 2: Graph the function" }).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /check/i })).not.toBeInTheDocument();
    fireEvent.click(
      screen.getAllByRole("heading", { level: 3, name: "Step 2: Graph the function" })[0],
    );
    expect(
      screen.getAllByRole("button", { name: "I reviewed this worked example" }).length,
    ).toBeGreaterThan(0);
    expect(createServerOwnedActivitySubmission).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole("button", { name: "I reviewed this worked example" })[0]);
    await waitFor(() => expect(createServerOwnedActivitySubmission).toHaveBeenCalledTimes(1));
    expect(createServerOwnedActivitySubmission).toHaveBeenCalledWith(
      expect.objectContaining({
        activityId: worked._id,
        mode: "worked_example",
        answers: {},
        parts: [],
        idempotencyKey: `worked-example:${worked._id}`,
      }),
    );
  });

  it("projects the exact selected activity from the real seeded section", async () => {
    const { ctx, studentId, worked } = await seededFixture();
    const result = await progressHandler(ctx, {
      userId: studentId,
      lessonIdentifier: "module-1-lesson-1",
    });
    const phase = result.phases.find((candidate: any) => candidate.phaseNumber === 4);
    const section = phase.sections.find((candidate: any) => candidate.sectionType === "activity");
    expect(section.content).toMatchObject({
      activityId: worked._id,
      componentKey: "graphing-explorer",
      stableActivityId: IM3_TEACHER_LED_ACTIVITY_ID,
      masteryNodeId: IM3_PILOT_NODE,
      learningEvidenceMode: "worked_example",
      srsEligible: false,
      activityProps: { variant: "plot_from_equation", equation: "f(x) = x^2" },
    });
  });

  it("uses the verified activity component when stored section metadata is stale", async () => {
    const { ctx, table, studentId } = await seededFixture();
    const section = table("phase_sections").find(
      (candidate) =>
        candidate.sectionType === "activity" &&
        candidate.content.activityId &&
        table("activities").some(
          (activity) =>
            activity._id === candidate.content.activityId &&
            activity.stableActivityId === IM3_TEACHER_LED_ACTIVITY_ID,
        ),
    );
    expect(section).toBeDefined();
    if (!section) throw new Error("Selected Worked section was not seeded");
    section.content.componentKey = "step-by-step-solver";
    const result = await progressHandler(ctx, {
      userId: studentId,
      lessonIdentifier: "module-1-lesson-1",
    });
    const phase = result.phases.find((candidate: any) => candidate.phaseNumber === 4);
    const projected = phase.sections.find(
      (candidate: any) => candidate.content.activityId === section.content.activityId,
    );
    expect(projected.content.componentKey).toBe("graphing-explorer");
  });

  it.each([
    [
      "missing physical activity",
      (table: (name: string) => Array<Record<string, any>>, worked: Record<string, any>) => {
        const activities = table("activities");
        activities.splice(activities.indexOf(worked), 1);
      },
    ],
    [
      "changed physical stable ID",
      (_table: (name: string) => Array<Record<string, any>>, worked: Record<string, any>) => {
        worked.stableActivityId = "stale.other.activity";
      },
    ],
  ])("makes the normal selected source unavailable for %s", async (_label, change) => {
    const { ctx, table, studentId, worked } = await seededFixture();
    change(table, worked);
    for (const phase of table("phase_versions").filter((row) => row.phaseNumber < 4)) {
      table("student_progress").push({
        _id: `progress:${phase.phaseNumber}`,
        userId: studentId,
        phaseId: phase._id,
        status: "completed",
        startedAt: 1,
        completedAt: 2,
        timeSpentSeconds: 1,
      });
    }
    const phase4 = table("phase_versions").find((row) => row.phaseNumber === 4)!;
    table("student_progress").push({
      _id: "progress:4",
      userId: studentId,
      phaseId: phase4._id,
      status: "in_progress",
      startedAt: 3,
      completedAt: null,
      timeSpentSeconds: 0,
    });
    const result = await progressHandler(ctx, {
      userId: studentId,
      lessonIdentifier: "module-1-lesson-1",
    });
    const selectedSection = result.phases
      .find((candidate: any) => candidate.phaseNumber === 4)
      .sections.find((candidate: any) => candidate.sequenceOrder === 2);
    expect(selectedSection.content).toEqual({
      activityId: worked._id,
      componentKey: "unavailable",
    });
    render(
      <LessonRenderer
        lessonId="module-1-lesson-1"
        lessonTitle={result.lessonTitle}
        moduleLabel="Module 1"
        lessonNumber={result.lessonNumber}
        phases={result.phases}
      />,
    );
    expect(screen.getByText("This activity is not available.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /submit/i })).not.toBeInTheDocument();
    expect(createServerOwnedActivitySubmission).not.toHaveBeenCalled();
  });

  it("makes a stale selected claim outside the source position unavailable when its physical row is missing", async () => {
    const { ctx, table, studentId, worked } = await seededFixture();
    const otherSection = table("phase_sections").find(
      (candidate) => candidate.sectionType === "activity" && candidate.sequenceOrder !== 2,
    )!;
    const otherActivityId = otherSection.content.activityId;
    Object.assign(otherSection.content, {
      stableActivityId: IM3_TEACHER_LED_ACTIVITY_ID,
      masteryNodeId: IM3_PILOT_NODE,
      learningEvidenceMode: "worked_example",
      srsEligible: false,
      activityProps: worked.props,
    });
    const activities = table("activities");
    const otherActivityIndex = activities.findIndex((activity) => activity._id === otherActivityId);
    activities.splice(otherActivityIndex, 1);
    const result = await progressHandler(ctx, {
      userId: studentId,
      lessonIdentifier: "module-1-lesson-1",
    });
    const projected = result.phases
      .flatMap((phase: any) => phase.sections)
      .find((section: any) => section.id === otherSection._id);
    expect(projected.content).toEqual({ activityId: otherActivityId, componentKey: "unavailable" });
  });

  it("removes cached selected identity when physical approval is withdrawn", async () => {
    const { ctx, table, studentId, worked } = await seededFixture();
    const section = table("phase_sections").find(
      (candidate) => candidate.content.activityId === worked._id,
    )!;
    Object.assign(section.content, {
      stableActivityId: "stale.other.activity",
      masteryNodeId: IM3_PILOT_NODE,
      learningEvidenceMode: "worked_example",
      srsEligible: false,
      activityProps: worked.props,
    });
    worked.approval = { status: "draft" };
    for (const phase of table("phase_versions").filter((row) => row.phaseNumber < 4)) {
      table("student_progress").push({
        _id: `progress:${phase.phaseNumber}`,
        userId: studentId,
        phaseId: phase._id,
        status: "completed",
        startedAt: 1,
        completedAt: 2,
        timeSpentSeconds: 1,
      });
    }
    const phase4 = table("phase_versions").find((row) => row.phaseNumber === 4)!;
    table("student_progress").push({
      _id: "progress:4",
      userId: studentId,
      phaseId: phase4._id,
      status: "in_progress",
      startedAt: 3,
      completedAt: null,
      timeSpentSeconds: 0,
    });
    const result = await progressHandler(ctx, {
      userId: studentId,
      lessonIdentifier: "module-1-lesson-1",
    });
    const projected = result.phases
      .find((candidate: any) => candidate.phaseNumber === 4)
      .sections.find((candidate: any) => candidate.content.activityId === worked._id);
    expect(projected.content).toMatchObject({
      componentKey: "unavailable",
      activityId: worked._id,
    });
    expect(projected.content).not.toHaveProperty("stableActivityId");
    render(
      <LessonRenderer
        lessonId="module-1-lesson-1"
        lessonTitle={result.lessonTitle}
        moduleLabel="Module 1"
        lessonNumber={result.lessonNumber}
        phases={result.phases}
      />,
    );
    expect(screen.getByText("This activity is not available.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /submit/i })).not.toBeInTheDocument();
    expect(createServerOwnedActivitySubmission).not.toHaveBeenCalled();
  });

  it("makes the normal seeded source unavailable when graph publication is withdrawn", async () => {
    const { ctx, table, studentId, worked } = await seededFixture();
    graphBlueprint.reviewStatus = "draft";
    for (const phase of table("phase_versions").filter((row) => row.phaseNumber < 4)) {
      table("student_progress").push({
        _id: `progress:${phase.phaseNumber}`,
        userId: studentId,
        phaseId: phase._id,
        status: "completed",
        startedAt: 1,
        completedAt: 2,
        timeSpentSeconds: 1,
      });
    }
    const phase4 = table("phase_versions").find((row) => row.phaseNumber === 4)!;
    table("student_progress").push({
      _id: "progress:4",
      userId: studentId,
      phaseId: phase4._id,
      status: "in_progress",
      startedAt: 3,
      completedAt: null,
      timeSpentSeconds: 0,
    });
    const result = await progressHandler(ctx, {
      userId: studentId,
      lessonIdentifier: "module-1-lesson-1",
    });
    const progressCount = table("student_progress").length;
    await expect(completionHandler(ctx, completionArgs(studentId))).rejects.toThrow(
      "Selected Worked acknowledgement is required",
    );
    expect(table("student_progress")).toHaveLength(progressCount);
    expect(table("student_progress").find((row) => row.phaseId === phase4._id)).toMatchObject({
      status: "in_progress",
    });
    const projected = result.phases
      .find((candidate: any) => candidate.phaseNumber === 4)
      .sections.find((candidate: any) => candidate.content.activityId === worked._id);
    expect(projected.content).toEqual({ activityId: worked._id, componentKey: "unavailable" });
    render(
      <LessonRenderer
        lessonId="module-1-lesson-1"
        lessonTitle={result.lessonTitle}
        moduleLabel="Module 1"
        lessonNumber={result.lessonNumber}
        phases={result.phases}
      />,
    );
    expect(screen.getByText("This activity is not available.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /submit/i })).not.toBeInTheDocument();
    expect(createServerOwnedActivitySubmission).not.toHaveBeenCalled();
  });

  it("rejects direct phase completion without the exact acknowledgement and has no effects", async () => {
    const { ctx, rows, studentId } = await readyForWorked();
    await expect(completionHandler(ctx, completionArgs(studentId))).rejects.toThrow(
      "Selected Worked acknowledgement is required",
    );
    expect(rows.student_progress).toHaveLength(3);
    expect(rows.learning_evidence ?? []).toHaveLength(0);
    expect(rows.srs_cards ?? []).toHaveLength(0);
    expect(rows.srs_review_log ?? []).toHaveLength(0);
  });

  it("completes after the real acknowledgement without creating teacher or SRS evidence", async () => {
    const { ctx, rows, studentId, worked } = await readyForWorked();
    await createServerOwnedSubmissionHandler(
      ctx as never,
      {
        userId: studentId as Id<"profiles">,
        activityId: worked._id,
        idempotencyKey: `worked-example:${worked._id}`,
        submissionData: {
          contractVersion: "practice.v1",
          activityId: worked._id,
          mode: "worked_example",
          status: "submitted",
          attemptNumber: 1,
          submittedAt: "2026-09-08T00:00:00.000Z",
          answers: {},
          parts: [],
        },
      } as never,
    );
    await expect(completionHandler(ctx, completionArgs(studentId))).resolves.toMatchObject({
      success: true,
    });
    expect(rows.student_progress).toHaveLength(4);
    expect(rows.learning_evidence ?? []).toHaveLength(0);
    expect(rows.srs_cards ?? []).toHaveLength(0);
    expect(rows.srs_review_log ?? []).toHaveLength(0);
  });

  it("rejects duplicate selected physical sections before a progress write", async () => {
    const { ctx, rows, table, studentId, worked } = await readyForWorked();
    const phase4 = table("phase_versions").find((row) => row.phaseNumber === 4)!;
    table("phase_sections").push({
      _id: "phase_sections:duplicate-selected",
      phaseVersionId: phase4._id,
      sequenceOrder: 99,
      sectionType: "activity",
      content: { activityId: worked._id, componentKey: "graphing-explorer" },
    });
    await createServerOwnedSubmissionHandler(
      ctx as never,
      {
        userId: studentId as Id<"profiles">,
        activityId: worked._id,
        idempotencyKey: `worked-example:${worked._id}`,
        submissionData: {
          contractVersion: "practice.v1",
          activityId: worked._id,
          mode: "worked_example",
          status: "submitted",
          attemptNumber: 1,
          submittedAt: "2026-09-08T00:00:00.000Z",
          answers: {},
          parts: [],
        },
      } as never,
    );
    await expect(completionHandler(ctx, completionArgs(studentId))).rejects.toThrow(
      "Selected Worked activity is not available",
    );
    expect(rows.student_progress).toHaveLength(3);
  });

  it("replays a completed phase after source withdrawal without new effects", async () => {
    const { ctx, rows, studentId, worked } = await readyForWorked();
    await createServerOwnedSubmissionHandler(
      ctx as never,
      {
        userId: studentId as Id<"profiles">,
        activityId: worked._id,
        idempotencyKey: `worked-example:${worked._id}`,
        submissionData: {
          contractVersion: "practice.v1",
          activityId: worked._id,
          mode: "worked_example",
          status: "submitted",
          attemptNumber: 1,
          submittedAt: "2026-09-08T00:00:00.000Z",
          answers: {},
          parts: [],
        },
      } as never,
    );
    await completionHandler(ctx, completionArgs(studentId));
    const before = {
      progress: rows.student_progress.length,
      submissions: rows.activity_submissions.length,
      evidence: (rows.learning_evidence ?? []).length,
    };
    worked.approval = { status: "draft" };
    await expect(completionHandler(ctx, completionArgs(studentId))).resolves.toEqual({
      success: true,
      alreadyCompleted: true,
    });
    expect({
      progress: rows.student_progress.length,
      submissions: rows.activity_submissions.length,
      evidence: (rows.learning_evidence ?? []).length,
    }).toEqual(before);
  });

  it("keeps later Independent evidence awaiting teacher exposure after phase completion", async () => {
    const { ctx, rows, table, studentId, worked } = await readyForWorked();
    await createServerOwnedSubmissionHandler(
      ctx as never,
      {
        userId: studentId as Id<"profiles">,
        activityId: worked._id,
        idempotencyKey: `worked-example:${worked._id}`,
        submissionData: {
          contractVersion: "practice.v1",
          activityId: worked._id,
          mode: "worked_example",
          status: "submitted",
          attemptNumber: 1,
          submittedAt: "2026-09-08T00:00:00.000Z",
          answers: {},
          parts: [],
        },
      } as never,
    );
    await completionHandler(ctx, completionArgs(studentId));
    const independent = table("activities").find(
      (row) => row.stableActivityId === IM3_MASTERY_ADVANTAGE_ACTIVITY_ID,
    )!;
    independent.approval = { status: "approved" };
    independent.srsEligible = true;
    const points = [
      { x: -2, y: -5 },
      { x: -1, y: -2 },
      { x: 0, y: -1 },
      { x: 1, y: -2 },
      { x: 2, y: -5 },
    ];
    const stored = await createServerOwnedSubmissionHandler(
      ctx as never,
      {
        userId: studentId,
        activityId: independent._id,
        idempotencyKey: "independent-after-worked",
        submissionData: {
          contractVersion: "practice.v1",
          activityId: independent._id,
          mode: "independent_practice",
          status: "submitted",
          attemptNumber: 1,
          submittedAt: "2026-09-08T00:01:00.000Z",
          answers: { table_values: points, placed_points: points },
          parts: [
            { partId: "table_values", rawAnswer: points },
            { partId: "placed_points", rawAnswer: points },
          ],
        },
      } as never,
    );
    const evidence = await submitIm3PublishedEvidenceHandler(
      ctx as never,
      { learnerId: studentId, submissionId: stored.submissionId } as never,
      {
        nodes: [{ id: IM3_PILOT_NODE, kind: "skill", reviewStatus: "approved" }],
        blueprints: [{ nodeId: IM3_PILOT_NODE, reviewStatus: "approved" }],
      },
    );
    expect(evidence).toMatchObject({
      persisted: false,
      masteryApplied: false,
      decision: { exposureState: "awaiting_teacher_exposure", reason: "awaiting_teacher_exposure" },
    });
    expect(rows.learning_evidence ?? []).toHaveLength(0);
    expect(rows.srs_cards ?? []).toHaveLength(0);
    expect(rows.srs_review_log ?? []).toHaveLength(0);
  });
});
