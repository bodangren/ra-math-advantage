import type { TargetCell } from "@/lib/activities/spreadsheet-validation";
import type { WorkbookTask } from "./task";

type FormulaCriterion = TargetCell & { description: string };

function target(
  cell: string,
  expectedFormula: string,
  expectedValue: number,
  inputs: Record<string, number>,
  changedValue: number,
  description: string,
  additionalChecks: NonNullable<TargetCell["inputChecks"]> = [],
): FormulaCriterion {
  return {
    cell,
    expectedFormula,
    expectedValue,
    inputChecks: [{ inputs, expectedValue: changedValue }, ...additionalChecks],
    description,
  };
}

function workbook(
  instructions: string,
  source: WorkbookTask["rows"],
  targets: FormulaCriterion[],
  note: string,
  workedExample: string,
  checkText: string,
  answer: number,
  sheets?: WorkbookTask["sheets"],
): WorkbookTask {
  const width = Math.max(2, ...source.map((row) => row.length));
  const rows = [...source, [note, null]].map((row) => [
    ...row,
    ...Array<string>(width - row.length).fill(""),
  ]);
  const noteCell = `B${rows.length}`;
  return {
    instructions: `${instructions} Use formulas for the results. Enter your explanation in the last row.`,
    rows,
    ...(sheets ? { sheets } : {}),
    workedExample,
    check: { text: checkText, answer },
    targetCells: targets.map(({ description: _description, ...cell }) => cell),
    rubric: [
      ...targets.map(({ cell, description }) => ({
        id: cell,
        description,
        cells: [cell],
        points: 1,
      })),
      { id: "explanation", description: note, cells: [noteCell], points: 1 },
    ],
  };
}

