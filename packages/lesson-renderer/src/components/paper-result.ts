export const paperOutcomes = {
  independent: "Correct without help",
  assisted: "Correct with help",
  retry: "Method needs more work",
  withdrawn: "Result withdrawn",
} as const;

export type PaperResult = { outcome: keyof typeof paperOutcomes; reviewedAt: number };

export function paperColumns(paper?: PaperResult) {
  return paper ? ["paper.v1", new Date(paper.reviewedAt).toISOString(), paper.outcome] : [];
}

type Review = {
  classId: string;
  submissionId: string;
  outcome: PaperResult["outcome"];
  expectedAt: number | null;
};

export async function recordPaperResult(
  request: Request,
  save: (review: Review) => Promise<boolean>,
) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json"
  )
    return new Response(null, { status: 415 });
  const body: unknown = await request.json().catch(() => null);
  if (!validReview(body)) return new Response(null, { status: 400 });
  try {
    const ok = await save(body);
    return new Response(null, {
      status: ok ? 204 : 409,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return new Response(null, { status: 500 });
  }
}

function validReview(body: unknown): body is Review {
  if (!body || typeof body !== "object" || Object.keys(body).length !== 4) return false;
  const id = (value: unknown) => typeof value === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(value);
  return (
    "classId" in body &&
    id(body.classId) &&
    "submissionId" in body &&
    id(body.submissionId) &&
    "outcome" in body &&
    typeof body.outcome === "string" &&
    Object.keys(paperOutcomes).includes(body.outcome) &&
    "expectedAt" in body &&
    (body.expectedAt === null
      ? body.outcome !== "withdrawn"
      : typeof body.expectedAt === "number" &&
        Number.isSafeInteger(body.expectedAt) &&
        body.expectedAt > 0)
  );
}
