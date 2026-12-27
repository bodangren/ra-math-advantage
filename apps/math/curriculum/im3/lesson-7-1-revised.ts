import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (
  id: string,
  label: string,
  answer: string | string[] | { polynomial: string },
  hint?: string,
  answerFormat?:
    | "numberSet"
    | "excludedA"
    | "excludedX"
    | "excludedY"
    | "factoredProduct"
    | "variableSet",
) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
  ...(answerFormat ? { answerFormat } : {}),
});

// A difference of squares is nonzero only if both factors are nonzero.
function excludeOpposites(left: string, right: string) {
  return [
    [left, right],
    [right, left],
  ].flatMap(([a, b]) => [
    `${a}≠±${b}`,
    `${a}!=±${b}`,
    `${a}!=+/-${b}`,
    ...["!=", "≠"].flatMap((sign) => [
      `${a}${sign}${b},${a}${sign}-${b}`,
      `${a}${sign}-${b},${a}${sign}${b}`,
      `${a}^2-${b}^2${sign}0`,
      `${a}^2${sign}${b}^2`,
    ]),
  ]);
}

export const lesson71Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Simplify a rational expression",
    worked: String.raw`Simplify $\frac{x^2-2x-24}{2x^3+6x^2-8x}$ and state when the original expression is undefined.

### Step 1. Factor the numerator and denominator.

$$x^2-2x-24=(x+4)(x-6)$$

$$2x^3+6x^2-8x=2x(x^2+3x-4)$$

$$x^2+3x-4=(x+4)(x-1)$$

### Step 2. Cancel the common factor.

$$\frac{(x+4)(x-6)}{2x(x+4)(x-1)}=\frac{x-6}{2x(x-1)}$$

### Step 3. State restrictions from the original denominator.

The original denominator is zero at $x=0,-4,1$. The simplified expression is equivalent to the original only when $x\ne-4,0,1$.

Keep restrictions from the original denominator, even when a factor cancels.`,
    guided: {
      prompt: String.raw`Use Worksheet #4. Simplify $\frac{(x^2-16x+64)(x+2)}{(x^2-64)(x^2-6x-16)}$. Factor each polynomial first. Cancel common factors. Then state every value that makes the original denominator zero.`,
      fields: [
        field(
          "guided-4-factor-numerator",
          "#4 factor the numerator",
          "(x-8)^2(x+2)",
          "Factor the trinomial as a perfect square.",
          "factoredProduct",
        ),
        field(
          "guided-4-factor-denominator",
          "#4 factor both denominator polynomials",
          "(x-8)(x+8)(x-8)(x+2)",
          "Factor the difference of squares and the trinomial.",
          "factoredProduct",
        ),
        field(
          "guided-4-cancel",
          "#4 common factors to cancel",
          "(x-8)^2(x+2)",
          undefined,
          "factoredProduct",
        ),
        field("guided-4-numerator", "#4 reduced numerator", "1"),
        field("guided-4-denominator", "#4 reduced denominator", { polynomial: "x+8" }),
        field(
          "guided-4-restrictions",
          "#4 original denominator restrictions",
          "{-8,-2,8}",
          "Use the factored original denominator.",
          "excludedX",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #6. Simplify $\frac{3y(y-8)(y^2+2y-24)}{15y^2(y^2-12y+32)}$. Factor the remaining polynomials. Give the full common factor, including the common number factor. State all values excluded by the original denominator.`,
      fields: [
        field(
          "independent-6-factor-numerator",
          "#6 factor the quadratic numerator factor",
          "(y+6)(y-4)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-6-factor-denominator",
          "#6 factor the quadratic denominator factor",
          "(y-4)(y-8)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-6-cancel",
          "#6 common factors to cancel",
          "3y(y-8)(y-4)",
          undefined,
          "factoredProduct",
        ),
        field("independent-6-numerator", "#6 reduced numerator", ["y+6", "6+y"]),
        field("independent-6-denominator", "#6 reduced denominator", ["5y", "5*y", "y*5"]),
        field(
          "independent-6-restrictions",
          "#6 original denominator restrictions",
          "{0,4,8}",
          "Use the factored original denominator.",
          "excludedY",
        ),
      ],
    },
  },
  {
    number: 2,
    title: "Simplify by factoring out negative one",
    worked: String.raw`Simplify $\frac{(6x^2-5xy)(x+2y)}{(x+y)(5y-6x)}$.

### Step 1. Factor the common variable from the first numerator factor.

$$6x^2-5xy=x(6x-5y)$$

### Step 2. Rewrite the denominator factor with the opposite order.

$$5y-6x=-(6x-5y)$$

### Step 3. Cancel the common factor and keep the negative sign.

$$\frac{x(6x-5y)(x+2y)}{(x+y)(-(6x-5y))}=-\frac{x(x+2y)}{x+y}$$

The original denominator is zero when $x+y=0$ or $5y-6x=0$. Keep both restrictions after cancellation.`,
    guided: {
      prompt: String.raw`Use Worksheet #7. Simplify $\frac{x^2-5x-14}{28+3x-x^2}$. Factor the numerator and denominator. Rewrite the denominator's sign before canceling. Then give the reduced numerator, denominator, and excluded values.`,
      fields: [
        field(
          "guided-7-factor-numerator",
          "#7 factor the numerator",
          "(x-7)(x+2)",
          "Find two factors whose product is −14 and sum is −5.",
          "factoredProduct",
        ),
        field(
          "guided-7-factor-denominator",
          "#7 factor the denominator",
          "-(x-7)(x+4)",
          "Factor after taking out −1.",
          "factoredProduct",
        ),
        field(
          "guided-7-cancel",
          "#7 common factor with a positive leading coefficient",
          "x-7",
          "Cancel the common factor. Keep the negative sign in the numerator.",
        ),
        field("guided-7-numerator", "#7 reduced numerator", "-(x+2)"),
        field("guided-7-denominator", "#7 reduced denominator", { polynomial: "x+4" }),
        field(
          "guided-7-restrictions",
          "#7 original denominator restrictions",
          "{-4,7}",
          "Use the original denominator before cancellation.",
          "excludedX",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #9. Simplify $\frac{(x-4)(x^2+2x-48)}{(36-x^2)(x^2+4x-32)}$. Factor every polynomial. Rewrite $36-x^2$ so its negative sign is visible. Give the reduced numerator, denominator, and every value excluded by the original denominator.`,
      fields: [
        field(
          "independent-9-factor-quadratic-numerator",
          "#9 factor the quadratic numerator factor",
          "(x+8)(x-6)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-9-factor-difference",
          "#9 factor 36 − x² with its sign",
          "-(x-6)(x+6)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-9-factor-denominator",
          "#9 factor the other denominator factor",
          "(x+8)(x-4)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-9-cancel",
          "#9 common factors with positive leading coefficients",
          "(x-4)(x+8)(x-6)",
          undefined,
          "factoredProduct",
        ),
        field("independent-9-numerator", "#9 reduced numerator", "-1"),
        field("independent-9-denominator", "#9 reduced denominator", { polynomial: "x+6" }),
        field(
          "independent-9-restrictions",
          "#9 original denominator restrictions",
          "{-8,-6,4,6}",
          "Use both factors in the original denominator.",
          "excludedX",
        ),
      ],
    },
  },
  {
    number: 3,
    title: "Multiply and divide rational expressions",
    worked: String.raw`Simplify each expression.

### Part a. Multiply $\frac{3x}{8y}\cdot\frac{12x^2y}{9xy^3}$.

#### Step 1. Multiply the numerators and denominators.

$$\frac{3x}{8y}\cdot\frac{12x^2y}{9xy^3}=\frac{36x^3y}{72xy^4}$$

#### Step 2. Cancel common factors.

$$\frac{36x^3y}{72xy^4}=\frac{x^2}{2y^3}$$

#### Step 3. State the restrictions from the original expression.

The original denominators are $8y$ and $9xy^3$. Therefore, $x\ne0$ and $y\ne0$.

### Part b. Divide $\frac{10d^5}{6cd}\div\frac{30c^3d^2}{4c}$.

#### Step 4. Multiply by the reciprocal of the divisor.

$$\frac{10d^5}{6cd}\cdot\frac{4c}{30c^3d^2}=\frac{40cd^5}{180c^4d^3}$$

#### Step 5. Cancel common factors.

$$\frac{40cd^5}{180c^4d^3}=\frac{2d^2}{9c^3}$$

#### Step 6. State the restrictions from the original expression.

The original denominators are $6cd$ and $4c$. The divisor must also be nonzero, so $30c^3d^2\ne0$. Therefore, $c\ne0$ and $d\ne0$.`,
    guided: {
      prompt: String.raw`Use Worksheet #11 and #13. For #11, simplify $\frac{3ac^3f^3}{8a^2bcf^4}\cdot\frac{12ab^2c}{18ab^3c^2f}$. For #13, simplify $\frac{64a^2b^5}{35b^2c^3f^4}\div\frac{12a^4b^3c}{70abcf^2}$. Factor coefficients and variable powers. For #13, rewrite division as multiplication by the reciprocal before canceling. State the original restrictions.`,
      fields: [
        field(
          "guided-11-product-numerators",
          "#11 multiply the numerators",
          "36a^2b^2c^4f^3",
          "Multiply the number factors. Add exponents for matching variables.",
          "factoredProduct",
        ),
        field(
          "guided-11-product-denominators",
          "#11 multiply the denominators",
          "144a^3b^4c^3f^5",
          undefined,
          "factoredProduct",
        ),
        field("guided-11-numerator", "#11 reduced numerator", "c"),
        field("guided-11-denominator", "#11 reduced denominator", { polynomial: "4ab^2f^2" }),
        field(
          "guided-11-restrictions",
          "#11 variables that cannot be zero",
          "a,b,c,f",
          undefined,
          "variableSet",
        ),
        field(
          "guided-13-reciprocal-numerator",
          "#13 numerator of the reciprocal before cancellation",
          "70abcf^2",
          "Keep the dividend. Invert only the divisor.",
          "factoredProduct",
        ),
        field(
          "guided-13-reciprocal-denominator",
          "#13 denominator of the reciprocal before cancellation",
          "12a^4b^3c",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-13-product-numerators",
          "#13 product numerator before cancellation",
          "4480a^3b^6cf^2",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-13-product-denominators",
          "#13 product denominator before cancellation",
          "420a^4b^5c^4f^4",
          undefined,
          "factoredProduct",
        ),
        field("guided-13-numerator", "#13 reduced numerator", { polynomial: "32b" }),
        field("guided-13-denominator", "#13 reduced denominator", { polynomial: "3ac^3f^2" }),
        field(
          "guided-13-restrictions",
          "#13 variables that cannot be zero",
          "a,b,c,f",
          undefined,
          "variableSet",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #12 and #14. For #12, simplify $\frac{14xy^2z^3}{21w^4x^2z}\cdot\frac{7wxyz}{12w^2y^3z}$. For #14, simplify $\frac{9x^2yz}{5z^4}\div\frac{12x^4y^2}{50xy^4z^2}$. Show the numerator and denominator products. For #14, show the reciprocal step. State the original restrictions.`,
      fields: [
        field(
          "independent-12-product-numerators",
          "#12 multiply the numerators",
          "98w x^2 y^3 z^4",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-12-product-denominators",
          "#12 multiply the denominators",
          "252w^6x^2y^3z^2",
          undefined,
          "factoredProduct",
        ),
        field("independent-12-numerator", "#12 reduced numerator", { polynomial: "7z^2" }),
        field("independent-12-denominator", "#12 reduced denominator", { polynomial: "18w^5" }),
        field(
          "independent-12-restrictions",
          "#12 variables that cannot be zero",
          "w,x,y,z",
          undefined,
          "variableSet",
        ),
        field(
          "independent-14-reciprocal-numerator",
          "#14 numerator of the reciprocal before cancellation",
          "50xy^4z^2",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-14-reciprocal-denominator",
          "#14 denominator of the reciprocal before cancellation",
          "12x^4y^2",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-14-product-numerators",
          "#14 product numerator before cancellation",
          "450x^3y^5z^3",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-14-product-denominators",
          "#14 product denominator before cancellation",
          "60x^4y^2z^4",
          undefined,
          "factoredProduct",
        ),
        field("independent-14-numerator", "#14 reduced numerator", { polynomial: "15y^3" }),
        field("independent-14-denominator", "#14 reduced denominator", { polynomial: "2xz" }),
        field(
          "independent-14-restrictions",
          "#14 variables that cannot be zero",
          "x,y,z",
          undefined,
          "variableSet",
        ),
      ],
    },
  },
  {
    number: 4,
    title: "Multiply and Divide Polynomial Expressions",
    worked: String.raw`A manufacturer compares the top areas of two rectangular planters. The first area is $\frac{x^2+15x+50}{x+2}$. The second area is $\frac{x^2+30x+200}{x+2}$. Find the ratio of the first area to the second area, then simplify.

### Step 1. Write the ratio as division.

$$\frac{x^2+15x+50}{x+2}\div\frac{x^2+30x+200}{x+2}$$

### Step 2. Multiply by the reciprocal of the second expression.

$$\frac{x^2+15x+50}{x+2}\cdot\frac{x+2}{x^2+30x+200}$$

### Step 3. Factor each polynomial.

$$x^2+15x+50=(x+5)(x+10)$$

$$x^2+30x+200=(x+10)(x+20)$$

### Step 4. Cancel common factors.

$$\frac{(x+5)(x+10)}{x+2}\cdot\frac{x+2}{(x+10)(x+20)}=\frac{x+5}{x+20}$$

### Step 5. State the restrictions from the original expression.

The original denominator $x+2$ cannot be zero. The divisor must also be nonzero, so $x^2+30x+200=(x+10)(x+20)$ cannot be zero. The restrictions are $x\ne-20,-10,-2$.

The ratio is $\frac{x+5}{x+20}$ for $x\ne-20,-10,-2$.`,
    guided: {
      prompt: String.raw`Worksheet #17. The first face cream container has area $\frac{16a^2+40a+25}{3a^2-10a-8}$. The second container has area $\frac{4a+5}{a^2-8a+16}$. Write the ratio of the first area to the second area. Factor every polynomial, multiply by the reciprocal, cancel common factors, and give the restrictions from the original expression. Then give the reduced expression.`,
      fields: [
        field(
          "guided-17-factor-first-numerator",
          "#17 factor the first numerator",
          "(4a+5)^2",
          "Look for a perfect square trinomial.",
          "factoredProduct",
        ),
        field(
          "guided-17-factor-first-denominator",
          "#17 factor the first denominator",
          "(3a+2)(a-4)",
          "Find two factors of −24 with sum −10.",
          "factoredProduct",
        ),
        field("guided-17-factor-second-numerator", "#17 factor the second numerator", {
          polynomial: "4a+5",
        }),
        field(
          "guided-17-factor-second-denominator",
          "#17 factor the second denominator",
          "(a-4)^2",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-17-reciprocal-numerator",
          "#17 factored numerator of the reciprocal",
          "(a-4)^2",
          "Keep the first area. Invert only the second area.",
          "factoredProduct",
        ),
        field("guided-17-reciprocal-denominator", "#17 denominator of the reciprocal", {
          polynomial: "4a+5",
        }),
        field(
          "guided-17-cancel",
          "#17 common factors to cancel",
          "(4a+5)(a-4)",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-17-restrictions",
          "#17 restrictions from the original expression",
          "{-5/4,-2/3,4}",
          "Include zeros of the divisor's numerator and zeros of both original denominators.",
          "excludedA",
        ),
        field(
          "guided-17-reduced-numerator",
          "#17 factored reduced numerator",
          "(4a+5)(a-4)",
          undefined,
          "factoredProduct",
        ),
        field("guided-17-reduced-denominator", "#17 reduced denominator", { polynomial: "3a+2" }),
      ],
    },
    independent: {
      prompt: String.raw`Worksheet #18. A cylinder has radius $r$ inches and height 18 inches. Write and simplify the ratio of its surface area to its volume. Write the surface area as a product with its full common factor outside the parentheses. Use $S=2\pi r^2+2\pi rh$ and $V=\pi r^2h$. State the restriction on $r$.`,
      fields: [
        field(
          "independent-18-common-factor",
          "#18 full common factor in the surface area. Type pi for π.",
          ["2*pi*r", "2πr", "2pir", "2π*r"],
        ),
        field("independent-18-surface-factor", "#18 remaining surface area factor", {
          polynomial: "r+18",
        }),
        field("independent-18-volume", "#18 volume with h=18. Type pi for π.", [
          "18*pi*r^2",
          "18πr^2",
          "18pir^2",
          "18π*r^2",
        ]),
        field("independent-18-ratio-numerator", "#18 reduced ratio numerator", {
          polynomial: "r+18",
        }),
        field(
          "independent-18-ratio-denominator",
          "#18 reduced ratio denominator",
          "9r",
          undefined,
          "factoredProduct",
        ),
        field("independent-18-restriction", "#18 physical restriction on the radius", [
          "r>0",
          "0<r",
        ]),
      ],
    },
  },
  {
    number: 5,
    title: "Simplify Complex Fractions",
    worked: String.raw`Simplify

$$\frac{\frac{3x}{x-y}}{\frac{6xy}{4x^2-4y^2}}.$$

### Step 1. Write the complex fraction as division.

$$\frac{3x}{x-y}\div\frac{6xy}{4x^2-4y^2}$$

### Step 2. Multiply by the reciprocal of the divisor.

$$\frac{3x}{x-y}\cdot\frac{4x^2-4y^2}{6xy}$$

### Step 3. Factor the difference of squares.

$$4x^2-4y^2=4(x-y)(x+y)$$

$$\frac{3x}{x-y}\cdot\frac{4(x-y)(x+y)}{6xy}$$

### Step 4. Cancel common factors and simplify.

$$\frac{3x\cdot4(x-y)(x+y)}{(x-y)\cdot6xy}=\frac{2(x+y)}{y}$$

### Step 5. State the restrictions from the original expression.

The original denominators require $x-y\ne0$ and $4x^2-4y^2\ne0$. The divisor must also be nonzero, so $6xy\ne0$. Therefore, $x\ne0$, $y\ne0$, and $x\ne\pm y$.

The reduced expression is $\frac{2(x+y)}{y}$ with those restrictions.`,
    guided: {
      prompt: String.raw`Worksheet #20. Simplify $\frac{\frac{x^2-9}{6x-12}}{\frac{x^2+10x+21}{x^2-x-2}}$. Factor each polynomial. Rewrite the division as multiplication by the reciprocal. State all restrictions from the original expression, then give the reduced result.`,
      fields: [
        field(
          "guided-20-factor-first-numerator",
          "#20 factor x²−9",
          "(x-3)(x+3)",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-20-factor-first-denominator",
          "#20 factor 6x−12",
          "6(x-2)",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-20-factor-second-numerator",
          "#20 factor x²+10x+21",
          "(x+3)(x+7)",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-20-factor-second-denominator",
          "#20 factor x²−x−2",
          "(x-2)(x+1)",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-20-reciprocal-numerator",
          "#20 factored numerator of the reciprocal",
          "(x-2)(x+1)",
          "Factor the divisor, then invert it.",
          "factoredProduct",
        ),
        field(
          "guided-20-reciprocal-denominator",
          "#20 factored denominator of the reciprocal",
          "(x+3)(x+7)",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-20-cancel",
          "#20 common factors to cancel",
          "(x-2)(x+3)",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-20-dividend-denominator-restrictions",
          "#20 values excluded by the dividend denominator",
          "{2}",
          undefined,
          "excludedX",
        ),
        field(
          "guided-20-divisor-denominator-restrictions",
          "#20 values excluded by the divisor denominator",
          "{-1,2}",
          undefined,
          "excludedX",
        ),
        field(
          "guided-20-divisor-zero-restrictions",
          "#20 values that make the divisor zero",
          "{-7,-3}",
          undefined,
          "numberSet",
        ),
        field(
          "guided-20-reduced-numerator",
          "#20 factored reduced numerator",
          "(x-3)(x+1)",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-20-reduced-denominator",
          "#20 factored reduced denominator",
          "6(x+7)",
          undefined,
          "factoredProduct",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Worksheet #23. Simplify $\frac{\frac{x-y}{a+b}}{\frac{x^2-y^2}{b^2-a^2}}$. Factor each difference of squares, multiply by the reciprocal, and cancel common factors. State all restrictions from the original expression.`,
      fields: [
        field(
          "independent-23-factor-a-plus-b",
          "#23 factor b²−a²",
          "(b-a)(b+a)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-23-factor-x",
          "#23 factor x²−y²",
          "(x-y)(x+y)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-23-reciprocal-numerator",
          "#23 factored numerator of the reciprocal",
          "(b-a)(b+a)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-23-reciprocal-denominator",
          "#23 factored denominator of the reciprocal",
          "(x-y)(x+y)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-23-cancel",
          "#23 common factors to cancel",
          "(x-y)(a+b)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-23-divisor-denominator-restriction",
          "#23 restriction from the divisor denominator. Use != for ≠.",
          excludeOpposites("a", "b"),
        ),
        field(
          "independent-23-divisor-nonzero-restriction",
          "#23 restriction because the divisor cannot be zero. Use != for ≠.",
          excludeOpposites("x", "y"),
        ),
        field("independent-23-reduced-numerator", "#23 reduced numerator", { polynomial: "b-a" }),
        field("independent-23-reduced-denominator", "#23 reduced denominator", {
          polynomial: "x+y",
        }),
      ],
    },
  },
];
