# Lesson 4-12 — Linear Transformations and Matrices

Unit: 4
Topic: 4.12
AP Exam: not-assessed-on-ap-exam

## Explore

### Section: text

Draw a rectangle with corners $(0,0)$, $(4,0)$, $(4,2)$ and $(0,2)$. Double each horizontal coordinate. Halve each vertical coordinate. Compare the original and new areas. Can the shape change while the area stays the same?

## Vocabulary

### Section: text

- A **linear transformation** of the plane preserves vector addition and scalar multiplication. It sends the origin to the origin.
- An **image** is the output of a transformation. The original figure is the **pre-image**.
- The **standard matrix** has the images of the two standard unit vectors as its columns.
- The **area scale factor** multiplies the original area to give the image area.

## Learn

### Section: text

**Transform a vector**

Multiply the matrix by the input column. Each row gives one coordinate of the output.

$$\begin{bmatrix} x' \\ y' \end{bmatrix}=\begin{bmatrix} a & b \\ c & d \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix}=\begin{bmatrix} ax+by \\ cx+dy \end{bmatrix}$$

The first column is the image of $(1,0)$. The second column is the image of $(0,1)$. Use these images to construct the matrix of a linear transformation.

| Transformation | Matrix | Image of $(x,y)$ |
|---|---|---|
| Reflect across the $x$-axis | $\begin{bmatrix} 1 & 0 \\ 0 & -1 \end{bmatrix}$ | $(x,-y)$ |
| Reflect across the $y$-axis | $\begin{bmatrix} -1 & 0 \\ 0 & 1 \end{bmatrix}$ | $(-x,y)$ |
| Scale horizontally by $k$ | $\begin{bmatrix} k & 0 \\ 0 & 1 \end{bmatrix}$ | $(kx,y)$ |
| Scale vertically by $k$ | $\begin{bmatrix} 1 & 0 \\ 0 & k \end{bmatrix}$ | $(x,ky)$ |
| Rotate counterclockwise by $\theta$ about the origin | $\begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}$ | $(x\cos\theta-y\sin\theta,x\sin\theta+y\cos\theta)$ |

**Transform an area**

The columns of $A$ give two sides of the image of the unit square. The area of this parallelogram is $|\det(A)|$. Multiply the area of any plane figure by this scale factor. A negative determinant reverses orientation. A zero determinant maps the plane to a line or to the origin. The image then has zero area.

## Worked Example

### Section: text

**Example 1:** Reflect the triangle with vertices $(1,2)$, $(3,1)$ and $(2,4)$ across the $x$-axis.

Use the reflection matrix. For the first vertex, calculate the output vector.

$$\begin{bmatrix} 1 & 0 \\ 0 & -1 \end{bmatrix}\begin{bmatrix} 1 \\ 2 \end{bmatrix}=\begin{bmatrix} 1 \\ -2 \end{bmatrix}$$

The rule is $(x,y)\mapsto(x,-y)$. The image vertices are $(1,-2)$, $(3,-1)$ and $(2,-4)$.

Put the vertex coordinates in columns of a $2 \times 3$ matrix. One product reflects all three vertices. Each output column corresponds to the input column in the same position.

$$\begin{bmatrix} 1 & 0 \\ 0 & -1 \end{bmatrix}\begin{bmatrix} 1 & 3 & 2 \\ 2 & 1 & 4 \end{bmatrix}=\begin{bmatrix} 1 & 3 & 2 \\ -2 & -1 & -4 \end{bmatrix}$$

**Example 2:** Describe the action of $A=\begin{bmatrix} 2 & 0 \\ 0 & -3 \end{bmatrix}$ on a figure of area 5 square units.

The rule is $(x,y)\mapsto(2x,-3y)$. Stretch horizontally by 2 and vertically by 3. Reflect across the $x$-axis.

The determinant is $\det(A) = -6$. The area scale factor is $|-6|=6$. The image has 6 times the original area. Its area is $6(5)=30$ square units.

## Guided Practice

### Section: text

**Problem 1:** Apply $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ to $(3,1)$. Name the transformation and its center.

**Hint.** Compare the entries with the rotation matrix at $\theta=90°$.

**Problem 2:** Find the image of $(2,-1)$ under $\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$. Find the area scale factor.

**Hint.** Use the rows to find the coordinates. Use the determinant to find the scale factor.

## Independent Practice

### Section: text

**Problem 1:** A square has vertices $(0,0)$, $(1,0)$, $(1,1)$ and $(0,1)$. Use one matrix product with four input columns to find the image vertices under $A=\begin{bmatrix} 2 & 0 \\ 0 & 1 \end{bmatrix}$. Find the new area and check it using the determinant.

**Problem 2:** Write the matrix for a reflection across $y=x$. Use the images of $(1,0)$ and $(0,1)$ to justify your matrix. Apply it to $(3,-2)$.

**Problem 3:** Suppose $\det(A) = 0$ for a $2 \times 2$ matrix $A$. What is the area of the image of a triangle? Explain using the column vectors of $A$.

## Reflection

### Section: text

**Exit Ticket:** Apply $\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$ to $(3,-1)$. Find the image area of a figure with original area 4 square units. Explain why you use the absolute value of the determinant.

**Lesson Summary:** The rows of a matrix give the output coordinates. The columns show the images of the standard unit vectors. The absolute value of the determinant gives the area scale factor.
