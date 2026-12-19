# Topic 4.11: The Inverse and Determinant of a Matrix

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.11`
- Learning-objective family: `4.11.A`, `4.11.B`
- Essential-knowledge family: `4.11.A.*`, `4.11.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## Teaching notes

Use the [lesson](../modules/unit-04-parameters-vectors-matrices/lesson-4-11/lesson.md) with the [class plan](../unit-4-class-period-plan.md). These tasks address the [College Board Unit 4 objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

Use 4.11.A to compute and verify a two by two inverse. Use 4.11.B to relate the determinant to the columns and invertibility.

## Teacher check

On day 25 the independent matrix has one column equal to −4 times the other. It sends (1, 4) and (0, 0) to the zero vector. The exit matrix has determinant 41, so the columns are independent and the inverse exists.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-11/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** The determinant is $5(1)-(-2)(3)=5+6=11$. It is nonzero, so the columns are linearly independent.

**Problem 2.** The determinant is $2(3)-0(1)=6$. Swap the diagonal entries and negate the other two. Divide every entry by 6. The inverse is $\frac{1}{6}\begin{bmatrix}3&0\\-1&2\end{bmatrix}$.

**Problem 3.** The first column equals zero times the second column. The columns are dependent. The matrix sends both $(1,0)$ and $(0,0)$ to $(0,0)$. An inverse cannot recover a unique input.

## Independent Practice Key

**Problem 1.** The determinant is $4(2)-(-1)(-8)=0$. The first column equals $-4$ times the second column. The columns are dependent, so the inverse does not exist.

**Problem 2.** The determinant is $1(7)-2(3)=1$. Thus $A^{-1}=\begin{bmatrix}7&-2\\-3&1\end{bmatrix}$. Check the product.

$$AA^{-1}=\begin{bmatrix}7-6&-2+2\\21-21&-6+7\end{bmatrix}=\begin{bmatrix}1&0\\0&1\end{bmatrix}$$

**Problem 3.** Use the product rule. The determinant is $\det(AB)=\det(A)\det(B)=5(-2)=-10$. The nonzero value shows that the columns of $AB$ are independent.

## Exit Ticket Key

Use the two vectors as columns. The matrix is $\begin{bmatrix}7&2\\-3&5\end{bmatrix}$. Its determinant is $7(5)-2(-3)=41$. The columns are independent and the matrix has an inverse.

## Prerequisite check

If the student adds the two diagonal products in Independent Practice Problem 1, check multiplication of signed numbers first.

- **Check.** Evaluate $(-3)(-5)$. The product is positive, so the result is 15.
- **Model.** For $\begin{bmatrix}3&-2\\-4&2\end{bmatrix}$, the second product is $(-2)(-4)=8$. Subtract this product from $3(2)$. The determinant is $6-8=-2$.
- **Retry.** Does $\begin{bmatrix}6&-2\\-9&3\end{bmatrix}$ have an inverse? The determinant is $18-18=0$. The first column is $-3$ times the second, so the columns are dependent. There is no inverse.
- **Return.** Ask for the determinant, scalar multiple and inverse decision in Independent Practice Problem 1. Check the signs in the original calculation. The retry gives no automatic credit.
