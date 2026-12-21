import { NextResponse } from "next/server";
import { requireTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
import { writtenPrompt } from "@/lib/lesson-source";
import { z } from "zod";
const exposureId = z.string().regex(/^\S+$/);
const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("setEnrollmentStatus"),
    enrollmentId: z.string().min(1),
    status: z.enum(["active", "withdrawn"]),
  }),
  z.object({
    action: z.literal("recordCompetency"),
    studentId: z.string().min(1),
    standardId: z.string().min(1),
    masteryLevel: z.number().int().min(0).max(4),
  }),
  z.object({ action: z.literal("createClass"), name: z.string().trim().min(1).max(100) }),
  z.object({
    action: z.literal("enrollStudent"),
    classId: z.string().min(1),
    username: z.string().trim().min(1).max(255),
  }),
  z.object({
    action: z.literal("assignLesson"),
    classId: z.string().min(1),
    lessonId: z.string().min(1),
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
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const requestData = parsed.data;
  try {
    if (
      requestData.action === "recordTopic11Exposure" ||
      requestData.action === "recordPracticeExposure"
    ) {
      const result = await fetchInternalMutation(
        requestData.action === "recordTopic11Exposure"
          ? internal.learningEvidence.submitTopic11TeacherSubmission
          : internal.learningEvidence.submitDashboardTeacherSubmission,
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
      await fetchInternalMutation(internal.course[action], {
        ...grade,
        teacherId: claims.sub,
        writtenReview: { topic, prompt },
      });
      return NextResponse.json({ ok: true });
    }
    const { action, ...args } = requestData;
    await fetchInternalMutation(internal.course[action], { ...args, teacherId: claims.sub });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not complete this action. Check the selected class, student, and lesson." },
      { status: 400 },
    );
  }
}
