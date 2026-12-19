# Lesson 4-7 — Parametrization of Implicitly Defined Functions

Unit: 4
Topic: 4.7
AP Exam: not-assessed-on-ap-exam

## Explore

### Section: text

We know that $x = \cos(t)$, $y = \sin(t)$ traces the unit circle $x^2 + y^2 = 1$. Can we find parametric equations for *other* implicit curves, like the ellipse $\frac{x^2}{9} + \frac{y^2}{4} = 1$ or the hyperbola $x^2 - y^2 = 1$? Parametrizing implicit curves converts static equations into dynamic paths.

## Vocabulary

### Section: text

- **Parametrization**: A set of parametric equations $(x(t), y(t))$ that traces out an implicitly defined curve.
- **Trigonometric parametrization**: Using sine and cosine (or other trig functions) to parameterize a curve.
- **Branch**: A connected part of a curve. A hyperbola has two branches.

## Learn

### Section: text

**Ellipse**: $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ can be parameterized as:
$$x = a\cos(t), \quad y = b\sin(t), \quad 0 \leq t \leq 2\pi$$

This works because $\frac{a^2\cos^2(t)}{a^2} + \frac{b^2\sin^2(t)}{b^2} = \cos^2(t) + \sin^2(t) = 1$. ✓

**A function and its inverse.** For $y=f(x)$ take $x=t$, $y=f(t)$ with $t$ in the domain of $f$. If $f$ is one-to-one, exchange the coordinates to trace its inverse. For $y=x^2$, $x\ge0$, the inverse has $x=t^2$, $y=t$ for $t\ge0$.

**Hyperbola.** For $a,b>0$ use $x=a\sec(t)$ and $y=b\tan(t)$ on $-\pi/2<t<\pi/2$. This traces the right branch of $x^2/a^2-y^2/b^2=1$ because $\sec^2(t)-\tan^2(t)=1$. Change the sign of $x$ to get the left branch. Exclude both endpoints because cosine is zero there. For $y^2/b^2-x^2/a^2=1$, use $x=a\tan(t)$ and $y=\pm b\sec(t)$ on the same interval. Choose a sign for each branch.

**General strategy**:
1. Identify the conic type from the implicit equation.
2. Choose a trig identity that matches (e.g., $\cos^2 + \sin^2 = 1$ for ellipses, $\sec^2 - \tan^2 = 1$ for hyperbolas).
3. Scale and shift to match the equation's parameters.

## Worked Example

### Section: text

**Example 1:** Parameterize $\frac{x^2}{16} + \frac{y^2}{25} = 1$.

**Solution:** Here $a = 4$, $b = 5$:
$$x = 4\cos(t), \quad y = 5\sin(t), \quad 0 \leq t \leq 2\pi$$

**Example 2:** Parameterize $(x - 1)^2 + (y + 3)^2 = 9$.

**Solution:** This is a circle centered at $(1, -3)$ with radius 3:
$$x = 1 + 3\cos(t), \quad y = -3 + 3\sin(t), \quad 0 \leq t \leq 2\pi$$

## Guided Practice

### Section: text

**Problem 1:** Parameterize $\frac{x^2}{36} + \frac{y^2}{49} = 1$.

**Hint:** Identify $a$ and $b$, then use $x = a\cos(t)$, $y = b\sin(t)$.

**Problem 2:** Parameterize $x^2 + y^2 - 6x + 4y + 4 = 0$.

**Hint:** First complete the square to find the center and radius.

## Independent Practice

### Section: text

**Problem 1:** Parameterize $9x^2 + 4y^2 = 36$.

**Problem 2:** A circle has center $(-2,4)$ and passes through $(1,8)$. Write its parametric equations.

**Problem 3:** Explain why the ellipse $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ can use $x = a\sin(t)$, $y = b\cos(t)$ instead of cosine for $x$. For $a,b>0$ and $0\le t\le2\pi$, compare the starting points and directions.

**Problem 4:** Parameterize the parabola $y=(x-2)^2+1$ for $x\ge2$ and then its inverse. State the parameter domain. Check each equation.

**Problem 5:** Parameterize both branches of $x^2/9-y^2/4=1$. State your interval and verify the equation by substitution.

## Reflection

### Section: text

**Exit Ticket:** Parameterize $\frac{(x-1)^2}{9}+\frac{(y+2)^2}{16}=1$. State an interval that traces the curve once. Verify the equation by substitution.

**Lesson Summary:** Implicit curves can be parameterized by matching trig identities to the equation's structure. Ellipses use $\cos$ and $\sin$; circles are special cases. Completing the square handles centered forms.
