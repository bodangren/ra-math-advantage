import { describe, expect, it } from "vitest";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { lesson54Examples } from "@/curriculum/im3/lesson-5-4-revised";
import { lesson76Examples } from "@/curriculum/im3/lesson-7-6-revised";
import { lesson84Examples } from "@/curriculum/im3/lesson-8-4-revised";
import { lesson97Examples } from "@/curriculum/im3/lesson-9-7-revised";
import { lesson24Examples } from "@/curriculum/im3/lesson-2-4-revised";
import { lesson92Examples } from "@/curriculum/im3/lesson-9-2-revised";
import { lesson14Examples } from "@/curriculum/im3/lesson-1-4-revised";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import {
  seedLesson14PracticeV2,
  seedLesson15PracticeV2,
  seedLesson16PracticeV2,
  seedLesson54PracticeV2,
  seedLesson76PracticeV2,
  seedLesson97PracticeV2,
  seedLesson84PracticeV2,
  seedLesson24PracticeV2,
  seedLesson92PracticeV2,
} from "@/convex/seed/seed_lesson_1_2_practice";

type Row = Record<string, any> & { _id: string };

function makeContext(lesson = 4, worked?: number[]) {
  let nextId = 0;
  const rows: Record<string, Row[]> = {
    lesson_versions: [
      { _id: "lesson_versions:1", lessonId: "lessons:1", version: 1, status: "published" },
    ],
    phase_versions: [],
    phase_sections: [],
    activities: [],
    lesson_standards: [],
  };
  const workedNumbers =
    worked ?? (lesson === 4 ? [4, 5, 6, 7, 9, 10, 11] : [4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16]);
  const workedSlots = new Map(workedNumbers.map((phaseNumber, index) => [phaseNumber, index + 1]));
  for (let phaseNumber = 1; phaseNumber <= (lesson === 4 ? 13 : 18); phaseNumber += 1) {
    const exampleNumber = workedSlots.get(phaseNumber);
    const phaseId = `phase_versions:${phaseNumber}`;
    rows.phase_versions.push({
      _id: phaseId,
      lessonVersionId: "lesson_versions:1",
      phaseNumber,
      title: exampleNumber ? `Worked Example ${exampleNumber}` : `Legacy phase ${phaseNumber}`,
      phaseType: exampleNumber ? "worked_example" : "learn",
      estimatedMinutes: 10,
    });
    rows.phase_sections.push({
      _id: `phase_sections:${phaseNumber}`,
      phaseVersionId: phaseId,
      sequenceOrder: 1,
      sectionType: "text",
      content: { markdown: `Legacy content ${phaseNumber}` },
    });
  }
  const ctx = {
    db: {
      query(table: string) {
        const filters: Array<[string, unknown]> = [];
        const indexQuery = {
          eq(field: string, value: unknown) {
            filters.push([field, value]);
            return indexQuery;
          },
        };
        const selected = () =>
          (rows[table] ?? []).filter((row) =>
            filters.every(
              ([key, value]) =>
                (key === "content.activityId" ? row.content?.activityId : row[key]) === value,
            ),
          );
        const query = {
          withIndex(
            _index: string,
            callback: (q: { eq: (field: string, value: unknown) => unknown }) => unknown,
          ) {
            callback(indexQuery);
            return query;
          },
          take(count: number) {
            return Promise.resolve(selected().slice(0, count));
          },
          collect() {
            return Promise.resolve(selected());
          },
          unique() {
            return Promise.resolve(selected()[0] ?? null);
          },
        };
        return query;
      },
      async patch(id: string, values: Record<string, unknown>) {
        const row = Object.values(rows)
          .flat()
          .find((stored) => stored._id === id);
        if (!row) throw new Error("Missing row: " + id);
        Object.assign(row, values);
      },
      async insert(table: string, value: Record<string, unknown>) {
        const row = { ...value, _id: `${table}:new-${++nextId}` } as Row;
        rows[table] ??= [];
        rows[table].push(row);
        return row._id;
      },
    },
  };
  return { ctx, rows };
}

