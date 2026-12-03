import { describe, expect, it } from "vitest";
import {
  parseClosedDomainRay,
  parseRestrictedInverseExpression,
} from "@/lib/activities/restricted-inverse-graph";

describe("restricted inverse graph input", () => {
  it.each([
    ["sqrt(x/5)", "sqrt(x/5)"],
    ["sqrt(x/7)", "sqrt(x/7)"],
    ["√(x/5)", "sqrt(x/5)"],
    ["(sqrt((x/5)))", "sqrt(x/5)"],
    ["-sqrt(x−4)", "-sqrt(x-4)"],
    ["−(√(x-4))", "-sqrt(x-4)"],
    ["-1 + sqrt(x-3)", "-1+sqrt(x-3)"],
    ["(-1 − √(x−3))", "-1-sqrt(x-3)"],
    ["4 + √(x+8)", "4+sqrt(x+8)"],
    ["-2−√(x/3)", "-2-sqrt(x/3)"],
    ["√(x−9)", "sqrt(x-9)"],
  ])("normalizes the safe branch %s", (raw, expression) => {
    expect(parseRestrictedInverseExpression(raw)).toEqual({ expression });
  });

  it.each([
    "-1 ± sqrt(x-3)",
    "sqrt(x+y)",
    "sqrt(1/x)",
    "sqrt(x/0)",
    "sqrt(x/-0)",
    "sqrt(x/1e999)",
    "1e999+sqrt(x)",
    "sqrt(x-4)+alert(1)",
    "y=sqrt(x-4)",
    "sqrt(x-4) garbage",
    "sqrt(x-4",
    "",
    null,
  ])("rejects unsupported branch input %s", (input) => {
    expect(parseRestrictedInverseExpression(input)).toBeUndefined();
  });

  it.each([
    ["x>=0", [0, Infinity]],
    ["x ≥ 3", [3, Infinity]],
    ["x<=-1", [-Infinity, -1]],
    ["[0,∞)", [0, Infinity]],
    ["[3,+infinity)", [3, Infinity]],
    ["(-∞,−1]", [-Infinity, -1]],
  ])("parses closed ray %s", (raw, bounds) => {
    expect(parseClosedDomainRay(raw)).toEqual(bounds);
  });

  it.each([
    "x>0",
    "x<3",
    "(0,infinity)",
    "[0,infinity]",
    "(-infinity,3)",
    "[3,infinity) suffix",
    "x>=3 extra",
    "x>=Infinity",
    "",
    undefined,
  ])("rejects malformed or non-closed ray %s", (input) => {
    expect(parseClosedDomainRay(input)).toBeUndefined();
  });
});
