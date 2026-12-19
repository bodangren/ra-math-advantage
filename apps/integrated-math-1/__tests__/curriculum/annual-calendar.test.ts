import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";

const curriculum = resolve(__dirname, "../../curriculum");
const read = (name: string) => readFileSync(resolve(curriculum, name), "utf8");
const byNumber = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });
const lessons = readdirSync(resolve(curriculum, "modules"))
  .filter((file) => /^module-\d+-lesson-\d+$/.test(file))
  .sort(byNumber)
  .map((file) => file.replace(/^module-(\d+)-lesson-(\d+)$/, "$1.$2"));
const groups = ["1–2", "3–4", "5", "6–7", "8", "9", "10–11", "12", "13–14"];

it("links the year plan and counts the source lessons in each module", () => {
  const spec = read("course-spec.md");
  expect(spec).toContain("](calendar.md)");
  const modules = Array.from(spec.matchAll(/^\| (\d+) \| [^|]+ \| (\d+) \|$/gm));
  expect(modules).toHaveLength(14);
  expect(lessons).toHaveLength(93);
  for (const [i, [row, unit, count]] of modules.entries()) {
    expect(Number(unit)).toBe(i + 1);
    expect(row).toContain(`](module-${unit}-class-period-plan.md)`);
    expect(lessons.filter((id) => id.startsWith(unit + "."))).toHaveLength(Number(count));
  }
});

it("covers every reference period in order and tests each group after its instruction", () => {
  const weeks = Array.from(read("calendar.md").matchAll(/^\| (\d+–\d+) \| (.+) \|$/gm));
  expect(weeks).toHaveLength(36);
  const periods = Array.from({ length: 14 }, (_, i) => {
    const plan = read(`module-${i + 1}-class-period-plan.md`);
    const rows = plan.matchAll(/^\| (\d+) \| `(\w+)` \| ([^|]+) \|/gm);
    return Array.from(rows, ([, id, type, lesson]) => ({
      unit: i + 1,
      id: Number(id),
      type,
      lesson: lesson.replaceAll("`", "").replace("-", "."),
    }));
  }).flat();
  expect(periods).toHaveLength(260);
  const budget = { I: 0, M: 0, J: 0, R: 0, T: 0 };
  const taught = new Set<string>();
  const assessments: string[] = [];
  let cursor = 0;
  for (const [i, [, range, cells]] of weeks.entries()) {
    expect(range).toBe(`${5 * i + 1}–${5 * i + 5}`);
    const days = cells.split(" | ");
    expect(days).toHaveLength(5);
    for (const day of days) {
      const match = /^([MJRT]?)(\d+(?:–\d+)?)(?:\.(\d+))? \((\d+)(?:–(\d+))?\)$/.exec(day);
      if (!match) throw new Error(`Invalid day ${day}`);
      const [, code, scope, lesson, first, last = first] = match;
      const unit = Number(scope.split("–").at(-1));
      const key = (code || "I") as keyof typeof budget;
      budget[key]++;
      expect(Number(last)).toBeGreaterThanOrEqual(Number(first));
      for (let id = Number(first); id <= Number(last); id++) {
        const source = periods[cursor++];
        expect([source.unit, source.id], day).toEqual([unit, id]);
        if (!code) {
          expect(source.type).toBe("instruction");
          expect(source.lesson).toBe(`${scope}.${lesson}`);
          taught.add(source.lesson);
        } else {
          expect(lesson).toBeUndefined();
          expect(source.type).not.toBe("instruction");
          if (code === "R" || code === "T") {
            expect(source.type).toBe(code === "R" ? "review" : "test");
          } else if (source.type === "mastery" || source.type === "jigsaw") {
            expect(code).toBe(source.type === "mastery" ? "M" : "J");
          }
        }
      }
      if (code === "R" || code === "T") {
        expect([...taught]).toEqual(lessons.filter((id) => Number(id.split(".")[0]) <= unit));
        assessments.push(code + scope);
      }
    }
  }
  expect(cursor).toBe(periods.length);
  expect([...taught]).toEqual(lessons);
  expect(assessments).toEqual(groups.flatMap((group) => ["R" + group, "T" + group]));
  expect(budget).toEqual({ I: 108, M: 36, J: 18, R: 9, T: 9 });
});
