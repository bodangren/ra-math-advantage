import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";

function choice(id: string, label: string, options: string[], index: number) {
  return { id, label, options, answer: options[index] };
}

const method = choice(
  "independent-5-method",
  "Sampling method",
  ["Simple random", "Systematic", "Self-selected", "Convenience", "Stratified"],
  1,
);
const biasTypes = [
  "No clear source of bias",
  "Nonresponse",
  "Undercoverage",
  "A repeating pattern in the list",
];
const sampleTask =
  "Identify the sample and the target population. Classify the sampling method. Decide whether the design shows a clear source of bias. Select the reason.";
const studyTypes = ["Experiment", "Observational study", "Survey"];
const survey = choice("independent-11-type", "Study type", studyTypes, 2);
const surveyTask =
  "Select the purpose, study type, sample and target population. Explain your classification by selecting the action that defines the study type.";

function wording(prompt: string, options: string[], answer: number) {
  return {
    after: 3,
    practice: {
      prompt:
        prompt +
        " Classify the wording and select the reason. Write a neutral version and balanced response choices for teacher review. Only the first two selections count toward the score.",
      fields: [
        choice(
          "independent-10-bias",
          "Problem with the question",
          ["Double-barreled", "Leading", "Undercoverage", "No clear bias"],
          1,
        ),
        choice("independent-10-reason", "Reason for the classification", options, answer),
        {
          id: "independent-10-rewrite",
          label: "Neutral question for teacher review",
          reviewText: true as const,
          answer: "",
        },
        {
          id: "independent-10-options",
          label: "Balanced response choices for teacher review",
          reviewText: true as const,
          answer: "",
        },
      ],
    },
  };
}

