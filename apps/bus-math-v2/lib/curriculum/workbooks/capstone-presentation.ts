import type { WorkbookTask } from "./task";

export const presentationRecord: Omit<WorkbookTask, "workedExample" | "check"> = {
  instructions:
    "Add the three rehearsal times with a formula. Record your actual presentation separately. Refer to your Week 12 slides and the submitted plan. Write your final reflection in B11. Your teacher will score the live pitch, model tour and peer critique.",
  rows: [
    ["Opening rehearsal (min)", 3],
    ["Market and model rehearsal (min)", 4],
    ["Investment request rehearsal (min)", 3],
    ["Total rehearsal time (min)", null],
    ["Problem, solution and request", null],
    ["Slide numbers and chart evidence", null],
    ["Actual time, question and answer", null],
    ["Live model change and result", null],
    ["Formula and technical checks", null],
    ["Peer critique, cause and correction", null],
    ["Final reflection (500 words)", null],
  ],
  targetCells: [
    {
      cell: "B4",
      expectedFormula: "=SUM(B1:B3)",
      expectedValue: 10,
      inputChecks: [{ inputs: { B2: 5 }, expectedValue: 11 }],
    },
  ],
  rubric: [
    {
      id: "live-narrative",
      description:
        "Observe the pitch. Check the customer need, solution, market case and investment request against the plan.",
      cells: ["B5"],
      points: 4,
    },
    {
      id: "live-visuals",
      description:
        "Check that the charts support the claim. Check labels, units and agreement with the model.",
      cells: ["B6"],
      points: 3,
    },
    {
      id: "live-delivery",
      description:
        "Observe delivery. Check the 9 to 11 minute target, clarity and response to a question. Use the actual time. Check the final reflection against the presentation.",
      cells: ["B4", "B7", "B11"],
      points: 3,
    },
    {
      id: "live-tour",
      description:
        "Observe the 3-minute tour. Check the prediction and the explanation of the result.",
      cells: ["B8"],
      points: 2,
    },
    {
      id: "live-technical",
      description: "Verify that the input change updates the statements and the checks still pass.",
      cells: ["B9"],
      points: 1,
    },
    {
      id: "live-critique",
      description: "Check the cause of the peer error and the proposed correction.",
      cells: ["B10"],
      points: 2,
    },
  ],
};
