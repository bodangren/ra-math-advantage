// @vitest-environment node
import type { Id } from "@/convex/_generated/dataModel";
import { expect, it } from "vitest";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { publicLesson11Practice, LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";
import { currentLessonPractice, lessonReview, extraPractice } from "@/convex/lib/lesson_review";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import {
  AUTHORED_LESSON_EXAMPLES,
  authoredPractice,
  gradeServerOwnedSubmission,
} from "@/lib/activities/server-grading";

const parents: Record<string, number> = {
  "1.1-7": 1,
  "1.1-8": 1,
  "1.1-9": 2,
  "1.1-10": 2,
  "1.1-11": 4,
  "1.1-12": 4,
  "1.1-13": 5,
  "1.1-14": 5,
  "1.2-6": 1,
  "1.2-7": 1,
  "1.2-8": 2,
  "1.2-9": 2,
  "1.2-10": 3,
  "1.2-11": 3,
  "1.3-8": 1,
  "1.3-9": 1,
  "1.7-6": 1,
  "1.7-7": 3,
  "1.4-8": 7,
  "1.4-9": 7,
  "1.5-12": 4,
  "1.5-13": 4,
  "1.5-14": 7,
  "1.5-15": 8,
  "1.5-16": 8,
  "1.5-17": 10,
  "1.5-18": 10,
  "1.6-6": 2,
  "1.6-7": 2,
  "1.6-8": 3,
  "1.6-9": 3,
  "1.6-10": 4,
  "1.6-11": 4,
  "2.1-7": 1,
  "2.1-8": 1,
  "2.1-9": 2,
  "2.1-10": 2,
  "2.1-11": 3,
  "2.1-12": 3,
  "2.2-6": 1,
  "2.2-7": 1,
  "2.2-8": 2,
  "2.2-9": 2,
  "2.2-10": 5,
  "2.2-11": 5,
  "2.3-8": 1,
  "2.3-9": 1,
  "2.3-10": 6,
  "2.3-11": 6,
  "2.4-6": 3,
  "2.4-7": 4,
  "2.5-4": 1,
  "3.1-3": 2,
  "3.2-8": 4,
  "3.2-9": 7,
  "3.2-10": 7,
  "3.3-3": 2,
  "3.3-4": 2,
  "3.4-4": 1,
  "3.4-5": 3,
  "3.4-6": 3,
  "3.5-6": 1,
  "3.5-7": 1,
  "3.5-8": 3,
  "3.5-9": 3,
  "3.5-10": 4,
  "4.1-7": 1,
  "4.1-8": 1,
  "4.2-7": 1,
  "4.2-8": 1,
  "4.2-9": 2,
  "4.2-10": 2,
  "4.2-11": 3,
  "4.2-12": 3,
  "4.2-13": 4,
  "4.2-14": 4,
  "4.2-15": 5,
  "4.3-7": 3,
  "4.3-8": 3,
  "4.3-9": 5,
  "4.4-8": 5,
  "4.4-9": 5,
  "4.5-8": 7,
  "4.6-8": 1,
  "4.6-9": 1,
  "4.6-10": 3,
  "4.6-11": 6,
  "4.6-12": 6,
  "4.6-13": 7,
  "4.6-14": 7,
  "5.1-9": 1,
  "5.1-10": 1,
  "5.1-11": 3,
  "5.1-12": 3,
  "5.1-13": 4,
  "5.1-14": 5,
  "5.1-15": 5,
  "5.1-16": 6,
  "5.1-17": 6,
  "5.1-18": 8,
  "5.1-19": 8,
  "5.2-5": 2,
  "5.2-6": 2,
  "5.2-7": 3,
  "5.2-8": 3,
  "5.2-9": 4,
  "5.3-5": 1,
  "5.3-6": 1,
  "5.4-10": 1,
  "5.4-11": 1,
  "5.4-12": 2,
  "5.4-13": 2,
  "5.4-14": 3,
  "5.4-15": 3,
  "5.4-16": 4,
  "5.4-17": 4,
  "5.4-18": 5,
  "5.4-19": 5,
  "5.4-20": 6,
  "5.4-21": 6,
  "5.5-3": 1,
  "6.1-9": 4,
  "6.1-10": 4,
  "6.1-11": 5,
  "6.3-7": 3,
  "6.3-8": 3,
  "6.3-9": 5,
  "6.4-8": 3,
  "6.4-9": 3,
  "6.4-10": 4,
  "6.5-4": 1,
  "6.5-5": 1,
  "6.5-6": 3,
  "7.1-6": 3,
  "7.1-7": 3,
  "7.2-6": 1,
  "7.2-7": 1,
  "7.3-6": 5,
  "7.3-7": 5,
  "7.4-6": 1,
  "7.4-7": 2,
  "7.4-8": 2,
  "7.4-9": 4,
  "7.4-10": 4,
  "7.4-11": 4,
  "7.6-8": 6,
  "8.1-8": 2,
  "8.1-9": 2,
  "8.1-10": 3,
  "8.1-11": 3,
  "8.1-12": 4,
  "8.1-13": 4,
  "8.1-14": 6,
  "8.2-4": 2,
  "8.4-9": 2,
  "8.4-10": 2,
  "8.4-11": 3,
  "8.4-12": 3,
  "8.4-13": 4,
  "8.4-14": 4,
  "8.4-15": 5,
  "8.4-16": 5,
  "8.4-17": 8,
  "8.4-18": 8,
  "8.5-5": 2,
  "8.5-6": 2,
  "8.5-7": 3,
  "8.5-8": 3,
  "9.2-8": 1,
  "9.2-9": 3,
  "9.2-10": 6,
  "9.2-11": 6,
  "9.3-6": 1,
  "9.4-7": 4,
  "9.4-8": 6,
  "9.4-9": 6,
  "9.4-10": 3,
  "9.4-11": 3,
  "9.5-6": 2,
  "9.5-7": 4,
  "9.6-6": 1,
  "9.6-7": 3,
  "9.6-8": 3,
  "9.6-9": 5,
  "9.6-10": 5,
  "9.7-5": 2,
  "9.7-6": 2,
};
it("adds 187 distinct Independent questions without changing the original 289 exercises", () => {
  const assigned: Record<string, string> = credit.assigned;
  const skills = new Set<string>();
  for (const [key, parent] of Object.entries(parents)) {
    const [lesson, n] = key.split("-");
    expect(AUTHORED_LESSON_EXAMPLES[lesson].some((e) => e.number === Number(n))).toBe(false);
    expect(assigned[key], key).toBe(assigned[lesson + "-" + parent]);
    skills.add(assigned[key]);
  }
  expect(skills.size).toBe(108);
  expect(Object.keys(parents)).toHaveLength(187);
  for (const skill of skills) {
    const count = skill === assigned["7.4-4"] ? 4 : skill === assigned["9.4-3"] ? 5 : 3;
    expect(Object.values(assigned).filter((s) => s === skill)).toHaveLength(count);
  }
  expect(Object.keys(assigned)).toHaveLength(388);
  expect(Object.values(AUTHORED_LESSON_EXAMPLES).flat()).toHaveLength(289);
});
it.each(Object.keys(parents))(
  "checks a new independent rubric and its paper answer for %s",
  (key) => {
    const [lesson, num] = key.split("-");
    const stableActivityId = "math.im3.lesson." + lesson + ".example-" + num + ".independent";
    const practice = authoredPractice(lesson, Number(num), "independent")!;
    expect(practice.prompt).not.toBe(authoredPractice(lesson, parents[key], "independent")!.prompt);
    expect(authoredPractice(lesson, Number(num), "guided")).toBeUndefined();
    const props = publicLesson11Practice(practice);
    const model = { stableActivityId, props } as Parameters<typeof currentLessonPractice>[0];
    expect(currentLessonPractice(model)).toEqual(practice);
    expect(
      currentLessonPractice({
        ...model,
        stableActivityId: stableActivityId.replace(".independent", ".guided"),
      }),
    ).toBeUndefined();
    for (const field of props.fields ?? []) expect(field).not.toHaveProperty("answer");
    const answers: Record<string, unknown> = Object.fromEntries(
      practice.fields.map(({ id, answer }) => [
        id,
        String(
          Array.isArray(answer)
            ? answer[0]
            : typeof answer === "object"
              ? "value" in answer
                ? answer.value
                : answer.polynomial
              : answer,
        ),
      ]),
    );
    if (props.graph) expect(props.graph).not.toHaveProperty("expectedPoints");
    if (practice.graph?.expectedPoints) answers.plot = practice.graph.expectedPoints;
    if (practice.quadraticTable) {
      const { a, b, c } = practice.quadraticTable;
      const center = -b / (2 * a);
      const xs = [-2, -1, 0, 1, 2].map((dx) => center + dx);
      const ys = xs.map((x) => a * x * x + b * x + c);
      answers.offsets = ["1", "2"];
      answers.inputs = xs.map(String);
      answers.table = ys.map(String);
      answers.plot = xs.map((x, i) => ({ x, y: ys[i] }));
    }
    const activity = {
      id: "activities:test",
      stableActivityId,
      componentKey: LESSON11_COMPONENT,
      props,
    } as Parameters<typeof gradeServerOwnedSubmission>[0];
    const grade = (answers: Record<string, unknown>) =>
      gradeServerOwnedSubmission(
        activity,
        buildPracticeSubmissionEnvelope({
          activityId: activity.id,
          submittedAt: "2026-12-27T00:00:00Z",
          attemptNumber: 1,
          mode: "independent_practice",
          answers,
        }),
      );
    const scored = Object.keys(answers).filter(
      (id) => !practice.fields.some((field) => field.id === id && field.reviewText),
    );
    for (const field of practice.fields.filter((f) => f.reviewText)) {
      expect(() => grade(answers)).toThrow("Invalid written practice response");
      answers[field.id] = "A written response for teacher review.";
    }
    if (practice.probabilitySimulation) answers.simulationSeed = 2;
    const good = grade(answers);
    expect(good.score, JSON.stringify(good.submissionData.parts.filter((p) => !p.isCorrect))).toBe(
      scored.length,
    );
    expect(good.maxScore).toBe(good.score);
    const row = {
      ...good,
      userId: "profiles:student" as Id<"profiles">,
      activityId: activity.id as Id<"activities">,
      attemptOrdinal: 1,
      gradedAt: 1,
    } as Parameters<typeof extraPractice>[1];
    const paper = extraPractice(stableActivityId, row, practice);
    expect(paper?.problem.length).toBeGreaterThan(14);
    expect(paper?.solution.length).toBeGreaterThan(14);
    expect(paper?.problem).not.toBe(practice.prompt);
    for (const id of scored) {
      const wrong = grade({
        ...answers,
        [id]: practice.probabilitySimulation?.requiredFields.includes(id)
          ? "10"
          : id === "plot"
            ? (answers.plot as { x: number; y: number }[]).map((p, i) =>
                i === 0 ? { ...p, y: p.y + 1 } : p,
              )
            : Array.isArray(answers[id])
              ? answers[id].map((_, i) => String(99 + i))
              : "99999",
      });
      expect(wrong.submissionData.parts.find((p) => p.partId === id)?.isCorrect, id).toBe(false);
      expect(wrong.score, id).toBeLessThan(good.score!);
      const result = lessonReview(
        stableActivityId,
        wrong.submissionData as typeof row.submissionData,
        wrong.score,
        wrong.maxScore,
      );
      if (result?.writtenReview) {
        expect(result.writtenReview.check?.prompt, id).toBeTruthy();
        expect(result.writtenReview.problem).toBe(paper!.problem);
        expect(result.writtenReview.solution).toBe(paper!.solution);
      } else expect(result?.review, id).toBeTruthy();
    }
  },
);
