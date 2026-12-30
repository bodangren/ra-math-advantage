import { previousStory, previousTicket } from "./previous-unit-one-text";
import type { PublishedActivity } from "./published-manifest";

// Recognize the exact earlier wording. Keep all answers, options and grading rules
// in the comparison so that a different key still requires a new lesson version.
export function beforeCorrection(activity: PublishedActivity): PublishedActivity | undefined {
  switch (activity.key) {
    case "unit-7-lesson-4-check":
      return oldQuestions(activity, {0:"A $3,200 investment falls to $3,170 and pays a $190 distribution. What is the annual return as a percentage?"});
    case "unit-1-lesson-2-activity-1":
      return {
        ...activity,
        displayName: "Sort TechStart Month 2 Accounts",
        description:
          "Drag each account into the correct category with the class model visible and hints turned on.",
        props: {
          ...activity.props,
          description:
            "Drag each account into the correct bucket with the class model visible. Use the classification test: own it (Asset), owe it (Liability), or owner's stake (Equity).",
        },
      };
    case "unit-1-lesson-2-activity-2":
      return {
        ...activity,
        displayName: "Classify TechStart Month 2 Accounts Without Hints",
        description:
          "Drag a fresh month-end account set into the correct category without opening the hint panel.",
        props: {
          ...activity.props,
          description:
            "Sort a fresh Month 2 account set into Asset, Liability, or Equity without turning on hints.",
        },
      };
    case "unit-1-lesson-2-activity-3":
      return oldQuestions(activity, {
        1: "A client paid TechStart $2,400 upfront for three months of consulting. TechStart hasn't started the work yet. This $2,400 is a:",
      });
    case "unit-1-lesson-4-activity-3":
      return oldQuestions(activity, {
        1: "Deferred Revenue (a client paid for future services) appears under:",
        3: "A 3-year bank loan appears under:",
      });
    case "unit-1-lesson-11-activity-1":
      return oldQuestions(activity, {
        5: "A Stop alert in Data Validation rejects invalid entries.",
      });
    case "unit-4-lesson-3-practice":
      return oldQuestions(activity, {
        0: "Using the same overtime policy, an employee works 42 hours at 24. What is gross pay?",
      });
  }
}
function oldQuestions(activity: PublishedActivity, prompts: Record<number, string>) {
  const questions = activity.props.questions as { text: string }[];
  return {
    ...activity,
    props: {
      ...activity.props,
      questions: questions.map((q, i) => (prompts[i] ? { ...q, text: prompts[i] } : q)),
    },
  };
}

