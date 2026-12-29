// @vitest-environment node
import { expect, it } from "vitest";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { withoutName } from "@/lib/activities/practice-step-form";
import { authoredPractice } from "@/lib/activities/server-grading";

it.each([
  ["6.2", 3, "independent", "independent-13-factorization", "2*3*5", "30=5*3*3"],
  ["6.2", 3, "independent", "independent-13-factorization", "2×5×3=30", "30"],
  [
    "6.2",
    3,
    "independent",
    "independent-13-expand",
    "log_4(30)=log_4(3)+log_4(2)+log_4(5)",
    "log_4(30)=log_4(3)+log_4(2)+log_4(2)",
  ],
  ["6.2", 3, "independent", "independent-13-substitute", "0.5+0.7925+1.161", "2.4535"],
  ["6.2", 5, "independent", "independent-23-substitute", "4*1.5850", "6.34"],
  ["6.2", 5, "independent", "independent-23-power", "3^4", "9^2"],
  ["6.2", 5, "independent", "independent-23-power", "3⁴", "3⁵"],
  [
    "6.3",
    3,
    "independent",
    "independent-12-isolate",
    "x=(log(120)/log(5)+2)/4",
    "x=(log(120)/log(5)-2)/4",
  ],
  ["6.5", 1, "independent", "independent-7a-rate", "k=ln(8.4375)/30", "k=ln(8.437)/30"],
  ["6.1", 1, "independent", "independent-3-equation", "5^(-2)=1/25", "5²=1/25"],
  ["9.6", 1, "guided", "g1-midline", "y=0", "x=0"],
  ["6.2", 2, "independent", "independent-12-valid", "x=3/2", "y=3/2"],
  ["6.1", 6, "guided", "rule", "-2+2log_4(x+3)", "2+2log_4(x+3)"],
  ["6.1", 6, "independent", "rule", "1-3log(x-2)", "1+3log(x-2)"],
  ["6.5", 2, "guided", "guided-3-rate", "k=-ln(0.5)/32", "k=ln(0.5)/32"],
  ["6.5", 2, "guided", "guided-3-rate", "k=ln(0.5)/(-32)", "k=0.0216608494"],
  ["4.6", 5, "independent", "cubed-equation", "-8=2v+3", "8=2v+3"],
  ["4.6", 5, "independent", "cubed-equation", "2*v+3=-8", "2/v+3=-8"],
  ["5.1", 3, "guided", "rule", "g(x)=2^x-3", "g(x)=2^(x-3)"],
  ["5.1", 3, "guided", "rule", "y=2^x-3", "h(x)=2^x-3"],
  ["5.2", 1, "guided", "guided-2-exponents", "6x+12=8x-4", "6x+12=8x+4"],
  ["5.2", 4, "guided", "guided-exponents", "3x-9<-12x+6", "3x-9>-12x+6"],
  ["1.4", 1, "independent", "factorization", "(3x+1)(5x)=0", "15x^2+5x=0"],
  ["1.4", 1, "independent", "factorization", "(5x)*(3x+1)=0", "0=5x(3x+1)"],
  ["3.2", 5, "independent", "volume-equation", "0.973L^3=7784", "7784=0.973L^3"],
  ["4.2", 2, "independent", "swapped-equation", "-8y+9=x", "-8x+9=y"],
  ["4.2", 3, "guided", "swapped-equation", "5y²=x", "5y²=x=x"],
  ["5.1", 2, "independent", "g-asymptote", "-5 = y", "-5=x"],
  ["5.1", 1, "independent", "rule", "(5/2)^x = f(x)", "(5/2)^x = f(t)"],
  ["5.1", 2, "independent", "f-asymptote", "0=y", "y=0=y"],
  ["5.3", 4, "independent", "target-rule", "-11/2=y", "-11/2=x"],
  ["5.3", 4, "independent", "exponential-rule", "(2/3)e^(x+1)-6=y", "(2/3)e^(x+1)-6=x"],
  ["6.1", 5, "guided", "asymptote", "0=x", "0=y"],
  ["6.3", 6, "independent", "independent-28-log-rule", "log_9(x+2)=y", "log_9(x-2)=y"],
  ["6.3", 6, "independent", "independent-28-log-rule", "log_9(x+2)=f(x)", "log_9(x+2)=f(t)"],
  ["7.3", 3, "independent", "independent-12-horizontal-asymptote", "435=C", "435=n"],
  ["7.4", 3, "independent", "independent-10-vertical-asymptote", "-7/2=x", "-7/2=y"],
  ["7.4", 4, "independent", "independent-14-slant-asymptote", "2x+11=y", "2x+11=x"],
  ["9.3", 4, "independent", "model", "22-12cos(pi*t/2)=d(t)", "22+12cos(pi*t/2)=d(t)"],
  ["9.6", 5, "independent", "i5-model", "3sin(θ)-2=y", "3sin(θ)-2=x"],
  ["9.6", 1, "independent", "i1-midline", "0=y", "0=x"],
  ["6.2", 2, "independent", "independent-12-factor", "(2x-3)(3x+1)=0", "(2x-3)(3x-1)=0"],
  ["5.1", 6, "independent", "right", "0", "1"],
  ["5.1", 6, "independent", "right", "y approaches 0", "y approaches infinity"],
  ["5.1", 6, "independent", "right", "f(x) approaches zero", "f(x) approaches one"],
  ["4.5", 5, "independent", "simplified-1", "sqrt(2)*36", "12sqrt(18)"],
  ["4.5", 5, "independent", "simplified-1", "36*sqrt(2)", "36sqrt(3)"],
  ["4.5", 5, "independent", "simplified-1", "36*sqrt(2)", "3sqrt(2)*6"],
  ["4.5", 5, "independent", "simplified-4", "60.0", "120/2"],
  ["1.3", 7, "guided", "real-part", "6/25", "12/50"],
  ["7.1", 3, "independent", "independent-12-product-numerators", "98wx²y³z⁴", "98Wx²y³z⁴"],
  ["2.4", 2, "guided", "quotient", "X+14", "N+14"],
  ["2.4", 2, "independent", "quotient", "N+2", "N-2"],
  ["7.4", 3, "independent", "independent-10-function", "(X-3)/(2x+7)", "(X-3)/(2x-7)"],
  ["7.1", 1, "guided", "guided-4-factor-numerator", "(X-8)²(x+2)", "(x-8)³(x+2)"],
  ["7.1", 3, "independent", "independent-12-product-numerators", "98wx²y³z⁴", "98wx²y³z⁵"],
  ["4.6", 1, "guided", "guided-set", "+3", "3.1"],
  ["4.6", 1, "guided", "guided-set", "3.0", "3/0"],
  ["4.6", 3, "independent", "independent-candidate", "242/8", "242/9"],
  ["4.6", 3, "independent", "independent-candidate", "30.250", "3 0.25"],
  ["4.5", 6, "independent", "multiplier", "sqrt(10x³)", "sqrt(10x²)"],
  ["1.1", 1, "guided", "domain", "all reals", "x>=0"],
  ["1.1", 1, "guided", "domain", "(-inf, inf)", "(-inf, 0)"],
  ["1.1", 1, "guided", "range", "[-3, inf)", "(-3, inf)"],
  ["1.1", 1, "guided", "range", "y ≥ -3", "x>=-3"],
  ["2.2", 3, "independent", "relevant-range", "y >= 1.5", "y > 1.5"],
  ["5.1", 1, "guided", "range", "(0, inf)", "[0, inf)"],
  ["7.4", 3, "independent", "independent-10-y-intercept", "-6/14", "-6/15"],
] as const)(
  "grades IM3 %s example %i %s %s with %s and rejects %s",
  (lesson, number, mode, id, valid, invalid) => {
    const practice = authoredPractice(lesson, number, mode)!;
    const check = (raw: string) =>
      gradeLesson11Practice(practice, { [id]: raw }, true).find((p) => p.partId === id);
    expect(check(invalid)).toMatchObject({ isCorrect: false });
    expect(check(valid)).toMatchObject({ rawAnswer: valid, isCorrect: true });
  },
);

