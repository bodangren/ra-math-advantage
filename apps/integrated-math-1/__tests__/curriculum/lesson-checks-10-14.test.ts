// @vitest-environment node
import { expect, it } from "vitest";
import items from "../../curriculum/lesson-practice.json";
import { lessonChecks } from "../../lib/lesson-checks-10-14";

function answers(lesson: string, index = 0) {
  const [module, number] = lesson.split(".");
  const check = lessonChecks[`module-${module}-lesson-${number}`][index];
  return [check.entry, check.step, check.retry, check.returnTask].map((q) => q.answer);
}

it("connects each check to the lesson that teaches its earlier step", () => {
  expect(
    Object.values(lessonChecks)
      .flat()
      .map((check) => check.earlierLesson),
  ).toEqual(
    [
      "10.1",
      "10.3",
      "10.4",
      "11.7",
      "12.4",
      "4.2",
      "5.1",
      "13.2",
      "12.4",
      "12.4",
      "12.4",
      "14.3",
      "12.4",
      "12.4",
      "12.4",
      "12.4",
    ].map((lesson) => "Integrated Math 1, Lesson " + lesson),
  );
});

it("identifies the common line of two distinct planes and distinguishes a line from a segment", () => {
  expect(answers("10.2")).toEqual([
    "Line GH",
    "They are the same line.",
    "The entire line UV",
    "Line QR",
  ]);
});

it("keeps both paper lengths and the map calculation separate from the saved Lesson 10.4 tasks", () => {
  const key = "module-10-lesson-4";
  const { paper, checkpoint, review } = items[key];
  const { entry } = lessonChecks[key][0];
  const distance = Math.hypot(3, 4);
  expect(paper.prompt).toContain("A = (−3, 1), B = (0, 5), C = (5, 2) and D = (9, −1)");
  expect(paper.solution).toContain("√(9 + 16) and √(16 + 9)");
  expect(paper.solution).toContain("Each is " + distance + " units");
  expect(paper.criteria).toContain("squared length of " + distance ** 2);
  expect(entry.prompt).toContain("(5, −14) to (−7, 21)");
  const mapDistance = Math.hypot(-7 - 5, 21 - -14);
  expect(
    new Set([
      distance,
      mapDistance,
      checkpoint.answer,
      review.step.answer,
      review.specific.answer,
      review.retry.answer,
    ]).size,
  ).toBe(6);
});

it("uses signed differences, takes the square root, then applies the scale", () => {
  const distance = (dx: number, dy: number) => Math.sqrt(dx ** 2 + dy ** 2);
  expect(answers("10.4")).toEqual([
    `${distance(-12, 35)} units and ${distance(-12, 35) * 2} m`,
    `(−7, −24) and ${distance(-7, -24)} units`,
    `(12, −16) and ${distance(12, -16)} units`,
    `${distance(20, -21)} units and ${distance(20, -21) * 3} km`,
  ]);
});

it("pairs an angle conclusion with the reason that licenses the row", () => {
  expect(answers("12.6")).toEqual([
    "Subtract equal measures from 180°.",
    "Definition of an angle bisector",
    "Subtraction property of equality",
    "Angle addition and the definition of a right angle",
  ]);
});

it("keeps rate units and distinguishes zero slope from an undefined slope", () => {
  expect(answers("12.8")).toEqual(["−6 °C per hour", "Undefined", "0", "8 cm per week"]);
  expect(answers("12.8", 1)).toEqual([
    "y = 3x − 7 and y = −x/3 + 3",
    "y = −2x + 1",
    "y = x/4 − 7",
    "y = −x/2 + 7 and y = 2x − 3",
  ]);
});

it("applies both signed components to the second point", () => {
  expect(answers("13.2")).toEqual([
    "⟨−5, 8⟩ and (−3, 2)",
    "(−3, −1)",
    "(2, −7)",
    "⟨6, −3⟩ and (−1, 1)",
  ]);
});

it("uses corresponding vertices, the third angle and the definition of congruence", () => {
  expect(answers("14.2")).toEqual([
    "∠N ≅ ∠G and △LMN ≅ △HFG",
    "Definition of midpoint",
    "Transitive property of equality",
    "∠T ≅ ∠K and △STU ≅ △JKH",
  ]);
});

it("distinguishes three sides from two sides and their included angle", () => {
  expect(answers("14.3")).toEqual([
    "△EFT ≅ △GFT by SSS",
    "Reflexive property of equality",
    "Definition of perpendicular lines",
    "△WXY ≅ △RXS by SAS",
  ]);
  expect(answers("14.3", 1)).toEqual([
    "Vertical angles, then SAS",
    "CD = DE",
    "Angle addition",
    "Three pairs of equal sides, then SSS",
  ]);
  expect(answers("14.3", 2)).toEqual(["∠K ≅ ∠V", "∠RQP", "∠D and ∠H", "△RST ≅ △LNM by SAS"]);
});

it("selects ASA only for a side between the two known angles", () => {
  expect(answers("14.4")).toEqual([
    "△FGH ≅ △KJL by ASA",
    "Definition of congruent angles",
    "Substitution",
    "△CDE ≅ △RQP by AAS",
  ]);
  expect(answers("14.4", 1)).toEqual([
    "AAS with the shared side",
    "∠HJK ≅ ∠KJL",
    "Vertical angles are congruent.",
    "ASA with the included side",
  ]);
});

it("checks the right angle and separates the legs from the hypotenuse", () => {
  expect(answers("14.5")).toEqual([
    "Hypotenuse-leg",
    "Definition of a right angle",
    "Reflexive property of equality",
    "Leg-leg",
  ]);
});

