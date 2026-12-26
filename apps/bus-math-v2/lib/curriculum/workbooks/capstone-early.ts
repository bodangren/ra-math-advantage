import type { WorkbookTask } from "./task";

type Target = WorkbookTask["targetCells"][number];
function formula(
  cell: string,
  expectedFormula: string,
  expectedValue: number,
  inputs: Record<string, number>,
  after: number,
  extra: NonNullable<Target["inputChecks"]> = [],
): Target {
  return {
    cell,
    expectedFormula,
    expectedValue,
    inputChecks: [{ inputs, expectedValue: after }, ...extra],
  };
}

// The case tests the formulas. Each student also documents a separate venture decision.
function week(task: WorkbookTask, peer = false): WorkbookTask {
  task.instructions +=
    " Use cell references for the calculations. Use dollars for money. Enter your own evidence. Do not enter personal details.";
  if (peer) {
    task.instructions +=
      " Check a peer's workbook. Record both your check and the feedback you gave.";
    task.rows.push(
      ["Peer check. Cite a cell and its source. Give your independent result.", null],
      ["Feedback. Explain a correction or a second check. Describe the effect.", null],
    );
    task.rubric.push({
      id: "peer-check",
      points: 5,
      cells: ["B" + (task.rows.length - 1), "B" + task.rows.length],
      description:
        "Award up to 3 points for an accurate independent check with a source and cell. Award up to 2 for useful feedback and its effect.",
    });
  }
  task.instructions +=
    " In 150 words, describe how you showed courage, adaptability or persistence. Identify a challenge, your action, a result and your next step.";
  task.rows.push(["Weekly reflection. Cite one example from your work.", null]);
  task.rubric.push({
    id: "reflection",
    points: 1,
    cells: ["B" + task.rows.length],
    description:
      "Give 1 for a specific 150-word reflection with action, evidence and a next step. Give 0.5 for partial evidence or 0 if absent.",
  });
  const width = Math.max(...task.rows.map((row) => row.length));
  for (const row of task.rows) while (row.length < width) row.push("");
  return task;
}

function proposal(): WorkbookTask {
  const rows: WorkbookTask["rows"] = [
    ["Repair workshop task", "Lead", "Start week", "End week", "Status", 1, 2, 3, 4],
    ["Define service", "Planner", 1, 1, 2],
    ["Compare prices", "Analyst", 1, 2, 1],
    ["Model a sale", "Accountant", 2, 3, 0],
    ["Quote equipment", "Buyer", 3, 4, 0],
    ["Not started", 0, null],
    ["In progress", 1, null],
    ["Done", 2, null],
    ["Problem. Give a local example and cite your sources.", null],
    ["Solution. What service will you offer and who benefits?", null],
    ["Roles. Match each responsibility to a strength.", null],
    ["Your timeline. Give a task, owner, dates and status for each of Weeks 1 to 4.", null],
  ];
  const targetCells: Target[] = [];
  for (let r = 2; r <= 5; r++) {
    const row = rows[r - 1];
    for (const [i, col] of ["F", "G", "H", "I"].entries()) {
      const active = i + 1 >= Number(row[2]) && i + 1 <= Number(row[3]);
      row.push(null);
      targetCells.push(
        formula(
          col + r,
          "=IF(AND(" + col + "$1>=$C" + r + "," + col + "$1<=$D" + r + "),1,0)",
          active ? 1 : 0,
          { ["C" + r]: active && i === 0 ? 2 : 1, ["D" + r]: active ? (i === 0 ? 2 : 1) : 4 },
          active ? 0 : 1,
        ),
      );
    }
  }
  return week({
    instructions:
      "Build the repair workshop timeline. F1 to I1 are week numbers. Use IF and AND. Show 1 in each active week, including the start and end. Show 0 otherwise. Count each status from column E with COUNTIF. Write a one-page proposal for your venture below.",
    rows,
    targetCells: [
      ...targetCells,
      formula("C6", "=COUNTIF(E2:E5,B6)", 2, { E4: 2 }, 1),
      formula("C7", "=COUNTIF(E2:E5,B7)", 1, { E4: 1 }, 2),
      formula("C8", "=COUNTIF(E2:E5,B8)", 1, { E4: 2 }, 2),
    ],
    rubric: [
      {
        id: "proposal",
        points: 3,
        cells: ["B9", "B10"],
        description:
          "Check the local need, cited evidence and fit between the proposed service and the customer.",
      },
      {
        id: "roles-plan",
        points: 2,
        cells: ["B11", "B12"],
        description: "Check role assignments against strengths and a feasible four-week schedule.",
      },
      {
        id: "timeline",
        points: 3,
        cells: targetCells.map((t) => t.cell),
        description: "Check the full timeline against both dates for each task.",
      },
      {
        id: "task-counts",
        points: 2,
        cells: ["C6", "C7", "C8"],
        description: "Check that status counts update and account for all four tasks.",
      },
    ],
    workedExample: "A task starts in Week 2 and ends in Week 4. Mark three active weeks.",
    check: {
      text: "A task runs from Week 1 through Week 3. How many weeks are active?",
      answer: 3,
    },
  });
}

