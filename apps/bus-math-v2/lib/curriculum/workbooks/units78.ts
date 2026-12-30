import type { WorkbookTask } from "./task";

type Target = WorkbookTask["targetCells"][number];
type Row =
  | [label: string, value: string | number | null]
  | [
      label: string,
      formula: string,
      result: number,
      change: Record<string, number>,
      after: number,
      additionalChecks?: NonNullable<Target["inputChecks"]>,
    ];
type Sheet = NonNullable<WorkbookTask["sheets"]>[number];

function formula(
  cell: string,
  expectedFormula: string,
  expectedValue: number,
  inputs: Record<string, number>,
  after: number,
  additionalChecks: NonNullable<Target["inputChecks"]> = [],
): Target {
  return {
    cell,
    expectedFormula,
    expectedValue,
    inputChecks: [{ inputs, expectedValue: after }, ...additionalChecks],
  };
}

function task(
  instructions: string,
  lines: Row[],
  explanation: string,
  workedExample: string,
  text: string,
  answer: number,
  sheets?: Sheet[],
): WorkbookTask {
  const targetCells: Target[] = [];
  const rows: WorkbookTask["rows"] = lines.map((line, i) => {
    if (line.length === 2) return line;
    const [label, expression, result, inputs, after, additionalChecks] = line;
    targetCells.push(formula("B" + (i + 1), expression, result, inputs, after, additionalChecks));
    return [label, null];
  });
  rows.push([explanation, null]);
  return {
    instructions:
      instructions +
      " Use formulas for numeric results. Answer each written prompt. Use dollars for money.",
    rows,
    targetCells,
    workedExample,
    check: { text, answer },
    ...(sheets && { sheets }),
    rubric: [
      ...targetCells.map(({ cell }) => ({
        id: cell,
        description:
          "Calculate " + lines[Number(cell.slice(1)) - 1][0] + ". Check the input links.",
        cells: [cell],
        points: 1,
      })),
      { id: "explain", description: explanation, cells: ["B" + rows.length], points: 2 },
    ],
  };
}

const receipts = task(
  "Classify each cash receipt in B4:B6. Use Debt, Equity or Revenue. Each customer received the goods today.",
  [
    ["Bank loan", 6700],
    ["Owner investment", 2300],
    ["Customer sales", 920],
    ["Loan class", null],
    ["Investment class", null],
    ["Sales class", null],
    ["Financing receipts", "=B1+B2", 9000, { B1: 7200 }, 9500],
    ["Sales revenue", "=B3", 920, { B3: 810 }, 810],
    ["Total cash received", "=B7+B8", 9920, { B2: 2500 }, 10120],
  ],
  "Explain why the loan increases cash without increasing sales.",
  "A $600 cash sale and $900 loan increase cash by $1,500. Only the $600 sale earns revenue.",
  "A shop receives $480 for delivered goods, $1,100 from its owner and a $300 bank loan. What is revenue in dollars?",
  480,
);
receipts.targetCells.push(
  ...["Debt", "Equity", "Revenue"].map((expectedValue, i) => ({
    cell: "B" + (4 + i),
    expectedValue,
  })),
);
receipts.rubric.unshift({
  id: "classify",
  description: "Classify the loan, investment and sale.",
  cells: ["B4", "B5", "B6"],
  points: 3,
});

