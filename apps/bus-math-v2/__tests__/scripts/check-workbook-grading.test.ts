import { afterEach, describe, expect, it, vi } from "vitest";
import { runBenchmark } from "../../scripts/check-workbook-grading";

const propose = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ai/workbook-grade", () => ({ proposeWorkbookGrade: propose }));

afterEach(() => {
  vi.unstubAllEnvs();
  propose.mockReset();
});

const usage = {
  input_tokens: 600,
  output_tokens: 121,
  input_tokens_details: { cached_tokens: 50 },
};
const scores = (caseNumber: number) => ({
  caseNumber,
  criteria: ["accounts", "totals", "chart", "transfer"].map((id, i) => ({
    id,
    points: [3, 4, 3, caseNumber === 1 ? 4 : 0][i],
    missingEvidence: caseNumber === 3 && id === "transfer",
  })),
});
describe("synthetic workbook reference grades", () => {
  it("verifies three examples per unit and capstone locally", async () => {
    const report = await runBenchmark([]);
    expect(propose).not.toHaveBeenCalled();
    expect(report.mode).toBe("offline");
    expect(report.cases).toHaveLength(27);
    const expected = [
      [14, 10, 10],
      [10, 7, 7],
      [10, 9, 9],
      [12, 11, 11],
      [11, 10, 10],
      [13, 12, 12],
      [18, 16, 16],
      [10, 9, 8],
      [24, 23, 23],
    ];
    for (const [index, totals] of expected.entries()) {
      const id = index === 8 ? "capstone" : `unit-${index + 1}`;
      const cases = report.cases.slice(index * 3, index * 3 + 3);
      expect(cases.map((item) => item.id)).toEqual(
        ["complete", "incorrect", "missing"].map((name) => `${id}-${name}`),
      );
      expect(cases.map((item) => item.referenceScore)).toEqual(totals);
      expect(cases.map((item) => item.missingEvidence.length)).toEqual([0, 0, 1]);
      expect(cases.map((item) => item.failedChecks.length)).toEqual([
        0,
        [1, 3, 4, 5, 7].includes(index) ? (index === 1 ? 4 : 1) : 0,
        index === 1 ? 4 : 0,
      ]);
    }
    expect(report.cases[1]).toMatchObject({
      reference: [
        { id: "accounts", points: 3 },
        { id: "totals", points: 4 },
        { id: "chart", points: 3 },
        { id: "transfer", points: 0, missingEvidence: false },
      ],
    });
    expect(report.cases.at(-1)).toMatchObject({
      reference: expect.arrayContaining([{ id: "tour", points: 0, missingEvidence: true }]),
    });
    expect(JSON.stringify(report)).not.toMatch(
      /spreadsheetData|instructions|student|initialData|explanation":|Sarah|=SUM/,
    );
  }, 60000);

  it("rejects missing provider selection, invalid limits, offsets and implicit live runs", async () => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openrouter");
    await expect(runBenchmark(["--live", "--limit", "1"])).rejects.toThrow(/openai/);
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    for (const args of [
      ["--limit", "1"],
      ["--live"],
      ...["0", "-1", "1.5", "28", "1e2"].map((n) => ["--live", "--limit", n]),
      ["--live", "--limit", "2", "--offset", "26"],
      ["--live", "--limit", "1", "--budget-cents"],
      ["--live", "--limit", "1", "--budget-cents", "100", "--budget-cents", "100"],
      ...["0", "1.5", "-10", "1e2", "Infinity", "9007199254740992"].map((n) => [
        "--live",
        "--limit",
        "1",
        "--budget-cents",
        n,
      ]),
    ]) {
      await expect(runBenchmark(args, [scores(1)])).rejects.toThrow(/case limit|whole US cents/);
    }
    expect(propose).not.toHaveBeenCalled();
  });

  it("uses the actual Unit 8 interest change and a fully attempted wrong model tour", async () => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    const offline = await runBenchmark([]);
    if (offline.mode !== "offline") throw new Error("Expected draft cases.");
    const marks = offline.cases
      .slice(-3)
      .map((item, i) => ({ caseNumber: 25 + i, criteria: item.reference }));
    for (const row of marks)
      propose.mockImplementationOnce(async (_input, record) => {
        record(usage);
        return row.criteria;
      });
    await runBenchmark(["--live", "--limit", "3", "--offset", "24"], marks);
    const values = propose.mock.calls.map((call) => call[0].spreadsheetData);
    for (const [input] of propose.mock.calls) {
      expect(input.instructions).toMatch(/three earlier unit models.*cells.*sources.*assistance/i);
      const evidence = input.spreadsheetData[43][1].value;
      expect(evidence).toMatch(/Unit 3.*CashFlow!B8.*3,445/);
      expect(evidence).toMatch(/Unit 5.*Statements!B4.*9,345/);
      expect(evidence).toMatch(/Unit 8.*Dashboard!B4.*190.*191/);
      expect(evidence).toMatch(/assistance/);
    }
    expect(values[0][43][1].value).toMatch(/190.*191/);
    expect(values[0][43][1].value).not.toContain("changed Income!B4");
    expect(values[1][46][1].value).toMatch(/seconds.*150.*cash.*investor/i);
    expect(values[2][46][1].value).toBe("");
  });
  it("requires all requested teacher cases before a paid call and rejects invalid or extra evidence", async () => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    const row = scores(1);
    const bad = scores(2);
    bad.criteria[0].points = 4;
    const twice = scores(2);
    twice.criteria[1].id = "accounts";
    for (const input of [
      undefined,
      [],
      [row],
      [row, row],
      [row, bad],
      [row, twice],
      [row, { ...scores(2), studentName: "private" }],
      [row, { ...scores(2), criteria: [] }],
      [row, { ...scores(2), caseNumber: 28 }],
    ]) {
      await expect(runBenchmark(["--live", "--limit", "2"], input)).rejects.toThrow();
    }
    expect(propose).not.toHaveBeenCalled();
  }, 30000);
  it("validates teacher points locally without any request or draft substitutions", async () => {
    const first = scores(1);
    first.criteria[0].points = 2.5;
    first.criteria[3].missingEvidence = true;
    const report = await runBenchmark(["--check-scores", "--limit", "1"], [first]);
    expect(report).toMatchObject({
      mode: "teacher",
      cases: [{ caseNumber: 1, referenceScore: 13.5, missingEvidence: ["transfer"] }],
    });
    expect(propose).not.toHaveBeenCalled();
  });
  it("checks score and evidence separately and omits answers and provider text", async () => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    propose.mockImplementation(
      async (
        { rubric }: { rubric: { id: string; points: number; cells: string[] }[] },
        capture: (u: unknown) => void,
      ) => {
        capture(usage);
        return rubric.map((rule) => ({
          ...rule,
          points: rule.id === "accounts" ? 1 : rule.points,
          missingEvidence: rule.id === "totals",
          explanation: "Private provider text",
        }));
      },
    );
    const first = scores(1);
    first.criteria[0].points = 2;
    const report = await runBenchmark(["--live", "--limit", "2"], [scores(2), first]);
    expect(propose).toHaveBeenCalledOnce();
    expect(propose.mock.calls[0][0].validationResult.isComplete).toBe(true);
    expect(report.cases[0]).toMatchObject({
      id: "unit-1-complete",
      durationMs: expect.any(Number),
      referenceScore: 13,
      usage,
      proposedScore: 12,
      differences: [
        { id: "accounts", expectedPoints: 2, actualPoints: 1 },
        { id: "totals", expectedMissingEvidence: false, actualMissingEvidence: true },
      ],
    });
    expect(JSON.stringify(report)).not.toMatch(
      /Private provider text|spreadsheetData|=SUM|receivable/i,
    );
  });
  it("prices the pinned trial using cached inputs and all output, including a billed failure", async () => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    vi.stubEnv("BM2_OPENAI_GRADING_MODEL", "gpt-5.4-mini-2026-03-17");
    for (const n of [1, 2, 3])
      propose.mockImplementationOnce(async (_input, record) => {
        record({ ...usage, output_tokens_details: { reasoning_tokens: 50 } }, true);
        return n === 2 ? null : scores(n).criteria;
      });
    const report = await runBenchmark(
      ["--live", "--limit", "3"],
      [scores(1), scores(2), scores(3)],
    );
    // 550 regular input, 50 cached input, 121 output. Reasoning is part of output.
    expect(report.cases).toMatchObject([
      { caseNumber: 1, estimatedCostUsd: 0.00096075 },
      { caseNumber: 2, estimatedCostUsd: 0.00096075, proposedScore: null },
    ]);
    expect(propose).toHaveBeenCalledTimes(2);
  });

  it("stops the pinned trial when pricing cannot be verified", async () => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    vi.stubEnv("BM2_OPENAI_GRADING_MODEL", "gpt-5.4-mini-2026-03-17");
    for (const [matched, writes] of [
      [false, 0],
      [true, 10],
    ] as const) {
      propose.mockImplementationOnce(async (_input, record) => {
        record(
          { ...usage, input_tokens_details: { cached_tokens: 50, cache_write_tokens: writes } },
          matched,
        );
        return scores(1).criteria;
      });
      const report = await runBenchmark(["--live", "--limit", "2"], [scores(1), scores(2)]);
      expect(report.cases).toMatchObject([
        { caseNumber: 1, estimatedCostUsd: null, proposedScore: 14 },
      ]);
    }
    expect(propose).toHaveBeenCalledTimes(2);
  });
  it("stops on a missing proposal, error or missing usage", async () => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    propose
      .mockResolvedValueOnce(null)
      .mockRejectedValueOnce(new Error("confidential"))
      .mockResolvedValueOnce(scores(1).criteria);
    for (let i = 0; i < 3; i++) {
      const report = await runBenchmark(["--live", "--limit", "2"], [scores(1), scores(2)]);
      expect(report.cases).toHaveLength(1);
      expect(report.cases[0]).toMatchObject({
        id: "unit-1-complete",
        usage: null,
        proposedScore: i === 2 ? 14 : null,
      });
      expect(JSON.stringify(report)).not.toMatch(/confidential|Sarah|investor/i);
    }
    expect(propose).toHaveBeenCalledTimes(3);
  }, 15000);
  it("handles case offsets, shuffled teacher rows and successful comparisons", async () => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    for (const n of [2, 3])
      propose.mockImplementationOnce(async (_input, record) => {
        record(usage);
        return scores(n).criteria;
      });
    const report = await runBenchmark(
      ["--live", "--limit", "2", "--offset", "1"],
      [scores(3), scores(2), scores(1)],
    );
    expect(report.cases).toMatchObject([
      { caseNumber: 2, proposedScore: 10, differences: [] },
      { caseNumber: 3, proposedScore: 10, differences: [] },
    ]);
    expect(propose).toHaveBeenCalledTimes(2);
    expect(propose.mock.calls[0][0]).not.toHaveProperty("reference");
  });
});
