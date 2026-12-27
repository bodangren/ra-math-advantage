import { statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { MATH_COURSES } from "@math-platform/math-content/knowledge-space";
import { COURSE_CURRICULUM_PATHS, courseCurriculumPath } from "../lib/course-paths";

const root = fileURLToPath(new URL("../../", import.meta.url));

it("uses the IM3 curriculum in the unified app", () => {
  expect(courseCurriculumPath("im3")).toBe("apps/math/curriculum/im3");
});

it.each(MATH_COURSES)("locates the saved graph for %s", (course) => {
  const directory = courseCurriculumPath(course);
  expect(directory).toBe(COURSE_CURRICULUM_PATHS[course]);
  expect(statSync(join(root, directory, "skill-graph/nodes.json")).isFile()).toBe(true);
});
