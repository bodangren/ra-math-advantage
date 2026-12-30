import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { graphsRecovery } from "./graphs-recovery";
import { ratesRecovery } from "./rates-recovery";
type Recovery = Omit<LessonCheck, "entry">;
const wheel = "Integrated Math 3, Lesson 9.3";
const period: Recovery = {
  title: "Measure between consecutive peaks",
  earlierLesson: wheel,
  step: {
    prompt: "A sinusoid has consecutive peaks at times 2 and 9. What is its least period?",
    choices: ["7", "9", "11"],
    answer: "7",
    explanation: "Subtract the first peak time from the next one. The difference is 9 − 2 = 7.",
  },
  retry: {
    prompt: "A sinusoid has consecutive troughs at −3 and 5. What is its least period?",
    choices: ["2", "5", "8"],
    answer: "8",
    explanation: "The input increases by 5 − (−3) = 8 from one trough to the next.",
  },
  returnTask: {
    prompt:
      "A sinusoid reaches a peak at 4, the next trough at 9 and the next peak at 14. What is its least period?",
    choices: ["5", "10", "14"],
    answer: "10",
    explanation: "The two peaks mark a full cycle. The difference is 14 − 4 = 10.",
    choiceChecks: {
      "5": "Does the trough have the same height as the peak?",
      "14": "At what time did the measured cycle start?",
    },
  },
};
const equivalent: Recovery = {
  title: "Move a negative input forward by complete cycles",
  earlierLesson: wheel,
  step: {
    prompt:
      "The period of a motion is 6 seconds. Which time in [0, 6) has the same position in the cycle as −2?",
    choices: ["2", "4", "8"],
    answer: "4",
    explanation: "Add a complete cycle. The result is −2 + 6 = 4.",
  },
  retry: {
    prompt: "The period of a signal is 8 seconds. Move −19 into [0, 8) by adding whole cycles.",
    choices: ["5", "3", "−3"],
    answer: "5",
    explanation: "Add 24 seconds. Two cycles still leave the time negative.",
  },
  returnTask: {
    prompt: "The period of a signal is 7 seconds. Which time in [0, 7) matches −25 in the cycle?",
    choices: ["4", "10", "3"],
    answer: "3",
    explanation: "Add four cycles. The result is −25 + 28 = 3.",
    choiceChecks: {
      "4": "Does changing the sign of the time preserve the position in a cycle?",
      "10": "Which endpoint limits the allowed time?",
    },
  },
};
const value: Recovery = {
  title: "Read a signed height after a fraction of a turn",
  earlierLesson: wheel,
  step: {
    prompt:
      "A dot starts at the top of a wheel of radius 6. Measure height from the center with up positive. Find its height after half a turn.",
    choices: ["6", "0", "−6"],
    answer: "−6",
    explanation: "The dot is at the bottom. It is one radius below the center.",
  },
  retry: {
    prompt:
      "A dot starts at the bottom of a wheel of radius 8. Find its height relative to the center after a quarter turn.",
    choices: ["0", "8", "−8"],
    answer: "0",
    explanation: "The dot reaches a side point level with the center.",
  },
  returnTask: {
    prompt:
      "A dot starts at the bottom of a wheel of radius 5. After half a turn, how high is it relative to the center with up positive?",
    choices: ["10", "5", "−5"],
    answer: "5",
    explanation: "The dot ends one radius above the center.",
    choiceChecks: {
      "10": "Do you measure from the starting point or the center?",
      "−5": "Is the dot still below the center after half a turn?",
    },
  },
};
const pause: Recovery = {
  title: "Place the end of a stop on the time axis",
  earlierLesson: "Integrated Math 1, Lesson 3.6",
  step: {
    prompt: "A lift stops at time 3 for 2 seconds. At what time does the horizontal segment end?",
    choices: ["2", "3", "5"],
    answer: "5",
    explanation: "Start at 3 and add the duration of the stop.",
  },
  retry: {
    prompt:
      "A cyclist rests for 4 minutes after riding for 9 minutes. When does the flat part of the distance graph end?",
    choices: ["13", "9", "4"],
    answer: "13",
    explanation: "Add the riding time and the rest time to get 13 minutes.",
  },
  returnTask: {
    prompt:
      "A cart moves for 7 seconds, waits for 5 seconds and returns in 3 seconds. When does the flat part of the distance graph end?",
    choices: ["5", "12", "15"],
    answer: "12",
    explanation: "The wait starts at 7 and lasts 5 seconds. The cart moves again at 12.",
    choiceChecks: {
      "5": "When did the waiting time begin?",
      "15": "Does the return trip belong to the flat segment?",
    },
  },
};
const complete: Recovery = {
  title: "Use every stage of a repeating motion",
  earlierLesson: wheel,
  step: {
    prompt:
      "A piston rises for 2 seconds and falls for 3 seconds. It repeats immediately. How many seconds does one cycle take?",
    choices: ["5", "2", "3"],
    answer: "5",
    explanation: "Include both motions to reach the starting phase again.",
  },
  retry: {
    prompt:
      "A piston rises in 3 seconds, stops for 1 second and returns in 2 seconds. It repeats immediately. How many seconds does one cycle take?",
    choices: ["4", "6", "5"],
    answer: "6",
    explanation: "Add 3, 1 and 2. A stop uses time.",
  },
  returnTask: {
    prompt:
      "A cart rolls out for 4 seconds, waits for 2 seconds, rolls back for 3 seconds and waits for 1 second. It repeats immediately. How many seconds separate departures?",
    choices: ["7", "9", "10"],
    answer: "10",
    explanation: "Count both trips and both stops. The next departure follows the final wait.",
    choiceChecks: {
      "7": "How much time passes during the two stops?",
      "9": "Does the cart depart immediately after it returns?",
    },
  },
};
const repeat: Recovery = {
  title: "Shift one point to the next cycle",
  earlierLesson: wheel,
  step: {
    prompt:
      "The period of a wave is 4 seconds. A peak occurs at 3. Where is the corresponding peak one cycle later?",
    choices: ["7", "4", "12"],
    answer: "7",
    explanation: "Move the input ahead by one period. Add 4 to 3.",
  },
  retry: {
    prompt: "The period of a function is 6 units. Which point follows (2, 9) by exactly one cycle?",
    choices: ["(6, 9)", "(8, 9)", "(2, 15)"],
    answer: "(8, 9)",
    explanation: "Move the input from 2 to 8 and keep the same output.",
  },
  returnTask: {
    prompt: "The period of a graph is 9 units. Which point corresponds to (5, 3) one cycle later?",
    choices: ["(9, 3)", "(5, 12)", "(14, 3)"],
    answer: "(14, 3)",
    explanation: "Add 9 to the input 5. The output stays 3.",
    choiceChecks: {
      "(9, 3)": "Which input starts the shift?",
      "(5, 12)": "Which coordinate records the time in this horizontal shift?",
    },
  },
};

export function periodicRecovery(row: number, part: string): Recovery | undefined {
  if (row === 843) {
    if (part === "period") return period;
    if (part === "equivalent") return equivalent;
    if (part === "value") return value;
    if (part === "sign") return graphsRecovery(855, "positive");
    if (part === "trend") return graphsRecovery(853, "first");
    if (part === "rate") return graphsRecovery(854, "curve");
  }
  if (row === 910) {
    if (part === "turn") return graphsRecovery(42, "turn");
    if (part === "pause") return pause;
    if (part === "slope") return ratesRecovery(859, "rate1");
    if (part === "period") return complete;
    if (part === "repeat") return repeat;
  }
}
