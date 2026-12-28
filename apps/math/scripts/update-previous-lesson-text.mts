/**
 * Writes convex/seed/previous-lesson-text.json. The seed replaces a stored lesson section only
 * if its text is equal to the text in this file. Run this script after the last text change:
 *
 *   npx tsx scripts/update-previous-lesson-text.mts [release commit]
 *
 * The default commit is the deployed release. The script reads it with `git archive`. It does
 * not change the repository or the index.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

type Lesson = { slug: string; phases: { title: string; sections: string[] }[] };
const app = resolve(import.meta.dirname, "..");
const root = resolve(app, "../..");
const release = process.argv[2] ?? "da62dcca8";
if (!/^[0-9a-f]{7,40}$/.test(release)) throw new Error("Give a commit ID.");

async function lessons(folder: string, course: string): Promise<Lesson[]> {
  const file = join(folder, "convex/seed", course, "catalog.ts");
  const catalog = await import(pathToFileURL(file).href);
  return catalog.lessons;
}

const copy = mkdtempSync(join(tmpdir(), "lesson-text-"));
try {
  const archive = execFileSync(
    "git",
    [
      "archive",
      release,
      ...["convex/seed", "curriculum/im1", "curriculum/im2", "lib", "package.json"].map(
        (path) => "apps/math/" + path,
      ),
    ],
    { cwd: root, maxBuffer: 1 << 30 },
  );
  execFileSync("tar", ["-x", "-C", copy], { input: archive });
  symlinkSync(join(root, "node_modules"), join(copy, "node_modules"));

  const previous: Record<string, Record<string, Record<string, string>>> = {};
  let changed = 0;
  for (const course of ["im1", "im2"]) {
    previous[course] = {};
    const current = new Map((await lessons(app, course)).map((row) => [row.slug, row]));
    for (const { slug, phases } of await lessons(join(copy, "apps/math"), course)) {
      const now = current.get(slug);
      if (!now || now.phases.length !== phases.length) {
        console.warn(`${course}/${slug}: the lesson structure changed. Update it by hand.`);
        continue;
      }
      phases.forEach((phase, index) => {
        const next = now.phases[index];
        if (
          phase.title !== next.title ||
          phase.sections.length !== 1 ||
          next.sections.length !== 1
        ) {
          console.warn(`${course}/${slug}, section ${index + 1}: the structure changed.`);
          return;
        }
        if (phase.sections[0] === next.sections[0]) return;
        // The seed changes these paths before it stores the text.
        (previous[course][slug] ??= {})[index + 1] = phase.sections[0].replaceAll(
          "/curriculum/module-",
          `/curriculum/${course}/module-`,
        );
        changed++;
      });
    }
  }
  writeFileSync(
    join(app, "convex/seed/previous-lesson-text.json"),
    JSON.stringify(previous, null, 2) + "\n",
  );
  console.log(`Wrote ${changed} earlier sections from ${release}.`);
} finally {
  rmSync(copy, { recursive: true, force: true });
}
