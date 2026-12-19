# Topic 4.8: Vectors

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.8`
- Learning-objective family: `4.8.A`, `4.8.B`, `4.8.C`, `4.8.D`
- Essential-knowledge family: `4.8.A.*`, `4.8.B.*`, `4.8.C.*`, `4.8.D.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## Teaching notes

Use the [lesson](../modules/unit-04-parameters-vectors-matrices/lesson-4-8/lesson.md) with the [class plan](../unit-4-class-period-plan.md). These tasks address the [College Board Unit 4 objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

Use 4.8.A for components and magnitude. Use 4.8.B for vector sums and scalar multiplication. For 4.8.B.3, compute the dot product from the components. For 4.8.C, require a vector of length one in the original direction. For 4.8.D.1, use the dot product to find the angle between nonzero vectors. For 4.8.D.2, check the magnitude of the sum with a triangle.

## Teacher check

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
