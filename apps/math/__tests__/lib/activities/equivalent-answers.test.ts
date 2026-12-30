import { expect, it } from "vitest";
import { AUTHORED_LESSON_EXAMPLES } from "@/lib/activities/server-grading";
import { independentExtensions } from "@/curriculum/im3/independent-extensions";
import { gradeLesson11Practice, type Lesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { independentLesson, independentPractice } from "@/lib/courses/independent";

function accepts(practice: Lesson11Practice, id: string, answer: string) {
  return gradeLesson11Practice(practice, { [id]: answer }).find((p) => p.partId === id)?.isCorrect;
}

// Each row has correct answers that an earlier checker rejected, and incorrect answers.
it.each([
  ["1.1-3", "range", ["0<=R(x)<=10140", "0≤y≤10140"], ["0<=R<=1014"]],
  ["1.2-2", "product-equation", ["(9-x)x=-36", "x(-x+9)=-36"], ["x(9+x)=-36"]],
  ["1.2-3", "left-bracket", ["-4 and -3", "-4, -3"], ["-4 and -2"]],
  ["1.4-3", "feasible-time", ["5 seconds", "5"], ["5 feet", "6 seconds"]],
  ["1.5-1", "root-equation", ["5-x=±6", "x-5=6, x-5=-6"], ["x-5=6", "x+5=±6"]],
  ["1.5-9", "vertex-form", ["f(x)=-3(x+1)^2-2"], ["f(x)=-3(x-1)^2-2"]],
  ["1.5-11", "vertex-form", ["-16(t-3.5)^2+202"], ["-16(t+3.5)^2+202"]],
  ["1.7-5", "model", ["(8+x)(4+x)<=96", "96>=(4+x)(8+x)"], ["(8+x)(4+x)>=96", "(8+x)(4+x)<96"]],
  ["1.8-1", "linear-x", ["-1+y", "x=y-1"], ["x=y+1", "1-y"]],
  ["1.8-2", "eliminated", ["-x+x^2=2"], ["x+x^2=2"]],
  ["1.8-6", "equated", ["2x^2-3=33-2x^2"], ["2x^2-3=33+2x^2"]],
  ["2.2-3", "relevant-range", ["N>=1.5", "N(t)≥1.5"], ["N>1.5"]],
  ["2.2-3", "end-behavior", ["approaches infinity", "∞"], ["approaches negative infinity"]],
  ["4.2-6", "correct-inverse", ["h=2A/B", "(2A)/B", "(2/B)A"], ["A/(2B)", "2B/A"]],
  ["4.3-1", "independent-imaginary-root", ["8y^4|z^3|i", "8i*y^4*abs(z^3)"], ["8y^4|z^3|"]],
  ["4.3-2", "independent-sixth-root", ["|3(x-4)|", "3*|x-4|", "3|4-x|"], ["3(x-4)", "3|x+4|"]],
  ["4.3-5", "radical-form", ["1/(root(4,16))^5"], ["1/(root(5,16))^4"]],
  ["4.3-6", "b-rewrite", ["root(5,y)/y", "(y^(1/5))/y"], ["root(5,y)"]],
  ["4.3-6", "b-real-domain", ["all real numbers except 0", "y<0 or y>0"], ["all real numbers"]],
  ["4.4-2", "reflection", ["across the x-axis", "over the x-axis"], ["across the y-axis"]],
  ["4.5-2", "independent-simplified", ["(3n^4*root(3,2))/(2q^2)"], ["(3n^4*root(3,2))/(2q)"]],
  ["4.5-4", "independent-answer", ["-20x*y^2*root(5,3x)"], ["20xy^2*root(5,3x)"]],
  ["4.6-1", "independent-squared", ["k-4=6^2"], ["k-4=6"]],
  ["4.6-3", "independent-isolated", ["2√x=11", "√x=5.5"], ["2√x=-11"]],
  ["4.6-10", "independent-isolated", ["4sqrt(x)=30", "√x=7.5"], ["4sqrt(x)=22"]],
  ["4.6-6", "exact-intersection-y", ["√123/3", "sqrt(123)/3"], ["√41/3"]],
  ["5.1-1", "right-end", ["∞", "f(x)→∞", "y approaches infinity"], ["0", "-∞"]],
  ["5.1-1", "left-end", ["0", "f(x)→0", "approaches zero"], ["1"]],
  ["5.1-5", "compare21", ["0.75<1", "0 < 0.75 < 1"], ["0.75>1"]],
  ["5.2-1", "independent-5-rewrite", ["(3^2)^(-x+5)=(3^3)^(6x-10)"], ["(3^2)^(-x+5)=3^(6x-10)"]],
  ["5.2-3", "independent-substitution", ["A=2500(1+0.061/4)^(4*10)"], ["A=2500(1+0.061)^(4*10)"]],
  ["5.3-1", "independent-5-exponents", ["3*4x=12x", "3(4x)=12x"], ["3+4x=12x"]],
  ["5.4-4", "independent-20-substitution", ["512=a_1(1/8)^(3-1)"], ["512=a_1(1/8)^3"]],
  ["5.4-5", "independent-24-recursive", ["a_n=6a_{n-1}"], ["a_n=6a_{n+1}"]],
  ["5.4-9", "substitution-35", ["S_8=(-3)(1-(-2)^8)/(1-(-2))"], ["S_8=3(1-(-2)^8)/(1-(-2))"]],
  ["6.1-5", "second-right", ["inf", "infinity"], ["0"]],
  ["6.2-6", "independent-26-new-amplitude", ["10^3.5", "0.1*10^4.5"], ["10^4.5"]],
  ["6.3-4", "independent-32-solution", ["(-∞,-0.995)", "n<-0.995"], ["(-0.995,∞)", "n<=-0.995"]],
  [
    "6.3-6",
    "independent-28-isolate",
    ["log_9(x+2)=13/10", "log_9(x+2)=1.30"],
    ["1.3=log_9(x-2)", "9^1.3=x+2"],
  ],
  ["6.5-1", "independent-7a-model", ["80e^(0.071089535t)"], ["80e^(0.71089535t)"]],
  ["6.5-3", "independent-5-check", ["22%", "22"], ["78%", "0.22%"]],
  ["7.1-5", "independent-23-divisor-denominator-restriction", ["a!=b and a!=-b"], ["a!=b"]],
  ["7.2-1", "independent-6-domain", ["g≠0, h≠0", "g and h"], ["g≠1, h≠0"]],
  ["7.2-5", "independent-18-top-first-cleared", ["10x-5", "5(-1+2x)"], ["10x-1"]],
  ["7.3-2", "independent-8-domain", ["all real numbers except 0", "x<0 or x>0"], ["x>0"]],
  ["7.3-2", "independent-8-y-intercept", ["DNE", "no y-intercept"], ["4", "no x-intercept"]],
  ["7.3-3", "independent-12-domain", ["natural numbers", "{1,2,3,...}"], ["whole numbers"]],
  ["7.5-1", "independent-2-substitution", ["x=8(-11/3)", "x=-(11/3)(8)"], ["x=8+(-11/3)"]],
  ["7.6-2", "independent-9-cleared-equation", ["(x-8)+x=2(2x-3)"], ["(x-8)-x=2(2x-3)"]],
  ["7.6-3", "independent-mixture-equation", ["(40+0.6x)/(x+200)=0.4"], ["(40+0.6x)/200=0.4"]],
  [
    "7.6-7",
    "independent-26-algebraic-solution",
    ["n>418.125 or n<0", "(-inf,0)U(418.125,inf)"],
    ["n>418.125"],
  ],
  ["8.2-2", "independent-17-ace-probability", ["66%", "0.66"], ["6.6%", "66"]],
] as const)("reads equivalent answers in IM3 %s %s", (key, id, correct, incorrect) => {
  const [lesson, number] = key.split("-");
  const practice =
    AUTHORED_LESSON_EXAMPLES[lesson].find((e) => e.number === Number(number))?.independent ??
    independentExtensions[key].practice;
  for (const answer of correct) expect(accepts(practice, id, answer), answer).toBe(true);
  for (const answer of incorrect) expect(accepts(practice, id, answer), answer).toBe(false);
});

it.each([
  ["im1", "module-1-lesson-2", "q1", ["n × 4 − 9", "(4n) − 9", "4(n) − 9"], ["9 − 4n"]],
  ["im1", "module-1-lesson-2", "q2", ["15 + (6 × v)", "15 + v × 6", "(6v) + 15"], ["15v + 6"]],
  ["im1", "module-2-lesson-1", "q2", ["y = 60 + 15(x)", "y = 60 + x × 15"], ["y = 60(x) + 15"]],
  ["im1", "module-5-lesson-5", "q1", ["y=13/5x+1/5", "y=(13/5)x+1/5"], ["y=5/13x+1/5"]],
  ["im2", "module-9-lesson-3", "q1", ["y=4x+(-7)", "y=4x+-7"], ["y=4x-(-7)", "y=4x+(7)"]],
  ["im2", "module-11-lesson-6", "q2", ["(x-3)"], ["(x+3)"]],
  ["im2", "module-12-lesson-4", "q3", ["y=x^2+(-3)x+(-10)"], ["y=x^2-(-3)x+(-10)"]],
  ["im2", "module-8-lesson-5", "q3", ["y>=3x+(-5)"], ["y>3x+(-5)", "y>=3x-(-5)"]],
] as const)("reads equivalent answers in %s %s %s", (course, slug, id, correct, incorrect) => {
  const practice = independentPractice(independentLesson(course, slug)!);
  for (const answer of correct) expect(accepts(practice, id, answer), answer).toBe(true);
  for (const answer of incorrect) expect(accepts(practice, id, answer), answer).toBe(false);
});
