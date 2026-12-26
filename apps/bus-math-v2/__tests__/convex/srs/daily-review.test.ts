import { expect, vi, it, describe } from "vitest";
import * as srs from "@/convex/srs";
import { createCard } from "@math-platform/srs-engine";
import { normalBalanceFamily } from "@/lib/practice/engine/families/normal-balance";
import { classificationFamily } from "@/lib/practice/engine/families/classification";
const api = srs as unknown as Record<
  string,
  { _handler: (ctx: unknown, args: unknown) => Promise<any> }
>;
const studentId = "learner";
const past = "2026-01-01T00:00:00.000Z";
const future = "2099-01-01T00:00:00.000Z";
function fixture() {
  const rows = [
    "accounting-equation",
    "normal-balance",
    "classification",
    "other",
    "normal-balance",
  ].map((family, i) => ({
    ...createCard({ studentId, variantKey: family, objectiveId: family, now: past }),
    problemFamilyId: family,
    _id: String(i),
    cardId: String(i),
    studentId: i === 4 ? "other" : studentId,
  }));
  const db = {
    query: (name: string) => {
      expect(name).toBe("srs_cards");
      return {
        withIndex: (_name: string, match: (q: unknown) => unknown) => {
          let picked = rows;
          const q = {
            eq: (key: keyof (typeof rows)[number], v: unknown) => {
              picked = picked.filter((r) => r[key] === v);
              return q;
            },
            lte: (_key: string, v: string) => {
              picked = picked.filter((r) => r.dueDate <= v);
              return q;
            },
          };
          match(q);
          return {
            collect: async () => picked,
            async *[Symbol.asyncIterator]() {
              yield* picked;
            },
          };
        },
      };
    },
    insert: vi.fn(),
    patch: vi.fn(async (id: string, data: unknown) => {
      Object.assign(rows[Number(id)], data);
    }),
  };
  const read = () => api.getDueCards._handler({ db }, { studentId, now: new Date().toISOString() });
  const submit = (args: Record<string, unknown>) =>
    api.submitDailyReview._handler({ db }, { studentId, idempotencyKey: "once", ...args });
  return { rows, db, read, submit };
}
describe("daily review", () => {
  it("excludes future work, keeps ownership and marks unsupported or unpublished problems unavailable", async () => {
    const { read, rows } = fixture();
    rows[2].dueDate = future;
    expect(await read()).toEqual(
      [0, 1, 3].map((i) => ({
        cardId: String(i),
        problemFamilyId: rows[i].problemFamilyId,
        reps: 0,
        available: i === 1,
      })),
    );
  });
  for (const [id, family] of [
    ["1", normalBalanceFamily],
    ["2", classificationFamily],
  ] as const) {
    const def = family.generate(1, {});
    const answers = Object.fromEntries(def.parts.map((p) => [p.id, p.targetId]));
    const data = { cardId: id, activityId: def.activityId, answers };
    it("updates the schedule once for " + def.familyKey, async () => {
      const { read, submit, rows, db } = fixture();
      await submit(data);
      await submit(data);
      expect(rows[Number(id)].reps).toBe(1);
      expect(db.patch).toHaveBeenCalledTimes(1);
      expect(db.insert).toHaveBeenCalledTimes(1);
      expect(db.insert).toHaveBeenCalledWith(
        "srs_review_log",
        expect.objectContaining({ studentId, rating: "Good", scheduledAt: Date.parse(past) }),
      );
      expect((await read()).some((row: { cardId: string }) => row.cardId === id)).toBe(false);
    });
    it("schedules another review for an incorrect " + def.familyKey + " response", async () => {
      const { submit, db, rows } = fixture();
      const first = def.parts[0];
      const options = "categories" in def ? def.categories.map((c) => c.id) : ["debit", "credit"];
      await submit({
        ...data,
        answers: { ...answers, [first.id]: options.find((id) => id !== first.targetId) },
      });
      expect(rows[Number(id)].reps).toBe(1);
      expect(Date.parse(rows[Number(id)].dueDate)).toBeGreaterThan(Date.now());
      expect(db.insert).toHaveBeenCalledWith(
        "srs_review_log",
        expect.objectContaining({ studentId, rating: "Again", scheduledAt: Date.parse(past) }),
      );
    });
    it("rejects stale, incomplete, unknown and early answers for " + def.familyKey, async () => {
      const { submit, db, rows } = fixture();
      for (const invalid of [
        { cardId: "4" },
        { activityId: "old" },
        { answers: {} },
        { answers: { ...answers, [def.parts[0].id]: "invalid" } },
        { answers: { ...answers, extra: "debit" } },
      ]) {
        await expect(submit({ ...data, ...invalid })).rejects.toThrow();
      }
      rows[Number(id)].dueDate = future;
      await expect(submit(data)).rejects.toThrow();
      expect(db.patch).not.toHaveBeenCalled();
      expect(db.insert).not.toHaveBeenCalled();
    });
  }
});
