// @vitest-environment node
import { expect, it } from "vitest";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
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
  ["4.6", 5, "independent", "cubed-equation", "-8=2v+3", "8=2v+3"],
  ["4.6", 5, "independent", "cubed-equation", "2*v+3=-8", "2/v+3=-8"],
  ["5.1", 3, "guided", "rule", "g(x)=2^x-3", "g(x)=2^(x-3)"],
  ["5.1", 3, "guided", "rule", "y=2^x-3", "h(x)=2^x-3"],
  ["5.2", 1, "guided", "guided-2-exponents", "6x+12=8x-4", "6x+12=8x+4"],
  ["5.2", 4, "guided", "guided-exponents", "3x-9<-12x+6", "3x-9>-12x+6"],
  ["1.4", 1, "independent", "factorization", "(3x+1)(5x)=0", "15x^2+5x=0"],
  ["1.4", 1, "independent", "factorization", "(5x)*(3x+1)=0", "0=5x(3x+1)"],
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
