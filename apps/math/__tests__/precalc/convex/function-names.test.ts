import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
describe("Convex deployment limits", () => {
  it("keeps AP module paths valid and both evidence modules in the generated API", () => {
    for (const folder of ["convex/precalc", "convex/seed/precalc"]) {
      const paths = readdirSync(folder, { recursive: true, encoding: "utf8" });
      expect(paths.filter((name) => name.endsWith(".ts") && name.includes("-"))).toEqual([]);
    }
    const api = readFileSync("convex/_generated/api.d.ts", "utf8");
    for (const name of ["learningEvidence", "selectedLearningEvidence"]) {
      expect(api).toContain(`"precalc/${name}": typeof precalc_${name}`);
    }
    expect(api).not.toContain("precalc/learning-evidence");
  });
  it("keeps registered learning evidence names within the backend limit", () => {
    const source = readFileSync("convex/precalc/learningEvidence.ts", "utf8");
    const names = [...source.matchAll(/export const (\w+) = internal(?:Query|Mutation)/g)].map(
      (match) => match[1],
    );
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((name) => name.length > 64)).toEqual([]);
  });
});
