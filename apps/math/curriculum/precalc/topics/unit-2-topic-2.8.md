# Topic 2.8: Inverse Functions

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.8`
- Learning-objective families: `2.8.A`, `2.8.B`
- Essential-knowledge families: `2.8.A.*`, `2.8.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.8.A: Determine the input-output pairs of the inverse of a function. Use **Example 4**. Check **Problem 5** in Independent Practice.
- LO 2.8.B: Determine the inverse of a function on an invertible domain. Use **Example 2**. Check **Problem 2** in Independent Practice.

## CED Essential Knowledge

- EK 2.8.A.1: Each output of an invertible function comes from one input. Restrict the domain if necessary to make the function one-to-one. A continuous one-to-one function on an interval is strictly monotone.
- EK 2.8.A.2: If f(a) = b on the chosen domain, then f⁻¹(b) = a. The pair (a,b) becomes (b,a).
- EK 2.8.B.1: Check both compositions. For x in the domain of f, f⁻¹(f(x)) = x. For y in the range of f, f(f⁻¹(y)) = y.
- EK 2.8.B.2: Exchange the columns of a table to obtain the inverse. The original range becomes the inverse domain. The original domain becomes the inverse range.
- EK 2.8.B.3: Reflect the graph across the line y = x to obtain the inverse graph.
- EK 2.8.B.4: Reverse the operations in reverse order. One method is to exchange x and y in y = f(x) and solve for y.
- EK 2.8.B.5: Check the context after choosing an invertible domain. For example, exclude inverse outputs that would imply a negative elapsed time.

## Passwater Scaffolding Notes

Passwater builds inverses through three representations: numerical (tables), graphical (reflections), and analytical (equations). Key vocabulary: inverse relation, reflection over y = x, f⁻¹(x) notation. Scaffolding: (1) find inverse of a table by switching x and y values — discuss why the inverse may not be a function, (2) sketch inverses by reflecting over y = x, (3) find inverse equations using 3-step procedure, (4) 6-step procedure for rational functions, (5) verify inverses by showing f(g(x)) = x and g(f(x)) = x. Passwater includes graph-based evaluation: given graph of k on [−4, 11], find min of k⁻¹, k⁻¹(6), k⁻¹(4). Misconception: f⁻¹(x) ≠ 1/f(x) — inverse is not reciprocal.

## Guided Practice

**Example 1.** The pairs (1,−1), (3,2), (4,0) and (6,2) define a function. Its inverse relation pairs 2 with both 3 and 6. Restrict the original domain before defining an inverse function.

**Example 3 (Analytical):** f(x) = 3x − 7 → f⁻¹(x) = (x + 7)/3.

**Example 4:** Rational function inverses using 6-step procedure:
- a) f(x) = (x − 2)/(x + 3): Switch: x = (y − 2)/(y + 3). Multiply: x(y + 3) = y − 2. xy + 3x = y − 2. xy − y = −2 − 3x. y(x − 1) = −2 − 3x. y = (−2 − 3x)/(x − 1) = (3x + 2)/(1 − x).

**Example 6:** Are f(x) = 2x − 3 and g(x) = (1/2)x + 3/2 inverses?
- f(g(x)) = 2((1/2)x + 3/2) − 3 = x + 3 − 3 = x ✓
- g(f(x)) = (1/2)(2x − 3) + 3/2 = x − 3/2 + 3/2 = x ✓

**Example 8.** Show that n(x) = 8/(x − 4) and p(x) = 8/x + 4 are inverses.
- For x ≠ 0, n(p(x)) = 8/(8/x) = x.
- For x ≠ 4, p(n(x)) = 8/(8/(x − 4)) + 4 = x.

**Part II — Example 1:** Table: x: −3,−2,0,1,4,6 → f(x): 6,3,1,−1,−3,−7. g = f⁻¹.
- a) f(f(0)) = f(1) = −1
- b) g(−3) = 4 (since f(4) = −3)
- c) g(6) = −3 (since f(−3) = 6)
- d) (f⁻¹∘f)(−2) = −2
- e) f⁻¹(−3) = 4

## Independent Practice Description

Students find inverse relations from tables and graphs, sketch inverses on the same axes, find inverse equations analytically (f(x) = 3x + 5, y = −2x + 7, k(x) = (2/3)x − 1), and find inverses of rational functions (f(x) = (x−3)/(x+2), h(x) = (4x−1)/(2x+3), y = (x+4)/(x−5), g(x) = (2x+1)/(3x+7)). Graph-based problems ask for max/min of f⁻¹, f⁻¹(4), domain/range of f⁻¹.

