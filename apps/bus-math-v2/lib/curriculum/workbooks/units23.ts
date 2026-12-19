import type { TargetCell } from "../../activities/spreadsheet-validation";
import type { WorkbookTask } from "./task";

type Rows = WorkbookTask["rows"];
type SourceEntry = [
  date: string,
  document: string,
  event: string,
  amount: number,
  debit: string,
  credit: string,
];

function calculation(
  cell: string,
  expectedValue: number,
  expectedFormula: string,
  input: string,
  changedInput: number,
  changedResult: number,
): TargetCell {
  return {
    cell,
    expectedValue,
    expectedFormula,
    inputChecks: [{ inputs: { [input]: changedInput }, expectedValue: changedResult }],
  };
}

function entry(cell: string, expectedValue: string): TargetCell {
  return { cell, expectedValue };
}

function criterion(
  id: string,
  description: string,
  evidence: (TargetCell | string)[],
  points: number,
) {
  return {
    id,
    description,
    cells: evidence.map((item) => (typeof item === "string" ? item : item.cell)),
    points,
  };
}

function task(definition: WorkbookTask): WorkbookTask {
  const width = Math.max(...definition.rows.map((row) => row.length));
  return {
    ...definition,
    rows: definition.rows.map((row) => [...row, ...Array<string>(width - row.length).fill("")]),
  };
}

function journal(entries: SourceEntry[]) {
  const rows: Rows = [
    ["Date", "Document", "Event", "Amount", "Debit account", "Debit", "Credit account", "Credit"],
    ...entries.map(([date, document, event, amount]) => [
      date,
      document,
      event,
      amount,
      null,
      null,
      null,
      null,
    ]),
  ];
  const accountTargets: TargetCell[] = [];
  const amountTargets: TargetCell[] = [];
  entries.forEach(([, , , amount, debit, credit], index) => {
    const row = index + 2;
    accountTargets.push(entry("E" + row, debit), entry("G" + row, credit));
    for (const column of ["F", "H"]) {
      amountTargets.push(
        calculation(column + row, amount, "=D" + row, "D" + row, amount + 100, amount + 100),
      );
    }
  });
  return { rows, accountTargets, amountTargets };
}

function journalLesson(
  entries: SourceEntry[],
  instructions: string,
  workedExample: string,
  check: WorkbookTask["check"],
): WorkbookTask {
  const { rows, accountTargets, amountTargets } = journal(entries);
  const totalRow = rows.length + 1;
  const total = entries.reduce((sum, [, , , amount]) => sum + amount, 0);
  const firstChange = entries[0][3] + 100;
  const totals = [
    calculation(
      "F" + totalRow,
      total,
      "=SUM(F2:F" + (totalRow - 1) + ")",
      "D2",
      firstChange,
      total + 100,
    ),
    calculation(
      "H" + totalRow,
      total,
      "=SUM(H2:H" + (totalRow - 1) + ")",
      "D2",
      firstChange,
      total + 100,
    ),
    calculation("F" + (totalRow + 1), 0, "=F" + totalRow + "-H" + totalRow, "F2", firstChange, 100),
  ];
  return task({
    instructions,
    rows: [
      ...rows,
      ["", "", "Journal totals", "", "", null, "", null],
      ["", "", "Debits less credits", "", "", null],
    ],
    targetCells: [...accountTargets, ...amountTargets, ...totals],
    rubric: [
      criterion(
        "accounts",
        "Select both accounts and place them on the correct sides of the entry.",
        accountTargets,
        4,
      ),
      criterion("entries", "Link both amounts to the source document.", amountTargets, 3),
      criterion("balance", "Total each journal column and check the difference.", totals, 3),
    ],
    workedExample,
    check,
  });
}

const transactionEffects = journalLesson(
  [
    ["May 2", "DEP-21", "Owner deposits cash", 1450, "Cash", "Capital"],
    ["May 4", "RENT-9", "Pay the May rent in cash", 460, "Rent Expense", "Cash"],
    ["May 8", "POS-34", "Deliver repairs and receive cash", 870, "Cash", "Service Revenue"],
    ["May 12", "NOTE-2", "Receive cash from a bank loan", 920, "Cash", "Loan Payable"],
  ],
  "Use the account names Cash, Capital, Rent Expense, Service Revenue and Loan Payable. Enter both accounts for each event. Link each debit and credit amount to the event amount in column D. Total the columns and check the difference.",
  "A repair shop pays $180 for rent. Debit Rent Expense $180. Credit Cash $180. The expense increases and Cash decreases.",
  { text: "A shop pays $724 in cash for rent. How much does it credit to Cash?", answer: 724 },
);

const sourceDocuments = task({
  instructions:
    "Review the source documents for Lane Paper. Enter the document number, date and party for each event. Link each amount to its source record. Calculate the amount still due to Lane Paper. Describe how each event changes Accounts Payable.",
  rows: [
    ["Document", "Date", "Party", "Amount", "Event"],
    ["INV-46", "Jun 3", "Lane Paper", 525, "Supplies bought on credit"],
    ["PAY-19", "Jun 11", "Lane Paper", 190, "Partial payment for INV-46"],
    ["INV-82", "Jun 11", "Cedar Printing", 260, "Supplies bought on credit"],
    ["Analysis", "Document", "Date", "Amount", "Party", "Effect on Accounts Payable"],
    ["Purchase", null, null, null, null, null],
    ["Payment", null, null, null, null, null],
    ["Amount still due", "", "", null],
  ],
  targetCells: [
    entry("B6", "INV-46"),
    entry("C6", "Jun 3"),
    entry("E6", "Lane Paper"),
    entry("B7", "PAY-19"),
    entry("C7", "Jun 11"),
    entry("E7", "Lane Paper"),
    calculation("D6", 525, "=D2", "D2", 575, 575),
    calculation("D7", 190, "=D3", "D3", 210, 210),
    calculation("D8", 335, "=D6-D7", "D3", 210, 315),
  ],
  rubric: [
    criterion(
      "identify",
      "Match each event to its document number, date and party.",
      ["B6", "C6", "E6", "B7", "C7", "E7"],
      3,
    ),
    criterion(
      "amount",
      "Link the invoice and payment. Subtract the payment from the invoice.",
      ["D6", "D7", "D8"],
      4,
    ),
    criterion(
      "liability",
      "Explain why the invoice increases Accounts Payable and the payment decreases it.",
      ["F6", "F7"],
      3,
    ),
  ],
  workedExample:
    "A store buys $340 of supplies on credit on June 1. It pays $120 on June 8. The invoice increases Accounts Payable by $340. The payment lowers it by $120 to $220.",
  check: {
    text: "A supplier invoices $780. The buyer pays $260. What amount is still due?",
    answer: 520,
  },
});

