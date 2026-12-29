import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { z } from "zod";
import { catalogs } from "@/convex/seed/integrated";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import {
  INDEPENDENT_MODULES,
  independentPractice,
  independentProps,
  type IndependentLesson,
} from "@/lib/courses/independent";

// All 93 IM1 and 96 IM2 lessons must have questions.
const REQUIRE_ALL_LESSONS = true;

const plain = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((text) => !/\\|\$[a-z(]|\*\*|\]\(|<\/?[a-z]+>/i.test(text), {
      message: "Use plain text. Do not use LaTeX or Markdown.",
    });
const number = z
  .number()
  .refine((n) => Number.isFinite(n) && Math.abs(n * 1e4 - Math.round(n * 1e4)) < 1e-6, {
    message: "Use a fraction with exactValue, or use a tolerance.",
  });
const question = z
  .strictObject({
    id: z.string().regex(/^q[1-4]$/),
    // An empty name: the answer proves no single skill. daily-practice.test.ts checks the names.
    skill: z.string(),
    question: plain(420),
    options: z.array(plain(120)).min(3).max(5).optional(),
    answer: z.union([
      number,
      z.string().min(1).max(120),
      z.array(z.string().min(1).max(120)).min(1),
      z.strictObject({ value: z.number(), tolerance: z.number().positive() }),
      z.strictObject({ polynomial: z.string().min(1).max(120) }),
    ]),
    answerFormat: z
      .enum([
        "percent",
        "degrees",
        "numberSet",
        "factoredProduct",
        "exactValue",
        "trigExact",
        "piMultiple",
      ])
      .optional(),
    alsoCorrect: z.array(z.string().min(1)).optional(),
    wrong: z.array(z.string().min(1)).min(1).optional(),
    hint: plain(300),
    explanation: plain(600),
  })
  .superRefine((q, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    const { answer, answerFormat, options } = q;
    if (options) {
      if (typeof answer !== "string" || !options.includes(answer) || answerFormat || q.alsoCorrect)
        fail("The answer to a choice question must be exactly one of its options.");
      if (new Set(options).size !== options.length) fail("Two options are the same.");
    } else if (!q.wrong) fail("Give at least one wrong answer that a student could enter.");
    if (
      typeof answer === "object" &&
      "value" in answer &&
      !/round|nearest|estimate/i.test(q.question)
    )
      fail("The question must say how to round.");
    const text = ["numberSet", "factoredProduct", "exactValue", "trigExact", "piMultiple"];
    if (answerFormat && text.includes(answerFormat) !== (typeof answer === "string"))
      fail("This answer format needs a different type of answer.");
  });
const pair = z.tuple([z.number(), z.number()]);
const lesson = z
  .strictObject({
    prompt: z.string().trim().min(1).max(1500).optional(),
    graph: z
      .strictObject({
        domain: pair,
        range: pair,
        axisLabels: z.tuple([z.string(), z.string()]).optional(),
        xTickStep: z.number().positive().optional(),
        instruction: plain(200).optional(),
        functions: z
          .array(
            z.strictObject({
              expression: z.string(),
              label: z.string().optional(),
              color: z.string().optional(),
              dashed: z.boolean().optional(),
              shade: z.enum(["above", "below"]).optional(),
              samplingBounds: pair.optional(),
            }),
          )
          .optional(),
        points: z
          .array(z.strictObject({ x: z.number(), y: z.number(), label: z.boolean().optional() }))
          .optional(),
      })
      .optional(),
    questions: z.array(question).length(4),
  })
  .superRefine(({ questions }, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    if (questions.some((q, i) => q.id !== `q${i + 1}`))
      fail("Use the IDs q1, q2, q3, q4 in order.");
    if (new Set(questions.map((q) => q.question)).size !== 4) fail("Two questions are the same.");
  });

function correct(set: IndependentLesson, id: string, value: string) {
  return gradeLesson11Practice(independentPractice(set), { [id]: value }, true).find(
    (part) => part.partId === id,
  )?.isCorrect;
}
function keyForms(answer: IndependentLesson["questions"][number]["answer"]) {
  if (Array.isArray(answer)) return answer;
  if (typeof answer !== "object") return [String(answer)];
  return ["polynomial" in answer ? answer.polynomial : String(answer.value)];
}

const present: { name: string; course: "im1" | "im2"; unit: number; slug: string }[] = [];
const missing: string[] = [];
for (const course of ["im1", "im2"] as const) {
  for (const { slug, unitNumber: unit } of catalogs[course].lessons) {
    const name = `${course}/${slug}`;
    if (INDEPENDENT_MODULES[course][unit - 1]?.[slug]) present.push({ name, course, unit, slug });
    else missing.push(name);
  }
}

describe.each(["im1", "im2"] as const)("%s Independent work files", (course) => {
  const folder = `curriculum/${course}/independent`;
  const units = [...new Set(catalogs[course].lessons.map((row) => row.unitNumber))];
  it("has one file for each module and only the lessons of that module", () => {
    expect(readdirSync(folder).sort()).toEqual(units.map((n) => `module-${n}.json`).sort());
    for (const unit of units) {
      const file = `${folder}/module-${unit}.json`;
      expect(existsSync(file)).toBe(true);
      const keys = [...readFileSync(file, "utf8").matchAll(/^ {2}"([^"]+)":/gm)].map((m) => m[1]);
      expect(new Set(keys).size, "duplicate lesson in " + file).toBe(keys.length);
      const slugs = catalogs[course].lessons
        .filter((row) => row.unitNumber === unit)
        .map((row) => row.slug);
      for (const slug of Object.keys(INDEPENDENT_MODULES[course][unit - 1]))
        expect(slugs, `${slug} in ${file}`).toContain(slug);
    }
  });
});

describe.each(present)("$name", ({ course, unit, slug }) => {
  const set = INDEPENDENT_MODULES[course][unit - 1][slug];
  it("has the required format", () => {
    const result = lesson.safeParse(set);
    expect(result.success ? [] : z.prettifyError(result.error)).toEqual([]);
  });
  it("accepts the key and rejects near misses", () => {
    for (const { id, answer, alsoCorrect = [], wrong = [], options = [] } of set.questions) {
      for (const value of [...keyForms(answer), ...alsoCorrect])
        expect(correct(set, id, value), `${id} must accept ${value}`).toBe(true);
      const near = [...wrong, ...options.filter((option) => option !== answer), " "];
      if (typeof answer === "number") near.push(String(answer + 1), String(answer - 0.01));
      if (typeof answer === "object" && "value" in answer)
        near.push(String(answer.value + answer.tolerance * 2));
      for (const value of near)
        expect(correct(set, id, value), `${id} must reject ${value}`).toBe(false);
    }
  });
  it("sends no key, hint, explanation or skill to the student page", () => {
    const { prompt, fields, graph, ...rest } = independentProps(set);
    expect(rest).toEqual({});
    expect(prompt).toBeTruthy();
    if (graph) expect(set.graph).toBeDefined();
    for (const field of fields ?? [])
      expect(["id", "label", "options"]).toEqual(expect.arrayContaining(Object.keys(field)));
    const page = JSON.stringify(independentProps(set));
    for (const { hint, explanation, skill } of set.questions)
      for (const text of [hint, explanation, skill].filter(Boolean))
        expect(page.includes(JSON.stringify(text).slice(1, -1))).toBe(false);
  });
});

it("accepts typed symbols in IM1 14.7 without changing earlier results or choice IDs", () => {
  const practice = independentPractice(INDEPENDENT_MODULES.im1[13]["module-14-lesson-7"]);
  const answers = { q2: "(6a ÷ 2, 2b)" };
  const saved = gradeLesson11Practice(practice, answers, true, "equationSides")[1];
  expect(saved.isCorrect).toBe(false);
  expect(gradeLesson11Practice(practice, answers, true)[1]).toMatchObject({
    isCorrect: true,
    rawAnswer: answers.q2,
  });
  const choice = { ...practice.fields[1], answer: "(6a/2,2b)", options: ["(6a/2,2b)", "(6a,2b)"] };
  expect(gradeLesson11Practice({ ...practice, fields: [choice] }, answers)[0].isCorrect).toBe(
    false,
  );
});

it("lists the lessons without Independent work", () => {
  if (missing.length)
    console.info(`Lessons without Independent work (${missing.length}):\n${missing.join("\n")}`);
  if (REQUIRE_ALL_LESSONS) expect(missing).toEqual([]);
  expect(present.length + missing.length).toBe(189);
});
