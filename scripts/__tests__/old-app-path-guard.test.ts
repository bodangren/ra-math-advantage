import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const root = fileURLToPath(new URL("../../", import.meta.url));
const REMOVED_APPS = ["integrated-math-3"];
// See im3-move-references.md. These files keep historical paths or have a separate owner.
const KEEP_PATHS = [
  "measure/**",
  "graph.db",
  "*.log",
  "README.md",
  "packages/_template/README.md",
  "apps/math/curriculum/**/.venv/**",
  "apps/bus-math-v2/__tests__/dev/blueprint-qa/curriculum-review.test.tsx",
  "apps/bus-math-v2/app/(dev)/blueprint-qa/graph-documents.ts",
  "apps/bus-math-v2/app/(dev)/blueprint-qa/source-documents.ts",
  "scripts/audit/__tests__/fixtures/lockfile-inventory.json",
  "scripts/audit/__tests__/fixtures/w3-advisory-disposition.json",
  "scripts/audit/__tests__/fixtures/w3-drift-disposition.json",
  "scripts/audit/__tests__/fixtures/w3-in-range-targets.json",
  "scripts/audit/__tests__/fixtures/w4-framework-targets.json",
  "scripts/audit/__tests__/fixtures/w5-quality-gates.json",
  "scripts/audit/__tests__/fixtures/w5-remaining-targets.json",
];

it.each(REMOVED_APPS)("removes live workspace paths for %s and keeps course keys", (app) => {
  const result = spawnSync(
    "git",
    ["grep", "-nI", "-F", app, "--", ".", ...KEEP_PATHS.map((file) => `:(exclude,glob)${file}`)],
    { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );
  expect([0, 1], result.stderr).toContain(result.status);
  const stale = result.stdout
    .split("\n")
    .filter(
      (line) =>
        line.includes(`apps/${app}`) ||
        line.includes(`apps\\/${app}`) ||
        line.includes(`node_modules/${app}`) ||
        new RegExp(`apps["'],\\s*["']${app}["']`).test(line),
    );
  expect(stale.map((line) => line.split(":", 2).join(":"))).toEqual([]);
  expect(existsSync(join(root, "apps", app, "package.json"))).toBe(false);
});

it("keeps the existing Worker name after the workspace move", () => {
  expect(readFileSync(join(root, "apps/math/wrangler.jsonc"), "utf8")).toMatch(
    /^\s*"name":\s*"integrated-math-3",?\s*$/m,
  );
});