const earnedAndDeferred = journalLesson(
  [
    [
      "Jun 6",
      "INV-72",
      "Finish an installation. Bill the customer.",
      1380,
      "Accounts Receivable",
      "Service Revenue",
    ],
    [
      "Jun 9",
      "DEP-17",
      "Receive a deposit for a July installation.",
      640,
      "Cash",
      "Deferred Revenue",
    ],
  ],
  "Complete the dated entries. Use Accounts Receivable, Service Revenue, Cash and Deferred Revenue. Select the two accounts for each event. Link the debit and credit amounts to column D. Verify that both journal columns have the same total.",
  "A customer pays $360 for future work. Debit Cash $360. Credit Deferred Revenue $360. Record Service Revenue when the work is complete.",
  {
    text: "A customer pays $1,750 in advance. How much does the business credit to Deferred Revenue?",
    answer: 1750,
  },
);

const posting = task({
  instructions:
    "Post both entries from Journal to Ledger. Enter the document number on both ledger rows. Link each posting to the correct journal amount. Calculate both closing balances. Credit increases Accounts Payable. Debit increases Supplies.",
  rows: [
    ["Document", "Account", "Debit", "Credit"],
    ["J-31", "Supplies", 145, 0],
    ["J-31", "Accounts Payable", 0, 145],
    ["Account", "Opening balance", "Document", "Posting", "Closing balance"],
    ["Supplies", 380, null, null, null],
    ["Accounts Payable", 270, null, null, null],
  ],
  sheets: [
    { name: "Journal", rows: 3 },
    { name: "Ledger", rows: 3 },
  ],
  targetCells: [
    entry("C5", "J-31"),
    entry("C6", "J-31"),
    calculation("D5", 145, "=Journal!C2", "C2", 195, 195),
    calculation("D6", 145, "=Journal!D3", "D3", 195, 195),
    calculation("E5", 525, "=B2+D2", "C2", 195, 575),
    calculation("E6", 415, "=B3+D3", "D3", 195, 465),
  ],
  rubric: [
    criterion("trace", "Retain the document number for both postings.", ["C5", "C6"], 2),
    criterion("post", "Link each posting to the correct journal side.", ["D5", "D6"], 4),
    criterion("close", "Calculate the two closing balances.", ["E5", "E6"], 4),
  ],
  workedExample:
    "An invoice posts a $95 debit to Supplies and a $95 credit to Accounts Payable. Opening balances of $310 and $180 rise to $405 and $275.",
  check: {
    text: "Cash begins at $2,350. Receipts are $825. Payments are $340. What is closing Cash?",
    answer: 2835,
  },
});

const trialLedger: [string, number, 1 | -1][] = [
  ["Cash", 1780, 1],
  ["Equipment", 2520, 1],
  ["Rent Expense", 380, 1],
  ["Accounts Payable", 740, -1],
  ["Service Revenue", 1620, -1],
  ["Capital", 2320, -1],
];
const trialEntries = trialLedger.flatMap(([, amount, side], index) => {
  const row = index + 2;
  return [
    { cell: "C" + row, expectedValue: side },
    calculation(
      "D" + row,
      side === 1 ? amount : 0,
      "=IF(C" + row + "=1,B" + row + ",0)",
      "C" + row,
      -side,
      side === 1 ? 0 : amount,
    ),
    calculation(
      "E" + row,
      side === -1 ? amount : 0,
      "=IF(C" + row + "=-1,B" + row + ",0)",
      "C" + row,
      -side,
      side === -1 ? 0 : amount,
    ),
  ];
});

const trialBalance = task({
  instructions:
    "Prepare a trial balance from the ending ledger amounts. Enter 1 for a debit balance and -1 for a credit balance. Use a formula in each amount column. Put the ending amount on the side you selected and zero on the other side. Total both columns. Subtract credits from debits. Explain what happens to the difference if the business omits both sides of a sale.",
  rows: [
    ["Account", "Ending amount", "Side", "Debit", "Credit"],
    ...trialLedger.map(([account, amount]) => [account, amount, null, null, null]),
    ["Column totals", "", "", null, null],
    ["Debits less credits", "", "", null],
    ["A complete omission", null],
  ],
  targetCells: [
    ...trialEntries,
    calculation("D8", 4680, "=SUM(D2:D7)", "B2", 1880, 4780),
    calculation("E8", 4680, "=SUM(E2:E7)", "B5", 840, 4780),
    calculation("D9", 0, "=D8-E8", "B2", 1880, 100),
  ],
  rubric: [
    criterion(
      "columns",
      "Classify each ending ledger amount and put it on the correct side of the trial balance.",
      trialEntries,
      4,
    ),
    criterion(
      "totals",
      "Calculate both totals and the debit less credit difference.",
      ["D8", "E8", "D9"],
      4,
    ),
    criterion("omission", "Explain why a complete omission leaves both totals equal.", ["B10"], 2),
  ],
  workedExample:
    "Cash has a $620 debit balance. Supplies has a $280 debit balance. Payables and Capital have credit balances of $300 and $600. Both columns total $900.",
  check: {
    text: "The debit column contains $1,600 in Cash and $2,450 in Equipment. What is the debit total?",
    answer: 4050,
  },
});

