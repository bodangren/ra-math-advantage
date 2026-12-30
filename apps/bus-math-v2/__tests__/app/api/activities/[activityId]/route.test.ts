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

  it("gives students a grading guide without the solution or private notes", async () => {
    mockFetchInternalQuery
      .mockReset()
      .mockResolvedValueOnce({ role: "student" })
      .mockResolvedValueOnce({
        ...fullActivity,
        componentKey: "spreadsheet-evaluator",
        props: {
          teacherReview: true,
          initialData: [[{ value: "Loan", readOnly: true }, { value: "" }]],
          rubric: [
            { id: "loan", description: "The loan is not revenue.", cells: ["B1"], points: 3 },
          ],
          gradingGuide: [{ description: "Private", points: 19 }],
        },
      });
    const result = await GET(
      buildRequest("http://localhost/api/activities/id"),
      buildContext("id"),
    );
    const { props } = await result.json();
    expect(props.gradingGuide).toEqual([
      { description: "Explain how the loan affects the accounts and profit.", points: 3 },
    ]);
    expect(props.rubric).toBeUndefined();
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

  it("restores saved fill-in marks without disclosing expected words", async () => {
    mockFetchInternalQuery
      .mockReset()
      .mockResolvedValueOnce({ role: "student" })
      .mockResolvedValueOnce({
        ...fullActivity,
        componentKey: "fill-in-the-blank",
        props: {
          sentences: [
            {
              id: "a",
              text: "A {blank}.",
              answer: "list",
              alternativeAnswers: ["dropdown", "choice"],
            },
            { id: "b", text: "B {blank}.", answer: "amber" },
          ],
        },
        savedQuiz: {
          attempts: 2,
          answers: { a: "dropdown", b: "green", extra: "hidden" },
          score: 1,
          maxScore: 2,
        },
      });
    const response = await GET(
      buildRequest("http://localhost/api/activities/id"),
      buildContext("id"),
    );
    const data = await response.json();
    expect(data.quizReview).toEqual({
      answers: { a: "dropdown", b: "green" },
      correct: { a: true, b: false },
      attempts: 2,
      passed: false,
      passingScore: 70,
    });
    expect(JSON.stringify(data)).not.toMatch(
      /list|choice|amber|hidden|savedQuiz|alternativeAnswers/,
    );
  });

  it("identifies numeric short answers without sharing the answer keys", async () => {
    mockFetchInternalQuery
      .mockReset()
      .mockResolvedValueOnce({ role: "student" })
      .mockResolvedValueOnce({
        ...fullActivity,
        props: {
          questions: [
            { id: "amount", type: "short-answer", correctAnswer: 520 },
            { id: "balance", type: "short-answer", correctAnswer: 0 },
            { id: "term", type: "short-answer", correctAnswer: "Asset" },
          ],
        },
      });
    const response = await GET(
      buildRequest("http://localhost/api/activities/id"),
      buildContext("id"),
    );
    expect((await response.json()).props.questions).toEqual([
      { id: "amount", type: "numeric-entry" },
      { id: "balance", type: "numeric-entry" },
      { id: "term", type: "short-answer" },
    ]);
  });

  it("rebuilds safe feedback on reload from saved responses and server keys", async () => {
    mockFetchInternalQuery
      .mockReset()
      .mockResolvedValueOnce({ role: "student" })
      .mockResolvedValueOnce({
        ...fullActivity,
        props: {
          maxAttempts: 2,
          questions: [
            {
              id: "q1",
              text: "Which account?",
              correctAnswer: "Ledger",
              explanation: "The answer is Ledger.",
            },
            { id: "q2", text: "Amount?", correctAnswer: 1750 },
          ],
        },
        savedQuiz: {
          attempts: 2,
          answers: { q1: "cash", q2: "$1,750", extra: "hidden" },
          score: 1,
          maxScore: 2,
        },
      });
    const result = await GET(
      buildRequest("http://localhost/api/activities/id"),
      buildContext("id"),
    );
    const body = await result.json();
    expect(body.quizReview).toEqual({
      answers: { q1: "cash", q2: "$1,750" },
      correct: { q1: false, q2: true },
      attempts: 2,
      maxAttempts: 2,
      passed: false,
    });
    expect(JSON.stringify(body)).not.toMatch(/Ledger|correctAnswer|savedQuiz|hidden|explanation/);
  });

  it("returns the teacher allowance and only this student's published answers and saved scores", async () => {
    mockFetchInternalQuery
      .mockReset()
      .mockResolvedValueOnce({ role: "student" })
      .mockResolvedValueOnce({
        ...fullActivity,
        props: {
          maxAttempts: 2,
          questions: [
            { id: "q", text: "What amount?", correctAnswer: 7902, explanation: "secret" },
          ],
        },
        savedQuiz: {
          attempts: 2,
          maxAttempts: 3,
          retestOpen: true,
          answers: { q: "11", extra: "hidden" },
          score: 0,
          maxScore: 1,
          history: [
            {
              attempts: 1,
              answers: { q: 20, other: "hidden" },
              score: 1,
              maxScore: 1,
              gradedBy: "hidden",
            },
          ],
        },
      });
    const response = await GET(
      buildRequest("http://localhost/api/activities/id"),
      buildContext("id"),
    );
    const body = await response.json();
    expect(body.quizReview).toMatchObject({
      attempts: 2,
      maxAttempts: 3,
      retestOpen: true,
      passed: false,
      hasPassed: true,
    });
    expect(body.quizReview.history).toEqual([
      { attempts: 1, answers: { q: "20" }, score: 1, maxScore: 1 },
      { attempts: 2, answers: { q: "11" }, score: 0, maxScore: 1 },
    ]);
    expect(JSON.stringify(body)).not.toMatch(/7902|secret|hidden|correctAnswer|gradedBy|savedQuiz/);
  });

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
