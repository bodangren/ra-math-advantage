# Topic 4.3: Parametric Functions and Rates of Change

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.3`
- Learning-objective family: `4.3.A`
- Essential-knowledge family: `4.3.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.3.A: Identify key characteristics of a parametric planar motion function that are related to direction and rate of change. Use **Example**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 4.3.A.1: As t increases, increasing x means motion to the right. Decreasing x means motion to the left. Increasing y means upward motion. Decreasing y means downward motion.
- EK 4.3.A.2: A particle can pass through one point at different times. Check its direction at each visit.
- EK 4.3.A.3: Different parametrizations can trace the same curve. They can also trace it in opposite directions.
- EK 4.3.A.4: Over one time interval, find the average rates Δx/Δt and Δy/Δt. If Δx ≠ 0, divide the vertical rate by the horizontal rate. The result is the secant slope Δy/Δx.

## Teaching notes

Use the [Unit 4 class plan](../unit-4-class-period-plan.md) with the [College Board objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

4.3.A. Compare motion in each coordinate. At a repeated point, check the direction at each visit. The ratio of average rates gives a secant slope when the horizontal change is nonzero.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-3/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Explore check.** The particle goes from $(1,3)$ to $(9,7)$ in 2 seconds. The horizontal and vertical rates are $8/2=4$ and $4/2=2$ units per second. The distance from $(9,7)$ falls from $\sqrt{8^2+4^2}=4\sqrt5$ units to 0. The average rate of change of distance is $-2\sqrt5$ units per second. The decrease is $2\sqrt5$ units per second.

**Problem 1.** The endpoints are $(-1,0)$ and $(5,4)$. Divide each change by 2. The horizontal rate is $(5-(-1))/2=3$. The vertical rate is $(4-0)/2=2$. Both are coordinate units per unit of $t$.

**Problem 2.** Divide the vertical rate by the horizontal rate. The slope is $\Delta y/\Delta x=2/3$. Equivalently, use the coordinate changes $4/6$.

## Independent Practice Key

**Problem 1.** The endpoints are $(1,0)$ and $(0,1)$. For $\Delta t=\pi/2$ radians, the horizontal rate is $-1/(\pi/2)=-2/\pi$ and the vertical rate is $1/(\pi/2)=2/\pi$ coordinate units per radian. The secant slope is $1/(-1)=-1$.

**Problem 2.** At $t=1.5$ the point is $(15/8,9/4)$. At $t=2$ it is $(6,4)$. Divide each change by $1/2$.

$$\frac{\Delta y}{\Delta t}=\frac{4-9/4}{1/2}=\frac72,\qquad \frac{\Delta x}{\Delta t}=\frac{6-15/8}{1/2}=\frac{33}{4}$$

The secant slope is $(7/2)/(33/4)=14/33\approx0.424$. This gives an estimate near $t=2$.

**Problem 3.** A horizontal secant joins distinct points with the same vertical coordinate. Then $\Delta y=0$ and $\Delta x\ne0$, so the slope is 0. If both changes are zero, the two observations give the same point. They do not determine a unique secant.

**Problem 4.** Both $t=-2$ and $t=2$ give $(4,0)$. Use the nearby inputs to compare the motion after each visit.

| Interval | Final point | $\Delta x/\Delta t$ | $\Delta y/\Delta t$ | Net direction |
|---|---|---:|---:|---|
| $[-2,-1.9]$ | $(3.61,0.741)$ | $-3.9$ | $7.41$ | Up and left |
| $[2,2.1]$ | $(4.41,0.861)$ | $4.1$ | $8.61$ | Up and right |

Each interval has width 0.1. Both vertical changes are positive, but the horizontal changes have opposite signs.

## Exit Ticket Key

The endpoints are $(4,-2)$ and $(12,6)$. Thus $\Delta y/\Delta x=(6-(-2))/(12-4)=8/8=1$.

## Prerequisite check

If the student uses only the vertical rate as the slope in Independent Practice Problem 2, check division by the horizontal change.

- **Check.** A secant has rise 6 and run 3. Its slope is $6/3=2$.
- **Model.** If a point moves 8 units right and 6 units up in 2 seconds, the rates are 4 and 3 units per second. The slope is $3/4=6/8$.
- **Retry.** For $x=2t+1$, $y=t^2$ on $[1,4]$, the horizontal and vertical rates are $6/3=2$ and $15/3=5$. The slope is $5/2$.
- **Return.** Ask for the two rates and their ratio in Independent Practice Problem 2. Check which rate the student divides by.