const payroll: WorkbookTask[] = [
  workbook(
    "Complete the pay slip in dollars.",
    [
      ["Pay slip", "Dollars"],
      ["Gross pay", 820],
      ["Withholding", 96],
      ["Employee health plan", 42],
      ["Employer contribution", 54],
      ["Net pay", null],
    ],
    [
      target(
        "B6",
        "=B2-B3-B4",
        682,
        { B3: 112 },
        666,
        "Subtract employee deductions from gross pay.",
      ),
    ],
    "Explain why the employer contribution does not reduce net pay.",
    "A shop owes gross wages of $705. It withholds $78 and deducts $25 for benefits. The employee receives $602.",
    "Gross pay is $680. Withholding is $84. The employee pays $32 for benefits. What is net pay in dollars?",
    564,
  ),
  workbook(
    "Calculate one pay period for each of three employees. The hourly employee has no overtime.",
    [
      ["Pay basis", "Value"],
      ["Hours worked", 32],
      ["Dollars per hour", 18],
      ["Annual salary in dollars", 44200],
      ["Salary payments per year", 26],
      ["Eligible sales in dollars", 6700],
      ["Commission rate", 0.045],
      ["Hourly gross pay", null],
      ["Salary payment", null],
      ["Commission pay", null],
    ],
    [
      target("B8", "=B2*B3", 576, { B2: 30 }, 540, "Multiply hours by the hourly rate."),
      target(
        "B9",
        "=B4/B5",
        1700,
        { B5: 20 },
        2210,
        "Divide the annual salary by the number of payments.",
      ),
      target(
        "B10",
        "=B6*B7",
        301.5,
        { B6: 6800 },
        306,
        "Apply the commission rate to eligible sales.",
      ),
    ],
    "Identify every employee who receives the same gross pay when sales fall and hours stay fixed. Explain your answer.",
    "A worker earns $16 per hour for 22 hours, or $352. A $39,000 salary paid 26 times gives $1,500 per payment. A 5% commission on $3,400 gives $170.",
    "A supervisor earns $50,400 a year in 24 equal payments. What is one gross payment in dollars?",
    2100,
  ),
  workbook(
    "Use the classroom weekly overtime rule. Apply the deduction to gross pay, including overtime.",
    [
      ["Weekly pay", "Value"],
      ["Hours worked", 46],
      ["Hourly rate in dollars", 20],
      ["Regular hours limit", 40],
      ["Overtime multiplier", 1.5],
      ["Employee deduction rate", 0.08],
      ["Gross pay in dollars", null],
      ["Deduction in dollars", null],
    ],
    [
      target(
        "B7",
        "=MIN(B2,B4)*B3+MAX(0,B2-B4)*B3*B5",
        980,
        { B2: 36 },
        720,
        "Apply the regular rate up to the limit and the overtime rate above it.",
      ),
      target(
        "B8",
        "=ROUND(B7*B6,2)",
        78.4,
        { B2: 36 },
        57.6,
        "Apply the deduction to all gross pay.",
      ),
    ],
    "Explain how pay changes when the worker crosses the regular hours limit.",
    "For 43 hours at $16 with overtime after 40 hours at 1.5 times base pay, gross pay is $640 + $72 = $712. A 5% deduction is $35.60.",
    "A worker earns $18 per hour up to 40 hours and $27 thereafter. How much gross pay in dollars does the worker earn for 46 hours?",
    882,
  ),
  workbook(
    "Apply both classroom deductions to gross pay. Round each deduction to the nearest cent before calculating net pay.",
    [
      ["Pay slip", "Value"],
      ["Gross pay in dollars", 616.16],
      ["Withholding rate", 0.08],
      ["Benefit rate", 0.02],
      ["Withholding in dollars", null],
      ["Benefit in dollars", null],
      ["Net pay in dollars", null],
    ],
    [
      target("B5", "=ROUND(B2*B3,2)", 49.29, { B2: 625 }, 50, "Round withholding to cents."),
      target(
        "B6",
        "=ROUND(B2*B4,2)",
        12.32,
        { B2: 625 },
        12.5,
        "Round the benefit deduction to cents.",
      ),
      target(
        "B7",
        "=B2-B5-B6",
        554.55,
        { B2: 625 },
        562.5,
        "Use the separately rounded deductions for net pay.",
      ),
    ],
    "Explain the one-cent difference between separate rounding and rounding the combined deduction.",
    "On $411.16, deductions of 8% and 2% round to $32.89 and $8.22. Net pay is $370.05. A single deduction of 10% would round to $41.12.",
    "Gross pay is $475.24. Deductions are 8% and 3%. Round each deduction to cents. What is net pay in dollars?",
    422.96,
  ),
  workbook(
    "Reconcile one payroll register before the business sends deductions or contributions to the agencies.",
    [
      ["Pay register", "Dollars"],
      ["Gross wages", 3200],
      ["Employee deductions", 410],
      ["Employer contributions", 255],
      ["Net wages paid", null],
      ["Employer payroll expense", null],
      ["Payroll liabilities", null],
    ],
    [
      target(
        "B5",
        "=B2-B3",
        2790,
        { B3: 440 },
        2760,
        "Subtract employee deductions to find net wages.",
      ),
      target("B6", "=B2+B4", 3455, { B4: 290 }, 3490, "Add employer contributions to gross wages."),
      target(
        "B7",
        "=B3+B4",
        665,
        { B3: 440 },
        695,
        "Combine employee deductions and unpaid employer contributions.",
      ),
    ],
    "Explain why the liability includes an amount already counted in wage expense.",
    "Gross wages of $2,450, employee deductions of $310 and an employer contribution of $170 give net wages of $2,140, expense of $2,620 and a liability of $480.",
    "Gross wages are $4,320. Employee deductions are $525. The employer owes a separate contribution of $270. What is employer payroll expense in dollars?",
    4590,
  ),
  workbook(
    "Look up the rate for the pay code. Reconcile gross pay with net pay and withholding. Count how often the first employee ID appears in the two ID cells.",
    [
      ["Register check", "Value"],
      ["First employee ID", 117],
      ["Pay code", 2],
      ["Hours worked", 27],
      ["Pay code", "Dollars per hour"],
      [1, 19],
      [2, 24],
      ["Rate for employee", null],
      ["Gross pay in dollars", null],
      ["Recorded net pay", 486],
      ["Recorded withholding", 162],
      ["Gross less net pay and withholding", null],
      ["Second employee ID", 117],
      ["Occurrences of first ID", null],
    ],
    [
      target(
        "B8",
        "=XLOOKUP(B3,A6:A7,B6:B7)",
        24,
        { B3: 1 },
        19,
        "Look up the hourly rate by pay code.",
      ),
      target("B9", "=B8*B4", 648, { B4: 25 }, 600, "Use the selected rate and hours."),
      target(
        "B12",
        "=B9-B10-B11",
        0,
        { B10: 480 },
        6,
        "Compare gross pay with net pay plus withholding.",
      ),
      target("B14", "=1+IF(B2=B13,1,0)", 2, { B13: 118 }, 1, "Detect the duplicate employee ID."),
    ],
    "Explain why a zero pay difference cannot rule out a duplicate employee.",
    "A warehouse pays $17 for code 1 and $21 for code 2. Code 2 at 20 hours gives $420. Net pay of $360 and withholding of $60 reconcile. A second row with the same ID still needs review.",
    "Two time records show 27 packing hours at $21 and 18 sales hours at $24. What gross pay in dollars should the register show?",
    999,
  ),
  workbook(
    "Link the payroll register to the statements. The business has paid net wages. It has not yet sent the deductions or employer contributions.",
    [
      ["Register", "Dollars"],
      ["Gross wages", 5480],
      ["Withheld", 720],
      ["Employer contributions", 415],
      ["Statements", "Dollars"],
      ["Payroll expense", null],
      ["Cash paid to employees", null],
      ["Outstanding liability", null],
    ],
    [
      target(
        "B6",
        "=Register!B2+Register!B4",
        5895,
        { B4: 430 },
        5910,
        "Link gross wages and employer contributions to expense.",
      ),
      target(
        "B7",
        "=Register!B2-Register!B3",
        4760,
        { B3: 745 },
        4735,
        "Link the net wage payment to cash.",
      ),
      target(
        "B8",
        "=Register!B3+Register!B4",
        1135,
        { B4: 430 },
        1150,
        "Link amounts due to payroll liabilities.",
      ),
    ],
    "Explain what will happen to cash and liabilities when the business pays the agency.",
    "If gross wages are $2,900, deductions are $340 and employer contributions are $185, cash paid to employees is $2,560. Payroll liabilities are $525 until remittance.",
    "A firm owes $220 in employee deductions and $174 in employer contributions. It pays $120 toward this liability. How many dollars remain due?",
    274,
    [
      { name: "Register", rows: 4 },
      { name: "Statements", rows: 5 },
    ],
  ),
];

