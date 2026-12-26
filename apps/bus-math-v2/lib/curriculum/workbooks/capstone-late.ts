import type { WorkbookTask } from "./task";

type Rule = WorkbookTask["rubric"][number];
type Formula = [expression: string, value: number, change: Record<string, number>, result: number];
type Line = (string | number | null | Formula)[];

const rule = (id: string, points: number, description: string, cells: string[]): Rule => ({
  id,
  points,
  description,
  cells,
});
const note = (points: number, description: string, ...cells: string[]) =>
  rule("venture-note", points, description, cells);

function assignment(
  instructions: string,
  lines: Line[],
  rubric: Rule[],
  workedExample: string,
  check: WorkbookTask["check"],
  sheets?: WorkbookTask["sheets"],
): WorkbookTask {
  const targetCells: WorkbookTask["targetCells"] = [];
  const width = Math.max(...lines.map((line) => line.length));
  const rows = lines.map((line, i) => {
    const row: WorkbookTask["rows"][number] = line.map((item, j) => {
      if (!Array.isArray(item)) return item;
      const [expectedFormula, expectedValue, inputs, changed] = item;
      targetCells.push({
        cell: String.fromCharCode(65 + j) + (i + 1),
        expectedFormula,
        expectedValue,
        inputChecks: [{ inputs, expectedValue: changed }],
      });
      return null;
    });
    while (row.length < width) row.push("");
    return row;
  });
  rubric.push(
    rule(
      "reflection",
      1,
      "Award 1 for a specific challenge, evidence of growth and a next step. Award 0.5 for partial evidence and 0 if absent.",
      ["B" + rows.length],
    ),
  );
  return {
    instructions:
      instructions +
      " Use formulas for numeric results. Use dollars for money. Do not enter personal details. In 150 words, reflect on courage, adaptability or persistence. Cite your own work and a next step.",
    rows,
    targetCells,
    rubric,
    workedExample,
    check,
    ...(sheets ? { sheets } : {}),
  };
}

