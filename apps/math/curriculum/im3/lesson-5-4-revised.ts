import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (id: string, label: string, answer: string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const numberField = (id: string, label: string, answer: number, tolerance = 1e-8) => ({
  id,
  label,
  answer: { value: answer, tolerance },
});

export const lesson54Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Identify geometric sequences",
    worked: String.raw`Determine whether $2,6,15,30,\ldots$ is geometric.

### Step 1. Find the ratios of consecutive terms.

$$\frac62=3,\qquad\frac{15}{6}=2.5,\qquad\frac{30}{15}=2$$

### Step 2. Compare the ratios.

The ratios are not equal. There is no common ratio, so the sequence is not geometric.`,
    guided: {
      prompt: String.raw`Find every ratio of a term to the term before it. Decide whether each sequence has a constant common ratio. State whether each sequence is geometric.`,
      fields: [
        field("guided-1-ratios", "#1 ratios for 5, 7, 9, 11, 13", ["7/5,9/7,11/9,13/11", "1.4,1.285714,1.222222,1.181818"], "Divide each term by the term directly before it."),
        field("guided-1-constant", "#1 Are the ratios constant?", ["no", "not constant"]),
        field("guided-1-result", "#1 Is the sequence geometric?", ["no", "not geometric"]),
        field("guided-2-ratios", "#2 ratios for 3, 6, 12, 24, 48", ["2,2,2,2"]),
        numberField("guided-2-common", "#2 common ratio", 2),
        field("guided-2-result", "#2 Is the sequence geometric?", ["yes", "geometric"]),
      ],
    },
    independent: {
      prompt: String.raw`Find every ratio of a term to the term before it. Decide whether each sequence has a constant common ratio. State whether each sequence is geometric.`,
      fields: [
        field("independent-5-ratios", "#5 ratios for 60, 48, 36, 24, 12", ["4/5,3/4,2/3,1/2", "0.8,0.75,0.666667,0.5", "0.8,0.75,2/3,0.5"]),
        field("independent-5-constant", "#5 Are the ratios constant?", ["no", "not constant"]),
        field("independent-5-result", "#5 Is the sequence geometric?", ["no", "not geometric"]),
        field("independent-6-ratios", "#6 ratios for 8000, −2000, 500, −125", ["-1/4,-1/4,-1/4", "-0.25,-0.25,-0.25"]),
        numberField("independent-6-common", "#6 common ratio", -0.25),
        field("independent-6-result", "#6 Is the sequence geometric?", ["yes", "geometric"]),
      ],
    },
  },
  {
    number: 2,
    title: "Graph geometric sequences",
    worked: String.raw`Find and graph the first six terms of $-1,-2,-4,\ldots$.

### Step 1. Find the common ratio.

$$r=\frac{-2}{-1}=2$$

### Step 2. Find the terms for indices 1 through 6.

Multiply each term by 2 to get the next term.

| Index $n$ | Term $a_n$ |
|---:|---:|
| 1 | $-1$ |
| 2 | $-2$ |
| 3 | $-4$ |
| 4 | $-8$ |
| 5 | $-16$ |
| 6 | $-32$ |

### Step 3. Plot the sequence as six separate points.

Use each row as one coordinate pair. Leave the points separate.

The domain is $\{1,2,3,4,5,6\}$.

The range is $\{-1,-2,-4,-8,-16,-32\}$.`,
    workedGraph: {
      domain: [0, 7], range: [-36, 6], axisLabels: ["n", "aₙ"],
      points: [
        { x: 1, y: -1 }, { x: 2, y: -2 }, { x: 3, y: -4 },
        { x: 4, y: -8 }, { x: 5, y: -16 }, { x: 6, y: -32 },
      ],
      instruction: "Show six separate points. A sequence graph does not include a curve between indices.",
    },
    guided: {
      prompt: String.raw`Graph the first six terms of $-1,-3,-9,\ldots$. Find the common ratio and next three terms. Complete the indexed table, plot all six separate points, and state the index domain and range.`,
      fields: [
        numberField("guided-ratio", "Common ratio", 3),
        numberField("guided-a1", "Term a₁", -1), numberField("guided-a2", "Term a₂", -3),
        numberField("guided-a3", "Term a₃", -9), numberField("guided-a4", "Term a₄", -27),
        numberField("guided-a5", "Term a₅", -81), numberField("guided-a6", "Term a₆", -243),
        { id: "guided-domain", label: "Index domain", hint: "State the indices of the terms that you place on the graph.", answerFormat: "numberSet", answer: "{1,2,3,4,5,6}" },
        { id: "guided-range", label: "Range", answerFormat: "numberSet", answer: "{-1,-3,-9,-27,-81,-243}" },
      ],
      table: { rows: [
        { input: "1", fieldId: "guided-a1" }, { input: "2", fieldId: "guided-a2" },
        { input: "3", fieldId: "guided-a3" }, { input: "4", fieldId: "guided-a4" },
        { input: "5", fieldId: "guided-a5" }, { input: "6", fieldId: "guided-a6" },
      ] },
      graph: {
        domain: [0, 7], range: [-270, 30], axisLabels: ["n", "aₙ"],
        discretePoints: true, coordinateEntry: true,
        expectedPoints: [
          { x: 1, y: -1 }, { x: 2, y: -3 }, { x: 3, y: -9 },
          { x: 4, y: -27 }, { x: 5, y: -81 }, { x: 6, y: -243 },
        ],
        instruction: "Plot the six indexed terms as separate points. Do not draw a curve.",
      },
    },
    independent: {
      prompt: String.raw`Graph the first six terms of $512,-128,32,\ldots$. Find the common ratio and the next three terms. Complete the indexed table, plot all six separate points, and state the index domain and range.`,
      fields: [
        numberField("independent-ratio", "Common ratio", -0.25),
        numberField("independent-a1", "Term a₁", 512), numberField("independent-a2", "Term a₂", -128),
        numberField("independent-a3", "Term a₃", 32), numberField("independent-a4", "Term a₄", -8),
        numberField("independent-a5", "Term a₅", 2), numberField("independent-a6", "Term a₆", -0.5),
        { id: "independent-domain", label: "Index domain", answerFormat: "numberSet", answer: "{1,2,3,4,5,6}" },
        { id: "independent-range", label: "Range", answerFormat: "numberSet", answer: "{512,-128,32,-8,2,-0.5}" },
      ],
      table: { rows: [
        { input: "1", fieldId: "independent-a1" }, { input: "2", fieldId: "independent-a2" },
        { input: "3", fieldId: "independent-a3" }, { input: "4", fieldId: "independent-a4" },
        { input: "5", fieldId: "independent-a5" }, { input: "6", fieldId: "independent-a6" },
      ] },
      graph: {
        domain: [0, 7], range: [-180, 560], axisLabels: ["n", "aₙ"],
        discretePoints: true, coordinateEntry: true,
        expectedPoints: [
          { x: 1, y: 512 }, { x: 2, y: -128 }, { x: 3, y: 32 },
          { x: 4, y: -8 }, { x: 5, y: 2 }, { x: 6, y: -0.5 },
        ],
        instruction: "Plot the six indexed terms as separate points. Use the sequence to decide the sign of each term.",
      },
    },
  },
  {
    number: 3,
    title: "Find the nth term of a geometric sequence",
    worked: String.raw`Javier eats half of what remains each day from a 50-gram bar. Find the mass he eats on Friday if he starts on Monday.

### Step 1. Find the first term and common ratio.

He eats half the bar on Monday, so $a_1=25$ grams. Each day's amount is half the previous day's amount, so $r=\frac12$.

### Step 2. Write the explicit formula.

$$a_n=a_1r^{n-1}=25\left(\frac12\right)^{n-1}$$

### Step 3. Find the term for Friday.

Monday is term 1, so Friday is term 5.

$$a_5=25\left(\frac12\right)^4=\frac{25}{16}=1.5625$$

### Step 4. Check by listing the amounts.

$$25,12.5,6.25,3.125,1.5625$$

The fifth amount is approximately 1.6 grams.`,
    guided: {
      prompt: String.raw`Amanda records 2 parents in generation 1 before her. Each earlier generation has twice as many people as the previous generation. Write an explicit formula, identify the generation term, and find the number of names 5 generations before Amanda. State the unit.`,
      fields: [
        numberField("guided-first", "First term a₁, people", 2),
        numberField("guided-ratio", "Common ratio", 2),
        field("guided-formula", "Explicit formula", ["a_n=2*2^(n-1)", "a_n=2^n", "2^n"], "Use the first term at n=1. The exponent is zero for that term."),
        numberField("guided-index", "Index for 5 generations before Amanda", 5),
        field("guided-substitution", "Substitution to find that term", ["2*2^(5-1)", "2^5"]),
        numberField("guided-answer", "Names in the 5th generation", 32),
        field("guided-units", "Unit", ["names", "people"]),
      ],
    },
    independent: {
      prompt: String.raw`Moore's Law states that the number of transistors per square inch doubles every 18 months. Let M₀ be the current number. Write a model for the multiplier after n 18-month periods. Find how many times the current number is expected after 6 years. Show how many 18-month periods are in 6 years and state the unit of your answer.`,
      fields: [
        numberField("independent-first", "Multiplier at period n=0", 1),
        numberField("independent-ratio", "Growth factor per 18-month period", 2),
        field("independent-model", "Model for the multiplier after n periods", ["2^n", "1*2^n"]),
        numberField("independent-periods", "Number of 18-month periods in 6 years", 4),
        field("independent-substitution", "Multiplier after 6 years", ["2^4", "16"]),
        numberField("independent-answer", "Times the current number of transistors", 16),
        { id: "independent-units", label: "Unit for the comparison", options: ["transistors", "times the current number", "18-month periods"], answer: ["times the current number", "times as many", "fold", "times"] },
      ],
    },
  },
  {
    number: 4,
    title: "Write an equation for the nth term",
    worked: String.raw`Write an explicit formula for each geometric sequence.

### Step 1. Find the rule from consecutive terms.

Use the sequence $-1,3,-9,27,\ldots$

The first term is $a_1=-1$. The common ratio is $r=\frac{3}{-1}=-3$.

$$a_n=a_1r^{n-1}=-1(-3)^{n-1}$$

### Step 2. Find the first term from a later term.

Use $a_8=5$ and $r=\frac12$

Use $a_n=a_1r^{n-1}$ to find $a_1$.

$$\begin{aligned}
5&=a_1\left(\frac12\right)^{8-1}\\
5&=a_1\left(\frac1{128}\right)\\
a_1&=640
\end{aligned}$$

### Step 3. Write the rule for the second sequence.

The explicit formula is $a_n=640\left(\frac12\right)^{n-1}$.`,
    guided: {
      prompt: String.raw`Write an explicit rule for each geometric sequence.

- #16. Use $-1,-3,-9,\ldots$.
- #19. Use $a_4=324$ and $r=3$.

Find the common ratio and the first term for each rule.`,
      fields: [
        numberField("guided-16-a1", "#16 first term a₁", -1),
        numberField("guided-16-r", "#16 common ratio r", 3),
        field("guided-16-formula", "#16 explicit formula", ["a_n=-1*3^(n-1)", "-3^(n-1)", "a_n=-3^(n-1)"], "Keep the sign of the first term separate from the common ratio."),
        numberField("guided-19-r", "#19 common ratio r", 3),
        field("guided-19-substitution", "#19 equation using a₄=324", ["324=a_1*3^3", "324=a_1*27", "324=a_1*3^(4-1)"]),
        numberField("guided-19-a1", "#19 reconstructed first term a₁", 12),
        field("guided-19-formula", "#19 explicit formula", ["a_n=12*3^(n-1)", "12*3^(n-1)"]),
      ],
    },
    independent: {
      prompt: String.raw`Write an explicit rule for each geometric sequence.

- #17. Use $2,-6,18,\ldots$.
- #20. Use $a_3=512$ and $r=\frac18$.

Find the common ratio and the first term for each rule.`,
      fields: [
        numberField("independent-17-a1", "#17 first term a₁", 2),
        numberField("independent-17-r", "#17 common ratio r", -3),
        field("independent-17-formula", "#17 explicit formula", ["a_n=2*(-3)^(n-1)", "2(-3)^(n-1)"]),
        numberField("independent-20-r", "#20 common ratio r", 1 / 8),
        field("independent-20-substitution", "#20 equation using a₃=512", ["512=a_1*(1/8)^2", "512=a_1/64", "512=a_1*(1/8)^(3-1)", "512=(1/64)*a_1"]),
        numberField("independent-20-a1", "#20 reconstructed first term a₁", 32768),
        field("independent-20-formula", "#20 explicit formula", ["a_n=32768*(1/8)^(n-1)", "32768(1/8)^(n-1)"]),
      ],
    },
  },
  {
    number: 5,
    title: "Translate between recursive and explicit formulas",
    worked: String.raw`Translate each formula to the other form.

### Step 1. Convert the recursive rule to explicit form.

Use $a_1=5$, $a_n=\frac15a_{n-1}$ for $n\ge2$

The common ratio is $r=\frac15$. Use $a_n=a_1r^{n-1}$.

$$a_n=5\left(\frac15\right)^{n-1},\qquad n\ge1$$

### Step 2. Convert the explicit rule to recursive form.

Use $a_n=\frac23\cdot7^{n-1}$

The first term is $a_1=\frac23$. The common ratio is $r=7$.

$$a_1=\frac23,\qquad a_n=7a_{n-1},\quad n\ge2$$`,
    guided: {
      prompt: String.raw`Convert each rule to the other form. State the first term, common ratio, and valid indices.

- #21. Convert $a_1=3$, $a_n=0.6a_{n-1}$ for $n\ge2$.
- #22. Convert $a_n=0.8(2)^{n-1}$.`,
      fields: [
        numberField("guided-21-a1", "#21 first term a₁", 3),
        numberField("guided-21-r", "#21 common ratio r", 0.6),
        field("guided-21-explicit", "#21 explicit formula", ["a_n=3*0.6^(n-1)", "3(0.6)^(n-1)"], "Use one factor of the common ratio for each step after the first term."),
        field("guided-21-explicit-domain", "#21 explicit formula indices", ["n>=1", "n≥1"]),
        numberField("guided-22-a1", "#22 first term a₁", 0.8),
        numberField("guided-22-r", "#22 common ratio r", 2),
        field("guided-22-recursive", "#22 recursive formula", ["a_n=2a_(n-1)", "a_n=2*a_(n-1)"]),
        field("guided-22-recursive-domain", "#22 recursive formula indices", ["n>=2", "n≥2"]),
      ],
    },
    independent: {
      prompt: String.raw`Convert each rule to the other form. State the first term, common ratio, and valid indices.

- #23. Convert $a_1=-1$, $a_n=\frac12a_{n-1}$ for $n\ge2$.
- #24. Convert $a_n=-\frac23(6)^{n-1}$.`,
      fields: [
        numberField("independent-23-a1", "#23 first term a₁", -1),
        numberField("independent-23-r", "#23 common ratio r", 0.5),
        field("independent-23-explicit", "#23 explicit formula", ["a_n=-1*(1/2)^(n-1)", "-(1/2)^(n-1)", "a_n=-(1/2)^(n-1)", "a_n=-(0.5)^(n-1)", "a_n=-1*(0.5)^(n-1)"]),
        field("independent-23-explicit-domain", "#23 explicit formula indices", ["n>=1", "n≥1"]),
        numberField("independent-24-a1", "#24 first term a₁", -2 / 3),
        numberField("independent-24-r", "#24 common ratio r", 6),
        field("independent-24-recursive", "#24 recursive formula", ["a_n=6a_(n-1)", "a_n=6*a_(n-1)"]),
        field("independent-24-recursive-domain", "#24 recursive formula indices", ["n>=2", "n≥2"]),
      ],
    },
  },

  {
    number: 6,
    title: "Find geometric means",
    worked: String.raw`Find four geometric means between 243 and 32.

### Step 1. Count the terms.

Four means between the endpoints gives 6 total terms. Thus, $a_1=243$, $a_6=32$, and $n=6$.

### Step 2. Find the common ratio.

Use $a_n=a_1r^{n-1}$.

$$32=243r^5,\qquad r^5=\frac{32}{243}=\left(\frac23\right)^5$$

So, $r=\frac23$.

### Step 3. Generate the terms.

Multiply each term by $\frac23$:

$$243,\ 162,\ 108,\ 72,\ 48,\ 32$$

The four geometric means are $162,108,72,$ and $48$.`,
    guided: {
      prompt: String.raw`Find all real geometric means between 4 and 64. The sequence has three unknown means, so include both real common ratios. Give the three means in order for each ratio. Verify each triple. List all five terms with commas between them.`,
      fields: [
        numberField("first", "First term", 4), numberField("last", "Last term", 64),
        numberField("intervals", "Number of equal ratio steps", 4),
        numberField("ratio-positive", "Positive real common ratio", 2),
        field("triple-positive", "Three means when r is positive", ["8, 16, 32", "8; 16; 32"]),
        numberField("ratio-negative", "Negative real common ratio", -2),
        field("triple-negative", "Three means when r is negative", ["-8, 16, -32", "−8; 16; −32"]),
        field("check-positive", "Positive-ratio check", ["4, 8, 16, 32, 64", "each term is 2 times the previous term"], "Find the number of ratio steps between the two known terms. Use that count for the exponent of r."),
        field("check-negative", "Negative-ratio check", ["4, -8, 16, -32, 64", "4, −8, 16, −32, 64", "each term is -2 times the previous term"]),
      ],
    },
    independent: {
      prompt: String.raw`Find all real geometric means between 1 and 81. Give the three means in order for each real common ratio. Check each complete sequence, including its signs. List all five terms with commas between them.`,
      fields: [
        numberField("first", "First term", 1), numberField("last", "Last term", 81),
        numberField("intervals", "Number of equal ratio steps", 4),
        numberField("ratio-positive", "Positive real common ratio", 3),
        field("triple-positive", "Three means when r is positive", ["3, 9, 27", "3; 9; 27"]),
        numberField("ratio-negative", "Negative real common ratio", -3),
        field("triple-negative", "Three means when r is negative", ["-3, 9, -27", "−3; 9; −27"]),
        field("check-positive", "Positive-ratio check", ["1, 3, 9, 27, 81", "each term is 3 times the previous term"]),
        field("check-negative", "Negative-ratio check", ["1, -3, 9, -27, 81", "1, −3, 9, −27, 81", "each term is -3 times the previous term"]),
      ],
    },
  },
  {
    number: 7,
    title: "Find the sum of a geometric series",
    teacherCheck: {
      worked: String.raw`### Why the finite sum formula works

Let $S_n$ be the sum of the first $n$ terms. The first term is $a$. Each term is $r$ times the term before it.

$$S_n = a + ar + \cdots + ar^{n-1}$$

Multiply each term by $r$. This shifts the exponents by one.

$$rS_n = ar + ar^2 + \cdots + ar^n$$

Subtract the second line from the first. The terms with exponents 1 through $n-1$ cancel. The first line has an extra $a$. The second has an extra $ar^n$.

$$(1-r)S_n=a-ar^n=a(1-r^n)$$

For $r\ne 1$, divide by $1-r$ to get $S_n=a(1-r^n)/(1-r)$. For $r=1$, division would be by zero. The sum of $n$ copies of $a$ is $na$.

For the six rows of dominoes, subtract $2S_6$ from $S_6$. Only $1-64$ remains. Thus $-S_6=-63$ and $S_6=63$.`,
      guided: String.raw`### Show the cancellation

Work on paper. Write $S_4=3+6+12+24$. Multiply the entire sum by 2. Line up equal terms in the two rows. Subtract the shifted row. Circle the two terms that remain. Solve for $S_4$ and check by addition.

If a middle term remains, check the shift by one power. Show your teacher why the subtracted row contributes a negative last term. Your activity score covers the balloon calculation only.`,
      independent: String.raw`### Derive the formula

Use paper. Let $T_n$ be the sum of $n$ terms with first term $b$ and common ratio $q$. Derive a formula for $T_n$. Explain why each step is valid. Handle $q=1$ separately. Test your result on $5-10+20-40+80$.

Give the derivation to your teacher. A correct total alone does not show how you derived the formula. The activity score covers the mileage problem only. You can round the mileage to the nearest hundredth.`,
    },
    worked: String.raw`Kateri arranges dominoes in 6 rows. Row 1 has 1 domino. Each row has twice as many dominoes as the previous row. Find the total.

### Step 1. Identify the first term, ratio, and number of terms.

The row counts form $1,2,4,8,16,32$. Thus, $a_1=1$, $r=2$, and $n=6$.

### Step 2. Use the finite geometric-series formula.

$$S_n=a_1\frac{1-r^n}{1-r}$$

$$S_6=1\cdot\frac{1-2^6}{1-2}=\frac{-63}{-1}=63$$

Kateri needs 63 dominoes in total.`,
    guided: {
      prompt: String.raw`A scientific balloon rises 1000 feet in its first minute. Each following minute, it rises 1% farther than it rose in the previous minute. Model the minute-by-minute rises as a geometric sequence. Complete the table for minutes 1 through 6. Find the total height after 60 minutes. Give each height in feet to the nearest hundredth of a foot. Use the 60-minute height to decide whether the balloon reaches the target range of 80,000 to 90,000 feet.`,
      fields: [
        numberField("first-rise", "Rise during minute 1, in feet", 1000),
        numberField("ratio", "Common ratio", 1.01),
        numberField("terms", "Number of one-minute rises", 60),
        field("sum-model", "Cumulative-height model", ["S_n=1000(1-1.01^n)/(1-1.01)", "1000*(1-1.01^n)/(1-1.01)", "S_n=1000(1.01^n-1)/(1.01-1)", "1000*(1.01^n-1)/(1.01-1)"], "Add the rises through the specified minute. Use the finite sum with the first rise and the growth ratio."),
        numberField("h1", "Cumulative height at minute 1, in feet", 1000, 0.005),
        numberField("h2", "Cumulative height at minute 2, in feet", 2010, 0.005),
        numberField("h3", "Cumulative height at minute 3, in feet", 3030.10, 0.005),
        numberField("h4", "Cumulative height at minute 4, in feet", 4060.40, 0.005),
        numberField("h5", "Cumulative height at minute 5, in feet", 5101.01, 0.005),
        numberField("h6", "Cumulative height at minute 6, in feet", 6152.02, 0.005),
        numberField("h60", "Cumulative height at minute 60, in feet", 81669.67, 0.005),
        field("target", "Does the balloon reach the 80,000–90,000 foot target range?", ["yes", "yes, about 81,669.67 ft"]),
      ],
      table: { rows: [
        { input: "Minute 1", fieldId: "h1" }, { input: "Minute 2", fieldId: "h2" },
        { input: "Minute 3", fieldId: "h3" }, { input: "Minute 4", fieldId: "h4" },
        { input: "Minute 5", fieldId: "h5" }, { input: "Minute 6", fieldId: "h6" },
      ] },
    },
    independent: {
      prompt: String.raw`An athlete sets a weekly mileage target using $a_n=20(1.1)^{n-1}$, where $a_n$ is the target for week $n$. Explain what 20 and 1.1 mean. Then find the total target mileage over 10 weeks. Show the first term, common ratio, term count, sum formula, and substituted calculation. Use $S_n=\frac{a_1(1-r^n)}{1-r}$. Report miles.`,
      fields: [
        numberField("first-week", "Target mileage for week 1, in miles", 20),
        numberField("ratio", "Weekly growth ratio", 1.1),
        numberField("interpretation", "Weekly increase as a percent", 10),
        numberField("terms", "Number of weeks", 10),
        field("sum-model", "Geometric-series sum formula with values", ["S_10=20(1-1.1^10)/(1-1.1)", "20*(1-1.1^10)/(1-1.1)", "S_10=20(1.1^10-1)/(1.1-1)", "20*(1.1^10-1)/(1.1-1)"]),
        numberField("total", "Total target mileage after 10 weeks, in miles", 318.74849202, 0.005),
        field("units", "Units for the total", ["miles", "mi"]),
      ],
    },
  },
  {
    number: 8,
    title: "Find the first term of a geometric series",
    worked: String.raw`Find $a_1$ when $S_n=21.3125$, $r=\frac12$, and $n=5$.

### Step 1. Substitute the known values into the sum formula.

$$S_n=a_1\frac{1-r^n}{1-r}$$

$$21.3125=a_1\frac{1-(1/2)^5}{1-1/2}$$

### Step 2. Simplify the factor of $a_1$.

$$21.3125=a_1\cdot\frac{31}{16}$$

### Step 3. Solve for the first term.

$$a_1=21.3125\cdot\frac{16}{31}=11$$

The first term is 11.`,
    guided: {
      prompt: String.raw`Find $a_1$ for a geometric series with $S_n=1295$, $r=6$, and $n=4$. Substitute all values in $S_n=\frac{a_1(1-r^n)}{1-r}$. Show the factor multiplying $a_1$, then solve.`,
      fields: [
        numberField("sum", "Series sum S_n", 1295), numberField("ratio", "Common ratio r", 6), numberField("terms", "Number of terms n", 4),
        field("substitution", "Substitute into the sum formula", ["1295=a_1(1-6^4)/(1-6)", "1295=a1*(1-6^4)/(1-6)", "1295=a_1(6^4-1)/(6-1)", "1295=a1*(6^4-1)/(6-1)"], "Use the same common ratio in the numerator and the denominator. Only the numerator raises it to n."),
        numberField("factor", "Factor multiplying a_1", 259),
        numberField("first", "First term a_1", 5),
      ],
    },
    independent: {
      prompt: String.raw`Find $a_1$ for a geometric series with $S_n=1640$, $r=3$, and $n=8$. Substitute all values in $S_n=\frac{a_1(1-r^n)}{1-r}$. Show the factor multiplying $a_1$. Then solve for $a_1$.`,
      fields: [
        numberField("sum", "Series sum S_n", 1640), numberField("ratio", "Common ratio r", 3), numberField("terms", "Number of terms n", 8),
        field("substitution", "Substitute into the sum formula", ["1640=a_1(1-3^8)/(1-3)", "1640=a1*(1-3^8)/(1-3)", "1640=a_1(3^8-1)/(3-1)", "1640=a1*(3^8-1)/(3-1)"]),
        numberField("factor", "Factor multiplying a_1", 3280),
        numberField("first", "First term a_1", 0.5),
      ],
    },
  },
  {
    number: 9,
    title: "Find a sum in sigma notation",
    worked: String.raw`Find $\displaystyle\sum_{k=5}^{12}3(-2)^{k-1}$.

### Step 1. Find the first term, common ratio, and number of terms.

The first term occurs at $k=5$:

$$a_1=3(-2)^{5-1}=48$$

The common ratio is $r=-2$. The number of terms is $12-5+1=8$.

### Step 2. Substitute into the geometric-series formula.

$$S_8=48\frac{1-(-2)^8}{1-(-2)}=48\frac{1-256}{3}$$

### Step 3. Evaluate.

$$S_8=48\cdot\frac{-255}{3}=-4080$$

The sum is $-4080$.`,
    guided: {
      prompt: String.raw`Find $\displaystyle\sum_{k=1}^{7}4(-3)^{k-1}$. Identify $a_1$, $r$, and $n$. Then use $S_n=\frac{a_1(1-r^n)}{1-r}$. Also solve the labeled index-shift check $\displaystyle\sum_{k=3}^{6}2(3)^{k-1}$; find its first term from the lower index before you calculate its sum.`,
      fields: [
        numberField("a1-34", "First term at k=1", 4), numberField("r-34", "Common ratio", -3), numberField("n-34", "Number of terms", 7),
        field("substitution-34", "Substituted sum formula", ["S_7=4(1-(-3)^7)/(1-(-3))", "4*(1-(-3)^7)/(1-(-3))", "S_7=4((-3)^7-1)/((-3)-1)", "4*((-3)^7-1)/((-3)-1)"], "Count the included indices. Use the first included term in the finite sum."),
        numberField("sum-34", "Sum", 2188),
        numberField("first-shift", "Index-shift check: first term at k=3", 18),
        numberField("n-shift", "Index-shift check: number of terms", 4),
        numberField("sum-shift", "Index-shift check: sum", 720),
        { id: "shift-reason", label: "Why is the first term not the coefficient 2?", options: ["The first index is 3, not 1", "The common ratio is 3", "The sum has four terms"], answer: ["The first index is 3, not 1", "the sum starts at k=3 so the first term is 2(3)^(3-1)=18", "k=3 gives 18"] },
      ],
    },
    independent: {
      prompt: String.raw`Find $\displaystyle\sum_{k=1}^{8}(-3)(-2)^{k-1}$. Identify the first term, common ratio, and number of terms. Then use $S_n=\frac{a_1(1-r^n)}{1-r}$. Also solve the labeled lower-index check $\displaystyle\sum_{k=2}^{5}5(2)^{k-1}$; calculate its first term from the index and then find its sum.`,
      fields: [
        numberField("a1-35", "First term at k=1", -3), numberField("r-35", "Common ratio", -2), numberField("n-35", "Number of terms", 8),
        field("substitution-35", "Substituted sum formula", ["S_8=-3(1-(-2)^8)/(1-(-2))", "-3*(1-(-2)^8)/(1-(-2))", "S_8=-3((-2)^8-1)/((-2)-1)", "-3*((-2)^8-1)/((-2)-1)"]),
        numberField("sum-35", "Sum", 255),
        numberField("first-shift", "Lower-index check: first term at k=2", 10),
        numberField("n-shift", "Lower-index check: number of terms", 4),
        numberField("sum-shift", "Lower-index check: sum", 150),
        { id: "shift-reason", label: "Why is the first term not the coefficient 5?", options: ["The first index is 2, not 1", "The common ratio is 2", "The sum has four terms"], answer: ["The first index is 2, not 1", "the sum starts at k=2 so the first term is 5(2)^(2-1)=10", "k=2 gives 10"] },
      ],
    },
  },
];
