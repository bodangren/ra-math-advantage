import { getFunctionName } from "convex/server";
import { topic11Db } from "../../precalc/convex/topic11Db";
import * as auth from "@/convex/auth";
import * as activities from "@/convex/precalc/activities";
import * as course from "@/convex/precalc/course";
import * as student from "@/convex/precalc/student";
import * as learningEvidence from "@/convex/precalc/learningEvidence";
import * as selectedLearningEvidence from "@/convex/precalc/selectedLearningEvidence";
import { StudentSession } from "@/components/auth/AuthProvider";
import PrecalcLesson from "@/components/precalc/Lesson";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const NODE = "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs";
const SOURCE = `${NODE}.worked_example`;
vi.mock("@/curriculum/precalc/skill-graph/nodes.json", async (importOriginal) => {
  const original = await importOriginal<{
    default: { nodes: Array<Record<string, unknown>> };
  }>();
  return {
    default: {
      ...original.default,
      nodes: original.default.nodes.map((node) =>
        node.id === "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs"
          ? { ...node, reviewStatus: "approved" }
          : node,
      ),
    },
  };
});
vi.mock("@/curriculum/precalc/skill-graph/blueprints.json", async (importOriginal) => {
  const original = await importOriginal<{
    default: { blueprints: Array<Record<string, unknown>> };
  }>();
  return {
    default: {
      ...original.default,
      blueprints: original.default.blueprints.map((row) =>
        row.nodeId === "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs"
          ? { ...row, reviewStatus: "approved" }
          : row,
      ),
    },
  };
});
const invoke = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: vi.fn().mockResolvedValue({ sub: "student", role: "student" }),
  requireStudentRequestClaims: vi.fn().mockResolvedValue({ sub: "student", role: "student" }),
  requireTeacherSessionClaims: vi.fn().mockResolvedValue({ sub: "teacher" }),
  requireTeacherRequestClaims: vi.fn().mockResolvedValue({ sub: "teacher" }),
}));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchInternalQuery: invoke,
  fetchInternalMutation: invoke,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { POST } from "@/app/api/precalc/teacher/course/route";
import TeacherDashboard from "@/app/teacher/[course]/review/page";
import LessonPage from "@/app/student/[course]/lesson/[lessonSlug]/page";
import { POST as acknowledgePOST } from "@/app/api/precalc/activities/precalculus-topic-1-1/submissions/route";
import { POST as createPOST } from "@/app/api/precalc/activities/precalculus-pilot/submissions/route";
import { POST as evidencePOST } from "@/app/api/precalc/learning-evidence/precalculus-pilot/route";