const depreciation: WorkbookTask[] = [
  workbook(
    "Use the original cost and salvage estimate for this delivery van.",
    [
      ["Delivery van", "Dollars"],
      ["Recorded cost", 23500],
      ["Estimated salvage", 3500],
      ["Current resale offer", 14600],
      ["Accumulated depreciation", 7200],
      ["Depreciable cost", null],
      ["Book value", null],
    ],
    [
      target(
        "B6",
        "=B2-B3",
        20000,
        { B3: 4000 },
        19500,
        "Exclude salvage value from the cost to allocate.",
      ),
      target(
        "B7",
        "=B2-B5",
        16300,
        { B5: 7400 },
        16100,
        "Subtract accumulated depreciation from recorded cost.",
      ),
    ],
    "Explain why a new resale offer does not determine accumulated depreciation.",
    "A mixer costs $8,400 and has a $900 salvage estimate. The business allocates $7,500 over its useful life. After $2,100 of depreciation, book value is $6,300.",
    "Equipment costs $16,000 and has estimated salvage of $2,200. How many dollars of cost can the business allocate as depreciation?",
    13800,
  ),
  workbook(
    "Record a press that is ready to use. The annual maintenance plan covers service after installation. The cash payment applies to the equipment invoice.",
    [
      ["Acquisition", "Dollars"],
      ["Purchase price", 12400],
      ["Freight", 380],
      ["Installation", 620],
      ["Annual maintenance", 450],
      ["Cash paid on equipment", 3000],
      ["Recorded equipment cost", null],
      ["Equipment liability", null],
    ],
    [
      target(
        "B7",
        "=SUM(B2:B4)",
        13400,
        { B4: 720 },
        13500,
        "Include the purchase price, freight and installation.",
      ),
      target(
        "B8",
        "=B7-B6",
        10400,
        { B6: 3600 },
        9800,
        "Deduct the equipment payment from capitalized cost.",
      ),
    ],
    "Explain why the maintenance plan is outside the recorded equipment cost.",
    "A printer costs $6,200. Delivery costs $130 and installation costs $270. The recorded cost is $6,600. A $600 service plan after startup is a separate item.",
    "A machine costs $10,600, freight costs $300 and setup costs $650. What is recorded cost in dollars?",
    11550,
  ),
  workbook(
    "Apply straight-line depreciation to two assets for one full year. Link the combined expense to both entries.",
    [
      ["Asset", "Cost ($)", "Salvage ($)", "Life (years)", "Annual expense ($)"],
      ["Oven", 18000, 3000, 5, null],
      ["Cooler", 9600, 1600, 4, null],
      ["Total annual expense", null],
    ],
    [
      target(
        "E2",
        "=SLN(B2,C2,D2)",
        3000,
        { C2: 4000 },
        2800,
        "Allocate the oven's depreciable cost over its useful life.",
      ),
      target(
        "E3",
        "=SLN(B3,C3,D3)",
        2000,
        { D3: 5 },
        1600,
        "Use the cooler's own life and salvage estimate.",
      ),
      target("B4", "=SUM(E2:E3)", 5000, { D3: 5 }, 4600, "Total depreciation for both assets."),
    ],
    "Explain how a longer useful life affects annual expense for one asset.",
    "A $21,000 oven has $3,000 salvage and a six-year life. Annual straight-line expense is $18,000 divided by six, or $3,000. After two years its book value is $15,000.",
    "Cost is $15,200, salvage is $3,200 and life is six years. What is annual straight-line depreciation in dollars?",
    2000,
  ),
  workbook(
    "Calculate depreciation from actual output. Keep ending book value at or above salvage.",
    [
      ["Press", "Value"],
      ["Cost in dollars", 27000],
      ["Salvage in dollars", 3000],
      ["Lifetime units", 60000],
      ["Units made this period", 6500],
      ["Opening book value in dollars", 5200],
      ["Dollars per unit", null],
      ["Current expense in dollars", null],
      ["Ending book value in dollars", null],
    ],
    [
      target(
        "B7",
        "=(B2-B3)/B4",
        0.4,
        { B4: 80000 },
        0.3,
        "Calculate the depreciation rate per unit.",
      ),
      target(
        "B8",
        "=MIN(B5*B7,B6-B3)",
        2200,
        { B5: 4000 },
        1600,
        "Apply the rate to output and enforce the salvage limit.",
      ),
      target(
        "B9",
        "=B6-B8",
        3000,
        { B5: 4000 },
        3600,
        "Use current expense to calculate closing book value.",
      ),
    ],
    "Explain why some produced units can add no further depreciation.",
    "A tool costs $9,500 and has $1,500 salvage over 40,000 units. Its rate is $0.20 per unit. Making 2,400 units gives $480 of expense if at least $480 remains to allocate.",
    "A press costs $18,400 with salvage of $2,400. It should make 40,000 units over its life. What is first-year depreciation in dollars for 5,200 units?",
    2080,
  ),
  workbook(
    "Compare the first two full years under straight-line and double-declining balance. Use the same asset and salvage limit for both methods.",
    [
      ["Equipment", "Value"],
      ["Cost in dollars", 24000],
      ["Salvage in dollars", 8000],
      ["Life in years", 4],
      ["Straight-line annual expense", null],
      ["Double-declining year 1 expense", null],
      ["Double-declining year 2 expense", null],
      ["Year 2 excess over straight-line", null],
    ],
    [
      target(
        "B5",
        "=SLN(B2,B3,B4)",
        4000,
        { B3: 6000 },
        4500,
        "Calculate straight-line expense for the asset.",
      ),
      target(
        "B6",
        "=DDB(B2,B3,B4,1)",
        12000,
        { B2: 28000 },
        14000,
        "Apply the double-declining rate in year one.",
      ),
      target(
        "B7",
        "=DDB(B2,B3,B4,2)",
        4000,
        { B3: 6000 },
        6000,
        "Apply the rate to opening book value and stop at salvage.",
      ),
      target(
        "B8",
        "=B7-B5",
        0,
        { B3: 6000 },
        1500,
        "Compare second-year expenses for the same asset.",
      ),
    ],
    "Explain why the second-year comparison changes when salvage changes.",
    "A $15,000 asset with $3,000 salvage and a five-year life has straight-line expense of $2,400. Double-declining expense is $6,000 in year one and $3,600 in year two.",
    "Cost is $16,000, salvage is $4,000 and life is five years. By how many dollars does first-year double-declining expense exceed straight-line expense?",
    4000,
  ),
  workbook(
    "Link the schedule to the balance sheet. The company kept the asset all year. There were no disposals or adjustments.",
    [
      ["Schedule", "Dollars"],
      ["Equipment cost", 25400],
      ["Opening accumulated depreciation", 7200],
      ["Expense for the year", 2600],
      ["Closing accumulated depreciation", null],
      ["Balance sheet", "Dollars"],
      ["Correct net equipment", null],
      ["Net equipment reported before repair", 18200],
      ["Overstatement before repair", null],
    ],
    [
      target(
        "B5",
        "=B3+B4",
        9800,
        { B4: 2900 },
        10100,
        "Add annual expense to accumulated depreciation.",
      ),
      target(
        "B7",
        "=Schedule!B2-Schedule!B5",
        15600,
        { B4: 2900 },
        15300,
        "Use closing accumulated depreciation in the statement.",
      ),
      target(
        "B9",
        "=B3-B2",
        2600,
        { B4: 2900 },
        2900,
        "Compare the old balance with the repaired value.",
      ),
    ],
    "Identify the source that the old balance used by mistake.",
    "Cost is $18,600. Accumulated depreciation grows from $5,100 to $7,300. Annual expense is $2,200. A balance sheet linked to the opening amount overstates equipment by $2,200.",
    "Equipment cost is $28,700. Opening accumulated depreciation is $5,800 and this year's expense is $1,700. What is closing net equipment in dollars?",
    21200,
    [
      { name: "Schedule", rows: 5 },
      { name: "Statement", rows: 5 },
    ],
  ),
  workbook(
    "Reconcile operating cash to net income. Treat a cash equipment purchase as an investing payment. There are no other adjustments or cash flows.",
    [
      ["Cash reconciliation", "Dollars"],
      ["Net income after depreciation", 5800],
      ["Depreciation expense", 1120],
      ["Cash equipment purchase", 3200],
      ["Operating cash flow", null],
      ["Investing cash flow", null],
      ["Net cash change", null],
    ],
    [
      target(
        "B5",
        "=B2+B3",
        6920,
        { B3: 1400 },
        7200,
        "Add the noncash expense back to net income.",
      ),
      target(
        "B6",
        "=-B4",
        -3200,
        { B4: 3600 },
        -3600,
        "Show the equipment purchase as a cash outflow.",
      ),
      target(
        "B7",
        "=B5+B6",
        3720,
        { B4: 3600 },
        3320,
        "Combine the operating and investing cash flows.",
      ),
    ],
    "Explain why the purchase and depreciation appear in different parts of the cash reconciliation.",
    "Net income of $3,750 includes $550 of depreciation. With no other adjustments, operating cash is $4,300. A $1,800 cash equipment purchase leaves a $2,500 cash increase.",
    "Net income is $6,400 after depreciation of $950. A cash equipment purchase costs $2,100. With no other changes, what is the cash increase in dollars?",
    5250,
  ),
];

