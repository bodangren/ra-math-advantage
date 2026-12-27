import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (id: string, label: string, answer: string | string[]) => ({ id, label, answer });
const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });
const percentField = (id: string, label: string, answer: number) => ({
  id,
  label,
  answer,
  answerFormat: "percent" as const,
});
const choiceField = (id: string, label: string, answer: string, options: string[]) => ({
  id,
  label,
  answer,
  options,
});
const variableTypes = ["Continuous", "Discrete"];
const yesNo = ["No", "Yes"];
const regions = ["Between the bounds", "Left of the lower bound", "Right of the lower bound"];

const examplePhases: Lesson11Example[] = [
  {
    number: 1,
    title: "Classify Random Variables",
    worked: String.raw`Classify each random variable as discrete or continuous.

### Step 1. Classify the number of songs.

The variable is the number of songs. It is discrete because it is countable and can take only whole-number values, such as $0,1,2,\ldots$.

### Step 2. Classify the air pressure.

The variable is air pressure. It is continuous because it can take any value in a range. A standard basketball can have an air pressure from 7.5 to 8.5 pounds per square inch.

### Step 3. Apply the distinction.

200-meter swim times are continuous. The number of students in a class is discrete. Individual archery scores are discrete. The amount of water in a bottle is continuous.`,
    guided: {
      prompt: String.raw`Use Worksheet #1. A phone company records how many texts each customer receives in a week. Identify the random variable. Classify it as discrete or continuous and explain your choice.`,
      fields: [
        choiceField(
          "guided-1-variable",
          "#1 random variable",
          "The number of texts received per week",
          [
            "The chance of receiving a text",
            "The number of texts received per week",
            "The time to type a text",
          ],
        ),
        choiceField("guided-1-type", "#1 variable type", "Discrete", variableTypes),
        choiceField(
          "guided-1-reason",
          "#1 reason",
          "The number of texts is countable and takes whole-number values.",
          [
            "Text counts can have any value in an interval.",
            "The number of texts is countable and takes whole-number values.",
            "Each person must receive the same number of texts.",
          ],
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #3. A researcher grows a group of plants. After a fixed length of time, the researcher measures each plant from soil to tip. Identify the random variable. Classify it as discrete or continuous and explain your choice.`,
      fields: [
        choiceField(
          "independent-3-variable",
          "#3 random variable",
          "The height of a plant after a specific amount of time",
          [
            "The number of leaves on a plant",
            "The height of a plant after a specific amount of time",
            "The amount of time before the measurement",
          ],
        ),
        choiceField("independent-3-type", "#3 variable type", "Continuous", variableTypes),
        choiceField(
          "independent-3-reason",
          "#3 reason",
          "Height can take any value within a range, including fractional values.",
          [
            "Height is counted only in whole units.",
            "Height can take any value within a range, including fractional values.",
            "All plants must have the same height.",
          ],
        ),
      ],
    },
  },
  {
    number: 2,
    title: "Analyze a Probability Distribution",
    teacherCheck: {
      worked: String.raw`### Interpret the mean

The prizes total 157,250 dollars for 4,000 winning wrappers. Their mean is 39.3125 dollars per winning wrapper. Equivalently, each prize contributes its amount times its probability. A single wrapper cannot pay exactly that mean. The mean describes the long-run average when you sample winning wrappers at random with replacement.`,
      guided: String.raw`### Check the weights

Use the 200 plates. What probability belongs to the 100-dollar prize? Multiply that probability by 100. Explain how this product contributes to the mean. Add the contributions for all four prizes. Check this sum by dividing the value of all prizes by 200. If the two results differ, check which count you used as the denominator. Show the calculation and interpretation to your teacher.`,
      independent: String.raw`### Interpret the token game

All 500 tokens are equally likely. Return each token before the next draw. No entry fee has been set.

On paper, identify the break-even entry fee for one draw. Justify it with the expected prize amount. If the fee is one dollar, find the mean net gain or loss per draw. Explain why a single draw can differ from that mean. Give your explanation to your teacher. The activity score checks the probabilities and expected prize only.`,
    },
    workedChart: {
      kind: "discrete-bar",
      xLabel: "Prize in dollars",
      yLabel: "Probability",
      maximum: 0.4,
      categories: [5, 10, 20, 50, 100, 500, 1000, 2500],
      heights: [0.3125, 0.25, 0.1875, 0.15, 0.075, 0.02, 0.004, 0.001],
    },
    worked: String.raw`A candy company had a promotion in which 4,000 wrappers won a cash prize. The prize counts are shown below. Construct a relative frequency table, graph the probability distribution, and find the expected prize amount for one winning wrapper.

| Prize $X$ in dollars | Winning wrappers | Probability $P(X)$ |
| ---: | ---: | ---: |
| 5 | 1,250 | $\frac{1250}{4000}=0.3125$ |
| 10 | 1,000 | $\frac{1000}{4000}=0.2500$ |
| 20 | 750 | $\frac{750}{4000}=0.1875$ |
| 50 | 600 | $\frac{600}{4000}=0.1500$ |
| 100 | 300 | $\frac{300}{4000}=0.0750$ |
| 500 | 80 | $\frac{80}{4000}=0.0200$ |
| 1,000 | 16 | $\frac{16}{4000}=0.0040$ |
| 2,500 | 4 | $\frac{4}{4000}=0.0010$ |

### Step 1. Convert each frequency to a probability.

Divide each winning-wrapper count by 4,000. The probabilities sum to 1.

### Step 2. Graph the discrete distribution.

Put prize amounts on the horizontal axis and probabilities on the vertical axis. Draw a separate bar for each prize amount. Leave a space between the bars because the distribution is discrete.

### Step 3. Find the expected prize amount.

$$E(X)=\sum xP(x)$$

$$
\begin{aligned}
E(X)={}&5(0.3125)+10(0.25)\\
    &+20(0.1875)+50(0.15)\\
    &+100(0.075)+500(0.02)\\
    &+1000(0.004)+2500(0.001)
\end{aligned}
$$

$$E(X)=39.3125$$

The expected prize amount per winning wrapper is 39.3125 dollars.`,
    guided: {
      prompt: String.raw`Use Worksheet #4. At a fundraising dinner, the undersides of 200 plates were randomly tagged to indicate cash prizes. The table gives the prize counts.

| Prize in dollars | Number of tagged plates |
| ---: | ---: |
| 5 | 150 |
| 50 | 40 |
| 100 | 9 |
| 1,000 | 1 |

Construct the probability distribution. Enter one probability for each prize to complete the table and the bar graph. Find the expected prize amount per tagged plate.

### Step 1. Divide each prize frequency by 200.

### Step 2. Enter the probabilities as bar heights. Keep a space between each bar.

### Step 3. Calculate $E(X)=\sum xP(x)$.`,
      fields: [
        numberField("guided-4-p5", "#4 probability of a $5 prize", 0.75),
        numberField("guided-4-p50", "#4 probability of a $50 prize", 0.2),
        numberField("guided-4-p100", "#4 probability of a $100 prize", 0.045),
        numberField("guided-4-p1000", "#4 probability of a $1,000 prize", 0.005),
        numberField("guided-4-expected-value", "#4 expected prize amount in dollars", 23.25),
      ],
      chartBuilder: {
        kind: "discrete-bar",
        xLabel: "Prize amount X (dollars)",
        yLabel: "Probability P(X)",
        categories: [5, 50, 100, 1000],
        resultFieldIds: ["guided-4-p5", "guided-4-p50", "guided-4-p100", "guided-4-p1000"],
      },
    },
    independent: {
      prompt: String.raw`Fresh practice data. Select one of 500 tokens at random. Each token is equally likely. The table gives the prize counts.

| Prize in dollars | Number of tokens |
| ---: | ---: |
| 0 | 400 |
| 1 | 60 |
| 5 | 30 |
| 20 | 10 |

Construct the probability distribution. Enter one probability for each prize to complete the table and the bar graph. Find the expected prize amount per token.`,
      fields: [
        numberField("independent-fresh-p0", "Fresh data probability of a $0 prize", 0.8),
        numberField("independent-fresh-p1", "Fresh data probability of a $1 prize", 0.12),
        numberField("independent-fresh-p5", "Fresh data probability of a $5 prize", 0.06),
        numberField("independent-fresh-p20", "Fresh data probability of a $20 prize", 0.02),
        numberField(
          "independent-fresh-expected-value",
          "Fresh data expected prize amount in dollars",
          0.82,
        ),
      ],
      chartBuilder: {
        kind: "discrete-bar",
        xLabel: "Prize amount X (dollars)",
        yLabel: "Probability P(X)",
        categories: [0, 1, 5, 20],
        resultFieldIds: [
          "independent-fresh-p0",
          "independent-fresh-p1",
          "independent-fresh-p5",
          "independent-fresh-p20",
        ],
      },
    },
  },
  {
    number: 3,
    title: "Identify Misleading Distributions",
    workedChart: {
      kind: "discrete-bar",
      xLabel: "Salary in thousands of dollars",
      yLabel: "Probability",
      minimum: 0.15,
      maximum: 0.21,
      categories: ["≤10", "10–20", "20–30", "30–40", "40–50", "50–60", "60–70", ">70"],
      heights: [0.155, 0.17, 0.155, 0.16, 0.21, 0, 0, 0.15],
    },
    worked: String.raw`A business says that most employees earn at least $40,000 each year. It shows this probability distribution for annual salary $X$, in thousands of dollars:

| Salary range | Probability |
| --- | ---: |
| $X\leq10$ | 0.155 |
| $10<X\leq20$ | 0.170 |
| $20<X\leq30$ | 0.155 |
| $30<X\leq40$ | 0.160 |
| $40<X\leq50$ | 0.210 |
| $50<X\leq60$ | 0 |
| $60<X\leq70$ | 0 |
| $X>70$ | 0.150 |

### Step 1. Check the claim with the probabilities.

For salaries strictly above $40{,}000$, add the probabilities to the right of that cutoff.

$$P(X>40)=0.21+0+0+0.15=0.36$$

The interval $30<X\le40$ includes exactly $40{,}000$. The chart does not give the probability of that exact salary. It can be anywhere from 0 to 0.16. This gives

$$0.36\le P(X\ge40)\le0.52$$

The chart cannot settle the stated majority claim.

### Step 2. Check the horizontal scale.

Most intervals have a width of $10,000, but $X\leq10$ and $X>70$ are open-ended. The open-ended ranges can contain values far from the nearby intervals. A display that gives these ranges the same visual width can misrepresent the scale.

### Step 3. Check the vertical scale.

The graph skips most of the vertical scale between 0 and 0.15. This makes small probability differences look large. A bar graph should use a vertical axis that starts at 0.

The choice of axes exaggerates the differences. To check the claim, ask for the count of employees who earn exactly $40,000.`,
    guided: {
      prompt: String.raw`Use Worksheet #5. A basketball team height distribution has probabilities 0.24 for 61–65 inches, 0.24 for 66–70 inches, 0.26 for 71–75 inches, and 0.26 for 76–80 inches. The flyer says that a majority of players are 71 inches or taller. Read the vertical scale on the flyer graph.

Check the claim using the probability distribution. Then identify how the graph's scale may affect the reader.

### Step 1. Add the probabilities for heights of 71 inches or taller.

### Step 2. Compare the total with 0.5.

### Step 3. Compare the graph's vertical scale with a scale that starts at 0.`,
      fields: [
        numberField(
          "guided-5-tall-probability",
          "#5 probability that a player is at least 71 inches tall",
          0.52,
        ),
        choiceField(
          "guided-5-majority-claim",
          "#5 is the majority claim supported by the distribution?",
          "Yes",
          yesNo,
        ),
        numberField("guided-5-y-axis-start", "#5 lower value on the graph's vertical axis", 0.24),
        choiceField(
          "guided-5-scale-effect",
          "#5 effect of the vertical scale",
          "A narrow vertical scale exaggerates differences between the bars.",
          [
            "The bars show that the probabilities sum to more than 1.",
            "A narrow vertical scale exaggerates differences between the bars.",
            "The scale preserves the visual ratio between the probabilities.",
          ],
        ),
      ],
      referenceChart: {
        kind: "discrete-bar",
        xLabel: "Height in inches",
        yLabel: "Probability",
        minimum: 0.24,
        maximum: 0.265,
        categories: ["61–65", "66–70", "71–75", "76–80"],
        heights: [0.24, 0.24, 0.26, 0.26],
      },
    },
    independent: {
      prompt: String.raw`Fresh practice data. A report shows annual earnings in four groups. The probabilities are 0.18 for $X\leq20$, 0.20 for $20<X\leq30$, 0.21 for $30<X\leq40$, and 0.41 for $X>40$, where $X$ is in thousands of dollars. Read the vertical scale on the graph.

The report says that most employees earn more than $30,000. Check the claim from the data. Then identify the effect of the graph's vertical scale and describe one way to improve the display.`,
      fields: [
        numberField(
          "independent-fresh-over30",
          "Fresh data probability of earnings above $30,000",
          0.62,
        ),
        choiceField(
          "independent-fresh-majority",
          "Does the probability support the majority claim?",
          "Yes",
          yesNo,
        ),
        numberField("independent-fresh-axis-start", "Fresh graph lower vertical-axis value", 0.18),
        choiceField(
          "independent-fresh-scale-effect",
          "Effect of the vertical scale",
          "A narrow vertical scale exaggerates differences between the bars.",
          [
            "A narrow vertical scale exaggerates differences between the bars.",
            "The vertical scale changes the frequencies in each pay group.",
            "The scale hides that the probabilities sum to 1.",
          ],
        ),
        choiceField(
          "independent-fresh-improvement",
          "How to improve the graph",
          "Start the vertical axis at zero.",
          [
            "Omit the lowest categories.",
            "Start the vertical axis at zero.",
            "Replace each probability with 0.25.",
          ],
        ),
      ],
      referenceChart: {
        kind: "discrete-bar",
        xLabel: "Salary in thousands of dollars",
        yLabel: "Probability",
        minimum: 0.18,
        maximum: 0.42,
        categories: ["≤20", "20–30", "30–40", ">40"],
        heights: [0.18, 0.2, 0.21, 0.41],
      },
    },
  },
  {
    number: 4,
    title: "Approximate Data by Using a Normal Distribution",
    workedChart: {
      kind: "histogram",
      xLabel: "Number of goals",
      yLabel: "Frequency",
      maximum: 16,
      binEdges: [-0.5, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12.5],
      heights: [14, 7, 5, 2, 0, 1, 0, 0, 1, 1, 0, 1, 0],
    },
    worked: String.raw`Each entry shows the number of goals one player scored during a season. The table lists all 32 players.

| Players 1–8 | Players 9–16 | Players 17–24 | Players 25–32 |
| ---: | ---: | ---: | ---: |
| 0 | 2 | 0 | 0 |
| 0 | 0 | 1 | 1 |
| 1 | 2 | 0 | 2 |
| 1 | 3 | 1 | 0 |
| 0 | 0 | 0 | 3 |
| 0 | 2 | 5 | 8 |
| 0 | 9 | 11 | 1 |
| 2 | 0 | 1 | 0 |

Create a histogram and decide whether a normal distribution can approximate the data.

### Step 1. Tally each number of goals.

| Goals | Frequency |
| ---: | ---: |
| 0 | 14 |
| 1 | 7 |
| 2 | 5 |
| 3 | 2 |
| 4 | 0 |
| 5 | 1 |
| 6 | 0 |
| 7 | 0 |
| 8 | 1 |
| 9 | 1 |
| 10 | 0 |
| 11 | 1 |
| 12 | 0 |

### Step 2. Make a histogram.

Use unit-width bins centered at each whole-number goal count. The bin centered at $0$ is $[-0.5,0.5)$. Let the bars touch because the bins form a continuous scale. The largest frequencies are at 0, 1, and 2 goals, with a long tail to the right.

### Step 3. Assess the shape.

The histogram is strongly skewed to the right. It is not bell-shaped or symmetric, so a normal distribution is not a good model.`,
    guided: {
      prompt: String.raw`Use Worksheet #6. These are the preliminary times, in seconds, for a 110-meter hurdles race:

14.75, 14.77, 14.31, 14.83, 14.84, 14.35, 14.69, 14.63, 14.74, 14.82, 14.25, 14.93

Create a histogram with bin edges 14.2, 14.4, 14.6, 14.8, and 15.0 seconds. Decide whether the data can be approximated with a normal distribution.

### Step 1. Count the values in each interval: $[14.2,14.4)$, $[14.4,14.6)$, $[14.6,14.8)$, and $[14.8,15.0]$.

### Step 2. Enter each count as a histogram bar height. Make adjacent bars touch.

### Step 3. Decide whether the histogram is bell-shaped and roughly symmetric.`,
      fields: [
        numberField("guided-6-bin-1", "#6 count from 14.2 to less than 14.4 seconds", 3),
        numberField("guided-6-bin-2", "#6 count from 14.4 to less than 14.6 seconds", 0),
        numberField("guided-6-bin-3", "#6 count from 14.6 to less than 14.8 seconds", 5),
        numberField("guided-6-bin-4", "#6 count from 14.8 to 15.0 seconds", 4),
        choiceField(
          "guided-6-normal-model",
          "#6 can a normal distribution approximate the data?",
          "No",
          yesNo,
        ),
        choiceField(
          "guided-6-reason",
          "#6 reason",
          "There is a gap. Most values are in the higher bins.",
          [
            "The two sides fall away symmetrically from a single central peak.",
            "There is a gap. Most values are in the higher bins.",
            "Each interval has the same count.",
          ],
        ),
      ],
      chartBuilder: {
        kind: "histogram",
        xLabel: "Time (seconds)",
        yLabel: "Frequency",
        maximum: 12,
        binEdges: [14.2, 14.4, 14.6, 14.8, 15],
        resultFieldIds: ["guided-6-bin-1", "guided-6-bin-2", "guided-6-bin-3", "guided-6-bin-4"],
      },
    },
    independent: {
      prompt: String.raw`Fresh practice data. A lab records 20 measurements, in units, with these values:

0.5, 2.0, 2.2, 2.4, 2.6, 2.8, 3.0, 3.2, 3.4, 4.5, 6.5, 8.0, 8.2, 8.4, 8.6, 8.8, 9.0, 9.2, 9.4, 10.5

Create a histogram using bin edges 0, 2, 4, 6, 8, 10, and 12. Decide whether a normal distribution can approximate the data.`,
      fields: [
        numberField("independent-fresh-bin-1", "Fresh data count from 0 to less than 2", 1),
        numberField("independent-fresh-bin-2", "Fresh data count from 2 to less than 4", 8),
        numberField("independent-fresh-bin-3", "Fresh data count from 4 to less than 6", 1),
        numberField("independent-fresh-bin-4", "Fresh data count from 6 to less than 8", 1),
        numberField("independent-fresh-bin-5", "Fresh data count from 8 to less than 10", 8),
        numberField("independent-fresh-bin-6", "Fresh data count from 10 to 12", 1),
        choiceField(
          "independent-fresh-normal-model",
          "Can a normal distribution approximate these data?",
          "No",
          yesNo,
        ),
        choiceField(
          "independent-fresh-reason",
          "Reason based on the shape",
          "There are two peaks separated by low counts.",
          [
            "There are two peaks separated by low counts.",
            "There is a single central peak with roughly symmetric sides.",
            "All intervals have equal counts.",
          ],
        ),
      ],
      chartBuilder: {
        kind: "histogram",
        xLabel: "Measurement (units)",
        yLabel: "Frequency",
        maximum: 12,
        binEdges: [0, 2, 4, 6, 8, 10, 12],
        resultFieldIds: [
          "independent-fresh-bin-1",
          "independent-fresh-bin-2",
          "independent-fresh-bin-3",
          "independent-fresh-bin-4",
          "independent-fresh-bin-5",
          "independent-fresh-bin-6",
        ],
      },
    },
  },
  {
    number: 5,
    title: "Use the Empirical Rule to Analyze Data",
    worked: String.raw`A normal distribution has a mean of 42 and a standard deviation of 6.

### Step 1. Find the interval for the middle 95%.

The Empirical Rule places about 95% of the data within two standard deviations of the mean.

$$
\begin{aligned}
\mu-2\sigma&=42-2(6)=30 \\
\mu+2\sigma&=42+2(6)=54
\end{aligned}
$$

The interval is $[30,54]$.

### Step 2. Find the percent greater than 36.

The value 36 is one standard deviation below the mean because $42-6=36$. The area to the right of $\mu-\sigma$ includes 50% above the mean and 34% between $\mu-\sigma$ and $\mu$.

$$50\%+34\%=84\%$$

About 84% of the data are greater than 36.`,
    guided: {
      prompt: String.raw`Use Worksheet #7. A normal distribution has mean $\mu=186.4$ and standard deviation $\sigma=48.9$.

### Step 1. Find the range that contains the middle 99.7% of the data.

### Step 2. Find the percent of data greater than 235.3.

Use the Empirical Rule. Enter the lower and upper bounds for the range, then enter the percent.`,
      fields: [
        numberField("guided-7-middle-99-lower", "#7 middle 99.7% lower bound", 39.7),
        numberField("guided-7-middle-99-upper", "#7 middle 99.7% upper bound", 333.1),
        percentField("guided-7-greater-235-percent", "#7 percent greater than 235.3", 16),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #7(c). A normal distribution has mean $\mu=186.4$ and standard deviation $\sigma=48.9$. Use the Empirical Rule to find the upper 2.5%.

Enter the cutoff and both bounds. Use $+\infty$ for the upper bound.`,
      fields: [
        numberField("independent-7-upper-2-5-cutoff", "#7 upper 2.5% cutoff", 284.2),
        numberField("independent-7-upper-2-5-lower", "#7 upper 2.5% lower bound", 284.2),
        field("independent-7-upper-2-5-upper", "#7 upper 2.5% upper bound", [
          "infinity",
          "+infinity",
          "+∞",
        ]),
      ],
    },
  },
  {
    number: 6,
    title: "Use z-Values to Locate Position",
    worked: String.raw`Find $z$ when $X=24$, $\mu=19$, and $\sigma=3.8$.

### Step 1. Write the z-value formula.

$$z=\frac{X-\mu}{\sigma}$$

### Step 2. Substitute the values.

$$z=\frac{24-19}{3.8}=\frac{5}{3.8}$$

### Step 3. Divide and round to the nearest thousandth.

$$z\approx1.316$$

The value 24 is about 1.316 standard deviations above the mean.`,
    guided: {
      prompt: String.raw`Use Worksheet #8. Find the z-value when $X=55.4$, $\mu=68.34$, and $\sigma=9.8$. Use $z=(X-\mu)/\sigma$. Enter the numerator and the z-value rounded to the nearest thousandth.`,
      fields: [
        numberField("guided-8-numerator", "#8 numerator, X − μ", -12.94),
        numberField("guided-8-z", "#8 z-value, nearest thousandth", -1.32),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #9 and #10. Find each z-value with $z=(X-\mu)/\sigma$. Enter each numerator and each z-value rounded to the nearest thousandth.

### #9. Use $X=42.80$, $\mu=68.2$, and $\sigma=11.6$.

### #10. Use $X=119.2$, $\mu=112.4$, and $\sigma=11.6$.`,
      fields: [
        numberField("independent-9-numerator", "#9 numerator, X − μ", -25.4),
        numberField("independent-9-z", "#9 z-value, nearest thousandth", -2.19),
        numberField("independent-10-numerator", "#10 numerator, X − μ", 6.8),
        numberField("independent-10-z", "#10 z-value, nearest thousandth", 0.586),
      ],
    },
  },
  {
    number: 7,
    title: "Find Areas Under the Standard Normal Curve by Using a Table",
    workedNormalRegion: { upper: -1.18 },
    worked: String.raw`Use a standard normal table to find the area to the left of $z=-1.18$.

### Step 1. Find the row for the tenths place.

Use row $-1.1$.

### Step 2. Find the column for the hundredths place.

Use column $0.08$.

### Step 3. Read the left-cumulative area.

Read the number at the intersection of the row and column.

| z row | 0.07 | 0.08 | 0.09 |
| ---: | ---: | ---: | ---: |
| −1.0 | 0.1423 | 0.1401 | 0.1379 |
| −1.1 | 0.1210 | **0.1190** | 0.1170 |
| −1.2 | 0.1020 | 0.1003 | 0.0985 |

$$P(Z<-1.18)=0.1190$$`,
    guided: {
      prompt: String.raw`Use Worksheet #11. Find the area to the right of $z=0.58$ with a standard normal table.

### Step 1. Use row 0.5 and column 0.08 to find the area to the left of 0.58.

### Step 2. Subtract that area from 1 to find the right-tail area.

Enter the table value and the requested probability. Round each to four decimal places.`,
      fields: [
        numberField("guided-11-table-area", "#11 table area to the left of z", 0.719),
        numberField("guided-11-right-tail-area", "#11 area to the right of z", 0.281),
      ],
      standardNormalTable: true,
    },
    independent: {
      prompt: String.raw`Use Worksheet #13. Use a standard normal table to find the area between $z=-2.29$ and $z=2.76$. Enter both left-tail areas and the area between the bounds. Give all three areas to four decimal places.`,
      fields: [
        numberField(
          "independent-13-lower-table-area",
          "#13 table area to the left of −2.29",
          0.011,
        ),
        numberField(
          "independent-13-upper-table-area",
          "#13 table area to the left of 2.76",
          0.9971,
        ),
        numberField("independent-13-interval-area", "#13 area between the z-values", 0.9861),
      ],
      standardNormalTable: true,
    },
  },
  {
    number: 8,
    title: "Find Area Under the Standard Normal Curve by Using a Calculator",
    workedNormalRegion: { lower: 1548 / 10325 },
    worked: String.raw`Daily visits to a local news website are normally distributed with mean $\mu=98{,}452$ and standard deviation $\sigma=10{,}325$. Find the probability that visits are at least 100,000.

### Step 1. Find the z-value for 100,000 visits.

$$
\begin{aligned}
z&=\frac{X-\mu}{\sigma} \\
 &=\frac{100{,}000-98{,}452}{10{,}325} \\
 &\approx0.150
\end{aligned}
$$

### Step 2. Find the right-tail area with the normal cumulative distribution function.

Keep the exact lower bound $1548/10325$. The right tail extends to $+\infty$. If the calculator requires a finite upper bound, use $10^{99}$. The standard normal distribution has mean 0 and standard deviation 1.

$$
\begin{aligned}
P(X\ge100{,}000)&=P(Z\ge1548/10325) \\
 &\approx\operatorname{normalcdf}(1548/10325,10^{99},0,1) \\
 &\approx0.4404
\end{aligned}
$$

### Step 3. Interpret the area.

The probability is about 0.4404, or 44.0%.`,
    guided: {
      prompt: String.raw`Use Worksheet #14(a). Test scores are normally distributed with mean 100 and standard deviation 12.3. Use a graphing calculator's normalcdf function to find the probability that a score is between 70 and 80. Enter the calculator bounds in score units. Give the z-values to three decimal places. Use the original scores for the probability calculation. Select the shaded region. Give the probability to five decimal places and the percent to the nearest tenth.`,
      fields: [
        numberField("guided-14a-lower", "#14(a) lower score bound", 70),
        numberField("guided-14a-upper", "#14(a) upper score bound", 80),
        choiceField("guided-14a-region", "#14(a) shaded region", "Between the bounds", regions),
        numberField("guided-14a-lower-z", "#14(a) z-value for 70", -2.439),
        numberField("guided-14a-upper-z", "#14(a) z-value for 80", -1.626),
        numberField("guided-14a-probability", "#14(a) probability as a decimal", 0.04461),
        percentField("guided-14a-percent", "#14(a) probability as a percent", 4.5),
      ],
      normalCdf: {
        mean: 100,
        standardDeviation: 12.3,
        lowerFieldId: "guided-14a-lower",
        upperFieldId: "guided-14a-upper",
        regionFieldId: "guided-14a-region",
      },
    },
    independent: {
      prompt: String.raw`Use Worksheet #14(b). Test scores are normally distributed with mean 100 and standard deviation 12.3. Use a graphing calculator's normalcdf function to find the probability that a score is greater than 115. Enter the calculator cutoff in score units. Give its z-value to three decimal places. Use the original score for the probability calculation. Select the shaded region. Give the probability to five decimal places and the percent to the nearest tenth.`,
      fields: [
        numberField("independent-14b-lower", "#14(b) score cutoff", 115),
        choiceField(
          "independent-14b-region",
          "#14(b) shaded region",
          "Right of the lower bound",
          regions,
        ),
        numberField("independent-14b-z", "#14(b) z-value for 115", 1.22),
        numberField("independent-14b-probability", "#14(b) probability as a decimal", 0.11132),
        percentField("independent-14b-percent", "#14(b) probability as a percent", 11.1),
      ],
      normalCdf: {
        mean: 100,
        standardDeviation: 12.3,
        lowerFieldId: "independent-14b-lower",
        regionFieldId: "independent-14b-region",
      },
    },
  },
];

const guidedHints = [
  "Decide whether to count outcomes or measure a value.",
  "The sum of the prize counts is the denominator for each probability.",
  "Use the probabilities for both ranges that satisfy the height condition.",
  "Use the left endpoint of each bin. Leave the right endpoint for the next bin.",
  "The Empirical Rule assigns 99.7% to the interval within three standard deviations.",
  "Subtract the mean from the value before you divide.",
  "A left-cumulative table gives the area on the left side of the cutoff.",
  "Use the stated score bounds in the calculator. Select the interval that the question describes.",
];

export const lesson84Examples = examplePhases.map((example, index) => ({
  ...example,
  guided: {
    ...example.guided,
    fields: [
      { ...example.guided.fields[0], hint: guidedHints[index] },
      ...example.guided.fields.slice(1),
    ],
  },
}));
