import PrecalcLesson from "@/components/precalc/Lesson";

vi.mock("@/lib/courses/access", () => ({
  requireCourse: async (_role: string, _params: unknown, path: string) => ({
    courseKey: "precalc",
    claims: await dashboardMocks.requireStudentSessionClaims(path),
  }),
}));
import projection from "@/curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json";
import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PRECALCULUS_PILOT_NODE_ID } from "@/lib/precalc/learning-evidence/precalc-pilot";
import {
  generateTopic11IntervalGraph,
  gradeTopic11IntervalGraph,
  type Topic11IntervalAnswers,
} from "@/lib/precalc/practice/topic11-interval-graph";

const dashboardMocks = vi.hoisted(() => ({
  requireStudentSessionClaims: vi.fn(),
  fetchInternalQuery: vi.fn(),
  pilotKnowledgeStateQuery: "learningEvidence:getPrecalculusPilotKnowledgeState",
  approvedTopic11PilotQuery: "activities:getApprovedPrecalculusPilot",
  approvedTopic11WorkedQuery: "activities:getApprovedTopic11WorkedSource",
  topic11DeliveryStateQuery: "activities:getTopic11LearnerDeliveryState",
}));

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: (ref: unknown, args: unknown) =>
    ref === "lesson"
      ? Promise.resolve({ title: "Change in Tandem", phases: [] })
      : ref === "activities:getSavedTopic11Practice"
        ? Promise.resolve({ guidedPractice: null, independentPractice: null })
        : ref === "student:getDashboardData"
          ? Promise.resolve({ assignments: [], dueReviews: [] })
          : ref === dashboardMocks.approvedTopic11PilotQuery
            ? // Hypothetical approved query result. Current draft publication is tested separately.
              Promise.resolve(
                projection.activities.filter(
                  (row) =>
                    row.nodeId ===
                    "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs",
                ),
              )
            : ref === dashboardMocks.approvedTopic11WorkedQuery
              ? Promise.resolve({
                  stableActivityId:
                    "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs.worked_example",
                  props: {},
                })
              : ref === dashboardMocks.topic11DeliveryStateQuery
                ? Promise.resolve("ready_for_practice")
                : dashboardMocks.fetchInternalQuery(ref, args),
  internal: {
    precalc: {
      course: { getLesson: "lesson" },
      activities: {
        getSavedTopic11Practice: "activities:getSavedTopic11Practice",
        getApprovedPrecalculusPilot: dashboardMocks.approvedTopic11PilotQuery,
        getApprovedTopic11WorkedSource: dashboardMocks.approvedTopic11WorkedQuery,
        getTopic11LearnerDeliveryState: dashboardMocks.topic11DeliveryStateQuery,
      },
      learningEvidence: {
        getPrecalculusPilotKnowledgeState: dashboardMocks.pilotKnowledgeStateQuery,
      },
      student: {
        getDashboardData: "student:getDashboardData",
      },
    },
  },
}));

const PILOT_ACTIVITY_ID = `${PRECALCULUS_PILOT_NODE_ID}.guided_practice`;
const INDEPENDENT_ACTIVITY_ID = `${PRECALCULUS_PILOT_NODE_ID}.independent_practice`;
const SERVER_SUBMISSION_ID = "activity_submissions:precalc-pilot-opaque";
const savedAttempt = {
  mode: "guided_practice",
  submissionId: SERVER_SUBMISSION_ID,
  attemptOrdinal: 4,
  submittedAt: 10,
  score: 2,
  maxScore: 3,
  feedback: "Stored feedback.",
  deliveryState: "needs_delivery",
} as const;
const SAFE_SERVER_FEEDBACK = "3/3 interval classifications matched the server rubric.";
const PILOT_TITLE = "Identify intervals of increase, decrease, and constant behavior from graphs";
const DASHBOARD_NOW = Date.parse("2026-08-21T12:00:00.000Z");
const SEED_ZERO_GRAPH = generateTopic11IntervalGraph(0);
const SEED_TWO_GRAPH = generateTopic11IntervalGraph(2);
const SOURCE_CORRECT_ANSWERS = {
  increasingIntervals: SEED_ZERO_GRAPH.increasingIntervals
    .map(([start, end]) => `[${start},${end}]`)
    .join(" U "),
  decreasingIntervals: SEED_ZERO_GRAPH.decreasingIntervals
    .map(([start, end]) => `[${start},${end}]`)
    .join(" U "),
  constantIntervals: "none",
};