it("accepts an interval for an inequality key and keeps a requested interval", () => {
  const check = (lesson: string, number: number, label: string, raw: string) => {
    const practice = authoredPractice(lesson, number, "guided")!;
    const { id } = practice.fields.find((field) => field.label === label)!;
    return gradeLesson11Practice(practice, { [id]: raw }, true).find((p) => p.partId === id)!
      .isCorrect;
  };
  expect(check("4.2", 6, "Physical domain of the radius", "[0, infinity)")).toBe(true);
  expect(check("4.2", 6, "Physical domain of the radius", "(0, infinity)")).toBe(false);
  expect(check("5.2", 4, "Solution interval", "(-inf, 1)")).toBe(true);
  // The prompt asks for interval notation.
  expect(check("5.2", 4, "Solution interval", "x<1")).toBe(false);
});

it("keeps the earlier verdict for a log rule that only the current rule reads", () => {
  const practice = authoredPractice("6.1", 6, "guided")!;
  const check = (rule?: "stepForms") =>
    gradeLesson11Practice(practice, { rule: "-2+2log4(x+3)" }, true, rule).find(
      (p) => p.partId === "rule",
    )!.isCorrect;
  expect(check("stepForms")).toBe(false);
  expect(check()).toBe(true);
});

it.each([
  ["1", "x-value at the larger y-root", "x=1", "y=1"],
  ["2", "Range", "y=2", "x=2"],
  ["2", "Domain", "x=2", "y=2"],
])("reads only the variable that the label asks for: %s, %s", (value, label, right, wrong) => {
  expect(withoutName(right, label)).toBe(value);
  expect(withoutName(wrong, label)).toBe(wrong);
});

it("rejects y=1 for an x-value in Lesson 1.8", () => {
  const practice = authoredPractice("1.8", 1, "independent")!;
  const field = practice.fields.find(({ label }) => /x-value at the larger y-root/i.test(label))!;
  const correct = (value: string) =>
    gradeLesson11Practice(practice, { [field.id]: value }).find(({ partId }) => partId === field.id)
      ?.isCorrect;
  expect([correct("1"), correct("x=1"), correct("y=1")]).toEqual([true, true, false]);
});
