import { expect, it } from "vitest";
import { MATH_COURSES } from "@math-platform/math-content/knowledge-space";
import { COURSES, getCourse, isCourseKey } from "@/lib/courses/registry";

it("links the four course keys to the graph, theme, and unit label", () => {
  expect(COURSES.map((c) => c.courseKey)).toEqual(MATH_COURSES);
  expect(COURSES.map((c) => c.title)).toEqual([
    "Integrated Math 1",
    "Integrated Math 2",
    "Integrated Math 3",
    "AP Precalculus",
  ]);
  MATH_COURSES.forEach((courseKey, index) => {
    expect(isCourseKey(courseKey)).toBe(true);
    expect(getCourse(courseKey)).toMatchObject({
      courseKey,
      sequence: index + 1,
      themeKey: courseKey,
      unitLabel: courseKey === "precalc" ? "Unit" : "Module",
      graphCourseNodeId: "math." + courseKey,
    });
  });
});

it.each(["", "IM3", "im3 ", "integrated-math-3", "xyz", "__proto__"])("rejects '%s'", (key) => {
  expect(isCourseKey(key)).toBe(false);
  expect(() => getCourse(key)).toThrow();
});
