import { finalPlanEvidence } from "../curriculum/capstone-calendar";
import { a1ToCoordinates } from "./cell-address";

export function requiresObservation(rubric: ReadonlyArray<{ id: string }>) {
  return rubric.some((rule) => rule.id === "live-delivery");
}

// The marking notes can contain worked answers. Use only public prompts and assigned row labels.
const prompts: Record<string, string> = {
  proposal: "Describe the need, your solution and the evidence.",
  "roles-plan": "Assign roles and dates. Explain your choices.",
  timeline: "Link each task to the weekly timeline.",
  "task-counts": "Count tasks by status.",
  "market-statistics": "Calculate the mean, median and sample standard deviation.",
  "market-chart": "Identify unusual prices. Link the chart to the data.",
  "research-memo": "Explain the market evidence. Cite three sources.",
  contribution: "Calculate the contribution and the break-even point.",
  "target-price": "Solve for the target price. Check the result.",
  "revenue-choice": "Justify your revenue assumptions.",
  "expense-log": "Classify and check the costs.",
  "expense-budget": "Total the costs by month and type.",
  "expense-risk": "Justify the budget. Identify the risks.",
  ownership: "Calculate the number of shares and ownership after the investment.",
  amortization: "Calculate monthly payments and balances.",
  "finance-links": "Reconcile the principal. Link the financial statements.",
  "finance-choice": "Compare borrowing with selling shares.",
  "price-grid": "Compare profit across prices and volumes.",
  "cvp-chart": "Link revenue, cost and break-even results.",
  "pricing-choice": "Defend your price with evidence.",
  "peer-check": "Check a peer formula. Explain a correction or a second check.",
  reflection: "Write 150 words on courage, adaptability or persistence. Use your own evidence.",
  wages: "Look up each wage band. Calculate weekly pay.",
  payroll: "Reconcile the four-week totals by worker and role.",
  lots: "Apply both stock issue methods to the three purchases.",
  turnover: "Calculate turnover and days on hand. Test the switch.",
  schedules: "Compare annual depreciation and ending values.",
  "asset-links": "Link both statements to the selected method.",
  "income-model": "Build a 12-month income statement.",
  "cash-model": "Link the cash flows. Carry each balance forward.",
  "balance-model": "Reconcile assets, liabilities and equity each month.",
  scenarios: "Link three operating plans to profit.",
  drivers: "Rank five profit changes on one chart scale.",
  slides: "Write ten short slides for investors.",
  backup: "Link two backup charts to the model.",
  "venture-note": "Explain your decisions with evidence from the model and your own venture.",
  "live-narrative": "Connect the customer need and solution to your request.",
  "live-visuals": "Show how your charts support the investment case.",
  "live-delivery": "Time your pitch. Answer a question. Complete your final reflection.",
  "live-tour": "Explain the result of a change in the live model.",
  "live-technical": "Show how the formulas and checks respond.",
  "live-critique": "Identify the cause of a peer error. Recommend a correction.",
  effects: "Update the balances after each event and check the difference.",
  accounts: "Identify the accounts and check each entry against its source.",
  classify: "Assign each item to the correct category.",
  sections: "Calculate the totals for each section.",
  totals: "Calculate the totals and check the difference.",
  interpret: "Explain how the change affects the balances.",
  reason: "Explain your reasoning with evidence from the records.",
  clean: "Check the records and account codes.",
  reconcile: "Reconcile the category totals.",
  rule: "Test the sign with a formula and explain the exception.",
  chart: "Link the chart to the totals and explain the effect of the change.",
  "project-stage": "Document your work and the evidence for this project stage.",
  transfer: "Apply the new events and explain how you checked the ledger.",
  entries: "Link each entry to the source amount.",
  balance: "Check the balances and reconcile the totals.",
  identify: "Match the document, date and party to each event.",
  amount: "Use the source amounts to calculate the amount due.",
  liability: "Explain how each event affects the liability.",
  trace: "Trace both postings to their documents.",
  post: "Post each amount to the correct account and side.",
  close: "Show how the closing balances follow from the entries.",
  columns: "Place each balance in the correct trial balance column.",
  omission: "Explain how the omission affects the totals.",
  diagnose: "Find the error and use the source document to correct it.",
  verify: "Recalculate the affected balances and check the result.",
  profit: "Calculate income and show how it affects the accounts.",
  loan: "Explain how the loan affects the accounts and profit.",
  journal: "Record both sides of each event and check the journal.",
  ledger: "Post the journal entries and calculate closing balances.",
  statement: "Use the account balances to prepare the income statement.",
  flow: "Link the period result to the closing balance.",
  timing: "Explain how the reporting dates relate to each other.",
  equity: "Calculate closing equity from the changes during the period.",
  startingPoint: "Calculate the starting amount for the cash flow statement.",
  adjustments: "Apply each cash flow adjustment with the correct sign.",
  compare: "Compare the balances on both statements.",
  locate: "Identify the difference and cite both records.",
  repair: "Correct the formula that links the statements.",
  explain: "Support your explanation with values from the workbook.",
  amounts: "Calculate the results and the difference between them.",
  evidence: "Cite relevant evidence and explain what it shows.",
  cash: "Classify cash flows and reconcile closing cash.",
  explanation: "Answer the written question and support your reasoning.",
  schedule0: "Calculate each opening balance.",
  schedule1: "Calculate interest for each payment period.",
  schedule2: "Calculate the principal in each payment.",
  schedule3: "Calculate and check each closing balance.",
  revision: "Describe your revision and its effect on the results.",
  earnings: "Link the operating inputs to earnings for both cases.",
  dashboard: "Link the dashboard to the model and check the results.",
  choice: "Defend your sales target with results from both cases.",
  pitch: "Plan the demonstration and explain how a change affects the model.",
  funding: "Compare the effects of the funding choices.",
  plan: "Support your investment thesis and operating plan with evidence.",
  tour: "Plan your timed demonstration and prepare for a question.",
};

