# Topic 1.5: Polynomial Functions and Complex Zeros

## CED Identity

- Unit: 1
- Unit title: Polynomial and Rational Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `1.5`
- Learning-objective family: `1.5.A`
- Essential-knowledge family: `1.5.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-1.md`

## CED Learning Objectives

- LO 1.5.A: Determine the zeros and the multiplicities of polynomial functions and relate the multiplicity of a zero to the graph of the function.
- LO 1.5.B. Determine whether a polynomial function is even, odd or neither.

## CED Essential Knowledge

- EK 1.5.A.1: Given a polynomial function p(x), if p(a) = 0, then a is a zero or root of p(x). If a is real, then (x − a) is a linear factor of p(x).
- EK 1.5.A.2: The multiplicity of a zero is the power of its corresponding factor. A graph is tangent to the x-axis at zeros of even multiplicity and crosses the x-axis at zeros of odd multiplicity.
- EK 1.5.A.3: The Fundamental Theorem of Algebra states that a polynomial of degree n has exactly n complex zeros when counting multiplicities. Complex zeros of polynomials with real coefficients come in conjugate pairs.

## Passwater Scaffolding Notes

- Topic introduction: Passwater introduces zeros and multiplicity through visual graph analysis — the graph of y = −.01(x+4)(x+1)³(x−3)² shows three behaviors: crossing at x = −4 (mult. 1), crossing with inflection at x = −1 (mult. 3), and bouncing off at x = 3 (mult. 2).
- Key vocabulary (fill-in-the-blank): Zero (root), factor, multiplicity, conjugate pairs, Fundamental Theorem of Algebra.
- Multiplicity definition (fill-in-the-blank): "The multiplicity of a zero is the power of its factor." "The graph of a polynomial will always be tangent to the x-axis at any zero with an even multiplicity."
- If a polynomial has real coefficients, each nonreal zero a + bi requires a conjugate zero a − bi with the same multiplicity. Neither gives an intercept on the real axis.
- Passwater's 4-step sign chart method for polynomial inequalities: (1) Solve f(x) = 0, (2) Create a sign chart with solutions, (3) Test values in each interval, (4) Interpret the sign chart. "NOTE: Be sure to write your answer in interval notation and think about the endpoints!"
- Even/odd function definitions (fill-in-the-blank): Even functions are symmetric over the y-axis: f(−x) = f(x). Odd functions are symmetric about the origin: g(−x) = −g(x).

## Guided Practice

- Example 1: Determine degree, find all real zeros with multiplicity:
  - a) f(x) = −2x³(x+1)(x−4)² → degree 6, zeros: x = 0 (mult. 3), x = −1 (mult. 1), x = 4 (mult. 2)
  - b) g(x) = 3(x²−4)(x−2)⁴ = 3(x−2)(x+2)(x−2)⁴ → zeros: x = 2 (mult. 5), x = −2 (mult. 1)
  - c) y = (x³−x²−6x)(x²−7x+12) = x(x−3)(x+2)(x−3)(x−4) → zeros: x = 0 (mult. 1), x = 3 (mult. 2), x = −2 (mult. 1), x = 4 (mult. 1)
- Example 2: Conjugate identification:
  - a. 4i → −4i; b. −i → i; c. 2−3i → 2+3i; d. −4+2i → −4−2i
- Example 3. A polynomial with real coefficients has three distinct real zeros and the zero i√3. Its conjugate −i√3 gives a fifth zero. The least degree is 5.
- Example 4: Solve (x−3)(x+1)(x+4) > 0 → Sign chart with roots at −4, −1, 3. Solution: (−4, −1) ∪ (3, ∞).
- Example 5. Solve (x+2)²(x−5) ≤ 0. The zeros are −2 and 5. The square is positive except at −2. Include both zeros. The solution is (−∞, 5].

## Independent Practice Description

- AP-style tasks: Students find zeros with multiplicity, determine conjugate pairs, solve polynomial inequalities using sign charts, and use successive differences to determine degree from tables.
- Worksheet A Problem 2: g(x) = −2x(x−5)³(x+1)² → zeros: x = 0 (mult. 1), x = 5 (mult. 3), x = −1 (mult. 2).
- Worksheet A Problem 15: x = 3 (mult. 2), x = 3i, x = 4−i → conjugates add x = −3i and x = 4+i → least degree = 2 + 1 + 1 + 1 + 1 = 6.
- Worksheet C Problem 5: (x+3)(x−1)(x−2) < 0 → solution: (−∞, −3) ∪ (1, 2).
- Worksheet E Problem 1 (adapted). The function f is odd and decreasing. The table gives f(2) = −4, f(3) = −6 and f(5) = −11. Find f(−2). Odd symmetry gives f(−2) = −f(2) = 4.
- Emphasis: Show sign charts with test values. Always state multiplicity when listing zeros.

## FRQ Expectations

- FRQ 1 (Function Concepts): Students may be asked to identify zeros and their multiplicities from a factored polynomial, then describe graph behavior at each zero (cross vs. tangent).
- FRQ 3 (Function Concepts from a Graph): Students may need to determine the least possible degree of a polynomial given graph features and complex zeros.
- AP mathematical practices targeted:
  - 1.A: Execute algebraic procedures (factor, find zeros, build sign charts).
  - 2.A: Identify information from mathematical representations (graph to zeros, zeros to graph behavior).
  - 3.C: Justify conclusions (explain why a zero causes the graph to bounce or cross).

## App-Build Notes

