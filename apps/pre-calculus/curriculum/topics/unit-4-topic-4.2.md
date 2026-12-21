# Topic 4.2: Parametric Functions Modeling Planar Motion

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.2`
- Learning-objective family: `4.2.A`
- Essential-knowledge family: `4.2.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.2.A: Identify key characteristics of a parametric planar motion function that are related to position. Use **Example**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 4.2.A.1: For motion in a plane, the pair (x(t), y(t)) gives the position at time t.
- EK 4.2.A.2: Find the least and greatest values of x(t) for the horizontal limits of motion. Use y(t) for the vertical limits.
- EK 4.2.A.3: When x(t) = 0, the point lies on the y-axis. When y(t) = 0, it lies on the x-axis. Check each time against the domain.

## Teaching notes

Use the [Unit 4 class plan](../unit-4-class-period-plan.md) with the [College Board objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

4.2.A. Interpret position in feet and time in seconds. Check the flight interval, intercepts and extreme positions. A collision requires both coordinates to match at the same time.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-2/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Explore check.** After 1 second the ball is at $(20,14)$ feet. Solve $t(30-16t)=0$. The positive time is $15/8$ seconds. The landing position is $(37.5,0)$ feet.

**Problem 1.** At $t=0.5$ seconds, $x=8(0.5)=4$ and $y=-16(0.5)^2+24(0.5)=8$. The position is $(4,8)$ feet.

**Problem 2.** Set $t(24-16t)=0$. The root 0 gives launch. The positive root gives $t=24/16=1.5$ seconds. Since $x=8(1.5)=12$, the projectile lands at $(12,0)$ feet.

## Independent Practice Key

**Problem 1.** Factor $y=16t(3-t)$. The flight interval is $0\le t\le3$ seconds.

- The form $y=36-16(t-1.5)^2$ gives the maximum height of 36 feet at 1.5 seconds.
- The horizontal coordinate increases from 0 to $6(3)=18$ feet. The horizontal range is 18 feet.
- The horizontal-axis intercepts are $(0,0)$ and $(18,0)$ feet. The only vertical-axis intercept is $(0,0)$ because $6t=0$ only at launch.

**Problem 2.** Solve $16t^2-8t-5=0$. The quadratic formula gives $t=(8\pm\sqrt{384})/32=(1\pm\sqrt6)/4$. Reject the negative time. The ball lands after $(1+\sqrt6)/4$ seconds, about 0.862 seconds.

**Problem 3.** Equal horizontal coordinates require $3t=12-3t$, so the only possible time is 2 seconds. Both horizontal positions are 6 feet.

- With $y_2=8t$, the heights are 8 and 16 feet. The objects do not meet.
- With $y_2=2t+4$, the heights are both 8 feet. The objects meet at $(6,8)$ feet at 2 seconds.

## Exit Ticket Key

Factor $y=t(30-16t)$. The positive root is $15/8$ seconds. The horizontal coordinate is $15(15/8)=225/8$ feet. The landing position is $(28.125,0)$ feet.

## Prerequisite check

If the student concludes that the objects meet when the horizontal coordinates agree in Independent Practice Problem 3, check equality of ordered pairs.

- **Check.** Are $(5,2)$ and $(5,7)$ the same point? No. Their vertical coordinates differ.
- **Model.** If the horizontal positions are $t$ and $6-t$, they agree only at 3 seconds. If the heights are $t+1$ and $2t$, they are 4 and 6 feet at that time. There is no meeting.
- **Retry.** At time $t\ge0$ seconds two objects are at $(2t,t+2)$ and $(12-t,2t-2)$ feet. Solve $2t=12-t$ to get 4 seconds. Both positions are $(8,6)$ feet.
- **Return.** Repeat both cases of Independent Practice Problem 3. Check both coordinates at the same time in each case.
