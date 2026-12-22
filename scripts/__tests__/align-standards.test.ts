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
    const script = "scripts/align-standards.ts";
    copyFileSync(join(repo, script), join(root, script));
    const audit = join(root, "measure/skill-graph-standards-audit.md");
    mkdirSync(join(root, "measure"));
    writeFileSync(audit, "saved audit");
    const saved = new Map([[audit, "saved audit"]]);
    for (const app of [
      "integrated-math-1",
      "integrated-math-2",
      "integrated-math-3",
      "pre-calculus",
    ]) {
      const dir = join(root, "apps", app);
      const base = join(repo, "apps", app);
      const graph = join(dir, "curriculum/skill-graph");
      mkdirSync(graph, { recursive: true });
      for (const file of ["draft-nodes.json", "edges.json"]) {
        copyFileSync(join(base, "curriculum/skill-graph", file), join(graph, file));
      }
      for (const file of ["standard-edges.json", "standards-review-queue.json"]) {
        const original = readFileSync(join(base, "curriculum/skill-graph", file), "utf8");
        writeFileSync(join(graph, file), original);
        saved.set(join(graph, file), original);
      }
      symlinkSync(join(base, "convex"), join(dir, "convex"), "dir");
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
    expect(review.status).toBe(1);
    expect(review.stderr).toContain("MISSING_REQUIRED_ALIGNMENT");
    expect(review.stderr).not.toContain("DUPLICATE_NODE_ID");
    expect(review.stderr).not.toContain("MISSING_GENERATOR");
    const report = readFileSync(join(root, "proposals", "skill-graph-standards-audit.md"), "utf8");
    expect(report).toContain("math.im1.example.13.5.022");
    expect(report).toContain(
      "math.im1.skill.1.1.translate-verbal-descriptions-into-correct-numerical-express",
    );
    expect(report).toContain("No remaining proposal after the earlier rejection.");
    expect(report).toContain("A lesson link alone cannot establish student mastery.");
    const readProposal = (course: string) =>
      JSON.parse(readFileSync(join(root, "proposals", course, "standard-edges.json"), "utf8")) as {
        nodes: { id: string; reviewStatus: string }[];
        edges: { sourceId: string; targetId: string; reviewStatus: string }[];
        metadata: { alignmentStats: { missingStandards: number } };
      };
    for (const course of ["im1", "im2", "im3", "precalc"]) {
      const { nodes, edges, metadata } = readProposal(course);
      expect(metadata.alignmentStats.missingStandards, course).toBe(0);
      const ids = new Set(nodes.map((n) => n.id));
      expect(ids.size).toBe(nodes.length);
      expect(nodes.some((n) => n.reviewStatus === "rejected")).toBe(false);
      expect(edges.length).toBeGreaterThan(0);
      expect(
        edges.every(
          (e) => ids.has(e.sourceId) && ids.has(e.targetId) && e.reviewStatus === "draft",
        ),
      ).toBe(true);
    }
    const im1 = readProposal("im1");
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
    expect(run("--all", "--audit-only").status).toBe(1);
    expect(run("--course=im2", "--audit-only").status).toBe(0);
    const graphFile = join(root, "apps/integrated-math-3/curriculum/skill-graph/edges.json");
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
