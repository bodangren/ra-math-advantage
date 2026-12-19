// @vitest-environment node
import { it, expect } from "vitest";
import { seedModule } from "../../convex/seed/lesson_content";
import { seedLessonStandards } from "../../convex/seed/lesson_standards";
import { seedStandards } from "../../convex/seed/seed_standards";
import { database, invoke } from "../helpers/database";

const primary = { lessonSlug: "module-7-lesson-1", standardCode: "S-CP.A.2", isPrimary: true };
const supporting = { ...primary, standardCode: "S-CP.A.1", isPrimary: false };

async function fixture() {
  const t = database();
  const { lessons } = await seedModule(t.ctx, 7);
  const { lessonId, lessonVersionId } = lessons[0];
  await invoke(seedStandards, t.ctx, {});
  const standardId = t.tables.competency_standards.find(
    (s) => s.code === primary.standardCode,
  )!._id;
  const link = { lessonVersionId, standardId, isPrimary: true };
  const linkId = await t.db.insert("lesson_standards", link);
  return { ...t, lessonId, lessonVersionId, link, linkId };
}

it("reconciles every source lesson on the newest draft and preserves historical links", async () => {
  const t = await fixture();
  const published = await t.db.insert("lesson_versions", {
    lessonId: t.lessonId,
    status: "published",
    version: 3,
  });
  const publishedLink = { ...t.link, lessonVersionId: published };
  const publishedLinkId = await t.db.insert("lesson_standards", publishedLink);
  const latest = await t.db.insert("lesson_versions", {
    lessonId: t.lessonId,
    status: "draft",
    version: 4,
  });
  const obsolete = await t.db.insert("lesson_standards", { ...t.link, lessonVersionId: latest });
  const otherLesson = t.tables.lesson_versions[1]._id;
  const removed = await t.db.insert("lesson_standards", {
    ...t.link,
    lessonVersionId: otherLesson,
  });
  for (let run = 0; run < 2; run++) await seedLessonStandards(t.ctx, 7, [supporting]);
  expect(await t.db.get(t.linkId)).toMatchObject(t.link);
  expect(await t.db.get(publishedLinkId)).toMatchObject(publishedLink);
  expect(await t.db.get(removed)).toBeNull();
  expect(await t.db.get(obsolete)).toBeNull();
  const links = t.tables.lesson_standards.filter((row) => row.lessonVersionId === latest);
  expect(links).toHaveLength(1);
  expect(links[0]).toMatchObject({
    standardId: t.tables.competency_standards.find((s) => s.code === supporting.standardCode)!._id,
    isPrimary: false,
  });
});

it("updates a retained link and removes the final link from a whole unit", async () => {
  const t = await fixture();
  await seedLessonStandards(t.ctx, 7, [{ ...primary, isPrimary: false }]);
  expect(await t.db.get(t.linkId)).toMatchObject({ isPrimary: false });
  await seedLessonStandards(t.ctx, 7, []);
  expect(t.tables.lesson_standards).toHaveLength(0);
});

it.each(["published", "review", "archived"])(
  "keeps an earlier draft unchanged when the latest revision is %s",
  async (status) => {
    const t = await fixture();
    await t.db.insert("lesson_versions", { lessonId: t.lessonId, status, version: 3 });
    await expect(seedLessonStandards(t.ctx, 7, [])).rejects.toThrow("Missing draft");
    expect(await t.db.get(t.linkId)).toMatchObject(t.link);
  },
);

it("preserves a legacy draft and creates a new content revision", async () => {
  const t = await fixture();
  await t.db.patch(t.lessonVersionId, { version: 1 });
  await expect(seedLessonStandards(t.ctx, 7, [])).rejects.toThrow("Missing draft");
  const result = await seedModule(t.ctx, 7);
  expect(await t.db.get(result.lessons[0].lessonVersionId)).toMatchObject({ version: 2 });
  expect(await t.db.get(t.linkId)).toMatchObject(t.link);
});

it("does not change a shared lesson title when creating a draft after publication", async () => {
  const t = await fixture();
  await t.db.patch(t.lessonId, { title: "Published title", orderIndex: 19 });
  await t.db.patch(t.lessonVersionId, { status: "published" });
  await seedModule(t.ctx, 7);
  await seedModule(t.ctx, 7);
  expect(await t.db.get(t.lessonId)).toMatchObject({ title: "Published title", orderIndex: 19 });
});

it("rejects a tie for the newest version on both seed paths", async () => {
  const t = await fixture();
  await t.db.insert("lesson_versions", { lessonId: t.lessonId, status: "draft", version: 2 });
  await expect(seedLessonStandards(t.ctx, 7, [])).rejects.toThrow("duplicate_lesson_version");
  await expect(seedModule(t.ctx, 7)).rejects.toThrow("duplicate_lesson_version");
  expect(await t.db.get(t.linkId)).toMatchObject(t.link);
});

it.each([
  "student_progress",
  "resources",
  "activity_submissions",
  "activity_completions",
  "student_spreadsheet_responses",
])("preserves links on a draft referenced by %s", async (table) => {
  const t = await fixture();
  await t.db.insert(
    table,
    table === "student_progress" || table === "resources"
      ? { phaseId: t.tables.phase_versions[0]._id }
      : { activityId: t.tables.activities[0]._id },
  );
  await expect(seedLessonStandards(t.ctx, 7, [])).rejects.toThrow("draft_has_evidence");
  expect(await t.db.get(t.linkId)).toMatchObject(t.link);
});

it.each([
  [primary, primary],
  [primary, { ...primary, isPrimary: false }],
  [primary, { ...supporting, isPrimary: true }],
  [primary, { ...supporting, lessonSlug: "module-1-lesson-1" }],
])("rejects conflicting or out-of-unit source links", async (first, second) => {
  const t = await fixture();
  await expect(seedLessonStandards(t.ctx, 7, [first, second])).rejects.toThrow(
    "invalid_standard_links",
  );
  expect(await t.db.get(t.linkId)).toMatchObject(t.link);
});

it("preserves conflicting stored rows for review", async () => {
  const t = await fixture();
  await t.db.insert("lesson_standards", { ...t.link, isPrimary: false });
  await expect(seedLessonStandards(t.ctx, 7, [])).rejects.toThrow("duplicate_standard_link");
  expect(t.tables.lesson_standards).toHaveLength(2);
});

it("does not change links on a lesson stored in a different unit", async () => {
  const t = await fixture();
  await t.db.patch(t.lessonId, { unitNumber: 1 });
  await expect(seedLessonStandards(t.ctx, 7, [])).rejects.toThrow("wrong_lesson_unit");
  await expect(seedModule(t.ctx, 7)).rejects.toThrow("wrong_lesson_unit");
  expect(await t.db.get(t.linkId)).toMatchObject(t.link);
});

it.each(["missing", "inactive", "duplicate"])("rejects a %s catalog code", async (issue) => {
  const t = await fixture();
  if (issue === "inactive") await t.db.patch(t.link.standardId, { isActive: false });
  if (issue === "missing") await t.db.delete(t.link.standardId);
  if (issue === "duplicate")
    await t.db.insert("competency_standards", { code: primary.standardCode, isActive: true });
  await expect(seedLessonStandards(t.ctx, 7, [primary])).rejects.toThrow();
  expect(await t.db.get(t.linkId)).toMatchObject(t.link);
});
