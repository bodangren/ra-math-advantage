import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { tangentRecovery } from "./tangent-recovery";
type Recovery = Omit<LessonCheck, "entry">;
const radius: Recovery = {
  title: "Measure the distance from the origin",
  earlierLesson: "Integrated Math 1, Lesson 10.4",
  step: {
    prompt: "How far is (−6, 8) from (0, 0)?",
    choices: ["2", "10", "14"],
    answer: "10",
    explanation: "The sum of the squared changes is 36 + 64 = 100. Take its positive square root.",
  },
  retry: {
    prompt: "What is the distance from (0, 0) to (9, −12)?",
    choices: ["15", "3", "225"],
    answer: "15",
    explanation: "The squared changes total 225. A length is nonnegative, so take 15.",
  },
  returnTask: {
    prompt: "A circle centered at the origin passes through (−7, −24). What is its radius?",
    choices: ["31", "625", "25"],
    answer: "25",
    explanation: "The squared distance is 49 + 576 = 625. The radius is 25.",
    choiceChecks: {
      "31": "Does adding the two leg lengths give the straight distance?",
      "625": "Does the sum of squares give a length or its square?",
    },
  },
};
const sine: Recovery = {
  title: "Normalize the signed vertical coordinate",
  earlierLesson: "Integrated Math 3, Lesson 9.2",
  step: {
    prompt: "A terminal ray passes through (5, −12) at distance 13. Which ratio gives its sine?",
    choices: ["5/13", "−12/13", "12/13"],
    answer: "−12/13",
    explanation: "Divide the signed height −12 by the distance 13.",
  },
  retry: {
    prompt: "A point at distance 10 on a terminal ray has height 6. What is the sine?",
    choices: ["3/5", "4/5", "5/3"],
    answer: "3/5",
    explanation: "Divide 6 by 10 and reduce the fraction.",
  },
  returnTask: {
    prompt: "At (−15, −8) on a circle of radius 17, what is the sine of the angle?",
    choices: ["8/17", "−15/17", "−8/17"],
    answer: "−8/17",
    explanation: "The vertical coordinate is −8. Divide it by the positive radius of 17.",
    choiceChecks: {
      "8/17": "Is this point above or below the horizontal axis?",
      "−15/17": "Which coordinate measures the height?",
    },
  },
};
const cosine: Recovery = {
  title: "Normalize the signed horizontal coordinate",
  earlierLesson: "Integrated Math 3, Lesson 9.2",
  step: {
    prompt: "A ray passes through (−12, 5) at distance 13. Which ratio gives its cosine?",
    choices: ["−12/13", "5/13", "12/13"],
    answer: "−12/13",
    explanation: "Divide the horizontal coordinate −12 by 13.",
  },
  retry: {
    prompt:
      "A point on a ray lies 9 units left of the vertical axis and 15 units from the origin. What is the cosine?",
    choices: ["3/5", "−5/3", "−3/5"],
    answer: "−3/5",
    explanation: "The signed horizontal coordinate is −9. Divide by 15 and simplify.",
  },
  returnTask: {
    prompt: "At (−8, 15) on a circle of radius 17, what is the cosine of the angle?",
    choices: ["15/17", "−8/17", "8/17"],
    answer: "−8/17",
    explanation: "The horizontal coordinate is −8. Divide by the radius of 17.",
    choiceChecks: {
      "15/17": "Which coordinate measures the horizontal displacement?",
      "8/17": "On which side of the vertical axis does this point lie?",
    },
  },
};
const radians: Recovery = {
  title: "Divide directed arc length by radius",
  earlierLesson: "Integrated Math 2, Lesson 5.2",
  step: {
    prompt:
      "An arc of length 15 lies on a circle of radius 5. What is its central angle in radians?",
    choices: ["75", "1/3", "3"],
    answer: "3",
    explanation: "Divide the arc length 15 by the radius 5.",
  },
  retry: {
    prompt:
      "An arc of length 6 lies on a circle of radius 8. What is its central angle in radians?",
    choices: ["3/4", "4/3", "48"],
    answer: "3/4",
    explanation: "The quotient 6/8 reduces to 3/4.",
  },
  returnTask: {
    prompt:
      "A point travels 9 units clockwise on a circle of radius 6. What signed angle does it sweep in radians?",
    choices: ["3/2", "−3/2", "−2/3"],
    answer: "−3/2",
    explanation: "Use −9 for the directed arc length. Divide by 6 to obtain −3/2.",
    choiceChecks: {
      "3/2": "Does a clockwise turn have positive or negative measure?",
      "−2/3": "Which measure is the divisor in the definition of radians?",
    },
  },
};
const slope: Recovery = {
  title: "Compute a slope from two points",
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt: "What is the slope from (1, 4) to (4, 10)?",
    choices: ["2", "1/2", "6"],
    answer: "2",
    explanation: "Divide the rise 10 − 4 by the run 4 − 1.",
  },
  retry: {
    prompt: "What is the slope from (−1, 3) to (1, −2)?",
    choices: ["5/2", "−2/5", "−5/2"],
    answer: "−5/2",
    explanation: "The change in height is −5. Divide by the horizontal change of 2.",
  },
  returnTask: {
    prompt: "A ray starts at (0, 0) and passes through (−11, 5). What is its slope?",
    choices: ["5/11", "−5/11", "−11/5"],
    answer: "−5/11",
    explanation: "The rise is positive and the run is negative. Divide 5 by −11.",
    choiceChecks: {
      "5/11": "Do the rise and run have the same sign?",
      "−11/5": "Which change belongs in the numerator of the slope?",
    },
  },
};
const reflection: Recovery = {
  title: "Reflect a point across a coordinate axis",
  earlierLesson: "Integrated Math 1, Lesson 13.1",
  step: {
    prompt: "Reflect (4, −3) across the x-axis. What is the image?",
    choices: ["(4, 3)", "(−4, −3)", "(−4, 3)"],
    answer: "(4, 3)",
    explanation: "Keep the horizontal coordinate and change the sign of the height.",
  },
  retry: {
    prompt: "Reflect (−2, 7) across the y-axis. What is the image?",
    choices: ["(−2, −7)", "(2, 7)", "(2, −7)"],
    answer: "(2, 7)",
    explanation: "The horizontal coordinate changes sign. The height stays the same.",
  },
  returnTask: {
    prompt:
      "Reflect the ray through (−5, −9) from the origin across the y-axis. What is the new slope?",
    choices: ["9/5", "−5/9", "−9/5"],
    answer: "−9/5",
    explanation: "The point moves to (5, −9). Divide the new height −9 by 5.",
    choiceChecks: {
      "9/5": "Does the reflection change one sign or both signs?",
      "−5/9": "Which reflected coordinate measures the run?",
    },
  },
};
const point: Recovery = {
  title: "Check for a nonzero direction",
  earlierLesson: "AP Precalculus, Topic 3.2",
  step: {
    prompt: "Which point fixes a ray from the origin along the positive y-axis?",
    choices: ["(0, 0)", "(0, 6)", "(6, 0)"],
    answer: "(0, 6)",
    explanation: "The height must be positive and the horizontal change must be zero.",
  },
  retry: {
    prompt: "Which point fails to determine any ray from the origin?",
    choices: ["(0, −4)", "(4, 0)", "(0, 0)"],
    answer: "(0, 0)",
    explanation:
      "At the origin both displacements are zero. A direction needs at least one nonzero displacement.",
  },
  returnTask: {
    prompt: "Which point determines a ray from the origin with undefined tangent?",
    choices: ["(0, −8)", "(0, 0)", "(−8, 0)"],
    answer: "(0, −8)",
    explanation:
      "The point is below the origin on a vertical ray. Its horizontal coordinate is zero.",
    choiceChecks: {
      "(0, 0)": "Which displacement identifies the direction at the origin itself?",
      "(−8, 0)": "Which coordinate must be zero for a vertical ray?",
    },
  },
};
const x: Recovery = {
  title: "Read cosine before scaling the horizontal coordinate",
  earlierLesson: "AP Precalculus, Topic 3.2",
  step: {
    prompt: "A unit circle ray ends at (−3/5, 4/5). What is its cosine?",
    choices: ["4/5", "3/5", "−3/5"],
    answer: "−3/5",
    explanation: "Read the signed horizontal coordinate.",
  },
  retry: {
    prompt:
      "A unit circle point has coordinates (5/13, −12/13). Which factor gives horizontal displacement per unit of radius?",
    choices: ["5/13", "−12/13", "13/5"],
    answer: "5/13",
    explanation: "The first coordinate is the cosine.",
  },
  returnTask: {
    prompt:
      "A ray passes through (−4/5, −3/5) on the unit circle. At radius 15, what is its horizontal coordinate?",
    choices: ["−9", "−12", "12"],
    answer: "−12",
    explanation: "Multiply the radius 15 by the cosine −4/5.",
    choiceChecks: {
      "12": "Is the ray left or right of the vertical axis?",
      "−9": "Which of the two fractions is the cosine?",
    },
  },
};
const y: Recovery = {
  title: "Read sine before scaling the vertical coordinate",
  earlierLesson: "AP Precalculus, Topic 3.2",
  step: {
    prompt: "The unit circle point is (−4/5, 3/5). What is the sine?",
    choices: ["3/5", "−4/5", "−3/5"],
    answer: "3/5",
    explanation: "Read the signed vertical coordinate.",
  },
  retry: {
    prompt:
      "The unit circle point is (12/13, −5/13). Which factor gives vertical displacement per unit of radius?",
    choices: ["12/13", "5/13", "−5/13"],
    answer: "−5/13",
    explanation: "The second coordinate is the sine.",
  },
  returnTask: {
    prompt:
      "A ray passes through (3/5, −4/5) on the unit circle. At radius 20, what is its vertical coordinate?",
    choices: ["16", "−16", "12"],
    answer: "−16",
    explanation: "Multiply the radius 20 by the sine −4/5.",
    choiceChecks: {
      "12": "Which coordinate on the unit circle measures the height?",
      "16": "Is the ray above or below the horizontal axis?",
    },
  },
};
const direction: Recovery = {
  title: "Locate the terminal ray in standard position",
  earlierLesson: "Integrated Math 3, Lesson 9.1",
  step: {
    prompt: "Where does an angle of 135° in standard position end?",
    choices: ["Quadrant I", "Quadrant II", "Quadrant IV"],
    answer: "Quadrant II",
    explanation:
      "A positive turn from the positive x-axis past 90° and before 180° ends in quadrant II.",
  },
  retry: {
    prompt:
      "A standard angle is 45° past a positive half turn. Which quadrant contains its terminal ray?",
    choices: ["Quadrant III", "Quadrant II", "Quadrant IV"],
    answer: "Quadrant III",
    explanation: "The angle measures 225°. Both coordinates are negative there.",
  },
  returnTask: {
    prompt: "Find the standard angle between 0 and 2π for the point (9, −9) with positive radius.",
    choices: ["π/4", "5π/4", "7π/4"],
    answer: "7π/4",
    explanation: "The point is in quadrant IV. Subtract π/4 from 2π.",
    choiceChecks: {
      "π/4": "Does the height have a positive or negative sign?",
      "5π/4": "Which way does the terminal ray point when the first coordinate is positive?",
    },
  },
};
const reference: Recovery = {
  title: "Measure the acute angle to the horizontal axis",
  earlierLesson: "Integrated Math 3, Lesson 9.2",
  step: {
    prompt: "What is the reference angle for 150°?",
    choices: ["60°", "30°", "150°"],
    answer: "30°",
    explanation: "Subtract 150° from 180°.",
  },
  retry: {
    prompt: "What is the reference angle for 225°?",
    choices: ["45°", "135°", "225°"],
    answer: "45°",
    explanation: "The terminal ray is 45° past a half turn.",
  },
  returnTask: {
    prompt: "What is the reference angle for 11π/3?",
    choices: ["2π/3", "π/6", "π/3"],
    answer: "π/3",
    explanation: "Subtract 2π to obtain 5π/3. The distance to 2π is π/3.",
    choiceChecks: {
      "2π/3": "Is the reference angle acute?",
      "π/6": "Do you measure the difference from the vertical axis or the horizontal axis?",
    },
  },
};
const shortLeg: Recovery = {
  title: "Find the leg opposite 30°",
  earlierLesson: "Integrated Math 2, Lesson 4.4",
  step: {
    prompt: "A 30°-60°-90° triangle has hypotenuse 6. How long is the leg opposite 30°?",
    choices: ["3", "3√3", "6"],
    answer: "3",
    explanation: "The short leg is half the hypotenuse.",
  },
  retry: {
    prompt: "A right triangle has hypotenuse 16. Find the length of the leg opposite 30°.",
    choices: ["8√3", "8", "16"],
    answer: "8",
    explanation: "Divide the hypotenuse by 2 to find the short leg.",
  },
  returnTask: {
    prompt: "A right triangle has hypotenuse 22. Find the length of the leg opposite 30°.",
    choices: ["11√2", "11√3", "11"],
    answer: "11",
    explanation: "The leg opposite 30° is the short leg. Its length is 22 divided by 2.",
    choiceChecks: {
      "11√2": "Does this triangle have two equal legs?",
      "11√3": "Which angle is opposite the longer leg?",
    },
  },
};
const equalLeg: Recovery = {
  title: "Find the leg opposite 45°",
  earlierLesson: "Integrated Math 2, Lesson 4.4",
  step: {
    prompt: "A 45°-45°-90° triangle has hypotenuse 4. How long is one leg?",
    choices: ["2", "2√2", "4√2"],
    answer: "2√2",
    explanation: "Divide the hypotenuse by √2.",
  },
  retry: {
    prompt: "A right triangle has hypotenuse 6. Find the length of the leg opposite 45°.",
    choices: ["3√2", "3", "6√2"],
    answer: "3√2",
    explanation:
      "The legs are equal. Each squared length is 36 divided by 2. Take the positive square root of 18.",
  },
  returnTask: {
    prompt: "A right triangle has hypotenuse 10. Find the length of the leg opposite 45°.",
    choices: ["5", "10√2", "5√2"],
    answer: "5√2",
    explanation: "Both legs have the same length. Divide 10 by √2 to get 5√2.",
    choiceChecks: {
      "5": "Which acute angle has an opposite leg half as long as the hypotenuse?",
      "10√2": "Can a leg be longer than the hypotenuse?",
    },
  },
};
const longLeg: Recovery = {
  title: "Find the leg opposite 60°",
  earlierLesson: "Integrated Math 2, Lesson 4.4",
  step: {
    prompt: "A 30°-60°-90° triangle has hypotenuse 8. How long is the leg opposite 60°?",
    choices: ["4", "4√2", "4√3"],
    answer: "4√3",
    explanation: "The short leg is 4. Multiply it by √3 to find the long leg.",
  },
  retry: {
    prompt: "A right triangle has hypotenuse 12. Find the length of the leg opposite 60°.",
    choices: ["6√2", "6√3", "6"],
    answer: "6√3",
    explanation: "Divide 12 by 2 to find the short leg. The long leg is 6 times √3.",
  },
  returnTask: {
    prompt: "A right triangle has hypotenuse 10. Find the leg opposite the 60° angle.",
    choices: ["5√2", "5", "5√3"],
    answer: "5√3",
    explanation: "The short leg is 5. The long leg is √3 times the short leg.",
    choiceChecks: {
      "5": "Is the leg opposite 60° longer or shorter than the leg opposite 30°?",
      "5√2": "Which triangle has two equal legs?",
    },
  },
};
const sinSign: Recovery = {
  title: "Apply the quadrant sign to a reference sine",
  earlierLesson: "Integrated Math 3, Lesson 9.2",
  step: {
    prompt: "The reference sine is 1/2. What is the sine in quadrant III?",
    choices: ["1/2", "−1/2", "−√3/2"],
    answer: "−1/2",
    explanation: "The point lies below the horizontal axis. Keep the magnitude.",
  },
  retry: {
    prompt: "An angle in quadrant II has reference sine √3/2. What is its sine?",
    choices: ["−√3/2", "1/2", "√3/2"],
    answer: "√3/2",
    explanation: "The height is positive in quadrant II.",
  },
  returnTask: {
    prompt: "What is the sine at 315°?",
    choices: ["−√2/2", "√2/2", "−1/2"],
    answer: "−√2/2",
    explanation: "The reference angle is 45°. The height is negative in quadrant IV.",
    choiceChecks: {
      "√2/2": "In which half of the plane is the point at 315°?",
      "−1/2": "Are the legs equal in the reference triangle at 315°?",
    },
  },
};
const cosSign: Recovery = {
  title: "Apply the quadrant sign to a reference cosine",
  earlierLesson: "Integrated Math 3, Lesson 9.2",
  step: {
    prompt: "The reference cosine is 1/2. What is the cosine in quadrant II?",
    choices: ["−1/2", "1/2", "−√3/2"],
    answer: "−1/2",
    explanation: "The point lies left of the vertical axis. Keep the magnitude.",
  },
  retry: {
    prompt: "An angle in quadrant IV has reference cosine √3/2. What is its cosine?",
    choices: ["−√3/2", "√3/2", "1/2"],
    answer: "√3/2",
    explanation: "The horizontal coordinate is positive in quadrant IV.",
  },
  returnTask: {
    prompt: "What is the cosine at 210°?",
    choices: ["√3/2", "−1/2", "−√3/2"],
    answer: "−√3/2",
    explanation:
      "The reference angle is 30°. The horizontal coordinate is negative in quadrant III.",
    choiceChecks: {
      "√3/2": "Which sign does the horizontal coordinate have at 210°?",
      "−1/2": "Is the adjacent leg the shorter or longer leg at a reference angle of 30°?",
    },
  },
};
const checks: Record<number, Record<string, Recovery | undefined>> = {
  911: {
    radius,
    sine,
    cosine,
    tangent: tangentRecovery(919, "slope"),
    axis: tangentRecovery(919, "axes"),
    radians,
  },
  942: { slope, reflection, axes: tangentRecovery(919, "axes"), point },
  912: { x, y, radius, direction },
  913: { reference, sine: sinSign, cosine: cosSign, tangent: tangentRecovery(919, "slope") },
  919: { x: cosSign, y: sinSign },
};
export function circleRecovery(row: number, part: string, attempt = 1): Recovery | undefined {
  // The reference angles increase in quadrants I and III and decrease in II and IV.
  if (row === 913 && part === "leg")
    return [shortLeg, equalLeg, longLeg, longLeg, equalLeg, shortLeg][(attempt - 1) % 6];
  const group = checks[row];
  return group && Object.hasOwn(group, part) ? group[part] : undefined;
}
