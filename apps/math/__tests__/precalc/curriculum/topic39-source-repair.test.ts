import fs from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string) => fs.readFileSync("curriculum/precalc/" + file, "utf8");
const topic = read("topics/unit-3-topic-3.9.md");
const lesson = read("modules/unit-03-trigonometric-polar/lesson-3-9/lesson.md");
const sections = lesson
  .split(/^## .+\n\n### Section: text\n\n/gm)
  .slice(1)
  .map((s) => s.trim());
const [, , learn, worked, guided, independent] = sections;
const skill = "math.precalc.skill.3.9.evaluate-inverse-trigonometric-functions";

describe("Topic 3.9 inverse construction", () => {
  it("requires analytical and graphical work in period 25", () => {
    expect(topic).toContain("LO 3.9.A: Construct analytical and graphical representations");
    expect(topic).toContain("EK 3.9.A.3");
    const plan = read("unit-3-class-period-plan.md");
    expect(plan.split("\n").find((line) => line.startsWith("| 25 |"))).toMatch(/3\.9\.A.*graph/i);
    const { periods } = JSON.parse(read("implementation/class-period-packages/unit-3.json"));
    const period = periods.find((p: { periodId: string }) => p.periodId === "u03-p25");
    expect(period.competencyTarget.learningObjectiveFamily).toBe("3.9.A");
    for (const phase of ["scaffoldedExamples", "guidedPractice", "independentPractice"]) {
      expect(period.dailyPhases[phase]).toMatch(/graph/i);
    }
    expect(period.dailyPhases.independentPractice).toMatch(/teacher/i);
  });

  it.each([
    ["sin", "[-\\pi/2,\\pi/2]", "(-\\sqrt{3}/2,-\\pi/3)"],
    ["cos", "[0,\\pi]", "(-\\sqrt{3}/2,5\\pi/6)"],
    ["tan", "(-\\pi/2,\\pi/2)", "(-1/\\sqrt{3},-\\pi/6)"],
  ])(
    "constructs inverse %s and reserves a new point for independent work",
    (name, interval, point) => {
      expect(learn).toContain(`$\\${name}$ on $${interval}$`);
      expect(worked).toContain(`$y=\\arc${name} x$`);
      expect(worked).toContain(interval);
      const figure = `/inverse-${name}.svg`;
      expect(worked).toContain(`(${figure})`);
      expect(fs.readFileSync("public" + figure, "utf8")).toContain('<desc id="description">');
      for (const phase of [guided, independent]) {
        expect(phase).toContain(`\\${name}`);
        expect(phase).toMatch(/graph/i);
        expect(phase).toMatch(/range/i);
        expect(phase).toMatch(/asymptote/i);
      }
      expect(topic).toContain(point);
      expect(lesson).not.toContain(point);
    },
  );

  it("exchanges axes, excludes the tangent limits and handles either sign of y", () => {
    expect(worked).toContain("y=x");
    expect(worked).toContain("x=\\pm\\pi/2");
    expect(worked).toContain("y=\\pm\\pi/2");
    expect(lesson).not.toMatch(/always an angle in the|Point \$Q\$ is the reflection/);
    expect(independent).toContain("\\cos^{-1}(-x)");
    expect(independent).toContain("(3/5,-4/5)");
    expect(independent).toMatch(/show.*teacher/i);
    expect(independent).not.toMatch(/Hint/);
    expect(topic).toContain("(-x,|y|)");
    expect(topic).toContain("(-3/5,4/5)");
    expect(topic).toContain("\\sqrt{5}/3");
  });

  it("keeps seven lesson phases and the two teacher-reviewed draft projections in sync", () => {
    const seed = fs.readFileSync("convex/seed/precalc/seed_lesson_3_9.ts", "utf8");
    expect(sections).toHaveLength(7);
    expect(
      [...seed.matchAll(/markdown:\s*("(?:\\.|[^"\\])*")/g)].map((m) => JSON.parse(m[1])),
    ).toEqual(sections);
    expect(seed).toContain("upsertLessonPhases(ctx, lessonVersionId, phaseData, now)");
    const { blueprints } = JSON.parse(read("skill-graph/blueprints.json"));
    expect(blueprints.find((b: { nodeId: string }) => b.nodeId === skill)).toMatchObject({
      reviewStatus: "draft",
      metadata: { grading: "teacher-reviewed" },
      workedExampleSpec: { rendererProps: { content: worked } },
      guidedPracticeSpec: { rendererProps: { content: guided } },
    });
    const { activities } = JSON.parse(read("skill-graph/projection/practice-v1-activity-map.json"));
    expect(activities.filter((a: { nodeId: string }) => a.nodeId === skill)).toMatchObject([
      { mode: "worked_example", props: { content: worked }, srsEligible: false },
      { mode: "guided_practice", props: { content: guided }, srsEligible: false },
    ]);
  });
});

describe("Common Core alignment of the three inverse graphs", () => {
  const primary = "math.standard.ccss.hsf-tf-b-6";
  const support = "math.standard.ccss.hsf-bf-b-4";
  const graph = (name: string) => JSON.parse(read("skill-graph/" + name + ".json"));
  const forSkill = (row: { nodeId: string }) => row.nodeId === skill;
  it.each(["nodes", "draft-nodes", "edges", "standard-edges"])(
    "links to a single additional standard in %s",
    (name) => {
      const { nodes, edges, meta } = graph(name);
      expect(nodes.filter((n: { id: string }) => n.id === primary)).toMatchObject([
        { kind: "standard", metadata: { code: "HSF-TF.B.6" } },
      ]);
      if (meta) expect(meta.totalNodes).toEqual(nodes.length);
      if (!edges) return;
      for (const example of ["001", "002", "003"]) {
        const links = edges.filter(
          (e: { sourceId: string; type: string }) =>
            e.sourceId === "math.precalc.example.3.9." + example &&
            e.type === "aligned_to_standard",
        );
        expect(links).toHaveLength(2);
        for (const targetId of [primary, support]) {
          expect(links.find((l: { targetId: string }) => l.targetId === targetId)).toMatchObject({
            reviewStatus: "draft",
            metadata: { isPrimary: targetId === primary },
          });
        }
      }
    },
  );
  it("uses the construction standard in the teacher report without making the response eligible for practice credit", () => {
    const map = graph("projection/practice-v1-activity-map");
    const standards = [primary, support];
    expect(graph("blueprints").blueprints.find(forSkill).alignmentNodeIds).toEqual(standards);
    for (const entry of map.activities.filter(forSkill)) {
      expect(entry).toMatchObject({ alignmentNodeIds: standards, srsEligible: false });
    }
    for (const rows of [map.srsInputs, graph("projection/srs-input").inputs]) {
      expect(rows.find(forSkill).standards).toEqual(standards);
    }
    expect(map.teacherEvidence.skills.find(forSkill)).toMatchObject({
      standardsCovered: standards,
      independentPracticeReady: false,
    });
    const rows = map.teacherEvidence.standards.filter((r: { nodeIds: string[] }) =>
      r.nodeIds.includes(skill),
    );
    expect(rows.map((r: { standardId: string }) => r.standardId).sort()).toEqual([
      support,
      primary,
    ]);
    expect(rows.find((r: { standardId: string }) => r.standardId === primary)).toMatchObject({
      workedExampleCount: 1,
      guidedPracticeCount: 1,
      independentPracticeCount: 0,
    });
  });
});
