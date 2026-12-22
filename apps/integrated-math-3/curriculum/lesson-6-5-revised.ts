import type { Lesson11Example } from "../lib/activities/lesson-1-1-practice";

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

const cultureA = [
  "80e^(0.071089535t)",
  "80e^(0.071089535*t)",
  "80e^(ln(675/80)*t/30)",
  "80e^((ln(675/80)/30)t)",
  "80e^((ln(675/80)/30)*t)",
  "80e^(ln(675/80)/30*t)",
];
const crossingTimes = ["0.071089535", "ln(675/80)/30"].flatMap((rate) => [
  `ln(80/35)/(0.0978-${rate})`,
  `ln(35/80)/(${rate}-0.0978)`,
]);

export const lesson65Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Use continuous exponential growth",
    worked: String.raw`In 2000, Florida's population was 15.98 million. In 2016, it was 20.61 million. Use $y=ae^{kt}$, where $t$ is years since 2000.

### Step 1. Find the growth rate and model.

The initial value is $a=15.98$. The 2016 value occurs at $t=16$:

$$20.61=15.98e^{16k}$$

Divide by 15.98 and take natural logarithms:

$$k=\frac{\ln(20.61/15.98)}{16}\approx0.0159024034$$

Use the exact logarithm expression for full precision. The model is approximately $y=15.98e^{0.0159024034t}$. The textbook rounds $k$ to $0.0159$ and prints $y=15.98e^{0.0159t}$. Keep the full value for calculations when you need more precision.

### Step 2. Find when Florida reaches 25 million.

Use the full-precision value:

$$25=15.98e^{0.0159024034t}$$

$$t=\frac{\ln(25/15.98)}{0.0159024034}\approx28.1428$$

The rounded printed model gives $t\approx28.1470$ if you keep the original ratio. If you also round the ratio to 1.564 as printed, the time is about 28.129 years. All three place the event in 2028.

### Step 3. Compare Florida with California.

California's population in 2000 was 33.9 million. Its model is $y=33.9e^{0.0092t}$. Find when Florida is strictly larger:

$$15.98e^{0.0159024034t}>33.9e^{0.0092t}$$

Take natural logarithms and collect the time terms:

$$t>\frac{\ln(33.9/15.98)}{0.0159024034-0.0092}\approx112.2101$$

Using the printed rounded rate $0.0159$ gives $t>112.2503$. Both thresholds occur during 2112. The strict inequality means Florida is greater after the crossing. At whole-year observations, the first year after the threshold is 2113.

The printed rate is rounded. State whether a result uses the full rate or the printed rate.`,
    guided: {
      prompt: String.raw`Use Worksheet #2. A television costs 2,500 dollars. Its price increases by 4% each year. Jason deposits 2,200 dollars in an account that earns 4.7% per year compounded continuously. Let $t$ be years from now. Write the television price model $P(t)$ and the savings model $S(t)$.

Use the models for continuous time. Find when the television price reaches 3,000 dollars. Solve the strict inequality for when savings exceed the price. Compare the actual amounts at 16 and 17 years. Give times to four decimal places and amounts to the nearest cent.`,
      fields: [
        field(
          "guided-price",
          "Television price model",
          ["P(t)=2500(1.04)^t", "2500(1.04)^t", "2500e^(ln(1.04)*t)"],
          "A 4% annual increase means multiply by 1.04 for each year.",
        ),
        field("guided-savings", "Continuous savings model", [
          "S(t)=2200e^(0.047t)",
          "2200e^(0.047t)",
          "2200e^(0.047*t)",
        ]),
        field("guided-2a-equation", "#2a set the television price to $3000", [
          "3000=2500(1.04)^t",
          "3000=2500e^(ln(1.04)*t)",
        ]),
        field("guided-2a-time-equation", "#2a solve for time", "t=ln(3000/2500)/ln(1.04)"),
        numberField("guided-2a-time", "#2a time in years", 4.6486),
        field("guided-2c-compare", "#2c set up the strict comparison", [
          "2200e^(0.047t)>2500(1.04)^t",
          "2500(1.04)^t<2200e^(0.047t)",
          "2200e^(0.047t)>2500e^(ln(1.04)*t)",
          "2500e^(ln(1.04)*t)<2200e^(0.047t)",
        ]),
        field("guided-2c-log-steps", "#2c collect terms after taking natural logs", [
          "t(0.047-ln(1.04))>ln(2500/2200)",
          "ln(2500/2200)<t(0.047-ln(1.04))",
          "t(ln(1.04)-0.047)<ln(2200/2500)",
          "ln(2200/2500)>t(ln(1.04)-0.047)",
        ]),
        field("guided-2c-rate-check", "#2c sign of the coefficient of t", [
          "0.047-ln(1.04)>0",
          "0<0.047-ln(1.04)",
          "ln(1.04)-0.047<0",
          "0>ln(1.04)-0.047",
        ]),
        numberField(
          "guided-2c-threshold",
          "#2c savings exceed price after this threshold",
          16.4325,
        ),
        field("guided-comparison-direction", "When savings are greater", [
          "t>16.4325",
          "16.4325<t",
          "t>ln(2500/2200)/(0.047-ln(1.04))",
          "ln(2500/2200)/(0.047-ln(1.04))<t",
          "t>ln(2200/2500)/(ln(1.04)-0.047)",
          "ln(2200/2500)/(ln(1.04)-0.047)<t",
          "after 16.4325 years",
        ]),
        numberField("guided-16-savings", "Savings after 16 years, in dollars", 4666.72),
        numberField("guided-16-price", "Price after 16 years, in dollars", 4682.45),
        numberField("guided-17-savings", "Savings after 17 years, in dollars", 4891.3),
        numberField("guided-17-price", "Price after 17 years, in dollars", 4869.75),
      ],
    },
    independent: {
      prompt: String.raw`Use Mixed Exercise #7. Bacteria A starts with 80 cells and has 675 cells after 30 minutes. Use $A(t)=80e^{kt}$, where $t$ is minutes, to find $k$ and the time when A reaches 6000 cells. Bacteria B follows $B(t)=35e^{0.0978t}$. Find when B becomes greater than A. Write the exact rate and give its value to nine decimal places. Show the strict comparison. Give both time cutoffs to four decimal places. Check both counts at 30.9 and 31 minutes to the nearest thousandth.`,
      fields: [
        field("independent-7a-rate-equation", "#7a use the 30-minute count", "675=80e^(30k)"),
        field("independent-7a-rate", "#7a solve for k", "k=ln(675/80)/30"),
        numberField("independent-7a-k", "#7a k to nine decimal places", 0.071089535, 5e-10),
        field(
          "independent-7a-model",
          "#7a bacteria A model",
          cultureA.map((model) => `A(t)=${model}`),
        ),
        field(
          "independent-7b-equation",
          "#7b set A(t) to 6000",
          cultureA.flatMap((model) => [`6000=${model}`, `${model}=6000`]),
        ),
        numberField("independent-7b-time", "#7b time to four decimal places", 60.7331),
        field(
          "independent-7c-inequality",
          "#7c write the comparison B(t)>A(t)",
          cultureA.flatMap((model) => [`35e^(0.0978t)>${model}`, `${model}<35e^(0.0978t)`]),
        ),
        field(
          "independent-7c-threshold-equation",
          "#7c isolate t after taking natural logarithms",
          crossingTimes.flatMap((time) => [`t>${time}`, `${time}<t`]),
        ),
        numberField(
          "independent-7c-threshold",
          "#7c B exceeds A after this time, to four decimal places",
          30.9496,
        ),
        numberField("independent-a309", "Culture A after 30.9 minutes", 719.598),
        numberField("independent-b309", "Culture B after 30.9 minutes", 718.645),
        numberField("independent-a31", "Culture A after 31 minutes", 724.732),
        numberField("independent-b31", "Culture B after 31 minutes", 725.708),
      ],
    },
  },
  {
    number: 2,
    title: "Use continuous exponential decay",
    worked: String.raw`Thorium-230 has a half-life of 75,381 years. Write its decay model. Find the mass remaining from an initial 2 grams after 1,500 years.

### Step 1. Use the half-life to find the decay constant.

For the model $y=ae^{-kt}$, half the original amount remains at $t=75{,}381$.

$$\frac12a=ae^{-75{,}381k}$$

Divide by $a$ and take natural logarithms.

$$-75{,}381k=\ln\left(\frac12\right)$$

$$k=\frac{\ln2}{75{,}381}\approx0.00000919525$$

### Step 2. Write the decay model.

$$y=ae^{-(\ln 2/75{,}381)t}$$

Reveal rounds the rate to $0.0000092$ per year.

### Step 3. Evaluate the model after 1,500 years.

$$\begin{aligned}
y&=2e^{-(\ln 2/75{,}381)(1500)}\\
&\approx1.97260362
\end{aligned}$$

About 1.97 grams remain. The amount is below 2 grams and above 1 gram. The elapsed time is less than one half-life.`,
    guided: {
      prompt: String.raw`Use Worksheet #3. A radioactive substance has a half-life of 32 years. Find $k$ and the decay equation. Then find how much of a 5-gram sample remains after 100 years. Keep time in years and round the amount to four decimal places.`,
      fields: [
        field(
          "guided-3-half-life-equation",
          "#3 set the remaining amount after 32 years",
          ["0.5=e^(-32k)", "1/2=e^(-32k)"],
          "Divide by the initial amount. Half of that amount remains after 32 years.",
        ),
        field("guided-3-rate", "#3 solve for k", "k=ln(2)/32"),
        numberField("guided-3-k", "#3 k to 10 decimal places", 0.0216608494, 5e-11),
        field("guided-3-model", "#3 decay model for 5 grams", [
          "y=5e^(-0.0216608494t)",
          "y=5e^(-ln(2)*t/32)",
          "y=5e^(-(ln(2)/32)t)",
          "y=5e^(-(ln(2)/32)*t)",
        ]),
        field("guided-3-amount-equation", "#3 substitute t = 100", [
          "y=5e^(-0.0216608494*100)",
          "y=5e^(-ln(2)*100/32)",
          "y=5e^(-(ln(2)/32)*100)",
        ]),
        numberField("guided-3-amount", "#3 amount after 100 years, grams", 0.5731),
      ],
    },
    independent: {
      prompt: String.raw`Use Mixed Exercise #6a and #6c. Rubidium-87 has a half-life of 48.8 billion years. Measure $t$ in billions of years. Find $k$ and the model for an initial 50-milligram sample. Then find the amount after 800 million years. Give the remaining amount to four decimal places.`,
      fields: [
        field(
          "independent-6a-half-life-equation",
          "#6a set the remaining amount after 48.8 billion years",
          ["0.5=e^(-48.8k)", "1/2=e^(-48.8k)"],
        ),
        field("independent-6a-rate", "#6a solve for k", "k=ln(2)/48.8"),
        numberField(
          "independent-6a-k",
          "#6a k per billion years to 11 decimal places",
          0.01420383567,
          5e-12,
        ),
        field("independent-6a-model", "#6a model for 50 mg", [
          "y=50e^(-0.01420383567t)",
          "y=50e^(-ln(2)*t/48.8)",
          "y=50e^(-(ln(2)/48.8)t)",
          "y=50e^(-(ln(2)/48.8)*t)",
        ]),
        field("independent-6c-time", "#6c convert 800 million years to billions of years", "t=0.8"),
        field("independent-6c-substitution", "#6c substitute the time", [
          "y=50e^(-0.01420383567*0.8)",
          "y=50e^(-ln(2)*0.8/48.8)",
          "y=50e^(-(ln(2)/48.8)*0.8)",
        ]),
        numberField("independent-6c-amount", "#6c amount remaining, milligrams", 49.4351),
      ],
    },
  },
  {
    number: 3,
    title: "Use half-life and continuous decay",
    worked: String.raw`Carbon-14 has decay constant $k=0.00012$ per year and a half-life of about 5730 years. A charcoal sample contains 18.6% of its original Carbon-14. Estimate its age.

### Step 1. Estimate between two half-lives.

Two half-lives leave 25%. Three leave 12.5%. The age lies between 11,460 and 17,190 years.

### Step 2. Write and solve the decay equation.

The remaining fraction is $18.6\%=0.186$. Use $0.186$ in the equation.

$$0.186=e^{-0.00012t}$$

Take natural logarithms and divide by $-0.00012$.

$$t=\frac{\ln(0.186)}{-0.00012}\approx14{,}016.7384$$

The sample is about 14,017 years old.

### Step 3. Check the age.

$$e^{-0.00012(14{,}017)}\approx0.185994$$

This is about 18.6%, and the age is between the predicted half-life limits.`,
    guided: {
      prompt: String.raw`Use Worksheet #4a and #4b. Carbon-14 has decay constant $k=0.00012$ per year and half-life about 5730 years. For #4a, a fossil has lost 95% of its Carbon-14. For #4b, an animal skeleton has 95% remaining. Set the initial amount to 1. For each part, solve for $t$ and give the half-life interval in years. Round the age to the nearest year. Substitute that rounded age to verify the percent remaining, to the nearest tenth of a percent.`,
      fields: [
        {
          ...numberField("guided-4a-remaining", "#4a fraction that remains", 0.05),
          hint: "Subtract the fraction lost from one to find the fraction remaining.",
        },
        field("guided-4a-equation", "#4a decay equation", "0.05=e^(-0.00012t)"),
        field("guided-4a-time-equation", "#4a solve for t", "t=ln(0.05)/(-0.00012)"),
        numberField("guided-4a-time", "#4a age in years", 24964),
        numberField("guided-4a-lower", "#4a lower half-life bound, in years", 22920),
        numberField("guided-4a-upper", "#4a upper half-life bound, in years", 28650),
        numberField("guided-4a-check", "#4a percent remaining from the rounded age", 5),
        numberField("guided-4b-remaining", "#4b fraction that remains", 0.95),
        field("guided-4b-equation", "#4b decay equation", "0.95=e^(-0.00012t)"),
        field("guided-4b-time-equation", "#4b solve for t", "t=ln(0.95)/(-0.00012)"),
        numberField("guided-4b-time", "#4b age in years", 427),
        numberField("guided-4b-lower", "#4b lower half-life bound, in years", 0),
        numberField("guided-4b-upper", "#4b upper half-life bound, in years", 5730),
        numberField("guided-4b-check", "#4b percent remaining from the rounded age", 95),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #5. An ancient wooden tool has 22% of its original Carbon-14. Carbon-14 has decay constant $k=0.00012$ per year and half-life about 5730 years. Set the initial amount to 1. Solve for the age to the nearest year. Give the lower and upper half-life bounds in years. Substitute the rounded age and give the percent remaining to the nearest tenth of a percent.`,
      fields: [
        field("independent-5-equation", "#5 decay equation", "0.22=e^(-0.00012t)"),
        field("independent-5-time-equation", "#5 solve for t", "t=ln(0.22)/(-0.00012)"),
        numberField("independent-5-time", "#5 age in years", 12618),
        numberField("independent-5-lower", "Lower half-life bound, in years", 11460),
        numberField("independent-5-upper", "Upper half-life bound, in years", 17190),
        numberField("independent-5-check", "Percent remaining from the rounded age", 22),
      ],
    },
  },
];