const costing: WorkbookTask[] = [
  workbook(
    "Reconcile the physical stock count before assigning dollars to the units.",
    [
      ["Quantity reconciliation", "Units"],
      ["Opening stock", 64],
      ["Units received", 48],
      ["Units sold", 76],
      ["Counted at close", 33],
      ["Expected closing stock", null],
      ["Units missing", null],
    ],
    [
      target(
        "B6",
        "=B2+B3-B4",
        36,
        { B3: 50 },
        38,
        "Add receipts and subtract sales from opening stock.",
      ),
      target("B7", "=B6-B5", 3, { B5: 36 }, 0, "Compare the count with expected stock."),
    ],
    "Explain why a different purchase price cannot explain missing units.",
    "A shop starts with 26 mugs, buys 44 and sells 53. It expects 17 mugs. A count of 15 leaves two mugs to investigate before valuing inventory.",
    "A shop starts with 48 units, buys 35 and sells 54. How many units should remain?",
    29,
  ),
  workbook(
    "Use first-in, first-out for one sale after the purchase. Reconcile the dollars sold and the dollars left in stock.",
    [
      ["Layer", "Units", "Dollars per unit"],
      ["Opening", 8, 13],
      ["Purchase", 12, 17],
      ["Units sold", 14],
      ["Cost of goods sold", null],
      ["Ending inventory value", null],
    ],
    [
      target(
        "B5",
        "=MIN(B4,B2)*C2+MAX(0,B4-B2)*C3",
        206,
        { B4: 6 },
        78,
        "Use the oldest units first.",
      ),
      target(
        "B6",
        "=B2*C2+B3*C3-B5",
        102,
        { B4: 6 },
        230,
        "Reconcile ending inventory to the cost available.",
      ),
    ],
    "Identify the layer that remains after the stated sale.",
    "A store has six bags at $9 and then buys ten at $12. Selling eight under first-in, first-out costs $54 + $24 = $78. Eight new bags remain at $96.",
    "There are four units at $12 followed by six units at $16. Under first-in, first-out, what is the cost in dollars of selling seven units?",
    96,
  ),
  workbook(
    "Compare two cost methods for the same sale. Both layers are available before the sale.",
    [
      ["Layer", "Units", "Dollars per unit"],
      ["Opening", 6, 15],
      ["Purchased", 10, 19],
      ["Units sold", 9],
      ["Selling price per unit", 31],
      ["First-in, first-out cost", null],
      ["Last-in, first-out cost", null],
      ["First-in, first-out gross profit", null],
      ["Last-in, first-out gross profit", null],
    ],
    [
      target(
        "B6",
        "=MIN(B4,B2)*C2+MAX(0,B4-B2)*C3",
        147,
        { B4: 5 },
        75,
        "Charge the oldest layer first.",
      ),
      target(
        "B7",
        "=MIN(B4,B3)*C3+MAX(0,B4-B3)*C2",
        171,
        { B4: 12 },
        220,
        "Charge the newest layer first.",
      ),
      target(
        "B8",
        "=B4*B5-B6",
        132,
        { B5: 33 },
        150,
        "Link gross profit to first-in, first-out cost.",
      ),
      target(
        "B9",
        "=B4*B5-B7",
        108,
        { B5: 33 },
        126,
        "Link gross profit to last-in, first-out cost.",
      ),
    ],
    "Explain why the two gross profits differ even though the same units were sold.",
    "Four cables cost $5 each, then six cost $8 each. Selling five costs $28 under first-in, first-out and $40 under last-in, first-out. The $12 cost difference changes gross profit by $12.",
    "Four units cost $11 each and the next eight cost $15 each. For a sale of six, by how many dollars does last-in, first-out cost exceed first-in, first-out cost?",
    16,
  ),
  workbook(
    "Cost one print job. Charge overhead per machine hour. Direct labor uses labor hours.",
    [
      ["Job ticket", "Value"],
      ["Materials in dollars", 780],
      ["Labor hours", 12],
      ["Dollars per labor hour", 24],
      ["Machine hours", 7],
      ["Overhead per machine hour", 19],
      ["Direct labor in dollars", null],
      ["Applied overhead in dollars", null],
      ["Total job cost", null],
    ],
    [
      target("B7", "=B3*B4", 288, { B3: 14 }, 336, "Calculate direct labor from labor hours."),
      target("B8", "=B5*B6", 133, { B5: 8 }, 152, "Allocate overhead using machine hours."),
      target(
        "B9",
        "=B2+B7+B8",
        1201,
        { B5: 8 },
        1220,
        "Combine materials, direct labor and applied overhead.",
      ),
    ],
    "Explain why machine hours and labor hours cannot be interchanged for this job.",
    "A job uses $420 of paper, eight labor hours at $18 and five machine hours at $12 overhead per hour. Direct labor is $144, overhead is $60 and job cost is $624.",
    "A job uses $630 of materials, nine labor hours at $23 and six machine hours at $17 overhead per machine hour. What is job cost in dollars?",
    939,
  ),
  workbook(
    "Calculate the gross profit per item. Show margin and markup as percentage numbers. For example, 15 means 15 percent. Keep full precision in the formulas.",
    [
      ["One sale", "Value"],
      ["Selling price in dollars", 72],
      ["Cost in dollars", 48],
      ["Gross profit in dollars", null],
      ["Margin in percent", null],
      ["Markup in percent", null],
    ],
    [
      target("B4", "=B2-B3", 24, { B3: 54 }, 18, "Subtract unit cost from price."),
      target(
        "B5",
        "=100*B4/B2",
        100 / 3,
        { B3: 54 },
        25,
        "Use sales revenue as the margin denominator.",
      ),
      target("B6", "=100*B4/B3", 50, { B3: 54 }, 100 / 3, "Use cost as the markup denominator."),
    ],
    "Name each denominator and explain why the two percentages differ.",
    "A stand sells an item for $45 that cost $30. Gross profit is $15. Margin is $15 divided by $45, or about 33.33%. Markup is $15 divided by $30, or 50%.",
    "A shop sells an item for $90 that cost $54. What is gross margin as a percentage?",
    40,
  ),
  workbook(
    "Transfer completed jobs at cost. The unfinished jobs stay in work in progress.",
    [
      ["Job cost control", "Dollars"],
      ["Opening work in progress", 2180],
      ["New costs this month", 4720],
      ["Cost of finished job A", 1940],
      ["Cost of finished job B", 1660],
      ["Sales price of both finished jobs", 5600],
      ["Cost transferred out", null],
      ["Closing work in progress", null],
    ],
    [
      target("B7", "=B4+B5", 3600, { B5: 1700 }, 3640, "Transfer the cost of both finished jobs."),
      target(
        "B8",
        "=B2+B3-B7",
        3300,
        { B5: 1700 },
        3260,
        "Reconcile unfinished cost after transfers.",
      ),
    ],
    "Explain why the sales invoice does not determine the transfer out of unfinished work.",
    "A builder has $900 of unfinished work and adds $2,700 of costs. It finishes a job that cost $2,200 and bills $3,100. The $2,200 transfer leaves $1,400 in work in progress.",
    "Opening work in progress is $1,370. New costs total $4,250. A completed job cost $2,840. What closing cost in dollars remains unfinished?",
    2780,
  ),
  workbook(
    "Compare two selling prices at the stated demand. Keep fixed costs the same. Use whole units for break-even volume.",
    [
      ["Pricing forecast", "Value"],
      ["Current price in dollars", 52],
      ["Current units", 180],
      ["Proposed price in dollars", 56],
      ["Proposed units", 160],
      ["Variable unit cost in dollars", 31],
      ["Fixed costs in dollars", 2760],
      ["Current profit", null],
      ["Proposed profit", null],
      ["Break-even units at proposed price", null],
    ],
    [
      target(
        "B8",
        "=(B2-B6)*B3-B7",
        1020,
        { B3: 160 },
        600,
        "Apply current contribution to the current volume.",
      ),
      target(
        "B9",
        "=(B4-B6)*B5-B7",
        1240,
        { B5: 140 },
        740,
        "Use the proposed price and its forecast volume.",
      ),
      target(
        "B10",
        "=ROUNDUP(B7/(B4-B6),0)",
        111,
        { B7: 3000 },
        120,
        "Round up to a feasible break-even volume.",
      ),
    ],
    "Choose a price and identify the demand estimate your recommendation depends on.",
    "A $48 price with a $30 variable cost gives $18 per unit toward fixed costs. With $1,900 of fixed costs, 105 units fall short and 106 units cover the cost.",
    "Price is $53, variable unit cost is $34 and fixed costs are $2,380. What is the smallest whole-unit break-even volume?",
    126,
  ),
];

