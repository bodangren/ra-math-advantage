# Topic 1.12: Transformations of Functions

## CED Identity

- Unit: 1
- Unit title: Polynomial and Rational Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `1.12`
- Learning-objective family: `1.12.A`
- Essential-knowledge family: `1.12.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-1.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 1.12.A: Construct a function that is an additive and/or multiplicative transformation of another function. Use **Example 1**. Check **Problem 2** in Independent Practice.

## CED Essential Knowledge

- EK 1.12.A.1: For g(x) = f(x) + k, add k to each vertical coordinate. A positive k moves the graph up.
- EK 1.12.A.2: For g(x) = f(x + h), subtract h from each horizontal coordinate. A positive h moves the graph left.
- EK 1.12.A.3: For g(x) = af(x) with a ≠ 0, scale the vertical coordinates by |a|. If a < 0, also reflect the graph across the x-axis.
- EK 1.12.A.4: For g(x) = f(bx) with b ≠ 0, scale the horizontal coordinates by 1/|b|. If b < 0, also reflect the graph across the y-axis.
- EK 1.12.A.5: Combine translations, dilations and reflections. The original set of points is the preimage. The resulting set is the image.
- EK 1.12.A.6: Check the new domain and range. For g(x) = af(b(x − h)) + k with nonzero a and b, each original point (p,q) maps to (p/b + h, aq + k). Check the order and inclusion of endpoints.

## Passwater Scaffolding Notes

- Topic introduction: Passwater introduces a reference transformation table and then applies it systematically to polynomial and rational functions. This topic has the most worksheets of any in Unit 1 (4 regular + MEGA worksheet).
- Transformation table (from Passwater):
  - g(x) = f(x) + k → vertical translation of k units
  - g(x) = f(x + h) → horizontal translation of −h units
  - g(x) = a·f(x) → vertical dilation by |a|; if a < 0, reflect over x-axis
  - g(x) = f(bx) → horizontal dilation by |1/b|; if b < 0, reflect over y-axis
- Key vocabulary (fill-in-the-blank): Vertical translation, horizontal translation, vertical dilation, horizontal dilation, reflection, domain, range.
- Passwater's composition approach: Transformations are applied in a specific order — horizontal transformations first (translate, then dilate/reflect), then vertical (dilate/reflect, then translate). Students write g(x) = ah(bx + c) + d.
- Scaffolding sequence: (1) Describe transformations verbally from equation, (2) find domain and range of transformed functions, (3) map points from original to transformed graph, (4) sketch transformed graphs, (5) apply to polynomial and rational functions.

## Guided Practice

- Example 2: Let g(x) = 2f(x−1) + 3. Given graph of f:
  - a) Domain and range of g (shift domain right 1, scale range by 2, shift up 3)
  - b) Point (4, 2) on f → (4+1, 2·2+3) = (5, 7) on g
  - c) Find g(0) = 2f(0−1) + 3 = 2f(−1) + 3
  - d) Solutions to g(x) = 0 → 2f(x−1) + 3 = 0 → f(x−1) = −3/2 → find x values
  - e) Intervals where g is increasing (same relative positions shifted right by 1)
- Example 5: f(x) = −2(x+3)²(x−1). Let g(x) = f(−x):
  - a) Zeros of g: g(x) = f(−x) = −2(−x+3)²(−x−1) = −2(3−x)²(−x−1). Zeros: x = 3, x = −1.
  - b) The rule is g(x) = 2(3−x)²(x+1). Only x+1 changes sign. Thus g(x) < 0 for x < −1.
- Example 7. Let r(x) = (x−3)(x+1)/((x−3)(x+4)) and k(x) = −4r(−x/2).
  - Solve −x/2 = −4. The denominator factor that remains gives a vertical asymptote at x = 8.
  - Solve −x/2 = 3. The canceled factor gives a hole at x = −6. Keep this exclusion when you simplify to k(x) = −4(x−2)/(x−8). The missing point is (−6, −16/7).
  - The only zero is 2. The quotient (x−2)/(x−8) is negative between 2 and 8. The factor −4 reverses the sign. Thus k(x) ≥ 0 on [2, 8).
- Example 8: p is cubic. Table: x: −2, 0, 2, 4, 6; p(x): 1, −1, 0, 3, 7. Let m(x) = −3p(x+4):
  - a) Horizontal translation left 4, vertical dilation by −3 (reflect and stretch)
  - b) Zero of m: p(x+4) = 0 when x+4 = 2, so x = −2.
  - c) AROC of m over [0, 2]: m(0) = −3p(4) = −9, m(2) = −3p(6) = −21. AROC = (−21−(−9))/(2−0) = −6.
- Example 9: n has domain [−6, 9], range [−8, 10), increasing on [−6, 1] and [5, 9), decreasing on [1, 5]. Let q(x) = 4 − 2n(5−x):
  - Solve −6 ≤ 5−x ≤ 9. The domain of q is [−4, 11].
  - Map each output with 4 − 2y. Include 4 − 2(−8) = 20. Exclude 4 − 2(10) = −16. The range is (−16, 20].
  - In Guided Practice Problem 1 of the student lesson, the original range includes 10. Include −16 in that answer.

## Independent Practice Description

- AP-style tasks: Students describe transformations, find transformed domain/range, map points, and sketch transformed graphs.
- Worksheet A Problem 1: g(x) = ½f(x+2) + 5 → "horizontal translation left 2, vertical dilation by 1/2, vertical translation up 5."
- Worksheet A Problem 5: g(x) = 2f(x/2) − 3. Given table for f, find g(−10) and g(0). g(−10) = 2f(−5) − 3.
- Worksheet A Problems 8–12: Sketch transformed graphs of f (which has two line segments and a semicircle on [−4, 3]).
- Worksheet C Problem 1: Graphs of f and g shown. "Which gives the transformation from f to g?" Options: g(x) = f(x−2)−1, f(x+2)−1, f(x−2)+1, f(x+2)+1.
- MEGA Worksheet: ~35 problems including table-based, graph-based, domain/range, zeros of transformed functions, asymptotes of transformed rational functions, and limit values.
- Emphasis: State transformations in the correct order. Always check domain and range.

## FRQ Expectations

- FRQ 1 (Function Concepts): Students may be given a graph of f and a transformation equation for g, then asked to find g's domain, range, zeros, or specific values. Subskill: map a point from f to g.
  - Identify the transformation that maps one graph to the other. Check the image of a labeled point.
- AP mathematical practices targeted:
  - 1.A: Execute algebraic procedures (substitute into transformation equations).
  - 1.B: Identify information from multiple representations (graph of f → graph of g, equation → domain/range).
  - 3.B: Justify conclusions (explain how a transformation affects specific features).

## App-Build Notes

- Recommended componentKey: `graphing-explorer`
- Rationale: Transformations are inherently visual. Students need to see the original function and the transformed function side by side, and manipulate transformation parameters to build intuition. The graphing-explorer allows simultaneous display of f(x) and g(x) = ah(bx + c) + d with sliders for a, b, c, d.
- Calculator requirement: Graphing calculator required for verifying sketches and computing transformed values.
- Graphing needs: Interactive graphing essential with parameter sliders. Students benefit from seeing the effect of each transformation step-by-step.
- Phase package daily phases:
  - Warm-Up: "If f(3) = 5, what is g(3) when g(x) = 2f(x) − 1?"
  - Topic Introduction: Present the transformation table. Work through one example of each type.
  - Scaffolded Examples: Work through Passwater Examples 2 and 3 (describe transformations, find domain/range, map points).
  - Guided Practice: Students complete Worksheet A Problems 1–4 (describe transformations) and Problems 5–6 (table values).
  - Independent Practice: Worksheet A Problems 8–12 (sketch transformed graphs) and Worksheet C Problems 1–5 (AP-style MCQ matching).
  - Exit Evidence: "If f has domain [−3, 5] and range [0, 8], find the domain and range of g(x) = −2f(x−1) + 3."
  - CAP Reflection: "What courage move did you make when composing multiple transformations?"

## Lesson answers

Use these answers only for [Version 3](../modules/unit-01-polynomial-rational/lesson-1-12/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1 (1.12.A).** Solve $-6\le 5-x\le 9$. Subtract 5 to get $-11\le -x\le 4$. Reverse both inequalities when you multiply by $-1$. The domain is $[-4,11]$. The output rule $4-2y$ maps $-8$ to $20$ and $10$ to $-16$. The range is $[-16,20]$.

**Problem 2.** Use the input $x/2$ in the table. Then $g(-10)=2f(-5)-3=2(7)-3=11$ and $g(0)=2f(0)-3=2(2)-3=1$.

**Problem 3 (1.12.A).** Solve $2x+4=p$ for the new input. Each point $(p,q)$ maps to $(p/2-2,1-q)$. Halve the horizontal coordinates. Shift left 2 units. Reflect across the horizontal axis. Shift up 1 unit.

## Independent Practice Key

**Problem 1 (1.12.A).** Solve $-3\le x-1\le 5$ to get the domain $[-2,6]$. The output rule $-2y+3$ maps $0$ to $3$ and $8$ to $-13$. The range is $[-13,3]$.

**Problem 2 (1.12.A).** Map $(p,q)$ to $(p-2,q/2+5)$. Check all three pieces.

- Draw a horizontal segment from $(-6,5)$ to $(-4,5)$.
- Draw the upper half of an ellipse from $(-4,5)$ through $(-2,6)$ to $(0,5)$. The horizontal radius stays 2. The vertical radius becomes 1.
- Draw a segment from $(0,5)$ to $(1,6)$. Include both outer endpoints.

**Problem 3 (1.12.A).** Choose $g(x)=f(x-2)-1$. The old input $p$ occurs at $x=p+2$. Each output decreases by 1.

## Exit Ticket Key

Solve $-4\le 2x+4\le 8$. Subtract 4 and divide by 2 to get the domain $[-4,2]$. The output rule gives $3(-1)-2=-5$ and $3(5)-2=13$. The range is $[-5,13]$.

## Prerequisite check

If the student keeps the inequality signs when dividing by a negative number in Guided Practice Problem 1, check this step.

1. **Check.** Solve $-2x\le 8$. The answer is $x\ge -4$. Substituting $x=0$ confirms the direction.
2. **Model.** From $-7\le -x\le 2$, multiply all three expressions by $-1$. This gives $7\ge x\ge -2$, or $-2\le x\le 7$.
3. **Retry.** If $f$ has domain $[-2,6]$, find the domain of $f(3-x)$. Solve $-2\le 3-x\le 6$ to get $[-3,5]$.
4. **Return.** Repeat Guided Practice Problem 1. Ask the student to check both input endpoints in $5-x$ and order the output endpoints separately.
