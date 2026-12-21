import { describe, it, expect } from "vitest";
import {
  businessSkills,
  assessClasswork,
  skillProgress,
  applyPrerequisites,
} from "@/lib/learning-evidence/skill-progress";
const now = Date.UTC(2026, 11, 20);
const day = 86400000;
const rule = { id: "cash", cells: ["B1"], description: "Link cash.", points: 2 };
const credit = { id: "cash", points: 2, missingEvidence: false };
const verified = {
  status: "graded",
  score: 2,
  maxScore: 2,
  gradedBy: "teacher",
  gradedAt: now,
  rubric: [rule],
  finalCriteria: [credit],
};
const reviews = [1, 6, 15].map((n) => ({ at: now + n * day, correct: true }));
const balance = businessSkills[3];
const record = assessClasswork(balance, verified);
describe("Business Math verified skill history", () => {
  it("includes only instructional skills and links each to its published lesson", () => {
    expect(businessSkills).toHaveLength(56);
    expect(new Set(businessSkills.map((s) => s.metadata.lessonSlug))).toHaveLength(56);
    expect(businessSkills.every((s) => Number(s.metadata.lesson) <= 7)).toBe(true);
  });
  it("needs teacher-confirmed individual criteria before workbook proficiency", () => {
    expect(assessClasswork(balance, { ...verified, finalCriteria: undefined }).status).toBe(
      "unscored",
    );
    expect(assessClasswork(balance, undefined).status).toBe("unseen");
    for (const invalid of [
      { gradedBy: undefined },
      { status: "submitted" },
      { finalCriteria: [{ ...credit, id: "other" }] },
    ]) {
      expect(assessClasswork(balance, { ...verified, ...invalid }).status).toBe("pending");
    }
    for (const invalid of [
      { ...credit, points: 1 },
      { ...credit, missingEvidence: true },
    ]) {
      const partial = assessClasswork(balance, { ...verified, finalCriteria: [invalid] });
      expect(partial.status).toBe("revise");
      expect(partial.criteria[0].points).toBe(invalid.points);
      expect(skillProgress(balance, partial, reviews, now + 15 * day).status).toBe("revise");
    }
  });
  it("keeps an event explanation and a notebook classification distinct", () => {
    const grade = { status: "graded", score: 5, maxScore: 5, gradedAt: now };
    expect(assessClasswork(businessSkills[0], grade).status).toBe("pending");
    expect(
      assessClasswork(businessSkills[0], { ...grade, gradedBy: "teacher", explained: true }).status,
    ).toBe("introduced");
    expect(assessClasswork(businessSkills[1], grade).status).toBe("introduced");
    expect(assessClasswork(businessSkills[1], { ...grade, maxScore: 0, score: 0 }).status).toBe(
      "pending",
    );
  });
  it("separates introduction, supported work and retained mastery", () => {
    expect(skillProgress(balance, record, [], now).status).toBe("introduced");
    expect(skillProgress(balance, record, [{ at: now - 1, correct: true }], now).status).toBe(
      "introduced",
    );
    const first = skillProgress(balance, record, reviews.slice(0, 1), now + day);
    expect(first.status).toBe("practicing");
    expect(first.dueAt).toBeGreaterThan(now + day);
    const retained = skillProgress(balance, record, reviews, now + 15 * day);
    expect(retained.status).toBe("mastered");
    expect(retained.retention).toBe(1);
    expect(skillProgress(balance, record, reviews, now + 500 * day).status).toBe("due");
    const lapse = skillProgress(
      balance,
      record,
      [...reviews, { at: now + 25 * day, correct: false }],
      now + 25 * day,
    );
    expect(lapse.status).toBe("practicing");
    expect(lapse.retention).toBeNull();
    expect(lapse.dueAt).toBeGreaterThan(now + 25 * day);
    expect(
      skillProgress(balance, { ...record, at: now + 26 * day }, reviews, now + 26 * day).status,
    ).toBe("introduced");
  });
  it("does not show prior review history for a new pending or withdrawn assignment", () => {
    for (const source of [
      assessClasswork(balance),
      assessClasswork(balance, { ...verified, status: "submitted" }),
    ]) {
      expect(skillProgress(balance, source, reviews, now + 26 * day).history).toEqual([]);
    }
  });
  it("requires a successful check on each of the five prerequisite links", () => {
    const prerequisites = [
      [0, 2],
      [1, 2],
      [1, 3],
      [7, 9],
      [25, 27],
    ];
    const rows = businessSkills.map((skill) => skillProgress(skill, record, [], now));
    expect(applyPrerequisites(rows).flatMap((row) => row.gaps)).toHaveLength(5);
    for (const [from, to] of prerequisites) {
      expect(applyPrerequisites(rows)[to].gaps).toContain(rows[from].title);
      rows[from] = skillProgress(businessSkills[from], record, reviews.slice(0, 1), now + day);
      expect(applyPrerequisites(rows)[to].gaps).not.toContain(rows[from].title);
      rows[from] = skillProgress(
        businessSkills[from],
        record,
        [{ at: now + day, correct: false }],
        now + day,
      );
      expect(applyPrerequisites(rows)[to].gaps).toContain(rows[from].title);
    }
  });
  it("identifies only the missing operations and leaves unrelated units available", () => {
    const rows = businessSkills.map((skill) => skillProgress(skill, record, [], now));
    expect(applyPrerequisites(rows)[3].gaps).toEqual([rows[1].title]);
    expect(applyPrerequisites(rows)[2].gaps).toHaveLength(2);
    expect(applyPrerequisites(rows)[7].gaps).toEqual([]);
    rows[1] = skillProgress(businessSkills[1], record, reviews.slice(0, 1), now + day);
    expect(rows[1].status).toBe("practicing");
    expect(applyPrerequisites(rows)[3].gaps).toEqual([]);
    rows[1].status = "due";
    expect(applyPrerequisites(rows)[3].gaps).toEqual([]);
    rows[1].history[0].correct = false;
    expect(applyPrerequisites(rows)[3].gaps).toEqual([rows[1].title]);
    rows[1].status = "mastered";
    expect(applyPrerequisites(rows)[3].gaps).toEqual([]);
  });
});
