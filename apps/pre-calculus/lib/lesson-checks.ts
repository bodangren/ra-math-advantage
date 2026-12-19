import type { LessonCheck } from "@math-platform/lesson-renderer/components";

export const lessonChecks: Record<string, LessonCheck[]> = {
  "1.2": [
    {
      title: "Average rate of change",
      earlierLesson: "Integrated Math 3, Lesson 1.1",
      entry: {
        prompt:
          "A lift is 218 m above ground at 3 s and 162 m above ground at 11 s. What is its average vertical rate and overall direction?",
        choices: [
          "7 m/s, rising",
          "−7 m/s, descending",
          "−56 m/s, descending",
          "−4 m/s, descending",
        ],
        answer: "−7 m/s, descending",
        explanation:
          "The height changes by 162 − 218 = −56 m in 11 − 3 = 8 s. The rate is −56/8 = −7 m/s. The lift ends lower.",
      },
      step: {
        prompt:
          "Over 10 minutes the average rate of change of the water volume in a tank is −6 L/min. What does this mean?",
        choices: [
          "The volume decreases by 6 L in total.",
          "The volume increases by 6 L per minute on average.",
          "The volume decreases by 6 L every second.",
          "The volume decreases by 6 L per minute on average.",
        ],
        answer: "The volume decreases by 6 L per minute on average.",
        explanation:
          "The negative sign means a decrease. L/min means liters per minute. A decrease of 6 L per minute on average gives a total decrease of 60 L.",
      },
      retry: {
        prompt:
          "The average rate of change of a balloon’s height over 8 seconds is +5 cm/s. What does this mean?",
        choices: [
          "The height increases by 5 cm per second on average.",
          "The height decreases by 5 cm per second on average.",
          "The height increases by 5 cm in total.",
          "The height increases by 5 cm per minute on average.",
        ],
        answer: "The height increases by 5 cm per second on average.",
        explanation:
          "The positive sign means an increase. At an average of 5 centimeters per second, the height increases by 40 cm in 8 seconds.",
      },
      returnTask: {
        prompt:
          "At 5 s a drone flies 90 m above a field. At 14 s it flies 18 m above the field. What is its average vertical rate and overall direction?",
        choices: [
          "−72 m/s, descending",
          "8 m/s, rising",
          "−8 m/s, descending",
          "−9 m/s, descending",
        ],
        answer: "−8 m/s, descending",
        explanation:
          "The change in height is 18 − 90 = −72 m. Divide by 14 − 5 = 9 s to get −8 m/s. The drone ends lower.",
      },
    },
  ],
  "1.5": [
    {
      title: "Real zeros and graph behavior",
      earlierLesson: "Integrated Math 3, Lesson 1.4",
      entry: {
        prompt:
          "For p(x) = (3x − 6)²(x + 5)³(x² + 1), which list gives all real zeros and the graph behavior at each? The number in parentheses is the multiplicity.",
        choices: [
          "−5 touches (3), 2 crosses (2)",
          "−5 crosses (2), 2 touches (3)",
          "−5 crosses (3), 2 touches (2)",
          "−5 crosses (3), 6 touches (2)",
        ],
        answer: "−5 crosses (3), 2 touches (2)",
        explanation:
          "The factor x² + 1 is always positive. The odd power at −5 makes the graph cross the axis. The even power at 2 makes it touch and turn.",
      },
      step: {
        prompt: "What are all the distinct real zeros of (x + 7)⁴(x − 1)(x² + 9)?",
        choices: ["−7 and 1", "7 and −1", "−7, −3, 1 and 3", "1 only"],
        answer: "−7 and 1",
        explanation:
          "Solve x + 7 = 0 and x − 1 = 0. The zeros are −7 and 1. Count −7 only once. The factor x² + 9 is always positive.",
      },
      retry: {
        prompt: "Find all distinct real zeros of (2x − 6)³(x + 4)²(x² + 25).",
        choices: ["−4 and 6", "−3 and 4", "−4 and 3", "−5, −4, 3 and 5"],
        answer: "−4 and 3",
        explanation:
          "The equations 2x − 6 = 0 and x + 4 = 0 give 3 and −4. The factor x² + 25 has no real zeros.",
      },
      returnTask: {
        prompt:
          "For q(x) = (2x + 6)⁵(x − 4)⁴(x² + 2), which list gives all real zeros and the graph behavior at each? The number in parentheses is the multiplicity.",
        choices: [
          "−6 crosses (5), 4 touches (4)",
          "−3 crosses (5), 4 touches (4)",
          "−3 touches (5), 4 crosses (4)",
          "−3 touches (4), 4 crosses (5)",
        ],
        answer: "−3 crosses (5), 4 touches (4)",
        explanation:
          "Only the first two factors have real zeros. The graph crosses at −3 with odd multiplicity 5. It touches and turns at 4 with even multiplicity 4.",
      },
    },
    {
      title: "Least polynomial degree",
      earlierLesson: "Integrated Math 3, Lesson 3.5",
      entry: {
        prompt:
          "A nonzero polynomial with real coefficients has a triple zero at 2 and a zero at −1 + 4i. What is its least possible degree?",
        choices: ["2", "3", "4", "5"],
        answer: "5",
        explanation:
          "Real coefficients require the conjugate −1 − 4i. The triple zero and this pair give degree 3 + 2 = 5. The product (x − 2)³[(x + 1)² + 16] works.",
      },
      step: {
        prompt:
          "A polynomial with real coefficients has a zero at 5 − 2i. Which other zero must it have?",
        choices: ["−5 + 2i", "5 + 2i", "−5 − 2i"],
        answer: "5 + 2i",
        explanation:
          "Nonreal zeros of real polynomials occur in conjugate pairs. Keep 5 and reverse the sign of the imaginary part to get 5 + 2i.",
      },
      retry: {
        prompt:
          "A polynomial has real coefficients. If −4 + 3i is a zero, which other zero is required?",
        choices: ["4 + 3i", "4 − 3i", "−4 − 3i"],
        answer: "−4 − 3i",
        explanation: "The conjugate of −4 + 3i is −4 − 3i. The real part stays −4.",
      },
      returnTask: {
        prompt:
          "A nonzero polynomial with real coefficients has a double zero at −2. It also has zeros at 2 + i and 3i. What is its least possible degree?",
        choices: ["6", "4", "5", "8"],
        answer: "6",
        explanation:
          "Include 2 − i and −3i. The double zero and two pairs give 2 + 2 + 2 = 6. The product (x + 2)²[(x − 2)² + 1](x² + 9) works.",
      },
    },
  ],
  "1.6": [
    {
      title: "Limits at the ends of a graph",
      earlierLesson: "Integrated Math 1, Lesson 3.5",
      entry: {
        prompt:
          "On a polynomial graph, the left arrow points down and left. The right arrow points up and right. What are the limits of the output as x → −∞ and x → +∞, in that order?",
        choices: [
          "Left +∞, right −∞",
          "Left −∞, right +∞",
          "Left +∞, right +∞",
          "Left −∞, right −∞",
        ],
        answer: "Left −∞, right +∞",
        explanation:
          "Follow each arrow away from the center. As x → −∞, the output falls to −∞. As x → +∞, the output rises to +∞.",
      },
      step: {
        prompt:
          "As you follow a graph to the left, its height decreases without bound. What does the height approach?",
        choices: ["+∞", "0", "−∞"],
        answer: "−∞",
        explanation:
          "The height is the vertical coordinate. It becomes more negative without bound, so it approaches −∞.",
      },
      retry: {
        prompt:
          "Follow a curve from the center to the right. The height increases without bound. What does the height approach?",
        choices: ["+∞", "−∞", "0"],
        answer: "+∞",
        explanation: "The height exceeds every fixed value as you move right. It approaches +∞.",
      },
      returnTask: {
        prompt:
          "A polynomial graph has one arrow pointing down and right and another pointing down and left. What are the limits of the output as x → −∞ and x → +∞, in that order?",
        choices: [
          "Left −∞, right +∞",
          "Left +∞, right −∞",
          "Left +∞, right +∞",
          "Left −∞, right −∞",
        ],
        answer: "Left −∞, right −∞",
        explanation: "Both arrows point down. The output approaches −∞ in both input directions.",
      },
    },
  ],
  "1.7": [
    {
      title: "End behavior of rational functions",
      earlierLesson: "Integrated Math 3, Lesson 2.1",
      entry: {
        prompt:
          "Let A(x) = (2x³ + x² − 2x³)/(x³ + 1) and B(x) = (2x² + 5x + 1)/(x + 1). Which lines do A and B approach at both ends, in that order?",
        choices: [
          "y = 2 and y = 2x + 3",
          "y = 0 and y = 2x + 5",
          "y = 0 and y = 2x + 3",
          "y = 0 and y = 2",
        ],
        answer: "y = 0 and y = 2x + 3",
        explanation:
          "The cubic terms in the first numerator cancel. Its degree is 2, less than 3, so A approaches 0. Division gives B(x) = 2x + 3 − 2/(x + 1). The fraction approaches 0.",
      },
      step: {
        prompt: "What is the leading term of 7x⁴ − 8x² + 1 − 7x⁴ + 5x²?",
        choices: ["7x⁴", "−3x²", "−8x²", "1"],
        answer: "−3x²",
        explanation:
          "The x⁴ terms cancel. The x² terms combine to give (−8 + 5)x² = −3x². This is the term of greatest remaining degree.",
      },
      retry: {
        prompt: "Find the leading term of 2x³ + 6x⁵ − 4x + 3x³ − 6x⁵.",
        choices: ["6x⁵", "2x³", "−4x", "5x³"],
        answer: "5x³",
        explanation:
          "The x⁵ terms add to zero. The two cubic terms give 5x³, which has higher degree than −4x.",
      },
      returnTask: {
        prompt:
          "Let C(x) = (5x³ + 6x² − 5x³ + 1)/(2x² + 1) and D(x) = (x² − 6x + 9)/(x − 2). Which lines do C and D approach at both ends, in that order?",
        choices: [
          "y = 3 and y = x − 4",
          "y = 3 and y = x − 6",
          "y = 0 and y = x − 4",
          "y = 6 and y = x − 4",
        ],
        answer: "y = 3 and y = x − 4",
        explanation:
          "The numerator of C becomes 6x² + 1. Equal degrees give the limit 6/2 = 3. Division gives D(x) = x − 4 + 1/(x − 2). The fraction approaches 0.",
      },
    },
  ],
  "1.8": [
    {
      title: "Sign intervals of rational functions",
      earlierLesson: "Integrated Math 3, Lesson 7.4",
      entry: {
        prompt: "Which set solves [(x + 1)(x + 4)]/[(x + 1)(x − 2)] ≤ 0?",
        choices: ["[−4, 2)", "[−4, −1) ∪ (−1, 2)", "(−4, −1) ∪ (−1, 2]", "(−∞, −4] ∪ (2, ∞)"],
        answer: "[−4, −1) ∪ (−1, 2)",
        explanation:
          "Exclude −1 and 2 before canceling x + 1. The ratio (x + 4)/(x − 2) is negative between −4 and 2 except at the hole. Include the zero −4. Omit −1 and 2.",
      },
      step: {
        prompt:
          "For [(x − 3)(x + 2)]/[(x − 3)(x + 6)], which inputs are excluded and which inputs give zero?",
        choices: [
          "Exclude −6. Zeros at −2 and 3.",
          "Exclude −6 and 3. Zero at 2.",
          "Exclude −6 and 3. Zero at −2.",
        ],
        answer: "Exclude −6 and 3. Zero at −2.",
        explanation:
          "The original denominator is zero at 3 and −6. Cancel x − 3 only after excluding both. The remaining numerator x + 2 is zero at −2.",
      },
      retry: {
        prompt:
          "For [(x + 5)(x − 1)]/[(x + 5)(x − 4)], identify the excluded inputs and all zeros.",
        choices: [
          "Exclude −5 and 4. Zero at 1.",
          "Exclude 4. Zeros at −5 and 1.",
          "Exclude −5 and 1. Zero at 4.",
        ],
        answer: "Exclude −5 and 4. Zero at 1.",
        explanation:
          "Both −5 and 4 make the denominator zero. Of the two numerator zeros, only 1 belongs to the domain.",
      },
      returnTask: {
        prompt: "Which set solves [(x − 5)(x − 2)]/[(x − 5)(x + 3)] ≥ 0?",
        choices: [
          "(−∞, −3) ∪ [2, ∞)",
          "(−3, 2]",
          "(−∞, −3] ∪ (2, 5) ∪ (5, ∞)",
          "(−∞, −3) ∪ [2, 5) ∪ (5, ∞)",
        ],
        answer: "(−∞, −3) ∪ [2, 5) ∪ (5, ∞)",
        explanation:
          "Exclude −3 and 5. After cancellation, x − 2 and x + 3 have the same sign below −3 or above 2. Include the zero 2. Split the upper interval at the hole x = 5.",
      },
    },
  ],
  "1.10": [
    {
      title: "Rational functions with a hole and asymptotes",
      earlierLesson: "Integrated Math 3, Lesson 7.4",
      entry: {
        prompt:
          "Choose a function with a hole at (4, 2), a vertical asymptote at x = −2 and a horizontal asymptote at y = 0.",
        choices: [
          "12(x − 4)/[(x − 4)(x + 2)]",
          "2(x − 4)/[(x − 4)(x + 2)]",
          "12(x + 2)/[(x − 4)(x + 2)]",
          "12/(x + 2)",
        ],
        answer: "12(x − 4)/[(x − 4)(x + 2)]",
        explanation:
          "Cancel x − 4 but keep 4 excluded. The reduced rule 12/(x + 2) gives height 12/6 = 2 at 4. Its denominator vanishes at −2. Its value approaches 0 at both ends.",
      },
      step: {
        prompt: "Find the hole and vertical asymptote of 15(x − 3)/[(x − 3)(x + 2)].",
        choices: [
          "Hole at (3, 0), asymptote x = −2",
          "Hole at (−2, −3), asymptote x = 3",
          "Hole at (3, 3), asymptote x = −2",
        ],
        answer: "Hole at (3, 3), asymptote x = −2",
        explanation:
          "The canceled factor excludes 3. Evaluate 15/(x + 2) at 3 to get the missing height 3. The remaining denominator gives a vertical asymptote at −2.",
      },
      retry: {
        prompt: "Find the hole and vertical asymptote of 8(x + 2)/[(x + 2)(x − 2)].",
        choices: [
          "Hole at (−2, 0), asymptote x = 2",
          "Hole at (−2, −2), asymptote x = 2",
          "Hole at (2, 2), asymptote x = −2",
        ],
        answer: "Hole at (−2, −2), asymptote x = 2",
        explanation:
          "Cancel x + 2 and keep −2 excluded. The missing height is 8/(−2 − 2) = −2. The reduced denominator x − 2 is zero at 2.",
      },
      returnTask: {
        prompt:
          "Which function has a hole at (−1, 3), a vertical asymptote at x = 4 and a horizontal asymptote at y = 0?",
        choices: [
          "15(x + 1)/[(x + 1)(x − 4)]",
          "−15(x − 4)/[(x + 1)(x − 4)]",
          "−15(x + 1)/[(x + 1)(x − 4)]",
          "−15/(x − 4)",
        ],
        answer: "−15(x + 1)/[(x + 1)(x − 4)]",
        explanation:
          "Cancel x + 1 and keep −1 excluded. The reduced rule −15/(x − 4) gives the missing height −15/(−5) = 3. The vertical asymptote is x = 4. The rule approaches 0 at both ends.",
      },
    },
  ],
  "2.6": [
    {
      title: "Comparing models with residuals",
      earlierLesson: "Integrated Math 1, Lesson 5.5",
      entry: {
        prompt:
          "At x = 0, 1, 2 the observed values are 3, 6, 11. Compare L(x) = 4x + 1 and Q(x) = x² + 2x + 4. Which model has the smaller maximum absolute error? Give its signed residuals in input order.",
        choices: ["Q with 1, 1, 1", "L with 2, 1, 2", "L with −2, −1, −2", "Q with −1, −1, −1"],
        answer: "Q with −1, −1, −1",
        explanation:
          "Subtract each prediction from its observation. L gives residuals 2, 1, 2. Q gives −1, −1, −1. Q has the smaller maximum absolute error, 1 instead of 2. It overestimates each value by 1.",
      },
      step: {
        prompt:
          "A model predicts 25 visitors. The observed count is 22. What is the signed residual?",
        choices: ["−3", "3", "22"],
        answer: "−3",
        explanation:
          "The residual is the observation minus the prediction. Here 22 − 25 = −3. The model predicted too many visitors.",
      },
      retry: {
        prompt:
          "A model predicts a score of 68. The actual score is 72. What is the signed residual?",
        choices: ["−4", "68", "4"],
        answer: "4",
        explanation:
          "Subtract the predicted score from the actual score. The residual is 72 − 68 = 4.",
      },
      returnTask: {
        prompt:
          "At x = 0, 1, 2 the observations are 2, 7, 11. Compare L(x) = 4x + 3 and Q(x) = x² + 2x + 2. Which model has the smaller maximum absolute error? Give its signed residuals in input order.",
        choices: ["Q with 0, 2, 1", "L with −1, 0, 0", "L with 1, 0, 0", "Q with 0, −2, −1"],
        answer: "L with −1, 0, 0",
        explanation:
          "L predicts 3, 7, 11. Its residuals are −1, 0, 0. Q predicts 2, 5, 10. Its residuals are 0, 2, 1. The largest absolute errors are 1 for L and 2 for Q.",
      },
    },
  ],
  "2.7": [
    {
      title: "Composition and the time domain",
      earlierLesson: "Integrated Math 3, Lesson 4.1",
      entry: {
        prompt:
          "A square image has area A(t) = 49 − 5t square meters at t seconds. It shrinks from t = 0 until its area reaches zero. Include both endpoints. Which choice gives the side length, the time domain and the length at 8 s?",
        choices: [
          "√(49 − 5t), 0 ≤ t ≤ 9.8, 3 m",
          "√(49 − 5t), t ≥ 0, 3 m",
          "49 − 5√t, 0 ≤ t ≤ 9.8, (49 − 5√8) m",
          "√(49 − 5t), 0 ≤ t ≤ 9.8, 9 m",
        ],
        answer: "√(49 − 5t), 0 ≤ t ≤ 9.8, 3 m",
        explanation:
          "Apply the square root to the area. The area stays nonnegative from t = 0 to t = 49/5 = 9.8. At 8 s the area is 9 m², so the side length is 3 m.",
      },
      step: {
        prompt: "Let g(x) = 2x − 6 and h(x) = √x. Find h(g(x)) and its real domain.",
        choices: ["2√x − 6, x ≥ 0", "√(2x − 6), x ≥ 3", "√(2x − 6), x ≤ 3", "√(2x − 6), x ≥ 0"],
        answer: "√(2x − 6), x ≥ 3",
        explanation:
          "Apply h to the whole output of g. For √(2x − 6) to be real, 2x − 6 must be at least 0. Thus x ≥ 3.",
      },
      retry: {
        prompt: "Let f(x) = 12 − 3x and g(x) = √x. Find g(f(x)) and its real domain.",
        choices: [
          "√(12 − 3x), x ≥ 4",
          "12 − 3√x, x ≥ 0",
          "√(12 − 3x), 0 ≤ x ≤ 4",
          "√(12 − 3x), x ≤ 4",
        ],
        answer: "√(12 − 3x), x ≤ 4",
        explanation:
          "Substitute 12 − 3x into g. Solve 12 − 3x ≥ 0 to get x ≤ 4. Negative inputs also work here.",
      },
      returnTask: {
        prompt:
          "A braking model gives a cart’s squared speed as S(t) = 64 − 4t in (m/s)². Time t runs from 0 s through the instant the cart stops. Choose the speed rule, the time domain and the speed at 7 s.",
        choices: [
          "√(64 − 4t), 0 ≤ t ≤ 16, 36 m/s",
          "√(64 − 4t), t ≥ 0, 6 m/s",
          "√(64 − 4t), 0 ≤ t ≤ 16, 6 m/s",
          "8 − 2t, 0 ≤ t ≤ 4, no value at 7 s",
        ],
        answer: "√(64 − 4t), 0 ≤ t ≤ 16, 6 m/s",
        explanation:
          "Speed is the nonnegative square root of squared speed. Solve 64 − 4t = 0 to get the stopping time 16 s. At 7 s the speed is √(64 − 28) = 6 m/s.",
      },
    },
  ],
  "2.10": [
    {
      title: "The inverse graph of an exponential function",
      earlierLesson: "Integrated Math 1, Lesson 5.6",
      entry: {
        prompt:
          "The graph of y = 3ˣ + 2 has points at x = 0 and x = 1. Which choice gives their images on the inverse graph and the asymptote of that graph?",
        choices: [
          "(0, 3) and (1, 5), y = 2",
          "(3, 0) and (5, 1), y = 2",
          "(3, 0) and (5, 1), x = 2",
          "(1, 0) and (3, 1), x = 0",
        ],
        answer: "(3, 0) and (5, 1), x = 2",
        explanation:
          "The original points are (0, 3) and (1, 5). Swap each pair of coordinates to get (3, 0) and (5, 1). The horizontal asymptote y = 2 reflects to x = 2.",
      },
      step: {
        prompt: "Reflect the point (−1, 6) and the line y = 4 across y = x. What are their images?",
        choices: ["(6, −1), x = 4", "(6, −1), y = 4", "(1, −6), x = −4"],
        answer: "(6, −1), x = 4",
        explanation:
          "Exchange x and y. The point becomes (6, −1). All points on y = 4 now have x = 4.",
      },
      retry: {
        prompt: "What are the reflections of (0, −3) and y = −5 across the line y = x?",
        choices: ["(−3, 0), y = −5", "(−3, 0), x = −5", "(3, 0), x = 5"],
        answer: "(−3, 0), x = −5",
        explanation:
          "Switch the coordinates to get (−3, 0). The fixed output −5 becomes a fixed input, so the line becomes x = −5.",
      },
      returnTask: {
        prompt:
          "For y = 2ˣ − 4, take the points at x = 0 and x = 1. Find their images on the inverse graph and the asymptote of the inverse.",
        choices: [
          "(−3, 0) and (−2, 1), y = −4",
          "(0, −3) and (1, −2), x = −4",
          "(5, 0) and (6, 1), x = 4",
          "(−3, 0) and (−2, 1), x = −4",
        ],
        answer: "(−3, 0) and (−2, 1), x = −4",
        explanation:
          "The original points (0, −3) and (1, −2) reflect to (−3, 0) and (−2, 1). The line y = −4 reflects to the vertical asymptote x = −4.",
      },
    },
  ],
  "3.8": [
    {
      title: "Branches of a transformed tangent graph",
      earlierLesson: "Integrated Math 3, Lesson 9.3",
      entry: {
        prompt:
          "Consider y = 2 tan(2θ) + 1 in radians. Which choice describes the branch through θ = 0? Give its direction, center, two bounding asymptote angles and the graph’s least positive period.",
        choices: [
          "Increasing, (0, 1), ±π/2, period π",
          "Increasing, (0, 1), ±π/4, period π/2",
          "Decreasing, (0, 1), ±π/4, period π/2",
          "Increasing, (0, 2), ±π/4, period π/2",
        ],
        answer: "Increasing, (0, 1), ±π/4, period π/2",
        explanation:
          "The branch increases through (0, 1). At angles ±π/2 on the unit circle, x = 0 and y/x is undefined. Solve 2θ = ±π/2 to get θ = ±π/4. The next branch repeats after π/2.",
      },
      step: {
        prompt:
          "Two angles have terminal rays through (−6, 3) and (0, 5), respectively. What are their tangent values in that order?",
        choices: ["−2 and 0", "1/2 and undefined", "−1/2 and undefined", "−1/2 and 0"],
        answer: "−1/2 and undefined",
        explanation:
          "Tangent is the slope y/x. The first ray gives 3/(−6) = −1/2. On the vertical ray the horizontal coordinate is zero, so 5/0 is undefined.",
      },
      retry: {
        prompt:
          "One terminal ray passes through (2, −8). A second passes through (0, −7). Find the two tangent values in order.",
        choices: ["−4 and 0", "−1/4 and undefined", "4 and undefined", "−4 and undefined"],
        answer: "−4 and undefined",
        explanation:
          "Divide y by x. The first tangent is −8/2 = −4. The second ray is vertical, so its tangent is undefined.",
      },
      returnTask: {
        prompt:
          "For y = −tan(θ/3) − 2 in radians, describe the branch through θ = 0. Give its direction, center, two bounding asymptote angles and the graph’s least positive period.",
        choices: [
          "Decreasing, (0, −2), ±3π/2, period 3π",
          "Increasing, (0, −2), ±3π/2, period 3π",
          "Decreasing, (0, −2), ±π/6, period π/3",
          "Decreasing, (0, 2), ±3π/2, period 3π",
        ],
        answer: "Decreasing, (0, −2), ±3π/2, period 3π",
        explanation:
          "The negative sign makes the branch decrease through (0, −2). At angles ±π/2 the ray is vertical, so y/x is undefined. Solve θ/3 = ±π/2 to get θ = ±3π/2. The next branch repeats after 3π.",
      },
    },
  ],
  "4.3": [
    {
      title: "Parametric rates and secant slope",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "A particle has x(t) = (t − 4)² and y(t) = 2t + 1 in meters. From 2 s to 6 s, find the average horizontal and vertical rates in m/s, then the slope through the two positions.",
        choices: ["0, 2, 0", "0, 8, undefined", "0, 2, undefined", "2, 0, 0"],
        answer: "0, 2, undefined",
        explanation:
          "The positions are (4, 5) and (4, 13). In 4 s the average rates are 0/4 = 0 m/s and 8/4 = 2 m/s. The secant is vertical, so its slope is undefined.",
      },
      step: {
        prompt: "What is the slope of the line through (−3, 1) and (−3, 7)?",
        choices: ["Undefined", "0", "6", "−6"],
        answer: "Undefined",
        explanation:
          "The vertical change is 6. The horizontal change is 0. The slope would be 6/0, which is undefined.",
      },
      retry: {
        prompt:
          "One line passes through (1, 7) and (4, 1). Another passes through (6, 2) and (6, −4). Find their slopes in order.",
        choices: ["2 and undefined", "−2 and undefined", "−2 and 0", "−1/2 and 0"],
        answer: "−2 and undefined",
        explanation:
          "The first slope is (1 − 7)/(4 − 1) = −6/3 = −2. The second line is vertical. Its horizontal change is 0, so the slope is undefined.",
      },
      returnTask: {
        prompt:
          "A moving point has x(t) = t² − 3t and y(t) = 10 − 9t in meters. From 2 s to 4 s, find the average horizontal and vertical rates in m/s, then the slope through the two positions.",
        choices: ["6, −18, −3", "3, −9, −1/3", "3, −9, −3", "3, 9, 3"],
        answer: "3, −9, −3",
        explanation:
          "The positions are (−2, −8) and (4, −26). Divide each change by 2 s. The rates are 6/2 = 3 m/s and −18/2 = −9 m/s. The slope is −18/6 = −3.",
      },
    },
  ],
};