const market = week(
  {
    instructions:
      "Compare three fictional repair quotes. Find the mean. To find the median of three prices, subtract the minimum and maximum from the sum. Divide the sum of squared deviations by one less than the number of quotes. Use SQRT on that result for the sample standard deviation. Flag a price above the mean plus one sample standard deviation with 1. Use 0 otherwise. Link the chart to the quotes. Then collect your own evidence for a 250-word memo.",
    rows: [
      ["Workshop quote", "Price ($)", "High flag", "Service included"],
      ["Shop A", 35, null, "Repair only"],
      ["Shop B", 40, null, "Repair and test"],
      ["Shop C", 60, null, "Repair, test and delivery"],
      ["Mean price", null],
      ["Median price", null],
      ["Sample standard deviation", null],
      ["High price threshold", null],
      ["Chart · Shop A price", null],
      ["Chart · Shop B price", null],
      ["Chart · Shop C price", null],
      ["Cite three current sources. Give the date, price, unit and features for each.", null],
      [
        "Research memo. Compare quotes, explain the chart and recommend a price or feature for your venture.",
        null,
      ],
    ],
    targetCells: [
      formula("C2", "=IF(B2>$B$8,1,0)", 0, { B2: 100 }, 1),
      formula("C3", "=IF(B3>$B$8,1,0)", 0, { B3: 120 }, 1),
      formula("C4", "=IF(B4>$B$8,1,0)", 1, { B4: 40 }, 0),
      formula("B5", "=AVERAGE(B2:B4)", 45, { B2: 50 }, 50),
      formula("B6", "=SUM(B2:B4)-MIN(B2:B4)-MAX(B2:B4)", 40, { B2: 100 }, 60, [
        { inputs: { B4: 20 }, expectedValue: 35 },
      ]),
      formula(
        "B7",
        "=SQRT(((B2-B5)^2+(B3-B5)^2+(B4-B5)^2)/(COUNT(B2:B4)-1))",
        Math.sqrt(175),
        { B2: 50 },
        10,
      ),
      formula("B8", "=B5+B7", 45 + Math.sqrt(175), { B2: 50 }, 60),
      formula("B9", "=B2", 35, { B2: 37 }, 37),
      formula("B10", "=B3", 40, { B3: 42 }, 42),
      formula("B11", "=B4", 60, { B4: 59 }, 59),
    ],
    rubric: [
      {
        id: "market-statistics",
        points: 3,
        cells: ["B5", "B6", "B7"],
        description: "Check the mean, middle value and sample spread as prices change.",
      },
      {
        id: "market-chart",
        points: 3,
        cells: ["C2", "C3", "C4", "B8", "B9", "B10", "B11"],
        description: "Check the high price rule and the three chart links.",
      },
      {
        id: "research-memo",
        points: 4,
        cells: ["B12", "B13"],
        description:
          "Check three dated citations and comparable prices. The 250-word memo must explain the visual, customer needs and a decision. Do not count the fictional quotes as original research.",
      },
    ],
    workedExample:
      "Three prices are $3, $5 and $7. Their mean is $5. Their squared deviations total 8. Divide 8 by 2 to get 4. Its square root gives a sample standard deviation of $2.",
    check: { text: "Prices are $10, $18 and $14. What is the median in dollars?", answer: 14 },
  },
  true,
);