type PilotComponent = React.ComponentType<{
  activityProps?: import("@math-platform/math-content/schemas").IntervalClassificationProps;
  mode?: "guided_practice" | "independent_practice";
  seed?: number;
  savedResult?: import("@/components/precalc/student/PrecalculusMasteryAdvantagePilot").SavedPrecalculusPractice;
}>;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function requestBody(call: readonly unknown[]): Record<string, unknown> {
  const options = call[1] as RequestInit;
  return JSON.parse(String(options.body)) as Record<string, unknown>;
}

function requestHeader(call: readonly unknown[], name: string): string | null {
  const options = call[1] as RequestInit;
  return new Headers(options.headers).get(name);
}

async function loadPilot(): Promise<PilotComponent> {
  try {
    const importedModule = await vi.importActual<Record<string, unknown>>(
      "@/components/precalc/student/PrecalculusMasteryAdvantagePilot",
    );
    if (typeof importedModule.PrecalculusMasteryAdvantagePilot !== "function") {
      throw new Error("PrecalculusMasteryAdvantagePilot is not exported");
    }
    return importedModule.PrecalculusMasteryAdvantagePilot as PilotComponent;
  } catch (error) {
    const detail = error instanceof Error ? ` ${error.message}` : "";
    throw new Error(
      "Missing AP Precalculus student pilot component. Export PrecalculusMasteryAdvantagePilot from " +
        `apps/pre-calculus/components/student/PrecalculusMasteryAdvantagePilot.tsx.${detail}`,
    );
  }
}

function completeTopicOnePointOne() {
  fireEvent.change(screen.getByRole("textbox", { name: /increasing intervals/i }), {
    target: { value: SOURCE_CORRECT_ANSWERS.increasingIntervals },
  });
  fireEvent.change(screen.getByRole("textbox", { name: /decreasing intervals/i }), {
    target: { value: SOURCE_CORRECT_ANSWERS.decreasingIntervals },
  });
  fireEvent.change(screen.getByRole("textbox", { name: /constant intervals/i }), {
    target: { value: SOURCE_CORRECT_ANSWERS.constantIntervals },
  });
  fireEvent.click(screen.getByRole("button", { name: /submit answer/i }));
}

