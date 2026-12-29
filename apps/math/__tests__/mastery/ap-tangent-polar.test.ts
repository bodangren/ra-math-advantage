// @vitest-environment node
import { expect, it } from "vitest";
import { checkQuestion, formsOf, publicQuestion, question } from "@/lib/practice/skill-questions";

const tangent = "math.us-hs.skill.analyze-the-tangent-function-and-its-transformations";
const polar = "math.us-hs.skill.convert-between-polar-and-rectangular-coordinates";

it.each([tangent, polar])("gives 60 distinct questions without exposing the key for %s", (id) => {
  const prompts = new Set<string>();
  const keys = new Set<string>();
  for (let form = 0; form < formsOf(id); form++) {
    const item = publicQuestion(id, form)!;
    prompts.add(item.prompt);
    expect(item).not.toHaveProperty("hint");
    for (const field of item.fields) {
      expect(Object.keys(field)).toEqual(["label", "options"]);
      if (field.options) expect(new Set(field.options).size).toBe(field.options.length);
    }
    if (form % 2 === 0) expect(item.fields).toHaveLength(5);
    const answers = question(id, form)!.fields.map(([, key]) => String(key));
    keys.add(JSON.stringify(answers));
    expect(checkQuestion(id, form, answers)?.correct).toEqual(answers.map(() => true));
  }
  expect(prompts.size).toBe(60);
  expect(keys.size).toBe(60);
});

function coefficient(value: string) {
  const [top, bottom = "1"] = value.replace("−", "-").split("/");
  const n = top === "π" ? 1 : top === "-π" ? -1 : Number(top.replace("π", ""));
  return n / Number(bottom);
}

it("specifies the original tangent branch when different shifts give the same graph", () => {
  for (let form = 0; form < formsOf(tangent); form += 2) {
    expect(publicQuestion(tangent, form)!.prompt).toContain("branch centered at (0, 0)");
  }
  // The 36° period makes shifts of ±90° equivalent for the whole graph.
  const { prompt, fields } = publicQuestion(tangent, 10)!;
  expect(prompt).toContain("(90°, 4)");
  const right = fields[0].options!.find((s) => s.includes("1/5, then a shift right"))!;
  const rest = ["36", "72", "108", "0"];
  expect(checkQuestion(tangent, 10, [right, ...rest])?.correct).toEqual([
    true,
    true,
    true,
    true,
    true,
  ]);
  expect(checkQuestion(tangent, 10, [right.replace("right", "left"), ...rest])?.correct?.[0]).toBe(
    false,
  );
});

it("keeps the selected interval out of the polar estimate until the student answers", () => {
  const rates = "math.us-hs.skill.analyze-rates-of-change-in-polar-functions";
  for (let form = 2; form < formsOf(rates); form += 4) {
    const { fields } = publicQuestion(rates, form)!;
    expect(fields[2].label).toContain("midpoint of the " + fields[0].label.toLowerCase());
    expect(fields[2].label).not.toMatch(/θ = |\d/);
  }
  expect(checkQuestion(rates, 2, ["θ = 3 to θ = 4", "-4", "-3", "-3"])?.correct).toEqual([
    true,
    true,
    true,
    true,
  ]);
});

it("requires the tangent parameters from the asymptotes and two heights on odd forms", () => {
  for (let form = 1; form < formsOf(tangent); form += 2) {
    const { prompt, fields } = publicQuestion(tangent, form)!;
    expect(fields.map(({ label }) => label[0])).toEqual(["h", "B", "A", "D"]);
    expect(prompt).not.toMatch(/[hBAD] = |center \(/);
    const [left, right] = [...prompt.matchAll(/θ = ([−π/\d]+)/g)].map((m) => coefficient(m[1]));
    const [first, third] = [...prompt.matchAll(/y = (−?\d+)/g)].map((m) => coefficient(m[1]));
    const h = (left + right) / 2;
    const b = 1 / (right - left);
    const a = (third - first) / 2;
    const d = (third + first) / 2;
    const answer = [h, b, a, d].map(String);
    expect(checkQuestion(tangent, form, answer)?.correct).toEqual([true, true, true, true]);
    const wrong = [left, 1 / b, -a, third].map(String);
    expect(checkQuestion(tangent, form, wrong)?.correct).toEqual([false, false, false, false]);
  }
});

it("requires a second polar pair for the same point with negative radius on odd forms", () => {
  for (let form = 1; form < formsOf(polar); form += 2) {
    const { prompt, fields } = publicQuestion(polar, form)!;
    expect(prompt).toContain("r < 0 and 0 ≤ θ < 2π");
    expect(fields).toHaveLength(7);
    expect(fields[5].label.includes("√2")).toBe(fields[2].label.includes("√2"));
    const first = question(polar, form)!
      .fields.slice(0, 5)
      .map(([, key]) => String(key));
    const second = [String(-Number(first[2])), String((Number(first[4]) + 1) % 2)];
    const correct = checkQuestion(polar, form, [...first, ...second])?.correct;
    expect(correct).toEqual([true, true, true, true, true, true, true]);
    const copied = checkQuestion(polar, form, [...first, first[2], first[4]])?.correct;
    expect(copied).toEqual([true, true, true, true, true, false, false]);
  }
});
