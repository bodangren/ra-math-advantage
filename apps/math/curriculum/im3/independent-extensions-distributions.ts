import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson84Examples } from "./lesson-8-4-revised";

type Extension = { after: number; practice: Lesson11Practice };
const yesNo = ["No", "Yes"];

function prizes(counts: number[]): Extension {
  const source = lesson84Examples[1].independent;
  const prizes = [0, 1, 5, 20];
  const rows = prizes.map((amount, i) => "| " + amount + " | " + counts[i] + " |");
  const total = counts.reduce((sum, n) => sum + n, 0);
  const value = counts.reduce((sum, n, i) => sum + n * prizes[i], 0);
  return {
    after: 2,
    practice: {
      prompt: `A fictional game has ${total} tokens. Draw one token at random. Each token has the same chance of selection.

| Prize in dollars | Tokens |
| ---: | ---: |
${rows.join("\n")}

Enter the probability of each prize as a fraction or decimal to build the table and bar graph. Find the expected prize in dollars per draw.`,
      chartBuilder: source.chartBuilder,
      fields: [
        ...prizes.map((amount, i) => ({
          id: source.fields[i].id,
          label: "Probability of a prize of " + amount + (amount === 1 ? " dollar" : " dollars"),
          answer: counts[i] / total,
        })),
        {
          id: "independent-fresh-expected-value",
          label: "Expected prize in dollars",
          answer: value / total,
        },
      ],
    },
  };
}

function scale(heights: number[], minimum: number, maximum: number): Extension {
  const categories = ["11–20", "21–30", "31–40", "41–50"];
  const total = heights[2] + heights[3];
  return {
    after: 3,
    practice: {
      prompt: `A fictional robot contest awards whole numbers of points. The probability of each score range appears below.

| Points | Probability |
| --- | ---: |
${categories.map((range, i) => "| " + range + " | " + heights[i].toFixed(2) + " |").join("\n")}

A poster claims that a majority of robots scored more than 30 points. Use the probabilities to check the claim. Read the lowest tick on the graph’s vertical axis. Identify how this scale affects the display. Choose a correction.`,
      referenceChart: {
        kind: "discrete-bar",
        xLabel: "Points",
        yLabel: "Probability",
        categories,
        heights,
        minimum,
        maximum,
      },
      fields: [
        {
          id: "independent-fresh-over30",
          label: "Probability of more than 30 points",
          answer: total,
        },
        {
          id: "independent-fresh-majority",
          label: "Do the data support the majority claim?",
          options: yesNo,
          answer: total > 0.5 ? "Yes" : "No",
        },
        {
          id: "independent-fresh-axis-start",
          label: "Lowest value on the vertical axis",
          answer: minimum,
        },
        {
          id: "independent-fresh-scale-effect",
          label: "Effect of the vertical scale",
          options: [
            "The visible bar lengths are proportional to the probabilities.",
            "The scale exaggerates differences in bar heights.",
            "The scale changes the probability of each score.",
          ],
          answer: "The scale exaggerates differences in bar heights.",
        },
        {
          id: "independent-fresh-improvement",
          label: "How to improve the display",
          options: [
            "Remove the shortest bar.",
            "Start the vertical axis at zero.",
            "Set all bar heights to the same value.",
          ],
          answer: "Start the vertical axis at zero.",
        },
      ],
    },
  };
}

const shapes = [
  "The highest bar is on the left with a long tail to the right.",
  "The bars form one roughly symmetric mound.",
  "Two peaks have low counts between them.",
];

function histogram(binEdges: number[], times: number[], normal: boolean): Extension {
  const fields = binEdges.slice(0, -1).map((lower, i) => {
    const upper = binEdges[i + 1];
    return {
      id: "independent-fresh-bin-" + (i + 1),
      label: `Count for ${lower} ≤ t < ${upper}`,
      answer: times.filter((t) => lower <= t && t < upper).length,
    };
  });
  return {
    after: 4,
    practice: {
      prompt: `A fictional game records the following times t in seconds.

${times.join(", ")}

Build a histogram with bin edges ${binEdges.join(", ")}. Include each lower endpoint. Exclude each upper endpoint. Use the shape to judge whether a normal model is plausible. Choose the reason.`,
      chartBuilder: {
        kind: "histogram",
        binEdges,
        xLabel: "Time (seconds)",
        yLabel: "Frequency",
        maximum: 12,
        resultFieldIds: fields.map(({ id }) => id),
      },
      fields: [
        ...fields,
        {
          id: "independent-fresh-normal-model",
          label: "Is a normal model plausible from this shape?",
          options: yesNo,
          answer: normal ? "Yes" : "No",
        },
        {
          id: "independent-fresh-reason",
          label: "Reason based on the histogram",
          options: shapes,
          answer: shapes[normal ? 1 : 0],
        },
      ],
    },
  };
}

