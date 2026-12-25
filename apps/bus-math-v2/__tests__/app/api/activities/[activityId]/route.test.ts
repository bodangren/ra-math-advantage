import { accountingEquationEventPropsSchema } from "@/lib/schemas/accounting-equation-event.schema";
import { convexToJson, jsonToConvex } from "convex/values";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";

const mockRequireActiveRequestSessionClaims = vi.fn();
const mockFetchInternalQuery = vi.fn();

vi.mock("@/lib/auth/server", () => ({
  requireActiveRequestSessionClaims: mockRequireActiveRequestSessionClaims,
}));

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mockFetchInternalQuery,
  internal: {
    api: {
      getProfile: "internal.api.getProfile",
    },
    activities: {
      getActivityById: "internal.activities.getActivityById",
    },
  },
}));

const { GET } = await import("../../../../../app/api/activities/[activityId]/route");

function buildContext(activityId: string) {
  return {
    params: Promise.resolve({ activityId }),
  };
}

function buildRequest(url: string) {
  return new Request(url) as NextRequest;
}

const fullActivity = {
  id: "7a0bfc56-4b5a-4c41-a90e-0e5cc2e7319b",
  componentKey: "comprehension-quiz",
  props: {
    questions: [
      {
        id: "q1",
        text: "Choose one",
        correctAnswer: "A",
      },
    ],
  },
  gradingConfig: {
    autoGrade: true,
    passingScore: 70,
  },
};

describe("GET /api/activities/[activityId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockRequireActiveRequestSessionClaims.mockResolvedValue({
      sub: "profile_123",
      username: "student",
      role: "student",
      iat: 1,
      exp: 2,
    });

    mockFetchInternalQuery
      .mockResolvedValueOnce({ role: "student" })
      .mockResolvedValueOnce(fullActivity);
  });

  it("returns 401 when unauthenticated or deactivated", async () => {
    mockRequireActiveRequestSessionClaims.mockResolvedValue(
      new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 }),
    );

    const response = await GET(
      buildRequest("http://localhost/api/activities/7a0bfc56-4b5a-4c41-a90e-0e5cc2e7319b"),
      buildContext("7a0bfc56-4b5a-4c41-a90e-0e5cc2e7319b"),
    );

    expect(response.status).toBe(401);
  });

  it("keeps the published loan explanation for students in the Worked example", async () => {
    const { getBm2AccountingEquationEventProps, BM2_ACCOUNTING_EQUATION_EVENT_ACTIVITIES } =
      await import("@/lib/practice/accounting-equation-event-activities");
    const props = getBm2AccountingEquationEventProps(BM2_ACCOUNTING_EQUATION_EVENT_ACTIVITIES[0]);
    mockFetchInternalQuery
      .mockReset()
      .mockResolvedValueOnce({ role: "student" })
      .mockResolvedValueOnce({
        ...fullActivity,
        componentKey: "accounting-equation-event",
        stableActivityId: props.activityId,
        props: jsonToConvex(convexToJson(accountingEquationEventPropsSchema.parse(props))),
      });
    const response = await GET(
      buildRequest("http://localhost/api/activities/id"),
      buildContext("id"),
    );
    expect((await response.json()).props).toEqual(props);
  });

  it.each(["spreadsheet", "spreadsheet-evaluator"])(
    "keeps %s starter cells and hides private grading scenarios",
    async (componentKey) => {
      const target = {
        cell: "C1",
        expectedValue: 12,
        expectedFormula: "=A1*B1",
        inputChecks: [{ inputs: { A1: 5 }, expectedValue: 15 }],
      };
      mockFetchInternalQuery
        .mockReset()
        .mockResolvedValueOnce({ role: "student" })
        .mockResolvedValueOnce({
          ...fullActivity,
          componentKey,
          props: {
            initialData: [[{ value: 4 }]],
            teacherReview: true,
            targetCells: [target],
            rubric: [{ description: "Private marking notes" }],
          },
        });
      const result = await GET(
        buildRequest("http://localhost/api/activities/id"),
        buildContext("id"),
      );
      expect((await result.json()).props).toEqual({
        initialData: [[{ value: 4 }]],
        teacherReview: true,
        targetCells: [{ cell: "C1" }],
      });
    },
  );

  it("redacts answer keys and grading internals for students", async () => {
    const response = await GET(
      buildRequest("http://localhost/api/activities/7a0bfc56-4b5a-4c41-a90e-0e5cc2e7319b"),
      buildContext("7a0bfc56-4b5a-4c41-a90e-0e5cc2e7319b"),
    );

    expect(response.status).toBe(200);
    const payload = await response.json();

    expect(payload.gradingConfig).toBeNull();
    expect(payload.props.questions[0]).not.toHaveProperty("correctAnswer");
    expect(mockFetchInternalQuery).toHaveBeenNthCalledWith(1, "internal.api.getProfile", {
      userId: "profile_123",
    });
    expect(mockFetchInternalQuery).toHaveBeenNthCalledWith(
      2,
      "internal.activities.getActivityById",
      {
        activityId: "7a0bfc56-4b5a-4c41-a90e-0e5cc2e7319b",
        userId: "profile_123",
      },
    );
  });
});
