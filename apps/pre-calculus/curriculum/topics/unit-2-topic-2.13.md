# Topic 2.13: Exponential and Logarithmic Equations and Inequalities

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.13`
- Learning-objective families: `2.13.A`, `2.13.B`
- Essential-knowledge families: `2.13.A.*`, `2.13.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.13.A: Solve exponential and logarithmic equations and inequalities. Use **Example 6**. Check **Problem 5** in Independent Practice.
- LO 2.13.B: Construct the inverse function for exponential and logarithmic functions. Use **Example 5**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 2.13.A.1: Use exponent rules, logarithm rules and inverse operations to solve equations and inequalities. Compare exponents for a common base. Reverse an inequality for a decreasing function with 0 < b < 1.
- EK 2.13.A.2: Check each candidate from a graph or equation against the original expressions and the context. Reject nonpositive logarithm arguments and inadmissible values.
- EK 2.13.A.3: To change exponential bases, use b^x = c^(x·log_c(b)) for b > 0, c > 0 and c ≠ 1. For example, b^x = e^(x·ln(b)).
- EK 2.13.B.1: To invert y = a·b^(x + h) + k, undo each operation in reverse order. The inverse is log_b((x − k)/a) − h. Require (x − k)/a > 0.
- EK 2.13.B.2: To invert y = a·log_b(x + h) + k, reverse the operations. The inverse is b^((x − k)/a) − h. Its range is (−h, ∞). Both inverse rules require a ≠ 0, b > 0 and b ≠ 1.

## Passwater Scaffolding Notes

Passwater scaffolds equation solving in four stages: (1) single exponential/log — isolate and convert (e.g., 4^(x−2) = 7 → x = 2 + log₄(7)), (2) single log with isolation (e.g., 2 log₃(x+3) + 4 = 10 → x = 24), (3) multiple logs — use properties to combine, then convert, always checking extraneous solutions (e.g., log₃(x+2) + log₃(x−3) = log₃(14) → x² − x − 20 = 0), (4) common bases for exponential equations (e.g., 8^(3x−2) = 2^(x+5) → 2^(9x−6) = 2^(x+5) → 8x = 11), (5) finding inverses of general form f(x) = 4^(3x+2) − 15, (6) inequalities with exponential/log functions. Key misconception: "canceling" logs by subtraction does not work if they have different arguments; log(x+y) ≠ log(x) + log(y).

## Guided Practice

**Example 1:** Solve (single exponential):
- a) 4^(x−2) = 7 → x − 2 = log₄(7) → x = 2 + log₄(7)
- b) 2^(x+3) + 5 = 26 → 2^(x+3) = 21 → x + 3 = log₂(21) → x = log₂(21) − 3
- c) −7 = 3 − 4e^x → −10 = −4e^x → e^x = 5/2 → x = ln(5/2)

**Example 2:** Solve (single log):
- a) 2 log₃(x+3) + 4 = 10 → log₃(x+3) = 3 → x + 3 = 27 → x = 24
- b) 2 + log₅(2x−1) = 4 → log₅(2x−1) = 2 → 2x − 1 = 25 → x = 13
- c) ln(2−x)/5 = 1 → ln(2−x) = 5 → 2 − x = e⁵ → x = 2 − e⁵

**Example 3:** Solve (multiple logs, check extraneous):
- a) log(3) + log(x+4) = log(5x−2) → log(3(x+4)) = log(5x−2) → 3x + 12 = 5x − 2 → x = 7
- b) For ln(x + 5) − ln(x − 1) = ln(4), require x > 1. The equation x + 5 = 4(x − 1) gives x = 3. Check that 8/2 = 4.
- c) log₃(x+2) + log₃(x−3) = log₃(14) → (x+2)(x−3) = 14 → x² − x − 20 = 0 → (x−5)(x+4) = 0. x = 5 ✓, x = −4 ✗ (extraneous: x − 3 = −7 < 0)

