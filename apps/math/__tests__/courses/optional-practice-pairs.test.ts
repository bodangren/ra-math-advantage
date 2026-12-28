import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { links } from "@/curriculum/prerequisite-practice.json";
import { lessonChecks as early } from "@/lib/courses/im1/lesson-checks-1-5";
import { lessonChecks as middle } from "@/lib/courses/im1/lesson-checks-6-9";
import { lessonChecks as later } from "@/lib/courses/im1/lesson-checks-10-14";
import { lessonChecks as IM2 } from "@/lib/courses/im2/lesson-checks";
import { lessonChecks as IM3 } from "@/lib/lesson-checks";
import { lessonChecks as APPC } from "@/lib/precalc/lesson-checks";

it("matches each optional check to its practice in the teacher report", () => {
  const html = readFileSync("../../outputs/hs-curriculum-review.html", "utf8");
  const raw = html.split("    const prerequisiteLinks = ")[1].split(/\n    \];/)[0];
  const pairs: [number, number, number, string, ...string[]][] = JSON.parse(
    (raw + "]").replace(/,(?=\s*\])/g, ""),
  );
  const courses = { IM1: { ...early, ...middle, ...later }, IM2, IM3, APPC };
  const checks = Object.entries(courses).flatMap(([course, lessons]) =>
    Object.entries(lessons).flatMap(([slug, items]) => {
      const lesson = slug.replace(/^module-(\d+)-lesson-(\d+)$/, "$1.$2");
      return items.map((item) => ({
        label: `${course} ${lesson} · ${item.title}`,
        path: item.savedPracticePath,
      }));
    }),
  );

  const apChecks: Record<string, string> = {
    "879-880": "lesson/1.8/checks/879?from=880",
    "800-904": "lesson/2.13/checks/904",
    "911-913": "lesson/3.2/checks/911?from=913",
  };
  let matched = 0;
  for (const [from, to, , , ...labels] of pairs) {
    const link = links.find((row) => row.from === from && row.to === to)!;
    const course = link.target.split(".")[0];
    for (const label of labels) {
      const key = `${from}-${to}`;
      const expected = label.startsWith(course + " ") ? "prerequisites?pair=" + key : apChecks[key];
      expect(expected, label).toBeDefined();
      const found = checks.filter((check) => check.label === label);
      expect(found, label).toHaveLength(1);
      expect(found[0].path, label).toBe(expected);
      matched++;
    }
  }
  expect(matched).toBe(141);
  expect(checks.filter((check) => check.path !== undefined)).toHaveLength(matched);
});
