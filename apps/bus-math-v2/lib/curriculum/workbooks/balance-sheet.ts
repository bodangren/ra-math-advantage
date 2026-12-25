import { starter, workbookProps } from "./task";

const header = ["Account", "Balance in dollars", "Section"];
const sections = [
  "Current assets",
  "Noncurrent assets",
  "Current liabilities",
  "Noncurrent liabilities",
  "Equity",
];
const totals = ["Assets", "Liabilities", "Liabilities plus equity", "Difference"];
const codes = ["CA", "NA", "CL", "NL", "E"];
const guide =
  "Use CA for current assets, NA for noncurrent assets, CL for current liabilities, NL for noncurrent liabilities and E for equity.";

export const guidedBalance = {
  template: "balance-sheet",
  title: "TechStart closing balances",
  description:
    guide + " Complete column C. Use SUMIF for each section. Check the difference in B25.",
  targetCells: [
    ...["CA", "CA", "CA", "NA", "CL", "CL", "CL", "CL"].map((expectedValue, i) => ({
      cell: "C" + (i + 3), expectedValue,
    })),
    ...[13, 14, 15].map((row) => ({ cell: "C" + row, expectedValue: "E" })),
    ...[3600, 5050, 2800, 5110].map((expectedValue, i) => ({
      cell: "B" + (18 + i),
      expectedValue,
      expectedFormula: "=SUMIF($C$2:$C$15,C" + (18 + i) + ",$B$2:$B$15)",
      inputChecks: [
        { inputs: { B6: 3700, B7: 1100, B11: 3000, B15: -250 }, expectedValue: expectedValue + [100, 150, 200, 250][i] },
      ],
    })),
  ],
  initialData: starter([
    header,
    ["Cash", 6700, "CA"],
    ["Accounts Receivable", 2000, null],
    ["Office Supplies", 310, null],
    ["Prepaid Insurance", 350, null],
    ["Office Equipment", 3600, null],
    ["Accounts Payable", 950, null],
    ["Accrued Wages", 0, null],
    ["Deferred Revenue", 3900, null],
    ["Credit Card Balance", 200, null],
    ["Bank Loan", 2800, "NL"],
    ["Sarah's Capital", 2810, "E"],
    ["Retained Earnings", 960, null],
    ["Current Net Income", 1840, null],
    ["Sarah's Drawings", -500, null],
    ["Section", "Total in dollars", "Code"],
    ...sections.map((name, i) => [
      name,
      i === 0 ? "=SUMIF($C$2:$C$15,C17,$B$2:$B$15)" : null,
      codes[i],
    ]),
    ...totals.map((name, i) => [name, ["=B17+B18", "=B19+B20", "=B23+B21", "=B22-B24"][i], ""]),
  ]),
};

const accounts = [
  ["Cash", 6000, "CA"],
  ["Accounts Payable", 450, "CL"],
  ["Office Equipment", 3600, "NA"],
  ["Sarah's Capital", 5000, "E"],
  ["Accounts Receivable", 2000, "CA"],
  ["Bank Loan", 2800, "NL"],
  ["Office Supplies", 310, "CA"],
  ["Deferred Revenue", 3000, "CL"],
  ["Retained Earnings", 960, "E"],
  ["Prepaid Insurance", 350, "CA"],
  ["Current Net Income", 50, "E"],
] as const;

const outputs = [
  [8660, "=SUMIF(C2:C12,C14,B2:B12)"],
  [3600, "=SUMIF(C2:C12,C15,B2:B12)"],
  [3450, "=SUMIF(C2:C12,C16,B2:B12)"],
  [2800, "=SUMIF(C2:C12,C17,B2:B12)"],
  [6010, "=SUMIF(C2:C12,C18,B2:B12)"],
  [12260, "=B14+B15"],
  [6250, "=B16+B17"],
  [12260, "=B18+B20"],
  [0, "=B19-B21"],
] as const;

export const independentBalance = workbookProps("classified-balance-sheet", {
  instructions:
    guide +
    " Enter the codes in C2:C12. The loan principal is due after 12 months. All other obligations are current. Use formulas in B14:B22. In B23, explain how a $100 increase in Cash alone affects the difference.",
  rows: [
    header,
    ...accounts.map(([name, value]) => [name, value, null]),
    ["Section", "Total in dollars", "Code"],
    ...sections.map((name, i) => [name, null, codes[i]]),
    ...totals.map((name) => [name, null, ""]),
    ["Cash test", null, ""],
  ],
  targetCells: [
    ...accounts.map(([, , expectedValue], i) => ({ cell: "C" + (i + 2), expectedValue })),
    ...outputs.map(([expectedValue, expectedFormula], i) => ({
      cell: "B" + (i + 14),
      expectedValue,
      expectedFormula,
      inputChecks: accounts.flatMap(([, balance, code], j) => {
        const asset = code === "CA" || code === "NA";
        const liability = code === "CL" || code === "NL";
        const change =
          i < 5
            ? Number(codes[i] === code)
            : [Number(asset), Number(liability), Number(!asset), asset ? 1 : -1][i - 5];
        return change && (i < 5 || j < 4 || code === "NL")
          ? [
              {
                inputs: { ["B" + (j + 2)]: balance + 100 },
                expectedValue: expectedValue + change * 100,
              },
            ]
          : [];
      }),
    })),
  ],
  rubric: [
    {
      id: "classify",
      description: "Classify the eleven balances by section and maturity.",
      cells: accounts.map((_, i) => "C" + (i + 2)),
      points: 3,
    },
    {
      id: "sections",
      description:
        "Sum the balances for each assigned code. Give credit for a correct conditional formula even if a code is incorrect.",
      cells: ["B14", "B15", "B16", "B17", "B18"],
      points: 3,
    },
    {
      id: "totals",
      description:
        "Calculate both sides from section totals. Subtract liabilities and equity from assets.",
      cells: ["B19", "B20", "B21", "B22"],
      points: 2,
    },
    {
      id: "interpret",
      description: "Explain the amount and sign of the difference if only Cash increases by $100.",
      cells: ["B22", "B23"],
      points: 2,
    },
  ],
});