const revenue = week({
  instructions:
    "Model one month at the repair workshop. Enter percentages as numbers from 0 to 100. Round break-even sales up to whole jobs. Solve for the price that meets the target contribution percentage. Recalculate the percentage with that price. Keep the original price in place.",
  rows: [
    ["Price per repair", 45],
    ["Variable cost per repair", 18],
    ["Fixed cost per month", 1450],
    ["Repairs per month", 90],
    ["Target contribution (%)", 64],
    ["Contribution per repair", null],
    ["Contribution (%)", null],
    ["Break-even repairs", null],
    ["Monthly operating profit", null],
    ["Price for target", null],
    ["Contribution at target price (%)", null],
    [
      "Decision. In four to six sentences, cite the target and changing cells. Compare price and cost changes. Apply the result to your venture.",
      null,
    ],
  ],
  targetCells: [
    formula("B6", "=B1-B2", 27, { B2: 20 }, 25),
    formula("B7", "=100*B6/B1", 60, { B1: 50 }, 64),
    formula("B8", "=ROUNDUP(B3/B6,0)", 54, { B3: 1460 }, 55, [
      { inputs: { B2: 20 }, expectedValue: 58 },
    ]),
    formula("B9", "=B6*B4-B3", 980, { B4: 65 }, 305),
    formula("B10", "=B2/(1-B5/100)", 50, { B5: 70 }, 60, [
      { inputs: { B2: 9 }, expectedValue: 25 },
    ]),
    formula("B11", "=100*(B10-B2)/B10", 64, { B10: 60 }, 70),
  ],
  rubric: [
    {
      id: "contribution",
      points: 4,
      cells: ["B6", "B7", "B8", "B9"],
      description: "Check contribution, whole-job break-even and profit against the inputs.",
    },
    {
      id: "target-price",
      points: 3,
      cells: ["B10", "B11"],
      description:
        "Check the solved price and a separate percentage calculation that uses that price.",
    },
    {
      id: "revenue-choice",
      points: 3,
      cells: ["B12"],
      description:
        "Check the stated goal, input cells, comparison of drivers and transfer to the student's own service.",
    },
  ],
  workedExample:
    "At a 40% contribution target, cost is 60% of price. If cost is $12, divide $12 by 0.60 to get $20.",
  check: { text: "Cost is $10 per unit. What price gives a contribution of 50%?", answer: 20 },
});

