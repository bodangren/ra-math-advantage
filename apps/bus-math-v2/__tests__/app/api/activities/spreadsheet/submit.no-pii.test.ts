import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockRequireActiveRequestSessionClaims = vi.fn();
const mockRequireActiveStudentRequestClaims = vi.fn();
const mockFetchInternalQuery = vi.fn();
const mockFetchInternalMutation = vi.fn();
const mockValidateSpreadsheetData = vi.fn();
const mockValidateSubmission = vi.fn();
const mockResolveOpenRouterProviderFromEnv = vi.fn();
const mockResolveStructuredProviderFromEnv = vi.fn();
const mockStructuredProvider = vi.fn();
const afterResponse = vi.fn<(work: () => Promise<void>) => void>();

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: afterResponse,
}));

vi.mock("@/lib/auth/server", () => ({
  requireActiveRequestSessionClaims: mockRequireActiveRequestSessionClaims,
  requireActiveStudentRequestClaims: mockRequireActiveStudentRequestClaims,
}));

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mockFetchInternalQuery,
  fetchInternalMutation: mockFetchInternalMutation,
  internal: {
    activities: {
      getProfileByUserId: "internal.activities.getProfileByUserId",
      getActivityForValidation: "internal.activities.getActivityForValidation",
      submitSpreadsheet: "internal.activities.submitSpreadsheet",
      saveWorkbookProposal: "internal.activities.saveWorkbookProposal",
      updateAttemptWithAiFeedback: "internal.activities.updateAttemptWithAiFeedback",
    },
  },
}));

vi.mock("@/lib/activities/spreadsheet-validation", () => ({
  validateSpreadsheetData: mockValidateSpreadsheetData,
  validateSubmission: mockValidateSubmission,
  getCellValue: (data: Array<Array<{ value?: string | number }>>, cellRef: string) => {
    const match = cellRef.match(/^([A-Z]+)([0-9]+)$/);
    if (!match) return "";

    const colLabel = match[1];
    const rowIndex = Number(match[2]) - 1;
    let colIndex = 0;
    for (const char of colLabel) {
      colIndex = colIndex * 26 + (char.charCodeAt(0) - 64);
    }
    colIndex -= 1;

    return data[rowIndex]?.[colIndex]?.value ?? "";
  },
}));

vi.mock("@math-platform/ai-tutoring", () => ({
  resolveOpenRouterProviderFromEnv: mockResolveOpenRouterProviderFromEnv,
  resolveStructuredProviderFromEnv: mockResolveStructuredProviderFromEnv,
}));

const { POST } =
  await import("../../../../../app/api/activities/spreadsheet/[activityId]/submit/route");

const NO_PII_VALUES = [
  "Avery Quinn",
  "Jordan Lee",
  "avery.quinn@example.org",
  "jordan.lee@example.org",
  "aquinn42",
  "k17pii0000account",
];

function buildPostRequest(body: unknown) {
  return new Request("http://localhost/api/activities/spreadsheet/activity_123/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": "no-pii-key-1" },
    body: JSON.stringify(body),
  });
}

afterEach(() => vi.unstubAllEnvs());

describe("POST submit no-PII", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireActiveStudentRequestClaims.mockResolvedValue({
      sub: "k17pii0000account",
      username: "aquinn42",
      displayName: "Avery Quinn",
      email: "avery.quinn@example.org",
      role: "student",
      iat: 1,
      exp: 2,
    });
    mockValidateSpreadsheetData.mockReturnValue({ isValid: true });
    mockValidateSubmission.mockReturnValue({
      isComplete: true,
      totalCells: 1,
      correctCells: 1,
      feedback: [{ cell: "B2", isCorrect: true, expectedValue: 100, actualValue: 100 }],
    });
    mockFetchInternalQuery.mockImplementation(async (name: string) => {
      if (name === "internal.activities.getActivityForValidation") {
        return {
          componentKey: "spreadsheet-evaluator",
          displayName: "Test Sheet",
          props: {
            templateId: "template-1",
            instructions: "Fill the sheet",
            targetCells: [{ cell: "B2", expectedValue: 100 }],
          },
        };
      }
      return null;
    });
    mockFetchInternalMutation.mockImplementation(async (name: string) => {
      if (name === "internal.activities.submitSpreadsheet") {
        return { attemptId: "attempt-1", attemptNumber: 1 };
      }
      return {};
    });
    mockResolveOpenRouterProviderFromEnv.mockReturnValue(null);
    mockStructuredProvider.mockResolvedValue({
      ok: true,
      data: {
        preliminaryScore: 40,
        strengths: ["Good"],
        improvements: ["None"],
        nextSteps: ["Done"],
      },
      raw: "{}",
    });
    mockResolveStructuredProviderFromEnv.mockReturnValue(mockStructuredProvider);
  });

  it("captures a structured prompt with no fixture value", async () => {
    vi.stubEnv("BM2_SPREADSHEET_AI_FEEDBACK", "true");
    const response = await POST(buildPostRequest({ spreadsheetData: [[{ value: 100 }]] }), {
      params: Promise.resolve({ activityId: "activity_123" }),
    });

    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload.aiFeedback).toBeTruthy();
    expect(mockStructuredProvider.mock.calls.length).toBeGreaterThan(0);
    const sent = JSON.stringify(mockStructuredProvider.mock.calls);
    for (const value of NO_PII_VALUES) {
      expect(sent).not.toContain(value);
    }
  });
});

