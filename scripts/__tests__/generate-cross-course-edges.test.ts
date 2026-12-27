import { spawnSync } from "node:child_process";
import {
  copyFileSync,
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

it("keeps saved matches and the audit intact when regeneration would change a link", () => {
  const repo = resolve(__dirname, "../..");
  const root = mkdtempSync(join(tmpdir(), "course-edges-"));
  try {
    const script = join(root, "scripts/generate-cross-course-edges.ts");
    const graph = "packages/math-content/src/knowledge-space";
    const edges = join(root, graph, "cross-course-edges.json");
    const audit = join(root, "measure/skill-graph-cross-course-equivalence-audit.md");
    mkdirSync(join(root, "scripts"));
    symlinkSync(join(repo, "scripts/lib"), join(root, "scripts/lib"), "dir");
    mkdirSync(join(root, "measure"));
    mkdirSync(join(root, graph), { recursive: true });
    copyFileSync(join(repo, "scripts/generate-cross-course-edges.ts"), script);
    for (const dir of ["node_modules", "apps"]) {
      symlinkSync(join(repo, dir), join(root, dir), "dir");
    }
    const run = (...args: string[]) =>
      spawnSync(process.execPath, ["--import", "tsx", script, ...args], {
        cwd: root,
        encoding: "utf8",
      });
    const saved = JSON.stringify([
      {
        id: "cross-course.edge.0001",
        sourceId: "old",
        targetId: "other",
        reviewStatus: "approved",
      },
    ]);
    writeFileSync(edges, saved);
    writeFileSync(audit, "prior audit");
    const refused = run();
    expect(refused.status).toBe(1);
    expect(refused.stderr).toContain("--review-dir");
    const review = join(root, "review");
    const proposed = run("--review-dir", review);
    expect(proposed.status, proposed.stderr).toBe(0);
    const output = readFileSync(join(review, "cross-course-edges.json"), "utf8");
    const rows = JSON.parse(output) as { reviewStatus: string }[];
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((edge) => edge.reviewStatus === "draft")).toBe(true);
    expect(
      readFileSync(join(review, "skill-graph-cross-course-equivalence-audit.md"), "utf8"),
    ).toContain(`**Total equivalence edges:** ${rows.length}`);
    expect(readFileSync(edges, "utf8")).toBe(saved);
    expect(readFileSync(audit, "utf8")).toBe("prior audit");
    const repeated = run("--review-dir", review);
    expect(repeated.status).toBe(1);
    expect(readFileSync(join(review, "cross-course-edges.json"), "utf8")).toBe(output);
    writeFileSync(edges, output);
    const unchanged = run();
    expect(unchanged.status, unchanged.stderr).toBe(0);
    expect(readFileSync(edges, "utf8")).toBe(output);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30_000);
