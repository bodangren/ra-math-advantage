import { describe, expect, it } from "vitest";
import { parseClosedDomainRay, parseDomainRay } from "@/lib/activities/restricted-inverse-graph";

describe("piecewise graph domain rays", () => {
  it("recognizes an excluded endpoint in both notations", () => {
    const expected = { bounds: [-Infinity, -1], endpoint: -1, closed: false };
    expect(parseDomainRay("x<−1")).toEqual(expected);
    expect(parseDomainRay("(-∞,-1)")).toEqual(expected);
    expect(parseClosedDomainRay("x<−1")).toBeUndefined();
  });

  it("recognizes an included endpoint using the correct input variable", () => {
    expect(parseDomainRay("t≥2", "t")).toEqual({
      bounds: [2, Infinity],
      endpoint: 2,
      closed: true,
    });
    expect(parseClosedDomainRay("[2,inf)", "t")).toEqual([2, Infinity]);
    expect(parseClosedDomainRay("(-infinity,2]")).toEqual([-Infinity, 2]);
    expect(parseDomainRay("x>=2", "t")).toBeUndefined();
  });
});
