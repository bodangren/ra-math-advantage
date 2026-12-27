import { z } from "zod";
import { reviewLesson16Quiz } from "@/convex/lib/lesson_1_6_quiz";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

const review = z.strictObject({
  activityId: z.string().trim().min(1),
  submissionId: z.string().trim().min(1),
  answers: z.record(z.string(), z.string()).optional(),
});

const headers = { "Cache-Control": "private, no-store" };

// The original receipt authorizes review. Practice answers never enter the submission writer.
export async function POST(request: Request) {
  const student = await requireStudentRequestClaims(request);
  if (student instanceof Response) return student;
  const body = review.safeParse(await request.json().catch(() => null));
  if (!body.success) return new Response(null, { status: 400, headers });
  const { activityId, submissionId, answers } = body.data;
  try {
    const saved = await fetchInternalQuery(internal.activities.getLesson16QuizReceipt, {
      userId: student.sub,
      activityId,
    });
    if (!saved || saved.submissionId !== submissionId)
      return new Response(null, { status: 404, headers });
    const feedback = reviewLesson16Quiz(answers ?? saved.answers);
    if (!feedback) return new Response(null, { status: 400, headers });
    return Response.json(feedback, { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