const postingRepair = task({
  instructions:
    "Compare the receipts with the Cash ledger. Enter the document number with the posting error. Link the corrected amount to that receipt. Use the corrected posting and the two accurate postings to calculate the new ledger total. Calculate the amount of the understatement.",
  rows: [
    ["Receipt", "Source amount", "Cash ledger amount", "Correction"],
    ["R-21", 135, 135, ""],
    ["R-22", 295, 259, ""],
    ["R-23", 170, 170, ""],
    ["Corrected posting", "", "", null],
    ["Revised ledger total", "", "", null],
    ["Understatement", "", "", null],
    ["Receipt with an error", null],
  ],
  targetCells: [
    entry("B8", "R-22"),
    calculation("D5", 295, "=B3", "B3", 325, 325),
    calculation("D6", 600, "=SUM(C2,D5,C4)", "B3", 325, 630),
    calculation("D7", 36, "=D5-C3", "B3", 325, 66),
  ],
  rubric: [
    criterion(
      "diagnose",
      "Identify the mismatched receipt and link the repair to its source.",
      ["B8", "D5"],
      4,
    ),
    criterion("verify", "Recalculate the corrected total and the understatement.", ["D6", "D7"], 6),
  ],
  workedExample:
    "A receipt shows $462. The Cash ledger shows $426. Link the posting to the receipt. The correction adds $36 to Cash.",
  check: {
    text: "A receipt shows $374. The ledger shows $347. By how much is the ledger understated?",
    answer: 27,
  },
});

const transactionsAndProfit = task({
  instructions:
    "Link revenue, rent and wages from Ledger to Statement. Calculate net income. In the explanation cell, name the two accounts that increase when the loan arrives. Explain why this event leaves net income unchanged.",
  rows: [
    ["Account or cash receipt", "Amount"],
    ["Service Revenue", 5360],
    ["Rent Expense", 1240],
    ["Wages Expense", 2180],
    ["Cash from bank loan", 1200],
    ["Income statement", "Amount"],
    ["Service revenue", null],
    ["Rent expense", null],
    ["Wages expense", null],
    ["Net income", null],
    ["Effect of the loan", null],
  ],
  sheets: [
    { name: "Ledger", rows: 5 },
    { name: "Statement", rows: 6 },
  ],
  targetCells: [
    calculation("B7", 5360, "=Ledger!B2", "B2", 5460, 5460),
    calculation("B8", 1240, "=Ledger!B3", "B3", 1340, 1340),
    calculation("B9", 2180, "=Ledger!B4", "B4", 2280, 2280),
    calculation("B10", 1940, "=B2-B3-B4", "B2", 5460, 2040),
  ],
  rubric: [
    criterion(
      "profit",
      "Link the revenue and expenses. Calculate net income.",
      ["B7", "B8", "B9", "B10"],
      7,
    ),
    criterion(
      "loan",
      "Explain that Cash and Loan Payable increase. The loan is not revenue.",
      ["B11"],
      3,
    ),
  ],
  workedExample:
    "A studio earns $2,600 and incurs $1,700 of expenses. Net income is $900. A new $500 loan adds $500 to Cash and Loan Payable. Net income stays at $900.",
  check: {
    text: "Revenue is $6,900. Rent is $1,450. Wages are $3,100. What is net income?",
    answer: 2350,
  },
});