function budget(): WorkbookTask {
  const rows: WorkbookTask["rows"] = [
    ["Date and supplier", "Month", "Amount ($)", "Cost code", "Error flag", "Invoice item"],
    ["Mar 1 · Tool Co", 3, 3100, null, null, "Repair station, useful for 5 years"],
    ["Mar 2 · Block A", 3, 1200, null, null, "March rent"],
    ["Mar 3 · City Power", 3, 250, null, null, "March electricity"],
    ["Mar 4 · Secure Co", 3, 1450, null, null, "Tool storage, useful for 4 years"],
    ["Apr 2 · Block A", 4, 1200, null, null, "April rent"],
    ["Apr 3 · City Power", 4, 250, null, null, "April electricity"],
    ["Month", "CapEx", "OpEx", "Total spending"],
    [3, null, null, null],
    [4, null, null, null],
    ["Reconciliation. Log less budget", null],
    [
      "Identify the three largest March costs. In three to five sentences, compare risks with your venture. Give one control.",
      null,
    ],
  ];
  const codes: Target[] = [];
  const flags: Target[] = [];
  for (let r = 2; r <= 7; r++) {
    codes.push({ cell: "D" + r, expectedValue: r === 2 || r === 5 ? "CapEx" : "OpEx" });
    flags.push(
      formula("E" + r, "=IF(OR(D" + r + "=$B$8,D" + r + "=$C$8),0,1)", 0, { ["D" + r]: 99 }, 1),
    );
  }
  const totals = [
    formula("B9", "=SUMIFS($C$2:$C$7,$B$2:$B$7,$A9,$D$2:$D$7,B$8)", 4550, { C5: 1500 }, 4600),
    formula("C9", "=SUMIFS($C$2:$C$7,$B$2:$B$7,$A9,$D$2:$D$7,C$8)", 1450, { C3: 1400 }, 1650),
    formula("D9", "=SUM(B9:C9)", 6000, { C4: 290 }, 6040),
    formula("B10", "=SUMIFS($C$2:$C$7,$B$2:$B$7,$A10,$D$2:$D$7,B$8)", 0, { B2: 4 }, 3100),
    formula("C10", "=SUMIFS($C$2:$C$7,$B$2:$B$7,$A10,$D$2:$D$7,C$8)", 1450, { C6: 1400 }, 1650),
    formula("D10", "=SUM(B10:C10)", 1450, { B2: 4 }, 4550),
    formula("B11", "=SUM(C2:C7)-SUM(D9:D10)", 0, { D9: 5900 }, 100),
  ];
  return week(
    {
      instructions:
        "Complete the repair workshop expense log. Enter CapEx for equipment used for more than a year. Enter OpEx for current expenses. Use IF to flag a missing or invalid code with 1 and a valid code with 0. Use SUMIFS to total each code for March (3) and April (4). Reconcile both months to the invoices.",
      rows,
      targetCells: [...codes, ...flags, ...totals],
      rubric: [
        {
          id: "expense-log",
          points: 4,
          cells: [...codes, ...flags].map((t) => t.cell),
          description:
            "Check the capital and operating codes and flags. Test a missing or invalid code.",
        },
        {
          id: "expense-budget",
          points: 4,
          cells: totals.map((t) => t.cell),
          description: "Check the sums by code and month and reconciliation to invoices.",
        },
        {
          id: "expense-risk",
          points: 2,
          cells: ["B12"],
          description:
            "Check the three largest opening costs, a risk to the student's venture and a specific control.",
        },
      ],
      workedExample:
        "A $900 machine used for three years is a capital purchase. This month's $60 power bill is an operating expense. Both reduce cash.",
      check: {
        text: "A shop pays $700 for equipment, $120 for rent and $50 for electricity. How much is an operating expense?",
        answer: 170,
      },
    },
    true,
  );
}

