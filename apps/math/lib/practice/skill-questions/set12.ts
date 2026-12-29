import { q, choice, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

/** A choice field from one list of options. */
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));

const show = (n: number) => String(n).replace("-", "−");
const list = (data: number[]) => data.map(show).join(", ");
/** Removes binary noise from a sum or a difference of short decimals. */
const exact = (n: number) => round(n, 6);

type Five = [least: number, q1: number, median: number, q3: number, greatest: number];

const middle = (sorted: number[]) =>
  exact((sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2);
/** The five-number summary. The median is not in the two halves. */
function summary(data: number[]): Five {
  const sorted = [...data].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return [
    sorted[0],
    middle(sorted.slice(0, half)),
    middle(sorted),
    middle(sorted.slice(-half)),
    sorted[sorted.length - 1],
  ];
}
const halves = (data: number[]) =>
  data.length % 2
    ? "Use the median of each half for the quartiles. Do not include the median of the data in the two halves."
    : "Use the median of each half for the quartiles.";

/** One box plot as a single line at height y. */
function box([a, b, c, d, e]: Five, y: number): [number, number][] {
  const top = y + 0.4,
    bottom = y - 0.4;
  return [
    [a, y - 0.2],
    [a, y + 0.2],
    [a, y],
    [b, y],
    [b, top],
    [c, top],
    [c, bottom],
    [c, top],
    [d, top],
    [d, y],
    [e, y],
    [e, y + 0.2],
    [e, y - 0.2],
    [e, y],
    [d, y],
    [d, bottom],
    [b, bottom],
    [b, y],
  ];
}
const marks = ([a, b, c, d, e]: Five) =>
  `The left whisker starts at ${show(a)}. The box has vertical lines at ${show(b)}, ${show(c)} and ${show(d)}. The right whisker ends at ${show(e)}.`;
const boxChart = (five: Five): Chart => ({
  kind: "curve",
  points: box(five, 1),
  description: `A box plot. ${marks(five)}`,
});
const twoBoxes = (a: Five, b: Five): Chart => ({
  kind: "curve",
  points: [...box(a, 3), ...box(b, 1)],
  split: box(a, 3).length,
  description: `Two box plots on one scale. Upper plot, A: ${marks(a)} Lower plot, B: ${marks(b)}`,
});
const scale = "Read the horizontal scale. The vertical scale has no meaning.";

const degrees = (radians: number) => (radians * 180) / Math.PI;
const radians = (angle: number) => (angle * Math.PI) / 180;
/** The angle opposite side a, in degrees. */
const angleOpposite = (a: number, b: number, c: number) =>
  degrees(Math.acos((b * b + c * c - a * a) / (2 * b * c)));
/** The side opposite an angle in degrees between sides a and b. */
const sideOpposite = (angle: number, a: number, b: number) =>
  Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(radians(angle)));

