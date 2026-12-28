// @vitest-environment node
import { it, expect } from "vitest";
import { copyFileSync, mkdtempSync, symlinkSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

it("rejects legacy IM2 extraction before writing any inventory", () => {
  const repo = path.resolve(import.meta.dirname, "../../../..");
  const temporary = mkdtempSync(path.join(tmpdir(), "im2-extractor-"));
  try {
    const script = "scripts/extract-skill-inventory.ts";
    mkdirSync(path.join(temporary, "scripts"));
    copyFileSync(path.join(repo, script), path.join(temporary, script));
    for (const dir of ["node_modules", "packages", "scripts/lib"]) {
      symlinkSync(path.join(repo, dir), path.join(temporary, dir), "dir");
    }
    mkdirSync(path.join(temporary, "measure"));
    for (const args of [["im2"], ["--all"]]) {
      const result = spawnSync(process.execPath, ["--import", "tsx", script, ...args], {
        cwd: temporary,
        encoding: "utf8",
        timeout: 10000,
      });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("IM2 uses the reviewed source inventory");
      expect(existsSync(path.join(temporary, "apps"))).toBe(false);
      expect(existsSync(path.join(temporary, "measure/skill-graph-inventory-audit.md"))).toBe(false);
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
