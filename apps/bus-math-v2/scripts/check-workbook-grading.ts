// In apps/bus-math-v2, run "node --import tsx scripts/check-workbook-grading.ts" for offline checks.
// After spending approval, set BM2_WORKBOOK_PROVIDER=openai. Append "--live --limit N [--offset N]".
// For a budgeted trial, append "--budget-cents N" with the approved remaining US cents.
// Supply teacher scores on standard input. Use --check-scores instead of --live to verify them offline.
// The offset starts at zero. Stop at the first mismatch, failure or unavailable usage report.
import { readFileSync } from "node:fs";
import { z } from "zod";
import { fileURLToPath } from "node:url";
import { workbookInstructions } from "@/lib/curriculum/capstone-calendar";
import { buildPublishedCurriculumManifest } from "@/lib/curriculum/published-manifest";
import {
  a1ToCoordinates,
  getCellValue,
  validateSubmission,
} from "@/lib/activities/spreadsheet-validation";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";
import type { proposeWorkbookGrade, WorkbookUsage } from "@/lib/ai/workbook-grade";

type Input = Parameters<typeof proposeWorkbookGrade>[0];
type Example = {
  answers: Record<string, string>;
  incorrect: Record<string, string>;
  incorrectCriterion: string;
  missingCriterion: string;
  omit: string[];
};

