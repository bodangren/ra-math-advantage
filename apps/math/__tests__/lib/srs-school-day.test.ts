import { describe, expect, it } from "vitest";
import { schoolDayStart } from "@/lib/srs/school-day";

// Times are in UTC. The school day in Bangkok starts at 17:00 UTC.
const at = (time: string) => Date.parse(time);

describe("school day", () => {
  it("puts 06:30 and 09:00 on the same school day", () => {
    expect(schoolDayStart(at("2027-01-04T23:30:00Z"))).toBe(
      schoolDayStart(at("2027-01-05T02:00:00Z")),
    );
  });

  it("changes the day at midnight in Bangkok", () => {
    expect(schoolDayStart(at("2027-01-04T16:59:59.999Z"))).toBe(at("2027-01-03T17:00:00Z"));
    expect(schoolDayStart(at("2027-01-04T17:00:00Z"))).toBe(at("2027-01-04T17:00:00Z"));
  });
});