// Resolve generated references against the same database for both roles.
const modules: Record<string, object> = {
  auth,
  "precalc/activities": activities,
  "precalc/course": course,
  "precalc/student": student,
  "precalc/learningEvidence": learningEvidence,
  "precalc/selectedLearningEvidence": selectedLearningEvidence,
};

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(Date, "now").mockReturnValue(10);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("connects the actual Worked, teacher confirmation, Guided, and Independent sequence", async () => {
  const { ctx, rows } = topic11Db();
  rows.courses = [{ _id: "course", courseKey: "precalc", isActive: true }];
  rows.classes[0].name = "Period 1";
  rows.class_enrollments[0].updatedAt = 1;
  rows.lessons[0].title = "Change in Tandem";
  rows.lessons[0].slug = "1-1-change-in-tandem";
  rows.phase_versions[0].title = "Worked example";
  rows.lesson_responses = [];
  invoke.mockImplementation((ref, args) => {
    const [moduleName, name] = getFunctionName(ref).split(":");
    const fn = Reflect.get(modules[moduleName], name);
    return Reflect.get(fn, "_handler")(ctx, args);
  });
  const routes: Record<string, (request: Request) => Promise<Response>> = {
    "/api/precalc/activities/precalculus-topic-1-1/submissions": acknowledgePOST,
    "/api/precalc/teacher/course": POST,
    "/api/precalc/activities/precalculus-pilot/submissions": createPOST,
    "/api/precalc/learning-evidence/precalculus-pilot": evidencePOST,
  };
  vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
    if (!routes[url]) throw new Error(`Unexpected route ${url}`);
    return routes[url](new Request(`http://test.local${url}`, init));
  });
  const params = Promise.resolve({ course: "precalc", lessonSlug: "1.1" });
  async function lesson() {
    const page = (await LessonPage({ params })).props.children;
    expect(page.type).toBe(PrecalcLesson);
    return <StudentSession id="student">{await PrecalcLesson(page.props)}</StudentSession>;
  }
  render(await lesson());
  expect(
    screen.queryByRole("heading", { name: /Guided Practice: Classify/ }),
  ).not.toBeInTheDocument();
  expect(screen.queryByText("Your work and explanation")).not.toBeInTheDocument();
  // A direct premature request must not bypass the teacher-first boundary.
  const earlyAnswers = {
    increasingIntervals: "[0,3] U [7,9]",
    decreasingIntervals: "[3,7]",
    constantIntervals: "none",
  };
  const guidedRequest = () =>
    new Request("http://test.local/api/precalc/activities/precalculus-pilot/submissions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "Idempotency-Key": "premature-attempt",
        "x-lesson-user": "student",
      },
      body: JSON.stringify({
        contractVersion: "practice.v1",
        activityId: `${NODE}.guided_practice`,
        mode: "guided_practice",
        status: "submitted",
        attemptNumber: 1,
        submittedAt: new Date(Date.now()).toISOString(),
        answers: earlyAnswers,
        parts: Object.entries(earlyAnswers).map(([partId, rawAnswer]) => ({ partId, rawAnswer })),
      }),
    });
  const earlyCreate = await createPOST(guidedRequest());
  expect(earlyCreate.status).toBe(409);
  expect(await earlyCreate.json()).toEqual({ error: "Practice is not available" });
  expect(rows.activity_submissions).toHaveLength(0);
  expect(rows.learning_evidence).toHaveLength(0);
  expect(rows.learning_evidence_receipts).toHaveLength(0);
  expect(rows.srs_cards).toHaveLength(0);
  expect(rows.srs_review_log).toHaveLength(0);
  vi.mocked(Date.now).mockReturnValue(20);
  const selected = within(screen.getByTestId("precalc-topic-1-1-daily"));
  fireEvent.click(selected.getByRole("button", { name: "Mark worked example reviewed" }));
  await waitFor(() => expect(rows.activity_submissions).toHaveLength(1));
  await waitFor(() => expect(selected.getByRole("button", { name: /reviewed/i })).toBeDisabled());
  const acknowledgement = rows.activity_submissions.find((row) => row.stableActivityId === SOURCE)!;
  expect(acknowledgement).toMatchObject({
    activityId: "source-activity",
    stableActivityId: SOURCE,
  });
  expect(rows.learning_evidence).toHaveLength(0);
  cleanup();
  render(await lesson());
  expect(screen.getByText(/wait for your teacher/i)).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: /Guided Practice: Classify/ }),
  ).not.toBeInTheDocument();
  expect(screen.queryByText("Your work and explanation")).not.toBeInTheDocument();
  cleanup();
  render(await TeacherDashboard({ params }));
  vi.mocked(Date.now).mockReturnValue(30);
  fireEvent.click(screen.getByRole("button", { name: "Confirm that you taught this" }));
  await waitFor(() => expect(screen.getByText("Saved")).toBeInTheDocument());
  expect(rows.learning_evidence).toHaveLength(1);
  expect(rows.learning_evidence[0]).toMatchObject({
    nodeId: NODE,
    origin: "teacher_led",
    idempotencyKey: `precalc:teacher-led:submission:${acknowledgement._id}`,
  });
  // The original request can be saved only after instruction. Simulate a lost reply.
  vi.mocked(Date.now).mockReturnValue(35);
  expect((await createPOST(guidedRequest())).status).toBe(200);
  expect(rows.srs_cards).toHaveLength(0);
  cleanup();
  render(await lesson());
  expect(screen.queryByTestId("precalc-topic-1-1-daily")).not.toBeInTheDocument();
  expect(screen.queryByText("Your work and explanation")).not.toBeInTheDocument();
  expect(document.getElementById(NODE + "-independent_practice")).toBeInTheDocument();
  expect(screen.getByTestId("precalc-physical-context-worked")).toBeInTheDocument();
  const savedGuided = within(
    screen.getByRole("heading", { name: "Saved guided attempt" }).closest("section")!,
  );
  expect(savedGuided.getByText("Attempt 1")).toBeInTheDocument();
  expect(
    savedGuided.getByText("Your work is saved. We could not confirm your progress."),
  ).toBeInTheDocument();
  fireEvent.click(savedGuided.getByRole("button", { name: "Start new attempt" }));
  for (const [name, answers] of [
    ["Guided", ["[0,3] U [7,9]", "[3,7]", "none"]],
    ["Independent", ["[0,2]", "[4,8]", "[2,4]"]],
  ] as const) {
    vi.mocked(Date.now).mockReturnValue(name === "Guided" ? 40 : 50);
    const card = screen
      .getByRole("heading", { name: `${name} Practice: Classify Graph Intervals` })
      .closest("section")!.parentElement!;
    const ui = within(card);
    ["increasing", "decreasing", "constant"].forEach((part, index) =>
      fireEvent.change(ui.getByRole("textbox", { name: new RegExp(part + " intervals", "i") }), {
        target: { value: answers[index] },
      }),
    );
    fireEvent.click(ui.getByRole("button", { name: /submit answer/i }));
    await waitFor(() =>
      expect(ui.getByRole("button", { name: "Start new attempt" })).toBeInTheDocument(),
    );
    expect(rows.srs_cards).toHaveLength(name === "Guided" ? 0 : 1);
    expect(rows.srs_review_log).toHaveLength(name === "Guided" ? 0 : 1);
  }
  expect(rows.activity_submissions).toHaveLength(4);
  for (const row of rows.activity_submissions) expect(row.courseKey).toBe("precalc");
  expect(rows.learning_evidence_receipts).toHaveLength(2);
  expect(rows.learning_evidence).toHaveLength(3);
  for (const row of rows.learning_evidence) expect(row.nodeId).toBe(NODE);
  const independent = rows.activity_submissions.find(
    (row) => row.activityId === "independent-activity",
  )!;
  expect(independent).toMatchObject({
    userId: "student",
    stableActivityId: `${NODE}.independent_practice`,
    attemptOrdinal: 1,
    score: 3,
    maxScore: 3,
  });
  expect(independent.submissionData.parts).toHaveLength(3);
  for (const part of independent.submissionData.parts)
    expect(part).toMatchObject({
      hintsUsed: 0,
      revealStepsSeen: 0,
      changedCount: 0,
      isCorrect: true,
      score: 1,
      maxScore: 1,
    });
  expect(rows.learning_evidence.find((row) => row.mode === "guided_practice")).not.toHaveProperty(
    "gradedEvidence",
  );
  expect(rows.learning_evidence.find((row) => row.mode === "independent_practice")).toMatchObject({
    learnerId: "student",
    submissionId: independent._id,
    activityId: `${NODE}.independent_practice`,
    attemptOrdinal: 1,
    occurredAt: 50,
    gradedEvidence: { isCorrect: true, score: 3, maxScore: 3 },
  });
  expect(rows.srs_cards[0]).toMatchObject({
    studentId: "student",
    objectiveId: NODE,
    variantKey: `${NODE}.independent_practice`,
    legacyProblemFamilyId: `${NODE}.independent_practice`,
    reps: 1,
    lapses: 0,
  });
  expect(rows.srs_review_log[0]).toMatchObject({
    studentId: "student",
    cardId: rows.srs_cards[0]._id,
    submissionId: independent._id,
    rating: "Good",
    reviewedAt: 50,
    evidence: { baseRating: "Good", timingAdjusted: false },
  });
  vi.mocked(Date.now).mockReturnValue(60);
  const replay = await evidencePOST(
    new Request("http://test.local/api/precalc/learning-evidence/precalculus-pilot", {
      method: "POST",
      headers: { "content-type": "application/json", "x-lesson-user": "student" },
      body: JSON.stringify({ submissionId: independent._id }),
    }),
  );
  expect(replay.status).toBe(200);
  expect(await replay.json()).toMatchObject({
    delivery: "replay",
    persisted: true,
    masteryApplied: true,
    kstApplied: false,
  });
  expect(rows.learning_evidence).toHaveLength(3);
  expect(rows.learning_evidence_receipts).toHaveLength(2);
  expect(rows.srs_cards).toHaveLength(1);
  expect(rows.srs_review_log).toHaveLength(1);
  expect(
    rows.activity_submissions.filter((row) => row.activityId === "guided-activity"),
  ).toHaveLength(2);
  expect(
    rows.activity_submissions.filter((row) => row.activityId === "independent-activity"),
  ).toHaveLength(1);

  cleanup();
  render(await lesson());
  for (const [mode, ordinal] of [
    ["guided", 2],
    ["independent", 1],
  ] as const) {
    const result = within(
      screen.getByRole("heading", { name: `Saved ${mode} attempt` }).closest("section")!,
    );
    expect(result.getByText(`Attempt ${ordinal}`)).toBeInTheDocument();
    expect(result.getByText(/^(Correct|Partly correct|Not correct yet)\./)).toBeVisible();
    expect(result.queryByText(/evidence|receipt|retry progress update/i)).toBeNull();
  }

  // A phase with other lesson content keeps its ordinary response form and history.
  rows.phase_sections.push({
    _id: "mixed-text",
    phaseVersionId: "phase",
    sequenceOrder: 3,
    sectionType: "text",
    createdAt: 1,
    content: { markdown: "Explain a related observation." },
  });
  rows.lesson_responses.push({
    _id: "historical-response",
    phaseId: "phase",
    learnerId: "student",
    response: "My earlier explanation",
    createdAt: 1,
  });
  cleanup();
  render(await lesson());
  expect(screen.getByText("Your work and explanation")).toBeInTheDocument();
  expect(screen.getByText("My earlier explanation")).toBeInTheDocument();

  rows.phase_sections.splice(1);
  rows.phase_sections[0].content.activityId = "wrong-physical";
  cleanup();
  render(await lesson());
  expect(screen.getByText("Your work and explanation")).toBeInTheDocument();

  rows.phase_sections[0].content.activityId = "source-activity";
  rows.phase_sections[0].content.componentKey = "unrelated-component";
  cleanup();
  render(await lesson());
  expect(screen.getByText("Your work and explanation")).toBeInTheDocument();

  rows.activities[0].approval.status = "unreviewed";
  rows.phase_sections[0].content = {};
  cleanup();
  render(await lesson());
  expect(screen.getByText("Your work and explanation")).toBeInTheDocument();
});