**Example 7:** Solve (common bases):
- a) 25^(x−1) = 2^(2x+7) → No common base — use logs
- b) 8^(3x−2) = 2^(x+5) → 2^(9x−6) = 2^(x+5) → 9x − 6 = x + 5 → 8x = 11 → x = 11/8
- c) 9^(2x) = 27^(x+2) → 3^(4x) = 3^(3x+6) → 4x = 3x + 6 → x = 6
- d) (1/2)^(5x+7) = 4^x → 2^(−5x−7) = 2^(2x) → −5x − 7 = 2x → x = −1

**Part II — Example 1:** Find inverse of f(x) = 4^(3x+2) − 15.
- y = 4^(3x+2) − 15 → y + 15 = 4^(3x+2) → log₄(y+15) = 3x+2 → x = (log₄(y+15) − 2)/3. So f⁻¹(x) = (log₄(x+15) − 2)/3 for x > −15.

**Part II — Example 5:** g(x) = ln(x²+5), h(x) = ln(x+4). Find x where g(x) < h(x).
- ln(x²+5) < ln(x+4) → x² + 5 < x + 4 → x² − x + 1 < 0. Discriminant = 1 − 4 = −3 < 0, so x² − x + 1 > 0 for all x. No solution.

## Independent Practice Description

Students solve single exponential/log equations (3^(x+4) = 15, 4^(x+3) − 7 = 2, log₂(x−1) = 3, 3 log₄(x) + 2 = −7), multiple log equations with extraneous checking (log₃(2x−1) − log₃(x+3) = log₃4, ln(3x−1) + ln2 = ln(11x+13)), common base problems (3^(x−1) = 9^(2x+5), 4^(2x−3) = 2^x), inverse finding (f(x) = 3^(x−2) + 1, g(x) = 4(2)^(3x) − 5, k(x) = 3 log(x+1) − 2), and inequalities (4^(x+1) + 12 · 5^(x+3) ≥ 57).

## FRQ Expectations

- FRQ 4 (Symbolic Manipulations): Solving exponential and logarithmic equations algebraically.
- FRQ 1 (Function Concepts): Finding inverses of exponential and log functions.
- Subskills: isolation, form conversion, common bases, extraneous solution checking, inverse finding, inequality solving.
- AP practices: 1.A (justify steps), 2.A (calculate), 2.B (apply properties).

## App-Build Notes

- Recommended componentKey: `step-by-step-solver`
- Rationale: Step-by-step equation solving is critical — students need to see each isolation and conversion step clearly.
- Calculator requirement: No calculator needed (FRQ 4 is no-calculator). Algebraic solving only.
- Graphing needs: Optional graph to verify solutions visually and check for extraneous solutions.
- Phase package daily phases:
  - Warm-Up: "Solve 2^x = 16. What form did you use?"
  - Topic Introduction: Present the 4-step process: isolate, convert, solve, simplify. Show b^c = a ↔ log_b(a) = c.
  - Scaffolded Examples: Examples 1–3 (single exponential, single log, multiple logs with extraneous check).
  - Guided Practice: Students solve: 3^(x+4) = 15, 2 log₃(x+3) + 4 = 10, log(3) + log(x+4) = log(5x−2).
  - Independent Practice: Worksheet A problems 1–20 (single and multiple equations), Worksheet B problems 1–12 (common bases), Worksheet C problems 1–6 (inverses), problems 7–9 (inequalities).
  - Exit Evidence. Solve log₂(3x − 2) − log₂(x + 1) = log₂(5). State the domain. Check each candidate.
  - CAP Reflection: "Why must you always check for extraneous solutions when solving log equations?"

## Lesson answers

