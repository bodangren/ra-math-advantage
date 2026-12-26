// @vitest-environment node
import { checkpointAnswer } from "../helpers/checkpoint-answer";
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import lessons from "../../curriculum/lessons.json";
import { questionSchema, gradeQuestion } from "../../lib/practice/question";
it("provides a valid scored checkpoint for every source lesson", () => {
  const questions = JSON.parse(
    readFileSync(
      path.resolve(import.meta.dirname, "../../curriculum/questions.json"),
      "utf8",
    ),
  );
  expect(Object.keys(questions).sort()).toEqual(
    lessons.map((lesson) => lesson.slug).sort(),
  );
  for (const [slug, raw] of Object.entries(questions)) {
    const result = questionSchema.safeParse(raw);
    expect(result.success, slug).toBe(true);
    if (!result.success) continue;
    expect(
      gradeQuestion(result.data, result.data.kind === "numeric" ? checkpointAnswer(result.data) : result.data.answer).score,
      slug,
    ).toBe(1);
    expect(gradeQuestion(result.data, "invalid").score, slug).toBe(0);
  }
});

it("checks an intersection in 7.2 and disambiguates both squares",()=>{
 const questions=JSON.parse(readFileSync(path.resolve(import.meta.dirname,"../../curriculum/questions.json"),"utf8"));
 const event=questions["module-7-lesson-2"];
 expect(event.prompt).toContain("probability");
 expect(event.prompt).toContain("and the digit is even");
 expect(gradeQuestion(event,"2/12").score).toBe(1);
 expect(gradeQuestion(event,"12").score).toBe(0);
 expect(questions["module-1-lesson-5"].prompt).toContain("every integer k");
 expect(questions["module-13-lesson-3"].prompt).toContain("[cos(60° − 30°)]²");
});

it("requires comparison of side lengths in 1.4 and makes the Hinge Theorem conditions explicit in 1.7",()=>{
  const questions=JSON.parse(readFileSync(path.resolve(import.meta.dirname,"../../curriculum/questions.json"),"utf8"));
  const sides=questions["module-1-lesson-4"];
  expect(sides.prompt).toContain("opposite the longest side");
  expect(sides.prompt).not.toContain("73");
  expect(gradeQuestion(sides,"73").score).toBe(1);
  expect(questions["module-1-lesson-7"].prompt).toContain("Each triangle has a 5 cm side and a 7 cm side");
});
