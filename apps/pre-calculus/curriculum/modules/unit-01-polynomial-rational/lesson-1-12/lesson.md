# Lesson 1-12 — Transformations of Functions

Unit: 1
Topic: 1.12
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

Let $f(3) = 5$ and $f(5) = -2$. Find $g(3)$ for $g(x) = 2f(x) - 1$. Then find $h(3)$ for $h(x) = f(x + 2)$. Explain which input to $f$ you use in each case.

## Vocabulary

### Section: text

- **Vertical translation** — $g(x) = f(x) + k$ shifts the graph up $k$ units (down if $k < 0$).
- **Horizontal translation** — $g(x) = f(x + h)$ shifts the graph left $h$ units (right if $h < 0$).
- **Vertical dilation** — For $a \ne 0$, $g(x) = a · f(x)$ scales vertical distances by $|a|$.
- **Horizontal dilation** — For $b \ne 0$, $g(x) = f(bx)$ scales horizontal distances by $|1/b|$.
- **Reflection** — If $a < 0$, reflect over the x-axis. If $b < 0$, reflect over the y-axis.

## Learn

### Section: text

**EK 1.12.A.1:** $g(x) = f(x) + k$ produces a vertical translation of $k$ units. $g(x) = f(x + h)$ produces a horizontal translation of $-h$ units.

**EK 1.12.A.2:** $g(x) = a · f(x)$ produces a vertical dilation by $|a|$. If $a < 0$, reflect over the x-axis. $g(x) = f(bx)$ produces a horizontal dilation by $|1/b|$. If $b < 0$, reflect over the y-axis.

**EK 1.12.A.3:** A horizontal translation shifts the domain. A vertical translation shifts the range. A horizontal dilation scales the domain. A vertical dilation scales the range.

### Transformation Order

Use $g(x) = a · f(bx + c) + d$ with $b \ne 0$.

1. Subtract $c$ from each original input. Then divide by $b$.
2. Multiply each original output by $a$. Then add $d$.

### Mapping Points

A point $(p, q)$ on $f$ maps to $(p/b - c/b, aq + d)$ on $g$.

## Worked Example

### Section: text

**Example 1:** Let $g(x) = 2f(x - 1) + 3$. The domain of $f$ is $[-4, 6]$ and its range is $[-2, 5]$. Also, $f(-1) = 1$ and $f(4) = 2$.

- The domain of $g$ is $[-3, 7]$ because $-4 \le x - 1 \le 6$.
- The range of $g$ is $[-1, 13]$ because $2(-2) + 3 = -1$ and $2(5) + 3 = 13$.
- **Point mapping:** $(4, 2)$ on $f$ → $(4 + 1, 2 · 2 + 3) = (5, 7)$ on $g$.
- At $x = 0$, $g(0) = 2f(-1) + 3 = 2(1) + 3 = 5$.

**Example 2:** $f(x) = -2(x + 3)²(x - 1)$. Let $g(x) = f(-x)$.

$g(x) = -2(-x + 3)²(-x - 1)$.

Zeros: $-x + 3 = 0$ gives $x = 3$; $-x - 1 = 0$ gives $x = -1$.

**Example 3:** $p$ is cubic with table: $p(-2) = 1, p(0) = -1, p(2) = 0, p(4) = 3, p(6) = 7$. Let $m(x) = -3p(x + 4)$.

- Zero of $m$: $p(x + 4) = 0$ when $x + 4 = 2$, so $x = -2$.
- Average rate of change of $m$ over $[0, 2]$: $m(0) = -3p(4) = -9$, $m(2) = -3p(6) = -21$. AROC = $(-21 - (-9)) / (2 - 0) = -6$.

## Guided Practice

### Section: text

**Problem 1:** The function $f$ has domain $[-6, 9]$ and range $[-8, 10]$. Find the domain and range of $q(x) = 4 - 2f(5 - x)$.
*Hint:* Solve $-6 \le 5 - x \le 9$. Apply $4 - 2y$ to both endpoints of the range. Put the results in increasing order.

**Problem 2:** Let $g(x) = 2f(x/2) - 3$. Given the table $f(-5) = 7, f(0) = 2, f(5) = -1$, find $g(-10)$ and $g(0)$.
*Hint:* $g(-10) = 2f(-10/2) - 3 = 2f(-5) - 3$.

**Problem 3:** Describe the transformation from $f$ to $g$ if $g(x) = -f(2x + 4) + 1$.
*Hint:* Solve $2x + 4 = p$ to get $x = p/2 - 2$. Halve the horizontal coordinates before you shift left 2 units. What happens to the vertical coordinates?

## Independent Practice

### Section: text

**Problem 1:** If $f$ has domain $[-3, 5]$ and range $[0, 8]$, find the domain and range of $g(x) = -2f(x - 1) + 3$.

**Problem 2:** The graph of $f$ has a line segment from $(-4,0)$ to $(-2,0)$, the upper semicircle $y=\sqrt{4-x^2}$ for $-2\le x\le2$, and a line segment from $(2,0)$ to $(3,2)$. Sketch $g(x) = \frac{1}{2}f(x + 2) + 5$ by mapping key points.

**Problem 3:** Which equation transforms $f$ to $g$ if $g$ is $f$ shifted right 2 and down 1? Options: $g(x) = f(x - 2) - 1$, $f(x + 2) - 1$, $f(x - 2) + 1$, $f(x + 2) + 1$.

## Reflection

### Section: text

**Exit Ticket:** The function $f$ has domain $[-4, 8]$ and range $[-1, 5]$. Find the domain and range of $g(x) = 3f(2x + 4) - 2$.

**Lesson Summary:** Transformations shift, stretch, compress, and reflect function graphs. Horizontal transformations act on the input (inside the function); vertical transformations act on the output (outside). Always track how domain and range change, and map key points to verify your transformed graph.
