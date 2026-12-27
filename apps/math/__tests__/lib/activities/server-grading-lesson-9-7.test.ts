import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lesson97Examples } from "@/curriculum/im3/lesson-9-7-revised";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";

describe("Lesson 9-7 inverse trigonometric functions", () => {
  it.each([
    [1, "guided", "guided-1-degrees", "30°", "330°"],
    [1, "independent", "independent-2-degrees", "−60°", "300°"],
    [1, "independent", "independent-2-radians", "-pi/3", "-60°"],
    [2, "independent", "independent-14-value", "0.20", "0.20°"],
    [3, "guided", "guided-19-angle", "53.13°", "126.87°"],
    [3, "independent", "independent-22-angle", "161.81°", "198.19°"],
    [4, "guided", "guided-31-angle", "48.2°", "41.8°"],
    [4, "independent", "independent-32-angle", "26.6°", "63.4°"],
    [4, "independent", "independent-32-bearing", "east", "west"],
  ] as const)("checks %s %s field %s independently", (n, mode, id, good, bad) => {
    const practice = lesson97Examples[n - 1][mode];
    const correct = (answer: string) =>
      gradeLesson11Practice(practice, { [id]: answer }, true)
        .filter((p) => p.isCorrect)
        .map((p) => p.partId);
    expect(correct(good)).toEqual([id]);
    expect(correct(bad)).toEqual([]);
  });
  it("specifies the principal solution, symmetric door gap and bearing reference", () => {
    const notes = readFileSync("curriculum/im3/modules/module-9-lesson-7", "utf8");
    expect(notes).toContain("6 − 6 cos θ = 2");
    expect(notes).toContain("48.2°");
    expect(notes).toContain("26.6° east of south");
    expect(lesson97Examples[2].worked.split("\n")[0]).toContain("principal");
    expect(lesson97Examples[3].independent.prompt).toContain("from south");
  });
});
