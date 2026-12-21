// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import reviews from "../../curriculum/checkpoint-review.json";
import questions from "../../curriculum/questions.json";
import { gradeQuestion,questionSchema } from "../../lib/practice/question";

it("uses two different ungraded questions for each checkpoint without reusing its answer",()=>{
  type Task={prompt:string,answer:number,explanation:string,hint:string};
  const source=JSON.parse(readFileSync(new URL("../../curriculum/checkpoint-review.json",import.meta.url),"utf8")) as Record<string,{step:Task,retry:Task,title:string,teacher:string}>;
  expect(Object.keys(source).sort()).toEqual(Object.keys(questions).sort());
  const prompts=new Set(Object.values(questions).map(q=>q.prompt));
  for(const [slug,question] of Object.entries(questions)){
    const {step,retry,title,teacher}=source[slug];
    expect(title.trim().length,slug).toBeGreaterThan(6);
    expect(teacher.trim().length,slug).toBeGreaterThan(20);
    expect(new Set([step.answer,retry.answer,question.answer]).size,slug).toBe(3);
    for(const t of [step,retry]){
      expect(prompts.has(t.prompt),slug).toBe(false);
      prompts.add(t.prompt);
      expect(t.prompt.trim().length,slug).toBeGreaterThan(12);
      expect(t.hint.trim().length,slug).toBeGreaterThan(10);
      expect(t.explanation.trim().length,slug).toBeGreaterThan(10);
      expect(t.hint,slug).not.toBe(t.explanation);
      expect(gradeQuestion({...t,kind:"numeric"},String(t.answer)).score,slug).toBe(1);
      expect(gradeQuestion({...t,kind:"numeric"},String(question.answer)).score,slug).toBe(0);
    }
  }
});

it("requires a general proof on paper and a separate signed value at the 13.1 checkpoint", () => {
  const read = (file: string) =>
    JSON.parse(
      readFileSync(new URL("../../curriculum/" + file + ".json", import.meta.url), "utf8"),
    );
  const slug = "module-13-lesson-1";
  const task = read("independent-paper")[slug];
  const item = questionSchema.parse(questions[slug]);
  expect(task.prompt).toMatch(/prove.*sin².*cos²/i);
  expect(task.solution).toContain("x² + y² = 1");
  expect(task.criteria).toMatch(/proof.*separately/);
  const source = readFileSync(new URL("../../curriculum/modules/" + slug, import.meta.url), "utf8");
  expect(source).toContain("x² + y² = 1");
  expect(item.prompt).toContain("quadrant II");
  expect(item.prompt).toContain("12/37");
  expect(source).not.toContain("12/37");
  expect(gradeQuestion(item, "-35/37").score).toBe(1);
  expect(gradeQuestion(item, "35/37").score).toBe(0);
  const retry = read("checkpoint-review")[slug].retry;
  expect(retry.prompt).toContain("quadrant III");
  expect(gradeQuestion(questionSchema.parse({ ...retry, kind: "numeric" }), "-15/17").score).toBe(
    1,
  );
});

it("uses a fixed coordinate and a distance before the rectangle problem", () => {
  const { step, skillId } = reviews["module-2-lesson-4"];
  expect(skillId).toContain("one-coordinate");
  expect(step.prompt).toMatch(/\(x, 7\).*25 units.*origin.*x²/);
  expect(step.hint).toContain("Distance Formula");
  expect(step.answer).toBe(25 ** 2 - 7 ** 2);
  expect(step.explanation).toContain("x² + 7² = 25²");
});

it("uses a rectangle diagonal before the right triangle problem", () => {
  const { step, skillId } = reviews["module-4-lesson-2"];
  expect(skillId).toContain("properties-of-rectangles");
  expect(step.prompt).toMatch(/rectangle.*7 cm.*24 cm.*diagonal/);
  expect(step.hint).toContain("right triangle");
  expect(step.answer).toBe(7 ** 2 + 24 ** 2);
  expect(step.explanation).toContain("7² + 24²");
});

it("uses given angles to order sides before the special triangle problem", () => {
  const { step, skillId } = reviews["module-4-lesson-4"];
  expect(skillId).toBe("math.us-hs.skill.order-triangle-sides-from-angle-measures");
  expect(step.prompt).toMatch(/30°.*60°.*shortest side/);
  expect(step.answer).toBe(Math.min(30, 60, 90));
  expect(step.explanation).toContain("smallest angle");
});

it("checks substitution on two lines before the line and parabola problem", () => {
  const { step, retry, skillId } = reviews["module-12-lesson-7"];
  expect(skillId).toContain("one-solution-li");
  expect(step.prompt).toContain("y = 3x and y = 2x − 7");
  expect(step.hint).toContain("Substitute");
  expect(3 * step.answer).toBe(2 * step.answer - 7);
  expect(step.explanation).toContain("3x = 2x − 7");
  expect(retry.prompt).toContain("y = x²");
});
