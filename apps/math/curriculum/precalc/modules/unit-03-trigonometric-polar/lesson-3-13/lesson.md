# Lesson 3-13 — Trigonometry and Polar Coordinates

Unit: 3
Topic: 3.13
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

A ship is 5 miles from a harbor at an angle of $\pi/3$ counterclockwise from due east. You could describe this approximately as the rectangular point $(2.5, 4.33)$ in miles, but that obscures the natural description: 5 miles, angle $\pi/3$. A polar coordinate system uses distance and angle directly. How do you convert between these two systems, and why can a single point have infinitely many polar representations?

## Vocabulary

### Section: text

- **Polar coordinates** $(r,\theta)$ use a signed radius and an angle. The distance from the origin is $|r|$.
- **Rectangular coordinates** $(x, y)$: The familiar Cartesian system. Connected to polar by $x = r\cos(\theta)$, $y = r\sin(\theta)$.
- **Polar-to-rectangular formulas**: $x = r\cos(\theta)$, $y = r\sin(\theta)$.
- **Rectangular-to-polar formulas**: $r^2 = x^2 + y^2$, $\tan(\theta) = y/x$ when $x\ne0$.
- **Polar form of a complex number**: $r(\cos(\theta) + i \sin(\theta))$ where $(r, \theta)$ are the polar coordinates of $(a, b)$ for $a + bi$.

## Learn

### Section: text

For $r>0$, plot the point $r$ units from the origin on the ray at angle $\theta$. For $r<0$, plot it $|r|$ units from the origin in direction $\theta+\pi$. When $r=0$, every angle represents the origin.

**Key insight**: The same point can be represented many different ways. The point $(5, \pi/2)$ can also be written as $(5, 5\pi/2)$, $(-5, 3\pi/2)$, or $(-5, -\pi/2)$.

**Conversion formulas:**

Polar to rectangular:
$$x = r\cos(\theta), \quad y = r\sin(\theta)$$

Rectangular to polar:
$$r^2 = x^2 + y^2, \quad \tan(\theta) = \frac{y}{x}\quad (x\ne0)$$

For $r>0$, use $\pi/2$ on the positive vertical axis and $3\pi/2$ on the negative vertical axis.

**Tip**: Always sketch the point first and check that your answer makes sense. When computing $\theta$ from $\tan(\theta) = y/x$, check the quadrant — $\arctan$ only gives angles in $(-\pi/2, \pi/2)$.

**Complex numbers**: The rectangular form $a + bi$ corresponds to the point $(a, b)$. Its polar form is $r(\cos(\theta) + i \sin(\theta))$. For example, $-2 - 2i$ has $r = \sqrt{8} = 2\sqrt{2}$ and $\theta = 5\pi/4$, giving $2\sqrt{2}(\cos(5\pi/4) + i \sin(5\pi/4))$.

## Worked Example

### Section: text

**Example 1:** Convert $(5, 4\pi/3)$ to rectangular coordinates.

**Solution:**
- $x = 5\cos(4\pi/3) = 5 \cdot (-1/2) = -5/2$
- $y = 5\sin(4\pi/3) = 5 \cdot (-\sqrt{3}/2) = -5\sqrt{3}/2$
- Rectangular: $(-5/2, -5\sqrt{3}/2)$

**Example 2:** Convert $(2, -2)$ to polar coordinates.

**Solution:**
- $r = \sqrt{4 + 4} = \sqrt{8} = 2\sqrt{2}$
- $\tan(\theta) = -2/2 = -1$. Point is in QIV, so $\theta = -\pi/4$ (or $7\pi/4$)
- Polar: $(2\sqrt{2}, -\pi/4)$

**Example 3:** Convert $(-1, \sqrt{3})$ to polar coordinates.

**Solution:**
- $r = \sqrt{1 + 3} = 2$
- $\tan(\theta) = \sqrt{3}/(-1) = -\sqrt{3}$. Point is in QII, so $\theta = 2\pi/3$
- Polar: $(2, 2\pi/3)$

**Example 4:** Write two different polar representations for $(5, \pi/2)$.

**Solution:**
- Original: $(5, \pi/2)$
- Add $2\pi$: $(5, 5\pi/2)$
- Negate $r$, add $\pi$: $(-5, 3\pi/2)$

## Guided Practice

### Section: text

**Problem 1:** Convert $(2, \pi)$ to rectangular coordinates.

**Hint:** Use $x = 2\cos(\pi)$ and $y = 2\sin(\pi)$.

**Problem 2:** Convert $(7, -\pi/2)$ to rectangular coordinates.

**Hint:** What is $\sin(-\pi/2)$?

**Problem 3:** Convert $(0, -5)$ to polar coordinates.

**Hint:** This point is on the negative $y$-axis. What angle does that correspond to?

## Independent Practice

### Section: text

**Problem 1:** Convert to rectangular:
- $(4, 2\pi/3)$
- $(-6, \pi/6)$

**Problem 2:** Convert to polar (give $r > 0$ and $0 \leq \theta < 2\pi$):
- $(3, -3\sqrt{3})$
- $(-4, 4)$

**Problem 3:** Write the complex number $3 + 2i$ in polar form $r(\cos(\theta) + i \sin(\theta))$.

**Hint:** Find $r = \sqrt{a^2 + b^2}$ and $\theta$ from the point $(3, 2)$.

**Problem 4:** Convert $7(\cos(7\pi/6) + i \sin(7\pi/6))$ to rectangular form $a + bi$.

**Problem 5:** Plot the polar point $(4,\pi/6)$ on paper. Show the drawing to your teacher. Write two other polar forms of this point. Use $r<0$ in one form. Then write the point $(-6,\pi/4)$ with a positive radius and an angle in $[0,2\pi)$.

## Reflection

### Section: text

**Exit Ticket:** Convert $(5, \pi/3)$ to rectangular coordinates. Convert $(-3, 3)$ to polar coordinates.

**Lesson Summary:** Use $x=r\cos\theta$ and $y=r\sin\theta$ to convert to rectangular coordinates. The distance is $|r|$. Use the signs of both coordinates to choose the angle. The same conversions apply to complex numbers.
