import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (
  id: string,
  label: string,
  answer: string | string[] | { polynomial: string },
  hint?: string,
  answerFormat?: "numberSet" | "factoredProduct" | "excludedX" | "excludedY" | "excludedN",
) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
  ...(answerFormat ? { answerFormat } : {}),
});
const numberField = (id: string, label: string, value: number, tolerance?: number) => ({
  id,
  label,
  answer: tolerance === undefined ? value : { value, tolerance },
});

export const lesson76Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Solve a Rational Equation",
    worked: String.raw`Solve $\frac{7}{12}+\frac{9}{x-4}=\frac{55}{48}$ and check the solution.

### Step 1. Find the restrictions and the least common denominator.

The original denominator $x-4$ cannot be zero. So $x\ne4$. The least common denominator is $48(x-4)$.

### Step 2. Multiply each term by the least common denominator. On the left, $48/12=4$ and the factor $x-4$ cancels from the second term.

$$28(x-4)+432=55(x-4)$$

### Step 3. Simplify and solve.

$$28x-112+432=55x-220$$

$$540=27x\qquad x=20$$

### Step 4. Check the candidate in the original equation.

The candidate $x=20$ is not excluded. The left side is

$$\frac{7}{12}+\frac{9}{16}=\frac{28}{48}+\frac{27}{48}=\frac{55}{48}$$

So $x=20$ is the solution.`,
    guided: {
      prompt: String.raw`Solve $\frac{9}{x-7}-\frac{7}{x-6}=\frac{13}{x^2-13x+42}$. State the original restrictions. Find the least common denominator. Clear the fractions, solve, and check each candidate in the original equation.`,
      fields: [
        field(
          "guided-3-restrictions",
          "Excluded values from the original denominators",
          "{6,7}",
          undefined,
          "excludedX",
        ),
        field(
          "guided-3-lcd",
          "Factored least common denominator",
          "(x-7)(x-6)",
          "Factor the quadratic denominator and include each distinct factor once.",
          "factoredProduct",
        ),
        field("guided-3-cleared-equation", "Equation after multiplying by the LCD", [
          "9(x-6)-7(x-7)=13",
          "2x-5=13",
          "9x-54-7x+49=13",
          "13=9(x-6)-7(x-7)",
          "2x=18",
        ]),
        field("guided-3-candidates", "Candidate solution", "{9}", undefined, "numberSet"),
        numberField("guided-3-check-left", "Original left side at the candidate", 13 / 6),
        numberField("guided-3-check-right", "Original right side at the candidate", 13 / 6),
        numberField("guided-3-result", "Solution", 9),
      ],
    },
    independent: {
      prompt: String.raw`Solve $\frac{13}{y+3}-\frac{12}{y+4}=\frac{18}{y^2+7y+12}$. State the original restrictions. Find the least common denominator. Clear the fractions, solve, and check each candidate in the original equation.`,
      fields: [
        field(
          "independent-4-restrictions",
          "Excluded values from the original denominators",
          "{-4,-3}",
          undefined,
          "excludedY",
        ),
        field(
          "independent-4-lcd",
          "Factored least common denominator",
          "(y+3)(y+4)",
          undefined,
          "factoredProduct",
        ),
        field("independent-4-cleared-equation", "Equation after multiplying by the LCD", [
          "13(y+4)-12(y+3)=18",
          "y+16=18",
          "13y+52-12y-36=18",
          "18=13(y+4)-12(y+3)",
        ]),
        field("independent-4-candidates", "Candidate solution", "{2}", undefined, "numberSet"),
        numberField("independent-4-check-left", "Original left side at the candidate", 3 / 5),
        numberField("independent-4-check-right", "Original right side at the candidate", 3 / 5),
        numberField("independent-4-result", "Solution", 2),
      ],
    },
  },
  {
    number: 2,
    title: "Solve a Rational Equation with an Extraneous Solution",
    worked: String.raw`Solve $\frac{2m}{m-4}-\frac{m^2+7m+4}{3m^2-18m+24}=\frac{4m}{3m-6}$ and check the possible solutions.

### Step 1. Find the restrictions and factor the denominators.

$$3m^2-18m+24=3(m-4)(m-2)$$

$$3m-6=3(m-2)$$

The original denominators require $m\ne4$ and $m\ne2$. The least common denominator is $(m-4)(3m-6)$.

### Step 2. Multiply each term by the least common denominator.

$$2m(3m-6)-(m^2+7m+4)=4m(m-4)$$

### Step 3. Solve the resulting quadratic equation.

$$6m^2-12m-m^2-7m-4=4m^2-16m$$

$$m^2-3m-4=0$$

$$ (m-4)(m+1)=0$$

The candidates are $m=4$ and $m=-1$.

### Step 4. Check the candidates in the original equation.

$m=4$ is excluded because it makes an original denominator zero. For $m=-1$,

$$\frac{2(-1)}{-1-4}-\frac{(-1)^2+7(-1)+4}{3(-1)^2-18(-1)+24}$$

$$=\frac25-\left(-\frac{2}{45}\right)=\frac49$$

The right side is $\frac{4(-1)}{3(-1)-6}=\frac49$. Therefore, $m=-1$ is the only solution.`,
    guided: {
      prompt: String.raw`Solve $\frac{x^2+x-12}{x^2-2x-3}=0$. Factor the numerator and denominator. State every restriction from the original denominator. Check both numerator zeros in the original equation.`,
      fields: [
        field(
          "guided-45-factored-numerator",
          "Factor the numerator",
          "(x+4)(x-3)",
          "Find two integers with product −12 and sum 1.",
          "factoredProduct",
        ),
        field(
          "guided-45-factored-denominator",
          "Factor the denominator",
          "(x-3)(x+1)",
          undefined,
          "factoredProduct",
        ),
        field(
          "guided-45-restrictions",
          "Excluded values from the original denominator",
          "{-1,3}",
          undefined,
          "excludedX",
        ),
        field(
          "guided-45-candidates",
          "Candidates from the numerator",
          "{-4,3}",
          undefined,
          "numberSet",
        ),
        numberField(
          "guided-45-check-excluded",
          "Original denominator at the larger candidate",
          0,
        ),
        numberField(
          "guided-45-check-valid",
          "Original denominator at the smaller candidate",
          21,
        ),
        field("guided-45-result", "Solution set", "{-4}", undefined, "numberSet"),
      ],
    },
    independent: {
      prompt: String.raw`Solve $\frac{x-8}{2x+2}+\frac{x}{2x+2}=\frac{2x-3}{x+1}$. State the original restrictions. Clear the denominators, find the candidate, and check it in the original equation.`,
      fields: [
        field(
          "independent-9-restrictions",
          "Excluded value from the original denominators",
          "{-1}",
          undefined,
          "excludedX",
        ),
        field(
          "independent-9-lcd",
          "Factored least common denominator",
          "2(x+1)",
          undefined,
          "factoredProduct",
        ),
        field("independent-9-cleared-equation", "Equation after multiplying by the LCD", [
          "x-8+x=2(2x-3)",
          "2x-8=2(2x-3)",
          "2x-8=4x-6",
          "x-8+x=4x-6",
        ]),
        field("independent-9-candidate", "Candidate solution", "{-1}", undefined, "numberSet"),
        {
          id: "independent-9-check",
          label: "Check the candidate in the original equation",
          options: ["The equation is true", "The equation is false", "A denominator is zero, so the equation is undefined"],
          answer: ["A denominator is zero, so the equation is undefined", "undefined"],
        },
        field("independent-9-result", "Solution set", ["no solution", "empty set", "∅", "{}", "no solutions"]),
      ],
    },
  },
  {
    number: 3,
    title: "Mixture Problem",
    worked: String.raw`Evita adds a 50% isopropyl alcohol liquid to 200 milliliters of a 91% solution. How much should she add to make a 70% solution? The target concentration is near the midpoint of 50% and 91%. An estimate is about 200 milliliters of added solution.

### Step 1. Organize the amounts in a table.

| | Original solution | Added solution | New mixture |
| --- | ---: | ---: | ---: |
| Isopropyl alcohol (mL) | $0.91(200)=182$ | $0.50x$ | $182+0.50x$ |
| Total liquid (mL) | $200$ | $x$ | $200+x$ |

### Step 2. Write the concentration equation.

The alcohol amount divided by the total amount must equal $0.70$.

$$0.70=\frac{182+0.50x}{200+x}$$

### Step 3. Clear the denominator and solve.

$$0.70(200+x)=182+0.50x$$

$$140+0.70x=182+0.50x$$

$$0.20x=42\qquad x=210$$

### Step 4. Check the solution and the context.

$$\frac{182+0.50(210)}{200+210}=\frac{287}{410}=0.70$$

The amount is positive, so it is possible to add 210 milliliters.`,
    guided: {
      prompt: String.raw`Evita adds a 75% acid solution to 8 milliliters of a 15% acid solution. Let $x$ be the milliliters of 75% solution added. Complete the mixture table. Write the concentration equation for a 50% final solution. Solve it and check the candidate in the original equation. State which values of $x$ are meaningful in the context.`,
      fields: [
        numberField("guided-13-start-acid", "Acid in the starting solution (mL)", 1.2),
        field(
          "guided-13-added-acid",
          "Acid in the added solution (mL)",
          { polynomial: "0.75x" },
          "Multiply the volume by the concentration as a decimal.",
        ),
        field("guided-13-final-acid", "Acid in the final mixture (mL)", {
          polynomial: "1.2+0.75x",
        }),
        field("guided-13-final-volume", "Total volume of the final mixture (mL)", {
          polynomial: "8+x",
        }),
        field("guided-13-equation", "Equation for a 50% mixture", [
          "0.50=(1.2+0.75x)/(8+x)",
          "0.5=(1.2+0.75x)/(8+x)",
          "(1.2+0.75x)/(8+x)=0.5",
          "(1.2+0.75x)/(8+x)=0.50",
          "(0.75x+1.2)/(x+8)=0.5",
        ]),
        field("guided-13-cleared-equation", "Equation after clearing the denominator", [
          "1.2+0.75x=0.50(8+x)",
          "1.2+0.75x=0.5(8+x)",
          "0.5(8+x)=1.2+0.75x",
          "1.2+0.75x=4+0.5x",
          "0.25x=2.8",
        ]),
        numberField("guided-13-candidate", "Amount of 75% solution to add (mL)", 56 / 5),
        numberField("guided-13-check", "Concentration as a decimal at your candidate", 0.5),
        numberField(
          "guided-13-algebraic-exclusion",
          "Value excluded by the original volume expression",
          -8,
        ),
        field("guided-13-feasible", "Physical condition on the amount added", [
          "x>=0",
          "0<=x",
          "[0,infinity)",
          "x>0",
          "0<x",
          "(0,infinity)",
        ]),
      ],
      table: {
        rows: [
          { input: "Starting acid amount (mL)", fieldId: "guided-13-start-acid" },
          { input: "Added acid amount (mL)", fieldId: "guided-13-added-acid" },
          { input: "Final acid amount (mL)", fieldId: "guided-13-final-acid" },
          { input: "Final total volume (mL)", fieldId: "guided-13-final-volume" },
        ],
      },
    },
    independent: {
      prompt: String.raw`A lab has 200 milliliters of a 20% solution. A worker adds a 60% solution to make a 40% mixture. Let $x$ be the milliliters of 60% solution added. Complete the mixture table. Write the concentration equation, solve it, and check the candidate in the original equation. State which values of $x$ are meaningful in the context.`,
      fields: [
        numberField(
          "independent-mixture-start-active",
          "Active ingredient in the starting solution (mL)",
          40,
        ),
        field("independent-mixture-added-active", "Active ingredient in the added solution (mL)", {
          polynomial: "0.60x",
        }),
        field("independent-mixture-final-active", "Active ingredient in the final mixture (mL)", {
          polynomial: "40+0.60x",
        }),
        field("independent-mixture-final-volume", "Total volume of the final mixture (mL)", {
          polynomial: "200+x",
        }),
        field("independent-mixture-equation", "Equation for a 40% mixture", [
          "0.40=(40+0.60x)/(200+x)",
          "0.4=(40+0.6x)/(200+x)",
          "(40+0.6x)/(200+x)=0.4",
          "(40+0.60x)/(200+x)=0.40",
          "(0.6x+40)/(x+200)=0.4",
        ]),
        field("independent-mixture-cleared-equation", "Equation after clearing the denominator", [
          "40+0.60x=0.40(200+x)",
          "40+0.6x=0.4(200+x)",
          "0.4(200+x)=40+0.6x",
          "40+0.6x=80+0.4x",
          "0.2x=40",
        ]),
        numberField("independent-mixture-candidate", "Amount of 60% solution to add (mL)", 200),
        numberField(
          "independent-mixture-check",
          "Concentration as a decimal at your candidate",
          0.4,
        ),
        numberField(
          "independent-mixture-algebraic-exclusion",
          "Value excluded by the original volume expression",
          -200,
        ),
        field("independent-mixture-feasible", "Physical condition on the amount added", [
          "x>=0",
          "0<=x",
          "[0,infinity)",
          "x>0",
          "0<x",
          "(0,infinity)",
        ]),
      ],
      table: {
        rows: [
          { input: "Starting active ingredient (mL)", fieldId: "independent-mixture-start-active" },
          { input: "Added active ingredient (mL)", fieldId: "independent-mixture-added-active" },
          { input: "Final active ingredient (mL)", fieldId: "independent-mixture-final-active" },
          { input: "Final total volume (mL)", fieldId: "independent-mixture-final-volume" },
        ],
      },
    },
  },
  {
    number: 4,
    title: "Distance Problem",
    worked: String.raw`A bat flies at 25 miles per hour in still air. It flies 121.8 miles round trip in 5 hours. Assume that its speed stays constant. Find the wind speed.

### Step 1. Find the one-way distance.

$$\frac{121.8}{2}=60.9\text{ miles}$$

Let $w$ be the wind speed in miles per hour. The bat's speeds are $25+w$ with the wind and $25-w$ against the wind.

### Step 2. Write an equation for the total time.

$$\frac{60.9}{25+w}+\frac{60.9}{25-w}=5$$

The wind speed must satisfy $0\leq w<25$ so that both flight speeds are positive.

### Step 3. Clear the denominators and solve.

Multiply by $(25+w)(25-w)$.

$$60.9(25-w)+60.9(25+w)=5(625-w^2)$$

$$3045=3125-5w^2\qquad w^2=16$$

$$w=4\text{ or }w=-4$$

### Step 4. Check the context.

Wind speed cannot be negative, so $w=4$. The two times verify the estimate.

$$60.9/(25+4)=2.1\qquad60.9/(25-4)=2.9$$

They add to 5 hours. The wind speed is 4 miles per hour.`,
    guided: {
      prompt: String.raw`A river-cruise trip is 14 miles round trip. The boat travels 10 miles per hour in still water. The trip upstream takes 30 minutes longer than the trip downstream. Define $c$ as the current speed. Write an equation, solve it, and state the possible current speed.

### Step 1. Find the one-way distance and the two boat speeds.

Use distance divided by speed. Keep the upstream and downstream travel times separate.

### Step 2. Write the time difference equation.

Use $0.5$ hour for 30 minutes.

### Step 3. Solve the equation and check which root fits the context.

Choose the root that keeps both travel speeds positive.`,
      fields: [
        field(
          "guided-17-equation",
          "Equation for upstream time minus downstream time",
          ["7/(10-c)-7/(10+c)=0.5", "7/(10-c)-7/(10+c)=1/2", "7/(10-c)=7/(10+c)+1/2"],
          "The upstream trip takes longer. Write both times as distance divided by speed.",
        ),
        numberField("guided-17-distance", "One-way distance in miles", 7),
        numberField(
          "guided-17-root-negative",
          "Smaller root to three decimal places",
          -31.205,
          0.0005,
        ),
        numberField(
          "guided-17-current",
          "Possible current speed in miles per hour to three decimal places",
          3.205,
          0.0005,
        ),
      ],
    },
    independent: {
      prompt: String.raw`The distance between New York's John F. Kennedy International Airport and Los Angeles International Airport is about 2,500 miles. Let $S$ be a jet's airspeed in miles per hour. A 100-mile-per-hour wind makes the flight against the wind take 2 hours and 5 minutes longer than the flight with the wind.

### Parts a and b. Write an equation for $S$ and solve it. State both algebraic roots and the physical airspeed.

### Part c. If the wind increases to 150 miles per hour and the jet's airspeed is 525 miles per hour, find how much longer the flight against the wind takes.`,
      fields: [
        field("independent-14-equation", "Time difference equation for part a", [
          "2500/(S-100)-2500/(S+100)=25/12",
          "25/12=2500/(S-100)-2500/(S+100)",
          "2500/(S+100)-2500/(S-100)=-25/12",
          "2500/(S-100)-2500/(S+100)=2+5/60",
          "2500/(S-100)-2500/(S+100)=2+1/12",
          "2500/(S-100)-2500/(S+100)=125/60",
          "2500/(S-100)=2500/(S+100)+25/12",
          "2500/(S+100)=2500/(S-100)-25/12",
        ]),
        field(
          "independent-14-roots",
          "Algebraic roots for S",
          "{-500,500}",
          undefined,
          "numberSet",
        ),
        numberField("independent-14-airspeed", "Physical airspeed in miles per hour", 500),
        field(
          "independent-14-part-c-equation",
          "Time difference for 525-mph airspeed and 150-mph wind",
          ["2500/375-2500/675", "(2500/375)-(2500/675)", "2500/(525-150)-2500/(525+150)"],
        ),
        { id:"independent-14-part-c-time", label:"Extra flight time in hours, as an exact fraction", answer:"80/27", answerFormat:"fraction" },
      ],
    },
  },
  {
    number: 5,
    title: "Work Problem",
    worked: String.raw`A 24-row planter can plant a field in 10 hours. A 16-row planter is also used, and both planters finish in 6 hours. Find the time for the 16-row planter to plant the field alone.

### Step 1. Let $p$ be the 16-row planter's time alone.

The 24-row planter's rate is $\frac{1}{10}$ field per hour. The 16-row planter's rate is $\frac{1}{p}$ field per hour, with $p>0$.

### Step 2. Add the rates for 6 hours of joint work.

$$\frac{1}{10}+\frac{1}{p}=\frac{1}{6}$$

### Step 3. Solve for $p$.

Multiply by $30p$.

$$3p+30=5p\qquad 30=2p\qquad p=15$$

The 16-row planter takes 15 hours to plant the field alone.`,
    guided: {
      prompt: String.raw`Rosita takes 32 hours to drywall a basement alone. Rosita and Paola take 18 hours together. Let $p$ be Paola's time alone. Write and solve a work-rate equation. Round the final time to the nearest hour.

### Step 1. Write the rate equation.

Add Rosita's rate and Paola's rate to get the joint rate.

### Step 2. Multiply by the least common denominator and solve for $p$.

### Step 3. Round the time to the nearest hour.`,
      fields: [
        field(
          "guided-15-rate-equation",
          "Equation for the work rates",
          ["1/32+1/p=1/18", "1/p+1/32=1/18", "1/18=1/32+1/p"],
          "Use the reciprocal of a time to find the rate.",
        ),
        { id:"guided-15-paola-rate", label:"Paola's work rate in basements per hour, as an exact fraction", answer:"7/288", answerFormat:"fraction" },
        numberField("guided-15-exact-time", "Exact time for Paola alone in hours", 288 / 7),
        numberField("guided-15-rounded-time", "Time rounded to the nearest hour", 41),
      ],
    },
    independent: {
      prompt: String.raw`Imani and Demond mow a 4-acre yard. Their 36-inch and 42-inch mowers together finish in 2 hours. When the 36-inch mower is out for repairs, the 42-inch mower alone takes $3\frac14$ hours. Find how long the job takes with only the 36-inch mower.

### Step 1. Find the 42-inch mower's rate.

### Step 2. Write a rate equation. Use $p$ for the time needed by the 36-inch mower alone. Use the equation to find its rate.

### Step 3. Find the reciprocal of the 36-inch mower's rate.`,
      fields: [
        field("independent-18-rate-equation", "Equation for the mowing rates", [
          "1/p+4/13=1/2",
          "4/13+1/p=1/2",
          "1/2=1/p+4/13",
          "1/2-4/13=1/p",
          "1/p+1/3.25=1/2",
          "1/p+1/(13/4)=1/2",
        ]),
        numberField("independent-18-42-rate", "42-inch mower rate in jobs per hour", 4 / 13),
        numberField("independent-18-36-rate", "36-inch mower rate in jobs per hour", 5 / 26),
        numberField(
          "independent-18-alone-time",
          "Time for the 36-inch mower alone in hours",
          26 / 5,
        ),
      ],
    },
  },
  {
    number: 6,
    title: "Solve a Rational Inequality",
    teacherCheck: {
      worked: String.raw`### Solve an equation and an inequality from two graphs

Let $f(x)=4/(x-1)$ and $g(x)=2$. Find where $f(x)=g(x)$ and where $f(x)\le g(x)$.

Exclude $x=1$. Draw the vertical asymptote there. Plot $(0,-4)$ and $(-1,-2)$ on the left branch. Plot $(2,4)$, $(3,2)$ and $(5,1)$ on the right branch. Both branches approach the horizontal axis as the distance from the asymptote increases. Draw the line $y=2$.

![The two branches of the reciprocal graph lie on opposite sides of x = 1. The right branch crosses the horizontal line at (3, 2).](/im3-76-rational-comparison.svg)

The graphs intersect at $(3,2)$. The equation has solution $x=3$. The entire left branch lies below the line. The right branch is on or below the line from $x=3$ onward. Thus the inequality has solution $(-\infty,1)\cup[3,\infty)$.

Check both results with algebra.

$$f(x)-g(x)=\frac{4-2(x-1)}{x-1}=\frac{2(3-x)}{x-1}$$

The fraction equals zero at 3. Its sign is negative for $x<1$, positive for $1<x<3$ and negative for $x>3$. Include 3 because equality is allowed. Exclude 1 because the denominator is zero.`,
      guided: String.raw`### Compare the branches

On paper, graph $f(x)=6/(x+1)$ and $g(x)=3$. Mark the excluded input before you draw the two branches. Where do the graphs intersect? Where is the curve on or above the line? Solve the equation and inequality again by checking the sign of $f(x)-g(x)$.

If your methods disagree, compare the graph heights on each side of the excluded input. Show both methods to your teacher. The activity score covers the exercise above only.`,
      independent: String.raw`### Solve by graphing and by algebra

Let $f(x)=-x-2$ and $g(x)=-3/x$. On paper, graph both functions on the same axes. Mark each intersection and any excluded input. Use the graphs to solve $f(x)=g(x)$ and $f(x)\le g(x)$. Give the inequality solution in interval notation.

Solve both problems again with algebra. Explain each endpoint and compare your answers. Give the graph and calculations to your teacher. The activity score covers the exercise above only.`,
    },
    worked: String.raw`Solve $\frac{x}{2}-\frac{5}{x+1}>\frac{x-4}{3}$. Check the solution.

### Step 1. State the excluded value.

The original denominator $x+1$ is zero when $x=-1$. Exclude $-1$.

### Step 2. Solve the related equation.

$$\frac{x}{2}-\frac{5}{x+1}=\frac{x-4}{3}$$

Multiply by $6(x+1)$.

$$3x(x+1)-30=2(x+1)(x-4)$$

$$x^2+9x-22=0\qquad (x+11)(x-2)=0$$

The zeros are $x=-11$ and $x=2$.

### Step 3. Divide the number line into intervals and test each interval.

The critical values are $-11$, $-1$, and $2$. Mark all three on the number line.

![Number line with separators at the numerator zeros −11 and 2 and the excluded value −1.](/im3-76-e6-number-line.png)

Test the sign of the left side minus the right side. The denominator can have either sign. Clearing it directly can change the inequality direction.

$$S(x)=\frac{x^2+9x-22}{6(x+1)}$$

| Interval | Test value | $S(x)$ | Is $S(x)>0$? |
| --- | ---: | ---: | --- |
| $(-\infty,-11)$ | $-13$ | $-5/12$ | No |
| $(-11,-1)$ | $-4$ | $7/3$ | Yes |
| $(-1,2)$ | $0$ | $-11/3$ | No |
| $(2,\infty)$ | $3$ | $7/12$ | Yes |

### Step 4. State the solution.

$$(-11,-1)\cup(2,\infty)$$

The point $-1$ is excluded because it makes the original denominator zero. The inequality is strict, so the zeros $-11$ and $2$ are also excluded.`,
    guided: {
      prompt: String.raw`Solve $\frac{x-2}{x+2}+\frac{1}{x-2}>\frac{x-4}{x-2}$. State excluded values, find the zeros of the related expression, test each interval, and give the solution set.

### Step 1. Find excluded values from the original denominators.

### Step 2. Move all terms to one side and simplify to a single rational expression.

### Step 3. Use the zeros and excluded values to make intervals. Test one value in each interval.`,
      fields: [
        field(
          "guided-21-excluded",
          "Excluded values from the original denominators",
          "{-2,2}",
          undefined,
          "excludedX",
        ),
        field(
          "guided-21-zeros",
          "Zeros of the related expression",
          "{14}",
          "Set the combined numerator equal to zero.",
          "numberSet",
        ),
        field("guided-21-numerator", "Expanded numerator of left side minus right side", {
          polynomial: "14-x",
        }),
        field("guided-21-interval-1-sign", "Sign of the difference at x=-3", ["positive", "+"]),
        field("guided-21-interval-2-sign", "Sign of the difference at x=0", ["negative", "-"]),
        field("guided-21-interval-3-sign", "Sign of the difference at x=3", ["positive", "+"]),
        field("guided-21-interval-4-sign", "Sign of the difference at x=15", ["negative", "-"]),
        field("guided-21-solution", "Solution in interval notation", [
          "(-infinity,-2)U(2,14)",
          "(-∞,-2)∪(2,14)",
        ]),
      ],
    },
    independent: {
      prompt: String.raw`Solve $\frac{x}{x+2}+\frac{1}{x-1}<\frac{3}{2}$. State excluded values, find the zeros of the related expression, test each interval, and give the solution set.

### Step 1. Find excluded values from the original denominators.

### Step 2. Move all terms to one side and simplify to a single rational expression.

### Step 3. Use the zeros and excluded values to make intervals. Test one value in each interval.`,
      fields: [
        field(
          "independent-24-excluded",
          "Excluded values from the original denominators",
          "{-2,1}",
          undefined,
          "excludedX",
        ),
        field(
          "independent-24-zeros",
          "Zeros of the related expression",
          "{-5,2}",
          undefined,
          "numberSet",
        ),
        field("independent-24-numerator", "Expanded numerator of left side minus right side, with denominator 2(x+2)(x-1)", {
          polynomial: "-x^2-3x+10",
        }),
        field("independent-24-interval-1-sign", "Sign of the difference at x=-6", [
          "negative",
          "-",
        ]),
        field("independent-24-interval-2-sign", "Sign of the difference at x=-3", [
          "positive",
          "+",
        ]),
        field("independent-24-interval-3-sign", "Sign of the difference at x=0", [
          "negative",
          "-",
        ]),
        field("independent-24-interval-4-sign", "Sign of the difference at x=1.5", [
          "positive",
          "+",
        ]),
        field("independent-24-interval-5-sign", "Sign of the difference at x=3", [
          "negative",
          "-",
        ]),
        field("independent-24-solution", "Solution in interval notation", [
          "(-infinity,-5)U(-2,1)U(2,infinity)",
          "(-∞,-5)∪(-2,1)∪(2,∞)",
        ]),
      ],
    },
  },
  {
    number: 7,
    title: "Write and Solve a Rational Inequality",
    worked: String.raw`Jamila spends $378$ dollars on an embroidery machine. It costs $1.85$ dollars to make each hat. Find the minimum number of hats she must make so that the average cost per hat is at most $5$ dollars.

### Step 1. Let $h$ be the number of hats. Write the average-cost inequality.

$$\frac{1.85h+378}{h}\leq 5$$

The original denominator requires $h\ne0$. In this context, $h$ must be a positive whole number.

### Step 2. Solve the related equation.

For the boundary value, multiply by $h>0$.

$$1.85h+378=5h$$

$$378=3.15h\qquad h=120$$

### Step 3. Test the intervals and apply the context.

Subtract 5 from the average-cost expression. The related expression is $\frac{378-3.15h}{h}$. Its critical values are 0, which is excluded, and 120, where the numerator is zero. It is negative on $(-\infty,0)$ and $(120,\infty)$, zero at 120, and positive on $(0,120)$.

The algebraic solution is $h<0$ or $h\geq120$. The number of hats must be a positive integer. Therefore, Jamila must make at least 120 hats.

### Step 4. Check the minimum.

At 120 hats, the average cost is $1.85+378/120=5$ dollars. At 119 hats it is more than 5 dollars.`,
    guided: {
      prompt: String.raw`Muna wants to fold 1,000 origami cranes. She asks volunteers to help. Each person must fold no more than 15 cranes. Let $N$ be the number of people. Write and solve an inequality. State the algebraic solution, the excluded value, and the minimum whole number of people.

### Step 1. Write the inequality.

Divide the number of cranes by the number of people. Use the inequality symbol for “at most.”

### Step 2. State the excluded value and solve the related equation.

### Step 3. Use the positive whole-number context to give the minimum.`,
      fields: [
        field(
          "guided-25-inequality",
          "Inequality",
          ["1000/N<=15", "15>=1000/N"],
          "At most includes equality.",
        ),
        field("guided-25-excluded", "Excluded value", "{0}", undefined, "excludedN"),
        field("guided-25-algebraic-solution", "Algebraic solution", [
          "N<0 or N>=200/3",
          "(-∞,0)∪[200/3,∞)",
          "(-infinity,0)U[200/3,infinity)",
        ]),
        numberField("guided-25-minimum", "Minimum whole number of people", 67),
      ],
    },
    independent: {
      prompt: String.raw`A prom venue costs 1,250 dollars, a DJ costs 625 dollars, and decorations cost 1,470 dollars. Dinner costs 12 dollars per student. Let $n$ be the number of students. Find the minimum number of students when the average cost per ticket must be less than 20 dollars.

### Step 1. Add the fixed costs and write an average-cost inequality.

### Step 2. State the excluded value and solve the related equation.

### Step 3. Apply the positive whole-number context. State the algebraic solution and the minimum number of students.`,
      fields: [
        numberField("independent-26-fixed-cost", "Total fixed cost in dollars", 3345),
        field("independent-26-inequality", "Average-cost inequality", [
          "(3345+12n)/n<20",
          "(12n+3345)/n<20",
          "3345/n+12<20",
          "12+3345/n<20",
          "20>(3345+12n)/n",
          "20>(12n+3345)/n",
          "20>3345/n+12",
          "20>12+3345/n",
        ]),
        field("independent-26-excluded", "Excluded value", "{0}", undefined, "excludedN"),
        field(
          "independent-26-algebraic-solution",
          "Algebraic solution, before applying the context",
          [
            "n<0 or n>418.125",
            "n<0 or n>3345/8",
            "(-∞,0)∪(3345/8,∞)",
            "(-∞,0)∪(418.125,∞)",
            "(-infinity,0)U(3345/8,infinity)",
            "(-infinity,0)U(418.125,infinity)",
          ],
        ),
        numberField("independent-26-minimum", "Minimum whole number of students", 419),
      ],
    },
  },
];