function wages() {
  const rows: Line[] = [
    ["Band", "Rate per hour", "Deduction fraction"],
    ["A", 16, 0.1],
    ["B", 22, 0.15],
    ["Weeks in this pay month", 4],
    ["Worker", "Role", "Band", "Hours", "Rate", "Gross", "Deduction", "Net", "Month net"],
  ];
  const workers: [string, string, string, number][] = [
    ["Lee", "Sales", "A", 30],
    ["Sam", "Sales", "A", 25],
    ["Jo", "Repair", "B", 36],
  ];
  workers.forEach(([name, role, band, hours], i) => {
    const r = i + 6,
      entry = band === "A" ? 2 : 3,
      rate = entry === 2 ? 16 : 22;
    const tax = entry === 2 ? 0.1 : 0.15,
      pay = rate * hours;
    const change = { ["B" + entry]: rate + 2 };
    rows.push([
      name,
      role,
      band,
      hours,
      ["=XLOOKUP(C" + r + ",$A$2:$A$3,$B$2:$B$3)", rate, change, rate + 2],
      ["=D" + r + "*E" + r, pay, change, pay + 2 * hours],
      [
        "=F" + r + "*XLOOKUP(C" + r + ",$A$2:$A$3,$C$2:$C$3)",
        pay * tax,
        { ["C" + entry]: 0.2 },
        pay * 0.2,
      ],
      ["=F" + r + "-G" + r, pay * (1 - tax), { ["C" + entry]: 0.2 }, pay * 0.8],
      ["=H" + r + "*$B$4", 4 * pay * (1 - tax), { B4: 5 }, 5 * pay * (1 - tax)],
    ]);
  });
  rows.push([
    "Role",
    "Week gross",
    "Week held",
    "Week net",
    "Month gross",
    "Month held",
    "Month net",
  ]);
  for (const [i, role] of ["Sales", "Repair"].entries()) {
    const r = i + 10,
      pay = i ? 792 : 880,
      held = i ? 118.8 : 88;
    const change: Record<string, number> = i ? { D8: 37 } : { D6: 31 };
    rows.push([
      role,
      ["=SUMIF($B$6:$B$8,A" + r + ",$F$6:$F$8)", pay, change, pay + (i ? 22 : 16)],
      ["=SUMIF($B$6:$B$8,A" + r + ",$G$6:$G$8)", held, change, held + (i ? 3.3 : 1.6)],
      ["=B" + r + "-C" + r, pay - held, change, pay - held + (i ? 18.7 : 14.4)],
      ["=B" + r + "*$B$4", 4 * pay, { B4: 5 }, 5 * pay],
      ["=C" + r + "*$B$4", 4 * held, { B4: 5 }, 5 * held],
      ["=D" + r + "*$B$4", 4 * (pay - held), { B4: 5 }, 5 * (pay - held)],
    ]);
  }
  rows.push(
    [
      "All roles",
      ["=SUM(B10:B11)", 1672, { D6: 32 }, 1704],
      ["=SUM(C10:C11)", 206.8, { D6: 32 }, 210],
      ["=SUM(D10:D11)", 1465.2, { D6: 32 }, 1494],
      ["=SUM(E10:E11)", 6688, { B4: 5 }, 8360],
      ["=SUM(F10:F11)", 827.2, { B4: 5 }, 1034],
      ["=SUM(G10:G11)", 5860.8, { B4: 5 }, 7326],
    ],
    ["Month net less worker totals", ["=G12-SUM(I6:I8)", 0, { I6: 1700 }, 28]],
    ["Spot check one worker. Explain a risk to your venture in 3 to 5 sentences.", null],
    ["Your weekly reflection", null],
  );
  return assignment(
    "Use these fictional payroll rules. Pay the same hours each week. No overtime applies. Look up each hourly rate and deduction fraction by band. Multiply gross pay by the fraction to find the deduction. Total each role and compare the monthly totals with the worker records.",
    rows,
    [
      rule(
        "wages",
        4,
        "Use the band table for each rate and deduction. Calculate weekly gross and net pay.",
        [6, 7, 8].flatMap((r) => ["E", "F", "G", "H"].map((c) => c + r)),
      ),
      rule(
        "payroll",
        4,
        "Sum by role. Reconcile net pay for the pay month with the worker totals.",
        [
          "I6",
          "I7",
          "I8",
          ...[10, 11, 12].flatMap((r) => ["B", "C", "D", "E", "F", "G"].map((c) => c + r)),
          "B13",
        ],
      ),
      note(
        2,
        "Verify one worker across the month. Explain how a change in hours or rates affects the venture.",
        "B14",
      ),
    ],
    "At $18 per hour, 20 hours give $360 gross. A 5% deduction leaves $342.",
    { text: "What is net pay for a $500 week with a 12% deduction?", answer: 440 },
  );
}

