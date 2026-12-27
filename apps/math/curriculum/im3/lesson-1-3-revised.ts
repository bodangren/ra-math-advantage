import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

export const lesson13Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Simplify square roots of negative numbers",
    worked: String.raw`Simplify $\sqrt{-294}$.

### Step 1. Factor the radicand.

$$\sqrt{-294}=\sqrt{-1\cdot 7^2\cdot 6}$$

### Step 2. Separate the imaginary unit and the perfect square.

$$\sqrt{-1}\cdot\sqrt{7^2}\cdot\sqrt{6}=i\cdot7\cdot\sqrt{6}$$

### Step 3. Write the result in simplest form.

The only prime factors of $6$ are $2$ and $3$. Neither prime occurs twice, so no perfect square greater than $1$ divides $6$.

$$\boxed{7i\sqrt{6}}$$`,
    guided: {
      prompt: String.raw`Simplify $\sqrt{-108}$. Find the largest perfect square that divides $108$. Write the principal square root of $-1$. Then give the coefficient $k$ and square-free radicand $r$ in $ki\sqrt{r}$.`,
      fields: [
        {
          id: "square-factor",
          label: "Largest perfect square factor of 108",
          hint: "Divide 108 by the perfect squares less than 108. Find the largest one that gives a whole number.",
          answer: 36,
        },
        { id: "imaginary-unit", label: "Principal square root of negative one", answer: "i" },
        { id: "imaginary-coefficient", label: "Positive coefficient k", answer: 6 },
        { id: "radical-factor", label: "Square-free radicand r", answer: 3 },
      ],
    },
    independent: {
      prompt: String.raw`Simplify $\sqrt{-200}$. Report the largest perfect square factor of $200$ and the principal square root of $-1$. Then enter the coefficient $k$ and square-free radicand $r$ in $ki\sqrt{r}$.`,
      fields: [
        { id: "square-factor", label: "Largest perfect square factor of 200", answer: 100 },
        { id: "imaginary-unit", label: "Principal square root of negative one", answer: "i" },
        { id: "imaginary-coefficient", label: "Positive coefficient k", answer: 10 },
        { id: "radical-factor", label: "Square-free radicand r", answer: 2 },
      ],
    },
  },
  {
    number: 2,
    title: "Multiply pure imaginary square roots",
    worked: String.raw`Simplify $\sqrt{-10}\cdot\sqrt{-15}$.

### Step 1. Rewrite each negative square root using $i=\sqrt{-1}$.

$$\sqrt{-10}\cdot\sqrt{-15}=(i\sqrt{10})(i\sqrt{15})$$

### Step 2. Multiply the imaginary units and the radicals.

$$i^2\sqrt{10\cdot15}=i^2\sqrt{150}=-\sqrt{150}$$

### Step 3. Factor out the perfect square and simplify.

$$-\sqrt{25\cdot6}=-5\sqrt{6}$$

### Step 4. State the simplified product.

$$\boxed{-5\sqrt{6}}$$`,
    guided: {
      prompt: String.raw`Simplify $\sqrt{-12}\cdot\sqrt{-10}$. Rewrite each factor in simplest form $ki\sqrt{r}$ by entering its own $k$ and $r$. Enter the value of $i^2$. Then give the signed coefficient $c$ and square-free radicand $s$ in the real product $c\sqrt{s}$.`,
      fields: [
        {
          id: "left-coefficient",
          label: "Coefficient k for the first factor",
          hint: "The first radicand has a factor of 4. Take the square root of 4.",
          answer: 2,
        },
        { id: "left-radicand", label: "Radicand r for the first factor", answer: 3 },
        { id: "right-coefficient", label: "Coefficient k for the second factor", answer: 1 },
        { id: "right-radicand", label: "Radicand r for the second factor", answer: 10 },
        { id: "imaginary-unit-squared", label: "Value of i squared", answer: -1 },
        { id: "real-coefficient", label: "Signed real coefficient c of the product", answer: -2 },
        { id: "radical-factor", label: "Square-free radicand s of the product", answer: 30 },
      ],
    },
    independent: {
      prompt: String.raw`Simplify $\sqrt{-20}\cdot\sqrt{-18}$. Give the coefficient $k$ and radicand $r$ for each rewritten factor $ki\sqrt{r}$. Enter the value of $i^2$. Give the signed coefficient $c$ and square-free radicand $s$ in the final product $c\sqrt{s}$.`,
      fields: [
        { id: "left-coefficient", label: "Coefficient k for the first factor", answer: 2 },
        { id: "left-radicand", label: "Radicand r for the first factor", answer: 5 },
        { id: "right-coefficient", label: "Coefficient k for the second factor", answer: 3 },
        { id: "right-radicand", label: "Radicand r for the second factor", answer: 2 },
        { id: "imaginary-unit-squared", label: "Value of i squared", answer: -1 },
        { id: "real-coefficient", label: "Signed real coefficient c of the product", answer: -6 },
        { id: "radical-factor", label: "Square-free radicand s of the product", answer: 10 },
      ],
    },
  },
  {
    number: 3,
    title: "Solve a quadratic equation with pure imaginary roots",
    worked: String.raw`Solve $x^2+81=0$.

### Step 1. Start with the original equation.

$$x^2+81=0$$

### Step 2. Isolate the squared variable.

$$x^2=-81$$

Subtract $81$ from each side.

### Step 3. Take both square roots.

$$x=\pm\sqrt{-81}$$

### Step 4. Simplify and state both roots.

$$x=\pm9i$$

The roots are $9i$ and $-9i$.

### Step 5. Check both roots in the original equation.

$$ (9i)^2+81=81i^2+81=-81+81=0$$

$$ (-9i)^2+81=81i^2+81=-81+81=0$$`,
    guided: {
      prompt: String.raw`Solve $3x^2+27=0$. Isolate $x^2$ and enter its value. Enter the signed coefficient of $i$ in each root. Check both roots by squaring them and evaluating $3x^2+27$.`,
      fields: [
        {
          id: "isolated-square",
          label: "Value of x squared in the isolated equation",
          hint: "Subtract 27 from both sides, then divide both sides by 3.",
          answer: -9,
        },
        {
          id: "positive-imaginary-root",
          label: "Positive coefficient of i for one root",
          answer: 3,
        },
        {
          id: "negative-imaginary-root",
          label: "Negative coefficient of i for the other root",
          answer: -3,
        },
        {
          id: "root-square-check",
          label: "Value of either root squared when you substitute",
          answer: -9,
        },
        {
          id: "root-check",
          label: "Value of the original left side after substituting either root",
          answer: 0,
        },
      ],
    },
    independent: {
      prompt: String.raw`Solve $5x^2+125=0$. Enter the value of the isolated $x^2$. Give both roots by entering their signed coefficients of $i$. Substitute both roots to check the original equation.`,
      fields: [
        {
          id: "isolated-square",
          label: "Value of x squared in the isolated equation",
          answer: -25,
        },
        {
          id: "positive-imaginary-root",
          label: "Positive coefficient of i for one root",
          answer: 5,
        },
        {
          id: "negative-imaginary-root",
          label: "Negative coefficient of i for the other root",
          answer: -5,
        },
        {
          id: "root-square-check",
          label: "Value of either root squared when you substitute",
          answer: -25,
        },
        {
          id: "root-check",
          label: "Value of the original left side after substituting either root",
          answer: 0,
        },
      ],
    },
  },
  {
    number: 4,
    title: "Find variables by equating complex parts",
    worked: String.raw`Find $x$ and $y$ so that $5x-7+(y+4)i=13+11i$.

### Step 1. Equate the real parts.

$$5x-7=13$$

### Step 2. Solve for $x$.

$$5x=20$$

$$x=4$$

### Step 3. Equate the imaginary coefficients.

$$y+4=11$$

### Step 4. Solve for $y$.

$$y=7$$

### Step 5. Check both parts.

$$5(4)-7=13,\qquad (7+4)i=11i$$`,
    guided: {
      prompt: String.raw`Find $x$ and $y$ so that $9+12i=3x+4yi$. Enter the two equations that match the original real parts and the original coefficients of $i$. Keep the matching expressions as given. Then solve for $x$ and $y$.`,
      fields: [
        {
          id: "real-match",
          label: "Equation that matches the real parts",
          hint: "Write the expression with no i from each side of the original equation.",
          answer: ["3x=9", "9=3x", "3*x=9", "9=3*x"],
        },
        {
          id: "imaginary-match",
          label: "Equation that matches the coefficients of i",
          answer: ["4y=12", "12=4y", "4*y=12", "12=4*y"],
        },
        { id: "x", label: "Value of x", answer: 3 },
        { id: "y", label: "Value of y", answer: 3 },
      ],
    },
    independent: {
      prompt: String.raw`Find $x$ and $y$ so that $5+y+(3x-7)i=9-3i$. Enter both matching equations with their original expressions. Then give the exact values of $x$ and $y$.`,
      fields: [
        {
          id: "real-match",
          label: "Equation that matches the real parts",
          answer: ["5+y=9", "9=5+y", "y+5=9", "9=y+5"],
        },
        {
          id: "imaginary-match",
          label: "Equation that matches the coefficients of i",
          answer: [
            "3x-7=-3",
            "-3=3x-7",
            "-7+3x=-3",
            "-3=-7+3x",
            "3*x-7=-3",
            "-3=3*x-7",
            "-7+3*x=-3",
            "-3=-7+3*x",
          ],
        },
        { id: "x", label: "Value of x", answer: 4 / 3 },
        { id: "y", label: "Value of y", answer: 4 },
      ],
    },
  },
  {
    number: 5,
    title: "Add and subtract complex numbers",
    worked: String.raw`Simplify the textbook difference $(8+3i)-(4-10i)$ and the source worksheet sum $(6+i)+(4-5i)$.

### Step 1. Distribute the subtraction sign in the textbook example.

$$(8+3i)-(4-10i)=8+3i-4+10i$$

### Step 2. Group real parts and imaginary terms.

$$(8-4)+(3+10)i$$

### Step 3. Simplify the difference.

$$\boxed{4+13i}$$

### Step 4. Group like terms in the source sum.

$$(6+i)+(4-5i)=(6+4)+(1-5)i$$

### Step 5. Simplify the sum.

$$\boxed{10-4i}$$`,
    guided: {
      prompt: String.raw`First add $(4+2i)+(7-7i)$. Then subtract $(5-i)-(3-2i)$. Give both results in $a+bi$ form by entering the two signed parts. For the difference, also enter both terms that come from distributing the minus sign to the second number.`,
      fields: [
        {
          id: "sum-real-part",
          label: "Sum: real part",
          hint: "Add the real parts and add the signed coefficients of i.",
          answer: 11,
        },
        { id: "sum-imaginary-coefficient", label: "Sum: signed coefficient of i", answer: -5 },
        {
          id: "distributed-real-part",
          label: "Real term from the second number after distribution",
          hint: "Distribute the minus sign to both terms before combining.",
          answer: -3,
        },
        {
          id: "distributed-imaginary-coefficient",
          label: "Coefficient of i from the second number after distribution",
          answer: 2,
        },
        { id: "difference-real-part", label: "Difference: real part", answer: 2 },
        {
          id: "difference-imaginary-coefficient",
          label: "Difference: signed coefficient of i",
          answer: 1,
        },
      ],
    },
    independent: {
      prompt: String.raw`First add $(6-3i)+(4-2i)$. Then subtract $(-11+4i)-(1-5i)$. Give both results in $a+bi$ form by entering the two signed parts. For the difference, also enter both terms that come from distributing the minus sign to the second number.`,
      fields: [
        { id: "sum-real-part", label: "Sum: real part", answer: 10 },
        { id: "sum-imaginary-coefficient", label: "Sum: signed coefficient of i", answer: -5 },
        {
          id: "distributed-real-part",
          label: "Real term from the second number after distribution",
          answer: -1,
        },
        {
          id: "distributed-imaginary-coefficient",
          label: "Coefficient of i from the second number after distribution",
          answer: 5,
        },
        { id: "difference-real-part", label: "Difference: real part", answer: -12 },
        {
          id: "difference-imaginary-coefficient",
          label: "Difference: signed coefficient of i",
          answer: 9,
        },
      ],
    },
  },
  {
    number: 6,
    title: "Multiply complex numbers and find voltage",
    worked: String.raw`Multiply $(2+3i)(4-i)$. Then find the circuit voltage when the current is $3+2j$ amperes and the impedance is $7-5j$ ohms. In this application $j$ denotes the imaginary unit, so $j^2=-1$.

### Step 1. Use the distributive property for the complex product.

$$(2+3i)(4-i)=2(4)+2(-i)+3i(4)+3i(-i)$$

### Step 2. Multiply each term.

$$=8-2i+12i-3i^2$$

### Step 3. Use $i^2=-1$ and combine like terms.

$$=8+10i+3=11+10i$$

### Step 4. State the generic product.

$$\boxed{(2+3i)(4-i)=11+10i}$$

### Step 5. Write the voltage model and substitute the source values.

$$V=CI=(3+2j)(7-5j)$$

$$=3(7)+3(-5j)+2j(7)+2j(-5j)$$

### Step 6. Multiply, use $j^2=-1$, and combine terms.

$$=21-15j+14j-10j^2=21-j+10=31-j$$

### Step 7. State the voltage with units.

$$\boxed{V=31-j\text{ volts}}$$`,
    guided: {
      prompt: String.raw`Multiply $(4+2i)(3-i)$. Enter the four products as coefficients, the value of $i^2$, and the two parts of the result.

Use $V=CI$ for a circuit with current $C=1+2j$ amperes and impedance $I=3-j$ ohms. Multiply the current by the impedance. Enter the four products as coefficients and the value of $j^2$. Give the two parts of the voltage in volts.`,
      fields: [
        {
          id: "product-real-term",
          label: "Product: coefficient of real term",
          hint: "Multiply each term in the first factor by each term in the second factor.",
          answer: 12,
        },
        {
          id: "product-first-imaginary-term",
          label: "Product: coefficient of i from real then imaginary",
          answer: -4,
        },
        {
          id: "product-second-imaginary-term",
          label: "Product: coefficient of i from imaginary then real",
          answer: 6,
        },
        { id: "product-square-term", label: "Product: coefficient of i²-term", answer: -2 },
        { id: "i-square", label: "Value of i²", answer: -1 },
        { id: "real-part", label: "Generic product: real part after combining", answer: 14 },
        {
          id: "imaginary-coefficient",
          label: "Generic product: signed coefficient of i after combining",
          answer: 2,
        },
        {
          id: "voltage-real-term",
          label: "Voltage product: coefficient of real term",
          hint: "Put the current in the first factor and the impedance in the second factor.",
          answer: 3,
        },
        {
          id: "voltage-first-imaginary-term",
          label: "Voltage product: coefficient of j from real then imaginary",
          answer: -1,
        },
        {
          id: "voltage-second-imaginary-term",
          label: "Voltage product: coefficient of j from imaginary then real",
          answer: 6,
        },
        { id: "voltage-square-term", label: "Voltage product: coefficient of j²-term", answer: -2 },
        { id: "j-square", label: "Value of j²", answer: -1 },
        { id: "voltage-real-part", label: "Real part of voltage in volts", answer: 5 },
        {
          id: "voltage-imaginary-coefficient",
          label: "Signed coefficient of j in voltage in volts",
          answer: 5,
        },
      ],
    },
    independent: {
      prompt: String.raw`Multiply $(5-2i)(4-i)$. Enter the four products as coefficients, the value of $i^2$, and the two parts of the result.

Find the voltage when the current is $C=2+j$ amperes and the impedance is $I=4+3j$ ohms. Use $V=CI$. Enter the four products as coefficients and the value of $j^2$. Give the two parts of the voltage in volts.`,
      fields: [
        { id: "product-real-term", label: "Product: coefficient of real term", answer: 20 },
        {
          id: "product-first-imaginary-term",
          label: "Product: coefficient of i from real then imaginary",
          answer: -5,
        },
        {
          id: "product-second-imaginary-term",
          label: "Product: coefficient of i from imaginary then real",
          answer: -8,
        },
        { id: "product-square-term", label: "Product: coefficient of i²-term", answer: 2 },
        { id: "i-square", label: "Value of i²", answer: -1 },
        { id: "real-part", label: "Generic product: real part after combining", answer: 18 },
        {
          id: "imaginary-coefficient",
          label: "Generic product: signed coefficient of i after combining",
          answer: -13,
        },
        { id: "voltage-real-term", label: "Voltage product: coefficient of real term", answer: 8 },
        {
          id: "voltage-first-imaginary-term",
          label: "Voltage product: coefficient of j from real then imaginary",
          answer: 6,
        },
        {
          id: "voltage-second-imaginary-term",
          label: "Voltage product: coefficient of j from imaginary then real",
          answer: 4,
        },
        { id: "voltage-square-term", label: "Voltage product: coefficient of j²-term", answer: 3 },
        { id: "j-square", label: "Value of j²", answer: -1 },
        { id: "voltage-real-part", label: "Real part of voltage in volts", answer: 5 },
        {
          id: "voltage-imaginary-coefficient",
          label: "Signed coefficient of j in voltage in volts",
          answer: 10,
        },
      ],
    },
  },
  {
    number: 7,
    title: "Divide complex numbers by rationalizing the denominator",
    worked: String.raw`Simplify $\frac{5i}{3+2i}$.

### Step 1. Multiply by the conjugate of the denominator over itself.

$$\frac{5i}{3+2i}\cdot\frac{3-2i}{3-2i}$$

The conjugate of $3+2i$ is $3-2i$.

### Step 2. Multiply the numerator and denominator.

$$\frac{15i-10i^2}{9-4i^2}$$

### Step 3. Replace $i^2$ with $-1$ and simplify.

$$\frac{15i+10}{9+4}=\frac{10+15i}{13}$$

### Step 4. Write the quotient in $a+bi$ form.

$$\boxed{\frac{10}{13}+\frac{15}{13}i}$$`,
    guided: {
      prompt: String.raw`Simplify $\frac{2i}{-4+3i}$. Multiply the numerator and denominator by the denominator's complex conjugate. Enter both the real part and signed imaginary coefficient of the conjugate. Then enter the real numerator, signed imaginary numerator, and positive real denominator before reducing. Enter the exact reduced real part and signed coefficient of i in the quotient as fractions.`,
      fields: [
        {
          id: "conjugate-real-part",
          label: "Real part of the conjugate",
          hint: "Keep the denominator's real part and change the sign of its imaginary coefficient.",
          answer: -4,
        },
        {
          id: "conjugate-imaginary-coefficient",
          label: "Signed imaginary coefficient of the conjugate",
          hint: "Change the sign of the denominator's imaginary coefficient.",
          answer: -3,
        },
        {
          id: "real-numerator",
          label: "Real numerator after multiplying by the conjugate",
          answer: 6,
        },
        {
          id: "imaginary-numerator",
          label: "Signed imaginary numerator after multiplying by the conjugate",
          answer: -8,
        },
        { id: "real-denominator", label: "Positive real denominator before reducing", answer: 25 },
        { id: "real-part", label: "Reduced real part of quotient", answer: "6/25" },
        { id: "imaginary-coefficient", label: "Reduced signed coefficient of i", answer: "-8/25" },
      ],
    },
    independent: {
      prompt: String.raw`Simplify $\frac{4i}{1-2i}$. Multiply the numerator and denominator by the denominator's complex conjugate. Enter both the real part and signed imaginary coefficient of the conjugate. Then enter the real numerator, signed imaginary numerator, and positive real denominator before reducing. Enter the exact reduced real part and signed coefficient of i in the quotient as fractions.`,
      fields: [
        { id: "conjugate-real-part", label: "Real part of the conjugate", answer: 1 },
        {
          id: "conjugate-imaginary-coefficient",
          label: "Signed imaginary coefficient of the conjugate",
          answer: 2,
        },
        {
          id: "real-numerator",
          label: "Real numerator after multiplying by the conjugate",
          answer: -8,
        },
        {
          id: "imaginary-numerator",
          label: "Signed imaginary numerator after multiplying by the conjugate",
          answer: 4,
        },
        { id: "real-denominator", label: "Positive real denominator before reducing", answer: 5 },
        { id: "real-part", label: "Reduced real part of quotient", answer: "-8/5" },
        { id: "imaginary-coefficient", label: "Reduced signed coefficient of i", answer: "4/5" },
      ],
    },
  },
];