describe("Lesson 1.4 published practice seed", () => {
  it("adds seven ordered three-mode bundles and preserves v1 content on rerun", async () => {
    const { ctx, rows } = makeContext();
    const legacy = structuredClone({
      lesson_versions: rows.lesson_versions,
      phase_versions: rows.phase_versions,
      phase_sections: rows.phase_sections,
    });

    const versionId = await seedLesson14PracticeV2(ctx as never, "lessons:1" as never, 100);
    const firstSnapshot = structuredClone(rows);
    expect(await seedLesson14PracticeV2(ctx as never, "lessons:1" as never, 200)).toBe(versionId);

    const phases = rows.phase_versions
      .filter((row) => row.lessonVersionId === versionId)
      .sort((a, b) => a.phaseNumber - b.phaseNumber);
    expect(phases).toHaveLength(27);
    expect(phases.filter((phase) => phase.phaseType === "worked_example")).toHaveLength(7);
    expect(phases.filter((phase) => phase.phaseType === "guided_practice")).toHaveLength(7);
    expect(phases.filter((phase) => phase.phaseType === "independent_practice")).toHaveLength(7);
    expect(phases.filter((phase) => phase.metadata?.lesson14Example)).toHaveLength(21);
    expect(rows.activities.map((row) => row.stableActivityId)).toEqual([
      ...lesson14Examples.flatMap(({ number }) =>
        (["worked", "guided", "independent"] as const).flatMap((mode) => {
          if (mode === "worked") return [];
          return [`math.im3.lesson.1.4.example-${number}.${mode}`];
        }),
      ),
      "math.im3.lesson.1.4.example-8.independent",
      "math.im3.lesson.1.4.example-9.independent",
    ]);
    expect(
      rows.activities.every((activity) => activity.componentKey === "lesson-1-1-practice"),
    ).toBe(true);
    expect(rows.activities.every((activity) => activity.srsEligible === false)).toBe(true);
    expect(JSON.stringify(rows.activities)).not.toMatch(/"answer"\s*:/);
    expect(rows.lesson_versions.filter((row) => row.version === 1)).toEqual(legacy.lesson_versions);
    expect(
      rows.phase_versions.filter((row) => row.lessonVersionId === "lesson_versions:1"),
    ).toEqual(legacy.phase_versions);
    const legacyPhaseIds = new Set(legacy.phase_versions.map((phase) => phase._id));
    expect(rows.phase_sections.filter((row) => legacyPhaseIds.has(row.phaseVersionId))).toEqual(
      legacy.phase_sections,
    );
    expect(rows.phase_versions.filter((row) => row.lessonVersionId === versionId)).toEqual(
      firstSnapshot.phase_versions.filter((row) => row.lessonVersionId === versionId),
    );
  });
});

describe("Lesson 1.5 published practice seed", () => {
  it("attaches all eleven three-phase examples, preserves the original lesson, and reruns without changes", async () => {
    const { ctx, rows } = makeContext(5);
    const legacy = structuredClone(rows.phase_versions);
    const version = await seedLesson15PracticeV2(ctx as never, "lessons:1" as never, 100);
    const firstSeed = structuredClone(rows);
    expect(await seedLesson15PracticeV2(ctx as never, "lessons:1" as never, 200)).toBe(version);
    expect(rows).toEqual(firstSeed);
    expect(
      rows.phase_versions.filter(({ lessonVersionId }) => lessonVersionId !== version),
    ).toEqual(legacy);

    const revised = rows.phase_versions.filter(
      ({ lessonVersionId }) => lessonVersionId === version,
    );
    expect(revised).toHaveLength(40);
    const titledExamples = revised.filter(({ metadata }) => metadata?.lesson15Example);
    expect(titledExamples.map(({ title }) => title)).toEqual(
      Array.from({ length: 11 }, (_, index) =>
        ["Worked", "Guided", "Independent"].map((mode) => `${mode} Example ${index + 1}`),
      ).flat(),
    );
    const activitiesById = new Map(rows.activities.map((activity) => [activity._id, activity]));
    for (const { _id, metadata, phaseType } of titledExamples) {
      if (phaseType === "worked_example") continue;
      const mode = phaseType === "guided_practice" ? "guided" : "independent";
      const section = rows.phase_sections.find(({ phaseVersionId }) => phaseVersionId === _id);
      const activity = activitiesById.get(section?.content.activityId);
      expect(activity?.stableActivityId).toBe(
        `math.im3.lesson.1.5.example-${metadata.lesson15Example}.${mode}`,
      );
      expect(activity?.props.fields.length).toBeGreaterThan(2);
      expect(JSON.stringify(activity?.props)).not.toMatch(/"answer"\s*:/);
      expect(activity?.srsEligible).toBe(false);
    }
  });
});

