// In apps/bus-math-v2, run "node --import tsx scripts/check-workbook-grading.ts" for offline checks.
// After approval, supply the independent marks on stdin. Use --check-scores --limit 3
// offline first. Only --live --limit 3 --budget-cents N can send the nine requests.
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
import type { proposeWorkbookGrade } from "@/lib/ai/workbook-grade";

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

const noCharge = z
  .string()
  .regex(/^0(?:\.0+)?$/)
  .optional();
const promptLimit = 16_384;
const price = z
  .string()
  .regex(/^\d+(?:\.\d+)?(?:e-\d+)?$/i)
  .transform(Number)
  .pipe(z.number().positive());
const modelEntry = z.object({
  alias_target: z.object({ slug: z.string().regex(/^openai\/gpt-[a-z0-9.-]+$/) }),
  supported_parameters: z.array(z.string()),
  pricing: z.object({
    prompt: price,
    completion: price,
    input_cache_write: price.optional(),
    input_cache_read: price.optional(),
    request: noCharge,
    internal_reasoning: noCharge,
    input_cache_write_1h: price.optional(),
    overrides: z
      .array(z.object({ min_prompt_tokens: z.number().int().gt(promptLimit) }))
      .optional(),
  }),
});

// Shift the decimal point without rounding Luna's 0.10 cap down to 0.09999999999999999.
function perMillion(rate: number) {
  const [mantissa, exponent] = String(rate).split("e");
  return String(Number(mantissa + "e" + (Number(exponent ?? 0) + 6)));
}

