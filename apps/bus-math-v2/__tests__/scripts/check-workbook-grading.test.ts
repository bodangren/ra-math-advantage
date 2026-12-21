import { afterEach, describe, expect, it, vi } from "vitest";
import { runBenchmark } from "../../scripts/check-workbook-grading";

const propose = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ai/workbook-grade", () => ({ proposeWorkbookGrade: propose }));

afterEach(() => {
  vi.unstubAllEnvs();
  propose.mockReset();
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
    ]) {
      await expect(runBenchmark(args)).rejects.toThrow();
    }
    expect(propose).not.toHaveBeenCalled();
  });

  it("checks score and evidence separately and omits answers and provider text", async () => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    propose.mockImplementation(
      async ({ rubric }: { rubric: { id: string; points: number; cells: string[] }[] }) =>
        rubric.map((rule) => ({
          ...rule,
          points: rule.id === "accounts" ? 1 : rule.points,
          missingEvidence: rule.id === "totals",
          explanation: "Private provider text",
        })),
    );
    const report = await runBenchmark(["--live", "--limit", "1"]);
    expect(propose).toHaveBeenCalledOnce();
    expect(propose.mock.calls[0][0].validationResult.isComplete).toBe(true);
    expect(report.cases[0]).toMatchObject({
      id: "unit-1-complete",
      durationMs: expect.any(Number),
      referenceScore: 14,
      proposedScore: 12,
      differences: [
        { id: "accounts", expectedPoints: 3, actualPoints: 1 },
        { id: "totals", expectedMissingEvidence: false, actualMissingEvidence: true },
      ],
    });
    expect(JSON.stringify(report)).not.toMatch(
      /Private provider text|spreadsheetData|=SUM|receivable/i,
    );
  });
  it("preserves an unavailable result and limits the run to the requested cases", async () => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    propose.mockResolvedValueOnce(null).mockRejectedValueOnce(new Error("confidential"));
    const report = await runBenchmark(["--live", "--limit", "2", "--offset", "25"]);
    expect(propose).toHaveBeenCalledTimes(2);
    expect(report.cases).toMatchObject([
      { id: "capstone-incorrect", proposedScore: null },
      { id: "capstone-missing", proposedScore: null, missingEvidence: ["tour"] },
    ]);
    expect(JSON.stringify(report)).not.toMatch(/confidential|Sarah|investor/i);
  }, 15000);
});
