# Topic 1.8: Rational Functions and Zeros

## CED Identity

- Unit: 1
- Unit title: Polynomial and Rational Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `1.8`
- Learning-objective family: `1.8.A`
- Essential-knowledge family: `1.8.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- [AP Precalculus Course and Exam Description, Fall 2026, printed page 40](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=47)
- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-1.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 1.8.A: Determine the zeros of rational functions. Use **Example 3**. Check **Problem 2** in Independent Practice. Check real zeros in the original domain.

## CED Essential Knowledge

- EK 1.8.A.1: A real zero of the numerator is a zero of the rational function if it is in the domain of the original function.
- EK 1.8.A.2: Use the real zeros of the numerator and denominator to locate real zeros and possible vertical asymptotes. Use these and any other excluded values as boundaries for the intervals in a rational inequality.

## Passwater Scaffolding Notes

- Review the polynomial sign chart from Topic 1.5. Add the excluded values to the sign chart for a rational function.
- Ask students to define rational function, real zero, domain restriction, and sign chart.
- Find the zeros of the original denominator before you cancel factors. Keep these values excluded after cancellation. Check each numerator zero against the original domain.
- Use the Passwater method for rational inequalities.
  1. Move all terms to one side. Keep 0 on the other side.
  2. Write the terms as one fraction. Keep all restrictions from the original denominators.
  3. Find the real zeros of the numerator and denominator.
  4. Put the zeros and all excluded values on the sign chart in order.
  5. Mark each excluded value with an open circle.
  6. Test one value in each interval.
  7. Write the solution in interval notation. Include a zero only if the inequality permits equality and the function is defined there.

## Worked Examples

- Example 1. Solve (x−2)/((x+6)(x−3)) ≥ 0.
  - Mark −6, 2, and 3 in order. The function is undefined at −6 and 3. The zero is 2.
  - Test −7, −5, 5/2, and 4. The signs are −, +, −, + from left to right.
  - Include 2 because the inequality permits equality. The solution is (−6, 2] ∪ (3, ∞).
- Example 2. Solve (x²−4)/(x²−10x+25) < 0.
  - Factor to get (x−2)(x+2)/(x−5)². The zeros are −2 and 2. The function is undefined at 5.
  - Test −3, 0, 3, and 6. The signs are +, −, +, + from left to right.
  - The solution is (−2, 2). The inequality is strict, so exclude both zeros.
- Cancellation example. Find the real zeros of f(x) = (x²−25)/(x²+x−30).
  - Factor to get (x−5)(x+5)/((x+6)(x−5)). Exclude −6 and 5 from the original domain.
  - On this domain, the rule is (x+5)/(x+6). The only zero is −5.
- Example 5. Solve ((x−1)(x+2)²)/(x−2) ≥ 0.
  - The zeros are −2 and 1. The function is undefined at 2.
  - Test −3, −1, 3/2, and 3. The signs are +, +, −, + from left to right. The squared factor keeps the same sign on both sides of −2.
  - Include both zeros because the inequality permits equality. The solution is (−∞, 1] ∪ (2, ∞).

## Guided Practice

- Period 25. Solve (x+1)/(x−4) ≥ 0. Mark the zero −1 and the excluded value 4. The signs are +, −, + from left to right. The solution is (−∞, −1] ∪ (4, ∞).
- Period 26. Find the real zeros of y = (3x²+x−2)/((x−1)(x+5)). Factor the numerator as (3x−2)(x+1). Exclude −5 and 1 from the domain. The zeros are −1 and 2/3.
- Period 27. Solve 1/(x−1)² ≤ 0. The expression is undefined at x = 1. It is positive at every other real value of x. The solution is ∅.

## Independent Practice Description

- Problem 1. Solve (2x)/(x+1) < 0. Identify the zero and the excluded value. Build a sign chart. Write the solution in interval notation.
- Problem 2. Find the real zeros of f(x) = (x²−9)/(x²−2x−15).
- Problem 3. Solve (x+4)/(x−2) ≤ 0. Show the sign chart. Explain why each endpoint is included or excluded.

## FRQ Expectations

- Ask students to identify the real zeros of a rational function from an equation or graph and justify each zero.
- AP mathematical practices targeted:
  - 1.A: Execute algebraic procedures (factor, build sign chart, test intervals).
  - 2.B: Use appropriate notation (interval notation with correct open/closed endpoints).
  - 3.C: Justify conclusions (explain why an endpoint is included or excluded).

## App-Build Notes

- Recommended componentKey: `step-by-step-solver`
- Give feedback on factoring, the original domain, and the signs of each interval.
- Students can make sign charts and test intervals by hand. A graph can help students verify the solution.
- See periods 25–27 in the [Unit 1 class period plan](../unit-1-class-period-plan.md) for the daily sequence.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-01-polynomial-rational/lesson-1-8/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** The zeros are $-2$ and 1. Exclude 2. The signs on $(-\infty,-2),(-2,1),(1,2),(2,\infty)$ are $+,+,-,+$. The square gives zero without a sign change at $-2$. Include both zeros. The solution is $(-\infty,1]\cup(2,\infty)$.

**Problem 2.** For $x\ne1$, the denominator is strictly positive. The numerator is 1, so the quotient is positive. At 1 it is undefined. The solution is the empty set $\varnothing$.

**Problem 3.** The numerator factors as $(3x-2)(x+1)$. The excluded inputs are 1 and $-5$. Both candidates are allowed, so the zeros are $2/3$ and $-1$.

## Independent Practice Key

**Problem 1.** The denominator vanishes at $-1$. The numerator vanishes at 0.

| Input | $(-\infty,-1)$ | $-1$ | $(-1,0)$ | $0$ | $(0,\infty)$ |
|---|---|---|---|---|---|
| Sign or value | $+$ | undefined | $-$ | $0$ | $+$ |

The quotient is strictly negative on $(-1,0)$.

**Problem 2.** Factor to get $\frac{(x-3)(x+3)}{(x-5)(x+3)}$. Exclude 5 and $-3$ before cancellation. Only $x=3$ is a zero.

**Problem 3.** At $-4$ the numerator vanishes. At 2 the denominator vanishes.

| Input | $(-\infty,-4)$ | $-4$ | $(-4,2)$ | $2$ | $(2,\infty)$ |
|---|---|---|---|---|---|
| Sign or value | $+$ | $0$ | $-$ | undefined | $+$ |

The solution is $[-4,2)$. Include $-4$ because equality is allowed. Exclude 2 because it lies outside the domain.

## Exit Ticket Key

| Input | $(-\infty,-2)$ | $-2$ | $(-2,5)$ | $5$ | $(5,\infty)$ |
|---|---|---|---|---|---|
| Sign or value | $+$ | undefined | $-$ | $0$ | $+$ |

The denominator excludes $-2$. The numerator gives zero at 5, and equality is allowed. The solution is $(-\infty,-2)\cup[5,\infty)$.

## Prerequisite check

If the student includes the canceled input as a zero in Independent Practice Problem 2, check the original denominator.

- **Check.** At what inputs is $(x-6)(x+2)=0$? They are 6 and $-2$.
- **Model.** The rule $(x-4)(x+1)/(x-4)$ reduces to $x+1$ only for $x\ne4$. Its only zero is $-1$.
- **Retry.** Find the zeros of $\frac{(x+7)(x-2)}{(x+7)(x-8)}$. Exclude $-7$ and 8. The only zero is 2.
- **Return.** Repeat Independent Practice Problem 2. Ask the student to check every candidate against the original denominator.
