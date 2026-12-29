// @vitest-environment node
import { expect, it } from "vitest";
import type { MutationCtx } from "@/convex/_generated/server";
import type { Id } from "@/convex/_generated/dataModel";
import { recordIm3SkillAttempt, recentIm3SkillAttempts } from "@/convex/study";
import { im3SkillSets, publicProblem } from "@/lib/practice/im3-skills";
type Row = Record<string, unknown>;
const userId = "learner" as Id<"profiles">;
const input = {
  userId,
  attemptId: "request-1",
  id: im3SkillSets[0].id,
  form: 0,
  version: publicProblem(im3SkillSets[0].id, 0)!.version,
  answers: ["-1", "-10", "200"],
};
function fixture() {
  const rows: Row[] = [];
  const ctx = {
    db: {
      query(table: string) {
        expect(table).toBe("im3_skill_attempts");
        let matched = [...rows];
        const query = {
          eq(field: string, value: unknown) {
            matched = matched.filter((row) => row[field] === value);
            return query;
          },
          withIndex(_: string, where: (q: unknown) => unknown) {
            where(query);
            return query;
          },
          order(order: string) {
            if (order === "desc") matched.reverse();
            return query;
          },
          take: async (n: number) => matched.slice(0, n),
          first: async () => matched[0] ?? null,
          unique: async () => matched[0] ?? null,
        };
        return query;
      },
      insert: async (table: string, value: Row) => {
        expect(table).toBe("im3_skill_attempts");
        rows.push({ ...value, _creationTime: rows.length + 1, _id: "row-" + rows.length });
      },
    },
  } as unknown as MutationCtx;
  return { ctx, rows };
}
it("saves exact attempts once per student and retains each changed response", async () => {
  const { ctx, rows } = fixture();
  const original = await recordIm3SkillAttempt(ctx, input);
  expect(original?.correct).toEqual([true, false, true]);
  expect(await recordIm3SkillAttempt(ctx, input)).toEqual(original);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ form: 0, version: expect.any(Number) });
  expect(rows[0].version).toBe(input.version);
  const corrected = { ...input, answers: ["-1", "10", "200"] };
  expect(await recordIm3SkillAttempt(ctx, corrected)).toBeNull();
  await recordIm3SkillAttempt(ctx, { ...corrected, attemptId: "request-2" });
  await recordIm3SkillAttempt(ctx, { ...input, userId: "other" as Id<"profiles"> });
  expect(rows).toHaveLength(3);
  const recent = await recentIm3SkillAttempts(ctx, { userId });
  expect(recent).toMatchObject([
    { answers: corrected.answers, correct: [true, true, true] },
    { answers: input.answers, correct: [true, false, true] },
  ]);
  expect(recent[0]).not.toHaveProperty("userId");
});
it("refuses an old or missing version and keeps earlier answers readable", async () => {
  const { ctx, rows } = fixture();
  const { version, ...earlier } = input;
  rows.push({ ...earlier, correct: [true, false, true], submittedAt: 1 });
  expect(await recordIm3SkillAttempt(ctx, input)).toBeNull();
  for (const stale of [undefined, version - 1, version + 1]) {
    expect(
      await recordIm3SkillAttempt(ctx, { ...input, version: stale, attemptId: "new" }),
    ).toBeNull();
  }
  expect(rows).toHaveLength(1);
  expect(rows[0]).not.toHaveProperty("version");
  expect(await recentIm3SkillAttempts(ctx, { userId })).toMatchObject([
    { answers: input.answers, correct: [true, false, true], submittedAt: 1 },
  ]);
});
it("refuses unsupported forms, blank or oversized responses and missing identities", async () => {
  const { ctx, rows } = fixture();
  for (const invalid of [
    { id: "foreign" },
    { form: 3 },
    { answers: ["1", "2", " "] },
    { answers: ["1", "2", "3".repeat(101)] },
    { attemptId: "" },
  ]) {
    expect(await recordIm3SkillAttempt(ctx, { ...input, ...invalid })).toBeNull();
  }
  expect(rows).toHaveLength(0);
});

it("finds the learner's last miss on the requested form outside recent history", async () => {
  const { ctx, rows } = fixture();
  const question = { id: input.id, form: input.form };
  await recordIm3SkillAttempt(ctx, input);
  const otherForm = { ...rows[0], form: 1 };
  const later = Array.from({ length: 24 }, (_, i) => ({
    ...otherForm,
    attemptId: "later-" + i,
  }));
  rows.push(
    { ...rows[0], userId: "other", attemptId: "foreign" },
    { ...rows[0], id: im3SkillSets[1].id, attemptId: "different" },
    ...later,
  );
  const recent = await recentIm3SkillAttempts(ctx, { userId });
  expect(recent).toHaveLength(24);
  const linked = await recentIm3SkillAttempts(ctx, { userId, question });
  expect(linked).toHaveLength(25);
  expect(linked.slice(0, 24)).toEqual(recent);
  expect(linked[24]).toMatchObject({
    ...question,
    attemptId: input.attemptId,
    answers: input.answers,
  });
  expect(linked[24]).not.toHaveProperty("userId");
  expect(await recentIm3SkillAttempts(ctx, { userId, question: { ...question, form: 1 } })).toEqual(
    recent,
  );
  expect(await recentIm3SkillAttempts(ctx, { userId, question: { ...question, form: 2 } })).toEqual(
    recent,
  );

  await recordIm3SkillAttempt(ctx, { ...input, answers: ["-1", "10", "200"], attemptId: "fixed" });
  rows.push(...later.map((row) => ({ ...row, attemptId: row.attemptId + "-new" })));
  expect(await recentIm3SkillAttempts(ctx, { userId, question })).toEqual(
    await recentIm3SkillAttempts(ctx, { userId }),
  );
});