function inventory() {
  const rows: Line[] = [
    ["Annual log", "Units", "Unit cost", "Purchase cost", "FIFO units sold", "LIFO units sold"],
    [
      "Jan 5 purchase",
      50,
      8,
      ["=B2*C2", 400, { C2: 9 }, 450],
      ["=MIN(B2,B8)", 50, { B2: 45 }, 45],
      ["=MAX(0,B8-B3-B4)", 0, { B7: 34 }, 10],
    ],
    [
      "Mar 4 purchase",
      40,
      10,
      ["=B3*C3", 400, { B3: 30 }, 300],
      ["=MIN(B3,MAX(0,B8-B2))", 20, { B7: 34 }, 30],
      ["=MIN(B3,MAX(0,B8-B4))", 40, { B7: 14 }, 30],
    ],
    [
      "May 2 purchase",
      30,
      13,
      ["=B4*C4", 390, { B4: 20 }, 260],
      ["=MAX(0,B8-B2-B3)", 0, { B7: 54 }, 10],
      ["=MIN(B4,B8)", 30, { B4: 25 }, 25],
    ],
    ["Jun 8 sale", 27],
    ["Sep 5 sale", 19],
    ["Dec 6 sale", 24],
    ["Total sold", ["=SUM(B5:B7)", 70, { B7: 34 }, 80]],
    ["Units left", ["=SUM(B2:B4)-B8", 50, { B7: 34 }, 40]],
    ["Annual cost of goods sold", "Dollars"],
    ["First in, first out (FIFO)", ["=E2*C2+E3*C3+E4*C4", 600, { B7: 34 }, 700]],
    ["Last in, first out (LIFO)", ["=F2*C2+F3*C3+F4*C4", 790, { B7: 34 }, 870]],
    ["Method (1 FIFO, 2 LIFO)", 1],
    ["Selected cost of goods sold", ["=IF(B13=1,B11,B12)", 600, { B13: 2 }, 790]],
    ["Ending inventory", ["=SUM(D2:D4)-B14", 590, { B13: 2 }, 400]],
    ["Average inventory", ["=B15/2", 295, { B13: 2 }, 200]],
    ["Annual turnover", ["=B14/B16", 600 / 295, { B13: 2 }, 790 / 200]],
    ["Days on hand", ["=365/B17", (365 * 295) / 600, { B13: 2 }, (365 * 200) / 790]],
    ["Describe a stock risk and a response for your venture in 3 to 5 sentences.", null],
    ["Record a peer comment on your demonstration. State what you checked or revised.", null],
    ["Your weekly reflection", null],
  ];
  return assignment(
    "Opening stock was zero. All purchases came before all sales. Use formulas to allocate the total sold to the oldest lots first and then to the newest lots first. Use opening and ending values for the average. Divide annual cost of goods sold by average inventory. Divide 365 by turnover for days on hand. Select Test a change. Set B13 to 2. Demonstrate the effect on stock and turnover to a peer. Restore the workbook.",
    rows,
    [
      rule(
        "lots",
        4,
        "Allocate sales by lot in both orders. Verify the quantity and cost of all units.",
        ["D2", "E2", "F2", "D3", "E3", "F3", "D4", "E4", "F4", "B8", "B9", "B11", "B12"],
      ),
      rule(
        "turnover",
        4,
        "Switch methods with a single input. Link ending stock, turnover and days to the selected cost.",
        ["B14", "B15", "B16", "B17", "B18"],
      ),
      note(
        2,
        "Cite a stock measure and propose a response. Report how the peer critique affected your work.",
        "B19",
        "B20",
      ),
    ],
    "Sell 12 units after buying 10 at $3 and 8 at $4. The oldest units cost $30 plus $8. The newest cost $32 plus $12.",
    { text: "Annual cost is $600 and average stock is $150. What is turnover?", answer: 4 },
  );
}

