// @vitest-environment node
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

it("validates each IM3 lesson once when practice helpers share its seed", () => {
  const script = fileURLToPath(new URL("../../scripts/validate-seed-integrity.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [script], { encoding: "utf8" });
  expect(result.status, result.stdout + result.stderr).toBe(0);
  expect(result.stdout).toMatch(/Lesson seeds scanned:\s+52\b/);
  expect(result.stdout).toContain("All seed data cross-references are valid");
});
