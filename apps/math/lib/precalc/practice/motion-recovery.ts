import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { circleRecovery } from "./circle-recovery";
import { tailsRecovery } from "./tails-recovery";
type Recovery = Omit<LessonCheck, "entry">;
const linear: Recovery = {
  title: "Substitute a negative input in the horizontal rule",
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "For f(t) = 6 − 3t, find f(−2).",
    choices: ["0", "12", "−12"],
    answer: "12",
    explanation: "Multiply −3 by −2 to get 6. Add 6.",
  },
  retry: {
    prompt: "For g(t) = 8 + 2t, find g(−3).",
    choices: ["2", "14", "−2"],
    answer: "2",
    explanation: "Twice −3 is −6. Add it to 8.",
  },
  returnTask: {
    prompt: "A point has x = 5 − 4t. Find its horizontal coordinate at t = −3.",
    choices: ["−7", "7", "17"],
    answer: "17",
    explanation: "Subtract 4(−3) from 5. This adds 12.",
    choiceChecks: {
      "7": "Which value do you subtract from 5?",
      "−7": "What sign does the product of −4 and −3 have?",
    },
  },
};
const square: Recovery = {
  title: "Square the entire input before finding the height",
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "What is (−3)²?",
    choices: ["−9", "9", "6"],
    answer: "9",
    explanation: "Multiply −3 by itself. Two negative factors give a positive product.",
  },
  retry: {
    prompt: "What is 7 − t² at t = −2?",
    choices: ["3", "11", "25"],
    answer: "3",
    explanation: "The square is 4. Subtract 4 from 7.",
  },
  returnTask: {
    prompt: "A curve has y = 3 + t². Find the height at t = −4.",
    choices: ["−13", "1", "19"],
    answer: "19",
    explanation: "Add the square of −4 to 3.",
    choiceChecks: {
      "1": "Does the exponent apply to the sum or to the input?",
      "−13": "What is the sign of a square?",
    },
  },
};
const order: Recovery = {
  title: "Read horizontal travel in increasing parameter order",
  earlierLesson: "AP Precalculus, Topic 4.1",
  step: {
    prompt:
      "At t = 0 the point is (3, 5). At t = 1 it is (1, 7). Which way is the horizontal displacement?",
    choices: ["Right", "Left", "None"],
    answer: "Left",
    explanation: "The horizontal coordinate fell from 3 to 1.",
  },
  retry: {
    prompt:
      "In time order, the points are (−6, 4) and (−2, 1). Which way is the horizontal displacement?",
    choices: ["Right", "Left", "None"],
    answer: "Right",
    explanation: "The first coordinate increased by 4.",
  },
  returnTask: {
    prompt:
      "A path goes through (8, 1) at t = 2 and (11, −3) at t = −1. Which way is the net horizontal displacement as time increases?",
    choices: ["None", "Right", "Left"],
    answer: "Left",
    explanation: "Start at t = −1. The first coordinate falls from 11 to 8.",
    choiceChecks: {
      None: "Are the two first coordinates equal?",
      Right: "Which time comes first?",
    },
  },
};
const bounds: Recovery = {
  title: "Carry open and closed ends through the coordinate table",
  earlierLesson: "Integrated Math 1, Lesson 6.3",
  step: {
    prompt: "For −2 ≤ u < 4, which end gets an open circle?",
    choices: ["−2", "4", "Both"],
    answer: "4",
    explanation: "The strict upper inequality excludes 4.",
  },
  retry: {
    prompt: "Which interval includes 2 but excludes 9 and contains every point between?",
    choices: ["[2, 9)", "(2, 9]", "[2, 9]"],
    answer: "[2, 9)",
    explanation: "Use a square bracket at the included end.",
  },
  returnTask: {
    prompt: "On 0 < t ≤ 2, x = 7 − 2t. What is the x interval?",
    choices: ["(3, 7]", "[3, 7]", "[3, 7)"],
    answer: "[3, 7)",
    explanation:
      "The included time 2 gives the smaller x. Time zero would give 7, but is excluded.",
    choiceChecks: {
      "(3, 7]": "Which end comes from the included time?",
      "[3, 7]": "Does the time interval include zero?",
    },
  },
};
const solve: Recovery = {
  title: "Isolate the parameter before substitution",
  earlierLesson: "Integrated Math 1, Lesson 2.7",
  step: {
    prompt: "Solve u = 9 − t for t.",
    choices: ["u − 9", "9 − u", "u + 9"],
    answer: "9 − u",
    explanation: "Add t and subtract u on both sides.",
  },
  retry: {
    prompt: "Solve w = 4 + 3t for t.",
    choices: ["(w − 4)/3", "w − 4/3", "(w + 4)/3"],
    answer: "(w − 4)/3",
    explanation: "Subtract 4, then divide the entire difference by 3.",
  },
  returnTask: {
    prompt: "If x = 6 − 5t, what replaces t in y = t²?",
    choices: ["(x − 6)/5", "(6 − x)/5", "6 − x/5"],
    answer: "(6 − x)/5",
    explanation: "First isolate 5t = 6 − x. Divide both sides by 5.",
    choiceChecks: {
      "(x − 6)/5": "What sign multiplies the parameter?",
      "6 − x/5": "Which terms must you divide by 5?",
    },
  },
};
const time: Recovery = {
  title: "Solve the horizontal equation for the crossing time",
  earlierLesson: "Integrated Math 1, Lesson 2.3",
  step: {
    prompt: "If 3t − 12 = 0, what is t?",
    choices: ["4", "−4", "12"],
    answer: "4",
    explanation: "Add 12. Divide both sides by 3.",
  },
  retry: {
    prompt: "At what t is 15 − 5t zero?",
    choices: ["−3", "5", "3"],
    answer: "3",
    explanation: "Solve 5t = 15 to get 3.",
  },
  returnTask: {
    prompt: "A point moves with x = 8t − 20. When does x reach zero?",
    choices: ["−2.5", "2.5", "20"],
    answer: "2.5",
    explanation: "Solve 8t = 20. Divide 20 by 8.",
    choiceChecks: {
      "20": "Which coefficient multiplies t?",
      "−2.5": "Which sign results when you add 20 to zero?",
    },
  },
};
const pair: Recovery = {
  title: "Use one time for both coordinates of a crossing",
  earlierLesson: "AP Precalculus, Topic 4.1",
  step: {
    prompt: "For (x, y) = (t − 3, 2t), which point occurs at t = 3?",
    choices: ["(0, 0)", "(0, 6)", "(3, 6)"],
    answer: "(0, 6)",
    explanation: "Use 3 in both rules. The first output is zero and the second is 6.",
  },
  retry: {
    prompt: "For (x, y) = (5t, 2 − t), y reaches zero at t = 2. What is x then?",
    choices: ["0", "5", "10"],
    answer: "10",
    explanation: "Use 2 for the input to the horizontal rule.",
  },
  returnTask: {
    prompt: "At t = 4 the point (3t − 12, t(6 − t)) is on the y-axis. Which position is this?",
    choices: ["(0, 8)", "(0, 0)", "(0, 2)"],
    answer: "(0, 8)",
    explanation: "The horizontal coordinate is zero. The vertical coordinate is 4(6 − 4) = 8.",
    choiceChecks: {
      "(0, 0)": "Which quantity is zero at the crossing, the time or the horizontal coordinate?",
      "(0, 2)": "What multiplies the factor 6 − t?",
    },
  },
};
const ground: Recovery = {
  title: "Distinguish the launch root from the landing root",
  earlierLesson: "AP Precalculus, Topic 1.5",
  step: {
    prompt: "Which values make t(5 − t) zero?",
    choices: ["0 only", "5 only", "0 and 5"],
    answer: "0 and 5",
    explanation: "A zero in either factor makes the product zero.",
  },
  retry: {
    prompt: "Solve 4t(8 − 2t) = 0 for positive time.",
    choices: ["0", "4", "8"],
    answer: "4",
    explanation: "Use 8 − 2t = 0 because the first root is zero.",
  },
  returnTask: {
    prompt: "If height is 3t(9 − 3t), when after launch is it zero?",
    choices: ["3", "0", "9"],
    answer: "3",
    explanation: "Set the second factor to zero and divide 9 by 3.",
    choiceChecks: {
      "0": "Which root gives the launch time?",
      "9": "What coefficient of t do you use in the second factor?",
    },
  },
};
const maximum: Recovery = {
  title: "Read maximum height from the vertex",
  earlierLesson: "Integrated Math 3, Lesson 1.1",
  step: {
    prompt: "A downward parabola has vertex (2, 7). What is the greatest output?",
    choices: ["2", "7", "0"],
    answer: "7",
    explanation: "Read the second coordinate of the highest point.",
  },
  retry: {
    prompt: "A downward parabola crosses the time axis at 0 and 10. At what time is its peak?",
    choices: ["10", "0", "5"],
    answer: "5",
    explanation: "The axis of symmetry lies halfway between the two roots.",
  },
  returnTask: {
    prompt: "The flight graph y = 4t(6 − t) has roots 0 and 6. What is its greatest height?",
    choices: ["36", "3", "0"],
    answer: "36",
    explanation: "At the midpoint t = 3 the height is 4(3)(3) = 36.",
    choiceChecks: {
      "0": "What happens between the two zeros?",
      "3": "Did you give the time or the height?",
    },
  },
};
const simultaneous: Recovery = {
  title: "Compare both coordinates at a single time",
  earlierLesson: "AP Precalculus, Topic 4.1",
  step: {
    prompt: "A point is (2, 4) at t = 1 and (4, 2) at t = 2. Does either row give (2, 2)?",
    choices: ["Yes", "No"],
    answer: "No",
    explanation: "The matching coordinates belong to different times.",
  },
  retry: {
    prompt: "At t = 3, the point is (t − 3, 3t). Does it meet (0, 9) then?",
    choices: ["Yes", "No"],
    answer: "Yes",
    explanation: "Both coordinates match in the same row.",
  },
  returnTask: {
    prompt: "The position is (t − 2, 3t). Does it ever equal (0, 9)?",
    choices: ["Yes, at 2", "Yes, at 3", "No"],
    answer: "No",
    explanation: "The first coordinate requires time 2. The second requires time 3.",
    choiceChecks: {
      "Yes, at 2": "What is the second coordinate at time 2?",
      "Yes, at 3": "What is the first coordinate at time 3?",
    },
  },
};
const rate: Recovery = {
  title: "Divide each signed displacement by elapsed time",
  earlierLesson: "AP Precalculus, Topic 1.3",
  step: {
    prompt: "From t = 2 to t = 7, the output changes from 9 to −1. What is the average rate?",
    choices: ["−10", "2", "−2"],
    answer: "−2",
    explanation: "Divide −10 by the elapsed time 5.",
  },
  retry: {
    prompt: "From t = 3 to t = 5, the output changes from −7 to 1. What is its average rate?",
    choices: ["4", "8", "−4"],
    answer: "4",
    explanation: "Subtract −7 from 1. Divide by 2.",
  },
  returnTask: {
    prompt:
      "At times 1 and 4 the positions are (2, 7) and (8, 1). What are the horizontal and vertical average rates, in order?",
    choices: ["(6, −6)", "(2, −2)", "(2, 2)"],
    answer: "(2, −2)",
    explanation: "The changes are 6 and −6. Divide each by 3.",
    choiceChecks: {
      "(6, −6)": "What is the elapsed time?",
      "(2, 2)": "Did the vertical coordinate increase or decrease?",
    },
  },
};
const vertical: Recovery = {
  title: "Test the horizontal change before dividing",
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt: "What is the horizontal change from (5, −2) to (5, 4)?",
    choices: ["6", "5", "0"],
    answer: "0",
    explanation: "Subtract the first coordinates to get 5 − 5.",
  },
  retry: {
    prompt: "What is the slope through (−4, 2) and (−4, 9)?",
    choices: ["Undefined", "0", "7"],
    answer: "Undefined",
    explanation: "The rise is 7. The run is zero, so the quotient is undefined.",
  },
  returnTask: {
    prompt:
      "On one interval the endpoints are (3, 1) and (3, 1). On another they are (−2, 4) and (5, 4). Classify the two secants in order.",
    choices: [
      "Vertical, then horizontal",
      "No unique secant, then horizontal",
      "No unique secant, then vertical",
    ],
    answer: "No unique secant, then horizontal",
    explanation:
      "The first interval starts and ends at the same point. One point does not determine a unique line. The second pair has zero rise and nonzero run, so the line has zero slope.",
    choiceChecks: {
      "Vertical, then horizontal": "Do the first two positions have different heights?",
      "No unique secant, then vertical": "Which coordinate changes in the second interval?",
    },
  },
};
const visit: Recovery = {
  title: "Compare each visit with the next point in time order",
  earlierLesson: "AP Precalculus, Topic 4.1",
  step: {
    prompt: "From (3, 4) to (2, 6), how do the coordinates change?",
    choices: ["Left and up", "Right and up", "Left and down"],
    answer: "Left and up",
    explanation: "The x value drops and the y value rises.",
  },
  retry: {
    prompt:
      "A path visits (1, 3), (2, 2), (1, 3), (4, 5) in order. What motion follows the second visit to (1, 3)?",
    choices: ["Right and down", "Left and up", "Right and up"],
    answer: "Right and up",
    explanation: "The next point is (4, 5). Both coordinates increase.",
  },
  returnTask: {
    prompt:
      "A path joins (2, 1), (1, 0), (2, 1), (5, 3) in order. How do the departures from (2, 1) compare?",
    choices: ["Both right and up", "Left and down, then right and up", "Both left and down"],
    answer: "Left and down, then right and up",
    explanation: "The first departure goes toward (1, 0). The second goes toward (5, 3).",
    choiceChecks: {
      "Both right and up": "Which point follows the first visit?",
      "Both left and down": "Which point follows the later visit?",
    },
  },
};
const velocity: Recovery = {
  title: "Convert segment displacement into two constant rates",
  earlierLesson: "AP Precalculus, Topic 4.3",
  step: {
    prompt: "A segment goes from (−2, 5) to (10, 1). What are the signed changes in x and y?",
    choices: ["(8, 6)", "(12, −4)", "(−12, 4)"],
    answer: "(12, −4)",
    explanation: "Subtract each start value from its end value.",
  },
  retry: {
    prompt:
      "At constant speed on a segment, the displacement is (9, −6) over 3 seconds. What are the rates?",
    choices: ["(3, −2)", "(9, −6)", "(3, 2)"],
    answer: "(3, −2)",
    explanation: "Divide each displacement by 3 seconds.",
  },
  returnTask: {
    prompt:
      "Travel at constant speed on a segment from (4, 2) to (−4, 14) in 4 seconds. What are the coefficients of t in x and y?",
    choices: ["(−8, 12)", "(2, −3)", "(−2, 3)"],
    answer: "(−2, 3)",
    explanation: "The displacement is (−8, 12). Divide both components by 4.",
    choiceChecks: {
      "(−8, 12)": "How many seconds does the full displacement take?",
      "(2, −3)": "Which endpoint do you subtract from the other?",
    },
  },
};
const radius: Recovery = {
  title: "Distinguish radius from squared radius in a circle equation",
  earlierLesson: "Integrated Math 2, Lesson 5.7",
  step: {
    prompt: "A circle has radius 7. What is the right side of its standard equation?",
    choices: ["7", "14", "49"],
    answer: "49",
    explanation: "The right side equals the square of the radius.",
  },
  retry: {
    prompt: "What is the radius of (x + 3)² + (y − 4)² = 36?",
    choices: ["6", "36", "3"],
    answer: "6",
    explanation: "Take the positive square root of 36.",
  },
  returnTask: {
    prompt:
      "For (x − 5)² + (y + 1)² = 81, what positive factor multiplies cosine in the usual circle model?",
    choices: ["81", "9", "5"],
    answer: "9",
    explanation: "The cosine multiplier is the radius. Its square is 81.",
    choiceChecks: {
      "5": "Does the horizontal center set the radius?",
      "81": "What quantity appears on the right side of the standard equation?",
    },
  },
};
const angle: Recovery = {
  title: "Locate the starting ray from its unit circle coordinates",
  earlierLesson: "AP Precalculus, Topic 3.2",
  step: {
    prompt: "Where does an angle of π end on the unit circle?",
    choices: ["(0, 1)", "(−1, 0)", "(1, 0)"],
    answer: "(−1, 0)",
    explanation: "A half turn from the right points left.",
  },
  retry: {
    prompt: "Which angle in [0, 2π) gives cosine 1 and sine 0?",
    choices: ["0", "π", "π/2"],
    answer: "0",
    explanation: "The ray points right along the positive horizontal axis.",
  },
  returnTask: {
    prompt:
      "The circle has center (4, 5). A point starts at (1, 5). Find its starting angle in [0, 2π) measured counterclockwise from the right.",
    choices: ["0", "π/2", "π"],
    answer: "π",
    explanation: "The starting offset is (−3, 0), which points left.",
    choiceChecks: {
      "0": "Is the point to the left or right of the center?",
      "π/2": "Is there a vertical displacement from the center?",
    },
  },
};
const angular: Recovery = {
  title: "Compute signed angle change per second",
  earlierLesson: "AP Precalculus, Topic 1.3",
  step: {
    prompt:
      "An angle decreases from 3π to π in 4 seconds. What is its average rate in radians per second?",
    choices: ["π/2", "−π/2", "−2π"],
    answer: "−π/2",
    explanation: "Divide the signed change −2π by 4.",
  },
  retry: {
    prompt:
      "A counterclockwise half turn takes 5 seconds. Find the average angular rate in radians per second.",
    choices: ["π/5", "2π/5", "−π/5"],
    answer: "π/5",
    explanation: "The signed angular change is π. Divide by 5.",
  },
  returnTask: {
    prompt:
      "A clockwise quarter turn takes 3 seconds at constant speed. Which coefficient of t gives the signed angle change in radians?",
    choices: ["π/6", "−π/2", "−π/6"],
    answer: "−π/6",
    explanation: "Divide the signed angle −π/2 by the duration 3.",
    choiceChecks: {
      "π/6": "What sign describes clockwise rotation?",
      "−π/2": "How many seconds does the turn take?",
    },
  },
};
const final: Recovery = {
  title: "Evaluate both position rules at the final parameter",
  earlierLesson: "AP Precalculus, Topic 4.1",
  step: {
    prompt: "For (2 cos t, 2 sin t), find the position at t = π/2.",
    choices: ["(2, 0)", "(0, 2)", "(0, 1)"],
    answer: "(0, 2)",
    explanation: "Cosine is zero and sine is one. Multiply each by 2.",
  },
  retry: {
    prompt: "For (1 + 4 cos t, 2 + 4 sin t), find the point at t = π.",
    choices: ["(−3, 2)", "(−4, 0)", "(5, 2)"],
    answer: "(−3, 2)",
    explanation: "Add the offset (−4, 0) to the center (1, 2).",
  },
  returnTask: {
    prompt: "For (2 + 3 cos(πt/4), 4 + 3 sin(πt/4)), find the endpoint at t = 6.",
    choices: ["(2, 7)", "(0, −3)", "(2, 1)"],
    answer: "(2, 1)",
    explanation: "Use angle 3π/2 in both rules. Add (0, −3) to (2, 4).",
    choiceChecks: {
      "(2, 7)": "Which sign does sine have at the final angle?",
      "(0, −3)": "Which center must you add to the displacement?",
    },
  },
};
const checks: Record<number, Record<string, Recovery | undefined>> = {
  927: { x: linear, y: square, direction: order, domain: bounds, rule: solve },
  928: {
    axis: tailsRecovery(873, "intercept"),
    time,
    height: pair,
    landing: ground,
    position: pair,
    peak: maximum,
    collision: simultaneous,
  },
  929: {
    horizontal: rate,
    vertical: rate,
    slope: circleRecovery(942, "slope"),
    upright: vertical,
    first: visit,
    second: visit,
  },
  930: { vx: velocity, vy: velocity, radius, start: angle, omega: angular, end: final },
};
export function motionRecovery(row: number, part: string): Recovery | undefined {
  const group = checks[row];
  return group && Object.hasOwn(group, part) ? group[part] : undefined;
}
