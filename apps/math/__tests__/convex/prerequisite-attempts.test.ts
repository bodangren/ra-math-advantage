// @vitest-environment node
import { it, expect, vi } from "vitest";
import {
  recordPrerequisite,
  recentPrerequisites,
  getPrerequisiteReview,
  getPrerequisiteAnswers,
} from "@/convex/study";
import type { MutationCtx } from "@/convex/_generated/server";
import type { Id } from "@/convex/_generated/dataModel";
import { links } from "@/curriculum/prerequisite-practice.json";
import lessons from "@/curriculum/prerequisite-lessons.json";
import keys from "@/curriculum/prerequisite-fields.json";
import { publicFields } from "@/lib/practice/prerequisite-fields";
type Row = Record<string, unknown>;
const userId = "student" as Id<"profiles">;
function fixture() {
  const rows: Row[] = [];
  const runQuery = vi.fn(async () =>
    ["im1", "im2", "im3", "precalc"].map((courseKey) => ({ courseKey, status: "active" })),
  );
  const ctx = {
    runQuery,
    db: {
      get: async () => ({ role: "student" }),
      insert: async (table: string, row: Row) => {
        expect(table).toBe("prerequisite_attempts");
        rows.push(row);
      },
      query(table: string) {
        expect(table).toBe("prerequisite_attempts");
        let selected = rows.slice();
        const query = {
          withIndex(_: string, where: (q: unknown) => unknown) {
            where(query);
            return query;
          },
          eq(key: string, value: unknown) {
            selected = selected.filter((row) => row[key] === value);
            return query;
          },
          order(direction: string) {
            expect(direction).toBe("desc");
            selected.reverse();
            return query;
          },
          first: async () => selected[0] ?? null,
          unique: async () => selected[0] ?? null,
          take: async (n: number) => selected.slice(0, n),
        };
        return query;
      },
    },
  } as unknown as MutationCtx;
  return { ctx, rows, runQuery };
}
const example = {
  userId,
  courseKey: "im2",
  pair: "1012>630",
  stage: "check" as const,
  attemptId: "test",
};
it("grades the IM3 reference angle, magnitude and sign independently without requiring earlier work", async () => {
  const { ctx } = fixture();
  const record = (stage: "check" | "practice" | "retry", answers: string[]) =>
    recordPrerequisite(ctx, {
      userId,
      courseKey: "im3",
      pair: "1005>840",
      stage,
      answers,
      attemptId: answers.join(" "),
    });
  const exact = ["7π/6 in quadrant III", "π/6", "√3/3", "Positive"];
  expect((await record("retry", exact))?.correct).toEqual([true, true, true, true]);
  for (const [index, value] of ["5π/6 in quadrant II", "π/3", "√3", "Negative"].entries()) {
    const answers = exact.slice();
    answers[index] = value;
    expect((await record("retry", answers))?.correct).toEqual(exact.map((_, i) => i !== index));
  }
  expect((await record("check", ["68"]))?.correct).toEqual([true]);
  expect((await record("practice", ["4", "Positive", "38"]))?.correct).toEqual([true, true, true]);
});
it("grades each field for all 139 pairs in their target course and keeps private keys on the server", async () => {
  const { ctx, rows } = fixture();
  expect(Object.keys(keys).sort()).toEqual(links.map((l) => l.from + ">" + l.to).sort());
  for (const row of links) {
    const pair = row.from + ">" + row.to;
    const courseKey = lessons.find((x) => x.code === row.target)!.course;
    for (const stage of ["check", "practice", "retry"] as const) {
      const fields = keys[pair as keyof typeof keys][stage];
      expect(fields.length, pair).toBeGreaterThan(0);
      const visible = publicFields(pair, stage);
      expect(visible).toHaveLength(fields.length);
      for (const [j, field] of fields.entries()) {
        const [label, answer, choices] = field;
        expect(visible[j].label).toBe(label);
        expect(visible[j]).not.toHaveProperty("answer");
        if (choices) {
          expect(choices).toContain(answer);
          expect(visible[j].options).toEqual([...(choices as string[])].sort());
          expect(new Set(choices as string[]).size).toBe((choices as string[]).length);
        } else expect(Number.isFinite(answer)).toBe(true);
      }
      const answers = fields.map((f) => String(f[1]));
      const args = { userId, courseKey, pair, stage, answers, attemptId: pair + stage };
      const result = await recordPrerequisite(ctx, args);
      expect(result?.correct, pair + " " + stage).toEqual(answers.map(() => true));
      expect(await recordPrerequisite(ctx, args)).toEqual(result);
      for (const [index, field] of visible.entries()) {
        const changed = answers.slice();
        changed[index] = field.options?.find((c) => c !== answers[index]) ?? "7777771";
        expect(await recordPrerequisite(ctx, { ...args, answers: changed })).toBeNull();
        const miss = await recordPrerequisite(ctx, {
          ...args,
          attemptId: args.attemptId + index,
          answers: changed,
        });
        expect(miss?.correct).toEqual(changed.map((_, j) => j !== index));
      }
    }
  }
  expect(rows.filter((r) => (r.correct as boolean[]).every(Boolean))).toHaveLength(417);
});
it("rejects wrong course, unsupported stage, incomplete and withdrawn work, and isolates history", async () => {
  const { ctx, rows, runQuery } = fixture();
  const answers = keys["1012>630"].check.map((f) => String(f[1]));
  const args = { ...example, answers };
  for (const override of [
    { courseKey: "im1" },
    { pair: "630>1012" },
    { pair: "constructor" },
    { attemptId: "" },
    { answers: [] },
    { answers: [" "] },
    { answers: [...answers, "1"] },
  ]) {
    expect(await recordPrerequisite(ctx, { ...args, ...override })).toBeNull();
  }
  runQuery.mockResolvedValueOnce([{ courseKey: "im2", status: "completed" }]);
  expect(await recordPrerequisite(ctx, args)).toBeNull();
  runQuery.mockResolvedValueOnce([]);
  expect(await recordPrerequisite(ctx, args)).toBeNull();
  expect(rows).toHaveLength(0);
  await recordPrerequisite(ctx, args);
  await recordPrerequisite(ctx, { ...args, userId: "other" as Id<"profiles"> });
  const history = await recentPrerequisites(ctx, userId, "im2");
  expect(history).toHaveLength(1);
  expect(history[0]).not.toHaveProperty("userId");
  expect(await recentPrerequisites(ctx, userId, "im1")).toEqual([]);
  const query = Reflect.get(getPrerequisiteAnswers, "_handler");
  const input = { userId, courseKey: "im2", target: "IM2.7.6" };
  const results = [{ pair: "1012>630", answers, stage: "check" }];
  expect(await query(ctx, input)).toMatchObject({ canSubmit: true, results });
  runQuery.mockResolvedValueOnce([{ courseKey: "im2", status: "completed" }]);
  expect(await query(ctx, input)).toMatchObject({ canSubmit: false, results });
  runQuery.mockResolvedValueOnce([]);
  expect(await query(ctx, input)).toBeNull();
  expect(await query(ctx, { ...input, courseKey: "im1" })).toBeNull();
});

