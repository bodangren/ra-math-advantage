import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "../lesson-checks";

type Recovery = Omit<LessonCheck, "entry">;

const pointwise: Recovery = {
  title: "Calculate the slope inside a straight segment",
  earlierLesson: lessonChecks["1.2"][1].earlierLesson,
  step: lessonChecks["1.2"][1].step,
  retry: lessonChecks["1.2"][1].retry,
  returnTask: {
    prompt:
      "Join (0, 9), (4, 1) and (6, 7) in order with straight segments. What is the rate at x = 3?",
    choices: ["3", "−8", "−2"],
    answer: "−2",
    choiceChecks: {
      "3": "Which segment contains the input 3, the first or the second?",
      "−8": "What horizontal width goes with the vertical change of −8?",
    },
    explanation:
      "The input 3 lies inside the first segment. Its slope is (1 − 9)/(4 − 0) = −2. The next segment has a different slope.",
  },
};

const ranking: Recovery = {
  title: "Rank signed slopes at marked inputs",
  earlierLesson: lessonChecks["1.2"][5].earlierLesson,
  step: lessonChecks["1.2"][5].step,
  retry: lessonChecks["1.2"][5].retry,
  returnTask: lessonChecks["1.2"][5].returnTask,
};

const average: Recovery = {
  title: "Divide the output change by the interval width",
  earlierLesson: lessonChecks["1.3"][1].earlierLesson,
  step: lessonChecks["1.3"][1].step,
  retry: lessonChecks["1.3"][1].retry,
  returnTask: lessonChecks["1.2"][0].returnTask,
};

const prediction: Recovery = {
  title: "Work backward from a pattern in rates",
  earlierLesson: "AP Precalculus, Topic 1.3",
  step: {
    prompt:
      "Average rates on consecutive intervals of equal width increase by 3 each time. One rate is −4. What was the preceding rate?",
    choices: ["−1", "−7", "7"],
    answer: "−7",
    explanation: "Subtract the change to move back one step. The preceding rate was −4 − 3 = −7.",
  },
  retry: {
    prompt: "The average rate on [−3, 0] is −4. If f(0) = 5, what is f(−3)?",
    choices: ["17", "−7", "9"],
    answer: "17",
    explanation:
      "The total change is −4 × 3 = −12. Subtract it from the final output to get 5 − (−12) = 17.",
  },
  returnTask: {
    prompt:
      "A quadratic has values 14, 20 and 22 at inputs 0, 2 and 4. What is the value at input −2?",
    choices: ["10", "24", "4", "8"],
    answer: "4",
    choiceChecks: {
      "10": "Try 10 before 14, 20 and 22. Are the second differences equal?",
      "24": "When you work backward from 14, should you add or subtract the preceding forward change?",
      "8": "Would placing 8 before 14 give the same second difference on both sets of three points?",
    },
    explanation:
      "The rates are 3 and 1. They decrease by 2 per interval, so the preceding rate was 5. Subtract 5 × 2 from 14 to get 4.",
  },
};

const model: Recovery = {
  title: "Test the model on every interval",
  earlierLesson: "AP Precalculus, Topic 1.3",
  step: {
    prompt:
      "The average rates on three consecutive equal intervals are −3, −3 and −3. Which model fits the four endpoint samples?",
    choices: ["Quadratic", "Neither", "Linear"],
    answer: "Linear",
    explanation: "The same slope connects every pair of consecutive samples. A line fits them all.",
  },
  retry: {
    prompt:
      "The average rates on four consecutive equal intervals are 7, 3, −1 and −5. Which model fits the five endpoint samples?",
    choices: ["Quadratic", "Linear", "Neither"],
    answer: "Quadratic",
    explanation:
      "The changes are all −4. A constant nonzero change in rate over equal steps gives a quadratic fit.",
  },
  returnTask: {
    prompt:
      "At inputs 0, 2, 4, 6 and 8, the outputs are 2, 4, 10, 20 and 30. Which model fits all five samples exactly?",
    choices: ["Linear", "Neither", "Quadratic"],
    answer: "Neither",
    choiceChecks: {
      Linear: "Compare the first two output changes. Are they equal for these equal input steps?",
      Quadratic:
        "Subtract consecutive output changes. Does the last second difference match the first?",
    },
    explanation:
      "The rates are 1, 3, 5 and 5. They vary, so a line fails. The changes are 2, 2 and 0, so a quadratic fails too.",
  },
};

