import { expect, it } from "vitest";
import { recoveryChecks } from "@/lib/practice/transfer-recovery";
import { changeTransfer } from "@/lib/practice/change-transfer";
import { ratesTransfer } from "@/lib/practice/rates-transfer";
import { polynomialsTransfer } from "@/lib/practice/polynomials-transfer";
import change from "@/curriculum/skill-checks/change.json";
import rates from "@/curriculum/skill-checks/rates.json";
import polynomials from "@/curriculum/skill-checks/polynomials.json";
it("routes all 924 parts to a specific earlier step, retry and return with one copy per operation", () => {
  let count = 0;
  for (const { row } of Object.values({ ...change, ...rates, ...polynomials })) {
    for (let seed = 0; seed < 12; seed++) {
      const q =
        changeTransfer(row, seed) ?? ratesTransfer(row, seed) ?? polynomialsTransfer(row, seed)!;
      const ids = q.parts.map((p) => p.id);
      const individual = ids.map((id) => {
        const checks = recoveryChecks(row, [id]);
        expect(checks, row + " " + id).toHaveLength(1);
        const check = checks[0];
        expect(check).not.toHaveProperty("entry");
        expect(check.earlierLesson).toMatch(
          /^(Integrated Math [123], Lesson|AP Precalculus, Topic) \d+\.\d+/,
        );
        const tasks = [check.step, check.retry, check.returnTask];
        expect(new Set(tasks.map((t) => t.prompt)).size).toBe(3);
        for (const t of tasks) {
          expect(t.choices).toContain(t.answer);
          expect(t.explanation.trim().length).toBeGreaterThan(10);
          expect(t.prompt).not.toBe(q.prompt);
        }
        count++;
        return check;
      });
      const checks = recoveryChecks(row, ids);
      expect(checks.length).toBe(new Set(individual.map((c) => c.title)).size);
      for (const check of individual) expect(checks).toContainEqual(check);
      expect(recoveryChecks(row, [])).toEqual([]);
      expect(recoveryChecks(row, ["unrelated"])).toEqual([]);
    }
  }
  expect(count).toBe(924);
});
it("uses separate checks for a missed conjugate, a product, and the total degree", () => {
  expect(recoveryChecks(870, ["imaginary", "constant", "degree"])).toHaveLength(3);
  expect(recoveryChecks(866, ["velocity1", "velocity3", "sign", "trend", "speed"])).toHaveLength(4);
  expect(recoveryChecks(640, ["absolute-minimum", "local-minimum"])).toHaveLength(2);
  expect(recoveryChecks(760, ["lower", "upper", "signs", "solution"])).toHaveLength(3);
  expect(recoveryChecks(999, ["degree"])).toEqual([]);
});