function schedule(
  need: number,
  owner: number,
  rate: number,
  frequency: number,
  years: number,
  cash: number,
  project: boolean,
): WorkbookTask {
  const debt = need - owner;
  const periods = frequency * years;
  const periodic = rate / frequency;
  const payment = (debt * periodic) / (1 - (1 + periodic) ** -periods);
  const alternative = payment / 2;
  const result = task(
    project
      ? "Prepare Sarah's funding memo. The second offer replaces half the loan with investor cash for a 15% ownership share. Both loans have the same terms."
      : "Build the full loan schedule. A second offer replaces half the debt with investor cash for 15% ownership.",
    [
      ["Project cost", need],
      ["Owner contribution", owner],
      ["Annual nominal rate", rate],
      ["Payments per year", frequency],
      ["Years", years],
      ["Cash available per period", cash],
      ["Downside fraction of cash", 0.65],
      ["Loan principal", "=B1-B2", debt, { B2: owner + 100 }, debt - 100],
      ["Rate per period", "=B3/B4", periodic, { B3: 0 }, 0],
      ["Number of payments", "=B4*B5", periods, { B5: years + 1 }, periods + frequency],
      ["Payment at period end", "=PMT(B9,B10,-B8)", payment, { B3: 0 }, debt / periods],
      ["Downside cash", "=B6*B7", cash * 0.65, { B7: 0.5 }, cash / 2],
      [
        "Downside coverage in times",
        "=B12/B11",
        (cash * 0.65) / payment,
        { B7: 0.5 },
        cash / 2 / payment,
      ],
      ["Second offer payment", "=PMT(B9,B10,-B8/2)", alternative, { B3: 0 }, debt / periods / 2],
      [
        "Second offer downside coverage",
        "=B12/B14",
        (cash * 0.65) / alternative,
        { B7: 0.5 },
        cash / 2 / alternative,
      ],
    ],
    "Recommend an offer. Compare both coverage ratios and the effect on ownership. Explain the risk if cash falls.",
    "A $600 loan at 2% per period has $12 of first-period interest. A $160 payment reduces principal by $148. The new balance is $452.",
    "A borrower owes $960. Interest is 1.5% per month. The borrower pays $180 at the end of month one. What is the new balance in dollars?",
    794.4,
  );
  result.instructions +=
    " Divide the nominal rate by payments per year. Use PMT for equal payments at the end of each period. Show payments as positive amounts. Apply the downside fraction to cash available. Divide the result by each payment to compare coverage. Keep full precision. In each period use the opening balance to find interest. Split the first offer payment between interest and principal. Link each opening balance to the previous closing balance.";
  const note = result.rows.pop()!;
  result.rows.push(["Period", "Opening debt", "Interest", "Principal paid", "Closing debt"]);
  let opening = debt;
  const columns = ["B", "C", "D", "E"];
  const groups = columns.map(() => [] as string[]);
  for (let i = 0; i < periods; i++) {
    const row = i + 17;
    const interest = opening * periodic;
    const principal = payment - interest;
    const close = opening - principal;
    result.rows.push([i + 1, null, null, null, null]);
    const values = [opening, interest, principal, close];
    const expressions = [
      i === 0 ? "=$B$8" : "=E" + (row - 1),
      "=B" + row + "*$B$9",
      "=$B$11-C" + row,
      "=B" + row + "-D" + row,
    ];
    columns.forEach((col, j) => {
      const address = col + row;
      groups[j].push(address);
      // A rate change alone still produces a zero closing balance in the final period.
      const inputs: Record<string, number> =
        i === 0 && j === 0
          ? { B2: owner + 100 }
          : i === periods - 1 && j === 3
            ? { ["D" + row]: principal - 10 }
            : { B3: 0 };
      const zeroRate = debt / periods;
      const changed =
        i === 0 && j === 0
          ? debt - 100
          : i === periods - 1 && j === 3
            ? 10
            : [debt - i * zeroRate, 0, zeroRate, debt - (i + 1) * zeroRate][j];
      result.targetCells.push(formula(address, expressions[j], values[j], inputs, changed));
    });
    opening = close;
  }
  result.rows.push(note);
  result.rows = result.rows.map((row) => [...row, ...Array<string>(5 - row.length).fill("")]);
  result.rubric.at(-1)!.cells = ["B13", "B15", "B" + result.rows.length];
  const descriptions = [
    "Carry each opening balance forward.",
    "Calculate interest at the periodic rate.",
    "Deduct interest from each payment.",
    "Deduct principal and reconcile the final balance to zero.",
  ];
  groups.forEach((cells, i) =>
    result.rubric.push({ id: "schedule" + i, description: descriptions[i], cells, points: 2 }),
  );
  if (project) {
    result.rows.push(["Revision record", null, "", "", ""]);
    result.rubric.push({
      id: "revision",
      description:
        "Identify one peer suggestion. Cite the cell you changed and the result. State your own contribution.",
      cells: ["B" + result.rows.length],
      points: 2,
    });
    result.instructions +=
      " Write the memo below the schedule. In the revision record, cite a peer suggestion, the cell you changed, the result and your own contribution.";
  }
  return result;
}