const cents = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

function payrollRegister(individual: boolean): WorkbookTask {
  const hours = individual ? 43 : 45;
  const firstRate = individual ? 24.4 : 20;
  const secondRate = individual ? 21.5 : 24;
  const code = individual ? 2 : 1;
  const rate = code === 1 ? firstRate : secondRate;
  const annual = individual ? 51600 : 46800;
  const periods = individual ? 24 : 26;
  const tax = individual ? 0.12 : 0.1;
  const contribution = individual ? 0.065 : 0.08;
  const hourlyBenefit = individual ? 28 : 31.5;
  const salaryBenefit = individual ? 45 : 36;
  const hourly = (worked: number) =>
    cents(rate * (Math.min(worked, 40) + 1.5 * Math.max(worked - 40, 0)));
  const wage = hourly(hours),
    lowWage = hourly(34);
  const salary = annual / periods;
  const total = wage + salary,
    revisedTotal = lowWage + salary;
  const withheld = (amount: number) => cents(amount * tax);
  const hourlyNet = (amount: number) => cents(amount - withheld(amount) - hourlyBenefit);
  const salaryNet = salary - withheld(salary) - salaryBenefit;
  const liability = (amount: number) =>
    cents(
      withheld(amount) +
        withheld(salary) +
        hourlyBenefit +
        salaryBenefit +
        cents((amount + salary) * contribution),
    );
  const newHours = { B9: 34 };
  return workbook(
    (individual
      ? "Prepare the independent payroll for a repair shop. Look up the hourly rate by code. Apply the overtime rule only to hours above the limit."
      : "Prepare the group payroll register. Use the assigned hourly worker's 40 regular hours and five overtime hours. Add the salaried supervisor to the register.") +
      " Round each employee withholding to cents. Apply the employer rate to total gross wages and round the contribution to cents. All rates are classroom rules. The agency payments are still due.",
    [
      ["Rate code", "Dollars per hour"],
      [1, firstRate],
      [2, secondRate],
      ["Regular hour limit", 40],
      ["Overtime multiplier", 1.5],
      ["Classroom withholding rate", tax],
      ["Employer contribution rate", contribution],
      [
        "Employee and pay basis",
        "Hours",
        "Rate code",
        "Hourly rate",
        "Gross pay",
        "Withholding",
        "Benefit",
        "Net pay",
      ],
      ["Hourly assembler", hours, code, null, null, null, hourlyBenefit, null],
      ["Salaried supervisor", "", "", "", null, null, salaryBenefit, null],
      ["Annual salary", annual],
      ["Salary periods in year", periods],
      ["Total gross wages", null],
      ["Total net wages", null],
      ["Total employer expense", null],
      ["Unpaid payroll liabilities", null],
    ],
    [
      target(
        "D9",
        "=XLOOKUP(C2,Rates!A2:A3,Rates!B2:B3)",
        rate,
        { C9: code === 1 ? 2 : 1 },
        code === 1 ? secondRate : firstRate,
        "Look up the rate that matches the hourly worker's code.",
      ),
      target(
        "E9",
        "=ROUND(D2*(MIN(B2,Rates!B4)+MAX(0,B2-Rates!B4)*Rates!B5),2)",
        wage,
        newHours,
        lowWage,
        "Apply regular and overtime rates to the correct hours.",
      ),
      target(
        "F9",
        "=ROUND(E2*Rates!B6,2)",
        withheld(wage),
        newHours,
        withheld(lowWage),
        "Round the hourly worker's withholding to cents.",
      ),
      target(
        "H9",
        "=E2-F2-G2",
        hourlyNet(wage),
        newHours,
        hourlyNet(lowWage),
        "Subtract both hourly employee deductions.",
      ),
      target(
        "E10",
        "=B4/B5",
        salary,
        { B11: annual + periods * 100 },
        salary + 100,
        "Convert annual salary to one pay period.",
      ),
      target(
        "F10",
        "=ROUND(E3*Rates!B6,2)",
        withheld(salary),
        { B11: annual + periods * 100 },
        withheld(salary + 100),
        "Calculate withholding for the salaried employee.",
      ),
      target(
        "H10",
        "=E3-F3-G3",
        salaryNet,
        { G10: salaryBenefit + 10 },
        salaryNet - 10,
        "Calculate the salaried employee's net pay.",
      ),
      target(
        "B13",
        "=SUM(E2:E3)",
        total,
        newHours,
        revisedTotal,
        "Reconcile total gross wages to both employees.",
      ),
      target(
        "B14",
        "=SUM(H2:H3)",
        cents(hourlyNet(wage) + salaryNet),
        newHours,
        cents(hourlyNet(lowWage) + salaryNet),
        "Reconcile net cash wages to the two pay slips.",
      ),
      target(
        "B15",
        "=B6+ROUND(B6*Rates!B7,2)",
        cents(total + cents(total * contribution)),
        newHours,
        cents(revisedTotal + cents(revisedTotal * contribution)),
        "Add the rounded employer contribution to gross pay.",
      ),
      target(
        "B16",
        "=SUM(F2:G3)+ROUND(B6*Rates!B7,2)",
        liability(wage),
        newHours,
        liability(lowWage),
        "Combine employee deductions and unpaid employer contributions.",
      ),
    ],
    "Reconcile employer expense to net cash and liabilities. Identify one rate or hours check.",
    "In a two-person register, gross wages of $780 and $960 total $1,740. After $210 of employee deductions, net wages total $1,530. A $125 employer contribution makes expense $1,865 and liabilities $335.",
    individual
      ? "A register shows gross wages of $2,300, employee deductions of $280 and employer contributions of $170. How many dollars remain payable after paying net wages?"
      : "A register shows net wages of $2,100 and total employee deductions of $330. What are gross wages in dollars?",
    individual ? 450 : 2430,
    [
      { name: "Rates", rows: 7 },
      { name: "Register", rows: 10 },
    ],
  );
}