function assets() {
  const rows: Line[] = [
    ["Equipment cost", 12000],
    ["Salvage", 2000],
    ["Life in years", 4],
    ["Method (1 SLN, 2 DDB)", 1],
    ["Year 1 profit before depreciation", 8000],
    [
      "Year",
      "Straight line (SLN)",
      "SLN closing value",
      "Double declining (DDB)",
      "DDB closing value",
    ],
  ];
  for (let i = 0; i < 4; i++) {
    const year = i + 1,
      r = i + 7;
    const change = { B1: 20000, B2: 1900 };
    rows.push([
      year,
      ["=SLN($B$1,$B$2,$B$3)", 2500, change, 4525],
      [
        "=" + (i ? "C" + (r - 1) : "$B$1") + "-B" + r,
        12000 - 2500 * year,
        change,
        20000 - 4525 * year,
      ],
      [
        "=DDB($B$1,$B$2,$B$3,A" + r + ")",
        [6000, 3000, 1000, 0][i],
        change,
        [10000, 5000, 2500, 600][i],
      ],
      [
        "=" + (i ? "E" + (r - 1) : "$B$1") + "-D" + r,
        [6000, 3000, 2000, 2000][i],
        change,
        [10000, 5000, 2500, 1900][i],
      ],
    ]);
  }
  rows.push(
    ["Total SLN expense", ["=SUM(B7:B10)", 10000, { B1: 20000 }, 18000]],
    ["Total DDB expense", ["=SUM(D7:D10)", 10000, { B1: 20000 }, 18000]],
    ["Income statement · Year 1 expense", ["=IF(B4=1,B7,D7)", 2500, { B4: 2 }, 6000]],
    ["Income statement · Year 1 profit", ["=B5-B13", 5500, { B4: 2 }, 2000]],
    ["Balance sheet · Year 1 equipment", ["=IF(B4=1,C7,E7)", 9500, { B4: 2 }, 6000]],
    ["Compare both Year 1 results. Recommend a method for your venture in 3 to 5 sentences.", null],
    ["Your weekly reflection", null],
  );
  return assignment(
    "Use four full years of depreciation. Compare straight-line depreciation with double-declining balance. Keep each closing value at or above salvage. Link both statements to the selected method. Select Test a change. Set B4 to 2. Compare the results and restore the workbook.",
    rows,
    [
      rule(
        "schedules",
        5,
        "Calculate both four-year schedules. Check total expense and the salvage floor.",
        [7, 8, 9, 10].flatMap((r) => ["B", "C", "D", "E"].map((c) => c + r)).concat("B11", "B12"),
      ),
      rule(
        "asset-links",
        3,
        "Link the Year 1 expense, profit and asset value to the method switch.",
        ["B13", "B14", "B15"],
      ),
      note(2, "Explain the effect on both statements. Justify a method for your venture.", "B16"),
    ],
    "With a $5,000 cost and $1,000 salvage over five years, straight-line expense is $800 per year. The first double-declining charge is $2,000.",
    {
      text: "Cost is $6,000 and life is six years. Salvage is zero. What is the first double-declining charge?",
      answer: 2000,
    },
  );
}

