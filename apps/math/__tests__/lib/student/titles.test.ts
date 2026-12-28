import { expect, it } from "vitest";
import { metadata } from "@/app/layout";
import { lessonPageTitle } from "@/lib/student/page-title";
import { moduleTitle } from "@/lib/student/module-title";

it("gives each lesson tab its own title", () => {
  expect(metadata.title).toMatchObject({ template: "%s · RA Math Advantage" });
  expect(lessonPageTitle("im3", "module-6-lesson-2")).toBe("Lesson 6.2 · Integrated Math 3");
  expect(lessonPageTitle("im1", "module-10-lesson-1")).toBe("Lesson 10.1 · Integrated Math 1");
  expect(lessonPageTitle("precalc", "3.10")).toBe("Topic 3.10 · AP Precalculus");
  expect(lessonPageTitle("precalc", "3-10-polar")).toBe("Topic 3.10 · AP Precalculus");
  expect(lessonPageTitle("im3", "my-activity")).toBe("Lesson · Integrated Math 3");
  expect(lessonPageTitle("other", "1.1")).toBe("Lesson");
});

it("names every module and never shows the stored unit number as a name", () => {
  for (const [course, count] of [
    ["im1", 14],
    ["im2", 13],
    ["im3", 9],
    ["precalc", 4],
  ] as const)
    for (let number = 1; number <= count; number++)
      expect(moduleTitle(course, number, `Unit ${number}`)).toMatch(/^(?!Unit \d)\S/);
  expect(moduleTitle("im1", 99, "Unit 99")).toBeUndefined();
  expect(moduleTitle("im1", 99, "Class project")).toBe("Class project");
});