describe("reviewed workbook", () => {
  const rubric = [
    { id: "cost", description: "Use the assigned inputs.", cells: ["B1"], points: 5 },
  ];
  const spreadsheetData = [[{ value: 4, className: "bad" }, { value: "=A1+1" }]];
  const targetCells = [
    {
      cell: "B1",
      expectedValue: 5,
      expectedFormula: "=A1+1",
      inputChecks: [{ inputs: { A1: 5 }, expectedValue: 6 }],
    },
  ];
  const review = { status: "pending", maxScore: 5 };
  const result = { attemptId: "attempt", attemptNumber: 1, review };
  beforeEach(() => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openrouter");
    vi.stubEnv("OPENROUTER_MODEL_SPREADSHEET_EVAL", "~openai/gpt-luna-latest");
    vi.clearAllMocks();
    mockRequireActiveStudentRequestClaims.mockResolvedValue({ sub: "student", role: "student" });
    mockFetchInternalQuery.mockResolvedValue({
      componentKey: "spreadsheet-evaluator",
      props: {
        templateId: "template",
        instructions: "Use prices",
        teacherReview: true,
        rubric,
        targetCells,
        initialData: [[{ value: 4, readOnly: true }, { value: "" }]],
      },
    });
    mockFetchInternalMutation.mockResolvedValue(result);
    mockValidateSpreadsheetData.mockReturnValue({ isValid: true });
    mockValidateSubmission.mockReturnValue({
      isComplete: true,
      feedback: [{ cell: "B1", expectedValue: 5, actualValue: 5, isCorrect: true }],
      totalCells: 1,
      correctCells: 1,
    });
    mockResolveStructuredProviderFromEnv.mockReturnValue(mockStructuredProvider);
    mockStructuredProvider.mockRejectedValue(new Error("offline"));
  });
  it("uses the submitted question for the first proposal without exposing grading notes", async () => {
    const gradingInstructions = "Describe the rehearsal change and the remaining question.";
    mockFetchInternalMutation.mockResolvedValueOnce({ ...result, gradingInstructions });
    const saved = await POST(buildPostRequest({ attemptNumber: 0, spreadsheetData }), {
      params: Promise.resolve({ activityId: "a" }),
    });
    expect(await saved.json()).not.toHaveProperty("gradingInstructions");
    await afterResponse.mock.calls[0][0]();
    const messages = mockStructuredProvider.mock.calls[0][0].messages;
    expect(JSON.parse(messages[1].content).instructions).toBe(gradingInstructions);
  });
  it("keeps live delivery with the observing teacher", async () => {
    mockFetchInternalQuery.mockResolvedValueOnce({
      componentKey: "spreadsheet-evaluator",
      props: {
        templateId: "capstone-presentation-record",
        instructions: "Record the live pitch.",
        teacherReview: true,
        rubric: [{ ...rubric[0], id: "live-delivery" }],
        targetCells,
        initialData: [[{ value: 4, readOnly: true }, { value: "" }]],
      },
    });
    const saved = await POST(buildPostRequest({ attemptNumber: 0, spreadsheetData }), {
      params: Promise.resolve({ activityId: "a" }),
    });
    expect(saved.status).toBe(200);
    expect(afterResponse).not.toHaveBeenCalled();
  });
  it("saves before provider failure, omits private checks, and skips generation on retry", async () => {
    const send = () =>
      POST(buildPostRequest({ attemptNumber: 0, spreadsheetData }), {
        params: Promise.resolve({ activityId: "a" }),
      });
    const response = await send();
    expect(await response.json()).toEqual({ success: true, isComplete: false, ...result });
    expect(mockValidateSubmission).toHaveBeenCalledWith(
      [[{ value: 4, readOnly: true }, { value: "=A1+1" }]],
      targetCells,
    );
    expect(mockFetchInternalMutation).toHaveBeenCalledTimes(1);
    expect(mockStructuredProvider).not.toHaveBeenCalled();
    expect(afterResponse).toHaveBeenCalledTimes(1);
    // An immediate replay must not schedule a second proposal while the first is waiting.
    mockFetchInternalMutation.mockResolvedValue({ ...result, replayed: true });
    expect(await (await send()).json()).toEqual({ success: true, isComplete: false, ...result });
    expect(afterResponse).toHaveBeenCalledTimes(1);
    await afterResponse.mock.calls[0][0]();
    expect(mockFetchInternalMutation).toHaveBeenCalledTimes(2);
    expect(mockFetchInternalMutation.mock.invocationCallOrder[0]).toBeLessThan(
      mockStructuredProvider.mock.invocationCallOrder[0],
    );
    expect(mockStructuredProvider).toHaveBeenCalledTimes(1);
  });
  it.each(["", "   ", "  example  "])(
    "rejects an unchanged or empty entry %j before persistence or grading",
    async (value) => {
      const config = await mockFetchInternalQuery();
      config.props.initialData[0][1].value = "example";
      const response = await POST(
        buildPostRequest({
          attemptNumber: 0,
          spreadsheetData: [[{ value: 4, readOnly: false }, { value }]],
        }),
        { params: Promise.resolve({ activityId: "a" }) },
      );
      expect(response.status).toBe(422);
      expect(await response.json()).toEqual({ error: expect.stringMatching(/enter your work/i) });
      expect(mockFetchInternalMutation).not.toHaveBeenCalled();
      expect(mockStructuredProvider).not.toHaveBeenCalled();
    },
  );
  it("accepts a zero as student evidence", async () => {
    const response = await POST(
      buildPostRequest({ attemptNumber: 0, spreadsheetData: [[{ value: 4 }, { value: 0 }]] }),
      { params: Promise.resolve({ activityId: "a" }) },
    );
    expect(response.status).toBe(200);
    expect(mockFetchInternalMutation).toHaveBeenCalledWith(
      "internal.activities.submitSpreadsheet",
      expect.anything(),
    );
  });

  it("rejects changes to assigned balances", async () => {
    const response = await POST(
      buildPostRequest({ attemptNumber: 0, spreadsheetData: [[{ value: 5 }, { value: "=A1" }]] }),
      { params: Promise.resolve({ activityId: "a" }) },
    );
    expect(response.status).toBe(400);
    expect(mockFetchInternalMutation).not.toHaveBeenCalled();
  });

  function mockProposal(servedModel: string | null) {
    const criteria = [
      {
        id: "cost",
        points: 5,
        explanation: "The formula links to the assigned input.",
        cells: ["B1"],
        missingEvidence: false,
      },
    ];
    mockStructuredProvider.mockImplementationOnce(async (request) => {
      request.onUsage?.({ model: servedModel, usage: {} });
      return { ok: true, data: { criteria }, raw: "private" };
    });
    return criteria;
  }

  it.each([
    null,
    "~openai/gpt-luna-latest",
    "openai/gpt-luna-latest",
    "openai/sk-not-a-model",
    "openai/response details",
  ])("does not save a model alias or invalid model ID %j", async (model) => {
    mockProposal(model);
    await POST(buildPostRequest({ attemptNumber: 0, spreadsheetData }), {
      params: Promise.resolve({ activityId: "a" }),
    });
    await afterResponse.mock.calls[0][0]();
    expect(mockFetchInternalMutation).toHaveBeenCalledTimes(1);
  });

  it("stores the validated proposal on the exact saved attempt", async () => {
    const criteria = mockProposal("openai/test-snapshot");
    const response = await POST(buildPostRequest({ attemptNumber: 0, spreadsheetData }), {
      params: Promise.resolve({ activityId: "a" }),
    });
    expect(await response.json()).toEqual({ success: true, isComplete: false, ...result });
    expect(mockStructuredProvider).not.toHaveBeenCalled();
    expect(afterResponse).toHaveBeenCalledTimes(1);
    await afterResponse.mock.calls[0][0]();
    expect(mockFetchInternalMutation).toHaveBeenLastCalledWith(
      "internal.activities.saveWorkbookProposal",
      { attemptId: "attempt", criteria, servedModel: "openai/test-snapshot" },
    );
  });

  it("preserves the receipt when the server cannot start the preliminary grade", async () => {
    afterResponse.mockImplementationOnce(() => {
      throw new Error("after unavailable");
    });
    const response = await POST(buildPostRequest({ attemptNumber: 0, spreadsheetData }), {
      params: Promise.resolve({ activityId: "a" }),
    });
    expect(await response.json()).toEqual({ success: true, isComplete: false, ...result });
    expect(mockFetchInternalMutation).toHaveBeenCalledTimes(1);
    expect(afterResponse).toHaveBeenCalledTimes(1);
    expect(mockStructuredProvider).not.toHaveBeenCalled();
  });
  it("keeps the workbook pending if the proposal cannot be saved", async () => {
    mockProposal("openai/test-snapshot");
    const response = await POST(buildPostRequest({ attemptNumber: 0, spreadsheetData }), {
      params: Promise.resolve({ activityId: "a" }),
    });
    expect(await response.json()).toEqual({ success: true, isComplete: false, ...result });
    mockFetchInternalMutation.mockRejectedValueOnce(new Error("write unavailable"));
    await expect(afterResponse.mock.calls[0][0]()).resolves.toBeUndefined();
    expect(mockFetchInternalMutation).toHaveBeenCalledTimes(2);
    expect(mockStructuredProvider).toHaveBeenCalledTimes(1);
  });
  it("uses the assigned sheet ranges for sanitization and calculation", async () => {
    const sheets = [
      { name: "Prices", rows: 1 },
      { name: "Totals", rows: 1 },
    ];
    const initialData = [[{ value: 4, readOnly: true }], [{ value: "" }]];
    const linkedData = [[{ value: 4, readOnly: true }], [{ value: "=Prices!A1+1" }]];
    const linkedTargets = [{ cell: "A2", expectedValue: 5 }];
    mockFetchInternalQuery.mockResolvedValueOnce({
      componentKey: "spreadsheet-evaluator",
      props: {
        templateId: "links",
        instructions: "Link the price.",
        teacherReview: true,
        rubric: [{ ...rubric[0], cells: ["A2"] }],
        sheets,
        initialData,
        targetCells: linkedTargets,
      },
    });
    const response = await POST(
      buildPostRequest({
        attemptNumber: 0,
        spreadsheetData: linkedData,
        sheets: [{ name: "Spoof", rows: 2 }],
      }),
      { params: Promise.resolve({ activityId: "a" }) },
    );
    expect(response.status).toBe(200);
    expect(mockValidateSpreadsheetData).toHaveBeenCalledWith(initialData, sheets);
    expect(mockValidateSpreadsheetData).toHaveBeenCalledWith(linkedData, sheets);
    expect(mockValidateSubmission).toHaveBeenCalledWith(linkedData, linkedTargets, sheets);
  });

  it("requires a current attempt number and returns 409 on a stale submission", async () => {
    const send = (attemptNumber?: number) =>
      POST(buildPostRequest({ spreadsheetData, attemptNumber }), {
        params: Promise.resolve({ activityId: "a" }),
      });
    expect((await send()).status).toBe(400);
    expect((await send(-1)).status).toBe(400);
    expect(mockFetchInternalMutation).not.toHaveBeenCalled();
    mockFetchInternalMutation.mockRejectedValueOnce(new Error("stale_attempt"));
    expect((await send(0)).status).toBe(409);
    expect(mockFetchInternalMutation).toHaveBeenCalledWith(
      "internal.activities.submitSpreadsheet",
      expect.objectContaining({ attemptNumber: 0 }),
    );
    expect(mockStructuredProvider).not.toHaveBeenCalled();
  });
});