function transactionModel(
  entries: SourceEntry[],
  openingCash: number,
  workedExample: string,
  check: WorkbookTask["check"],
): WorkbookTask {
  const { rows: journalRows, accountTargets, amountTargets } = journal(entries);
  const journalEnd = journalRows.length;
  const columnTotal = entries.reduce((sum, [, , , amount]) => sum + amount, 0);
  const firstChange = entries[0][3] + 100;
  journalRows.push(
    ["", "", "Journal totals", "", "", null, "", null],
    ["", "", "Debits less credits", "", "", null],
  );
  const journalChecks = [
    calculation(
      "F" + (journalEnd + 1),
      columnTotal,
      "=SUM(F2:F" + journalEnd + ")",
      "D2",
      firstChange,
      columnTotal + 100,
    ),
    calculation(
      "H" + (journalEnd + 1),
      columnTotal,
      "=SUM(H2:H" + journalEnd + ")",
      "D2",
      firstChange,
      columnTotal + 100,
    ),
    calculation(
      "F" + (journalEnd + 2),
      0,
      "=F" + (journalEnd + 1) + "-H" + (journalEnd + 1),
      "F2",
      firstChange,
      100,
    ),
  ];

  const accounts = [
    ...new Set([
      "Cash",
      "Capital",
      ...entries.flatMap(([, , , , debit, credit]) => [debit, credit]),
    ]),
  ];
  const ledger: Rows = [
    [
      "Account",
      "Opening debit",
      "Opening credit",
      "Debit postings",
      "Credit postings",
      "Ending debit less credit",
    ],
  ];
  const ledgerChecks: TargetCell[] = [];
  const balances = new Map<string, number>();
  for (const [index, account] of accounts.entries()) {
    const localRow = index + 2;
    const cell = (column: string) => column + (journalRows.length + localRow);
    const openDebit = account === "Cash" ? openingCash : 0;
    const openCredit = account === "Capital" ? openingCash : 0;
    const firstDebit = entries.findIndex((record) => record[4] === account);
    const firstCredit = entries.findIndex((record) => record[5] === account);
    const debitTotal = entries.reduce(
      (sum, [, , , amount, name]) => sum + (name === account ? amount : 0),
      0,
    );
    const creditTotal = entries.reduce(
      (sum, [, , , amount, , name]) => sum + (name === account ? amount : 0),
      0,
    );
    const closing = openDebit - openCredit + debitTotal - creditTotal;
    ledger.push([
      account,
      openDebit,
      openCredit,
      firstDebit === -1 ? 0 : null,
      firstCredit === -1 ? 0 : null,
      null,
    ]);
    balances.set(account, closing);
    if (firstDebit !== -1) {
      ledgerChecks.push(
        calculation(
          cell("D"),
          debitTotal,
          "=SUMIF(Journal!E2:E" + journalEnd + ",A" + localRow + ",Journal!F2:F" + journalEnd + ")",
          "D" + (firstDebit + 2),
          entries[firstDebit][3] + 100,
          debitTotal + 100,
        ),
      );
    }
    if (firstCredit !== -1) {
      ledgerChecks.push(
        calculation(
          cell("E"),
          creditTotal,
          "=SUMIF(Journal!G2:G" + journalEnd + ",A" + localRow + ",Journal!H2:H" + journalEnd + ")",
          "D" + (firstCredit + 2),
          entries[firstCredit][3] + 100,
          creditTotal + 100,
        ),
      );
    }
    ledgerChecks.push(
      calculation(
        cell("F"),
        closing,
        "=B" + localRow + "-C" + localRow + "+D" + localRow + "-E" + localRow,
        cell("B"),
        openDebit + 100,
        closing + 100,
      ),
    );
  }

  const assignments = [
    "Service Revenue",
    ...accounts.filter((account) => account.endsWith(" Expense")),
  ];
  const statementOffset = journalRows.length + ledger.length;
  const statement: Rows = [["Income statement", "Amount"]];
  const incomeLinks = assignments.map((account, index) => {
    const localRow = index + 2;
    const ledgerRow = accounts.indexOf(account) + 2;
    const sign = index === 0 ? -1 : 1;
    const balance = balances.get(account)!;
    statement.push([account, null]);
    return calculation(
      "B" + (statementOffset + localRow),
      sign * balance,
      (sign === -1 ? "=-" : "=") + "Ledger!F" + ledgerRow,
      "F" + (journalRows.length + ledgerRow),
      balance + 100,
      sign * (balance + 100),
    );
  });
  const revenue = -balances.get("Service Revenue")!;
  const income = assignments
    .slice(1)
    .reduce((value, account) => value - balances.get(account)!, revenue);
  const totalIncome = calculation(
    "B" + (statementOffset + statement.length + 1),
    income,
    "=B2-SUM(B3:B" + statement.length + ")",
    "B" + (statementOffset + 2),
    revenue + 100,
    income + 100,
  );
  statement.push(["Net income", null], ["Explain one transaction", null]);
  return task({
    instructions:
      "Enter both accounts for each source document on Journal. Use the account names on Ledger. Link the debit and credit amounts to the source amount. On Ledger, total the journal postings and calculate each ending balance as debits less credits. Link Service Revenue and the expenses to Statement. Report revenue as a positive amount. Calculate net income. Explain how one source document affects both accounts and net income.",
    rows: [...journalRows, ...ledger, ...statement],
    sheets: [
      { name: "Journal", rows: journalRows.length },
      { name: "Ledger", rows: ledger.length },
      { name: "Statement", rows: statement.length },
    ],
    targetCells: [
      ...accountTargets,
      ...amountTargets,
      ...journalChecks,
      ...ledgerChecks,
      ...incomeLinks,
      totalIncome,
    ],
    rubric: [
      criterion(
        "journal",
        "Record both sides of each event and verify the total debits and credits.",
        [...accountTargets, ...amountTargets, ...journalChecks],
        4,
      ),
      criterion(
        "ledger",
        "Post each side by account and calculate the ending balances.",
        ledgerChecks,
        3,
      ),
      criterion(
        "statement",
        "Link and calculate the income statement. Explain one transaction with evidence.",
        [...incomeLinks, totalIncome, "B" + (statementOffset + statement.length)],
        3,
      ),
    ],
    workedExample,
    check,
  });
}

const transactionProject = transactionModel(
  [
    ["Jul 2", "DEP-51", "Sarah invests cash", 3675, "Cash", "Capital"],
    ["Jul 4", "INV-61", "Buy equipment for cash", 945, "Equipment", "Cash"],
    ["Jul 8", "REC-63", "Deliver services and receive cash", 1260, "Cash", "Service Revenue"],
    ["Jul 11", "INV-73", "Buy supplies on credit", 630, "Supplies", "Accounts Payable"],
    ["Jul 15", "PAY-14", "Pay part of the supplies invoice", 183.75, "Accounts Payable", "Cash"],
    ["Jul 31", "ADJ-2", "Record supplies used in July", 150, "Supplies Expense", "Supplies"],
  ],
  2100,
  "A $300 cash purchase of equipment increases Equipment and decreases Cash by $300. The purchase has no effect on net income.",
  { text: "A $460 invoice is paid in part with $180 cash. What amount is still due?", answer: 280 },
);

const transactionAssessment = transactionModel(
  [
    [
      "Aug 2",
      "REC-41",
      "Deliver design services and receive cash",
      1740,
      "Cash",
      "Service Revenue",
    ],
    ["Aug 5", "DEP-82", "Collect a deposit for September work", 820, "Cash", "Deferred Revenue"],
    ["Aug 8", "RENT-16", "Pay August rent", 420, "Rent Expense", "Cash"],
    [
      "Aug 20",
      "INV-53",
      "Deliver a repair and bill the customer",
      680,
      "Accounts Receivable",
      "Service Revenue",
    ],
    ["Aug 22", "PAY-36", "Pay wages for August", 360, "Wages Expense", "Cash"],
  ],
  1575,
  "An advance of $240 increases Cash and Deferred Revenue by $240. Use Service Revenue only after the work is complete.",
  {
    text: "An owner invests $850. The business earns $510 and pays $310 in expenses. What is net income?",
    answer: 200,
  },
);

