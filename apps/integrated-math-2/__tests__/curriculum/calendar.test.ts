// @vitest-environment node
import { it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import lessons from "../../curriculum/lessons.json";
const root = path.resolve(import.meta.dirname, "../../curriculum");
it("uses one 180-period calendar with exact source lesson coverage", () => {
  const calendar = JSON.parse(
    readFileSync(path.join(root, "calendar.json"), "utf8"),
  );
  expect(calendar.periods).toHaveLength(180);
  const counts: Record<string, number> = {};
  const taught = new Set<string>();
  for (const [index, period] of calendar.periods.entries()) {
    expect(period.number).toBe(index + 1);
    counts[period.dayType] = (counts[period.dayType] ?? 0) + 1;
    if (period.dayType === "instruction") {
      const lesson = lessons.find(
        (lesson) => lesson.slug === period.sourceLesson,
      );
      expect(lesson, period.periodId).toBeDefined();
      taught.add(period.sourceLesson);
      expect(period.objective.length).toBeGreaterThan(10);
      const sourceWorkedExamples = lesson?.phases.filter(
        (phase) => phase.phaseType === "worked_example",
      );
      if (sourceWorkedExamples?.length)
        expect(period.workedExamples.length).toBeGreaterThan(0);
      else expect(period.workedExamples).toEqual([]);
      expect(period.workedExamples.length).toBeLessThanOrEqual(3);
      for (const title of period.workedExamples)
        expect(lesson?.phases.some((phase) => phase.title === title)).toBe(
          true,
        );
    }
  }
  expect(counts).toEqual({
    instruction: 108,
    mastery: 36,
    jigsaw: 18,
    review: 9,
    test: 9,
  });
  expect([...taught].sort()).toEqual(
    lessons.map((lesson) => lesson.slug).sort(),
  );
});
it("removes the conflicting legacy period packages", () => {
  const names = readdirSync(
    path.join(root, "implementation/class-period-packages"),
  ).filter((name) => name.endsWith(".json"));
  expect(names).toHaveLength(13);
  const all = names.flatMap(
    (name) =>
      JSON.parse(
        readFileSync(
          path.join(root, "implementation/class-period-packages", name),
          "utf8",
        ),
      ).periods,
  );
  expect(all).toHaveLength(180);
  expect(new Set(all.map((period) => period.periodId)).size).toBe(180);
});

it.each(Array.from({length:13},(_,i)=>i+1))("matches every Module %i outline entry to its source lesson", (unit)=>{
 const files=readdirSync(root).filter(name=>name.startsWith("module-"+unit+"-")&&name.endsWith(".md")&&!name.endsWith("-class-period-plan.md"));
 expect(files).toHaveLength(1);
 const headings=Array.from(readFileSync(path.join(root,files[0]),"utf8").matchAll(/^### (.+)$/gm),m=>m[1]);
 expect(headings).toEqual(lessons.filter(lesson=>lesson.unitNumber===unit).map(lesson=>unit+"-"+lesson.orderIndex+" "+lesson.title.replace(/ — Practice$/,"")));
});
it("preserves conditional probability and absolute value bars in the calendar tables",()=>{
 const plan=(unit:number)=>readFileSync(path.join(root,"module-"+unit+"-class-period-plan.md"),"utf8");
 expect(plan(7)).toContain("P(B \\| A)");
 expect(plan(9)).toContain("\\|ax + b\\|");
});

it("separates the daily paper exercise and warm-up from the scored checkpoint",()=>{
  const {periods}=JSON.parse(readFileSync(path.join(root,"calendar.json"),"utf8"));
  const questions=JSON.parse(readFileSync(path.join(root,"questions.json"),"utf8"));
  const paper=JSON.parse(readFileSync(path.join(root,"independent-paper.json"),"utf8"));
  const reviews=JSON.parse(readFileSync(path.join(root,"checkpoint-review.json"),"utf8"));
  const prompts=new Set<string>();
  for(const {slug} of lessons) {
    prompts.add(questions[slug].prompt);
    prompts.add(reviews[slug].step.prompt);
    prompts.add(reviews[slug].retry.prompt);
  }
  expect(Object.keys(paper).sort()).toEqual(lessons.map(l=>l.slug).sort());
  for(const {slug} of lessons) {
    const {prompt,solution,criteria}=paper[slug];
    expect(prompts.has(prompt),slug).toBe(false);
    prompts.add(prompt);
    for (const text of [prompt,solution,criteria]) expect(text.trim().length,slug).toBeGreaterThan(30);
    const days=periods.filter((p:{sourceLesson?:string})=>p.sourceLesson===slug);
    expect(days[0].dailyPhases.independentPractice).toEqual({sourceLesson:slug,prompt});
    for(const {dailyPhases} of days) {
      expect(dailyPhases.warmUp,slug).not.toEqual(questions[slug].prompt);
      expect(dailyPhases.assessment).toEqual({questionId:slug,requireExplanation:true});
      expect(JSON.stringify(dailyPhases)).not.toContain(solution);
    }
  }
});
