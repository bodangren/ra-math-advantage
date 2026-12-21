# Topic 4.1: Parametric Functions

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.1`
- Learning-objective family: `4.1.A`
- Essential-knowledge family: `4.1.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.1.A: Construct a graph or table of values for a parametric function represented analytically. Use **Example 1**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 4.1.A.1: A parametric function in the plane uses one parameter t. Two equations give the coordinates x(t) and y(t).
- EK 4.1.A.2: Write f(t) = (x(t), y(t)). Use the same value of t for both coordinates of each point.
- EK 4.1.A.3: Choose several values of t in the domain. Record t, x(t) and y(t) in a table.
- EK 4.1.A.4: Plot the ordered pairs from the table. Trace each continuous part of the curve in order of increasing t.
- EK 4.1.A.5: A restriction on t can limit the path. Check whether the domain includes the first and last parameter values.

## Teaching notes

Use the [Unit 4 class plan](../unit-4-class-period-plan.md) with the [College Board objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

4.1.A. Evaluate both coordinates at each parameter value. Sketch the points in order. Check the domain, endpoints and direction.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-1/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Explore check.** At 0, 1 and 2 seconds, the drone is at $(0,0)$, $(4,16)$ and $(8,0)$ feet. Substituting $t=x/4$ gives $y=-x^2+8x$ for $0\le x\le8$. Sketch the downward-opening arc from left to right. The curve alone does not show the direction of travel. Use the time order for the arrows.

**Problem 1.** Use the same input in both equations. At $t=-2$, the point is $(3-(-2),(-2)^2+1)=(5,5)$. At $t=0$, it is $(3,1)$. At $t=3$, it is $(0,10)$.

**Problem 2.** Solve $x=3-t$ to get $t=3-x$. Substitution gives $y=(3-x)^2+1$, or $y=(x-3)^2+1$.

## Independent Practice Key

**Problem 1.** Use radians for $t$. Plot the points in the order shown.

| $t$ | $0$ | $\pi/2$ | $\pi$ | $3\pi/2$ | $2\pi$ |
|---|---:|---:|---:|---:|---:|
| $x$ | 1 | 0 | $-1$ | 0 | 1 |
| $y$ | 0 | 1 | 0 | $-1$ | 0 |

The identity $x^2+y^2=\cos^2 t+\sin^2 t=1$ gives the unit circle centered at the origin. Mark $(1,0)$ as both start and end. Draw a smooth circle with arrows for one counterclockwise turn.

**Problem 2.** Since $t=(5-x)/2$, the function is $y=3(5-x)/2+1=(17-3x)/2$.

**Problem 3.** No. At $x=0$ the circle has outputs 1 and $-1$. A vertical line through the origin meets it twice.

## Exit Ticket Key

Substitute $t=x+4$ to get $y=(x+4)^2$. Subtract 4 from the parameter bounds to get $-5\le x\le-2$. Draw only this arc of the upward-opening parabola. Start at $(-5,1)$, pass through the vertex $(-4,0)$ and end at $(-2,4)$. Draw arrows to the right.

## Prerequisite check

If the student draws the entire parabola on the exit ticket, check how the time interval restricts the horizontal coordinate.

- **Check.** For $x=t+3$ on $0\le t\le2$, the endpoints are $x=3$ and $x=5$. The horizontal interval is $[3,5]$.
- **Model.** If $x=6-t$ and $y=t^2$ for $1\le t\le3$, the endpoints are $(5,1)$ and $(3,9)$. The graph moves left on $3\le x\le5$.
- **Retry.** Use $x=t-2$, $y=t^2+1$ for $-1\le t\le1$. Sketch $y=(x+2)^2+1$ from $(-3,2)$ through $(-2,1)$ to $(-1,2)$. The domain is $[-3,-1]$.
- **Return.** Repeat the exit ticket. Check the equation, domain, labeled endpoints and arrows on the original arc.
