// @vitest-environment node
import { expect, it } from "vitest";
import { answerExample, needsPowerHelp } from "@/lib/activities/answer-example";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { AUTHORED_LESSON_EXAMPLES } from "@/lib/activities/server-grading";
import { independentExtensions } from "@/curriculum/im3/independent-extensions";

it("shows a notation example that is never the answer", () => {
  const practices = [
    ...Object.values(AUTHORED_LESSON_EXAMPLES).flatMap((examples) =>
      examples.flatMap(({ guided, independent }) => [guided, independent]),
    ),
    ...Object.values(independentExtensions).map(({ practice }) => practice),
  ];
  let shown = 0;
  for (const practice of practices) {
    for (const { id, label, options, reviewText, answer } of practice.fields) {
      if (options || reviewText) continue;
      const example = answerExample(label, practice.prompt);
      if (!example) continue;
      shown++;
      const keys = [answer].flat().map(String);
      const variable = /^Examples?: ([xy]) (?:=|>=) /.exec(example)?.[1];
      // A student who copies the variable of the example must not lose the point.
      if (variable && !keys.some((key) => /^(?:all real|none|-?\d+$)/.test(key)))
        expect(
          keys.some((key) => new RegExp(`(?<![a-z])${variable}(?![a-z])`).test(key)),
          `${label} ${keys}: ${example}`,
        ).toBe(true);
      for (const text of example.replace(/^Examples?: /, "").split(/ or |, (?=[xy] )/)) {
        const grade = gradeLesson11Practice(practice, { [id]: text }, true).find(
          ({ partId }) => partId === id,
        );
        expect(grade, `${label} ${text}`).toMatchObject({ isCorrect: false });
      }
    }
  }
  expect(shown).toBeGreaterThan(300);
});

it("uses the notation that the label and the prompt need", () => {
  expect(answerExample("Vertex")).toBe("Example: (15, -12)");
  expect(answerExample("Range")).toBe("Examples: y >= 15, y != 15 or [15, inf)");
  expect(answerExample("Range", "Use interval notation.")).toBe("Example: [15, inf)");
  expect(answerExample("Vertical asymptote", "Let $t=0$ be the start.")).toBeUndefined();
  expect(answerExample("Domain", "The volume is $C(r)=r^2$.")).toBe("Example: [15, inf)");
  expect(answerExample("Range", "Graph the first six terms of $-1,-3$.")).toBe(
    "Example: {12, 15, 18}",
  );
  expect(answerExample("Interval containing the left zero")).toBe("Example: (12, 15)");
  expect(answerExample("Axis of symmetry (enter its x-coordinate)")).toBeUndefined();
  expect(answerExample("Number of x-intercepts")).toBeUndefined();
  expect(needsPowerHelp(["Function rule"])).toBe(true);
  expect(needsPowerHelp(["Function rule"], "Use ^ for powers.")).toBe(false);
  expect(needsPowerHelp(["Mean"])).toBe(false);
});
