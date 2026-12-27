import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync("curriculum/precalc/" + file, "utf8");
const { periods } = JSON.parse(read("implementation/class-period-packages/unit-1.json")) as {
  periods: { period: number; dailyPhases: Record<string, string> }[];
};
const plan = read("unit-1-class-period-plan.md");
const day = (period: number) => periods[period - 1].dailyPhases;
const row = (period: number) => plan.split("\n").find((line) => line.startsWith(`| ${period} |`));

describe("Unit 1 daily tasks", () => {
  it("counts all 40 instruction days, including the last modeling period", () => {
    expect(periods).toHaveLength(48);
    expect(plan).toContain("| 1.14 Model Construction | 2–3 | 3 |");
    expect(plan).toContain("| **Subtotal** | **24–34** | **40** |");
  });

  it("gives the authored values and separates the rate preview from Topic 1.1 evidence", () => {
    expect(day(1).independentPractice).toContain("−8, −3, −3, 2, 8");
    expect(day(1).independentPractice).toContain("Topic 1.2 preview");
    expect(day(1).exitEvidence).toContain("15, 9, 5, 5, 12");
    expect(day(1).exitEvidence).toMatch(/linearly|straight segments/);
    expect(day(2).scaffoldedExamples).not.toMatch(/will appear exactly/i);
  });

  it("specifies units and separates sampled trends from claims about the full curve", () => {
    expect(day(4).exitEvidence).toContain("80−6t");
    expect(day(6).warmUp).toMatch(/dollars.*years/);
    expect(day(6).exitEvidence).toMatch(/could|consistent/i);
    expect(day(8).scaffoldedExamples).toContain("−30, −20, −10");
    expect(day(9).exitEvidence).toMatch(/quadratic.*unit/i);
  });

  it("distinguishes restricted extrema and possible degree from global behavior", () => {
    const cubic = (x: number) => -2 * x ** 3 + 15 * x ** 2 - 24 * x;
    expect([0, 1, 4, 5].map(cubic)).toEqual([0, -11, 16, 5]);
    expect(day(12).scaffoldedExamples).toContain("[0,5]");
    expect(day(12).scaffoldedExamples).toMatch(/neither an absolute maximum nor an absolute minimum/);
    expect(day(12).independentPractice).not.toContain("has global max");
    expect(day(14).warmUp).toContain("one point of inflection");
    expect(day(14).independentPractice).toContain("−(x+2)²+5");
    for (const n of [12, 14]) expect(row(n)).toMatch(/minimum (?:possible )?degree|lower bound/);
  });

  it("states the real coefficient condition and tests factors in their written order", () => {
    expect(day(15).independentPractice).toMatch(/real coefficients/);
    expect(day(15).exitEvidence).not.toContain("x³−4x");
    expect([-2 - 3, -2 + 1, -2 + 4]).toEqual([-5, -1, 2]);
    expect(day(17).scaffoldedExamples).toContain("(−)(−)(+)");
    expect(day(17).exitEvidence).not.toContain("/(x−2)");
  });

  it("uses a degree gap of one for a slant asymptote and excludes a zero quadratic coefficient", () => {
    const example = day(23).scaffoldedExamples;
    expect(example).toContain("n=d+1");
    expect(example).toContain("11x²+13x");
    for (const x of [-2, 0, 3]) {
      expect(-3 * x * (x ** 3 + 4 * x + 4) + 11 * x ** 2 + 13 * x).toBe(-3 * x ** 4 - x ** 2 + x);
    }
    expect(day(24).exitEvidence).toContain("c ≠ 0");
  });

  it("uses the same factors for partial cancellation in the lesson plan and daily guide", () => {
    for (const text of [day(32).topicIntroduction, row(32)]) {
      expect(text).toContain("(x+1)(x−2)²/((x−2)(x+1)²)");
      expect(text).toContain("(x−2)/(x+1)");
    }
    expect(day(32).topicIntroduction).toContain("(2,0)");
    expect(day(32).topicIntroduction).toContain("x = −1");
    expect(day(31).exitEvidence).not.toMatch(/=12|\(2, ?12\)/);
    expect(day(34).independentPractice).not.toContain("375");
    expect(day(36).exitEvidence).toContain("x²");
  });

  it("maps a horizontal scale before the shift in factored form and uses independent exits", () => {
    expect(day(39).topicIntroduction).toContain("p/b+h");
    expect(day(40).warmUp).toContain("4−2f(5−x)");
    expect(day(40).warmUp).toContain("[−8,10]");
    expect(day(40).exitEvidence).not.toContain("−2f(x−1)+3");
    expect(day(41).topicIntroduction).toContain("p/2−2");
    expect(day(41).exitEvidence).not.toContain("−f(2x+4)+1");
  });

  it("fits the stated baby weights and divides differences by the input gaps", () => {
    const t = [4, 5, 6, 8, 12];
    const y = [4.2, 4.4, 4.8, 5.1, 5.7];
    const error = t.map((x, i) => y[i] - (0.185 * x + 3.545));
    expect(error.reduce((sum, e) => sum + e, 0)).toBeCloseTo(0, 10);
    expect(error.reduce((sum, e, i) => sum + e * t[i], 0)).toBeCloseTo(0, 10);
    for (const text of [row(42), day(42).scaffoldedExamples, day(44).scaffoldedExamples, day(46).warmUp]) {
      expect(text).toContain("0.185t+3.545");
    }
    expect(day(42).scaffoldedExamples).toContain("0.2, 0.4, 0.15, 0.15");
    expect(day(42).guidedPractice).toContain((0.185 * 7.5 + 3.545 - 0.7).toFixed(4));
    expect(day(43).independentPractice).not.toContain("2.7");
  });

  it("uses the fitted models, correct units and evidence of prediction limits", () => {
    expect(day(44).scaffoldedExamples).toContain("52.36%");
    expect(day(44).independentPractice).not.toContain("9.21");
    for (const text of [day(45).scaffoldedExamples, row(45)]) {
      expect(text).toContain("−1.6 percentage points");
      expect(text).not.toMatch(/58\.78|−3\.78/);
    }
    expect(day(46).scaffoldedExamples).toContain("177.14");
    expect(day(46).scaffoldedExamples).toContain("−137.18");
    expect(day(47).exitEvidence).toMatch(/x²/);
  });

  it("requires a graph, a comparison near two points and changes between rates", () => {
    expect(day(3).independentPractice).toMatch(/cyclist.*[Dd]raw.*distance.*time/);
    expect(day(5).independentPractice).toContain("[0.9,1.1]");
    expect(day(5).independentPractice).toContain("[3.9,4.1]");
    expect(day(6).independentPractice).toMatch(/distance.*speed/);
    expect(day(7).independentPractice).toMatch(/sequence.*2ⁿ/);
    expect(day(8).independentPractice).toMatch(/divide.*2.*consecutive rates/i);
  });

  it("checks polynomial parity, division, full expansion and rule construction", () => {
    expect(day(17).independentPractice).toMatch(/even, odd or neither/);
    expect(day(17).exitEvidence).toContain("p(−x)");
    expect(day(34).independentPractice).toMatch(/quotient.*remainder/);
    expect(day(36).independentPractice).toMatch(/[Ee]xpand.*\(2x−3\)⁴.*coefficient/);
    expect(day(41).independentPractice).toMatch(/[Ww]rite.*rule.*left 3/);
  });

  it("reserves the stock and percentage answers for independent work", () => {
    expect(day(43).scaffoldedExamples).not.toMatch(/87\.58|36\.57|185\.97/);
    expect(day(43).independentPractice).toMatch(/87\.58.*assumption.*risk/);
    expect(day(45).warmUp).not.toContain("2021");
    expect(day(45).independentPractice).toMatch(/salt.*concentration.*domain/);
    expect(day(46).independentPractice).toMatch(/2021.*residual/);
    expect(row(46)).toMatch(/balloon.*2\.5.*8/);
  });
});

