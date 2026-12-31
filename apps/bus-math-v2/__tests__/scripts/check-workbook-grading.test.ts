import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runBenchmark } from "../../scripts/check-workbook-grading";
afterEach(() => vi.unstubAllEnvs());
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

    expect(report.mode).toBe("offline");
    if (report.mode !== "offline") throw Error();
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
});
const models = ["luna", "terra", "sol"].map((family, i) => ({
  id: "~openai/gpt-" + family + "-latest",
  alias_target: { slug: "openai/gpt-6-" + family },
  pricing: {
    prompt: i === 0 ? "0.0000001" : String((i + 1) / 1e6),
    completion: "0.00001",
    input_cache_write: "0.000003",
  },
  supported_parameters: ["structured_outputs", "max_tokens", "response_format"],
}));
const live = ["--live", "--limit", "3", "--budget-cents", "100"];
const grades = [1, 2, 3].map(scores);
const wire = vi.fn<typeof fetch>();
let count = 0;
let bodies: { model: string; messages: { content: string }[] }[] = [];
function simulated(data: unknown = models, patch: Record<string, unknown> = {}, finish = "stop") {
  wire.mockImplementation(async (input, init) => {
    const req = new Request(input, init);
    if (req.url === "https://openrouter.ai/api/v1/models") {
      expect(req.headers.get("authorization")).toBeNull();
      return Response.json({ data });
    }
    expect(req.redirect).toBe("manual");
    expect(req.url).toBe("https://openrouter.ai/api/v1/chat/completions");
    const body = await req.json();
    bodies.push(body);
    count++;
    const item = models.find((x) => x.id === body.model)!;
    const rubric = JSON.parse(body.messages[1].content).rubric;
    const criteria = rubric.map((r: { id: string; cells: string[] }) => ({
      id: r.id,
      points: 1,
      cells: [r.cells[0]],
      explanation: "private text",
      missingEvidence: false,
    }));
    return Response.json({
      id: "gen-private",
      system_fingerprint: null,
      object: "chat.completion",
      created: 1,
      model: item.alias_target.slug,
      choices: [
        {
          index: 0,
          finish_reason: finish,
          message: { role: "assistant", content: JSON.stringify({ criteria }) },
        },
      ],
      usage: {
        prompt_tokens: 800,
        completion_tokens: 500,
        total_tokens: 1300,
        completion_tokens_details: { reasoning_tokens: 220 },
        cost: 0.0002,
        is_byok: true,
        cost_details: {
          upstream_inference_cost: 0.004,
          upstream_inference_prompt_cost: 0.001,
          upstream_inference_completions_cost: 0.003,
        },
        ...patch,
      },
    });
  });
}
beforeEach(() => {
  bodies = [];
  count = 0;
  wire.mockReset();
  vi.stubGlobal("fetch", wire);
  vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openrouter");
  vi.stubEnv("OPENROUTER_API_KEY", "test-only-private");
  vi.stubEnv("OPENROUTER_MODEL_SPREADSHEET_EVAL", "unchanged");
  vi.stubEnv("OPENROUTER_API_BASE", undefined);
  vi.stubEnv("OPENROUTER_DEBUG", undefined);
  simulated();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it("compares all three models with identical inputs even when marks differ", async () => {
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  const report = await runBenchmark(live, grades);
  expect(report.mode).toBe("live");
  if (report.mode !== "live") throw Error();
  expect(count).toBe(9);
  expect(report.cases).toHaveLength(9);
  expect(report.reservedCents).toBeGreaterThan(0);
  expect(report.reservedCents).toBeLessThanOrEqual(100);
  expect(process.env.OPENROUTER_MODEL_SPREADSHEET_EVAL).toBe("unchanged");
  expect(report.cases[0]).toMatchObject({
    requestedModel: models[0].id,
    servedModel: models[0].alias_target.slug,
    durationMs: expect.any(Number),
    usage: {
      promptTokens: 800,
      completionTokens: 500,
      reasoningTokens: 220,
      byok: true,
      openRouterUsd: 0.0002,
      upstreamUsd: 0.004,
    },
    scores: grades[0].criteria.map((c) => expect.objectContaining({ id: c.id, points: 1 })),
  });
  expect(JSON.stringify(report)).not.toMatch(
    /private|spreadsheetData|explanation|=SUM|metadata|gen-/,
  );
  expect(log).not.toHaveBeenCalled();
  for (const m of models) {
    const group = bodies.filter((b) => b.model === m.id);
    expect(group).toHaveLength(3);
    expect(group.map((b) => b.messages)).toEqual(bodies.slice(0, 3).map((b) => b.messages));
    for (const b of group) {
      expect(b).toMatchObject({
        max_tokens: 4096,
        provider: {
          only: ["openai"],
          allow_fallbacks: false,
          require_parameters: true,
          max_price: {
            prompt: m === models[0] ? "0.1" : String(Number(m.pricing.prompt) * 1e6),
            completion: "10",
            request: "0",
          },
        },
        response_format: { type: "json_schema", json_schema: { strict: true } },
      });
      expect(b.messages[1].content).not.toMatch(
        /referenceScore|expectedPoints|caseNumber|missingEvidence/,
      );
    }
  }
}, 30000);
it("refuses implicit or excessive spending and alternate endpoints before network access", async () => {
  for (const args of [
    ["--limit", "3"],
    live.slice(0, 3),
    ...["0", "-1", "1.5", "101", "1e2", "NaN"].map((n) => [...live.slice(0, 4), n]),
    ["--live", "--limit", "4", "--budget-cents", "100"],
    ["--live", "--limit", "3", "--offset", "3", "--budget-cents", "100"],
  ]) {
    await expect(runBenchmark(args, grades)).rejects.toThrow();
  }
  for (const [key, value] of [
    ["OPENROUTER_API_KEY", ""],
    ["OPENROUTER_DEBUG", "1"],
    ["OPENROUTER_API_BASE", "https://invalid.invalid"],
    ["BM2_WORKBOOK_PROVIDER", "manual"],
  ]) {
    const prior = process.env[key];
    vi.stubEnv(key, value);
    await expect(runBenchmark(live, grades)).rejects.toThrow();
    vi.stubEnv(key, prior);
  }
  expect(wire).not.toHaveBeenCalled();
});
it("prices the entire run first and rejects invalid, omitted or excessive prices", async () => {
  for (const v of ["", undefined, "-0.01", "Infinity", "1.4", "0", "NaN"]) {
    simulated([
      ...models.slice(0, 2),
      { ...models[2], pricing: { prompt: "0.000001", completion: v } },
    ]);
    await expect(runBenchmark(live, grades)).rejects.toThrow();
  }
  for (const extra of [
    { internal_reasoning: "1" },
    { input_cache_write_1h: "1" },
    { request: "1" },
    { overrides: [{ min_prompt_tokens: 4000 }] },
  ]) {
    simulated([{ ...models[0], pricing: { ...models[0].pricing, ...extra } }, ...models.slice(1)]);
    await expect(runBenchmark(live, grades)).rejects.toThrow();
  }
  simulated([{ ...models[0], alias_target: models[1].alias_target }, ...models.slice(1)]);
  await expect(runBenchmark(live, grades)).rejects.toThrow();
  simulated(models.slice(1));
  await expect(runBenchmark(live, grades)).rejects.toThrow();
  simulated();
  await expect(runBenchmark([...live.slice(0, 4), "1"], grades)).rejects.toThrow();
  expect(count).toBe(0);
}, 30000);
it.each([
  { is_byok: false },
  { is_byok: undefined },
  { cost: 2 },
  { cost: undefined },
  { cost_details: undefined },
  { total_tokens: 1 },
])("stops on missing or unsafe billing data %j", async (patch) => {
  simulated(models, patch);
  const report = await runBenchmark(live, grades);
  expect(report.cases).toHaveLength(1);
  expect(count).toBe(1);
  expect(report).toMatchObject({ complete: false });
});
it("records the cost on a truncated result without retrying", async () => {
  simulated(models, {}, "length");
  const result = await runBenchmark(live, grades);
  expect(count).toBe(1);
  expect(result.cases[0]).toMatchObject({ scores: null, usage: { upstreamUsd: 0.004 } });
});
it("never retries a provider error or prints its details", async () => {
  wire
    .mockResolvedValueOnce(Response.json({ data: models }))
    .mockResolvedValue(
      Response.json({ error: { message: "private error", code: 503 } }, { status: 503 }),
    );
  const result = await runBenchmark(live, grades);
  expect(wire).toHaveBeenCalledTimes(2);
  expect(result).toMatchObject({ complete: false, cases: [{ scores: null }] });
  expect(JSON.stringify(result)).not.toContain("private");
});
it("parses the twelve chat marks and checks all limits offline", async () => {
  const line = grades
    .flatMap((g, i) =>
      g.criteria.map(
        (c, j) => String(i + 1) + "abcd"[j] + " " + c.points + (c.missingEvidence ? "M" : ""),
      ),
    )
    .join(", ");
  const checked = await runBenchmark(["--check-scores", "--limit", "3"], line);
  expect(checked.cases[2]).toMatchObject({ missingEvidence: ["transfer"] });
  for (const bad of [
    undefined,
    line.slice(5),
    line.replace("1a", "2a"),
    line.replace("1a 3", "1a 5"),
    [grades[0]],
    [...grades, grades[0]],
    grades.map((g) => ({ ...g, name: "private" })),
  ])
    await expect(runBenchmark(live, bad)).rejects.toThrow();
  expect(wire).not.toHaveBeenCalled();
});

it("stops at a temporary redirect without replaying a paid request", async () => {
  wire
    .mockResolvedValueOnce(Response.json({ data: models }))
    .mockResolvedValue(
      new Response(null, { status: 307, headers: { location: "https://invalid.invalid/never" } }),
    );
  const result = await runBenchmark(live, grades);
  expect(result).toMatchObject({ complete: false, cases: [{ scores: null }] });
  expect(wire).toHaveBeenCalledTimes(2);
  expect(new Request(...wire.mock.calls[1]).redirect).toBe("manual");
});
