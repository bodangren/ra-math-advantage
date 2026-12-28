// @vitest-environment node
import { expect, it } from "vitest";
import checks from "@/curriculum/im3/practice-test-checks.json";
import { getModuleConfig } from "@/lib/practice-tests/modules";

it("does not ask for a logarithm before Module 6", () => {
  for (const moduleNumber of [1, 2, 3, 4, 5]) {
    for (const question of getModuleConfig(moduleNumber)!.questions) {
      const check = checks[question.id as keyof typeof checks];
      expect(check, question.id).toBeDefined();
      for (const text of [
        question.prompt,
        question.correctAnswer,
        check.prompt,
        check.correctAnswer,
      ])
        expect(text, question.id).not.toMatch(/\\?\b(?:ln|log)(?:\b|_)/);
    }
  }
});

it("keeps a percent and its article outside a formula", () => {
  for (const moduleNumber of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    for (const { id, explanation } of getModuleConfig(moduleNumber)!.questions)
      expect(explanation, id).not.toMatch(/\$A |\$%/);
  }
});
