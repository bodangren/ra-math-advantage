import { it, expect, vi } from "vitest";
import { processReview, getDueTerms, recordStudySession } from "@/convex/study";
import { GLOSSARY } from "@/lib/study/glossary";
function store() {
  type Row = Record<string, unknown>;
  const tables: Record<string, Row[]> = { term_mastery: [], due_reviews: [], study_sessions: [] };
  const db = {
    query: (name: string) => ({
      withIndex: (_index: string, where: (q: unknown) => unknown) => {
        let rows = tables[name];
        const q = {
          eq: (k: string, v: unknown) => {
            rows = rows.filter((r) => r[k] === v);
            return q;
          },
        };
        where(q);
        return {
          first: () => rows[0],
          unique: () => rows[0],
          order: () => ({ collect: () => rows }),
        };
      },
    }),
    insert: vi.fn((name: string, row: Row) => {
      const _id = name + tables[name].length;
      tables[name].push({ ...row, _id });
      return _id;
    }),
    patch: vi.fn((_id: string, row: Row) =>
      Object.assign(
        Object.values(tables)
          .flat()
          .find((r) => r._id === _id)!,
        row,
      ),
    ),
  };
  return {
    tables,
    call: (fn: object, args: Row) =>
      Reflect.get(fn, "_handler")({ db }, { userId: "learner", ...args }),
  };
}
it("schedules each rating once using the stored vocabulary state, without phantom first attempts", async () => {
  const { tables, call } = store();
  const termSlug = GLOSSARY[0].slug;
  const original = { termSlug, attemptId: crypto.randomUUID(), rating: "again" };
  await call(processReview, original);
  await call(processReview, original);
  expect(tables.term_mastery).toMatchObject([{ termSlug, seenCount: 1, incorrectCount: 1 }]);
  const due = tables.due_reviews[0];
  expect(due.fsrsState).toMatchObject({
    reps: 1,
    due: due.scheduledFor,
    last_review: expect.any(Number),
  });
  expect(typeof due.scheduledFor).toBe("number");
  expect(await call(getDueTerms, { now: Number(due.scheduledFor) - 1 })).toEqual([]);
  expect(await call(getDueTerms, { now: due.scheduledFor })).toMatchObject([{ termSlug }]);
  expect(await call(getDueTerms, { now: due.scheduledFor, userId: "other" })).toEqual([]);
  await call(processReview, { termSlug, attemptId: crypto.randomUUID(), rating: "easy" });
  expect(tables.due_reviews[0].fsrsState).toMatchObject({ reps: 2 });
  expect(tables.term_mastery).toMatchObject([
    { termSlug, seenCount: 2, incorrectCount: 1, correctCount: 1 },
  ]);
  await expect(call(processReview, { ...original, termSlug: "unknown" })).rejects.toThrow();
});
it("stores one session per learner and retry key", async () => {
  const { tables, call } = store();
  const session = {
    attemptId: crypto.randomUUID(),
    activityType: "matching",
    results: { itemsSeen: 6, itemsCorrect: 6, itemsIncorrect: 2, durationSeconds: 90 },
  };
  await call(recordStudySession, session);
  await call(recordStudySession, session);
  await call(recordStudySession, { ...session, userId: "other" });
  expect(tables.study_sessions).toHaveLength(2);
  expect(tables.study_sessions[0]).toMatchObject({
    results: session.results,
    activityType: "matching",
    userId: "learner",
  });
});
