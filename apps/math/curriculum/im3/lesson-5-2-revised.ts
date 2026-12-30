import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const textField = (id: string, label: string, answer: string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const numericField = (id: string, label: string, value: number, tolerance = 1e-8) => ({
  id,
  label,
  answer: { value, tolerance },
});

export const lesson52Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Solve exponential equations algebraically",
    worked: String.raw`Solve each equation by rewriting both sides with the same positive base.

### Step 1. Solve $4^{5x+1}=64^7$.

$$\begin{aligned}
4^{5x+1}&=64^7\\
4^{5x+1}&=(4^3)^7\\
4^{5x+1}&=4^{21}\\
5x+1&=21\\
5x&=20\\
x&=4
\end{aligned}$$

### Step 2. Solve $\left(\frac12\right)^{4x-16}=16^{2x-5}$.

$$\begin{aligned}
\left(\frac12\right)^{4x-16}&=16^{2x-5}\\
\left(2^{-1}\right)^{4x-16}&=(2^4)^{2x-5}\\
2^{-4x+16}&=2^{8x-20}\\
-4x+16&=8x-20\\
36&=12x\\
x&=3
\end{aligned}$$

Both equations have the same base on each side. Since the base is positive and not 1, the exponents must be equal.`,
    guided: {
      prompt: String.raw`Solve both equations. Use ^ for powers. Rewrite both sides with a common base. Show the transformed exponents, solve, and check each result in the original equation.

$$\text{2. }9^{8x-4}=81^{3x+6}$$

$$\text{27. }\left(\frac12\right)^{4x+1}=8^{2x+1}$$`,
      fields: [
        textField("guided-2-rewrite", "#2 equation rewritten with base 9", ["9^(8x-4)=9^(6x+12)", "9^{8x-4}=9^{6x+12}", "9^(8x-4)=(9^2)^(3x+6)"], "Rewrite 81 as a power of 9."),
        textField("guided-2-exponents", "#2 equation after equating exponents", ["8x-4=6x+12", "8x-4=2(3x+6)"]),
        numericField("guided-2-solution", "#2 solution", 8),
        textField("guided-2-check", "#2 check using the original equation", ["9^60=81^30", "9^{60}=81^{30}"]),
        textField("guided-27-rewrite", "#27 equation rewritten with base 2", ["2^(-4x-1)=2^(6x+3)", "2^{-(4x+1)}=2^{3(2x+1)}", "(2^-1)^(4x+1)=(2^3)^(2x+1)"] , "Rewrite 1/2 as 2⁻¹ and 8 as 2³. Distribute each exponent."),
        textField("guided-27-exponents", "#27 equation after equating exponents", ["-4x-1=6x+3", "-(4x+1)=3(2x+1)", "-1(4x+1)=3(2x+1)"]),
        numericField("guided-27-solution", "#27 solution", -0.4),
        textField("guided-27-check", "#27 check using the original equation", ["(1/2)^(-3/5)=8^(1/5)"]),
      ],
    },
    independent: {
      prompt: String.raw`Solve both equations. Use ^ for powers. Rewrite each equation with the smallest whole-number base greater than 1. Show both transformed exponents, solve, and check each candidate in its original equation.

$$\text{5. }9^{-x+5}=27^{6x-10}$$

$$\text{28. }\left(\frac15\right)^{x-5}=25^{3x+2}$$`,
      fields: [
        textField("independent-5-rewrite", "#5 equation rewritten with base 3", ["3^(-2x+10)=3^(18x-30)", "3^{2(-x+5)}=3^{3(6x-10)}", "(3^2)^(-x+5)=(3^3)^(6x-10)"]),
        textField("independent-5-exponents", "#5 equation after equating exponents", ["-2x+10=18x-30", "2(-x+5)=3(6x-10)"]),
        numericField("independent-5-solution", "#5 solution", 2),
        textField("independent-5-check", "#5 check using the original equation", ["9^3=27^2", "729=729", "9^(-2+5)=27^(6*2-10)", "9^(-2+5)=27^(6(2)-10)", "9^(-2+5)=27^(12-10)", "3^6=3^6"]),
        textField("independent-28-rewrite", "#28 equation rewritten with base 5", ["5^(-x+5)=5^(6x+4)", "5^{-(x-5)}=5^{2(3x+2)}", "(5^-1)^(x-5)=(5^2)^(3x+2)"]),
        textField("independent-28-exponents", "#28 equation after equating exponents", ["-x+5=6x+4", "-(x-5)=2(3x+2)", "-1(x-5)=2(3x+2)"]),
        {id: "independent-28-solution", label: "#28 solution as an exact fraction", answer: ["1/7"], answerFormat: "fraction"},
        textField("independent-28-check", "#28 check using the original equation", ["(1/5)^(1/7-5)=25^(3/7+2)", "(1/5)^(1/7-5)=25^(3(1/7)+2)", "(1/5)^(1/7-5)=25^(3*1/7+2)", "(1/5)^(-34/7)=25^(17/7)", "5^(34/7)=5^(34/7)"]),
      ],
    },
  },
{
  number: 2,
  title: "Solve an exponential equation by graphing",
  worked: String.raw`Use a graph and a table to estimate when a 30-second Super Bowl advertisement first cost more than 1 million dollars.

### Step 1. Write the exponential model.

The initial cost is 58,000 dollars, or 0.058 million dollars. The cost increases by 9.9% per Super Bowl, so the growth factor is $1+0.099=1.099$. Let $x$ be the number of Super Bowls after the $x=0$ baseline. Use that baseline explicitly: $C(0)=0.058$ million, and the model assigns $x=30$ to Super Bowl 30 and $x=31$ to Super Bowl 31.

$$C(x)=0.058(1.099)^x$$

### Step 2. Graph the model with the target cost.

Graph $y=0.058(1.099)^x$ and $y=1$. Their intersection is approximately $(30.16,1)$. This point means the modeled cost reaches $1$ million about 30.16 Super Bowls after the $x=0$ baseline.

### Step 3. Check the whole-number event.

| $x$ | $C(x)$, in millions |
|---:|---:|
| $30$ | $0.984824$ |
| $31$ | $1.082322$ |

The cost is below $1$ million at $x=30$ and above $1$ million at $x=31$. The first whole-number event above $1$ million is Super Bowl 31.`,
  workedGraph: {
    domain: [0, 40],
    range: [0, 4],
    axisLabels: ["Event number", "Cost (million dollars)"],
    exactPointLabels: true,
    functions: [
      { expression: "0.058*1.099^x", label: "C(x)=0.058(1.099)^x", color: "#12665a" },
      { expression: "1", label: "Target: $1 million", color: "#64748b", dashed: true },
    ],
    points: [
      { x: 30, y: 0.9848243 },
      { x: 30.16, y: 1, label: true },
      { x: 31, y: 1.0823219 },
    ],
    instruction: "The intersection is near (30.16,1). Compare the neighboring whole-number events 30 and 31.",
  },
  guided: {
    prompt: String.raw`Model the world population that was 6,071,675,206 in 2000 and grows by 1.2% per year. Use population in millions and let $x$ be years after 2000. Write the model. Graph the model and the target $y=8000$ million. Mark their crossing with the graph tool. Evaluate the two adjacent whole-year levels. Give the calendar year of the crossing and the first whole-year mark above the target. Give the crossing coordinates to the nearest hundredth and the crossing year to the nearest year.`,
    fields: [
      textField("model", "Population model in millions", ["6071.675206*(1.012)^x", "6071.675206*1.012^x", "6071.675206(1.012)^x"], "Convert the count to millions. Add the annual growth rate as a decimal to 1."),
      numericField("target", "Target population in millions", 8000),
      numericField("crossing-x", "Intersection x-coordinate", 23.12),
      numericField("crossing-y", "Intersection population in millions", 8000),
      numericField("p23", "Population at x=23, in millions", 7988.4095, 0.1),
      numericField("p24", "Population at x=24, in millions", 8084.2704, 0.1),
      numericField("nearest-year", "Calendar year of the crossing, to the nearest year", 2023),
      numericField("whole-year", "First whole-year mark above 8 billion", 2024),
    ],
    table: { rows: [
      { input: "23 years after 2000", fieldId: "p23" },
      { input: "24 years after 2000", fieldId: "p24" },
    ] },
    graph: {
      domain: [0, 40],
      range: [0, 12000],
      axisLabels: ["Years after 2000", "Population (millions)"],
      exponentialFunctions: [{ fieldId: "model", variable: "x" }],
      horizontalTargetField: "target",
      findIntersections: true,
      expectedPoints: [{ x: 23.12, y: 8000 }],
      instruction: "Graph the population model and y=8000. Mark the intersection and use its x-coordinate to check the neighboring whole years.",
    },
  },
  independent: {
    prompt: String.raw`A phone battery starts with 8 hours of battery life. Its battery life decreases by 30% per year. Write an exponential model for the battery life $B(x)$ after $x$ years. Graph the model with the target $y=2$ hours. Mark the intersection and give its coordinates to the nearest hundredth. Check the neighboring whole-year values. Report the time to the nearest tenth of a year.`,
    fields: [
      textField("model", "Battery-life model", ["8*(0.7)^x", "8*0.7^x", "8(0.7)^x"]),
      numericField("target", "Target battery life in hours", 2),
      numericField("crossing-x", "Intersection x-coordinate", 3.89),
      numericField("crossing-y", "Intersection battery life in hours", 2),
      numericField("b3", "Battery life after 3 years, in hours", 2.744, 0.01),
      numericField("b4", "Battery life after 4 years, in hours", 1.9208, 0.01),
      numericField("years", "Time to reach 2 hours, to the nearest tenth", 3.9),
    ],
    table: { rows: [
      { input: "3 years", fieldId: "b3" },
      { input: "4 years", fieldId: "b4" },
    ] },
    graph: {
      domain: [0, 10],
      range: [0, 9],
      axisLabels: ["Time (years)", "Battery life (hours)"],
      exponentialFunctions: [{ fieldId: "model", variable: "x" }],
      horizontalTargetField: "target",
      findIntersections: true,
      expectedPoints: [{ x: 3.89, y: 2 }],
      instruction: "Graph the exponential model and y=2 hours. Use nearby whole-year values to check the crossing, then round the intersection time to the nearest tenth.",
    },
  },
},
  {
    number: 3,
    title: "Use the compound interest formula",
    worked: String.raw`Luciana deposits 1,700 dollars in an account that pays 1.8% annual interest compounded monthly. Find the balance after 5 years.

### Step 1. Identify each variable and the monthly rate.

$$P=1700,\quad r=0.018,\quad n=12,\quad t=5$$

The periodic rate is $r/n=0.018/12=0.0015$. The total number of periods is $nt=12(5)=60$.

### Step 2. Substitute into the compound interest formula.

$$\begin{aligned}
A&=P\left(1+\frac{r}{n}\right)^{nt}\\
 &=1700\left(1+\frac{0.018}{12}\right)^{12(5)}\\
 &=1700(1.0015)^{60}\\
 &\approx 1859.97
\end{aligned}$$

After 5 years, the balance is about 1,859.97 dollars.`,
    guided: {
      prompt: String.raw`Siobhan deposits 1,200 dollars at 5.2% annual interest compounded monthly for 4 years. Identify P, r, n, and t. Find the periodic rate and total number of periods. Substitute in the formula and round the balance to the nearest cent.`,
      fields: [
        numericField("guided-P", "Principal P, in dollars", 1200),
        numericField("guided-r", "Annual rate r as a decimal", 0.052),
        textField("guided-n", "Compounding periods each year n", ["12"], "For monthly compounding, count the months in one year."),
        numericField("guided-t", "Time t, in years", 4),
        { id:"guided-periodic-rate", label:"Periodic rate r/n, as a fraction or to six decimal places", answer:"13/3000", answerFormat:"fractionOrSixPlaces" },
        numericField("guided-total-periods", "Total periods nt", 48),
        textField("guided-substitution", "Substitute P, r, n, and t", ["A=1200(1+0.052/12)^48", "A=1200(1+0.052/12)^(12*4)", "1200(1+0.052/12)^(12*4)", "1200(1+0.052/12)^48"]),
        numericField("guided-balance", "Balance after 4 years, to the nearest cent", 1476.79),
      ],
    },
    independent: {
      prompt: String.raw`Nancy deposits 2,500 dollars at 6.1% annual interest compounded quarterly for 10 years. Identify P, r, n, and t. Find the periodic rate and total number of periods. Substitute in the formula and round the balance to the nearest cent.`,
      fields: [
        numericField("independent-P", "Principal P, in dollars", 2500),
        numericField("independent-r", "Annual rate r as a decimal", 0.061),
        numericField("independent-n", "Compounding periods each year n", 4),
        numericField("independent-t", "Time t, in years", 10),
        { id:"independent-periodic-rate", label:"Periodic rate r/n, as a fraction or to six decimal places", answer:"61/4000", answerFormat:"fractionOrSixPlaces" },
        numericField("independent-total-periods", "Total periods nt", 40),
        textField("independent-substitution", "Substitute P, r, n, and t", ["A=2500(1+0.061/4)^40", "A=2500(1+0.061/4)^(4*10)", "2500(1+0.061/4)^(4*10)", "2500(1+0.061/4)^40"]),
        numericField("independent-balance", "Balance after 10 years, to the nearest cent", 4579.94),
      ],
    },
  },
  {
    number: 4,
    title: "Solve exponential inequalities algebraically",
    worked: String.raw`Solve $27^{2x+6}\ge81^{x-5}$.

### Step 1. Rewrite both sides with base 3.

$$\begin{aligned}
27^{2x+6}&\ge81^{x-5}\\
(3^3)^{2x+6}&\ge(3^4)^{x-5}\\
3^{6x+18}&\ge3^{4x-20}
\end{aligned}$$

### Step 2. Compare the exponents.

Since $3>1$, the inequality direction stays the same.

$$\begin{aligned}
6x+18&\ge4x-20\\
2x&\ge-38\\
x&\ge-19
\end{aligned}$$

The solution set is $\{x\mid x\ge-19\}$, or $[-19,\infty)$.`,
    guided: {
      prompt: String.raw`Solve $\left(\frac1{36}\right)^{6x-3}>6^{3x-9}$. Rewrite both sides with base 6. Compare exponents, solve the inequality, and state the solution set in interval notation. Pay attention when you divide by a negative coefficient.`,
      fields: [
        textField("guided-rewrite", "Rewrite 1/36 as a power of 6", ["(6^-2)^(6x-3)>6^(3x-9)", "6^{-2(6x-3)}>6^{3x-9}"], "Since 36=6², its reciprocal is 6⁻²."),
        textField("guided-powers", "Inequality after applying the power rule", ["6^(-12x+6)>6^(3x-9)"]),
        textField("guided-exponents", "Inequality after comparing exponents", ["-12x+6>3x-9"]),
        textField("guided-negative-step", "Inequality after collecting x terms", ["-15x>-15"]),
        textField("guided-solution", "Solution after dividing by −15", ["x<1"]),
        textField("guided-interval", "Solution interval", ["(-infinity,1)", "(-∞,1)"]),
      ],
    },
    independent: {
      prompt: String.raw`Solve $\left(\frac1{27}\right)^{3x+13}\le9^{5x-\frac12}$. Rewrite both sides with base 3. Show the transformed exponents, solve, and state the solution set as an inequality and interval.`,
      fields: [
        textField("independent-rewrite", "Rewrite 1/27 and 9 as powers of 3", ["(3^-3)^(3x+13)<= (3^2)^(5x-1/2)", "3^{-3(3x+13)}<=3^{2(5x-1/2)}"]),
        textField("independent-powers", "Inequality after applying the power rule", ["3^(-9x-39)<=3^(10x-1)"]),
        textField("independent-exponents", "Inequality after comparing exponents", ["-9x-39<=10x-1"]),
        textField("independent-negative-step", "Inequality after collecting x terms", ["-19x<=38", "19x>=-38"]),
        textField("independent-solution", "Solution inequality", ["x>=-2"]),
        textField("independent-interval", "Solution interval", ["[-2,infinity)", "[-2,∞)"]),
      ],
    },
  },
];
