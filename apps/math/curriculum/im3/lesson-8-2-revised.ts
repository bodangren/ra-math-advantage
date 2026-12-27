import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const numberField = (id: string, label: string, answer: number, hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});
const percentField = (id: string, label: string, answer: number, hint?: string) => ({
  ...numberField(id, label, answer, hint),
  answerFormat: "percent" as const,
});
const choiceField = (id: string, label: string, answer: string, options: string[]) => ({
  id,
  label,
  answer,
  options,
});

const compareToModel = ["Below the model", "Equal to the model", "Above the model"];

export const lesson82Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Find Theoretical and Experimental Probabilities",
    worked: String.raw`A fair eight-sided die is tossed 200 times. The recorded frequencies are:

| Die result | Frequency |
| ---: | ---: |
| 1 | 28 |
| 2 | 19 |
| 3 | 24 |
| 4 | 22 |
| 5 | 21 |
| 6 | 18 |
| 7 | 26 |
| 8 | 42 |

Find and compare the theoretical and experimental probabilities of rolling an 8.

### Step 1. Find the theoretical probability.

Each side is equally likely.

$$P(8)=\frac18=0.125=12.5\%$$

### Step 2. Find the experimental probability.

The die landed on 8 a total of 42 times in 200 tosses.

$$\frac{42}{200}=0.21=21\%$$

### Step 3. Compare the percentages.

The experimental probability is above the theoretical probability. Subtract the smaller percentage from the larger one. The difference is 21 − 12.5 = 8.5 percentage points.`,
    guided: {
      prompt: String.raw`Use Worksheet #1. A student spins a spinner with four equal sections 100 times. The recorded frequencies are 35 red, 38 blue, 13 green, and 14 yellow. Find the theoretical and experimental probabilities of spinning blue. Give both as percentages rounded to the nearest tenth when needed.

### Step 1. Find the theoretical probability from the equal sections.

### Step 2. Divide the blue frequency by the total number of spins.

### Step 3. Compare the two percentages.

Decide whether the experimental probability is below, equal to or above the theoretical model. Subtract the smaller percentage from the larger one to find the difference in percentage points.`,
      fields: [
        percentField(
          "guided-1-theoretical",
          "#1 theoretical probability of blue, as a percent",
          25,
          "Count the equal sections that are blue. Divide by the total number of equal sections.",
        ),
        percentField(
          "guided-1-experimental",
          "#1 experimental probability of blue, as a percent",
          38,
        ),
        choiceField(
          "guided-1-compare",
          "#1 experimental probability compared with the theoretical model",
          "Above the model",
          compareToModel,
        ),
        numberField("guided-1-gap", "#1 absolute difference in percentage points", 13),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #3. A fair six-sided die is rolled 150 times. The recorded frequencies for die results 1 through 6 are 32, 18, 27, 16, 33, and 24. Find the theoretical and experimental probabilities of rolling a 3. Compare the experimental probability with the theoretical model. Find the absolute difference in percentage points. Round each percentage and the difference to the nearest tenth.`,
      fields: [
        percentField(
          "independent-3-theoretical",
          "#3 theoretical probability of rolling 3, percent",
          16.7,
        ),
        percentField(
          "independent-3-experimental",
          "#3 experimental probability of rolling 3, percent",
          18,
        ),
        choiceField(
          "independent-3-compare",
          "#3 experimental probability compared with the theoretical model",
          "Above the model",
          compareToModel,
        ),
        numberField("independent-3-gap", "#3 absolute difference in percentage points", 1.3),
      ],
    },
  },
  {
    number: 2,
    title: "Design and Run a Simulation",
    worked: String.raw`A bottle-cap promotion gives a customer a free bottle for 1 out of every 8 caps. Simulate 100 bottle caps.

### Step 1. State the probability model.

There are two outcomes: a winning cap with probability $\frac18$, and a losing cap with probability $\frac78$.

### Step 2. Match random numbers to outcomes.

Use a random integer from 1 through 8. Let 1 mean a win. Let 2 through 8 mean a loss. One trial represents one bottle cap.

### Step 3. Conduct and analyze one simulation run.

In one 100-cap run, the simulated result was 12 winning caps. The experimental probability for this run is

$$\frac{12}{100}=12\%$$

The theoretical probability is $\frac18=12.5\%$. The experimental probability is 0.5 percentage point below the model. One run can differ from the model by chance.`,
    guided: {
      prompt: String.raw`Use Worksheet #4. Tiana sells handmade earrings online. Last month, she sold 60% of her inventory. Design and run a simulation to estimate the probability that she sells an item.

For the simulation, let one trial represent one inventory item. Use 100 trials in one run.

### Step 1. State the probability of a sale and the probability of no sale.

### Step 2. Give a random-number rule for sale and no sale.

### Step 3. Run the simulation. Record the number sold. Divide by 100 to find the experimental probability. Then compare the two probabilities.`,
      fields: [
        numberField(
          "guided-4-sale-probability",
          "#4 model probability of a sale",
          0.6,
          "Write the stated percent as a decimal.",
        ),
        numberField("guided-4-no-sale", "#4 model probability of no sale", 0.4),
        numberField(
          "guided-4-random-cutoff",
          "#4 largest integer for a sale, starting at 1 out of 10",
          6,
        ),
        numberField("guided-4-trial-count", "#4 number of trials in one run", 100),
        numberField("guided-4-observed-sales", "#4 simulated sales in the run", 52),
        numberField(
          "guided-4-experimental-probability",
          "#4 experimental probability of a sale, as a decimal",
          0.52,
        ),
        choiceField(
          "guided-4-compare",
          "#4 experimental probability compared with the model",
          "Below the model",
          compareToModel,
        ),
      ],
      probabilitySimulation: {
        kind: "bernoulli",
        outcome: "Sales",
        runLabel: "inventory trials",
        requiredFields: [
          "guided-4-sale-probability",
          "guided-4-no-sale",
          "guided-4-random-cutoff",
          "guided-4-trial-count",
        ],
        runs: 1,
        probabilityField: "guided-4-random-cutoff",
        probabilityDivisor: 10,
        trialsField: "guided-4-trial-count",
        resultBindings: [
          { fieldId: "guided-4-observed-sales", statistic: "successes" },
          { fieldId: "guided-4-experimental-probability", statistic: "success-frequency" },
          { fieldId: "guided-4-compare", statistic: "above-below-model" },
        ],
      },
    },
    independent: {
      prompt: String.raw`Use Worksheet #17. A volleyball player serves an ace 66% of the time in a set. Design and run a simulation to estimate the probability that the next serve is an ace. For this activity, use 100 trials in one run. Use consecutive integers from 1 through 100 for the random-number rule. Compare the experimental probability to the model. State whether a difference in one run disproves the model.`,
      fields: [
        numberField("independent-17-ace-probability", "#17 model probability of an ace", 0.66),
        numberField(
          "independent-17-random-cutoff",
          "#17 largest integer for an ace, starting at 1 out of 100",
          66,
        ),
        numberField("independent-17-trial-count", "#17 number of trials in one run", 100),
        numberField("independent-17-observed-aces", "#17 simulated aces in the run", 71),
        numberField(
          "independent-17-experimental-probability",
          "#17 experimental probability of an ace, as a decimal",
          0.71,
        ),
        choiceField(
          "independent-17-compare",
          "#17 experimental probability compared with the model",
          "Above the model",
          compareToModel,
        ),
        choiceField(
          "independent-17-meaning",
          "#17 what can you conclude from one run?",
          "One run can differ from the model by chance.",
          [
            "Any difference proves that the model is wrong.",
            "One run can differ from the model by chance.",
            "One run proves that the model is correct.",
          ],
        ),
      ],
      probabilitySimulation: {
        kind: "bernoulli",
        outcome: "Aces",
        runLabel: "serve trials",
        requiredFields: [
          "independent-17-ace-probability",
          "independent-17-random-cutoff",
          "independent-17-trial-count",
        ],
        runs: 1,
        probabilityField: "independent-17-random-cutoff",
        probabilityDivisor: 100,
        trialsField: "independent-17-trial-count",
        resultBindings: [
          { fieldId: "independent-17-observed-aces", statistic: "successes" },
          { fieldId: "independent-17-experimental-probability", statistic: "success-frequency" },
          { fieldId: "independent-17-compare", statistic: "above-below-model" },
        ],
      },
    },
  },
  {
    number: 3,
    title: "Run and Evaluate a Simulation",
    worked: String.raw`A health club sells tickets for a promotion. One ticket in every 10 wins free training sessions. A customer bought 20 tickets in a row and did not win. The club wants to decide whether this outcome is unusual.

### Step 1. State the probability model.

One ticket is a win with probability $0.10$. A ticket is a loss with probability $0.90$.

### Step 2. Choose a random-number rule and define a qualifying run.

Use one random integer from 1 to 10 for each ticket. Let 1 mean a win. Let 2 through 10 mean a loss. Count a run once if it has 20 consecutive losses anywhere among its 100 tickets.

### Step 3. Compare a fixed block with a streak anywhere in 100 tickets.

For one specified block of 20 tickets, the probability that all 20 lose is

$$0.9^{20}\approx0.1216=12.16\%$$

The customer could, however, have noticed any block of 20 consecutive tickets within a longer run. In 100 tickets, there are many overlapping possible blocks. The probability that at least one 20-loss streak occurs anywhere in a 100-ticket run is about 77.53%.

### Step 4. Compare the model with a simulation.

In the printed simulation, one run of 100 tickets had 11 wins. In 50 runs of 100 tickets, the counts were:

| Result for a run of 100 tickets | Number of runs |
| --- | ---: |
| At least one 20-loss streak | 36 |
| No 20-loss streak | 14 |
| Total | 50 |

$$\frac{36}{50}=72\%$$

This experimental frequency is near the model probability of about 77.53%. A 20-loss streak somewhere in 100 tickets is not unusual under this model. The complaint alone does not show that the promotion is unfair.`,
    guided: {
      prompt: String.raw`Use Worksheet #5. Lamar's soccer game is set so a player makes a goal on 35% of attempts. Paola made 4 goals in 30 attempts and thinks that the game has an error. Design a simulation. Run 50 batches of 30 attempts. Count a batch once if it has at most 4 goals. Compare the simulated frequency with the theoretical probability of about 0.752% for at most 4 goals in 30 attempts. Enter the simulated frequency as a decimal. State what the evidence suggests. It does not need to prove whether the code has an error.

### Step 1. State the probability model and define one trial.

### Step 2. Run 50 batches of 30 attempts. Count batches with 4 or fewer goals.

### Step 3. Calculate the experimental frequency of the event and compare it with 0.752%.`,
      fields: [
        numberField(
          "guided-5-goal-probability",
          "#5 model probability of a goal",
          0.35,
          "Use the game's stated probability for a single attempt.",
        ),
        numberField("guided-5-trials-per-batch", "#5 attempts in each batch", 30),
        numberField("guided-5-event-threshold", "#5 maximum goals in a qualifying batch", 4),
        numberField("guided-5-event-count", "#5 qualifying batches in the simulation", 1),
        numberField(
          "guided-5-event-frequency",
          "#5 experimental frequency of qualifying batches, as a decimal",
          0.02,
        ),
        choiceField(
          "guided-5-compare",
          "#5 experimental frequency compared with the model",
          "Above the model",
          compareToModel,
        ),
        choiceField(
          "guided-5-conclusion",
          "#5 what does the evidence suggest?",
          "Four or fewer goals is unusual. It is a reason to investigate the game.",
          [
            "Four or fewer goals is unusual. It is a reason to investigate the game.",
            "A low count in the simulation proves that the game has an error.",
            "Four or fewer goals is typical under the model.",
          ],
        ),
      ],
      probabilitySimulation: {
        kind: "bernoulli",
        outcome: "Goals",
        runLabel: "batches",
        requiredFields: [
          "guided-5-goal-probability",
          "guided-5-trials-per-batch",
          "guided-5-event-threshold",
        ],
        runs: 50,
        probabilityField: "guided-5-goal-probability",
        trialsField: "guided-5-trials-per-batch",
        eventLimitField: "guided-5-event-threshold",
        resultBindings: [
          { fieldId: "guided-5-event-count", statistic: "event-count" },
          { fieldId: "guided-5-event-frequency", statistic: "event-frequency" },
          {
            fieldId: "guided-5-compare",
            statistic: "above-below-event",
            referenceFrequency: 0.00752,
          },
        ],
      },
    },
    independent: {
      prompt: String.raw`Use Word Mixed Exercise #15. Forty-two students entered a raffle with three prizes. Fifteen students were members of the basketball team. All three winners were basketball team members. Some students say the raffle was unfair.

Find the probability that all three winners are basketball team members. Use fractions for each draw. Round the final percentage to three decimal places. Then design a simulation that selects three different students without replacement from a group of 42, with 15 basketball team members. Run 1,000 raffles. Count a raffle once when all three winners are basketball team members. Record the event count and experimental frequency as a decimal. Compare the experimental frequency with the probability you calculated. Does the result prove the raffle was unfair?`,
      fields: [
        numberField("independent-15-population", "#15 students in the raffle", 42),
        numberField("independent-15-basketball", "#15 basketball team members", 15),
        numberField("independent-15-prizes", "#15 winners drawn without replacement", 3),
        numberField(
          "independent-15-first-draw",
          "#15 probability the first winner is on the team",
          15 / 42,
        ),
        numberField(
          "independent-15-second-draw",
          "#15 probability the second winner is on the team if the first is on the team",
          14 / 41,
        ),
        numberField(
          "independent-15-third-draw",
          "#15 probability the third winner is on the team if the first two are on the team",
          13 / 40,
        ),
        percentField(
          "independent-15-theoretical-probability",
          "#15 theoretical probability, as a percent",
          3.963,
        ),
        numberField("independent-15-raffle-count", "#15 simulated raffles", 1000),
        numberField(
          "independent-15-all-basketball-count",
          "#15 raffles with three basketball winners",
          41,
        ),
        numberField(
          "independent-15-frequency",
          "#15 experimental frequency for three basketball winners, as a decimal",
          0.041,
        ),
        choiceField(
          "independent-15-compare",
          "#15 experimental frequency compared with the model",
          "Above the model",
          compareToModel,
        ),
        choiceField(
          "independent-15-conclusion",
          "#15 what does this result show about fairness?",
          "Three team members can win by chance in a fair raffle.",
          [
            "Three team members can win by chance in a fair raffle.",
            "The result proves the raffle was unfair.",
            "Three team members cannot win in a fair raffle.",
          ],
        ),
      ],
      probabilitySimulation: {
        kind: "without-replacement",
        outcome: "Team members",
        runLabel: "raffles",
        requiredFields: [
          "independent-15-population",
          "independent-15-basketball",
          "independent-15-prizes",
          "independent-15-raffle-count",
        ],
        runsField: "independent-15-raffle-count",
        populationField: "independent-15-population",
        groupField: "independent-15-basketball",
        drawsField: "independent-15-prizes",
        resultBindings: [
          { fieldId: "independent-15-all-basketball-count", statistic: "event-count" },
          { fieldId: "independent-15-frequency", statistic: "event-frequency" },
          {
            fieldId: "independent-15-compare",
            statistic: "above-below-event",
            referenceFrequency: ((((15 / 42) * 14) / 41) * 13) / 40,
          },
        ],
      },
    },
  },
];
