import { numericAnswer } from "@math-platform/practice-core";
import { expect, it } from "vitest";
import { checkQuestion, formsOf, publicQuestion } from "@/lib/practice/skill-questions";

const id = "math.us-hs.skill.graph-dilated-images-and-find-perimeter-relationships";

it("requires every unknown image vertex and the perimeter work in IM2 3.1", () => {
  const seen = new Set<string>();
  for (let form = 0; form < formsOf(id); form++) {
    const { prompt, fields, chart } = publicQuestion(id, form)!;
    // Reconstruct the image from the givens in the prompt.
    const text = prompt.replaceAll("−", "-");
    const vertices = Array.from(text.matchAll(/([A-Z])\((-?\d+), (-?\d+)\)/g), (m) => ({
      name: m[1],
      point: [Number(m[2]), Number(m[3])],
    }));
    const known = /([A-Z])′\(([-\d/]+), ([-\d/]+)\)/.exec(text);
    const start = known ? vertices.findIndex((v) => v.name === known[1]) : 0;
    const ordered = [...vertices.slice(start), ...vertices.slice(0, start)];
    const outline = [...ordered.map((v) => v.point), ordered[0].point];
    const perimeter = ordered.reduce((total, { point: [x, y] }, i) => {
      const [a, b] = outline[i + 1];
      return total + Math.hypot(x - a, y - b);
    }, 0);
    const given = known?.slice(2).map((s) => numericAnswer(s)!);
    const factor = /scale factor ([\d/]+)/.exec(text);
    const axis = outline[0][0] === 0 ? 1 : 0;
    const k = given
      ? given[axis] / outline[0][axis]
      : factor
        ? numericAnswer(factor[1])!
        : numericAnswer(/perimeter of ([\d/]+)/.exec(text)![1])! / perimeter;
    if (!given && !factor) expect(text).toContain("positive scale factor");
    seen.add(JSON.stringify([vertices.map((v) => v.point).sort(), k.toFixed(8)]));
    expect(chart).toEqual({
      kind: "polygon",
      points: [],
      comparison: outline,
      inputStart: 0,
      description: expect.stringMatching(/^[^0-9]+$/),
      ...(given && { given }),
    });
    const unknown = ordered.slice(given ? 1 : 0);
    expect(prompt).toContain(unknown.map((v) => v.name + "′").join(", "));
    const coordinates = unknown.flatMap((v) => v.point.map((n) => String(n * k)));
    expect(fields.slice(0, coordinates.length).map((f) => f.label)).toEqual(
      unknown.flatMap((v) => ["x", "y"].map((axis) => `${axis}-coordinate of ${v.name}′`)),
    );
    const work = given
      ? [k, perimeter * k]
      : factor
        ? [perimeter, perimeter * k, k > 1 ? "Enlargement" : "Reduction"]
        : [perimeter, k];
    const answers = [...coordinates, ...work.map(String)];
    expect(checkQuestion(id, form, answers)?.correct).toEqual(answers.map(() => true));
    expect(checkQuestion(id, form, [...coordinates.slice(0, 2), ...work.map(String)])).toBeNull();
    expect(checkQuestion(id, form, coordinates)).toBeNull();
    for (const index of coordinates.keys()) {
      const wrong = answers.map((v, i) => (i === index ? String(Number(v) + 1) : v));
      expect(checkQuestion(id, form, wrong)?.correct).toEqual(answers.map((_, i) => i !== index));
    }
  }
  expect(seen.size).toBe(60);
});
