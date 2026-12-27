import { z } from "zod";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";
import { getGlossaryTermBySlug, getGlossaryTermsByModule, GLOSSARY } from "@/lib/study/glossary";

const attemptId = z.string().uuid();
const rating = z
  .object({
    attemptId,
    termSlug: z.string().refine((slug) => !!getGlossaryTermBySlug(slug)),
    rating: z.enum(["again", "hard", "good", "easy"]),
  })
  .strict();
const count = z.number().int().nonnegative();
const session = z
  .object({
    attemptId,
    activityType: z.enum(["flashcards", "matching", "speed_round", "srs_review"]),
    moduleNumber: count.optional(),
    results: z
      .object({
        itemsSeen: count,
        itemsCorrect: count,
        itemsIncorrect: count,
        durationSeconds: count.max(86400),
      })
      .strict(),
  })
  .strict()
  .refine(({ activityType, moduleNumber, results }) => {
    const terms = moduleNumber === undefined ? GLOSSARY : getGlossaryTermsByModule(moduleNumber);
    if (!terms.length) return false;
    const { itemsSeen, itemsCorrect, itemsIncorrect } = results;
    if (activityType === "matching")
      return itemsSeen === Math.min(terms.length, 6) && itemsCorrect === itemsSeen;
    if (itemsCorrect + itemsIncorrect !== itemsSeen || itemsSeen > terms.length) return false;
    if (activityType === "speed_round") return itemsSeen <= 20 && itemsIncorrect <= 3;
    return (
      itemsSeen > 0 &&
      (activityType === "flashcards" ? itemsSeen === terms.length : moduleNumber === undefined)
    );
  });
const input = z.union([rating, session]);
export async function GET(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  try {
    const due: { termSlug: string }[] = await fetchInternalQuery(internal.study.getDueTerms, {
      userId: claims.sub,
    });
    return Response.json(
      due.map((term) => term.termSlug),
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return Response.json({ error: "We could not load your reviews." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid study data." }, { status: 400 });
  const userId = claims.sub;
  try {
    if ("rating" in parsed.data) {
      await fetchInternalMutation(internal.study.processReview, { userId, ...parsed.data });
    } else {
      const { moduleNumber, ...record } = parsed.data;
      await fetchInternalMutation(internal.study.recordStudySession, {
        userId,
        ...record,
        curriculumScope:
          moduleNumber === undefined ? { type: "all_units" } : { type: "module", moduleNumber },
      });
    }
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Progress was not saved." }, { status: 500 });
  }
}