const financing: WorkbookTask[] = [
  receipts,
  task(
    "Compare the funding sources. Report both shares as percentages from 0 to 100.",
    [
      ["Cost", 18400],
      ["Owner funds", 6900],
      ["Loan required", "=B1-B2", 11500, { B2: 9200 }, 9200],
      ["Debt share (%)", "=100*B3/B1", 62.5, { B2: 9200 }, 50],
      ["Owner share (%)", "=100*B2/B1", 37.5, { B2: 9200 }, 50],
    ],
    "Explain which source requires repayment. Does the funding split alone establish voting rights?",
    "A $16,000 project uses $6,400 of debt. Debt supplies 40%. Owner funds supply the other 60%.",
    "An $18,000 project needs a $13,500 loan. What percentage comes from the owner?",
    25,
  ),
  schedule(4800, 1200, 0.08, 4, 1, 1300, false),
  task(
    "Compare the investor's one-year return to the bank payment. Enter the return as a percentage from 0 to 100.",
    [
      ["Investment", 6400],
      ["Distribution", 240],
      ["Ending investment value", 6720],
      ["Loan payment", 530],
      ["Interest in payment", 42],
      ["Investor gain", "=B2+B3-B1", 560, { B3: 6800 }, 640],
      ["Investor return (%)", "=100*B6/B1", 8.75, { B3: 6800 }, 10],
      ["Principal repaid", "=B4-B5", 488, { B5: 30 }, 500],
    ],
    "Explain why principal repaid does not count as an investor gain. Identify the lender's earnings.",
    "A $2,000 investment rises to $2,060 and pays $40. The $100 gain gives a 5% return. A $250 bank payment with $15 interest repays $235 of principal.",
    "Over one year, a $3,200 investment falls to $3,170 and pays a $190 distribution. What is the annual return as a percentage?",
    5,
  ),
  task(
    "Cash available excludes owner contributions. Reduce monthly cash by the stated loss fraction. Calculate any shortfall as a positive amount.",
    [
      ["Monthly cash", 1650],
      ["Required payment", 1100],
      ["Loss fraction", 0.4],
      ["Opening owner equity", 9000],
      ["Contribution", 700],
      ["Distribution", 250],
      ["Base coverage", "=B1/B2", 1.5, { B1: 2200 }, 2],
      ["Downside coverage", "=B1*(1-B3)/B2", 0.9, { B3: 0.2 }, 1.2],
      ["Downside shortfall", "=MAX(0,B2-B1*(1-B3))", 110, { B3: 0.2 }, 0],
      ["Equity before earnings", "=B4+B5-B6", 9450, { B6: 300 }, 9400],
    ],
    "Can operations cover the payment in each case? Explain the effect of a one-time contribution.",
    "Cash of $980 against a payment of $800 gives coverage of 1.225 times. A 25% cash loss leaves $735 and a $65 shortfall.",
    "Cash of $1,440 falls by 25%. The loan payment is $1,200. How large is the shortfall in dollars?",
    120,
  ),
  task(
    "A clerk used the annual rate as a monthly rate. Correct the monthly inputs. Compare the monthly payment with the limit. Round the payment to cents.",
    [
      ["Loan", 2400],
      ["Annual nominal rate", 0.06],
      ["Months per year", 12],
      ["Years", 2],
      ["Monthly payment limit", 105],
      ["Monthly rate", "=B2/B3", 0.005, { B2: 0.09 }, 0.0075],
      ["Number of months", "=B3*B4", 24, { B4: 3 }, 36],
      ["Monthly payment", "=ROUND(PMT(B6,B7,-B1),2)", 106.37, { B2: 0 }, 100],
      ["Payment less limit", "=B8-B5", 1.37, { B5: 110 }, -3.63],
    ],
    "Explain what the sign of the difference means. State why each payment uses a monthly rate.",
    "At 8% per year with quarterly payments, each period uses 2%. A two-year loan requires eight payments.",
    "A loan at 7.2% per year uses monthly payments. What is the monthly rate as a percentage?",
    0.6,
  ),
  task(
    "Separate financing from operations. Treat paid interest as an operating outflow. Show both cash effects with their signs.",
    [
      ["Opening loan", 8600],
      ["Borrowed", 1850],
      ["Loan payment", 760],
      ["Interest paid", 60],
      ["Owner contribution", 420],
      ["Distribution", 180],
      ["Principal paid", "=B3-B4", 700, { B4: 80 }, 680],
      ["Closing loan", "=B1+B2-B7", 9750, { B2: 2050 }, 9950],
      ["Financing cash flow", "=B2-B7+B5-B6", 1390, { B6: 230 }, 1340],
      ["Operating cash effect", "=-B4", -60, { B4: 80 }, -80],
      ["Net cash change", "=B9+B10", 1330, { B2: 2050 }, 1530],
    ],
    "Trace principal to the balance sheet and interest to the income statement. Explain the net change in owner funds.",
    "A $440 payment contains $40 interest. Debt falls by $400. An owner contribution of $150 reduces the net financing outflow to $250.",
    "A borrower pays $840 including $65 of interest. The owner contributes $260. What is the net financing outflow in dollars?",
    515,
  ),
  schedule(15750, 5250, 0.12, 12, 1, 1260, true),
  schedule(12400, 4400, 0.1, 2, 2, 2700, false),
];

