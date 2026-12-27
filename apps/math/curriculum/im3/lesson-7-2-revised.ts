import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (
  id: string,
  label: string,
  answer: string | string[] | { polynomial: string },
  hint?: string,
  answerFormat?:
    | "excludedR"
    | "excludedW"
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

export const lesson72Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Add and subtract rational expressions with monomial denominators",
    worked: String.raw`Simplify each expression.

### Part a. Add $\frac{7a}{4b}+\frac{4c^2}{10}$.

#### Step 1. Find the least common denominator.

The denominators are $4b$ and $10$. Their least common denominator is $20b$.

#### Step 2. Rewrite both fractions with denominator $20b$.

$$\frac{7a}{4b}=\frac{35a}{20b}\qquad \frac{4c^2}{10}=\frac{8bc^2}{20b}$$

#### Step 3. Add the numerators.

$$\frac{35a+8bc^2}{20b}$$

The original denominators require $b\ne0$.

### Part b. Subtract $\frac{2x}{9y}-\frac{7y}{6z}$.

#### Step 4. Find the least common denominator.

The least common denominator of $9y$ and $6z$ is $18yz$.

#### Step 5. Rewrite both fractions with denominator $18yz$.

$$\frac{2x}{9y}=\frac{4xz}{18yz}\qquad \frac{7y}{6z}=\frac{21y^2}{18yz}$$

#### Step 6. Subtract the numerators.

$$\frac{4xz-21y^2}{18yz}$$

The original denominators require $y\ne0$ and $z\ne0$.`,
    guided: {
      prompt: String.raw`Use Worksheet #2 and #5. Simplify each expression. Find the least common denominator. Rewrite each term before you combine the numerators. State the original restrictions.

#2 $\frac{3}{8p^2r}+\frac{5}{4p^2r}$

#5 $\frac{12}{5y^2}-\frac{2}{5yz}$`,
      fields: [
        field(
          "guided-2-lcd",
          "#2 least common denominator",
          { polynomial: "8p^2r" },
          "The denominators differ only by a numerical factor.",
        ),
        field(
          "guided-2-first",
          "#2 first numerator with the common denominator",
          "3",
          "This fraction already has the least common denominator.",
        ),
        field(
          "guided-2-second",
          "#2 second numerator with the common denominator",
          "10",
          "Multiply the numerator and denominator by 2.",
        ),
        field(
          "guided-2-result",
          "#2 numerator of the sum",
          "13",
          "Add the numerators and keep the common denominator.",
        ),
        field(
          "guided-2-domain",
          "#2 variables that cannot be zero",
          "p,r",
          "Set each original denominator unequal to zero.",
          "variableSet",
        ),
        field("guided-5-lcd", "#5 least common denominator", { polynomial: "5y^2z" }),
        field("guided-5-first", "#5 first numerator after rewriting", { polynomial: "12z" }),
        field("guided-5-second", "#5 signed second numerator after rewriting", {
          polynomial: "-2y",
        }),
        field("guided-5-combined", "#5 combined numerator", { polynomial: "12z-2y" }),
        field(
          "guided-5-domain",
          "#5 variables that cannot be zero",
          "y,z",
          undefined,
          "variableSet",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #6 and Mixed Exercise #25. Simplify each expression. Find the least common denominator. Rewrite each term before you combine the numerators. State the original restrictions.

#6 $\frac{7}{4gh}+\frac{3}{4h^2}$

#25 $\frac{4b}{15x^3y^2}-\frac{3b}{35x^2y^4z}$`,
      fields: [
        field("independent-6-lcd", "#6 least common denominator", { polynomial: "4gh^2" }),
        field("independent-6-first", "#6 first numerator with the common denominator", {
          polynomial: "7h",
        }),
        field("independent-6-second", "#6 second numerator with the common denominator", {
          polynomial: "3g",
        }),
        field("independent-6-result", "#6 numerator of the sum", { polynomial: "7h+3g" }),
        field(
          "independent-6-domain",
          "#6 variables that cannot be zero",
          "g,h",
          undefined,
          "variableSet",
        ),
        field("independent-25-lcd", "#25 least common denominator", { polynomial: "105x^3y^4z" }),
        field("independent-25-first", "#25 first numerator after rewriting", {
          polynomial: "28by^2z",
        }),
        field("independent-25-second", "#25 signed second numerator after rewriting", {
          polynomial: "-9bx",
        }),
        field("independent-25-combined", "#25 combined numerator", { polynomial: "28by^2z-9bx" }),
        field(
          "independent-25-factored-numerator",
          "#25 combined numerator with its common factor",
          "b(28y^2z-9x)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-25-domain",
          "#25 variables that cannot be zero",
          "x,y,z",
          undefined,
          "variableSet",
        ),
      ],
    },
  },
  {
    number: 2,
    title: "Add and subtract rational expressions with polynomial denominators",
    worked: String.raw`Simplify $\frac{2x+1}{x^2+2x-15}-\frac{7}{5x-15}$.

### Step 1. Factor the denominators.

$$x^2+2x-15=(x-3)(x+5)$$

$$5x-15=5(x-3)$$

### Step 2. Find the least common denominator.

$$\mathrm{LCD}=5(x-3)(x+5)$$

### Step 3. Rewrite both fractions and subtract.

$$\frac{2x+1}{(x-3)(x+5)}=\frac{5(2x+1)}{5(x-3)(x+5)}$$

$$\frac{7}{5(x-3)}=\frac{7(x+5)}{5(x-3)(x+5)}$$

### Step 4. Subtract the numerators.

$$5(2x+1)-7(x+5)=3x-30$$

$$\frac{3x-30}{5(x-3)(x+5)}$$

The original denominators are zero at $x=3$ and $x=-5$. Keep these restrictions.`,
    guided: {
      prompt: String.raw`Use Worksheet #7. Simplify $\frac{3}{w-3}-\frac{2}{w^2-9}$. Factor the polynomial denominator. Find the least common denominator. Rewrite each term and combine the numerators. State the original domain restrictions.`,
      fields: [
        field(
          "guided-7-factor",
          "#7 factor the polynomial denominator",
          "(w-3)(w+3)",
          "Recognize a difference of squares.",
          "factoredProduct",
        ),
        field(
          "guided-7-lcd",
          "#7 least common denominator",
          "(w-3)(w+3)",
          "Include each distinct factor once.",
          "factoredProduct",
        ),
        field(
          "guided-7-first",
          "#7 first numerator after rewriting",
          ["3(w+3)", "3w+9"],
          "Multiply by the missing factor.",
        ),
        field("guided-7-second", "#7 signed second numerator", "-2"),
        field(
          "guided-7-result",
          "#7 numerator of the difference",
          { polynomial: "3w+7" },
          "Expand and combine the numerator.",
        ),
        field(
          "guided-7-domain",
          "#7 excluded values",
          "{-3,3}",
          "Use zeros of the original denominator.",
          "excludedW",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #12. Simplify $\frac{3}{y^2+y-12}-\frac{2}{y^2+6y+8}$. Factor both denominators. Find the least common denominator. Rewrite the fractions and combine the numerators. State every value excluded by the original denominators.`,
      fields: [
        field(
          "independent-12-factor-first",
          "#12 factor the first denominator",
          "(y-3)(y+4)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-12-factor-second",
          "#12 factor the second denominator",
          "(y+2)(y+4)",
          undefined,
          "factoredProduct",
        ),
        field(
          "independent-12-lcd",
          "#12 least common denominator",
          "(y-3)(y+4)(y+2)",
          undefined,
          "factoredProduct",
        ),
        field("independent-12-first", "#12 first numerator after rewriting", ["3(y+2)", "3y+6"]),
        field("independent-12-second", "#12 signed second numerator after rewriting", [
          "-2(y-3)",
          "-2y+6",
        ]),
        field("independent-12-result", "#12 numerator of the difference", { polynomial: "y+12" }),
        field("independent-12-domain", "#12 excluded values", "{-4,-2,3}", undefined, "excludedY"),
      ],
    },
  },
  {
    number: 3,
    title: "Apply addition of rational expressions",
    worked: String.raw`A production rate, in thousands of barrels, is $\frac{20}{x}+\frac{200x}{3x^2+20}$ after $x$ years. Simplify the expression.

### Step 1. Find the least common denominator.

$$\mathrm{LCD}=x(3x^2+20)=3x^3+20x$$

### Step 2. Rewrite both terms with the LCD.

$$\frac{20}{x}=\frac{20(3x^2+20)}{x(3x^2+20)}$$

$$\frac{200x}{3x^2+20}=\frac{200x^2}{x(3x^2+20)}$$

### Step 3. Expand and add the numerators.

$$\frac{60x^2+400+200x^2}{3x^3+20x}=\frac{260x^2+400}{3x^3+20x}$$

The original expression excludes $x=0$. The oil-well model uses positive elapsed time.`,
    guided: {
      prompt: String.raw`Use Worksheet #13. The electrical potential between two electrons has the form $\frac{1}{r}+\frac{1}{1-r}$. Simplify the expression. Find the factored least common denominator. Keep the sign of each original denominator. Rewrite both terms and give their sum. State every excluded value of $r$.`,
      fields: [
        field(
          "guided-13-lcd",
          "#13 factored least common denominator",
          "r(1-r)",
          "Keep the sign of each original denominator.",
          "factoredProduct",
        ),
        field(
          "guided-13-first",
          "#13 first numerator after rewriting",
          "1-r",
          "Multiply the first fraction by the missing factor.",
        ),
        field(
          "guided-13-second",
          "#13 second numerator after rewriting",
          "r",
          "Multiply the second fraction by the missing factor.",
        ),
        field(
          "guided-13-result",
          "#13 numerator of the sum",
          "1",
          "Combine like terms in the numerator.",
        ),
        field(
          "guided-13-domain",
          "#13 excluded values",
          "{0,1}",
          "Set each original denominator unequal to zero.",
          "excludedR",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Mixed Exercise #36. The lens formula is $\frac{1}{f}=\frac{1}{p}+\frac{1}{q}$, where p is the subject-to-lens distance and q is the lens-to-image distance. Express $\frac{1}{p}+\frac{1}{q}$ as one fraction. Find the least common denominator and state the physical restrictions on p and q.`,
      fields: [
        field("independent-36-lcd", "#36 least common denominator", { polynomial: "pq" }),
        field("independent-36-first", "#36 first numerator after rewriting", "q"),
        field("independent-36-second", "#36 second numerator after rewriting", "p"),
        field("independent-36-result", "#36 numerator of the sum", { polynomial: "p+q" }),
        field("independent-36-domain-p", "#36 restriction on p", ["p>0", "0<p"]),
        field("independent-36-domain-q", "#36 restriction on q", ["q>0", "0<q"]),
      ],
    },
  },
  {
    number: 4,
    title: "Simplify Complex Fractions by Using Different LCDs",
    worked: String.raw`Simplify

$$\frac{\frac{x}{y}+1}{\frac{y}{x}-\frac{1}{y}}.$$

### Step 1. Find the least common denominator of the numerator.

The numerator is $\frac{x}{y}+1$. Its least common denominator is $y$.

$$\frac{x}{y}+1=\frac{x+y}{y}$$

### Step 2. Find the least common denominator of the denominator.

The denominator is $\frac{y}{x}-\frac{1}{y}$. Its least common denominator is $xy$.

$$\frac{y}{x}-\frac{1}{y}=\frac{y^2}{xy}-\frac{x}{xy}=\frac{y^2-x}{xy}$$

### Step 3. Rewrite the complex fraction as division.

$$\frac{\frac{x+y}{y}}{\frac{y^2-x}{xy}}=\frac{x+y}{y}\div\frac{y^2-x}{xy}$$

### Step 4. Multiply by the reciprocal and simplify.

$$\frac{x+y}{y}\cdot\frac{xy}{y^2-x}=\frac{x(x+y)}{y^2-x}$$

### Step 5. State the restrictions from the original expression.

The original expression requires $x\ne0$ and $y\ne0$. The divisor must be nonzero, so $y^2\ne x$.

The result is $\frac{x(x+y)}{y^2-x}$ with $x,y\ne0$ and $y^2\ne x$.`,
    guided: {
      prompt: String.raw`Worksheet #16. Simplify the complex fraction. Find separate least common denominators for its numerator and denominator. Rewrite each term, combine the numerators, and divide by the simplified denominator. State all restrictions from the original expression.

$$\frac{\frac{2}{x-3}+\frac{3x}{x^2-9}}{\frac{3}{x+3}-\frac{4x}{x^2-9}}$$`,
      alternateRationalization: {
        "guided-16-reduced-numerator": ["5x+6"],
        "guided-16-reduced-denominator": ["-x-9", "-(x+9)"],
      },
      fields: [
        field("guided-16-top-lcd", "#16 numerator LCD", "(x-3)(x+3)", undefined, "factoredProduct"),
        field(
          "guided-16-top-first-cleared",
          "#16 first numerator term after clearing its denominator",
          "2(x+3)",
        ),
        field(
          "guided-16-top-second-cleared",
          "#16 second numerator term after clearing its denominator",
          "3x",
        ),
        field("guided-16-top-combined", "#16 combined numerator after clearing denominators", {
          polynomial: "5x+6",
        }),
        field(
          "guided-16-bottom-lcd",
          "#16 denominator LCD",
          "(x-3)(x+3)",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-16-bottom-first-cleared",
          "#16 first denominator term after clearing its denominator",
          "3(x-3)",
        ),
        field(
          "guided-16-bottom-second-cleared",
          "#16 signed second denominator term after clearing its denominator",
          "-4x",
        ),
        field("guided-16-bottom-combined", "#16 combined denominator after clearing denominators", {
          polynomial: "-x-9",
        }),
        field(
          "guided-16-reciprocal-numerator",
          "#16 numerator of the divisor's reciprocal",
          "x^2-9",
        ),
        field(
          "guided-16-reciprocal-denominator",
          "#16 denominator of the divisor's reciprocal",
          "-x-9",
        ),
        field(
          "guided-16-restrictions",
          "#16 restrictions from the original expression",
          "{-9,-3,3}",
          "Include zeros of every original denominator and values that make the divisor zero.",
          "excludedX",
        ),
        field("guided-16-reduced-numerator", "#16 reduced numerator", { polynomial: "-5x-6" }),
        field("guided-16-reduced-denominator", "#16 reduced denominator", "x+9"),
      ],
    },
    independent: {
      prompt: String.raw`Simplify the printed Check expression. Find the least common denominator for the numerator and for the denominator. Clear each term before combining. Then divide the resulting fractions and state the original restrictions.

$$\frac{\frac{x}{xy}-2}{2xy-\frac{3}{y}}$$`,
      fields: [
        field("independent-check-top-lcd", "Check numerator LCD", { polynomial: "xy" }),
        field(
          "independent-check-top-first-cleared",
          "Check first numerator term after clearing its denominator",
          "x",
        ),
        field(
          "independent-check-top-second-cleared",
          "Check signed second numerator term after clearing its denominator",
          { polynomial: "-2xy" },
        ),
        field(
          "independent-check-top-combined",
          "Check combined numerator after clearing its denominator",
          { polynomial: "x-2xy" },
        ),
        field("independent-check-bottom-lcd", "Check denominator LCD", "y"),
        field(
          "independent-check-bottom-first-cleared",
          "Check first denominator term after clearing its denominator",
          { polynomial: "2xy^2" },
        ),
        field(
          "independent-check-bottom-second-cleared",
          "Check signed second denominator term after clearing its denominator",
          "-3",
        ),
        field(
          "independent-check-bottom-combined",
          "Check combined denominator after clearing its denominator",
          { polynomial: "2xy^2-3" },
        ),
        field(
          "independent-check-variable-restrictions",
          "Check variables that cannot be zero",
          "x,y",
          undefined,
          "variableSet",
        ),
        field(
          "independent-check-divisor-restriction",
          "Check polynomial in the divisor that cannot be zero",
          { polynomial: "2xy^2-3" },
        ),
        field("independent-check-reduced-numerator", "Check reduced numerator", {
          polynomial: "1-2y",
        }),
        field("independent-check-reduced-denominator", "Check reduced denominator", {
          polynomial: "2xy^2-3",
        }),
      ],
    },
  },
  {
    number: 5,
    title: "Simplify Complex Fractions by Using the Same LCD",
    worked: String.raw`Simplify

$$\frac{\frac{x}{y}+\frac{2}{x}}{\frac{x}{2}-\frac{y}{x}}.$$

### Step 1. Find the least common denominator of all terms.

The denominators are $y$, $x$, $2$, and $x$. The least common denominator is $2xy$.

### Step 2. Clear each term in the numerator.

$$\frac{x}{y}\cdot2xy=2x^2,\qquad\frac{2}{x}\cdot2xy=4y$$

The numerator becomes $\frac{2x^2+4y}{2xy}$.

### Step 3. Clear each term in the denominator.

$$\frac{x}{2}\cdot2xy=x^2y,\qquad\frac{y}{x}\cdot2xy=2y^2$$

The denominator becomes $\frac{x^2y-2y^2}{2xy}$.

### Step 4. Divide the two results and simplify.

$$\frac{\frac{2x^2+4y}{2xy}}{\frac{x^2y-2y^2}{2xy}}=\frac{2x^2+4y}{x^2y-2y^2}$$

### Step 5. State the restrictions from the original expression.

The original expression requires $x\ne0$ and $y\ne0$. The divisor must be nonzero, so $x^2\ne2y$.

The simplified expression is $\frac{2x^2+4y}{x^2y-2y^2}$ with $x,y\ne0$ and $x^2\ne2y$.`,
    guided: {
      prompt: String.raw`Worksheet #17. Simplify the complex fraction. Find an LCD for the terms in both the numerator and denominator. Clear each term before you combine it. Divide the combined results. Type the final quotient as (numerator)/(denominator). State the restrictions from the original expression.

$$\frac{\frac{4}{x+5}+\frac{9}{x-6}}{\frac{5}{x-6}-\frac{8}{x+5}}$$`,
      fields: [
        field(
          "guided-17-global-lcd",
          "#17 LCD",
          "(x+5)(x-6)",
          "Use each distinct linear denominator factor once.",
          "factoredProduct",
        ),
        field(
          "guided-17-top-first-cleared",
          "#17 first numerator term after clearing its denominator",
          "4(x-6)",
        ),
        field(
          "guided-17-top-second-cleared",
          "#17 second numerator term after clearing its denominator",
          "9(x+5)",
        ),
        field("guided-17-top-combined", "#17 combined numerator", { polynomial: "13x+21" }),
        field(
          "guided-17-bottom-first-cleared",
          "#17 first denominator term after clearing its denominator",
          "5(x+5)",
        ),
        field(
          "guided-17-bottom-second-cleared",
          "#17 signed second denominator term after clearing its denominator",
          "-8(x-6)",
        ),
        field("guided-17-bottom-combined", "#17 combined denominator", { polynomial: "73-3x" }),
        field(
          "guided-17-restrictions",
          "#17 restrictions from the original expression",
          "{-5,6,73/3}",
          "Include zeros of the original denominators and values that make the divisor zero.",
          "excludedX",
        ),
        field(
          "guided-17-final-quotient",
          "#17 final quotient",
          [
            "(13x+21)/(73-3x)",
            "(13x+21)/(-3x+73)",
            "(21+13x)/(73-3x)",
            "(21+13x)/(-3x+73)",
            "(-13x-21)/(3x-73)",
            "-(13x+21)/(3x-73)",
          ],
          "The same least common denominator cancels from the two parts.",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Worksheet #18. Simplify the complex fraction. Find an LCD for the terms in the numerator and denominator. Give each cleared term before you combine it. Then give the original restrictions and type the final quotient as (numerator)/(denominator).

$$\frac{\frac{5}{x+6}-\frac{2x}{2x-1}}{\frac{x}{2x-1}+\frac{4}{x+6}}$$`,
      fields: [
        field("independent-18-lcd", "#18 LCD", "(x+6)(2x-1)", undefined, "factoredProduct"),
        field(
          "independent-18-top-first-cleared",
          "#18 first numerator term after clearing its denominator",
          "5(2x-1)",
        ),
        field(
          "independent-18-top-second-cleared",
          "#18 signed second numerator term after clearing its denominator",
          "-2x(x+6)",
        ),
        field("independent-18-top-combined", "#18 combined numerator", {
          polynomial: "-2x^2-2x-5",
        }),
        field(
          "independent-18-bottom-first-cleared",
          "#18 first denominator term after clearing its denominator",
          "x(x+6)",
        ),
        field(
          "independent-18-bottom-second-cleared",
          "#18 second denominator term after clearing its denominator",
          "4(2x-1)",
        ),
        field("independent-18-bottom-combined", "#18 combined denominator", {
          polynomial: "x^2+14x-4",
        }),
        field(
          "independent-18-denominator-restrictions",
          "#18 values excluded by the original denominators",
          "{-6,1/2}",
          undefined,
          "excludedX",
        ),
        field(
          "independent-18-divisor-restriction",
          "#18 denominator polynomial that must not be zero",
          { polynomial: "x^2+14x-4" },
        ),
        field("independent-18-final-quotient", "#18 final quotient", [
          "(-2x^2-2x-5)/(x^2+14x-4)",
          "-(2x^2+2x+5)/(x^2+14x-4)",
          "(2x^2+2x+5)/(-x^2-14x+4)",
          "(-5-2x-2x^2)/(-4+14x+x^2)",
        ]),
      ],
    },
  },
];
