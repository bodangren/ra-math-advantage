# Lesson 4-9 — Vector-Valued Functions

Unit: 4
Topic: 4.9
AP Exam: not-assessed-on-ap-exam

## Explore

### Section: text

A drone's position at time $t$ is given by $\mathbf{r}(t) = \langle 4t, -16t^2 + 32t\rangle$. Instead of separate equations for $x$ and $y$, we write a single function that outputs a **vector**. This is a vector-valued function — it packages a parametric path into one compact object.

## Vocabulary

### Section: text

- **Vector-valued function**: A function $\mathbf{r}(t)$ whose output is a vector, typically $\mathbf{r}(t) = \langle x(t), y(t)\rangle$.
- **Component functions**: The individual functions $x(t)$ and $y(t)$ inside $\mathbf{r}(t)$.
- **Position vector**: A vector-valued function $\mathbf{r}(t)$ that represents the position of an object at time $t$.

## Learn

### Section: text

A **vector-valued function** $\mathbf{r}(t) = \langle f(t), g(t)\rangle$ maps a scalar $t$ to a vector. This is equivalent to a parametric function $(x(t), y(t))$ but uses vector notation.

**Evaluating**: Substitute $t$ into both component functions:
$$\mathbf{r}(2) = \langle f(2), g(2)\rangle$$

**Velocity and displacement**: The vector $\mathbf{r}(t_2) - \mathbf{r}(t_1)$ gives the **displacement** from time $t_1$ to $t_2$.

**Average rate of change**: $\frac{\mathbf{r}(t_2) - \mathbf{r}(t_1)}{t_2 - t_1}$ is a vector whose components are $\frac{\Delta x}{\Delta t}$ and $\frac{\Delta y}{\Delta t}$ — the average velocity vector.

**Graphing**. Plot the tip of each position vector in order of increasing $t$. Use the component functions and the time interval to determine the path. A few points alone do not determine a curve.

**Model motion at constant velocity**. Let $(x_0,y_0)$ be the initial position. Let $u$ and $v$ be the horizontal and vertical rates. After $t$ seconds, use $x(t)=x_0+ut$ and $y(t)=y_0+vt$. Use a negative rate for motion left or down.

## Worked Example

### Section: text

**Example:** Let $\mathbf{r}(t) = \langle t^2, 2t - 1\rangle$.

**(a)** Evaluate $\mathbf{r}(0)$, $\mathbf{r}(1)$, $\mathbf{r}(3)$:
- $\mathbf{r}(0) = \langle 0, -1\rangle$
- $\mathbf{r}(1) = \langle 1, 1\rangle$
- $\mathbf{r}(3) = \langle 9, 5\rangle$

**(b)** Find the displacement from $t = 1$ to $t = 3$:
$$\mathbf{r}(3) - \mathbf{r}(1) = \langle 9 - 1, 5 - 1\rangle = \langle 8, 4\rangle$$

**(c)** Find the average rate of change on $[1, 3]$:
$$\frac{\mathbf{r}(3) - \mathbf{r}(1)}{3 - 1} = \frac{\langle 8, 4\rangle}{2} = \langle 4, 2\rangle$$

Interpretation: On average, the object moves 4 units right and 2 units up per unit of $t$.

**Example 2.** A rover starts at $(2,-1)$ meters. It moves at constant velocity, 3 meters right and 1 meter up each second. Write a vector-valued function for the first 4 seconds.

Let $t$ count seconds from the start. The horizontal coordinate is $2+3t$. The vertical coordinate is $-1+t$. The position function is

$$\mathbf{r}(t) = \langle 2 + 3t, -1 + t\rangle,\quad 0 \leq t \leq 4.$$

It starts at $(2,-1)$ and ends at $(14, 3)$. The path is the segment between these points. The distance from the origin at the end is $\sqrt{14^2+3^2}=\sqrt{205}$ meters. The velocity components are 3 and 1 meters per second. Both are positive, so the rover moves right and up. Its speed is $\sqrt{3^2+1^2}=\sqrt{10}$ meters per second. In 4 seconds it travels $4\sqrt{10}$ meters.

## Guided Practice

### Section: text

**Problem 1:** Let $\mathbf{r}(t) = \langle 3t + 1, t^2\rangle$. Find $\mathbf{r}(2)$ and $\mathbf{r}(5)$.

**Hint:** Substitute each value of $t$ into both components.

**Problem 2:** For $\mathbf{r}(t) = \langle 3t + 1, t^2\rangle$, find the average rate of change on $[2, 5]$.

## Independent Practice

### Section: text

**Problem 1:** Let $\mathbf{r}(t) = \langle \cos(t), \sin(t)\rangle$. Evaluate $\mathbf{r}(0)$, $\mathbf{r}(\frac{\pi}{2})$, $\mathbf{r}(\pi)$. Which curve does the tip trace for $0 \leq t \leq 2\pi$? Use both component functions to justify your answer.

**Problem 2:** For $\mathbf{r}(t) = \langle t^3 - t, 2t + 1\rangle$, find the displacement from $t = -1$ to $t = 2$.

**Problem 3:** Explain how a vector-valued function relates to a parametric function. What is the advantage of vector notation?

**Problem 4.** A camera starts at $(-3, 5)$ meters at $t=0$. It moves at constant velocity, 2 meters right and 3 meters down each second. Write a vector-valued function for the first 3 seconds. State its domain. Check the starting point and find the endpoint. Find the distance from the origin after 3 seconds. State the direction of motion in each coordinate. Find the speed and the distance traveled.

## Reflection

### Section: text

**Exit Ticket:** Let $\mathbf{r}(t) = \langle 5 - t, t^2 - 4\rangle$. Find $\mathbf{r}(1)$ and the average rate of change on $[1, 3]$.

**Lesson Summary:** Vector-valued functions package parametric paths into vector outputs. The average rate of change produces a velocity vector. Displacement is the difference of position vectors.