// Only text or callout content can change. Keep the section and phase IDs.
// The key gives the lesson slug, published version, phase number and section index.
export const previousParagraphs: Record<string, string> = {
  "unit-1-lesson-1/3/5/0": previousTicket,
  "unit-1-lesson-2/2/1/0": previousStory,
  "unit-1-lesson-2/2/1/1":
    "Every account belongs in exactly one category: Asset, Liability, or Equity. Put it in the wrong bucket and your entire Balance Sheet breaks. Banks, investors, and even the IRS use these classifications to evaluate a business. Getting this right is one of the most practical accounting skills you'll ever develop.",
  "unit-1-lesson-2/2/3/1":
    "**Walk-Through: Two Accounts**\n\n**Deferred Revenue ($900):**\nDoes TechStart own it and get future value? → No (TechStart received cash but owes work)\nDoes TechStart owe something? → **Yes** — the service hasn't been delivered yet → **Liability**\n\n**Prepaid Insurance ($350):**\nDoes TechStart own it and get future value? → **Yes** — the coverage hasn't been used yet → **Asset**\n\nThese two are the exact accounts that broke Sarah's Balance Sheet. Now you know why.",
  "unit-1-lesson-4/4/2/0":
    "## The Three Sections of a Balance Sheet\n\nEvery Balance Sheet has the same three sections, always in this order:\n\n### Section 1: Assets (What TechStart Owns)\n\nAssets are split into two subsections based on how quickly they convert to cash:\n\n**Current Assets** — Convert to cash within one year (or one business cycle)\n- Cash ← most liquid; always listed first\n- Accounts Receivable ← expected to be collected within 30–90 days\n- Office Supplies ← will be used up this year\n- Prepaid Insurance ← the unused coverage will expire this year\n\n**Non-Current Assets** — Long-lived resources, not expected to convert to cash within a year\n- Office Equipment ← TechStart expects to use these laptops for 3–5 years\n\n*Rule of thumb: List Current Assets from most liquid to least liquid.*\n\n---\n\n### Section 2: Liabilities (What TechStart Owes)\n\nLike Assets, Liabilities split into Current and Non-Current:\n\n**Current Liabilities** — Due within one year\n- Accounts Payable ← typically due within 30 days\n- Accrued Wages ← due on next payday\n- Deferred Revenue ← service owed to client within the contract period\n\n**Non-Current Liabilities** — Due beyond one year\n- Bank Loan ← repaid over 3 years\n\n---\n\n### Section 3: Equity (Sarah's Stake)\n\nEquity doesn't split into \"current\" and \"non-current.\" It shows:\n- Owner's original contributions (Sarah's Capital)\n- Accumulated profits left in the business (Retained Earnings)\n- Current period profit (Net Income) — before closing to Retained Earnings",
  "unit-1-lesson-4/4/6/0":
    "## Design Matters as Much as Data\n\nYou could list all 11 accounts in a single column with no labels or subtotals. Technically, the data would be there. But nobody would trust it.\n\nA readable Balance Sheet has three qualities:\n\n**1. Clear section labels and hierarchy**\nInvestors skim before they read. Bold headers and indented accounts tell them where to look without making them search.\n\n**2. Subtotals at every level**\n\"Total Current Assets\" is not just a number — it's a signal. A high Current Assets total relative to Current Liabilities means the business can pay its bills. Subtotals let you make that comparison instantly.\n\n**3. The equation visible at a glance**\nPutting TOTAL ASSETS and TOTAL LIABILITIES + EQUITY on adjacent lines (with a double underline) makes the verification check obvious. If they match, the reader knows the data is complete.\n\n**Reflection prompt:** Look at the Balance Sheet you built today. In two sentences, describe one thing that makes it easy to read and one thing you'd improve if you were presenting it to an investor.",
  "unit-1-lesson-5/3/2/1":
    "## Check highlighted cells\n\nThe workbook highlights a required blank category in amber. A missing code can exclude a balance from a subtotal. Choose A for assets, L for liabilities or E for equity. Use the source records to check values and codes. A negative balance can be valid for Accumulated Depreciation.",
  "unit-2-lesson-1/3/4/0":
    "## Independent workbook\n\nComplete the assigned case. Select each sheet to check its results. Use the formula bar to review a link. Save a draft to resume later. Submit your formulas and explanation for teacher review.",
  "unit-2-lesson-2/3/1/0":
    "## Business decision\n\nA supplier invoice for 600 of supplies on credit records Supplies debit 600 and Accounts Payable credit 600. The invoice date identifies the event. The payment date identifies a different event. Payment of the invoice records Accounts Payable debit 600 and Cash credit 600. Do not record the supplies expense twice.\n\nIdentify the quantities, units and reporting period. Which decision depends on the result?",
  "unit-2-lesson-3/3/1/0":
    "## Business decision\n\nA customer pays 1,200 for services already delivered. Debit Cash 1,200 and credit Service Revenue 1,200. A payment before delivery is different: credit Deferred Revenue until the service is delivered. Each journal entry must have equal debit and credit totals.\n\nIdentify the quantities, units and reporting period. Which decision depends on the result?",
  "unit-2-lesson-3/3/4/0":
    "## Independent workbook\n\nComplete the assigned case. Select each sheet to check its results. Use the formula bar to review a link. Save a draft to resume later. Submit your formulas and explanation for teacher review.",
  "unit-2-lesson-4/3/4/0":
    "## Independent workbook\n\nComplete the assigned case. Select each sheet to check its results. Use the formula bar to review a link. Save a draft to resume later. Submit your formulas and explanation for teacher review.",
  "unit-2-lesson-6/3/4/0":
    "## Independent workbook\n\nComplete the assigned case. Select each sheet to check its results. Use the formula bar to review a link. Save a draft to resume later. Submit your formulas and explanation for teacher review.",
  "unit-2-lesson-8/4/1/0":
    "## Project brief\n\nPrepare the first model. Use the assigned Flow of Transactions dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-2-lesson-9/4/1/0":
    "## Project brief\n\nRevise the model after peer review. Use the assigned Flow of Transactions dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-2-lesson-10/4/1/0":
    "## Project brief\n\nDefend the recommendation. Use the assigned Flow of Transactions dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-3-lesson-2/3/1/0":
    "## Business decision\n\nSales of 10,000 less cost of goods sold of 6,000 gives gross profit of 4,000. Operating expenses of 2,500 leave net income of 1,500. A purchase of equipment is an asset acquisition. Do not deduct its entire cost as an operating expense in this example.\n\nIdentify the quantities, units and reporting period. Which decision depends on the result?",
  "unit-3-lesson-8/4/1/0":
    "## Project brief\n\nPrepare the first model. Use the assigned Statements in Balance dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-3-lesson-9/4/1/0":
    "## Project brief\n\nRevise the model after peer review. Use the assigned Statements in Balance dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-3-lesson-10/4/1/0":
    "## Project brief\n\nDefend the recommendation. Use the assigned Statements in Balance dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-4-lesson-8/4/1/0":
    "## Project brief\n\nPrepare the first model. Use the assigned Payroll in Motion dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-4-lesson-9/4/1/0":
    "## Project brief\n\nRevise the model after peer review. Use the assigned Payroll in Motion dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-4-lesson-10/4/1/0":
    "## Project brief\n\nDefend the recommendation. Use the assigned Payroll in Motion dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-5-lesson-2/3/1/0":
    "## Business decision\n\nEquipment costs 8,000. Delivery costs 300 and installation costs 700 are needed to prepare it for use. Recorded cost is 9,000. A separate annual maintenance service of 400 is not part of this acquisition cost in the example. Keep invoices for each amount.\n\nIdentify the quantities, units and reporting period. Which decision depends on the result?",
  "unit-5-lesson-8/4/1/0":
    "## Project brief\n\nPrepare the first model. Use the assigned Assets That Age dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-5-lesson-9/4/1/0":
    "## Project brief\n\nRevise the model after peer review. Use the assigned Assets That Age dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-5-lesson-10/4/1/0":
    "## Project brief\n\nDefend the recommendation. Use the assigned Assets That Age dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-6-lesson-8/4/1/0":
    "## Project brief\n\nPrepare the first model. Use the assigned Inventory and Project Costing Intelligence dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-6-lesson-8/4/3/0":
    "## Project evidence\n\nOpen the workbook below.\n\nIdentify each source amount. Build the formulas. Ask a peer to verify one result.\n\nEnter your explanation in the last row of **Summary**. Open **ReviewNotes** to record your project evidence. Check the assigned data and each formula. Submit your own workbook for teacher review.",
  "unit-6-lesson-9/4/1/0":
    "## Project brief\n\nRevise the model after peer review. Use the assigned Inventory and Project Costing Intelligence dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-6-lesson-9/4/3/0":
    "## Project evidence\n\n[Open your previous workbook and check for teacher feedback](/student/lesson/unit-6-lesson-8?phase=3) (new tab).\n\nCheck the formulas and notes from your last submission. If a draft exists for this stage, it opens first. Complete any missing work.\n\nSelect **Test a change**. Change one input. Check the result. Select **Restore workbook**. Revise your formula and record both results. Prepare a 60-second script for an investor-ready presentation.\n\nEnter your explanation in the last row of **Summary**. Open **ReviewNotes** to record your project evidence. Check the assigned data and each formula. Submit your own workbook for teacher review.",
  "unit-6-lesson-10/4/1/0":
    "## Project brief\n\nDefend the recommendation. Use the assigned Inventory and Project Costing Intelligence dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-6-lesson-10/4/3/0":
    "## Project evidence\n\n[Open your previous workbook and check for teacher feedback](/student/lesson/unit-6-lesson-9?phase=3) (new tab).\n\nCheck the formulas and notes from your last submission. If a draft exists for this stage, it opens first. Complete any missing work.\n\nGive the public presentation. Cite two model outputs. Be ready to answer at least one audience or teacher question.\n\nEnter your explanation in the last row of **Summary**. Open **ReviewNotes** to record your project evidence. Check the assigned data and each formula. Submit your own workbook for teacher review.",
  "unit-6-lesson-11/3/2/0":
    "## Apply your knowledge\n\nSubmit the required checks. Complete the separate case in the workbook. Your teacher reviews your formulas and explanations.",
  "unit-7-lesson-2/3/1/0":
    "## Business decision\n\nA project needs 20,000. The owner contributes 8,000 and borrows 12,000. Debt provides 60% of the funding. Loan principal must be repaid under the agreement. An equity contribution does not create a scheduled loan payment.\n\nIdentify the quantities, units and reporting period. Which decision depends on the result?",
  "unit-7-lesson-3/3/1/0":
    "## Business decision\n\nA 1,200 loan has a monthly interest rate of 1% and a first payment of 110. Interest is 1,200 × 1% = 12. Principal repayment is 110 - 12 = 98. Ending principal is 1,102. Use the periodic rate, not the annual rate, in each monthly row.\n\nIdentify the quantities, units and reporting period. Which decision depends on the result?",
  "unit-7-lesson-8/4/1/0":
    "## Project brief\n\nPrepare the first model. Use the assigned Financing the Future dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-7-lesson-9/4/1/0":
    "## Project brief\n\nRevise the model after peer review. Use the assigned Financing the Future dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-7-lesson-10/4/1/0":
    "## Project brief\n\nDefend the recommendation. Use the assigned Financing the Future dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-8-lesson-3/3/2/0":
    "Worked Example. A $9 contribution per unit means that 25 fewer sales reduce profit by $225. If customers pay immediately, cash also falls by $225.",
  "unit-8-lesson-5/3/2/0":
    "Worked Example. Opening cash of $840 plus income of $130 gives $970. A $40 loss instead gives $800. Both statements must show the same closing cash.",
  "unit-8-lesson-8/4/1/0":
    "## Project brief\n\nPrepare the first model. Use the assigned Integrated Model Sprint dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-8-lesson-9/4/1/0":
    "## Project brief\n\nRevise the model after peer review. Use the assigned Integrated Model Sprint dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "unit-8-lesson-10/4/1/0":
    "## Project brief\n\nDefend the recommendation. Use the assigned Integrated Model Sprint dataset in the app. Keep the same product structure as Lesson 7. Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.",
  "capstone-week-5/1/2/0":
    "## Follow one loan payment\n\nA loan opens the month at $2,000. At a 6% annual rate, the monthly rate is 0.5%. Interest is $10. A $180 payment reduces principal by $170. The closing loan balance is $1,830. Only $10 reduces profit. The full $180 reduces cash.\n\n1. Use the monthly rate and number of payments in PMT. Use a consistent sign for outgoing payments.\n2. Build all 12 months of the schedule. Use IPMT and PPMT to separate interest from principal. Carry each closing balance to the next month.\n3. Compare total principal paid with the original loan. Keep full precision until you display the values.\n4. Link interest expense to the income statement. Link outstanding principal to the balance sheet.\n\n**20-minute scenario practice.** Use **Test a change** to raise the interest rate. Trace the first payment and closing balance. Restore the original inputs. Compare both payments with cash available in a slow month.",
  "capstone-week-7/1/2/0":
    "## Reconcile two wage bands\n\n1. Match each role to its band. Use XLOOKUP to retrieve the rate. Give the function the band code, the band column and the rate column in that order. Check that each band has one match.\n2. Calculate gross pay from hours and rate. All assigned hours use the regular rate. Use the assigned deduction table and rounding rule.\n3. Subtract the deduction from gross pay. Check each row by adding net pay and deductions.\n4. Total weekly amounts by role and across the business. For this forecast, repeat the same week four times. Compare the monthly total with the sum of the four weekly totals.\n\nIn this example, four equal weeks give $1,600 gross pay, $128 withheld and $1,472 net pay. A real calendar month can have a different number of pay dates. Identify the period whenever you use a total.",
  "capstone-week-10/1/2/0":
    "## Close one month before you extend the model\n\n1. Build the income statement from sales and cost of sales. Subtract operating expenses, depreciation, interest and the assigned tax. Check that each expense enters once.\n2. Start the cash flow statement with net income. Add back depreciation. Apply the assigned changes in operating balances. Show investment and financing separately.\n3. Link ending cash to the balance sheet. Update equipment, loan principal and equity. Carry closing balances into the next month.\n4. For each of the 12 months, calculate assets less liabilities and equity. Check cash against the cash flow statement. Both differences must be zero.\n5. Check for missing inputs. A missing amount can make two linked values agree for the wrong reason. Trace the first difference to a source cell. Never type a balancing amount.\n\nUse a fixed reference such as Inputs!$B$1 for a price that stays the same. Use a relative reference such as B2 for a monthly amount. Check the first month. Select a formula. Select **Fill empty cells below** to extend it. For opening cash and equity, enter the second month before you extend the column. Link each amount to the first month’s closing balance. Check the last month.\n\nAdd monthly flows for the annual totals. Use the final closing balance for year-end cash. Adding monthly cash balances would count the same money repeatedly.",
};

// Units 2 to 8 used the same prompts in these published phases.
for (let unit = 2; unit <= 8; unit++) {
  for (let lesson = 1; lesson <= 7; lesson++) {
    previousParagraphs[`unit-${unit}-lesson-${lesson}/3/3/0`] =
      "## Guided practice\n\nIdentify the known values. Select the rule in the example. Calculate your answer and check the units.";
    previousParagraphs[`unit-${unit}-lesson-${lesson}/3/5/0`] =
      "## Individual check\n\nUse the new figures below. Enter the result as a number. You need at least 80% on the automatic check.";
    previousParagraphs[`unit-${unit}-lesson-${lesson}/3/6/0`] =
      "## Check the decision\n\nChoose one assumption. If it changes, which amount changes first? Explain how you verified the result.";
  }
}
for (let unit = 1; unit <= 8; unit++) {
  const version = unit === 1 ? 3 : 4;
  for (let lesson = 8; lesson <= 10; lesson++) {
    previousParagraphs[`unit-${unit}-lesson-${lesson}/${version}/4/0`] =
      "## Review the evidence\n\nWhat did you check yourself? Which result would change your recommendation?";
  }
}