const profitAndEquity = task({
  instructions:
    "Find June net income on Income. Link the result to Equity. Add it to opening retained earnings to calculate the balance on June 30. Explain how the income statement period and the balance sheet date agree.",
  rows: [
    ["June income statement", "Amount"],
    ["Service revenue", 6480],
    ["June expenses", 4190],
    ["June net income", null],
    ["June 30 balance sheet equity", "Amount"],
    ["June 1 retained earnings", 2710],
    ["June net income", null],
    ["June 30 retained earnings", null],
    ["Explain the dates", null],
  ],
  sheets: [
    { name: "Income", rows: 4 },
    { name: "Equity", rows: 5 },
  ],
  targetCells: [
    calculation("B4", 2290, "=B2-B3", "B2", 6580, 2390),
    calculation("B7", 2290, "=Income!B4", "B2", 6580, 2390),
    calculation("B8", 5000, "=B2+B3", "B2", 6580, 5100),
  ],
  rubric: [
    criterion(
      "flow",
      "Calculate June net income. Link it to the June 30 retained earnings balance.",
      ["B4", "B7", "B8"],
      7,
    ),
    criterion("timing", "Explain why June income belongs in the June 30 balance.", ["B9"], 3),
  ],
  workedExample:
    "June revenue is $3,650 and June expenses are $2,300. June net income is $1,350. With no distributions, June 30 retained earnings is $1,350 higher than June 1.",
  check: {
    text: "Sales are $5,750. Expenses are $3,600. How much profit increases retained earnings before distributions?",
    answer: 2150,
  },
});

const incomeFromBalances = task({
  instructions:
    "Enter Sales, Cost, Expense or Exclude next to each account. Use Exclude for permanent accounts. Fill the income statement with formulas. Calculate gross profit before operating expenses. Explain what happens to the three temporary account types after the period closes.",
  rows: [
    ["Account", "Amount", "Type"],
    ["Merchandise Sales", 9100, null],
    ["Cost of Goods Sold", 4930, null],
    ["Shop Rent", 1260, null],
    ["Staff Wages", 1010, null],
    ["Equipment", 5200, null],
    ["Loan Payable", 2500, null],
    ["Income statement", "Amount", "Type"],
    ["Sales", null, "Sales"],
    ["Cost of goods sold", null, "Cost"],
    ["Gross profit", null],
    ["Operating expenses", null, "Expense"],
    ["Net income", null],
    ["Close the temporary accounts", null],
  ],
  targetCells: [
    entry("C2", "Sales"),
    entry("C3", "Cost"),
    entry("C4", "Expense"),
    entry("C5", "Expense"),
    entry("C6", "Exclude"),
    entry("C7", "Exclude"),
    calculation("B9", 9100, "=SUMIF(C2:C7,C9,B2:B7)", "B2", 9200, 9200),
    calculation("B10", 4930, "=SUMIF(C2:C7,C10,B2:B7)", "B3", 5030, 5030),
    calculation("B11", 4170, "=B9-B10", "B3", 5030, 4070),
    calculation("B12", 2270, "=SUMIF(C2:C7,C12,B2:B7)", "B4", 1360, 2370),
    calculation("B13", 1900, "=B11-B12", "B4", 1360, 1800),
  ],
  rubric: [
    criterion(
      "classify",
      "Classify temporary accounts and exclude Equipment and Loan Payable.",
      ["C2", "C3", "C4", "C5", "C6", "C7"],
      3,
    ),
    criterion(
      "statement",
      "Calculate sales, cost, gross profit, operating expenses and net income.",
      ["B9", "B10", "B11", "B12", "B13"],
      5,
    ),
    criterion(
      "close",
      "Explain that sales and expense accounts reset after the period result moves to equity.",
      ["B14"],
      2,
    ),
  ],
  workedExample:
    "Sales of $5,800 less cost of $3,200 leave gross profit of $2,600. Rent of $900 reduces net income to $1,700. The equipment cost does not enter this calculation.",
  check: {
    text: "Sales are $8,400. Cost of goods sold is $4,600. Operating expenses are $1,950. What is net income?",
    answer: 1850,
  },
});

const distributions = task({
  instructions:
    "Calculate August net income. Link it to the Equity sheet. Calculate ending retained earnings after the distribution. Explain why the owner distribution changes equity without changing August net income.",
  rows: [
    ["August income", "Amount"],
    ["Revenue", 4820],
    ["Expenses", 3140],
    ["Net income", null],
    ["Equity", "Amount"],
    ["Opening retained earnings", 3650],
    ["Owner distribution", 425],
    ["Net income", null],
    ["Ending retained earnings", null],
    ["Explain the distribution", null],
  ],
  sheets: [
    { name: "Income", rows: 4 },
    { name: "Equity", rows: 6 },
  ],
  targetCells: [
    calculation("B4", 1680, "=B2-B3", "B2", 4920, 1780),
    calculation("B8", 1680, "=Income!B4", "B2", 4920, 1780),
    calculation("B9", 4905, "=B2+B4-B3", "B7", 525, 4805),
  ],
  rubric: [
    criterion(
      "equity",
      "Link net income and subtract the owner distribution from retained earnings.",
      ["B4", "B8", "B9"],
      7,
    ),
    criterion(
      "interpret",
      "Explain that an owner distribution reduces retained earnings. It is not an operating expense.",
      ["B10"],
      3,
    ),
  ],
  workedExample:
    "Opening retained earnings is $2,750. Add $725 of net income. Subtract the $175 owner distribution. Ending retained earnings is $3,300.",
  check: {
    text: "Opening retained earnings is $3,400. Net income is $1,150. Distributions are $380. What is ending retained earnings?",
    answer: 4170,
  },
});