function assetSchedule(individual: boolean): WorkbookTask {
  const price = individual ? 17300 : 10500,
    setup = individual ? 700 : 1050,
    salvage = individual ? 2400 : 1050;
  const life = individual ? 4 : 5,
    lifetimeUnits = individual ? 60000 : 50000,
    output = individual ? 11500 : 8000;
  const incomeBefore = individual ? 9600 : 6800,
    cashPaid = individual ? 6000 : 5000;
  const cost = price + setup,
    base = cost - salvage,
    straight = base / life,
    accelerated = Math.min((cost * 2) / life, base);
  const second = Math.min(((cost - accelerated) * 2) / life, cost - accelerated - salvage);
  const baseChange = { B2: price + 1000 },
    newCost = cost + 1000;
  const newStraight = (newCost - salvage) / life,
    newAccelerated = Math.min((newCost * 2) / life, newCost - salvage);
  const newSecond = Math.min(
    ((newCost - newAccelerated) * 2) / life,
    newCost - newAccelerated - salvage,
  );
  return workbook(
    (individual
      ? "Build a schedule for a different machine. Compare the methods on the same asset. Use straight-line expense for the statements."
      : "Build the group schedule for the assigned office asset. Compare three methods on that asset. Use straight-line expense for the statements.") +
      " Each period is one full year. The supplier finances the unpaid equipment cost directly. There are no other cash flows or operating adjustments. Start the operating cash calculation with net income. Add back the depreciation from the schedule.",
    [
      ["Asset inputs", "Value"],
      ["Purchase price", price],
      ["Delivery and setup", setup],
      ["Salvage value", salvage],
      ["Life in years", life],
      ["Lifetime output", lifetimeUnits],
      ["Year 1 output", output],
      ["Depreciation schedule", "Dollars"],
      ["Recorded cost", null],
      ["Straight-line year 1 expense", null],
      ["Double-declining year 1 expense", null],
      ["Double-declining year 2 expense", null],
      ["Units-of-production year 1 expense", null],
      ["Accumulated straight-line depreciation after two full years", null],
      ["Year 1 statements", "Dollars"],
      ["Income before depreciation", incomeBefore],
      ["Net income after straight-line expense", null],
      ["Closing net equipment", null],
      ["Cash from operations", null],
      ["Cash paid for equipment", cashPaid],
      ["Net change in cash", null],
    ],
    [
      target(
        "B9",
        "=Asset!B2+Asset!B3",
        cost,
        baseChange,
        newCost,
        "Capitalize purchase and setup costs.",
      ),
      target(
        "B10",
        "=SLN(B2,Asset!B4,Asset!B5)",
        straight,
        baseChange,
        newStraight,
        "Calculate annual straight-line expense.",
      ),
      target(
        "B11",
        "=DDB(B2,Asset!B4,Asset!B5,1)",
        accelerated,
        baseChange,
        newAccelerated,
        "Calculate year one's double-declining expense.",
      ),
      target(
        "B12",
        "=DDB(B2,Asset!B4,Asset!B5,2)",
        second,
        baseChange,
        newSecond,
        "Reduce year two opening book value and respect salvage.",
      ),
      target(
        "B13",
        "=MIN(B2-Asset!B4,(B2-Asset!B4)*Asset!B7/Asset!B6)",
        (base * output) / lifetimeUnits,
        { B7: output + 1000 },
        (base * (output + 1000)) / lifetimeUnits,
        "Use actual output to allocate depreciation.",
      ),
      target(
        "B14",
        "=MIN(B2-Asset!B4,2*B3)",
        2 * straight,
        baseChange,
        2 * newStraight,
        "Accumulate two years of straight-line expense.",
      ),
      target(
        "B17",
        "=B2-Schedule!B3",
        incomeBefore - straight,
        baseChange,
        incomeBefore - newStraight,
        "Link first-year expense to net income.",
      ),
      target(
        "B18",
        "=Schedule!B2-Schedule!B3",
        cost - straight,
        baseChange,
        newCost - newStraight,
        "Link first-year book value to the balance sheet.",
      ),
      target(
        "B19",
        "=B3+Schedule!B3",
        incomeBefore,
        { B17: incomeBefore - straight + 300 },
        incomeBefore + 300,
        "Add depreciation back to net income for operating cash.",
        [{ inputs: { B10: straight + 100 }, expectedValue: incomeBefore }],
      ),
      target(
        "B21",
        "=B5-B6",
        incomeBefore - cashPaid,
        { B20: cashPaid + 200 },
        incomeBefore - cashPaid - 200,
        "Separate equipment cash paid from depreciation expense.",
      ),
    ],
    "Use the expense figures to compare methods. Explain why buying the asset and depreciating it affect cash differently.",
    "An asset costs $13,000 with $1,000 salvage over six years. Straight-line expense is $2,000. Income of $7,000 before depreciation becomes $5,000 after expense. With no other operating adjustments, operating cash is $7,000.",
    individual
      ? "An asset costs $28,000 and accumulates $3,600 of depreciation in each of its first two years. What is closing book value in dollars?"
      : "Net income is $5,300 after depreciation of $1,420. With no other operating adjustments, what is operating cash in dollars?",
    individual ? 20800 : 6720,
    [
      { name: "Asset", rows: 7 },
      { name: "Schedule", rows: 7 },
      { name: "Statements", rows: 8 },
    ],
  );
}

