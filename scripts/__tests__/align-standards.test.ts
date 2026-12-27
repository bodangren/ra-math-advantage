import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";

it("checks proposals separately from the saved course files and the teacher review queues", () => {
  const root = mkdtempSync(join(tmpdir(), "standards-"));
  try {
    const repo = resolve(__dirname, "../..");
    symlinkSync(join(repo, "node_modules"), join(root, "node_modules"), "dir");
    symlinkSync(join(repo, "packages"), join(root, "packages"), "dir");
    mkdirSync(join(root, "scripts"));
    symlinkSync(join(repo, "scripts/lib"), join(root, "scripts/lib"), "dir");
    const script = "scripts/align-standards.ts";
    copyFileSync(join(repo, script), join(root, script));
    const audit = join(root, "measure/skill-graph-standards-audit.md");
    mkdirSync(join(root, "measure"));
    writeFileSync(audit, "saved audit");
    const saved = new Map([[audit, "saved audit"]]);
    for (const app of ["integrated-math-1", "integrated-math-2", "math", "pre-calculus"]) {
      const dir = join(root, "apps", app);
      const base = join(repo, "apps", app);
      const relative = app === "math" ? "curriculum/im3/skill-graph" : "curriculum/skill-graph";
      const graph = join(dir, relative);
      mkdirSync(graph, { recursive: true });
      for (const file of ["draft-nodes.json", "edges.json"]) {
        copyFileSync(join(base, relative, file), join(graph, file));
      }
      for (const file of ["standard-edges.json", "standards-review-queue.json"]) {
        const original = readFileSync(join(base, relative, file), "utf8");
        writeFileSync(join(graph, file), original);
        saved.set(join(graph, file), original);
      }
      symlinkSync(join(base, "convex"), join(dir, "convex"), "dir");
      if (app === "integrated-math-1") {
        copyFileSync(
          join(base, "curriculum/lesson-practice.json"),
          join(dir, "curriculum/lesson-practice.json"),
        );
      }
      if (app === "pre-calculus")
        cpSync(
          join(base, "curriculum/source/college-board/ced-topic-index.json"),
          join(dir, "curriculum/source/college-board/ced-topic-index.json"),
        );
    }
    const run = (...args: string[]) =>
      spawnSync(process.execPath, ["--import", "tsx", script, ...args], {
        cwd: root,
        encoding: "utf8",
      });
    const refused = run("--course=im2");
    expect(refused.status).toBe(1);
    expect(refused.stderr).toContain("--review-dir");
    const review = run("--all", "--review-dir", "proposals");
    expect(review.status).toBe(0);
    expect(review.stderr).not.toContain("MISSING_REQUIRED_ALIGNMENT");
    expect(review.stderr).not.toContain("DUPLICATE_NODE_ID");
    expect(review.stderr).not.toContain("MISSING_GENERATOR");
    const report = readFileSync(join(root, "proposals", "skill-graph-standards-audit.md"), "utf8");
    expect(report).toContain("math.im1.example.13.5.022");
    expect(report).toContain(
      "math.im1.skill.1.1.translate-verbal-descriptions-into-correct-numerical-express",
    );
    expect(report).toContain("6.EE.A.1");
    expect(report).toContain("6.EE.A.2");
    expect(report).toContain("A lesson link alone cannot establish student mastery.");
    const readProposal = (course: string) =>
      JSON.parse(readFileSync(join(root, "proposals", course, "standard-edges.json"), "utf8")) as {
        nodes: {
          id: string;
          reviewStatus: string;
          exceptions?: { type: string; reason: string }[];
        }[];
        edges: { sourceId: string; targetId: string; reviewStatus: string }[];
        metadata: { alignmentStats: { missingStandards: number; exceptions: number } };
      };
    for (const course of ["im1", "im2", "im3", "precalc"]) {
      const { nodes, edges, metadata } = readProposal(course);
      expect(metadata.alignmentStats.missingStandards, course).toBe(0);
      const ids = new Set(nodes.map((n) => n.id));
      expect(ids.size).toBe(nodes.length);
      expect(nodes.some((n) => n.reviewStatus === "rejected")).toBe(false);
      expect(edges.length).toBeGreaterThan(0);
      const held = new Set(
        nodes.filter((n) => n.exceptions?.some((e) => e.type === "alignment")).map((n) => n.id),
      );
      expect(
        edges.filter((e) => held.has(e.sourceId)).map((e) => e.sourceId),
        course,
      ).toEqual([]);
      expect(metadata.alignmentStats.exceptions, course).toBe(held.size);
      expect(
        edges.every(
          (e) => ids.has(e.sourceId) && ids.has(e.targetId) && e.reviewStatus === "draft",
        ),
      ).toBe(true);
    }
    const im1 = readProposal("im1");
    const savedIM1 = JSON.parse(
      readFileSync(
        join(repo, "apps/integrated-math-1/curriculum/skill-graph/standard-edges.json"),
        "utf8",
      ),
    );
    const active = new Set(im1.nodes.map((node) => node.id));
    const skillLinks = (edges: typeof im1.edges) =>
      edges.filter(
        (edge) =>
          active.has(edge.sourceId) &&
          edge.sourceId.startsWith("math.im1.skill.") &&
          edge.reviewStatus !== "rejected" &&
          edge.targetId.startsWith("math.standard.ccss."),
      );
    expect(skillLinks(im1.edges)).toEqual(skillLinks(savedIM1.edges));
    const queue = JSON.parse(
      readFileSync(join(root, "proposals", "im1", "standards-review-queue.json"), "utf8"),
    ) as { skillId: string; standardId: string }[];
    const example = "math.im1.example.12.1.001";
    expect(queue).toContainEqual(
      expect.objectContaining({ skillId: example, standardId: "math.standard.ccss.6-ee-a-2" }),
    );
    expect(im1.edges.some((edge) => edge.sourceId === example)).toBe(false);
    expect(report).toContain(example + " — Lesson practice MP3.");
    const unlinked = im1.nodes.filter((node) =>
      node.exceptions?.some((item) => item.type === "alignment"),
    );
    const practiceTasks = im1.nodes.filter((n) =>
      /^math\.im1\.(skill|example)\.(10\.[12]|12\.[1-5]|13\.5)\./.test(n.id),
    );
    expect(practiceTasks).toHaveLength(50);
    for (const task of practiceTasks) {
      if (unlinked.includes(task)) {
        expect(report).toContain(task.id + " — Lesson practice MP");
      } else {
        expect(skillLinks(im1.edges).some((edge) => edge.sourceId === task.id)).toBe(true);
      }
    }
    for (const node of unlinked) {
      expect(im1.edges.some((e) => e.sourceId === node.id)).toBe(false);
    }
    const translation = unlinked.find((node) =>
      node.id.includes("translate-verbal-descriptions-into-correct-numerical-express"),
    );
    expect(translation?.exceptions).toContainEqual({
      type: "alignment",
      reason: expect.stringContaining("whole-number exponents"),
    });
    const pairs = new Set(im1.edges.map((edge) => [edge.sourceId, edge.targetId].join("/")));
    expect(queue.some((item) => pairs.has([item.skillId, item.standardId].join("/")))).toBe(false);
    expect(
      im1.edges.some(
        (edge) =>
          edge.sourceId ===
            "math.im1.skill.1.1.translate-verbal-descriptions-into-correct-numerical-express" &&
          ["math.standard.ccss.6-ee-a-1", "math.standard.ccss.6-ee-a-2"].includes(edge.targetId),
      ),
    ).toBe(false);
    const ap = readProposal("precalc");
    for (const [lesson, code] of [
      ["1", "hsf-if-b-4"],
      ["10", "hsf-if-c-7d"],
    ]) {
      const links = ap.edges.filter((e) =>
        e.sourceId.startsWith(`math.precalc.skill.1.${lesson}.`),
      );
      expect(new Set(links.map((e) => e.targetId))).toEqual(
        new Set([`math.standard.ccss.${code}`]),
      );
    }
    expect(run("--course", "im2", "--review-dir", "proposals").status).toBe(1);
    expect(run("--course", "im2", "--review-dir", "valid").status).toBe(0);
    expect(run("--all", "--audit-only").status).toBe(0);
    const practicesFile = join(root, "apps/integrated-math-1/curriculum/lesson-practice.json");
    const originalPractices = readFileSync(practicesFile, "utf8");
    const practices = JSON.parse(originalPractices);
    delete practices["module-12-lesson-1"].mathematicalPractice;
    writeFileSync(practicesFile, JSON.stringify(practices));
    const missingPractice = run("--course=im1", "--audit-only");
    expect(missingPractice.status).toBe(1);
    expect(missingPractice.stderr).toContain("MISSING_REQUIRED_ALIGNMENT");
    expect(missingPractice.stderr).toContain(example);
    writeFileSync(practicesFile, originalPractices);
    const savedFile = join(
      root,
      "apps/integrated-math-1/curriculum/skill-graph/standard-edges.json",
    );
    const savedGraph = JSON.parse(readFileSync(savedFile, "utf8"));
    const rejection = savedGraph.edges.find(
      (edge: { sourceId: string }) => edge.sourceId === translation?.id,
    );
    delete rejection.rationale;
    writeFileSync(savedFile, JSON.stringify(savedGraph));
    const missingReason = run("--course=im1", "--audit-only");
    expect(missingReason.status).toBe(1);
    expect(missingReason.stderr).toContain(translation!.id);
    writeFileSync(savedFile, saved.get(savedFile)!);
    expect(run("--course=im2", "--audit-only").status).toBe(0);
    const graphFile = join(root, "apps/math/curriculum/im3/skill-graph/edges.json");
    const graph = JSON.parse(readFileSync(graphFile, "utf8"));
    graph.edges = graph.edges.filter((edge: { type: string }) => edge.type !== "generated_by");
    writeFileSync(graphFile, JSON.stringify(graph));
    const missing = run("--course=im3", "--audit-only");
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain("MISSING_GENERATOR");
    for (const [path, content] of saved)
      expect(readFileSync(path, "utf8") === content, path).toBe(true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30_000);
