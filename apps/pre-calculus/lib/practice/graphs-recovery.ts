import type { LessonCheck } from "@math-platform/lesson-renderer/components";
type Recovery = Omit<LessonCheck, "entry">;

const elapsed: Recovery = {
  title: "Apply a signed rate for an elapsed time",
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt:
      "A platform starts 18 m above the floor and descends at 3 m/s. How high is it after 4 seconds?",
    choices: ["15 m", "6 m", "30 m"],
    answer: "6 m",
    explanation: "The platform loses 3 × 4 = 12 m. Subtract 12 from 18.",
  },
  retry: {
    prompt:
      "A lift starts 8 m below ground. It rises 2 m/s for 3 seconds. What is its signed height above ground?",
    choices: ["−2 m", "−14 m", "2 m"],
    answer: "−2 m",
    explanation: "Add the rise to the initial height. The result is −8 + 2 × 3 = −2 m.",
  },
  returnTask: {
    prompt:
      "At minute 4 the air is at 9 °C. It cools by 2 °C per minute through minute 10. What temperature should you plot there?",
    choices: ["−11 °C", "21 °C", "−3 °C"],
    answer: "−3 °C",
    choiceChecks: {
      "−11 °C": "How much time passes from minute 4 to minute 10?",
      "21 °C": "Does cooling give a positive or negative change?",
    },
    explanation: "Six minutes pass. Add −2 × 6 to 9 to obtain −3 °C.",
  },
};
const zero: Recovery = {
  title: "Locate a zero of a linear segment",
  earlierLesson: "Integrated Math 1, Lesson 3.4",
  step: {
    prompt:
      "An account balance is B(t) = 12 − 3t dollars. At which input does the line meet the time axis?",
    choices: ["4", "12", "−4"],
    answer: "4",
    explanation: "Set the output equal to 0. Solve 12 − 3t = 0 to get t = 4.",
  },
  retry: {
    prompt:
      "A line gives height H(t) = −15 + 5t in meters. At what time in seconds is the height zero?",
    choices: ["0", "−3", "3"],
    answer: "3",
    explanation: "A gain of 15 m at 5 m per second takes 3 seconds.",
  },
  returnTask: {
    prompt:
      "A sensor reads −8 at minute 2. Its reading rises by 2 per minute. At which point does the graph reach the time axis?",
    choices: ["(6, 0)", "(4, 0)", "(0, 6)"],
    answer: "(6, 0)",
    choiceChecks: {
      "(4, 0)": "When did the four minutes of increase begin?",
      "(0, 6)": "Which coordinate measures time?",
    },
    explanation:
      "The reading rises by 8 in four minutes. Add 4 to the starting time 2. Plot zero at minute 6.",
  },
};
const symmetry: Recovery = {
  title: "Check reflection across a vertical line",
  earlierLesson: "Integrated Math 1, Lesson 3.5",
  step: {
    prompt: "Reflect (1, 8) across x = 4. Which point is its image?",
    choices: ["(7, 8)", "(4, 8)", "(7, −8)"],
    answer: "(7, 8)",
    explanation: "Move from 3 units left of x = 4 to 3 units right. Keep the height 8.",
  },
  retry: {
    prompt:
      "A graph consists of segments joining (0, 3), (2, 8) and (5, 3). Does reflection across x = 2 preserve the graph?",
    choices: ["Yes", "No"],
    answer: "No",
    explanation:
      "The endpoints are 2 and 3 units from the line. They cannot reflect onto each other.",
  },
  returnTask: {
    prompt:
      "A broken line starts at (1, −2) and turns at (5, 6). Which endpoint gives two segments symmetric about x = 5?",
    choices: ["(9, 2)", "(9, −2)", "(6, −2)"],
    answer: "(9, −2)",
    choiceChecks: {
      "(9, 2)": "Does a vertical mirror line change the height?",
      "(6, −2)": "How far is the first input from the mirror line?",
    },
    explanation: "Move 4 units right from x = 5 and keep the original height −2.",
  },
};
const direction: Recovery = {
  title: "Read the sign of a segment slope",
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt: "A segment joins (1, −9) to (4, −3). What is its slope?",
    choices: ["−2", "2", "6"],
    answer: "2",
    explanation:
      "The rise is −3 − (−9) = 6. The run is 3. The slope is positive even below the axis.",
  },
  retry: {
    prompt: "A segment joins (−2, 7) to (1, 7). What is the sign of its slope?",
    choices: ["Positive", "Negative", "Zero"],
    answer: "Zero",
    explanation: "Both heights equal 7. A horizontal segment has zero rise.",
  },
  returnTask: {
    prompt: "Read a segment from (−5, 11) to (2, 4). What is the sign of its slope?",
    choices: ["Negative", "Zero", "Positive"],
    answer: "Negative",
    choiceChecks: {
      Zero: "Do the two endpoints have equal heights?",
      Positive: "Does the graph rise just because both heights are above the axis?",
    },
    explanation: "The segment falls by 7 as the input increases by 7. Its slope is −1.",
  },
};
const change: Recovery = {
  title: "Find the signed output change over one unit",
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt:
      "A line passes through (2, −4) and (3, 3). What is the signed change over this unit step?",
    choices: ["−1", "−7", "7"],
    answer: "7",
    explanation: "Subtract the first output from the second. The rise is 3 − (−4) = 7.",
  },
  retry: {
    prompt: "The segment from (4, −1) to (5, −9) spans one unit. What is the output change?",
    choices: ["−8", "8", "−9"],
    answer: "−8",
    explanation: "The change is −9 − (−1) = −8. The negative sign indicates a fall.",
  },
  returnTask: {
    prompt:
      "A graph passes through (0, 7), (1, 4) and (2, −1). Find the signed change on the second unit step.",
    choices: ["−3", "−5", "−8"],
    answer: "−5",
    choiceChecks: {
      "−3": "Which two coordinates bound the second step?",
      "−8": "Did you use just one step or the whole interval?",
    },
    explanation: "Use the outputs at 1 and 2. Subtract to get −1 − 4 = −5.",
  },
};
const trend: Recovery = {
  title: "Compare two signed slopes",
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt:
      "A graph connects (0, 8), (1, 2) and (2, 0) with straight segments. How does the slope change?",
    choices: ["It increases", "It decreases", "It stays constant"],
    answer: "It increases",
    explanation: "The slopes are −6 and −2. The graph still falls, but −2 is greater than −6.",
  },
  retry: {
    prompt:
      "A graph rises 5 units over a run of 1 and then rises 6 over a run of 2. Which slope is larger?",
    choices: ["Second", "First", "Equal"],
    answer: "First",
    explanation: "Divide rise by run. The first slope is 5 and the next is 3.",
  },
  returnTask: {
    prompt:
      "A line segment falls 4 units over a run of 2. The next falls 3 units over a run of 1. What happens to the slope?",
    choices: ["Increases", "Stays constant", "Decreases"],
    answer: "Decreases",
    choiceChecks: {
      Increases: "What is the change per unit for each segment?",
      "Stays constant": "Do all downward segments have equal slopes?",
    },
    explanation: "The first slope is −2. The second is −3. The signed slope gets smaller.",
  },
};
const bend: Recovery = {
  title: "Connect changing slopes to concavity",
  earlierLesson: "AP Precalculus, Topic 1.1",
  step: {
    prompt:
      "A smooth curve falls but becomes less steep. Its slope increases throughout the interval. Which shape fits?",
    choices: ["Concave down", "Concave up", "Straight"],
    answer: "Concave up",
    explanation: "Increasing slopes give upward concavity, even when the graph falls.",
  },
  retry: {
    prompt: "A smooth curve rises with a steadily decreasing positive slope. How does it bend?",
    choices: ["Concave up", "Concave down", "Straight"],
    answer: "Concave down",
    explanation:
      "Decreasing slopes give downward concavity. Positive slopes mean the graph still rises.",
  },
  returnTask: {
    prompt:
      "A parachutist loses height. The signed rate increases steadily from −30 to −6 meters per second. How does the height graph bend?",
    choices: ["Concave up", "Straight", "Concave down"],
    answer: "Concave up",
    choiceChecks: {
      Straight: "Would a straight line have different slopes at its two ends?",
      "Concave down": "Which quantity determines the bend, the slope or its change?",
    },
    explanation:
      "The slope becomes less negative throughout the descent. Increasing slopes give upward concavity.",
  },
};
const crossings: Recovery = {
  title: "Locate graph crossings of the horizontal axis",
  earlierLesson: "Integrated Math 1, Lesson 3.4",
  step: {
    prompt:
      "A straight segment joins (−6, 3) and (2, −3). At what input does it cross the horizontal axis?",
    choices: ["0", "−4", "−2"],
    answer: "−2",
    explanation:
      "The heights are opposites. The zero lies halfway between the inputs, at (−6 + 2)/2 = −2.",
  },
  retry: {
    prompt:
      "A straight segment joins (2, −4) to (8, 4). Which point is the intercept on the input axis?",
    choices: ["(5, 0)", "(0, 5)", "(3, 0)"],
    answer: "(5, 0)",
    explanation: "Half the run is 3. Add 3 to the first input 2 to locate the zero.",
  },
  returnTask: {
    prompt:
      "A graph joins (−7, −2), (−1, 2) and (3, −2) with straight segments. What are the two zeros?",
    choices: ["−7 and 3", "−4 and 1", "−2 and 2"],
    answer: "−4 and 1",
    choiceChecks: {
      "−7 and 3": "Are the heights at the endpoints zero?",
      "−2 and 2": "Are you reading the input coordinates or the output values?",
    },
    explanation: "Each segment has opposite endpoint heights. The midpoint inputs are −4 and 1.",
  },
};
const signs: Recovery = {
  title: "Use the horizontal axis for sign intervals",
  earlierLesson: "Integrated Math 1, Lesson 3.4",
  step: {
    prompt: "A segment joins (−4, 5) to (1, 0). Where is the output positive?",
    choices: ["[−4, 1)", "(−4, 1)", "[−4, 1]"],
    answer: "[−4, 1)",
    explanation: "Include the positive height at −4. Exclude the zero at 1.",
  },
  retry: {
    prompt:
      "A graph lies strictly below the axis between zeros 2 and 7. On [2, 7], where is it negative?",
    choices: ["[2, 7]", "(2, 7)", "(2, 7]"],
    answer: "(2, 7)",
    explanation: "Both endpoints have output zero. Neither belongs to the negative interval.",
  },
  returnTask: {
    prompt:
      "A graph on [0, 8] has zeros at 2 and 6. It is positive between them and negative everywhere else except at the zeros. Where is it negative?",
    choices: ["(2, 6)", "[0, 2] ∪ [6, 8]", "[0, 2) ∪ (6, 8]"],
    answer: "[0, 2) ∪ (6, 8]",
    choiceChecks: {
      "(2, 6)": "Which side of the axis contains the middle portion?",
      "[0, 2] ∪ [6, 8]": "Can a zero also have a strictly negative output?",
    },
    explanation:
      "Exclude the two crossings. Keep the domain endpoints because both have negative outputs.",
  },
};

export function graphsRecovery(row: number, part: string): Recovery | undefined {
  if (row === 42) {
    if (part === "turn" || part === "end") return elapsed;
    if (part === "zero") return zero;
    if (part === "symmetry") return symmetry;
  }
  if (row === 853 && ["first", "second", "third", "fourth"].includes(part)) return direction;
  if (row === 854) {
    if (part === "first" || part === "second") return change;
    if (part === "trend") return trend;
    if (part === "curve") return bend;
  }
  if (row === 855) {
    if (part === "lower" || part === "upper") return crossings;
    if (part === "positive" || part === "negative") return signs;
  }
  return undefined;
}
