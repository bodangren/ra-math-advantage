// Keep the original final lesson address for existing submissions and drafts.
export function capstoneSlug(week: number) {
  return week === 13 ? "capstone-investor-ready-plan" : "capstone-week-" + week;
}
