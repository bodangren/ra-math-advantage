// @vitest-environment node
import { IM2_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im2";
import { expect, it, vi } from "vitest";
import { seedProblemFamilies } from "../../../convex/seed/seed_problem_families";
import { database, invoke } from "../../helpers/database";

const legacy = ["G-SRT.C.6", "G-SRT.C.8"];
const oldDescription =
  "Apply and prove Pythagorean identities to simplify and verify trig expressions";
const pythagorean = "step-by-step-solver:pythagorean-identities";
const unit13 = IM2_PROBLEM_FAMILIES.filter((family) => family.metadata.unit === 13);

it("repairs all five legacy Unit 13 families in place and skips a second write", async () => {
  const t = database();
  expect(unit13).toHaveLength(5);
  for (const { variantKey, ...fields } of unit13) {
    await t.db.insert("problem_families", {
      ...fields,
      problemFamilyId: variantKey,
      objectiveIds: legacy,
      description: variantKey === pythagorean ? oldDescription : fields.description,
    });
  }
  const ids = t.tables.problem_families.map((row) => row._id);
  const patch = vi.spyOn(t.db, "patch");
  await invoke(seedProblemFamilies, t.ctx, {});
  expect(t.tables.problem_families).toHaveLength(IM2_PROBLEM_FAMILIES.length);
  for (const [index, { variantKey, ...fields }] of unit13.entries()) {
    expect(await t.db.get(ids[index])).toEqual({
      _id: ids[index],
      problemFamilyId: variantKey,
      ...fields,
    });
  }
  expect(patch).toHaveBeenCalledTimes(5);
  patch.mockClear();
  await invoke(seedProblemFamilies, t.ctx, {});
  expect(patch).not.toHaveBeenCalled();
  expect(t.tables.problem_families).toHaveLength(IM2_PROBLEM_FAMILIES.length);
});

it("preserves local text and metadata and leaves other units alone", async () => {
  const t = database();
  await invoke(seedProblemFamilies, t.ctx, {});
  const rows = t.tables.problem_families;
  const trig = rows.find((row) => row.problemFamilyId === pythagorean)!;
  const custom = {
    description: "Show each step on paper.",
    displayName: "Teacher practice",
    metadata: { unit: 13, topic: "pythagorean-identities", note: "Local note" },
  };
  Object.assign(trig, custom);
  rows[0].objectiveIds = legacy;
  const before = structuredClone(rows);
  await invoke(seedProblemFamilies, t.ctx, {});
  expect(rows).toEqual(before);
  trig.objectiveIds = legacy;
  await invoke(seedProblemFamilies, t.ctx, {});
  expect(trig).toMatchObject({ ...custom, objectiveIds: ["F-TF.C.8"] });
  trig.description = oldDescription;
  await invoke(seedProblemFamilies, t.ctx, {});
  expect(trig.description).toBe(
    unit13.find((family) => family.variantKey === pythagorean)!.description,
  );
});

it("reports conflicting Unit 13 objectives without replacing any part of the record", async () => {
  const t = database();
  await invoke(seedProblemFamilies, t.ctx, {});
  const row = t.tables.problem_families.find((item) => item.problemFamilyId === pythagorean)!;
  row.description = oldDescription;
  for (const objectiveIds of [[], ["G-SRT.C.6"], [...legacy, "local"], ["F-TF.C.8", "local"]]) {
    row.objectiveIds = objectiveIds;
    const before = structuredClone(row);
    const result = await invoke(seedProblemFamilies, t.ctx, {});
    expect(result).toContainEqual({
      problemFamilyId: pythagorean,
      success: false,
      error: expect.stringMatching(/objective/i),
    });
    expect(row).toEqual(before);
  }
});

it("leaves a different family under the same key untouched", async () => {
  const t = database();
  const { variantKey, ...fields } = unit13[0];
  const id = await t.db.insert("problem_families", {
    ...fields,
    problemFamilyId: variantKey,
    componentKey: "teacher-component",
    objectiveIds: legacy,
  });
  const before = structuredClone(await t.db.get(id));
  const result = await invoke(seedProblemFamilies, t.ctx, {});
  expect(result).toContainEqual({
    problemFamilyId: variantKey,
    success: false,
    error: expect.any(String),
  });
  expect(await t.db.get(id)).toEqual(before);
});
