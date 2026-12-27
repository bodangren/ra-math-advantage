import { describe, expect, it, vi } from "vitest";
import type { MutationCtx } from "@/convex/_generated/server";
import type { Id } from "@/convex/_generated/dataModel";
import { im3Variant } from "@/convex/lib/im3_practice";
import { lookupVariantForScheduling } from "@/convex/srs/submissionSrs";
import { resolveQueueItems } from "@/convex/queue/queue";
import {
  updateObjectivePriorityHandler,
  addExtraCardsHandler,
} from "@/convex/teacher/srs_mutations";
import {
  getObjectiveProficiencyHandler,
  getTeacherClassProficiencyHandler,
} from "@/convex/objectiveProficiency";

const variantKey = "shared-key";
const objectiveId = "HSF-IF.B.6";
const teacher = {
  userId: "teacher" as Id<"profiles">,
  classId: "class" as Id<"classes">,
  objectiveId,
};
type Row = Record<string, unknown>;

function fixture() {
  const rows: Record<string, Row[]> = {
    profiles: [{ _id: "teacher", role: "teacher" }],
    classes: [{ _id: "class", teacherId: "teacher", courseKey: "im3" }],
    class_enrollments: [{ studentId: "learner", classId: "class", status: "active" }],
    activities: [{ _id: "task", componentKey: "quiz", props: {} }],
    lessons: [{ _id: "lesson", courseKey: "im3" }],
    lesson_versions: [{ _id: "edition", lessonId: "lesson" }],
    phase_versions: [{ _id: "phase", lessonVersionId: "edition" }],
    phase_sections: [
      { phaseVersionId: "phase", sectionType: "activity", content: { activityId: "task" } },
    ],
    practice_items: [{ _id: "item", activityId: "task", variantKey }],
    practice_variants: [
      { _id: "other", courseKey: "im2", variantKey, objectiveIds: ["another objective"] },
      { _id: "variant", courseKey: "im3", variantKey, objectiveIds: [objectiveId] },
    ],
    competency_standards: [{ _id: "standard", code: objectiveId }],
    objective_policies: [
      { _id: "old", standardId: "standard", courseKey: "integrated-math-3", policy: "extension" },
      { _id: "current", standardId: "standard", courseKey: "im3", policy: "supporting" },
      { _id: "foreign", standardId: "standard", courseKey: "im2", policy: "triaged" },
    ],
  };
  const patch = vi.fn();
  const insert = vi.fn();
  function query(table: string) {
    let matches = rows[table] ?? [];
    const result = {
      eq(field: string, value: unknown) {
        matches = matches.filter((row) => {
          if (field === "content.activityId") return (row.content as Row).activityId === value;
          return row[field] === value;
        });
        return result;
      },
      withIndex(_: string, where: (q: unknown) => unknown) {
        where(result);
        return result;
      },
      first: async () => matches[0] ?? null,
      unique: async () => {
        if (matches.length > 1) throw new Error("Ambiguous query");
        return matches[0] ?? null;
      },
      take: async (n: number) => matches.slice(0, n),
      collect: async () => matches,
      async *[Symbol.asyncIterator]() {
        yield* matches;
      },
    };
    return result;
  }
  const db = {
    query,
    patch,
    insert,
    get: async (tableOrId: string, id?: string) =>
      Object.values(rows)
        .flat()
        .find((row) => row._id === (id ?? tableOrId)) ?? null,
  };
  return { rows, ctx: { db } as unknown as MutationCtx, patch, insert };
}

