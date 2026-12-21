# Topic 1.14: Function Model Construction and Application

## CED Identity

- Unit: 1
- Unit title: Polynomial and Rational Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `1.14`
- Learning-objective families: `1.14.A`, `1.14.B`, `1.14.C`
- Essential-knowledge families: `1.14.A.*`, `1.14.B.*`, `1.14.C.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-1.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 1.14.A: Construct a linear, quadratic, cubic, quartic, polynomial of degree n, or related piecewise-defined function model. Use **Example 5**. Check **Problem 5** in Independent Practice.
- LO 1.14.B: Construct a rational function model based on a context. Use **Example 4**. Check **Problem 4** in Independent Practice.
- LO 1.14.C: Apply a function model to answer questions about a data set or contextual scenario. Use **Example 3**. Check **Problem 3** in Independent Practice.

## CED Essential Knowledge

- EK 1.14.A.1: Use restrictions from the mathematics or the situation to construct a model. For example, use known values to find coefficients.
- EK 1.14.A.2: Transform a parent function to match the features of the data or situation.
- EK 1.14.A.3: Use technology to fit a linear, quadratic, cubic or quartic regression model. Check the fit before using the equation.
- EK 1.14.A.4: A piecewise model can combine different methods. Choose a rule for each interval and check the boundaries.
- EK 1.14.B.1: A rational model can describe inverse variation. For example, if force varies inversely with the square of distance, use F(d) = k/d² for d > 0.
- EK 1.14.C.1: Use the model to answer questions and predict values. Interpret rates, average rates and changes in rates. Use the units from the situation.

Interpolation uses inputs within the observed interval. Extrapolation uses inputs outside it. Check the residuals and the long-term behavior of the model. A small error within the interval does not guarantee a reliable prediction beyond it.

## Passwater Scaffolding Notes

- Topic introduction: Passwater teaches Topics 1.13 and 1.14 together as a pair. Topic 1.13 focuses on selection and justification; Topic 1.14 focuses on construction, application, and extrapolation assessment.
- Key vocabulary (fill-in-the-blank): Interpolation, extrapolation, regression equation, prediction, model appropriateness, domain restriction.
- Passwater's approach: Every regression problem includes four components: (1) select and justify model type, (2) write the regression equation, (3) use the model to predict or interpret, (4) assess extrapolation reliability.
- Cubic regression emphasis: Problems 3 and 4 use cubic regression with explicit extrapolation warnings. "Is the cubic model useful for long-term prediction? Explain." Answer: "No, because cubic functions have end behavior of ±∞, which is unrealistic for most real-world quantities."
- Linear regression context: For Problem 5, ask whether the linear trend can continue. A percentage must stay between 0 and 100. A value inside that range does not guarantee an accurate prediction.
- Scaffolding sequence: (1) Build the regression model from data, (2) use it for interpolation (predict within the data range), (3) use it for extrapolation (predict beyond the data range), (4) critically evaluate whether the extrapolation is reasonable.

## Guided Practice

- Example 1. The ages in weeks are 4, 5, 6, 8 and 12. The weights in kilograms are 4.2, 4.4, 4.8, 5.1 and 5.7.
  - The least squares line is W(t) = 0.185t + 3.545.
  - At 10 weeks, the model predicts 5.395 kg. This is interpolation because 10 lies between 4 and 12.
  - For a weight of 5.3 kg, solve 0.185t + 3.545 = 5.3. The estimated age is 9.49 weeks.
- Example 2. The model predicts 4.47 kg at 5 weeks. The residual is 4.4 − 4.47 = −0.07 kg. The model overestimates the weight by 0.07 kg.
- Example 3. At 7.5 weeks, the model predicts 4.9325 kg. With a residual of −0.7 kg, the actual weight is 4.2325 kg.
- Problem 3 (Federal Funds Rate): t: 0, 1, 2, 3, 5 → R(t): 1.5, 2.5, 1.9, 0.5, 4.5.
  - a) Cubic regression: R(t) = at³ + bt² + ct + d.
  - b) Predicted rate for 2026 (t = 8): extrapolation.
  - c) "Is the cubic model useful for long-term prediction?" No — cubic end behavior is unbounded, but interest rates cannot go to ±∞.
- Problem 4 (Natural gas): t: 0, 10, 22, 30, 37 → N(t): 12.4, 21.8, 20.4, 19.3, 22.6.
  - a) Cubic regression function.
  - b) Predicted consumption for 1967 (t = 7): interpolation.
- **After Independent Practice.** Compare the line from the worksheet with the model in the lesson. The worksheet uses years 0, 4, 7, 13, 17, 22 and 25. The percentages are 23, 28, 30.5, 36, 42, 47 and 50.
  - The fitted line is approximately F(t) = 1.0784t + 23.0859. At t = 33, it predicts 58.67%. This input is outside the data interval.
  - The actual percentage is 55%. The residual is approximately −3.67 percentage points. The fitted line overestimates the percentage.
  - Lesson 1.14, Problem 3 gives a different line. Use that line for the lesson. Both predictions are too high.

## Independent Practice Description

- AP-style tasks: Students construct regression models from data tables, make predictions (both interpolation and extrapolation), compute residuals, and critically evaluate model appropriateness for long-term use.
- Problem 2 (Amazon stock): t: 0, 1, 13.5, 19, 26.5, 31.5, 35 → A(t): 87.58, 124.15, 164.61, 185.97, 152.60, 122.42, 90.98.
  - c) Predicted price at t = 16 (April 6, 2021): interpolation.
  - d) Actual price was $168.61. Residual = 168.61 − predicted.
- Emphasis: Always state whether a prediction is interpolation or extrapolation. Discuss reliability for extrapolation. Units matter.

## FRQ Expectations

- FRQ 2 (Modeling a Non-Periodic Context): The primary FRQ model for this topic. Full task sequence:
  - (a) Select model type with justification
  - (b) Write regression equation
  - (c) Use model to predict (state interpolation vs. extrapolation)
  - (d) Compute residual and interpret
  - (e) Evaluate model appropriateness — discuss end behavior, domain restrictions, and extrapolation reliability
- AP mathematical practices targeted:
  - 1.A: Execute algebraic and statistical procedures (regression, prediction, residual calculation).
  - 3.A: Explain the steps and purpose (justify interpolation vs. extrapolation).
  - 3.C: Justify conclusions (evaluate model appropriateness, interpret residuals in context).

## App-Build Notes

- Recommended componentKey: `comprehension-quiz`
- Rationale: Topic 1.14 emphasizes interpretation, prediction, and critical evaluation — the "so what?" of modeling. The comprehension-quiz format presents completed regression analyses and asks students to interpret predictions, evaluate extrapolation reliability, and identify model limitations. This mirrors the FRQ 2 task structure.
- Calculator requirement: Graphing calculator required for all regression computations, predictions, and residual plot generation.
- Graphing needs: Students need to see the data scatter plot with the regression curve, residual plot, and prediction point marked. Static or interactive graphs both work.
- Phase package daily phases:
  - Warm-Up: "The model predicts 5.3 kg at 10 weeks. Is this interpolation or extrapolation? How do you know?"
  - Topic Introduction: Define interpolation vs. extrapolation. Discuss when extrapolation is reliable vs. risky.
  - Scaffolded Examples: Work through Passwater Problem 3 (Federal Funds Rate — cubic regression with extrapolation warning).
  - Guided Practice: Students complete Problem 4 (Natural gas — cubic regression, interpolation prediction).
  - Independent Practice: Worksheet A Problem 2 (Amazon stock — full model construction and interpretation) and Problem 5 (UK doctors — linear regression with extrapolation).
  - Exit Evidence: "A cubic model predicts the population will be negative in 2080. What does this tell you about the model's appropriateness?"
  - CAP Reflection: "What persistence move did you make when the residual plot revealed a pattern?"

## Lesson answers

Use these answers only for [Version 5](../modules/unit-01-polynomial-rational/lesson-1-14/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Fit a cubic by least squares using all five input and index pairs. The displayed coefficients below are rounded.

$$N(t)\approx0.001558017t^3-0.097808594t^2+1.761711452t+12.401201174$$

Use the calculator’s stored model at $t=1967-1960=7$. The prediction is about $20.47496009$, or **20.47 index points**. Since 7 lies between 0 and 37, this is interpolation.

**Problem 2.** The input 16 is within $[0,35]$, so this is interpolation. The residual is $168.61-159.40=9.21$ dollars. The positive residual means the model underestimated the recorded price by 9.21 dollars.

**Problem 3.** A population cannot be negative. Reject the prediction for 2080. Restrict the model to a range where the predictions are plausible and agree with observations. The failure in 2080 alone does not rule out a useful fit over the original interval.

**Problem 4.** The total is $240+6n$ dollars. The average is $(240+6n)/n$ dollars per rider. The number of riders is an integer from 1 through 40.

## Independent Practice Key

**Problem 1.** The estimate is $W(3)=0.185(3)+3.545=4.100$ kilograms. This is extrapolation because 3 is below 4. It is only one week outside the data range. The earlier growth rate may differ. Check an earlier measurement before relying on the prediction.

**Problem 2.** The prediction of 95,000 voters is 15 years beyond the final observation. A quadratic eventually increases or decreases without bound. The number of registered voters cannot be negative or exceed the eligible population. The forecast may be plausible in 2035, but the data range alone cannot establish this. Ask for recent counts and an estimate of the eligible population.

**Problem 3.** The input is $2021-1988=33$. The prediction is $1.06(33)+23.8=58.78$ percent. The residual is $55-58.78=-3.78$ percentage points. The model overestimates by 3.78 percentage points. The prediction is eight years beyond the data. Check recent residuals. One error cannot establish a trend. The line eventually exceeds 100 percent, so it cannot remain appropriate indefinitely.

**Problem 4.** The salt mass is $40+3x$ grams. The volume is $10+x$ liters. The concentration is $C(x)=(40+3x)/(10+x)$ grams per liter. The added volume can be any real number with $0\le x\le40$. The initial concentration is $40/10=4$ grams per liter. At capacity, $C(40)=160/50=3.2$ grams per liter. Check that the student includes the initial volume in the denominator.

**Problem 5.** Write $H(t)=at^2+bt+c$. The first height gives $c=2$. The next two give $a+b=5$ and $4a+2b=8$. Subtract twice the first equation from the second to get $2a=-2$. Thus $a=-1$ and $b=6$. The model is $H(t)=-t^2+6t+2$ meters for $0\le t\le2$ seconds. It gives $2,7,10$ meters at the three times. Accept an equivalent quadratic with a valid derivation.

## Exit Ticket Key

The prediction is $P(9)=68+4(9)=104$ percent. Year 9 is outside $[0,5]$, so the model extrapolates. The percentage of seats filled cannot exceed 100 percent. Reject the prediction for year 9.

## Prerequisite check

If the student reports a positive residual in Independent Practice Problem 3, check the subtraction order.

- **Check.** Calculate $43-47$. The difference is $-4$.
- **Model.** Subtract the prediction from the observation. With an observation of 39 percent and a prediction of 41 percent, the residual is $-2$ percentage points. The model overestimates.
- **Retry.** A model predicts 62.5 percent. The observed value is 59 percent. Find and explain the residual. It is $59-62.5=-3.5$ percentage points. The prediction is too high.
- **Return.** Repeat Independent Practice Problem 3. Check the year conversion, signed residual, units and range of validity.