describe("Optional independent activities", () => {
  it.each([
    [4, seedLesson14PracticeV2, 8, [7, 7]],
    [5, seedLesson15PracticeV2, 12, [4, 4, 7, 8, 8, 10, 10]],
    [6, seedLesson16PracticeV2, 6, [2, 2, 3, 3, 4, 4]],
  ] as const)(
    "adds only trailing activities to Lesson 1.%i",
    async (lesson, seed, start, parents) => {
      const { ctx, rows } = makeContext(lesson, lesson === 6 ? [4, 5, 6, 8, 9] : undefined);
      const version = await seed(ctx as never, "lessons:1" as never, 100);
      const original = structuredClone(rows.phase_versions);
      const stable = (n: number) => `math.im3.lesson.1.${lesson}.example-${n}.independent`;
      const activities = new Map(rows.activities.map((row) => [row.stableActivityId, row]));
      const additions = parents.map((parent, index) => {
        const phase = rows.phase_versions.find(
          (p) =>
            p.lessonVersionId === version &&
            p.phaseType === "independent_practice" &&
            p.metadata?.[`lesson1${lesson}Example`] === parent,
        );
        const activity = activities.get(stable(start + index))!;
        expect(activity).toMatchObject({
          componentKey: "lesson-1-1-practice",
          srsEligible: false,
          gradingConfig: { autoGrade: true, partialCredit: true },
        });
        expect(JSON.stringify(activity.props)).not.toMatch(
          /"answer"|"expectedPoints"|"canonicalAnswers"/,
        );
        expect(activity.props.prompt).not.toBe(activities.get(stable(parent))?.props.prompt);
        const links = rows.phase_sections.filter((s) => s.content.activityId === activity._id);
        expect(links).toHaveLength(1);
        expect(links[0]).toMatchObject({
          phaseVersionId: phase?._id,
          sequenceOrder: parents[index - 1] === parent ? 3 : 2,
          sectionType: "activity",
          content: { componentKey: activity.componentKey },
        });
        const skill = credit.assigned[`1.${lesson}-${parent}` as keyof typeof credit.assigned];
        expect(
          rows.practice_variants.find((v) => v.variantKey === stable(start + index))?.objectiveIds,
        ).toEqual([skill]);
        expect(rows.practice_items.filter((v) => v.activityId === activity._id)).toMatchObject([
          { variantKey: stable(start + index) },
        ]);
        return links[0];
      });
      const existing = rows.phase_sections.filter((section) => !additions.includes(section));
      rows.phase_sections = structuredClone(existing);
      await seed(ctx as never, "lessons:1" as never, 200);
      expect(rows.phase_versions).toEqual(original);
      expect(rows.phase_sections.slice(0, existing.length)).toEqual(existing);
      expect(rows.phase_sections).toHaveLength(existing.length + parents.length);
      const snapshot = structuredClone(rows);
      await seed(ctx as never, "lessons:1" as never, 300);
      expect(rows).toEqual(snapshot);
    },
  );

  it.each(["activity", "section", "prompt", "grading"])(
    "rejects a damaged or duplicate extension %s",
    async (field) => {
      const { ctx, rows } = makeContext();
      const seed = () => seedLesson14PracticeV2(ctx as never, "lessons:1" as never, 100);
      await seed();
      const activity = rows.activities.find(
        (a) => a.stableActivityId === "math.im3.lesson.1.4.example-8.independent",
      )!;
      const section = rows.phase_sections.find((s) => s.content.activityId === activity._id)!;
      if (field === "activity") rows.activities.push({ ...activity, _id: "duplicate" });
      if (field === "section")
        rows.phase_sections.push({ ...section, _id: "duplicate", sequenceOrder: 4 });
      if (field === "prompt") activity.props.prompt = "Another problem";
      if (field === "grading") activity.gradingConfig.autoGrade = false;
      await expect(seed()).rejects.toThrow(/duplicate|conflict/i);
    },
  );
});