it("uses equal sides for the theorem and equal angles for its converse", () => {
  expect(answers("14.6")).toEqual([
    "Theorem, then converse",
    "Definition of congruent segments",
    "Transitive property of congruence",
    "Converse, then theorem",
  ]);
});

it("limits the final inference to the three side equalities", () => {
  expect(lessonChecks["module-14-lesson-3"][1].returnTask.prompt).toContain("LM = LM directly");
});

it("rejects negative segment lengths and permits a negative variable value", () => {
  expect(answers("10.3")).toEqual(["4 only", "AC + CB = AB", "x² + 3x = 28", "−3 only"]);
  for (const x of [4, -5]) {
    expect(x * x + x + 2).toBe(22);
    expect(x + 2 > 0).toBe(x === 4);
  }
  for (const x of [5, -3]) {
    expect(x * x + 3 - 2 * x).toBe(18);
    expect(3 - 2 * x > 0).toBe(x === -3);
  }
});

it("includes only the lower endpoint when halfway values round up", () => {
  expect(answers("11.7")).toEqual([
    `${4.5 * 6.5} ≤ A < ${5.5 * 7.5} cm²`,
    "13.5 ≤ L < 14.5 cm",
    "2.35 ≤ w < 2.45 m",
    `${3.15 * 2.5} ≤ A < ${3.25 * 3.5} m²`,
  ]);
});

it("provides one distinct check for every incorrect entry and return choice", () => {
  const checks = Object.values(lessonChecks).flat();
  const prompts = new Set<string>();
  for (const stage of ["entry", "returnTask"] as const) {
    let count = 0;
    for (const check of checks) {
      const { choices, answer, choiceChecks } = check[stage];
      const wrong = choices.filter((choice) => choice !== answer);
      expect(Object.keys(choiceChecks ?? {}).sort()).toEqual(wrong.sort());
      for (const choice of wrong) {
        const prompt = choiceChecks?.[choice]?.trim() ?? "";
        expect(prompt.length).toBeGreaterThan(15);
        expect(prompt).not.toContain(answer);
        expect(prompt).not.toMatch(/[:;]|you (?:forgot|missed|must have|confused)/i);
        prompts.add(prompt);
        count++;
      }
    }
    expect(count).toBe(38);
  }
  expect(prompts.size).toBe(76);
});

it("checks the path, the squared length and the map scale separately", () => {
  const bridge = lessonChecks["module-10-lesson-4"][0].entry.choiceChecks;
  expect(bridge?.["47 units and 94 m"]).toMatch(/legs|path/i);
  expect(bridge?.["1,369 units and 2,738 m"]).toMatch(/square/i);
  expect(bridge?.["37 units and 39 m"]).toMatch(/each|per unit/i);
  const floor = lessonChecks["module-11-lesson-7"][0].returnTask.choiceChecks;
  expect(floor?.["7.875 < A ≤ 11.375 m²"]).toMatch(/halfway|round up/i);
  expect(floor?.["9.2925 ≤ A < 9.9125 m²"]).toMatch(/width/i);
});

it("checks matching vertices separately from the choice of congruence theorem", () => {
  const sides = lessonChecks["module-14-lesson-3"][2].returnTask.choiceChecks;
  expect(sides?.["△RST ≅ △LMN by SAS"]).toMatch(/RS.*LN/);
  expect(sides?.["△RST ≅ △LNM by SSS"]).toMatch(/third side|side pairs/i);
  const angles = lessonChecks["module-14-lesson-4"][0].entry.choiceChecks;
  expect(angles?.["△FGH ≅ △JKL by ASA"]).toMatch(/∠F|vertex F/);
  expect(angles?.["△FGH ≅ △KJL by AAS"]).toMatch(/between|join/i);
});

it("checks the final geometry calculations and the reasons for congruence", () => {
  const answers = (id: string) =>
    lessonChecks["module-" + id.replace(".", "-lesson-")].map((c) => c.confirmation?.answer);
  expect(answers("10.2")).toEqual(["Line UV"]);
  expect(answers("10.3")).toEqual(["5 only"]);
  const units = Math.hypot(15, 8);
  expect(answers("10.4")).toEqual([units + " units and " + units * 6 + " m"]);
  expect(answers("11.7")).toEqual([3.5 * 7.5 + " ≤ A < " + 4.5 * 8.5 + " cm²"]);
  expect(answers("12.6")).toEqual(["Substitute equal measures, then subtract the common measure"]);
  expect(answers("12.8")).toEqual([
    String((24 - 54) / (9 - 3)).replace("-", "−") + " L per hour",
    "y = 2x + 9 and y = −x/2 − 1",
  ]);
  expect(answers("13.2")).toEqual(["⟨−7, 4⟩ and (−5, −5)"]);
  expect(answers("14.2")).toEqual(["∠B ≅ ∠Z and △ABC ≅ △YZX"]);
  expect(answers("14.3")).toEqual([
    "△PLS ≅ △QLS by SSS",
    "∠AEB ≅ ∠CED, then SAS",
    "∠HJK ≅ ∠RTS",
  ]);
  expect(answers("14.4")).toEqual(["△ABC ≅ △QPR by ASA", "AAS with a side outside the two angles"]);
  expect(answers("14.5")).toEqual(["AB = DE and AC = DF, then hypotenuse-leg"]);
  expect(answers("14.6")).toEqual(["∠S ≅ ∠T by the theorem, then XY = YZ by the converse"]);
});
