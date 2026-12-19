import type { TargetCell } from "../../activities/spreadsheet-validation";
import type { WorkbookTask } from "./task";

function formula(
  cell: string,
  expectedFormula: string,
  expectedValue: number,
  input: string,
  value: number,
  result: number,
): TargetCell {
  return {
    cell,
    expectedFormula,
    expectedValue,
    inputChecks: [{ inputs: { [input]: value }, expectedValue: result }],
  };
}

type Assignment = Omit<WorkbookTask, "workedExample" | "check">;
export const events: Assignment = {
  instructions:
    "Link the invoice and wage payment to the totals after event 5. Enter the new balances in row 5. Check the difference in B6. Name the two accounts for each event in B7 and B8.",
  rows: [
    ["Event", "Assets", "Liabilities", "Equity"],
    ["After event 5", 11560, 8450, 3110],
    ["Invoice", 2000, "", ""],
    ["Wages paid", 600, "", ""],
    ["After event 7", null, null, null],
    ["Difference", null, "", ""],
    ["Invoice accounts", null, "", ""],
    ["Wage accounts", null, "", ""],
  ],
  targetCells: [
    formula("B5", "=B2+B3-B4", 12960, "B3", 2200, 13160),
    formula("C5", "=C2-B4", 7850, "B4", 500, 7950),
    formula("D5", "=D2+B3", 5110, "B3", 2100, 5210),
    formula("B6", "=B5-C5-D5", 0, "B2", 11660, 100),
  ],
  rubric: [
    {
      id: "effects",
      description:
        "Apply each change to the correct balances. Check assets less liabilities and equity.",
      cells: ["B5", "C5", "D5", "B6"],
      points: 4,
    },
    {
      id: "accounts",
      description:
        "Trace receivables and revenue for the invoice. Trace cash and accrued wages for the payment.",
      cells: ["B7", "B8"],
      points: 2,
    },
  ],
};

const names = [
  "Cash",
  "Accounts Receivable",
  "Office Supplies",
  "Prepaid Rent",
  "Office Equipment",
  "Accumulated Depreciation",
  "Accounts Payable",
  "Accrued Wages",
  "Deferred Revenue",
  "Bank Loan",
  "Owner's Capital",
  "Retained Earnings",
  "Net Income",
];
const classroom = [5100, 1800, 220, 600, 3600, -300, 380, 750, 1500, 2600, 3730, 1140, 920];
const project = [4000, 1600, 180, 550, 2900, -240, 390, 610, 1250, 2200, 2400, 1040, 1100];
const assessment = [3800, 1500, 200, 450, 3200, -350, 420, 680, 900, 2000, 2600, 1200, 1000];