// Draft teacher references. Each complete response earns the full rubric score.
// The incorrect or missing response loses only the named criterion. Retain independent credit.
// A constant in a formula fails the input change check even if it gives the original answer.
const examples: Example[] = [
  {
    answers: {
      B21: "Cash rises by $100 and receivables fall by $100. The assets bar stays at $8,800. Liabilities stay at $4,000.",
      B22: "The investment adds $500 to Cash and Owner's Capital. Assets of $9,300 equal liabilities of $4,000 plus equity of $5,300. Buying equipment adds $200 to Equipment and subtracts $200 from Cash. The totals stay the same.",
      B23: "Accept A for Cash. Reject X. Compare source references and dates with amounts to find the same cash receipt twice.",
    },
    incorrect: {
      B22: "The investment reduces Cash and Capital by $500. The equipment purchase reduces Equipment by $200 and increases Cash by $200. Assets of $8,300 equal liabilities of $4,000 plus equity of $4,300.",
      B23: "Accept X for Cash and reject A. Different row numbers prove that the same cash receipt was entered only once.",
    },
    incorrectCriterion: "transfer",
    missingCriterion: "transfer",
    omit: ["B22", "B23"],
  },
  {
    answers: {
      B22: "For INV-53, debit Accounts Receivable and credit Service Revenue for $680. The repair increases net income by $680 without a cash receipt.",
    },
    incorrect: {
      B18: "=0",
      B19: "=0",
      B20: "=0",
      B21: "=0",
      B22: "For INV-53, debit Service Revenue and credit Accounts Receivable for $680. Net income falls by $680 when we bill the customer.",
    },
    incorrectCriterion: "statement",
    missingCriterion: "statement",
    omit: ["B18", "B19", "B20", "B21", "B22"],
  },
  {
    answers: {
      B42: "Income!B5 shows $2,660 in profit. CashFlow!B5 shows $2,515 in operating cash. Subtract the $530 in uncollected revenue and add back $385 in noncash depreciation.",
    },
    incorrect: {
      B42: "Start with $2,660 from Income!B5. Add the $530 in unpaid sales and subtract $385 for depreciation. CashFlow!B5 should show $2,805 in operating cash.",
    },
    incorrectCriterion: "explain",
    missingCriterion: "explain",
    omit: ["B42"],
  },
  {
    answers: {
      B17: "Employer expense of $3,308.69 equals $2,660.94 in net wages plus $647.75 in unpaid liabilities. Rate code 2 pays $21.50 per hour. Only 3 of 43 hours earn the overtime rate.",
    },
    incorrect: { B16: "=647.75" },
    incorrectCriterion: "B16",
    missingCriterion: "explanation",
    omit: ["B17"],
  },
  {
    answers: {
      B22: "Year one expense is $9,000 with double declining balance, $3,900 with straight line and $2,990 with units of production. Buying the machine uses $6,000 in cash. The supplier finances the rest. Depreciation reduces profit without a cash payment. Add back $3,900 to get $9,600 in operating cash.",
    },
    incorrect: { B21: "=3600" },
    incorrectCriterion: "B21",
    missingCriterion: "explanation",
    omit: ["B22"],
  },
  {
    answers: {
      B28: "Keep the $2,360 quote while job costs stay at $1,682. This gives a 28.73% margin. Stock costs $19 per replacement unit. Keep the $32 stock price to earn $13 per unit and cover fixed costs at 104 units.",
    },
    incorrect: { B24: "=40.309155766944116" },
    incorrectCriterion: "B24",
    missingCriterion: "explanation",
    omit: ["B28"],
  },
  {
    answers: {
      B21: "Choose the second offer. Downside cash covers 1.56 times the payment instead of 0.78 times. The first offer keeps all ownership but risks a missed payment. The second gives up 15% ownership. A further cash drop below $1,128.05 could still cause a missed payment.",
    },
    incorrect: {
      B21: "Choose the first offer. It gives 1.56 times coverage and the second gives 0.78 times. The first gives up 15% ownership. The second keeps full ownership. A further drop in available cash will raise coverage.",
    },
    incorrectCriterion: "explain",
    missingCriterion: "explain",
    omit: ["B21"],
  },
  {
    answers: {
      B18: "Replace Model!B4 in the sales calculation with Model!B3 for current units. The dashboard shows $2,280 in cash. Each unit contributes $27. At 155 units profit is $785. At 156 it is $812. This is the first whole volume that meets the $800 target.",
    },
    incorrect: { B17: "=812" },
    incorrectCriterion: "B17",
    missingCriterion: "explain",
    omit: ["B18"],
  },
  {
    answers: {
      B40: "Plan for 200 units and $3,445 in closing cash. The minimum is 191 units for $1,271.50 in net income. At 190 units income is $1,240. At 150 units the business loses $20 and cash falls to $1,870. Both opening and closing balance differences are zero.",
      B44: "I used my three unit projects and the assigned case. I adapted Unit 3 CashFlow!B8 to use opening cash from Inputs!B11. CashFlow!B4 now shows $3,445. I adapted Unit 5 Statements!B4 to include opening equipment. Balance!B2 now shows $9,345 after depreciation. I reused Unit 8 Income!B4 and Dashboard!B4. The new $20 interest reduces net income from $1,575 to $1,555. The minimum sales target rises from 190 to 191 units. I added Funding!B1:B2 to compare both offers. I used no outside sources or assistance.",
      B45: "Use the $735 loan to fund production at 200 units. The 9.375% operating margin and 9.256% net margin support the $20 interest payment. Cash ends at $3,445. Investor funding raises profit to $1,575 from $1,555 but gives up 4% ownership. The loan keeps full ownership and ends with $3,360 in principal.",
      B46: "Sell 200 units at $84 each. Keep variable cost at $52.50 and fixed cash costs at $4,095. Review orders each week. Reduce purchases if projected sales fall below 191 units.",
      B47: "In 20 seconds show sales of 200 units. In 40 seconds change Inputs!B3 to 150. Trace the $20 loss to lower operating cash, $1,870 closing cash and lower retained earnings on Balance. In 30 seconds answer the investor question. Can sales fall to 190 units and meet the goal? No. Net income falls to $1,240, below $1,260.",
      B48: "I tested both volume cases and reconciled both balance checks. Late collections can reduce cash below the forecast. Review unpaid invoices each week.",
    },
    incorrect: {
      B47: "In 20 seconds show sales of 200 units. In 40 seconds change Inputs!B3 to 150 units. Show how lower volume increases profit by $1,575, raises cash to $5,020 and raises retained earnings. In 30 seconds answer the investor question. Can we sell 150 units and meet the goal? Yes. Net income rises to $3,130.",
    },
    incorrectCriterion: "tour",
    missingCriterion: "tour",
    omit: ["B47"],
  },
];

const variants = ["complete", "incorrect", "missing"] as const;

