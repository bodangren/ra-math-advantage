import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (id: string, label: string, answer: string | string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const numberField = (id: string, label: string, value: number, tolerance?: number) => ({
  id,
  label,
  answer: tolerance === undefined ? value : { value, tolerance },
});

export const lesson64NaturalLogLearn = String.raw`## Natural logarithms

The natural logarithm has base $e$. Write $\ln x$ for $\log_e x$.

### Inverse properties

For every real $x$, $\ln(e^x)=x$. For positive $x$, $e^{\ln x}=x$.

### Properties of natural logarithms

For positive $a$ and $b$ and real $r$:

$$\begin{aligned}
\ln(ab)&=\ln a+\ln b\\
\ln(a/b)&=\ln a-\ln b\\
\ln(a^r)&=r\ln a
\end{aligned}$$`;

type Point = { x: number; y: number };

const point = (x: number, y: number): Point => ({ x, y });
function dataTable(points: Point[], xLabel: string, yLabel: string) {
  return [
    `| ${xLabel} | ${yLabel} |`,
    "| ---: | ---: |",
    ...points.map(({ x, y }) => `| ${x} | ${y} |`),
  ].join("\n");
}

const gamingPoints = [
  point(1, 25.9),
  point(2, 33.9),
  point(3, 40.9),
  point(4, 46.3),
  point(5, 51.3),
  point(6, 55.7),
  point(7, 58.9),
  point(8, 61.6),
  point(9, 63.1),
  point(10, 63.7),
];
const festivalPoints = [
  point(1, 150),
  point(2, 223),
  point(3, 267),
  point(4, 290),
  point(5, 319),
  point(6, 339),
  point(7, 354),
  point(8, 367),
  point(9, 380),
  point(10, 402),
  point(11, 411),
];
const compoundPoints = [
  point(1, 800),
  point(2, 775),
  point(3, 742),
  point(4, 734),
  point(5, 719),
  point(6, 710),
  point(7, 703),
  point(8, 692),
  point(9, 689),
  point(10, 680),
];

const logarithmicRegression = (evaluation: number) => ({
  families: ["logarithmic" as const],
  expectedFamily: "logarithmic" as const,
  evaluation: { axis: "x" as const, value: evaluation },
  coefficientPlaces: 8,
});

export const lesson64Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Write equivalent logarithmic equations",
    worked: String.raw`Write each exponential equation in logarithmic form.

### Step 1. Convert $e^x=14$.

The definition of a natural logarithm gives $\log_e14=x$. Write $\log_e$ as $\ln$:

$$e^x=14\quad\Longleftrightarrow\quad\ln14=x.$$

### Step 2. Convert $e^7=x$.

Here $x$ is the argument of the logarithm:

$$e^7=x\quad\Longleftrightarrow\quad\ln x=7.$$

In $e^a=b$, the equivalent natural logarithm equation is $\ln b=a$.`,
    guided: {
      prompt: String.raw`Convert each exponential equation to natural logarithmic form. Worksheet #5 gives $e^x=3$. Worksheet #1 gives $e^{15}=x$.`,
      fields: [
        field(
          "guided-5-natural-log",
          "#5 natural logarithm form",
          ["ln(3)=x", "x=ln(3)", "ln3=x"],
          "The output of the exponential equation becomes the logarithm argument.",
        ),
        field("guided-1-natural-log", "#1 natural logarithm form", [
          "ln(x)=15",
          "15=ln(x)",
          "lnx=15",
        ]),
      ],
    },
    independent: {
      prompt: String.raw`Convert each exponential equation to natural logarithmic form. Worksheet #8 gives $e^x=8$. Worksheet #7 gives $e^4=x-3$. State the domain of the second logarithm.`,
      fields: [
        field("independent-8-natural-log", "#8 natural logarithm form", [
          "ln(8)=x",
          "x=ln(8)",
          "ln8=x",
        ]),
        field("independent-7-natural-log", "#7 natural logarithm form", ["ln(x-3)=4", "4=ln(x-3)"]),
        field("independent-7-domain", "#7 domain", ["x>3", "(3,infinity)", "(3,∞)"]),
      ],
    },
  },
  {
    number: 2,
    title: "Write equivalent exponential equations",
    worked: String.raw`Write each natural logarithm equation in exponential form.

### Step 1. Convert $\ln9=x$.

Replace $\ln$ with $\log_e$ and use the definition:

$$\ln9=x\quad\Longleftrightarrow\quad9=e^x.$$

### Step 2. Convert $\ln x\approx1.7347$.

The argument is $x$ and the exponent is $1.7347$:

$$\ln x\approx1.7347\quad\Longleftrightarrow\quad x\approx e^{1.7347}.$$

In $\ln b=a$, the equivalent exponential equation is $e^a=b$.`,
    guided: {
      prompt: String.raw`Convert each natural logarithm equation to exponential form. Worksheet #10 gives $\ln50=x$. Worksheet #13 gives $\ln x=8$.`,
      fields: [
        field(
          "guided-10-exponential",
          "#10 exponential form",
          ["e^x=50", "50=e^x"],
          "The argument equals e raised to the value of the natural logarithm.",
        ),
        field("guided-13-exponential", "#13 exponential form", ["x=e^8", "e^8=x"]),
      ],
    },
    independent: {
      prompt: String.raw`Convert each natural logarithm equation to exponential form. Worksheet #15 gives $\ln(0.0002)=x$. Worksheet #16 gives $\ln x\approx0.3345$. Preserve the approximation sign. Give the numerical estimate for #16 to four decimal places.`,
      fields: [
        field("independent-15-exponential", "#15 exponential form", ["e^x=0.0002", "0.0002=e^x"]),
        field("independent-16-exponential", "#16 approximate exponential form", [
          "x≈e^0.3345",
          "x≈e^(0.3345)",
          "x~=e^0.3345",
        ]),
        numberField("independent-16-approximation", "#16 x to four decimal places", 1.3972),
      ],
    },
  },
  {
    number: 3,
    title: "Simplify logarithmic expressions",
    worked: String.raw`Write $\frac13\ln8-\ln3+\ln9$ as a single logarithm.

### Step 1. Apply the Power Property.

$$\frac13\ln8=\ln(8^{1/3})=\ln2$$

### Step 2. Apply the Quotient Property.

$$\ln2-\ln3=\ln\left(\frac23\right)$$

### Step 3. Apply the Product Property.

$$\ln\left(\frac23\right)+\ln9=\ln\left(\frac23\cdot9\right)=\ln6$$

### Step 4. Check the result.

Enter the original expression and $\ln6$ in a calculator. Both give approximately $1.791759469$.`,
    guided: {
      prompt: String.raw`Write each expression as a single natural logarithm. Show the property used in each step.

- Worksheet #19. $3\ln3-\ln9$.
- Worksheet #22. $3\ln4+3\ln3$.`,
      fields: [
        field(
          "guided-19-power",
          "#19 apply the Power Property",
          ["3ln(3)=ln(3^3)", "ln(3^3)"],
          "Move the outside factor into the exponent before you combine logarithms.",
        ),
        field("guided-19-single-log", "#19 write as a single logarithm", "ln(3^3/9)=ln(3)"),
        field("guided-22-powers", "#22 apply the Power Property", "3ln(4)+3ln(3)=ln(4^3)+ln(3^3)"),
        field("guided-22-product", "#22 apply the Product Property", "ln(4^3*3^3)"),
        field("guided-22-single-log", "#22 simplify as a single logarithm", "ln(1728)"),
      ],
    },
    independent: {
      prompt: String.raw`Write each expression as a single natural logarithm. Show the power and quotient or product steps.

- Worksheet #25. $4\ln\left(\frac13\right)-6\ln\left(\frac19\right)$.
- Worksheet #26. $7\ln\left(\frac12\right)+5\ln2$.`,
      fields: [
        field(
          "independent-25-power",
          "#25 apply the Power Property",
          "4ln(1/3)-6ln(1/9)=ln((1/3)^4)-ln((1/9)^6)",
        ),
        field("independent-25-quotient", "#25 apply the Quotient Property", "ln((1/3)^4/(1/9)^6)"),
        field("independent-25-single-log", "#25 simplify as a single logarithm", "ln(6561)"),
        field(
          "independent-26-power",
          "#26 apply the Power Property",
          "7ln(1/2)+5ln(2)=ln((1/2)^7)+ln(2^5)",
        ),
        field("independent-26-product", "#26 apply the Product Property", "ln((1/2)^7*2^5)"),
        field("independent-26-single-log", "#26 simplify as a single logarithm", "ln(1/4)"),
      ],
    },
  },
  {
    number: 4,
    title: "Solve exponential equations with base e",
    worked: String.raw`Solve $-2e^{x+3}+8=-14$. Round to the nearest ten-thousandth.

### Step 1. Isolate the exponential expression.

$$-2e^{x+3}+8=-14$$

Subtract 8 from each side, then divide by $-2$:

$$-2e^{x+3}=-22\quad\Longrightarrow\quad e^{x+3}=11$$

### Step 2. Take the natural logarithm of each side.

$$\ln(e^{x+3})=\ln11\quad\Longrightarrow\quad x+3=\ln11$$

### Step 3. Solve for $x$.

$$x=\ln11-3\approx-0.6021$$

The solution is approximately $-0.6021$.`,
    guided: {
      prompt: String.raw`Use Worksheet #28. Solve $2e^x-1=11$. Isolate $e^x$. Then use the inverse relationship between $e^x$ and $\ln x$. Give the value to four decimal places.`,
      fields: [
        field(
          "guided-28-isolate",
          "#28 equation after adding 1",
          "2e^x=12",
          "Add 1 first. Then divide by 2 before you apply the natural logarithm.",
        ),
        field("guided-28-divide", "#28 divide by 2", "e^x=6"),
        field("guided-28-natural-log", "#28 take the natural logarithm", "x=ln(6)"),
        numberField("guided-28-value", "#28 x to four decimal places", 1.7918),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #30. Solve $e^{3x}=30$. Take the natural logarithm of each side. Isolate $x$ and round to four decimal places.`,
      fields: [
        field("independent-30-natural-log", "#30 take the natural logarithm", "3x=ln(30)"),
        field("independent-30-isolate", "#30 isolate x", "x=ln(30)/3"),
        numberField("independent-30-value", "#30 x to four decimal places", 1.1337),
      ],
    },
  },
  {
    number: 5,
    title: "Solve natural logarithmic equations",
    worked: String.raw`Solve $\frac16\ln(5x)=2$. Round to the nearest ten-thousandth.

### Step 1. Isolate the logarithm.

$$\frac16\ln(5x)=2\quad\Longrightarrow\quad\ln(5x)=12$$

### Step 2. Rewrite in exponential form.

$$5x=e^{12}$$

### Step 3. Solve for $x$ and check the argument.

$$x=\frac{e^{12}}5\approx32550.9583$$

The original argument is $5x=e^{12}>0$, so the solution is in the domain of $\ln(5x)$.`,
    guided: {
      prompt: String.raw`Use Worksheet #34. Solve $\ln(x-6)=1$. Give the domain and exponential equation. Solve for $x$ to four decimal places and check the original logarithm argument.`,
      fields: [
        field(
          "guided-34-domain",
          "#34 domain",
          ["x>6", "(6,infinity)", "(6,∞)"],
          "The input of a natural logarithm must be positive.",
        ),
        field("guided-34-exponential", "#34 exponential form", ["x-6=e^1", "x-6=e", "e=x-6"]),
        field("guided-34-solution", "#34 solve for x", "x=6+e"),
        numberField("guided-34-approximation", "#34 x to four decimal places", 8.7183),
        field("guided-34-argument-check", "Exact value of the original argument", [
          "e",
          "e^1",
          "x-6=e",
        ]),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #37. Solve $\ln(3x)+\ln(2x)=9$. Combine the logarithms, solve the resulting equation, and enter both algebraic candidates. Then test both candidates in the original logarithms. State the domain restriction. In each original logarithm, report whether the argument is positive or negative for the smaller candidate and the larger candidate. Round the candidate values and solution to four decimal places.`,
      fields: [
        field("independent-37-combine", "#37 combine the logarithms", "ln(6x^2)=9"),
        field("independent-37-exponential", "#37 rewrite in exponential form", "6x^2=e^9"),
        field("independent-37-candidates", "#37 algebraic candidates", [
          "-e^(9/2)/sqrt(6), e^(9/2)/sqrt(6)",
          "±e^(9/2)/sqrt(6)",
        ]),
        numberField(
          "independent-37-negative-candidate",
          "#37 first candidate, approximate value",
          -36.7493,
        ),
        numberField(
          "independent-37-positive-candidate",
          "#37 second candidate, approximate value",
          36.7493,
        ),
        field("independent-37-domain", "#37 domain restriction from the original equation", [
          "x>0",
          "(0,infinity)",
          "(0,∞)",
        ]),
        field("small-left", "Sign of 3x at the smaller candidate", "negative"),
        field("small-right", "Sign of 2x at the smaller candidate", "negative"),
        field("large-left", "Sign of 3x at the larger candidate", "positive"),
        field("large-right", "Sign of 2x at the larger candidate", "positive"),
        numberField(
          "independent-37-valid-solution",
          "#37 valid solution, to four decimal places",
          36.7493,
        ),
      ],
    },
  },

  {
    number: 6,
    title: "Apply Functions with Base e",
    worked: String.raw`Newton's Law of Cooling models the soup temperature by

$$T(t)=T_a+(T_0-T_a)e^{-0.032t},$$

where $T_a$ is the room temperature, $T_0$ is the initial soup temperature, and $t$ is time in minutes.

### Step 1. Find the temperature after 30 minutes.

Use $T_a=72$, $T_0=200$, and $t=30$.

$$\begin{aligned}
T(30)&=72+(200-72)e^{-0.032(30)}\\
&=72+128e^{-0.96}\\
&\approx121.0103
\end{aligned}$$

The soup is about $121^\circ\text{F}$ after 30 minutes.

### Step 2. Find when the soup is at least $180^\circ\text{F}$.

$$\begin{aligned}
180&\le72+128e^{-0.032t}\\
108&\le128e^{-0.032t}\\
0.84375&\le e^{-0.032t}\\
\ln(0.84375)&\le-0.032t\\
\frac{\ln(0.84375)}{-0.032}&\ge t
\end{aligned}$$

The inequality reverses when we divide by $-0.032$. Thus $t\le5.3093$. Since time starts at zero, the soup stays at least $180^\circ\text{F}$ for $0\le t\le5.3093$ minutes.

### Step 3. Find the required initial temperature.

Set $T_a=75$, $t=7$, and require $T(7)\ge180$.

$$\begin{aligned}
180&\le75+(T_0-75)e^{-0.224}\\
105&\le(T_0-75)e^{-0.224}\\
105e^{0.224}&\le T_0-75\\
75+105e^{0.224}&\le T_0\\
206.3625&\le T_0
\end{aligned}$$

The soup must start at about $206.3625^\circ\text{F}$ or hotter.`,
    guided: {
      prompt: String.raw`Worksheet #40. Monique initially deposits 4,000 dollars. The account earns 3.4% per year compounded continuously. Use $A=Pe^{rt}$, with time in years.

1. Substitute in the model and find the balance after 5 years to the nearest cent.
2. Find the amount of time needed for a balance of at least 6,000 dollars. Write the exact cutoff and round it to the nearest hundredth of a year.
3. Find the least deposit that gives a balance of at least 10,000 dollars after 10 years. Write the exact cutoff and round up to the next cent.`,
      fields: [
        {
          id: "guided-40-model",
          label: "Expression for the balance after 5 years",
          answer: ["4000e^(0.034*5)", "4000e^0.17", "A=4000e^(0.034*5)"],
          hint: "Convert the rate to a decimal. Multiply that rate by the number of years.",
        },
        numberField("guided-40-balance", "Balance after 5 years, in dollars", 4741.22, 0.00499),
        {
          id: "guided-40-time-cutoff",
          label: "Exact expression for the time cutoff",
          answer: ["ln(6000/4000)/0.034", "ln(1.5)/0.034"],
        },
        {
          id: "guided-40-time-direction",
          label: "Relation of t to the cutoff",
          answer: [">=", "at least", "greater than or equal to"],
        },
        numberField(
          "guided-40-time",
          "Time cutoff to the nearest hundredth of a year",
          11.93,
          0.00499,
        ),
        {
          id: "guided-40-principal-cutoff",
          label: "Exact expression for the principal cutoff",
          answer: ["10000/e^0.34", "10000e^-0.34", "10000e^(-0.34)"],
        },
        {
          id: "guided-40-principal-direction",
          label: "Relation of P to the cutoff",
          answer: [">=", "at least", "greater than or equal to"],
        },
        numberField(
          "guided-40-principal",
          "Minimum principal in dollars and cents",
          7117.71,
          0.00499,
        ),
      ],
    },
    independent: {
      prompt: String.raw`Worksheet #41. Sarita initially deposits 750 dollars. The account earns 2.7% per year compounded continuously. Use $A=Pe^{rt}$, with time in years.

1. Substitute in the model and find the balance after 3 years to the nearest cent.
2. Find the time needed for a balance of at least 2,000 dollars. Write the cutoff and the direction. Give the time cutoff to the nearest hundredth of a year.
3. Find the least deposit that gives a balance of at least 1,000 dollars after 5 years. Write the cutoff and round up to the next cent.`,
      fields: [
        {
          id: "independent-41-model",
          label: "Expression for the balance after 3 years",
          answer: ["750e^(0.027*3)", "750e^0.081", "A=750e^(0.027*3)"],
        },
        numberField("independent-41-balance", "Balance after 3 years, in dollars", 813.28, 0.00499),
        {
          id: "independent-41-time-cutoff",
          label: "Exact expression for the time cutoff",
          answer: ["ln(2000/750)/0.027", "ln(8/3)/0.027"],
        },
        {
          id: "independent-41-time-direction",
          label: "Relation of t to the cutoff",
          answer: [">=", "at least", "greater than or equal to"],
        },
        numberField(
          "independent-41-time",
          "Time cutoff to the nearest hundredth of a year",
          36.33,
          0.00499,
        ),
        {
          id: "independent-41-principal-cutoff",
          label: "Exact expression for the principal cutoff",
          answer: ["1000/e^0.135", "1000e^-0.135", "1000e^(-0.135)"],
        },
        {
          id: "independent-41-principal-direction",
          label: "Relation of P to the cutoff",
          answer: [">=", "at least", "greater than or equal to"],
        },
        numberField(
          "independent-41-principal",
          "Minimum principal in dollars and cents",
          873.72,
          0.00499,
        ),
      ],
    },
  },
  {
    number: 7,
    title: "Examine Logarithmic Data",
    worked: String.raw`The table gives the percentage of people in the United States who played games on mobile phones, $x$ years after 2010. The source marks values for 2016 and later as projected.

${dataTable(gamingPoints, "Years since 2010 (x)", "People who play games (%) (y)")}

### Step 1. Plot the observations.

Enter each ordered pair and make a discrete scatter plot. The points rise quickly at first, then rise more slowly. This shape can fit a natural logarithmic model.

### Step 2. Find the natural logarithmic regression.

Run LnReg with the year values as $x$ and the percentages as $y$. The fit is

$$y=23.32370716+17.74732563\ln x.$$

The correlation coefficient is $r\approx0.99335564$. The coefficient of determination is $R^2\approx0.98675543$. Both values show a strong fit to these data.`,
    workedGraph: {
      domain: [0, 16],
      range: [0, 100],
      axisLabels: ["Years since 2010", "Players (%)"],
      points: gamingPoints,
      functions: [
        {
          expression: "23.32370716+17.74732563*ln(x)",
          label: "Natural logarithmic regression",
          color: "#12665a",
        },
      ],
      instruction:
        "The points show the source table values. The curve shows the logarithmic model.",
    },
    workedAfterGraph: String.raw`### Step 3. Predict the percentage in 2025.

The year 2025 is $x=15$ years after 2010.

$$\begin{aligned}
y(15)&=23.32370716+17.74732563\ln(15)\\
&\approx71.38436
\end{aligned}$$

The model predicts about $71.4\%$. This is an extrapolation because $x=15$ is outside the observed range $1\le x\le10$.

### Step 4. Describe the fitted graph.

Its algebraic domain is $x>0$ and its range is all real numbers. The curve increases and has no $y$-intercept. Set $y=0$ to find the $x$-intercept.

$$x=e^{-23.32370716/17.74732563}\approx0.2687$$

The fitted curve falls without bound as $x$ approaches zero from the right. It rises without bound as $x$ increases. A percentage must stay between 0 and 100. Use the fit only where it makes sense for the observed context.`,
    guided: {
      prompt: String.raw`Worksheet #42. The table gives festival attendance since the festival began in 2005. Plot all observations as discrete points. Run natural logarithmic regression and view its curve with the data. Record the fitted coefficients and $R^2$. Use the regression to predict attendance in 2025. Round to the nearest person. Identify the type of prediction.

${dataTable(festivalPoints, "Years since 2005 (x)", "People (y)")}`,
      fields: [
        {
          ...numberField("intercept", "Intercept a to the nearest thousandth", 147.334, 0.0005),
          hint: "Fit the observed attendance against the natural logarithm of each year value.",
        },
        numberField(
          "coefficient",
          "Coefficient of ln(x) to the nearest thousandth",
          107.49,
          0.0005,
        ),
        numberField(
          "fit",
          "Coefficient of determination R² to the nearest thousandth",
          0.997,
          0.0005,
        ),
        numberField("guided-42-attendance", "Predicted attendance in 2025, in people", 469, 0.49),
        { id: "prediction", label: "Type of prediction", answer: ["extrapolation"] },
      ],
      graph: {
        domain: [0, 21],
        range: [100, 500],
        axisLabels: ["Years since 2005", "People"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: festivalPoints,
        instruction:
          "Plot each data pair. Then run the logarithmic fit and compare the curve with the observations.",
      },
      familyRegression: logarithmicRegression(20),
    },
    independent: {
      prompt: String.raw`Worksheet #43. The table gives the mass of a decaying compound $x$ years after it was made. Plot all observations as discrete points. Run natural logarithmic regression and view its curve with the data. Record the fitted coefficients and $R^2$. Use the regression to estimate the mass after 30 years. Round to the nearest hundredth of a gram. Identify the type of prediction.

${dataTable(compoundPoints, "Years (x)", "Mass (g) (y)")}`,
      fields: [
        numberField("intercept", "Intercept a to the nearest thousandth", 804.299, 0.0005),
        numberField(
          "coefficient",
          "Coefficient of ln(x) to the nearest thousandth",
          -52.898,
          0.0005,
        ),
        numberField(
          "fit",
          "Coefficient of determination R² to the nearest thousandth",
          0.992,
          0.0005,
        ),
        numberField(
          "independent-43-mass",
          "Predicted mass after 30 years, in grams",
          624.38,
          0.00499,
        ),
        { id: "prediction", label: "Type of prediction", answer: ["extrapolation"] },
      ],
      graph: {
        domain: [0, 31],
        range: [600, 825],
        axisLabels: ["Years", "Mass (g)"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: compoundPoints,
        instruction:
          "Plot each data pair. Then run the logarithmic fit and compare the curve with the observations.",
      },
      familyRegression: logarithmicRegression(30),
    },
  },
];
