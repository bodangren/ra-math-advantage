# Topic 1.3: Rates of Change in Linear and Quadratic Functions

## CED Identity

- Unit: 1
- Unit title: Polynomial and Rational Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `1.3`
- Learning-objective families: `1.3.A`, `1.3.B`
- Essential-knowledge families: `1.3.A.*`, `1.3.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-1.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 1.3.A: Determine the average rates of change for sequences and functions, including linear, quadratic, and other function types. Use **Example 3**. Check **Problem 4** in Independent Practice.
- LO 1.3.B: Determine the change in the average rates of change for linear, quadratic, and other function types. Use **Example 3**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 1.3.A.1: A linear function has the same average rate on every interval of positive length. This rate is the slope of the line.
- EK 1.3.A.2: For a quadratic function, the average rates on consecutive intervals of equal width form an arithmetic sequence. They depend linearly on the starting input.
- EK 1.3.A.3: The average rate on [a,b] is the slope of the secant line through (a,f(a)) and (b,f(b)), where a < b.
- EK 1.3.B.1: For a linear function, subtracting successive average rates gives zero.
- EK 1.3.B.2: For a quadratic function, subtracting successive average rates on equal input steps gives a constant nonzero change.
- EK 1.3.B.3: Compare average rates on consecutive intervals of equal width. If the rates increase for all sufficiently small widths throughout a region, the graph is concave up there. If they decrease, it is concave down.

A finite table can suggest a pattern. It cannot establish the shape of the graph between samples.

## Passwater Scaffolding Notes

- For inputs 1, 2, 4 and 8, the outputs are 4, 7, 10 and 13. Each output change is 3. The slopes are 3, 3/2 and 3/4. No single line fits these data.
- Key vocabulary (fill-in-the-blank): "For any linear function, the average rate of change over any length input-value interval is constant." Passwater adds: "We often think of this as the slope of the line."
- Concavity definition (fill-in-the-blank): "Concave Up: The average rate of change over equal-length input-value intervals is increasing for all small length intervals." "Concave Down: The average rate of change over equal-length input-value intervals is decreasing for all small length intervals."
- Scaffolding sequence: (1) Complete a table for g(x) = x² at x = −3, −1, 1, 3, 5 (equal-width intervals of 2), (2) compute AROCs for each consecutive interval, (3) observe that AROCs increase by a constant amount (linear pattern), (4) generalize to concavity definitions.
- Common misconception: Students think constant output differences mean the function is linear. Passwater stresses that input intervals must also be equal length.
- Passwater's key move with g(x) = x²: AROCs over [−3,−1], [−1,1], [1,3], [3,5] are −4, 0, 4, 8 — each increases by 4, confirming quadratic behavior.

## Guided Practice

- Example 3 from Passwater: Three tables — determine if each could be linear, quadratic, or neither:
  - a) x: 1, 2, 3, 4 → f(x): 0, 1, 4, 9 → differences: 1, 3, 5 (increasing by 2) → could be quadratic
  - b) The inputs are 1, 2, 5 and 10. The outputs are 0, 1, 4 and 9. Divide each output change by its own input step. The rates are 1/1 = 3/3 = 5/5 = 1. The linear model g(x) = x − 1 fits all four points.
  - c) x: 1, 3, 5, 7 → h(x): −1, 1, 2, 2 → differences: 2, 1, 0 (decreasing by 1) → could be quadratic (concave down)
- Example 4 from Passwater: Three tables — determine concavity:
  - a) x: 1, 1.1, 1.2, 1.3 → k(x): 4, 1, −1, −2 → differences: −3, −2, −1 (increasing) → concave up
  - b) x: 1, 1.1, 1.2, 1.3 → m(x): 1, 4, 7, 10 → differences: 3, 3, 3 (constant) → linear (neither concave up nor down)
  - c) x: 1, 1.1, 1.2, 1.3 → p(x): 1, 7, 11, 13 → differences: 6, 4, 2 (decreasing) → concave down
- Worksheet B Problem 7: x: 0, 2, 4, 6, 8 → p(x): 0, 5, 8, 9, k. AROCs: 2.5, 1.5, 0.5, (k−9)/2. The differences in AROCs are −1, −1. So (k−9)/2 − 0.5 = −1, giving k = 8.

## Independent Practice Description

- AP-style tasks: Students receive tables with equal-width input intervals and must determine whether the function could be linear, quadratic, or neither by computing successive differences.
- Typical item: "The table shows values of a function g at selected values of x. Based on the table, could g be a linear function? Justify your answer using differences."
- Worksheet A Problem 1: x: 1, 3, 5, 7, 9 → f(x): −2, −5, −4, 1, 10. Differences: −3, 1, 5, 9 (increasing by 4) → could be quadratic (concave up).
- Worksheet A Problem 5: x: 1, 3, 5, 7, 9 → m(x): −2, −2, −2, −2, −2. Differences: 0, 0, 0, 0 → linear (constant function).
- Emphasis: Justify by showing successive differences and whether they are constant (linear) or change by a constant amount (quadratic).

## FRQ Expectations

- FRQ 1 (Function Concepts): Students may be asked to identify function type from a table by computing differences. Claim-and-explanation format: "The function could be quadratic because the second differences are constant."
- FRQ 2 (Modeling a Non-Periodic Context): When building a regression model, students must justify why a linear or quadratic model fits the data by referencing the rate-of-change pattern.
- AP mathematical practices targeted:
  - 1.A: Identify information presented in mathematical or equivalent forms (tables of differences).
  - 3.A: Explain the steps and purpose of mathematical procedures (computing successive differences).
  - 3.C: Justify conclusions using mathematical reasoning (claim about function type with evidence from differences).

## App-Build Notes

- Recommended componentKey: `rate-of-change-calculator`
- Rationale: Topic 1.3 asks students to compute average rates of change over equal-length intervals and observe patterns. The rate-of-change-calculator can display tables, compute successive differences, and visually distinguish linear (constant differences) from quadratic (linearly changing differences) patterns.
- Calculator requirement: Not required. This topic works with table reasoning and arithmetic.
- Graphing needs: Static graphs can support the concavity discussion, but the core task is table-based. No interactive graphing required.
- Phase package daily phases:
  - Warm-Up: "Given f(x) = 3x − 2, compute the AROC over [1,3] and [4,6]. What do you notice?"
  - Topic Introduction: Walk through g(x) = x² table example from Passwater — compute AROCs, observe the linear increase.
  - Scaffolded Examples: Work through Passwater Example 3 (three tables, linear/quadratic/neither) with the class.
  - Guided Practice: Students complete concavity determination for three new tables (Passwater Example 4 format).
  - Independent Practice: Worksheet A Problems 1–6 (identify function type from tables).
  - Exit Evidence: "Given x: 2, 4, 6, 8 → f(x): 3, 7, 13, 21. Could f be quadratic? Justify using differences."
  - CAP Reflection: "What persistence move did you make when the differences didn't form an obvious pattern?"

## Lesson answers

Use these answers only for [Version 4](../modules/unit-01-polynomial-rational/lesson-1-3/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Each input step is 2. The first differences are $5,3,1,-1$. The second differences are $-2,-2,-2$. A concave-down quadratic could fit.

**Problem 2.** Each input step is 2. The differences $4,6,8$ give second differences $2,2$. A concave-up quadratic could fit.

## Independent Practice Key

**Problem 1.** The input steps are all 2. The differences $-3,1,5,9$ vary, so a linear model cannot fit every point. The second differences $4,4,4$ are constant and nonzero. A quadratic can fit.

**Problem 2.** The constant function $m(x)=-2$ fits all five outputs. It is a linear model with slope 0. The samples alone do not determine the function between inputs.

**Problem 3.** The average rates are $2/2=1$, $1/2=0.5$ and $0/2=0$. They decrease over equal steps. The given quadratic model is concave down.

**Problem 4.** Divide each output change by 2. Then subtract consecutive rates.

- The line gives $5,1,-3,-7$. The rates are $-2,-2,-2$. The changes are $0,0$.
- The quadratic gives $0,4,16,36$. The rates are $2,6,10$. The changes are $4,4$.
- The sequence gives $1,4,16,64$. The rates are $1.5,6,24$. The changes are $4.5,18$.

The line has a constant rate. The quadratic has a constant positive change in rate over these equal steps. The changes for the sequence increase.

## Exit Ticket Key

Each input step is 3. The first differences are $7,3,-1$. The second differences are $-4,-4$. A quadratic could fit all four points. The negative second differences indicate concave down.

## Prerequisite check

If the student calls the graph in Independent Practice Problem 3 concave up because the outputs rise, check the change in rates.

- **Check.** Find the average rate from $(1,4)$ to $(3,10)$. It is $(10-4)/(3-1)=3$.
- **Model.** Over equal steps, positive rates of 6 and 2 indicate a rise that slows. The second rate is smaller.
- **Retry.** A quadratic has outputs $-4,2,6,8$ at $0,2,4,6$. The rates are $3,2,1$. They decrease, so the graph is concave down.
- **Return.** Repeat Independent Practice Problem 3. Ask the student to compare all three rates and justify the concavity.
