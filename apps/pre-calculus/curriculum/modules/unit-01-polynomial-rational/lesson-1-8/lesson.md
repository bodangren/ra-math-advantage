# Lesson 1-8 — Rational Functions and Zeros

Unit: 1
Topic: 1.8
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

Consider the rational function $f(x) = (x - 2) / ((x + 6)(x - 3))$. Before doing any algebra, predict: where is this function equal to 0? Where is it undefined? Compare your answers with a partner. Recall from Topic 1.5 how sign charts helped you solve polynomial inequalities. What changes when the expression is a fraction instead of a polynomial?

## Vocabulary

### Section: text

- **Rational function** — A function of the form $f(x) = g(x) / h(x)$ where both $g(x)$ and $h(x)$ are polynomials.
- **Zeros (of a rational function)** — The x-values where $g(x) = 0$, with $h(x) \ne 0$, making $f(x) = 0$.
- **Undefined values** — The x-values where $h(x) = 0$, making division by zero; these are excluded from the domain.
- **Sign chart** — A number line diagram that tracks the sign of an expression across intervals determined by critical values.
- **Domain restriction** — Values excluded from the domain because the denominator equals zero.

## Learn

### Section: text

**Objective 1.8.A.** Find all real zeros of a rational function.

**Essential knowledge 1.8.A.1.** Start with $f(x) = g(x) / h(x)$. Find the zeros of the original denominator $h(x)$. Exclude these inputs from the domain. Solve $g(x) = 0$. Keep only solutions that belong to the original domain.

**Essential knowledge 1.8.A.2.** For a rational inequality, mark the real zeros of both polynomials on a sign chart. These values separate the intervals to test. Never include a zero of the original denominator. A canceled factor can leave a hole in the graph.

### Passwater's 7-Step Method for Rational Inequalities

1. Get 0 on one side of the inequality.
2. Write as a single fraction $g(x) / h(x)$.
3. Set $g(x) = 0$ and $h(x) = 0$ to find critical values (factor!).
4. Create a sign chart with all critical values.
5. Mark $h(x) = 0$ values — these are **never** included.
6. Test a value in each interval to determine the sign.
7. Interpret the sign chart and write the solution in interval notation.

## Worked Example

### Section: text

**Example 1:** Solve $(x - 2) / ((x + 6)(x - 3)) ≥ 0$.

**Step 1:** Numerator zero: $x - 2 = 0$, so $x = 2$. Denominator zeros: $x + 6 = 0$ gives $x = -6$; $x - 3 = 0$ gives $x = 3$.

**Step 2:** Build the sign chart with critical values $-6, 2, 3$. Test the intervals:

- $(-∞, -6)$: test $x = -7$ → $(-)(-)(-)$ = negative
- $(-6, 2)$: test $x = 0$ → $(-)(+)(-)$ = positive
- $(2, 3)$: test $x = 2.5$ → $(+)(+)(-)$ = negative
- $(3, ∞)$: test $x = 4$ → $(+)(+)(+)$ = positive

**Step 3:** Include $x = 2$ (numerator zero, satisfies $≥ 0$). Exclude $x = -6$ and $x = 3$ (undefined). Solution: $(-6, 2] \cup (3, \infty)$.

**Example 2:** Solve $(x² - 4) / (x² - 10x + 25) < 0$.

Factor: $(x - 2)(x + 2) / (x - 5)² < 0$. Numerator zeros: $x = -2, 2$. Denominator zero: $x = 5$ (excluded).

Sign chart values: $-2, 2, 5$. Testing intervals shows the expression is negative on $(-2, 2)$. Solution: $(-2, 2)$.

**Example 3.** Find every real zero of $r(x) = (x² - 25) / (x² + x - 30)$.

1. Factor the denominator as $(x - 5)(x + 6)$. Exclude $-6$ and $5$ from the domain.
2. Factor the numerator as $(x - 5)(x + 5)$. The candidates are $5$ and $-5$.
3. Cancel the common factor $x - 5$. The reduced rule is $(x + 5) / (x + 6)$ on the original domain. The input $5$ is still excluded.
4. Substitute $-5$ in the original expression. The numerator is $0$ and the denominator is $-10$. The only zero is $x = -5$.

## Guided Practice

### Section: text

**Problem 1:** Solve $((x - 1)(x + 2)²) / (x - 2) ≥ 0$.
*Hint:* Identify numerator zeros at $x = 1$ and $x = -2$ (even multiplicity). The denominator zero at $x = 2$ is never included. At $x = -2$, the even multiplicity means the expression equals 0 (included in $≥ 0$).

**Problem 2:** Solve $1 / (x - 1)² ≤ 0$.
*Hint:* Is $(x - 1)²$ ever negative? What does that tell you about the solution?

**Problem 3:** Find the zeros of $y = (3x² + x - 2) / ((x - 1)(x + 5))$.
*Hint:* Factor the numerator: $3x² + x - 2 = (3x - 2)(x + 1)$. Set each factor to zero and check that these values don't make the denominator zero.

## Independent Practice

### Section: text

**Problem 1:** Solve $(2x) / (x + 1) < 0$. Identify all zeros and undefined values, build a sign chart, and write the solution in interval notation.

**Problem 2:** Find the zeros of $f(x) = (x² - 9) / (x² - 2x - 15)$. *Hint:* Factor both numerator and denominator. Watch for factors that cancel.

**Problem 3:** Solve $(x + 4) / (x - 2) ≤ 0$. Show your sign chart and explain why each endpoint is included or excluded.

## Reflection

### Section: text

**Exit Ticket:** Solve $\frac{x-5}{x+2}\geq 0$. Show the sign of the expression on each interval. Mark both critical values and explain whether each belongs to the solution.

**Lesson summary.** A rational function has a zero when its numerator is zero and the input is in the original domain. Keep all restrictions after cancellation. For an inequality, test one value in each interval. Include a zero of the function only when equality is allowed.
