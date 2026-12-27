# Topic 4.4: Parametrically Defined Circles and Lines

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.4`
- Learning-objective family: `4.4.A`
- Essential-knowledge family: `4.4.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.4.A: Express motion around a circle or along a line segment parametrically. Use **Example 3**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 4.4.A.1: For 0 ≤ t ≤ 2π, (cos t, sin t) traces the unit circle once counterclockwise. It starts and ends at (1, 0).
- EK 4.4.A.2: For a circle with center (h, k) and radius r, use (h + r cos θ, k + r sin θ). Choose θ as a function of time to set the starting point, direction and speed.
- EK 4.4.A.3: For a segment from P to Q, use P + t(Q − P) for 0 ≤ t ≤ 1. To change the travel time, adjust the component rates and the time interval together.

## Teaching notes

Use the [lesson](../modules/unit-04-parameters-vectors-matrices/lesson-4-4/lesson.md) with the [class plan](../unit-4-class-period-plan.md). These tasks address the [College Board Unit 4 objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

Check the start and end of a directed segment. A line without a time interval does not specify this motion. For a circle, require a center, radius, orientation and time scale.

## Teacher check

On day 7 the exit endpoint is (9, 4). The slope is 3/4.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-4/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** One solution is $x=4\cos t$, $y=4\sin t$ for $0\le t\le 2\pi$. Then $x^2+y^2=16$. The point starts at $(4,0)$ and moves counterclockwise once as $t$ increases by $2\pi$ radians.

**Problem 2.** One solution uses a straight segment. The changes are $8-5=3$ and $7-1=6$ in one time unit.
Use $x=5+3t$, $y=1+6t$ for $0\le t\le1$. The point moves from $(5,1)$ to $(8,7)$ at constant speed $\sqrt{3^2+6^2}=3\sqrt5$ units per time unit.

## Independent Practice Key

**Problem 1.** Use a run of 3 and a rise of 2. One solution is $x=-1+3t$, $y=4+2t$ for all real $t$. At $t=0$ the point is $(-1,4)$. The slope is $2/3$.

**Problem 2.** Since $x^2+(y-3)^2=4(\cos^2 t+\sin^2 t)=4$, the center is $(0,3)$ and the radius is 2. The point moves counterclockwise from $(2,3)$ and completes one turn in $2\pi$ radians.

**Problem 3.** Solve $x=3-2t$ to get $t=(3-x)/2$. Substitute into $y=1+5t$ to get $y=(17-5x)/2$. An equivalent equation is $5x+2y=17$.

**Problem 4.** The horizontal rate is $(8-(-4))/4=3$ units per second. The vertical rate is $(-3-5)/4=-2$ units per second.
Use $x=-4+3t$, $y=5-2t$ for $0\le t\le4$ seconds.
At $t=0$ the cart is at $(-4,5)$. At $t=4$ it is at $(-4+12,5-8)=(8,-3)$.

## Exit Ticket Key

One solution is $x=-2+6\cos t$, $y=5+6\sin t$ for $0\le t\le2\pi$. The point starts at $(4,5)$ and completes one counterclockwise turn.
The identity $(x+2)^2+(y-5)^2=36$ confirms the center and radius. Accept equivalent equations that trace the full circle.

## Prerequisite check

If the student uses the total change as the rate in Independent Practice Problem 4, check signed rates.

- **Check.** A coordinate falls from 14 to 5 in 3 seconds. Find its average rate. The rate is $(5-14)/3=-3$ units per second.
- **Model.** For constant velocity from $(1,9)$ to $(5,3)$ in 2 seconds, divide each change by 2. The rates are 2 and $-3$ units per second. Use $x=1+2t$, $y=9-3t$ for $0\le t\le2$.
- **Retry.** Move at constant velocity from $(6,-2)$ to $(-4,3)$ in 5 seconds. Write the model. Use $x=6-2t$, $y=-2+t$ for $0\le t\le5$. At 5 seconds the point is $(-4,3)$.
- **Return.** Ask for the equations in Independent Practice Problem 4. Check both rates, the time interval and both endpoints before awarding credit.
