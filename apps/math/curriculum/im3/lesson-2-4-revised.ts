import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";

const polynomial = (expression: string) => ({ polynomial: expression });

type DivisionPractice = {
  expression: string;
  leadingCoefficient?: number;
  root: number;
  coefficients: number[];
  products: number[];
  bottom: number[];
  quotient: string;
  normalizedRemainder: number;
  remainder: number;
  productConstant: number;
  verification: string;
  hint?: string;
};

const numericAnswer = (value: number) =>
  Number.isInteger(value) ? value : { value, tolerance: 1e-6 };

export function syntheticPractice(problem: DivisionPractice): Lesson11Practice {
  const fields: Lesson11Practice["fields"] = [
    ...(problem.leadingCoefficient
      ? [{ id: "normalization", label: "Number used to make the divisor monic", answer: problem.leadingCoefficient }] : []),
    { id: "root", label: "Synthetic value a", answer: numericAnswer(problem.root), ...(problem.hint ? { hint: problem.hint } : {}) },
    ...problem.coefficients.map((answer, index) => ({
      id: `coefficient-${index}`,
      label: `${problem.leadingCoefficient ? "Normalized dividend" : "Dividend"} coefficient c${index}`,
      answer: numericAnswer(answer),
    })),
    ...problem.products.map((answer, index) => ({
      id: `product-${index}`,
      label: `Product ${index + 1}: synthetic value times the previous bottom entry`,
      answer: numericAnswer(answer),
    })),
    ...problem.bottom.map((answer, index) => ({
      id: `bottom-${index}`,
      label: index === 0 ? "First bottom entry: brought-down coefficient" : `Bottom entry ${index + 1}: coefficient plus product`,
      answer: numericAnswer(answer),
    })),
    { id: "quotient", label: "Expanded quotient", answer: { polynomial: problem.quotient } },
    ...(problem.leadingCoefficient
      ? [{ id: "normalized-remainder", label: "Remainder from the normalized synthetic division", answer: numericAnswer(problem.normalizedRemainder) }] : []),
    { id: "remainder", label: "Remainder for the original divisor", answer: numericAnswer(problem.remainder) },
    { id: "excluded", label: "Value excluded by the original divisor", answer: numericAnswer(problem.root) },
    { id: "product-constant", label: "Constant term of the quotient times the original divisor", answer: numericAnswer(problem.productConstant) },
    { id: "verification", label: "Quotient times the original divisor, plus the remainder", answer: { polynomial: problem.verification } },
  ];

  return {
    prompt: String.raw`Divide using synthetic division.

$$${problem.expression}$$

Enter the synthetic value, coefficient row, products, and bottom row. If the divisor is nonmonic, divide the dividend and the divisor by its leading coefficient before you start. Record both remainders. Give the expanded quotient, the original remainder, and the excluded value. Check your result by multiplying the quotient by the original divisor and adding the original remainder.`,
    fields,
    table: {
      rows: [
        { input: "Synthetic value", fieldId: "root" },
        ...problem.coefficients.map((_, index) => ({ input: `Input coefficient ${index + 1}`, fieldId: `coefficient-${index}` })),
        ...problem.products.map((_, index) => ({ input: `Multiply step ${index + 1}`, fieldId: `product-${index}` })),
        ...problem.bottom.map((_, index) => ({ input: index === 0 ? "Bring down" : `Add step ${index}`, fieldId: `bottom-${index}` })),
      ],
    },
  };
}