const reconcileOperatingCash = task({
  instructions:
    "Subtract interest expense from operating profit to calculate net income. The business paid all interest during the period. Use net income as the starting point for the operating cash summary. Add noncash depreciation. Subtract the receivables increase. Add the payables increase. Explain the receivables adjustment.",
  rows: [
    ["Operating cash summary", "Amount"],
    ["Operating profit", 3120],
    ["Interest expense paid", 170],
    ["Net income", null],
    ["Depreciation", 230],
    ["Increase in Accounts Receivable", 525],
    ["Increase in Accounts Payable", 140],
    ["Operating cash", null],
    ["Explain the receivables adjustment", null],
  ],
  targetCells: [
    calculation("B4", 2950, "=B2-B3", "B3", 270, 2850),
    calculation("B8", 2795, "=B4+B5-B6+B7", "B6", 625, 2695),
  ],
  rubric: [
    criterion(
      "startingPoint",
      "Subtract interest from operating profit to get net income.",
      ["B4"],
      3,
    ),
    criterion(
      "adjustments",
      "Apply depreciation and the two working capital changes with the correct signs.",
      ["B8"],
      5,
    ),
    criterion(
      "reason",
      "Explain that the receivables increase is earned revenue that customers have not paid yet.",
      ["B9"],
      2,
    ),
  ],
  workedExample:
    "Operating profit is $2,400. After $90 of paid interest, net income is $2,310. Add $160 of depreciation and subtract a $340 receivables increase. Operating cash is $2,130.",
  check: {
    text: "Operating profit is $2,950. Paid interest is $230. Depreciation is $210. Receivables increase $310 and payables increase $120. What is operating cash?",
    answer: 2740,
  },
});

const compareBalances = task({
  instructions:
    "Check the two reported balances at September 30. Link ending cash from CashFlow and ending retained earnings from Equity. Subtract the balance sheet amount from each linked amount. In the note, name the account with the mismatch and both source sheets for the comparison.",
  rows: [
    ["CashFlow", "Amount"],
    ["Opening cash", 2160],
    ["Change in cash", 620],
    ["Ending cash", "=B2+B3"],
    ["Equity", "Amount"],
    ["Opening retained earnings", 3600],
    ["Net income less distributions", 760],
    ["Ending retained earnings", "=B2+B3"],
    ["Balance sheet", "Reported amount", "Linked amount", "Linked less reported"],
    ["Cash", 2780, null, null],
    ["Retained earnings", 4385, null, null],
    ["Reconciliation note", null],
  ],
  sheets: [
    { name: "CashFlow", rows: 4 },
    { name: "Equity", rows: 4 },
    { name: "Balance", rows: 4 },
  ],
  targetCells: [
    calculation("C10", 2780, "=CashFlow!B4", "B3", 720, 2880),
    calculation("D10", 0, "=C2-B2", "B3", 720, 100),
    calculation("C11", 4360, "=Equity!B4", "B7", 860, 4460),
    calculation("D11", -25, "=C3-B3", "B7", 860, 75),
  ],
  rubric: [
    criterion(
      "compare",
      "Compare both balance sheet accounts with the matching statement balances.",
      ["C10", "D10", "C11", "D11"],
      7,
    ),
    criterion(
      "locate",
      "Identify the mismatch in retained earnings and cite Equity and Balance.",
      ["B12"],
      3,
    ),
  ],
  workedExample:
    "The cash summary shows $1,840. The balance sheet shows $1,900. The linked less reported difference is negative $60. Review the cash entries for the same date.",
  check: {
    text: "The linked cash balance is $2,975. The balance sheet reports $2,890. What is the linked less reported difference?",
    answer: 85,
  },
});

const repairLink = task({
  instructions:
    "Inspect the current transfer on Equity. It uses Income!B2. Enter the repaired link on the next row. Calculate ending retained earnings with the repaired link. In the note, name what the old formula used and predict how ending retained earnings changes if expenses increase by $100.",
  rows: [
    ["October income", "Amount"],
    ["Revenue", 6950],
    ["Expenses", 4375],
    ["Net income", "=B2-B3"],
    ["October equity", "Amount"],
    ["Opening retained earnings", 2875],
    ["Current transfer from Income!B2", "=Income!B2"],
    ["Repaired net income link", null],
    ["Ending retained earnings", null],
    ["Explain the repair and the test", null],
  ],
  sheets: [
    { name: "Income", rows: 4 },
    { name: "Equity", rows: 6 },
  ],
  targetCells: [
    calculation("B8", 2575, "=Income!B4", "B3", 4475, 2475),
    calculation("B9", 5450, "=B2+B4", "B3", 4475, 5350),
  ],
  rubric: [
    criterion(
      "repair",
      "Replace the revenue transfer with a live link to net income.",
      ["B7", "B8"],
      4,
    ),
    criterion("verify", "Calculate ending retained earnings from the repaired link.", ["B9"], 3),
    criterion(
      "explain",
      "Identify the wrong source. Explain how a $100 expense increase lowers ending retained earnings by $100.",
      ["B10"],
      3,
    ),
  ],
  workedExample:
    "An equity formula points to sales of $3,200. It must point to net income of $1,150. A $50 increase in expense reduces the repaired link to $1,100.",
  check: {
    text: "Revenue is $7,320 and expenses are $4,850. What net income must the repaired link show?",
    answer: 2470,
  },
});

const explainCashGap = task({
  instructions:
    "Link net income from Income to CashFlow. Calculate operating cash and the difference from net income. In the note, cite one cell on each sheet. Explain what an increase in Accounts Receivable does to cash for the period.",
  rows: [
    ["November income", "Amount"],
    ["Revenue", 5730],
    ["Expenses", 2865],
    ["Net income", "=B2-B3"],
    ["November operating cash", "Amount"],
    ["Net income", null],
    ["Increase in Accounts Receivable", 740],
    ["Increase in Accounts Payable", 175],
    ["Operating cash", null],
    ["Net income less operating cash", null],
    ["Evidence from both sheets", null],
  ],
  sheets: [
    { name: "Income", rows: 4 },
    { name: "CashFlow", rows: 7 },
  ],
  targetCells: [
    calculation("B6", 2865, "=Income!B4", "B2", 5830, 2965),
    calculation("B9", 2300, "=B2-B3+B4", "B7", 840, 2200),
    calculation("B10", 565, "=B2-B5", "B7", 840, 665),
  ],
  rubric: [
    criterion(
      "amounts",
      "Link net income. Calculate operating cash and the gap.",
      ["B6", "B9", "B10"],
      5,
    ),
    criterion(
      "evidence",
      "Cite values from both sheets. Explain why uncollected sales lower operating cash relative to net income.",
      ["B11"],
      5,
    ),
  ],
  workedExample:
    "Net income is $1,750. Receivables increase by $480. Payables increase by $130. Operating cash is $1,400. The uncollected sales reduce cash by $480, and the unpaid bills offset $130.",
  check: {
    text: "Net income is $2,950. Receivables rise $540. Payables rise $125. There are no other adjustments. What is operating cash?",
    answer: 2535,
  },
});

