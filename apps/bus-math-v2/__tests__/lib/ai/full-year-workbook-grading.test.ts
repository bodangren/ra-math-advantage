import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { coordinatesToA1 } from "@/components/activities/spreadsheet/SpreadsheetHelpers";
import { a1ToCoordinates, validateSubmission } from "@/lib/activities/spreadsheet-validation";
import { proposeWorkbookGrade } from "@/lib/ai/workbook-grade";
import { workbookInstructions } from "@/lib/curriculum/capstone-calendar";
import { buildPublishedCurriculumManifest } from "@/lib/curriculum/published-manifest";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";

const books = buildPublishedCurriculumManifest()
  .lessons.flatMap((l) => l.activities)
  .filter((a) => a.props.teacherReview)
  .map((a) => ({
    key: a.key,
    config: spreadsheetActivityPropsSchemas["spreadsheet-evaluator"].parse(a.props),
  }));
const send = vi.fn();
const router = vi.hoisted(() => vi.fn());
vi.mock("@math-platform/ai-tutoring", () => ({ resolveStructuredProviderFromEnv: () => router }));

describe("Published workbook grading", () => {
  beforeEach(() => {
    send.mockReset();
    router.mockReset();
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openai");
    vi.stubEnv("BM2_OPENAI_GRADING_MODEL", "test-model");
    vi.stubEnv("OPENAI_API_KEY", "test-only");
    vi.stubGlobal("fetch", send);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it.each(["openai", "openrouter"])(
    "keeps the observed presentation out of %s",
    async (provider) => {
      expect(books).toHaveLength(100);
      vi.stubEnv("BM2_WORKBOOK_PROVIDER", provider);
      const { config } = books.find((b) => b.key === "capstone-presentation-record")!;
      const initialData = config.initialData!;
      expect(
        await proposeWorkbookGrade({
          ...config,
          initialData,
          rubric: config.rubric!,
          spreadsheetData: initialData,
          validationResult: validateSubmission(initialData, config.targetCells, config.sheets),
        }),
      ).toBeNull();
      expect(send.mock.calls.length + router.mock.calls.length).toBe(0);
    },
  );

  it.each(books.filter((b) => b.key !== "capstone-presentation-record"))(
    "sends verified evidence for complete, unlinked and blank formulas in $key",
    async ({ config }) => {
      const initialData = config.initialData!;
      const instructions = workbookInstructions(config.templateId, config.instructions);
      if (config.templateId === "capstone-investor-ready-plan-project-evidence")
        expect(instructions).toMatch(/three earlier unit models.*disclose any assistance/);
      const rubric = config.rubric!;
      const spreadsheetData = structuredClone(initialData);
      const lockedCells: Record<string, string | number> = {};
      const addresses = new Set(rubric.flatMap((rule) => rule.cells));
      spreadsheetData.forEach((row, r) =>
        row.forEach((cell, c) => {
          const address = coordinatesToA1(r, c);
          if (!cell.readOnly) {
            expect(addresses.has(address), address).toBe(true);
            cell.value = "Synthetic explanation";
          } else if (cell.value !== "") lockedCells[address] = cell.value;
        }),
      );
      for (const t of config.targetCells) {
        const { row, col } = a1ToCoordinates(t.cell);
        spreadsheetData[row][col].value = t.expectedFormula ?? t.expectedValue;
      }
      const target = config.targetCells.find((t) =>
        t.inputChecks?.some((check) => check.expectedValue !== t.expectedValue),
      )!;
      const { row, col } = a1ToCoordinates(target.cell);
      const criteria = rubric.map(({ id, points, cells }) => ({
        id,
        points,
        cells: [cells[0]],
        missingEvidence: false,
        explanation: "Synthetic proposal",
      }));
      for (const value of [spreadsheetData[row][col].value, "=" + target.expectedValue, ""]) {
        spreadsheetData[row][col].value = value;
        const validationResult = validateSubmission(
          spreadsheetData,
          config.targetCells,
          config.sheets,
        );
        expect(validationResult.isComplete).toBe(value === target.expectedFormula);
        if (value === "=" + target.expectedValue)
          expect(validationResult.feedback.find((c) => c.cell === target.cell)).toMatchObject({
            isCorrect: false,
            actualValue: target.expectedValue,
          });
        send.mockResolvedValueOnce(
          Response.json({
            status: "completed",
            output: [
              {
                type: "message",
                role: "assistant",
                status: "completed",
                content: [{ type: "output_text", text: JSON.stringify({ criteria }) }],
              },
            ],
          }),
        );
        const proposal = await proposeWorkbookGrade({
          ...config,
          instructions,
          initialData,
          rubric,
          spreadsheetData,
          validationResult,
        });
        expect(proposal).toEqual(
          criteria.map((entry, i) => ({
            ...entry,
            missingEvidence: value === "" && rubric[i].cells.includes(target.cell),
          })),
        );
        const request = JSON.parse(send.mock.calls.at(-1)![1].body);
        expect(request.store).toBe(false);
        const cells = Object.fromEntries(
          [...addresses].map((address) => {
            const pos = a1ToCoordinates(address);
            return [address, spreadsheetData[pos.row][pos.col].value];
          }),
        );
        expect(JSON.parse(request.input[1].content)).toEqual({
          instructions,
          lockedCells,
          rubric,
          sheets: config.sheets,
          cells,
          checks: JSON.parse(JSON.stringify(validationResult.feedback)),
        });
      }
    },
  );
});
