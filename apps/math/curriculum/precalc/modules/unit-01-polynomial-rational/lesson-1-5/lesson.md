# Lesson 1-5 — Polynomial Functions and Complex Zeros

Unit: 1
Topic: 1.5
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

Look at the graph of $y = -0.01(x+4)(x+1)^3(x-3)^2$. At $x = -4$, the graph crosses straight through the x-axis. At $x = -1$, it crosses but with an S-shape (inflection). At $x = 3$, it touches the x-axis and bounces back. Why does the same polynomial show three different behaviors at its zeros? The answer lies in the **multiplicity** of each factor.

## Vocabulary

### Section: text

- **Zero (root)**: A value $a$ where $p(a) = 0$. If $a$ is real, then $(x - a)$ is a linear factor of $p(x)$.
- **Factor**: An expression of the form $(x - a)$ corresponding to a zero.
- **Multiplicity.** The multiplicity of a zero $a$ is the largest exponent $k$ for which $(x-a)^k$ divides the polynomial.
- **Conjugate pairs**: Complex zeros of polynomials with real coefficients always come in pairs: if $a + bi$ is a root, then $a - bi$ is also a root.
- **Fundamental Theorem of Algebra**: A polynomial of degree $n$ has exactly $n$ complex zeros, counting multiplicities.
- **Sign chart**: A number-line diagram used to solve polynomial inequalities.
- **Even function**: Symmetric over the y-axis: $f(-x) = f(x)$.
- **Odd function**: Symmetric about the origin: $f(-x) = -f(x)$.

## Learn

### Section: text

The conjugate-zero rule requires real coefficients. If a polynomial has real coefficients and a nonreal zero $a+bi$, then $a-bi$ is also a zero.

**Multiplicity and graph behavior:**
- **Odd multiplicity** (1, 3, 5, ...): The graph **crosses** the x-axis at the zero.
  - Multiplicity 1: crosses cleanly.
  - Multiplicity 3 (or higher odd): crosses with an inflection (S-shape).
- **Even multiplicity** (2, 4, 6, ...): The graph is **tangent** to the x-axis — it touches and bounces back.

**Nonreal zeros.** These do not give real $x$-intercepts. For a polynomial with real coefficients, nonreal zeros occur in conjugate pairs with equal multiplicities.

**Fundamental Theorem of Algebra**: A polynomial of degree $n$ has exactly $n$ complex zeros when counting multiplicities.

**Sign chart method** (4 steps):
1. Solve $f(x) = 0$ to find all real zeros.
2. Place zeros on a number line, creating intervals.
3. Test a value in each interval to determine the sign of $f(x)$.
4. Write the solution in interval notation, checking whether endpoints are included.

## Worked Example

### Section: text

**Example 1:** Find all real zeros with multiplicity.

a) $f(x) = -2x^3(x+1)(x-4)^2$ → Degree: $3 + 1 + 2 = 6$. Zeros: $x = 0$ (mult. 3), $x = -1$ (mult. 1), $x = 4$ (mult. 2).

b) $g(x) = 3(x^2 - 4)(x - 2)^4 = 3(x-2)(x+2)(x-2)^4$ → Zeros: $x = 2$ (mult. 5), $x = -2$ (mult. 1).

**Example 2.** A polynomial $f$ with real coefficients has three distinct real zeros and the nonreal zero $x=i\sqrt{3}$. What is its least possible degree?

The conjugate $-i\sqrt{3}$ must also be a zero. The pair contributes two zeros. The three real zeros raise the minimum degree to 5. For example, $f(x)=x(x-1)(x+1)(x^2+3)$ has exactly these types of zeros.

**Example 3:** Solve $(x - 3)(x + 1)(x + 4) > 0$.

Roots: $x = -4$, $x = -1$, $x = 3$. Test intervals:
- $(-\infty, -4)$: test $x = -5$ → $(-)(-)(-) = -$. Not part of solution.
- $(-4,-1)$ gives $(-)(-)(+)=+$ at $x=-2$. Include this interval.
- $(-1, 3)$: test $x = 0$ → $(-)(+)(+) = -$. Not part of solution.
- $(3, \infty)$: test $x = 4$ → $(+)(+)(+) = +$. **Solution.**

Solution: $(-4, -1) \cup (3, \infty)$.

**Example 4:** Classify $p(x)=2x^4-3x^2+1$ and $h(x)=x^3+1$ as even, odd or neither.

**Solution:** Substitute $-x$ for every $x$. For the first polynomial, $p(-x)=2(-x)^4-3(-x)^2+1=2x^4-3x^2+1$. Since $p(-x)=p(x)$ for every real input, the function is even. For the second polynomial, $h(-x)=-x^3+1$. The cubic term changes sign. The constant stays positive. This result equals neither $h(x)$ nor $-h(x)$ as a polynomial, so the function is neither even nor odd.

## Guided Practice

### Section: text

**Problem 1:** $f(x) = x^3 - 4x$. Factor completely, find all zeros with multiplicity, and state whether the graph crosses or is tangent at each zero.

**Hint:** Factor: $x(x^2 - 4) = x(x-2)(x+2)$. All zeros have multiplicity 1 (odd), so the graph crosses at every zero.

**Problem 2:** Solve $(x+2)^2(x-5) \leq 0$.

**Hint:** Root at $x = -2$ (even — tangent) and $x = 5$ (odd — crosses). Use a sign chart. Since the inequality is $\leq$, include endpoints where $f(x) = 0$.

**Problem 3:** Classify $q(x)=2x^5-3x$. Show how $q(-x)$ compares with $q(x)$ and $-q(x)$.

**Hint:** Write each negative input in parentheses before applying the exponent.

## Independent Practice

### Section: text

**Problem 1:** $g(x) = -2x(x-5)^3(x+1)^2$. Find all zeros with multiplicity and describe the graph behavior at each.

**Problem 2:** A polynomial with real coefficients has zeros $x = 3$ (multiplicity 2), $x = 3i$, and $x = 4 - i$. What is the least possible degree? Justify your answer.

**Problem 3:** Solve $(x+3)(x-1)(x-2) < 0$.

**Problem 4:** Classify $a(x)=x^4-3x^2+2$, $b(x)=x^3-2x$ and $c(x)=x^2+x$ as even, odd or neither. Justify each answer for all real inputs. Show your work to your teacher.

## Reflection

### Section: text

**Exit Ticket:** For $p(x)=(x+6)^2(x-4)$, find every zero and its multiplicity. State where the graph crosses the axis and where it touches the axis without crossing.

**Lesson Summary.** Odd multiplicity gives a crossing. Even multiplicity gives a touch without a crossing. A degree-$n$ polynomial has $n$ complex zeros counted with multiplicity. For real coefficients, nonreal zeros come in conjugate pairs. Use a sign chart to solve polynomial inequalities.