type StatementInputs = {
  openingCash: number;
  revenue: number;
  collections: number;
  operatingExpenses: number;
  depreciation: number;
  equipmentPurchase: number;
  newLoan: number;
  withdrawal: number;
  openingEquipment: number;
  openingLoan: number;
  openingCapital: number;
};

function statementModel(
  inputs: StatementInputs,
  workedExample: string,
  check: WorkbookTask["check"],
  assessRepair = false,
): WorkbookTask {
  const inputsSheet: Rows = [
    ["Source amount", "Amount"],
    ["Beginning Cash", inputs.openingCash],
    ["Revenue earned", inputs.revenue],
    ["Cash collected from customers", inputs.collections],
    ["Cash operating expenses", inputs.operatingExpenses],
    ["Depreciation", inputs.depreciation],
    ["Equipment purchased for cash", inputs.equipmentPurchase],
    ["New loan proceeds", inputs.newLoan],
    ["Owner withdrawal", inputs.withdrawal],
    ["Opening equipment cost", inputs.openingEquipment],
    ["Opening loan balance", inputs.openingLoan],
    ["Opening capital", inputs.openingCapital],
  ];
  const income: Rows = [
    ["Income statement", "Amount"],
    ["Revenue", null],
    ["Cash operating expenses", null],
    ["Depreciation", null],
    ["Net income", null],
  ];
  const equity: Rows = [
    ["Equity", "Amount"],
    ["Opening retained earnings", 0],
    ["Net income", null],
    ["Owner distribution", null],
    ["Ending retained earnings", null],
  ];
  const cash: Rows = [
    ["Cash summary", "Amount"],
    ["Opening cash", null],
    ["Customer collections", null],
    ["Operating expenses paid", null],
    ["Operating cash", null],
    ["Investing cash flow", null],
    ["Financing cash flow", null],
    ["Ending cash", null],
  ];
  const balance: Rows = [
    ["Balance sheet", "Amount"],
    ["Cash", null],
    ["Accounts Receivable", null],
    ["Net equipment", null],
    ["Total assets", null],
    ["Loan Payable", null],
    ["Capital", null],
    ["Retained earnings", null],
    ["Liabilities plus equity", null],
    ["Assets less liabilities and equity", null],
    ["Explain a difference between profit and cash", null],
  ];
  if (assessRepair) {
    cash.push(["Previous Cash was linked to CashFlow!B2", "=B2"]);
  }

  const incomeOffset = inputsSheet.length;
  const equityOffset = incomeOffset + income.length;
  const cashOffset = equityOffset + equity.length;
  const balanceOffset = cashOffset + cash.length;
  const checkOutput = (
    offset: number,
    row: number,
    result: number,
    formula: string,
    inputRow: number,
    changed: number,
    revised: number,
  ) => calculation("B" + (offset + row), result, formula, "B" + inputRow, changed, revised);

  const netIncome = inputs.revenue - inputs.operatingExpenses - inputs.depreciation;
  const retained = netIncome - inputs.withdrawal;
  const operatingCash = inputs.collections - inputs.operatingExpenses;
  const financing = inputs.newLoan - inputs.withdrawal;
  const endingCash = inputs.openingCash + operatingCash - inputs.equipmentPurchase + financing;
  const receivables = inputs.revenue - inputs.collections;
  const equipment = inputs.openingEquipment + inputs.equipmentPurchase - inputs.depreciation;
  const loan = inputs.openingLoan + inputs.newLoan;
  const assets = endingCash + receivables + equipment;
  const liabilitiesAndEquity = loan + inputs.openingCapital + retained;

  const incomeChecks = [
    checkOutput(
      incomeOffset,
      2,
      inputs.revenue,
      "=Inputs!B3",
      3,
      inputs.revenue + 100,
      inputs.revenue + 100,
    ),
    checkOutput(
      incomeOffset,
      3,
      inputs.operatingExpenses,
      "=Inputs!B5",
      5,
      inputs.operatingExpenses + 100,
      inputs.operatingExpenses + 100,
    ),
    checkOutput(
      incomeOffset,
      4,
      inputs.depreciation,
      "=Inputs!B6",
      6,
      inputs.depreciation + 100,
      inputs.depreciation + 100,
    ),
    checkOutput(incomeOffset, 5, netIncome, "=B2-B3-B4", 3, inputs.revenue + 100, netIncome + 100),
  ];
  const equityChecks = [
    checkOutput(equityOffset, 3, netIncome, "=Income!B5", 3, inputs.revenue + 100, netIncome + 100),
    checkOutput(
      equityOffset,
      4,
      inputs.withdrawal,
      "=Inputs!B9",
      9,
      inputs.withdrawal + 100,
      inputs.withdrawal + 100,
    ),
    checkOutput(equityOffset, 5, retained, "=B2+B3-B4", 9, inputs.withdrawal + 100, retained - 100),
  ];
  const cashChecks = [
    checkOutput(
      cashOffset,
      2,
      inputs.openingCash,
      "=Inputs!B2",
      2,
      inputs.openingCash + 100,
      inputs.openingCash + 100,
    ),
    checkOutput(
      cashOffset,
      3,
      inputs.collections,
      "=Inputs!B4",
      4,
      inputs.collections + 100,
      inputs.collections + 100,
    ),
    checkOutput(
      cashOffset,
      4,
      inputs.operatingExpenses,
      "=Inputs!B5",
      5,
      inputs.operatingExpenses + 100,
      inputs.operatingExpenses + 100,
    ),
    checkOutput(
      cashOffset,
      5,
      operatingCash,
      "=B3-B4",
      4,
      inputs.collections + 100,
      operatingCash + 100,
    ),
    checkOutput(
      cashOffset,
      6,
      -inputs.equipmentPurchase,
      "=-Inputs!B7",
      7,
      inputs.equipmentPurchase + 100,
      -inputs.equipmentPurchase - 100,
    ),
    checkOutput(
      cashOffset,
      7,
      financing,
      "=Inputs!B8-Inputs!B9",
      8,
      inputs.newLoan + 100,
      financing + 100,
    ),
    checkOutput(
      cashOffset,
      8,
      endingCash,
      "=SUM(B2,B5:B7)",
      8,
      inputs.newLoan + 100,
      endingCash + 100,
    ),
  ];
  const balanceChecks = [
    checkOutput(
      balanceOffset,
      2,
      endingCash,
      "=CashFlow!B8",
      8,
      inputs.newLoan + 100,
      endingCash + 100,
    ),
    checkOutput(
      balanceOffset,
      3,
      receivables,
      "=Inputs!B3-Inputs!B4",
      3,
      inputs.revenue + 100,
      receivables + 100,
    ),
    checkOutput(
      balanceOffset,
      4,
      equipment,
      "=Inputs!B10+Inputs!B7-Inputs!B6",
      6,
      inputs.depreciation + 100,
      equipment - 100,
    ),
    checkOutput(balanceOffset, 5, assets, "=SUM(B2:B4)", 3, inputs.revenue + 100, assets + 100),
    checkOutput(
      balanceOffset,
      6,
      loan,
      "=Inputs!B11+Inputs!B8",
      8,
      inputs.newLoan + 100,
      loan + 100,
    ),
    checkOutput(
      balanceOffset,
      7,
      inputs.openingCapital,
      "=Inputs!B12",
      12,
      inputs.openingCapital + 100,
      inputs.openingCapital + 100,
    ),
    checkOutput(
      balanceOffset,
      8,
      retained,
      "=Equity!B5",
      9,
      inputs.withdrawal + 100,
      retained - 100,
    ),
    checkOutput(
      balanceOffset,
      9,
      liabilitiesAndEquity,
      "=SUM(B6:B8)",
      8,
      inputs.newLoan + 100,
      liabilitiesAndEquity + 100,
    ),
    checkOutput(
      balanceOffset,
      10,
      assets - liabilitiesAndEquity,
      "=B5-B9",
      balanceOffset + 5,
      assets + 100,
      assets - liabilitiesAndEquity + 100,
    ),
  ];

  return task({
    instructions:
      "Use the assigned inputs to build Income and Balance. Link net income to Equity. Opening retained earnings, receivables and accumulated depreciation are zero. Record unpaid revenue as Accounts Receivable. Use CashFlow to separate operating, investing and financing cash. Treat the owner withdrawal as a financing outflow. Link ending balances to Balance. Check that assets equal liabilities plus equity. Explain one difference between profit and cash." +
      (assessRepair
        ? " A previous Balance formula used opening cash. Review that value on CashFlow. Enter a link to the correct closing balance on Balance."
        : ""),
    rows: [...inputsSheet, ...income, ...equity, ...cash, ...balance],
    sheets: [
      { name: "Inputs", rows: inputsSheet.length },
      { name: "Income", rows: income.length },
      { name: "Equity", rows: equity.length },
      { name: "CashFlow", rows: cash.length },
      { name: "Balance", rows: balance.length },
    ],
    targetCells: [...incomeChecks, ...equityChecks, ...cashChecks, ...balanceChecks],
    rubric: [
      criterion(
        "profit",
        "Calculate profit and link net income and withdrawals to retained earnings.",
        [...incomeChecks, ...equityChecks],
        3,
      ),
      criterion(
        "cash",
        "Separate operating, investing and financing cash. Calculate closing cash.",
        cashChecks,
        3,
      ),
      criterion("balance", "Link balances. Check the accounting equation.", balanceChecks, 3),
      criterion(
        "explain",
        "Use cells from two sheets to explain a difference between profit and cash.",
        ["B" + (balanceOffset + balance.length)],
        1,
      ),
    ],
    workedExample,
    check,
  });
}

