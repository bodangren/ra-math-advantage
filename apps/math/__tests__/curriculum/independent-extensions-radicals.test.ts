// @vitest-environment node
import { expect, it } from "vitest";
import { authoredPractice } from "@/lib/activities/server-grading";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";

const cases: [string, number, number, string[], number[]?][] = [
  ["4.1", 7, 1, ["3x^2-5x+4", "-x^2+5x-7", "x^2+5x-10"]],
  ["4.1", 8, 1, ["-2x^2+4x-3", "-3x^2-4x+8", "-8x^2-4x+13"]],
  ["4.3", 7, 3, ["root(5,27)", "(2xy^2)^(1/3)"]],
  ["4.3", 8, 3, ["root(7,5^2)", "(3x^2y)^(1/5)"]],
  ["4.3", 9, 5, ["1/256^(5/4)", "1/(root(4,256)^5)", "1/4^5", "1/1024"]],
  ["4.4", 8, 5, ["cbrt(x-2)+3", "2", "3", "2", "3", "4", "all real numbers", "ℝ"], [2, 3, 4]],
  ["4.4", 9, 5, ["-cbrt(x-2)-4", "2", "-4", "-3", "-4", "-5", "(-∞,∞)", "all reals"], [-3, -4, -5]],
  ["4.5", 8, 7, ["4+√3", "13x(4+√3)", "52x+13x√3", "(4-√3)(4+√3)", "13", "x(4+√3)"]],
];
it.each(cases)(
  "scores the original steps separately in %s-%i",
  (lesson, n, original, answers, ys) => {
    const task = authoredPractice(lesson, n, "independent")!;
    const parent = authoredPractice(lesson, original, "independent")!;
    expect(task).toBeDefined();
    expect(task.fields.map((f) => f.id)).toEqual(parent.fields.map((f) => f.id));
    const response = Object.fromEntries(task.fields.map(({ id }, i) => [id, answers[i]])) as Record<
      string,
      unknown
    >;
    if (ys) response.plot = ys.map((y, i) => ({ x: i + 1, y }));
    const result = gradeLesson11Practice(task, response, true);
    expect(result.map((p) => p.partId)).toEqual(Object.keys(response));
    expect(result.filter((p) => !p.isCorrect)).toEqual([]);
    for (const partId of Object.keys(response)) {
      const miss = { ...response, [partId]: partId === "plot" ? [{ x: 0, y: 1 }] : "12345" };
      expect(
        gradeLesson11Practice(task, miss, true)
          .filter((p) => !p.isCorrect)
          .map((p) => p.partId),
      ).toEqual([partId]);
    }
  },
);
