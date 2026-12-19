// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import questions from "../../curriculum/questions.json";
import { gradeQuestion } from "../../lib/practice/question";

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