export const set12: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.determine-the-five-number-summary-and-construct-a-box-plot-f",
    make: (form) => {
      const [name, unit, data] = (
        [
          [
            "The prices of six headphones, in dollars, are",
            "dollars",
            [245, 251, 239, 248, 320, 248],
          ],
          [
            "A student reads these numbers of books in seven months:",
            "books",
            [14, 3, 9, 20, 6, 11, 9],
          ],
          ["The low temperatures on eight days, in °C, are", "°C", [-4, 3, -9, 0, 6, -2, 5, -7]],
          [
            "The attendance at nine events, in people, is",
            "people",
            [68, 97, 74, 62, 81, 70, 88, 59, 79],
          ],
          [
            "Seven cups contain these volumes in ounces:",
            "ounces",
            [12.1, 11.8, 12.4, 11.5, 12, 12.6, 11.9],
          ],
          [
            "The ages of ten riders, in years, are",
            "years",
            [16, 22, 19, 35, 17, 28, 21, 19, 24, 41],
          ],
          [
            "The times of eleven workouts, in minutes, are",
            "minutes",
            [30, 12, 45, 27, 18, 38, 50, 22, 33, 41, 15],
          ],
          ["The scores on five quizzes, in points, are", "points", [4, 10, 7, 9, 2]],
          [
            "The masses of eight parcels, in kilograms, are",
            "kilograms",
            [6, 6, 8, 3, 12, 9, 6, 15],
          ],
          [
            "The lengths of nine trips, in miles, are",
            "miles",
            [140, 95, 120, 180, 110, 155, 130, 100, 210],
          ],
          ["The point differences in ten games are", "points", [5, -3, 8, -6, 0, 2, -1, 12, -8, 4]],
          [
            "The heights of twelve plants, in centimeters, are",
            "centimeters",
            [31, 24, 28, 19, 36, 27, 22, 40, 33, 25, 29, 17],
          ],
        ] as [string, string, number[]][]
      )[form];
      const [a, b, c, d, e] = summary(data);
      const ends: Field[] =
        form % 2
          ? [
              [`Right end of the right whisker (${unit})`, e],
              [`Length of the left whisker (${unit})`, exact(b - a)],
            ]
          : [
              [`Left end of the left whisker (${unit})`, a],
              [`Length of the right whisker (${unit})`, exact(e - d)],
            ];
      return q(
        `${name} ${list(data)}. Find the five-number summary and draw a box plot on paper. ${halves(data)} Draw the whiskers to the least and greatest values. Then describe your plot.`,
        [
          [`Left edge of the box (${unit})`, b],
          [`Line inside the box (${unit})`, c],
          [`Right edge of the box (${unit})`, d],
          ...ends,
        ],
        "Put the data in order first. The box goes from the first quartile to the third quartile, with a line at the median.",
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-the-five-number-summary-of-a-data-set",
    make: (form) => {
      const data = [
        [18, 5, 27, 12, 22, 9, 15],
        [41, 36, 52, 28, 47, 33, 60, 39],
        [-3, 8, -10, 1, 5, -6, 12],
        [2.5, 4.1, 3.2, 1.8, 3.6, 2.9],
        [70, 85, 62, 91, 78, 85, 66, 74, 88],
        [13, 13, 7, 20, 13, 9, 16, 24, 11, 18],
        [104, 98, 112, 95, 101, 120, 99, 107, 93, 110, 102],
        [3, 14, 8, 6, 11],
        [-12, -4, -9, -1, -15, -7, -2, -10],
        [250, 310, 275, 405, 290, 330, 265, 350, 300],
        [0, 6, 2, 9, 0, 4, 7, 3, 12, 5],
        [56, 48, 63, 51, 70, 45, 59, 66, 53, 61, 49, 74],
      ][form];
      const five = summary(data);
      return q(
        `The data are ${list(data)}. ${halves(data)} Find the five-number summary.`,
        ["Minimum", "First quartile", "Median", "Third quartile", "Maximum"].map(
          (label, i): Field => [label, five[i]],
        ),
        "Put the data in order from least to greatest. Find the median. Then find the median of each half.",
      );
    },
  },
  {
    id: "math.us-hs.skill.explain-interquartile-range-as-middle-half-spread",
    make: (form) => {
      const single = (
        intro: string,
        things: string,
        unit: string,
        n: number,
        [a, b, c, d, e]: Five,
        correct: string,
        ...others: string[]
      ) =>
        q(
          `${intro} The five-number summary, in ${unit}, is ${list([a, b, c, d, e])}. Find the interquartile range and explain it.`,
          [
            [`Interquartile range (${unit})`, exact(d - b)],
            [
              `Approximate number of the ${n} ${things} from the first to the third quartile`,
              n / 2,
            ],
            choice("Meaning of the interquartile range", correct, ...others),
          ],
          "The quartiles divide the ordered data into four parts. Count the parts between the first and the third quartile.",
        );
      const pair = (
        intro: string,
        [nameA, a]: [string, Five],
        [nameB, b]: [string, Five],
        unit: string,
        closer: string,
        correct: string,
        ...others: string[]
      ) =>
        q(
          `${intro} The five-number summaries, in ${unit}, are ${list(a)} for ${nameA} and ${list(b)} for ${nameB}. Compare how the middle halves cluster around the medians.`,
          [
            [`Interquartile range for ${nameA} (${unit})`, exact(a[3] - a[1])],
            [`Interquartile range for ${nameB} (${unit})`, exact(b[3] - b[1])],
            pick(
              "Middle half that is closer together",
              [nameA, nameB, "Both have the same spread"],
              closer,
            ),
            choice("Conclusion that the interquartile ranges support", correct, ...others),
          ],
          "Subtract the first quartile from the third quartile for each group. The result describes only the middle half.",
        );
      return [
        () =>
          single(
            "A student records 80 waiting times at a bus stop.",
            "waiting times",
            "minutes",
            80,
            [2, 6, 9, 14, 31],
            "The middle half of the waiting times spans this many minutes.",
            "All of the waiting times span this many minutes.",
            "A typical waiting time is this many minutes from the mean.",
            "Half of the waiting times are shorter than this many minutes.",
          ),
        () =>
          pair(
            "A driver compares the times of two routes.",
            ["Route A", [14, 18, 25, 30, 35]],
            ["Route B", [10, 20, 24, 27, 44]],
            "minutes",
            "Route B",
            "The middle half of the times for Route B is less spread out around the median.",
            "Every time for Route B is closer to the median than every time for Route A.",
            "The full set of times for Route B covers a shorter interval.",
            "Route B has fewer recorded times.",
          ),
        () =>
          q(
            "A class records 60 travel times. The first quartile is 15 minutes, the median is 20 minutes and the interquartile range is 12 minutes. A student says, “Every travel time is within 12 minutes of the median.”",
            [
              ["Third quartile (minutes)", 27],
              ["Approximate number of travel times from the first to the third quartile", 30],
              choice(
                "Decision about the claim",
                "Not supported. The interquartile range describes only the middle half.",
                "Not supported. The interquartile range describes only the lowest half.",
                "Not supported. The interquartile range is the distance from the minimum to the maximum.",
                "Supported. The interquartile range includes every travel time.",
              ),
            ],
            "Add the interquartile range to the first quartile. Then decide which part of the data is between the two quartiles.",
          ),
        () =>
          single(
            "A farmer measures the masses of 60 apples.",
            "masses",
            "grams",
            60,
            [131, 148, 155, 171, 190],
            "About half of the masses are in a central interval of this width.",
            "About half of the masses are greater than this number of grams.",
            "About one quarter of the masses are in a central interval of this width.",
            "The heaviest apple has this many more grams than the lightest apple.",
          ),
        () =>
          pair(
            "A coach compares the scores of two teams.",
            ["Team Red", [20, 40, 52, 55, 80]],
            ["Team Blue", [30, 35, 45, 58, 62]],
            "points",
            "Team Red",
            "The middle half of the scores for Team Red is less spread out.",
            "All of the scores for Team Red are closer to the median.",
            "Team Red has the lower median.",
            "Team Red has the smaller difference between the maximum and the minimum.",
          ),
        () =>
          q(
            "A nurse records the heights of 120 children. The third quartile is 152 centimeters, the median is 141 centimeters and the interquartile range is 17 centimeters. A student says, “The middle half of the heights covers an interval of 17 centimeters.”",
            [
              ["First quartile (centimeters)", 135],
              ["Approximate number of heights from the first to the third quartile", 60],
              choice(
                "Decision about the claim",
                "Supported. The interquartile range is the width of the middle half.",
                "Not supported. The interquartile range is the width of the full data set.",
                "Not supported. The interquartile range is the typical distance from the mean.",
                "Not supported. The interquartile range is the width of the upper half.",
              ),
            ],
            "Subtract the interquartile range from the third quartile. Then compare the claim with the definition.",
          ),
        () =>
          single(
            "A teacher records 200 test scores.",
            "scores",
            "points",
            200,
            [38, 67, 78, 86, 99],
            "The central 50% of the scores lies in an interval that is this many points wide.",
            "The scores in the top 50% lie in an interval that is this many points wide.",
            "The median score is this many points.",
            "Every score is at most this many points from the median.",
          ),
        () =>
          pair(
            "A scientist records the number of days that each seed in two groups needs to grow.",
            ["Group A", [22, 30, 34, 41, 50]],
            ["Group B", [55, 62, 70, 73, 77]],
            "days",
            "Both have the same spread",
            "The middle halves cover equal widths, although the medians are different.",
            "The two groups have equal medians.",
            "The two groups have the same maximum and the same minimum.",
            "The group with the greater median has the more spread out middle half.",
          ),
        () =>
          q(
            "A store records 24 daily sales. The first quartile is 12 items, the median is 18 items and the third quartile is 26 items. The greatest value is 40 items. The store corrects the greatest value to 90 items. No other value changes.",
            [
              ["Interquartile range before the correction (items)", 14],
              ["Interquartile range after the correction (items)", 14],
              ["Increase of the range (items)", 50],
              choice(
                "Reason for the result",
                "The interquartile range measures only the middle half, and the correction is outside it.",
                "The interquartile range measures the full data set, and the correction is inside it.",
                "The interquartile range measures the distance from the mean, and the mean stays the same.",
                "The interquartile range measures the upper half, and the correction is outside it.",
              ),
            ],
            "Find which of the five numbers change. Then use the quartiles that you have after the correction.",
          ),
        () =>
          single(
            "A town records the low temperature on 44 days.",
            "temperatures",
            "°C",
            44,
            [-15, -6, -1, 3, 8],
            "The middle half of the temperatures covers an interval of this many degrees.",
            "The temperatures cover an interval of this many degrees from the lowest to the highest.",
            "The middle temperature is this many degrees.",
            "The lowest half of the temperatures covers an interval of this many degrees.",
          ),
        () =>
          pair(
            "An engineer compares the operating times of two batteries.",
            ["Battery A", [6.5, 8.5, 9, 10, 12.5]],
            ["Battery B", [7, 7.2, 9.4, 9.6, 10]],
            "hours",
            "Battery A",
            "The middle half of the times for Battery A has less spread, but its extreme times are farther apart.",
            "All of the times for Battery A have less spread, and its extreme times are closer together.",
            "The middle half of the times for Battery A has more spread, and its extreme times are farther apart.",
            "Battery A has the greater median, and its extreme times are closer together.",
          ),
        () =>
          q(
            "A website records 400 ratings. The five-number summary is 0, 48, 50, 53, 100. Explain how the ratings cluster around the median.",
            [
              ["Interquartile range", 5],
              ["Range", 100],
              choice(
                "Description of the ratings",
                "The middle half is close to the median, but some ratings are far from it.",
                "All of the ratings are close to the median.",
                "The middle half is spread across the full range.",
                "Only a few ratings are close to the median.",
              ),
            ],
            "Compare the width between the quartiles with the full range.",
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.interpret-standard-deviation-in-context",
    make: (form) => {
      const calculated = (
        intro: string,
        unit: string,
        data: number[],
        [mean, deviation, near]: [number, number, number],
        correct: string,
        ...others: string[]
      ) =>
        q(
          `${intro} ${list(data)}. These are all the values, so divide by the number of values. Find the standard deviation and interpret it.`,
          [
            [`Mean (${unit})`, mean],
            [`Standard deviation (${unit})`, deviation],
            ["Number of values that are less than one standard deviation from the mean", near],
            choice("Interpretation of the standard deviation", correct, ...others),
          ],
          "Find the mean of the squared distances from the mean. Then take the square root. The result has the same unit as the data.",
        );
      const supplied = (
        prompt: string,
        unit: string,
        mean: number,
        deviation: number,
        value: string,
        position: string,
        other: string,
        distance: string,
      ) =>
        q(
          prompt,
          [
            [`One standard deviation below the mean (${unit})`, exact(mean - deviation)],
            [`One standard deviation above the mean (${unit})`, exact(mean + deviation)],
            pick(
              `Distance of ${value} from the mean`,
              [
                "Less than one standard deviation",
                "Exactly one standard deviation",
                "More than one standard deviation",
              ],
              position,
            ),
            pick(
              `Typical distance from the mean for ${other}, compared with ${other.replace("second", "first")}`,
              ["Less", "Equal", "Greater"],
              distance,
            ),
          ],
          "Subtract the standard deviation from the mean and add it to the mean. The standard deviation is a typical distance from the mean.",
        );
      const less = "Less than one standard deviation",
        one = "Exactly one standard deviation",
        more = "More than one standard deviation";
      return [
        () =>
          calculated(
            "A hockey team scores these numbers of goals in its six games:",
            "goals",
            [6, 2, 9, 11, 5, 9],
            [7, 3, 4],
            "A typical game score is about this many goals from the mean.",
            "Every game score is within this many goals of the mean.",
            "The team typically scores this many goals in a game.",
            "The best and worst game scores differ by this many goals.",
          ),
        () =>
          supplied(
            "The loaves from a bakery have a mean mass of 500 grams and a standard deviation of 8 grams. One loaf has a mass of 512 grams. The loaves from a second bakery have the same mean and a standard deviation of 5 grams.",
            "grams",
            500,
            8,
            "the 512-gram loaf",
            more,
            "the second bakery",
            "Less",
          ),
        () =>
          calculated(
            "Five buses arrive with these numbers of passengers:",
            "passengers",
            [22, 14, 20, 26, 18],
            [20, 4, 3],
            "The number of passengers typically differs from the mean by about this many.",
            "The number of passengers increases by this many from one bus to the next.",
            "Half of the buses have more than this many passengers.",
            "Each bus has this many more passengers than the mean.",
          ),
        () =>
          supplied(
            "The travel times of a worker have a mean of 34 minutes and a standard deviation of 6 minutes. Today the travel time is 29 minutes. The travel times of a second worker have the same mean and a standard deviation of 9 minutes.",
            "minutes",
            34,
            6,
            "today’s time",
            less,
            "the second worker",
            "Greater",
          ),
        () =>
          calculated(
            "Six students get these test scores in points:",
            "points",
            [51, 44, 57, 50, 47, 51],
            [50, 4, 4],
            "The scores are typically about this many points above or below the mean.",
            "The scores are typically about this many points above the lowest score.",
            "The highest score is this many points more than the lowest score.",
            "No score is more than this many points above or below the mean.",
          ),
        () =>
          supplied(
            "The race times of a runner have a mean of 62 seconds and a standard deviation of 2 seconds. In one race the time is 60 seconds. The race times of a second runner have a mean of 65 seconds and a standard deviation of 2 seconds.",
            "seconds",
            62,
            2,
            "the 60-second time",
            one,
            "the second runner",
            "Equal",
          ),
        () =>
          calculated(
            "Six plants grow these distances in centimeters:",
            "centimeters",
            [30, 39, 26, 32, 23, 30],
            [30, 5, 4],
            "The growth of a plant is typically about this many centimeters from the mean growth.",
            "The mean growth of the plants is this many centimeters.",
            "The growth of every plant is at least this many centimeters from the mean growth.",
            "The plants grow about this many centimeters each day.",
          ),
        () =>
          supplied(
            "The heights of the players on a team have a mean of 171 centimeters and a standard deviation of 7.5 centimeters. One player is 160 centimeters tall. The heights on a second team have the same mean and a standard deviation of 4.5 centimeters.",
            "centimeters",
            171,
            7.5,
            "the 160-centimeter player",
            more,
            "the second team",
            "Less",
          ),
        () =>
          calculated(
            "A café sells these numbers of drinks on six days:",
            "drinks",
            [62, 51, 69, 57, 65, 56],
            [60, 6, 4],
            "Daily sales are typically about this many drinks away from the mean.",
            "Daily sales are always between zero and this many drinks.",
            "Daily sales are typically about this many drinks.",
            "Daily sales on the best day are this many drinks above the mean.",
          ),
        () =>
          supplied(
            "The low temperatures in a city have a mean of −3 °C and a standard deviation of 4 °C. One night the low is −6 °C. The low temperatures in a second city have the same mean and a standard deviation of 6.5 °C.",
            "°C",
            -3,
            4,
            "the −6 °C low",
            less,
            "the second city",
            "Greater",
          ),
        () =>
          calculated(
            "Eight customers wait these numbers of minutes:",
            "minutes",
            [12, 9, 21, 12, 6, 13, 11, 12],
            [12, 4, 6],
            "A waiting time is typically about this many minutes shorter or longer than the mean.",
            "A customer typically waits about this many minutes.",
            "The longest waiting time is this many minutes more than the shortest.",
            "All customers wait within this many minutes of the mean.",
          ),
        () =>
          supplied(
            "The operating times of a phone model have a mean of 9.5 hours and a standard deviation of 1.2 hours. One phone operates for 10.7 hours. The operating times of a second model have a mean of 8 hours and a standard deviation of 1.5 hours.",
            "hours",
            9.5,
            1.2,
            "the 10.7-hour time",
            one,
            "the second model",
            "Greater",
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.compare-distribution-centers-using-given-evidence",
    make: (form) => {
      const plots = (intro: string, unit: string, a: Five, b: Five, irrelevant: string) => {
        const lines = [
          "The line inside the box of A is farther to the right.",
          "The line inside the box of B is farther to the right.",
          "The lines inside the two boxes are at the same position.",
        ];
        const i = a[2] > b[2] ? 0 : a[2] < b[2] ? 1 : 2;
        return q(
          `${intro} Plot A is above plot B. ${scale} Compare the centers and give your evidence.`,
          [
            [`Median of A (${unit})`, a[2]],
            [`Median of B (${unit})`, b[2]],
            pick("Greater center", ["A", "B", "Equal centers"], ["A", "B", "Equal centers"][i]),
            pick("Evidence from the plots", [...lines, irrelevant], lines[i]),
          ],
          "The line inside each box shows the median. Compare these two positions, not the whiskers or the widths.",
          twoBoxes(a, b),
        );
      };
      const values = (
        prompt: string,
        statistic: string,
        unit: string,
        [a, b]: [number, number],
        irrelevant: string,
      ) => {
        const statements = [
          `The ${statistic} of A is greater.`,
          `The ${statistic} of B is greater.`,
          `The two ${statistic}s are equal.`,
        ];
        const i = a > b ? 0 : a < b ? 1 : 2;
        return q(
          `${prompt} Use the ${statistic}s to compare the centers.`,
          [
            [`${statistic === "mean" ? "Mean" : "Median"} of A (${unit})`, a],
            [`${statistic === "mean" ? "Mean" : "Median"} of B (${unit})`, b],
            pick("Greater center", ["A", "B", "Equal centers"], ["A", "B", "Equal centers"][i]),
            pick("Evidence for this conclusion", [...statements, irrelevant], statements[i]),
          ],
          statistic === "mean"
            ? "Add the values in each group. Divide each sum by the number of values in that group."
            : "Put each group in order. Then find its middle value, or the mean of its two middle values.",
        );
      };
      return [
        () =>
          plots(
            "The box plots show the waiting times, in minutes, at Clinic A and Clinic B.",
            "minutes",
            [5, 15, 20, 30, 45],
            [10, 25, 30, 35, 40],
            "The right whisker of A ends farther to the right.",
          ),
        () =>
          values(
            "Group A has the values 14, 22, 9, 17 and 30 points. Group B has the values 19, 12, 25, 20 and 8 points.",
            "median",
            "points",
            [17, 19],
            "The greatest value of A is greater.",
          ),
        () =>
          plots(
            "The box plots show the ages, in years, of the members of Club A and Club B.",
            "years",
            [4, 10, 14, 16, 18],
            [2, 6, 8, 14, 20],
            "The right whisker of B ends farther to the right.",
          ),
        () =>
          values(
            "Plant A makes 6, 9, 12, 15 and 8 parts in five hours. Plant B makes 7, 11, 14, 10 and 13 parts in five hours.",
            "mean",
            "parts",
            [10, 11],
            "The greatest value of A is greater.",
          ),
        () =>
          plots(
            "The box plots show the scores, in points, of Class A and Class B.",
            "points",
            [20, 40, 60, 70, 80],
            [10, 30, 60, 90, 100],
            "The box of B is wider.",
          ),
        () =>
          q(
            "Shop A has a mean price of $58 and a median price of $41. Shop B has a mean price of $49 and a median price of $46. Each shop has a few very high prices. Compare the centers.",
            [
              ["Difference of the medians (dollars)", 5],
              ["Difference of the means (dollars)", 9],
              pick("Greater center by the median", ["Shop A", "Shop B", "Equal"], "Shop B"),
              pick("Greater center by the mean", ["Shop A", "Shop B", "Equal"], "Shop A"),
              pick(
                "Better evidence about a typical price here",
                [
                  "The medians, because a few high prices have little effect on them",
                  "The means, because a few high prices have little effect on them",
                  "The highest prices, because they show the center",
                ],
                "The medians, because a few high prices have little effect on them",
              ),
            ],
            "Compare the two medians. Compare the two means separately. Then decide which statistic the high prices pull upward.",
          ),
        () =>
          plots(
            "The box plots show the numbers of hours that students in School A and School B work each week.",
            "hours",
            [1, 2, 4, 8, 10],
            [3, 4, 5, 6, 7],
            "The box of A is wider.",
          ),
        () =>
          values(
            "Player A scores 3, 7, 8 and 10 points in four games. Player B scores 5, 6, 6 and 11 points in four games.",
            "mean",
            "points",
            [7, 7],
            "The greatest value of B is greater.",
          ),
        () =>
          plots(
            "The box plots show the lengths, in centimeters, of fish from Lake A and Lake B.",
            "centimeters",
            [6, 18, 24, 27, 30],
            [3, 9, 12, 21, 27],
            "The box of B is wider.",
          ),
        () =>
          q(
            "The sprint times of Runner A have a mean of 12.4 seconds and a standard deviation of 0.9 seconds. The sprint times of Runner B have a mean of 12.9 seconds and a standard deviation of 0.3 seconds. A shorter time is faster. Compare the centers.",
            [
              ["Difference of the centers (seconds)", 0.5],
              pick(
                "Runner who is faster on average",
                ["Runner A", "Runner B", "Equal"],
                "Runner A",
              ),
              pick(
                "Evidence for this conclusion",
                [
                  "The mean of A is less.",
                  "The mean of B is less.",
                  "The standard deviation of B is less.",
                  "The standard deviation of A is greater.",
                ],
                "The mean of A is less.",
              ),
            ],
            "Find which supplied statistic describes the center. Then remember that a shorter time is faster.",
          ),
        () =>
          plots(
            "The box plots show the masses, in kilograms, of dogs at Shelter A and Shelter B.",
            "kilograms",
            [12, 16, 24, 36, 40],
            [4, 16, 28, 32, 36],
            "The right whisker of A ends farther to the right.",
          ),
        () =>
          values(
            "The low temperatures in Town A are −8, −2, −5, 1, −11 and 3 °C. The low temperatures in Town B are −6, −5, −2, −9, 2 and −7 °C.",
            "median",
            "°C",
            [-3.5, -5.5],
            "The least value of B is greater.",
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.compare-distribution-spreads-using-given-evidence",
    make: (form) => {
      const plots = (intro: string, unit: string, a: Five, b: Five) => {
        const conclusions = [
          "A has more spread by both measures.",
          "B has more spread by both measures.",
          "A has the greater interquartile range, but B has the greater range.",
          "B has the greater interquartile range, but A has the greater range.",
        ];
        const middleA = a[3] - a[1] > b[3] - b[1],
          fullA = a[4] - a[0] > b[4] - b[0];
        return q(
          `${intro} Plot A is above plot B. ${scale} Compare the spreads and give your evidence.`,
          [
            [`Interquartile range of A (${unit})`, a[3] - a[1]],
            [`Interquartile range of B (${unit})`, b[3] - b[1]],
            [`Range of A (${unit})`, a[4] - a[0]],
            [`Range of B (${unit})`, b[4] - b[0]],
            pick("Conclusion", conclusions, conclusions[middleA ? (fullA ? 0 : 2) : fullA ? 3 : 1]),
          ],
          "The width of the box shows the interquartile range. The distance between the ends of the whiskers shows the range.",
          twoBoxes(a, b),
        );
      };
      const values = (
        prompt: string,
        statistic: "standard deviation" | "interquartile range",
        unit: string,
        [a, b]: [number, number],
        irrelevant: string,
      ) => {
        const statements = [
          `The ${statistic} of A is less.`,
          `The ${statistic} of B is less.`,
          `The two ${statistic}s are equal.`,
        ];
        const i = a < b ? 0 : a > b ? 1 : 2;
        const name = statistic[0].toUpperCase() + statistic.slice(1);
        return q(
          `${prompt} Use the ${statistic}s to compare the spreads.`,
          [
            [`${name} of A (${unit})`, a],
            [`${name} of B (${unit})`, b],
            pick(
              "More consistent group",
              ["A", "B", "Equally consistent"],
              ["A", "B", "Equally consistent"][i],
            ),
            pick("Evidence for this conclusion", [...statements, irrelevant], statements[i]),
          ],
          statistic === "standard deviation"
            ? "Find the mean of the squared distances from each mean. Then take the square root. Less spread means more consistent values."
            : "Subtract the first quartile from the third quartile in each group. Less spread means more consistent values.",
        );
      };
      const all = "For each standard deviation, divide by the number of values.";
      return [
        () =>
          plots(
            "The box plots show the waiting times, in minutes, at Bank A and Bank B.",
            "minutes",
            [5, 15, 20, 35, 45],
            [10, 20, 25, 35, 40],
          ),
        () =>
          values(
            `Machine A fills four bags with 7, 13, 7 and 13 kilograms. Machine B fills four bags with 9, 3, 17 and 11 kilograms. ${all}`,
            "standard deviation",
            "kilograms",
            [3, 5],
            "The mean of A is less.",
          ),
        () =>
          plots(
            "The box plots show the ages, in years, of the trees in Park A and Park B.",
            "years",
            [4, 8, 12, 14, 16],
            [2, 6, 8, 14, 20],
          ),
        () =>
          values(
            "Bus A is late by 12, 15, 11, 18, 20, 14, 16 and 13 minutes on eight days. Bus B is late by 10, 15, 16, 14, 15, 17, 13 and 24 minutes on eight days. Use the median of each half for the quartiles.",
            "interquartile range",
            "minutes",
            [4.5, 3],
            "The range of A is less.",
          ),
        () =>
          plots(
            "The box plots show the scores, in points, of Class A and Class B.",
            "points",
            [20, 30, 50, 80, 90],
            [0, 40, 60, 70, 100],
          ),
        () =>
          q(
            "The scores of Player A have a mean of 40 points and a standard deviation of 6 points. The scores of Player B have a mean of 55 points and a standard deviation of 4 points. Compare the spreads.",
            [
              ["Difference of the supplied measures of spread (points)", 2],
              pick(
                "More consistent player",
                ["Player A", "Player B", "Equally consistent"],
                "Player B",
              ),
              pick(
                "Evidence for this conclusion",
                [
                  "The standard deviation of B is less.",
                  "The mean of B is greater.",
                  "The mean of A is less.",
                  "The standard deviation of A is less.",
                ],
                "The standard deviation of B is less.",
              ),
            ],
            "Find which supplied statistic describes spread. Less spread means more consistent scores.",
          ),
        () =>
          plots(
            "The box plots show the numbers of errors that Printer A and Printer B make each day.",
            "errors",
            [0, 4, 5, 6, 10],
            [2, 3, 5, 7, 8],
          ),
        () =>
          values(
            "The delivery times of Company A have a first quartile of 23 minutes, a median of 32 minutes and a third quartile of 37 minutes. The delivery times of Company B have a first quartile of 41 minutes, a median of 45 minutes and a third quartile of 55 minutes.",
            "interquartile range",
            "minutes",
            [14, 14],
            "The median of A is less.",
          ),
        () =>
          plots(
            "The box plots show the lengths, in centimeters, of leaves from Tree A and Tree B.",
            "centimeters",
            [6, 12, 15, 18, 24],
            [3, 9, 21, 27, 30],
          ),
        () =>
          values(
            `Store A sells 25, 23, 23 and 25 lamps in four weeks. Store B sells 20, 34, 28 and 26 lamps in four weeks. ${all}`,
            "standard deviation",
            "lamps",
            [1, 5],
            "The mean of A is less.",
          ),
        () =>
          plots(
            "The box plots show the masses, in kilograms, of boxes from Warehouse A and Warehouse B.",
            "kilograms",
            [4, 12, 20, 32, 36],
            [8, 16, 20, 28, 36],
          ),
        () =>
          values(
            `Sensor A gives the readings 16, 24, 24 and 16 volts. Sensor B gives the readings 40, 34, 46, 38 and 42 volts. ${all}`,
            "standard deviation",
            "volts",
            [4, 4],
            "The range of A is less.",
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.construct-and-interpret-histograms-and-box-plots-to-visualiz",
    make: (form) => {
      const shapes = [
        "Symmetric",
        "Skewed left (longer left tail)",
        "Skewed right (longer right tail)",
      ];
      const [name, unit, start, width, [i, j], shape, data] = (
        [
          [
            "The waiting times, in minutes, are",
            "minutes",
            0,
            5,
            [0, 2],
            2,
            [6, 1, 13, 4, 2, 22, 8, 3, 4, 11, 2, 7],
          ],
          [
            "The test scores, in points, are",
            "points",
            50,
            10,
            [2, 4],
            1,
            [91, 75, 52, 98, 84, 89, 71, 95, 64, 88, 97, 78, 94, 82, 93],
          ],
          [
            "The distances, in miles, are",
            "miles",
            0,
            10,
            [1, 2],
            0,
            [25, 46, 17, 28, 4, 33, 22, 37, 25, 13],
          ],
          [
            "The ages, in years, are",
            "years",
            20,
            10,
            [0, 1],
            2,
            [35, 21, 47, 28, 24, 68, 29, 38, 23, 26, 53, 32, 27, 41],
          ],
          [
            "The daily sales, in items, are",
            "items",
            0,
            5,
            [3, 4],
            1,
            [22, 15, 24, 9, 20, 18, 3, 23, 16, 21, 13, 22],
          ],
          [
            "The temperatures, in °F, are",
            "°F",
            30,
            6,
            [2, 3],
            0,
            [45, 37, 50, 44, 58, 40, 47, 32, 43, 53, 46],
          ],
          [
            "The prices, in dollars, are",
            "dollars",
            100,
            20,
            [0, 1],
            2,
            [124, 105, 190, 112, 136, 102, 163, 118, 108, 145, 129, 115],
          ],
          [
            "The masses, in grams, are",
            "grams",
            10,
            4,
            [3, 4],
            1,
            [26, 11, 28, 22, 25, 17, 29, 26, 20, 27, 23],
          ],
          [
            "The lengths, in centimeters, are",
            "centimeters",
            0,
            4,
            [1, 2],
            0,
            [11, 3, 17, 6, 14, 1, 19, 9, 5, 15],
          ],
          [
            "The numbers of absences are",
            "absences",
            0,
            2,
            [0, 1],
            2,
            [3, 1, 9, 0, 4, 1, 2, 5, 1, 3],
          ],
          [
            "The heart rates, in beats per minute, are",
            "beats per minute",
            40,
            10,
            [3, 4],
            1,
            [81, 58, 86, 72, 43, 88, 77, 83, 66, 85],
          ],
          [
            "The heights of the plants, in centimeters, are",
            "centimeters",
            60,
            8,
            [0, 2],
            0,
            [90, 62, 98, 79, 65, 99, 70, 81, 95, 61],
          ],
        ] as [string, string, number, number, [number, number], number, number[]][]
      )[form];
      const bar = (k: number): Field => {
        const low = start + k * width,
          high = low + width;
        return [
          `Height of the histogram bar for ${low} ≤ x < ${high}`,
          data.filter((x) => x >= low && x < high).length,
        ];
      };
      const five = summary(data);
      return q(
        `${name} ${list(data)}. On paper, draw a histogram with five intervals of width ${width} that start at ${start}. Include the lower bound of each interval, not the upper bound. Then draw a box plot. ${halves(data)}`,
        [
          bar(i),
          bar(j),
          form % 2
            ? [`Line inside the box (${unit})`, five[2]]
            : [`Left edge of the box (${unit})`, five[1]],
          [`Right edge of the box (${unit})`, five[3]],
          pick("Shape of the distribution", shapes, shapes[shape]),
        ],
        "Count the values in each interval. Put the data in order to find the quartiles. The longer tail gives the direction of the skew.",
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-bounded-shape-features-from-a-box-plot",
    make: (form) => {
      const conclusions = [
        "Possible left skew. The left whisker and the left part of the box are longer.",
        "Possible right skew. The right whisker and the right part of the box are longer.",
        "No visible skew. The matching parts on the two sides have equal lengths.",
        "No clear direction of skew. The whiskers and the parts of the box disagree.",
      ];
      const [name, unit, five, k] = (
        [
          ["test scores, in points", "points", [5, 20, 35, 40, 45], 0],
          ["repair costs, in dollars", "dollars", [12, 15, 18, 27, 60], 1],
          ["plant heights, in centimeters", "centimeters", [2, 8, 10, 12, 18], 2],
          ["ages, in years", "years", [10, 34, 40, 43, 46], 0],
          ["travel distances, in kilometers", "kilometers", [10, 20, 30, 60, 100], 1],
          ["low temperatures, in °C", "°C", [-20, -4, 1, 3, 5], 0],
          ["waiting times, in minutes", "minutes", [3, 15, 18, 27, 30], 3],
          ["masses, in grams", "grams", [150, 162, 170, 178, 190], 2],
          ["numbers of pets", "pets", [1, 2, 3, 6, 10], 1],
          ["daily sales, in items", "items", [40, 46, 64, 70, 94], 3],
          ["quiz totals, in points", "points", [4, 20, 32, 36, 40], 0],
          ["reaction times, in seconds", "seconds", [2.1, 2.4, 2.6, 3.2, 4.9], 1],
        ] as [string, string, Five, number][]
      )[form];
      const [a, b, c, d, e] = five;
      const drawn = form % 2 === 0;
      return q(
        drawn
          ? `The box plot shows ${name}. ${scale} Describe the lengths of its parts. Then state what the plot shows about the shape.`
          : `A box plot shows ${name}. It has minimum ${show(a)}, first quartile ${show(b)}, median ${show(c)}, third quartile ${show(d)} and maximum ${show(e)}. The whiskers go to the extremes. Describe the lengths of its parts. Then state what the plot shows about the shape.`,
        [
          [`Length of the left whisker (${unit})`, exact(b - a)],
          [`Length of the right whisker (${unit})`, exact(e - d)],
          [`Length of the part of the box left of the median (${unit})`, exact(c - b)],
          [`Length of the part of the box right of the median (${unit})`, exact(d - c)],
          pick("Shape that the plot supports", conclusions, conclusions[k]),
        ],
        "Subtract the two ends of each part. Compare the whiskers. Then compare the two parts of the box.",
        drawn ? boxChart(five) : undefined,
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-distribution-center-from-a-box-plot",
    make: (form) => {
      const [name, things, unit, five] = (
        [
          ["waiting times, in minutes", "waiting times", "minutes", [5, 10, 25, 30, 50]],
          ["weekly distances of a driver, in miles", "distances", "miles", [48, 70, 95, 240, 410]],
          ["ages of trees, in years", "ages", "years", [2, 6, 8, 14, 20]],
          ["times of phone calls, in minutes", "times", "minutes", [12, 18, 31, 35, 52]],
          ["test scores, in points", "scores", "points", [10, 30, 50, 70, 100]],
          ["low temperatures, in °C", "temperatures", "°C", [-14, -6, -2, 6, 12]],
          ["times of homework, in hours", "times", "hours", [1, 3, 7, 8, 10]],
          [
            "heights of players, in centimeters",
            "heights",
            "centimeters",
            [140, 152, 160, 168, 195],
          ],
          ["lengths of fish, in centimeters", "lengths", "centimeters", [6, 9, 15, 27, 30]],
          ["masses of parcels, in kilograms", "masses", "kilograms", [1.2, 2, 3.4, 3.8, 6]],
          ["daily sales, in items", "sales totals", "items", [8, 16, 24, 32, 36]],
          ["monthly bills, in dollars", "bills", "dollars", [200, 260, 300, 380, 520]],
        ] as [string, string, string, Five][]
      )[form];
      const [a, b, c, d, e] = five;
      const drawn = form % 2 === 0;
      const more = form % 4 > 1;
      const statement = (v: number) =>
        `About half of the ${things} are ${show(v)} ${unit} or ${more ? "more" : "less"}.`;
      const positions = [
        "Closer to the left edge",
        "Closer to the right edge",
        "Halfway between the edges",
      ];
      const left = exact(c - b),
        right = exact(d - c);
      return q(
        drawn
          ? `The box plot shows the ${name}. ${scale} Describe the center.`
          : `A box plot shows the ${name}. The whiskers go from ${show(a)} to ${show(e)}. The box goes from ${show(b)} to ${show(d)} and has a line at ${show(c)}. Describe the center.`,
        [
          [`Median (${unit})`, c],
          pick(
            "Position of the median in the box",
            positions,
            positions[left < right ? 0 : left > right ? 1 : 2],
          ),
          pick(
            "Statement that the median supports",
            [b, c, d, exact((a + e) / 2)].map(statement),
            statement(c),
          ),
        ],
        "Find the line inside the box. This line divides the ordered data into two halves.",
        drawn ? boxChart(five) : undefined,
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-distribution-shape-from-a-histogram",
    make: (form) => {
      const shapes = [
        "Symmetric",
        "Skewed left (longer left tail)",
        "Skewed right (longer right tail)",
      ];
      const [name, start, width, counts, shape] = (
        [
          ["repair costs in dollars", 0, 50, [9, 6, 3, 2, 1], 2],
          ["exam scores in points", 50, 10, [1, 2, 5, 8, 14], 1],
          ["plant heights in centimeters", 10, 4, [2, 5, 8, 5, 2], 0],
          ["phone call times in minutes", 0, 3, [20, 11, 5, 3, 1], 2],
          ["ages of retired workers in years", 45, 5, [1, 1, 3, 6, 10], 1],
          ["masses of eggs in grams", 40, 6, [3, 9, 16, 9, 3], 0],
          ["house prices in thousands of dollars", 100, 100, [5, 8, 4, 2, 1], 2],
          ["battery times in hours", 2, 2, [1, 0, 4, 12, 9], 1],
          ["bolt lengths in millimeters", 20, 2, [1, 3, 10, 3, 1], 0],
          ["numbers of visitors", 0, 20, [6, 15, 7, 0, 2], 2],
          ["class sizes in students", 5, 6, [1, 2, 4, 9, 5], 1],
          ["race times in seconds", 60, 5, [4, 7, 12, 7, 4], 0],
        ] as [string, number, number, number[], number][]
      )[form];
      const drawn = form % 2 === 0;
      const intervals = `The first interval is ${start} ≤ x < ${start + width}. All five intervals have a width of ${width}.`;
      return q(
        drawn
          ? `The histogram shows ${name}. The bars are numbered 1 to 5 from left to right. ${intervals} Describe the distribution.`
          : `A histogram shows ${name}. ${intervals} From left to right, the frequencies are ${counts.join(", ")}. Describe the distribution.`,
        [
          [
            "Lower bound of the interval with the most values",
            start + width * counts.indexOf(Math.max(...counts)),
          ],
          ["Number of values in the two leftmost intervals", counts[0] + counts[1]],
          ["Number of values in the two rightmost intervals", counts[3] + counts[4]],
          pick("Shape of the distribution", shapes, shapes[shape]),
        ],
        "Find the tallest bar. Then compare how far the short bars extend on each side of it.",
        drawn
          ? {
              kind: "histogram",
              points: counts.map((n, i): [number, number] => [i + 1, n]),
              description: `A histogram with five bars. Bar heights from left to right are ${counts.join(", ")}.`,
            }
          : undefined,
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-distribution-spread-from-a-box-plot",
    make: (form) => {
      const parts = [
        "Minimum to first quartile",
        "First quartile to median",
        "Median to third quartile",
        "Third quartile to maximum",
      ];
      const [name, unit, five] = (
        [
          ["waiting times, in minutes", "minutes", [5, 10, 25, 35, 45]],
          ["weekly distances of a driver, in miles", "miles", [55, 80, 98, 270, 480]],
          ["ages of children, in years", "years", [2, 10, 14, 16, 20]],
          ["low temperatures, in °C", "°C", [-12, -7, 1, 5, 8]],
          ["test scores, in points", "points", [10, 30, 40, 60, 100]],
          ["heights of students, in centimeters", "centimeters", [120, 150, 158, 165, 171]],
          ["times of homework, in hours", "hours", [1, 3, 5, 9, 10]],
          ["masses of parcels, in kilograms", "kilograms", [3.5, 4, 4.2, 5.5, 6.1]],
          ["lengths of fish, in centimeters", "centimeters", [3, 9, 21, 27, 30]],
          ["ages of runners, in years", "years", [18, 21, 34, 40, 49]],
          ["daily sales, in items", "items", [4, 16, 20, 28, 36]],
          ["monthly bills, in dollars", "dollars", [200, 230, 300, 390, 410]],
        ] as [string, string, Five][]
      )[form];
      const gaps = five.slice(1).map((v, i) => exact(v - five[i]));
      const drawn = form % 2 === 0;
      return q(
        drawn
          ? `The box plot shows the ${name}. ${scale} Describe the spread.`
          : `A box plot shows the ${name}. It has minimum ${show(five[0])}, first quartile ${show(five[1])}, median ${show(five[2])}, third quartile ${show(five[3])} and maximum ${show(five[4])}. Describe the spread.`,
        [
          [`Range (${unit})`, exact(five[4] - five[0])],
          [`Interquartile range (${unit})`, exact(five[3] - five[1])],
          pick(
            "Quarter of the data with the greatest spread",
            parts,
            parts[gaps.indexOf(Math.max(...gaps))],
          ),
          pick(
            "Quarter of the data with the least spread",
            parts,
            parts[gaps.indexOf(Math.min(...gaps))],
          ),
        ],
        "Use the ends of the whiskers for the range. Use the edges of the box for the interquartile range. Then compare the four parts of the plot.",
        drawn ? boxChart(five) : undefined,
      );
    },
  },
  {
    id: "math.us-hs.skill.group-raw-values-into-stated-histogram-intervals",
    make: (form) => {
      const [name, letter, start, width, count, upper, data] = (
        [
          ["The masses, in grams, are", "m", 0, 4, 4, false, [5, 7, 8, 12, 3, 9, 4, 10, 15, 8, 11]],
          [
            "The waiting times, in minutes, are",
            "t",
            0,
            5,
            5,
            false,
            [2, 10, 5, 7, 24, 1, 4, 12, 9, 0, 3],
          ],
          [
            "The test scores, in points, are",
            "s",
            60,
            10,
            4,
            true,
            [70, 65, 81, 90, 100, 72, 80, 77, 95, 68, 88, 90],
          ],
          [
            "The low temperatures, in °C, are",
            "T",
            -10,
            5,
            4,
            false,
            [-5, 0, -8, 3, 5, -10, -1, 7, -6, 0, 9, 2],
          ],
          [
            "The heights, in centimeters, are",
            "h",
            150,
            8,
            4,
            true,
            [158, 160, 151, 166, 174, 170, 155, 182, 163, 175, 169],
          ],
          [
            "The volumes, in liters, are",
            "v",
            1,
            0.5,
            5,
            false,
            [1.5, 2.2, 1.1, 3, 2, 1.9, 3.4, 2.5, 1.7, 2.9, 1.5],
          ],
          [
            "The ages, in years, are",
            "a",
            20,
            20,
            4,
            false,
            [40, 35, 62, 21, 80, 59, 44, 38, 60, 97, 20, 53, 41],
          ],
          [
            "The prices, in dollars, are",
            "p",
            0,
            25,
            5,
            true,
            [25, 60, 100, 12, 50, 110, 18, 75, 31, 125, 24, 49],
          ],
          [
            "The distances, in miles, are",
            "d",
            5,
            3,
            5,
            false,
            [8, 6, 19, 11, 5, 10, 7, 18, 9, 13, 8, 17],
          ],
          [
            "The changes in value, in points, are",
            "c",
            -6,
            3,
            4,
            true,
            [-3, 1, 0, -5, 4, 6, -1, 3, -4, 2, 5, -2, 3],
          ],
          [
            "The race times, in seconds, are",
            "t",
            11,
            0.4,
            4,
            true,
            [11.4, 11.9, 12.2, 11.2, 12.6, 11.8, 12.3, 11.5, 11.1, 12.5],
          ],
          [
            "The numbers of visitors are",
            "n",
            100,
            50,
            5,
            false,
            [150, 220, 348, 199, 300, 120, 175, 201, 149, 310, 200, 335, 188],
          ],
        ] as [string, string, number, number, number, boolean, number[]][]
      )[form];
      const signs = form % 3 !== 1;
      const intervals = Array.from({ length: count }, (_, i): Field => {
        const low = exact(start + i * width),
          high = exact(start + (i + 1) * width);
        const label = !signs
          ? `Frequency of the interval from ${show(low)} to ${show(high)}`
          : upper
            ? `Frequency of ${show(low)} < ${letter} ≤ ${show(high)}`
            : `Frequency of ${show(low)} ≤ ${letter} < ${show(high)}`;
        return [
          label,
          data.filter((x) => (upper ? x > low && x <= high : x >= low && x < high)).length,
        ];
      });
      const ownership = signs
        ? ""
        : upper
          ? " Each interval includes its upper bound and does not include its lower bound."
          : " Each interval includes its lower bound and does not include its upper bound.";
      return q(
        `${name} ${list(data)}. Group the values for a histogram with intervals of equal width.${ownership} Find each frequency.`,
        intervals,
        "Put each value in one interval only. Check which end of the interval includes a value on a boundary.",
      );
    },
  },
  {
    id: "math.us-hs.skill.apply-the-triangle-angle-sum-theorem-to-find-unknown-interio",
    make: (form) => {
      const hint =
        "The interior angles of a triangle add to 180°. Write an equation for the sum. Substitute the solution into each angle.";
      return [
        () =>
          q(
            "The angles of a triangle measure (2x + 10)°, (3x − 5)° and (x + 25)°. Find the measure of the largest angle.",
            [
              ["x", 25],
              ["Largest angle (degrees)", 70],
            ],
            hint,
          ),
        () =>
          q(
            "The angles of a triangle measure x°, (2x)° and (3x + 12)°. Find the smallest and the largest angles.",
            [
              ["Smallest angle (degrees)", 28],
              ["Largest angle (degrees)", 96],
            ],
            hint,
          ),
        () =>
          q(
            "In triangle PQR, angle P measures 52°, angle Q measures (4x)° and angle R measures (2x + 8)°. Find angles Q and R.",
            [
              ["x", 20],
              ["Angle Q (degrees)", 80],
              ["Angle R (degrees)", 48],
            ],
            hint,
          ),
        () =>
          q(
            "Triangle DEF has a right angle at F. Angle D measures (5x − 3)° and angle E measures (2x + 9)°. Find angles D and E.",
            [
              ["x", 12],
              ["Angle D (degrees)", 57],
              ["Angle E (degrees)", 33],
            ],
            hint,
          ),
        () =>
          q(
            "The measures of the angles of a triangle have the ratio 2 : 3 : 7. Find the three measures.",
            [
              ["Smallest angle (degrees)", 30],
              ["Middle angle (degrees)", 45],
              ["Largest angle (degrees)", 105],
            ],
            "Write the angles as 2x, 3x and 7x. The interior angles of a triangle add to 180°.",
          ),
        () =>
          q(
            "Two angles of a triangle have equal measures. The third angle measures 40° more than twice one of the equal angles. Find the angles.",
            [
              ["Each equal angle (degrees)", 35],
              ["Third angle (degrees)", 110],
            ],
            "Let x be the measure of each equal angle. Write the third angle in terms of x. The three angles add to 180°.",
          ),
        () =>
          q(
            "In triangle JKL, angle K measures 16° less than angle J. Angle L measures twice angle J. Find the three angles.",
            [
              ["Angle J (degrees)", 49],
              ["Angle K (degrees)", 33],
              ["Angle L (degrees)", 98],
            ],
            "Let x be the measure of angle J. Write the other two angles in terms of x. The three angles add to 180°.",
          ),
        () =>
          q(
            "A roof frame is a triangle. Two of its interior angles measure 38.6° and 97.9°. A second triangular frame has angles of 41.7° and 90°. Find the third angle of each frame.",
            [
              ["Third angle of the first frame (degrees)", 43.5],
              ["Third angle of the second frame (degrees)", 48.3],
            ],
            "The interior angles of each triangle add to 180°. Subtract the two known angles.",
          ),
        () =>
          q(
            "The angles of a triangle measure (7x + 2)°, (5x − 4)° and (110 − 3x)°. Find all three measures.",
            [
              ["x", 8],
              ["Angle (7x + 2)° (degrees)", 58],
              ["Angle (5x − 4)° (degrees)", 36],
              ["Angle (110 − 3x)° (degrees)", 86],
            ],
            hint,
          ),
        () =>
          q(
            "Point D is on side AB of triangle ABC. Segment CD divides the triangle into triangles ACD and BCD. Angle A measures 48°, angle B measures 61° and angle ACD measures 35°. Find the unknown angles.",
            [
              ["Angle ADC (degrees)", 97],
              ["Angle ACB (degrees)", 71],
              ["Angle BCD (degrees)", 36],
            ],
            "Use the angle sum in triangle ACD. Then use the angle sum in triangle ABC.",
          ),
        () =>
          q(
            "Segments AE and BD intersect at C. This makes triangles ABC and EDC with vertical angles at C. Angle A measures 62°, angle B measures 71° and angle D measures 85°. Find the unknown angles.",
            [
              ["Angle ACB (degrees)", 47],
              ["Angle E (degrees)", 48],
            ],
            "Use the angle sum in triangle ABC. Vertical angles are equal. Then use the angle sum in triangle EDC.",
          ),
        () =>
          q(
            "The angles of a triangle measure 3(x + 4)°, 2(x − 1)° and (5x + 20)°. Find the smallest and the largest angles.",
            [
              ["x", 15],
              ["Smallest angle (degrees)", 28],
              ["Largest angle (degrees)", 95],
            ],
            hint,
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.use-trigonometric-ratios-to-find-missing-side-lengths-and-an",
    make: (form) => {
      const sin = (angle: number) => Math.sin(radians(angle)),
        cos = (angle: number) => Math.cos(radians(angle)),
        tan = (angle: number) => Math.tan(radians(angle));
      const tenth = (x: number) => round(x, 1);
      const solve =
        "Round lengths and angles to the nearest tenth. Do not round before the last step.";
      return [
        () =>
          q(
            `Right triangle ABC has C = 90°, A = 32° and hypotenuse AB = 14 cm. Solve the triangle. ${solve}`,
            [
              ["Angle B (degrees)", 58],
              ["BC (cm)", tenth(14 * sin(32))],
              ["AC (cm)", tenth(14 * cos(32))],
            ],
            "Side BC is opposite angle A. Side AC is adjacent to angle A. Use sine and cosine with the hypotenuse.",
          ),
        () =>
          q(
            `Right triangle ABC has C = 90°, A = 41° and leg BC = 9 m. Solve the triangle. ${solve}`,
            [
              ["Angle B (degrees)", 49],
              ["AB (m)", tenth(9 / sin(41))],
              ["AC (m)", tenth(9 / tan(41))],
            ],
            "Side BC is opposite angle A. Write a sine equation for the hypotenuse and a tangent equation for the other leg.",
          ),
        () =>
          q(
            `Right triangle ABC has C = 90°, BC = 5 in. and AC = 8 in. Solve the triangle. ${solve}`,
            [
              ["Angle A (degrees)", tenth(degrees(Math.atan2(5, 8)))],
              ["Angle B (degrees)", tenth(degrees(Math.atan2(8, 5)))],
              ["AB (in.)", tenth(Math.sqrt(89))],
            ],
            "You know both legs. Use an inverse tangent for an angle.",
          ),
        () =>
          q(
            `A 6-meter ladder leans against a vertical wall. The ladder makes a 70° angle with the level ground. Find the missing measures. ${solve}`,
            [
              ["Height of the top of the ladder (m)", tenth(6 * sin(70))],
              ["Distance from the wall to the foot of the ladder (m)", tenth(6 * cos(70))],
              ["Angle between the ladder and the wall (degrees)", 20],
            ],
            "The ladder is the hypotenuse. The height is opposite the 70° angle.",
          ),
        () =>
          q(
            `Right triangle DEF has F = 90°, hypotenuse DE = 17 cm and leg EF = 8 cm. Solve the triangle. ${solve}`,
            [
              ["Angle D (degrees)", tenth(degrees(Math.asin(8 / 17)))],
              ["Angle E (degrees)", tenth(degrees(Math.acos(8 / 17)))],
              ["DF (cm)", 15],
            ],
            "Side EF is opposite angle D. Use an inverse sine with the leg and the hypotenuse.",
          ),
        () =>
          q(
            `Right triangle ABC has C = 90°, A = 28° and leg AC = 22 ft. Solve the triangle. ${solve}`,
            [
              ["Angle B (degrees)", 62],
              ["BC (ft)", tenth(22 * tan(28))],
              ["AB (ft)", tenth(22 / cos(28))],
            ],
            "Side AC is adjacent to angle A. Use tangent for the opposite leg and cosine for the hypotenuse.",
          ),
        () =>
          q(
            `A straight ramp rises 1.2 m over a horizontal distance of 15 m. Find the missing measures. ${solve}`,
            [
              [
                "Angle between the ramp and the ground (degrees)",
                tenth(degrees(Math.atan2(1.2, 15))),
              ],
              [
                "Angle between the ramp and the vertical (degrees)",
                tenth(degrees(Math.atan2(15, 1.2))),
              ],
            ],
            "The rise is opposite the ground angle. The horizontal distance is adjacent to it.",
          ),
        () =>
          q(
            `A student stands 20 m from a tree on level ground. The eyes of the student are 1.6 m above the ground. The angle of elevation from the eyes to the top of the tree is 38°. Find the missing measures. ${solve}`,
            [
              ["Height of the tree (m)", tenth(20 * tan(38) + 1.6)],
              ["Distance from the eyes to the top of the tree (m)", tenth(20 / cos(38))],
            ],
            "Draw a right triangle at the level of the eyes. Add the height of the eyes after you find the vertical leg.",
          ),
        () =>
          q(
            `Right triangle RST has T = 90°, hypotenuse RS = 25 cm and leg RT = 10 cm. Solve the triangle. ${solve}`,
            [
              ["Angle R (degrees)", tenth(degrees(Math.acos(10 / 25)))],
              ["Angle S (degrees)", tenth(degrees(Math.asin(10 / 25)))],
              ["ST (cm)", tenth(Math.sqrt(525))],
            ],
            "Side RT is adjacent to angle R. Use an inverse cosine with the leg and the hypotenuse.",
          ),
        () =>
          q(
            `An observer is at the top of a vertical cliff, 45 m above the sea. The angle of depression to a boat is 24°. Find the missing measures. ${solve}`,
            [
              ["Horizontal distance from the cliff to the boat (m)", tenth(45 / tan(24))],
              ["Straight distance from the observer to the boat (m)", tenth(45 / sin(24))],
            ],
            "The angle of depression equals the angle at the boat. The height of the cliff is opposite that angle.",
          ),
        () =>
          q(
            `Right triangle ABC has C = 90°, B = 63° and leg AC = 12 yd. Solve the triangle. ${solve}`,
            [
              ["Angle A (degrees)", 27],
              ["BC (yd)", tenth(12 / tan(63))],
              ["AB (yd)", tenth(12 / sin(63))],
            ],
            "Side AC is opposite angle B. Write each ratio from angle B.",
          ),
        () =>
          q(
            `A straight kite string is 50 m long. The kite is 36 m above the hand that holds the string. Find the missing measures. ${solve}`,
            [
              [
                "Angle between the string and the horizontal (degrees)",
                tenth(degrees(Math.asin(36 / 50))),
              ],
              ["Horizontal distance from the hand to the kite (m)", tenth(Math.sqrt(1204))],
            ],
            "The string is the hypotenuse. The height is opposite the angle at the hand.",
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.apply-the-law-of-cosines-to-find-missing-sides-and-angles-in",
    make: (form) => {
      const tenth = (x: number) => round(x, 1),
        whole = (x: number) => round(x, 0);
      const rounding =
        "Round lengths to the nearest tenth and angles to the nearest degree. Do not round before the last step.";
      const sideHint =
        "Two sides and the angle between them are known. Substitute them into c² = a² + b² − 2ab cos C.";
      const angleHint =
        "All three sides are known. Put the side opposite the angle alone on one side of the Law of Cosines. Then solve for the cosine.";
      return [
        () =>
          q(
            `In triangle ABC, a = 8 cm, b = 11 cm and C = 50°. Find the missing measures. ${rounding}`,
            [
              ["Side c (cm)", tenth(sideOpposite(50, 8, 11))],
              ["Angle A (degrees)", whole(angleOpposite(8, 11, sideOpposite(50, 8, 11)))],
            ],
            sideHint,
          ),
        () =>
          q(
            `A triangle has sides of 6 cm, 9 cm and 13 cm. Find its largest angle. ${rounding}`,
            [
              ["Length of the side opposite the largest angle (cm)", 13],
              ["Largest angle (degrees)", whole(angleOpposite(13, 6, 9))],
            ],
            angleHint,
          ),
        () =>
          q(
            `In triangle ABC, b = 7 m, c = 10 m and A = 120°. Find the missing measures. ${rounding}`,
            [
              ["Value of a² (m²)", 219],
              ["Side a (m)", tenth(Math.sqrt(219))],
              ["Angle B (degrees)", whole(angleOpposite(7, 10, Math.sqrt(219)))],
            ],
            "Two sides and the angle between them are known. Use a² = b² + c² − 2bc cos A. Check the sign of the cosine.",
          ),
        () =>
          q(
            `A triangle has sides of 10 in., 12 in. and 15 in. Find its smallest and largest angles. ${rounding}`,
            [
              ["Smallest angle (degrees)", whole(angleOpposite(10, 12, 15))],
              ["Largest angle (degrees)", whole(angleOpposite(15, 10, 12))],
            ],
            angleHint,
          ),
        () =>
          q(
            `In triangle ABC, a = 5 cm, b = 7 cm and c = 8 cm. Find the missing measures. ${rounding}`,
            [
              ["Exact value of cos B", 0.5],
              ["Angle B (degrees)", 60],
              ["Angle C (degrees)", whole(angleOpposite(8, 5, 7))],
            ],
            angleHint,
          ),
        () =>
          q(
            `Two ships leave the same harbor on straight paths. The angle between the paths is 75°. One ship travels 12 km and the other ship travels 9 km. Find the missing measures. ${rounding}`,
            [
              ["Distance between the ships (km)", tenth(sideOpposite(75, 12, 9))],
              [
                "Angle at the ship that traveled 12 km (degrees)",
                whole(angleOpposite(9, 12, sideOpposite(75, 12, 9))),
              ],
            ],
            "Draw a triangle with the harbor at one vertex. The 75° angle is between the two known sides.",
          ),
        () =>
          q(
            `In triangle PQR, PQ = 4 ft, PR = 6 ft and angle P = 60°. Find the missing measures. ${rounding}`,
            [
              ["Value of QR² (ft²)", 28],
              ["QR (ft)", tenth(Math.sqrt(28))],
              ["Angle Q (degrees)", whole(angleOpposite(6, 4, Math.sqrt(28)))],
            ],
            "Side QR is opposite angle P. The two known sides form angle P. Substitute them into the Law of Cosines.",
          ),
        () =>
          q(
            `A triangular garden has sides of 3 m, 5 m and 7 m. Find its largest and smallest angles. ${rounding}`,
            [
              ["Exact cosine of the largest angle", -0.5],
              ["Largest angle (degrees)", 120],
              ["Smallest angle (degrees)", whole(angleOpposite(3, 5, 7))],
            ],
            angleHint,
          ),
        () =>
          q(
            `A designer draws segment AB with a length of 5.5 in. and segment BC with a length of 7.2 in. Angle ABC is 42°. Find the missing measures. ${rounding}`,
            [
              ["Length of AC (in.)", tenth(sideOpposite(42, 5.5, 7.2))],
              ["Angle BAC (degrees)", whole(angleOpposite(7.2, 5.5, sideOpposite(42, 5.5, 7.2)))],
            ],
            "Side AC is opposite the 42° angle. The two known sides form that angle.",
          ),
        () =>
          q(
            `Radar stations A and B are 3.1 miles apart. A plane is 8.2 miles from Station A and 7.5 miles from Station B. Find the missing measures. ${rounding}`,
            [
              [
                "Angle at Station A between the plane and Station B (degrees)",
                whole(angleOpposite(7.5, 8.2, 3.1)),
              ],
              [
                "Angle at the plane between the two stations (degrees)",
                whole(angleOpposite(3.1, 8.2, 7.5)),
              ],
            ],
            "Draw a triangle with vertices at A, B and the plane. The side opposite the angle at A is the distance from B to the plane.",
          ),
        () =>
          q(
            `In triangle DEF, d = 9 cm, e = 14 cm and f = 20 cm. Find all three angles. ${rounding}`,
            [
              ["Angle D (degrees)", whole(angleOpposite(9, 14, 20))],
              ["Angle E (degrees)", whole(angleOpposite(14, 9, 20))],
              ["Angle F (degrees)", whole(angleOpposite(20, 9, 14))],
            ],
            angleHint,
          ),
        () =>
          q(
            `A parallelogram has sides of 6 cm and 10 cm. One of its angles is 110° and the next angle is 70°. Find its diagonals. ${rounding}`,
            [
              ["Longer diagonal (cm)", tenth(sideOpposite(110, 6, 10))],
              ["Shorter diagonal (cm)", tenth(sideOpposite(70, 6, 10))],
            ],
            "Each diagonal divides the parallelogram into two triangles. Use the angle that is opposite the diagonal.",
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.convert-between-degree-and-radian-measures-and-find-arc-leng",
    make: (form) => {
      const hint =
        "A half turn is 180° or π radians. Multiply the radius by the angle in radians to get the arc length.";
      const fraction = "Enter an exact number. You can use a fraction.";
      const turn = "Angle in radians, coefficient of π",
        arc = "Arc length (cm), coefficient of π";
      return [
        () =>
          q(
            `A circle has a radius of 9 cm. A central angle measures 120°. Give the angle in radians and find the length of its arc, both in terms of π. ${fraction}`,
            [
              [turn, 2 / 3],
              [arc, 6],
            ],
            hint,
          ),
        () =>
          q(
            `A circle has a radius of 10 cm. A central angle measures 5π/6 radians. Give the angle in degrees and find the length of its arc in terms of π. ${fraction}`,
            [
              ["Angle in degrees", 150],
              [arc, 25 / 3],
            ],
            hint,
          ),
        () =>
          q(
            `A circle has center O and a radius of 12 cm. The smaller angle AOB is 75°. Describe the minor arc AB and the major arc AB in terms of π. ${fraction}`,
            [
              ["Minor arc measure in radians, coefficient of π", 5 / 12],
              ["Major arc measure in radians, coefficient of π", 19 / 12],
              ["Length of the minor arc (cm), coefficient of π", 5],
              ["Length of the major arc (cm), coefficient of π", 19],
            ],
            "The minor arc and the major arc make a full circle of 360°. Change each measure to radians and multiply by the radius.",
          ),
        () =>
          q(
            `An arc of a circle is 6π cm long. The radius is 8 cm. Find the central angle in radians and in degrees. ${fraction}`,
            [
              [turn, 3 / 4],
              ["Angle in degrees", 135],
            ],
            "Arc length equals radius times the angle in radians. Divide by the radius. Then change radians to degrees.",
          ),
        () =>
          q(
            `A central angle of 40° has an arc of length 4π cm. Change the angle to radians and find the radius of the circle. ${fraction}`,
            [
              [turn, 2 / 9],
              ["Radius (cm)", 18],
            ],
            "Change 40° to radians first. Then divide the arc length by the angle in radians.",
          ),
        () =>
          q(
            `A circle has a diameter of 14 cm. A central angle measures 270°. Give the angle in radians and find the length of its arc, both in terms of π. ${fraction}`,
            [
              [turn, 3 / 2],
              [arc, 21 / 2],
            ],
            "Find the radius from the diameter. A half turn is 180° or π radians. Multiply the radius by the angle in radians.",
          ),
        () =>
          q(
            `A circle has a radius of 4 cm. A central angle measures 7π/4 radians. Give the angle in degrees and find the length of its arc in terms of π. ${fraction}`,
            [
              ["Angle in degrees", 315],
              [arc, 7],
            ],
            hint,
          ),
        () =>
          q(
            "A circle has a radius of 5 cm. A central angle measures 2.4 radians. Find the exact length of its arc. Give the angle in degrees to the nearest tenth.",
            [
              ["Arc length (cm)", 12],
              ["Angle in degrees, to the nearest tenth", round(degrees(2.4), 1)],
            ],
            "The angle is in radians, so multiply it by the radius. To get degrees, multiply by 180 and divide by π.",
          ),
        () =>
          q(
            `The minute hand of a clock is 15 cm long. It turns from 12:00 to 12:35. Find the angle of the turn and the length of the path of its tip. ${fraction}`,
            [
              ["Angle in degrees", 210],
              [turn, 7 / 6],
              ["Length of the path (cm), coefficient of π", 35 / 2],
            ],
            "The minute hand turns 360° in 60 minutes. Find the angle, change it to radians and multiply by the length of the hand.",
          ),
        () =>
          q(
            `A circle has center P and a radius of 18 cm. The smaller angle QPR is 100°. Find the measure of the major arc QR and the lengths of both arcs. ${fraction}`,
            [
              ["Major arc measure in degrees", 260],
              ["Major arc measure in radians, coefficient of π", 13 / 9],
              ["Length of the minor arc (cm), coefficient of π", 10],
              ["Length of the major arc (cm), coefficient of π", 26],
            ],
            "The two arcs make a full circle of 360°. Change each measure to radians and multiply by the radius.",
          ),
        () =>
          q(
            `A pendulum is 90 cm long. It swings through an angle of 20° from one side to the other. Give the angle in radians and find the length of the path of its tip, both in terms of π. ${fraction}`,
            [
              [turn, 1 / 9],
              ["Length of the path (cm), coefficient of π", 10],
            ],
            hint,
          ),
        () =>
          q(
            "A circle has a radius of 7 cm. A central angle measures 160°. Give the exact angle in radians in terms of π. You can use a fraction. Then find the length of its arc to the nearest tenth of a centimeter.",
            [
              [turn, 8 / 9],
              ["Arc length (cm), to the nearest tenth", round((56 * Math.PI) / 9, 1)],
            ],
            hint,
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.describe-events-as-subsets",
    make: (form) => {
      const events = (
        experiment: string,
        [first, n, correct, ...others]: [string, number, string, ...string[]],
        [second, correct2, ...others2]: [string, string, ...string[]],
      ) =>
        q(
          `${experiment} Event A is “${first}”. Event B is “${second}”. List all the outcomes in each event.`,
          [
            ["Number of outcomes in event A", n],
            choice("Event A", correct, ...others),
            choice("Event B", correct2, ...others2),
          ],
          "Write the full sample space. Test each outcome against the condition. Keep every outcome that passes.",
        );
      const repair = (
        experiment: string,
        event: string,
        written: string,
        n: number,
        extra: number,
        missing: number,
      ) =>
        q(
          `${experiment} The event is “${event}”. A student writes the event as ${written}. The list has one wrong outcome, and one outcome is missing. Correct the list.`,
          [
            ["Outcome that does not belong", extra],
            ["Missing outcome", missing],
            ["Number of outcomes in the correct event", n],
          ],
          "Test each number in the sample space against the condition. Compare your list with the list of the student.",
        );
      return [
        () =>
          events(
            "A spinner has equal parts with the numbers 1 to 10. Spin it one time.",
            ["a multiple of 4", 2, "{4, 8}", "{2, 4}", "{4, 10}", "{4, 6, 8}"],
            ["a number greater than 7", "{8, 9, 10}", "{7, 8, 9}", "{7, 8, 9, 10}", "{8, 9}"],
          ),
        () =>
          repair(
            "A fair 12-sided solid has the numbers 1 to 12. Roll it one time.",
            "a prime number",
            "{1, 2, 3, 5, 7}",
            5,
            1,
            11,
          ),
        () =>
          events(
            "Toss a coin two times. H is heads and T is tails. HT means heads first and tails second.",
            ["at least one head", 3, "{HH, HT, TH}", "{HT, TH}", "{HH, HT, TT}", "{HH}"],
            ["the two results are different", "{HT, TH}", "{HT}", "{HH, TT}", "{HT, TH, TT}"],
          ),
        () =>
          events(
            "A box contains cards with the numbers 1 to 15. Take one card.",
            [
              "an odd number greater than 9",
              3,
              "{11, 13, 15}",
              "{9, 11, 13}",
              "{9, 11, 13, 15}",
              "{10, 12, 14}",
            ],
            [
              "a factor of 12",
              "{1, 2, 3, 4, 6, 12}",
              "{2, 3, 4, 6}",
              "{1, 2, 3, 4, 8, 12}",
              "{2, 3, 4, 6, 12}",
            ],
          ),
        () =>
          events(
            "A spinner has eight equal parts with the letters A, B, C, D, E, F, G and H. Spin it one time.",
            [
              "not a vowel",
              6,
              "{B, C, D, F, G, H}",
              "{B, C, D, E, F, G}",
              "{A, E}",
              "{B, C, D, F, H}",
            ],
            [
              "a letter in the word BADGE",
              "{A, B, D, E, G}",
              "{A, B, C, D, E}",
              "{A, B, D, E}",
              "{B, D, G}",
            ],
          ),
        () =>
          repair(
            "A box contains cards with the numbers 1 to 20. Take one card.",
            "a factor of 18",
            "{2, 3, 6, 9, 12, 18}",
            6,
            12,
            1,
          ),
        () =>
          events(
            "A team selects one shirt and one pair of pants. The shirt is blue, white or red. The pants are black or gray. Each outcome gives the shirt first.",
            [
              "the shirt is red or the pants are gray",
              4,
              "{blue-gray, white-gray, red-gray, red-black}",
              "{red-gray}",
              "{blue-gray, white-gray, red-black}",
              "{blue-black, blue-gray, red-gray, red-black}",
            ],
            [
              "the shirt is not white and the pants are black",
              "{blue-black, red-black}",
              "{white-black}",
              "{blue-black, white-black, red-black}",
              "{blue-gray, red-gray}",
            ],
          ),
        () =>
          events(
            "Roll a red number cube and a blue number cube. Each cube has the numbers 1 to 6. The outcome (2, 5) means 2 on the red cube and 5 on the blue cube.",
            [
              "the sum is 5",
              4,
              "{(1, 4), (2, 3), (3, 2), (4, 1)}",
              "{(1, 4), (2, 3)}",
              "{(1, 5), (2, 4), (4, 2), (5, 1)}",
              "{(1, 4), (2, 3), (3, 2), (5, 0)}",
            ],
            [
              "the red number is 6 and the blue number is less than 4",
              "{(6, 1), (6, 2), (6, 3)}",
              "{(1, 6), (2, 6), (3, 6)}",
              "{(6, 1), (6, 2), (6, 3), (6, 4)}",
              "{(6, 4), (6, 5), (6, 6)}",
            ],
          ),
        () =>
          repair(
            "A spinner has equal parts with the numbers 1 to 12. Spin it one time.",
            "a number less than 5 or a multiple of 5",
            "{1, 2, 3, 5, 10, 12}",
            6,
            12,
            4,
          ),
        () =>
          events(
            "Roll a number cube with the numbers 1 to 6 one time.",
            ["a number greater than 6", 0, "{ } (no outcomes)", "{6}", "{0}", "{1, 2, 3, 4, 5, 6}"],
            [
              "an even number or a number less than 4",
              "{1, 2, 3, 4, 6}",
              "{2}",
              "{1, 2, 3, 4, 5, 6}",
              "{2, 4, 6}",
            ],
          ),
        () =>
          events(
            "Toss a coin three times. H is heads and T is tails. Each outcome gives the results in order.",
            [
              "at least two tails",
              4,
              "{HTT, THT, TTH, TTT}",
              "{HTT, THT, TTH}",
              "{HHT, HTH, THH, HHH}",
              "{HTT, TTH, TTT}",
            ],
            [
              "the first and the last results are the same",
              "{HHH, HTH, THT, TTT}",
              "{HHH, TTT}",
              "{HTH, THT}",
              "{HHH, HHT, TTH, TTT}",
            ],
          ),
        () =>
          repair(
            "A box contains cards with the whole numbers from 10 to 20. Take one card.",
            "not a multiple of 3",
            "{10, 11, 13, 14, 15, 17, 19, 20}",
            8,
            15,
            16,
          ),
      ][form]();
    },
  },
];