- Recommended componentKey: `discriminant-analyzer`
- Rationale: Topic 1.5 involves analyzing whether zeros are real or complex, understanding multiplicity effects, and applying the Fundamental Theorem of Algebra. The discriminant-analyzer helps students explore the relationship between factors, zeros, and graph behavior.
- Calculator requirement: Not required for most of this topic. Sign charts are done by hand. Optional calculator for verifying inequality solutions.
- Graphing needs: Static graphs showing multiplicity behavior at x-axis. Students benefit from seeing graphs of y = (x−a)ⁿ for various n to internalize the tangent/crossing pattern.
- Phase package daily phases:
  - Warm-Up: "Find the zeros of f(x) = (x−3)(x+1). What does each zero tell us about the graph?"
  - Topic Introduction: Define zeros, multiplicity, and show the −.01(x+4)(x+1)³(x−3)² graph.
  - Scaffolded Examples: Work through Passwater Example 1 (find zeros with multiplicity) and Example 4 (sign chart for inequality).
  - Guided Practice: Students build sign charts for two polynomial inequalities with scaffolding.
  - Independent Practice: Worksheet A Problems 1–8 and Worksheet C Problems 5–10.
  - Exit Evidence: "Find all zeros of f(x) = x³ − 4x with multiplicity. State whether the graph crosses or is tangent at each zero."
  - CAP Reflection: "What courage move did you make when the polynomial required factoring a trinomial first?"

## Lesson answers

Use these answers only for [Version 4](../modules/unit-01-polynomial-rational/lesson-1-5/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Factor $x^3-4x=x(x-2)(x+2)$. Each zero, $-2,0,2$, has multiplicity 1. The graph crosses the axis at each zero.

**Problem 2.** The square $(x+2)^2$ is positive except at $-2$. The factor $x-5$ is negative to the left of 5 and positive to its right. Include both zeros, $-2$ and 5. The solution is $(-\infty,5]$.

**Problem 3.** $q(-x)=2(-x)^5-3(-x)=-2x^5+3x=-q(x)$. The function is odd.

## Independent Practice Key

**Problem 1.** Read the exponent of each factor. At $-1$ the multiplicity is 2. The graph touches the axis and turns. At 0 the multiplicity is 1, so the graph crosses. At 5 the multiplicity is 3, so it flattens and crosses.

**Problem 2.** Check each step separately. A degree alone does not show either step.

- **Conjugates.** The student explains why real coefficients require both $-3i$ and $4+i$.
- **Multiplicity.** The student counts 3 twice and each of the four nonreal zeros once. The least degree is $2+2+2=6$.

For example, $(x-3)^2(x^2+9)((x-4)^2+1)$ has exactly these zeros. Check complete factorization separately.

**Problem 3.** From left to right, the zeros are $-3,1,2$. Each has multiplicity 1. The signs on the four open intervals are $-,+,-,+$. Exclude the zeros because the inequality is strict. The solution is $(-\infty,-3)\cup(1,2)$.

**Problem 4.** $a(-x)=x^4-3x^2+2=a(x)$, so $a$ is even. Also $b(-x)=-x^3+2x=-b(x)$, so $b$ is odd. For $c$, the expression $c(-x)=x^2-x$ differs from both $x^2+x$ and $-x^2-x$ as a polynomial. Thus $c$ is neither. Require an identity for each even or odd claim. A single pair of matching values is insufficient.

### Complete factorization

Give only the task to the student. For each task, ask for a separate written response in **Your work and explanation** under Independent Practice. Ask the student to label the response. These tasks give no automatic credit.

**Day 16 task.** The polynomial $p(x)=x^4-6x^3+14x^2-6x+13$ has a zero at $3-2i$. Find all zeros. Factor $p$ completely over the complex numbers.

**Key.** Real coefficients require $3+2i$. The pair gives $(x-3)^2+4=x^2-6x+13$. Division gives $x^2+1$, with zeros $i$ and $-i$. Thus $p(x)=(x^2-6x+13)(x^2+1)$. The complete factorization is $(x-3+2i)(x-3-2i)(x-i)(x+i)$.

**New task.** The polynomial $q(x)=x^4+4x^3+x^2-16x-20$ has a zero at $-2+i$. Find all zeros. Factor $q$ completely over the complex numbers.

**Key.** Real coefficients require $-2-i$. The pair gives $(x+2)^2+1=x^2+4x+5$. Division gives $x^2-4$, with zeros $2$ and $-2$. Thus $q(x)=(x^2+4x+5)(x^2-4)$. The complete factorization is $(x+2-i)(x+2+i)(x-2)(x+2)$.

Check the conjugate, the remaining zeros and all four linear factors. Accept any factor order. If the student stops at the first pair, model division with the Day 16 polynomial. Then give the new task without hints.

## Exit Ticket Key

The zero $-6$ has multiplicity 2. The graph touches the axis without crossing. The zero 4 has multiplicity 1. The graph crosses there.

## Prerequisite check

If the student counts only four zeros in Independent Practice Problem 2, check conjugation and multiplicity.

- **Check.** The conjugate of $2-5i$ is $2+5i$. The real part stays 2.
- **Model.** For real coefficients, a zero $1+i$ requires $1-i$. The product $(x-1-i)(x-1+i)=(x-1)^2+1$ contributes degree 2.
- **Retry.** A real-coefficient polynomial has a triple zero at $-2$ and a zero at $5i$. The required zero $-5i$ gives a least degree of $3+2=5$.
- **Return.** Repeat Independent Practice Problem 2. Ask for both conjugates and the count with multiplicities.
