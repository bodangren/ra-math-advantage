# Topic 4.7: Parametrization of Implicitly Defined Functions

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.7`
- Learning-objective families: `4.7.A`, `4.7.B`
- Essential-knowledge families: `4.7.A.*`, `4.7.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.7.A: Represent a curve in the plane parametrically. Use **Example 1**. Check **Problem 4** in Independent Practice.
- LO 4.7.B: Represent conic sections parametrically. Use **Example 1**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 4.7.A.1: Substitute x(t) and y(t) into the implicit equation. The equation must hold for every t in the domain. Check that the path covers the requested curve.
- EK 4.7.A.2: For y = f(x), use (t, f(t)). If f has an inverse on the chosen domain, (f(t), t) traces the inverse there.
- EK 4.7.B.1: For a parabola with y = f(x), use (t, f(t)). For a parabola with x = g(y), use (g(t), t).
- EK 4.7.B.2: Use (h + a cos t, k + b sin t) for an ellipse with positive radii a and b. The interval 0 ≤ t ≤ 2π gives one turn.
- EK 4.7.B.3: For positive a and b, use (h + a sec t, k + b tan t) for left and right branches. Use (h + a tan t, k + b sec t) for upper and lower branches. On 0 ≤ t ≤ 2π, exclude π/2 and 3π/2. Trace each branch separately.

## Teaching notes

Use the [Unit 4 class plan](../unit-4-class-period-plan.md) with the [College Board objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

4.7.A. Use a parameter to describe a curve and its inverse. For 4.7.B, check the parabola, ellipse and both hyperbola branches. Exclude parameter values that make a denominator zero.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-7/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Explore.** For the ellipse use $x=3\cos t$, $y=2\sin t$ for $0\le t\le2\pi$. For the hyperbola use $x=\pm\sec t$, $y=\tan t$ for $-\pi/2<t<\pi/2$. Use each sign separately. Substitution gives $\cos^2 t+\sin^2 t=1$ and $\sec^2 t-\tan^2 t=1$, respectively.

**Problem 1.** Take the square roots of 36 and 49. Use $x=6\cos t$, $y=7\sin t$ for $0\le t\le2\pi$. Substitution gives $\cos^2 t+\sin^2 t=1$. The ellipse starts at $(6,0)$ and the point moves counterclockwise.

**Problem 2.** Complete the square to get $(x-3)^2+(y+2)^2=-4+9+4=9$. Use $x=3+3\cos t$, $y=-2+3\sin t$ for $0\le t\le2\pi$. The point moves counterclockwise once around the circle of radius 3.

## Independent Practice Key

**Problem 1.** Divide by 36 to get $x^2/4+y^2/9=1$. Use $x=2\cos t$, $y=3\sin t$ for $0\le t\le2\pi$. Substitution gives $9x^2+4y^2=36(\cos^2 t+\sin^2 t)=36$.

**Problem 2.** The radius is $\sqrt{(1-(-2))^2+(8-4)^2}=5$. Use $x=-2+5\cos t$, $y=4+5\sin t$ for $0\le t\le2\pi$. At the angle in quadrant I with $\cos t=3/5$ and $\sin t=4/5$, the point is $(1,8)$.

**Problem 3.** Both formulas give $x^2/a^2+y^2/b^2=\sin^2 t+\cos^2 t=1$.
For $a,b>0$, $(a\cos t,b\sin t)$ starts at $(a,0)$ and moves up toward $(0,b)$, counterclockwise.
The pair $(a\sin t,b\cos t)$ starts at $(0,b)$ and moves right toward $(a,0)$, clockwise. Each completes one turn on $[0,2\pi]$.

**Problem 4.** Use $t\ge2$ in both parametrizations.

- Original. Set $x=t$, $y=(t-2)^2+1$. Substitution gives $y=(x-2)^2+1$ with $x\ge2$.
- Inverse. Exchange coordinates. Set $x=(t-2)^2+1$, $y=t$. The inverse has equation $y=2+\sqrt{x-1}$ for $x\ge1$. Check $2+\sqrt{(t-2)^2}=2+(t-2)=t$ because $t\ge2$.

**Problem 5.** Use $-\pi/2<t<\pi/2$. Let $y=2\tan t$ in both cases. For the right branch set $x=3\sec t$. For the left branch set $x=-3\sec t$. The endpoints are excluded because $\cos t=0$ there. Each branch gives $x^2/9-y^2/4=\sec^2 t-\tan^2 t=1$. The tangent takes every real value on the interval, so each branch is complete.

## Exit Ticket Key

Use $x=1+3\cos t$, $y=-2+4\sin t$ for $0\le t\le2\pi$. Then $(x-1)^2/9+(y+2)^2/16=\cos^2 t+\sin^2 t=1$. The point starts at $(4,-2)$ and moves counterclockwise once. Accept equivalent parametrizations that trace the whole curve once.

## Prerequisite check

If the student uses both square-root signs for the inverse in Independent Practice Problem 4, check the domain restriction.

- **Check.** Evaluate $\sqrt{(-3)^2}$. The value is 3 because the square root is nonnegative.
- **Model.** For $t\ge4$, $\sqrt{(t-4)^2}=|t-4|=t-4$. The sign follows from the interval.
- **Retry.** Parameterize the inverse of $y=(x-1)^2+3$ for $x\ge1$. Use $x=(t-1)^2+3$, $y=t$ for $t\ge1$. Check $1+\sqrt{x-3}=1+(t-1)=t$.
- **Return.** Repeat Independent Practice Problem 4. Check the parameter domain and the inverse branch by substitution.
