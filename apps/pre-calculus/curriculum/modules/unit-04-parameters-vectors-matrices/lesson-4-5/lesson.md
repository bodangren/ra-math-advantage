# Lesson 4-5 — Implicitly Defined Functions

Unit: 4
Topic: 4.5
AP Exam: not-assessed-on-ap-exam

## Explore

### Section: text

The equation $x^2+y^2=1$ describes a circle. Solve for $y$ to get $y=\pm\sqrt{1-x^2}$. Sketch both branches for $-1\le x\le1$. Where do they meet? How many outputs are there at $x=0$?

## Vocabulary

### Section: text

- **Implicitly defined function**: A relationship $F(x, y) = 0$ that defines $y$ in terms of $x$ without explicitly isolating $y$.
- **Explicit function**: A function written as $y = f(x)$, where $y$ is isolated on one side.
- **Secant slope**. Divide the change in $y$ by the nonzero change in $x$. Secant slopes near a point can help you estimate a tangent slope.

## Learn

### Section: text

An **implicit equation** relates two variables. Its graph contains the pairs that satisfy the equation. Consider these equations.
- $x^2 + y^2 = 25$ (a circle)
- $x^2 - y^2 = 1$ (a hyperbola)
- $e^x + y = xy$ (a non-standard curve)

**Key distinction**: An implicit equation may define zero, one, or *multiple* functions. The circle $x^2 + y^2 = 25$ defines $y = \sqrt{25 - x^2}$ (upper semicircle) and $y = -\sqrt{25 - x^2}$ (lower semicircle).

**Finding slope at a point**: To estimate the slope of an implicitly defined curve at a point $(a, b)$, use nearby points. If $(x_1, y_1)$ and $(x_2, y_2)$ are two close points on the curve, then $\frac{y_2 - y_1}{x_2 - x_1}$ approximates the slope.

**Domain and range**: Not all $x$-values produce real $y$-values. For $x^2 + y^2 = 25$, $x$ is restricted to $[-5, 5]$.

## Worked Example

### Section: text

**Example 1:** The curve $x^2 + y^2 = 9$ passes through $(0, 3)$. Estimate the slope at this point using nearby points.

**Solution:** Choose $x = 1$: $y = \pm\sqrt{8} \approx \pm2.83$. Using the upper branch point $(1, 2.83)$:
$$\frac{\Delta y}{\Delta x} \approx \frac{2.83 - 3}{1 - 0} = -0.17$$

Using $x = -1$: $y \approx 2.83$.
$$\frac{\Delta y}{\Delta x} \approx \frac{2.83 - 3}{-1 - 0} = 0.17$$

Averaging: the slope near $(0, 3)$ is approximately 0 — the tangent is horizontal. (This is correct: the top of the circle has a horizontal tangent.)

**Example 2:** Solve $x^2 + 4y^2 = 16$ explicitly for $y$.

**Solution:** $4y^2 = 16 - x^2 \implies y^2 = \frac{16 - x^2}{4} \implies y = \pm\sqrt{\frac{16 - x^2}{4}}$.

Two explicit functions result — an upper and lower half of an ellipse. Both have domain $[-4,4]$. Plot $(-4,0)$, $(0,2)$, $(4,0)$ and $(0,-2)$. Join the points with smooth arcs. The top branch falls as $x$ increases from 0 to 4. The bottom branch rises.

**Direction and slope.** A positive secant slope means both coordinates change in the same direction between the two points. A negative slope means they change in opposite directions. A horizontal segment has $\Delta y/\Delta x=0$. A vertical segment has $\Delta x/\Delta y=0$. At a vertical tangent there is no finite slope in $y$ with respect to $x$.

## Guided Practice

### Section: text

**Problem 1:** The curve $x^2 + y^2 = 4$ passes through $(2, 0)$. Use $x=1.5$ to find the secant slope from $(2,0)$ to each branch. Repeat with $x=1.99$. Describe the tangent at $(2,0)$.

**Hint:** Use both signs of the square root. For each sign compute $\frac{\Delta y}{\Delta x}$.

**Problem 2:** Solve $x^2 + y^2 = 49$ explicitly for $y$. Sketch both branches. Give their domains and intercepts.

## Independent Practice

### Section: text

**Problem 1:** The curve $xy = 6$ passes through $(2, 3)$. Find a nearby point at $x = 2.1$ and estimate the slope at $(2, 3)$.

**Problem 2:** The curve $x^2 - y^2 = 4$ passes through $(\sqrt{5}, 1)$. Sketch both branches by solving for $y$. State the domain. Estimate the slope at this point with the positive value of $y$ at $x=2.5$. Explain the sign.

**Problem 3:** Explain why the curve $x^2 + y^2 = -1$ has no real points. What does this tell you about when implicit equations define curves?

## Reflection

### Section: text

**Exit Ticket:** The curve $x^2 + y^2 = 1$ passes through $(\frac{\sqrt{2}}{2}, \frac{\sqrt{2}}{2})$. Use the upper branch at $x=0.6$ to estimate the slope at this point. Explain what the sign means.

**Lesson Summary:** Implicitly defined functions relate $x$ and $y$ without isolating either variable. They may define multiple branches (functions). Slopes can be estimated by choosing nearby points on the curve and computing $\frac{\Delta y}{\Delta x}$.
