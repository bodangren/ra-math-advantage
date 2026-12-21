import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { teacherKey } from "@/app/teacher/gradebook/[student]/teacherKey";

const read = (file: string) => readFileSync(file, "utf8");
const { activities } = JSON.parse(
  read("curriculum/skill-graph/projection/practice-v1-activity-map.json"),
);

const cases = [
  ["1.1", "(0,2),(3,8),(5,8),(7,0)", "water", "cyclist", "(0,0),(4,12),(6,12),(9,3)"],
  ["1.5", "p(-x)=p(x)", "q(-x)", "x^2+x", "x^2-x"],
  ["1.14", "(120+3n)/n", "riders", "concentration", "(40+3x)/(10+x)"],
  ["2.2", "E(x)=2(4)^x", "real", "halfway", "G(1.5)=81"],
  ["2.7", "g(x)=3x-2", "inner", "5-2x", "x<5/2"],
  ["2.8", "(-4,2)", "g(-3)", "(7,0)", "(0,7)"],
  ["2.13", "x>2", "x+1", "(1/4)^{x-1}", "x\\le-1"],
] as const;

it.each(cases)(
  "keeps the worked explanation, guided check and independent task for %s in sync",
  (id, example, support, prompt, answer) => {
    const unit = id[0];
    const folder = unit === "1" ? "unit-01-polynomial-rational" : "unit-02-exponential-logarithmic";
    const source = read(
      "curriculum/modules/" + folder + "/lesson-" + id.replace(".", "-") + "/lesson.md",
    );
    const [worked, guided, independent] = source
      .split(/^## .+\n\n### Section: text\n\n/gm)
      .slice(-4)
      .map((s) => s.trim());
    expect(worked).toContain(example);
    expect(guided).toContain(support);
    expect(independent).toContain(prompt);
    if (id === "2.7") {
      expect(independent).not.toMatch(/\\ln|logarithm/);
      expect(independent).toContain("1/\\sqrt{5-2x}");
    }
    expect(independent).not.toContain(answer);
    const key = (phaseTitle: string, text: string) =>
      teacherKey({
        topic: id,
        version: ["1.14", "2.13"].includes(id) ? 5 : 4,
        phaseTitle,
        prompts: [text],
      });
    expect(key("Independent Practice", independent)).toContain(answer);
    expect(key("Guided Practice", guided)).toBeTruthy();
    const seed = read("convex/seed/seed_lesson_" + id.replace(".", "_") + ".ts");
    for (const text of [worked, guided, independent]) expect(seed).toContain(JSON.stringify(text));
    if (id === "1.1") {
      expect(worked).toContain("](/water-volume.svg)");
      expect(read("public/water-volume.svg")).toContain("<desc");
      return;
    }
    const rows = activities.filter(
      (a: { nodeId: string; props: { content?: string } }) =>
        a.nodeId.startsWith("math.precalc.skill." + id + ".") &&
        typeof a.props.content === "string",
    );
    expect(rows.length).toBeGreaterThanOrEqual(2);
    for (const row of rows) {
      expect(row.srsEligible).toBe(false);
      expect(row.props.content).toBe(row.mode === "worked_example" ? worked : guided);
    }
  },
);

it("compares both models on the same interval and checks both inequality types", () => {
  const key = (n: number) =>
    read("curriculum/topics/unit-2-topic-2." + n + ".md").split("## Independent Practice Key")[1];
  expect(key(2)).toContain("L(1.5)=15");
  expect(key(2)).toContain("factor of 9");
  expect(key(13)).toContain("2<x<6");
  expect(key(13)).toContain("x\\le-1");
});

it.each(["1.11", "1.14", "2.1", "2.13", "2.15", "3.8", "3.10", "3.12", "3.14"])(
  "keeps the %s practice text aligned with the current lesson without granting credit",
  (id) => {
    const unit = id[0];
    const folder = ["polynomial-rational", "exponential-logarithmic", "trigonometric-polar"][
      Number(unit) - 1
    ];
    const lesson = read(
      "curriculum/modules/unit-0" +
        unit +
        "-" +
        folder +
        "/lesson-" +
        id.replace(".", "-") +
        "/lesson.md",
    );
    const [worked, guided] = lesson
      .split(/^## .+\n\n### Section: text\n\n/gm)
      .slice(-4)
      .map((s) => s.trim());
    const rows = activities.filter(
      (row: { nodeId: string; props: { content?: string } }) =>
        row.nodeId.startsWith("math.precalc.skill." + id + ".") &&
        typeof row.props.content === "string",
    );
    expect(rows.length).toBeGreaterThanOrEqual(2);
    for (const row of rows) {
      expect(row.srsEligible).toBe(false);
      expect(row.props.content).toBe(row.mode === "worked_example" ? worked : guided);
    }
  },
);
