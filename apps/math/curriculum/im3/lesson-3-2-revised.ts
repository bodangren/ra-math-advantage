import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

export const quadraticFormLearn = {
  title: "Learn: Solving Polynomial Equations in Quadratic Form",
  markdown: String.raw`## Solving Polynomial Equations in Quadratic Form

An expression has quadratic form if it can be written as $au^2+bu+c$, where $a\ne0$ and $u$ is an expression in $x$.

### Choose the substitution.

If the variable powers are $2k$ and $k$, replace $x^k$ with $u$.

- For $2x^{10}+x^5+9$, use $u=x^5$. The result is $2u^2+u+9$.
- For $12x^6-20x^3+6$, use $u=x^3$. The result is $12u^2-20u+6$.
- For $9x^6-4x^2-12$, a single power of $x$ does not work. The exponent 6 is not twice 2.

Solve the equation in $u$. Replace $u$ with the expression in $x$ and solve for $x$.`,
};

const polynomial = (expression: string) => ({ polynomial: expression });

const factorField = (id: string, label: string, expression: string) => ({
  id,
  label,
  answer: polynomial(expression),
});

const near = (value: number) => ({ value, tolerance: 1e-6 });
const field = (
  id: string,
  label: string,
  answer: number | string | { polynomial: string } | { value: number; tolerance: number },
) => ({
  id,
  label,
  answer,
});

