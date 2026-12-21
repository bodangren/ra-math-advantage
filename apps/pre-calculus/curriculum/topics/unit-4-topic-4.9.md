# Topic 4.9: Vector-Valued Functions

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.9`
- Learning-objective family: `4.9.A`
- Essential-knowledge family: `4.9.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.9.A: Represent planar motion in terms of vector-valued functions. Use **Example 2**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 4.9.A.1: Write the position vector as p(t) = ⟨x(t), y(t)⟩ = x(t)i + y(t)j. Its length gives the distance from the origin at time t.
- EK 4.9.A.2: The signs of the velocity components give the horizontal and vertical directions of motion. A zero component means no motion along that axis at that time. The magnitude of the velocity vector gives the speed.

## Teaching notes

Use the [lesson](../modules/unit-04-parameters-vectors-matrices/lesson-4-9/lesson.md) with the [class plan](../unit-4-class-period-plan.md). These tasks address the [College Board Unit 4 objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

Ask for a vector function, a time interval and a motion assumption. Coordinates at selected times do not determine the full path.

## Teacher check

On day 20 the cart has velocity ⟨3, 2⟩ and reaches (11, 7) after 3 seconds.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-9/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Substitute into both components.
The positions are $\mathbf r(2)=\langle3(2)+1,2^2\rangle=\langle7,4\rangle$ and $\mathbf r(5)=\langle3(5)+1,5^2\rangle=\langle16,25\rangle$.

**Problem 2.** Subtract the initial position from the final position. The displacement is $\langle16-7,25-4\rangle=\langle9,21\rangle$.
Divide by $5-2=3$ for an average velocity of $\langle3,7\rangle$ position units per time unit.

## Independent Practice Key

**Problem 1.** Use cosine for the horizontal component and sine for the vertical component.
Then $\mathbf r(0)=\langle1,0\rangle$, $\mathbf r(\pi/2)=\langle0,1\rangle$ and $\mathbf r(\pi)=\langle-1,0\rangle$.
Since $x^2+y^2=\cos^2 t+\sin^2 t=1$, the tip stays on the unit circle centered at the origin.
The angle $t$ increases from 0 to $2\pi$. The tip moves counterclockwise once, returning to $(1,0)$.

**Problem 2.** The initial position is $\mathbf r(-1)=\langle0,-1\rangle$. The final position is $\mathbf r(2)=\langle6,5\rangle$.
The displacement is $\langle6-0,5-(-1)\rangle=\langle6,6\rangle$.

**Problem 3.** The parametric equations $x=x(t)$ and $y=y(t)$ give the components of $\mathbf r(t)=\langle x(t),y(t)\rangle$ on the same domain.
Vector notation gives both coordinates together. One subtraction, $\mathbf r(b)-\mathbf r(a)$, gives both components of the displacement.

**Problem 4.**

- The camera moves right and down. Its velocity is $\langle2,-3\rangle$ meters per second. Its position in meters is $\mathbf r(t)=\langle-3+2t,5-3t\rangle$ for $0\le t\le3$ seconds.
- It starts at $\mathbf r(0)=\langle-3,5\rangle$ and ends at $\mathbf r(3)=\langle3,-4\rangle$. Its final distance from the origin is $\sqrt{3^2+(-4)^2}=5$ meters.
- Its speed is $\sqrt{2^2+(-3)^2}=\sqrt{13}$ meters per second. The speed is constant. In 3 seconds the camera travels $3\sqrt{13}$ meters.

## Exit Ticket Key

Substitute to get $\mathbf r(1)=\langle4,-3\rangle$ and $\mathbf r(3)=\langle2,5\rangle$. The displacement is $\langle-2,8\rangle$.
Divide by $3-1=2$ for the average rate $\langle-1,4\rangle$ position units per time unit.

## Prerequisite check

If the student uses the final distance from the origin as the distance traveled in Independent Practice Problem 4, check vector length.

- **Check.** Find the distance from the origin to $(-5,12)$ meters. The length is $\sqrt{25+144}=13$ meters.
- **Model.** A cart starts at $(8,0)$ meters and moves left at 3 meters per second for 2 seconds. Its final position is $(2,0)$ meters. Its distance from the origin is 2 meters. It travels $3(2)=6$ meters.
- **Retry.** A cart starts at $(-6,-4)$ meters. It moves at constant velocity $\langle3,4\rangle$ meters per second for 2 seconds. Find both distances. It ends at $(0,4)$ meters, 4 meters from the origin. Its speed is 5 meters per second, so it travels 10 meters.
- **Return.** Ask for both distances in Independent Practice Problem 4. Check which vector gives the speed and which gives the final distance from the origin before awarding credit for these answers.
