# Topic 1.2: Rates of Change

## CED Identity

- Unit: 1
- Unit title: Polynomial and Rational Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `1.2`
- Learning-objective families: `1.2.A`, `1.2.B`
- Essential-knowledge families: `1.2.A.*`, `1.2.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-1.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 1.2.A: Compare the rates of change at two points using average rates of change near the points. Use **Example 4**. Check **Problem 4** in Independent Practice.
- LO 1.2.B: Describe how two quantities vary together at different points and over different intervals of a function. Use **Example 4**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 1.2.A.1: For a < b, the average rate is (f(b) − f(a))/(b − a). This constant rate gives the same net output change over the interval. Use output units per input unit.
- EK 1.2.A.2: The rate at a point describes how the output changes as the input changes there. If the rate exists, estimate it with average rates on short intervals that contain the point.
- EK 1.2.A.3: To compare rates at two points, estimate each rate on a sufficiently short interval around that point. Check that both rates exist.
- EK 1.2.B.1: A rate measures how much one quantity changes per unit change in another.
- EK 1.2.B.2: With a positive rate, the two quantities change in the same direction.
- EK 1.2.B.3: With a negative rate, one quantity increases as the other decreases.

An average rate compares the endpoints. Its sign alone cannot establish the direction of change throughout the interval.

The average rate compares the endpoints. A positive average rate means that the final value exceeds the initial value. The function can decrease during part of the interval.

## Passwater Scaffolding Notes

- Topic introduction: Passwater begins by connecting to Topic 1.1's covariation language and formalizing the "how fast" question with a numerical formula. The secant line is introduced geometrically before the formula is given.
- Vocabulary to introduce: average rate of change, secant line, slope, interval, numerator (change in output), denominator (change in input).
- Key statement: "Rate of change essentially means slope. Anytime you see 'rate of change,' replace it with 'slope' mentally."
- Roller coaster analogy: "Going up" = positive rate of change. "Going down" = negative rate of change. At the top of a peak or bottom of a valley, the rate of change is zero — the instant when you change between going up and going down.
- Passwater notes: "In AP Precalculus, we are unable to find the rate of change of a function at a given point (this will require calculus). But we need to determine if the rate of change at a given point is positive, negative, or zero. We will also need to compare the rates of change at two distinct points."
- Scaffolding sequence: (1) Estimate rate of change from a table by looking at consecutive rows, (2) introduce the formula, (3) connect the formula to the secant line on a graph, (4) interpret the result in context.
- Common misconception: Students calculate f(b) - f(a) but forget to divide by (b - a), giving a total change instead of a rate.
- Common misconception: Students confuse "rate of change is positive" with "the function value is positive." Emphasize rate of change describes direction of movement, not position.
- Fun fact from Passwater margin: The fastest roller coaster in the world is the Formula Rossa in Abu Dhabi (149.1 mph), compared to the average speed for the 2008 Indy 500 (143.6 mph).

## Guided Practice

- Passwater worked example 1: f(x) = x^2 on [1, 4]. Step-by-step: f(1) = 1, f(4) = 16, rate of change = (16 - 1) / (4 - 1) = 15/3 = 5. Interpretation: "The function increases by an average of 5 units for each 1-unit increase in x on the interval [1, 4]."
- Passwater worked example 2: A population table shows town population at 5-year intervals. Students compute the average rate of change for each consecutive interval and compare, finding that the growth rate is slowing.
- Scaffolding move: Passwater uses a "rate of change triangle" graphic organizer: input change (horizontal leg), output change (vertical leg), rate of change (slope of hypotenuse).

## Independent Practice Description

- AP-style tasks: Students compute average rate of change from a table, graph, or formula and interpret the result with correct units.
- Typical item: "The function C(t) = 500(1.08)^t models the cost of a commodity in dollars, where t is years since 2010. Calculate the average rate of change of C from t = 2 to t = 5. Interpret the result in context."
- Emphasis: Always include units in the interpretation. "Dollars per year" not just "the rate is 125.97."

## FRQ Expectations

- FRQ 1 (Function Concepts): Students frequently must calculate average rate of change from a table or graph and interpret it. This is a near-guaranteed subskill.
- FRQ 2 (Modeling a Non-Periodic Context): Students may compare average rates of change across intervals to justify model properties (e.g., "the rate of change is increasing, suggesting an exponential model rather than linear").
- AP mathematical practices targeted:
  - 1.A: Execute algebraic procedures (compute the rate of change).
  - 2.A: Identify information presented in mathematical representations.
  - 3.A: Explain the steps and purpose.
  - 3.C: Justify conclusions using mathematical reasoning.

## App-Build Notes

- Recommended componentKey: `rate-of-change-calculator`
- Rationale: This topic centers on computing and interpreting average rate of change from various representations. The rate-of-change-calculator component is designed for exactly this: given a function or data, compute and interpret the rate over a specified interval.
- Calculator requirement: Graphing calculator permitted. Students should verify calculations by graphing the secant line.
- Graphing needs: Students benefit from seeing the secant line on the function graph. The rate-of-change-calculator should display the function, the interval, and the secant line.
- Phase package daily phases:
  - Warm-Up: "From this table, about how fast is y changing per unit of x between x = 2 and x = 5?"
  - Topic Introduction: Derive the formula (f(b) - f(a))/(b - a) from the secant line.
  - Scaffolded Examples: Work through Passwater examples 1 and 2.
  - Guided Practice: Students compute rate of change from a new table with step-by-step guidance.
  - Independent Practice: Students compute and interpret rate of change from a formula in context.
  - Exit Evidence: "Find the average rate of change of g(x) = 3x - 7 on [2, 6] and state what it means."
  - CAP Reflection: "What courage move did you make when the numbers looked messy?"
  - Pacing: 2 class periods. Notes take 1 period; Worksheets A and B take 1 period.
  - Assessment: Included in Quiz 1.1–1.3 and Review 1.1–1.3 station block.

## Lesson answers

Use these answers only for [Version 4](../modules/unit-01-polynomial-rational/lesson-1-2/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** The endpoints give $g(2)=-1$ and $g(6)=11$. The average rate is $(11-(-1))/(6-2)=3$.

**Problem 2.** The average rate is $(58-72)/(7-3)=-3.5$ degrees Fahrenheit per hour. The temperature fell by an average of 3.5 degrees Fahrenheit per hour over these four hours.

## Independent Practice Key

**Problem 1.** Use $f(1)=3$ and $f(3)=15$. The average rate is $(15-3)/(3-1)=6$. On this interval, the output increases by 6 units per input unit on average.

**Problem 2.** The average rate is $(150-30)/(4-1)=40$ miles per hour. On average, the distance from home increased by 40 miles each hour. The endpoints alone do not give the total distance driven.

**Problem 3.** The input change is 3. The output change is $-4(3)=-12$. Thus $k(5)=10-12=-2$.

**Problem 4.** The heights are $h(1)=12$ and $h(4)=15$ meters. Near 1 second the average rate is $(12.39-11.59)/0.2=4$ meters per second. Near 4 seconds it is $(14.79-15.19)/0.2=-2$ meters per second. The platform rises to 16 meters at 3 seconds. At 4 seconds it has started to fall but remains above its height at 1 second. Check the signed rates separately from the height comparison.

## Exit Ticket Key

The tank holds $V(1)=74$ liters and $V(5)=50$ liters. The average rate is $(50-74)/(5-1)=-6$ liters per minute. The tank ends with 24 fewer liters. The two values alone cannot tell us whether the volume fell every minute.

## Prerequisite check

If the student subtracts 4 only once in Independent Practice Problem 3, check the relation between rate and total change.

- **Check.** At 5 liters per minute for 4 minutes, how much water enters? The total is $5(4)=20$ liters.
- **Model.** A rate of $-3$ over $[1,6]$ gives a change of $-3(6-1)=-15$. Add that change to the starting output.
- **Retry.** Suppose $r(4)=18$ and the average rate on $[4,8]$ is $-2$. Then $r(8)=18-2(4)=10$.
- **Return.** Ask for $k(5)$ in Independent Practice Problem 3. Check the interval width, output change and final value separately.
