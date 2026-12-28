# Lesson 3-14 — Polar Function Graphs

Unit: 3
Topic: 3.14
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

In rectangular coordinates, $y = 3\sin(3x)$ produces a wave. But in polar coordinates, $r = 3\sin(3\theta)$ traces a **rose curve** with three petals. The same trig function produces a completely different shape when the output is a radius instead of a height. How do polar functions behave, and how can you identify which graph matches an equation without sketching it by hand?

One graph below is $r=3\sin(3\theta)$. The other graph is $r=3\cos(3\theta)$. Find $r$ at $\theta=0$ for each equation. Which graph matches each equation?

![Graph A has petals that point up to the right, up to the left and straight down. Graph B has petals that point right, up to the left and down to the left. Each petal has length 3.](/polar-rose-match.svg)

## Vocabulary

### Section: text

- **Polar function** $r = f(\theta)$: The input is $\theta$ (angle), the output is $r$ (signed radius). The graph is traced in the polar coordinate system.
- **Rose curve**: A polar graph of $r = a \sin(n\theta)$ or $r = a \cos(n\theta)$. For $a\ne0$ and a positive integer $n$, it has $n$ petals if $n$ is odd, $2n$ petals if $n$ is even.
- **Limaçon**: A polar graph of $r = a + b\sin(\theta)$ or $r = a + b\cos(\theta)$. May have an inner loop, a dimple, or be convex depending on $|a|$ vs $|b|$.
- **Domain restriction.** A smaller interval for $\theta$ can omit parts of the graph. A curve can also trace the same points more than once.

## Learn

### Section: text

For polar functions, $\theta$ is the independent variable and $r$ is the dependent variable. The graph of $r = f(\theta)$ is drawn by plotting points $(r, \theta)$ in the polar system.

**Graph check.** Evaluate $r$ at several angles. Plot each point with its signed radius. Track the order of the points as $\theta$ increases.

**Common polar curve types.** For roses take $a\ne0$ and a positive integer $n$. For the limaçons below take $a\ne0$ and $b\ne0$.
- **Rose curves** $r = a \sin(n\theta)$ or $r = a \cos(n\theta)$: $n$ petals if $n$ is odd, $2n$ petals if $n$ is even
- **Limaçons** $r = a + b\sin(\theta)$: inner loop if $|b| > |a|$, a cardioid if $|b| = |a|$, a dimple if $|b| < |a| < 2|b|$, convex if $|a| ≥ 2|b|$
- **Circles** $r = a$: constant radius
- **Spirals** $r = \theta$: radius grows with angle

![Eight polar curves with their equations. They are a rose with 3 petals, a rose with 4 petals, a limaçon with an inner loop, a cardioid, a limaçon with a dimple, a convex limaçon, a circle and a spiral.](/polar-curves.svg)

**Find the inner loop.** Use an angle that makes $r$ negative. For $r=2+4\sin(\theta)$, $r=-2$ at $\theta=3\pi/2$. This point is $(0,2)$ in rectangular coordinates. The loop is above the pole.

**Negative $r$**: When $r < 0$, the point plots in the **opposite direction** — on the ray through the origin in the direction of $\theta + \pi$.

**Domain restriction**: If the domain is restricted to a sub-interval, some parts of the curve may be absent. Matching requires evaluating at endpoints and key interior points. The figure shows the path in Example 4. The arrows show the direction as $\theta$ increases.

![The path starts at (−3, 3√3), where θ is 2π/3. It follows the left side of the upper-left petal to the pole, where θ is 5π/6. Then it follows the lower side of the right petal to (6, 0), where θ is π.](/polar-rose-trace.svg)

**Symmetry**: Polar functions commonly display symmetry about the polar axis, the line $\theta = \pi/2$, or the origin.

## Worked Example

### Section: text

**Example 1:** $f(\theta) = 3\sin(3\theta)$ for $0 \leq \theta \leq 2\pi$. How many petals?

**Solution:**
- $n = 3$ is odd, so the rose has **3 petals**.
- Maximum $r = 3$ when $\sin(3\theta) = 1$, i.e., $3\theta = \pi/2 \rightarrow \theta = \pi/6$.

**Example 2:** A rose has eight petals. Give two possible equations. How can the position of a petal tip help you choose between them?

**Solution:**
- 8 petals means $2n = 8$, so $n = 4$ (even).
- Equation: $r = a\sin(4\theta)$ or $r = a\cos(4\theta)$ for some amplitude $a$.
- Take $a>0$. The cosine rose has a tip at $(a,0)$ in rectangular coordinates. The sine rose has no tip on the horizontal axis.