Use these answers only for [Version 5](../modules/unit-02-exponential-logarithmic/lesson-2-13/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.**

- **(a)** Take the base 3 logarithm. Since $x+4=\log_3(15)$, the solution is $x=\log_3(15)-4$.
- **(b)** Use $1/8=(1/2)^3$. The base $1/2$ gives a decreasing function. Thus $x+1\le3$, or $x\le2$.

**Problem 2.** Require $x+4>0$ and $5x-2>0$, so $x>2/5$. Combine the left side. Solve $3(x+4)=5x-2$ to get $x=7$. The arguments are positive and $3(11)=33$.

**Problem 3.** Since $8=2^3$, equate the exponents $3(3x-2)=x+5$. Thus $8x=11$ and $x=11/8$.

**Problem 4.** From $x=3^{y-2}+1$, obtain $y-2=\log_3(x-1)$. Thus $g^{-1}(x)=2+\log_3(x-1)$ for $x>1$. Its range is all real numbers.

**Problem 5.** Require $x>-1$. The base is between 0 and 1. Reverse the inequality to get $x+1\ge(1/3)^{-1}=3$. The solution is $x\ge2$.

## Independent Practice Key

**Problem 1.**

- **(a)** $4^{x+3}=9$ gives $x=\log_4(9)-3$.
- **(b)** Require $x>1$. Then $x-1=2^3=8$, so $x=9$.
- **(c)** Require $x>0$. From $3\log_4(x)=-9$, get $\log_4(x)=-3$. Thus $x=4^{-3}=1/64$.
- **(d)** Require $x>2$. The base $1/2$ reverses the inequality. Thus $x-2<(1/2)^{-2}=4$. The solution is $2<x<6$.

**Problem 2.**

- **(a)** Require $x>5/3$. The quotient rule gives $x+1=7(3x-5)$. Then $20x=36$, so $x=9/5$. The arguments $14/5$ and $2/5$ are positive. Their ratio is 7.
- **(b)** Require $x>1/2$. Solve $2x-1=4(x+3)$ to get $x=-13/2$. Both original arguments are negative there. Reject the candidate. There is no real solution.

**Problem 3.**

- **(a)** Use $9=3^2$. Then $x-1=4x+10$, so $x=-11/3$.
- **(b)** Use $4=2^2$. Then $4x-6=x$, so $x=2$.

**Problem 4.** From $x=3\log(y+1)-2$, obtain $\log(y+1)=(x+2)/3$. Thus $k^{-1}(x)=10^{(x+2)/3}-1$. Its domain is all real numbers and its range is $(-1,\infty)$.

**Problem 5.** Write $16=(1/4)^{-2}$. A decreasing exponential gives $x-1\le-2$, so $x\le-1$. At $-1$ the two sides equal 16. Include this endpoint. Check the exponential inequality separately from the logarithmic inequality in Problem 1(d).

**Problem 6.** Exchange the input and output to get $x=2^{y-1}+3$. Solve for $y$ to obtain $f^{-1}(x)=1+\log_2(x-3)$. The domain is $x>3$. The range is all real numbers. For $x>3$, $f(f^{-1}(x))=2^{\log_2(x-3)}+3=x$. For every real $x$, $f^{-1}(f(x))=1+\log_2(2^{x-1})=x$.

## Exit Ticket Key

Require $3x-2>0$ and $x+1>0$. The domain is $(2/3,\infty)$. The quotient rule gives $3x-2=5(x+1)$, so $x=-7/2$. At this input the arguments are $-25/2$ and $-5/2$. Both fail the positivity check. There is no real solution.

## Prerequisite check

If the student keeps the inequality direction in Independent Practice Problem 1(d), check powers with a base below 1.

- **Check.** Compare $(1/3)^1$ and $(1/3)^2$. Since $1/3>1/9$, increasing the exponent lowers the output.
- **Model.** For $\log_{1/3}(x)>1$, require $x>0$. The logarithm decreases, so $x<1/3$. Combine these to get $0<x<1/3$.
- **Retry.** Solve $\log_{1/4}(x+1)\ge-1$. Require $x+1>0$ and $x+1\le4$. Thus $-1<x\le3$.
- **Return.** Repeat Independent Practice Problem 1(d). Check both the domain and the inequality direction.