describe("Teacher checks after an authored activity", () => {
  it.each([
    ["5.4", seedLesson54PracticeV2, 9, lesson54Examples, 7, /cancel/i, /shift/i, /derive/i],
    [
      "7.6",
      seedLesson76PracticeV2,
      7,
      lesson76Examples,
      6,
      /intersect/i,
      /excluded input/i,
      /both problems/i,
    ],
    [
      "9.7",
      seedLesson97PracticeV2,
      4,
      lesson97Examples,
      3,
      /every solution/i,
      /reflect/i,
      /period/i,
    ],
    ["8.4", seedLesson84PracticeV2, 8, lesson84Examples, 2, /mean/i, /mean/i, /break-even/i],
  ] as const)(
    "keeps the %s teacher task separate from the existing score",
    async (lesson, seed, count, examples, number, worked, guided, independent) => {
      const { ctx, rows } = makeContext();
      rows.phase_versions = Array.from({ length: count }, (_, i) => ({
        _id: "old-" + i,
        lessonVersionId: "lesson_versions:1",
        phaseNumber: i + 1,
        title: "Worked Example " + (i + 1),
        phaseType: "worked_example",
        estimatedMinutes: 5,
      }));
      rows.phase_sections = [];
      const seedAll = () => seed(ctx as never, "lessons:1" as never, 100);
      const version = await seedAll();
      const phases = rows.phase_versions.filter((p) => p.lessonVersionId === version);
      expect(phases).toHaveLength(count * 3);
      const batch = phases.slice(3 * (number - 1), 3 * number);
      const additions = batch.map((p, i) => {
        const sections = rows.phase_sections.filter((s) => s.phaseVersionId === p._id);
        if (i > 0) expect(sections[0].sectionType).toBe("activity");
        // The teacher check stays at its original position, before the optional questions.
        const expected = lesson === "8.4" ? [9, 10] : lesson === "7.6" ? [8] : [];
        const extra = i === 2 ? expected.length : 0;
        const teacher = sections[sections.length - extra - 1];
        expect(teacher.sectionType).toBe("text");
        expect(teacher.sequenceOrder).toBe(sections.length - extra);
        expect(teacher.content.markdown).toMatch([worked, guided, independent][i]);
        if (i > 0) expect(teacher.content.markdown).toContain("teacher");
        if (extra) {
          expect(teacher.sequenceOrder).toBe(2);
          expect(
            sections
              .slice(2)
              .map(
                (s) =>
                  rows.activities.find((a) => a._id === s.content.activityId)?.stableActivityId,
              ),
          ).toEqual(
            expected.map((n) => "math.im3.lesson." + lesson + ".example-" + n + ".independent"),
          );
        }
        return teacher;
      });
      if (lesson === "5.4") {
        expect(additions[0].content.markdown).toContain("(1-r)S_n");
        expect(additions[0].content.markdown).toContain("r=1");
        expect(additions[2].content.markdown).not.toContain("(1-r)S_n");
      }
      const activityId = rows.phase_sections.find(
        (section) => section.phaseVersionId === batch[2]._id && section.sectionType === "activity",
      )!.content.activityId;
      const practice = examples[number - 1]!.independent;
      const answers = Object.fromEntries(practice.fields.map((field) => [field.id, "8"]));
      const parts = gradeLesson11Practice(practice, answers, true);
      rows.activity_submissions = [
        {
          _id: "activity_submissions:test",
          userId: "profiles:test",
          activityId,
          submissionData: {
            contractVersion: "practice.v1",
            activityId,
            mode: "independent_practice",
            status: "graded",
            attemptNumber: 1,
            submittedAt: new Date(50).toISOString(),
            answers,
            parts,
          },
          score: parts.filter((part) => part.isCorrect).length,
          maxScore: parts.length,
          attemptOrdinal: 1,
          createdAt: 50,
          submittedAt: 50,
          gradedAt: 50,
          updatedAt: 50,
        },
      ];
      const saved = structuredClone(rows.activity_submissions);
      const activitySnapshot = structuredClone(rows.activities);
      const versionSnapshot = structuredClone(rows.lesson_versions);
      const original = rows.phase_sections.filter((s) => !additions.includes(s));
      rows.phase_sections = [...original];
      await seedAll();
      expect(rows.phase_sections.slice(0, original.length)).toEqual(original);
      const snapshot = structuredClone(rows.phase_sections);
      await seedAll();
      expect(rows.phase_sections).toEqual(snapshot);
      expect(rows.activities).toEqual(activitySnapshot);
      expect(rows.activity_submissions).toEqual(saved);
      expect(rows.lesson_versions).toEqual(versionSnapshot);
      expect(rows.phase_sections).toHaveLength(original.length + 3);
      rows.phase_sections.at(-1)!.content.markdown = "Changed by a teacher";
      await expect(seedAll()).rejects.toThrow(/conflicts/);
    },
  );
});

