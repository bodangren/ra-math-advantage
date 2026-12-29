import { q, choice, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Counts = [name: string, count: number][];

const show = (n: number) => String(n).replace("-", "−");
const list = (xs: number[]) => xs.map(show).join(", ");
const table = (rows: Counts) => rows.map(([name, count]) => `${name} ${count}`).join(", ");
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** A choice field from one shared list of options. */
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));

/** Bars with the heights in order from left to right. */
const bars = (heights: number[]): Chart => ({
  kind: "histogram",
  points: heights.map((height, j) => [j + 1, height]),
  description: `Bar heights from left to right are ${heights.join(", ")}.`,
});
/** One dot for each data value. The counts start at the value first. */
const dots = (first: number, counts: number[]): Chart => ({
  kind: "scatter",
  points: counts.flatMap((count, j) =>
    Array.from({ length: count }, (_, k): [number, number] => [first + j, k + 1]),
  ),
  description: `Number of dots above each value: ${counts
    .map((count, j) => `${count} above ${first + j}`)
    .join(", ")}.`,
});

const dataTypes = {
  D: ["Discrete", "The values are counts. No value is possible between 2 and 3."],
  C: ["Continuous", "The values are measurements. Any value in an interval is possible."],
  N: ["Not numerical", "The values are names of groups."],
} as const;
const typeNames = Object.values(dataTypes).map(([name]) => name);
const typeReasons = Object.values(dataTypes).map(([, reason]) => reason);

const leftIncluded = "Each interval includes its left end but not its right end.";
const looks = ["It looks larger", "It looks smaller", "It looks the same"];
const neutral = "No phrase. The question is neutral.";
const directions = ["Toward Yes", "Toward No", "Toward neither answer"];
const effects = [
  "It is probably too high",
  "It is probably too low",
  "There is no clear reason for an error in one direction",
];

const middle = (xs: number[]) => {
  const half = xs.length / 2;
  return Number.isInteger(half) ? (xs[half - 1] + xs[half]) / 2 : xs[Math.floor(half)];
};