export function prepareGradingCase(
  index: number,
  lessons: ReturnType<typeof buildPublishedCurriculumManifest>["lessons"],
) {
  const unit = Math.floor(index / variants.length) + 1;
  const example = examples[unit - 1];
  const variant = variants[index % variants.length];
  const id = `${unit === 9 ? "capstone" : "unit-" + unit}-${variant}`;
  const lesson = lessons.find(
    (item) =>
      item.unitNumber === unit &&
      (unit === 9 ? item.slug === "capstone-investor-ready-plan" : item.orderIndex === 11),
  );
  const workbook = lesson?.activities.find(
    (item) => item.componentKey === "spreadsheet-evaluator" && item.props.teacherReview,
  );
  const config = spreadsheetActivityPropsSchemas["spreadsheet-evaluator"].parse(workbook?.props);
  if (!config.initialData || !config.rubric) throw new Error("Missing assignment.");
  const spreadsheetData = structuredClone(config.initialData);
  function write(cell: string, value: string | number) {
    const { row, col } = a1ToCoordinates(cell);
    if (spreadsheetData[row][col].readOnly) throw new Error("Invalid example cell.");
    spreadsheetData[row][col].value = value;
  }
  for (const target of config.targetCells)
    write(target.cell, target.expectedFormula ?? target.expectedValue);
  for (const [cell, value] of Object.entries(example.answers)) write(cell, value);
  if (variant === "incorrect")
    for (const [cell, value] of Object.entries(example.incorrect)) write(cell, value);
  if (variant === "missing") for (const cell of example.omit) write(cell, "");
  const input: Input = {
    instructions: workbookInstructions(config.templateId, config.instructions),
    initialData: config.initialData,
    rubric: config.rubric,
    sheets: config.sheets,
    spreadsheetData,
    validationResult: validateSubmission(spreadsheetData, config.targetCells, config.sheets),
  };
  const failedChecks = input.validationResult.feedback
    .filter((check) => !check.isCorrect)
    .map((check) => check.cell);
  const lost =
    variant === "incorrect"
      ? example.incorrectCriterion
      : variant === "missing"
        ? example.missingCriterion
        : null;
  const reference = input.rubric.map((rule) => ({
    id: rule.id,
    points: rule.id === lost ? 0 : rule.points,
    missingEvidence: variant === "missing" && rule.id === lost,
  }));
  const lostRule = input.rubric.find((rule) => rule.id === lost);
  if (
    (lost && !lostRule) ||
    failedChecks.some((cell) => !lostRule?.cells.includes(cell)) ||
    input.rubric.some(
      (rule, i) =>
        rule.cells.some((cell) => String(getCellValue(spreadsheetData, cell)).trim() === "") !==
        reference[i].missingEvidence,
    )
  ) {
    throw new Error("The submitted evidence does not match the reference case.");
  }
  return {
    input,
    reference,
    summary: {
      id,
      caseNumber: index + 1,
      referenceScore: reference.reduce((sum, item) => sum + item.points, 0),
      failedChecks,
      missingEvidence: reference.filter((item) => item.missingEvidence).map((item) => item.id),
    },
  };
}

const marks = z
  .array(
    z.strictObject({
      caseNumber: z
        .number()
        .int()
        .min(1)
        .max(examples.length * variants.length),
      criteria: z.array(
        z.strictObject({
          id: z.string(),
          points: z.number().nonnegative(),
          missingEvidence: z.boolean(),
        }),
      ),
    }),
  )
  .max(examples.length * variants.length);

// Standard USD per million tokens. Recheck before each approved trial.
// https://developers.openai.com/api/docs/models/gpt-5.4-mini
function trialPriceUsd(input: number, output: number, cached = 0) {
  return ((input - cached) * 0.75 + cached * 0.075 + output * 4.5) / 1_000_000;
}

