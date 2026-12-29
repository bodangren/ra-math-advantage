import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AnswerFields } from "@/components/student/AnswerFields";
import { objectivesOf } from "@/lib/mastery/graph";
import { checkQuestion, formsOf, publicQuestion, question } from "@/lib/practice/skill-questions";
import { at, world } from "./world";

const id = "math.us-hs.skill.construct-the-tangent-graph-from-the-unit-circle";
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function exact(value: string | number) {
  const text = String(value).replace("−", "-");
  const [num, den] = text.replace("-", "").split("/");
  const size = num.startsWith("√") ? Math.sqrt(Number(num.slice(1))) : Number(num);
  return (text.startsWith("-") ? -size : size) / Number(den ?? 1);
}

it("checks both coordinates and the slope of each terminal ray in every AP 3.8.A form", () => {
  const objective = objectivesOf("precalc").find((row) => row.name.startsWith("3.8.A "))!;
  expect(objective.skills.map((s) => s.id)).toEqual([id]);
  let vertical = 0;
  for (let form = 0; form < formsOf(id); form++) {
    const { prompt, fields } = question(id, form)!;
    expect(prompt).toMatch(/unit circle/i);
    const answers = fields.map(([, key]) => String(key));
    const previous = fields.filter(([label]) => !label.includes("coordinate"));
    expect(
      checkQuestion(
        id,
        form,
        previous.map(([, key]) => String(key)),
      ),
    ).toBeNull();
    const points = fields.filter(([label]) => label.startsWith("x-coordinate"));
    expect(points).toHaveLength(prompt.includes("table") ? 3 : 1);
    for (const point of points) {
      const j = fields.indexOf(point);
      const angle = point[0].split(" = ")[1];
      const [, n, d] = /^(−?\d*)π?(?:\/(\d+))?$/.exec(angle)!;
      const radians =
        ((n === "−" ? -1 : Number(n.replace("−", "-") || 1)) * Math.PI) / Number(d ?? 1);
      const x = Math.cos(radians),
        y = Math.sin(radians);
      expect(exact(point[1])).toBeCloseTo(x, 10);
      expect(fields[j + 1][0]).toBe("y-coordinate at θ = " + angle);
      expect(exact(fields[j + 1][1])).toBeCloseTo(y, 10);
      expect(fields[j + 2][0]).toBe("Slope at θ = " + angle);
      if (Math.abs(x) < 1e-10) {
        expect(answers[j + 2]).toBe("Undefined");
        vertical++;
      } else expect(exact(answers[j + 2])).toBeCloseTo(y / x, 10);
      for (const k of [j, j + 1, j + 2]) {
        const wrong = answers.slice();
        wrong[k] = fields[k][2]!.find((v) => v !== answers[k])!;
        expect(checkQuestion(id, form, wrong)?.correct?.[k]).toBe(false);
      }
    }
  }
  expect(vertical).toBeGreaterThan(0);
});

it.each([0, 1])("labels each unit circle control with its angle in form %i", (form) => {
  const { fields } = publicQuestion(id, form)!;
  render(
    <AnswerFields fields={fields} answers={fields.map(() => "")} change={() => {}} busy={false} />,
  );
  for (const { label, options } of fields) {
    if (label.startsWith("As θ approaches")) {
      const group = screen.getByRole("group", { name: label });
      for (const name of options!)
        expect(within(group).getByRole("radio", { name })).toBeRequired();
    } else
      expect(screen.getByRole(options ? "combobox" : "textbox", { name: label })).toBeRequired();
  }
});

it("does not report AP 3.8.A mastery when slopes are correct but circle points are wrong", async () => {
  at(0);
  const w = await world();
  await w.lesson("precalc", "3.8");
  await w.ctx.db.patch(w.classes.precalc, { startUnit: 3 });
  for (const name of ["Ana", "Ben"] as const) {
    const scope = { studentId: w.students[name], courseKey: "precalc" };
    let attempts = 0;
    for (let day = 0; day < 18 && attempts < 12; day++)
      for (let m = 0; m < 16 && attempts < 12; m++) {
        at(day, m);
        const { question: item } = await w.run("dailyPractice:getNext", {
          ...scope,
          now: Date.now(),
        });
        if (!item) break;
        const { skillId, form, version } = item;
        const fields = question(skillId, form)!.fields;
        const answers = fields.map(([, key]) => String(key));
        if (skillId === id) {
          attempts++;
          const x = fields.findIndex(([label]) => label.startsWith("x-coordinate"));
          expect(x).toBeGreaterThanOrEqual(0);
          if (name === "Ben") answers[x] = fields[x][2]!.find((v) => v !== answers[x])!;
        }
        const saved = await w.run("dailyPractice:saveAnswer", {
          ...scope,
          skillId,
          form,
          version,
          answers,
        });
        expect(saved.correct.every(Boolean)).toBe(skillId !== id || name === "Ana");
      }
    expect(attempts).toBe(12);
    const report = await w.run("mastery:getObjectives", { ...scope, now: Date.now() });
    expect(report.find((o: { name: string }) => o.name.startsWith("3.8.A "))).toMatchObject({
      results: 12,
      state: name === "Ana" ? "mastered" : "difficulty",
    });
  }
}, 30000);