it("matches only the six identical earlier checks across courses in the current curriculum", async () => {
  const { ctx, rows } = fixture();
  const query = Reflect.get(getPrerequisiteAnswers, "_handler");
  const targets = new Map<string, string>();
  for (const { from, to, target } of links) {
    const courseKey = lessons.find((lesson) => lesson.code === target && lesson.target)!.course;
    targets.set(target, courseKey);
    const pair = from + ">" + to;
    const answers = keys[pair as keyof typeof keys].check.map((field) => String(field[1]));
    rows.push({
      ...example,
      courseKey,
      pair,
      answers,
      correct: answers.map(() => true),
      submittedAt: to,
      _creationTime: to,
      attemptId: pair,
    });
  }
  const matches: string[] = [];
  for (const [target, courseKey] of targets) {
    const { relatedChecks } = await query(ctx, { userId, courseKey, target });
    for (const { pair, otherPair } of relatedChecks) matches.push(pair + ":" + otherPair);
  }
  // The same prompt for 745 asks for units in IM3 and total change in AP.
  // The other check for 753 asks about different roots and a repeated factor.
  expect(matches.sort()).toEqual([
    "230>237:230>655",
    "230>655:230>237",
    "680>677:680>786",
    "680>786:680>677",
    "708>709:708>755",
    "708>710:708>755",
    "708>711:708>755",
    "708>755:708>711",
    "753>760:753>872",
    "753>872:753>760",
    "780>782:780>899",
    "780>899:780>782",
    "954>767:954>960",
    "954>960:954>767",
  ]);
});