function funding(): WorkbookTask {
  const rows: WorkbookTask["rows"] = [["Owner", "Shares", "Value ($)", "Ownership (%)"]];
  const equity: Target[] = [];
  // Eleven current holders and one new investor. Share value uses the same issue price for everyone.
  const shares = [800, 450, 300, 200, 150, 125, 100, 90, 80, 65, 40, 600];
  for (const [i, units] of shares.entries()) {
    const r = i + 2;
    rows.push([i === 11 ? "New investor" : "Founder " + (i + 1), units, null, null]);
    equity.push(
      formula("C" + r, "=B" + r + "*$B$15", units * 10, { B15: 12 }, units * 12),
      formula(
        "D" + r,
        "=100*B" + r + "/$B$14",
        (100 * units) / 3000,
        { B13: 800 },
        (100 * (r === 13 ? 800 : units)) / 3200,
      ),
    );
  }
  rows.push(["Total after issue", null, null, null], ["Issue price per share", 10]);
  equity.push(
    formula("B14", "=SUM(B2:B13)", 3000, { B13: 800 }, 3200),
    formula("C14", "=SUM(C2:C13)", 30000, { B15: 12 }, 36000),
    formula("D14", "=SUM(D2:D13)", 100, { D13: 19 }, 99),
  );
  rows.push(
    ["Loan equal to investor cash", null],
    ["Annual rate (decimal)", 0.12],
    ["Months", 12],
    ["Monthly payment", null],
    ["Month", "Opening debt", "Interest", "Principal paid", "Closing debt"],
  );
  const rate = 0.12 / 12;
  const payment = (6000 * rate) / (1 - (1 + rate) ** -12);
  const loan: Target[] = [
    formula("B16", "=Equity!C13", 6000, { B15: 12 }, 7200),
    formula("B19", "=PMT(B2/12,B3,-B1)", payment, { B17: 0 }, 500, [
      { inputs: { B16: 3000 }, expectedValue: payment / 2 },
    ]),
  ];
  let opening = 6000;
  for (let month = 1; month <= 12; month++) {
    const r = month + 5;
    const stored = r + 15;
    const interest = opening * rate;
    const principal = payment - interest;
    const ending = opening - principal;
    rows.push([month, null, null, null, null]);
    loan.push(
      month === 1
        ? formula("B21", "=B1", 6000, { B16: 5000 }, 5000)
        : formula("B" + stored, "=E" + (r - 1), opening, { B17: 0 }, 6000 - (month - 1) * 500),
      formula("C" + stored, "=IPMT($B$2/12,A" + r + ",$B$3,-$B$1)", interest, { B17: 0 }, 0, [
        { inputs: { B16: 3000 }, expectedValue: interest / 2 },
      ]),
      formula("D" + stored, "=PPMT($B$2/12,A" + r + ",$B$3,-$B$1)", principal, { B17: 0 }, 500, [
        { inputs: { B16: 3000 }, expectedValue: principal / 2 },
      ]),
      month === 12
        ? formula("E32", "=B17-D17", 0, { D32: principal - 1 }, 1)
        : formula("E" + stored, "=B" + r + "-D" + r, ending, { B17: 0 }, 6000 - month * 500),
    );
    opening = ending;
  }
  rows.push(
    ["Principal paid for the year", null],
    ["Loan less principal paid", null],
    ["Income statement · Month 1 interest expense", null],
    ["Balance sheet · Debt at end of Month 1", null],
    ["Monthly payment", null],
    ["Ownership sold (%)", null],
    [
      "In five to seven sentences, compare the offers. Cite the payment, debt and control. Recommend financing for your venture.",
      null,
    ],
  );
  const links = [
    formula("B33", "=SUM(D6:D17)", 6000, { B16: 3000 }, 3000),
    formula("B34", "=B1-B18", 0, { B33: 5900 }, 100),
    formula("B35", "=Debt!C6", 60, { B17: 0 }, 0),
    formula("B36", "=Debt!E6", 6060 - payment, { B17: 0 }, 5500),
    formula("B37", "=Debt!B4", payment, { B17: 0 }, 500),
    formula("B38", "=Equity!D13", 20, { B13: 800 }, 25),
  ];
  return week({
    instructions:
      "Finance the March opening costs. On Equity, value every holding at the issue price. Show ownership as a percentage from 0 to 100. On Debt, borrow the same amount as the new investor would pay. Use the annual rate divided by 12. Use PMT, IPMT and PPMT or equivalent formulas. Pay at each month end. Show all payments as positive numbers. Keep full precision. On Statements, link the first month and compare both options.",
    rows,
    sheets: [
      { name: "Equity", rows: 15 },
      { name: "Debt", rows: 19 },
      { name: "Statements", rows: 6 },
    ],
    targetCells: [...equity, ...loan, ...links],
    rubric: [
      {
        id: "ownership",
        points: 2,
        cells: equity.map((t) => t.cell),
        description:
          "Check owner values, ownership percentages and the value after issuing shares.",
      },
      {
        id: "amortization",
        points: 3,
        cells: loan.map((t) => t.cell),
        description:
          "Check all twelve debt payments, the split into interest and principal and the running balances.",
      },
      {
        id: "finance-links",
        points: 3,
        cells: links.map((t) => t.cell),
        description:
          "Reconcile the principal. Check first-month interest and debt against the schedule and compare payment with ownership.",
      },
      {
        id: "finance-choice",
        points: 2,
        cells: ["B39"],
        description:
          "Check that the recommendation addresses cash pressure and loss of control with figures for both options.",
      },
    ],
    workedExample:
      "A $1,200 loan at 6% per year incurs $6 interest in Month 1. A $106 payment reduces the loan by $100.",
    check: {
      text: "A $2,000 loan has a 6% annual rate. How much interest accrues in the first month?",
      answer: 10,
    },
  });
}

