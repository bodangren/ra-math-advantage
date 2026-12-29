// @vitest-environment node
import { expect, it } from "vitest";
import { checkQuestion, formsOf, publicQuestion } from "@/lib/practice/skill-questions";

it("asks for the two predictions without identifying their inputs in later fields", () => {
  const id = "math.us-hs.skill.evaluate-extrapolation-reliability-and-assumptions";
  for (let form = 1; form < formsOf(id); form += 4) {
    const { prompt, fields } = publicQuestion(id, form)!;
    // At t = 8 and t = 12, the predictions in form 1 both exceed 100%.
    expect(prompt).toContain("how far each input is outside the data range");
    for (const option of fields[0].options!) {
      expect(fields[2].label).not.toContain(option);
      expect(fields[3].label).not.toContain(option);
    }
  }
  expect(checkQuestion(id, 1, ["t = 3", "t = 12", "6", "71"])?.correct).toEqual([
    true,
    true,
    true,
    true,
  ]);
  expect(checkQuestion(id, 1, ["t = 12", "t = 3", "6", "71"])?.correct).toEqual([
    false,
    false,
    true,
    true,
  ]);
});

it("asks for the value of f at its left endpoint without supplying the input", () => {
  const id = "math.us-hs.skill.relate-domain-and-range-under-inversion";
  for (let form = 4; form < formsOf(id); form += 5) {
    expect(publicQuestion(id, form)!.fields[4].label).not.toMatch(/\d/);
  }
  expect(checkQuestion(id, 4, ["-4", "3", "-13", "1", "-13"])?.correct).toEqual([
    true,
    true,
    true,
    true,
    true,
  ]);
  expect(checkQuestion(id, 4, ["-13", "3", "-13", "1", "1"])?.correct).toEqual([
    false,
    true,
    true,
    true,
    false,
  ]);
});

it("keeps the threshold time out of the fields for both exponential models", () => {
  const id = "math.us-hs.skill.solve-an-exponential-model-for-time-with-technology";
  for (let form = 0; form < formsOf(id); form += 5) {
    expect(publicQuestion(id, form)!.fields[0].label).not.toMatch(/after \d/);
    expect(publicQuestion(id, form + 3)!.fields[2].label).not.toMatch(/\d/);
  }
  expect(checkQuestion(id, 0, ["1.11", "25.9", "26"])?.correct).toEqual([true, true, true]);
  expect(checkQuestion(id, 0, ["1.11", "25.9", "25"])?.correct).toEqual([true, true, false]);
  expect(checkQuestion(id, 3, ["10.2", "11", "33"])?.correct).toEqual([true, true, true]);
  expect(checkQuestion(id, 3, ["10.2", "10", "-33"])?.correct).toEqual([true, false, false]);
});

it("asks which boundary value was misplaced without naming the two affected intervals", () => {
  const id = "math.us-hs.skill.group-raw-values-into-stated-histogram-intervals";
  for (let form = 2; form < formsOf(id); form += 3) {
    const { prompt, fields } = publicQuestion(id, form)!;
    expect(prompt).not.toContain("One value is on the boundary");
    expect(fields[1].label).not.toMatch(/\d/);
    expect(fields[2].label).not.toMatch(/\d/);
  }
  // Both 18 and 21 are on boundaries. The table puts 21 in the bin below it.
  expect(checkQuestion(id, 2, ["21", "2", "5"])?.correct).toEqual([true, true, true]);
  expect(checkQuestion(id, 2, ["18", "5", "2"])?.correct).toEqual([false, false, false]);
});

it("uses the hexagon angle sum without assuming that a tiling already exists", () => {
  const id = "math.us-hs.skill.determine-whether-a-tessellation-can-be-created-from-a-given";
  for (let form = 3; form < formsOf(id); form += 5) {
    const { prompt, fields } = publicQuestion(id, form)!;
    expect(prompt).toContain("720°");
    expect(prompt).not.toContain("meet at each vertex");
    const [, a, b] = prompt.match(/∠A = (\d+)° and ∠B = (\d+)°/)!;
    const c = (720 - 2 * Number(a) - 2 * Number(b)) / 2;
    for (const option of fields[1].options!) {
      expect(checkQuestion(id, form, [String(c), option])?.correct).toEqual([
        true,
        option === "Yes, and translations alone are enough",
      ]);
    }
    expect(
      checkQuestion(id, form, [String(c * 2), "No tessellation is possible"])?.correct,
    ).toEqual([false, false]);
  }
});
