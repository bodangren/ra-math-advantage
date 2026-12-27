import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";

it("creates only missing plans and preserves all authored files", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "precalc-plans-"));
  const script = "scripts/generate-curriculum-planning.mjs";
  const index = "curriculum/source/college-board/ced-topic-index.json";
  try {
    for (const file of [script, index]) {
      const destination = path.join(root, file);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.copyFileSync(file === script ? "../pre-calculus/"+file : file.replace("curriculum/", "curriculum/precalc/"), destination);
    }
    const run = () => execFileSync(process.execPath, [script], { cwd: root });
    run();
    const folder = path.join(root, "curriculum");
    const plans = fs.readdirSync(folder, { recursive: true, encoding: "utf8" }).filter(name => name.endsWith(".md"));
    expect(plans).toHaveLength(58 + 4 + 3);
    for (const plan of plans) fs.copyFileSync(path.join("curriculum/precalc", plan), path.join(folder, plan));
    run();
    for (const plan of plans) {
      expect(fs.readFileSync(path.join(folder, plan),"utf8") === fs.readFileSync(path.join("curriculum/precalc",plan),"utf8"),plan).toBe(true);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
