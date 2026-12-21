# Topic 1.9: Rational Functions and Vertical Asymptotes

## CED Identity

- Unit: 1
- Unit title: Polynomial and Rational Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `1.9`
- Learning-objective family: `1.9.A`
- Essential-knowledge family: `1.9.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-1.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 1.9.A: Determine vertical asymptotes of graphs of rational functions. Use **Example 1**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 1.9.A.1: Count each factor x−c. A vertical asymptote remains at x = c when the denominator has more copies than the numerator.
- EK 1.9.A.2: The behavior of a rational function near a vertical asymptote can be described using one-sided limits. As x approaches c from the left or right, f(x) increases or decreases without bound.
Use the signs of the remaining factors to check each side separately. See the [Fall 2026 course framework, printed page 41](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=48).

## Passwater Scaffolding Notes

- Topic introduction: Passwater frames the key question: "How can we distinguish between VAs and holes when working with a rational equation?" The answer: "A vertical asymptote occurs when a factor in the denominator cannot cancel out with factors in the numerator."
- Key vocabulary (fill-in-the-blank): Vertical asymptote, hole, one-sided limits (lim(x→c⁻), lim(x→c⁺)), without bound.
- Recall: "Since we are dividing by a polynomial, rational functions have restrictions on their domain. We know that we cannot divide by 0, so we must consider any x values where g(x) = 0, and restrict them from the domain. These x values will be the location of either a vertical asymptote or a hole in the graph."
- Passwater's examples of VAs vs. holes:
  - VA: f(x) = (x−3)(x+2)/(x−1) → VA at x = 1 (no cancellation)
  - VA: g(x) = (x−1)(x+2)/(x−1)² → VA at x = 1 (one factor cancels, but one remains)
- Scaffolding sequence: (1) Factor numerator and denominator, (2) cancel common factors, (3) remaining denominator zeros are VAs, (4) write one-sided limits for each VA.
- For f(x) = (x−3)(x+2)/(x−1), the numerator approaches −6. As x → 1⁻, f(x) → +∞. As x → 1⁺, f(x) → −∞.

## Guided Practice

- Example 1: Determine x-values of holes or VAs:
  - a) f(x) = (x−2)(x+3)/((x+3)(x−5)) → cancel (x+3): hole at x = −3, VA at x = 5
  - b) Reduce (x+1)(x−2)²/((x−2)(x+1)²) to (x−2)/(x+1). Keep −1 and 2 excluded. The graph has a hole at (2, 0). The factor x+1 remains in the denominator, so x = −1 is a vertical asymptote.
  - c) g(x) = 1/(x³+4x) = 1/(x(x²+4)) → VA at x = 0 (x²+4 has no real zeros).
- Example 2. Check both sides of each vertical asymptote.
  - a) f(x) = (x−1)(x+3)/(x−2) → VA at x = 2. Test values near 2: lim(x→2⁻) f(x) = −∞, lim(x→2⁺) f(x) = +∞.
  - b) g(x) = (x−2)(x+4)/((x−2)(x−3)) → cancel (x−2): VA at x = 3. lim(x→3⁻) g(x) = −∞, lim(x→3⁺) g(x) = +∞.
  - c) Reduce (x−4)(x−2)/((x−2)²(x−1)) to (x−4)/((x−2)(x−1)). At 1, the left limit is −∞ and the right limit is +∞. At 2, the left limit is +∞ and the right limit is −∞.
- Example 3. Use f(x) = 10(x−3)/((x−3)(x−1)). The reduced rule 10/(x−1) approaches 5 from both sides of 3. The graph has a hole at (3, 5). At 1, the left limit is −∞ and the right limit is +∞.

## Independent Practice Description

- AP-style tasks: Students identify VAs from equations, write one-sided limit statements, and construct rational functions given VA/hole specifications.
- Worksheet A Problem 1: f(x) = (x−1)(x−5)/((x−5)(x+2)) → cancel (x−5): hole at x = 5, VA at x = −2.
- Worksheet A Problem 6: p(x) = (x²−1)/(x+1)² = (x−1)(x+1)/(x+1)² → cancel one (x+1): VA at x = −1.
- Worksheet A Problem 7: f(x) = (2x+6)/(x−3) → VA at x = 3. lim(x→3⁻) = −∞, lim(x→3⁺) = +∞.
- Worksheet A Problem 10. One solution is f(x) = (x−3)/((x−3)(x−1)(x+4)). The graph has a hole at (3, 1/14). The vertical asymptotes are x = 1 and x = −4.
- Emphasis: Always factor first. Cancel completely before identifying VAs.

## FRQ Expectations

- FRQ 1 (Function Concepts): Students may need to identify VAs and holes from an equation, or describe behavior near a VA using limit notation.
- FRQ 3 (Function Concepts from a Graph): Students may interpret a graph showing VAs and write corresponding limit statements.
- AP mathematical practices targeted:
  - 1.A: Execute algebraic procedures (factor, cancel, identify remaining denominator zeros).
  - 2.A: Identify information from mathematical representations (graph → VA locations → limit statements).
  - 3.B: Justify conclusions (why a factor produces a VA rather than a hole).

## App-Build Notes

- Recommended componentKey: `graphing-explorer`
- Rationale: Students need to see vertical asymptotes on graphs and connect them to the algebraic process of factoring and canceling. The graphing-explorer lets students plot rational functions and observe the ±∞ behavior at VAs.
- Calculator requirement: Graphing calculator recommended for verifying VA behavior and sketching.
- Graphing needs: Interactive graphing essential. Students need to zoom near VAs to see the left/right behavior diverging to ±∞.
- Phase package daily phases:
  - Warm-Up: "Factor f(x) = (x²−4)/(x−2). What happens at x = 2?"
  - Topic Introduction: Define vertical asymptotes. Show the VA vs. hole comparison table from Passwater.
  - Scaffolded Examples: Work through Passwater Example 1 (identify VAs and holes from equations).
  - Guided Practice: Students write one-sided limits for three functions (Example 2 format).
  - Independent Practice: Worksheet A Problems 1–6 (identify VAs/holes) and Problems 7–9 (write limits).
  - Exit Evidence: Find the vertical asymptotes of g(x) = (x²−9)/(x²−x−6). Give both one-sided limits.
  - Teacher key. Factor the denominator as (x−3)(x+2). Use (x+3)/(x+2) with −2 and 3 excluded. The graph has a hole at (3, 6/5). As x → −2⁻, g(x) → −∞. As x → −2⁺, g(x) → +∞.
  - CAP Reflection: "What courage move did you make when the signs of the limits weren't obvious?"

## Lesson answers

Use these answers only for [Version 3](../modules/unit-01-polynomial-rational/lesson-1-9/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Simplify $p(x)=\frac{(x-1)(x+1)}{(x+1)^2}=\frac{x-1}{x+1}$ for $x\ne-1$. The denominator still vanishes at $-1$. The only vertical asymptote is $x=-1$.

**Problem 2.** Simplify to $g(x)=(x+4)/(x-3)$ with $x\ne2,3$. At 2 the graph has a hole. Both one-sided limits equal $6/(-1)=-6$. Near 3 the numerator is positive. The denominator changes from negative to positive.

$$\lim_{x\to3^-}g(x)=-\infty,\qquad \lim_{x\to3^+}g(x)=+\infty$$

**Problem 3.** The denominator is $x(x^2+4)$. Since $x^2+4>0$, the only real denominator zero is 0. The vertical asymptote is $x=0$.

## Independent Practice Key

**Problem 1.** Exclude $5$ and $-2$. The reduced rule is $(x-1)/(x+2)$. The graph has a hole at 5 and a vertical asymptote at $x=-2$. The numerator is negative near $-2$.

$$\lim_{x\to-2^-}f(x)=+\infty,\qquad \lim_{x\to-2^+}f(x)=-\infty$$

**Problem 2.** At 3 the numerator is 12. The denominator approaches zero from opposite sides. The only vertical asymptote is $x=3$.

$$\lim_{x\to3^-}f(x)=-\infty,\qquad \lim_{x\to3^+}f(x)=+\infty$$

**Problem 3.** One choice is $f(x)=\frac{x-3}{(x-1)(x-3)}$. The reduced rule $1/(x-1)$ has the required negative and positive infinite limits at 1. The original rule excludes 3, giving a hole at $(3,1/2)$.

## Exit Ticket Key

Factor $g(x)=\frac{(x-3)(x+3)}{(x-3)(x+2)}$. Keep the hole at 3. The only vertical asymptote is $x=-2$. The reduced numerator $x+3$ tends to 1 there.

$$\lim_{x\to-2^-}g(x)=-\infty,\qquad \lim_{x\to-2^+}g(x)=+\infty$$

## Prerequisite check

If the student reverses the limits in Independent Practice Problem 1, check the signs on opposite sides.

- **Check.** Evaluate $-2/(-0.1)$ and $-2/0.1$. The results are 20 and $-20$.
- **Model.** In $-3/(x-4)$ the denominator is negative just left of 4 and positive just right. The limits are $+\infty$ from the left and $-\infty$ from the right.
- **Retry.** For $(x-7)/(x+1)$, the numerator tends to $-8$ at $-1$. The limits are $+\infty$ from the left and $-\infty$ from the right.
- **Return.** Repeat Independent Practice Problem 1. Check the remaining denominator and both one-sided limits.
