import { a1ToCoordinates } from "./cell-address";

// The marking notes can contain worked answers. Use only public prompts and assigned row labels.
const prompts: Record<string, string> = {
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
    if (id === "close" && rubric.some((rule) => rule.id === "classify"))
      description = "Explain how to close the temporary accounts at the end of the period.";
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
