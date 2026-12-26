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
  expect(roots).toMatch(/both complex roots.*substitution/);
  expect(roots).toMatch(/accept.*equivalent method/i);
  expect(roots).toMatch(/discriminant separately/);
  expect(checks["N-CN.C.7"].confirmation.solution).toContain("−68");
});

it("distinguishes a principal square root from both solutions and checks each part", () => {
  const { teaching } = checks["N-CN.A.1"];
  expect(teaching?.worked).toMatch(/i² = −1.*5 − 3i.*−3.*7 \+ 0i.*−36.*6i.*−6i/);
  expect(teaching.prompt).toMatch(/principal square root of −112.*real and imaginary parts/);
  expect(teaching.hint).toContain("16");
  expect(teaching.solution).toMatch(/4√7 i.*0.*4√7.*−112/);
});

it("checks all three operations and the sign of the product of the imaginary terms", () => {
  const { teaching } = checks["N-CN.A.2"];
  expect(teaching?.worked).toMatch(/2 \+ 3i.*1 − 4i.*3 − i.*1 \+ 7i.*− 12i².*14 − 5i/);
  expect(teaching.prompt).toMatch(/−1 \+ 2i.*3 − i.*z \+ w.*z − w.*zw/);
  expect(teaching.hint).toMatch(/both signs.*four products/);
  expect(teaching.solution).toMatch(/2 \+ i.*−4 \+ 3i.*− 2i².*−1 \+ 7i/);
});

it("checks the added constant and both roots in each teaching equation", () => {
  const { teaching } = checks["N-CN.C.7"];
  expect(teaching?.worked).toMatch(
    /x² \+ 8x \+ 27 = 0.*16.*\(x \+ 4\)² = −11.*−4 ± √11 i.*−11 \+ 11 = 0/,
  );
  expect(teaching.prompt).toMatch(/x² − 6x \+ 16 = 0.*both roots/);
  expect(teaching.hint).toMatch(/−6.*square/);
  expect(teaching.solution).toMatch(/9.*\(x − 3\)² = −7.*3 ± √7 i.*−7 \+ 7 = 0/);
});

it("keeps teaching examples distinct from the independent questions across standards", () => {
  const prompts = Object.values(checks).flatMap((item) => [
    item.entry.prompt,
    item.return.prompt,
    item.confirmation.prompt,
  ]);
  for (const task of [
    "−36",
    "−112",
    "x² + 8x + 27",
    "x² − 6x + 16",
    "2 + 3i and w = 1 − 4i",
    "−1 + 2i and w = 3 − i",
  ]) {
    expect(
      prompts.some((prompt) => prompt.includes(task)),
      task,
    ).toBe(false);
  }
});
