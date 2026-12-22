# Topic 2.7: Function Composition

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.7`
- Learning-objective families: `2.7.A`, `2.7.B`, `2.7.C`
- Essential-knowledge families: `2.7.A.*`, `2.7.B.*`, `2.7.C.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.7.A: Evaluate the composition of two or more functions for given values. Use **Example 1**. Check **Problem 1** in Independent Practice.
- LO 2.7.B: Construct a representation of the composition of two or more functions. Use **Example 3**. Check **Problem 2** in Independent Practice.
- LO 2.7.C: Rewrite a given function as a composition of two or more functions. Use **Example 5**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 2.7.A.1: In (f∘g)(x) = f(g(x)), evaluate g first. Require x in the domain of g and g(x) in the domain of f.
- EK 2.7.A.2: Use graphs, tables, formulas or descriptions to find or estimate the inner output. Use that value as the next input. For three functions, work from the inside out.
- EK 2.7.A.3: Order matters. The functions f∘g and g∘f can have different values or different domains.
- EK 2.7.A.4: The identity function I(x) = x leaves an input unchanged. Both g(I(x)) and I(g(x)) equal g(x) on the domain of g.
- EK 2.7.B.1: Use composition to link quantities through an intermediate value. For example, use time to find distance and distance to find cost.
- EK 2.7.B.2: To construct f(g(x)), replace every x in the rule for f with the entire expression for g(x).
- EK 2.7.B.3: To make a table or graph, calculate or estimate pairs (x, f(g(x))) for permitted inputs.
- EK 2.7.C.1: To decompose a formula, identify an inner expression. Replace each occurrence with one variable to obtain the outer rule. Check by substitution.
- EK 2.7.C.2: For T(x) = x + k, T(f(x)) shifts the graph vertically by k. The rule f(T(x)) shifts it horizontally by −k.
- EK 2.7.C.3: For S(x) = kx with k ≠ 0, S(f(x)) scales heights by the absolute value of k. The rule f(S(x)) scales widths by the reciprocal of the absolute value of k. A negative k also reflects the graph across the horizontal or vertical axis, respectively.

## Passwater Scaffolding Notes

Passwater introduces composition by "plugging an output of one function back into another." The key scaffold: always start on the inside (right). If given f(g(x)): (1) evaluate g(x) first, (2) use the answer and plug it into f. Two notations are presented: f(g(x)) and (f∘g)(x), both read as "f composed with g of x" or "f of g of x." Scaffolding progresses from simple numerical evaluation (f(g(3))) to algebraic expressions (f(g(x)) = 6x − 2) to mixed representations (graphs, tables, piecewise, verbal descriptions). Worksheet A uses f(x) = 4x − 5, g(x) = x² − 2x + 4, h(x) = 3(2)^x, k(x) = 3 − 2x.

Check both orders. With f(x) = x + 2 and g(x) = x + 3, f(g(x)) = g(f(x)) = x + 5. Now change g to g(x) = 2x. Then f(g(x)) = 2x + 2 and g(f(x)) = 2x + 4. Ask the student to identify the inner function in each order.

## Guided Practice

**Example 1:** g(x) = 3x + 1. Let g(2) = c. Find g(c).
- g(2) = 7 = c; g(7) = 22.

**Example 2:** f(x) = 3x − 5 and g(x) = 2x + 1.
- a) f(g(3)) = f(7) = 3(7) − 5 = 16
- b) g(f(3)) = g(4) = 2(4) + 1 = 9
- c) f(f(4)) = f(7) = 16

**Example 3:** Find expressions:
- a) f(g(x)) = 3(2x + 1) − 5 = 6x − 2
- b) g(f(x)) = 2(3x − 5) + 1 = 6x − 9

**Example 4:** h(x) = 2x − 3, k(x) = x² + 4x + 5, p(x) = √(3x + 1), m(x) = 3x + 2.
- a) k(h(2)) = k(1) = 1 + 4 + 5 = 10
- b) (h∘m)(−1) = h(m(−1)) = h(−1) = −5
- c) (k∘p)(x) = k(p(x)) = (√(3x+1))² + 4√(3x+1) + 5 = 3x + 1 + 4√(3x+1) + 5 = 3x + 6 + 4√(3x+1) for x ≥ −1/3

**Worksheet A — Problem 10:** f(g(x)) where f(x) = 4x − 5, g(x) = x² − 2x + 4.
- f(g(x)) = 4(x² − 2x + 4) − 5 = 4x² − 8x + 16 − 5 = 4x² − 8x + 11.

**Worksheet A — Problem 13:** (f∘g∘k)(1) where f(x) = 4x − 5, g(x) = x² − 2x + 4, k(x) = 3 − 2x.
- k(1) = 1; g(1) = 1 − 2 + 4 = 3; f(3) = 12 − 5 = 7.