const concavity: Recovery = {
  title: "Check the quadratic fit before stating concavity",
  earlierLesson: lessonChecks["1.4"][3].earlierLesson,
  step: lessonChecks["1.4"][3].step,
  retry: lessonChecks["1.4"][3].retry,
  returnTask: {
    prompt:
      "The average rates on consecutive equal intervals are 1, 3, 5 and 6. Which conclusion is valid for a quadratic model through all the endpoint samples?",
    choices: ["Concave up", "No quadratic fits", "Concave down"],
    answer: "No quadratic fits",
    choiceChecks: {
      "Concave up": "The rates rise, but do they rise by the same amount on every equal interval?",
      "Concave down":
        "What would the changes between consecutive rates look like for a downward-opening quadratic?",
    },
    explanation:
      "The changes in rate are 2, 2 and 1. A quadratic requires a constant nonzero change. Rising sample rates alone cannot establish the shape between samples.",
  },
};

const velocity: Recovery = {
  title: "Calculate signed displacement per second",
  earlierLesson: "AP Precalculus, Topic 1.2",
  step: {
    prompt: "A cart moves from position 2 m to position −7 m. What is its signed displacement?",
    choices: ["9 m", "−5 m", "−9 m"],
    answer: "−9 m",
    explanation:
      "Subtract the initial position from the final position. The change is −7 − 2 = −9 m.",
  },
  retry: {
    prompt:
      "A position graph has points (3, 9) and (7, −1). Time is in seconds on the horizontal axis. How much time elapsed between the points?",
    choices: ["7 s", "4 s", "10 s"],
    answer: "4 s",
    explanation: "Subtract the start time from the end time. The interval lasts 7 − 3 = 4 seconds.",
  },
  returnTask: {
    prompt: "A robot is at 8 m at time 5 s and at −10 m at time 11 s. Find its average velocity.",
    choices: ["−3 m/s", "3 m/s", "−18 m/s"],
    answer: "−3 m/s",
    choiceChecks: {
      "3 m/s": "Which position is later, 8 m or −10 m? What sign does the change have?",
      "−18 m/s": "Does −18 measure a position change or a change per second?",
    },
    explanation: "The displacement is −10 − 8 = −18 m. Divide by 11 − 5 = 6 seconds to get −3 m/s.",
  },
};

const sign: Recovery = {
  title: "Use the direction of position change",
  earlierLesson: lessonChecks["1.4"][4].earlierLesson,
  step: lessonChecks["1.4"][4].step,
  retry: lessonChecks["1.4"][4].retry,
  returnTask: {
    prompt:
      "A cart starts at position −15 m and ends at position −4 m after 3 seconds. What is the sign of its average velocity?",
    choices: ["Negative", "Zero", "Positive"],
    answer: "Positive",
    choiceChecks: {
      Negative: "On a number line, is −4 to the left or right of −15?",
      Zero: "Does the final position equal the initial position?",
    },
    explanation:
      "The position increases by 11 m. The time interval is positive, so the average velocity is positive even though both positions are negative.",
  },
};

const trend: Recovery = {
  title: "Compare consecutive signed velocities",
  earlierLesson: "AP Precalculus, Topic 1.3",
  step: {
    prompt: "The average velocity changes from −8 m/s to −5 m/s. How does its signed value change?",
    choices: ["Increases", "Decreases", "Stays constant"],
    answer: "Increases",
    explanation: "On a number line, −5 is to the right of −8. The change is +3 m/s.",
  },
  retry: {
    prompt: "Two consecutive average rates are −2 and −6. What happens to the signed rate?",
    choices: ["Increases", "Decreases", "Stays constant"],
    answer: "Decreases",
    explanation:
      "Subtract the first rate from the second. The change is −6 − (−2) = −4, so the rate decreases.",
  },
  returnTask: {
    prompt:
      "A robot has successive average velocities of −9, −7 and −4 m/s. What is the trend of these signed velocities?",
    choices: ["Constant", "Decreasing", "Increasing"],
    answer: "Increasing",
    choiceChecks: {
      Constant: "What is the change in velocity from −9 to −7? Does it vanish?",
      Decreasing: "As a negative velocity moves toward zero, what happens to its signed value?",
    },
    explanation:
      "The successive changes are +2 and +3 m/s. Both changes are positive, so the signed velocities increase.",
  },
};

