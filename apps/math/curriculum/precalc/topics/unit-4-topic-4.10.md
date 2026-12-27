# Topic 4.10: Matrices

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.10`
- Learning-objective family: `4.10.A`
- Essential-knowledge family: `4.10.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.10.A: Determine the product of two matrices. Use **Example 2**. Check **Problem 2** in Independent Practice.

## CED Essential Knowledge

- EK 4.10.A.1: A matrix of size n × m has n rows and m columns. Give the row number before the column number.
- EK 4.10.A.2: To form AB, the number of columns in A must equal the number of rows in B. For entry (i, j), take the dot product of row i of A and column j of B.

## Teaching notes

Use the [lesson](../modules/unit-04-parameters-vectors-matrices/lesson-4-10/lesson.md) with the [class plan](../unit-4-class-period-plan.md). These tasks address the [College Board Unit 4 objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

Ask students to check the inner dimensions first. Require the correct row and column order. Compare the products in both orders when both exist.

## Teacher check

For day 23 the row times the matrix gives [16, 19]. A row with three entries cannot multiply this matrix with two rows.

The day 24 exit product has one column with entries 16 and −3. The reverse product is undefined because the inner dimensions are 1 and 2.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-10/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Add or subtract entries in the same position. The lower right difference is $2-(-3)=5$.

$$A+B=\begin{bmatrix}2&5\\3&-1\end{bmatrix},\qquad A-B=\begin{bmatrix}4&-5\\-5&5\end{bmatrix}$$

**Problem 2.** Multiply each row of the first matrix by each column of the second.

$$\begin{bmatrix}1(0)+2(-1)&1(1)+2(2)\\3(0)+4(-1)&3(1)+4(2)\end{bmatrix}=\begin{bmatrix}-2&5\\-4&11\end{bmatrix}$$

## Independent Practice Key

**Problem 1.** Multiply all four entries by 3. Thus $3A=\begin{bmatrix}3&-6\\9&0\end{bmatrix}$.

**Problem 2.** The first entry of $AB$ is $2(3)+1(4)=10$. The first entry of $BA$ is $3(2)+(-1)(0)=6$.

$$AB=\begin{bmatrix}10&0\\-4&-2\end{bmatrix},\qquad BA=\begin{bmatrix}6&4\\8&2\end{bmatrix}$$

Both products exist. Their entries differ. Matrix multiplication is not commutative in general.

**Problem 3.** In the given order, the first matrix has 3 columns and the second has 2 rows. The product is undefined.
The reverse order gives $(2\times2)(2\times3)$. The inner dimensions agree, so the product has 2 rows and 3 columns.

## Exit Ticket Key

Each row gives one output entry.

$$\begin{bmatrix}2(5)+(-3)(-2)\\1(5)+4(-2)\end{bmatrix}=\begin{bmatrix}16\\-3\end{bmatrix}$$

## Prerequisite check

If the student multiplies entries in matching positions in Independent Practice Problem 2, check the row and column rule.

- **Check.** Multiply the row $\begin{bmatrix}-2&3\end{bmatrix}$ by the column $\begin{bmatrix}4\\1\end{bmatrix}$. The result has one entry, $-2(4)+3(1)=-5$.
- **Model.** For entry $(1,2)$ of $CD$, use row 1 of $C$ and column 2 of $D$. If they contain 3, 2 and 1, 5 respectively, the entry is $3(1)+2(5)=13$.
- **Retry.** Let $C=\begin{bmatrix}1&-2\\0&3\end{bmatrix}$ and $D=\begin{bmatrix}2&4\\-1&5\end{bmatrix}$. Find both products. Expect $CD=\begin{bmatrix}4&-6\\-3&15\end{bmatrix}$ and $DC=\begin{bmatrix}2&8\\-1&17\end{bmatrix}$.
- **Return.** Ask for both products in Independent Practice Problem 2. Check how the student selects the row and column in each order. The retry gives no automatic credit.
