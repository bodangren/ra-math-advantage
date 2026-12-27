import { expect, it } from "vitest";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import type { QueryCtx } from "@/convex/_generated/server";
import { independentPhaseReady } from "@/convex/student";
import { LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";

const userId = "student" as Id<"profiles">;
const activity = {
  _id: "exercise",
  stableActivityId: "math.im3.lesson.1.4.example-2.independent",
  componentKey: LESSON11_COMPONENT,
} as Doc<"activities">;

function fixture() {
  const lesson = { _id: "lesson", slug: "module-1-lesson-4", unitNumber: 1, orderIndex: 4 };
  const edition = { _id: "v2", lessonId: lesson._id, version: 2, status: "published" };
  const phase = {
    _id: "target",
    lessonVersionId: edition._id,
    phaseType: "independent_practice",
    phaseNumber: 2,
    metadata: { lesson14Example: 2 },
  };
  const earlier = { ...phase, _id: "earlier", phaseType: "explore", phaseNumber: 1 };
  const section = {
    phaseVersionId: phase._id,
    sequenceOrder: 1,
    sectionType: "activity",
    content: { componentKey: activity.componentKey, activityId: activity._id },
  };
  const progress = { phaseId: earlier._id, userId, status: "completed" };
  const tables: Record<string, Record<string, unknown>[]> = {
    lessons: [lesson],
    activities: [activity],
    lesson_versions: [
      { ...edition, _id: "v1", version: 1 },
      edition,
      { ...edition, _id: "teacher", version: 3, teacherId: "teacher" },
      { ...edition, _id: "draft", version: 4, status: "draft" },
    ],
    phase_versions: [phase, earlier, { ...phase, _id: "old", lessonVersionId: "v1" }],
    phase_sections: [section],
    student_progress: [progress, { phaseId: phase._id, userId: "other", status: "completed" }],
  };
  const db = {
    get: async (id: string) =>
      [...tables.lessons, ...tables.activities].find((row) => row._id === id) ?? null,
    query: (table: string) => ({
      withIndex(_name: string, apply: (index: unknown) => void) {
        let rows = tables[table];
        const index = {
          eq(field: string, value: unknown) {
            rows = rows.filter(
              (row) =>
                (field === "content.activityId"
                  ? (row.content as { activityId: string }).activityId
                  : row[field]) === value,
            );
            return index;
          },
        };
        apply(index);
        return {
          [Symbol.iterator]: () => rows.values(),
          collect: async () => rows,
          take: async (n: number) => rows.slice(0, n),
        };
      },
    }),
  };
  const ready = (candidate = activity, example = 2, review = false) =>
    independentPhaseReady({ db } as unknown as QueryCtx, userId, "1.4", example, candidate, review);
  return { ready, tables, lesson, edition, phase, earlier, section, progress };
}

it("uses the latest shared published edition and only this learner's progress", async () => {
  const { ready, tables, progress } = fixture();
  await expect(ready()).resolves.toBe(true);
  progress.status = "skipped";
  tables.student_progress.push({ phaseId: "target", userId, status: "in_progress" });
  await expect(ready()).resolves.toBe(true);
});

it("returns false for a locked phase even if the target has started", async () => {
  const { ready, tables, earlier, progress } = fixture();
  tables.student_progress.push({ phaseId: "target", userId, status: "in_progress" });
  progress.status = "skipped";
  earlier.phaseType = "learn";
  await expect(ready()).resolves.toBe(false);
  tables.student_progress = [];
  await expect(ready()).resolves.toBe(false);
});

it.each(["completed", "skipped"])("omits a %s target", async (status) => {
  const { ready, tables } = fixture();
  tables.student_progress.push({ phaseId: "target", userId, status });
  await expect(ready()).resolves.toBeUndefined();
});

it("reopens a completed example for review only and never a skipped one", async () => {
  const { ready, tables } = fixture();
  const result = { phaseId: "target", userId, status: "completed" };
  tables.student_progress.push(result);
  await expect(ready(activity, 2, true)).resolves.toBe(true);
  result.status = "skipped";
  await expect(ready(activity, 2, true)).resolves.toBeUndefined();
});

it("requires the exact activity identity", async () => {
  const { ready } = fixture();
  await expect(ready({ ...activity, componentKey: "other" })).resolves.toBeUndefined();
  await expect(
    ready({ ...activity, stableActivityId: activity.stableActivityId?.replace("2.", "3.") }),
  ).resolves.toBeUndefined();
});

const invalid: [string, (f: ReturnType<typeof fixture>) => void][] = [
  ["another slug", ({ lesson }) => Object.assign(lesson, { slug: "module-1-lesson-5" })],
  ["another unit", ({ lesson }) => Object.assign(lesson, { unitNumber: 2 })],
  ["another lesson", ({ lesson }) => Object.assign(lesson, { orderIndex: 5 })],
  [
    "a class lesson",
    ({ lesson }) => Object.assign(lesson, { metadata: { authoringTeacherId: "teacher" } }),
  ],
  ["a duplicate lesson", ({ tables, lesson }) => tables.lessons.push({ ...lesson, _id: "copy" })],
  [
    "a duplicate edition",
    ({ tables, edition }) => tables.lesson_versions.push({ ...edition, _id: "copy" }),
  ],
  [
    "a superseded edition",
    ({ tables, edition }) => tables.lesson_versions.push({ ...edition, _id: "v5", version: 5 }),
  ],
  ["no shared edition", ({ tables }) => tables.lesson_versions.splice(0, 2)],
  ["a different example", ({ phase }) => Object.assign(phase.metadata, { lesson14Example: 3 })],
  ["guided practice", ({ phase }) => Object.assign(phase, { phaseType: "guided_practice" })],
  [
    "duplicate example metadata",
    ({ tables, phase }) => tables.phase_versions.push({ ...phase, _id: "other", phaseNumber: 3 }),
  ],
  ["duplicate phase numbers", ({ earlier }) => Object.assign(earlier, { phaseNumber: 2 })],
  ["a missing section", ({ tables }) => tables.phase_sections.pop()],
  ["a second section only", ({ section }) => Object.assign(section, { sequenceOrder: 2 })],
  ["a text section", ({ section }) => Object.assign(section, { sectionType: "text" })],
  ["another activity", ({ section }) => Object.assign(section.content, { activityId: "other" })],
  ["another component", ({ section }) => Object.assign(section.content, { componentKey: "other" })],
  ["duplicate first sections", ({ tables, section }) => tables.phase_sections.push({ ...section })],
  [
    "a repeated activity in one phase",
    ({ tables, section }) => tables.phase_sections.push({ ...section, sequenceOrder: 2 }),
  ],
  [
    "the same activity in two phases",
    ({ tables, phase, section }) => {
      tables.phase_versions.push({
        ...phase,
        _id: "other",
        phaseNumber: 3,
        metadata: { lesson14Example: 3 },
      });
      tables.phase_sections.push({ ...section, phaseVersionId: "other" });
    },
  ],
  ["duplicate progress", ({ tables, progress }) => tables.student_progress.push({ ...progress })],
];

it.each(invalid)("omits a suggestion for %s", async (_, change) => {
  const f = fixture();
  change(f);
  await expect(f.ready()).resolves.toBeUndefined();
});

function optionalExample() {
  const { ready, tables, section, phase, progress } = fixture();
  phase.metadata.lesson14Example = 7;
  tables.activities[0] = {
    ...activity,
    stableActivityId: "math.im3.lesson.1.4.example-7.independent",
  };
  const extra = {
    ...activity,
    _id: "extension" as Id<"activities">,
    stableActivityId: "math.im3.lesson.1.4.example-8.independent",
  };
  const trailing = {
    ...section,
    sequenceOrder: 2,
    content: { ...section.content, activityId: extra._id },
  };
  tables.phase_sections.push(trailing);
  tables.activities.push(extra);
  return { tables, phase, section, progress, trailing, suggest: () => ready(extra, 8) };
}

it("offers the optional exercise after the parent phase is complete", async () => {
  const { tables, suggest, progress } = optionalExample();
  progress.status = "in_progress";
  await expect(suggest()).resolves.toBe(false);
  progress.status = "completed";
  await expect(suggest()).resolves.toBe(true);
  tables.student_progress.push({ phaseId: "target", userId, status: "completed" });
  await expect(suggest()).resolves.toBe(true);
  tables.student_progress.at(-1)!.status = "skipped";
  await expect(suggest()).resolves.toBeUndefined();
});

it("omits the optional exercise with a missing, incorrect or duplicate section", async () => {
  const { tables, section, trailing, phase, suggest } = optionalExample();
  tables.phase_sections.pop();
  await expect(suggest()).resolves.toBeUndefined();
  tables.phase_sections.push(trailing, { ...trailing });
  await expect(suggest()).resolves.toBeUndefined();
  tables.phase_sections.pop();
  phase.metadata.lesson14Example = 8;
  await expect(suggest()).resolves.toBeUndefined();
  phase.metadata.lesson14Example = 7;
  Object.assign(section.content, { activityId: "different-parent" });
  await expect(suggest()).resolves.toBeUndefined();
});

it("ignores another course with the same lesson slug when selecting a question", async () => {
  const { ready, tables, lesson } = fixture();
  tables.lessons.unshift({ ...lesson, _id: "other", courseKey: "im2" });
  await expect(ready()).resolves.toBe(true);
  tables.lessons.pop();
  await expect(ready()).resolves.toBeUndefined();
});
