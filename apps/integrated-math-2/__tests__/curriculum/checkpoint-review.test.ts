// @vitest-environment node
import { checkpointAnswer } from "../helpers/checkpoint-answer";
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
      expect(gradeQuestion({...t,kind:"numeric"},checkpointAnswer(t)).score,slug).toBe(1);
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

it("separates the constant, second difference and leading coefficient in Lesson 12.8", () => {
  const slug = "module-12-lesson-8";
  const item = questionSchema.parse(questions[slug]);
  const { specific } = reviews[slug];
  const [c, one, two] = [...item.prompt.matchAll(/\([012], (\d+)\)/g)].map(([, y]) => Number(y));
  const twiceA = two - 2 * one + c;
  expect(gradeQuestion(item, String(c)).score).toBe(0);
  expect(c).not.toBe(specific.answer);
  expect(twiceA).toBe(specific.wrong);
  expect(gradeQuestion(item, String(twiceA)).score).toBe(0);
  expect(gradeQuestion(item, String(twiceA / 2)).score).toBe(1);
  expect(item.explanation).toContain(`c = ${c}`);
  expect(item.explanation).toContain(`a + b = ${one - c} and 4a + 2b = ${two - c}`);
  expect(specific.teacher).toContain("2a = 2");
});

it("distinguishes the translated coordinates in Lesson 12.2", () => {
  const { specific } = reviews["module-12-lesson-2"];
  expect(specific.prompt).toContain("(−3, 6) moves 4 units left and 14 units down");
  const task = questionSchema.parse({ ...specific, kind: "numeric" });
  expect(gradeQuestion(task, String(-3 - 4)).score).toBe(0);
  expect(gradeQuestion(task, String(6 - 14)).score).toBe(1);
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

it("checks all 96 specific wrong answers and their separate question keys", () => {
  // The first expression reconstructs a possible mistake. The second solves the new question.
  const pairs:Record<keyof typeof questions,[number,number]> = {
  'module-1-lesson-1': [3 * ((2 + 6) / (5 - 3)) + 2, (23 - 5) / 2],
  'module-1-lesson-2': [8 + 1, 55 / 5],
  'module-1-lesson-3': [18 / 2, 25 / (4 + 1)],
  'module-1-lesson-4': [Math.max(49,58), 180 - 39 - 54],
  'module-1-lesson-5': [2, 5 * 7],
  'module-1-lesson-6': [5 + 8, 21 - (9 + 12)],
  'module-1-lesson-7': [Math.min(40,70), Math.max(5,13)],
  'module-2-lesson-1': [6 * 180, 5 * 180 - 360],
  'module-2-lesson-2': [68, 57],
  'module-2-lesson-3': [11 + 1, (29 - 5) / 4],
  'module-2-lesson-4': [13 ** 2 - 5 ** 2, Math.sqrt(324)],
  'module-2-lesson-5': [Math.hypot(6,8), 18/2 + 14/2],
  'module-2-lesson-6': [9 + 15, 38 / 2],
  'module-3-lesson-1': [2 + 3, 7 * 4],
  'module-3-lesson-2': [6 * 4 / 10, 21 * (15 / 9)],
  'module-3-lesson-3': [40 + 65, 180 - 113],
  'module-3-lesson-4': [6 / 3, 6 * 4],
  'module-3-lesson-5': [(3 + 2) * 6 / 3, 31 - 12],
  'module-3-lesson-6': [4 * (9 / 6) ** 2, 11 * Math.sqrt(81 / 9)],
  'module-4-lesson-1': [(4 + 9) / 2, 3 * 12],
  'module-4-lesson-2': [9 + 12, Math.hypot(6,8)],
  'module-4-lesson-3': [2 ** 2 + 3 ** 2 + 6 ** 2, Math.sqrt(3 ** 2 + 4 ** 2 + 12 ** 2)],
  'module-4-lesson-4': [14 * 2, 38 / 2],
  'module-4-lesson-5': [3 / Math.sqrt(5 ** 2 - 3 ** 2), Math.hypot(8,15)],
  'module-4-lesson-6': [10 / 0.5, 28 * (3 / 7)],
  'module-4-lesson-7': [5 * 0.5, 12 / (3 / 5)],
  'module-4-lesson-8': [5 ** 2 + 7 ** 2 + 5 * 7, 10 ** 2 + 6 ** 2 - 60],
  'module-5-lesson-1': [7 ** 2, 2 * (20 / 2)],
  'module-5-lesson-2': [80 / 2, 360 - 208],
  'module-5-lesson-3': [Math.sqrt(5 ** 2 - 3 ** 2), 11 * 2],
  'module-5-lesson-4': [110, 39 * 2],
  'module-5-lesson-5': [2 * ((3 + 9) / (5 - 2)) + 3, (37 - 7) / 3],
  'module-5-lesson-6': [(140 + 60) / 2, 2 * 31 + 78],
  'module-5-lesson-7': [25, Math.sqrt(196)],
  'module-5-lesson-8': [8, 4 * (-6)],
  'module-6-lesson-1': [(6 + 10) * 4, 23 * 6 / 2],
  'module-6-lesson-2': [24 * 3, 6 * 20 / 2],
  'module-6-lesson-3': [6 ** 2, 84 * 60 / 360],
  'module-6-lesson-4': [2 * 3 + 3 * 4 + 2 * 4, 2 * (10 + 15 + 6)],
  'module-6-lesson-5': [5, Math.abs(-8 - 3)],
  'module-6-lesson-6': [30 * 6, 144 / 3],
  'module-6-lesson-7': [3 * 4 / 3, (14 / 2) ** 2],
  'module-6-lesson-8': [16 * (3 / 2) ** 2, (12 / 4) ** 3],
  'module-6-lesson-9': [15 / 120, 231 / 21],
  'module-7-lesson-1': [2 + 6, 3 * 7],
  'module-7-lesson-2': [1 / (3 * 4), [0,1,2,3,4,5,6,7,8].filter(n => n % 2 === 0).length],
  'module-7-lesson-3': [(10 - 3) / 10, (24 - 9) / 24],
  'module-7-lesson-4': [5 * 4, 42 / 2],
  'module-7-lesson-5': [(3 / 5) ** 2, (8 - 2) / (8 + 5 - 2)],
  'module-7-lesson-6': [0.4 + 0.3, 14 + 19 - 5],
  'module-7-lesson-7': [6 / 20, 7 / (7 + 13)],
  'module-7-lesson-8': [12 + 8, 6 + 14 + 9],
  'module-8-lesson-1': [2, 13],
  'module-8-lesson-2': [2 * 0 - 6, 28 / 4],
  'module-8-lesson-3': [2, Math.min(11, -9, 5)],
  'module-8-lesson-4': [2 * 3 + 1 - 3 ** 2, -6 - 5],
  'module-8-lesson-5': [4, -3 * 4 + 8],
  'module-8-lesson-6': [Math.trunc(-1.2), Math.floor(-8.1)],
  'module-8-lesson-7': [2 * (3 + 1) ** 2 + 3, (8 - 3) ** 2],
 'module-9-lesson-1': [(16 - 4) / 3 - 2, 12 + 5],
 'module-9-lesson-2': [(-7 + 3) / 2, Math.max(4 - 12, 4 + 12)],
 'module-9-lesson-3': [10 - 4, (31 - 11) / (8 - 4)],
 'module-9-lesson-4': [(5 - 1) / 2 + 1, -6],
 'module-9-lesson-5': [11 + 1, (25 + 17) / (4 + 3)],
 'module-9-lesson-6': [Math.max(2 * 2, 6), Math.min(-8, 11)],
 'module-9-lesson-7': [2 * 4, Math.max(0, 9 * 3, 4 * 5)],
 'module-9-lesson-8': [6 - 2, 34 / 2],
 'module-9-lesson-9': [2 + 3, -4 - 7],
 'module-10-lesson-1': [3 * 4, 2 * 3 + 4],
 'module-10-lesson-2': [8 + 3, 15 - 6],
 'module-10-lesson-3': [-(2 ** 3), 3 ** -2],
 'module-10-lesson-4': [Math.cbrt(27), 2 ** 3],
 'module-10-lesson-5': [72 / 2, Math.sqrt(320 / 5)],
 'module-10-lesson-6': [3 * 2, 13 - 6],
 'module-10-lesson-7': [Math.log(81) / Math.log(3), 12 - 5],
 'module-11-lesson-1': [2 + 5, 9 + -13],
 'module-11-lesson-2': [3 * 2, 5 * -2],
 'module-11-lesson-3': [2 * 3, 8 + 6],
 'module-11-lesson-4': [1 * -4, 2 * -9],
 'module-11-lesson-5': [9 / 3, 56 / 7],
 'module-11-lesson-6': [12 / 6, (17 - Math.sqrt(17 ** 2 - 4 * 60)) / 2],
 'module-11-lesson-7': [5 ** 2, Math.sqrt(144)],
 'module-12-lesson-1': [-6 / 2, -(-14) / 2],
 'module-12-lesson-2': [0 + 2, 6 - 14],
 'module-12-lesson-3': [0 ** 2 - 4, Math.sqrt(36)],
 'module-12-lesson-4': [Math.min(-2,-3), Math.min(11,-4)],
 'module-12-lesson-5': [6 / 2, (-16 / 2) ** 2],
 'module-12-lesson-6': [(-3) ** 2 - 4 * 2 * 2, 16 - (-12)],
 'module-12-lesson-7': [(1 - Math.sqrt(1 + 8)) / 2, Math.max(-9, 6)],
 'module-12-lesson-8': [17 - 2 * 11 + 7, (34 - 2 * 12) / (4 - 2)],
 'module-12-lesson-9': [(3 + 1) ** 2, 3 * (4 ** 2) - 2],
 'module-13-lesson-1': [Math.sqrt(1 - (12 / 37) ** 2), -Math.sqrt(25 ** 2 - 7 ** 2) / 25],
 'module-13-lesson-2': [(4 / 5) / (3 / 5), (20 / 29) / (21 / 29)],
 'module-13-lesson-3': [(0.5 * Math.sqrt(3) / 2 - Math.sqrt(3) / 2 * 0.5) ** 2, (4 * 3 + 3 * 4) / 25],
 'module-13-lesson-4': [3 * 4 / 25, 2 * (8 / 17) * (15 / 17)],
 'module-13-lesson-5': [Math.asin(1 / 2) * 180 / Math.PI, 180 - 60],
  };
  const prompts = new Set(Object.values(questions).map(q => q.prompt));
  for (const {step,retry} of Object.values(reviews)) {
    prompts.add(step.prompt);
    prompts.add(retry.prompt);
  }
  for (const slug of Object.keys(questions) as (keyof typeof questions)[]) {
    const { specific,step,retry } = reviews[slug];
    expect(specific,slug).toBeDefined();
    const [error,answer]=pairs[slug];
    expect(specific.wrong,slug).toBeCloseTo(error,9);
    expect(specific.answer,slug).toBeCloseTo(answer,9);
    expect(gradeQuestion(questionSchema.parse(questions[slug]),String(specific.wrong)).score,slug).toBe(0);
    const check=questionSchema.parse({...specific,kind:"numeric"});
    for (const old of [questions[slug].answer,step.answer,retry.answer,specific.wrong])
      expect(gradeQuestion(check,String(old)).score,slug).toBe(0);
    expect(gradeQuestion(check,checkpointAnswer(specific)).score,slug).toBe(1);
    for(const field of [specific.title,specific.teacher,specific.hint,specific.explanation,specific.prompt]) expect(field.trim().length,slug).toBeGreaterThan(6);
    expect(specific.hint,slug).not.toBe(specific.explanation);
    expect(prompts.has(specific.prompt),slug).toBe(false);
    prompts.add(specific.prompt);
  }
  expect(prompts.size).toBe(384);
});

it("checks the side order separately from the sine ratio in Lesson 4.5", () => {
  const { step, specific, teacher, skillId } = reviews["module-4-lesson-5"];
  expect(skillId).toContain("order-triangle-sides-from-angle-measures");
  expect(step.prompt).toContain("RS = 25 cm, RT = 7 cm and ST = 24 cm");
  expect(step.answer).toBe(24);
  expect(step.hint).toMatch(/order.*sides/i);
  expect(step.explanation).toContain("RT < ST < RS");
  expect(step.explanation).toContain("∠S < ∠R < ∠T");
  expect(teacher).toMatch(/paper.*angle measures.*separately/i);
  expect(specific.wrong).toBe(3 / 4);
  expect(specific.answer).toBe(Math.hypot(8, 15));
});

it("checks boundary membership separately from the numeric bound in Lesson 9.6", () => {
  const { step, specific, teacher, skillId } = reviews["module-9-lesson-6"];
  expect(skillId).toContain("graph-linear-inequalities-in-slope-intercept-form");
  expect(step.prompt).toBe("If y ≥ 3x − 5 and x = 6, what is the lower bound for y?");
  expect(step.answer).toBe(3 * 6 - 5);
  expect(step.hint).toMatch(/graph.*boundary/i);
  expect(step.explanation).toMatch(/solid.*shade above/i);
  expect(step.explanation).toMatch(/\(6, 13\).*13 ≥ 13/);
  expect(step.explanation).toMatch(/\(6, 12\).*12 < 13/);
  expect(teacher).toMatch(/paper.*separately/i);
  expect(specific.wrong).toBe(6);
  expect(specific.answer).toBe(-8);
});

it("refers a squared altitude scale to the area problem in Lesson 3.1", () => {
  const { specific, retry } = reviews["module-3-lesson-6"];
  const earlier = readFileSync(new URL("../../curriculum/modules/module-3-lesson-1", import.meta.url), "utf8");
  expect(earlier).toContain("area relationship (Problem 28)");
  expect(specific.source).toBe("Integrated Math 2, Lesson 3.1, Problem 28");
  expect(specific.teacher).toContain("length or area");
  expect(retry.answer).toBe(7 * 20 / 8);
});

it("checks the earlier union skill for double counting and keeps multiplication separate", () => {
  const review = reviews["module-7-lesson-6"];
  const earlier = {
    source: "Integrated Math 2, Lesson 7.2",
    skillId: "math.us-hs.skill.identify-unions-and-intersections",
  };
  expect(review).toMatchObject(earlier);
  expect(review.specific).toMatchObject({ ...earlier, wrong: 0.7, answer: 28 });
  expect(review.step.answer).toBe(3);
  expect(review.retry.answer).toBeCloseTo(0.55 + 0.35 - 0.15);
  expect(review.product).toMatchObject({ wrong: 0.12, answer: 0.45 });
  expect(review.product).not.toHaveProperty("skillId");
});

it("uses direct elimination for the equal variables in Lesson 9.8", () => {
  const { specific, retry } = reviews["module-9-lesson-8"];
  expect(specific.source).toBe("Integrated Math 1, Lesson 7.3");
  expect(specific.skillId).toBe("math.us-hs.skill.solve-one-solution-systems-by-direct-elimination");
  expect(specific.prompt).toBe("Two numbers a and b satisfy a + b = 34 and a − b = 0. Find a.");
  expect(specific.hint).toMatch(/add.*equations.*cancel/i);
  expect(specific.explanation).toContain("(a + b) + (a − b) = 34 + 0");
  expect(specific.explanation).toContain("2a = 34");
  expect(specific.teacher).toMatch(/show.*cancel/i);
  expect(retry.hint).toMatch(/add the two equations/i);
});
