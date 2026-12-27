import fs from "node:fs";
import { expect, it } from "vitest";
import {
  seedLesson1_8,
  topic18IndependentMarkdown,
} from "@/convex/seed/precalc/seed_lesson_1_8";
import { topic11Db } from "../convex/topic11Db";

const read = (file: string) => fs.readFileSync("curriculum/precalc/" + file, "utf8");
const sections = read(
  "modules/unit-01-polynomial-rational/lesson-1-8/lesson.md",
)
  .split(/^## .+\n\n### Section: text\n\n/gm)
  .slice(1)
  .map((s) => s.trim());

it("shows why a numerator zero outside the original domain is not a zero of the function", () => {
  expect(sections).toHaveLength(7);
  expect(sections[2]).toContain("Find all real zeros of a rational function.");
  expect(sections[2]).toContain("Keep only solutions that belong to the original domain.");
  expect(sections[2]).toContain("mark the real zeros of both polynomials on a sign chart");
  expect(sections.join(" ")).not.toContain("1.8.A.");
  expect(sections[2]).toContain("original denominator");
  expect(sections[6]).toContain("original domain");
  const worked = sections[3];
  expect(worked).toContain("(x² - 25) / (x² + x - 30)");
  expect(worked).toContain("(x - 5)(x + 5)");
  expect(worked).toContain("(x - 5)(x + 6)");
  expect(worked).toContain("The only zero is $x = -5$");
  expect(worked).toContain("Exclude $-6$ and $5$");
  expect(worked).not.toContain("x² - 2x - 15");
  expect(sections[5]).toBe(topic18IndependentMarkdown);
});

it("keeps all seven published phase texts and the response to the original problem after a second load", async () => {
  const { ctx, rows } = topic11Db();
  const run = () => Reflect.get(seedLesson1_8, "_handler")(ctx, {});
  const { lessonVersionId } = await run();
  const phases = rows.phase_versions!.filter(
    (p) => p.lessonVersionId === lessonVersionId,
  );
  expect(phases).toHaveLength(7);
  const content = () =>
    phases.map(
      (p) =>
        rows.phase_sections!.find((s) => s.phaseVersionId === p._id)?.content
          .markdown,
    );
  expect(content()).toEqual(sections);
  const response = {
    phaseId: phases[5]._id,
    learnerId: "student",
    response: "I kept the original restrictions.",
    score: 2,
    maxScore: 4,
    rationalReview: "zeros",
    createdAt: 1,
  };
  const id = await ctx.db.insert("lesson_responses", response);
  expect((await run()).phasesCreated).toBe(0);
  expect(content()).toEqual(sections);
  expect(await ctx.db.get(id)).toMatchObject(response);
});

it("keeps the two draft activities aligned and outside spaced review", () => {
  const here = (row: { nodeId: string }) =>
    row.nodeId.startsWith("math.precalc.skill.1.8.");
  const blueprints = JSON.parse(
    read("skill-graph/blueprints.json"),
  ).blueprints.filter(here);
  expect(blueprints).toHaveLength(2);
  for (const draft of blueprints) {
    expect(draft.reviewStatus).toBe("draft");
    expect(draft.guidedPracticeSpec.hints).toEqual([sections[2]]);
    expect(draft.workedExampleSpec.rendererProps.content).toBe(sections[3]);
    expect(draft.workedExampleSpec.steps.at(-1).description).toContain(
      "The only zero is $x = -5$",
    );
  }
  const activities = JSON.parse(
    read("skill-graph/projection/practice-v1-activity-map.json"),
  ).activities.filter(here);
  expect(activities).toHaveLength(4);
  for (const activity of activities) {
    expect(activity.srsEligible).toBe(false);
    expect(activity.props.content).toBe(
      activity.mode === "worked_example" ? sections[3] : sections[4],
    );
  }
});