function statements() {
  const rows: Line[] = [
    ["Sale price", 50],
    ["Unit cost", 20],
    ["January units", 100],
    ["Monthly increase in units", 2],
    ["Monthly cash overhead", 1200],
    ["Monthly depreciation", 200],
    ["Monthly interest", 100],
    ["Profit tax fraction", 0.2],
    ["Opening cash and capital", 10000],
    ["January equipment purchase", 12000],
    ["January loan", 10000],
    ["Purchase and loan month", 1],
    ["Expected numeric inputs", 12],
    [
      "Month",
      "Units",
      "Sales",
      "Cost of sales",
      "Gross profit",
      "Operating expenses",
      "Interest",
      "Tax",
      "Net income",
    ],
  ];
  const cash: Line[] = [
    ["Month", "Opening cash", "Operations", "Investing", "Financing", "Closing cash"],
  ];
  const balance: Line[] = [
    ["Month", "Cash", "Net equipment", "Assets", "Loan", "Equity", "Balance gap", "Cash gap"],
  ];
  const earnings: string[] = [],
    flows: string[] = [],
    checks: string[] = [];
  // Test all twelve monthly checks together. A constant zero cannot detect the errors.
  const incorrectAssets: Record<string, number> = {},
    incorrectCash: Record<string, number> = {};
  // Income, Cash and Balance each have a header and twelve months. Formulas use local
  // addresses. The rubric and server checks use the stored row across all sheets.
  for (let i = 0; i < 12; i++) {
    const month = i + 1,
      r = i + 2,
      units = 100 + 2 * i;
    const gross = units * 30,
      net = (gross - 1500) * 0.8;
    const profitToDate = month * (1200 + 24 * i);
    const opening = 10000 + (i === 0 ? 0 : profitToDate - net + 200 * i - 2000);
    const closing = 8000 + profitToDate + 200 * month;
    const equipment = 12000 - 200 * month;
    const sales = { B1: 55, B2: 18, B3: 110 },
      volume = { B3: 110 },
      capital = { B9: 12000 };
    rows.push([
      month,
      ["=Inputs!$B$3+(A" + r + "-1)*Inputs!$B$4", units, sales, units + 10],
      ["=B" + r + "*Inputs!$B$1", 50 * units, sales, 55 * (units + 10)],
      ["=B" + r + "*Inputs!$B$2", 20 * units, sales, 18 * (units + 10)],
      ["=C" + r + "-D" + r, gross, sales, 37 * (units + 10)],
      ["=Inputs!$B$5+Inputs!$B$6", 1400, { B5: 1300, B6: 250 }, 1550],
      ["=Inputs!$B$7", 100, { B7: 120 }, 120],
      [
        "=MAX(0,E" + r + "-F" + r + "-G" + r + ")*Inputs!$B$8",
        net / 4,
        { B8: 0.25 },
        (gross - 1500) * 0.25,
      ],
      ["=E" + r + "-F" + r + "-G" + r + "-H" + r, net, volume, net + 240],
    ]);
    cash.push([
      month,
      [i ? "=F" + (r - 1) : "=Inputs!B9", opening, capital, opening + 2000],
      ["=Income!I" + r + "+Inputs!$B$6", net + 200, volume, net + 440],
      [
        "=IF(A" + r + "=Inputs!$B$12,-Inputs!$B$10,0)",
        i ? 0 : -12000,
        { B12: i ? month : 2 },
        i ? -12000 : 0,
      ],
      [
        "=IF(A" + r + "=Inputs!$B$12,Inputs!$B$11,0)",
        i ? 0 : 10000,
        { B12: i ? month : 2 },
        i ? 10000 : 0,
      ],
      ["=SUM(B" + r + ":E" + r + ")", closing, capital, closing + 2000],
    ]);
    incorrectAssets["D" + (40 + month)] = closing + equipment + 100;
    incorrectCash["B" + (40 + month)] = closing - 10;
    balance.push([
      month,
      ["=Cash!F" + r, closing, capital, closing + 2000],
      ["=Inputs!$B$10-A" + r + "*Inputs!$B$6", equipment, { B10: 14000 }, equipment + 2000],
      ["=B" + r + "+C" + r, closing + equipment, capital, closing + equipment + 2000],
      ["=Inputs!$B$11", 10000, { B11: 10500 }, 10500],
      [
        "=" + (i ? "F" + (r - 1) : "Inputs!B9") + "+Income!I" + r,
        10000 + profitToDate,
        volume,
        10000 + profitToDate + month * 240,
      ],
      ["=D" + r + "-E" + r + "-F" + r, 0, incorrectAssets, 100],
      ["=B" + r + "-Cash!F" + r, 0, incorrectCash, -10],
    ]);
    for (const c of "BCDEFGHI") earnings.push(c + (14 + month));
    for (const c of "BCDEF") flows.push(c + (27 + month));
    for (const c of "BCDEFGH") checks.push(c + (40 + month));
  }
  rows.push(
    ...cash,
    ...balance,
    ["Annual net income", ["=SUM(Income!I2:I13)", 17568, { B3: 110 }, 20448]],
    ["Missing numeric inputs", ["=Inputs!B13-COUNT(Inputs!B1:B12)", 0, { B13: 13 }, 1]],
    [
      "Largest absolute balance gap",
      ["=MAX(MAX(Balance!G2:G13),-MIN(Balance!G2:G13))", 0, { G48: -15 }, 15],
    ],
    [
      "Largest absolute cash gap",
      ["=MAX(MAX(Balance!H2:H13),-MIN(Balance!H2:H13))", 0, { H49: 40 }, 40],
    ],
    ["Review flag (1 check, 0 clear)", ["=IF(SUM(B2:B4)>0,1,0)", 0, { G48: -15 }, 1]],
    [
      "Describe an assumption, a limitation and your next fix in 4 to 6 sentences. Relate them to your venture.",
      null,
    ],
    [
      "Peer checklist 4. Trace one formula and two statements. Cite a cell, the result and one specific improvement.",
      null,
    ],
    ["Your weekly reflection", null],
  );
  return assignment(
    "Build monthly statements in order. Each month has cash sales and immediate payments. Operating expenses include cash overhead and depreciation. Tax only positive profit after interest. Add depreciation back to net income for operating cash. Use the month in Inputs B12 to trigger the purchase and the loan once. It starts at 1 for January. Pay no principal or dividends this year. Carry cash and equity forward. Calculate the balance gap as assets less loan and equity. Subtract cash flow closing cash from balance sheet cash. On Review, compare the expected input count with the count of numbers in Inputs B1:B12. Flag any missing input or nonzero gap. Test a changed volume and restore the workbook.",
    rows,
    [
      rule(
        "income-model",
        3,
        "Link all twelve months of operations to the inputs. Calculate taxes and annual net income.",
        [...earnings, "B53"],
      ),
      rule("cash-model", 2, "Carry cash forward. Classify flows and add back depreciation.", flows),
      rule(
        "balance-model",
        3,
        "Link monthly assets, debt and equity. Check cash and balance gaps and missing inputs.",
        [...checks, "B54", "B55", "B56", "B57"],
      ),
      note(
        2,
        "Use results to defend one assumption. Explain a model limitation and a practical repair.",
        "B58",
      ),
      rule(
        "peer-check",
        5,
        "Check linked figures in a peer model and give evidence for the result (3). Recommend a specific improvement (2).",
        ["B59"],
      ),
    ],
    "Net income of $900 includes $50 depreciation. Operating cash is $950 when all sales and purchases settle in cash.",
    {
      text: "Opening cash is $300. Operations add $700. Buying equipment costs $100. What is closing cash?",
      answer: 900,
    },
    [
      { name: "Inputs", rows: 13 },
      { name: "Income", rows: 13 },
      { name: "Cash", rows: 13 },
      { name: "Balance", rows: 13 },
      { name: "Review", rows: 8 },
    ],
  );
}

