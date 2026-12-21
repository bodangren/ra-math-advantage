# Topic 4.13: Matrices as Functions

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.13`
- Learning-objective families: `4.13.A`, `4.13.B`, `4.13.C`
- Essential-knowledge families: `4.13.A.*`, `4.13.B.*`, `4.13.C.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.13.A: Determine the association between a linear transformation and a matrix. Use **Example 2**. Check **Problem 4** in Independent Practice.
- LO 4.13.B: Determine the composition of two linear transformations. Use **Example 1**. Check **Problem 2** in Independent Practice.
- LO 4.13.C: Determine the inverse of a linear transformation. Use **Example 2**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 4.13.A.1: The map (x, y) ↦ (ax + by, cx + dy) has a matrix with rows (a, b) and (c, d).
- EK 4.13.A.2: Use the images of (1, 0) and (0, 1) as the first and second columns of the matrix.
- EK 4.13.A.3: For a counterclockwise rotation by θ about the origin, use rows (cos θ, −sin θ) and (sin θ, cos θ).
- EK 4.13.A.4: Multiply the original area by |det(A)| to obtain the image area under the linear map A.
- EK 4.13.B.1: Applying one linear transformation after another gives a linear transformation.
- EK 4.13.B.2: To apply A first and B second to a column vector v, use B(Av) = (BA)v. Changing the order can change the result.
- EK 4.13.C.1: Two linear maps are inverses if their compositions in both orders return every input vector unchanged.
- EK 4.13.C.2: For L(v) = Av with A invertible, use L⁻¹(v) = A⁻¹v to reverse the transformation.

## Teaching notes

Use the [lesson](../modules/unit-04-parameters-vectors-matrices/lesson-4-13/lesson.md) with the [class plan](../unit-4-class-period-plan.md). These tasks address the [College Board Unit 4 objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

Use 4.13.A to associate a matrix with a transformation. For 4.13.A.4, use the area factor from day 28. For 4.13.B, assess composition using two maps that do not commute. For 4.13.C, require the inverse map and a check in both directions.

## Teacher check

On day 30 the exit inverse has rows (1, −2) and (0, 1). It takes (8, 3) to (2, 3).

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-13/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Apply $A$ first. Multiply by $B$ on the left.

$$BA=\begin{bmatrix}1&0\\0&-1\end{bmatrix}\begin{bmatrix}2&0\\0&1\end{bmatrix}=\begin{bmatrix}2&0\\0&-1\end{bmatrix}$$

This sends $(x,y)$ to $(2x,-y)$.

**Problem 2.** The determinant is $4(1)-2(2)=0$. The transformation sends $(1,0)$ and $(0,2)$ to $(4,2)$. It is not one-to-one and has no inverse.

## Independent Practice Key

**Problem 1.** Two quarter turns give $A^2=-I$. Thus $A^4=(-I)^2=I=\begin{bmatrix}1&0\\0&1\end{bmatrix}$. Four quarter turns about the origin return every point to its starting position.

**Problem 2.** The stretch sends $(x,y)$ to $(3x,y)$. The reflection interchanges those coordinates. The result is $(y,3x)$.

$$\begin{bmatrix}0&1\\1&0\end{bmatrix}\begin{bmatrix}3&0\\0&1\end{bmatrix}=\begin{bmatrix}0&1\\3&0\end{bmatrix}$$

**Problem 3.** A zero determinant means the columns are dependent. A linear combination of the columns gives zero with at least one nonzero coefficient. Thus a nonzero input and the zero input have the same output. For example, $\begin{bmatrix}1&0\\0&0\end{bmatrix}$ sends both $(0,1)$ and $(0,0)$ to $(0,0)$.

**Problem 4.** Use the coefficients in each output as a row. The determinant is $3(1)-1(1)=2$.

$$M=\begin{bmatrix}3&1\\1&1\end{bmatrix},\qquad M^{-1}=\frac12\begin{bmatrix}1&-1\\-1&3\end{bmatrix}$$

Thus $S^{-1}(u,v)=((u-v)/2,(-u+3v)/2)$. Verify both orders.

$$MM^{-1}=\frac12\begin{bmatrix}3-1&-3+3\\1-1&-1+3\end{bmatrix}=I$$

$$M^{-1}M=\frac12\begin{bmatrix}3-1&1-1\\-3+3&-1+3\end{bmatrix}=I$$

The input is $S^{-1}(8,4)=((8-4)/2,(-8+12)/2)=(2,2)$. Check that $S(2,2)=(8,4)$.

## Exit Ticket Key

The two stretches send $(x,y)$ to $(2x,y)$ and then to $(2x,3y)$. The matrix is $\begin{bmatrix}2&0\\0&3\end{bmatrix}$.

## Prerequisite check

If the student gets $(3y,x)$ in Independent Practice Problem 2, check the order of the transformations.

- **Check.** Reflect $(2,-5)$ across $y=x$. The image is $(-5,2)$.
- **Model.** First double the horizontal coordinate of $(1,4)$ to get $(2,4)$. Then reflect across $y=x$ to get $(4,2)$. The reflection matrix goes on the left because it acts last.
- **Retry.** Stretch vertically by 4. Then rotate $90°$ counterclockwise about the origin. The steps are $(x,y)\mapsto(x,4y)\mapsto(-4y,x)$. The matrix is $\begin{bmatrix}0&-4\\1&0\end{bmatrix}$.
- **Return.** Ask for the composite matrix in Independent Practice Problem 2. Check the image of $(1,0)$ after both steps. It must be $(0,3)$. The retry gives no automatic credit.
