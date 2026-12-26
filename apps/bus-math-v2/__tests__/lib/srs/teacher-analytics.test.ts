import { describe, it, expect } from "vitest";
import {
  computeClassHealth,
  computeFamilyPerformance,
  computeStrugglingStudents,
  formatFamilyDisplayName,
} from "../../../lib/srs/teacher-analytics";

describe("lib/srs/teacher-analytics", () => {
  describe("computeClassHealth", () => {
    it("returns zeros for empty class", () => {
      const now = Date.now();
      const startOfDay = now - 86400000;
      const endOfDay = now + 86400000;

      const result = computeClassHealth([], [], now, startOfDay, endOfDay);

      expect(result).toEqual({
        totalStudents: 0,
        studentsWithCards: 0,
        averageRetentionRate: 0,
        overdueCardCount: 0,
        cardsDueToday: 0,
        totalCards: 0,
      });
    });

    it("computes basic health metrics correctly", () => {
      const now = 1000000000000;
      const startOfDay = now - 43200000; // 12 hours ago
      const endOfDay = now + 43200000; // 12 hours later

      const students = [
        { _id: "s1", username: "alice" },
        { _id: "s2", username: "bob" },
      ];

      const cards = [
        {
          studentId: "s1",
          problemFamilyId: "f1",
          dueDate: new Date(startOfDay - 1000).toISOString(),
          lastReview: new Date(now - 2000).toISOString(),
          reps: 1,
          createdAt: new Date(now - 3000).toISOString(),
        },
        {
          studentId: "s1",
          problemFamilyId: "f2",
          dueDate: new Date(startOfDay - 500).toISOString(),
          lastReview: null,
          reps: 0,
          createdAt: new Date(now - 3000).toISOString(),
        },
        {
          studentId: "s2",
          problemFamilyId: "f1",
          dueDate: new Date(now + 10000).toISOString(),
          lastReview: new Date(now - 1000).toISOString(),
          reps: 2,
          createdAt: new Date(now - 3000).toISOString(),
        },
      ];

      const result = computeClassHealth(students, cards, now, startOfDay, endOfDay);

      expect(result.totalStudents).toBe(2);
      expect(result.studentsWithCards).toBe(2);
      expect(result.totalCards).toBe(3);
      expect(result.averageRetentionRate).toBeCloseTo(66.7, 1);
      expect(result.overdueCardCount).toBe(2);
      expect(result.cardsDueToday).toBe(1);
    });

    it("counts only cards due today within day boundaries", () => {
      const now = 1000000000000;
      const startOfDay = now;
      const endOfDay = now + 86400000;

      const students = [{ _id: "s1", username: "alice" }];
      const cards = [
        {
          studentId: "s1",
          problemFamilyId: "f1",
          dueDate: new Date(now + 1000).toISOString(),
          lastReview: null,
          reps: 0,
          createdAt: new Date(now - 1000).toISOString(),
        },
        {
          studentId: "s1",
          problemFamilyId: "f2",
          dueDate: new Date(now + 90000000).toISOString(),
          lastReview: null,
          reps: 0,
          createdAt: new Date(now - 1000).toISOString(),
        },
      ];

      const result = computeClassHealth(students, cards, now, startOfDay, endOfDay);

      expect(result.cardsDueToday).toBe(1);
    });
  });

  describe("computeFamilyPerformance", () => {
    it("returns empty array when no reviews exist", () => {
      expect(computeFamilyPerformance([])).toEqual([]);
    });

    it("computes per-family stats and sorts by again rate descending", () => {
      const reviews = [
        {
          studentId: "s1",
          problemFamilyId: "family-a",
          rating: "Again" as const,
          reviewedAt: 1000,
        },
        { studentId: "s1", problemFamilyId: "family-a", rating: "Good" as const, reviewedAt: 2000 },
        {
          studentId: "s2",
          problemFamilyId: "family-a",
          rating: "Again" as const,
          reviewedAt: 3000,
        },
        { studentId: "s1", problemFamilyId: "family-b", rating: "Easy" as const, reviewedAt: 4000 },
        { studentId: "s2", problemFamilyId: "family-b", rating: "Good" as const, reviewedAt: 5000 },
      ];

      const result = computeFamilyPerformance(reviews);

      expect(result).toHaveLength(2);

      // family-a should be first (higher again rate)
      expect(result[0].problemFamilyId).toBe("family-a");
      expect(result[0].againCount).toBe(2);
      expect(result[0].goodCount).toBe(1);
      expect(result[0].totalReviews).toBe(3);
      expect(result[0].againRate).toBeCloseTo(0.667, 2);
      expect(result[0].averageRating).toBeCloseTo(1.667, 2);

      expect(result[1].problemFamilyId).toBe("family-b");
      expect(result[1].againCount).toBe(0);
      expect(result[1].easyCount).toBe(1);
      expect(result[1].goodCount).toBe(1);
      expect(result[1].againRate).toBe(0);
      expect(result[1].averageRating).toBe(3.5);
    });

    it("handles single review per family", () => {
      const reviews = [
        { studentId: "s1", problemFamilyId: "family-x", rating: "Hard" as const, reviewedAt: 1000 },
      ];

      const result = computeFamilyPerformance(reviews);

      expect(result).toHaveLength(1);
      expect(result[0].againRate).toBe(0);
      expect(result[0].averageRating).toBe(2);
    });
  });

  describe("computeStrugglingStudents", () => {
    const midnight = Date.UTC(2026, 11, 24);
    const now = midnight + 12 * 3600000;
    const students = ["alice", "bob", "charlie"].map((username) => ({ _id: username, username }));
    const card = (studentId: string, due: number) => ({
      studentId,
      problemFamilyId: "classification",
      dueDate: new Date(due).toISOString(),
      lastReview: null,
      reps: 0,
      createdAt: new Date(midnight - 86400000).toISOString(),
    });
    const reviews = (studentId: string, missed: number) =>
      Array.from({ length: 20 }, (_, i) => ({
        studentId,
        problemFamilyId: "classification",
        rating: i < missed ? "Again" : "Good",
        reviewedAt: now - i,
      }));

    it("matches the class UTC day boundary and keeps all assigned problems in totals", () => {
      const cards = [
        midnight - 2,
        midnight - 1,
        midnight,
        now,
        midnight + 86399999,
        midnight + 86400000,
      ].map((due) => card("alice", due));
      const health = computeClassHealth(students, cards, now, midnight, midnight + 86399999);
      expect(health).toMatchObject({
        overdueCardCount: 2,
        cardsDueToday: 3,
        totalCards: 6,
        studentsWithCards: 1,
        averageRetentionRate: 0,
      });
      expect(computeStrugglingStudents(students, cards, [], now)).toMatchObject([
        { studentId: "alice", overdueCards: 2, totalCards: 6, totalReviews: 0, lastActive: null },
      ]);
    });

    it("excludes students with no data and students below both limits", () => {
      expect(
        computeStrugglingStudents(
          students,
          [card("bob", midnight - 1), card("bob", midnight)],
          reviews("bob", 2),
          now,
        ),
      ).toEqual([]);
    });

    it("includes exactly 15% missed and sorts by overdue count then missed share", () => {
      const cards = [
        card("bob", midnight - 1),
        card("bob", midnight - 2),
        card("alice", now),
        card("charlie", now),
      ];
      const results = computeStrugglingStudents(
        students,
        cards,
        [...reviews("alice", 3), ...reviews("charlie", 6)],
        now,
      );
      expect(results).toMatchObject([
        { studentId: "bob", overdueCards: 2, againRate: 0 },
        { studentId: "charlie", overdueCards: 0, againRate: 0.3 },
        { studentId: "alice", overdueCards: 0, againRate: 0.15, totalReviews: 20, lastActive: now },
      ]);
    });

    it("filters before taking the first ten students", () => {
      const roster = Array.from({ length: 23 }, (_, i) => ({
        _id: String(i),
        username: String(i),
      }));
      const cards = roster.slice(0, 12).map((student) => card(student._id, midnight - 1));
      const attempts = roster.slice(12).flatMap((student) => reviews(student._id, 3));
      const results = computeStrugglingStudents(roster, cards, attempts, now);
      expect(results).toHaveLength(10);
      expect(results.every((student) => student.againRate === 0.15)).toBe(true);
    });
  });

  describe("formatFamilyDisplayName", () => {
    it("converts kebab-case to title case", () => {
      expect(formatFamilyDisplayName("transaction-effects")).toBe("Transaction Effects");
      expect(formatFamilyDisplayName("cvp-analysis")).toBe("Cvp Analysis");
    });

    it("handles single word", () => {
      expect(formatFamilyDisplayName("classification")).toBe("Classification");
    });
  });
});