const speed: Recovery = {
  title: "Compare speeds using absolute values",
  earlierLesson: "Integrated Math 1, Lesson 1.5",
  step: {
    prompt: "A robot moves at a constant velocity of −7 m/s. What is its speed?",
    choices: ["−7 m/s", "7 m/s", "0 m/s"],
    answer: "7 m/s",
    explanation: "Speed is the magnitude of velocity. The absolute value of −7 is 7.",
  },
  retry: {
    prompt:
      "A robot moves from −2 m to −14 m in 3 seconds without reversing. Find its average speed.",
    choices: ["4 m/s", "−4 m/s", "12 m/s"],
    answer: "4 m/s",
    explanation: "The distance is |−14 − (−2)| = 12 m. Divide by 3 seconds to get 4 m/s.",
  },
  returnTask: {
    prompt:
      "A cart moves at constant velocities of −10, −6 and −2 m/s over successive intervals. How do its speeds change?",
    choices: ["Increasing", "Constant", "Decreasing"],
    answer: "Decreasing",
    choiceChecks: {
      Increasing: "Compare the magnitudes of −10 and −6. Which gives the higher speed?",
      Constant: "Do the three velocities all have the same absolute value?",
    },
    explanation:
      "The absolute values are 10, 6 and 2. The speeds decrease while the signed velocities increase.",
  },
};

const local: Recovery = {
  title: "Locate interior peaks and valleys",
  earlierLesson: lessonChecks["1.4"][2].earlierLesson,
  step: lessonChecks["1.4"][2].step,
  retry: lessonChecks["1.4"][2].retry,
  returnTask: {
    prompt:
      "Join (0, 1), (2, 8), (6, 3) and (7, 12) in order with segments. Give the inputs of the interior local maximum and minimum, in that order.",
    choices: ["8 and 3", "2 and 6", "7 and 0"],
    answer: "2 and 6",
    choiceChecks: {
      "8 and 3": "Which coordinate tells you where a turning point occurs?",
      "7 and 0": "Do the two endpoints have neighboring segments on both sides?",
    },
    explanation:
      "The graph turns from rising to falling at x = 2. It turns from falling to rising at x = 6. Use the input coordinates of the turns.",
  },
};

const absolute: Recovery = {
  title: "Check endpoints, domain limits and tied extrema",
  earlierLesson: lessonChecks["1.4"][2].earlierLesson,
  step: {
    prompt:
      "Join (0, 0), (1, 5), (3, 2) and (4, 8) with consecutive line segments. Which point has the absolute maximum on [0, 4]?",
    choices: ["(4, 8)", "(1, 5)", "(3, 2)"],
    answer: "(4, 8)",
    explanation:
      "Include both endpoints. The height 8 at the right endpoint exceeds the local maximum of 5.",
  },
  retry: {
    prompt:
      "Join (1, −4), (3, 2), (5, −4) and (9, 3) with consecutive line segments. List every point at the absolute minimum on [1, 9].",
    choices: ["(5, −4) only", "(1, −4) only", "(1, −4) and (5, −4)"],
    answer: "(1, −4) and (5, −4)",
    explanation: "The least output is −4. Both the left endpoint and the interior valley reach it.",
  },
  returnTask: {
    prompt:
      "A graph joins (0, 11), (2, 7), (5, 1), (8, 7) and (10, 4) with consecutive line segments. On [2, 10], list every point at the absolute maximum.",
    choices: ["(0, 11) only", "(2, 7) and (8, 7)", "(8, 7) only"],
    answer: "(2, 7) and (8, 7)",
    choiceChecks: {
      "(0, 11) only": "Is the point with input 0 in the specified interval?",
      "(8, 7) only":
        "Compare the height at the included left endpoint with the height at x = 8. Do they tie?",
    },
    explanation:
      "The point (0, 11) lies outside the interval. The highest output in the interval is 7 at both x = 2 and x = 8.",
  },
};

export function ratesRecovery(row: number, part: string): Recovery | undefined {
  if (row === 859 || row === 862) {
    if (part === (row === 859 ? "order" : "least")) return ranking;
    if (/^rate[123]$/.test(part) || (row === 862 && part === "rate4")) return pointwise;
  }
  if (row === 864 || row === 865) {
    if (/^rate[1234]$/.test(part)) return average;
    if (row === 864 && part === "prediction") return prediction;
    if (row === 864 && part === "model") return model;
    if (row === 865 && part === "concavity") return concavity;
  }
  if (row === 866) {
    if (/^velocity[123]$/.test(part)) return velocity;
    if (part === "sign") return sign;
    if (part === "trend") return trend;
    if (part === "speed") return speed;
  }
  if (row === 640) {
    if (part === "local-maximum" || part === "local-minimum") return local;
    if (part === "absolute-maximum" || part === "absolute-minimum") return absolute;
  }
}