function integratedModel(investor: boolean): WorkbookTask {
  const interest = investor ? 20 : 0;
  const net = 1575 - interest;
  const cash = 3465 - interest;
  const model = task(
    "Build Sarah's annual model. Opening balances are zero unless shown. The new financing is a loan. The business pays all interest in cash. Ignore taxes and distributions. Calculate each margin as a percentage of revenue. Enter 10 for 10%. Round target volume up to a whole unit. Keep all other amounts at full precision. Use the same working capital changes for both volumes.",
    [
      ["Unit price", 84],
      ["Variable cost per unit", 52.5],
      ["Units sold", 200],
      ["Fixed cash costs", 4095],
      ["Depreciation", 630],
      ["Increase in receivables", 420],
      ["Increase in inventory", 210],
      ["Increase in payables", 105],
      ["Equipment bought", 1575],
      ["New loan", 735],
      ["Opening cash", 2625],
      ["Target net income", 1260],
      ["Opening net equipment", 8400],
      ["Opening loan", 2625],
      ["Opening equity", 8400],
      ["Interest paid", interest],
      ["Downside units", 150],
      ["Revenue", "=Inputs!B1*Inputs!B3", 16800, { B3: 180 }, 15120],
      ["Variable cost", "=Inputs!B2*Inputs!B3", 10500, { B3: 180 }, 9450],
      ["Operating income", "=B1-B2-Inputs!B4-Inputs!B5", 1575, { B3: 180 }, 945],
      ["Net income", "=B3-Inputs!B16", net, { B16: 50 }, 1525],
      [
        "Downside net income",
        "=(Inputs!B1-Inputs!B2)*Inputs!B17-Inputs!B4-Inputs!B5-Inputs!B16",
        -interest,
        { B17: 160 },
        315 - interest,
      ],
      [
        "Cash from operations",
        "=Income!B4+Inputs!B5-Inputs!B6-Inputs!B7+Inputs!B8",
        net + 105,
        { B6: 500 },
        net + 25,
      ],
      ["Investing cash flow", "=-Inputs!B9", -1575, { B9: 1400 }, -1400],
      ["Financing cash flow", "=Inputs!B10", 735, { B10: 800 }, 800],
      ["Ending cash", "=Inputs!B11+SUM(B1:B3)", cash, { B3: 180 }, cash - 630],
      ["Balance sheet cash", "=CashFlow!B4", cash, { B3: 180 }, cash - 630],
      ["Closing net equipment", "=Inputs!B13+Inputs!B9-Inputs!B5", 9345, { B9: 1675 }, 9445],
      ["Total assets", "=B1+B2+Inputs!B6+Inputs!B7", cash + 9975, { B3: 180 }, cash + 9345],
      ["Total liabilities", "=Inputs!B14+Inputs!B10+Inputs!B8", 3465, { B8: 205 }, 3565],
      ["Closing equity", "=Inputs!B15+Income!B4", 8400 + net, { B3: 180 }, 7770 + net],
      ["Assets less liabilities and equity", "=B3-B4-B5", 0, { B15: 8500 }, -100],
      [
        "Opening balance difference",
        "=Inputs!B11+Inputs!B13-Inputs!B14-Inputs!B15",
        0,
        { B14: 2690 },
        -65,
      ],
      ["Operating margin (%)", "=100*Income!B3/Income!B1", 9.375, { B4: 4263 }, 8.375],
      [
        "Net margin (%)",
        "=100*Income!B4/Income!B1",
        net / 168,
        { B16: 63 },
        9,
        [{ inputs: { B3: 180 }, expectedValue: ((945 - interest) / 15120) * 100 }],
      ],
      ["Dashboard cash", "=Balance!B1", cash, { B3: 180 }, cash - 630],
      [
        "Minimum whole units for target",
        "=ROUNDUP((Inputs!B4+Inputs!B5+Inputs!B16+Inputs!B12)/(Inputs!B1-Inputs!B2),0)",
        investor ? 191 : 190,
        { B12: 1575 },
        investor ? 201 : 200,
      ],
      [
        "Net income at target volume",
        "=B4*(Inputs!B1-Inputs!B2)-Inputs!B4-Inputs!B5-Inputs!B16",
        investor ? 1271.5 : 1260,
        { B12: 1575 },
        investor ? 1586.5 : 1575,
      ],
      ["Downside cash", "=B3-Income!B4+Income!B5", cash - 1575, { B17: 160 }, cash - 1260],
    ],
    "Recommend a sales target. Cite cash, downside risk and both balance checks.",
    "At $80 per sale and 200 sales, revenue is $16,000. Operating income of $1,500 gives a 9.375% operating margin. Interest of $20 reduces net income to $1,480. Net margin is 9.25%.",
    "Operating income is $1,080. The only other expense is $60 interest. What is net margin as a percentage of $12,000 in sales?",
    8.5,
    [
      { name: "Inputs", rows: 17 },
      { name: "Income", rows: 5 },
      { name: "CashFlow", rows: 4 },
      { name: "Balance", rows: 7 },
      { name: "Dashboard", rows: 7 },
    ],
  );
  model.rubric = [
    {
      id: "earnings",
      description:
        "Link revenue and costs to volume. Show operating income, net income and the effect of the downside volume.",
      cells: ["B1", "B2", "B3", "B4", "B5", "B16", "B17", "B18", "B19", "B20", "B21", "B22"],
      points: 3,
    },
    {
      id: "cash",
      description:
        "Adjust earnings for depreciation and working capital. Reconcile operating, investing and financing cash with closing cash.",
      cells: ["B6", "B7", "B8", "B9", "B10", "B11", "B21", "B23", "B24", "B25", "B26"],
      points: 3,
    },
    {
      id: "balance",
      description:
        "Link cash and net income to closing balances. Verify both accounting equations.",
      cells: ["B13", "B14", "B15", "B21", "B26", "B27", "B28", "B29", "B30", "B31", "B32", "B33"],
      points: 3,
    },
    {
      id: "dashboard",
      description:
        "Distinguish the two margins. Link both cash cases. Verify the minimum whole sales volume against the target.",
      cells: ["B12", "B20", "B21", "B26", "B34", "B35", "B36", "B37", "B38", "B39"],
      points: 3,
    },
    {
      id: "choice",
      description: "Defend the target with cash, downside risk and both checks.",
      cells: ["B32", "B33", "B36", "B37", "B38", "B39", "B40"],
      points: 2,
    },
  ];
  if (investor) {
    model.instructions +=
      " Reuse your Unit 8 formulas. Check the $20 of interest. Cite your revisions and individual contribution. Write a one-paragraph investment thesis. Include an executive summary, operating plan and one remaining risk. Compare the loan with an investor who offers the same funding for a 4% share. The $20 interest applies only to the new loan. The investor option removes this interest. Prepare a timed demonstration. Trace one changed input through the statements. Write a likely investor question and answer. Your teacher evaluates the live defense.";
    model.rows.push(
      ["Closing loan principal", null],
      ["Net income with investor funding", null],
      ["Investor ownership fraction", 0.04],
      ["Evidence from earlier units and your revisions", null],
      ["Investment thesis", null],
      ["Executive summary and plan", null],
      ["Timed tour and expected question", null],
      ["Your contribution and a remaining risk", null],
    );
    model.sheets!.push({ name: "Funding", rows: 8 });
    model.targetCells.push(
      formula("B41", "=Inputs!B14+Inputs!B10", 3360, { B10: 800 }, 3425),
      formula("B42", "=Income!B4+Inputs!B16", 1575, { B3: 180 }, 945),
    );
    model.rubric.push(
      {
        id: "funding",
        description:
          "Reconcile loan principal and investor-case income. Explain the effect of 4% ownership.",
        cells: ["B10", "B14", "B16", "B41", "B42", "B43", "B45"],
        points: 3,
      },
      {
        id: "evidence",
        description:
          "Identify earlier work, the cells reused, revisions and the student's own contribution.",
        cells: ["B44", "B48"],
        points: 2,
      },
      {
        id: "plan",
        description:
          "Give a one-paragraph thesis, executive summary and operating plan. Defend a funding choice with both margins and cash. Address risk.",
        cells: ["B34", "B35", "B36", "B39", "B45", "B46", "B48"],
        points: 4,
      },
      {
        id: "tour",
        description:
          "Plan a timed tour. Identify a changed input, the affected statements and a likely investor question with an answer. Leave live performance to the teacher.",
        cells: ["B47"],
        points: 1,
      },
    );
  } else {
    model.instructions +=
      " Prepare the storyboard and script on the Pitch sheet. Include one cause and its effect on cash. Record a peer suggestion and your revision. Rehearse a 90 to 120 second demonstration.";
    model.rows.push(
      ["Storyboard", null],
      ["Pitch script", null],
      ["Peer suggestion, revised cell and your contribution", null],
    );
    model.sheets!.push({ name: "Pitch", rows: 3 });
    model.rubric.push({
      id: "pitch",
      description:
        "Plan the sequence of the demonstration. Explain the effect of a volume change and record a peer revision and an individual contribution.",
      cells: ["B36", "B39", "B41", "B42", "B43"],
      points: 3,
    });
  }
  return model;
}