it("keeps the latest other-course check separate from this student's saved results", async () => {
  const { ctx, rows, runQuery } = fixture();
  const query = Reflect.get(getPrerequisiteAnswers, "_handler");
  const scope = { userId, courseKey: "im3", target: "IM3.1.5" };
  const read = () => query(ctx, scope);
  const current = { courseKey: "im3", status: "active" };
  const other = { courseKey: "im2", status: "completed" };
  const check = {
    ...example,
    pair: "708>711",
    answers: ["-7/2", "49/4"],
    correct: [true, true],
    submittedAt: 100,
    _creationTime: 1,
  };
  const latest = {
    ...check,
    pair: "708>709",
    answers: ["-7/2", "12"],
    correct: [true, false],
    attemptId: "new",
    submittedAt: 200,
    _creationTime: 2,
  };
  rows.push(
    check,
    latest,
    { ...check, _creationTime: 3, userId: "other" },
    { ...check, _creationTime: 4, stage: "practice" },
    { ...check, _creationTime: 5, stage: "retry" },
  );
  const relatedChecks = [
    {
      pair: "708>755",
      otherPair: "708>709",
      courseKey: "im2",
      submittedAt: 200,
      correct: [true, false],
    },
  ];
  runQuery.mockResolvedValueOnce([current, other]);
  expect(await read()).toEqual({ canSubmit: true, results: [], relatedChecks });
  expect(runQuery).toHaveBeenCalledTimes(1);
  const saved = { ...check, courseKey: "im3", pair: "708>755", attemptId: "here" };
  rows.push(saved);
  runQuery.mockResolvedValueOnce([
    { ...current, status: "completed" },
    { ...other, status: "active" },
  ]);
  expect(await read()).toMatchObject({
    canSubmit: false,
    results: [{ pair: saved.pair, answers: saved.answers, correct: saved.correct }],
    relatedChecks,
  });
  runQuery.mockResolvedValueOnce([current]);
  expect((await read()).relatedChecks).toEqual([]);
  runQuery.mockResolvedValueOnce([current, { ...other, status: "withdrawn" }]);
  expect((await read()).relatedChecks).toEqual([]);
  runQuery.mockResolvedValueOnce([other]);
  expect(await read()).toBeNull();
  runQuery.mockResolvedValueOnce([other, { ...current, status: "withdrawn" }]);
  expect(await read()).toBeNull();
});

it("does not replace a malformed latest check with an older match from another pair", async () => {
  const { ctx, rows } = fixture();
  const query = Reflect.get(getPrerequisiteAnswers, "_handler");
  const valid = {
    ...example,
    pair: "708>709",
    answers: ["-3.5", "12.25"],
    correct: [true, true],
    submittedAt: 100,
    _creationTime: 1,
  };
  rows.push(valid);
  for (const invalid of [
    { correct: [true, false] },
    { correct: [true] },
    { answers: ["", "12.25"] },
    { submittedAt: Number.NaN },
  ]) {
    rows.push({
      ...valid,
      pair: "708>711",
      attemptId: "bad",
      submittedAt: 200,
      _creationTime: 2,
      ...invalid,
    });
    const result = await query(ctx, { userId, courseKey: "im3", target: "IM3.1.5" });
    expect(result.relatedChecks).toEqual([]);
    rows.pop();
  }
});

it("keeps one latest result per older step after 24 newer attempts in any course", async () => {
  const { ctx, rows } = fixture();
  for (const courseKey of ["im1", "im2", "im3", "precalc"]) {
    const targets = new Set(
      lessons.filter((l) => l.course === courseKey && l.target).map((l) => l.code),
    );
    const pairs = links.filter((l) => targets.has(l.target)).map((l) => l.from + ">" + l.to);
    const add = (pair: string, stage: "check" | "practice" | "retry", wrong: boolean) => {
      const answers = keys[pair as keyof typeof keys][stage].map((field) => String(field[1]));
      if (wrong) answers[0] = "999";
      const row = {
        userId,
        courseKey,
        pair,
        stage,
        answers,
        correct: answers.map((_, i) => !wrong || i > 0),
        attemptId: String(rows.length),
        submittedAt: 300,
        _creationTime: rows.length + 1,
      };
      rows.push(row);
      return row;
    };
    const expected = [];
    for (const pair of pairs) {
      for (const stage of ["check", "practice", "retry"] as const) {
        add(pair, stage, stage !== "check");
        const latest = add(pair, stage, stage === "check");
        if (pair !== pairs[0] || stage !== "retry") expected.push(latest.attemptId);
      }
    }
    const newer = Array.from({ length: 24 }, () => add(pairs[0], "retry", false).attemptId);
    rows.push({
      ...rows.at(-1),
      userId: "other",
      pair: pairs[0],
      stage: "check",
      attemptId: "peer",
    });
    const read = () => recentPrerequisites(ctx, userId, courseKey);
    const report = await read();
    expect(report.slice(0, 24).map((r) => r.attemptId)).toEqual(newer.reverse());
    expect(report.slice(24).map((r) => r.attemptId)).toEqual(expected.reverse());
    expect(report.filter((r) => r.correct.includes(false))).toHaveLength(pairs.length);
    const fixed = add(pairs[0], "check", false);
    const corrected = (await read()).filter((r) => r.pair === pairs[0] && r.stage === "check");
    expect(corrected).toHaveLength(1);
    expect(corrected[0].attemptId).toBe(fixed.attemptId);
    expect(corrected[0].correct.every(Boolean)).toBe(true);
    expect(corrected[0]).not.toHaveProperty("_creationTime");
    expect(corrected[0]).not.toHaveProperty("userId");
  }
});

