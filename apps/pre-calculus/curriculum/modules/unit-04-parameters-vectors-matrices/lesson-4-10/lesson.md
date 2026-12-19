# Lesson 4-10 — Matrices

Unit: 4
Topic: 4.10
AP Exam: not-assessed-on-ap-exam

## Explore

### Section: text

A school records the number of students in each sport.

| Sport | Freshmen | Sophomores |
|---|---|---|
| Soccer | 24 | 31 |
| Track | 18 | 27 |
| Swim | 12 | 15 |

Write the numbers as a matrix $E$. Keep the row and column order from the table. State the dimensions of $E$. Find the total enrollment in each sport. Which entries do you add?

## Vocabulary

### Section: text

- A **matrix** is a rectangular array of numbers.
- The **dimensions** $m \times n$ give the number of rows first and columns second.
- An **entry** $a_{ij}$ is in row $i$ and column $j$.
- A **scalar** is a number that multiplies every entry of a matrix.
- A **column vector** is a matrix with one column.

## Learn

### Section: text

**Add or subtract matrices**

Check that both matrices have the same dimensions. Add or subtract entries in matching positions.

**Multiply by a scalar**

Multiply every entry by the same number.

$$3\begin{bmatrix} 2 & -1 \\ 0 & 4 \end{bmatrix} = \begin{bmatrix} 6 & -3 \\ 0 & 12 \end{bmatrix}$$

**Multiply two matrices**

If $A$ has dimensions $m \times n$ and $B$ has dimensions $n \times p$, then $AB$ has dimensions $m \times p$. The number of columns in $A$ must equal the number of rows in $B$.

To find entry $(i,j)$ of $AB$, use row $i$ of $A$ and column $j$ of $B$. Multiply the matching entries. Add the products. This sum is the **dot product**.

For the sports table, $E$ has dimensions $3 \times 2$. Multiply it by $\begin{bmatrix} 1 \\ 1 \end{bmatrix}$ to get a $3 \times 1$ column of totals. The first entry is $24(1)+31(1)=55$.

**Check the order**

Matrix multiplication is not commutative. Even when both products exist, $AB$ can differ from $BA$. The associative law $(AB)C=A(BC)$ lets you regroup factors without changing their order. The distributive law gives $A(B+C)=AB+AC$ and $(A+B)C=AC+BC$. Use these laws when the dimensions match.

## Worked Example

### Section: text

**Example 1:** Let $A = \begin{bmatrix} 2 & -1 \\ 0 & 3 \end{bmatrix}$ and $B = \begin{bmatrix} 4 & 1 \\ -2 & 5 \end{bmatrix}$.

Add the matching entries to get $A+B$. For $2A-B$, double each entry of $A$ before you subtract.

$$A+B=\begin{bmatrix} 6 & 0 \\ -2 & 8 \end{bmatrix},\qquad 2A-B=\begin{bmatrix} 0 & -3 \\ 2 & 1 \end{bmatrix}$$

**Example 2:** Let $A = \begin{bmatrix} 1 & 3 \\ 2 & -1 \end{bmatrix}$ and $B = \begin{bmatrix} 4 & 0 \\ 5 & 1 \end{bmatrix}$.

Both products have dimensions $2 \times 2$. The first row of $AB$ comes from row 1 of $A$ and the two columns of $B$. Its entries are $1(4)+3(5)=19$ and $1(0)+3(1)=3$.

$$AB=\begin{bmatrix} 19 & 3 \\ 3 & -1 \end{bmatrix},\qquad BA=\begin{bmatrix} 4 & 12 \\ 7 & 14 \end{bmatrix}$$

For example, the top left entry of $BA$ is $4(1)+0(2)=4$. These products are different.

## Guided Practice

### Section: text

**Problem 1:** Let $A=\begin{bmatrix} 3 & 0 \\ -1 & 2 \end{bmatrix}$ and $B=\begin{bmatrix} -1 & 5 \\ 4 & -3 \end{bmatrix}$. Find $A+B$ and $A-B$.

**Hint.** Match each entry by row and column. Check the sign when you subtract a negative number.

**Problem 2:** Compute $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\begin{bmatrix} 0 & 1 \\ -1 & 2 \end{bmatrix}$.

**Hint.** Use $1(0)+2(-1)$ and $1(1)+2(2)$ for the first row of the product.

## Independent Practice

### Section: text

**Problem 1:** Let $A=\begin{bmatrix} 1 & -2 \\ 3 & 0 \end{bmatrix}$. Find $3A$.

**Problem 2:** Let $A=\begin{bmatrix} 2 & 1 \\ 0 & -1 \end{bmatrix}$ and $B=\begin{bmatrix} 3 & -1 \\ 4 & 2 \end{bmatrix}$. Find $AB$ and $BA$. Explain what the results show about the order of multiplication.

**Problem 3:** Explain why $\begin{bmatrix} 1 & 2 & 3 \\ 0 & 1 & 4 \end{bmatrix}\begin{bmatrix} 4 & 5 \\ 6 & 7 \end{bmatrix}$ is undefined. Can you reverse the order? Give the dimensions of the reversed product if it exists.

## Reflection

### Section: text

**Exit Ticket:** Compute $\begin{bmatrix} 2 & -3 \\ 1 & 4 \end{bmatrix}\begin{bmatrix} 5 \\ -2 \end{bmatrix}$. Show the products for each entry.

**Lesson Summary:** Addition and subtraction require matching dimensions. For $AB$, the number of columns of $A$ must match the number of rows of $B$. Use a row of $A$ and a column of $B$ for each entry.
