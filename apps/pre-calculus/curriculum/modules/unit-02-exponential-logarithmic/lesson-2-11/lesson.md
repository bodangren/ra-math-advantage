# Lesson 2-11 — Logarithmic Functions

Unit: 2
Topic: 2.11
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

The function $f(x) = \log(x)$ can only accept positive inputs. Try evaluating:
- $\log(100) = 2$ — works fine
- $\log(1) = 0$ — works fine
- $\log(0)$ — undefined! There is no power of 10 that gives 0.
- $\log(-5)$ — undefined! There is no power of 10 that gives a negative number.

This restriction on the domain mirrors the range of its inverse, $g(x) = 10^x$. Since $10^x$ is always positive (range is $(0, \infty)$), the inverse $\log(x)$ can only accept positive inputs (domain is $(0, \infty)$).

What about the end behavior? As $x \to 0^+$ (approaches 0 from the right), $\log(x)$ plunges to $-\infty$. As $x \to \infty$, $\log(x)$ climbs to $\infty$. Write these as limit statements.

## Vocabulary

### Section: text

- **Domain.** For $\log_b(x)$ the domain is $(0,\infty)$. In any real logarithm the argument must be positive.
- **Range.** The outputs of $\log_b(x)$ are all real numbers.
- **Vertical asymptote.** For $\log_b(x)$ the graph approaches the line $x=0$.
- **End behavior.** For $f(x)=\log(x)$, $\lim_{x\to0^+}f(x)=-\infty$ and $\lim_{x\to\infty}f(x)=\infty$.
- **Monotonicity** describes whether a function increases or decreases.
- **Concavity** describes how the graph bends.

## Learn

### Section: text

Use $f(x)=a\log_b(x)$ with $b>0$, $b\ne1$ and $a\ne0$.

**Direction and end behavior**

For $b>1$, the graph of $\log_b(x)$ increases and is concave down. For $0<b<1$, it decreases and is concave up. Multiplication by a negative number reverses both features.

- An increasing $f$ approaches $-\infty$ as $x\to0^+$ and $\infty$ as $x\to\infty$.
- A decreasing $f$ approaches $\infty$ as $x\to0^+$ and $-\infty$ as $x\to\infty$.

**Domain and range after a transformation**

For $g(x)=5\log(3x-1)-2$, solve $3x-1>0$. The domain is $(1/3,\infty)$. The vertical asymptote is $x=1/3$. The range is all real numbers. Multiplying by 5 and subtracting 2 preserves the full range.

**Read a table**

For $y=a\log_b(x)+c$, multiplying each input by a fixed factor $r>0$ adds $a\log_b(r)$ to each output. Look for equal output changes between consecutive rows.

## Worked Example

### Section: text

**Example 1:** Write limit statements.
- a) $f(x) = \log(x)$: $\lim_{x \to 0^+} f(x) = -\infty$, $\lim_{x \to \infty} f(x) = \infty$
- b) $g(x) = 3 - 2 \log(x)$: As $x \to 0^+$, $-2 \log(x) \to \infty$, so $\lim_{x \to 0^+} g(x) = \infty$. As $x \to \infty$, $-2 \log(x) \to -\infty$, so $\lim_{x \to \infty} g(x) = -\infty$.
- c) $h(x) = -\log(x)$: $\lim_{x \to 0^+} h(x) = \infty$, $\lim_{x \to \infty} h(x) = -\infty$

**Example 2:** Determine increasing/decreasing and concave up/down.
- a) $f(x) = \log_3(2x)$: Increasing (base > 1, positive argument coefficient), Concave Down.
- b) $g(x) = -\log(x)$: Decreasing (negative coefficient), Concave Up.
- c) $h(x) = \log_6(4 - x)$: Decreasing (inside $4 - x$ is decreasing in $x$), Concave Down.

**Example 3:** Find constant $k$ from tables.
- a) x: 1, 2, k, 8, 16 → f(x): 1, 2, 3, 4, 5. Inputs double: $k = 4$.
- b) x: 0.3, 3, 30, k, 3000 → f(x): 2, 5, 8, 11, 14. Inputs multiply by 10: $k = 300$.

**Example 4:** Find domain and range.
- a) $f(x) = 5 \log(3x - 1) - 2$: $3x - 1 > 0 \to x > 1/3$. Domain: $(1/3, \infty)$, Range: $(-\infty, \infty)$.
- b) $h(x) = 8 \log(2x + 3)$: $2x + 3 > 0 \to x > -3/2$. Domain: $(-3/2, \infty)$, Range: $(-\infty, \infty)$.

## Guided Practice

### Section: text

**Problem 1:** Write limit statements for $f(x) = 2 \log_3(x)$.

**Hint:** Compare the base with 1. Check whether the coefficient reverses the direction.

**Problem 2:** Is $g(x) = -2 \log(x)$ increasing or decreasing? Concave up or down?

**Hint:** The negative coefficient flips both direction and concavity.

**Problem 3:** A model $f(x)=a\log(x)+c$ has outputs $1,2,3,4$ at $x=3,k,27,81$ in that order. Find $k$.

**Hint:** Outputs increase by 1. What multiplicative pattern gives equally-spaced outputs?

**Problem 4:** Find the domain of $h(x) = \log(5 - 2x)$.

**Hint:** Set $5 - 2x > 0$ and solve for $x$.

## Independent Practice

### Section: text

**Problem 1:** Write limit statements for $f(x) = 3 \log(x)$, $g(x) = -\log_2(x)$, and $h(x) = 4 - \log_5(x)$.

**Problem 2:** A graph shows $m(x)$ increasing and concave down on $(0, \infty)$ with a vertical asymptote at $x = 0$. Which equation could represent $m$?
- (A) $m(x) = -\log(x)$
- (B) $m(x) = \log_3(x)$
- (C) $m(x) = -2 \log(x)$
- (D) $m(x) = e^x$

**Problem 3:** Find domain and range: $f(x) = \log_4(2x + 7)$, $g(x) = 3 - 5 \log(x - 1)$.

**Problem 4:** A model $f(x)=a\log(x)+c$ has outputs $0,3,6,9$ at $x=5,k,45,135$ in that order. Find $k$.

## Reflection

### Section: text

**Exit Ticket:** Let $f(x)=1-2\log_4(x-3)$. State the domain. Does $f$ increase or decrease? Write the limits at both ends of the domain.

**Lesson Summary:** Solve the inequality that makes the logarithm argument positive. Use the domain boundary to find the vertical asymptote. Check the base and the transformations before describing direction, concavity and end behavior.