describe.each([
  {
    lesson: "2.4",
    examples: lesson24Examples,
    load: seedLesson24PracticeV2,
    guidedText: "second product to subtract",
    independentText: "second product to subtract",
    oldPrompts: {
      guided: String.raw`Use polynomial long division to simplify $(x^2+6x-112)\div(x-8)$. Enter the first quotient term, the product you subtract, the new row after subtraction, and the second quotient term. Then enter the expanded quotient, remainder, and restriction from the original divisor.`,
      independent: String.raw`Use polynomial long division to simplify $(n^2+7n+10)\div(n+5)$. Enter the first quotient term, the product you subtract, the new row after subtraction, and the second quotient term. Then enter the expanded quotient, remainder, and restriction from the original divisor.`,
    },
  },
  {
    lesson: "9.2",
    examples: lesson92Examples,
    load: seedLesson92PracticeV2,
    guidedText: "The adjacent leg is $15$ units long.",
    independentText: "The hypotenuse is $9$ units long.",
    oldPrompts: {
      guided: String.raw`Use Worksheet #7. In a right triangle, angle $A$ is acute and $\tan A=\frac{8}{15}$. Identify the opposite and adjacent leg lengths from the ratio. Find the hypotenuse. Then find the five remaining trigonometric functions.`,
      independent: String.raw`Use Worksheet #10. In a right triangle, angle $B$ is acute and $\sin B=\frac{4}{9}$. Find the other leg. Then find the five remaining trigonometric functions. Give exact values.`,
    },
  },
])(
  "Lesson $lesson Example 2 directions",
  ({ lesson, examples, load, oldPrompts, guidedText, independentText }) => {
    async function seeded() {
      const { ctx, rows } = makeContext(4, lesson === "2.4" ? [4, 5, 6, 8, 9] : undefined);
      const seed = (time: number) => load(ctx as never, "lessons:1" as never, time);
      await seed(100);
      const activity = (mode: keyof typeof oldPrompts) =>
        rows.activities.find(
          (row) => row.stableActivityId === "math.im3.lesson." + lesson + ".example-2." + mode,
        )!;
      return { seed, rows, activity };
    }

    it("updates the exact previous wording on both original activities and preserves all saved work", async () => {
      const { rows, seed, activity } = await seeded();
      const guided = activity("guided");
      const independent = activity("independent");
      expect(guided.props.prompt).toContain(guidedText);
      expect(independent.props.prompt).toContain(independentText);
      rows.activity_submissions = (["guided", "independent"] as const).map((mode) => {
        const activityId = activity(mode)._id;
        const practice = examples[1]![mode];
        const answers = Object.fromEntries(practice.fields.map((field) => [field.id, "8"]));
        const parts = gradeLesson11Practice(practice, answers, true);
        return {
          _id: "activity_submissions:" + mode,
          activityId,
          userId: "profiles:test",
          score: parts.filter((part) => part.isCorrect).length,
          maxScore: parts.length,
          attemptOrdinal: 1,
          createdAt: 125,
          updatedAt: 125,
          submittedAt: 125,
          gradedAt: 125,
          submissionData: {
            contractVersion: "practice.v1",
            activityId,
            mode: mode + "_practice",
            status: "graded",
            attemptNumber: 1,
            submittedAt: new Date(125).toISOString(),
            answers,
            parts,
          },
        };
      });
      const expected = structuredClone(rows);
      for (const mode of ["guided", "independent"] as const) {
        const current = activity(mode);
        expected.activities.find((row) => row._id === current._id)!.updatedAt = 200;
        current.props = { ...current.props, prompt: oldPrompts[mode] };
      }
      await seed(200);
      expect(rows).toEqual(expected);
      await seed(300);
      expect(rows).toEqual(expected);
    });

    it.each([
      "prompt",
      "stored field",
      "component",
      "SRS flag",
      "grading",
      "approval",
      "duplicate",
      "other example",
    ])("rejects conflicting %s data without replacing it", async (conflict) => {
      const { seed, rows, activity } = await seeded();
      const row =
        conflict === "other example"
          ? rows.activities.find(
              (candidate) =>
                candidate.stableActivityId === "math.im3.lesson." + lesson + ".example-1.guided",
            )!
          : activity("guided");
      row.props = { ...row.props, prompt: oldPrompts.guided };
      if (conflict === "prompt") row.props.prompt += " Teacher revision.";
      if (conflict === "stored field") row.props.fields = row.props.fields.slice(1);
      if (conflict === "component") row.componentKey = "fill-in-the-blank";
      if (conflict === "SRS flag") row.srsEligible = true;
      if (conflict === "grading") row.gradingConfig.partialCredit = false;
      if (conflict === "approval") row.approval = { status: "approved" };
      if (conflict === "duplicate") rows.activities.push({ ...row, _id: "activities:duplicate" });
      const expected = structuredClone(rows);
      await expect(seed(200)).rejects.toThrow(/conflicts|duplicate/i);
      expect(rows).toEqual(expected);
    });
  },
);
