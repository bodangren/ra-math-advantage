import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { database, invoke } from "../../helpers/database";
import { nodeId } from "@/lib/practice/perpendicular-bisector";
const state = vi.hoisted(() => ({ ctx: null as any }));
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: vi.fn(async () => ({
    sub: "profiles:1",
    role: "teacher",
  })),
  requireRequestSessionClaims: vi.fn(async () => ({
    sub: "profiles:1",
    role: "teacher",
  })),
}));
vi.mock("@/lib/convex/server", async () => {
  const teacher = await import("@/convex/teacher");
  const activities = await import("@/convex/activities");
  return {
    internal: {
      teacher: { getStudentEvidence: teacher.getStudentEvidence },
      activities: {
        recordTeacherPerpendicularBisectorExposure:
          activities.recordTeacherPerpendicularBisectorExposure,
      },
    },
    fetchInternalQuery: vi.fn((fn, args) => invoke(fn, state.ctx, args)),
    fetchInternalMutation: vi.fn((fn, args) => {
      if (fn !== activities.recordTeacherPerpendicularBisectorExposure)
        throw new Error("Unexpected mutation route");
      return activities.recordTeacherExposureHandler(state.ctx, args, {
        nodes: [
          {
            id: "math.im2.skill.1.1.perpendicular-bisector-equidistance",
            kind: "skill",
            reviewStatus: "approved",
            independentPracticeReady: true,
          },
          {
            id: "math.im2.skill.1.4.order-triangle-angles-from-side-lengths",
            kind: "skill",
            reviewStatus: "approved",
            independentPracticeReady: true,
          },
        ],
        blueprints: [
          {
            nodeId: "math.im2.skill.1.1.perpendicular-bisector-equidistance",
            reviewStatus: "approved",
            metadata: { independentPracticeReady: true },
          },
          {
            nodeId: "math.im2.skill.1.4.order-triangle-angles-from-side-lengths",
            reviewStatus: "approved",
            metadata: { independentPracticeReady: true },
          },
        ],
      });
    }),
  };
});
import * as activities from "@/convex/activities";
import {
  submitBoundedPracticeHandler,
  submitPilotHandler,
  submitTriangleHandler,
} from "@/convex/activities";
import { triangleNodeIds } from "@/lib/practice/triangle-ordering";
import Page from "@/app/teacher/students/[id]/page";
import { POST } from "@/app/api/teacher/perpendicular-bisector-exposure/route";
const approved = {
  nodes: [
    {
      id: nodeId,
      kind: "skill",
      reviewStatus: "approved",
      independentPracticeReady: true,
    },
  ],
  blueprints: [
    {
      nodeId,
      reviewStatus: "approved",
      metadata: { independentPracticeReady: true },
    },
  ],
};
async function setup() {
  const m = database();
  state.ctx = m.ctx;
  const teacherId = await m.db.insert("profiles", {
    role: "teacher",
    organizationId: "school",
    username: "teacher",
  });
  const studentId = await m.db.insert("profiles", {
    role: "student",
    organizationId: "school",
    username: "student",
    displayName: "Ada Student",
  });
  await m.db.insert("auth_credentials", {
    profileId: teacherId,
    role: "teacher",
    organizationId: "school",
    username: "teacher",
    isActive: true,
  });
  await m.db.insert("auth_credentials", {
    profileId: studentId,
    role: "student",
    organizationId: "school",
    username: "student",
    isActive: true,
  });
  const classId = await m.db.insert("classes", { teacherId, archived: false });
  await m.db.insert("class_enrollments", {
    classId,
    studentId,
    status: "active",
    enrolledAt: 10,
  });
  const lessonId = await m.db.insert("lessons", { slug: "module-1-lesson-1" });
  await m.db.insert("class_lessons", { classId, lessonId, assignedAt: 20 });
  const addActivity = (mode: string, generatorSeed: number) =>
    m.db.insert("activities", {
      stableActivityId: `${nodeId}.${mode}`,
      masteryNodeId: nodeId,
      learningEvidenceMode: mode,
      componentKey: "im2-question",
      generatorSeed,
      generatorDifficulty: 1,
      srsEligible: mode === "independent_practice",
      approval: { status: "approved" },
      displayName: `Perpendicular bisector ${mode.replaceAll("_", " ")}`,
    });
  await addActivity("worked_example", 60);
  const activityId = await addActivity("guided_practice", 202);
  const independentId = await addActivity("independent_practice", 303);
  const result = await submitPilotHandler(
    m.ctx as never,
    {
      userId: studentId,
      activityId,
      idempotencyKey: "guided-source",
      rawResponse: "6",
      hintsUsed: 0,
      revealStepsSeen: 0,
    } as never,
    approved,
  );
  return {
    ...m,
    teacherId,
    studentId,
    classId,
    lessonId,
    activityId,
    independentId,
    submissionId: result.submissionId,
  };
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it("retains the guided answer but hides unavailable actions until sign-in returns", async () => {
  const t = await setup();
  vi.spyOn(activities, "isPilotPublished").mockReturnValue(true);
  const page = () =>
    Page({
      params: Promise.resolve({ id: t.studentId }),
      searchParams: Promise.resolve({ classId: t.classId }),
    });
  t.tables.auth_credentials[1].isActive = false;
  const view = render(await page());
  const status = "Sign-in unavailable. The student is still enrolled.";
  expect(screen.getByText(status)).toBeVisible();
  expect(screen.getByText("Answer: 6")).toBeVisible();
  expect(screen.queryByRole("button", { name: /Reset password/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Confirm that you taught this" })).toBeNull();
  t.tables.auth_credentials[1].isActive = true;
  view.rerender(await page());
  expect(screen.queryByText(status)).toBeNull();
  expect(screen.getByRole("button", { name: "Reset password for student" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Confirm that you taught this" })).toBeVisible();
  expect(screen.getByText("Answer: 6")).toBeVisible();
});
it("composes the real teacher page, route, and exposure handler with loss recovery", async () => {
  const t = await setup();
  vi.spyOn(activities, "isPilotPublished").mockReturnValue(true);
  vi.spyOn(globalThis.crypto, "randomUUID").mockReturnValue("12345678-1234-4123-8123-123456789012");
  const keys: string[] = [];
  let lose = true;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      const key = new Headers(init.headers).get("Idempotency-Key")!;
      keys.push(key);
      const response = await POST(
        new Request("http://localhost/api/teacher/perpendicular-bisector-exposure", init),
      );
      if (lose) {
        lose = false;
        throw new Error("result lost");
      }
      return response;
    }),
  );
  render(
    await Page({
      params: Promise.resolve({ id: t.studentId }),
      searchParams: Promise.resolve({ classId: t.classId }),
    }),
  );
  expect(screen.getByText("Answer: 6")).toBeInTheDocument();
  const when = document.querySelector("time")!;
  expect(when).toHaveTextContent(/Beijing time$/);
  expect(screen.getAllByRole("button", { name: "Confirm that you taught this" })).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Confirm that you taught this" }));
  expect(await screen.findByText("Could not confirm the save. Try again.")).toBeInTheDocument();
  expect(screen.queryByText("Saved")).not.toBeInTheDocument();
  expect(t.tables.learning_evidence).toHaveLength(1);
  await screen.findByRole("button", { name: "Confirm that you taught this" });
  fireEvent.click(screen.getByRole("button", { name: "Confirm that you taught this" }));
  expect(await screen.findByText("Saved")).toBeInTheDocument();
  expect(keys).toEqual([keys[0], keys[0]]);
  expect(t.tables.learning_evidence).toHaveLength(1);
  expect(screen.queryByRole("button", { name: "Confirm that you taught this" })).toBeNull();
});
it("keeps already confirmed guided work visible on reload without asking to confirm again", async () => {
  const t = await setup();
  vi.spyOn(activities, "isPilotPublished").mockReturnValue(true);
  await activities.recordTeacherExposureHandler(
    t.ctx as never,
    {
      teacherId: t.teacherId,
      studentId: t.studentId,
      submissionId: t.submissionId,
      classId: t.classId,
      idempotencyKey: "first",
    } as never,
    approved,
  );
  render(
    await Page({
      params: Promise.resolve({ id: t.studentId }),
      searchParams: Promise.resolve({ classId: t.classId }),
    }),
  );
  expect(screen.getByText("Answer: 6")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Confirm/ })).toBeNull();
  expect(t.tables.learning_evidence).toHaveLength(1);
});
it("shows each saved bisector question using its own seed and difficulty", async () => {
  const t = await setup();
  vi.spyOn(activities, "isPilotPublished").mockReturnValue(true);
  const mode = "independent_practice";
  const saved = { mode, seed: 304, difficulty: 1, hintsUsed: 0, revealStepsSeen: 0 };
  for (const submissionData of [
    { ...saved, rawResponse: "11" },
    { ...saved, difficulty: 0, rawResponse: "12" },
    { mode, seed: 303, rawResponse: "13" },
    { ...saved, seed: 960, rawResponse: "14" },
    { ...saved, difficulty: -1, rawResponse: "15" },
    { ...saved, mode: "guided_practice", rawResponse: "16" },
  ]) {
    await t.db.insert("activity_submissions", {
      activityId: t.independentId,
      userId: t.studentId,
      lessonId: t.lessonId,
      submissionData,
      submittedAt: 40,
      gradedAt: 40,
      score: 0,
      maxScore: 1,
    });
  }
  render(
    await Page({
      params: Promise.resolve({ id: t.studentId }),
      searchParams: Promise.resolve({ classId: t.classId }),
    }),
  );
  const row = (answer: string) => within(screen.getByText(`Answer: ${answer}`).closest("li")!);
  expect(row("11").getByText(/DA = \(3x \+ 4\) cm and DB = \(5x - 12\) cm/)).toBeVisible();
  expect(row("12").getByText(/DA = \(3x \+ 4\) cm and DB = \(5x - 8\) cm/)).toBeVisible();
  for (const answer of ["13", "14", "15", "16"]) {
    expect(row(answer).queryByText(/DA =/)).toBeNull();
  }
  expect(screen.getAllByRole("button", { name: "Confirm that you taught this" })).toHaveLength(1);
});

it("shows independent credit only for a correct answer with its own matching receipt", async () => {
  const t = await setup();
  vi.spyOn(activities, "isPilotPublished").mockReturnValue(true);
  await activities.recordTeacherExposureHandler(
    t.ctx as never,
    {
      teacherId: t.teacherId,
      studentId: t.studentId,
      submissionId: t.submissionId,
      classId: t.classId,
      idempotencyKey: "first",
    } as never,
    approved,
  );
  const confirmedAt = Number(t.tables.learning_evidence[0].createdAt);
  const mode = "independent_practice";
  const stableActivityId = `${nodeId}.${mode}`;
  const attempts = [
    { seed: 302, rawResponse: "5", score: 1, receipt: true },
    { seed: 303, rawResponse: "7", score: 1, hintsUsed: 1 },
    { seed: 304, rawResponse: "0", score: 0, receipt: true },
    { seed: 304, rawResponse: "8", score: 1, correction: true },
    { seed: 305, rawResponse: "9", score: 1, wrongAttempt: true },
    { seed: 306, rawResponse: "10", score: 1, receipt: true },
  ];
  for (const [index, attempt] of attempts.entries()) {
    const { seed, rawResponse, score } = attempt;
    const attemptOrdinal = index + 1;
    const gradedAt = confirmedAt + index - 1;
    const submissionId = await t.db.insert("activity_submissions", {
      activityId: t.independentId,
      userId: t.studentId,
      lessonId: t.lessonId,
      submissionData: {
        mode,
        seed,
        difficulty: 1,
        rawResponse,
        hintsUsed: attempt.hintsUsed ?? 0,
        revealStepsSeen: 0,
        ...(attempt.correction && { correction: true }),
      },
      attemptOrdinal,
      idempotencyKey: rawResponse,
      submittedAt: gradedAt,
      gradedAt,
      score,
      maxScore: 1,
    });
    if (attempt.receipt || attempt.wrongAttempt)
      await t.db.insert("learning_evidence", {
        learnerId: t.studentId,
        nodeId,
        submissionId,
        activityId: stableActivityId,
        attemptOrdinal: attempt.wrongAttempt ? 1 : attemptOrdinal,
        origin: "mastery_advantage",
        mode,
        gradedEvidence: { isCorrect: score === 1, score, maxScore: 1 },
        masteryBearing: true,
        idempotencyKey: rawResponse,
        occurredAt: new Date(gradedAt).toISOString(),
        createdAt: gradedAt,
      });
  }
  render(
    await Page({
      params: Promise.resolve({ id: t.studentId }),
      searchParams: Promise.resolve({ classId: t.classId }),
    }),
  );
  const row = (answer: string) => within(screen.getByText(`Answer: ${answer}`).closest("li")!);
  expect(row("10").getByText("This answer earned independent credit.")).toBeVisible();
  for (const answer of ["5", "7", "8", "9"]) {
    expect(row(answer).getByText("No independent credit recorded for this answer.")).toBeVisible();
  }
  expect(row("7").getByText("The student used help.")).toBeVisible();
  expect(screen.getAllByText("The student used help.")).toHaveLength(1);
  expect(row("8").getByText("The student corrected an earlier answer.")).toBeVisible();
  expect(screen.getAllByText("The student corrected an earlier answer.")).toHaveLength(1);
  for (const answer of ["0", "6"]) expect(row(answer).queryByText(/independent credit/)).toBeNull();
  expect(screen.queryByRole("button", { name: /Confirm/ })).toBeNull();
});

it("shows the raw answer but no action for malformed source metadata", async () => {
  const t = await setup();
  vi.spyOn(activities, "isPilotPublished").mockReturnValue(true);
  await t.db.patch(t.activityId, { componentKey: "wrong-component" });
  render(
    await Page({
      params: Promise.resolve({ id: t.studentId }),
      searchParams: Promise.resolve({ classId: t.classId }),
    }),
  );
  expect(screen.getByText("Answer: 6")).toBeInTheDocument();
  expect(screen.queryByText(/DA =/)).toBeNull();
  expect(
    screen.queryByRole("button", { name: "Confirm that you taught this" }),
  ).not.toBeInTheDocument();
});

it("uses the real teacher page and route before eligible triangle Independent evidence", async () => {
  const m = database();
  state.ctx = m.ctx;
  const teacherId = await m.db.insert("profiles", {
    role: "teacher",
    organizationId: "school",
    username: "teacher",
  });
  const studentId = await m.db.insert("profiles", {
    role: "student",
    organizationId: "school",
    username: "student",
    displayName: "Ada Triangle",
  });
  await m.db.insert("auth_credentials", {
    profileId: teacherId,
    role: "teacher",
    organizationId: "school",
    username: "teacher",
    isActive: true,
  });
  await m.db.insert("auth_credentials", {
    profileId: studentId,
    role: "student",
    organizationId: "school",
    username: "student",
    isActive: true,
  });
  const classId = await m.db.insert("classes", { teacherId, archived: false });
  await m.db.insert("class_enrollments", { classId, studentId, status: "active", enrolledAt: 0 });
  const lessonId = await m.db.insert("lessons", { slug: "module-1-lesson-4" });
  await m.db.insert("class_lessons", { classId, lessonId, assignedAt: 0 });
  const node = triangleNodeIds.angles;
  const workedId = await m.db.insert("activities", {
    stableActivityId: `${node}.worked_example`,
    masteryNodeId: node,
    learningEvidenceMode: "worked_example",
    componentKey: "im2-question",
    generatorSeed: 6,
    generatorDifficulty: 1,
    approval: { status: "approved" },
  });
  const guidedId = await m.db.insert("activities", {
    stableActivityId: `${node}.guided_practice`,
    masteryNodeId: node,
    learningEvidenceMode: "guided_practice",
    componentKey: "im2-question",
    generatorSeed: 8,
    generatorDifficulty: 1,
    approval: { status: "approved" },
  });
  const independentId = await m.db.insert("activities", {
    stableActivityId: `${node}.independent_practice`,
    masteryNodeId: node,
    learningEvidenceMode: "independent_practice",
    componentKey: "im2-question",
    generatorSeed: 11,
    generatorDifficulty: 1,
    srsEligible: true,
    approval: { status: "approved" },
  });
  const publication = {
    nodes: [{ id: node, kind: "skill", reviewStatus: "approved", independentPracticeReady: true }],
    blueprints: [
      { nodeId: node, reviewStatus: "approved", metadata: { independentPracticeReady: true } },
    ],
  };
  await submitBoundedPracticeHandler(
    m.ctx,
    {
      userId: studentId,
      activityId: workedId,
      idempotencyKey: "worked",
      answers: {},
      hintsUsed: 0,
      revealStepsSeen: 0,
    } as never,
    publication,
  );
  await submitTriangleHandler(
    m.ctx,
    {
      userId: studentId,
      activityId: guidedId,
      idempotencyKey: "g1",
      answers: { measure_order: "choice-1" },
      hintsUsed: 0,
      revealStepsSeen: 0,
    } as never,
    publication,
  );
  await submitTriangleHandler(
    m.ctx,
    {
      userId: studentId,
      activityId: guidedId,
      idempotencyKey: "g2",
      answers: { measure_order: "choice-1", opposite_correspondence: "choice-1" },
      hintsUsed: 0,
      revealStepsSeen: 0,
    } as never,
    publication,
  );
  const source = await submitTriangleHandler(
    m.ctx,
    {
      userId: studentId,
      activityId: guidedId,
      idempotencyKey: "g3",
      answers: {
        measure_order: "choice-1",
        opposite_correspondence: "choice-1",
        final_order: "choice-1",
      },
      hintsUsed: 0,
      revealStepsSeen: 0,
    } as never,
    publication,
  );
  await submitTriangleHandler(
    m.ctx,
    {
      userId: studentId,
      activityId: independentId,
      idempotencyKey: "independent-wrong",
      answers: { final_order: "choice-2" },
      hintsUsed: 0,
      revealStepsSeen: 0,
    } as never,
    publication,
  );
  vi.spyOn(activities, "trianglePublished").mockReturnValue(true);
  vi.spyOn(globalThis.crypto, "randomUUID").mockReturnValue("12345678-1234-4123-8123-123456789012");
  const keys: string[] = [];
  let lose = true;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      keys.push(new Headers(init.headers).get("Idempotency-Key")!);
      const response = await POST(
        new Request("http://localhost/api/teacher/perpendicular-bisector-exposure", init),
      );
      if (lose) {
        lose = false;
        throw new Error("result lost");
      }
      return response;
    }),
  );
  render(
    await Page({
      params: Promise.resolve({ id: studentId }),
      searchParams: Promise.resolve({ classId }),
    }),
  );
  expect(screen.getAllByRole("button", { name: "Confirm that you taught this" })).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Confirm that you taught this" }));
  await screen.findByText("Could not confirm the save. Try again.");
  fireEvent.click(screen.getByRole("button", { name: "Confirm that you taught this" }));
  await screen.findByText("Saved");
  expect(keys).toEqual([keys[0], keys[0]]);
  expect(m.tables.learning_evidence.filter((row) => row.origin === "teacher_led")).toHaveLength(1);
  expect(m.tables.learning_evidence[0].submissionId).toBe(source.submissionId);
  const independent = await submitTriangleHandler(
    m.ctx,
    {
      userId: studentId,
      activityId: independentId,
      idempotencyKey: "independent-correct",
      answers: { final_order: "choice-1" },
      hintsUsed: 0,
      revealStepsSeen: 0,
    } as never,
    publication,
  );
  expect(independent).toMatchObject({ complete: true, evidencePersisted: true });
  expect(m.tables.learning_evidence.filter((row) => row.masteryBearing)).toHaveLength(1);
  expect(m.tables.srs_cards).toHaveLength(1);
  expect(m.tables.srs_review_log).toHaveLength(1);
  expect(Date.parse(String(m.tables.learning_evidence[0].occurredAt))).toBeLessThanOrEqual(
    Date.parse(String(m.tables.learning_evidence[1].occurredAt)),
  );
});