function pricing(): WorkbookTask {
  const rows: WorkbookTask["rows"] = [
    ["Base price", 45],
    ["Base volume (repairs)", 60],
    ["Variable cost per repair", 18],
    ["Monthly fixed cost", 1450],
    ["Price step", 5],
    ["Volume step", 15],
    ["Whole repairs needed to break even at base price", null],
    ["Price ($) / Volume (repairs)", null, null, null],
    [null, null, null, null],
    [null, null, null, null],
    [null, null, null, null],
  ];
  const grid = [
    formula("B7", "=ROUNDUP(B4/(B1-B3),0)", 54, { B1: 50 }, 46),
    formula("B8", "=B2-B6", 45, { B6: 12 }, 48),
    formula("C8", "=B2", 60, { B2: 58 }, 58),
    formula("D8", "=B2+B6", 75, { B6: 12 }, 72),
    formula("A9", "=B1-B5", 40, { B5: 8 }, 37),
    formula("A10", "=B1", 45, { B1: 50 }, 50),
    formula("A11", "=B1+B5", 50, { B5: 8 }, 53),
  ];
  const chart: Target[] = [];
  for (const [i, col] of ["B", "C", "D"].entries()) {
    const volume = 45 + 15 * i;
    for (let r = 9; r <= 11; r++) {
      const margin = 40 + 5 * (r - 9) - 18;
      const profit = margin * volume - 1450;
      grid.push(
        formula(
          col + r,
          "=($A" + r + "-$B$3)*" + col + "$8-$B$4",
          profit,
          { B1: 50 },
          profit + 5 * volume,
          [
            { inputs: { B2: 70 }, expectedValue: profit + 10 * margin },
            { inputs: { B4: 1500 }, expectedValue: profit - 50 },
          ],
        ),
      );
    }
  }
  for (const [name, col, volume] of [
    ["Base", "C", 60],
    ["Low", "B", 45],
    ["High", "D", 75],
  ] as const) {
    const r = rows.length + 1;
    rows.push(
      ["Chart · " + name + " revenue", null],
      ["Chart · " + name + " cost", null],
      ["Chart · " + name + " profit", null],
    );
    chart.push(
      formula("B" + r, "=$B$1*" + col + "8", 45 * volume, { B1: 50 }, 50 * volume),
      formula(
        "B" + (r + 1),
        "=$B$4+$B$3*" + col + "8",
        1450 + 18 * volume,
        { B3: 20 },
        1450 + 20 * volume,
      ),
      formula(
        "B" + (r + 2),
        "=" + col + "10",
        27 * volume - 1450,
        { B2: 70 },
        27 * (volume + 10) - 1450,
      ),
    );
  }
  rows.push([
    "In four to six sentences, cite two price and volume cases. Explain a tradeoff, the break-even point and your venture price.",
    null,
  ]);
  return week(
    {
      instructions:
        "Build a monthly profit table for the workshop. Round break-even repairs up. Link the three volumes in B8 to D8 and prices in A9 to A11. Place the base between the low and high values. Move one step in each direction. Calculate profit at each intersection. Link the cost, volume and profit chart to the three volumes at the base price. Explain how a price change could affect demand.",
      rows,
      targetCells: [...grid, ...chart],
      rubric: [
        {
          id: "price-grid",
          points: 4,
          cells: grid.map((t) => t.cell),
          description:
            "Check break-even, the linked axes and the nine monthly profits when price, volume and fixed costs change.",
        },
        {
          id: "cvp-chart",
          points: 3,
          cells: chart.map((t) => t.cell),
          description:
            "Check the base-price revenue, cost and profit links for all three volumes. Verify the sign below break-even.",
        },
        {
          id: "pricing-choice",
          points: 3,
          cells: ["B21"],
          description:
            "Check that two cases support a specific pricing decision. Look for demand risk and a comparison with break-even.",
        },
      ],
      workedExample:
        "A $30 price and $20 variable cost give $10 per job toward $200 fixed costs. A shop with 25 jobs earns $50.",
      check: {
        text: "A shop earns $15 per job before $600 fixed costs. How many jobs cover those costs?",
        answer: 40,
      },
    },
    true,
  );
}

export const earlyCapstone: WorkbookTask[] = [
  proposal(),
  market,
  revenue,
  budget(),
  funding(),
  pricing(),
];
