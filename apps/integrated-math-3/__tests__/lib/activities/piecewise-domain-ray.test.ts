import { describe, expect, it } from "vitest";
import { parseClosedDomainRay, parseDomainRay } from "@/lib/activities/restricted-inverse-graph";

describe("piecewise graph domain rays", () => {
  it("recognizes an excluded endpoint in both notations", () => {
    const expected = { bounds: [-Infinity, -1], endpoint: -1, closed: false };
    expect(parseDomainRay("x<−1")).toEqual(expected);
    expect(parseDomainRay("−1 > x")).toEqual(expected);
    expect(parseDomainRay("(-∞,-1)")).toEqual(expected);
    expect(parseClosedDomainRay("x<−1")).toBeUndefined();
    expect(parseClosedDomainRay("−1 > x")).toBeUndefined();
    expect(parseDomainRay("−1 < x")).toEqual(parseDomainRay("x > -1"));
  });

  it("recognizes an included endpoint using the correct input variable", () => {
    expect(parseDomainRay("t≥2", "t")).toEqual({
      bounds: [2, Infinity],
      endpoint: 2,
      closed: true,
    });
    expect(parseClosedDomainRay("[2,inf)", "t")).toEqual([2, Infinity]);
    expect(parseClosedDomainRay("2 <= t", "t")).toEqual([2, Infinity]);
    expect(parseClosedDomainRay("2 ≥ t", "t")).toEqual([-Infinity, 2]);
    expect(parseClosedDomainRay("(-infinity,2]")).toEqual([-Infinity, 2]);
    expect(parseDomainRay("x>=2", "t")).toBeUndefined();
  });

  it.each(["2 ≤ x", "2 ≤ t ≤ 4", "2 0 ≤ t", "2 < = t", "∞ > t", "2 <= t + 1"])(
    "rejects an invalid domain for t in %s",
    (raw) => expect(parseDomainRay(raw, "t")).toBeUndefined(),
  );
});