export const lesson32Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Factor sums and differences of cubes",
    worked: String.raw`Factor each polynomial completely.

### Step 1. Check the greatest common factor and identify perfect cubes.

For $8x^3+125y^{12}$, the greatest common factor is $1$. Both terms are cubes:

$$8x^3=(2x)^3,\qquad 125y^{12}=(5y^4)^3$$

### Step 2. Use the sum of cubes formula.

$$a^3+b^3=(a+b)(a^2-ab+b^2)$$

Substitute $a=2x$ and $b=5y^4$.

$$a^2=4x^2,\quad ab=10xy^4,\quad b^2=25y^8$$

$$\begin{aligned}
&8x^3+125y^{12}\\
&=(2x+5y^4)(4x^2-10xy^4+25y^8)
\end{aligned}$$

### Step 3. Factor the greatest common factor from the second polynomial.

$$54x^5-128x^2y^3=2x^2(27x^3-64y^3)$$

The remaining terms are cubes: $27x^3=(3x)^3$ and $64y^3=(4y)^3$.

### Step 4. Use the difference of cubes formula.

$$a^3-b^3=(a-b)(a^2+ab+b^2)$$

Substitute $a=3x$ and $b=4y$.

$$a^2=9x^2,\quad ab=12xy,\quad b^2=16y^2$$

$$\begin{aligned}
&54x^5-128x^2y^3\\
&=2x^2((3x)^3-(4y)^3)\\
&=2x^2(3x-4y)(9x^2+12xy+16y^2)
\end{aligned}$$

The two results are fully factored over the integers.`,
    guided: {
      prompt: String.raw`Factor each polynomial completely. For the difference of cubes, write the cube roots and enter the difference factor and its quadratic factor. For the second expression, first enter the greatest common factor. Then enter the sum factor and its quadratic factor for the remaining sum of cubes.

1. $8c^3-27d^3$

2. $64x^4+xy^3$`,
      fields: [
        { ...factorField("difference-first-base", "Base of the first cube", "2c"), hint: "Take the cube root of the coefficient and divide the variable exponent by three." },
        factorField("difference-second-base", "Base of the second cube", "3d"),
        factorField("difference-linear", "Difference factor", "2c-3d"),
        factorField("difference-quadratic", "Difference-of-cubes quadratic factor", "4c^2+6cd+9d^2"),
        factorField("sum-gcf", "Greatest common factor of the second expression", "x"),
        factorField("sum-first-base", "Base of the first cube after factoring", "4x"),
        factorField("sum-second-base", "Base of the second cube after factoring", "y"),
        factorField("sum-linear", "Sum factor", "4x+y"),
        factorField("sum-quadratic", "Sum-of-cubes quadratic factor", "16x^2-4xy+y^2"),
      ],
    },
    independent: {
      prompt: String.raw`Factor both expressions completely over the integers. For each expression, enter the greatest common factor, the remaining cube expression, and both factors of that expression.

1. $8x^5y^2-27x^2y^5$

2. $x^6y^3+y^9$`,
      fields: [
        factorField("gcf", "Greatest common factor", "x^2y^2"),
        factorField("cube-difference", "Remaining difference of cubes", "8x^3-27y^3"),
        factorField("difference-linear", "Difference factor", "2x-3y"),
        factorField("difference-quadratic", "Difference-of-cubes quadratic factor", "4x^2+6xy+9y^2"),
        factorField("sum-gcf", "Greatest common factor of the second expression", "y^3"),
        factorField("cube-sum", "Remaining sum of cubes", "x^6+y^6"),
        factorField("sum-factor", "Sum factor", "x^2+y^2"),
        factorField("sum-matching-factor", "Other factor from the sum of cubes", "x^4-x^2y^2+y^4"),
      ],
    },
  },
  {
    number: 2,
    title: "Factor by grouping",
    worked: String.raw`Factor $14ax^2-16by+20cy+28bx^2-35cx^2-8ay$ completely.

### Step 1. Group terms that share variable factors.

$$\begin{aligned}
&14ax^2-16by+20cy+28bx^2-35cx^2-8ay\\
&=(14ax^2+28bx^2-35cx^2)\\
&\quad+(-8ay-16by+20cy)
\end{aligned}$$

### Step 2. Factor the greatest common factor from each group.

$$\begin{aligned}
14ax^2+28bx^2-35cx^2&=7x^2(2a+4b-5c)\\
-8ay-16by+20cy&=-4y(2a+4b-5c)
\end{aligned}$$

### Step 3. Factor out the common trinomial.

$$\begin{aligned}
&7x^2(2a+4b-5c)-4y(2a+4b-5c)\\
&=(7x^2-4y)(2a+4b-5c)
\end{aligned}$$

The factors have no further common integer factor.`,
    guided: {
      prompt: String.raw`Factor by grouping. Group the terms with $x^2$ and the terms with $y^2$. Enter the factor from each group so that the same trinomial with a positive coefficient of $a$ remains. Then enter both final factors.

$$\begin{aligned}
&12ax^2-20cy^2-18bx^2\\
&\quad-10ay^2+15by^2+24cx^2
\end{aligned}$$`,
      fields: [
        { ...factorField("x-group", "Factor from the x-squared group", "6x^2"), hint: "Find a common factor of the three coefficients in this group." },
        factorField("y-group", "Factor from the y-squared group", "-5y^2"),
        factorField("common-trinomial", "Common trinomial factor", "2a-3b+4c"),
        factorField("quadratic-factor", "Remaining factor", "6x^2-5y^2"),
      ],
    },
    independent: {
      prompt: String.raw`Factor by grouping, then factor the difference of squares. Enter the factor from each group so that the same trinomial with a positive coefficient of $f$ remains. Enter that trinomial and each remaining factor.

$$gx^2-3hx^2-6fy^2-gy^2+6fx^2+3hy^2$$`,
      fields: [
        factorField("x-group", "Factor from the x-squared group", "x^2"),
        factorField("y-group", "Factor from the y-squared group", "-y^2"),
        factorField("common-trinomial", "Common trinomial factor", "6f+g-3h"),
        factorField("difference-linear", "Difference factor from x-squared minus y-squared", "x-y"),
        factorField("sum-linear", "Sum factor from x-squared minus y-squared", "x+y"),
      ],
    },
  },
  {
    number: 3,
    title: "Combine difference of squares and cubes",
    worked: String.raw`Factor $64x^6-y^6$ completely.

### Step 1. Rewrite the expression as a difference of squares.

$$64x^6-y^6=(8x^3)^2-(y^3)^2$$

### Step 2. Factor the difference of squares.

$$64x^6-y^6=(8x^3-y^3)(8x^3+y^3)$$

### Step 3. Rewrite each cubic term and factor both cubes.

$$\begin{aligned}
8x^3-y^3&=(2x)^3-y^3\\
8x^3+y^3&=(2x)^3+y^3
\end{aligned}$$

$$\begin{aligned}
8x^3-y^3&=(2x-y)(4x^2+2xy+y^2)\\
8x^3+y^3&=(2x+y)(4x^2-2xy+y^2)
\end{aligned}$$

### Step 4. Write the complete factorization.

$$\begin{aligned}
&64x^6-y^6\\
&=(2x-y)(2x+y)(4x^2+2xy+y^2)\\
&\quad\cdot(4x^2-2xy+y^2)
\end{aligned}$$

No factor can be factored further over the integers.`,
    guided: {
      prompt: String.raw`Factor $a^8-a^2b^6$ completely. First factor the greatest common factor. Then factor the remaining difference of squares into a difference of cubes and a sum of cubes. Enter the cubic factors and factor each one completely.`,
      fields: [
        { ...factorField("gcf", "Greatest common factor", "a^2"), hint: "Use the smaller power of a that appears in both terms." },
        factorField("cube-difference", "Cubic factor with subtraction", "a^3-b^3"),
        factorField("cube-sum", "Cubic factor with addition", "a^3+b^3"),
        factorField("difference-linear", "Difference factor", "a-b"),
        factorField("sum-linear", "Sum factor", "a+b"),
        factorField("difference-quadratic", "Difference-of-cubes quadratic factor", "a^2+ab+b^2"),
        factorField("sum-quadratic", "Sum-of-cubes quadratic factor", "a^2-ab+b^2"),
      ],
    },
    independent: {
      prompt: String.raw`Factor $x^6-64$ completely. Enter the two cubic factors from the difference of squares. Then enter the two factors from each cube formula.`,
      fields: [
        factorField("cube-difference", "Cubic factor with subtraction", "x^3-8"),
        factorField("cube-sum", "Cubic factor with addition", "x^3+8"),
        factorField("difference-linear", "Difference factor from x cubed minus 8", "x-2"),
        factorField("sum-linear", "Sum factor from x cubed plus 8", "x+2"),
        factorField("difference-quadratic", "Difference-of-cubes quadratic factor", "x^2+2x+4"),
        factorField("sum-quadratic", "Sum-of-cubes quadratic factor", "x^2-2x+4"),
      ],
    },
  },
  {
    number: 4,
    title: "Solve a polynomial equation by factoring",
    worked: String.raw`Solve $4x^3+12x^2-9x-27=0$.

### Step 1. Group the terms.

$$\begin{aligned}
4x^3+12x^2-9x-27&=0\\
(4x^3+12x^2)+(-9x-27)&=0
\end{aligned}$$

### Step 2. Factor the greatest common factor from each group.

$$4x^2(x+3)-9(x+3)=0$$

### Step 3. Factor out the common binomial and use the difference of squares.

$$\begin{aligned}
(4x^2-9)(x+3)&=0\\
(2x+3)(2x-3)(x+3)&=0
\end{aligned}$$

### Step 4. Use the Zero Product Property.

$$2x+3=0,\qquad 2x-3=0,\qquad x+3=0$$

$$x=-\frac32,\qquad x=\frac32,\qquad x=-3$$

The solutions are $-3$, $-\frac32$, and $\frac32$.`,
    guided: {
      prompt: String.raw`Solve $x^3+4x^2-25x-100=0$ by grouping. Factor each group so its binomial has a positive coefficient of $x$. Enter both factors from the difference of squares and all solutions in increasing order.`,
      fields: [
        { ...field("group-x3-gcf", "Greatest common factor from the cubic and squared terms", polynomial("x^2")), hint: "Group the first two terms and the last two terms. Choose factors that leave the same binomial." },
        field("group-x-gcf", "Factor from the linear and constant terms", -25),
        field("common-binomial", "Common binomial", polynomial("x+4")),
        field("difference-square-factor", "Difference-of-squares factor", polynomial("x^2-25")),
        field("difference-negative-factor", "Linear factor with the negative root", polynomial("x+5")),
        field("difference-positive-factor", "Linear factor with the positive root", polynomial("x-5")),
        field("negative-root", "Smallest solution", near(-5)),
        field("middle-root", "Middle solution", -4),
        field("positive-root", "Largest solution", 5),
      ],
    },
    independent: {
      prompt: String.raw`Solve $t^4-3t^3-40t^2=0$ by factoring. Enter the common power of $t$, the two linear factors, and the distinct real solutions in increasing order. State the multiplicity of the zero solution.`,
      fields: [
        field("common-power", "Common power of t", polynomial("t^2")),
        field("negative-root-factor", "Linear factor with the negative root", polynomial("t+5")),
        field("positive-root-factor", "Linear factor with the positive root", polynomial("t-8")),
        field("negative-root", "Smallest solution", -5),
        field("zero-root", "Middle solution", 0),
        field("positive-root", "Largest solution", 8),
        field("zero-multiplicity", "Multiplicity of the zero solution", 2),
      ],
    },
  },
  {
    number: 5,
    title: "Write and solve a polynomial equation by factoring",
    worked: String.raw`The large cube has side length $4x$. The cutout is a cube with side length $x$. The volume of the remaining figure is $1701\text{ cm}^3$. Find the dimensions of both cubes.

### Step 1. Write the volume equation.

$$\begin{aligned}
(4x)^3-x^3&=1701\\
64x^3-x^3&=1701\\
63x^3&=1701
\end{aligned}$$

### Step 2. Solve for $x^3$.

$$x^3=27$$

### Step 3. Find all algebraic roots.

$$\begin{aligned}
x^3-27&=0\\
(x-3)(x^2+3x+9)&=0
\end{aligned}$$

The linear factor gives $x=3$. Solve the quadratic factor:

$$\begin{aligned}
x&=\frac{-3\pm\sqrt{9-36}}{2}\\
&=\frac{-3\pm3i\sqrt3}{2}
\end{aligned}$$

The algebraic roots are $3$ and $\frac{-3\pm3i\sqrt3}{2}$. Only $x=3$ is a real side length. The cutout side is $3$ cm, and the large cube side is $4(3)=12$ cm.`,
    guided: {
      prompt: String.raw`A table has four concrete legs. Each leg has a cube-shaped notch. Let $s$ be the side length of one leg. The notch side is 40% of $s$. The four legs use $12{,}636\text{ in}^3$ of concrete. Write the volume expression for one leg and the equation for all four legs. Use the difference of cubes to find all algebraic roots. Write each nonreal root in the form $a\pm bi\sqrt3$. Then give the leg side and notch side.`,
      fields: [
        field("notch-side-expression", "Notch side as a polynomial in s", polynomial("0.4s")),
        { ...field("one-leg-volume", "Volume expression for one leg", polynomial("0.936s^3")), hint: "Subtract the cube of the notch side from the cube of the outer side." },
        field("four-leg-volume", "Volume expression for all four legs", polynomial("3.744s^3")),
        field("volume-equation", "Equation with the expanded volume on the left", polynomial("3.744s^3=12636")),
        field("cube-value", "Value of s cubed", 3375),
        field("quadratic-factor", "Quadratic factor in the difference of cubes", polynomial("s^2+15s+225")),
        field("nonreal-real", "Value of a in the nonreal pair", -7.5),
        field("nonreal-imaginary", "Value of b in the nonreal pair", 7.5),
        field("leg-side", "Positive side length of one leg in inches", 15),
        field("notch-side", "Side length of the notch in inches", 6),
      ],
    },
    independent: {
      prompt: String.raw`A large storage box is a cube. A smaller cube has side length 30% of the large box. The large box has $7{,}784\text{ in}^3$ more volume than the small box. Let $L$ be the large box side length. Write the small side length and the volume difference as expressions in $L$. Write an equation with the expanded volume difference on the left and the stated volume difference on the right. Factor the difference of cubes and find all algebraic roots. Write each nonreal root in the form $a\pm bi\sqrt3$. Give both side lengths.`,
      fields: [
        field("small-side-expression", "Small box side length in terms of L", polynomial("0.3L")),
        field("volume-difference", "Volume difference before setting it equal to 7,784", polynomial("0.973L^3")),
        field("volume-equation", "Equation with the expanded volume difference on the left", polynomial("0.973L^3=7784")),
        field("cube-value", "Value of L cubed", 8000),
        field("quadratic-factor", "Quadratic factor in the difference of cubes", polynomial("L^2+20L+400")),
        field("nonreal-real", "Value of a in the nonreal pair", -10),
        field("nonreal-imaginary", "Value of b in the nonreal pair", 10),
        field("large-side", "Large box side length in inches", 20),
        field("small-side", "Small box side length in inches", near(6)),
      ],
    },
  },
  {
    number: 6,
    title: "Write expressions in quadratic form",
    worked: String.raw`Write each expression in quadratic form, if possible.

### Step 1. Choose $u$ for $4x^{20}+6x^{10}+15$.

The powers $20$ and $10$ are twice and one times $10$. Let $u=2x^{10}$.

$$\begin{aligned}
4x^{20}+6x^{10}+15
&=(2x^{10})^2+3(2x^{10})+15\\
&=u^2+3u+15
\end{aligned}$$

### Step 2. Put $18x^4+180x^8-28$ in standard form.

$$18x^4+180x^8-28=180x^8+18x^4-28$$

The powers $8$ and $4$ are twice and one times $4$. Let $u=6x^4$.

$$\begin{aligned}
180x^8+18x^4-28
&=5(6x^4)^2+3(6x^4)-28\\
&=5u^2+3u-28
\end{aligned}$$

### Step 3. Check whether $9x^6-4x^2-12$ has quadratic form.

The variable powers $6$ and $2$ are not twice and one times the same exponent. No power of $x$ can serve as $u$ for both terms. This expression cannot be written in quadratic form.`,
    guided: {
      prompt: String.raw`Write $10x^4+100x^8-9$ in quadratic form. Put the expression in standard form. Choose the positive square root of the leading term for $u$, and write the resulting polynomial in $u$. Check if $7x^8+3x^3-4$ has quadratic form. Compare the largest exponent to twice the smaller positive exponent.`,
      fields: [
        field("standard-form", "Expanded polynomial", polynomial("100x^8+10x^4-9")),
        { ...field("u-expression", "Expression equal to u", polynomial("10x^4")), hint: "The exponent of x in u is half of the exponent in the leading term." },
        field("quadratic-form", "Expression in u", polynomial("u^2+u-9")),
        field("doubled-exponent", "Twice the smaller positive exponent in the second expression", 6),
        field("largest-exponent", "Largest exponent in the second expression", 8),
        field("companion-result", "Can you use quadratic form for the second expression? Enter yes or no.", "no"),
      ],
    },
    independent: {
      prompt: String.raw`For each expression, write a quadratic form if possible. Use a power of $x$ with coefficient 1 for $u$. If the exponents do not allow this form, use the largest exponent and twice the smaller positive exponent to show why.

1. $9x^8-21x^4+12$

2. $5x^6-2x^2+8$`,
      fields: [
        field("possible-u", "Expression equal to u for the first expression", polynomial("x^4")),
        field("possible-form", "First expression in u", polynomial("9u^2-21u+12")),
        field("doubled-exponent", "Twice the smaller positive exponent in the second expression", 4),
        field("largest-exponent", "Largest exponent in the second expression", 6),
        field("impossible-result", "Can you use quadratic form for the second expression? Enter yes or no.", "no"),
      ],
    },
  },
  {
    number: 7,
    title: "Solve equations in quadratic form",
    worked: String.raw`Solve $8x^4+10x^2-12=0$.

### Step 1. Rewrite the equation in quadratic form.

Let $u=2x^2$. Then $u^2=4x^4$.

$$\begin{aligned}
8x^4+10x^2-12&=0\\
2(2x^2)^2+5(2x^2)-12&=0\\
2u^2+5u-12&=0
\end{aligned}$$

### Step 2. Factor and solve for $u$.

$$\begin{aligned}
(2u-3)(u+4)&=0\\
u=\frac32&\quad\text{or}\quad u=-4
\end{aligned}$$

### Step 3. Replace $u$ with $2x^2$ and solve.

$$\begin{aligned}
2x^2=\frac32&\quad\text{or}\quad 2x^2=-4\\
x^2=\frac34&\quad\text{or}\quad x^2=-2\\
x=\pm\frac{\sqrt3}{2}&\quad\text{or}\quad x=\pm i\sqrt2
\end{aligned}$$

The four solutions are $\frac{\sqrt3}{2}$, $-\frac{\sqrt3}{2}$, $i\sqrt2$, and $-i\sqrt2$.`,
    guided: {
      prompt: String.raw`Solve $16x^4+24x^2-40=0$ in quadratic form. Use the positive square root of the leading term for $u$. Enter the polynomial on the left side of the equation and factor it. Give both real roots and the radicand in the imaginary roots $\pm i\sqrt r$.`,
      fields: [
        { ...field("substitution", "Expression equal to u", polynomial("4x^2")), hint: "Choose u so that its square is the leading term." },
        field("quadratic-form", "Left side of the quadratic equation", polynomial("u^2+6u-40")),
        field("negative-factor", "Factor with the negative u solution", polynomial("u+10")),
        field("positive-factor", "Factor with the positive u solution", polynomial("u-4")),
        field("negative-u", "Negative solution for u", -10),
        field("positive-u", "Positive solution for u", 4),
        field("negative-real-root", "Negative real root", -1),
        field("positive-real-root", "Positive real root", 1),
        field("imaginary-root-radicand", "Radicand in the imaginary pair", near(5 / 2)),
      ],
    },
    independent: {
      prompt: String.raw`Solve $x^4-3x^2-10=0$ in quadratic form. Choose a power of $x$ for $u$. Enter the polynomial on the left side of the equation and factor it. Give the radicands in the real roots $\pm\sqrt r$ and the imaginary roots $\pm i\sqrt s$.`,
      fields: [
        field("substitution", "Expression equal to u", polynomial("x^2")),
        field("quadratic-form", "Left side of the quadratic equation", polynomial("u^2-3u-10")),
        field("negative-factor", "Factor with the negative u solution", polynomial("u+2")),
        field("positive-factor", "Factor with the positive u solution", polynomial("u-5")),
        field("negative-u", "Negative solution for u", -2),
        field("positive-u", "Positive solution for u", 5),
        field("real-root-radicand", "Radicand r in the real pair ±√r", 5),
        field("imaginary-root-radicand", "Radicand in the imaginary pair", 2),
      ],
    },
  },
];
