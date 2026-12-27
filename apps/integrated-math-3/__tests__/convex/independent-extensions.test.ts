// @vitest-environment node
import type { Id } from "@/convex/_generated/dataModel";
import { expect, it } from "vitest";
import credit from "@/curriculum/skill-graph/im3-independent-practice-credit.json";
import { publicLesson11Practice, LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";
import { currentLessonPractice, lessonReview, extraPractice } from "@/convex/lib/lesson_review";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import {
  AUTHORED_LESSON_EXAMPLES,
  authoredPractice,
  gradeServerOwnedSubmission,
} from "@/lib/activities/server-grading";

const parents: Record<string, number> = {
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
};
it("adds fifteen distinct Independent questions without changing the original 289 exercises", () => {
  const assigned: Record<string, string> = credit.assigned;
  const skills = new Set<string>();
  for (const [key, parent] of Object.entries(parents)) {
    const [lesson, n] = key.split("-");
    expect(AUTHORED_LESSON_EXAMPLES[lesson].some((e) => e.number === Number(n))).toBe(false);
    expect(assigned[key], key).toBe(assigned[lesson + "-" + parent]);
    skills.add(assigned[key]);
  }
  expect(skills.size).toBe(8);
  for (const skill of skills)
    expect(Object.values(assigned).filter((s) => s === skill)).toHaveLength(3);
  expect(Object.keys(assigned)).toHaveLength(216);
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
    const answers = Object.fromEntries(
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
    const activity = {
      id: "activities:test",
      stableActivityId,
      componentKey: LESSON11_COMPONENT,
      props,
    } as Parameters<typeof gradeServerOwnedSubmission>[0];
    const grade = (answers: Record<string, string>) =>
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
    const good = grade(answers);
    expect(good.score, JSON.stringify(good.submissionData.parts.filter((p) => !p.isCorrect))).toBe(
      practice.fields.length,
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
    for (const { id } of practice.fields) {
      const wrong = grade({ ...answers, [id]: "99999" });
      expect(wrong.score, id).toBe(good.score! - 1);
      const result = lessonReview(
        stableActivityId,
        wrong.submissionData as typeof row.submissionData,
        wrong.score,
        wrong.maxScore,
      );
      expect(result?.review, id).toBeTruthy();
    }
  },
);
