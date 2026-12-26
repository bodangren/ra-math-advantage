import { describe, it, expect } from "vitest";
import {
  filterQuestionsByLessonIds,
  drawRandomQuestions,
  shuffleAnswers,
} from "@/lib/practice-tests/question-banks";

import { buildPublishedCurriculumManifest } from "@/lib/curriculum/published-manifest";
import { getPracticeUnits } from "@/lib/practice-tests/units";

const { lessons } = buildPublishedCurriculumManifest();
const dashboard = lessons
  .filter((l) => l.lessonNumber === 1)
  .map((unit) => ({
    unitTitle: unit.unitTitle,
    unitNumber: unit.unitNumber,
    lessons: lessons
      .filter((l) => l.unitNumber === unit.unitNumber)
      .map((l) => ({
        slug: l.slug,
        title: l.title,
        totalPhases: l.phases.length,
      })),
  }));
const units = getPracticeUnits(dashboard);
const UNIT1_CONFIG = units[0];

describe("published practice lessons", () => {
  it("uses two original study questions for each instructional lesson in its own unit", () => {
    expect(units).toHaveLength(8);
    const graded = JSON.stringify(lessons.flatMap((l) => l.activities));
    const prompts = new Set<string>();
    const ids = new Set<string>();
    for (const [index, unit] of units.entries()) {
      expect(unit.unitTitle).toBe(dashboard[index].unitTitle);
      expect(unit.unitNumber).toBe(index + 1);
      expect(unit.lessons).toEqual(
        dashboard[index].lessons.slice(0, 7).map((l) => ({ id: l.slug, title: l.title })),
      );
      expect(unit.questions).toHaveLength(14);
      for (const lesson of unit.lessons) {
        const items = filterQuestionsByLessonIds(unit.questions, [lesson.id]);
        expect(items).toHaveLength(2);
        for (const item of items) {
          expect(item.distractors).toHaveLength(3);
          const answers = [item.correctAnswer, ...item.distractors].map((value) =>
            value.trim().toLowerCase(),
          );
          expect(new Set(answers).size).toBe(4);
          expect(answers).not.toContain("");
          expect(item.explanation.trim().length).toBeGreaterThan(15);
          expect(item.prompt.trim().length).toBeGreaterThan(15);
          expect(graded).not.toContain(JSON.stringify(item.prompt));
          ids.add(item.id);
          prompts.add(item.prompt);
        }
      }
    }
    expect(ids.size).toBe(112);
    expect(prompts.size).toBe(112);
  });
  it("omits unavailable lessons and units without a test", () => {
    const unit = dashboard[4];
    const [test] = getPracticeUnits([
      { ...unit, lessons: [{ ...unit.lessons[0], totalPhases: 0 }, unit.lessons[1]] },
    ]);
    expect(test.lessons.map((l) => l.id)).toEqual(["unit-5-lesson-2"]);
    expect(test.questions).toHaveLength(2);
    expect(getPracticeUnits([{ ...unit, lessons: [dashboard[5].lessons[0]] }])).toEqual([]);
  });
  it("samples each lesson before repeating any when the count allows", () => {
    for (const size of [1, 4, 7, 10, 14]) {
      const sample = drawRandomQuestions(UNIT1_CONFIG.questions, size);
      expect(new Set(sample.map((q) => q.lessonId)).size).toBe(Math.min(7, size));
      expect(new Set(sample).size).toBe(size);
    }
  });
});

describe("filterQuestionsByLessonIds", () => {
  it("returns only questions for the specified lesson IDs", () => {
    const filtered = filterQuestionsByLessonIds(UNIT1_CONFIG.questions, ["unit-1-lesson-1"]);
    expect(filtered.every((q) => q.lessonId === "unit-1-lesson-1")).toBe(true);
  });

  it("returns an empty array if no lesson IDs match", () => {
    const filtered = filterQuestionsByLessonIds(UNIT1_CONFIG.questions, ["nonexistent-lesson"]);
    expect(filtered).toEqual([]);
  });
});

describe("drawRandomQuestions", () => {
  it("returns the requested number of questions", () => {
    const drawn = drawRandomQuestions(UNIT1_CONFIG.questions, 2);
    expect(drawn).toHaveLength(2);
  });

  it("returns all questions if count is greater than available", () => {
    const drawn = drawRandomQuestions(UNIT1_CONFIG.questions, 100);
    expect(drawn).toHaveLength(UNIT1_CONFIG.questions.length);
  });

  it("returns an empty array if count is 0", () => {
    const drawn = drawRandomQuestions(UNIT1_CONFIG.questions, 0);
    expect(drawn).toEqual([]);
  });

  it("returns questions from the original array", () => {
    const drawn = drawRandomQuestions(UNIT1_CONFIG.questions, 3);
    drawn.forEach((question) => {
      expect(UNIT1_CONFIG.questions).toContain(question);
    });
  });
});

describe("shuffleAnswers", () => {
  it("returns the correct index and all choices", () => {
    const question = UNIT1_CONFIG.questions[0];
    const result = shuffleAnswers(question);
    expect(result.choices[result.correctIndex]).toBe(question.correctAnswer);
    expect(result.choices).toContain(question.correctAnswer);
    question.distractors.forEach((distractor) => {
      expect(result.choices).toContain(distractor);
    });
  });

  it("returns choices in a different order than original", () => {
    const question = UNIT1_CONFIG.questions[0];
    const originalOrder = [question.correctAnswer, ...question.distractors];

    // Mock Math.random to force a swap on the first iteration, guaranteeing a different order
    const originalMathRandom = Math.random;
    let callCount = 0;
    Math.random = () => {
      callCount++;
      // First call: i=3, j must be < 3 to guarantee a change; return 0.25 -> j=1
      if (callCount === 1) return 0.25;
      return 0;
    };

    const result = shuffleAnswers(question);
    Math.random = originalMathRandom;

    expect(result.choices).not.toEqual(originalOrder);
    expect(result.choices.sort()).toEqual(originalOrder.sort());
  });
});
