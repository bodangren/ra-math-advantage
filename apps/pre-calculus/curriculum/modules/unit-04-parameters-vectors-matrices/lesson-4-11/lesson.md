# Lesson 4-11 — The Inverse and Determinant of a Matrix

Unit: 4
Topic: 4.11
AP Exam: not-assessed-on-ap-exam

## Explore

### Section: text

Multiplying by $1/5$ reverses multiplication by $5$. Can a matrix reverse the action of another matrix?

Consider the matrix $\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$. Multiply it by $\begin{bmatrix} 2 \\ 0 \end{bmatrix}$ and by $\begin{bmatrix} 0 \\ 1 \end{bmatrix}$. Compare the outputs. Could you recover the original input from the output alone?

## Vocabulary

### Section: text

- The **identity matrix** $I=\begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}$ leaves each vector unchanged.
- An **inverse matrix** $A^{-1}$ satisfies $AA^{-1}=A^{-1}A=I$.
- The **determinant** $\det(A)$ is a number calculated from a square matrix.
- A **singular matrix** is a square matrix with no inverse.
- Two vectors are **linearly dependent** if a combination $s\mathbf{u}+t\mathbf{v}=\mathbf{0}$ is possible with at least one nonzero coefficient.

## Learn

### Section: text

**Use the columns**

Let $A=\begin{bmatrix} a & b \\ c & d \end{bmatrix}$. Its columns are $\mathbf{u}=\begin{bmatrix} a \\ c \end{bmatrix}$ and $\mathbf{v}=\begin{bmatrix} b \\ d \end{bmatrix}$. Compute $\det(A)=ad-bc$.

The determinant is zero if and only if the two columns are **linearly dependent**. One column is then a scalar multiple of the other. This includes any pair with a zero vector. For two nonzero columns, $ad=bc$ means the vectors point along the same line through the origin.

The product $A\begin{bmatrix} s \\ t \end{bmatrix}$ equals $s\mathbf{u}+t\mathbf{v}$. With dependent columns, some nonzero input and the zero input both give the zero output. No inverse can recover a unique input.

**Find the inverse**

If $\det(A)\ne 0$, the columns are **linearly independent**. The matrix has an inverse. Swap the diagonal entries. Change the signs of the other two entries. Divide each entry by the determinant.

$$A^{-1}=\frac{1}{ad-bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$$

Check that $AA^{-1}=I$. For two square matrices of the same size, $\det(AB) = \det(A)\det(B)$.

## Worked Example

### Section: text

**Example 1:** Find the determinant and inverse of $A=\begin{bmatrix} 3 & 1 \\ 2 & 4 \end{bmatrix}$.

$$\det(A) = 3(4) - 1(2) = 12 - 2 = 10$$

The determinant is nonzero. The columns are independent. Use the inverse formula.

$$A^{-1}=\frac{1}{10}\begin{bmatrix} 4 & -1 \\ -2 & 3 \end{bmatrix}$$

Check the product.

$$AA^{-1}=\frac{1}{10}\begin{bmatrix} 12-2 & -3+3 \\ 8-8 & -2+12 \end{bmatrix}=\begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}$$

**Example 2:** Does $B=\begin{bmatrix} 6 & 3 \\ 4 & 2 \end{bmatrix}$ have an inverse?

$$\det(B) = 6(2) - 3(4) = 12 - 12 = 0$$

The first column is twice the second column. Subtract twice the second column from the first. The result is the zero vector.

$$B\begin{bmatrix} 1 \\ -2 \end{bmatrix}=\begin{bmatrix} 0 \\ 0 \end{bmatrix}$$

The columns are linearly dependent. The matrix has no inverse.

## Guided Practice

### Section: text

**Problem 1:** Find the determinant of $\begin{bmatrix} 5 & -2 \\ 3 & 1 \end{bmatrix}$. Are the columns dependent or independent? Explain.

**Hint.** Compare $ad$ with $bc$. Check the sign of $bc$.

**Problem 2:** Find the inverse of $\begin{bmatrix} 2 & 0 \\ 1 & 3 \end{bmatrix}$, if it exists.

**Hint.** Check the determinant before you divide.

**Problem 3:** The matrix $\begin{bmatrix} 0 & 3 \\ 0 & -5 \end{bmatrix}$ has a zero column. Explain how this affects dependence and invertibility.

**Hint.** Multiply the matrix by $\begin{bmatrix} 1 \\ 0 \end{bmatrix}$. Compare the result with the output for the zero vector.

## Independent Practice

### Section: text

**Problem 1:** Determine whether $\begin{bmatrix} 4 & -1 \\ -8 & 2 \end{bmatrix}$ has an inverse. Calculate the determinant. Use a scalar multiple to explain whether the columns are linearly dependent.

**Problem 2:** Find $A^{-1}$ for $A=\begin{bmatrix} 1 & 2 \\ 3 & 7 \end{bmatrix}$. Verify the result by computing $AA^{-1}$.

**Problem 3:** Let $A$ and $B$ be $2 \times 2$ matrices with $\det(A)=5$ and $\det(B)=-2$. Find $\det(AB)$. Are the columns of $AB$ independent? Explain.

## Reflection

### Section: text

**Exit Ticket:** A matrix has columns $\begin{bmatrix} 7 \\ -3 \end{bmatrix}$ and $\begin{bmatrix} 2 \\ 5 \end{bmatrix}$. Find its determinant. Explain what it tells you about column dependence and the existence of an inverse.

**Lesson Summary:** For a $2 \times 2$ matrix, a zero determinant means the columns are linearly dependent. Such a matrix has no inverse. A nonzero determinant means the columns are independent and the inverse exists.
