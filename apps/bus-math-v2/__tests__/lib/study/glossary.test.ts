import { describe, it, expect } from "vitest";
import {
  GLOSSARY,
  getGlossaryTermBySlug,
  getGlossaryTermsByUnit,
  getGlossaryTermsByTopic,
  getAllGlossaryTopics,
  getAllGlossaryUnits,
} from "@/lib/study/glossary";

describe("glossary", () => {
  describe("data structure", () => {
    it("should have at least one glossary term", () => {
      expect(GLOSSARY.length).toBeGreaterThan(0);
    });

    it("provides distinct prompts and answers in both languages", () => {
      for (const key of ["term_en", "term_zh", "def_en", "def_zh"] as const) {
        const labels = GLOSSARY.map((term) => term[key].trim().toLowerCase());
        expect(new Set(labels).size).toBe(GLOSSARY.length);
        for (const label of labels) {
          expect(label).toMatch(key.endsWith("_zh") ? /\p{Script=Han}/u : /[a-z]/);
        }
      }
    });

    it("resolves each related term to a different card", () => {
      for (const term of GLOSSARY) {
        expect(term.related).not.toContain(term.slug);
        expect(term.related.length).toBeGreaterThan(0);
        expect(new Set(term.related).size).toBe(term.related.length);
        for (const slug of term.related) {
          expect(getGlossaryTermBySlug(slug)?.slug).toBe(slug);
        }
      }
    });

    it("should have unique slugs for all terms", () => {
      const slugs = GLOSSARY.map((t) => t.slug);
      const uniqueSlugs = new Set(slugs);
      expect(slugs.length).toEqual(uniqueSlugs.size);
    });
  });

  describe("getGlossaryTermBySlug", () => {
    it("should return a term when given an existing slug", () => {
      const term = getGlossaryTermBySlug("accounting-equation");
      expect(term).toBeDefined();
      expect(term?.slug).toEqual("accounting-equation");
    });

    it("should return undefined when given a non-existent slug", () => {
      const term = getGlossaryTermBySlug("non-existent-term");
      expect(term).toBeUndefined();
    });
  });

  describe("getGlossaryTermsByUnit", () => {
    it("should return all terms for a given unit", () => {
      const terms = getGlossaryTermsByUnit(1);
      expect(terms.length).toBeGreaterThan(0);
      expect(terms.every((t) => t.units.includes(1))).toBe(true);
    });

    it("should return an empty array for a unit with no terms", () => {
      const terms = getGlossaryTermsByUnit(99);
      expect(terms.length).toEqual(0);
    });
  });

  describe("getGlossaryTermsByTopic", () => {
    it("should return all terms for a given topic", () => {
      const terms = getGlossaryTermsByTopic("foundations");
      expect(terms.length).toBeGreaterThan(0);
      expect(terms.every((t) => t.topics.includes("foundations"))).toBe(true);
    });

    it("should return an empty array for a topic with no terms", () => {
      const terms = getGlossaryTermsByTopic("non-existent-topic");
      expect(terms.length).toEqual(0);
    });
  });

  describe("getAllGlossaryTopics", () => {
    it("should return all unique topics sorted alphabetically", () => {
      const topics = getAllGlossaryTopics();
      expect(topics.length).toBeGreaterThan(0);
      expect([...topics].sort()).toEqual(topics);
    });
  });

  describe("getAllGlossaryUnits", () => {
    it("should return all unique units sorted numerically", () => {
      const units = getAllGlossaryUnits();
      expect(units.length).toBeGreaterThan(0);
      expect([...units].sort((a, b) => a - b)).toEqual(units);
    });

    it("should include all units 1 through 8", () => {
      const units = getAllGlossaryUnits();
      expect(units).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    });
  });

  describe("unit coverage", () => {
    it.each([
      [1, ["accounting-equation", "balance-sheet", "accounts-receivable"]],
      [2, ["debit", "credit", "journal-entry", "trial-balance"]],
      [3, ["income-statement", "retained-earnings", "operating-cash-flow"]],
      [4, ["gross-pay", "net-pay", "withholding", "payroll-liability"]],
      [
        5,
        [
          "straight-line-depreciation",
          "double-declining-balance",
          "units-of-production-depreciation",
        ],
      ],
      [6, ["inventory", "fifo", "lifo", "markup", "work-in-progress"]],
      [7, ["debt-financing", "equity-financing", "loan-principal", "payment-coverage"]],
      [8, ["dashboard", "base-case", "downside-scenario", "net-profit-margin"]],
    ] as const)("covers the published content of Unit %i", (unit, topics) => {
      const slugs = getGlossaryTermsByUnit(unit).map((term) => term.slug);
      expect(new Set(slugs).size).toBeGreaterThanOrEqual(8);
      expect(slugs).toEqual(expect.arrayContaining([...topics]));
    });

    it("starts payroll with gross pay and keeps unrelated cards out of the unit decks", () => {
      expect(getGlossaryTermsByUnit(4)[0].slug).toBe("gross-pay");
      expect(getGlossaryTermBySlug("depreciation")?.units).not.toContain(4);
      expect(getGlossaryTermBySlug("break-even-point")?.units).toEqual([6]);
      expect(getGlossaryTermBySlug("gross-margin")?.units).toEqual([6]);
      expect(getGlossaryTermBySlug("valuation-multiples")?.units).not.toContain(7);
      expect(getGlossaryTermBySlug("wacc")?.units).not.toContain(8);
    });
  });
});
