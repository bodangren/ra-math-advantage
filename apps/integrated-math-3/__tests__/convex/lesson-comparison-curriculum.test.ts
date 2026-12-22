// @vitest-environment node
import { expect, it } from "vitest";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import type { QueryCtx } from "@/convex/_generated/server";
import { lessonComparison } from "@/convex/lib/lesson_review";
import {
  gradeLesson11Practice,
  LESSON11_COMPONENT,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { AUTHORED_LESSON_EXAMPLES } from "@/lib/activities/server-grading";

const labels: Record<string, string> = {
  plot: "Plotted points",
  inputs: "Table inputs",
  offsets: "Offsets from the axis",
  table: "Table outputs",
  "model-family": "Model family",
};

function answer(id: string, count: number, value: number) {
  if (id === "plot") return Array.from({ length: count }, (_, x) => ({ x, y: value }));
  if (id === "offsets") return ["1", String(value)];
  if (id === "inputs" || id === "table") return ["1", "2", "3", "4", String(value)];
  return id + " " + value;
}

function* corrections() {
  for (const [lesson, examples] of Object.entries(AUTHORED_LESSON_EXAMPLES)) {
    for (const { number, independent: practice } of examples) {
      const stableActivityId = `math.im3.lesson.${lesson}.example-${number}.independent`;
      const activity = {
        _id: "example" as Id<"activities">,
        stableActivityId,
        componentKey: LESSON11_COMPONENT,
        props: publicLesson11Practice(practice),
        srsEligible: false,
      } as Doc<"activities">;
      const rubric = gradeLesson11Practice(practice, {}, true);
      const count = practice.graph?.expectedPoints?.length ?? 5;
      // Compare stored marks independently of the grader. Change the order on the first attempt.
      function attempt(attemptOrdinal: number, missed?: string) {
        const parts = rubric.map(({ partId }) => ({
          partId,
          rawAnswer: answer(partId, count, missed === partId ? 7 : 8),
          isCorrect: partId !== missed,
          score: Number(partId !== missed),
          maxScore: 1,
        }));
        if (missed) parts.reverse();
        return {
          activityId: activity._id,
          userId: "student" as Id<"profiles">,
          attemptOrdinal,
          gradedAt: attemptOrdinal,
          score: parts.length - Number(!!missed),
          maxScore: parts.length,
          submissionData: {
            contractVersion: "practice.v1",
            activityId: activity._id,
            mode: "independent_practice",
            status: "graded",
            attemptNumber: attemptOrdinal,
            submittedAt: new Date(attemptOrdinal).toISOString(),
            answers: Object.fromEntries(parts.map((p) => [p.partId, p.rawAnswer])),
            parts,
          } satisfies Doc<"activity_submissions">["submissionData"],
        };
      }
      const current = attempt(2);
      for (const { partId } of rubric) {
        const label = practice.fields.find((f) => f.id === partId)?.label ?? labels[partId];
        yield {
          activity,
          stableActivityId,
          partId,
          label,
          count,
          first: attempt(1, partId),
          current,
        };
      }
    }
  }
}

it("keeps the first error and its follow-up for every corrected Independent field", async () => {
  const seen = new Set<string>();
  let interactive = 0;
  let written = 0;
  for (const {
    activity,
    stableActivityId,
    partId,
    label,
    count,
    first,
    current,
  } of corrections()) {
    const ctx = {
      db: { query: () => ({ withIndex: () => ({ take: async () => [first] }) }) },
    } as unknown as QueryCtx;
    const result = await lessonComparison(ctx, activity, current);
    const name = stableActivityId + "/" + partId;
    const response = (value: number) => {
      if (partId === "plot")
        return Array.from({ length: count }, (_, x) => `(${x}, ${value})`).join(", ");
      if (partId === "offsets") return "1, " + value;
      if (partId === "inputs" || partId === "table") return "1, 2, 3, 4, " + value;
      return partId + " " + value;
    };
    expect(result?.comparison, name).toEqual({
      attempt: 2,
      firstScore: first.score,
      currentScore: current.score,
      maxScore: current.maxScore,
      parts: [
        {
          partId,
          label,
          firstCorrect: false,
          currentCorrect: true,
          firstAnswer: response(7),
          currentAnswer: response(8),
        },
      ],
    });
    const review = result?.followUp;
    if (review?.review) interactive++;
    else {
      expect(review?.writtenReview?.partId, name).toBe(partId);
      expect(review?.writtenReview?.check?.prompt, name).toBeTruthy();
      expect(review?.writtenReview?.problem, name).toBeTruthy();
      written++;
    }
    expect(
      review?.parts.filter((p) => !p.isCorrect).map((p) => p.partId),
      name,
    ).toEqual([partId]);
    seen.add(stableActivityId);
  }
  expect({ exercises: seen.size, interactive, written }).toEqual({
    exercises: 289,
    interactive: 282,
    written: 1825,
  });
});
