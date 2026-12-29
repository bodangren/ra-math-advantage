import { expect, it } from "vitest";
import {
  currentPractice,
  currentSolver,
  currentText,
  withMath,
} from "@/convex/seed/discourseCorrections";
import { AUTHORED_LESSON_EXAMPLES } from "@/lib/activities/server-grading";
import { studentMarkdown } from "@/lib/curriculum/student-language";

const lessons = Object.entries(AUTHORED_LESSON_EXAMPLES);

it.each([
  ["Use Worksheet #4. Simplify the sum.", "Simplify the sum."],
  ["Use Worksheet #1, #2, and #5. For each function, find x.", "For each function, find x."],
  ["Use Worksheet #6 and Mixed Exercise #25. Simplify.", "Simplify."],
  ["Graph Worksheet #24, $f(x)=0.8^x$.", "Graph $f(x)=0.8^x$."],
  ["Solve Worksheet #15, $x>1$.", "Solve $x>1$."],
  ["Use Worksheet #7: $x=1$. Set the arguments equal.", "Use $x=1$. Set the arguments equal."],
  ["Worksheet #21: Solve $x=1$.", "Solve $x=1$."],
  ["Worksheet #64a–b: An athlete runs.", "An athlete runs."],
  ["Worksheet Example 4, #19: A clock center is high.", "A clock center is high."],
  ["Worksheet Example 1, #4: $y=1$. Find x.", "Use $y=1$. Find x."],
  ["In Worksheet #23, a guitar costs 400 dollars.", "A guitar costs 400 dollars."],
  ["Use Worksheet #1 and its graph. Find x.", "Use the graph. Find x."],
  ["Use the graph from Worksheet #4. Find x.", "Use the graph. Find x."],
  ["Graph the paired rules from Worksheet #6 and #7: $y=1$.", "Graph the paired rules: $y=1$."],
  ["Graph the first six terms of Worksheet #9, $1,2$.", "Graph the first six terms of $1,2$."],
  [
    "Worksheet #24 and #26 give $a$ and $b$. Type both.",
    "#24 gives $a$. #26 gives $b$. Type both.",
  ],
  ["Look.\n\n![Worksheet #32 graph of p.](/a.png)", "Look.\n\n![Graph of p.](/a.png)"],
  ["Rewrite each.\n\n- Worksheet #16. Use $1$.", "Rewrite each.\n\n- #16. Use $1$."],
])("removes the worksheet reference from %s", (earlier, current) => {
  expect(currentText("7.1", earlier)).toBe(current);
  expect(currentText("7.1", current)).toBe(current);
});

it("keeps exercise numbers that tell two exercises apart", () => {
  const fields = [
    { id: "a", label: "#11 simplify" },
    { id: "b", label: "#13 simplify" },
  ];
  expect(currentPractice("7.1", { prompt: "Simplify each expression.", fields }).fields).toEqual(
    fields,
  );
  const parts = [
    { id: "a", label: "#4a age in years" },
    { id: "b", label: "#4b age in years" },
  ];
  expect(currentPractice("6.5", { prompt: "Find each age.", fields: parts }).fields).toEqual(parts);
});

it.each(lessons)("gives Lesson %s text that does not depend on a worksheet", (key, examples) => {
  for (const example of examples) {
    const shown = [example.guided, example.independent].flatMap(({ prompt, fields = [] }) => [
      prompt ?? "",
      ...fields.map(({ label }) => label),
    ]);
    shown.push(...Object.values(example.teacherCheck ?? {}));
    for (const text of shown) {
      expect(text.replace(/\]\([^)]*\)/g, "")).not.toMatch(/worksheet|mixed exercise/i);
      expect(currentText(key, text)).toBe(text);
    }
  }
});

it.each(lessons)(
  "gives Lesson %s worked text that does not depend on the book",
  (key, examples) => {
    for (const { title, worked, workedAfterGraph = "" } of examples)
      for (const text of [`## ${title}\n\n${worked}`, workedAfterGraph]) {
        expect(currentText(key, text)).toBe(text);
        expect(
          studentMarkdown(key, "worked_example", text).replace(/\]\([^)]*\)/g, ""),
        ).not.toMatch(
          /\bReveal\b|textbook|worksheet|\bWord\b|\bthe book\b|printed|unavailable|sidebar|source (?:graph|sum|value|model)|CHOCOLATE/i,
        );
      }
  },
);

it.each(lessons)("closes each math span in the Lesson %s examples", (_key, examples) => {
  for (const { worked, workedAfterGraph = "", guided, independent } of examples)
    for (const text of [worked, workedAfterGraph, guided.prompt ?? "", independent.prompt ?? ""]) {
      const spans = text.replaceAll("\\$", "").split(/\$\$?/);
      expect(spans.length % 2, text.slice(-120)).toBe(1);
      // An amount such as $50 can close a later span. Prose then appears inside the math.
      for (const [index, span] of spans.entries())
        if (index % 2)
          expect(
            span.replace(/\\(?:text|mathrm|operatorname|begin|end)\{[^}]*\}/g, ""),
          ).not.toMatch(/(?<!\\)\b[a-z]{3,} [a-z]{2,} [a-z]{2,}/);
    }
});

it("corrects the product in Lesson 7.1, Example 3", () => {
  const step = (expression: string, explanation: string) => ({
    steps: [{ expression, explanation }],
  });
  expect(
    currentSolver(step("36x^3y / (72x y^3)", "(36/72 = 1/2, x^3/x = x^2, y/y^3 = 1/y^2)")),
  ).toEqual(step("36x^3y / (72x y^4)", "(36/72 = 1/2, x^3/x = x^2, y/y^4 = 1/y^3)"));
});

it.each([
  [
    "`E = z * sqrt((p-hat * q-hat) / n)`",
    "$E = z \\cdot  \\sqrt{(\\hat{p} \\cdot  \\hat{q}) / n}$",
  ],
  ["`Tan^-1(sqrt(3))`", "$\\operatorname{Tan}^{-1}(\\sqrt{3})$"],
  ["`sin theta = y/r`", "$\\sin  \\theta  = y/r$"],
  [
    "Press `LOG`. Use `x^2` and\n```\n3 | 1 2\n```",
    "Press `LOG`. Use $x^2$ and\n```\n3 | 1 2\n```",
  ],
])("shows the plain notation %s as math", (plain, math) => {
  expect(withMath(plain)).toBe(math);
  expect(withMath(math)).toBe(math);
});
