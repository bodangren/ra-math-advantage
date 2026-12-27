import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";
import { COURSE_CURRICULUM_PATHS } from "../lib/course-paths";

it.each(["im1", "im3", "precalc", "im2", "--all"] as const)(
  "keeps the saved draft and audit intact when extracting %s",
  (course) => {
    const repo = resolve(__dirname, "../..");
    const root = mkdtempSync(join(tmpdir(), "inventory-"));
    try {
      const script = "scripts/extract-skill-inventory.ts";
      mkdirSync(join(root, "scripts"));
      copyFileSync(join(repo, script), join(root, script));
      for (const dir of ["node_modules", "packages", "scripts/lib"]) {
        symlinkSync(join(repo, dir), join(root, dir), "dir");
      }
      const audit = "skill-graph-inventory-audit.md";
      mkdirSync(join(root, "measure"));
      const savedAudit = join(root, "measure", audit);
      writeFileSync(savedAudit, "saved audit");
      const saved = new Map<string, string>();
      for (const [key, dir] of Object.entries(COURSE_CURRICULUM_PATHS)) {
        const src = join(repo, dir);
        const dest = join(root, dir);
        mkdirSync(join(dest, "skill-graph"), { recursive: true });
        const file = "skill-graph/draft-nodes.json";
        const draft = readFileSync(join(src, file), "utf8");
        saved.set(join(dest, file), draft);
        writeFileSync(join(dest, file), draft);
        if (course !== key) continue;
        for (const name of readdirSync(src)) {
          if (
            name.endsWith("-class-period-plan.md") ||
            ["modules", "topics", "aleks"].includes(name)
          )
            symlinkSync(join(src, name), join(dest, name));
        }
      }
      const run = (...args: string[]) =>
        spawnSync(process.execPath, ["--import", "tsx", script, course, ...args], {
          cwd: root,
          encoding: "utf8",
        });
      const review = join(root, "review");
      const refused = run();
      expect(refused.status).toBe(1);
      if (course === "im2" || course === "--all") {
        expect(refused.stderr).toContain("IM2 uses the reviewed source inventory");
        expect(run("--review-dir", review).status).toBe(1);
        expect(existsSync(review)).toBe(false);
      } else {
        expect(refused.stderr).toContain("--review-dir");
        const auditOnly = run("--audit-only");
        expect(auditOnly.status, auditOnly.stderr).toBe(0);
        expect(auditOnly.stdout).toContain("# Skill Graph Inventory Audit");
        const proposed = run("--review-dir", review);
        expect(proposed.status, proposed.stderr).toBe(0);
        const output = join(review, course, "draft-nodes.json");
        const text = readFileSync(output, "utf8");
        const { nodes } = JSON.parse(text) as { nodes: { id: string; sourceRefs: string[] }[] };
        expect(nodes.length).toBeGreaterThan(0);
        expect(
          nodes.every((n) => n.id === "math." + course || n.id.startsWith("math." + course + ".")),
        ).toBe(true);
        expect(
          nodes.some((n) =>
            n.sourceRefs.some((ref) => ref.startsWith(COURSE_CURRICULUM_PATHS[course] + "/")),
          ),
        ).toBe(true);
        expect(readFileSync(join(review, audit), "utf8")).toContain(
          `| ${course} | ${nodes.length} |`,
        );
        expect(run("--review-dir", review).status).toBe(1);
        expect(readFileSync(output, "utf8")).toBe(text);
      }
      expect(readFileSync(savedAudit, "utf8")).toBe("saved audit");
      for (const [file, contents] of saved) expect(readFileSync(file, "utf8")).toBe(contents);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  },
  30_000,
);
