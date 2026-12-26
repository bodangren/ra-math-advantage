// @vitest-environment node
import { expect, it } from "vitest";
import checks from "../../curriculum/standard-checks.json";
import review from "../../curriculum/standard-review.json";

it("directs teachers to the complex number checks without assuming a scheduled lesson", () => {
  const unit = review["N-CN.A.1"].note;
  expect(unit).toContain("Direct entry");
  expect(unit).toMatch(/i².*real and imaginary parts/);
  expect(unit).not.toContain("lesson after 12.5");
  expect(checks["N-CN.A.1"].entry.prompt).toMatch(/i².*real and imaginary parts/);

  const operations = review["N-CN.A.2"].note;
  expect(operations).toContain("Direct entry");
  expect(operations).toMatch(/sum.*difference.*product.*separately/);
  expect(operations).not.toContain("in Module 12");
  expect(checks["N-CN.A.2"].entry.prompt).toContain("z + w, z − w and zw");

  const roots = review["N-CN.C.7"].note;
  expect(roots).toContain("Independent confirmation");
  expect(roots).toMatch(/negative discriminant.*both complex roots.*substitution/);
  expect(checks["N-CN.C.7"].confirmation.solution).toContain("−68");
});