export const set11: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.analyze-data-displays-to-draw-conclusions-and-answer-questio",
    make: (form) => {
      const percent = "Enter each percent without the % sign.";
      const conclusion = (correct: string, ...others: string[]) =>
        choice("Conclusion that the display supports", correct, ...others);
      const rows: [prompt: string, fields: Field[], chart: Chart][] = [
        [
          `The histogram shows wait times in minutes. The bars are, in order: 0–10, 10–20, 20–30, 30–40 and 40–50. ${leftIncluded} ${percent}`,
          [
            ["Number of people in the data set", 20],
            ["Percent of the people who wait 20 minutes or more", 35],
            conclusion(
              "More than half of the people wait less than 20 minutes",
              "More than half of the people wait from 10 to less than 20 minutes",
              "One person waits exactly 50 minutes",
            ),
          ],
          bars([5, 8, 4, 2, 1]),
        ],
        [
          `The dot plot shows the ratings of a product, from 1 to 5 stars. Each dot is one customer. ${percent}`,
          [
            ["Most common rating (stars)", 4],
            ["Percent of the customers who gave 4 or 5 stars", 65],
            conclusion(
              "Fewer than one-fourth of the customers gave less than 3 stars",
              "Half of the customers gave 5 stars",
              "More customers gave 3 stars than 5 stars",
            ),
          ],
          dots(1, [1, 2, 4, 7, 6]),
        ],
        [
          `The bar graph shows votes for a class trip. The bars are, in order: zoo, museum, lake, theater and farm. Each student voted once. ${percent}`,
          [
            ["How many more votes the lake got than the theater", 6],
            ["Percent of the votes for the lake", 32],
            conclusion(
              "The zoo and the lake together got more than half of the votes",
              "The lake got more than half of the votes",
              "The farm got twice as many votes as the zoo",
            ),
          ],
          bars([6, 4, 8, 2, 5]),
        ],
        [
          `The histogram shows test scores. The bars are, in order: 50–60, 60–70, 70–80, 80–90 and 90–100. ${leftIncluded} ${percent}`,
          [
            ["Number of scores that are 80 or more", 10],
            ["Percent of the scores that are less than 70", 25],
            choice(
              "Question that the histogram cannot answer",
              "What is the highest score?",
              "How many scores are less than 60?",
              "Which interval has the most scores?",
            ),
          ],
          bars([2, 3, 5, 6, 4]),
        ],
        [
          `The dot plot shows the number of books that each student read last month. Each dot is one student. ${percent}`,
          [
            ["Percent of the students who read fewer than 2 books", 28],
            ["Total number of books that all the students read", 62],
            conclusion(
              "Fewer than half of the students read 3 or more books",
              "Each student read at least one book",
              "The most common number of books is 5",
            ),
          ],
          dots(0, [3, 4, 6, 5, 4, 3]),
        ],
        [
          `The bar graph shows the drinks that a stand sold. The bars are, in order: water, juice, tea, milk and soda. ${percent}`,
          [
            ["How many more waters than milks the stand sold", 8],
            ["Percent of the drinks that were juice", 20],
            conclusion(
              "The stand sold twice as many waters as juices",
              "Water and soda together were less than half of the drinks",
              "The stand sold fewer teas than milks",
            ),
          ],
          bars([10, 5, 4, 2, 4]),
        ],
        [
          `The histogram shows the ages of runners in years. The bars are, in order: 10–20, 20–30, 30–40, 40–50 and 50–60. ${leftIncluded} ${percent}`,
          [
            ["Number of runners who are less than 30 years old", 13],
            ["Percent of the runners who are 40 years old or more", 24],
            conclusion(
              "More runners are less than 30 years old than are 30 or more",
              "The oldest runner is 59 years old",
              "The interval 30–40 has the most runners",
            ),
          ],
          bars([4, 9, 6, 4, 2]),
        ],
        [
          `The dot plot shows the number of goals that a team scored in each game. Each dot is one game. ${percent}`,
          [
            ["Total number of goals in all the games", 31],
            ["Percent of the games with 4 or more goals", 12.5],
            conclusion(
              "The team scored at least one goal in 14 games",
              "The team scored 3 or more goals in more than half of the games",
              "The team scored exactly 1 goal in more than half of the games",
            ),
          ],
          dots(0, [2, 5, 4, 3, 1, 1]),
        ],
        [
          `The line graph shows the number of visitors to a park in each month, from month 1 to month 6. The vertical axis shows hundreds of visitors. ${percent}`,
          [
            ["Greatest increase from one month to the next (hundreds of visitors)", 15],
            ["Percent increase from month 1 to month 6", 125],
            conclusion(
              "The number of visitors decreased two times",
              "The number of visitors increased each month",
              "Month 6 had the most visitors",
            ),
          ],
          {
            kind: "curve",
            points: [
              [1, 20],
              [2, 30],
              [3, 40],
              [4, 35],
              [5, 50],
              [6, 45],
            ],
            description:
              "Line segments join these points in order: (1, 20), (2, 30), (3, 40), (4, 35), (5, 50), (6, 45).",
          },
        ],
        [
          `The histogram shows the distances in miles that workers travel to work. The bars are, in order: 0–5, 5–10, 10–15, 15–20 and 20–25. ${leftIncluded} ${percent}`,
          [
            ["Number of workers who travel 15 miles or more", 6],
            ["Percent of the workers who travel from 10 to less than 20 miles", 44],
            pick(
              "Interval that contains the median distance",
              ["0–5", "5–10", "10–15", "15–20", "20–25"],
              "10–15",
            ),
          ],
          bars([3, 9, 7, 4, 2]),
        ],
        [
          `The dot plot shows quiz scores. Each dot is one student. ${percent}`,
          [
            ["Difference between the highest score and the lowest score", 5],
            ["Percent of the students who scored 8 or more", 60],
            conclusion(
              "Exactly one-fourth of the students scored 7",
              "The most common score is 9",
              "Half of the students scored less than 8",
            ),
          ],
          dots(5, [1, 2, 5, 8, 3, 1]),
        ],
        [
          `The bar graph shows how a random sample of students travels to school. The bars are, in order: bus, car, walk, bicycle and train. ${percent}`,
          [
            ["Percent of the sample that walks or rides a bicycle", 37.5],
            ["Predicted number of students who walk in a school of 600 students", 120],
            conclusion(
              "No method is used by more than half of the sample",
              "The bus has twice as many students as the train",
              "More students use the train than a bicycle",
            ),
          ],
          bars([10, 9, 8, 7, 6]),
        ],
      ];
      const [prompt, fields, chart] = rows[form];
      return q(
        prompt,
        fields,
        form === 8
          ? "Read the value for each month first. Compare each month with the month before it. For the percent increase, divide the change by the value in month 1. Test each conclusion against the values."
          : "Read the frequency of each bar or stack of dots first. Add the frequencies to find the total. Test each conclusion against these numbers.",
        chart,
      );
    },
  },
  {
    id: "math.us-hs.skill.classify-count-data-as-discrete",
    make: (form) => {
      type Variable = [name: string, values: string, type: keyof typeof dataTypes];
      const rows: [place: string, ...Variable[]][] = [
        [
          "An arcade",
          ["Prizes won each day", "37, 29, 53, 32", "D"],
          ["Mass of the prize box in kilograms", "4.2, 3.8, 5.1, 4.0", "C"],
          ["Color of the top prize", "red, blue, red, green", "N"],
        ],
        [
          "A running club",
          ["Time to finish in seconds", "412, 389, 405, 431", "C"],
          ["Cups of water taken from the table", "2, 1, 3, 2", "D"],
          ["Shirt color", "white, black, white, blue", "N"],
        ],
        [
          "A garden club",
          ["Plant height to the nearest centimeter", "31, 28, 35, 30", "C"],
          ["Number of leaves on each plant", "14, 11, 17, 12", "D"],
          ["Number of flowers on each plant", "3, 0, 5, 2", "D"],
        ],
        [
          "A library",
          ["Books borrowed by each student", "4, 1, 2, 6", "D"],
          ["Type of the first book", "novel, science, novel, art", "N"],
          ["Length of each visit to the nearest minute", "25, 40, 12, 33", "C"],
        ],
        [
          "A weather station",
          ["Temperature at noon in °C", "18, 21, 19, 24", "C"],
          ["Rain each month in millimeters", "62, 48, 75, 51", "C"],
          ["Storms each month", "2, 0, 3, 1", "D"],
        ],
        [
          "An animal clinic",
          ["Kind of pet", "cat, dog, dog, bird", "N"],
          ["Visits by each pet this year", "1, 3, 2, 5", "D"],
          ["Mass of each pet in kilograms", "4, 23, 17, 1", "C"],
        ],
        [
          "A bus company",
          ["Passengers on each trip", "41, 36, 52, 29", "D"],
          ["Distance of each trip in kilometers", "12, 9, 15, 11", "C"],
          ["Fuel used on each trip in liters", "5.1, 3.9, 6.4, 4.7", "C"],
        ],
        [
          "A soccer team",
          ["Goals in each game", "2, 0, 3, 1", "D"],
          ["Tickets sold for each game", "310, 275, 402, 298", "D"],
          ["Name of the other team", "Lions, Hawks, Bears, Wolves", "N"],
        ],
        [
          "A bakery",
          ["Mass of each loaf to the nearest gram", "502, 498, 505, 500", "C"],
          ["Flavor of each cake", "lemon, plain, cocoa, lemon", "N"],
          ["Loaves sold each hour", "18, 25, 31, 22", "D"],
        ],
        [
          "A phone store",
          ["Text messages sent by each customer today", "45, 12, 80, 33", "D"],
          ["Time until each battery is empty in hours", "9, 14, 11, 8", "C"],
          ["Apps on each phone", "62, 40, 75, 58", "D"],
        ],
        [
          "A fishing lake",
          ["Kind of fish", "trout, perch, trout, bass", "N"],
          ["Length of each fish to the nearest centimeter", "32, 21, 29, 38", "C"],
          ["Fish caught by each visitor", "0, 4, 2, 1", "D"],
        ],
        [
          "A bolt factory",
          ["Width of each bolt in millimeters", "8.1, 7.9, 8.0, 8.2", "C"],
          ["Damaged bolts in each box", "0, 2, 1, 0", "D"],
          ["Temperature of the machine in °C", "71, 69, 74, 70", "C"],
        ],
      ];
      const [place, ...variables] = rows[form];
      return q(
        `${place} keeps these data. ${variables
          .map(([name, values]) => `${name}: ${values}.`)
          .join(" ")} Classify each data set as discrete, continuous or not numerical.`,
        [
          ...variables.map(([name, , type]) => pick(name, typeNames, dataTypes[type][0])),
          pick(
            `Reason for the answer to "${variables[0][0]}"`,
            typeReasons,
            dataTypes[variables[0][2]][1],
          ),
        ],
        "Ask how a person gets each value. Decide if the person counts, measures or names something. A measurement can be rounded to a whole number.",
      );
    },
  },
  {
    id: "math.us-hs.skill.construct-a-bar-graph-from-categorical-frequencies",
    make: (form) => {
      const kind = form % 3;
      const j = Math.floor(form / 3);
      if (kind === 0) {
        const rows: [string, string, Counts, number, number, [number, number]][] = [
          [
            "Votes for a field trip",
            "votes",
            [
              ["Zoo", 8],
              ["Museum", 5],
              ["Observatory", 13],
              ["State park", 9],
            ],
            8,
            2,
            [2, 1],
          ],
          [
            "Sandwiches sold",
            "sandwiches",
            [
              ["Ham", 35],
              ["Cheese", 20],
              ["Tuna", 45],
              ["Egg", 10],
            ],
            10,
            5,
            [0, 2],
          ],
          [
            "Trees in a park",
            "trees",
            [
              ["Oak", 64],
              ["Maple", 90],
              ["Pine", 38],
              ["Birch", 52],
            ],
            12,
            10,
            [1, 2],
          ],
          [
            "Students in each music class",
            "students",
            [
              ["Drums", 26],
              ["Guitar", 34],
              ["Piano", 28],
              ["Violin", 14],
              ["Flute", 18],
            ],
            20,
            2,
            [4, 1],
          ],
        ];
        const [title, unit, counts, squares, scale, ask] = rows[j];
        return q(
          `${title}: ${table(counts)}. Make a bar graph on a grid that is ${squares} squares high. Start the vertical axis at 0. Use the smallest scale of 1, 2, 5 or 10 ${unit} for each square that keeps every bar on the grid. A bar can end inside a square.`,
          [
            [`Scale (${unit} for each square)`, scale],
            ...ask.map((k): Field => [
              `Height of the ${counts[k][0]} bar (squares)`,
              counts[k][1] / scale,
            ]),
            j % 2 === 0
              ? choice(
                  "Space between the bars",
                  "Equal gaps between the bars",
                  "No gaps, because the bars must touch",
                  "Wider gaps next to the taller bars",
                )
              : choice(
                  "Width of the bars",
                  "The same width for all bars",
                  "A greater width for a greater frequency",
                  "A greater width for a longer name",
                ),
          ],
          "Compare the greatest frequency with the height of the grid. Then divide each frequency by the scale.",
        );
      }
      if (kind === 1) {
        const rows: [string, string[], string, number][] = [
          [
            "Students named a favorite season",
            ["Fall", "Spring", "Summer", "Winter"],
            "SSFWPSFSPSFWSPFS",
            1,
          ],
          ["Visitors chose a snack", ["Apple", "Chips", "Nuts", "Yogurt"], "CANCYCANCCAYCNCAAC", 1],
          [
            "Each player chose a jersey color",
            ["Blue", "Green", "Red", "White"],
            "RBBWRBGBRBWBBGRWBRGBRWBB",
            2,
          ],
          ["Each family named its pet", ["Bird", "Cat", "Dog", "Fish"], "DCFDDCBCDFDCDDCFCDBD", 2],
        ];
        const [title, names, letters, scale] = rows[j];
        // In the season data, P is spring, because spring and summer start with the same letter.
        const code = (name: string) => (name === "Spring" ? "P" : name[0]);
        const responses = [...letters].map((c) => names.find((name) => code(name) === c) ?? "");
        return q(
          `${title}. The answers are: ${responses.join(", ")}. Make a bar graph. One grid square stands for ${scale === 1 ? "1 answer" : `${scale} answers`}. A bar can end inside a square.`,
          [
            ...names.map((name): Field => [
              `Height of the ${name} bar (squares)`,
              responses.filter((r) => r === name).length / scale,
            ]),
            choice(
              "Label for the vertical axis",
              "Number of answers",
              ["Name of the season", "Name of the snack", "Jersey color", "Kind of pet"][j],
              "Order of the answers",
            ),
          ],
          "Make a tally for each category. Check that the tallies add up to the number of answers.",
        );
      }
      const rows: [string, string, Counts, number, number, number][] = [
        [
          "Club members",
          "members",
          [
            ["Chess", 12],
            ["Drama", 20],
            ["Art", 16],
            ["Robotics", 28],
          ],
          4,
          2,
          5,
        ],
        [
          "Cars in a parking lot",
          "cars",
          [
            ["Black", 30],
            ["White", 45],
            ["Silver", 25],
            ["Red", 10],
          ],
          5,
          0,
          5,
        ],
        [
          "Fruit sold",
          "pieces of fruit",
          [
            ["Apple", 24],
            ["Banana", 36],
            ["Orange", 18],
            ["Pear", 12],
          ],
          6,
          3,
          3,
        ],
        [
          "Languages that students study",
          "students",
          [
            ["Spanish", 80],
            ["French", 50],
            ["German", 25],
            ["Latin", 15],
          ],
          10,
          1,
          4,
        ],
      ];
      const [title, unit, counts, scale, wrong, drawn] = rows[j];
      return q(
        `${title}: ${table(counts)}. A student makes a bar graph. One grid square stands for ${scale} ${unit}. The student draws these bar heights in squares: ${counts
          .map(([name, count], k) => `${name} ${k === wrong ? drawn : count / scale}`)
          .join(", ")}. One bar is wrong.`,
        [
          pick(
            "The wrong bar",
            counts.map(([name]) => name),
            counts[wrong][0],
          ),
          ["Correct height of this bar (squares)", counts[wrong][1] / scale],
          [`Number of ${unit} that the wrong height shows`, drawn * scale],
        ],
        "Multiply each height by the scale. Compare the result with the table.",
      );
    },
  },
  {
    id: "math.us-hs.skill.construct-a-histogram-from-grouped-frequencies",
    make: (form) => {
      const kind = form % 3;
      const j = Math.floor(form / 3);
      const groups = (start: number, width: number, counts: number[]) =>
        counts
          .map((count, k) => `${start + k * width}–${start + (k + 1) * width}: ${count}`)
          .join(", ");
      if (kind === 0) {
        const rows: [string, string, number, number, number[], number, [number, number]][] = [
          [
            "Ages of concert visitors in years",
            "visitors",
            0,
            10,
            [300, 1200, 2100, 1650, 900, 450],
            300,
            [1, 3],
          ],
          ["Lengths of phone calls in minutes", "calls", 0, 5, [18, 27, 12, 6, 3], 6, [1, 4]],
          ["Masses of packages in kilograms", "packages", 2, 4, [10, 25, 40, 55, 30], 10, [0, 3]],
          ["Test scores", "students", 50, 10, [4, 6, 14, 18, 8], 4, [3, 1]],
        ];
        const [title, unit, start, width, counts, scale, ask] = rows[j];
        const top = counts.indexOf(Math.max(...counts));
        const name = (k: number) => `${start + k * width}–${start + (k + 1) * width}`;
        return q(
          `${title}: ${groups(start, width, counts)}. Make a histogram. One grid square of height stands for ${scale} ${unit}. A bar can end inside a square.`,
          [
            ...ask.map((k): Field => [`Height of the ${name(k)} bar (squares)`, counts[k] / scale]),
            [
              "Number on the horizontal axis at the right edge of the tallest bar",
              start + (top + 1) * width,
            ],
            choice(
              "Space between the 1st bar and the 2nd bar",
              "No gap",
              "A gap as wide as one bar",
              "A gap that shows the difference of the frequencies",
            ),
          ],
          "Divide each frequency by the number that one square stands for. Each bar covers its full interval on the axis.",
        );
      }
      if (kind === 1) {
        const rows: [string, number, number, number[]][] = [
          ["Travel times in minutes", 0, 5, [3, 8, 12, 9, 6, 2]],
          ["Heights of plants in centimeters", 20, 2, [1, 4, 7, 13, 10, 5]],
          ["Speeds of cars in miles per hour", 30, 5, [2, 11, 19, 16, 0, 7]],
          ["Ages of members in years", 10, 10, [14, 9, 5, 8, 21, 6]],
        ];
        const [title, start, width, counts] = rows[j];
        return q(
          `${title}: ${groups(start, width, counts)}. Make a histogram with only 3 bars of equal width. The first bar starts at ${start}. Combine the intervals in pairs.`,
          [
            ["Width of each new bar on the horizontal axis", 2 * width],
            ...[0, 1, 2].map((k): Field => [
              `Frequency that the height of bar ${k + 1} shows`,
              counts[2 * k] + counts[2 * k + 1],
            ]),
          ],
          "Write the new intervals first. Then add the frequencies that belong to each new interval.",
        );
      }
      if (j % 2 === 0) {
        const [title, unit, start, width, counts, scale] = (
          [
            ["Prices of shoes in dollars", "pairs", 20, 20, [6, 15, 9, 0, 3], 3],
            ["Times to solve a puzzle in minutes", "people", 0, 4, [8, 20, 0, 14, 6], 4],
          ] as [string, string, number, number, number[], number][]
        )[j / 2];
        const gap = counts.indexOf(0);
        const last = counts.length - 1;
        const name = (k: number) => `${start + k * width}–${start + (k + 1) * width}`;
        return q(
          `${title}: ${groups(start, width, counts)}. Make a histogram. One grid square of height stands for ${scale} ${unit}. A bar can end inside a square.`,
          [
            [`Height of the ${name(1)} bar (squares)`, counts[1] / scale],
            [`Height of the ${name(last)} bar (squares)`, counts[last] / scale],
            [
              `Number on the horizontal axis at the left edge of the ${j === 0 ? "last" : "4th"} interval`,
              start + (j === 0 ? last : 3) * width,
            ],
            choice(
              `What to draw for ${name(gap)}`,
              "An empty space as wide as one interval",
              "Nothing, and move the next bar to the left",
              "A bar with a height of 1 square",
            ),
          ],
          "Mark all the intervals on the axis before you draw a bar. Include the interval with a frequency of 0.",
        );
      }
      const [title, unit, start, width, counts, scale, wrong, drawn] = (
        [
          ["Distances of throws in meters", "throws", 10, 5, [5, 15, 25, 20, 10], 5, 3, 5],
          ["Hours of sleep", "students", 4, 2, [16, 40, 56, 24], 8, 0, 3],
        ] as [string, string, number, number, number[], number, number, number][]
      )[(j - 1) / 2];
      const names = counts.map((_, k) => `${start + k * width}–${start + (k + 1) * width}`);
      return q(
        `${title}: ${groups(start, width, counts)}. A student makes a histogram. One grid square of height stands for ${scale} ${unit}. From left to right, the student draws bars with these heights in squares: ${counts
          .map((count, k) => (k === wrong ? drawn : count / scale))
          .join(", ")}. One bar is wrong.`,
        [
          pick("Interval of the wrong bar", names, names[wrong]),
          ["Correct height of this bar (squares)", counts[wrong] / scale],
          [`Number of ${unit} that the wrong height shows`, drawn * scale],
          ["Width of each bar on the horizontal axis", width],
        ],
        "Multiply each height by the number that one square stands for. Compare the result with the table.",
      );
    },
  },
  {
    id: "math.us-hs.skill.count-values-below-a-threshold",
    make: (form) => {
      // Each row has the data, the threshold, the sentence before the data and the two labels.
      const rows: [number[], number, string, string, string][] = [
        [
          [61, 27, 44, 30, 19, 52, 35, 28, 70, 30, 41, 16, 33, 58, 24, 39, 47, 22, 30, 65],
          30,
          "The ages of 20 runners in years are",
          "Runners who are less than 30 years old",
          "Runners who are 30 years old or more",
        ],
        [
          [72, 85, 64, 70, 91, 58, 69, 77, 70, 88, 62, 95, 70, 81, 66],
          70,
          "The scores on a test are",
          "Scores below 70",
          "Scores of 70 or more",
        ],
        [
          [-3, 2, 0, -7, 5, -1, 0, 4, -2, -6, 1, 3, 0, -4],
          0,
          "The temperatures at sunrise in °C are",
          "Mornings with a temperature below 0 °C",
          "Mornings with a temperature of 0 °C or more",
        ],
        [
          [12.4, 11.9, 12.0, 13.1, 11.7, 12.0, 12.6, 11.8, 12.2, 12.9, 13.4, 12.1],
          12,
          "The times for a race in seconds are",
          "Times below 12 seconds",
          "Times of 12 seconds or more",
        ],
        [
          [5, 8, 3, 6, 9, 4, 5, 2, 7, 5, 1, 4, 6, 3, 5, 0, 4, 2],
          5,
          "The numbers of absences of 18 students are",
          "Students with fewer than 5 absences",
          "Students with at least 5 absences",
        ],
        [
          [148, 152, 160, 155, 171, 149, 163, 158, 160, 154, 167, 151, 159, 160, 145, 157, 150],
          160,
          "The heights of 17 students in centimeters are",
          "Students who are shorter than 160 cm",
          "Students who are 160 cm tall or taller",
        ],
        [
          [-12, -5, -8, -10, -3, -15, -10, -6, -9, -11, -2],
          -10,
          "The lowest temperatures in 11 towns in °C are",
          "Towns with a temperature below −10 °C",
          "Towns with a temperature of −10 °C or more",
        ],
        [
          [25, 40, 32, 18, 25, 50, 37, 22, 45, 60, 25, 29, 24, 55, 33, 48],
          25,
          "The prices of 16 shirts in dollars are",
          "Shirts that cost less than $25",
          "Shirts that cost $25 or more",
        ],
        [
          [0.8, 0.45, 0.5, 0.62, 0.09, 0.5, 0.38, 0.7, 0.51, 0.4, 0.27, 0.49],
          0.5,
          "The masses of 12 stones in kilograms are",
          "Stones with a mass below 0.5 kg",
          "Stones with a mass of 0.5 kg or more",
        ],
        [
          [
            104, 98, 121, 115, 100, 87, 133, 109, 96, 118, 100, 142, 93, 107, 126, 111, 99, 102, 89,
            130, 78,
          ],
          100,
          "The numbers of points that a team scored in 21 games are",
          "Games with fewer than 100 points",
          "Games with at least 100 points",
        ],
        [
          [31, 14, 20, 8, 15, 27, 19, 11, 15, 6, 13, 9, 15, 12, 22, 10, 7, 14, 5, 15, 13, 16],
          15,
          "The wait times of 22 customers in minutes are",
          "Customers who waited less than 15 minutes",
          "Customers who waited 15 minutes or more",
        ],
        [
          [
            44, 52, 39, 45, 61, 45, 38, 57, 49, 66, 45, 41, 53, 72, 45, 59, 47, 36, 50, 43, 55, 45,
            68, 42,
          ],
          45,
          "The speeds of 24 cars in miles per hour are",
          "Cars that are slower than 45 miles per hour",
          "Cars that go 45 miles per hour or faster",
        ],
      ];
      const [data, limit, intro, below, rest] = rows[form];
      const count = data.filter((x) => x < limit).length;
      return q(
        `${intro} ${list(data)}. Count the values on each side of the limit.`,
        [
          [below, count],
          [rest, data.length - count],
        ],
        "Mark each value that is less than the limit. A value equal to the limit is not below it. Check that the two counts add up to the number of values.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-the-category-with-the-greatest-frequency",
    make: (form) => {
      type Row = [prompt: string, counts: Counts, label: string, unit: string];
      const tally = (names: string[]): Counts =>
        [...new Set(names)].map((name) => [name, names.filter((n) => n === name).length]);
      const raw = (intro: string, words: string, label: string, unit: string): Row => [
        `${intro}: ${words.split(" ").join(", ")}. Find the most common category.`,
        tally(words.split(" ")),
        label,
        unit,
      ];
      const rows: Row[] = [
        [
          "A dot plot shows the favorite pets of a class. Each dot is one student. The numbers of dots are: rabbit 4, dog 9, cat 11, horse 2, bird 6, fish 7. Find the most popular pet.",
          [
            ["Rabbit", 4],
            ["Dog", 9],
            ["Cat", 11],
            ["Horse", 2],
            ["Bird", 6],
            ["Fish", 7],
          ],
          "Most popular pet",
          "students",
        ],
        raw(
          "Students named a favorite sport",
          "Soccer Tennis Soccer Golf Rugby Tennis Rugby Soccer Tennis Golf Tennis Rugby Tennis Soccer Tennis",
          "Most common sport",
          "students",
        ),
        [
          "A survey asks 50 people for a favorite meal. The results are: breakfast 14, lunch 9, snack 11. All the other people chose dinner. Find the most popular meal.",
          [
            ["Breakfast", 14],
            ["Lunch", 9],
            ["Snack", 11],
            ["Dinner", 16],
          ],
          "Most popular meal",
          "people",
        ],
        [
          "A shop sold these shoes: size 7, 12 pairs; size 8, 19 pairs; size 9, 15 pairs; size 10, 8 pairs; size 11, 3 pairs. Find the most common size.",
          [
            ["Size 7", 12],
            ["Size 8", 19],
            ["Size 9", 15],
            ["Size 10", 8],
            ["Size 11", 3],
          ],
          "Most common size",
          "pairs",
        ],
        [
          "Two classes voted for a mascot. Class A: lion 9, eagle 8, bear 3, shark 4. Class B: lion 2, eagle 6, bear 10, shark 5. Combine the votes. Find the mascot with the most votes.",
          [
            ["Lion", 11],
            ["Eagle", 14],
            ["Bear", 13],
            ["Shark", 9],
          ],
          "Mascot with the most votes",
          "votes",
        ],
        [
          "A picture graph shows trees on a street. One full symbol stands for 4 trees. One half symbol stands for 2 trees. Oak has 3 full symbols. Elm has 4 full symbols and 1 half symbol. Ash has 5 full symbols. Pine has 2 full symbols and 1 half symbol. Find the most common tree.",
          [
            ["Oak", 12],
            ["Elm", 18],
            ["Ash", 20],
            ["Pine", 10],
          ],
          "Most common tree",
          "trees",
        ],
        raw(
          "A person recorded the colors of cars",
          "Red Gray Blue Gray White Red Gray White Blue Gray Red White Gray Red Gray White Gray Red",
          "Most common color",
          "cars",
        ),
        [
          "The bar graph shows the instruments that students play. The bars are, in order: bar 1 piano, bar 2 violin, bar 3 drums, bar 4 flute, bar 5 guitar. Find the most common instrument.",
          [
            ["Piano", 7],
            ["Violin", 3],
            ["Drums", 9],
            ["Flute", 5],
            ["Guitar", 8],
          ],
          "Most common instrument",
          "students",
        ],
        [
          "A school asks 200 students how they travel to school. The results are: bus 34%, car 27%, bicycle 9%, walk 30%. Find the most common method.",
          [
            ["Bus", 68],
            ["Car", 54],
            ["Bicycle", 18],
            ["Walk", 60],
          ],
          "Most common method",
          "students",
        ],
        [
          "Customers gave these ratings: 1 star, 6 customers; 2 stars, 13 customers; 3 stars, 10 customers; 4 stars, 5 customers; 5 stars, 9 customers. Find the most common rating.",
          [
            ["1 star", 6],
            ["2 stars", 13],
            ["3 stars", 10],
            ["4 stars", 5],
            ["5 stars", 9],
          ],
          "Most common rating",
          "customers",
        ],
        raw(
          "A machine printed these letters",
          "B D A C B A D B C A B D A C B A D A B A C",
          "Most common letter",
          "letters",
        ),
        [
          "A club has 45 members. Each member has one role. There are 7 judges. There are twice as many singers as judges. There are 3 fewer dancers than singers. All the other members are actors. Find the most common role.",
          [
            ["Judge", 7],
            ["Singer", 14],
            ["Dancer", 11],
            ["Actor", 13],
          ],
          "Most common role",
          "members",
        ],
      ];
      const [prompt, counts, label, unit] = rows[form];
      const ordered = [...counts].sort((a, b) => b[1] - a[1]);
      return q(
        prompt,
        [
          pick(
            label,
            counts.map(([name]) => name),
            ordered[0][0],
          ),
          [`Number of ${unit} in this category`, ordered[0][1]],
          [
            `How many more ${unit} than in the category with the second-greatest frequency`,
            ordered[0][1] - ordered[1][1],
          ],
        ],
        "Find the frequency of each category first. Then compare the frequencies, not the names of the categories.",
        form === 7 ? bars(counts.map(([, count]) => count)) : undefined,
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-the-greatest-value-in-a-data-set",
    make: (form) => {
      const fraction = (text: string) => {
        const [top, bottom] = text.split("/").map(Number);
        return top / bottom;
      };
      const rows: [intro: string, values: string[], greatest: string, position: string][] = [
        [
          "Lisa jogged these distances in miles on days 1 to 10",
          ["3", "5", "4", "7", "2", "6", "9", "8", "5", "4"],
          "Greatest distance in one day (miles)",
          "Day of the greatest distance",
        ],
        [
          "The temperatures in °C at noon on days 1 to 8 are",
          ["−6", "−11", "−4", "−9", "−15", "−5", "−8", "−12"],
          "Greatest temperature (°C)",
          "Day of the greatest temperature",
        ],
        [
          "The masses in kilograms of packages 1 to 8 are",
          ["0.58", "0.6", "0.09", "0.47", "0.595", "0.7", "0.65", "0.68"],
          "Greatest mass (kg)",
          "Number of the heaviest package",
        ],
        [
          "The numbers of steps on days 1 to 7 are",
          ["9850", "10240", "9990", "10420", "10402", "8999", "10204"],
          "Greatest number of steps",
          "Day with the most steps",
        ],
        [
          "The lengths in inches of bolts 1 to 6 are",
          ["5/8", "1/2", "3/4", "11/16", "7/8", "13/16"],
          "Greatest length (inches)",
          "Number of the longest bolt",
        ],
        [
          "The changes in the price of a stock in dollars on days 1 to 9 are",
          ["−2.5", "1.25", "−3.75", "0.5", "1.3", "−0.25", "1.09", "0.75", "−4"],
          "Greatest change (dollars)",
          "Day of the greatest change",
        ],
        [
          "The heights in centimeters of plants 1 to 12 are",
          ["41", "38", "45", "29", "50", "47", "36", "49", "54", "44", "52", "45"],
          "Greatest height (cm)",
          "Number of the tallest plant",
        ],
        [
          "The depths of points 1 to 7 are given as elevations in meters",
          ["−30.2", "−28.6", "−30.9", "−28.06", "−29.4", "−31.5", "−28.5"],
          "Greatest elevation (m)",
          "Number of the point with the greatest elevation",
        ],
        [
          "The jumps in meters of athletes 1 to 8 are",
          ["5.42", "5.9", "5.87", "5.09", "5.91", "5.8", "5.19", "5.79"],
          "Greatest jump (m)",
          "Number of the athlete with the greatest jump",
        ],
        [
          "The probabilities of rain on days 1 to 6 are",
          ["1/3", "2/5", "1/4", "3/10", "5/12", "3/8"],
          "Greatest probability (as a fraction)",
          "Day with the greatest probability",
        ],
      ];
      if (form === 5 || form === 10) {
        const [intro, words, counts, label] = (
          form === 5
            ? [
                "Each line of a table gives a number of goals and the number of games with that result",
                "goals",
                [
                  [0, 4],
                  [1, 9],
                  [2, 6],
                  [3, 5],
                  [6, 1],
                ],
                "Greatest number of goals in one game",
              ]
            : [
                "A dot plot shows the ages of children in a camp. Here are the ages and the numbers of dots",
                "years",
                [
                  [7, 3],
                  [8, 8],
                  [9, 12],
                  [11, 6],
                  [13, 2],
                ],
                "Greatest age (years)",
              ]
        ) as [string, string, [number, number][], string];
        return q(
          `${intro}: ${counts
            .map(
              ([value, n]) =>
                `${value} ${value === 1 ? "goal" : words}, ${n} ${form === 5 ? (n === 1 ? "game" : "games") : "dots"}`,
            )
            .join("; ")}. Find the greatest value in the data set.`,
          [
            [label, Math.max(...counts.map(([value]) => value))],
            [
              form === 5 ? "Number of games in the data set" : "Number of children in the data set",
              sum(counts.map(([, n]) => n)),
            ],
          ],
          "Decide which number is a data value and which number is a frequency. Compare the data values only.",
        );
      }
      const [intro, values, greatest, position] = rows[form === 11 ? 5 : form];
      const numbers = values.map((v) =>
        v.includes("/") ? fraction(v) : Number(v.replace("−", "-")),
      );
      const best = Math.max(...numbers);
      return q(
        `${intro}${intro.endsWith("are") ? "" : ":"} ${values.join(", ")}. Find the greatest value and its place in the list.`,
        [
          [greatest, best],
          [position, numbers.indexOf(best) + 1],
        ],
        "Compare the values two at a time. Keep the greater one. On a number line, the greater value is farther to the right.",
      );
    },
  },
  {
    id: "math.us-hs.skill.scale-a-dot-plot-number-line",
    make: (form) => {
      const kind = form % 3;
      const j = Math.floor(form / 3);
      // Decimal data are in tenths, so each key comes from integers.
      if (kind === 0) {
        const rows: [string, number[], number, number][] = [
          ["Quiz scores", [48, 45, 26, 28, 27, 38, 23, 22, 41, 35, 37, 43], 8, 5],
          ["Daily low temperatures in °C", [-7, 3, -2, 0, 4, -5, 1, -7, 2, -1, 3], 8, 2],
          ["Numbers of visitors", [134, 118, 152, 127, 141, 163, 120, 156, 139], 8, 10],
          ["Golf scores compared with par", [-4, 2, 0, -1, 3, -3, 1, 0, -4, 2], 10, 1],
        ];
        const [title, data, ticks, step] = rows[j];
        const first = Math.floor(Math.min(...data) / step) * step;
        const last = Math.ceil(Math.max(...data) / step) * step;
        return q(
          `${title}: ${list(data)}. Scale a number line for a dot plot. The line has room for at most ${ticks} tick marks, and this includes both ends. Each tick mark is a multiple of the interval. Use the smallest interval of 1, 2, 5 or 10 that fits. Make the line as short as possible, but show all the data.`,
          [
            ["Interval between tick marks", step],
            ["First tick mark", first],
            ["Last tick mark", last],
            ["Number of tick marks", (last - first) / step + 1],
          ],
          "Find the least value and the greatest value. Test the smallest interval first and count the tick marks.",
        );
      }
      if (kind === 1) {
        const rows: [string, number[], number, number, number][] = [
          ["Heights of plants in centimeters", [33, 58, 41, 47, 36, 62, 55, 44, 39, 51], 4, 1, 47],
          ["Reaction times in seconds", [23, 41, 17, 36, 28, 32, 19, 44, 26], 5, 10, 28],
          ["Changes in weight in pounds", [-13, 4, -8, 7, -2, 0, -10, 5, -6], 3, 1, -8],
          ["Lengths of insects in centimeters", [11, 24, 18, 9, 15, 27, 21, 13, 19], 2, 10, 15],
        ];
        const [title, data, step, unit, value] = rows[j];
        const first = Math.floor(Math.min(...data) / step) * step;
        const last = Math.ceil(Math.max(...data) / step) * step;
        return q(
          `${title}: ${list(data.map((x) => x / unit))}. Scale a number line for a dot plot. Put a tick mark at each multiple of ${step / unit}. Make the line as short as possible, but show all the data.`,
          [
            ["First tick mark", first / unit],
            ["Last tick mark", last / unit],
            ["Number of tick marks, with both ends", (last - first) / step + 1],
            [
              `Nearest tick mark to the left of ${show(value / unit)}`,
              (Math.floor(value / step) * step) / unit,
            ],
          ],
          "Find the least value and the greatest value. List the multiples of the interval that enclose them.",
        );
      }
      const rows: [string, number[], string, string[], number, number, number][] = [
        [
          "Points in each game",
          [64, 82, 71, 95, 68, 77, 103, 88, 73],
          "60 to 105, by 5",
          ["0 to 105, by 5", "65 to 100, by 5", "50 to 150, by 50"],
          10,
          82,
          5,
        ],
        [
          "Minutes of practice",
          [12, 45, 30, 27, 58, 33, 19, 40, 24],
          "10 to 60, by 10",
          ["0 to 50, by 10", "10 to 60, by 1", "0 to 100, by 50"],
          6,
          45,
          4,
        ],
        [
          "Temperatures in °C",
          [-9, 6, -3, 11, 0, -6, 8, 2, -1],
          "−10 to 12, by 2",
          ["−8 to 12, by 2", "−10 to 10, by 2", "−50 to 50, by 50"],
          12,
          6,
          8,
        ],
        [
          "Prices in dollars",
          [230, 410, 365, 280, 490, 325, 345, 260],
          "200 to 500, by 50",
          ["0 to 500, by 5", "250 to 500, by 50", "200 to 450, by 50"],
          7,
          410,
          5,
        ],
      ];
      const [title, data, best, others, ticks, value, before] = rows[j];
      return q(
        `${title}: ${list(data)}. Choose a number line for a dot plot. The line must show all the data. It must have from 6 to 12 tick marks, and this includes both ends.`,
        [
          choice("Number line that agrees with the rules", best, ...others),
          ["Number of tick marks on this line", ticks],
          [`Number of tick marks on this line to the left of ${show(value)}`, before],
        ],
        "Test the least value and the greatest value on each line. Then divide the length of the line by the interval and count both ends.",
      );
    },
  },
  {
    id: "math.us-hs.skill.design-an-unbiased-sampling-method",
    make: (form) => {
      const best = (correct: string, ...others: string[]) =>
        choice("Best sampling plan", correct, ...others);
      const every = "Every kth person or item: value of k";
      const rows: [prompt: string, fields: Field[]][] = [
        [
          "Raya wants to find the most popular stores in a mall. She can survey 60 people on a day when about 1,500 people visit. She plans to ask every kth person who enters. She uses all the entrances and a random start.",
          [
            [every, 25],
            choice(
              "Better reason to use all the entrances",
              "Each entrance can be near different stores",
              "More people are then in the population",
              "People then answer more quickly",
            ),
            choice(
              "Plan that gives a biased sample",
              "Ask 60 randomly selected people in the largest shoe store",
              "Ask 60 people at random times and random entrances",
              "Give each visitor a number and select 60 numbers at random",
            ),
          ],
        ],
        [
          "A principal wants to know if the 900 students of a school like the lunch menu. The sample will have 45 students.",
          [
            best(
              "Number the names on the full school list and draw 45 random numbers",
              "Draw 45 random names from the students who buy lunch",
              "Ask the first 45 students in the lunch line",
              "Put a survey online and use the first 45 replies",
            ),
            choice(
              "Problem with the first 45 students in the lunch line",
              "Students who do not buy lunch have no chance",
              "The population is too small",
              "45 students cannot give a percent",
            ),
            ["Percent of the students in the sample (without the % sign)", 5],
          ],
        ],
        [
          "A factory makes 2,400 lamps each day on 3 machines. An inspector tests 80 lamps to estimate the percent that are damaged. The inspector tests every kth lamp from the full production line and starts at a random lamp.",
          [
            [every, 30],
            choice(
              "Problem with a test of the first 80 lamps",
              "Damage later in the day has no chance to appear",
              "The lamps are not all from one factory",
              "The sample has more lamps than the population",
            ),
            choice(
              "Another plan without bias",
              "Select 80 random serial numbers from all the lamps of the day",
              "Select 80 random lamps from machine 1",
              "Select 80 lamps that the workers bring",
            ),
          ],
        ],
        [
          "A town has 6,000 adults: 3,600 live in the north, 1,500 in the center and 900 in the south. A sample of 200 adults must have the same proportions. The adults in each part are selected at random.",
          [
            ["Adults to select in the north", 120],
            ["Adults to select in the south", 30],
            choice(
              "How to select the adults in each part",
              "Draw random names from the full list of adults in that part",
              "Ask adults who come to a town meeting in that part",
              "Ask adults on the street with the most shops in that part",
            ),
          ],
        ],
        [
          "A librarian wants to know how many hours the teenagers of a town read each week. The town has 800 teenagers, and all of them are on a school list.",
          [
            best(
              "Select 50 random names from the school list",
              "Select 50 random teenagers from the library card list",
              "Select 50 random members of the school book club",
              "Ask 50 teenagers who leave the library",
            ),
            choice(
              "Probable result of a sample from the book club",
              "The mean number of hours is too high",
              "The mean number of hours is too low",
              "The mean number of hours is not affected",
            ),
            choice(
              "What makes the best plan fair",
              "Each teenager in the town has the same chance",
              "Each selected teenager likes to read",
              "The librarian knows each selected teenager",
            ),
          ],
        ],
        [
          "A coach wants the opinion of all 360 athletes in a league about new game times. The league has 24 teams with 15 athletes each. The coach lists all the athletes and selects every kth name after a random start. The sample must have 40 athletes.",
          [
            [every, 9],
            choice(
              "Problem with a survey of 40 team captains and older players",
              "Younger players who are not captains have no chance",
              "The coach cannot count the answers",
              "40 people are more than the population",
            ),
            choice(
              "Another plan without bias",
              "Put all 360 names in a box, mix them and draw 40",
              "Put the 24 captains' names in a box, mix them and draw 20",
              "Send all 360 athletes a message and use the first 40 replies",
            ),
          ],
        ],
        [
          "A store wants to know how satisfied all of its customers are. It has a list of the 5,000 customers of the year.",
          [
            best(
              "Select 100 random customers from the list and contact each one again if there is no reply",
              "Select 100 random customers from those who wrote a review",
              "Select 100 random customers from those who came back a second time",
              "Ask customers to call the store and use the first 100 calls",
            ),
            choice(
              "Problem with a sample of customers who came back a second time",
              "Customers who did not like the store are probably missing",
              "The customers who came back are not customers",
              "The sample is larger than the population",
            ),
            ["Percent of the listed customers in the sample (without the % sign)", 2],
          ],
        ],
        [
          "A scientist wants the mean height of 1,200 trees in a forest. The trees have number tags from 1 to 1,200. The scientist measures every kth tree after a random start and needs 75 trees.",
          [
            [every, 16],
            choice(
              "Problem with a measurement of the 75 trees next to the road",
              "Trees near the road can have different light and soil",
              "Trees near the road have no height",
              "75 is not a multiple of 10",
            ),
            choice(
              "Last tag in the sample if the random start is tag 5",
              "1,189",
              "1,200",
              "1,205",
            ),
          ],
        ],
        [
          "A radio station wants to know which music the adults of a city prefer.",
          [
            best(
              "Call random phone numbers from the whole city at different times of the day",
              "Ask listeners to call the station",
              "Call random phone numbers from the list of the station's fans",
              "Ask random people at a rock concert",
            ),
            choice(
              "Main problem when listeners call the station",
              "The people choose themselves, and all of them are listeners",
              "The station then has a random sample of the city",
              "Listeners cannot have a favorite kind of music",
            ),
            choice(
              "Reason to call at different times of the day",
              "People with different work hours get a chance",
              "The number of adults in the city becomes smaller",
              "The same person can answer several times",
            ),
          ],
        ],
        [
          "A school has 1,000 students: 280 in grade 9, 260 in grade 10, 240 in grade 11 and 220 in grade 12. The student council wants a sample of 50 students with the same proportions as the school.",
          [
            ["Students to select in grade 9", 14],
            ["Students to select in grade 12", 11],
            choice(
              "How to select the students in each grade",
              "Use random numbers on the full list of the grade",
              "Ask the students in one advanced class of the grade",
              "Ask for volunteers in the grade",
            ),
          ],
        ],
        [
          "A museum wants to know the mean age of its visitors in one week. It is open every day from 9 a.m. to 6 p.m. School groups come on weekday mornings.",
          [
            best(
              "Ask visitors at randomly selected hours on all 7 days",
              "Ask random visitors on Monday and Tuesday mornings",
              "Ask random visitors in the children's room all week",
              "Ask random visitors on Saturday and Sunday only",
            ),
            choice(
              "Probable result of a sample from weekday mornings only",
              "The mean age is too low",
              "The mean age is too high",
              "The mean age is not affected",
            ),
            choice(
              "People who have no chance in a sample from Saturday and Sunday",
              "Visitors who come only on weekdays",
              "Visitors who come only on weekends",
              "Visitors who come with children",
            ),
          ],
        ],
        [
          "A city wants to know what percent of its 20,000 homes recycle. The homes are on a full list of addresses. A worker selects every kth address after a random start. The sample must have 400 homes.",
          [
            [every, 50],
            choice(
              "Problem with a sample of homes that asked for a recycling box",
              "The percent is probably too high",
              "The percent is probably too low",
              "The sample is certainly too large",
            ),
            choice(
              "Problem with a sample from one street",
              "Homes on one street can have similar habits",
              "Homes on one street are not in the city",
              "Homes on one street do not have addresses",
            ),
          ],
        ],
      ];
      const [prompt, fields] = rows[form];
      return q(
        prompt,
        fields,
        "Name the full population first. Then check if each member has a chance to be selected. For equal steps through a list, compare the population size with the sample size.",
      );
    },
  },
  {
    id: "math.us-hs.skill.explain-how-axis-scale-affects-a-data-display",
    make: (form) => {
      /** Two graphs of the same two values on axes with the same or different heights. */
      const twice = (
        intro: string,
        [a, b]: [number, number],
        [lo1, hi1, cm1]: [number, number, number],
        [lo2, hi2, cm2]: [number, number, number],
      ) => {
        const gap1 = ((b - a) * cm1) / (hi1 - lo1);
        const gap2 = ((b - a) * cm2) / (hi2 - lo2);
        return q(
          `${intro} Graph 1 has a vertical axis from ${show(lo1)} to ${show(hi1)}. This axis is ${cm1} cm long. Graph 2 shows the same data with a vertical axis from ${show(lo2)} to ${show(hi2)}. This axis is ${cm2} cm long.`,
          [
            ["Vertical distance between the two points on graph 1 (cm)", gap1],
            ["Vertical distance between the two points on graph 2 (cm)", gap2],
            pick(
              "The change on graph 2, compared with graph 1",
              looks,
              looks[gap2 > gap1 ? 0 : gap2 < gap1 ? 1 : 2],
            ),
            ["True difference between the two data values", b - a],
          ],
          "Find how many centimeters stand for one unit on each axis. The scale changes the picture. Check if it also changes the data.",
        );
      };
      const rows = [
        () =>
          twice(
            "A line graph shows a score of 4 in week 1 and a score of 6 in week 2.",
            [4, 6],
            [0, 10, 10],
            [0, 100, 10],
          ),
        () =>
          twice(
            "A line graph shows sales of 42 phones in May and 48 phones in June.",
            [42, 48],
            [0, 50, 10],
            [40, 50, 10],
          ),
        () =>
          q(
            "A bar graph compares two brands of battery. Brand A lasts 52 hours and brand B lasts 56 hours. The vertical axis goes from 50 to 60 and is 10 cm long. Each bar starts at the bottom of the axis.",
            [
              ["Height of the bar for brand A (cm)", 2],
              ["Height of the bar for brand B (cm)", 6],
              ["Bar B looks this many times as tall as bar A", 3],
              choice(
                "True comparison",
                "B lasts about 1.08 times as long as A",
                "B lasts 3 times as long as A",
                "B lasts 4 times as long as A",
              ),
            ],
            "Subtract the value at the bottom of the axis from each data value. Then compare the bars and compare the data.",
          ),
        () =>
          q(
            "A line graph shows a steady rise from month 0 to month 6. The line rises 6 cm on the paper. On graph 1, each month is 2 cm wide. On graph 2, each month is 0.5 cm wide. The vertical scale is the same.",
            [
              ["Rise divided by horizontal distance on graph 1 (cm for each cm)", 0.5],
              ["Rise divided by horizontal distance on graph 2 (cm for each cm)", 2],
              choice(
                "The line on graph 2",
                "It looks steeper, but the data are the same",
                "It looks steeper, because the data rise faster",
                "It looks less steep, but the data are the same",
              ),
            ],
            "Find the horizontal length of the 6 months on each graph. The rise on the paper does not change.",
          ),
        () =>
          twice(
            "A line graph shows 5 members in a club in January and 15 members in June.",
            [5, 15],
            [0, 20, 8],
            [0, 40, 16],
          ),
        () =>
          q(
            "The number of customers of a store increases from 200 to 210. The owner wants the increase to look as large as possible on a line graph. The vertical axis is 10 cm long.",
            [
              choice("Axis that the owner selects", "195 to 215", "0 to 250", "0 to 1,000"),
              ["Vertical rise with the axis from 195 to 215 (cm)", 5],
              ["Vertical rise with the axis from 0 to 250 (cm)", 0.4],
              ["True percent increase (without the % sign)", 5],
            ],
            "Divide 10 cm by the length of each scale. Then multiply by the change in the number of customers.",
          ),
        () =>
          q(
            "The mean delay of a train line increases from 30 minutes to 45 minutes. The company wants the increase to look as small as possible on a line graph. The vertical axis is 10 cm long.",
            [
              choice("Axis that the company selects", "0 to 300", "0 to 50", "25 to 50"),
              ["Vertical rise with the axis from 0 to 300 (cm)", 0.5],
              ["Vertical rise with the axis from 25 to 50 (cm)", 6],
              ["True percent increase (without the % sign)", 50],
            ],
            "Divide 10 cm by the length of each scale. Then multiply by the change in the delay.",
          ),
        () =>
          q(
            "The tick marks on a vertical axis are 2 cm apart. Their labels are 0, 10, 20, 50 and 100. A line graph goes from 10 to 20 in the first year. It goes from 50 to 100 in the third year.",
            [
              ["Vertical rise in the first year (cm)", 2],
              ["Vertical rise in the third year (cm)", 2],
              ["True increase in the third year divided by true increase in the first year", 5],
              choice(
                "Effect of this axis",
                "It hides that the third-year increase is greater",
                "It hides that the first-year increase is greater",
                "It shows the two increases correctly",
              ),
            ],
            "Count the spaces between the tick marks. Then subtract the labels to find the true increases.",
          ),
        () =>
          twice(
            "A line graph shows a temperature of −3 °C at 6 a.m. and 5 °C at noon.",
            [-3, 5],
            [-10, 10, 10],
            [-50, 50, 10],
          ),
        () =>
          twice(
            "A line graph shows 30 downloads on Monday and 80 downloads on Tuesday.",
            [30, 80],
            [0, 500, 20],
            [0, 100, 20],
          ),
        () =>
          q(
            "Two schools draw bar graphs of the money that they collect. Each vertical axis starts at 0 and is 8 cm long. School A collects $30 and its axis ends at $40. School B collects $50 and its axis ends at $80.",
            [
              ["Height of the bar for school A (cm)", 6],
              ["Height of the bar for school B (cm)", 5],
              choice("School with the taller bar", "School A", "School B", "The bars are equal"),
              choice(
                "School that collects more money",
                "School B",
                "School A",
                "The amounts are equal",
              ),
            ],
            "Find how many centimeters stand for one dollar on each axis. Do not compare the bars before you compare the scales.",
          ),
        () =>
          twice(
            "A line graph shows an attendance of 62 people on Friday and 67 people on Saturday.",
            [62, 67],
            [60, 100, 12],
            [60, 70, 12],
          ),
      ];
      return rows[form]();
    },
  },
  {
    id: "math.us-hs.skill.identify-bias-in-survey-wording",
    make: (form) => {
      type Row = [
        question: string,
        phrase: string,
        others: string[],
        direction: number,
        better: [string, string, string],
      ];
      const rows: Row[] = [
        [
          "Music education enriches student learning. Do you support music education in schools?",
          "“enriches student learning”",
          ["“music education in schools”", "“Do you support”"],
          0,
          [
            "Do you support or oppose music education in schools?",
            "Do you support music education, which helps students?",
            "Do you oppose the high cost of music education in schools?",
          ],
        ],
        [
          "Should the town waste more tax money on a skate park?",
          "“waste”",
          ["“the town”", "“a skate park”"],
          1,
          [
            "Should the town use tax money to build a skate park?",
            "Should the town give young people the skate park that they need?",
            "Should the town throw away tax money on a skate park?",
          ],
        ],
        [
          "Do you plan to vote in the election for class president next week?",
          neutral,
          ["“plan to vote”", "“class president”", "“next week”"],
          2,
          [
            "Will you vote in the class election next week?",
            "As a responsible student, do you plan to vote next week?",
            "Do you plan to skip the important election next week?",
          ],
        ],
        [
          "Most doctors agree that students need more sleep. Should school start later?",
          "“Most doctors agree”",
          ["“Should school”", "“start later”"],
          0,
          [
            "Should school start at 8:00 a.m. or at 9:00 a.m.?",
            "Should school start later, as experts recommend?",
            "Should school start later and make sports practice end after dark?",
          ],
        ],
        [
          "Do you want the city to destroy our beautiful park to build a parking lot?",
          "“destroy our beautiful park”",
          ["“the city”", "“a parking lot”"],
          1,
          [
            "Should the city change part of the park into a parking lot?",
            "Should the city end our parking problem with a new lot?",
            "Should the city ruin green space for more cars?",
          ],
        ],
        [
          "Do you agree with all your friends that the new uniform looks great?",
          "“agree with all your friends”",
          ["“Do you”", "“the new uniform”"],
          0,
          [
            "Do you like or dislike the new uniform?",
            "Do you like the great new uniform?",
            "Do you also think that the new uniform is ugly?",
          ],
        ],
        [
          "Did you use the school library at least once this month?",
          neutral,
          ["“the school library”", "“at least once”", "“this month”"],
          2,
          [
            "Did you visit the school library this month?",
            "Did you use our excellent school library this month?",
            "Did you waste time in the school library this month?",
          ],
        ],
        [
          "Should students suffer through a longer school day?",
          "“suffer through”",
          ["“Should students”", "“school day”"],
          1,
          [
            "Should the school day be 30 minutes longer?",
            "Should students get 30 more valuable minutes to learn?",
            "Should students be forced to stay at school longer?",
          ],
        ],
        [
          "Smart shoppers choose store brands. Do you buy store brands?",
          "“Smart shoppers”",
          ["“store brands”", "“Do you buy”"],
          0,
          [
            "Do you buy store brands?",
            "Do you save money and buy store brands?",
            "Do you buy cheap store brands of poor quality?",
          ],
        ],
        [
          "Do you think that people should be allowed to bring noisy, dangerous dogs to the beach?",
          "“noisy, dangerous”",
          ["“people”", "“to the beach”"],
          1,
          [
            "Should dogs be allowed on the beach?",
            "Should friendly dogs be allowed to enjoy the beach?",
            "Should dogs be allowed to disturb people on the beach?",
          ],
        ],
        [
          "Do you ride the bus to school on most days?",
          neutral,
          ["“ride the bus”", "“to school”", "“on most days”"],
          2,
          [
            "Do you usually ride the bus to school?",
            "Do you help the planet and ride the bus to school?",
            "Do you put up with the slow bus to school on most days?",
          ],
        ],
        [
          "Caring neighbors give to the food bank. Will you give this year?",
          "“Caring neighbors”",
          ["“the food bank”", "“this year”"],
          0,
          [
            "Do you plan to give to the food bank this year?",
            "Will you help hungry families and give to the food bank?",
            "Will you give even more of your money away this year?",
          ],
        ],
      ];
      const [question, phrase, others, direction, better] = rows[form];
      const isNeutral = phrase === neutral;
      return q(
        `A survey asks: “${question}” People answer Yes or No. Study the wording.`,
        [
          choice("Phrase that can cause bias", phrase, ...others, ...(isNeutral ? [] : [neutral])),
          pick(
            "Direction in which the wording pushes the answers",
            directions,
            directions[direction],
          ),
          choice("Question on the same topic with neutral wording", ...better),
        ],
        "Look for words that praise, blame or put pressure on a person. Ask which answer these words make easier to give.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-sample-bias-in-survey-and-sampling-methods-and-expl",
    make: (form) => {
      type Three = [string, string, string];
      const rows: [
        prompt: string,
        population: Three,
        sample: Three,
        result: string,
        effect: number,
        reason: Three,
      ][] = [
        [
          "A school asks the 18 members of the chess club if after-school clubs should receive more funding. The school wants the opinion of all its students.",
          [
            "All students in the school",
            "All members of the chess club",
            "All schools with a chess club",
          ],
          [
            "The 18 members of the chess club",
            "All students in the school",
            "All after-school clubs",
          ],
          "Percent of students who want more funding for clubs",
          0,
          [
            "Club members gain from the funding",
            "Chess players do not go to the school",
            "The question has only two answers",
          ],
        ],
        [
          "A gym wants to know how many hours the adults of a city exercise each week. It asks 200 adults who leave the gym.",
          ["All adults in the city", "All members of the gym", "The 200 adults who leave the gym"],
          [
            "The 200 adults who leave the gym",
            "All adults in the city",
            "All adults who exercise at home",
          ],
          "Mean number of hours of exercise",
          0,
          [
            "Adults who do not exercise are missing",
            "Adults who go to the gym are missing",
            "The sample includes children",
          ],
        ],
        [
          "A county wants to know what percent of all its homes have internet service. It puts a survey on its website and gets 900 replies.",
          [
            "All homes in the county",
            "All homes that use the website",
            "All homes with internet service",
          ],
          [
            "The 900 homes that reply on the website",
            "All homes in the county",
            "All homes that do not reply",
          ],
          "Percent of homes with internet service",
          0,
          [
            "Homes without service can rarely reply",
            "Homes with service can rarely reply",
            "The county has too many homes",
          ],
        ],
        [
          "A company has 1,400 workers and wants to know the mean time that they travel to work. It draws 100 random names from the list of all its workers. All 100 workers answer.",
          ["All 1,400 workers", "The 100 workers who are drawn", "All people who travel to work"],
          ["The 100 workers who are drawn", "All 1,400 workers", "The workers who are not drawn"],
          "Mean travel time",
          2,
          [
            "Each worker has the same chance",
            "Workers near the office are missing",
            "Workers choose if they want to be on the list",
          ],
        ],
        [
          "A city wants to know what percent of its adults are happy with bus service. It asks 150 people who wait at a stop for a bus that is one hour late.",
          [
            "All adults in the city",
            "All people who wait for the late bus",
            "All bus drivers in the city",
          ],
          ["The 150 people at the bus stop", "All adults in the city", "All people who ride a bus"],
          "Percent of adults who are happy with bus service",
          1,
          [
            "The people have a bad experience at that moment",
            "The people like the bus more than other adults",
            "The people do not live near a bus stop",
          ],
        ],
        [
          "A teacher wants to know the mean number of hours that all grade 10 students sleep. The teacher asks the 25 grade 10 students who come to swim practice at 5 a.m.",
          [
            "All grade 10 students",
            "All swimmers in the school",
            "The 25 students at swim practice",
          ],
          [
            "The 25 students at swim practice",
            "All grade 10 students",
            "All students who sleep late",
          ],
          "Mean number of hours of sleep",
          1,
          [
            "Students at early practice must wake up sooner",
            "Students at early practice can stay in bed longer",
            "Swimmers are not grade 10 students",
          ],
        ],
        [
          "A movie site wants to know what percent of all ticket buyers liked a new movie. It asks 300 people who bought a ticket to see the movie a second time.",
          [
            "All people who bought a ticket for the movie",
            "All people who saw the movie two times",
            "All users of the movie site",
          ],
          [
            "The 300 people with a second ticket",
            "All people who bought a ticket for the movie",
            "All people who did not like the movie",
          ],
          "Percent of ticket buyers who liked the movie",
          0,
          [
            "People who disliked it rarely buy a second ticket",
            "People who liked it rarely buy a second ticket",
            "People with a second ticket did not see the movie",
          ],
        ],
        [
          "A farmer wants to know the mean mass of the 2,000 apples in a truck. The farmer weighs 40 apples from the top. The small apples moved to the bottom during the trip.",
          [
            "All 2,000 apples in the truck",
            "The apples on the top of the truck",
            "All apples on the farm",
          ],
          [
            "The 40 apples from the top",
            "All 2,000 apples in the truck",
            "The small apples at the bottom",
          ],
          "Mean mass of the apples",
          0,
          [
            "The top has too few small apples",
            "The top has too few large apples",
            "The truck has too many apples",
          ],
        ],
        [
          "A town wants to know what percent of its adults have a job. It calls 500 random home phone numbers from 10 a.m. to noon on weekdays.",
          [
            "All adults in the town",
            "All adults who are at home on weekday mornings",
            "All adults who have a job",
          ],
          [
            "The adults who answer the calls",
            "All adults in the town",
            "The adults who are at work",
          ],
          "Percent of adults who have a job",
          1,
          [
            "Many adults with a job are not at home then",
            "Many adults without a job are not at home then",
            "Random numbers always cause bias",
          ],
        ],
        [
          "A school has 800 students. A computer selects 80 of them at random to find the percent that eats breakfast. All 80 students answer privately.",
          [
            "All 800 students",
            "The 80 students that the computer selects",
            "All students who eat breakfast",
          ],
          [
            "The 80 students that the computer selects",
            "All 800 students",
            "The 720 students that the computer does not select",
          ],
          "Percent of students who eat breakfast",
          2,
          [
            "The computer gives each student the same chance",
            "The computer selects students who eat breakfast",
            "Only students who are hungry can answer",
          ],
        ],
        [
          "A magazine wants to know the mean price of all homes sold in a state last year. It uses the 60 homes sold in the poorest part of the state.",
          [
            "All homes sold in the state last year",
            "All homes in the poorest part of the state",
            "All readers of the magazine",
          ],
          [
            "The 60 homes sold in the poorest part",
            "All homes sold in the state last year",
            "All homes that nobody bought",
          ],
          "Mean price of the homes",
          1,
          [
            "Expensive homes are probably missing",
            "Cheap homes are probably missing",
            "The homes were not sold last year",
          ],
        ],
        [
          "A bank asks all its 9,000 customers to complete a form about its phone service. Only 120 customers send it. Most of them had a problem that they wanted to report.",
          [
            "All 9,000 customers",
            "The 120 customers who send the form",
            "All customers with a problem",
          ],
          [
            "The 120 customers who send the form",
            "All 9,000 customers",
            "The customers who do not send the form",
          ],
          "Percent of customers who are satisfied with the service",
          1,
          [
            "Customers with a complaint are more likely to answer",
            "Customers without a complaint are more likely to answer",
            "The bank asked too many customers",
          ],
        ],
      ];
      const [prompt, population, sample, result, effect, reason] = rows[form];
      return q(
        `${prompt} Decide if the sample is biased.`,
        [
          choice("Population", ...population),
          choice("Sample", ...sample),
          pick(
            `Effect of the method on this result: ${result.toLowerCase()}`,
            effects,
            effects[effect],
          ),
          choice("Best reason", ...reason),
        ],
        "The population is the full group in the goal. The sample is the group that gives data. Ask who has little or no chance to be in the sample.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-the-intended-population-for-a-survey",
    make: (form) => {
      const rows: [
        prompt: string,
        population: string,
        size: number,
        others: [string, string, string],
        sampled: string,
        sample: number,
      ][] = [
        [
          "Awan wants to know the favorite sport of the students in his school. The school has 640 students and 45 teachers. He asks 22 students who leave basketball practice.",
          "All students in the school",
          640,
          [
            "All students and teachers in the school",
            "The students who leave basketball practice",
            "All basketball players",
          ],
          "students",
          22,
        ],
        [
          "A town has 9,200 residents. Of these, 6,800 are adults. The mayor wants to know what adult residents think about a new road. A worker calls 300 adults and 210 of them answer.",
          "All adult residents of the town",
          6800,
          ["All residents of the town", "The 300 adults who get a call", "The adults who answer"],
          "adults who answer",
          210,
        ],
        [
          "A coach wants to know how much water the 84 swimmers in a club drink each day. The club also has 130 runners. The coach asks the 12 swimmers who arrive first.",
          "All swimmers in the club",
          84,
          ["All members of the club", "The swimmers who arrive first", "All runners in the club"],
          "swimmers",
          12,
        ],
        [
          "A museum had 5,400 visitors in May and 7,100 visitors in June. The director wants to know if the June visitors liked a new room. A guide asks 95 visitors in the museum café in June.",
          "All visitors in June",
          7100,
          ["All visitors in May and June", "All visitors in the café", "All visitors in May"],
          "visitors",
          95,
        ],
        [
          "A company makes 3,000 red lamps and 4,500 blue lamps. An engineer wants to know how long the blue lamps work. The engineer tests 60 blue lamps from one box.",
          "All blue lamps that the company makes",
          4500,
          [
            "All lamps that the company makes",
            "The blue lamps in one box",
            "All red lamps that the company makes",
          ],
          "lamps",
          60,
        ],
        [
          "A school has 310 students in grade 11 and 290 students in grade 12. A counselor wants to know the plans of the grade 12 students. She asks the 38 grade 12 students in the honors class.",
          "All grade 12 students in the school",
          290,
          [
            "All students in grades 11 and 12",
            "The grade 12 students in the honors class",
            "All honors students in the school",
          ],
          "students",
          38,
        ],
        [
          "A bus line has 2,600 riders on weekdays and 900 riders on weekends. The manager wants the opinion of the weekend riders about a new timetable. A worker asks 74 weekend riders at one stop.",
          "All weekend riders",
          900,
          ["All riders on all days", "The weekend riders at one stop", "All weekday riders"],
          "riders",
          74,
        ],
        [
          "A city has 48 schools with 1,900 teachers and 31,000 students. A union wants to know how many hours the teachers of the city work. It sends 400 letters to teachers and gets 260 replies.",
          "All teachers in the city",
          1900,
          [
            "All teachers and students in the city",
            "The teachers who reply",
            "The teachers who get a letter",
          ],
          "teachers who reply",
          260,
        ],
        [
          "A farmer has 150 cows and 220 sheep. A vet wants to know the health of all the farm's cows and sheep. The vet examines 16 cows and 14 sheep near the gate.",
          "All cows and sheep on the farm",
          370,
          ["All cows on the farm", "The animals near the gate", "All sheep on the farm"],
          "animals",
          30,
        ],
        [
          "A website has 12,000 users. Of these, 3,500 pay each month and the others do not pay. The owner wants to know why the others do not pay. She asks 180 users who do not pay.",
          "All users who do not pay",
          8500,
          ["All users of the website", "All users who pay", "The users that the owner asks"],
          "users",
          180,
        ],
        [
          "A theater sold 430 tickets for Friday, 510 for Saturday and 260 for Sunday. Each ticket is for a different person. The theater wants to know what the weekend audience of Saturday and Sunday thinks. It asks the 50 people in the first rows on Saturday.",
          "All people in the audience on Saturday and Sunday",
          770,
          [
            "All people in the audience on all three days",
            "All people in the audience on Saturday",
            "The people in the first rows",
          ],
          "people",
          50,
        ],
        [
          "A clinic has 2,300 patients. Of these, 640 are less than 18 years old. A nurse wants to know how much the adult patients walk. The nurse asks 15 adult patients on each of 5 days. No patient is asked two times.",
          "All adult patients of the clinic",
          1660,
          [
            "All patients of the clinic",
            "All patients who are less than 18 years old",
            "The adult patients that the nurse asks",
          ],
          "patients",
          75,
        ],
      ];
      const [prompt, population, size, others, sampled, sample] = rows[form];
      return q(
        `${prompt} Identify the intended population.`,
        [
          choice("Intended population", population, ...others),
          ["Size of the intended population", size],
          [`Size of the sample (${sampled})`, sample],
        ],
        "Read the goal of the survey first. The intended population is the full group that the goal describes, not only the group that answers.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-standard-deviation-under-a-stated-divisor-convention",
    make: (form) => {
      const rows: [data: number[], population: boolean, context: string][] = [
        [[6, 8, 9, 11, 16], true, "Five rods have these lengths in centimeters"],
        [[12, 15, 18, 19], false, "Four trips have these times in minutes"],
        [[2, 4, 4, 4, 5, 5, 7, 9], true, "Eight players scored these points"],
        [[20, 24, 25, 31], true, "Four boxes have these masses in kilograms"],
        [[-3, 1, 2, 4, 6], false, "Five mornings had these temperatures in °C"],
        [[1, 3, 3, 5, 5, 7], false, "Six students read these numbers of books"],
        [[-6, -2, 0, 3, 5], true, "Five golf scores compared with par are"],
        [[40, 43, 47, 50], false, "Four cars have these speeds in miles per hour"],
        [[5, 6, 8, 9], false, "Four plants have these heights in centimeters"],
        [[1, 2, 2, 4, 6, 9], true, "Six families have these numbers of cousins"],
        [[2, 6, 7, 9], true, "Four classes have these numbers of absent students"],
        [[10, 12, 13, 15, 20], false, "Five calls have these lengths in minutes"],
      ];
      const [data, population, context] = rows[form];
      const n = data.length;
      const mean = sum(data) / n;
      const squares = sum(data.map((x) => (x - mean) ** 2));
      const divisor = population ? n : n - 1;
      return q(
        `${context}${context.endsWith("are") ? "" : ":"} ${list(data)}. ${
          population
            ? "The data are the entire population. Find the population standard deviation. Use the divisor n, the number of values."
            : "The data are a sample from a larger population. Find the sample standard deviation. Use the divisor n − 1, where n is the number of values."
        } Round only the final result to the nearest hundredth.`,
        [
          ["Mean", mean],
          ["Sum of the squared deviations from the mean", squares],
          ["Divisor", divisor],
          ["Standard deviation, to the nearest hundredth", round(Math.sqrt(squares / divisor), 2)],
        ],
        "Find the mean. Subtract it from each value and square each difference. Divide the sum by the stated divisor before you take the square root.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-the-interquartile-range-of-a-data-set",
    make: (form) => {
      const rows: [context: string, data: number[]][] = [
        ["Eight trips take these times in minutes", [14, 17, 19, 22, 25, 29, 33, 48]],
        ["The heart rates in beats per minute are", [72, 60, 81, 66, 77, 58, 90, 69, 63]],
        ["The daily temperatures in °C are", [-4, 3, -7, 0, 5, -2, 8]],
        ["The numbers of points in 10 games are", [21, 34, 18, 27, 40, 25, 30, 16, 29, 37]],
        ["The prices of 6 games in dollars are", [45, 20, 60, 35, 25, 52]],
        ["The numbers of texts in 11 days are", [12, 5, 9, 30, 7, 15, 11, 18, 4, 22, 13]],
        ["The lengths of 8 fish in centimeters are", [31, 24, 40, 27, 36, 22, 45, 30]],
        ["The ages of 9 players in years are", [19, 34, 22, 28, 25, 41, 20, 30, 23]],
        ["The changes in the score of 10 players are", [6, -8, 2, -3, 0, 9, -5, 4, -1, 7]],
        ["The scores of 12 students are", [88, 71, 93, 65, 79, 84, 70, 96, 75, 82, 90, 68]],
        ["The masses of 7 stones in grams are", [150, 95, 210, 120, 175, 105, 300]],
        ["The wait times of 12 people in minutes are", [3, 8, 5, 5, 14, 2, 9, 5, 6, 11, 8, 20]],
      ];
      const [context, data] = rows[form];
      const ordered = [...data].sort((a, b) => a - b);
      const half = Math.floor(ordered.length / 2);
      const lower = middle(ordered.slice(0, half));
      const upper = middle(ordered.slice(-half));
      return q(
        `${context}${context.endsWith("are") ? "" : ":"} ${list(data)}. Use the median of each half of the ordered data for the quartiles.${
          data.length % 2 ? " Do not include the median of all the data in the two halves." : ""
        } Find the interquartile range.`,
        [
          ["First quartile", lower],
          ["Third quartile", upper],
          ["Interquartile range", upper - lower],
        ],
        "Put the data in order first. Find the median of the lower half and the median of the upper half. Then subtract.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-the-range-of-a-data-set",
    make: (form) => {
      // Decimal data are in tenths, so each key comes from integers.
      const rows: [context: string, data: number[], unit: number, name: string][] = [
        ["The numbers of pages in 9 reports are", [14, 29, 41, 50, 38, 17, 45, 56, 23], 1, "pages"],
        [
          "The lengths of 10 leaves in centimeters are",
          [59, 62, 38, 41, 85, 66, 90, 87, 45, 94],
          10,
          "cm",
        ],
        ["The temperatures at noon in °C are", [-6, 3, 8, -11, 0, 5, -2, 7], 1, "°C"],
        ["The times of a race in seconds are", [124, 118, 131, 109, 127, 140, 115], 10, "s"],
        ["The elevations of 6 points in meters are", [-42, -15, -30, -8, -27, -51], 1, "m"],
        [
          "The masses of 8 packages in kilograms are",
          [203, 98, 151, 210, 87, 176, 125, 205],
          10,
          "kg",
        ],
      ];
      const hint =
        "Find the greatest value and the least value. Subtract the least value from the greatest value.";
      const ranges = (k: number) => {
        const [context, data, unit, name] = rows[k];
        const high = Math.max(...data);
        const low = Math.min(...data);
        return q(
          `${context} ${list(data.map((x) => x / unit))}. Find the range.`,
          [
            [`Greatest value (${name})`, high / unit],
            [`Least value (${name})`, low / unit],
            [`Range (${name})`, (high - low) / unit],
          ],
          hint,
        );
      };
      const forms = [
        () => ranges(0),
        () => ranges(1),
        () => ranges(2),
        () =>
          q(
            "A table shows the numbers of siblings of some students: 0 siblings, 7 students; 1 sibling, 12 students; 2 siblings, 9 students; 4 siblings, 3 students; 7 siblings, 1 student. Find the range of the numbers of siblings.",
            [
              ["Greatest number of siblings", 7],
              ["Least number of siblings", 0],
              ["Range (siblings)", 7],
            ],
            "The data values are the numbers of siblings. The numbers of students are frequencies. Subtract the least data value from the greatest data value.",
          ),
        () => ranges(3),
        () =>
          q(
            "The scores of a player are 31, 24, 40, 28, 35 and 26. In the next game, the player scores 19. Find the range before and after this game.",
            [
              ["Range of the first 6 scores", 16],
              ["Range of all 7 scores", 21],
            ],
            hint,
          ),
        () => ranges(4),
        () =>
          q(
            "The least value of a data set is 18. The range is 37. Five of the six values are 18, 26, 31, 44 and 29. Find the missing value.",
            [
              ["Missing value", 55],
              ["Difference between the missing value and 44", 11],
            ],
            "Compare 44 − 18 with the range. Decide if the missing value is the greatest value. Then use the definition of the range.",
          ),
        () => ranges(5),
        () =>
          q(
            "The prices of a drink in store group A are $2.50, $1.75, $3.10, $2.05 and $2.80. The prices in store group B are $2.20, $2.95, $1.90, $2.60 and $2.45. Compare the ranges.",
            [
              ["Range for group A (dollars)", 135 / 100],
              ["Range for group B (dollars)", 105 / 100],
              choice("Group with the greater range", "Group A", "Group B", "The ranges are equal"),
            ],
            hint,
          ),
        () =>
          q(
            "The greatest temperature in a week is 9 °C. The range is 23 °C. The least temperature occurs on Sunday. The other six temperatures are 9, −3, 4, −8, 0 and 6 °C. Find the temperature on Sunday.",
            [
              ["Temperature on Sunday (°C)", -14],
              ["Range of the other six temperatures (°C)", 17],
            ],
            "The range is the greatest value minus the least value. Put the two known numbers into this rule.",
          ),
        () =>
          q(
            "The numbers of customers in 8 hours are 64, 81, 57, 92, 73, 138, 60 and 85. The value 138 is an error and must be removed. Find the range with the error and without it.",
            [
              ["Range with the error", 81],
              ["Range without the error", 35],
            ],
            hint,
          ),
      ];
      return forms[form]();
    },
  },
  {
    id: "math.us-hs.skill.construct-a-box-plot-from-a-five-number-summary",
    make: (form) => {
      const kind = form % 3;
      const j = Math.floor(form / 3);
      const summary = ([a, b, c, d, e]: number[]) =>
        `minimum ${show(a)}, first quartile ${show(b)}, median ${show(c)}, third quartile ${show(d)}, maximum ${show(e)}`;
      const extremes = "The whiskers go to the minimum and the maximum.";
      if (kind === 0) {
        const rows: [string, number[], number, number][] = [
          ["the prices of phones in dollars", [310, 330, 345, 370, 420], 300, 10],
          ["the lengths of fish in centimeters", [4, 11, 15, 21, 32], 0, 2],
          ["the temperatures of a city in °C", [-15, -5, 0, 10, 25], -20, 5],
          ["the scores on a test", [42, 58, 70, 78, 96], 40, 4],
        ];
        const [name, values, start, scale] = rows[j];
        const at = (value: number) => (value - start) / scale;
        return q(
          `The five-number summary for ${name} is: ${summary(values)}. Draw a box plot above a number line. The left end of the line is ${show(start)}. Each centimeter stands for ${scale} units. ${extremes}`,
          [
            ["Left edge of the box (cm from the left end of the line)", at(values[1])],
            ["Line inside the box (cm from the left end of the line)", at(values[2])],
            ["Length of the box (cm)", (values[3] - values[1]) / scale],
            ["Length of the right whisker (cm)", (values[4] - values[3]) / scale],
          ],
          "Subtract the number at the left end of the line from each value. Then divide by the number of units in one centimeter.",
        );
      }
      if (kind === 1) {
        const parts = [
          "End of the left whisker",
          "Left edge of the box",
          "Line inside the box",
          "Right edge of the box",
          "End of the right whisker",
        ];
        const rows: [string, number[], number, number][] = [
          ["the masses of dogs in kilograms", [5, 9, 14, 22, 38], 1, 5],
          ["the ages of members in years", [16, 21, 27, 40, 63], 2, 30.5],
          ["the changes of a price in cents", [-12, -6, 1, 4, 15], 3, 15],
          ["the times of a race in minutes", [18, 24.5, 28, 33.5, 47], 4, 40],
        ];
        const [name, values, wrong, drawn] = rows[j];
        return q(
          `The five-number summary for ${name} is: ${summary(values)}. ${extremes} A student draws a box plot with these parts. ${parts
            .map((part, k) => `${part}: ${show(k === wrong ? drawn : values[k])}.`)
            .join(" ")} One part is in the wrong place.`,
          [
            pick("Part in the wrong place", parts, parts[wrong]),
            ["Correct number for this part", values[wrong]],
            ["Correct length of the box on the number line", values[3] - values[1]],
            ["Correct length of the left whisker on the number line", values[1] - values[0]],
          ],
          "Match each part of the box plot with one of the five numbers. Check the box first and then the whiskers.",
        );
      }
      const rows: [string, number[]][] = [
        ["the lengths of a batch of parts in centimeters", [3, 6.5, 8, 12.5, 16]],
        ["the numbers of visitors", [120, 180, 195, 240, 275]],
        ["the elevations of points in meters", [-30, -22, -9, -4, 6]],
        ["the wait times in minutes", [2, 7, 16, 18, 41]],
      ];
      const [name, values] = rows[j];
      const [a, b, c, d, e] = values;
      const drawing = (left: number, line: number, right: number, low: number, high: number) =>
        `Box from ${show(left)} to ${show(right)}, line at ${show(line)}, whiskers to ${show(low)} and ${show(high)}`;
      const lengths: [string, number][] = [
        ["Left whisker", b - a],
        ["Left part of the box", c - b],
        ["Right part of the box", d - c],
        ["Right whisker", e - d],
      ];
      const longest = lengths.reduce((x, y) => (y[1] > x[1] ? y : x));
      return q(
        `The five-number summary for ${name} is: ${summary(values)}. ${extremes} Choose the correct box plot and find the lengths of its parts on the number line.`,
        [
          choice(
            "Correct box plot",
            drawing(b, c, d, a, e),
            drawing(a, c, e, b, d),
            drawing(b, (b + d) / 2, d, a, e),
            drawing(b, d, e, a, c),
          ),
          ["Length of the box", d - b],
          pick(
            "Longest part of the box plot",
            lengths.map(([part]) => part),
            longest[0],
          ),
          ["Length of this longest part", longest[1]],
        ],
        "The box holds the middle half of the data. Subtract the numbers at the two ends of each part.",
      );
    },
  },
];