it("reads only recent history when it contains all attempts", async () => {
  const { ctx, rows } = fixture();
  const read = vi.spyOn(ctx.db, "query");
  for (let i = 0; i < 24; i++)
    rows.push({
      ...example,
      attemptId: String(i),
      submittedAt: i,
      answers: ["5", "7", "6"],
      correct: [true, true, true],
    });
  expect(await recentPrerequisites(ctx, userId, "im2")).toHaveLength(24);
  expect(read).toHaveBeenCalledTimes(1);
});

it("shows only the signed-in learner's latest missed fields for each course step", async () => {
  const query = Reflect.get(getPrerequisiteReview, "_handler");
  const { ctx, runQuery, rows } = fixture();
  const scope = { userId, courseKey: "im2" };
  const add = (stage: string, correct: boolean[]) => {
    rows.push({
      ...example,
      stage,
      correct,
      answers: correct.map(() => "private"),
      submittedAt: 500,
      attemptId: String(rows.length),
      _creationTime: rows.length + 1,
    });
  };
  add("check", [false, true, true]);
  add("check", [true, false, false]);
  for (let i = 0; i < 24; i++) add("check", [true, false, false]);
  const other = { ...rows[0], userId: "other" };
  rows.push(other);
  const expected = [{ pair: example.pair, stage: "check", correct: [true, false, false] }];
  expect(await query(ctx, scope)).toEqual(expected);
  expect(await query(ctx, { userId, courseKey: "im3" })).toEqual([]);
  runQuery.mockResolvedValueOnce([{ courseKey: "im2", status: "completed" }]);
  expect(await query(ctx, scope)).toEqual(expected);
  runQuery.mockResolvedValueOnce([]);
  expect(await query(ctx, scope)).toBeNull();
  add("check", [true, true, true]);
  expect(await query(ctx, scope)).toEqual([]);
  expect(rows).toHaveLength(28);
});

it("returns every unresolved stage, even after unrelated answers, and clears only a corrected stage", async () => {
  const query = Reflect.get(getPrerequisiteReview, "_handler");
  const { ctx, rows } = fixture();
  let total = 0;
  for (const courseKey of ["im1", "im2", "im3", "precalc"]) {
    const scope = { userId, courseKey };
    const targets = new Set(
      lessons.filter((l) => l.course === courseKey && l.target).map((l) => l.code),
    );
    const missed = links
      .filter((l) => targets.has(l.target))
      .flatMap((l) => {
        const pair = l.from + ">" + l.to;
        return (["check", "practice", "retry"] as const).map((stage) => ({
          pair,
          stage,
          correct: publicFields(pair, stage).map((_, i) => i !== 0),
        }));
      });
    const save = (item: (typeof missed)[number]) =>
      rows.push({
        ...scope,
        ...item,
        answers: item.correct.map(() => "private"),
        _creationTime: rows.length + 1,
        submittedAt: 1,
        attemptId: String(rows.length),
      });
    missed.forEach(save);
    total += missed.length;
    expect(await query(ctx, scope)).toEqual([...missed].reverse());
    save({ ...missed[0], correct: missed[0].correct.map(() => true) });
    expect(await query(ctx, scope)).toEqual(missed.slice(1).reverse());
  }
  expect(total).toBe(417);
});
