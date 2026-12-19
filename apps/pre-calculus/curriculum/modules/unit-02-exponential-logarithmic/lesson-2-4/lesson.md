# Lesson 2-4 — Exponential Function Manipulation

Unit: 2
Topic: 2.4
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

Consider $f(x) = 2^{(x+4)}$. Does this function produce different outputs than $g(x) = 8 \cdot 2^x$? Evaluate both at $x = 0$, $x = 1$, and $x = 3$. What do you notice? Find the factor that relates $f(x)$ and $g(x)$. How does a horizontal shift affect the output of an exponential function?

## Vocabulary

### Section: text

- **Product Property**: $b^m \cdot b^n = b^{(m+n)}$
- **Power Property**: $(b^m)^n = b^{mn}$
- **Negative Exponent Property**: $b^{-n} = 1/b^n$
- **Horizontal translation**: Shifting the graph left or right. For exponential functions, $f(x) = b^{(x+h)}$ shifts left by $h$.
- **Horizontal dilation**: Stretching or compressing horizontally. For $f(x) = b^{cx}$, the graph compresses by factor $1/c$ when $c > 1$.
- **Vertical dilation**: Multiplying the function by a constant. $f(x) = a \cdot b^x$ stretches vertically by factor $a$.

## Learn

### Section: text

Exponential functions have a unique property: every horizontal transformation can be rewritten as a combination of vertical dilation and base change. This works because of the exponent rules.

**Horizontal translation to vertical dilation:**
$$b^{(x+h)} = b^h \cdot b^x$$

So $f(x) = 2^{(x+3)} = 2^3 \cdot 2^x = 8 \cdot 2^x$. The horizontal shift left 3 is identical to multiplying by 8.

**Horizontal dilation to base change:**
$$b^{cx} = (b^c)^x$$

So $f(x) = 3^{2x} = (3^2)^x = 9^x$. The horizontal compression by $1/2$ is identical to changing the base from 3 to 9.

A horizontal translation multiplies each output by the same positive factor $b^h$. The factor can also be less than 1.

## Worked Example

### Section: text

**Example 1:** Rewrite $f(x) = 2^{(x+3)}$ as $y = a \cdot b^x$.

**Solution:**
$$f(x) = 2^{(x+3)} = 2^3 \cdot 2^x = 8 \cdot 2^x$$

So $a = 8$ and $b = 2$.

**Example 2:** Rewrite $g(x) = 3^{(x-2)}$ as $y = a \cdot b^x$.

**Solution:**
$$g(x) = 3^{(x-2)} = 3^{-2} \cdot 3^x = \frac{1}{9} \cdot 3^x$$

So $a = 1/9$ and $b = 3$.

**Example 3:** Which is equivalent to $y = 2^{9x}$?

(A) $f(x) = 3^x$

(B) $f(x) = 9 \cdot 3^x$

(C) $f(x) = 18^x$

(D) $f(x) = 512^x$

**Solution:**
$$2^{9x} = (2^9)^x = 512^x$$

The answer is **(D)**.

## Guided Practice

### Section: text

**Problem 1:** Rewrite each function in the form $y = a \cdot b^x$.

a) $f(x) = 2^{(x+7)}$

b) $g(x) = 5^{(x-1)}$

c) $p(x) = (1/2)^{(4x-1)}$

**Hint:** Use $b^{(x+h)} = b^h \cdot b^x$ for translations and $b^{cx} = (b^c)^x$ for dilations.

**Problem 2:** Which is equivalent to $p(x) = 2^{-3x}$?

(A) $p(x) = (-9)^x$

(B) $p(x) = (1/8)^x$

(C) $p(x) = (1/9)^x$

(D) $p(x) = -8^x$

**Hint:** Apply $b^{-3x} = (b^{-3})^x$.

## Independent Practice

### Section: text

**Problem 1:** Rewrite in the form $y = a \cdot b^x$: $h(x) = 3^{(x+2)}$

**Problem 2:** Rewrite in the form $y = a \cdot b^x$: $s(x) = (3/5)^{2x}$

**Problem 3:** Rewrite $f(x)=4\cdot36^x$ in the form $4\cdot6^{kx}$. Find $k$.

**Problem 4:** Write $g(x)=25\cdot3^x$ as the square of an exponential function. Use the form $(a\cdot b^x)^2$ with $a>0$ and $b>0$.

**Problem 5:** Rewrite in the form $y = a \cdot b^x$: $m(x) = 2^{3x}$. Identify $a$ and $b$.

## Reflection

### Section: text

**Exit Ticket:** Rewrite $f(x)=3^{2x-1}$ in the form $a\cdot b^x$. Identify $a$ and $b$.

**Lesson Summary:** Use the exponent sum rule to separate a constant factor. Use the power rule to find the base for a one-unit input step. A negative exponent gives a reciprocal.