export async function runBenchmark(args: string[], teacherScores?: unknown) {
  const total = examples.length * variants.length;
  const live = args[0] === "--live";
  const offline = args.length === 0;
  let budgetCents: number | undefined;
  if (live && args.at(-2) === "--budget-cents") {
    const amount = args.at(-1)!;
    budgetCents = Number(amount);
    if (!/^[1-9]\d*$/.test(amount) || !Number.isSafeInteger(budgetCents))
      throw new Error("Specify the budget in whole US cents.");
    args = args.slice(0, -2);
  }
  let limit = total;
  let offset = 0;
  if (!offline) {
    const valid =
      (live || args[0] === "--check-scores") &&
      (args.length === 3 ||
        (args.length === 5 && args[3] === "--offset" && /^\d+$/.test(args[4]))) &&
      args[1] === "--limit" &&
      /^[1-9]\d*$/.test(args[2]);
    limit = Number(args[2]);
    offset = Number(args[4] ?? 0);
    if (!valid || offset + limit > total)
      throw new Error("Specify a case limit and an optional offset within the case count.");
    if (live && process.env.BM2_WORKBOOK_PROVIDER !== "openai")
      throw new Error("Select the openai provider.");
  }
  const lessons = buildPublishedCurriculumManifest().lessons;
  const cases = Array.from({ length: limit }, (_, i) => prepareGradingCase(offset + i, lessons));
  if (offline)
    return {
      mode: "offline" as const,
      cases: cases.map(({ summary, reference }) => ({ ...summary, reference })),
    };
  const parsed = marks.safeParse(teacherScores);
  if (
    !parsed.success ||
    new Set(parsed.data.map((row) => row.caseNumber)).size !== parsed.data.length
  )
    throw new Error("Supply teacher scores with distinct case numbers.");
  // Validate the entire requested set before importing the live grading client.
  for (const item of cases) {
    const { summary, input } = item;
    const criteria = parsed.data.find((row) => row.caseNumber === summary.caseNumber)?.criteria;
    const invalid = () =>
      new Error("Check the teacher scores for case " + summary.caseNumber + ".");
    if (!criteria || criteria.length !== input.rubric.length) throw invalid();
    item.reference = input.rubric.map((rule) => {
      const score = criteria.find((c) => c.id === rule.id);
      if (!score || score.points > rule.points) throw invalid();
      return score;
    });
    summary.referenceScore = item.reference.reduce((sum, c) => sum + c.points, 0);
    summary.missingEvidence = item.reference.filter((c) => c.missingEvidence).map((c) => c.id);
  }
  if (!live)
    return {
      mode: "teacher" as const,
      cases: cases.map(({ summary, reference }) => ({ ...summary, reference })),
    };
  const grader = await import("@/lib/ai/workbook-grade");
  const trial = process.env.BM2_OPENAI_GRADING_MODEL?.trim() === "gpt-5.4-mini-2026-03-17";
  let allowance;
  if (budgetCents !== undefined) {
    if (!trial) throw new Error("The model has no verified trial price.");
    // Reserve the entire context as uncached input, plus the output limit, for every case.
    const reservedCents = Math.ceil(
      100 * limit * trialPriceUsd(400_000, grader.workbookMaxOutputTokens),
    );
    if (!Number.isSafeInteger(reservedCents) || reservedCents > budgetCents)
      throw new Error("The trial exceeds the remaining budget.");
    allowance = { budgetCents, reservedCents };
  }
  const results = [];
  for (const { summary, input, reference } of cases) {
    const start = performance.now();
    let usage: WorkbookUsage | null = null;
    let estimatedCostUsd: number | null | undefined = trial ? null : undefined;
    const proposal = await grader
      .proposeWorkbookGrade(input, (value, standardModelMatched) => {
        usage = value;
        const { cached_tokens, cache_write_tokens } = value.input_tokens_details;
        if (trial && standardModelMatched && !cache_write_tokens) {
          estimatedCostUsd = trialPriceUsd(value.input_tokens, value.output_tokens, cached_tokens);
        }
      })
      .catch(() => null);
    const durationMs = Math.round(performance.now() - start);
    const differences = [];
    if (proposal)
      for (const rule of reference) {
        const proposed = proposal.find((item) => item.id === rule.id);
        if (proposed?.points !== rule.points || proposed.missingEvidence !== rule.missingEvidence)
          differences.push({
            id: rule.id,
            expectedPoints: rule.points,
            actualPoints: proposed?.points,
            expectedMissingEvidence: rule.missingEvidence,
            actualMissingEvidence: proposed?.missingEvidence,
          });
      }
    results.push({
      ...summary,
      durationMs,
      usage,
      estimatedCostUsd,
      proposedScore: proposal?.reduce((sum, item) => sum + item.points, 0) ?? null,
      differences,
    });
    if (!proposal || !usage || estimatedCostUsd === null || differences.length) break;
  }
  return { mode: "live" as const, ...allowance, cases: results };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    const scores =
      args.length && !process.stdin.isTTY ? JSON.parse(readFileSync(0, "utf8")) : undefined;
    const report = await runBenchmark(args, scores);
    console.log(JSON.stringify(report, null, 2));
    if (
      report.mode === "live" &&
      report.cases.some(
        (item) =>
          item.proposedScore === null ||
          !item.usage ||
          item.estimatedCostUsd === null ||
          item.differences.length > 0,
      )
    )
      process.exitCode = 1;
  } catch {
    console.error(
      "Benchmark failed. Check the teacher scores, course fixtures, provider, model, budget and case limit.",
    );
    process.exitCode = 1;
  }
}
