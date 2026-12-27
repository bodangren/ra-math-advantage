import { COURSE_CURRICULUM_PATHS } from "../lib/course-paths";
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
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

it("checks all four proposals before writing and never replaces a course graph", () => {
  const repo = resolve(__dirname, "../..");
  const root = mkdtempSync(join(tmpdir(), "course-proposals-"));
  try {
    symlinkSync(join(repo, "node_modules"), join(root, "node_modules"), "dir");
    mkdirSync(join(root, "scripts"));
    symlinkSync(join(repo, "scripts/lib"), join(root, "scripts/lib"), "dir");
    const script = "scripts/generate-course-edges.ts";
    copyFileSync(join(repo, script), join(root, script));
    const run = (...args: string[]) =>
      spawnSync(process.execPath, ["--import", "tsx", script, ...args], {
        cwd: root,
        encoding: "utf8",
      });
    const folders = (["im1", "im2", "im3", "precalc"] as const).map((course) =>
      join(root, COURSE_CURRICULUM_PATHS[course], "skill-graph"),
    );
    const skill = {
      title: "Skill",
      domain: "math",
      sourceRefs: ["lesson"],
      id: "math.skill",
      kind: "skill",
      reviewStatus: "draft",
      metadata: {},
    };
    const standard = { ...skill, id: "math.standard", kind: "standard" };
    const retired = { ...skill, id: "math.retired", reviewStatus: "rejected" };
    const alignment = {
      id: "math.alignment",
      sourceId: "math.skill",
      targetId: "math.standard",
      type: "aligned_to_standard",
      weight: 1,
      confidence: "high",
      sourceRefs: ["lesson"],
      reviewStatus: "reviewed",
    };
    const write = (dir: string, name: string, value: unknown) =>
      writeFileSync(join(dir, name + ".json"), JSON.stringify(value));
    const domain = { ...skill, id: "math.domain", kind: "domain" };
    const module = {
      ...skill,
      id: "math.module",
      kind: "content_group",
      metadata: { module: "2" },
    };
    const structure = {
      ...alignment,
      id: "math.prior",
      type: "contains",
      sourceId: "math.domain",
      targetId: "math.module",
    };
    for (const dir of folders) {
      mkdirSync(dir, { recursive: true });
      write(dir, "draft-nodes", { nodes: [skill, retired] });
      write(dir, "standard-edges", { nodes: [standard], edges: [alignment] });
      write(dir, "edges", {
        nodes: [skill, retired, standard, domain, module],
        edges: [alignment],
      });
    }
    const review = join(root, "review");
    const propose = () => run("--review-dir", review);
    write(folders[0], "edges", {
      nodes: [skill, standard],
      edges: [{ ...alignment, reviewStatus: "rejected" }],
    });
    write(folders[3], "edges", {
      nodes: [skill, { ...standard, reviewStatus: "rejected" }],
      edges: [alignment],
    });
    write(folders[1], "edges", { nodes: [skill], edges: [alignment] });
    write(folders[2], "edges", { nodes: [retired], edges: [] });
    const missing = propose();
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain("IM2 DANGLING_EDGE");
    expect(missing.stderr).toContain("no active nodes");
    expect(missing.stderr).toMatch(/IM1.*MISSING_REQUIRED_ALIGNMENT.*skill/);
    expect(missing.stderr).toMatch(/PreCalc.*MISSING_REQUIRED_ALIGNMENT.*skill/);
    expect(existsSync(review)).toBe(false);
    write(folders[0], "edges", {
      edges: [],
      nodes: [
        {
          ...skill,
          exceptions: [{ type: "alignment", reason: "This example checks reasoning only." }],
        },
      ],
    });
    const lastInvalid = propose();
    expect(lastInvalid.status).toBe(1);
    expect(lastInvalid.stderr).not.toContain("IM1");
    expect(existsSync(review)).toBe(false);
    write(folders[3], "edges", {
      nodes: [skill, standard, domain, module],
      edges: [alignment, structure],
    });
    write(folders[2], "edges", {
      nodes: [skill, standard, domain, module],
      edges: [alignment, { ...structure, reviewStatus: "rejected" }],
    });
    // Adjacent lessons alone must not create a prerequisite.
    write(folders[1], "edges", {
      nodes: [
        { ...skill, metadata: { module: "2", lesson: "1" } },
        { ...skill, id: "math.next", metadata: { module: "2", lesson: "2" } },
        standard,
        domain,
        module,
        retired,
      ],
      edges: [alignment, { ...alignment, id: "math.next-link", sourceId: "math.next" }],
    });
    const saved = folders.map((dir) => readFileSync(join(dir, "edges.json"), "utf8"));
    const check = run();
    expect(check.status, check.stderr).toBe(0);
    expect(existsSync(review)).toBe(false);
    expect(run("--review-dir").status).toBe(1);
    expect(run("--invalid").status).toBe(1);
    write(folders[1], "edges", {
      nodes: [skill, standard],
      edges: [{ ...alignment, id: "math.invalid_edge", sourceRefs: [] }],
    });
    const invalid = propose();
    expect(invalid.status).toBe(1);
    expect(invalid.stderr).toContain("IM2");
    expect(invalid.stderr).toContain("edges.0.id");
    expect(invalid.stderr).toContain("edges.0.sourceRefs");
    expect(existsSync(review)).toBe(false);
    writeFileSync(join(folders[1], "edges.json"), saved[1]);
    const result = propose();
    expect(result.status, result.stderr).toBe(0);
    for (const [i, name] of ["im1", "im2", "im3", "precalc"].entries()) {
      const output = JSON.parse(readFileSync(join(review, name, "suggested-edges.json"), "utf8"));
      expect(output).toEqual(
        i === 1
          ? [
              expect.objectContaining({
                sourceId: "math.domain",
                targetId: "math.module",
                type: "contains",
                reviewStatus: "draft",
              }),
            ]
          : [],
      );
      expect(readFileSync(join(folders[i], "edges.json"), "utf8")).toBe(saved[i]);
    }
    writeFileSync(join(review, "im1", "suggested-edges.json"), "review in progress");
    expect(propose().status).toBe(1);
    expect(readFileSync(join(review, "im1", "suggested-edges.json"), "utf8")).toBe(
      "review in progress",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30_000);