it("includes the last objective in each review and assessment range", () => {
  for (const [day, start, end] of [
    [10, "1.1.A", "1.3.B"],
    [20, "1.1.A", "1.6.A"],
    [37, "1.7.A", "1.11.C"],
    [47, "1.1.A", "1.14.C"],
  ] as const) {
    for (const period of periods.slice(day - 1, day + 1)) {
      expect(period).toMatchObject({
        competencyTarget: {
          learningObjectiveFamily: start + "-" + end,
          essentialKnowledgeFamily: start + ".*-" + end + ".*",
        },
      });
    }
  }
});

it("tracks both original exclusions and the sign of the transformed rational function", () => {
  const guide = read("topics/unit-1-topic-1.12.md");
  const example = guide.split("- Example 7")[1].split("- Example 8")[0];
  expect(example).toContain("−4r(−x/2)");
  const image = (p: number) => -2 * p;
  const pole = image(-4);
  const hole = image(3);
  const zero = image(-1);
  expect(example).toContain("vertical asymptote at x = " + pole);
  expect(example).not.toContain("x = −8");
  expect(example).toContain("hole at x = " + String(hole).replace("-", "−"));
  expect(example).toContain("k(x) ≥ 0 on [" + zero + ", " + pole + ")");
  expect(guide).toContain("4 − 2(10) = −16");
  expect(guide).toMatch(/range is \(−16, 20\]/i);
  expect(guide).toContain("range is $[-16,20]$");
});

it("keeps function graphs separate from periodic modeling in the Unit 1 guides", () => {
  expect(read("course-spec.md")).toContain("FRQ 3: Modeling a Periodic Context");
  for (let topic = 1; topic <= 14; topic++) {
    const guide = read("topics/unit-1-topic-1." + topic + ".md");
    expect.soft(guide.includes("FRQ 3 (Function Concepts"), String(topic)).toBe(false);
    if ([4, 5, 9, 10, 12].includes(topic)) expect(guide).toContain("FRQ 1 (Function Concepts)");
  }
});