function inventoryAndJobs(individual: boolean): WorkbookTask {
  const opening = individual ? 24 : 40,
    oldRate = individual ? 16 : 10.5,
    purchased = individual ? 45 : 60,
    newRate = individual ? 19 : 12.6;
  const sold = individual ? 42 : 70,
    price = individual ? 32 : 21;
  const materials = individual ? 980 : 840,
    hours = individual ? 18 : 20,
    wage = individual ? 28 : 26.25,
    overhead = individual ? 11 : 8.4;
  const openingWork = individual ? 1840 : 1250,
    transfer = individual ? 1520 : 940,
    jobPrice = individual ? 2360 : 2100;
  const fixed = individual ? 1350 : 490;
  const fifo = (units: number) =>
    Math.min(units, opening) * oldRate + Math.max(0, units - opening) * newRate;
  const lifo = (units: number) =>
    Math.min(units, purchased) * newRate + Math.max(0, units - purchased) * oldRate;
  const available = opening * oldRate + purchased * newRate;
  const jobCost = materials + hours * (wage + overhead);
  const lowerVolume = opening - 3,
    newVolume = { B4: lowerVolume };
  return workbook(
    (individual
      ? "Prepare an independent stock and job report for a service shop. The sale comes after both stock layers are available. Use replacement cost as the variable unit cost in the price forecast."
      : "Build the group's stock and job-cost model from the assigned opening stock, purchase and labor ticket. The sale follows the purchase. Use replacement cost as the variable unit cost in the price forecast.") +
      " Report margin and markup as percentage numbers. Keep full precision in the formulas. The current job is unfinished. Only the earlier job transfers out.",
    [
      ["Stock layer", "Units", "Dollars per unit"],
      ["Opening stock", opening, oldRate],
      ["Purchase", purchased, newRate],
      ["Units sold", sold],
      ["Selling price per unit", price],
      ["First-in, first-out cost of goods sold", null],
      ["Last-in, first-out cost of goods sold", null],
      ["First-in, first-out ending inventory", null],
      ["Last-in, first-out ending inventory", null],
      ["Jobs", "Value"],
      ["Current job materials", materials],
      ["Current job labor hours", hours],
      ["Dollars per labor hour", wage],
      ["Overhead per labor hour", overhead],
      ["Opening work in progress", openingWork],
      ["Earlier job transferred out at cost", transfer],
      ["Costs added for current job", null],
      ["Closing work in progress", null],
      ["Quoted price of current job", jobPrice],
      ["Summary", "Value"],
      ["Stock gross profit under first-in, first-out", null],
      ["Stock gross profit under last-in, first-out", null],
      ["Quoted job margin in percent", null],
      ["Quoted job markup in percent", null],
      ["Contribution per replacement unit", null],
      ["Monthly fixed cost for stock sales", fixed],
      ["Whole units needed to break even", null],
    ],
    [
      target(
        "B6",
        "=MIN(B4,B2)*C2+MAX(0,B4-B2)*C3",
        fifo(sold),
        newVolume,
        fifo(lowerVolume),
        "Identify the layers charged under first-in, first-out.",
      ),
      target(
        "B7",
        "=MIN(B4,B3)*C3+MAX(0,B4-B3)*C2",
        lifo(sold),
        newVolume,
        lifo(lowerVolume),
        "Identify the layers charged under last-in, first-out.",
      ),
      target(
        "B8",
        "=B2*C2+B3*C3-B6",
        available - fifo(sold),
        newVolume,
        available - fifo(lowerVolume),
        "Reconcile remaining first-in, first-out inventory.",
      ),
      target(
        "B9",
        "=B2*C2+B3*C3-B7",
        available - lifo(sold),
        newVolume,
        available - lifo(lowerVolume),
        "Reconcile remaining last-in, first-out inventory.",
      ),
      target(
        "B17",
        "=B2+B3*B4+B3*B5",
        jobCost,
        { B12: hours + 2 },
        jobCost + 2 * (wage + overhead),
        "Add materials, direct labor and overhead per labor hour.",
      ),
      target(
        "B18",
        "=B6+B8-B7",
        openingWork + jobCost - transfer,
        { B16: transfer + 100 },
        openingWork + jobCost - transfer - 100,
        "Transfer the finished job at cost and keep the current job in work in progress.",
      ),
      target(
        "B21",
        "=Stock!B4*Stock!B5-Stock!B6",
        sold * price - fifo(sold),
        newVolume,
        lowerVolume * price - fifo(lowerVolume),
        "Link stock gross profit to the first-in, first-out cost.",
      ),
      target(
        "B22",
        "=Stock!B4*Stock!B5-Stock!B7",
        sold * price - lifo(sold),
        newVolume,
        lowerVolume * price - lifo(lowerVolume),
        "Link stock gross profit to the last-in, first-out cost.",
      ),
      target(
        "B23",
        "=100*(Jobs!B10-Jobs!B8)/Jobs!B10",
        (100 * (jobPrice - jobCost)) / jobPrice,
        { B19: jobPrice + 100 },
        (100 * (jobPrice + 100 - jobCost)) / (jobPrice + 100),
        "Use the quoted price as the margin denominator.",
      ),
      target(
        "B24",
        "=100*(Jobs!B10-Jobs!B8)/Jobs!B8",
        (100 * (jobPrice - jobCost)) / jobCost,
        { B19: jobPrice + 100 },
        (100 * (jobPrice + 100 - jobCost)) / jobCost,
        "Use job cost as the markup denominator.",
      ),
      target(
        "B25",
        "=Stock!B5-Stock!C3",
        price - newRate,
        { B5: price + 1 },
        price + 1 - newRate,
        "Subtract replacement cost from the stock selling price.",
      ),
      target(
        "B27",
        "=ROUNDUP(B7/B6,0)",
        Math.ceil(fixed / (price - newRate)),
        { B26: fixed + 100 },
        Math.ceil((fixed + 100) / (price - newRate)),
        "Calculate the stock volume needed to cover monthly fixed cost.",
      ),
    ],
    "Recommend a price or cost action. Cite one inventory figure and one job figure in your explanation.",
    "A stock sale brings in $720. Cost is $410 under first-in, first-out or $450 under last-in, first-out. Gross profit is $310 or $270. A separate job quoted at $800 with cost of $600 has a 25% margin.",
    individual
      ? "A new job costs $1,040. The shop quotes $1,600. What is gross margin as a percentage?"
      : "A stock item sells for $29. Replacing it costs $18. How many dollars does one sale contribute toward fixed costs?",
    individual ? 35 : 11,
    [
      { name: "Stock", rows: 9 },
      { name: "Jobs", rows: 10 },
      { name: "Summary", rows: 9 },
    ],
  );
}

export const units456: Record<number, WorkbookTask[]> = {
  4: [...payroll, payrollRegister(false), payrollRegister(true)],
  5: [...depreciation, assetSchedule(false), assetSchedule(true)],
  6: [...costing, inventoryAndJobs(false), inventoryAndJobs(true)],
};