async function trialPrices(aliases: string[], outputLimit: number) {
  const response = await fetch("https://openrouter.ai/api/v1/models", {
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("No model list.");
  const catalog = z
    .object({ data: z.array(z.object({ id: z.string() }).passthrough()) })
    .parse(await response.json());
  return aliases.map((requestedModel) => {
    const matches = catalog.data.filter((row) => row.id === requestedModel);
    const entry = modelEntry.safeParse(matches[0]);
    if (matches.length !== 1 || !entry.success) throw new Error("No verified price.");
    const { pricing, alias_target, supported_parameters } = entry.data;
    if (
      !alias_target.slug.endsWith("-" + requestedModel.split("-")[1]) ||
      !["structured_outputs", "max_tokens", "response_format"].every((p) =>
        supported_parameters.includes(p),
      )
    )
      throw new Error("Missing grading support.");
    // Charge every input byte at the highest relevant text rate. Allow the
    // full output cap, including reasoning, and the possible 5% BYOK fee.
    const inputRate = Math.max(
      pricing.prompt,
      pricing.input_cache_write ?? 0,
      pricing.input_cache_write_1h ?? 0,
      pricing.input_cache_read ?? 0,
    );
    const cents = Math.ceil(105 * (promptLimit * inputRate + outputLimit * pricing.completion));
    if (!Number.isSafeInteger(cents) || cents <= 0) throw new Error("Invalid reservation.");
    return {
      requestedModel,
      target: alias_target.slug,
      cents,
      maxPrice: {
        prompt: perMillion(pricing.prompt),
        completion: perMillion(pricing.completion),
        request: "0",
      },
    };
  });
}

const tokenCount = z.number().int().nonnegative();
const cost = z.number().nonnegative();
const usageSchema = z
  .object({
    promptTokens: tokenCount.nullish(),
    completionTokens: tokenCount.nullish(),
    totalTokens: tokenCount.nullish(),
    completionTokensDetails: z.object({ reasoningTokens: tokenCount.nullish() }).nullish(),
    cost: cost.nullish(),
    isByok: z.boolean().nullish(),
    costDetails: z.object({ upstreamInferenceCost: cost.nullish() }).nullish(),
  })
  .transform((u) => ({
    promptTokens: u.promptTokens,
    completionTokens: u.completionTokens,
    totalTokens: u.totalTokens,
    reasoningTokens: u.completionTokensDetails?.reasoningTokens ?? null,
    byok: u.isByok ?? null,
    openRouterUsd: u.cost ?? null,
    upstreamUsd: u.costDetails?.upstreamInferenceCost ?? null,
  }));

function parseScores(text: string) {
  if (text.startsWith("[")) return JSON.parse(text);
  const entries = text.split(",").map((pair) => {
    const match = /^([1-3])([a-d])\s+(\d+(?:\.\d+)?)\s*(M)?$/i.exec(pair.trim());
    if (!match) throw new Error("Invalid mark.");
    return {
      caseNumber: Number(match[1]),
      score: {
        id: ["accounts", "totals", "chart", "transfer"]["abcd".indexOf(match[2].toLowerCase())],
        points: Number(match[3]),
        missingEvidence: !!match[4],
      },
    };
  });
  return [...new Set(entries.map((e) => e.caseNumber))].map((caseNumber) => ({
    caseNumber,
    criteria: entries.filter((e) => e.caseNumber === caseNumber).map((e) => e.score),
  }));
}

export async function runBenchmark(args: string[], teacherScores?: unknown) {
  const total = examples.length * variants.length;
  const live = args[0] === "--live";
  const offline = args.length === 0;
  const limit = offline ? total : Number(args[2]);
  const offset = args[3] === "--offset" ? Number(args[4]) : 0;
  const budgetCents = Number(args[4]);
  if (!offline && (args[1] !== "--limit" || !/^[1-9]\d*$/.test(args[2]) || limit > total))
    throw new Error("Invalid limit.");
  if (live) {
    if (
      args.length !== 5 ||
      limit !== 3 ||
      args[3] !== "--budget-cents" ||
      !/^[1-9]\d*$/.test(args[4]) ||
      budgetCents > 100
    )
      throw new Error("Use three cases and a budget of 1 to 100 US cents.");
    if (
      process.env.BM2_WORKBOOK_PROVIDER !== "openrouter" ||
      !process.env.OPENROUTER_API_KEY?.trim() ||
      process.env.OPENROUTER_API_BASE ||
      process.env.OPENROUTER_DEBUG
    )
      throw new Error("Check provider settings.");
  } else if (
    !offline &&
    (args[0] !== "--check-scores" ||
      !(
        args.length === 3 ||
        (args.length === 5 &&
          args[3] === "--offset" &&
          /^\d+$/.test(args[4]) &&
          offset + limit <= total)
      ))
  )
    throw new Error("Invalid score check.");
  const lessons = buildPublishedCurriculumManifest(live ? 1 : undefined).lessons;
  const cases = Array.from({ length: limit }, (_, i) => prepareGradingCase(offset + i, lessons));
  if (offline)
    return {
      mode: "offline" as const,
      cases: cases.map(({ summary, reference }) => ({ ...summary, reference })),
    };
  const parsed = marks.safeParse(
    typeof teacherScores === "string" ? parseScores(teacherScores.trim()) : teacherScores,
  );
  if (
    !parsed.success ||
    parsed.data.length !== limit ||
    new Set(parsed.data.map((row) => row.caseNumber)).size !== limit
  )
    throw new Error("Supply teacher scores with distinct case numbers.");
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
  // These fixed text cases use at most one token per UTF-8 byte. Leave half
  // the input allowance for provider message framing and schema conversion.
  for (const { input } of cases) {
    const text = JSON.stringify({
      messages: grader.workbookMessages(input),
      schema: z.toJSONSchema(grader.proposalSchema),
    });
    if (Buffer.byteLength(text) > promptLimit / 2) throw new Error("Trial input too large.");
  }
  const models = await trialPrices(grader.workbookModels, grader.workbookMaxOutputTokens);
  const reservedCents = models.reduce((sum, m) => sum + m.cents * limit, 0);
  if (reservedCents > budgetCents) throw new Error("The trial exceeds the budget.");
  const results = [];
  const previous = process.env.OPENROUTER_MODEL_SPREADSHEET_EVAL;
  try {
    for (const { requestedModel, target, cents, maxPrice } of models) {
      process.env.OPENROUTER_MODEL_SPREADSHEET_EVAL = requestedModel;
      for (const { summary, input, reference } of cases) {
        const start = performance.now();
        const observed: { servedModel: string | null; usage: z.infer<typeof usageSchema> | null } =
          { servedModel: null, usage: null };
        const proposal = await grader
          .proposeWorkbookGrade(input, {
            maxPrice,
            record(model, value) {
              observed.servedModel = model;
              const parsedUsage = usageSchema.safeParse(value);
              if (parsedUsage.success) observed.usage = parsedUsage.data;
            },
          })
          .catch(() => null);
        const { servedModel, usage } = observed;
        const scores =
          proposal?.criteria.map(({ id, points, missingEvidence }) => ({
            id,
            points,
            missingEvidence,
          })) ?? null;
        const differences = reference
          .filter((rule) => {
            const actual = scores?.find((c) => c.id === rule.id);
            return (
              actual?.points !== rule.points || actual.missingEvidence !== rule.missingEvidence
            );
          })
          .map((rule) => rule.id);
        results.push({
          caseNumber: summary.caseNumber,
          requestedModel,
          servedModel,
          durationMs: Math.round(performance.now() - start),
          reservedCents: cents,
          usage,
          scores,
          differences,
        });
        if (
          !proposal ||
          servedModel !== target ||
          !usage?.byok ||
          usage.openRouterUsd == null ||
          usage.upstreamUsd == null ||
          usage.promptTokens == null ||
          usage.completionTokens == null ||
          usage.totalTokens !== usage.promptTokens + usage.completionTokens ||
          usage.promptTokens > promptLimit ||
          usage.completionTokens > grader.workbookMaxOutputTokens ||
          (usage.reasoningTokens ?? 0) > usage.completionTokens ||
          usage.openRouterUsd + usage.upstreamUsd > cents / 100
        )
          return {
            mode: "live" as const,
            budgetCents,
            reservedCents,
            complete: false,
            cases: results,
          };
      }
    }
    return { mode: "live" as const, budgetCents, reservedCents, complete: true, cases: results };
  } finally {
    if (previous === undefined) delete process.env.OPENROUTER_MODEL_SPREADSHEET_EVAL;
    else process.env.OPENROUTER_MODEL_SPREADSHEET_EVAL = previous;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    const scores = args.length && !process.stdin.isTTY ? readFileSync(0, "utf8") : undefined;
    const report = await runBenchmark(args, scores);
    console.log(JSON.stringify(report, null, 2));
    if (report.mode === "live" && !report.complete) process.exitCode = 1;
  } catch {
    console.error(
      "Benchmark stopped. Check the scores, provider, catalog prices, case limit and budget.",
    );
    process.exitCode = 1;
  }
}
