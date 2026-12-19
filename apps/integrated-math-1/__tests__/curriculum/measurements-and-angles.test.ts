import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect,it } from "vitest";
import items from "../../curriculum/lesson-practice.json";

it("distinguishes the absolute error from accuracy and requires the magnitude of a negative change",()=>{
 const seed=readFileSync(resolve(__dirname,"../../convex/seed/seed_module_1_lessons.ts"),"utf8");
 expect(seed).toContain("A smaller absolute error indicates greater accuracy.");
 expect(seed).not.toContain("Accuracy** — The positive difference");
 expect(items["module-1-lesson-5"].review.retry.explanation).toContain("|−12|");
});
it("uses the converse to prove parallelism with appropriate angle pairs",()=>{
 const task=items["module-12-lesson-9"];
 expect(task.review.title).toContain("angle pairs");
 expect(task.checkpoint.explanation).toContain("Corresponding Angles Converse");
});
it("keeps the paired module assessment inside the series",()=>{
 const data=readFileSync(resolve(__dirname,"../../curriculum/implementation/exceptions.json"),"utf8");
 expect(data).not.toMatch(/end of IM1 course/i);
});