export const lesson24Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Divide a polynomial by a monomial",
    worked: String.raw`Simplify $(24a^4b^3+18a^2b^2-30ab^3)(6ab)^{-1}$.

### Step 1. Rewrite the negative exponent as division.

$$\begin{aligned}
&(24a^4b^3+18a^2b^2-30ab^3)(6ab)^{-1}\\
&=\frac{24a^4b^3+18a^2b^2-30ab^3}{6ab}
\end{aligned}$$

The original expression is defined only when $6ab\ne0$, so $a\ne0$ and $b\ne0$.

### Step 2. Divide each term by $6ab$.

$$\frac{24a^4b^3}{6ab}=4a^{4-1}b^{3-1}=4a^3b^2$$

$$\frac{18a^2b^2}{6ab}=3a^{2-1}b^{2-1}=3ab$$

$$\frac{-30ab^3}{6ab}=-5a^{1-1}b^{3-1}=-5b^2$$

### Step 3. Combine the three quotients.

$$\boxed{4a^3b^2+3ab-5b^2,\quad a\ne0,\ b\ne0}$$`,
    guided: {
      prompt: String.raw`Simplify $(9x^9y^5+21x^4y^4-12x^3y^2)\div(3x^2y^2)$. Divide each term by the monomial. Enter the three term quotients, the simplified polynomial, and the restrictions from the original divisor.`,
      fields: [
        {
          id: "first-term",
          label: "First term quotient",
          answer: polynomial("3x^7y^3"),
          hint: "Divide the coefficients. Subtract exponents for matching variables.",
        },
        { id: "second-term", label: "Second term quotient", answer: polynomial("7x^2y^2") },
        { id: "third-term", label: "Third term quotient", answer: polynomial("-4x") },
        { id: "simplified", label: "Simplified polynomial", answer: polynomial("3x^7y^3+7x^2y^2-4x") },
        { id: "excluded-x", label: "Excluded value of x", answer: 0 },
        { id: "excluded-y", label: "Excluded value of y", answer: 0 },
      ],
    },
    independent: {
      prompt: String.raw`Simplify $(4a^2h^2-8a^3h+3a^4)\div(2a^2)$. Divide each term by the monomial. Enter the three term quotients, the simplified polynomial, and the restriction from the original divisor.`,
      fields: [
        { id: "first-term", label: "First term quotient", answer: polynomial("2h^2") },
        { id: "second-term", label: "Second term quotient", answer: polynomial("-4ah") },
        { id: "third-term", label: "Third term quotient", answer: polynomial("3/2a^2") },
        { id: "simplified", label: "Simplified polynomial", answer: polynomial("2h^2-4ah+3/2a^2") },
        { id: "excluded-a", label: "Excluded value of a", answer: 0 },
      ],
    },
  },
  {
    number: 2,
    title: "Divide a polynomial by a binomial",
    worked: String.raw`Find $(x^2-5x-36)\div(x+4)$.

### Step 1. Divide the leading terms.

$$\frac{x^2}{x}=x$$

Write $x$ as the first quotient term. Multiply $x(x+4)=x^2+4x$, then subtract.

$$\begin{array}{r|l}
 &x\\
x+4&x^2-5x-36\\
&-(x^2+4x)\\
\hline
&-9x-36
\end{array}$$

### Step 2. Divide the new leading term and subtract again.

$$\frac{-9x}{x}=-9$$

Multiply $-9(x+4)=-9x-36$. Subtract to get remainder $0$.

$$\begin{array}{r|l}
&x-9\\
x+4&x^2-5x-36\\
&-(x^2+4x)\\
\hline
&-9x-36\\
&-(-9x-36)\\
\hline
&0
\end{array}$$

### Step 3. State the quotient, remainder, restriction, and check.

$$q(x)=x-9,\qquad r=0,\qquad x\ne-4$$

The original quotient is undefined at $x=-4$. Recompose the dividend:

$$x^2-5x-36=(x+4)(x-9)+0$$

This identity confirms the quotient and remainder for every allowed input.`,
    guided: {
      prompt: String.raw`Use polynomial long division to simplify $(x^2+6x-112)\div(x-8)$. Enter the first quotient term and the first product to subtract. Enter the row after you subtract and bring down the constant. Enter the second quotient term and the second product to subtract. Give the remainder, the expanded quotient and the excluded value of the variable.`,
      fields: [
        {
          id: "first-term",
          label: "First quotient term",
          answer: polynomial("x"),
          hint: "Divide the leading term of the dividend by the leading term of the divisor.",
        },
        { id: "first-product", label: "First product to subtract", answer: polynomial("x^2-8x") },
        { id: "first-row", label: "Row after subtraction and bringing down the constant", answer: polynomial("14x-112") },
        { id: "second-term", label: "Second quotient term", answer: polynomial("14") },
        { id: "second-product", label: "Second product to subtract", answer: polynomial("14x-112") },
        { id: "remainder", label: "Remainder", answer: 0 },
        { id: "quotient", label: "Expanded quotient q(x)", answer: polynomial("x+14") },
        { id: "restriction", label: "Excluded value of x", answer: 8 },
      ],
    },
    independent: {
      prompt: String.raw`Use polynomial long division to simplify $(n^2+7n+10)\div(n+5)$. Enter the first quotient term and the first product to subtract. Enter the row after you subtract and bring down the constant. Enter the second quotient term and the second product to subtract. Give the remainder, the expanded quotient and the excluded value of the variable.`,
      fields: [
        { id: "first-term", label: "First quotient term", answer: polynomial("n") },
        { id: "first-product", label: "First product to subtract", answer: polynomial("n^2+5n") },
        { id: "first-row", label: "Row after subtraction and bringing down the constant", answer: polynomial("2n+10") },
        { id: "second-term", label: "Second quotient term", answer: polynomial("2") },
        { id: "second-product", label: "Second product to subtract", answer: polynomial("2n+10") },
        { id: "remainder", label: "Remainder", answer: 0 },
        { id: "quotient", label: "Expanded quotient q(n)", answer: polynomial("n+2") },
        { id: "restriction", label: "Excluded value of n", answer: -5 },
      ],
    },
  },
  {
    number: 3,
    title: "Divide a polynomial with a nonzero remainder",
    worked: String.raw`Find $(3z^3-14z^2-7z+3)\div(z-5)$.

### Step 1. Divide the leading terms, multiply, subtract, and bring down the next term.

$$\frac{3z^3}{z}=3z^2,\qquad 3z^2(z-5)=3z^3-15z^2$$

$$\begin{array}{r|l}
&3z^2\\
z-5&3z^3-14z^2-7z+3\\
&-(3z^3-15z^2)\\
\hline
&z^2-7z
\end{array}$$

### Step 2. Continue with the new leading term.

$$\frac{z^2}{z}=z,\qquad z(z-5)=z^2-5z$$

Subtract $z^2-5z$ from $z^2-7z$ to get $-2z$. Bring down $+3$ to get $-2z+3$.

### Step 3. Find the last quotient term and the remainder.

$$\frac{-2z}{z}=-2,\qquad -2(z-5)=-2z+10$$

Subtract $-2z+10$ from $-2z+3$. The remainder is $-7$.

$$\begin{array}{r|l}
&3z^2+z-2\\
z-5&3z^3-14z^2-7z+3\\
&-(3z^3-15z^2)\\
\hline
&z^2-7z\\
&-(z^2-5z)\\
\hline
&-2z+3\\
&-(-2z+10)\\
\hline
&-7
\end{array}$$

### Step 4. State the quotient and check by recomposition.

$$q(z)=3z^2+z-2,\qquad r=-7,\qquad z\ne5$$

Write the original division as $3z^2+z-2-\frac{7}{z-5}$. The expression is undefined at $z=5$. Recompose the dividend.

$$\begin{aligned}
3z^3-14z^2-7z+3\\
=(z-5)(3z^2+z-2)-7
\end{aligned}$$

This identity confirms the quotient and remainder for every allowed input.`,
    guided: {
      prompt: String.raw`Use polynomial long division to simplify $(-4x^3+5x^2-2x-9)\div(x-2)$. Enter each quotient term, the product subtracted at each step, each new row after subtraction and bringing down the next term, the expanded quotient, the remainder, and the restriction from the original divisor.`,
      fields: [
        {
          id: "first-term",
          label: "First quotient term",
          answer: polynomial("-4x^2"),
          hint: "Divide the leading terms, including their signs, before multiplying by the divisor.",
        },
        { id: "first-product", label: "First product to subtract", answer: polynomial("-4x^3+8x^2") },
        { id: "first-row", label: "Row after subtraction and bringing down the next term", answer: polynomial("-3x^2-2x") },
        { id: "second-term", label: "Second quotient term", answer: polynomial("-3x") },
        { id: "second-product", label: "Second product to subtract", answer: polynomial("-3x^2+6x") },
        { id: "second-row", label: "Row after subtraction and bringing down the constant", answer: polynomial("-8x-9") },
        { id: "third-term", label: "Third quotient term", answer: polynomial("-8") },
        { id: "third-product", label: "Third product to subtract", answer: polynomial("-8x+16") },
        { id: "remainder", label: "Remainder", answer: -25 },
        { id: "quotient", label: "Expanded quotient q(x)", answer: polynomial("-4x^2-3x-8") },
        { id: "restriction", label: "Excluded value of x", answer: 2 },
      ],
    },
    independent: {
      prompt: String.raw`Use polynomial long division to simplify $(2t^2+13t+15)\div(t+6)$. Enter each quotient term, the product subtracted at each step, the new row after subtraction and bringing down the next term, the expanded quotient, the remainder, and the restriction from the original divisor.`,
      fields: [
        { id: "first-term", label: "First quotient term", answer: polynomial("2t") },
        { id: "first-product", label: "First product to subtract", answer: polynomial("2t^2+12t") },
        { id: "first-row", label: "Row after subtraction and bringing down the constant", answer: polynomial("t+15") },
        { id: "second-term", label: "Second quotient term", answer: polynomial("1") },
        { id: "second-product", label: "Second product to subtract", answer: polynomial("t+6") },
        { id: "remainder", label: "Remainder", answer: 9 },
        { id: "quotient", label: "Expanded quotient q(t)", answer: polynomial("2t+1") },
        { id: "restriction", label: "Excluded value of t", answer: -6 },
      ],
    },
  },
  {
    number: 4,
    title: "Divide polynomials using synthetic division",
    worked: String.raw`Divide $(3x^3-2x^2-53x-60)$ by $(x+3)$.

### Step 1. Write the coefficients and the synthetic value.

Because $x+3=x-(-3)$, use $a=-3$. The dividend has coefficients $3,-2,-53,-60$.

### Step 2. Bring down the first coefficient.

$$
\begin{array}{r|rrrr}
-3 & 3 & -2 & -53 & -60 \\
   &   &    &     &     \\
\hline
   & 3 &    &     &
\end{array}
$$

### Step 3. Multiply by $-3$ and add each product to the next coefficient.

$$
\begin{array}{r|rrrr}
-3 & 3 & -2 & -53 & -60 \\
   &   & -9 & 33 & 60 \\
\hline
   & 3 & -11 & -20 & 0
\end{array}
$$

The products are $3(-3)=-9$, $(-11)(-3)=33$, and $(-20)(-3)=60$. The bottom entries are $3$, $-2+(-9)=-11$, $-53+33=-20$, and $-60+60=0$.

### Step 4. Read the quotient and remainder.

The first three bottom entries are the quotient coefficients. The final entry is the remainder.

$$\boxed{3x^2-11x-20}$$

The remainder is $0$.

The original division excludes $x=-3$.

### Step 5. Verify with the original divisor.

$$\begin{aligned}
&(x+3)(3x^2-11x-20)\\
&=3x^3-2x^2-53x-60
\end{aligned}$$`,
    guided: syntheticPractice({
      expression: String.raw`(3v^2-7v-10)\div(v-4)`,
      root: 4,
      coefficients: [3, -7, -10],
      products: [12, 20],
      bottom: [3, 5, 10],
      quotient: "3v+5",
      normalizedRemainder: 10,
      remainder: 10,
      productConstant: -20,
      verification: "3v^2-7v-10",
      hint: "Use the value that makes the divisor zero.",
    }),
    independent: syntheticPractice({
      expression: String.raw`(y^3+6)\div(y+2)`,
      root: -2,
      coefficients: [1, 0, 0, 6],
      products: [-2, 4, -8],
      bottom: [1, -2, 4, -2],
      quotient: "y^2-2y+4",
      normalizedRemainder: -2,
      remainder: -2,
      productConstant: 8,
      verification: "y^3+6",
    }),
  },
  {
    number: 5,
    title: "Use synthetic division with a nonmonic divisor",
    worked: String.raw`Divide $(4x^4-37x^2+4x+9)$ by $(2x-1)$.

### Step 1. Make the divisor monic by dividing the dividend and divisor by 2.

$$\frac{4x^4-37x^2+4x+9}{2x-1}
=\frac{2x^4-\frac{37}{2}x^2+2x+\frac92}{x-\frac12}$$

Insert a zero coefficient for the missing $x^3$ term. The normalized coefficients are $2,0,-\frac{37}{2},2,\frac92$. Use $a=\frac12$.

### Step 2. Bring down the first coefficient, then multiply and add.

$$
\begin{array}{r|rrrrr}
\frac12 & 2 & 0 & -\frac{37}{2} & 2 & \frac92 \\
         &   & 1 & \frac12 & -9 & -\frac72 \\
\hline
         & 2 & 1 & -18 & -7 & 1
\end{array}
$$

### Step 3. Read the quotient and normalized remainder.

The quotient is $2x^3+x^2-18x-7$. The remainder for the normalized division is $1$.

### Step 4. Convert to the original divisor.

The original divisor is twice the normalized divisor. The quotient stays the same, and the original remainder is $2(1)=2$.

$$\boxed{2x^3+x^2-18x-7+\frac{2}{2x-1}}$$

The original division excludes $x=\frac12$.

### Step 5. Verify with the original divisor.

$$\begin{aligned}
&(2x-1)(2x^3+x^2-18x-7)+2\\
&=4x^4-37x^2+4x+9
\end{aligned}$$`,
    guided: syntheticPractice({
      expression: String.raw`(2x^3-x^2-18x+32)\div(2x-6)`,
      leadingCoefficient: 2,
      root: 3,
      coefficients: [1, -0.5, -9, 16],
      products: [3, 7.5, -4.5],
      bottom: [1, 2.5, -1.5, 11.5],
      quotient: "x^2+5/2x-3/2",
      normalizedRemainder: 11.5,
      remainder: 23,
      productConstant: 9,
      verification: "2x^3-x^2-18x+32",
      hint: "Divide both polynomials by the leading coefficient of the divisor. Use the same factor to recover the original remainder.",
    }),
    independent: syntheticPractice({
      expression: String.raw`(4p^3-p^2+2p)\div(3p-1)`,
      leadingCoefficient: 3,
      root: 1 / 3,
      coefficients: [4 / 3, -1 / 3, 2 / 3, 0],
      products: [4 / 9, 1 / 27, 19 / 27],
      bottom: [4 / 3, 1 / 9, 19 / 27, 19 / 81],
      quotient: "4/3p^2+1/9p+19/27",
      normalizedRemainder: 19 / 81,
      remainder: 19 / 27,
      productConstant: -19 / 27,
      verification: "4p^3-p^2+2p",
    }),
  },
];
