import { NextResponse } from "next/server";
import { requireTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";
import { writtenPrompt } from "@/lib/precalc/lesson-source";
import { z } from "zod";
const exposureId = z.string().regex(/^\S+$/);
const schema = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("recordCompetency"),
    studentId: exposureId,
    classId: exposureId.optional(),
    standardId: exposureId,
    rating: z.number().int().min(0).max(4),
  }),
  z
    .object({
      action: z.literal("gradeResponse"),
      responseId: z.string().min(1),
      score: z.number().min(0),
      maxScore: z.number().positive(),
      feedback: z.string().max(5000),
      writtenReview: z
        .string()
        .regex(/^[1-4]\.\d{1,2}$/)
        .optional(),
      rationalReview: z.enum(["restrictions", "cancellation", "zeros"]).optional(),
    })
    .refine(
      (grade) =>
        (!grade.rationalReview && !grade.writtenReview) ||
        (grade.score < grade.maxScore && !(grade.rationalReview && grade.writtenReview)),
    ),
  z.strictObject({
    action: z.enum(["recordTopic11Exposure", "recordPracticeExposure"]),
    classId: exposureId,
    studentId: exposureId,
    submissionId: exposureId,
  }),
]);
const teacherResultSchema = z
  .strictObject({
    persisted: z.boolean(),
    masteryApplied: z.literal(false),
    kstApplied: z.literal(false),
    delivery: z.enum(["new", "replay"]),
    decision: z.strictObject({
      idempotency: z.enum(["new", "replay"]),
      exposureState: z.literal("introduced"),
      eligible: z.literal(false),
      reason: z.literal("teacher_led"),
      masteryBearing: z.literal(false),
    }),
  })
  .refine(
    (result) =>
      result.decision.idempotency === result.delivery &&
      result.persisted === (result.delivery === "new"),
  );
export async function POST(request: Request) {
  const claims = await requireTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  const access: { courseKey: string; status: string }[] = await fetchInternalQuery(
    internal.auth.listCourseAccess,
    { profileId: claims.sub },
  );
  if (!access.some((course) => course.courseKey === "precalc" && course.status === "active"))
    return NextResponse.json(
      { error: "AP Precalculus teacher access is required." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const requestData = parsed.data;
  try {
    if (requestData.action === "recordCompetency") {
      if (request.headers.get("origin") !== new URL(request.url).origin)
        return NextResponse.json(
          { error: "Open the student report and try again." },
          { status: 403 },
        );
      const { action, ...rating } = requestData;
      const updatedAt = await fetchInternalMutation(internal.teacher[action], {
        ...rating,
        userId: claims.sub,
      });
      return NextResponse.json({ updatedAt });
    }
    if (
      requestData.action === "recordTopic11Exposure" ||
      requestData.action === "recordPracticeExposure"
    ) {
      const result = await fetchInternalMutation(
        requestData.action === "recordTopic11Exposure"
          ? internal.precalc.learningEvidence.submitTopic11TeacherSubmission
          : internal.precalc.learningEvidence.submitDashboardTeacherSubmission,
        {
          teacherId: claims.sub,
          learnerId: requestData.studentId,
          classId: requestData.classId,
          submissionId: requestData.submissionId,
        },
      );
      const safeResult = teacherResultSchema.safeParse(result);
      if (!safeResult.success) throw new Error("Invalid classroom confirmation");
      return NextResponse.json({ delivery: safeResult.data.delivery });
    }
    if (requestData.action === "gradeResponse" && requestData.writtenReview) {
      const { action, writtenReview: topic, ...grade } = requestData;
      const prompt = writtenPrompt(topic);
      if (!prompt) return NextResponse.json({ error: "Invalid review" }, { status: 400 });
      await fetchInternalMutation(internal.precalc.course[action], {
        ...grade,
        teacherId: claims.sub,
        writtenReview: { topic, prompt },
      });
      return NextResponse.json({ ok: true });
    }
    const { action, ...args } = requestData;
    await fetchInternalMutation(internal.precalc.course[action], {
      ...args,
      teacherId: claims.sub,
    });
    return NextResponse.json({ ok: true });
  } catch {
    if (requestData.action === "recordCompetency")
      return NextResponse.json(
        { error: "Could not save the rating. Check the class, student and standard." },
        { status: 400 },
      );
    const error =
      requestData.action === "recordTopic11Exposure" ||
      requestData.action === "recordPracticeExposure"
        ? "Could not complete this action. Check the selected class, student, and lesson."
        : "Could not save the review. Check the result and the feedback.";
    return NextResponse.json({ error }, { status: 400 });
  }
}
