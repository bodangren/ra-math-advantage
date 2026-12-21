# Topic 4.5: Implicitly Defined Functions

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.5`
- Learning-objective families: `4.5.A`, `4.5.B`
- Essential-knowledge families: `4.5.A.*`, `4.5.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.5.A: Construct a graph of an equation involving two variables. Use **Example 2**. Check **Problem 2** in Independent Practice.
- LO 4.5.B: Determine how the two quantities related in an implicitly defined function vary together. Use **Example 1**. Check **Problem 2** in Independent Practice.

## CED Essential Knowledge

- EK 4.5.A.1: One equation in x and y can define one or more functions implicitly. For example, a circle has an upper and a lower branch.
- EK 4.5.A.2: Find pairs (x, y) that satisfy the equation. Plot them to sketch the full relation.
- EK 4.5.A.3: Solve for one variable to obtain an explicit function on a suitable domain. Each function can represent part or all of the graph.
- EK 4.5.B.1: Compare two nearby points on the same branch. A positive Δy/Δx means both coordinates change in the same direction. A negative ratio means they change in opposite directions.
- EK 4.5.B.2: A vertical segment has Δx/Δy = 0. A horizontal segment has Δy/Δx = 0. Use distinct points and check the denominator.

## Teaching notes

Use the [Unit 4 class plan](../unit-4-class-period-plan.md) with the [College Board objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

4.5.A. Sketch the full solution set, including each branch and its domain. For 4.5.B, describe how the coordinates vary together. A vertical tangent has no finite slope in y with respect to x.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-5/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Explore.** Sketch the upper and lower halves of the unit circle. They meet at $(-1,0)$ and $(1,0)$. At $x=0$ the two outputs are 1 and $-1$.

**Problem 1.** Use $y=\pm\sqrt{4-x^2}$ and slope $m=(y-0)/(x-2)$.

- At $x=1.5$, the outputs are $\pm\sqrt7/2$. Divide by $-0.5$. The upper branch gives $-\sqrt7\approx-2.646$. The lower branch gives $\sqrt7\approx2.646$.
- At $x=1.99$, the outputs are $\pm\sqrt{399}/100$. Divide by $-0.01$. The upper branch gives $-\sqrt{399}\approx-19.975$. The lower branch gives $\sqrt{399}\approx19.975$.

As $x$ approaches 2 from the left, the slope magnitude $\sqrt{(2+x)/(2-x)}$ grows without bound. The tangent is the vertical line $x=2$. Its slope is undefined.

**Problem 2.** Solve $y^2=49-x^2$ to obtain $y=\sqrt{49-x^2}$ and $y=-\sqrt{49-x^2}$. Both domains are $[-7,7]$. Draw two semicircles centered at the origin with radius 7. Both meet the horizontal axis at $(-7,0)$ and $(7,0)$. The upper half passes through $(0,7)$ and the lower half through $(0,-7)$.

## Independent Practice Key

**Problem 1.** At $x=2.1$, $y=6/2.1=20/7$. Use $(2.1,20/7)$. The secant estimate is $(20/7-3)/(2.1-2)=-10/7\approx-1.429$.

**Problem 2.** Solve $y=\pm\sqrt{x^2-4}$. The domain is $(-\infty,-2]\cup[2,\infty)$. Draw the left branch through $(-2,0)$ and the right branch through $(2,0)$. Each has an upper and a lower piece. The two signs give these pieces. The branches approach the lines $y=x$ and $y=-x$.

At $x=2.5$, take $y=\sqrt{6.25-4}=1.5$. The secant estimate is $(1.5-1)/(2.5-\sqrt5)\approx1.894$. It is positive because both coordinates increase.

**Problem 3.** Each real square is nonnegative. Their sum cannot equal $-1$. An implicit equation can have an empty real solution set. Check for real points before sketching a curve.

## Exit Ticket Key

Use $y=\sqrt{1-0.6^2}=0.8$. The secant estimate is $(0.8-\sqrt2/2)/(0.6-\sqrt2/2)\approx-0.867$. On this part of the upper branch, $y$ decreases as $x$ increases.

## Prerequisite check

If the student gets two positive slopes in Guided Practice Problem 1, check signed coordinate changes.

- **Check.** Move from $(5,0)$ to $(4,3)$. Find $\Delta x$ and $\Delta y$. They are $4-5=-1$ and $3-0=3$.
- **Model.** Divide $3$ by $-1$ to get slope $-3$. Using $(4,-3)$ instead gives $(-3)/(-1)=3$.
- **Retry.** On $x^2+y^2=25$, start at $(5,0)$. Find both slopes at $x=3$. The outputs are $4$ and $-4$. Divide each by $-2$ to get $-2$ and 2.
- **Return.** Repeat Guided Practice Problem 1. Check both signs at each input and ask for the tangent line.
