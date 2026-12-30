import { previousStory, previousTicket } from "./previous-unit-one-text";
import type { PublishedActivity } from "./published-manifest";

// Recognize the exact earlier wording. Keep all answers, options and grading rules
// in the comparison so that a different key still requires a new lesson version.
export function beforeCorrection(activity: PublishedActivity): PublishedActivity | undefined {
  switch (activity.key) {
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
};
