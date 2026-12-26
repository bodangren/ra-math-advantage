import { describe, it, expect, vi } from "vitest";
import * as study from "@/convex/study";
import { getGlossaryTermsByUnit, GLOSSARY } from "@/lib/study/glossary";
const api = study as unknown as Record<
  string,
  { _handler: (ctx: unknown, args: unknown) => Promise<any> }
>;
function fixture() {
  type Row = Record<string, any>;
  const tables: Record<string, Row[]> = { due_reviews: [], term_mastery: [], study_sessions: [] };
  const db = {
    get: async (id: string) => ({ _id: id }),
    query: (name: string) => ({
      withIndex: (_index: string, match: (q: unknown) => unknown) => {
        let rows = tables[name];
        const q = {
          eq: (key: string, value: unknown) => {
            rows = rows.filter((r) => r[key] === value);
            return q;
          },
        };
        match(q);
        return {
          unique: async () => rows[0],
          take: async (n: number) => rows.slice(0, n),
          collect: async () => rows,
        };
      },
    }),
    insert: vi.fn(async (name: string, row: Row) => {
      const _id = name + tables[name].length;
      tables[name].push({ ...row, _id });
      return _id;
    }),
    patch: async (id: string, patch: Row) => {
      Object.assign(
        Object.values(tables)
          .flat()
          .find((r) => r._id === id)!,
        patch,
      );
    },
  };
  const read = (args: Row = {}) =>
    api.getDueTerms._handler({ db }, { userId: "student", now: Date.now(), ...args });
  const review = (args: Row = {}) =>
    api.processReview._handler(
      { db },
      { userId: "student", termSlug: "assets", expectedDue: null, rating: "again", ...args },
    );
  return { read, review, tables, db };
}
describe("glossary review schedule", () => {
  it("reserves the due count for scheduled reviews and starts new students with up to ten unseen cards", async () => {
    const { read } = fixture();
    expect(await read()).toEqual([]);
    expect(await read({ includeNew: true })).toHaveLength(10);
    for (let unitNumber = 1; unitNumber <= 8; unitNumber++) {
      expect(await read({ includeNew: true, unitNumber })).toEqual(
        getGlossaryTermsByUnit(unitNumber)
          .slice(0, 10)
          .map((t) => ({ termSlug: t.slug, scheduledFor: null })),
      );
    }
    expect(await read({ includeNew: true, unitNumber: 9 })).toEqual([]);
  });
  it("skips future reviews, unrelated units, unknown terms and other students", async () => {
    const { read, tables } = fixture();
    const now = Date.now();
    const [one, two, three] = getGlossaryTermsByUnit(1);
    for (const [slug, delay, student] of [
      [two.slug, -2, "student"],
      [one.slug, -10, "student"],
      [three.slug, 2000, "student"],
      ["missing", -500, "student"],
      [three.slug, -5, "other"],
    ] as const)
      tables.due_reviews.push({ userId: student, termSlug: slug, scheduledFor: now + delay });
    expect(await read({ now, unitNumber: 1, includeNew: true })).toEqual([
      { termSlug: one.slug, scheduledFor: now - 10 },
      { termSlug: two.slug, scheduledFor: now - 2 },
    ]);
    expect(await read({ now, unitNumber: 4 })).toEqual([]);
    expect(await read({ now: now - 100, unitNumber: 1, includeNew: true })).not.toContainEqual({
      termSlug: three.slug,
      scheduledFor: null,
    });
  });
  it("returns no new cards after every matching term has a future review", async () => {
    const { read, tables } = fixture();
    for (const term of GLOSSARY)
      tables.due_reviews.push({
        termSlug: term.slug,
        userId: "student",
        scheduledFor: Date.now() + 100000,
      });
    expect(await read({ includeNew: true })).toEqual([]);
  });
  it("records one first rating and repeats only on the due date", async () => {
    const { review, read, tables } = fixture();
    await review();
    expect(tables.term_mastery).toMatchObject([{ seenCount: 1, incorrectCount: 1 }]);
    const [row] = tables.due_reviews;
    expect(row.fsrsState.reps).toBe(1);
    expect(await read({ now: row.scheduledFor - 1 })).toEqual([]);
    expect(await read({ now: row.scheduledFor })).toEqual([
      { termSlug: "assets", scheduledFor: row.scheduledFor },
    ]);
    await expect(review()).rejects.toThrow();
    await expect(review({ expectedDue: row.scheduledFor })).rejects.toThrow();
    expect(tables.term_mastery[0].seenCount).toBe(1);
    row.scheduledFor = Date.now() - 1;
    await review({ expectedDue: row.scheduledFor, rating: "good" });
    expect(tables.term_mastery).toMatchObject([{ seenCount: 2, correctCount: 1 }]);
    expect(tables.due_reviews).toHaveLength(1);
    expect(row.fsrsState.reps).toBe(2);
  });
  it("saves the last rating and the session once, without writing course evidence", async () => {
    const { review, tables, db } = fixture();
    const finalSession = {
      activityType: "flashcards",
      unitNumber: 1,
      itemsSeen: 2,
      itemsCorrect: 1,
      durationSeconds: 18,
    };
    await review({ termSlug: "liabilities", rating: "easy" });
    await review({ finalSession });
    await expect(review({ finalSession })).rejects.toThrow();
    expect(tables.study_sessions).toMatchObject([
      {
        userId: "student",
        activityType: "flashcards",
        curriculumScope: { type: "unit", unitNumber: 1 },
        results: { itemsSeen: 2, itemsCorrect: 1, itemsIncorrect: 1, durationSeconds: 18 },
      },
    ]);
    expect(new Set(db.insert.mock.calls.map(([table]) => table))).toEqual(
      new Set(["term_mastery", "due_reviews", "study_sessions"]),
    );
  });
  it("rejects unknown terms and inconsistent summaries before writing", async () => {
    const { review, db } = fixture();
    await expect(review({ termSlug: "unlisted" })).rejects.toThrow();
    const finalSession = {
      activityType: "srs_review",
      unitNumber: 4,
      itemsSeen: 1,
      itemsCorrect: 0,
      durationSeconds: 5,
    };
    await expect(review({ finalSession })).rejects.toThrow();
    await expect(
      review({ finalSession: { ...finalSession, unitNumber: 1, itemsCorrect: 1 } }),
    ).rejects.toThrow();
    expect(db.insert).not.toHaveBeenCalled();
  });
});
