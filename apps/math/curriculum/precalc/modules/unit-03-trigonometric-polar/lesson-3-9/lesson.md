# Lesson 3-9 — Inverse Trigonometric Functions

Unit: 3
Topic: 3.9
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

Find both angles in $[0,2\pi)$ with sine $1/2$. Plot each angle against its sine. Switch the coordinates. Why do the new points fail the vertical line test? Which angle lies in $[-\pi/2,\pi/2]$?

## Vocabulary

### Section: text

- A **one-to-one function** has a different output for each distinct input.
- A **domain restriction** limits the inputs of a function. We choose one part of each periodic graph that passes the horizontal line test.
- An **inverse function** exchanges inputs and outputs. Its domain is the range of the restricted function. Its range is the restricted domain.
- **Arcsine**, **arccosine**, and **arctangent** have two common forms of notation. We write $\arcsin x=\sin^{-1}(x)$, $\arccos x=\cos^{-1}(x)$, and $\arctan x=\tan^{-1}(x)$. Here the exponent $-1$ indicates an inverse function. The reciprocal of $\sin x$ is $1/\sin x$ where $\sin x\ne 0$.

## Learn

### Section: text

Use radians. First restrict the original angle inputs.

- Use $\sin$ on $[-\pi/2,\pi/2]$. Sine increases from $-1$ to $1$.
- Use $\cos$ on $[0,\pi]$. Cosine decreases from $1$ to $-1$.
- Use $\tan$ on $(-\pi/2,\pi/2)$. Tangent increases through all real values. It is undefined at both ends.

Each branch takes each value in its range once. For $y=f(x)$ on that branch, exchange $x$ and $y$. Write $x=f(y)$ and solve for the unique angle $y$. For example, $x=\sin y$ gives $y=\arcsin x$. The equation $\sin y=1/2$ has many solutions. Only $\pi/6$ lies on the chosen branch.

Use equal scales on both axes. Reflect the branch across $y=x$ to map $(a,b)$ to $(b,a)$. Reflect the endpoints or asymptotes too. The inverse graph has the original output on the horizontal axis and the angle on the vertical axis.

**Start outside the chosen branch.** An inverse always gives an angle on its chosen branch. This angle can differ from the angle at the start. For example, $\arcsin(\sin(5\pi/6))=\arcsin(1/2)=\pi/6$. The answer is not $5\pi/6$, because $5\pi/6$ is greater than $\pi/2$.

**Find the inverse of a shifted function.** Let $f(x)=2\sin(x-\pi)+3$. Restrict the argument $x-\pi$ to $[-\pi/2,\pi/2]$. Then $x$ lies in $[\pi/2,3\pi/2]$.

- Exchange $x$ and $y$ to get $x=2\sin(y-\pi)+3$.
- Subtract 3 and divide by 2 to get $\sin(y-\pi)=(x-3)/2$.
- Use arcsine and add $\pi$. The inverse rule is $y=\pi+\arcsin((x-3)/2)$.

The outputs of $f$ go from 1 to 5, so the domain of the inverse is $[1,5]$. Its range is $[\pi/2,3\pi/2]$.

## Worked Example

### Section: text

**Example 1:** Construct the inverse sine graph.

Restrict $y=\sin x$ to $[-\pi/2,\pi/2]$. Then $x=\sin y$ gives $y=\arcsin x$. Its domain is $[-1,1]$. Its range is $[-\pi/2,\pi/2]$.

Reflect $(-\pi/2,-1)$, $(0,0)$, and $(\pi/2,1)$ across $y=x$. Plot $(-1,-\pi/2)$, $(0,0)$, and $(1,\pi/2)$. Since $\sin(\pi/4)=\sqrt{2}/2$, add $(\sqrt{2}/2,\pi/4)$. Draw a smooth increasing curve. It gets steeper near both closed endpoints.

![The restricted sine curve reflects across y = x. Its inverse increases from (−1, −π/2) to (1, π/2).](/inverse-sin.svg)

**Example 2:** Construct the inverse cosine graph.