## Independent Practice Description

Students evaluate compositions numerically (f(g(1)), g(f(0)), h(k(2)), f(f(−1))), find algebraic expressions (f(g(x)), (g∘f)(x), k(f(x))), and perform triple compositions ((f∘g∘k)(1)). Problems include compositions with exponential functions: h(x) = 3(2)^x, so h(h(0)) = h(3) = 3(2)^3 = 24. Continued problems use graphs, tables, piecewise functions, and transformation descriptions.

## FRQ Expectations

- FRQ 1 (Function Concepts): Evaluating composite functions from graphs and tables.
- Subskills: numerical evaluation, algebraic expression, working from inside out, mixed representations.
- AP practices: 1.A (justify), 2.A (calculate), 3.A (connect representations).

## App-Build Notes

- Recommended componentKey: `comprehension-quiz`
- Rationale: Students must demonstrate fluency with inside-out evaluation across multiple representations.
- Calculator requirement: No calculator needed for most problems; calculator allowed for exponential evaluations.
- Graphing needs: Graphs of f, g, h for graphical composition evaluation.
- Phase package daily phases:
  - Warm-Up: "If g(3) = 7 and f(7) = 22, what is f(g(3))?"
  - Topic Introduction: Define composite function, two notations, inside-out rule.
  - Scaffolded Examples: Examples 1–3 (numerical evaluation, expression finding).
  - Guided Practice: Students evaluate f(g(1)), g(f(0)), h(k(2)) using f(x) = 4x − 5, g(x) = x² − 2x + 4, h(x) = 3(2)^x.
  - Independent Practice: Worksheet A problems 1–15 (numerical and algebraic compositions).
  - Exit Evidence: "Let f(x) = 3x − 5 and g(x) = 2x + 1. Find f(g(x))."
  - CAP Reflection: "Why does order matter in function composition? Give an example where f(g(x)) ≠ g(f(x))."

## Lesson answers

Use these answers only for [Version 4](../modules/unit-02-exponential-logarithmic/lesson-2-7/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.**

- **(a)** $g(1)=1-2+4=3$. Thus $f(g(1))=4(3)-5=7$.
- **(b)** $h(0)=3(2)^0=3$. Thus $h(h(0))=3(2)^3=24$.
- **(c)** Substitute the whole expression for $g$. Then $f(g(x))=4(x^2-2x+4)-5=4x^2-8x+11$.

**Problem 2.** Work from right to left. First $k(2)=3-4=-1$. Then $g(-1)=1+2+4=7$ and $f(7)=23$. Thus $(f\circ g\circ k)(2)=23$. An answer of 11 can result from skipping $k$. Ask for the inner value to check.

**Problem 3.** Choose $g(x)=2x+5$ and $f(u)=u^4$. Then $f(g(x))=(2x+5)^4$ for all real inputs.

## Independent Practice Key

**Problem 1.**

- **(a)** $f(0)=-5$. Thus $g(f(0))=(-5)^2-2(-5)+4=39$.
- **(b)** $k(2)=3-4=-1$. Thus $h(k(2))=3(2)^{-1}=3/2$.
- **(c)** $f(-1)=-9$. Thus $f(f(-1))=4(-9)-5=-41$.

**Problem 2.** Replace both inputs in $g$ with $4x-5$. Then $(g\circ f)(x)=(4x-5)^2-2(4x-5)+4=16x^2-48x+39$.

**Problem 3.** Look up the inner output first. Since $g(3)=1$, $f(g(3))=f(1)=3$. Since $f(3)=5$, $g(f(3))=g(5)=1$. The order changes the output.

**Problem 4.** One choice is $g(x)=5-2x$ and $f(u)=1/\sqrt{u}$. Then $f(g(x))=1/\sqrt{5-2x}$. The square root is in the denominator. This requires $5-2x>0$. Divide by $-2$ and reverse the inequality to obtain $x<5/2$. Accept equivalent decompositions that preserve the domain.

## Exit Ticket Key

Substitute $3x+4$ into $f$. Then $f(g(x))=5-2(3x+4)=-6x-3$. At $x=0$, the expression gives $-3$. Direct substitution gives $g(0)=4$ and $f(4)=5-8=-3$.

## Prerequisite check

If the student drops the middle term when expanding the square in Independent Practice Problem 2, check binomial multiplication.

- **Check.** Expand $(x-2)(x-2)$. Both cross terms are $-2x$, so the result is $x^2-4x+4$.
- **Model.** If $p(t)=t^2+1$, then $p(2x-3)=(2x-3)^2+1=4x^2-12x+10$.
- **Retry.** For $q(t)=t^2-t$, find $q(3x+1)$. It is $(3x+1)^2-(3x+1)=9x^2+3x$.
- **Return.** Repeat Independent Practice Problem 2. Check each substitution and both cross terms.
