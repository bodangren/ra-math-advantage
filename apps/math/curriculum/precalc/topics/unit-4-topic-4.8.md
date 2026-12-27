# Topic 4.8: Vectors

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.8`
- Learning-objective families: `4.8.A`, `4.8.B`, `4.8.C`, `4.8.D`
- Essential-knowledge families: `4.8.A.*`, `4.8.B.*`, `4.8.C.*`, `4.8.D.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.8.A: Identify characteristics of a vector. Use **Example 1**. Check **Problem 2** in Independent Practice.
- LO 4.8.B: Determine sums and products involving vectors. Use **Example 1**. Check **Problem 3** in Independent Practice.
- LO 4.8.C: Determine a unit vector for a given vector. Use **Example 1**. Check **Problem 3** in Independent Practice.
- LO 4.8.D: Determine angle measures between vectors and magnitudes of vectors involved in vector addition. Use **Example 2**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 4.8.A.1: Draw a vector as a directed segment from its tail to its head. Its length is the magnitude.
- EK 4.8.A.2: For a tail at (x₁, y₁) and a head at (x₂, y₂), the vector is ⟨x₂ − x₁, y₂ − y₁⟩. Equal endpoints give the zero vector.
- EK 4.8.A.3: The magnitude of ⟨a, b⟩ is √(a² + b²). A nonzero vector points in the direction from the origin to (a, b). The zero vector has no direction.
- EK 4.8.A.4: Measure θ counterclockwise from the positive x-axis. A vector of length r with direction θ has components ⟨r cos θ, r sin θ⟩.
- EK 4.8.B.1: Multiply each component by the scalar. A positive scalar preserves direction. A negative scalar reverses it. A factor of zero gives the zero vector.
- EK 4.8.B.2: Add corresponding components. For a drawing, place the second tail at the first head. Draw the sum from the first tail to the second head.
- EK 4.8.B.3: The dot product is a scalar. Multiply corresponding components and add the products. Thus ⟨a, b⟩ · ⟨c, d⟩ = ac + bd.
- EK 4.8.C.1: A unit vector has length 1. Divide each component of a nonzero vector by its magnitude to preserve its direction and obtain length 1.
- EK 4.8.C.2: For the coordinate unit vectors i = ⟨1, 0⟩ and j = ⟨0, 1⟩, write ⟨a, b⟩ = ai + bj.
- EK 4.8.D.1: For nonzero vectors u and v, u · v = ‖u‖‖v‖ cos θ. Here θ is the angle between them. A zero dot product then means the vectors are perpendicular.
- EK 4.8.D.2: Draw a triangle for the vector sum. Use the Law of Sines or the Law of Cosines to find missing angles and lengths. Check whether the triangle uses the supplement of the angle between the vectors.

## Teaching notes

Use the [lesson](../modules/unit-04-parameters-vectors-matrices/lesson-4-8/lesson.md) with the [class plan](../unit-4-class-period-plan.md). These tasks address the [College Board Unit 4 objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

Use 4.8.A for components and magnitude. Use 4.8.B for vector sums and scalar multiplication. For 4.8.B.3, compute the dot product from the components. For 4.8.C, require a vector of length one in the original direction. For 4.8.D.1, use the dot product to find the angle between nonzero vectors. For 4.8.D.2, check the magnitude of the sum with a triangle.

## Teacher check

On day 18 the sum is ⟨5, 3⟩. The dot product is 2. The scalar multiple is ⟨6, −3⟩. On day 22 the dot product of the forces is 7.5 N².

On day 22 the forces of 3 N and 5 N have an included angle of 60° for a sum of 7 N. The largest possible sum is 8 N. The exit angle is 90°.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-8/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Add corresponding components. The sum is $\langle5-3,2+4\rangle=\langle2,6\rangle$. Its magnitude is $\sqrt{2^2+6^2}=\sqrt{40}=2\sqrt{10}$.

**Problem 2.** Scale both vectors before subtracting. Then $3\mathbf u-2\mathbf v=\langle3,-3\rangle-\langle8,6\rangle=\langle-5,-9\rangle$.
The dot product is $1(4)+(-1)(3)=1$. Since it is nonzero, the vectors are not perpendicular.

## Independent Practice Key

**Problem 1.** Multiply each coordinate on the unit circle by 10. The displacement is $\langle10\cos60^\circ,10\sin60^\circ\rangle=\langle5,5\sqrt3\rangle$.

**Problem 2.** The magnitude is $\sqrt{(-6)^2+8^2}=10$. The vector points left and up in quadrant II.
The direction angle is $180^\circ-\arctan(8/6)\approx126.87^\circ$.

**Problem 3.** The length of $\mathbf v$ is $\sqrt{3^2+(-1)^2}=\sqrt{10}$. Divide by that length to get the unit vector $\langle3/\sqrt{10},-1/\sqrt{10}\rangle$.
The scalar multiple $2\mathbf v=\langle6,-2\rangle$ is a vector. The dot product is the number $3(1)+(-1)(3)=0$.
Both vectors are nonzero, so the angle is $90^\circ$. The vectors are perpendicular.

**Problem 4.**

- At $225^\circ$, both unit circle coordinates are $-\sqrt2/2$. Multiplying by $4\sqrt2$ gives $\langle-4,-4\rangle$. At $0^\circ$, multiplying $\langle1,0\rangle$ by 4 gives $\langle4,0\rangle$.
- The products are $(-4)(4)=-16$ and $(-4)(0)=0$. Their sum is $-16$. Then $\cos\phi=-16/((4\sqrt2)(4))=-\sqrt2/2$, so $\phi=135^\circ$.
- The sum is $\langle0,-4\rangle$ with magnitude 4. A triangle check gives $32+16+2(-16)=16$ for the squared magnitude.
- A zero vector has no direction. The formula would divide by zero, so the angle is undefined.

## Exit Ticket Key

The magnitude is $\sqrt{7^2+(-24)^2}=\sqrt{625}=25$. The vector points right and down in quadrant IV.
The direction angle is $360^\circ-\arctan(24/7)\approx286.26^\circ$.

## Prerequisite check

If the student applies inverse cosine directly to the dot product in Independent Practice Problem 4, check how to find a cosine ratio.

- **Check.** Find the lengths of $\langle3,4\rangle$ and $\langle0,2\rangle$. They are 5 and 2. Their product is 10.
- **Model.** The same vectors have dot product $3(0)+4(2)=8$. Divide by both lengths. Then $\cos\phi=8/10$ and $\phi\approx36.87^\circ$.
- **Retry.** Find the angle between $\langle-2,2\rangle$ and $\langle0,3\rangle$. The dot product is 6. The lengths are $2\sqrt2$ and 3. Thus $\cos\phi=6/(6\sqrt2)=\sqrt2/2$ and $\phi=45^\circ$.
- **Return.** Ask for the angle in Independent Practice Problem 4. Check the signed dot product, the divisor and the zero-vector exception before awarding credit for this part.