Restrict $y=\cos x$ to $[0,\pi]$. Then $x=\cos y$ gives $y=\arccos x$. Its domain is $[-1,1]$. Its range is $[0,\pi]$.

Reflect $(0,1)$, $(\pi/2,0)$, and $(\pi,-1)$ across $y=x$. From left to right, plot $(-1,\pi)$, $(0,\pi/2)$, and $(1,0)$. Add $(-\sqrt{2}/2,3\pi/4)$ because $\cos(3\pi/4)=-\sqrt{2}/2$. Draw a smooth decreasing curve with closed endpoints.

![The restricted cosine and its inverse both decrease. The inverse starts at (−1, π) and ends at (1, 0).](/inverse-cos.svg)

For a composition, let $\theta=\arccos(3/5)$. The angle lies in the first quadrant. A right triangle with adjacent leg 3 and hypotenuse 5 has opposite leg 4. Thus $\sin(\arccos(3/5))=4/5$.

**Example 3:** Construct the inverse tangent graph.

Restrict $y=\tan x$ to $(-\pi/2,\pi/2)$. Then $x=\tan y$ gives $y=\arctan x$. Its domain is all real numbers. Its range is $(-\pi/2,\pi/2)$.

Reflect $(-\pi/4,-1)$, $(0,0)$, and $(\pi/4,1)$ across $y=x$. Plot $(-1,-\pi/4)$, $(0,0)$, and $(1,\pi/4)$. The vertical asymptotes $x=\pm\pi/2$ become horizontal asymptotes $y=\pm\pi/2$. Draw a smooth increasing curve. It approaches $-\pi/2$ to the left and $\pi/2$ to the right. It reaches neither limit.

![The tangent branch has two vertical asymptotes. Its inverse passes through the origin and approaches two horizontal asymptotes.](/inverse-tan.svg)

## Guided Practice

### Section: text

**Problem 1:** Sketch the restricted $\sin$ graph and its inverse. Write the inverse rule, domain, and range. Use $\pi/6$ to find an interior point on the inverse. Mark both endpoints.

**Hint:** Start with $(\pi/6,\sin(\pi/6))$. Exchange the coordinates. Which original inputs give the greatest and least sine values?

**Problem 2:** Repeat for $\cos$ using $\pi/3$. Write the rule, domain, and range. Explain which endpoint of the inverse graph is higher.

**Hint:** Compare the outputs at $0$ and $\pi$ before you reflect the points.

**Problem 3:** Repeat for $\tan$ using $\pi/3$. Write the rule, domain, and range. Label the asymptotes of both graphs. Explain why the inverse has no endpoints.

**Hint:** Trace a vertical line as you reflect it across $y=x$. What happens to a fixed input coordinate?

## Independent Practice

### Section: text

**Problem 1:** On paper, make a separate graph for each pair of functions below. Work in radians without a calculator.

- Use $\sin x$ and its inverse. Include the original input $-\pi/3$.
- Use $\cos x$ and its inverse. Include the original input $5\pi/6$.
- Use $\tan x$ and its inverse. Include the original input $-\pi/6$.

Choose the standard one-to-one restriction for each original function. Derive each inverse rule. State its domain and range. Draw the restricted graph and its inverse on the same axes. Label at least three corresponding pairs of points, including the specified input. Mark all endpoints or asymptotes. Explain the direction of each inverse curve.

Show the three drawings to your teacher. Enter the rules, intervals, point pairs, and explanations in your response.

**Problem 2:** Point $P=(x,y)$ lies anywhere on the unit circle. Give the coordinates of the point on the unit circle at angle $\cos^{-1}(-x)$. Justify both coordinates. Check your rule for $P=(3/5,-4/5)$.

**Problem 3:** Find $\cos(\arcsin(2/3))$ exactly. Explain how the inverse range determines the sign.

## Reflection

### Section: text

**Exit ticket.** A student draws a closed endpoint at $(1,\pi/2)$ on the inverse tangent graph. Which of the three inverse graphs contains this point? Explain what happens to inverse tangent as its input increases without bound. Why is $\arcsin(2)$ undefined over the real numbers?

**Reflection.** Which part of your restricted graph helped you check the inverse range?
