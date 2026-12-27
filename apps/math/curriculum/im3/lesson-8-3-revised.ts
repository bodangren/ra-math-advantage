import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const choiceField = (id: string, label: string, answer: string, options: string[]) => ({
  id,
  label,
  answer,
  options,
});
const numberField = (id: string, label: string, answer: number, hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const populationList = (id: string, label: string, answer: string) => ({
  id,
  label,
  answer,
  answerFormat: "numberList" as const,
});

export const lesson83Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Find a Population Standard Deviation",
    worked: String.raw`A coach records the 400-meter race times of all eight members of a track team. The times, in seconds, are 57.1, 59.3, 54.6, 55.2, 55.9, 54.9, 50.3, and 53.5. Find and interpret the population standard deviation.

| Time $x$ in seconds | Squared deviation $(x-\mu)^2$ |
| ---: | ---: |
| 57.1 | 4.00 |
| 59.3 | 17.64 |
| 54.6 | 0.25 |
| 55.2 | 0.01 |
| 55.9 | 0.64 |
| 54.9 | 0.04 |
| 50.3 | 23.04 |
| 53.5 | 2.56 |

### Step 1. Find the population mean.

$$
\begin{aligned}
\sum x &= 57.1+59.3+54.6+55.2 \\
       &\quad +55.9+54.9+50.3+53.5 \\
       &=440.8 \\
\mu &=\frac{440.8}{8}=55.1
\end{aligned}
$$

The mean time is 55.1 seconds.

### Step 2. Find and add the squared deviations.

$$
\begin{aligned}
\sum(x-\mu)^2 &= 4.00+17.64+0.25+0.01 \\
               &\quad +0.64+0.04+23.04+2.56 \\
               &= 48.18
\end{aligned}
$$

### Step 3. Divide by the population size to find the variance.

The team is the whole population. Divide by $N=8$. The usual sample variance uses $n-1$ when a sample of size $n$ estimates the population variance.

$$\sigma^2=\frac{48.18}{8}=6.0225$$

### Step 4. Find the square root of the variance.

$$\sigma=\sqrt{6.0225}\approx2.45$$

### Step 5. Interpret the standard deviation.

Use the mean and standard deviation to estimate the interval of times within one standard deviation. Keep the square root until the last step.

$$
\begin{aligned}
55.1-\sqrt{6.0225} &\approx 52.65 \\
55.1+\sqrt{6.0225} &\approx 57.55
\end{aligned}
$$

Six of the eight times are between 52.65 and 57.55 seconds. All eight times are within two standard deviations of the mean.`,
    guided: {
      prompt: String.raw`Use Worksheet #1. The table gives the prices of all eight shears on a website. Find the population mean, the sum of the squared deviations, the population variance, and the population standard deviation. Use the exact mean, sum, and variance. Round the standard deviation to the nearest cent. Count how many prices are within one standard deviation of the mean. Use $\sigma$, and divide the sum of squared deviations by $N=8$.

| Item | Price in dollars |
| ---: | ---: |
| 1 | 50 |
| 2 | 165 |
| 3 | 55 |
| 4 | 79 |
| 5 | 84 |
| 6 | 68 |
| 7 | 38 |
| 8 | 42 |

### Step 1. Find the population mean.

### Step 2. Find the sum of the squared deviations from the mean.

### Step 3. Divide by 8 to find the population variance.

### Step 4. Take the square root to find the population standard deviation.

### Step 5. Count prices in the interval $[\mu-\sigma,\mu+\sigma]$.

Enter each numerical result. Select the meaning of the standard deviation.`,
      fields: [
        numberField(
          "guided-1-mean",
          "#1 population mean ($)",
          72.625,
          "Add all eight prices. Divide the total by eight.",
        ),
        numberField("guided-1-squared-deviation-sum", "#1 sum of squared deviations", 11683.875),
        numberField("guided-1-variance", "#1 population variance", 1460.484375),
        numberField("guided-1-standard-deviation", "#1 population standard deviation ($)", 38.22),
        numberField("guided-1-within-one-sigma", "#1 prices within one standard deviation", 7),
        choiceField(
          "guided-1-meaning",
          "#1 meaning of the standard deviation",
          "It describes how spread out the prices are around the mean price.",
          [
            "It gives the difference between the highest and lowest prices.",
            "It describes how spread out the prices are around the mean price.",
            "Every price differs from the mean by exactly this amount.",
          ],
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #2. The table gives the number of books read by every student in the book club. Find the population mean, the sum of the squared deviations, the population variance, and the population standard deviation. Round the mean, the sum of squared deviations, and the variance to four decimal places. Round the standard deviation to the nearest tenth. Use unrounded values to count how many book counts are within one standard deviation of the mean. Select the statement that explains the standard deviation.

| Student | Books read |
| ---: | ---: |
| 1 | 9 |
| 2 | 6 |
| 3 | 12 |
| 4 | 8 |
| 5 | 9 |
| 6 | 14 |
| 7 | 10 |
| 8 | 13 |
| 9 | 8 |`,
      fields: [
        numberField("independent-2-mean", "#2 population mean (books)", 9.8889),
        numberField("independent-2-squared-deviation-sum", "#2 sum of squared deviations", 54.8889),
        numberField("independent-2-variance", "#2 population variance", 6.0988),
        numberField(
          "independent-2-standard-deviation",
          "#2 population standard deviation (books)",
          2.5,
        ),
        numberField(
          "independent-2-within-one-sigma",
          "#2 students within one standard deviation",
          6,
        ),
        choiceField(
          "independent-2-meaning",
          "#2 meaning of the standard deviation",
          "It describes how spread out the book counts are around the mean.",
          [
            "It is the greatest number of books that one student read.",
            "It is the mean number of books that students read.",
            "It describes how spread out the book counts are around the mean.",
          ],
        ),
      ],
    },
  },
  {
    number: 2,
    title: "Use a Calculator to Find Population Statistics",
    worked: String.raw`A set of 15 values is 26, 12, 15, 20, 17, 19, 18, 16, 14, 23, 13, 18, 19, 20, 22. Use a graphing calculator to find the population mean and population standard deviation. Round to the nearest tenth.

### Step 1. Enter the data in a list.

Enter all 15 values in List 1.

### Step 2. Open the one-variable statistics calculation.

Open the statistics calculation menu. Select 1-Var Stats and select List 1.

### Step 3. Read the population statistics.

Read these values in the results.

| Calculator result | Value |
| --- | ---: |
| Number of values, $n$ | 15 |
| Mean, $\bar{x}$ | $18.1$ |
| Population standard deviation, $\sigma_x$ | $3.7$ |

Use $\sigma_x$ for the full population. Round both statistics to the nearest tenth.`,
    guided: {
      prompt: String.raw`Use Worksheet #3. Enter the 14 values in the calculator. Use 1-Var Stats. Enter the population mean and population standard deviation, each rounded to the nearest tenth.

| List 1 |
| --- |
| 20, 23, 24, 23, 22, 25, 21, 23, 24, 22, 21, 23, 22, 24 |`,
      fields: [
        populationList(
          "guided-3-list",
          "#3 population",
          "20, 23, 24, 23, 22, 25, 21, 23, 24, 22, 21, 23, 22, 24",
        ),
        numberField(
          "guided-3-mean",
          "#3 population mean",
          22.6,
          "Select the calculator list with all 14 values. Read the mean next to x̄.",
        ),
        numberField("guided-3-standard-deviation", "#3 population standard deviation, σx", 1.3),
      ],
      populationStatistics: [{ id: "guided-3-list", label: "#3 population" }],
    },
    independent: {
      prompt: String.raw`Use Worksheet #4. Enter the 15 values in the calculator. Use 1-Var Stats. Enter the population mean and population standard deviation, each rounded to the nearest tenth.

| List 1 |
| --- |
| 150, 153, 125, 136, 143, 150, 166, 148, 150, 173, 150, 153, 143, 142, 153 |`,
      fields: [
        populationList(
          "independent-4-list",
          "#4 population",
          "150, 153, 125, 136, 143, 150, 166, 148, 150, 173, 150, 153, 143, 142, 153",
        ),
        numberField("independent-4-mean", "#4 population mean", 149),
        numberField(
          "independent-4-standard-deviation",
          "#4 population standard deviation, σx",
          10.9,
        ),
      ],
      populationStatistics: [{ id: "independent-4-list", label: "#4 population" }],
    },
  },
  {
    number: 3,
    title: "Compare Population Distributions",
    worked: String.raw`The exam scores for two full Algebra 2 classes are listed below. Compare their population means and standard deviations.

| Class | Scores |
| --- | --- |
| Mr. Jackson | 95, 96, 95, 94, 90, 98, 92, 91, 94, 92, 92, 92, 94, 93, 93, 96, 95, 88, 94, 90 |
| Ms. Hettrick | 73, 86, 83, 79, 78, 66, 82, 79, 83, 77, 70, 85, 84, 76, 91, 68, 73, 89, 92, 84 |

### Step 1. Enter each class in a separate calculator list.

Enter Mr. Jackson's scores in List 1. Enter Ms. Hettrick's scores in List 2.

### Step 2. Calculate 1-Var Stats for each list.

Use the population standard deviation, $\sigma_x$, for both full classes. The calculator gives Mr. Jackson's class a mean of 93.2 and a standard deviation of 2.3. It gives Ms. Hettrick's class a mean of 79.9 and a standard deviation of 7.2.

### Step 3. Compare center and spread.

Mr. Jackson's class has the higher mean. Ms. Hettrick's class has the greater standard deviation, so its scores are more spread out from its mean.`,
    guided: {
      prompt: String.raw`Use Worksheet #7. The lists show every member's mile time before and after the season. Enter each list in a separate calculator list. Use 1-Var Stats to find each population mean and population standard deviation. Round to the nearest hundredth. Use $\sigma_x$, not $S_x$. Then enter which mean is lower and which distribution has less spread.

| Time | Values in minutes |
| --- | --- |
| Before | 9, 8.5, 9.5, 9, 7, 7.5, 11, 10.75, 9.25, 9, 10.25, 8, 10, 8.25, 9, 10.5, 10, 8.5, 9, 9.25 |
| After | 7, 6.5, 7.5, 6, 5.5, 8.5, 8, 7, 7.25, 7.5, 6.75, 6.5, 7, 5, 6.5, 9, 7.5, 8.25, 6.5, 7 |`,
      fields: [
        populationList(
          "guided-7-before-list",
          "#7 before season",
          "9, 8.5, 9.5, 9, 7, 7.5, 11, 10.75, 9.25, 9, 10.25, 8, 10, 8.25, 9, 10.5, 10, 8.5, 9, 9.25",
        ),
        populationList(
          "guided-7-after-list",
          "#7 after season",
          "7, 6.5, 7.5, 6, 5.5, 8.5, 8, 7, 7.25, 7.5, 6.75, 6.5, 7, 5, 6.5, 9, 7.5, 8.25, 6.5, 7",
        ),
        numberField(
          "guided-7-before-mean",
          "#7 before population mean (min)",
          9.16,
          "Check that each list has 20 values. Use x̄ for the mean.",
        ),
        numberField(
          "guided-7-before-standard-deviation",
          "#7 before population standard deviation, σx (min)",
          1.03,
        ),
        numberField("guided-7-after-mean", "#7 after population mean (min)", 7.04),
        numberField(
          "guided-7-after-standard-deviation",
          "#7 after population standard deviation, σx (min)",
          0.95,
        ),
        choiceField("guided-7-lower-mean", "#7 lower population mean", "After the season", [
          "Before the season",
          "After the season",
          "The means are equal",
        ]),
        choiceField(
          "guided-7-less-spread",
          "#7 distribution with less spread",
          "After the season",
          ["Before the season", "After the season", "The spreads are equal"],
        ),
      ],
      populationStatistics: [
        { id: "guided-7-before-list", label: "#7 before season" },
        { id: "guided-7-after-list", label: "#7 after season" },
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #8. The lists show scores for all students in each of Mr. Williams's two Geometry classes. Enter each class in a separate calculator list. Use 1-Var Stats to find each population mean and population standard deviation. Round to the nearest hundredth. Then compare the class means and spreads.

| Class | Scores |
| --- | --- |
| Class 1 | 58, 90, 95, 70, 85, 90, 100, 95, 75, 85, 95, 70, 90, 85, 75, 90, 95, 90, 98, 98 |
| Class 2 | 70, 80, 95, 55, 65, 40, 80, 85, 85, 100, 65, 85, 90, 70, 80, 80, 80, 85, 90, 70 |`,
      fields: [
        populationList(
          "independent-8-class1-list",
          "#8 Class 1",
          "58, 90, 95, 70, 85, 90, 100, 95, 75, 85, 95, 70, 90, 85, 75, 90, 95, 90, 98, 98",
        ),
        populationList(
          "independent-8-class2-list",
          "#8 Class 2",
          "70, 80, 95, 55, 65, 40, 80, 85, 85, 100, 65, 85, 90, 70, 80, 80, 80, 85, 90, 70",
        ),
        numberField("independent-8-class1-mean", "#8 Class 1 population mean", 86.45),
        numberField(
          "independent-8-class1-standard-deviation",
          "#8 Class 1 population standard deviation, σx",
          11.01,
        ),
        numberField("independent-8-class2-mean", "#8 Class 2 population mean", 77.5),
        numberField(
          "independent-8-class2-standard-deviation",
          "#8 Class 2 population standard deviation, σx",
          13.74,
        ),
        choiceField(
          "independent-8-higher-mean",
          "#8 class with higher population mean",
          "Class 1",
          ["Class 1", "Class 2", "The means are equal"],
        ),
        choiceField("independent-8-greater-spread", "#8 class with greater spread", "Class 2", [
          "Class 1",
          "Class 2",
          "The spreads are equal",
        ]),
      ],
      populationStatistics: [
        { id: "independent-8-class1-list", label: "#8 Class 1" },
        { id: "independent-8-class2-list", label: "#8 Class 2" },
      ],
    },
  },
];