export function snapshot(stage: "correct" | "class" | "project" | "assessment"): Assignment {
  const values = stage === "project" ? project : stage === "assessment" ? assessment : classroom;
  const category = (i: number) => (i < 6 ? "A" : i < 10 ? "L" : "E");
  const total = (code: string) =>
    values.reduce((sum, x, i) => sum + (category(i) === code ? x : 0), 0);
  const assets = total("A"),
    liabilities = total("L"),
    equity = total("E");
  const fix = stage === "correct";
  const targets: TargetCell[] = [];
  const rows: WorkbookTask["rows"] = [["Account", "Dollars", "Category"]];
  names.forEach((name, i) => {
    const blank = fix ? i === 2 || i === 3 : i === 3 || i === 8 || i === 12;
    rows.push([name, fix && i === 6 ? null : values[i], blank ? null : category(i)]);
    if (blank) targets.push({ cell: "C" + (i + 2), expectedValue: category(i) });
  });
  if (fix) targets.push({ cell: "B8", expectedValue: 380 });
  const rubric: Assignment["rubric"] = [
    {
      id: "accounts",
      description: "Check the account classifications and any source corrections.",
      cells: targets.map((t) => t.cell),
      points: 3,
    },
  ];
  rows.push(
    ["Assets", null, "A"],
    ["Liabilities", null, "L"],
    ["Equity", null, "E"],
    ["Difference", null, ""],
  );
  targets.push(
    formula("B15", "=SUMIF(C2:C14,C15,B2:B14)", assets, "B7", -400, assets - 400 - values[5]),
    formula(
      "B16",
      "=SUMIF(C2:C14,C16,B2:B14)",
      liabilities,
      "B9",
      900,
      liabilities + 900 - values[7],
    ),
    formula("B17", "=SUMIF(C2:C14,C17,B2:B14)", equity, "B14", 1200, equity + 1200 - values[12]),
    formula("B18", "=B15-B16-B17", 0, "B2", values[0] + 50, 50),
  );
  rubric.push({
    id: "totals",
    description: "Calculate all three signed category totals and verify the difference.",
    cells: ["B15", "B16", "B17", "B18"],
    points: 4,
  });
  if (!fix) {
    rows.push(["Chart assets", null, ""], ["Chart liabilities", null, ""]);
    targets.push(
      formula("B19", "=B15", assets, "B2", values[0] + 125, assets + 125),
      formula("B20", "=B16", liabilities, "B9", values[7] + 125, liabilities + 125),
    );
    rubric.push({
      id: "chart",
      description:
        "Link both chart values to the totals. Describe the effect on each bar of collecting an existing receivable.",
      cells: ["B19", "B20", "B21"],
      points: 3,
    });
  } else {
    rubric.push({
      id: "reason",
      description:
        "Use the supplier record to explain the correction. Explain the negative contra-asset.",
      cells: ["B8", "B19"],
      points: 2,
    });
  }
  rows.push([fix ? "Correction and evidence" : "Effect of collecting $100", null, ""]);
  if (stage === "assessment") {
    rows.push(["Investment and purchase", null, ""], ["Check a ledger entry", null, ""]);
    rubric.push({
      id: "transfer",
      description:
        "Apply an owner investment and an asset exchange. Explain one accepted and one rejected category and how to detect a duplicate.",
      cells: ["B22", "B23"],
      points: 4,
    });
  }
  return {
    rows,
    targetCells: targets,
    rubric,
    instructions:
      (fix
        ? "Use the supplier statement and the original ledger above. Correct B8, C4 and C5. "
        : "Complete the missing codes. ") +
      "Use A for assets, L for liabilities and E for equity. Use formulas in B15:B18. Subtract liabilities and equity from assets. " +
      (fix
        ? "In B19, explain the payable correction and the sign of accumulated depreciation."
        : "Link B19 and B20 to the totals for the chart. In B21, explain what happens to each bar when a customer pays $100 on account.") +
      (stage === "assessment"
        ? " In B22, show the equation after a $500 owner investment and a $200 cash equipment purchase. Identify both accounts in each event. In B23, give one valid and one invalid category. Explain how to detect a duplicate cash entry."
        : ""),
  };
}

export const validation: Assignment = {
  instructions:
    "Enter the two verified amounts. Choose a code for each account. Add the balances by code. In B15, use IF to return 1 when B8 is positive and 0 otherwise. In B16, explain how the same sign test would treat accumulated depreciation.",
  rows: [
    ["Account", "Dollars", "Code"],
    ["Cash", 4200, null],
    ["Office Equipment", null, "A"],
    ["Accounts Receivable", 1500, null],
    ["Office Supplies", 300, "A"],
    ["Prepaid Insurance", 400, null],
    ["Bank Loan", 2500, null],
    ["Accounts Payable", null, "L"],
    ["Deferred Revenue", 800, "L"],
    ["Owner's Capital", 3730, "E"],
    ["Current Net Income", 1100, null],
    ["Assets", null, "A"],
    ["Liabilities", null, "L"],
    ["Equity", null, "E"],
    ["Payable sign check", null, ""],
    ["Exception", null, ""],
  ],
  targetCells: [
    { cell: "B3", expectedValue: 1930 },
    { cell: "B8", expectedValue: 200 },
    ...["C2", "C4", "C6", "C7", "C11"].map((cell, i) => ({ cell, expectedValue: "AAALE"[i] })),
    formula("B12", "=SUMIF(C2:C11,C12,B2:B11)", 8330, "B3", 2000, 8400),
    formula("B13", "=SUMIF(C2:C11,C13,B2:B11)", 3500, "B8", 300, 3600),
    formula("B14", "=SUMIF(C2:C11,C14,B2:B11)", 4830, "B11", 1200, 4930),
    formula("B15", "=IF(B8>0,1,0)", 1, "B8", -200, 0),
  ],
  rubric: [
    {
      id: "clean",
      description: "Match both source records and use only valid account codes.",
      cells: ["B3", "B8", "C2", "C4", "C6", "C7", "C11"],
      points: 3,
    },
    {
      id: "reconcile",
      description: "Sum the categories and check both sides.",
      cells: ["B12", "B13", "B14"],
      points: 3,
    },
    {
      id: "rule",
      description: "Use a formula to test the sign. Explain the exception for a contra-asset.",
      cells: ["B15", "B16"],
      points: 3,
    },
  ],
};
