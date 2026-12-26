import { expect, it } from "vitest";
import { generateClassCode } from "../session";
import { normalizeClassCode } from "../class-code";

it("makes eight readable characters and accepts lowercase entry", () => {
  const codes = Array.from({ length: 50 }, () => generateClassCode());
  for (const code of codes) {
    expect(code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ3479]{8}$/);
    expect(normalizeClassCode(" " + code.toLowerCase() + " ")).toBe(code);
  }
  expect(new Set(codes).size).toBeGreaterThan(1);
});
it("preserves exact legacy codes and rejects ambiguous or malformed new codes", () => {
  for (const value of ["test-Class-code", "11111111-2222-3333-4444-555555555555", "x".repeat(80)]) {
    expect(normalizeClassCode(" " + value + " ")).toBe(value);
  }
  for (const value of [
    "",
    "ABCDEF",
    "ABCD1234",
    "0OILZB85",
    "abcd efh",
    "abcdefghx",
    "abcdefghijk",
    "x".repeat(81),
  ]) {
    expect(normalizeClassCode(value)).toBeNull();
  }
});
