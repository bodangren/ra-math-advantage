import { expect, it } from "vitest";
import { isAcademicYear } from "@/lib/courses/academic-year";

it("accepts consecutive four-digit years", () => {
  expect(isAcademicYear("2026-2027")).toBe(true);
  expect(isAcademicYear("2099-2100")).toBe(true);
});
it.each([
  "2026-2028",
  "2027-2026",
  "2026-2026",
  "2026",
  "26-27",
  "2026-2027 ",
  " 2026-2027",
  "2026-2027\n",
  "2026/2027",
])("rejects '%s'", (year) => {
  expect(isAcademicYear(year)).toBe(false);
});
