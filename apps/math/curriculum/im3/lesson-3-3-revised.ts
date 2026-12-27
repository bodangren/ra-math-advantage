import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const polynomial = (expression: string) => ({ polynomial: expression });

const polyField = (id: string, label: string, expression: string, hint?: string) => ({
  id,
  label,
  answer: polynomial(expression),
  ...(hint ? { hint } : {}),
});

const textField = (id: string, label: string, answer: string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

/** Source: Reveal IM3 printed pp. 131–132, Examples 1–2 and Check; Int3_0303, Exercises 6, 9, and 10. */
export const lesson33Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Prove polynomial identities by simplifying one side",
    worked: String.raw`Prove $x^3-y^3=(x-y)(x^2+xy+y^2)$ by simplifying the right side.

### Step 1. Start with the right side and distribute each term.

$$\begin{aligned}
&x(x^2)+x(xy)+x(y^2)\\
&=x^3+x^2y+xy^2
\end{aligned}$$

$$\begin{aligned}
&-y(x^2)-y(xy)-y(y^2)\\
&=-x^2y-xy^2-y^3
\end{aligned}$$

There are six distributed terms.

### Step 2. Reorder the terms to show the two cancellations.

$$x^3+(x^2y-x^2y)+(xy^2-xy^2)-y^3$$

The terms $+x^2y$ and $-x^2y$ cancel. The terms $+xy^2$ and $-xy^2$ cancel.

### Step 3. Simplify the right side.

$$x^3-y^3$$

The simplified right side equals the left side for all $x$ and $y$. Therefore, the equation is a polynomial identity.`,
    guided: {
      prompt: String.raw`Prove $x^4-y^4=(x-y)(x+y)(x^2+y^2)$ by simplifying the right side. First multiply the two linear factors. Then use the resulting factor with $x^2+y^2$ and enter its four products. Use these reason names for the proof steps: difference of squares, distributive property, and combine like terms.`,
      fields: [
        polyField("factor-difference", "Product of the two linear factors", "x^2-y^2", "The factors have opposite signs on the y term."),
        textField("reason-difference", "Reason for the first rewrite", ["difference of squares"]),
        polyField("first-product", "Product of the first term of each factor", "x^4"),
        polyField("second-product", "Product of the first term and the second term", "x^2y^2"),
        polyField("third-product", "Product of the second term and the first term", "-x^2y^2"),
        polyField("fourth-product", "Product of the second term of each factor", "-y^4"),
        textField("reason-distribute", "Reason for the product expansion", ["distributive property", "distribution"]),
        polyField("simplified-right", "Simplified right side", "x^4-y^4"),
        textField("reason-cancel", "Reason for the final simplification", ["combine like terms and cancel", "combine like terms", "cancel like terms"]),
        textField("conclusion", "Does the simplified right side equal the left for all x and y? Enter yes or no.", ["yes"]),
      ],
    },
    independent: {
      prompt: String.raw`Prove the sum-of-cubes identity $x^3+y^3=(x+y)(x^2-xy+y^2)$ by simplifying the right side. Enter the three terms that come from each term of $x+y$. Identify both monomials that cancel. Then enter the simplified right side and decide if the equation holds for all $x$ and $y$.`,
      fields: [
        polyField("terms-from-x", "Three products from distributing x", "x^3-x^2y+xy^2"),
        polyField("terms-from-y", "Three products from distributing y", "x^2y-xy^2+y^3"),
        polyField("first-cancellation", "Canceled monomial with higher power of x, without the sign", "x^2y"),
        polyField("second-cancellation", "Other canceled monomial, without the sign", "xy^2"),
        polyField("simplified-sum", "Simplified right side", "x^3+y^3"),
        textField("identity-reason", "Does the equation hold for all x and y? Enter yes or no.", ["yes"]),
      ],
    },
  },
  {
    number: 2,
    title: "Use polynomial identities to prove geometric claims",
    worked: String.raw`Pedro claims that positive integers $x$ and $y$ with $x>y$ produce a right triangle with legs $x^2-y^2$ and $2xy$ and hypotenuse $x^2+y^2$. Prove the claim.

| Triangle side | Length |
| --- | --- |
| First leg | $x^2-y^2$ |
| Second leg | $2xy$ |
| Proposed hypotenuse | $x^2+y^2$ |

### Step 1. Check that the three lengths are positive.

Because $x>y>0$, $x^2-y^2>0$. Also, $2xy>0$ and $x^2+y^2>0$.

### Step 2. Use the Pythagorean relationship.

For a right triangle, the sum of the squares of the legs must equal the square of the hypotenuse.

$$\begin{aligned}
\text{Left side}&=(x^2-y^2)^2+(2xy)^2\\
&=x^4-2x^2y^2+y^4+4x^2y^2\\
&=x^4+2x^2y^2+y^4
\end{aligned}$$

$$\begin{aligned}
\text{Right side}&=(x^2+y^2)^2\\
&=x^4+2x^2y^2+y^4
\end{aligned}$$

The two sides simplify to the same expression, so this equation is a polynomial identity.

### Step 3. Apply the converse of the Pythagorean Theorem.

Three positive lengths that satisfy $a^2+b^2=c^2$ form a right triangle. Therefore, Pedro's method works for every pair of positive integers with $x>y$.`,
    guided: {
      prompt: String.raw`Aponi claims that a square with side length $3x+y$ has area $9x^2+6xy+y^2$ for positive integers $x$ and $y$. The four tiles are shown below. Enter each tile area and their sum. Write the square of the full side length and expand it. Compare your two expressions to check the identity.

| Height by width | $3x$ | $y$ |
| --- | --- | --- |
| $3x$ | Large square | First rectangle |
| $y$ | Second rectangle | Small square |`,
      fields: [
        polyField("tile-large-square", "Area of the 3x by 3x tile", "9x^2", "Multiply the two side labels for the large tile."),
        polyField("tile-first-rectangle", "Area of the first 3x by y rectangle", "3xy"),
        polyField("tile-second-rectangle", "Area of the second 3x by y rectangle", "3xy"),
        polyField("tile-small-square", "Area of the y by y tile", "y^2"),
        polyField("tile-sum", "Sum of the four tile areas", "9x^2+6xy+y^2"),
        textField("square-product", "Square of the full side length", ["(3x+y)^2", "(y+3x)^2", "(3x+y)(3x+y)", "(y+3x)(y+3x)"]),
        polyField("square-expansion", "Expanded square of the full side length", "9x^2+6xy+y^2"),
        textField("square-conclusion", "Does the squared side match the area model for all positive x and y? Enter yes or no.", ["yes"]),
      ],
    },
    independent: {
      prompt: String.raw`Julio claims that a rectangle with side lengths $2x+y$ and $2x-y$ has area $4x^2-y^2$. Assume $x$ and $y$ are positive integers and $x>y$. Distribute each term of $2x+y$ across $2x-y$. Identify the monomial that cancels and simplify the product. Check the signs of both lengths and decide whether the identity proves Julio’s claim.`,
      fields: [
        polyField("rectangle-first-products", "Products from distributing 2x", "4x^2-2xy"),
        polyField("rectangle-second-products", "Products from distributing y", "2xy-y^2"),
        polyField("rectangle-cancellation", "Canceled monomial, without the sign", "2xy"),
        polyField("rectangle-simplified", "Simplified product", "4x^2-y^2"),
        textField("length-positive", "Sign of 2x+y. Enter positive, negative, or zero.", ["positive"]),
        textField("width-positive", "Sign of 2x−y when x>y>0. Enter positive, negative, or zero.", ["positive"]),
        textField("rectangle-conclusion", "Does the identity prove Julio’s area claim? Enter yes or no.", ["yes"]),
      ],
    },
  },
];
