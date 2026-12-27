import { expect, it } from "vitest";
import { seedLesson3_9 } from "@/convex/seed/precalc/seed_lesson_3_9";
import { seedLessonStandards } from "@/convex/seed/precalc/seed_lesson_standards";
import { seedStandards } from "@/convex/seed/precalc/seed_standards";
import { createHarness } from "./lesson-seed-harness";

it("keeps earlier inverse evaluations separate from the new graph tasks and links", async () => {
  const { db, rows } = createHarness();
  rows.lessons.push({ courseKey: "precalc", _id: "lesson", slug: "3-9-inverse-trig-functions" });
  rows.lesson_versions.push({
    _id: "v2",
    lessonId: "lesson",
    version: 2,
    status: "published",
    title: "Inverse Trigonometric Functions",
  });
  rows.phase_versions.push({ _id: "old", lessonVersionId: "v2", phaseNumber: 6 });
  rows.phase_sections.push({
    _id: "original",
    phaseVersionId: "old",
    sequenceOrder: 1,
    content: { markdown: "Evaluate the inverse." },
  });
  rows.lesson_responses = [{ _id: "work", phaseId: "old", response: "pi/3" }];
  rows.lesson_standards = [{ _id: "link", lessonVersionId: "v2", standardId: "existing" }];
  const previous = structuredClone(rows);
  await (seedStandards as any)._handler({ db }, {});
  const replay = async () => {
    await (seedLesson3_9 as any)._handler({ db }, {});
    await (seedLessonStandards as any)._handler({ db }, {});
  };
  await replay();
  for (const [table, original] of Object.entries(previous)) {
    expect(rows[table].slice(0, original.length)).toEqual(original);
  }
  const current = rows.lesson_versions.find((v) => v.version === 3);
  expect(current).toMatchObject({ status: "published", lessonId: "lesson" });
  expect(current?.title).not.toEqual(rows.lesson_versions[0].title);
  const phases = rows.phase_versions.filter((p) => p.lessonVersionId === current?._id);
  expect(phases).toHaveLength(7);
  const independent = phases.find((p) => p.phaseNumber === 6);
  expect(
    rows.phase_sections.find((s) => s.phaseVersionId === independent?._id)?.content,
  ).toMatchObject({
    markdown: expect.stringContaining("On paper"),
  });
  expect(rows.lesson_standards).toHaveLength(3);
  for (const code of ["HSF-TF.B.6", "HSF-BF.B.4"]) {
    const standard = rows.competency_standards.find((s) => s.code === code);
    expect(rows.lesson_standards).toContainEqual(
      expect.objectContaining({
        lessonVersionId: current?._id,
        standardId: standard?._id,
        isPrimary: code === "HSF-TF.B.6",
      }),
    );
  }
  const snapshot = structuredClone(rows);
  await replay();
  expect(rows).toEqual(snapshot);
});