const statementProject = statementModel(
  {
    openingCash: 2100,
    revenue: 6300,
    collections: 5775,
    operatingExpenses: 3150,
    depreciation: 525,
    equipmentPurchase: 1050,
    newLoan: 735,
    withdrawal: 210,
    openingEquipment: 5250,
    openingLoan: 2100,
    openingCapital: 5250,
  },
  "A store earns $4,200 and collects $3,990. Accounts Receivable rises by $210. Income reports all $4,200 of earned revenue, and operating cash includes only the amount collected.",
  {
    text: "The owner withdraws $165 and the bank lends $730. What is the net financing cash inflow?",
    answer: 565,
  },
);

const statementAssessment = statementModel(
  {
    openingCash: 1820,
    revenue: 5680,
    collections: 5150,
    operatingExpenses: 2635,
    depreciation: 385,
    equipmentPurchase: 1150,
    newLoan: 420,
    withdrawal: 265,
    openingEquipment: 4530,
    openingLoan: 1950,
    openingCapital: 4400,
  },
  "A $560 equipment purchase reduces investing cash by $560. Depreciation affects profit, but the entire equipment price does not enter net income.",
  {
    text: "Opening cash is $1,475. Operations add $840. Investing uses $540. Financing adds $115. What is closing cash?",
    answer: 1890,
  },
  true,
);

export const units23: Record<number, WorkbookTask[]> = {
  2: [
    transactionEffects,
    sourceDocuments,
    earnedAndDeferred,
    posting,
    trialBalance,
    postingRepair,
    transactionsAndProfit,
    transactionProject,
    transactionAssessment,
  ],
  3: [
    profitAndEquity,
    incomeFromBalances,
    distributions,
    reconcileOperatingCash,
    compareBalances,
    repairLink,
    explainCashGap,
    statementProject,
    statementAssessment,
  ],
};