export const studyExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "8.1-8": {
    after: 2,
    practice: {
      prompt:
        "A fictional school wants to estimate interest in a puzzle contest among all 600 students. The organizer uses only the list of 120 puzzle club members. The organizer chooses a random start among the first six names and then selects every sixth name from that start. All 20 selected students answer. The list has no repeating pattern. " +
        sampleTask,
      fields: [
        choice(
          "independent-5-sample",
          "Sample",
          [
            "All 120 puzzle club members",
            "All 600 students at the school",
            "The 20 selected puzzle club members",
          ],
          2,
        ),
        choice(
          "independent-5-population",
          "Target population",
          [
            "All 600 students at the school",
            "Only the 120 puzzle club members",
            "Only the 20 respondents",
          ],
          0,
        ),
        method,
        choice("independent-5-bias", "Bias in the design", biasTypes, 2),
        choice(
          "independent-5-reason",
          "Reason",
          [
            "Some of the selected club members did not answer.",
            "Students outside the club cannot be selected.",
            "A random start gives every student in the school a chance.",
          ],
          1,
        ),
      ],
    },
  },
  "8.1-9": {
    after: 2,
    practice: {
      prompt:
        "At a fictional math fair, the organizers want the views of all 240 visitors on the exhibits. They list each visitor once in arrival order. Assume there is no repeating pattern in visitors’ views. The organizers choose a random starting position from 1 to 8 and select every eighth visitor from that position. Each of the 30 selected visitors answers the same neutral question. " +
        sampleTask,
      fields: [
        choice(
          "independent-5-sample",
          "Sample",
          [
            "The 30 selected fair visitors",
            "The first eight visitors on the list",
            "All 240 visitors to this fair",
          ],
          0,
        ),
        choice(
          "independent-5-population",
          "Target population",
          ["Only the 30 respondents", "All 240 visitors to this fair", "All residents of the town"],
          1,
        ),
        method,
        choice("independent-5-bias", "Bias in the design", biasTypes, 0),
        choice(
          "independent-5-reason",
          "Reason",
          [
            "Every eighth visitor has the same opinion.",
            "A sample of 30 always represents the whole group.",
            "The full list has no relevant pattern and everyone selected answers.",
          ],
          2,
        ),
      ],
    },
  },
  "8.1-10": wording(
    "A fictional game club asks all its members, “Should we keep our brilliant puzzle wall?”",
    [
      "Calling the puzzle wall brilliant favors keeping it.",
      "The question asks about two different projects.",
      "The question gives both views equal support.",
    ],
    0,
  ),
  "8.1-11": wording(
    "A fictional exhibition asks all its visitors, “Should we continue to print wasteful paper maps?”",
    [
      "The question asks visitors to decide two unrelated issues.",
      "The word paper gives a reason to print maps.",
      "The word wasteful encourages a vote against paper maps.",
    ],
    2,
  ),
  "8.1-12": {
    after: 4,
    practice: {
      prompt:
        "A fictional game club wants to choose an opening time for its 360 members. It randomly selects 45 members. Each selected member answers one question about which opening time they prefer. " +
        surveyTask,
      fields: [
        choice(
          "independent-11-purpose",
          "Purpose",
          [
            "Measure the effect of a new opening time on attendance",
            "Estimate which opening time members prefer",
            "Count the games played before noon",
          ],
          1,
        ),
        survey,
        choice(
          "independent-11-sample",
          "Sample",
          ["The 45 members who answer", "All 360 members", "The members who prefer mornings"],
          0,
        ),
        choice(
          "independent-11-population",
          "Target population",
          [
            "Only the 45 respondents",
            "All players in the city",
            "All 360 members of the game club",
          ],
          2,
        ),
        choice(
          "independent-11-reason",
          "Reason for the study type",
          [
            "The club assigns a different opening time to each group.",
            "Members report their preferences.",
            "The club records arrival times without asking questions.",
          ],
          1,
        ),
      ],
    },
  },
  "8.1-13": {
    after: 4,
    practice: {
      prompt:
        "A fictional arcade has 140 visitors in one day. The manager wants to know how many games a visitor played on average that day. The manager randomly chooses 28 of these visitors and asks each how many games they played. All 28 answer. " +
        surveyTask,
      fields: [
        choice(
          "independent-11-purpose",
          "Purpose",
          [
            "Determine which game visitors prefer",
            "Estimate the effect of free tokens on play",
            "Estimate the mean number of games played per visitor",
          ],
          2,
        ),
        survey,
        choice(
          "independent-11-sample",
          "Sample",
          ["All 140 visitors", "The 28 visitors who answer", "All games played that day"],
          1,
        ),
        choice(
          "independent-11-population",
          "Target population",
          [
            "All 140 visitors to the arcade that day",
            "Only visitors who played several games",
            "All visitors throughout the year",
          ],
          0,
        ),
        choice(
          "independent-11-reason",
          "Reason for the study type",
          [
            "Visitors report how many games they played.",
            "The manager checks only the game counters.",
            "The manager assigns different token prices.",
          ],
          0,
        ),
      ],
    },
  },
  "8.1-14": {
    after: 6,
    practice: {
      prompt: `A class reviews five existing records from a fictional robot contest. Each record shows the brake setting and the percentage of successful stops in one run. Teams chose their own brake settings. The class made no changes.

| Run | Brake | Successful stops |
| --- | --- | ---: |
| 1 | Engaged | 66% |
| 2 | Off | 81% |
| 3 | Engaged | 78% |
| 4 | Off | 90% |
| 5 | Engaged | 70% |

Classify the study. Find the mean success rate for each brake setting. Give each run equal weight. Round each mean to the nearest tenth of a percentage point. Compare the means and select a conclusion and a limit on that conclusion.`,
      fields: [
        choice("independent-18-study-type", "Study type", studyTypes, 1),
        {
          id: "independent-18-engaged-mean",
          label: "Mean success rate with the brake engaged (%)",
          answerFormat: "percent",
          answer: 71.3,
        },
        {
          id: "independent-18-not-engaged-mean",
          label: "Mean success rate with the brake off (%)",
          answerFormat: "percent",
          answer: 85.5,
        },
        choice(
          "independent-18-higher-group",
          "Group with the higher mean",
          [
            "Runs with the brake engaged",
            "Both means were equal",
            "Runs without the brake engaged",
          ],
          2,
        ),
        choice(
          "independent-18-supported-conclusion",
          "Conclusion supported by the data",
          [
            "The mean success rate was higher with the brake off in these runs.",
            "Switching off the brake caused the higher success rate.",
            "The mean success rate was higher with the brake engaged in these runs.",
          ],
          0,
        ),
        choice(
          "independent-18-limit",
          "Limit on the conclusion",
          [
            "The two groups need the same number of runs to compare means.",
            "Other differences between runs could explain the gap.",
            "The gap must hold for every robot in the contest.",
          ],
          1,
        ),
      ],
    },
  },
};