function risk() {
  const rows: Line[] = [
    ["Annual case", "Price", "Units", "Unit cost", "Cash overhead", "Interest", "Net income"],
  ];
  const scenarios: [string, number, number, number, number, number][] = [
    ["Best", 55, 1450, 18, 13800, 1100],
    ["Base", 50, 1332, 20, 14400, 1200],
    ["Worst", 45, 1200, 22, 15000, 1400],
  ];
  for (const [i, caseData] of scenarios.entries()) {
    const r = i + 2;
    const [, price, volume, cost, overhead, interest] = caseData;
    const net = 0.8 * ((price - cost) * volume - overhead - interest - 2400);
    const profit = "(B" + r + "-D" + r + ")*C" + r + "-E" + r + "-F" + r + "-$B$5";
    rows.push([
      ...caseData,
      [
        "=" + profit + "-MAX(0," + profit + ")*$B$6",
        net,
        { ["B" + r]: price + 1 },
        net + 0.8 * volume,
      ],
    ]);
  }
  rows.push(
    ["Annual depreciation", 2400],
    ["Profit tax fraction", 0.2],
    ["Driver change fraction", 0.1],
    ["Profit sensitivity", "Span", "Low profit", "High profit"],
  );
  const drivers: [string, string, number][] = [
    ["Price", "B3*C3", 66600],
    ["Sales volume", "(B3-D3)*C3", 39960],
    ["Unit cost", "D3*C3", 26640],
    ["Cash overhead", "E3", 14400],
    ["Interest", "F3", 1200],
  ];
  for (const [i, [name, formula, amount]] of drivers.entries()) {
    const r = i + 9;
    const change = { B7: 0.05 };
    const delta = "(" + formula + ")*$B$7*(1-$B$6)";
    rows.push([
      "Chart · " + name,
      ["=D" + r + "-C" + r, amount * 0.16, change, amount * 0.08],
      ["=G3-" + delta, 17568 - amount * 0.08, change, 17568 - amount * 0.04],
      ["=G3+" + delta, 17568 + amount * 0.08, change, 17568 + amount * 0.04],
    ]);
  }
  rows.push(
    [
      "Check the base against Week 10. Rank the five drivers. Explain how you would manage the top three in 5 to 7 sentences.",
      null,
    ],
    ["Your weekly reflection", null],
  );
  return assignment(
    "Calculate annual net income for each case. Subtract unit costs, cash overhead, depreciation and interest. Tax only positive profit. Check the base against Week 10. Vary one base driver at a time by the fraction in B7 in both directions. All five single changes keep profit positive. Calculate low and high net income. Plot each span as high less low. Use the same dollar scale. Identify the largest risk for your venture.",
    rows,
    [
      rule(
        "scenarios",
        3,
        "Use all three sets of operating assumptions. Reconcile the base to the integrated model.",
        ["G2", "G3", "G4"],
      ),
      rule(
        "drivers",
        4,
        "Change only one driver at a time. Show the high and low annual profit and plot each span on one scale.",
        [9, 10, 11, 12, 13].flatMap((r) => ["B", "C", "D"].map((c) => c + r)),
      ),
      note(
        3,
        "Cite Week 10 net income. Rank all five drivers and justify actions for the largest three.",
        "B14",
      ),
    ],
    "A driver that shifts net income from $4,500 to $5,300 has a span of $800. Compare spans in the same units.",
    { text: "What is the profit span from $2,150 to $3,100?", answer: 950 },
  );
}

