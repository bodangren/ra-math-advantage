import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (id: string, label: string, answer: string | string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const logStep = (id: string, label: string, answer: string, hint?: string) => ({
  ...field(id, label, answer, hint),
  answerFormat: "logConversion" as const,
});

const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });

const intersectionGraph = (
  domain: [number, number],
  range: [number, number],
  logFieldId: string,
  targetFieldId: string,
  point: { x: number; y: number },
): NonNullable<Lesson11Example["guided"]["graph"]> => ({
  domain,
  range,
  axisLabels: ["x", "y"],
  instruction:
    "Enter the logarithmic rule and horizontal target. Choose bounds around the crossing. Mark the intersection on the graph.",
  findIntersections: true,
  logarithmicFunctions: [{ fieldId: logFieldId }],
  horizontalTargetField: targetFieldId,
  expectedPoints: [point],
});

export const lesson63Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Find common logarithms by using technology",
    worked: String.raw`Use a calculator to evaluate $\log 8$ to the nearest ten-thousandth. A common logarithm has base 10.

### Step 1. Enter the expression.

Use the common logarithm key and enter 8:

$$\log 8$$

### Step 2. Read and round the result.

The calculator gives approximately $0.903089987$. To four decimal places,

$$\log 8\approx0.9031.$$

This means $10^{0.9031}$ is approximately 8.

For a positive number $x$, the notation $\log x$ means $\log_{10}x$.`,
    guided: {
      prompt: String.raw`Use Worksheet #1. Evaluate $\log 18$ with a calculator. Enter the expression you use. Record at least eight decimal places of the calculator result. Then round to the nearest ten-thousandth.`,
      fields: [
        field(
          "guided-1-rule",
          "Calculator expression",
          ["log(18)", "log_10(18)"],
          "Use the common-log key. It uses base 10.",
        ),
        numberField("guided-1-calculator", "#1 calculator value before rounding", 1.255272505),
        numberField("guided-1-rounded", "#1 value rounded to four decimal places", 1.2553),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #6. Evaluate $\log 0.003$ with a calculator. Enter the expression you use. Record at least eight decimal places of the calculator result. Then round to the nearest ten-thousandth.`,
      fields: [
        field("independent-6-rule", "Calculator expression", [
          "log(0.003)",
          "log_10(0.003)",
          "log(.003)",
        ]),
        numberField(
          "independent-6-calculator",
          "#6 calculator value before rounding",
          -2.522878745,
        ),
        numberField("independent-6-rounded", "#6 value rounded to four decimal places", -2.5229),
      ],
    },
  },
  {
    number: 2,
    title: "Solve logarithmic equations by using exponential form",
    worked: String.raw`An earthquake has Richter scale magnitude $M=7$. Its energy $E$, in ergs, satisfies $\log E=11.8+1.5M$. Find the energy released.

### Step 1. Substitute the magnitude.

$$\log E=11.8+1.5(7)=22.3$$

### Step 2. Rewrite in exponential form.

Since the logarithm has base 10,

$$E=10^{22.3}.$$

### Step 3. Approximate the value.

$$E\approx1.9953\times10^{22}\approx2\times10^{22}\text{ ergs}.$$

The earthquake released about $2\times10^{22}$ ergs of energy.

When you solve for a quantity inside a common logarithm, use base 10 in exponential form.`,
    guided: {
      prompt: String.raw`Use Worksheet #8. The siren loudness is $L=138$ decibels. The model is $L=10\log R$, where $R$ is relative intensity. Solve for $R$. Give the result in scientific notation with two significant digits.`,
      fields: [
        field(
          "guided-8-equation",
          "#8 substitute L = 138",
          ["138=10log(R)", "138=10log_10(R)"],
          "Divide by 10 first. Then write the equation as a power of 10.",
        ),
        field("guided-8-divide", "#8 divide by 10", "13.8=log(R)"),
        field("guided-8-exponential", "#8 write in exponential form", "R=10^13.8"),
        numberField(
          "guided-8-significand",
          "Significand of the relative intensity, to two significant digits",
          6.3,
        ),
        numberField("guided-8-power", "Power of 10 in the relative intensity", 13),
      ],
    },
    independent: {
      prompt: String.raw`Word mixed exercise #48. Jo wants 1,000 dollars to grow to 10,000 dollars in 45 years. Interest compounds annually. The model is $t=1/\log(1+r)$, where $r$ is the annual rate as a decimal.

Isolate the logarithm and convert the equation to exponential form. Report the annual percentage rate to the nearest hundredth of a percent. Check the result graphically. Use $x$ for the rate as a decimal. Enter the horizontal rule and the log rule, then mark their intersection.`,
      fields: [
        field("isolate", "Equation after isolating the logarithm", [
          "log(1+r)=1/45",
          "1/45=log(1+r)",
          "log_10(1+r)=1/45",
        ]),
        field("exponential", "Equivalent exponential equation", ["1+r=10^(1/45)", "10^(1/45)=1+r"]),
        field("exact", "Exact expression for the decimal rate", ["10^(1/45)-1", "r=10^(1/45)-1"]),
        numberField("rate", "Annual rate, in percent", 5.25),
        field("target-rule", "Horizontal rule in y", ["y=1/45", "1/45"]),
        field("log-rule", "Logarithmic rule in x", ["y=log(x+1)", "log(x+1)"]),
      ],
      graph: {
        ...intersectionGraph([-0.15, 0.25], [-0.075, 0.11], "log-rule", "target-rule", {
          x: 0.0525,
          y: 0.02222,
        }),
        axisLabels: ["Rate as decimal", "Log value"],
        intersectionDigits: 5,
      },
    },
  },
  {
    number: 3,
    title: "Solve exponential equations by using logarithms",
    worked: String.raw`Solve $11^x=101$. Round $x$ to the nearest ten-thousandth.

### Step 1. Take the common logarithm of each side.

$$\log(11^x)=\log101$$

### Step 2. Apply the Power Property.

$$x\log11=\log101$$

### Step 3. Divide by $\log11$.

$$x=\frac{\log101}{\log11}\approx1.9247$$

### Step 4. Check the result graphically.

Graph $y=11^x$ and $y=101$. Look for a crossing between 1 and 2, because $11^1=11$ and $11^2=121$.`,
    workedGraph: {
      domain: [0.5, 2.2],
      range: [0, 150],
      exactPointLabels: true,
      functions: [
        { expression: "11^x", label: "Exponential function" },
        { expression: "101", label: "Horizontal target" },
      ],
      points: [{ x: 1.9247, y: 101, label: true }],
    },
    workedAfterGraph: String.raw`The crossing is approximately $(1.9247,101)$. The horizontal coordinate checks the algebraic solution.`,
    guided: {
      prompt: String.raw`Use Worksheet #9. Solve $4^{5k}=37$. Take the common logarithm of each side. Use the Power Property. Give $k$ to four decimal places.`,
      fields: [
        field(
          "guided-9-log-equation",
          "#9 take the logarithm of both sides",
          "log(4^(5k))=log(37)",
          "Taking the same common logarithm of both sides lets you move the exponent in front.",
        ),
        field("guided-9-power-property", "#9 apply the Power Property", "5k log(4)=log(37)"),
        field("guided-9-isolate", "#9 isolate k", "k=log(37)/(5log(4))"),
        numberField("guided-9-solution", "#9 k to four decimal places", 0.5209),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #12. Solve $5^{4x-2}=120$. Take the common logarithm of each side. Apply the Power Property, isolate $x$, and round to four decimal places.`,
      fields: [
        field(
          "independent-12-log-equation",
          "#12 take the logarithm of both sides",
          "log(5^(4x-2))=log(120)",
        ),
        field(
          "independent-12-power-property",
          "#12 apply the Power Property",
          "(4x-2)log(5)=log(120)",
        ),
        field("independent-12-isolate", "#12 isolate x", "x=(2+log(120)/log(5))/4"),
        numberField("independent-12-solution", "#12 x to four decimal places", 1.2437),
      ],
    },
  },
  {
    number: 4,
    title: "Solve exponential inequalities by using logarithms",
    worked: String.raw`Solve $6^{2y-5}<5^{3y}$. Round the boundary to the nearest ten-thousandth.

### Step 1. Take the common logarithm of both sides.

The common logarithm is increasing, so the inequality direction stays the same:

$$\log(6^{2y-5})<\log(5^{3y}).$$

### Step 2. Apply the Power Property and distribute.

$$ (2y-5)\log6<3y\log5$$

$$2y\log6-5\log6<3y\log5$$

### Step 3. Isolate $y$.

$$-5\log6<y(3\log5-2\log6)$$

Here $3\log5-2\log6\approx0.5406$, which is positive. Divide without reversing the inequality:

$$y>\frac{-5\log6}{3\log5-2\log6}\approx-7.1970.$$

### Step 4. Check a value in the solution set.

Use $y=0$. Then $6^{-5}<5^0$, or $\frac1{7776}<1$, which is true. Thus the solution is $y>-7.1970$ to the stated precision.

Always check the sign of a divisor before you divide an inequality.`,
    guided: {
      prompt: String.raw`Use Worksheet #15. Solve $7^{3x-1}\ge21$. Take common logarithms. Apply the Power Property. Check the sign of the coefficient before dividing. Give the boundary to four decimal places.`,
      fields: [
        field(
          "guided-15-log-inequality",
          "#15 take the logarithm of both sides",
          ["log(7^(3x-1))>=log(21)", "(3x-1)log(7)>=log(21)"],
          "The common logarithm increases on positive inputs. Keep the direction when you apply it.",
        ),
        field(
          "guided-15-distribute",
          "#15 distribute the Power Property",
          "3xlog(7)-log(7)>=log(21)",
        ),
        field("guided-15-isolate", "#15 isolate the x term", "3xlog(7)>=log(21)+log(7)"),
        field("guided-15-divisor", "#15 sign of the divisor", "3log(7)>0"),
        field("guided-15-solution", "#15 solution set", "x>=0.8549"),
      ],
    },
    independent: {
      prompt: String.raw`Use Mixed Exercise #32. Solve $7^{2n}>52^{4n+3}$. Take common logarithms and collect all terms with $n$. State the sign of the coefficient before you divide. Test $n=-1$ in the original inequality. Give the boundary to four decimal places.`,
      fields: [
        field(
          "independent-32-log-inequality",
          "#32 take the logarithm of both sides",
          "2nlog(7)>(4n+3)log(52)",
        ),
        field(
          "independent-32-collect",
          "#32 collect the terms with n",
          "n(2log(7)-4log(52))>3log(52)",
        ),
        field("independent-32-divisor-sign", "#32 sign of the coefficient", "2log(7)-4log(52)<0"),
        field("independent-32-solution", "#32 solution set after dividing", "n<-0.9950"),
        field(
          "independent-32-test",
          "#32 test n = -1 in the original inequality",
          "1/49>1/52; true",
        ),
      ],
    },
  },

  {
    number: 5,
    title: "Use the Change of Base Formula",
    worked: String.raw`Evaluate $\log_2 11$ by writing it in terms of common logarithms. Round to the nearest ten-thousandth.

### Step 1. Apply the Change of Base Formula.

$$\log_2 11=\frac{\log 11}{\log 2}$$

### Step 2. Evaluate the common logarithms and divide.

$$\begin{aligned}
\log 11&\approx1.041392685\\
\log 2&\approx0.301029996
\end{aligned}$$

$$\frac{1.041392685}{0.301029996}\approx3.4594$$

So $\log_2 11\approx3.4594$.

The Change of Base Formula writes a logarithm as a quotient with a common base.`,
    guided: {
      prompt: String.raw`Use Worksheet #21. Evaluate $\log_4 22$ by using common logarithms. Write the common-log numerator and denominator. Evaluate each to at least eight decimal places. Round the final quotient to the nearest ten-thousandth.`,
      fields: [
        logStep(
          "guided-21-change-base",
          "#21 Change of Base Formula",
          "log_4(22)=log(22)/log(4)",
          "Put the original argument on top and the original base on the bottom.",
        ),
        logStep(
          "guided-21-common-logs",
          "#21 common-log numerator and denominator",
          "log(22)/log(4)",
        ),
        numberField("guided-21-numerator", "#21 numerator to calculator precision", 1.342422681),
        numberField(
          "guided-21-denominator",
          "#21 denominator to calculator precision",
          0.602059991,
        ),
        numberField("guided-21-value", "#21 value to four decimal places", 2.2297),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #26. Evaluate $\log_5 0.4$ by using common logarithms. Write the common-log numerator and denominator. Evaluate each to at least eight decimal places. Round the final quotient to the nearest ten-thousandth.`,
      fields: [
        logStep(
          "independent-26-change-base",
          "#26 Change of Base Formula",
          "log_5(0.4)=log(0.4)/log(5)",
        ),
        logStep(
          "independent-26-common-logs",
          "#26 common-log numerator and denominator",
          "log(0.4)/log(5)",
        ),
        numberField(
          "independent-26-numerator",
          "#26 numerator to calculator precision",
          -0.397940009,
        ),
        numberField(
          "independent-26-denominator",
          "#26 denominator to calculator precision",
          0.698970004,
        ),
        numberField("independent-26-value", "#26 value to four decimal places", -0.5693),
      ],
    },
  },
  {
    number: 6,
    title: "Use the Change of Base Formula in context",
    worked: String.raw`A musical cent measures relative pitch. One octave is 1200 cents. The difference $n$ in cents between frequencies $a$ and $b$ is

$$n=1200\left(\log_2\frac{a}{b}\right).$$

Find frequency $a$ when $b=1661.22$ hertz and $n=1600$ cents.

### Step 1. Substitute the known values.

$$1600=1200\left(\log_2\frac{a}{1661.22}\right)$$

Divide by 1200:

$$\frac43=\log_2\frac{a}{1661.22}$$

### Step 2. Write the logarithm in common-log form.

$$\frac43=\frac{\log(a/1661.22)}{\log2}$$

### Step 3. Graph the equivalent system.

Enter $y=\frac43$ and $y=\log_2(x/1661.22)$ with $x$ in hertz. Mark the intersection.`,
    workedGraph: {
      domain: [0, 6000],
      range: [-5, 5],
      axisLabels: ["a (hertz)", "n/1200"],
      instruction:
        "The intersection of the two equations gives the frequency and the scaled pitch difference.",
      functions: [
        { expression: "4/3", label: "y = 4/3" },
        { expression: "log(x/1661.22)/log(2)", label: "y = log₂(x/1661.22)" },
      ],
      points: [{ x: 4186.01, y: 1.33, label: true }],
      exactPointLabels: true,
    },
    workedAfterGraph: String.raw`### Step 4. Interpret the crossing.

The graph uses the equivalent equations $y=\frac43$ and $y=\log_2(x/1661.22)$. The horizontal coordinate gives the unknown frequency. The vertical coordinate confirms $n/1200=1600/1200=4/3$. The frequency is about 4,186.01 hertz.`,
    guided: {
      prompt: String.raw`Use Worksheet #27. Annual restaurant revenue is $r=180+35\log_4x$, where $r$ is in thousands of dollars and $x$ is advertising spending in thousands of dollars. Find $x$ when revenue is $250{,}000$ dollars. First write the target in the model's units. Then isolate the logarithm, write it with common logarithms, enter the two graph rules, mark the intersection, and report the spending in dollars.`,
      fields: [
        field(
          "guided-27-target-units",
          "#27 revenue target in thousands of dollars",
          "250",
          "Divide the dollar amount by 1,000. Then subtract 180 and divide by 35.",
        ),
        logStep("guided-27-isolate", "#27 isolate the logarithm", "2=log_4(x)"),
        logStep("guided-27-common-logs", "#27 Change of Base Formula", "2=log(x)/log(4)"),
        field("guided-27-target-rule", "#27 horizontal target rule", "y=2"),
        field("guided-27-log-rule", "#27 logarithmic rule", "y=log_4(x)"),
        numberField("guided-27-x-coordinate", "#27 intersection x-coordinate", 16),
        numberField("guided-27-y-coordinate", "#27 intersection y-coordinate", 2),
        numberField("guided-27-spending", "#27 advertising spending in dollars", 16000),
      ],
      graph: intersectionGraph([-1, 30], [-2, 5], "guided-27-log-rule", "guided-27-target-rule", {
        x: 16,
        y: 2,
      }) as Lesson11Example["guided"]["graph"],
    },
    independent: {
      prompt: String.raw`Use Worksheet #28. The deer population model is $f(x)=2+10\log_9(x+2)$, where $f(x)$ is the population in hundreds and $x$ is years after 2012. Find when the population reaches 1500 deer. Convert 1500 deer to hundreds. Isolate the logarithm and write it with common logarithms. Enter the two graph rules. Mark and enter the intersection to the nearest hundredth. Then give the calendar year to the nearest year.`,
      fields: [
        field("independent-28-population-target", "#28 target population in hundreds", "15"),
        logStep("independent-28-isolate", "#28 isolate the logarithm", "1.3=log_9(x+2)"),
        logStep("independent-28-common-logs", "#28 Change of Base Formula", "1.3=log(x+2)/log(9)"),
        field("independent-28-target-rule", "#28 horizontal target rule", "y=1.3"),
        field("independent-28-log-rule", "#28 logarithmic rule", "y=log_9(x+2)"),
        numberField(
          "independent-28-x-coordinate",
          "#28 intersection x-coordinate, nearest hundredth",
          15.4,
        ),
        numberField("independent-28-y-coordinate", "#28 intersection y-coordinate", 1.3),
        numberField("independent-28-calendar-year", "#28 calendar year, nearest year", 2027),
      ],
      graph: intersectionGraph(
        [-3, 30],
        [-2, 4],
        "independent-28-log-rule",
        "independent-28-target-rule",
        { x: 15.4, y: 1.3 },
      ) as Lesson11Example["independent"]["graph"],
    },
  },
];
