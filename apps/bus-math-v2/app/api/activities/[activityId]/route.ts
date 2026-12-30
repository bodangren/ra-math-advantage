import { studentGradingGuide } from "@/lib/activities/student-grading-guide";
import { NextRequest, NextResponse } from "next/server";
import { requireActiveRequestSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  getBm2AccountingEquationEventActivity,
  isBm2AccountingEquationEventStoredActivity,
  isBm2AccountingEquationEventPublished,
} from "@/lib/practice/accounting-equation-event-activities";
import { quizReview } from "@/lib/assessments/scoring";
import type { Id } from "@/convex/_generated/dataModel";

/**
 * Fetches a single activity by ID for the authenticated student, teacher, or admin.
 *
 * @param request - The incoming Next.js request with session cookie.
 * @param params - Route params containing the activityId string.
 * @returns A JSON response with the activity data, redacted for students.
 * @throws Returns 403 if the user lacks access, 404 if not found, 500 on errors.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ activityId: string }> },
) {
  let stage = "session";
  try {
    const claims = await requireActiveRequestSessionClaims(request);
    if (claims instanceof Response) {
      return claims;
    }

    const userId = claims.sub as Id<"profiles">;

    stage = "profile";
    const profile = await fetchInternalQuery(internal.api.getProfile, {
      userId: userId,
    });

    if (!profile?.role) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (profile.role !== "student" && profile.role !== "teacher" && profile.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { activityId } = await params;
    if (!activityId?.trim()) {
      return NextResponse.json({ error: "Invalid activity ID format" }, { status: 400 });
    }

    stage = "activity";
    const activity = await fetchInternalQuery(internal.activities.getActivityById, {
      activityId: activityId as Id<"activities">,
      ...(profile.role === "student" ? { userId } : {}),
    });

    if (!activity) {
      return NextResponse.json({ error: "Activity not found" }, { status: 404 });
    }

    stage = "response";
    if (activity.componentKey === "accounting-equation-event") {
      const event = getBm2AccountingEquationEventActivity(activity.stableActivityId ?? "");
      if (
        !event ||
        !isBm2AccountingEquationEventStoredActivity(event, activity) ||
        !isBm2AccountingEquationEventPublished()
      ) {
        return NextResponse.json({ error: "Activity not found" }, { status: 404 });
      }
      // Exact public props include the Worked explanation. Practice answers stay on the server.
      return NextResponse.json({ ...activity, gradingConfig: null });
    }

    const { savedQuiz, ...definition } = activity;
    if (profile.role !== "student") return NextResponse.json(definition);
    return NextResponse.json({
      ...buildStudentSafeActivity(definition),
      quizReview:
        savedQuiz &&
        quizReview(
          activity.props,
          activity.gradingConfig?.autoGrade ? activity.gradingConfig.passingScore : null,
          savedQuiz,
        ),
    });
  } catch {
    console.error("Activity load failed", stage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * Strips grading config and sensitive fields from an activity for student consumption.
 *
 * @param activity - The raw activity record to sanitize.
 * @returns A copy of the activity with gradingConfig nulled and props redacted.
 */
function buildStudentSafeActivity(activity: Record<string, unknown>) {
  const props = redactSensitiveFields(activity.props, String(activity.componentKey)) as Record<
    string,
    unknown
  >;
  const original = activity.props as Record<string, unknown>;
  if (
    activity.componentKey === "spreadsheet-evaluator" &&
    original.teacherReview === true &&
    Array.isArray(original.initialData) &&
    Array.isArray(original.rubric) &&
    original.rubric.every(
      (rule) => typeof rule?.id === "string" && Number.isFinite(rule.points) && rule.points > 0,
    )
  )
    props.gradingGuide = studentGradingGuide(original.rubric, original.initialData);
  if (
    activity.componentKey === "fill-in-the-blank" &&
    original.showWordList &&
    Array.isArray(original.sentences)
  ) {
    props.wordBank = [
      ...new Set(
        original.sentences
          .flatMap((sentence) => [sentence.answer, ...(sentence.alternativeAnswers ?? [])])
          .filter((word) => typeof word === "string"),
      ),
    ].sort();
  }
  return {
    ...activity,
    gradingConfig: null,
    props,
  };
}

/**
 * Recursively removes sensitive keys like correctAnswer from a nested value.
 *
 * @param value - The value to sanitize (object, array, or primitive).
 * @returns A deep copy with sensitive keys stripped.
 */
function redactSensitiveFields(value: unknown, componentKey: string): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveFields(item, componentKey));
  }

  if (value && typeof value === "object") {
    const redacted: Record<string, unknown> = {};
    for (const [key, nestedValue] of Object.entries(value as Record<string, unknown>)) {
      if (
        [
          "correctAnswer",
          "answer",
          "answerFormula",
          "alternativeAnswers",
          "expectedValue",
          "expectedFormula",
          "explanation",
        ].includes(key) ||
        ((componentKey === "spreadsheet-evaluator" || componentKey === "spreadsheet") &&
          (key === "inputChecks" || key === "rubric" || key === "gradingGuide")) ||
        (componentKey === "notebook-organizer" && key === "category")
      ) {
        continue;
      }
      redacted[key] = redactSensitiveFields(nestedValue, componentKey);
    }
    if (
      (componentKey === "comprehension-quiz" || componentKey === "tiered-assessment") &&
      redacted.type === "short-answer" &&
      "correctAnswer" in value &&
      typeof value.correctAnswer === "number"
    )
      redacted.type = "numeric-entry";
    return redacted;
  }

  return value;
}