function pitch() {
  const change = { B1: 1400 };
  const rows: Line[] = [
    ["Base annual sales units", 1332],
    ["Price per unit", 50],
    ["All annual expenses before tax", 44640],
    ["Profit tax fraction", 0.2],
    ["Profit before tax", ["=B1*B2-B3", 21960, change, 25360]],
    ["Net income", ["=B5-MAX(0,B5)*B4", 17568, change, 20288]],
    ["Opening cash", 10000],
    ["Annual depreciation", 2400],
    ["Equipment purchase", 12000],
    ["Loan received", 10000],
    ["Closing cash", ["=B7+B6+B8-B9+B10", 27968, change, 30688]],
    ["Chart · Profit before tax", ["=B5", 21960, change, 25360]],
    ["Chart · Profit after tax", ["=B6", 17568, change, 20288]],
    ["Chart · Opening cash", ["=B7", 10000, { B7: 11000 }, 11000]],
    ["Chart · Closing cash", ["=B11", 27968, change, 30688]],
    ["Slide 1 · Title and tagline", null],
    ["Slide 2 · A real example of the problem", null],
    ["Slide 3 · Solution", null],
    ["Slide 4 · Target buyers and market size", null],
    ["Slide 5 · How the venture earns money", null],
    ["Slide 6 · Research or evidence of demand", null],
    ["Slide 7 · Financial results with a source and a chart caption", null],
    ["Slide 8 · Competition and your advantage", null],
    ["Slide 9 · Team roles and strengths", null],
    ["Slide 10 · Funding request and use of money", null],
    ["Prepare a question and answer for each backup chart. Cite the cells you checked.", null],
    ["Give your rehearsal time. Describe a gallery comment and the slide you changed.", null],
    ["Your weekly reflection", null],
  ];
  return assignment(
    "Build two backup comparisons from the Week 10 case. Compare profit before and after tax. Compare opening and closing cash. Check the figures against the model. Write a ten-slide draft for your venture in the response fields. Use one message per slide. Distinguish your estimates from the assigned example. Cite your evidence. Rehearse for 9 to 11 minutes. Collect feedback during the gallery walk. This review gives draft feedback. Your teacher scores the final pitch separately.",
    rows,
    [
      rule(
        "slides",
        5,
        "Review all ten messages for a clear problem, solution, market, financial evidence and request. This is a draft.",
        Array.from({ length: 10 }, (_, i) => "B" + (16 + i)),
      ),
      rule(
        "backup",
        3,
        "Reconcile profit and cash with the assigned model. Support each response with a chart comparison and cited values.",
        ["B5", "B6", "B11", "B12", "B13", "B14", "B15", "B26"],
      ),
      note(2, "Check timing and describe how a gallery comment changed the pitch.", "B27"),
    ],
    "A $10,000 request for two ovens at $5,000 each is more specific than a request for equipment.",
    {
      text: "A ten-minute pitch has ten slides. How many seconds per slide are available on average?",
      answer: 60,
    },
  );
}

export const lateCapstone: WorkbookTask[] = [
  wages(),
  inventory(),
  assets(),
  statements(),
  risk(),
  pitch(),
];