## FRQ Expectations

- FRQ 1 (Function Concepts): Evaluating inverse functions from graphs and tables.
- Subskills: numerical inverse finding, analytical inverse computation, verifying inverses via composition, domain/range swap.
- AP practices: 1.A (justify), 2.A (calculate), 3.A (connect representations).

## App-Build Notes

- Recommended componentKey: `comprehension-quiz`
- Rationale: Students must demonstrate understanding across three representations — tables, graphs, equations — and verify inverses via composition.
- Calculator requirement: No calculator needed for most inverse computations.
- Graphing needs: Coordinate plane to sketch reflections over y = x; graphs of original functions for evaluation.
- Phase package daily phases:
  - Warm-Up: "Switch x and y in the table: x: 2,5,7 → y: 3,1,4."
  - Topic Introduction: Define inverse relation, reflection property, f⁻¹ notation, domain/range swap.
  - Scaffolded Examples: Examples 1, 3, 6 (table inverse, analytical inverse, verification).
  - Guided Practice: Students find inverses of f(x) = 3x + 5 and rational functions, verify with composition.
  - Independent Practice: Worksheet A problems 1–11 (tables, graphs, equations, rational functions).
  - Exit Evidence: "Find the inverse of f(x) = 2x − 3. Verify it is correct."
  - CAP Reflection: "Why doesn't every relation have an inverse that is a function? What determines whether the inverse is a function?"

## Lesson answers

Use these answers only for [Version 4](../modules/unit-02-exponential-logarithmic/lesson-2-8/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Solve $x=3y+5$ for $y$. Then $f^{-1}(x)=(x-5)/3$.
For all real $x$, $f(f^{-1}(x))=3((x-5)/3)+5=x$ and $f^{-1}(f(x))=((3x+5)-5)/3=x$.

**Problem 2.** Read each original output as an input to the inverse.

- **(a)** $f(4)=-3$, so $g(-3)=4$.
- **(b)** $f(-3)=6$, so $g(6)=-3$.
- **(c)** $f(-2)=3$, so $f^{-1}(f(-2))=g(3)=-2$.

## Independent Practice Key

**Problem 1.** Solve $x=-2y+7$. This gives $y=(7-x)/2$ for all real $x$.

**Problem 2.** The original domain excludes $-2$. From $x=(y-3)/(y+2)$, obtain $xy+2x=y-3$. Thus $y(1-x)=2x+3$.
The inverse is $f^{-1}(x)=(2x+3)/(1-x)$. Its domain excludes 1 and its range excludes $-2$.

**Problem 3.** For $x\ne0$, $n(p(x))=6/((6/x+4)-4)=6/(6/x)=x$.
For $x\ne4$, $p(n(x))=6/(6/(x-4))+4=x-4+4=x$. Both compositions give the identity on the required domains.

**Problem 4.** Continuity gives every output between the minimum and maximum. The one-to-one condition ensures an inverse function. Exchange the original range and domain. The inverse has domain $[-2,8]$ and range $[-4,11]$.

**Problem 5.** Exchange each input and output. The inverse pairs are $(6,-2),(-5,4),(0,7),(3,9)$. The domain is $\{-5,0,3,6\}$ and the range is $\{-2,4,7,9\}$. The original outputs are distinct. Each inverse input has exactly one output. Accept the pairs in any order.

## Exit Ticket Key

Solving $x=9-4y$ gives $f^{-1}(x)=(9-x)/4$. For all real $x$, $9-4((9-x)/4)=x$ and $(9-(9-4x))/4=x$.

## Prerequisite check

If the student leaves $y$ on both sides in Independent Practice Problem 2, check factoring.

- **Check.** Factor $y-xy$. Both terms contain $y$, so the result is $y(1-x)$.
- **Model.** Solve $x=y/(y+4)$. Then $xy+4x=y$, so $y(1-x)=4x$ and $y=4x/(1-x)$ for $x\ne1$.
- **Retry.** Find the inverse of $h(x)=(x+1)/(x-5)$. From $xy-5x=y+1$, obtain $h^{-1}(x)=(5x+1)/(x-1)$ for $x\ne1$. Its range excludes 5.
- **Return.** Repeat Independent Practice Problem 2. Check the factor, denominator and domain of the inverse.