export function studentGradingGuide(
  rubric: { id: string; points: number; cells?: string[] }[],
  data: { value: string | number; readOnly?: boolean }[][],
) {
  return rubric.map(({ id, points, cells }, index) => {
    let description = Object.hasOwn(prompts, id) ? prompts[id] : undefined;
    // These rubrics reuse the same identifier for different tasks.
    if (id === "evidence" && rubric.some((rule) => rule.id === "tour"))
      description = finalPlanEvidence;
    if (id === "explain" && rubric.some((rule) => rule.id === "cash"))
      description = "Cite cells from two sheets to explain a difference between profit and cash.";
    if (id === "close" && rubric.some((rule) => rule.id === "classify"))
      description = "Explain how to close the temporary accounts at the end of the period.";
    if (id === "venture-note" && rubric.some((rule) => rule.id === "slides"))
      description = "Record your rehearsal time. Explain how a gallery comment changed a slide.";
    if (id === "project-stage") {
      const last = cells?.at(-1);
      if (last && /^[A-Z]\d+$/.test(last)) {
        const stage = data[a1ToCoordinates(last).row]?.[0];
        if (stage?.readOnly) {
          if (stage.value === "Your contribution")
            description = "State your role. Cite one input, its formula and your check.";
          if (stage.value === "Peer review")
            description = "Cite a peer comment. Show how your revision changed the result.";
          if (stage.value === "Defense")
            description =
              "Support your recommendation with two results. Record a question and your answer.";
        }
      }
    }
    if (/^[A-Z]\d+$/.test(id)) {
      const { row, col } = a1ToCoordinates(id);
      const label = data[row]?.[0];
      if (
        label?.readOnly &&
        typeof label.value === "string" &&
        label.value.trim() &&
        !label.value.startsWith("=")
      ) {
        const heading =
          col > 1 &&
          data
            .slice(0, row)
            .reverse()
            .map((line) => line[col])
            .find(
              (item) =>
                item?.readOnly &&
                typeof item.value === "string" &&
                item.value.trim() &&
                !item.value.startsWith("="),
            );
        description = heading ? label.value + " · " + heading.value : label.value;
      }
    }
    return { description: description ?? "Criterion " + (index + 1), points };
  });
}