describe("IM3 variant ownership", () => {
  it("uses the lesson to select the IM3 grading variant even when another course uses the same key", async () => {
    const { ctx } = fixture();
    expect(await im3Variant(ctx, variantKey, "task" as Id<"activities">)).toMatchObject({
      _id: "variant",
      objectiveIds: [objectiveId],
    });
  });

  it("selects the current policy when the same standard has a legacy policy", async () => {
    const { ctx, rows } = fixture();
    rows.practice_variants.shift();
    expect(await lookupVariantForScheduling(ctx, "task")).toMatchObject({
      objectiveId,
      schedulerContext: { objectivePriority: "supporting" },
    });
  });

  it("does not save a review under a key shared by two courses", async () => {
    const { ctx, rows } = fixture();
    rows.practice_variants[0].objectiveIds = [objectiveId];
    expect(await lookupVariantForScheduling(ctx, "task")).toBeNull();
  });

  it("does not reuse an unscoped review card when a key and objective exist in two courses", async () => {
    const { ctx, rows } = fixture();
    rows.practice_variants[0].objectiveIds = [objectiveId];
    const items = [{ card: { variantKey, objectiveId } }] as Parameters<
      typeof resolveQueueItems
    >[1];
    expect(await resolveQueueItems(ctx, items)).toEqual([]);
  });

  it("still schedules an original unkeyed variant with the old policy", async () => {
    const { ctx, rows } = fixture();
    rows.practice_variants.shift();
    delete rows.practice_variants[0].courseKey;
    delete rows.lessons[0].courseKey;
    rows.objective_policies.splice(1);
    expect(await lookupVariantForScheduling(ctx, "task")).toMatchObject({
      objectiveId,
      schedulerContext: { objectivePriority: "extension" },
    });
  });

  it.each([
    "foreign lesson",
    "foreign lesson without a variant",
    "foreign lesson with just an IM3 variant",
    "duplicate items",
    "mixed lessons",
    "missing phase",
    "unattached collision",
    "foreign variant",
    "duplicate IM3",
  ])("rejects a %s", async (scenario) => {
    const { ctx, rows } = fixture();
    if (scenario.startsWith("foreign lesson")) rows.lessons[0].courseKey = "im2";
    if (scenario === "foreign lesson without a variant") rows.practice_variants = [];
    if (scenario === "foreign lesson with just an IM3 variant") rows.practice_variants.shift();
    if (scenario === "duplicate items")
      rows.practice_items.push({ ...rows.practice_items[0], _id: "duplicate" });
    if (scenario === "mixed lessons") {
      rows.lessons.push({ _id: "foreignLesson", courseKey: "im2" });
      rows.lesson_versions.push({ _id: "foreignEdition", lessonId: "foreignLesson" });
      rows.phase_versions.push({ _id: "foreignPhase", lessonVersionId: "foreignEdition" });
      rows.phase_sections.push({ ...rows.phase_sections[0], phaseVersionId: "foreignPhase" });
    }
    if (scenario === "missing phase") rows.phase_versions = [];
    if (scenario === "unattached collision") rows.phase_sections = [];
    if (scenario === "foreign variant") rows.practice_variants.pop();
    if (scenario === "duplicate IM3") rows.practice_variants[0].courseKey = "im3";
    expect(await lookupVariantForScheduling(ctx, "task")).toBeNull();
    const items = [{ card: { variantKey, objectiveId } }] as Parameters<
      typeof resolveQueueItems
    >[1];
    expect(await resolveQueueItems(ctx, items)).toEqual([]);
  });

  it("excludes ambiguous cards from unscoped history", async () => {
    const { ctx, rows } = fixture();
    rows.srs_cards = [
      {
        _id: "card",
        studentId: "learner",
        variantKey,
        objectiveId,
        reps: 2,
        stability: 3,
        elapsedDays: 1,
        lapses: 0,
        createdAt: 1,
      },
    ];
    const result = await getObjectiveProficiencyHandler(ctx, { studentId: "learner" });
    expect(result.problemFamilyDetails).toEqual([]);
  });

  it("does not report a student's IM3 proficiency to an IM2 class", async () => {
    const { ctx, rows } = fixture();
    rows.classes[0].courseKey = "im2";
    rows.practice_variants.shift();
    rows.srs_cards = [
      {
        _id: "card",
        studentId: "learner",
        variantKey,
        objectiveId,
        reps: 2,
        stability: 3,
        elapsedDays: 1,
        lapses: 0,
        createdAt: 1,
      },
    ];
    expect(await getTeacherClassProficiencyHandler(ctx, { classId: "class" })).toEqual([]);
  });

  it("reads the current priority in proficiency and changes the same row", async () => {
    const { ctx, patch } = fixture();
    const result = await getObjectiveProficiencyHandler(ctx, { studentId: "learner", objectiveId });
    expect(result.priority).toBe("supporting");
    expect(
      await updateObjectivePriorityHandler(ctx, {
        ...teacher,
        courseKey: "integrated-math-3",
        priority: "essential",
      }),
    ).toEqual({ success: true });
    expect(patch).toHaveBeenCalledWith("current", { policy: "essential", priority: 0 });
  });

  it("does not change an IM3 policy from a different course's class", async () => {
    const { ctx, rows, patch } = fixture();
    rows.classes[0].courseKey = "im2";
    expect(
      await updateObjectivePriorityHandler(ctx, {
        ...teacher,
        courseKey: "integrated-math-3",
        priority: "essential",
      }),
    ).toMatchObject({ success: false });
    expect(patch).not.toHaveBeenCalled();
  });

  it("selects a practice variant from the owned course for extra cards", async () => {
    const { ctx, rows, insert } = fixture();
    rows.practice_variants[0].variantKey = "other";
    rows.practice_variants[0].objectiveIds = [objectiveId];
    expect(
      await addExtraCardsHandler(ctx, { ...teacher, studentId: "learner" as Id<"profiles"> }),
    ).toMatchObject({ success: true });
    expect(insert).toHaveBeenCalledWith("srs_cards", expect.objectContaining({ variantKey }));
  });
});
