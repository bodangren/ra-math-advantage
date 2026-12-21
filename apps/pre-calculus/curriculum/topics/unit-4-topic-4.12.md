# Topic 4.12: Linear Transformations and Matrices

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.12`
- Learning-objective family: `4.12.A`
- Essential-knowledge family: `4.12.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.12.A: Determine the output vectors of a linear transformation using a 2 × 2 matrix. Use **Example 1**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 4.12.A.1: For a linear transformation, each output component is a sum of constant multiples of the input components.
- EK 4.12.A.2: A linear transformation sends the zero vector to the zero vector.
- EK 4.12.A.3: Write one plane vector as a 2 × 1 column. Place n such columns side by side to form a 2 × n matrix.
- EK 4.12.A.4: Each linear map from the plane to the plane has one 2 × 2 matrix A with L(v) = Av. Each such matrix defines a linear map.
- EK 4.12.A.5: Multiply the 2 × n matrix of input columns on the left by A. Each column of the 2 × n result gives the corresponding output vector.

## Teaching notes

Use the [lesson](../modules/unit-04-parameters-vectors-matrices/lesson-4-12/lesson.md) with the [class plan](../unit-4-class-period-plan.md). These tasks address the [College Board Unit 4 objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

Use 4.12.A to apply a matrix to a column vector. Require one product with the vertex vectors in columns. Each output column gives the image of the matching input vertex. As preparation for 4.13.A.4, compare a region and its image. Keep the sign of the determinant separate from the area factor.

## Teacher check

For the first task on day 28, the images of (1, 0) and (0, 1) are (2, 0) and (0, 5). The area of the image is 10π.

On day 28 an image area of 35 from an initial area of 10 gives an area factor of 3.5. The determinant could be 3.5 or −3.5. A singular matrix maps the region to zero area.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-12/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** The matrix sends $(x,y)$ to $(-y,x)$. Thus $(3,1)$ maps to $(-1,3)$. This is a $90°$ counterclockwise rotation about the origin.

**Problem 2.** The image is $(4(2)+1(-1),2(2)+3(-1))=(7,1)$. The area scale factor is $|4(3)-1(2)|=10$.

## Independent Practice Key

**Problem 1.** Put each vertex in its own column. Keep the given order.

$$\begin{bmatrix}2&0\\0&1\end{bmatrix}\begin{bmatrix}0&1&1&0\\0&0&1&1\end{bmatrix}=\begin{bmatrix}0&2&2&0\\0&0&1&1\end{bmatrix}$$

The image vertices are $(0,0)$, $(2,0)$, $(2,1)$ and $(0,1)$. The rectangle has area $2(1)=2$ square units. The original area is 1 square unit. Multiplication by $|\det(A)|=2$ gives the same area.

**Problem 2.** Reflection across $y=x$ interchanges the coordinates. The images of $(1,0)$ and $(0,1)$ are $(0,1)$ and $(1,0)$. Use those images as columns to get $\begin{bmatrix}0&1\\1&0\end{bmatrix}$. Thus $(3,-2)$ maps to $(-2,3)$.

**Problem 3.** The image has area 0 square units. A zero determinant means the columns are dependent. Every output is a linear combination of these columns. All image points lie on one line or at the origin.

## Exit Ticket Key

The image is $(3+2(-1),2(3)-1)=(1,5)$. The determinant is $1(1)-2(2)=-3$. The negative sign indicates a reversal of orientation. Area is nonnegative, so the area scale factor is $|-3|=3$. The image area is $3(4)=12$ square units.

## Prerequisite check

If the student reports a negative area on the exit ticket, check the absolute value operation.

- **Check.** Find $|2-9|$. It is $|-7|=7$.
- **Model.** A transformation with determinant $-2$ reverses orientation. A figure with area 3 square units has image area $|-2|(3)=6$ square units.
- **Retry.** Apply $\begin{bmatrix}0&2\\3&0\end{bmatrix}$ to $(1,4)$. Find the image area for a figure of area 5 square units. The image point is $(8,3)$. The determinant is $-6$, so the image area is $6(5)=30$ square units.
- **Return.** Ask for the image point and area on the exit ticket. Check the explanation of the determinant sign. The retry gives no automatic credit.