const operations: WorkbookTask[] = [
  task(
    "Build a sales model for a print shop. Use the Inputs sheet for the price and volume. Link the dashboard to Sales.",
    [
      ["Price per poster", 18],
      ["Posters sold", 135],
      ["Sales revenue", "=Inputs!B1*Inputs!B2", 2430, { B2: 150 }, 2700],
      ["Revenue on dashboard", "=Sales!B1", 2430, { B2: 150 }, 2700],
    ],
    "Identify the two inputs, the calculation and the output. Predict the display for 150 posters.",
    "Selling 45 tickets at $16 gives $720. A linked dashboard changes to $800 when sales rise to 50 tickets.",
    "A shop sells 72 frames for $24 each. What revenue should its dashboard show in dollars?",
    1728,
    [
      { name: "Inputs", rows: 2 },
      { name: "Sales", rows: 1 },
      { name: "Dashboard", rows: 2 },
    ],
  ),
  task(
    "Audit the March base case. A clerk copied variable cost from the February forecast. Rebuild the March statement and report the signed error as reported profit less correct profit.",
    [
      ["March sales", 18600],
      ["March variable cost", 10600],
      ["March fixed cost", 5400],
      ["February variable cost", 9800],
      ["Reported profit", "=B1-B4-B3"],
      ["Correct operating profit", "=B1-B2-B3", 2600, { B2: 11000 }, 2200],
      ["Signed error", "=B5-B6", 800, { B4: 10100 }, 500],
    ],
    "Identify the incorrect reference. Explain how you checked the period, costs and sign of the error.",
    "June sales of $8,400 less costs of $6,900 give $1,500 profit. A report of $1,700 overstates profit by $200.",
    "July sales were $9,340. July costs were $8,110. Reported profit was $1,390. How many dollars did the report overstate profit?",
    160,
  ),
  task(
    "Change only the sales volume. All sales and costs settle in cash. Assume zero opening liabilities and no other transactions.",
    [
      ["Price", 56],
      ["Variable cost per unit", 32],
      ["Fixed costs", 2700],
      ["Base units", 160],
      ["Downside units", 115],
      ["Opening cash and equity", 5000],
      ["Base profit", "=(B1-B2)*B4-B3", 1140, { B4: 170 }, 1380],
      ["Downside profit", "=(B1-B2)*B5-B3", 60, { B5: 100 }, -300],
      ["Change in profit", "=B8-B7", -1080, { B5: 100 }, -1440],
      ["Downside closing cash", "=B6+B8", 5060, { B5: 100 }, 4700],
      ["Downside closing equity", "=B6+B8", 5060, { B5: 100 }, 4700],
    ],
    "Why does the change in volume affect cash and equity equally in this case?",
    "A $9 contribution per unit means that 25 fewer sales reduce profit by $225. If customers pay immediately and the business pays variable costs immediately, cash also falls by $225.",
    "A product sells for $43 and costs $27 per unit. Sales fall by 35 units. By how many dollars does profit fall?",
    560,
  ),
  task(
    "Calculate operating cash by the indirect method. Classify the equipment purchase and borrowing. Enter outflows as negative numbers.",
    [
      ["Net income", 2350],
      ["Depreciation", 360],
      ["Receivables increase", 190],
      ["Inventory increase", 270],
      ["Payables increase", 125],
      ["Equipment purchase", 840],
      ["Loan proceeds", 480],
      ["Beginning cash", 1350],
      ["Operating cash", "=B1+B2-B3-B4+B5", 2375, { B4: 300 }, 2345],
      ["Investing cash", "=-B6", -840, { B6: 900 }, -900],
      ["Financing cash", "=B7", 480, { B7: 600 }, 600],
      ["Closing cash", "=B8+SUM(B9:B11)", 3365, { B3: 240 }, 3315],
    ],
    "Explain the signs for receivables and payables. Classify the equipment and loan cash flows.",
    "Net income of $950 plus depreciation of $80 less a $50 increase in receivables gives $980 of operating cash.",
    "Net income is $720. Depreciation is $95. Inventory rises $45 and payables rise $25. What is operating cash in dollars?",
    795,
  ),
  task(
    "Select the base case with 1 and the downside case with 2. All earnings settle in cash. Opening assets consist of cash and equipment. The loan and equipment stay fixed.",
    [
      ["Case", 1],
      ["Base income", 560],
      ["Downside income", -140],
      ["Opening cash", 2400],
      ["Equipment", 3600],
      ["Loan", 1800],
      ["Opening equity", 4200],
      ["Selected income", "=IF(B1=1,B2,B3)", 560, { B1: 2 }, -140],
      ["Ending cash", "=B4+B8", 2960, { B1: 2 }, 2260],
      ["Balance sheet cash", "=CashFlow!B9", 2960, { B1: 2 }, 2260],
      ["Closing equity", "=CashFlow!B7+CashFlow!B8", 4760, { B1: 2 }, 4060],
      ["Balance difference", "=B1+CashFlow!B5-CashFlow!B6-B2", 0, { B7: 4210 }, -10],
    ],
    "Report cash for both cases. Explain why the balance difference stays zero when you change the case.",
    "Assume income changes cash by the same amount. Opening cash of $840 plus income of $130 gives $970. A $40 loss instead gives $800. Both statements must show the same closing cash.",
    "Opening cash is $1,790. The downside case produces a $240 cash loss. What closing cash in dollars should the balance sheet show?",
    1550,
    [
      { name: "CashFlow", rows: 9 },
      { name: "Balance", rows: 4 },
    ],
  ),
  task(
    "A planner proposes a whole sales volume. Solve for the minimum volume independently. Substitute both volumes into the profit formula.",
    [
      ["Price", 64],
      ["Variable cost", 39],
      ["Fixed cost", 3810],
      ["Profit target", 1200],
      ["Proposed units", 200],
      ["Minimum units", "=ROUNDUP((B3+B4)/(B1-B2),0)", 201, { B4: 1250 }, 203],
      ["Profit at proposed volume", "=(B1-B2)*B5-B3", 1190, { B5: 210 }, 1440],
      ["Profit at minimum volume", "=(B1-B2)*B6-B3", 1215, { B4: 1250 }, 1265],
    ],
    "Explain the rounding decision. Compare each profit with the target.",
    "A $23 contribution must cover $1,000 of costs and $200 of profit. The result is 52.17 units. At 53 units profit is $219. At 52 units it is $196.",
    "Each unit contributes $18. Fixed costs are $1,300. What minimum whole volume yields at least $500 profit?",
    100,
  ),
  task(
    "Build the dashboard for the June forecast. Fixed costs include depreciation. Interest is the only other expense. Enter 10 for 10%.",
    [
      ["Sales", 25000],
      ["Variable costs", 14500],
      ["Fixed costs", 7400],
      ["Interest", 350],
      ["Downside sales", 21000],
      ["Downside variable costs", 12180],
      ["Operating margin (%)", "=100*(B1-B2-B3)/B1", 12.4, { B3: 7500 }, 12],
      ["Net margin (%)", "=100*(B1-B2-B3-B4)/B1", 11, { B4: 600 }, 10],
      ["Downside net income", "=B5-B6-B3-B4", 1070, { B5: 20500 }, 570],
    ],
    "Recommend whether to expand. Define each margin numerator. Cite the downside result and one risk.",
    "On sales of $9,000, operating income of $990 gives an 11% operating margin. After $180 of interest, the net margin is 9%.",
    "Revenue is $12,500. Operating income is $1,750. Interest is $250. What is net margin as a percentage?",
    12,
  ),
  integratedModel(false),
  task(
    "Repair a faulty annual model. The sales report uses last year's volume. Rebuild current profit and the dashboard. Check whether 155 units meet the target. No interest or taxes apply.",
    [
      ["Price", 75],
      ["Cost per unit", 48],
      ["Current units", 140],
      ["Last year's units", 160],
      ["Fixed cash costs", 3100],
      ["Depreciation", 300],
      ["Opening cash", 1600],
      ["Profit target", 800],
      ["Faulty sales", "=B1*B4"],
      ["Correct sales", "=B1*B3", 10500, { B3: 150 }, 11250],
      ["Profit", "=B10-B2*B3-B5-B6", 380, { B3: 150 }, 650],
      ["Cash after operations", "=B7+B11+B6", 2280, { B3: 150 }, 2550],
      ["Dashboard sales", "=Model!B10", 10500, { B3: 150 }, 11250],
      ["Dashboard profit", "=Model!B11", 380, { B3: 150 }, 650],
      ["Dashboard cash", "=Model!B12", 2280, { B3: 150 }, 2550],
      [
        "Minimum units",
        "=ROUNDUP((Model!B5+Model!B6+Model!B8)/(Model!B1-Model!B2),0)",
        156,
        { B8: 850 },
        158,
      ],
      ["Profit at minimum", "=(Model!B1-Model!B2)*B4-Model!B5-Model!B6", 812, { B8: 850 }, 866],
    ],
    "Identify the broken reference and the replacement. Justify the minimum whole volume. Cite the dashboard cash result.",
    "At a $12 contribution and $390 fixed costs, selling 40 units earns $90. A $100 target requires at least 41 units.",
    "A product contributes $28 per unit. Fixed costs are $900. What is profit in dollars at 42 units?",
    276,
    [
      { name: "Model", rows: 12 },
      { name: "Dashboard", rows: 6 },
    ],
  ),
];

export const units78: Record<number, WorkbookTask[]> = { 7: financing, 8: operations };
export const capstone = integratedModel(true);
