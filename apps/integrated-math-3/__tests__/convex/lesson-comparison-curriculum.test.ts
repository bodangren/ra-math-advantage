// @vitest-environment node
import { expect, it } from "vitest";
import credit from "@/curriculum/skill-graph/im3-independent-practice-credit.json";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import type { QueryCtx } from "@/convex/_generated/server";
import {
  answered,
  extraPractice,
  lessonComparison,
  lessonReview,
  sharedLessonSteps,
  validIndependentScore,
} from "@/convex/lib/lesson_review";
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

function* corrections(mode: "independent" | "guided" = "independent") {
  for (const [lesson, examples] of Object.entries(AUTHORED_LESSON_EXAMPLES)) {
    for (const { number, [mode]: practice } of examples) {
      const stableActivityId = `math.im3.lesson.${lesson}.example-${number}.${mode}`;
      const activity = {
        _id: "example" as Id<"activities">,
        stableActivityId,
        componentKey: LESSON11_COMPONENT,
        props: publicLesson11Practice(practice),
        srsEligible: false,
      } as Doc<"activities">;
      const rubric = gradeLesson11Practice(practice, {}, mode === "independent");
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
            mode: `${mode}_practice` as const,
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
          perfect: attempt(1),
        };
      }
    }
  }
}

it("shows each corrected Guided field only to the teacher without independent credit", async () => {
  const seen = new Set<string>();
  let fields = 0;
  for (const { activity, stableActivityId, partId, label, first, current } of corrections(
    "guided",
  )) {
    const ctx = {
      db: { query: () => ({ withIndex: () => ({ take: async () => [first] }) }) },
    } as unknown as QueryCtx;
    const name = stableActivityId + "/" + partId;
    const result = await lessonComparison(ctx, activity, current, "teacher");
    expect(result?.comparison.parts, name).toEqual([
      expect.objectContaining({ partId, label, firstCorrect: false, currentCorrect: true }),
    ]);
    expect(result?.followUp).toBeUndefined();
    expect(result).not.toHaveProperty("share");
    expect(await lessonComparison(ctx, activity, current)).toBeUndefined();
    expect(validIndependentScore(current)).toBe(false);
    seen.add(stableActivityId);
    fields++;
  }
  expect({ exercises: seen.size, fields }).toEqual({ exercises: 289, fields: 2066 });
});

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

it.each(["4", "0"])("restores an unmarked intercept plot with a count of %s", async (count) => {
  const practice = AUTHORED_LESSON_EXAMPLES["2.1"][4].independent;
  const stable = "math.im3.lesson.2.1.example-5.independent";
  const { activity, first, current } = [...corrections()].find(
    (item) => item.stableActivityId === stable && item.partId === "plot",
  )!;
  function grade(row: typeof first, answers: Record<string, unknown>) {
    const parts = gradeLesson11Practice(practice, answers, true);
    return {
      ...row,
      _id: "saved" as Id<"activity_submissions">,
      score: parts.filter((part) => part.isCorrect).length,
      submissionData: { ...row.submissionData, answers, parts },
    };
  }
  const original = grade(first, { count, plot: [] });
  const correction = grade(current, { count: "4", plot: practice.graph!.expectedPoints! });
  const ctx = {
    db: { query: () => ({ withIndex: () => ({ take: async () => [original] }) }) },
  } as unknown as QueryCtx;
  const missed = count === "4" ? "plot" : "count";
  for (const viewer of ["student", "teacher"] as const) {
    const review = lessonReview(stable, original.submissionData, original.score, 2, viewer);
    expect(review?.writtenReview?.partId).toBe(missed);
    expect(review?.writtenReview?.check?.prompt).toBeTruthy();
  }
  const result = await lessonComparison(ctx, activity, correction);
  expect(result?.comparison.firstScore).toBe(count === "4" ? 1 : 0);
  expect(result?.comparison.currentScore).toBe(2);
  expect(result?.comparison.parts).toContainEqual(
    expect.objectContaining({
      partId: "plot",
      firstAnswer: "No points marked",
      currentCorrect: true,
    }),
  );
  expect(result?.followUp?.writtenReview?.partId).toBe(missed);
  expect(result).toMatchObject({ share: { submissionId: original._id, attempt: 1 } });
  const { prompt, answer } = result!.followUp!.writtenReview!.check!;
  const shared = { step: missed, prompt, first: [answer] };
  const saved = {
    ...original,
    sharedSteps: [shared],
    _creationTime: 1,
    createdAt: 1,
    submittedAt: 1,
    updatedAt: 1,
  };
  expect(sharedLessonSteps(activity, saved)).toMatchObject([{ ...shared, firstCorrect: true }]);
  expect(validIndependentScore(original)).toBe(false);
});

it("accepts no marks only for a missed intercept plot", () => {
  const practice = AUTHORED_LESSON_EXAMPLES["2.1"][4].independent;
  expect(answered("plot", [], practice, true)).toBe(false);
  expect(answered("plot", [{ x: 1 }], practice, false)).toBe(false);
  expect(answered("count", [], practice, false)).toBe(false);
  expect(answered("table", [], practice, false)).toBe(false);
  expect(answered("plot", [], AUTHORED_LESSON_EXAMPLES["3.1"][0].independent, false)).toBe(false);
});

it("offers a different problem only after a full first independent answer for a credited IM3 example", () => {
  const seen = new Set<string>();
  const prompts = new Set<string>();
  for (const { stableActivityId, perfect, first, current } of corrections()) {
    if (seen.has(stableActivityId)) continue;
    seen.add(stableActivityId);
    const [, lesson, example] = /^math\.im3\.lesson\.(\d+\.\d+)\.example-(\d+)/.exec(
      stableActivityId,
    )!;
    const key = lesson + "-" + example;
    const practice = AUTHORED_LESSON_EXAMPLES[lesson].find(
      (e) => e.number === Number(example),
    )!.independent;
    const extra = extraPractice(stableActivityId, perfect, practice);
    expect(extraPractice(stableActivityId, first, practice), key).toBeUndefined();
    expect(extraPractice(stableActivityId, current, practice), key).toBeUndefined();
    if (!Object.hasOwn(credit.assigned, key)) {
      expect(extra, key).toBeUndefined();
      continue;
    }
    expect(extra?.problem.length, key).toBeGreaterThan(22);
    expect(extra?.solution.length, key).toBeGreaterThan(16);
    expect(extra?.problem, key).not.toBe(practice.prompt);
    expect(extra?.problem, key).not.toContain(extra!.solution);
    expect(extraPractice(undefined, perfect, practice)).toBeUndefined();
    expect(
      extraPractice(stableActivityId.replace(".independent", ".guided"), perfect, practice),
    ).toBeUndefined();
    expect(
      extraPractice(
        stableActivityId,
        { ...perfect, submissionData: { ...perfect.submissionData, attemptNumber: 2 } },
        practice,
      ),
    ).toBeUndefined();
    if (key === "9.3-2") expect(extra!.problem).not.toContain("5π/3");
    if (key === "5.4-6") expect(extra!.problem).not.toContain("between 2 and 32");
    if (key === "8.5-2") expect(extra!.solution).not.toContain("1.288");
    prompts.add(extra!.problem);
  }
  expect(seen.size).toBe(289);
  expect(prompts.size).toBe(201);
});
