/** A missing header selects the original question. Only Independent practice has a second form. */
export function parsePracticeForm(request: Request, mode: unknown): { alternate?: true } | null {
  const form = request.headers.get("X-Practice-Form");
  if (form === null) return {};
  return form === "B" && mode === "independent_practice" ? { alternate: true } : null;
}