**Example 3:** Give two equations for limaçons with inner loops. Give one equation for a limaçon without an inner loop.

**Solution:**
- Inner loop means $|b| > |a|$ in $r = a + b\sin(\theta)$.
- Options like $2 + 4\sin(\theta)$ or $2 - 4\sin(\theta)$ qualify; $4 + 2\sin(\theta)$ does not (no loop).
- Check whether the loop is on the positive or negative axis by evaluating at $\theta = \pi/2$.

**Example 4:** $f(\theta) = 6\cos(3\theta)$ on $[2\pi/3, \pi]$. Which piece of the full rose remains?

**Solution:**
- Full rose: 3 petals. Evaluate at endpoints $\theta = 2\pi/3$ and $\theta = \pi$.
- $f(2\pi/3) = 6\cos(2\pi) = 6$, $f(\pi) = 6\cos(3\pi) = -6$.
- At $\theta=5\pi/6$, $r=0$. From $2\pi/3$ to $5\pi/6$, the curve travels from $(-3,3\sqrt3)$ to the origin along one half of the upper-left petal.
- From $5\pi/6$ to $\pi$, the radius is negative. The plotted direction is $\theta+\pi$. This traces the lower half of the right petal from the origin to $(6,0)$.

**Example 5.** Sketch the polar circle $r=2\sin\theta$ for $0\le\theta\le\pi$.

Use angles $0,\pi/4,\pi/2,3\pi/4,\pi$. The radii are $0,\sqrt2,2,\sqrt2,0$. Convert with $x=r\cos\theta$ and $y=r\sin\theta$. Mark $(0,0),(1,1),(0,2),(-1,1),(0,0)$ in that order. Multiply the polar equation by $r$ to get $x^2+y^2=2y$. Complete the square to get $x^2+(y-1)^2=1$. Draw the circle of radius 1 about $(0,1)$. Use arrows to show one counterclockwise turn.

## Guided Practice

### Section: text

**Problem 1:** If $r = 3\cos(2\theta)$, what is $r$ when $\theta = 0$? When $\theta = \pi/4$? When $\theta = \pi/2$?

**Hint:** Evaluate $\cos(2\theta)$ at each angle using exact unit circle values.

**Problem 2:** How many petals does $r = 6\sin(4\theta)$ have?

**Hint:** Is $n = 4$ odd or even?

**Problem 3:** A cardioid has a cusp at the origin and its farthest point on the positive $x$-axis. Which equation fits, $2 + 2\cos(\theta)$ or $2 - 2\cos(\theta)$?

**Hint:** Evaluate both at $\theta = 0$ and $\theta = \pi$.

## Independent Practice

### Section: text

When a problem asks for a sketch, draw on paper. Show the drawing to your teacher. Write your table and explanation here.

**Problem 1:** Match each equation to its graph type:
- $r = -3\sin(3\theta)$
- $r = 1 + 2\sin(\theta)$
- $r = 6\cos(4\theta)$
- $r = \theta$ (for $0 \leq \theta \leq 3\pi/2$)

**Problem 2:** $f(\theta) = 6\cos(2\theta)$ on $[0, 2\pi]$. If the domain is restricted to $[\pi/2, \pi]$, which portion of the rose remains? Sketch that portion. Mark both endpoints, the pole and the direction of travel.

**Problem 3:** $f(\theta) = 6\sin(2\theta)$ on $[0, 2\pi]$. Domain restricted to $[3\pi/4, \pi]$. Describe which petal portion is drawn.

**Hint:** Evaluate $f$ at $3\pi/4$, $7\pi/8$, and $\pi$ to trace the curve.

**Problem 4.** Sketch the complete polar graph of $r=4\cos\theta$ on $-\pi/2\le\theta\le\pi/2$. Show a table at increments of $\pi/4$. Mark the direction and the points where the graph meets the horizontal axis. Explain why the interval gives the full graph.

## Reflection

### Section: text

**Exit Ticket:** Let $a>0$. The graph of $r = a\cos(3\theta)$ for $0 \leq \theta \leq 2\pi$ is a rose with how many petals? How does changing to $a\sin(3\theta)$ affect the graph?

**Lesson Summary:** Use the signs and zeros of the radius to trace polar curves. For a rose with positive integer $n$, count $n$ petals for odd $n$ and $2n$ petals for even $n$. Check endpoints and interior points when the domain is restricted.
