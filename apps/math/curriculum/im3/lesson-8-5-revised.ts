import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });
// Allow calculator precision when the answer rounds to the requested place.
const roundedField = (id: string, label: string, value: number, places: number) => ({
  id,
  label,
  answer: { value, tolerance: 0.5 * 10 ** -places - Number.EPSILON },
});
const choiceField = (id: string, label: string, answer: string, options: string[]) => ({
  id,
  label,
  answer,
  options: [...options].sort((a, b) => a.localeCompare(b)),
});

export const lesson85Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Find the Maximum Error of the Estimate for a Mean",
    worked: String.raw`A poll of 315 randomly selected members of an online chess club found a sample mean of 4.6 hours per week and a sample standard deviation of 1.2 hours. Find the maximum error of the estimate for a 90% confidence level.

### Step 1. Find the z-value.

Use the course normal approximation for a large random sample. Assume the observations are independent. Use the central area for a two-sided interval. For 90% confidence, each tail has area 0.05. The positive critical value is $z=1.645$.

### Step 2. Use the maximum error formula for a mean.

$$E=z\cdot\frac{s}{\sqrt{n}}$$

$$E=1.645\cdot\frac{1.2}{\sqrt{315}}\approx0.11$$

We are 90% confident that the population mean is within 0.11 hour of the sample mean.`,
    guided: {
      prompt: String.raw`Use Worksheet #1. A poll of 225 randomly selected high school students found a mean homework time of 2.75 hours per night and a standard deviation of 1.5 hours. Find the maximum error of the estimate for a 90% confidence level.

### Step 1. Find the positive critical z-value for 90% confidence to three decimal places.

### Step 2. Substitute in $E=z\frac{s}{\sqrt n}$.

### Step 3. Round $E$ to the nearest hundredth of an hour.

Enter the z-value and maximum error.`,
      fields: [
        {
          ...roundedField("guided-1-z", "#1 z-value for 90% confidence", 1.645, 3),
          hint: "Use the critical value for the stated confidence level.",
        },
        roundedField("guided-1-error", "#1 maximum error, hours", 0.16, 2),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #2. A poll of 350 randomly selected athletes found a mean practice time of 10.25 hours per week and a standard deviation of 2.3 hours. Find the maximum error of the estimate for a 95% confidence level. Use the normal approximation. Give the positive critical z-value to three decimal places. Round the error to the nearest hundredth of an hour.

Enter the z-value and maximum error.`,
      fields: [
        roundedField("independent-2-z", "#2 z-value for 95% confidence", 1.96, 3),
        roundedField("independent-2-error", "#2 maximum error, hours", 0.24, 2),
      ],
    },
  },
  {
    number: 2,
    title: "Estimate a Population Mean",
    worked: String.raw`A survey of 50 students at East High School found that they visited an average of 8.61 websites at least three times per day. The sample standard deviation was 2.6. Estimate the population mean with 95% confidence.

### Step 1. Find the maximum error.

Assume a random sample with independent observations. Use the course normal approximation. For a 95% confidence level, $z=1.960$.

$$
\begin{aligned}E&=z\cdot\frac{s}{\sqrt n}\\&=1.960\cdot\frac{2.6}{\sqrt{50}}\approx0.72\end{aligned}
$$

### Step 2. Find the confidence interval.

$$\bar{x}-E=8.61-0.72=7.89$$

$$\bar{x}+E=8.61+0.72=9.33$$

The 95% confidence interval is $7.89\le\mu\le9.33$. We are 95% confident that the population mean number of websites is between 7.89 and 9.33.`,
    guided: {
      prompt: String.raw`Use Worksheet #4. A sample of 200 packages has a mean weight of 5.8 pounds and a standard deviation of 2.7 pounds. Estimate the population mean package weight with 90% confidence. Assume a random sample with independent observations. Use the course normal approximation. Give the positive critical z-value to three decimal places. Round the maximum error and interval endpoints to the nearest hundredth.

Enter the z-value, maximum error, lower bound, and upper bound.`,
      fields: [
        {
          ...roundedField("guided-4-z", "#4 z-value for 90% confidence", 1.645, 3),
          hint: "Use the 90% critical value with the sample standard deviation and size.",
        },
        roundedField("guided-4-error", "#4 maximum error, pounds", 0.31, 2),
        roundedField("guided-4-lower", "#4 confidence interval lower bound", 5.49, 2),
        roundedField("guided-4-upper", "#4 confidence interval upper bound", 6.11, 2),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #5. A survey of 700 airline passengers found a mean satisfaction rating of 5.5 and a standard deviation of 1.5. Ratings range from 1 to 10. Estimate the population mean rating with 99% confidence. Assume a random sample with independent observations. Use the course normal approximation. Give the positive critical z-value to three decimal places. Round the maximum error and interval endpoints to the nearest hundredth.

Enter the z-value, maximum error, lower bound, and upper bound.`,
      fields: [
        roundedField("independent-5-z", "#5 z-value for 99% confidence", 2.576, 3),
        roundedField("independent-5-error", "#5 maximum error, rating points", 0.15, 2),
        roundedField("independent-5-lower", "#5 confidence interval lower bound", 5.35, 2),
        roundedField("independent-5-upper", "#5 confidence interval upper bound", 5.65, 2),
      ],
    },
  },
  {
    number: 3,
    title: "Estimate a Population Proportion",
    worked: String.raw`A survey of 150 students at West High School found that 72 students agreed with a plan to split lunch into three periods. Estimate the proportion of all 1,334 students who agree, with 90% confidence.

### Step 1. Find the sample proportions.

$$
\begin{aligned}\hat p&=\frac{72}{150}=0.48 \\ \hat q&=1-0.48=0.52\end{aligned}
$$

Check the large-count condition.

$$n\hat p=72\ge5,\qquad n\hat q=78\ge5$$

### Step 2. Find the maximum error.

For 90% confidence, $z=1.645$.

$$
\begin{aligned}E&=z\sqrt{\frac{\hat p\hat q}{n}}\\&=1.645\sqrt{\frac{(0.48)(0.52)}{150}}\approx0.067\end{aligned}
$$

### Step 3. Find the confidence interval.

$$
\begin{aligned}0.48-0.067&=0.413 \\ 0.48+0.067&=0.547\end{aligned}
$$

The interval is $0.413\le p\le0.547$. The source uses the course's proportion formula without a finite-population correction. The sample is about $150/1334\approx11.2\%$ of the population, so this calculation follows the course approximation as stated.`,
    guided: {
      prompt: String.raw`Use Worksheet #7. A survey of 120 South Grove High School students found that 93 support part-time jobs for high school students. The school has 1,532 students. Estimate the population proportion with 90% confidence.

Use the course formula $E=z\sqrt{\hat p\hat q/n}$ without a finite-population correction. The sample is about 7.8% of the population. Follow the course approximation used in this lesson.

Check the large-count condition first. The course requires at least five successes and five failures. Use the exact counts in the calculation. Enter proportions, the margin and the endpoints as decimals to the nearest thousandth.`,
      fields: [
        {
          ...roundedField("guided-7-phat", "#7 sample proportion, p-hat", 0.775, 3),
          hint: "Divide the number who support the proposal by the sample size.",
        },
        roundedField("guided-7-qhat", "#7 sample proportion, q-hat", 0.225, 3),
        numberField("guided-7-nphat", "#7 n times p-hat", 93),
        numberField("guided-7-nqhat", "#7 n times q-hat", 27),
        roundedField("guided-7-error", "#7 maximum error", 0.063, 3),
        roundedField("guided-7-lower", "#7 confidence interval lower bound", 0.712, 3),
        roundedField("guided-7-upper", "#7 confidence interval upper bound", 0.838, 3),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #8. A survey of 215 Landry High School students found that 46 ride the bus. The school has 1,109 students. Estimate the population proportion with 95% confidence.

Use the course formula $E=z\sqrt{\hat p\hat q/n}$ without a finite-population correction. The sample is about 19.4% of the population. Follow the course approximation used in this lesson and state that assumption when you report the interval.

Check the large-count condition first. The course requires at least five successes and five failures. Use the exact counts in the calculation. Enter proportions, the margin and the endpoints as decimals to the nearest thousandth.`,
      fields: [
        roundedField("independent-8-phat", "#8 sample proportion, p-hat", 0.214, 3),
        roundedField("independent-8-qhat", "#8 sample proportion, q-hat", 0.786, 3),
        numberField("independent-8-nphat", "#8 n times p-hat", 46),
        numberField("independent-8-nqhat", "#8 n times q-hat", 169),
        roundedField("independent-8-error", "#8 maximum error", 0.055, 3),
        roundedField("independent-8-lower", "#8 confidence interval lower bound", 0.159, 3),
        roundedField("independent-8-upper", "#8 confidence interval upper bound", 0.269, 3),
        choiceField(
          "independent-8-assumption",
          "#8 formula assumption",
          "Use the course formula without a finite-population correction, as directed.",
          [
            "Use the course formula without a finite-population correction, as directed.",
            "Apply a finite-population correction although the exercise specifies the course formula.",
            "Treat the sample as the entire population.",
          ],
        ),
      ],
    },
  },
  {
    number: 4,
    title: "Identify Misleading Population Estimates",
    worked: String.raw`A lobbying group reports that 50% of voters may support a ballot measure, but support could be as low as 40%. The report cites a 5 percentage-point margin of error and a 90% confidence level. The poll surveyed 200 people. The sample had 45% support.

### Step 1. Check whether the sample is large enough.

$$
\begin{aligned}\hat p&=0.45 \\ \hat q&=0.55\end{aligned}
$$

$$
\begin{aligned}n\hat p&=200(0.45)=90\\n\hat q&=200(0.55)=110\end{aligned}
$$

Both values are at least 5, so the course formula can be used.

### Step 2. Find the margin of error that fits the sample.

For 90% confidence, $z=1.645$.

$$E=1.645\sqrt{\frac{(0.45)(0.55)}{200}}\approx0.0579$$

The fitted margin is about 5.79 percentage points. The report claims 5. The fitted interval is about $0.45\pm0.0579$, or 39.2% to 50.8%. The report presents the upper endpoint, 50%, as the estimate and states a lower endpoint of 40%.

### Step 3. Identify the misleading statement.

The sample estimate and the center of the fitted interval are 45%. The report presents 50% as the estimate, even though 50% is an upper endpoint.`,
    guided: {
      prompt: String.raw`Use Worksheet #11. A poll found that 120 of 250 citizens support building more parks. The report says the proportion is 51%, but it could be as low as 45%, with a margin of error of 3%, at 95% confidence.

### Step 1. Find the sample proportion and the interval implied by the report.

### Step 2. Use $z=1.96$ and the course formula to calculate the model margin of error.

### Step 3. Compare the report with the sample estimate and your calculated margin.

Use decimal proportions. Enter the sample proportion, the claimed center and the claimed margin. Round the model margin to four decimal places. Round the endpoints to three decimal places.`,
      fields: [
        {
          ...numberField("guided-11-phat", "#11 sample proportion, p-hat", 0.48),
          hint: "Compare the sample proportion with the report's claimed interval, then calculate the course margin.",
        },
        numberField("guided-11-claimed-center", "#11 center implied by 45% and 51%", 0.48),
        numberField("guided-11-claimed-error", "#11 margin implied by 45% and 51%", 0.03),
        roundedField("guided-11-model-error", "#11 model margin of error", 0.0619, 4),
        roundedField("guided-11-model-lower", "#11 model interval lower bound", 0.418, 3),
        roundedField("guided-11-model-upper", "#11 model interval upper bound", 0.542, 3),
        choiceField(
          "guided-11-misleading-part",
          "#11 misleading part of the report",
          "It gives the claimed upper endpoint as the sample estimate.",
          [
            "It gives the claimed upper endpoint as the sample estimate.",
            "It uses the midpoint of the claimed interval as the sample estimate.",
            "It uses a 95% confidence level.",
          ],
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #10. A restaurant report claims that, with 80% confidence, the proportion of satisfied customers is between 85% and 90%. The sample size is 15.

Assume the endpoints are exact and the interval is symmetric about the sample proportion. Enter its midpoint and margin as decimal proportions. Keep the implied counts exact. Check whether the midpoint can come from a sample of 15 people. Then check the large-count condition for a proportion interval. Do not calculate a confidence interval if the condition fails.`,
      fields: [
        numberField("independent-10-center", "#10 midpoint of the claimed interval", 0.875),
        numberField("independent-10-advertised-error", "#10 advertised margin of error", 0.025),
        numberField(
          "independent-10-implied-success-count",
          "#10 implied number of satisfied people",
          13.125,
        ),
        numberField("independent-10-nphat", "#10 n times the midpoint proportion", 13.125),
        numberField("independent-10-nqhat", "#10 n times the failure proportion", 1.875),
        choiceField(
          "independent-10-impossible-count",
          "#10 can the midpoint come from 15 people?",
          "No. The implied number of satisfied people is not a whole number.",
          [
            "No. The implied number of satisfied people is not a whole number.",
            "Yes. The implied number of satisfied people is a whole number.",
            "Yes. Every decimal proportion is possible for a sample of 15.",
          ],
        ),
        choiceField(
          "independent-10-large-count",
          "#10 does the sample meet the large-count condition?",
          "No. The implied failure count is below five.",
          [
            "No. The implied failure count is below five.",
            "Yes. Both n p-hat and n q-hat are at least 5.",
            "No. The sample is too large.",
          ],
        ),
      ],
    },
  },
];
