// Keep the original final lesson address for existing submissions and drafts.
export function capstoneSlug(week: number) {
  return week === 13 ? "capstone-investor-ready-plan" : "capstone-week-" + week;
}

// The lesson and the submission use the same journal question.
export const weeklyJournals = [
  "Write your 150-word journal before you submit. Describe a moment that required courage, adaptability or persistence. Explain which assumption you challenged. Name the evidence that could change your proposal.",
  "In your 150-word journal, describe a claim that changed after a source check. Explain how you handled the disagreement.",
  "In your 150-word journal, describe a failed estimate and the check that helped you correct it.",
  "In your 150-word journal, explain how you resolved a classification question. Include a source and the effect on your budget.",
  "In your 150-word journal, identify a financing assumption you questioned. Describe the evidence that changed or confirmed your choice.",
  "In your 150-word journal, explain why you rejected one attractive result. Use a customer observation or a cost limit to support your reasoning.",
  "In your 150-word journal, describe how you checked a pay decision for fairness and accuracy. Cite one row that supports your conclusion.",
  "In your 150-word journal, describe where you had to persist with a calculation. Explain which check confirmed the result.",
  "In your 150-word journal, describe a case where a reasonable formula gave an unreasonable result. Explain how you corrected it and how you will check the next asset.",
  "In your 150-word journal, describe how a peer's question changed your verification process. Cite the month and cell.",
  "In your 150-word journal, identify a result that surprised you. Explain how you checked it and what you will change in the plan.",
  "In your 150-word journal, explain how you adapted the pitch after the rehearsal. Identify the remaining question that worries you most.",
] as const;

export const finalPlanEvidence =
  "Cite at least three earlier unit models. Identify the cells you reused, what you changed and who did the work. Cite your sources and disclose any assistance.";

export function workbookInstructions(templateId: string, instructions: string) {
  if (!instructions?.trim()) return instructions;
  if (templateId === capstoneSlug(13) + "-project-evidence")
    return instructions + "\n\nEvidence (2 points). " + finalPlanEvidence;
  const question = weeklyJournals.find(
    (_, i) => templateId === capstoneSlug(i + 1) + "-project-evidence",
  );
  if (!question) return instructions;
  return [
    instructions,
    question,
    "For 1 point, describe the challenge, action, result and next step. Partial evidence earns 0.5 points. A missing journal earns 0 points.",
  ].join("\n\n");
}