describe("PrecalculusMasteryAdvantagePilot acceptance", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    dashboardMocks.requireStudentSessionClaims.mockReset();
    dashboardMocks.requireStudentSessionClaims.mockResolvedValue({
      sub: "profiles:authenticated-precalc-student",
      role: "student",
    });
    dashboardMocks.fetchInternalQuery.mockReset();
    dashboardMocks.fetchInternalQuery
      .mockResolvedValueOnce({
        nodeId: PRECALCULUS_PILOT_NODE_ID,
        title: PILOT_TITLE,
        status: "in_progress",
        readiness: "ready",
        rawAnswer: SOURCE_CORRECT_ANSWERS.increasingIntervals,
        cardId: "srs_cards:private",
        reviewId: "srs_review_log:private",
        edge: "private-graph-edge",
        otherNodeId: "math.precalc.skill.1.2.compute-and-interpret-average-rate-of-change",
      })
      .mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows a saved result without a write and starts a blank new attempt", async () => {
    const Pilot = await loadPilot();
    render(<Pilot savedResult={{ ...savedAttempt, deliveryState: "delivered" }} />);
    expect(screen.getByText("Score: 2 of 3")).toBeInTheDocument();
    expect(screen.getByText("Stored feedback.")).toBeInTheDocument();
    expect(
      screen.queryByRole("textbox", { name: /increasing intervals/i }),
    ).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Start new attempt" }));
    expect(screen.getByRole("textbox", { name: /increasing intervals/i })).toHaveValue("");
    expect(screen.getByText("Score: 2 of 3")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["guided_practice", 0, ["［０，３］ Ｕ （７，９）", "［３，７］", "none"]],
    ["independent_practice", 2, ["［０，２］", "（４，８）", "［２，４］"]],
  ] as const)("scores full-width interval delimiters in %s", async (mode, seed, values) => {
    const Pilot = await loadPilot();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, 500));
    render(<Pilot mode={mode} seed={seed} />);
    screen.getAllByRole("textbox").forEach((field, index) => {
      fireEvent.change(field, { target: { value: values[index] } });
    });
    fireEvent.click(screen.getByRole("button", { name: /submit answer/i }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    const { answers, parts } = requestBody(fetchMock.mock.calls[0]!);
    const grade = gradeTopic11IntervalGraph(seed, answers as Topic11IntervalAnswers);
    expect(grade.score).toBe(3);
    expect(parts).toEqual(grade.parts.map(({ partId, rawAnswer }) => ({ partId, rawAnswer })));
  });

  it.each([true, false])(
    "restores an Independent score and switches from saved Form B = %s to the opposite graph",
    async (alternate) => {
      const Pilot = await loadPilot();
      render(
        <Pilot
          mode="independent_practice"
          seed={2}
          activityProps={{
            prompt: "Classify each interval.",
            domain: [...SEED_TWO_GRAPH.domain],
            points: SEED_TWO_GRAPH.points.map((point) => ({ ...point })),
            changePoints: [...SEED_TWO_GRAPH.changePoints],
            presentationMode: "independent_practice",
          }}
          savedResult={{
            ...savedAttempt,
            mode: "independent_practice",
            deliveryState: "delivered",
            ...(alternate ? { alternate: true } : {}),
          }}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Start new attempt" }));
      const graph = screen.getByRole("img", { name: /interval graph/i });
      expect(graph).toHaveTextContent(alternate ? "Domain 0 to 8" : "Domain 0 to 9");
      expect(screen.getByText("Score: 2 of 3")).toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it.each([true, false])(
    "accepts only practice evidence on saved Form B when a receipt claims credit = %s",
    async (credit) => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse({
          persisted: true,
          masteryApplied: credit,
          kstApplied: false,
          delivery: "replay",
          decision: {
            idempotency: "new",
            exposureState: "introduced",
            eligible: credit,
            reason: credit ? "eligible" : "ungraded_evidence",
            masteryBearing: credit,
          },
        }),
      );
      const Pilot = await loadPilot();
      render(
        <Pilot
          mode="independent_practice"
          seed={2}
          savedResult={{ ...savedAttempt, mode: "independent_practice", alternate: true }}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Retry progress update" }));
      if (credit)
        expect(await screen.findByRole("alert")).toHaveTextContent(
          "Your work is saved. We could not confirm your progress.",
        );
      else
        await waitFor(() =>
          expect(screen.queryByRole("button", { name: "Retry progress update" })).toBeNull(),
        );
      expect(requestHeader(fetchMock.mock.calls[0] ?? [], "X-Practice-Form")).toBeNull();
    },
  );

  it("retries a missing receipt with only the saved submission ID", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        persisted: true,
        masteryApplied: false,
        kstApplied: false,
        delivery: "replay",
        decision: {
          idempotency: "new",
          exposureState: "introduced",
          eligible: false,
          reason: "ungraded_evidence",
          masteryBearing: false,
        },
      }),
    );
    const Pilot = await loadPilot();
    render(<Pilot savedResult={savedAttempt} />);
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Retry progress update" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/precalc/learning-evidence/precalculus-pilot");
    expect(requestBody(fetchMock.mock.calls[0] ?? [])).toStrictEqual({
      submissionId: SERVER_SUBMISSION_ID,
    });
  });

  it("keeps saved delivery separate from a fresh attempt and guards a double click", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          persisted: true,
          masteryApplied: false,
          kstApplied: false,
          delivery: "replay",
          decision: {
            idempotency: "new",
            exposureState: "introduced",
            eligible: false,
            reason: "ungraded_evidence",
            masteryBearing: false,
          },
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          submissionId: "activity_submissions:fresh",
          score: 3,
          maxScore: 3,
          attemptOrdinal: 5,
          feedback: SAFE_SERVER_FEEDBACK,
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          persisted: true,
          masteryApplied: false,
          kstApplied: false,
          delivery: "new",
          decision: {
            idempotency: "new",
            exposureState: "introduced",
            eligible: false,
            reason: "ungraded_evidence",
            masteryBearing: false,
          },
        }),
      );
    const Pilot = await loadPilot();
    render(<Pilot savedResult={savedAttempt} />);
    fireEvent.click(screen.getByRole("button", { name: "Start new attempt" }));
    const retry = screen.getByRole("button", { name: "Retry progress update" });
    fireEvent.click(retry);
    fireEvent.click(retry);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    completeTopicOnePointOne();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      "/api/precalc/activities/precalculus-pilot/submissions",
    );
    expect(requestBody(fetchMock.mock.calls[1] ?? [])).toMatchObject({
      activityId: PILOT_ACTIVITY_ID,
      status: "submitted",
    });
    expect(requestBody(fetchMock.mock.calls[2] ?? [])).toStrictEqual({
      submissionId: "activity_submissions:fresh",
    });
  });

  it("keeps a malformed saved delivery response available for an explicit retry", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ persisted: true }));
    const Pilot = await loadPilot();
    render(<Pilot savedResult={savedAttempt} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry progress update" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Your work is saved. We could not confirm your progress.",
    );
    expect(screen.getByRole("button", { name: "Retry progress update" })).toBeInTheDocument();
  });

  it("keeps a teacher-blocked saved receipt undelivered", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        persisted: false,
        masteryApplied: false,
        kstApplied: false,
        delivery: "new",
        decision: {
          idempotency: "new",
          exposureState: "awaiting_teacher_exposure",
          eligible: false,
          reason: "awaiting_teacher_exposure",
          masteryBearing: false,
        },
      }),
    );
    const Pilot = await loadPilot();
    render(<Pilot savedResult={savedAttempt} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry progress update" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/teacher.*try again/i);
    expect(screen.getByText("Score: 2 of 3")).toBeVisible();
    expect(screen.getByRole("button", { name: "Retry progress update" })).toBeInTheDocument();
  });

  it("hides retry when a refreshed receipt rejects the same saved attempt", async () => {
    const Pilot = await loadPilot();
    const view = render(<Pilot savedResult={savedAttempt} />);
    expect(screen.getByRole("button", { name: "Retry progress update" })).toBeInTheDocument();
    view.rerender(<Pilot savedResult={{ ...savedAttempt, deliveryState: "invalid_receipt" }} />);
    expect(screen.queryByRole("button", { name: "Retry progress update" })).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("replaces saved delivery state when the saved submission changes", async () => {
    const Pilot = await loadPilot();
    const view = render(
      <Pilot
        savedResult={{
          mode: "guided_practice",
          submissionId: "submission:old",
          attemptOrdinal: 4,
          submittedAt: 10,
          score: 2,
          maxScore: 3,
          feedback: "Old feedback.",
          deliveryState: "needs_delivery",
        }}
      />,
    );
    expect(screen.getByText("Your work is saved. Update your progress.")).toBeInTheDocument();
    view.rerender(
      <Pilot
        savedResult={{
          mode: "guided_practice",
          submissionId: "submission:new",
          attemptOrdinal: 5,
          submittedAt: 20,
          score: 3,
          maxScore: 3,
          feedback: "New feedback.",
          deliveryState: "delivered",
        }}
      />,
    );
    expect(screen.getByText("Attempt 5")).toBeInTheDocument();
    expect(screen.getByText("Score: 3 of 3")).toBeInTheDocument();
    expect(screen.queryByText(/evidence delivered|receipt|Update your progress/i)).toBeNull();
    expect(screen.queryByText("Your work is saved. Update your progress.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry progress update" })).not.toBeInTheDocument();
  });

  it("keeps the score and removes retry if the source is no longer approved", async () => {
    const Pilot = await loadPilot();
    const view = render(<Pilot savedResult={savedAttempt} />);
    expect(screen.getByRole("button", { name: "Retry progress update" })).toBeInTheDocument();
    view.rerender(
      <Pilot savedResult={{ ...savedAttempt, deliveryState: "delivery_unavailable" }} />,
    );
    expect(screen.getByText("Score: 2 of 3")).toBeInTheDocument();
    expect(
      screen.getByText("Your work is saved but not counted. Tell your teacher."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry progress update" })).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not offer delivery retry for an invalid saved receipt", async () => {
    const Pilot = await loadPilot();
    render(<Pilot savedResult={{ ...savedAttempt, deliveryState: "invalid_receipt" }} />);
    expect(
      screen.getByText("Your work is saved but not counted. Tell your teacher."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry progress update" })).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends all three raw Topic 1.1 classifications to the producer, then only an opaque ID to evidence", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          submissionId: SERVER_SUBMISSION_ID,
          score: 3,
          maxScore: 3,
          feedback: SAFE_SERVER_FEEDBACK,
          attemptOrdinal: 4,
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          persisted: true,
          masteryApplied: false,
          kstApplied: false,
          delivery: "new",
          decision: {
            idempotency: "new",
            exposureState: "introduced",
            eligible: false,
            reason: "ungraded_evidence",
            masteryBearing: false,
          },
        }),
      );
    const Pilot = await loadPilot();

    render(<Pilot />);
    completeTopicOnePointOne();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    const createCall = fetchMock.mock.calls[0] ?? [];
    expect(createCall[0]).toBe("/api/precalc/activities/precalculus-pilot/submissions");
    const createEnvelope = requestBody(createCall);
    expect(createEnvelope).toMatchObject({
      contractVersion: "practice.v1",
      activityId: PILOT_ACTIVITY_ID,
      mode: "guided_practice",
      status: "submitted",
    });
    expect(createEnvelope.answers).toStrictEqual({
      increasingIntervals: SOURCE_CORRECT_ANSWERS.increasingIntervals,
      decreasingIntervals: SOURCE_CORRECT_ANSWERS.decreasingIntervals,
      constantIntervals: SOURCE_CORRECT_ANSWERS.constantIntervals,
    });
    expect(requestHeader(createCall, "Idempotency-Key")).toEqual(expect.any(String));
    expect(createEnvelope).not.toHaveProperty("submissionId");
    expect(createEnvelope).not.toHaveProperty("score");
    expect(createEnvelope).not.toHaveProperty("maxScore");
    expect(createEnvelope).not.toHaveProperty("isCorrect");
    expect(createEnvelope).not.toHaveProperty("attemptOrdinal");

    const evidenceCall = fetchMock.mock.calls[1] ?? [];
    expect(evidenceCall[0]).toBe("/api/precalc/learning-evidence/precalculus-pilot");
    const evidenceBody = requestBody(evidenceCall);
    expect(evidenceBody).toStrictEqual({ submissionId: SERVER_SUBMISSION_ID });
    expect(JSON.stringify(evidenceBody)).not.toContain("increasingIntervals");
    expect(JSON.stringify(evidenceBody)).not.toContain("decreasingIntervals");
    expect(JSON.stringify(evidenceBody)).not.toContain("constantIntervals");
    expect(JSON.stringify(evidenceBody)).not.toContain("score");
    expect(JSON.stringify(evidenceBody)).not.toContain("maxScore");
    expect(await screen.findByText("Score: 3 of 3")).toBeInTheDocument();
    expect(
      screen.getAllByRole("status").some((status) => status.textContent?.includes("Correct.")),
    ).toBe(true);
  });

  it("retries only opaque evidence delivery after a producer result already exists", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          submissionId: SERVER_SUBMISSION_ID,
          score: 3,
          maxScore: 3,
          feedback: SAFE_SERVER_FEEDBACK,
          attemptOrdinal: 4,
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ error: "Evidence delivery failed" }, 500))
      .mockResolvedValueOnce(
        jsonResponse({
          persisted: true,
          masteryApplied: false,
          kstApplied: false,
          delivery: "new",
          decision: {
            idempotency: "new",
            exposureState: "introduced",
            eligible: false,
            reason: "ungraded_evidence",
            masteryBearing: false,
          },
        }),
      );
    const Pilot = await loadPilot();

    render(<Pilot />);
    completeTopicOnePointOne();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/your work is saved.*could not confirm your progress/i);
    const retryButton = screen.getByRole("button", { name: /retry progress update/i });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(requestBody(fetchMock.mock.calls[1] ?? [])).toStrictEqual({
      submissionId: SERVER_SUBMISSION_ID,
    });

    fireEvent.click(retryButton);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    expect(fetchMock.mock.calls[2]?.[0]).toBe("/api/precalc/learning-evidence/precalculus-pilot");
    const retryEvidenceBody = requestBody(fetchMock.mock.calls[2] ?? []);
    expect(retryEvidenceBody).toStrictEqual({ submissionId: SERVER_SUBMISSION_ID });
    expect(JSON.stringify(retryEvidenceBody)).not.toContain("increasingIntervals");
    expect(JSON.stringify(retryEvidenceBody)).not.toContain("decreasingIntervals");
    expect(JSON.stringify(retryEvidenceBody)).not.toContain("constantIntervals");
    expect(JSON.stringify(retryEvidenceBody)).not.toContain("score");
    expect(JSON.stringify(retryEvidenceBody)).not.toContain("maxScore");
    expect(
      fetchMock.mock.calls.filter(
        ([url]) => url === "/api/precalc/activities/precalculus-pilot/submissions",
      ),
    ).toHaveLength(1);
  });

  it("shows the authoritative server score and the teacher-first result for awaiting exposure", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          submissionId: SERVER_SUBMISSION_ID,
          score: 3,
          maxScore: 3,
          feedback: SAFE_SERVER_FEEDBACK,
          attemptOrdinal: 4,
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          persisted: false,
          masteryApplied: false,
          kstApplied: false,
          delivery: "new",
          decision: {
            idempotency: "new",
            exposureState: "awaiting_teacher_exposure",
            eligible: false,
            reason: "awaiting_teacher_exposure",
            masteryBearing: false,
          },
        }),
      );
    const Pilot = await loadPilot();

    render(<Pilot />);
    completeTopicOnePointOne();

    expect(await screen.findByText("Score: 3 of 3")).toBeInTheDocument();
    expect(
      screen.getAllByRole("status").some((status) => status.textContent?.includes("Correct.")),
    ).toBe(true);
    await waitFor(() => {
      expect(
        screen
          .getAllByRole("status")
          .some((status) => /complete.*teacher.*before.*mastery/i.test(status.textContent ?? "")),
      ).toBe(true);
    });
  });

  it("retries a failed create with the identical envelope and Idempotency-Key before opaque evidence delivery", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({ error: "Unable to save the practice submission." }, 500),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          submissionId: SERVER_SUBMISSION_ID,
          score: 3,
          maxScore: 3,
          feedback: SAFE_SERVER_FEEDBACK,
          attemptOrdinal: 1,
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          persisted: true,
          masteryApplied: false,
          kstApplied: false,
          delivery: "new",
          decision: {
            idempotency: "new",
            exposureState: "introduced",
            eligible: false,
            reason: "ungraded_evidence",
            masteryBearing: false,
          },
        }),
      );
    const Pilot = await loadPilot();

    render(<Pilot />);
    completeTopicOnePointOne();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/unable to save|retry/i);
    const retryButton = screen.getByRole("button", { name: /retry/i });
    expect(retryButton).toBeEnabled();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const originalCreateCall = fetchMock.mock.calls[0] ?? [];
    const originalEnvelope = requestBody(originalCreateCall);
    const originalKey = requestHeader(originalCreateCall, "Idempotency-Key");
    expect(originalKey).toEqual(expect.any(String));

    fireEvent.click(retryButton);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    const retryCreateCall = fetchMock.mock.calls[1] ?? [];
    expect(retryCreateCall[0]).toBe("/api/precalc/activities/precalculus-pilot/submissions");
    expect(requestBody(retryCreateCall)).toStrictEqual(originalEnvelope);
    expect(requestHeader(retryCreateCall, "Idempotency-Key")).toBe(originalKey);

    const evidenceCall = fetchMock.mock.calls[2] ?? [];
    expect(evidenceCall[0]).toBe("/api/precalc/learning-evidence/precalculus-pilot");
    expect(requestBody(evidenceCall)).toStrictEqual({ submissionId: SERVER_SUBMISSION_ID });
  });

  it("renders Guided Practice scaffolding with accessible help and the generated graph", async () => {
    const Pilot = await loadPilot();

    render(<Pilot />);

    expect(
      screen.getByRole("heading", { name: "Guided Practice: Classify Graph Intervals" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Mark the domain endpoints and the change points x=3 and x=7."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Read each graph segment from left to right and decide whether it rises, falls, or stays flat.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Write each interval. Use U or ∪ between multiple intervals. Enter none when no interval exists.",
      ),
    ).toBeInTheDocument();
    const graph = screen.getByRole("img", { name: /interval graph/i });
    const firstStep = screen.getByText(
      "Mark the domain endpoints and the change points x=3 and x=7.",
    );
    const inputs = [
      screen.getByRole("textbox", { name: /increasing intervals/i }),
      screen.getByRole("textbox", { name: /decreasing intervals/i }),
      screen.getByRole("textbox", { name: /constant intervals/i }),
    ];
    expect(graph.compareDocumentPosition(firstStep) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(firstStep.compareDocumentPosition(inputs[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    const help = [
      "Find every segment that rises.",
      "Find every segment that falls.",
      "Check whether any segment stays flat.",
    ];
    inputs.forEach((input, index) => {
      const helpId = input.getAttribute("aria-describedby");
      expect(helpId).toBeTruthy();
      expect(helpId ? document.getElementById(helpId) : null).toHaveTextContent(help[index]);
    });
  });

  it("renders Independent Practice from seed 2 without Guided scaffolding and submits its exact envelope", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          submissionId: SERVER_SUBMISSION_ID,
          score: 3,
          maxScore: 3,
          feedback: SAFE_SERVER_FEEDBACK,
          attemptOrdinal: 1,
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          persisted: true,
          masteryApplied: true,
          kstApplied: false,
          delivery: "new",
          decision: {
            idempotency: "new",
            exposureState: "introduced",
            eligible: true,
            reason: "eligible",
            masteryBearing: true,
          },
        }),
      );
    const Pilot = await loadPilot();
    const independentAnswers = {
      increasingIntervals: SEED_TWO_GRAPH.increasingIntervals
        .map(([start, end]) => `[${start},${end}]`)
        .join(" U "),
      decreasingIntervals: SEED_TWO_GRAPH.decreasingIntervals
        .map(([start, end]) => `[${start},${end}]`)
        .join(" U "),
      constantIntervals: "none",
    };

    render(<Pilot mode="independent_practice" seed={2} />);

    expect(
      screen.getByRole("heading", { name: "Independent Practice: Classify Graph Intervals" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /interval graph/i })).toBeInTheDocument();
    expect(
      screen.queryByText("Mark the domain endpoints and the change points x=3 and x=7."),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Find every segment that rises.")).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("textbox", { name: /increasing intervals/i }), {
      target: { value: independentAnswers.increasingIntervals },
    });
    fireEvent.change(screen.getByRole("textbox", { name: /decreasing intervals/i }), {
      target: { value: independentAnswers.decreasingIntervals },
    });
    fireEvent.change(screen.getByRole("textbox", { name: /constant intervals/i }), {
      target: { value: independentAnswers.constantIntervals },
    });
    fireEvent.click(screen.getByRole("button", { name: /submit answer/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const createCall = fetchMock.mock.calls[0] ?? [];
    expect(requestBody(createCall)).toMatchObject({
      activityId: INDEPENDENT_ACTIVITY_ID,
      mode: "independent_practice",
      status: "submitted",
      answers: independentAnswers,
    });
    expect(requestBody(createCall)).not.toHaveProperty("score");
    expect(requestBody(createCall)).not.toHaveProperty("isCorrect");
    expect(requestBody(createCall)).not.toHaveProperty("maxScore");
    const graph = screen.getByRole("img", { name: /interval graph/i });
    const firstInput = screen.getByRole("textbox", { name: /increasing intervals/i });
    expect(graph.compareDocumentPosition(firstInput) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("gives separate mode instances unique heading and help IDs", async () => {
    const Pilot = await loadPilot();

    render(
      <>
        <Pilot />
        <Pilot mode="independent_practice" seed={2} />
      </>,
    );

    const headings = screen.getAllByRole("heading", { name: /Practice: Classify Graph Intervals/ });
    expect(new Set(headings.map((heading) => heading.id)).size).toBe(2);
    const inputs = screen.getAllByRole("textbox");
    expect(
      new Set(inputs.slice(0, 3).map((input) => input.getAttribute("aria-describedby"))).size,
    ).toBe(3);
    expect(inputs.slice(3).every((input) => !input.hasAttribute("aria-describedby"))).toBe(true);
  });

  it("renders the interactive pilot in Topic 1.1", async () => {
    vi.spyOn(Date, "now").mockReturnValue(DASHBOARD_NOW);
    const Lesson = (await import("@/app/student/[course]/lesson/[lessonSlug]/page")).default;
    render(
      await PrecalcLesson(
        (await Lesson({ params: Promise.resolve({ course: "precalc", lessonSlug: "1.1" }) })).props,
      ),
    );
    expect(dashboardMocks.requireStudentSessionClaims).toHaveBeenCalledWith(
      "/student/precalc/lesson/1.1",
    );
    for (const mode of ["guided_practice", "independent_practice"])
      expect(
        document.querySelectorAll('[id="' + PRECALCULUS_PILOT_NODE_ID + "-" + mode + '"]'),
      ).toHaveLength(1);
    expect(dashboardMocks.fetchInternalQuery).toHaveBeenCalledWith(
      dashboardMocks.pilotKnowledgeStateQuery,
      {
        learnerId: "profiles:authenticated-precalc-student",
        now: DASHBOARD_NOW,
      },
    );
    expect(dashboardMocks.requireStudentSessionClaims.mock.invocationCallOrder[0]).toBeLessThan(
      dashboardMocks.fetchInternalQuery.mock.invocationCallOrder[0] ?? Infinity,
    );

    expect(screen.getAllByText(PILOT_TITLE)).toHaveLength(2);
    expect(screen.getAllByText(/in progress/i)).toHaveLength(2);
    expect(screen.getAllByText(/Ready to practice/i)).toHaveLength(2);
    expect(screen.queryByText("srs_cards:private")).not.toBeInTheDocument();
    expect(screen.queryByText("srs_review_log:private")).not.toBeInTheDocument();
    expect(screen.queryByText("private-graph-edge")).not.toBeInTheDocument();
    expect(
      screen.queryByText("math.precalc.skill.1.2.compute-and-interpret-average-rate-of-change"),
    ).not.toBeInTheDocument();

    expect(screen.queryByTestId("precalc-topic-1-1-daily")).not.toBeInTheDocument();
    const masteryCard = screen
      .getByRole("heading", { name: "Guided Practice: Classify Graph Intervals" })
      .closest("section");
    expect(masteryCard).not.toBeNull();
    if (!masteryCard) throw new Error("Missing Mastery Advantage card.");
    const masteryAdvantage = within(masteryCard);
    expect(
      masteryAdvantage.getByRole("textbox", { name: /increasing intervals/i }),
    ).toBeInTheDocument();
    expect(
      masteryAdvantage.getByRole("textbox", { name: /decreasing intervals/i }),
    ).toBeInTheDocument();
    expect(
      masteryAdvantage.getByRole("textbox", { name: /constant intervals/i }),
    ).toBeInTheDocument();
    expect(masteryAdvantage.getByRole("button", { name: /submit answer/i })).toBeInTheDocument();
  });
});
