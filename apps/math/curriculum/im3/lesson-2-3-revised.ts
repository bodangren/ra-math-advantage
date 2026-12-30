import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

/**
 * Source: Reveal IM3 printed pp. 93–96, Examples 1–7; Int3_0203_practice.docx,
 * Exercises 1–4, 5–12, 13–26, and 28. The online Example 6 uses a worksheet analog.
 */
export const lesson23Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Identify polynomials and their degrees",
    worked: String.raw`Determine whether each expression is a polynomial. If it is a polynomial, state its degree.

### Step 1. Check each exponent in the first expression.

$$x^6+\sqrt[3]{x}-4=x^6+x^{1/3}-4$$

A polynomial has only nonnegative integer exponents. The exponent $\frac13$ is not an integer. Therefore, this expression is not a polynomial.

### Step 2. Find the degree of each term in the second expression.

$$5a^4b+3a^2b^7-9$$

For a term with more than one variable, add the exponents. The term degrees are $4+1=5$, $2+7=9$, and $0$ for the constant. The greatest term degree is $9$.

$$\boxed{\text{Polynomial of degree }9}$$

### Step 3. Check the exponents in the third expression.

$$\frac23x^{-5}-6x^{-3}-x$$

The exponents $-5$ and $-3$ are negative integers. A polynomial cannot have negative exponents. Therefore, this expression is not a polynomial.`,
    guided: {
      prompt: String.raw`For each expression, state whether it is a polynomial. If it is, state its degree. If it is not, give the reason. Use fractional exponent, negative exponent, or variable in a denominator.

A. $2x^2-3x+5$

B. $\sqrt{m-7}$

C. $2m^3n^2+5mn-1$

D. $2t^{-2}+4$`,
      fields: [
        {
          id: "a-classification",
          label: "A. Is the expression a polynomial?",
          answer: "yes",
          hint: "Check that every variable exponent is a nonnegative integer.",
        },
        { id: "a-degree", label: "A. Degree", answer: 2 },
        { id: "b-classification", label: "B. Is the expression a polynomial?", answer: "no" },
        { id: "b-reason", label: "B. Reason", answer: ["the variable has exponent one half", "the exponent is one half", "it has a fractional exponent", "fractional exponent", "square root of a variable expression"] },
        { id: "c-classification", label: "C. Is the expression a polynomial?", answer: "yes" },
        { id: "c-degree", label: "C. Degree", answer: 5, hint: "Add the two variable exponents in each term before you compare term degrees." },
        { id: "d-classification", label: "D. Is the expression a polynomial?", answer: "no" },
        { id: "d-reason", label: "D. Reason", answer: ["negative exponent", "it has a negative exponent", "t has a negative exponent", "the exponent is -2"] },
      ],
    },
    independent: {
      prompt: String.raw`For each expression, state whether it is a polynomial. If it is, state its degree. If it is not, give the reason. Use fractional exponent, negative exponent, or variable in a denominator.

A. $a^3-11$

B. $\frac{5np}{n^2}-\frac{2g}{h}$

C. $7a^2b^5-4ab+9$

D. $\sqrt[3]{p^2}+1$`,
      fields: [
        { id: "a-classification", label: "A. Is the expression a polynomial?", answer: "yes" },
        { id: "a-degree", label: "A. Degree", answer: 3 },
        { id: "b-classification", label: "B. Is the expression a polynomial?", answer: "no" },
        { id: "b-reason", label: "B. Reason", answer: ["variables occur in denominators", "variables in denominators", "variable in a denominator", "it has variables in denominators", "it has negative exponents", "negative exponents", "negative exponent"] },
        { id: "c-classification", label: "C. Is the expression a polynomial?", answer: "yes" },
        { id: "c-degree", label: "C. Degree", answer: 7 },
        { id: "d-classification", label: "D. Is the expression a polynomial?", answer: "no" },
        { id: "d-reason", label: "D. Reason", answer: ["fractional exponent", "it has a fractional exponent", "exponent is 2/3", "the exponent is 2/3", "cube root of a variable expression"] },
      ],
    },
  },
  {
    number: 2,
    title: "Add polynomials horizontally and vertically",
    worked: String.raw`Find $(6x^3+7x^2-2x+5)+(x^3-4x^2-8x+1)$.

### Step 1. Group like terms horizontally.

$$\begin{aligned}
&(6x^3+7x^2-2x+5)+(x^3-4x^2-8x+1)\\
&=(6x^3+x^3)+(7x^2-4x^2)+(-2x-8x)+(5+1)
\end{aligned}$$

### Step 2. Combine the coefficients of like terms.

$$\boxed{7x^3+3x^2-10x+6}$$

### Step 3. Align like terms vertically and add.

$$\begin{array}{rrrrr}
&6x^3&+7x^2&-2x&+5\\
+&x^3&-4x^2&-8x&+1\\
\hline
&7x^3&+3x^2&-10x&+6
\end{array}$$

The horizontal and vertical methods give the same sum. The result has the same variable powers as the terms in the original polynomials.`,
    guided: {
      prompt: String.raw`Add and simplify. Align terms with the same exponent. Enter the sum for each coefficient, then enter the simplified polynomial.

$$(2x^3+9x^2+6x-3)+(4x^3-7x^2+5x)$$`,
      fields: [
        { id: "cubic", label: "Sum of the cubic coefficients", answer: 6 },
        { id: "quadratic", label: "Sum of the quadratic coefficients", answer: 2 },
        { id: "linear", label: "Sum of the linear coefficients", answer: 11 },
        { id: "constant", label: "Sum of the constants", answer: -3 },
        {
          id: "sum",
          label: "Simplified sum",
          answer: { polynomial: "6x^3+2x^2+11x-3" },
          hint: "Add the coefficients of the cubic, quadratic, linear, and constant terms separately.",
        },
      ],
    },
    independent: {
      prompt: String.raw`Add and simplify. Enter the result as one expanded polynomial with like terms combined.

$$(x^2-3x-3)+(2x^2+7x-2)$$`,
      fields: [{ id: "sum", label: "Simplified sum", answer: { polynomial: "3x^2+4x-5" } }],
    },
  },
  {
    number: 3,
    title: "Subtract polynomials with an additive inverse",
    worked: String.raw`Find $A-B$.

$$\begin{aligned}
A&=2x^5+11x^4+7x-8\\
B&=5x^4+9x^3-3x+4
\end{aligned}$$

### Step 1. Write the subtraction and distribute $-1$ to every term in the second polynomial.

$$-B=-5x^4-9x^3+3x-4$$

Subtract $B$ by adding $-B$ to $A$.

### Step 2. Group like terms, including zero placeholders for missing powers.

$$\begin{array}{rrrrrr}
&2x^5&+11x^4&+0x^3&+7x&-8\\
-&0x^5&+5x^4&+9x^3&-3x&+4\\
\hline
&2x^5&+6x^4&-9x^3&+10x&-12
\end{array}$$

The $-1$ changes $-3x$ to $+3x$ and $+4$ to $-4$. The second polynomial has zero coefficients for $x^5$ and $x^2$. The $x^2$ column can be omitted because both coefficients are zero.

### Step 3. Combine coefficients by power.

$$\begin{aligned}
x^5 &: 2-0=2, &x^4 &: 11-5=6\\
x^3 &: 0-9=-9, &x^2 &: 0-0=0\\
x &: 7-(-3)=10, &1 &: -8-4=-12
\end{aligned}$$

### Step 4. Write the simplified difference.

$$\boxed{2x^5+6x^4-9x^3+10x-12}$$

The $0x^2$ term is omitted from the final polynomial.`,
    guided: {
      prompt: String.raw`Subtract and simplify. Enter the additive inverse of the second polynomial. Then combine like terms and enter the expanded difference.

$$(8x^2-3x+1)-(5x^3+2x^2-6x-9)$$`,
      fields: [
        { id: "inverse", label: "Additive inverse of the second polynomial", answer: { polynomial: "-5x^3-2x^2+6x+9" } },
        {
          id: "difference",
          label: "Simplified difference",
          answer: { polynomial: "-5x^3+6x^2+3x+10" },
          hint: "Change the sign of every term inside the second parentheses.",
        },
      ],
    },
    independent: {
      prompt: String.raw`Subtract and simplify. Enter the expanded difference with like terms combined.

$$(x^2+2x-5)-(3x^2-4x+7)$$`,
      fields: [{ id: "difference", label: "Simplified difference", answer: { polynomial: "-2x^2+6x-12" } }],
    },
  },
  {
    number: 4,
    title: "Multiply a polynomial by a monomial",
    // Reveal IM3, printed p. 95, Example 4. Int3_0203_practice.docx, Items 14 and 15.
    worked: String.raw`Find $2x(4x^3+5x^2-x-7)$.

### Step 1. Distribute the monomial.

Multiply each term in the parentheses by $2x$. Keep the sign of each term.

$$2x(4x^3)+2x(5x^2)+2x(-x)+2x(-7)$$

### Step 2. Find each term product.

Multiply the coefficients. Add the exponents when both factors have the same variable.

$$8x^4+10x^3-2x^2-14x$$

The four terms have different powers of $x$. The expression is the simplified product.`,
    guided: {
      prompt: String.raw`Find $4x(2x^2+y)$. Enter the two term products. Then enter the simplified product.`,
      fields: [
        {
          id: "first-term",
          label: "Product of 4x and 2x²",
          hint: "Multiply 4 by 2. Add the exponents of x.",
          answer: { polynomial: "8x^3" },
        },
        {
          id: "second-term",
          label: "Product of 4x and y",
          hint: "The variables x and y are different. Keep both variables in the term.",
          answer: { polynomial: "4xy" },
        },
        { id: "product", label: "Simplified product", answer: { polynomial: "8x^3+4xy" } },
      ],
    },
    independent: {
      prompt: String.raw`Multiply $-5(2c^2-d^2)$. Enter the simplified product.`,
      fields: [
        { id: "product", label: "Simplified product", answer: { polynomial: "-10c^2+5d^2" } },
      ],
    },
  },
  {
    number: 5,
    title: "Multiply three binomials",
    // Reveal IM3, printed p. 95, Example 5 and its Check. Int3_0203_practice.docx, Item 21.
    worked: String.raw`Find $(3a+5)(a-7)(4a+1)$.

### Step 1. Multiply the first two binomials.

Multiply each term of the first binomial by each term of the second. Add the products and combine the like terms.

$$\begin{aligned}
(3a+5)(a-7)&=3a^2-21a+5a-35\\
&=3a^2-16a-35
\end{aligned}$$

### Step 2. Multiply by the remaining binomial.

Distribute each term of the intermediate product across both terms of $4a+1$.

$$\begin{aligned}
(3a^2-16a-35)(4a+1)
&=12a^3+3a^2-64a^2-16a-140a-35
\end{aligned}$$

### Step 3. Combine like terms.

$$12a^3-61a^2-156a-35$$`,
    guided: {
      prompt: String.raw`Multiply $(-2r-3)(5r-1)(r+4)$. Enter the simplified product of the first two binomials. Then enter the simplified product of all three.`,
      fields: [
        {
          id: "pair-product",
          label: "Simplified product of the first two factors",
          hint: "Combine the two r terms after you multiply each term of the first factor by each term of the second.",
          answer: { polynomial: "-10r^2-13r+3" },
        },
        {
          id: "product",
          label: "Simplified product of all three factors",
          hint: "Multiply your intermediate product by each term of r + 4. Combine like terms.",
          answer: { polynomial: "-10r^3-53r^2-49r+12" },
        },
      ],
    },
    independent: {
      prompt: String.raw`Multiply $(x-y)(x+y)(2x+y)$. Enter the simplified product of all three factors.`,
      fields: [
        { id: "product", label: "Simplified product", answer: { polynomial: "2x^3+x^2y-2xy^2-y^3" } },
      ],
    },
  },
  {
    number: 6,
    title: "Multiply two trinomials in a worksheet analog",
    // Reveal IM3, printed pp. 95–96, online reference. Int3_0203_practice.docx, Exercise 25 analog.
    worked: String.raw`The printed lesson directs students to an online example. The original Example 6 is unavailable. This demonstration uses Word worksheet Exercise 25 as an analog.

Find $(x^3-3x^2+1)(2x^2-x+2)$.

### Step 1. Multiply by each term of the first trinomial.

Each row contains the product of one term and the full second trinomial.

$$\begin{aligned}
x^3(2x^2-x+2)&=2x^5-x^4+2x^3\\
-3x^2(2x^2-x+2)&=-6x^4+3x^3-6x^2\\
1(2x^2-x+2)&=2x^2-x+2
\end{aligned}$$

### Step 2. Add the partial products.

Combine $-x^4$ with $-6x^4$. Combine $2x^3$ with $3x^3$. Combine $-6x^2$ with $2x^2$.

$$2x^5-7x^4+5x^3-4x^2-x+2$$`,
    guided: {
      prompt: String.raw`Multiply $(x+2y-1)(x^2+xy+y^2)$. Enter the three partial products. Then enter the simplified product.`,
      fields: [
        {
          id: "first-partial",
          label: "Expanded product of x and the trinomial",
          hint: "Multiply all three terms of the trinomial by x.",
          answer: { polynomial: "x^3+x^2y+xy^2" },
        },
        {
          id: "second-partial",
          label: "Expanded product of 2y and the trinomial",
          hint: "Multiply all three terms of the trinomial by 2y.",
          answer: { polynomial: "2x^2y+2xy^2+2y^3" },
        },
        { id: "third-partial", label: "Expanded product of −1 and the trinomial", answer: { polynomial: "-x^2-xy-y^2" } },
        { id: "product", label: "Simplified product", answer: { polynomial: "x^3+3x^2y+3xy^2+2y^3-x^2-xy-y^2" } },
      ],
    },
    independent: {
      prompt: String.raw`Multiply $(2a^2-a+3)(a^2+2a-1)$. Enter the three partial products. Then combine like terms and enter the expanded product.`,
      fields: [
        { id: "first-partial", label: "Product from the first term", answer: { polynomial: "2a^4+4a^3-2a^2" } },
        { id: "second-partial", label: "Product from the second term", answer: { polynomial: "-a^3-2a^2+a" } },
        { id: "third-partial", label: "Product from the third term", answer: { polynomial: "3a^2+6a-3" } },
        {
          id: "product",
          label: "Simplified product",
          answer: { polynomial: "2a^4+3a^3-a^2+7a-3" },
        },
      ],
    },
  },
  {
    number: 7,
    title: "Write and simplify a polynomial model for volume",
    // Reveal IM3, printed p. 96, Example 7 and tier diagram. Word Exercise 28 supplies the prism model.
    worked: String.raw`A cake has three tiers. Tier 1 is a rectangular prism. The table gives the dimensions from the diagram. Each tier above Tier 1 has half the volume of the tier immediately below it. Find the total volume.

| Tier | Position | Given dimensions or volume relation |
| --- | --- | --- |
| 1 | Bottom | Length $4x-3$, width $2x+1$, and height $x$ |
| 2 | Middle | Half the volume of Tier 1 |
| 3 | Top | Half the volume of Tier 2 |

### Step 1. Build the model for Tier 1.

Multiply length, width, and height. Each dimension must be positive. The three conditions $4x-3>0$, $2x+1>0$, and $x>0$ together give $x>\frac34$.

$$\begin{aligned}
V_1&=(4x-3)(2x+1)x\\
&=(8x^2-2x-3)x\\
&=8x^3-2x^2-3x
\end{aligned}$$

### Step 2. Find the volumes of the upper tiers.

Multiply the volume of Tier 1 by $\frac12$ to get Tier 2. Multiply the volume of Tier 2 by $\frac12$ to get Tier 3.

$$\begin{aligned}
V_2&=\tfrac12V_1=4x^3-x^2-1.5x\\
V_3&=\tfrac12V_2=2x^3-0.5x^2-0.75x
\end{aligned}$$

### Step 3. Add the three volumes.

$$\begin{aligned}
V&=V_1+V_2+V_3\\
&=14x^3-3.5x^2-5.25x
\end{aligned}$$

The result is in cubic units.

### Step 4. Check the model.

Factor the Tier 1 expression. It gives $x(4x-3)(2x+1)$, the product of the three given dimensions.

Use $x=1$ for a second check. Tier 1 has volume $3$. The next two volumes are $1.5$ and $0.75$. Their sum is $5.25$ cubic units. The total polynomial also gives $14-3.5-5.25=5.25$.`,
    guided: {
      prompt: String.raw`A display has three stacked blocks. The bottom block is a rectangular prism with length $b^2$, width $a$, and height $ab+c$. The variables are positive. Each block above the base has half the volume of the block below it. Write the bottom volume as a product of its dimensions. Find the expanded volume of each block and their total. Check the total at $a=b=c=1$.`,
      fields: [
        {
          id: "volume-model",
          label: "Bottom volume as length × width × height",
          hint: "Keep the sum for the height in parentheses.",
          answer: ["b^2*a*(ab+c)", "b^2a(ab+c)", "(b^2)(a)(ab+c)", "b^2*a*(a*b+c)"],
        },
        {
          id: "volume",
          label: "Expanded bottom volume (cubic units)",
          hint: "First multiply the length by the width. Distribute that product over both terms of the height.",
          answer: { polynomial: "a^2b^3+ab^2c" },
        },
        { id: "middle", label: "Expanded middle volume (cubic units)", answer: { polynomial: "1/2a^2b^3+1/2ab^2c" } },
        { id: "top", label: "Expanded top volume (cubic units)", answer: { polynomial: "1/4a^2b^3+1/4ab^2c" } },
        { id: "total", label: "Expanded total volume (cubic units)", answer: { polynomial: "7/4a^2b^3+7/4ab^2c" } },
        { id: "check", label: "Total when a = b = c = 1 (cubic units)", answer: 3.5 },
      ],
    },
    independent: {
      prompt: String.raw`A display uses three stacked boxes. The bottom box has length $x+2$, width $2x-1$, and height $x$. The middle box has one third of the bottom volume. The top box has half of the middle volume. Find the domain that gives positive dimensions. Build the bottom volume as a product of length, width, and height. Then enter each expanded volume and the total. Check the total at $x=1$.`,
      fields: [
        { id: "domain", label: "Domain for positive dimensions", answer: ["x>1/2", "x>0.5", "1/2<x", "0.5<x", "(1/2,infinity)", "(0.5,infinity)"] },
        {
          id: "bottom-model",
          label: "Bottom volume as length × width × height",
          answer: ["(x+2)(2x-1)x", "(x+2)(2x-1)(x)", "(x+2)*(2x-1)*x", "x(x+2)(2x-1)", "x(2x-1)(x+2)"],
        },
        { id: "bottom", label: "Expanded bottom volume (cubic units)", answer: { polynomial: "2x^3+3x^2-2x" } },
        { id: "middle", label: "Expanded middle volume (cubic units)", answer: { polynomial: "2/3x^3+x^2-2/3x" } },
        { id: "top", label: "Expanded top volume (cubic units)", answer: { polynomial: "1/3x^3+1/2x^2-1/3x" } },
        { id: "total", label: "Expanded total volume (cubic units)", answer: { polynomial: "3x^3+4.5x^2-3x" } },
        { id: "check", label: "Total when x = 1 (cubic units)", answer: 4.5 },
      ],
    },
  },
];
