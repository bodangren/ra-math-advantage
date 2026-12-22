import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { expect, it } from "vitest";
import { gradeLesson11Practice, LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";
import {
  AUTHORED_LESSON_EXAMPLES,
  gradeServerOwnedSubmission,
} from "@/lib/activities/server-grading";

it.each([
  ["9.3", 4, "guided", "h(t)=2.25-0.75cos(πt/3)", "t=2.25-0.75cos(πt/3)"],
  ["9.3", 4, "independent", "d=22-12cos(pi*t/2)", "d(t)=2 2-12cos(pi*t/2)"],
  ["9.3", 4, "independent", "h(t)=22-12cos(pi*t/2)", "t(t)=22-12cos(pi*t/2)"],
  ["9.3", 4, "independent", "s(t)=22-12cos(pi*t/2)", "s(x)=22-12cos(pi*t/2)"],
  ["9.3", 4, "independent", "g(t)=22-12cos(pi*t/2)", "g(t)=22-11cos(pi*t/2)"],
  ["9.4", 6, "guided", "y=1.5*cos(2*pi*x/5)", "θ=1.5*cos(2*pi*θ/5)"],
  ["9.4", 6, "independent", "f(x)=-32.5*cos(8*pi*x)", "x=-32.5*cos(8*pi*x)"],
  ["9.4", 6, "independent", "-32.5 * cos(8 * pi * x)", "-3 2.5*cos(8*pi*x)"],
  ["9.6", 4, "guided", "h(t)=3cos(πt/30)+79", "h(x)=3cos(πt/30)+79"],
  ["9.6", 4, "independent", "f(t)=1.5cos(2πt/12.4)+16.5", "x=d(t)=1.5cos(2πt/12.4)+16.5"],
  ["9.6", 4, "independent", "h(t)=1.5cos(2πt/12.4)+16.5", "h(t)=1.5cos(2πt/12. 4)+16.5"],
  ["9.6", 5, "guided", "f(θ)=cos(2θ)-3", "y=y=cos(2θ)-3"],
  ["9.6", 5, "independent", "3sin(θ)-2", "x=3sin(θ)-2"],
  ["9.6", 5, "independent", "y = 3sin(x)-2", "y=3sin((θ+x)/2)-2"],
] as const)(
  "respects the model label in %s example %i %s for %s",
  (lesson, n, mode, valid, invalid) => {
    const practice = AUTHORED_LESSON_EXAMPLES[lesson].find((e) => e.number === n)![mode];
    const fieldId = practice.trigonometricModel?.fieldId ?? practice.graph?.trigModelFieldId;
    if (!fieldId) throw new Error("Missing model");
    const key = practice.fields.find(({ id }) => id === fieldId)!.answer;
    const id = "math.im3.lesson." + lesson + ".example-" + n + "." + mode;
    for (const response of [valid, ...[key].flat(), invalid]) {
      const answers = {
        [fieldId]: response,
        ...Object.fromEntries(
          practice.fields
            .filter((field) => field.reviewText)
            .map((field) => [field.id, "The height starts at its maximum."]),
        ),
      };
      const preview = gradeLesson11Practice(practice, answers);
      const server = gradeServerOwnedSubmission(
        { id, stableActivityId: id, componentKey: LESSON11_COMPONENT, props: {} },
        buildPracticeSubmissionEnvelope({
          activityId: id,
          mode: mode === "guided" ? "guided_practice" : "independent_practice",
          answers,
        }),
      );
      for (const parts of [preview, server.submissionData.parts]) {
        expect
          .soft(parts.find((p) => p.partId === fieldId)?.isCorrect, String(response))
          .toBe(response !== invalid);
      }
    }
  },
);