function empirical(mean: number, sd: number): Extension {
  const cutoff = mean + 2 * sd;
  return {
    after: 5,
    practice: {
      prompt: `A fictional game uses a normal model for scores with mean ${mean} and standard deviation ${sd}. Use the Empirical Rule to estimate the cutoff for the highest 2.5% of scores. Give the lower and upper bounds of this region. Use infinity or −infinity for an unbounded end.`,
      fields: [
        { id: "independent-7-upper-2-5-cutoff", label: "Approximate score cutoff", answer: cutoff },
        {
          id: "independent-7-upper-2-5-lower",
          label: "Lower bound of the highest 2.5%",
          answer: cutoff,
        },
        {
          id: "independent-7-upper-2-5-upper",
          label: "Upper bound of the highest 2.5%",
          answer: ["infinity", "+infinity", "inf", "+inf"],
        },
      ],
    },
  };
}

function tail(
  mean: number,
  standardDeviation: number,
  score: number,
  probability: number,
): Extension {
  const source = lesson84Examples[7].independent;
  return {
    after: 8,
    practice: {
      prompt: `Scores in a fictional game follow a normal model with mean ${mean} and standard deviation ${standardDeviation}. Find the probability of a score greater than ${score}. Enter the cutoff in points and select the region. Give the z-score to three decimal places. Run normalcdf using the original score. Give the probability to five decimal places and the percent to the nearest tenth.`,
      normalCdf: { ...source.normalCdf!, mean, standardDeviation },
      fields: [
        { id: "independent-14b-lower", label: "Score cutoff in points", answer: score },
        { ...source.fields[1], label: "Shaded region" },
        {
          id: "independent-14b-z",
          label: "z-score for " + score,
          answer: Number(((score - mean) / standardDeviation).toFixed(3)),
        },
        {
          id: "independent-14b-probability",
          label: "Probability as a decimal",
          answer: probability,
        },
        {
          ...source.fields[4],
          label: "Probability as a percent",
          answer: Number((100 * probability).toFixed(1)),
        },
      ],
    },
  };
}

export const distributionExtensions: Readonly<Record<string, Extension>> = {
  "8.4-9": prizes([280, 140, 60, 20]),
  "8.4-10": prizes([370, 100, 25, 5]),
  "8.4-11": scale([0.21, 0.29, 0.24, 0.26], 0.2, 0.32),
  "8.4-12": scale([0.22, 0.2, 0.27, 0.31], 0.15, 0.35),
  "8.4-13": histogram(
    [10, 12, 14, 16, 18, 20, 22],
    [
      14.1, 18.3, 12.7, 16, 15.4, 14.6, 17.2, 14, 20.4, 17.7, 16.3, 13, 15, 11, 14.9, 12, 17.5,
      13.4, 18, 16.7, 15.8, 14.4, 19, 16.8, 19.6, 15.1, 17.9,
    ],
    true,
  ),
  "8.4-14": histogram(
    [0, 3, 6, 9, 12, 15, 18],
    [
      0.3, 1.7, 4, 8.7, 3, 2.7, 6, 0.4, 9, 11, 1.2, 2.3, 5.5, 2, 3.2, 0.9, 6.6, 1.9, 4.6, 12.8, 2.2,
      5.9,
    ],
    false,
  ),
  "8.4-15": empirical(86.3, 7.8),
  "8.4-16": empirical(135, 16.5),
  "8.4-17": tail(145, 14, 157, 0.19568),
  "8.4-18": tail(46, 8.5, 57, 0.09781),
};
