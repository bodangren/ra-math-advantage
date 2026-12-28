# Topic 3.7: Sinusoidal Function Context and Data Modeling

## CED Identity

- Unit: 3
- Unit title: Trigonometric and Polar Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `3.7`
- Learning-objective family: `3.7.A`
- Essential-knowledge family: `3.7.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-3.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 3.7.A: Construct sinusoidal function models of periodic phenomena. Use **Example 1**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 3.7.A.1: Estimate the period from the time between consecutive peaks or consecutive troughs. Check that the pattern repeats.
- EK 3.7.A.2: The highest and lowest values give the amplitude through their half-difference and the midline through their mean.
- EK 3.7.A.3: Match a measured point to the model to estimate a phase shift. Use the direction of change to select the correct part of the cycle.
- EK 3.7.A.4: Fit the model from key measurements or use sinusoidal regression. Check the fit against the data.
- EK 3.7.A.5: Use the model to predict values in its contextual domain. Explain any limit on the time interval and the precision of the prediction.

## Passwater Scaffolding Notes

Passwater introduces Topic 3.7 with the "Four Representations Framework": "To construct a model, we will need to connect information that is given **verbally, graphically, numerically, and algebraically** to the properties of a sinusoidal function graph." This framework is the organizing principle — every problem in this topic involves translating between representations.

Use graphs to estimate a period and a phase shift. For a verbal model, ask students to identify the initial position and the direction of motion. Use the temperature model to check the months of the extrema.

The pencil sharpener FRQ (Worksheet A Problem 23) is a capstone: handle 2 inches from center, 2 rotations per second, t = 0 directly below, center 3 inches above surface. Part (A): determine coordinates for F, G, J, K, P. Part (B): find a, b, c, d for h(t) = a sin(bt + c) + d. Part (C): interval analysis.

## Guided Practice

**Example 3 (Verbal):** A yo-yo moves at constant speed on a circle of radius 30 inches. Measure horizontal position from the center. At t = 0 it starts at x = 0 and moves to the right. It completes 20 turns in 5 seconds. The period is 1/4 second. The angular speed is 8π radians per second. Use x(t) = 30 sin(8πt).

**Example 4 (Verbal/Graphical):** Clock minute hand. h(t) = a sin(bt + c) + d. Max at (0, 70), min at (30, 52). a = (70 − 52)/2 = 9, d = (70 + 52)/2 = 61.

**Example 5 (Analytical):** Use T(m) = 25.7 sin(π(m − 4)/6) + 61.2 with January as month 1. July gives angle π/2 and the maximum of 86.9°F. January gives angle −π/2 and the minimum of 35.5°F. April and October both give the midline value of 61.2°F.

**Example 6 (Numerical):** Table: t = 1, 3, 4, 6, 7, 8, 11, 12; N(t) = 11.4, 9.7, 8.2, 5.2, 5.0, 6.2, 10.5, 11.3. Sinusoidal regression with 16 iterations. With the period fixed at 12 months, the model has a maximum of about 11.62 hours at t ≈ 0.73.

## Independent Practice Description

Worksheet A: 23 problems. Problems 1–8: Graphs — find period/amplitude or match expressions. Problems 9–12: Interpret context models (San Diego daylight, California snowpack, tides, trout population). Problem 13: f(x) = a sin(b(x − c)) + d, min at (4, 1), max at (8, 5), find a and d. Problem 17: Gear — P is 6 inches from center, directly below at t = 0, 4 inches above surface, clockwise, 1 revolution in 2 seconds. Answer: h(t) = 10 − 6 cos(πt). Problems 18–20: Spinner contexts with various rotation rates. Problem 21: Table with F(t) values, sinusoidal regression, find F(6). Problem 23: Pencil sharpener FRQ.

Worksheet B: 6 problems. Problem 5: F(4,64), G(7,50), J(10,36), K(13,50), P(16,64) — find a, b, c, d for h(t) = a cos(bt + c) + d. Problem 6: F(0, −2), G(π, 6), J(2π, 10), K(3π, 6), P(4π, −2) — find a, b, c, d. Do not assign Problem 6 before you check the points on the worksheet. These points do not fit a sinusoid: the mean of −2 and 10 is 4, not 6. If the midline is 6 and the maximum is 10, use F(0, 2) and P(4π, 2).

## FRQ Expectations

FRQ 3 (NO calculator): Subskills for 3.7: translating verbal context into sinusoidal equation, interpreting parameters in context (amplitude = radius/height variation, period = rotation time, midline = center height, phase shift = starting position). Part (A) coordinates, Part (B) find a/b/c/d, Part (C) interval behavior. AP practices: 1.A, 1.B, 2.A, 2.B, 3.A, 3.B, 3.C.

## App-Build Notes

- Recommended componentKey: `comprehension-quiz`
- Rationale: Context and data modeling problems test comprehension — students must interpret verbal, graphical, and numerical information to construct sinusoidal equations.
- Calculator requirement: NO calculator for FRQ 3 practice. Calculator may be used for sinusoidal regression in non-FRQ problems.
- Graphing needs: Given data table, overlay sinusoidal curve. Annotate max/min points. Show one complete period.
- Phase package daily phases:
  - Warm-Up: Describe a real-world situation that can be modeled by a sinusoidal function. What are the period and amplitude in your example?
  - Topic Introduction: Passwater four-representations framework — verbal, graphical, numerical, algebraic.
  - Scaffolded Examples: Examples 3–5 (verbal → equation, interpret model).
  - Guided Practice: Worksheet A Problems 9–12 (interpret context models).
  - Independent Practice: Worksheet A Problem 17 (gear), Problem 21 (table regression), or Problem 23 (pencil sharpener FRQ).
  - Exit Evidence: A spinner has radius 10 feet and completes 4 rotations in 8 seconds. Write a sinusoidal function for the x-coordinate.
  - CAP Reflection: "When given a word problem, how do you decide whether to use sine or cosine? What do each of the four parameters a, b, c, d represent in context?"

## Additional Notes

**After Independent Practice.** The handle starts at its lowest point. The center height is 3 inches and the radius is 2 inches. Two turns per second give an angular speed of 4π radians per second. Use h(t) = 3 − 2 cos(4πt). Check h(0) = 1 and h(1/4) = 5. On (1/8, 1/4) second the handle rises and the graph is concave down.

The gear problem (Worksheet A Problem 17) is a common error trap: point P starts directly below the center, so the initial height is center minus radius. The radius is 6 inches. The center height is 4 + 6 = 10 inches. The correct model is h(t) = 10 − 6 cos(πt), not h(t) = 10 + 6 cos(πt). The negative cosine gives a start at the lowest point. Check h(0) = 4 and h(1) = 16. Students who choose 6 − 4 cos(πt) exchange the radius and the bottom clearance.

Sinusoidal regression in Problem 21 uses a calculator with 16 iterations to fit a sinusoidal curve to data: F(t) values at t = 1, 3, 4, 7, 9, 11. Students find F(6) by evaluating the regression equation. This connects to AP exam expectations for data modeling.

The quiz after Topics 3.6–3.7 tests both transformation identification and context-based modeling, combining all skills from the sinusoidal function unit.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-03-trigonometric-polar/lesson-3-7/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** One turn takes $8/4=2$ seconds. The angle changes by $\pi$ radians per second in magnitude. With the center at $x=0$, the maximum is 10 feet at $t=0$. Use $x(t)=10\cos(\pi t)$ feet.

**Problem 2.** With $a>0$, the amplitude is $a=(70-52)/2=9$ and the midline height is $d=(70+52)/2=61$ in the given height units.

**Problem 3.** At the minimum, sine equals $-1$. Solve $\pi(m-4)/6=-\pi/2$ to get $m=1$, January. The temperature is $61.2-25.7=35.5$ degrees Fahrenheit.

## Independent Practice Key

**Problem 1.** Two rotations per second give $4\pi$ radians per second. Use $h(t)=2\sin(4\pi t-\pi/2)+3$ inches. The handle starts at 1 inch and reaches 5 inches after half a turn, or $1/4$ second.

**Problem 2.** At day 172 the cosine equals 1, so the maximum is $12.250+2.715=14.965$ hours. The next minimum is half a cycle later at $172+\pi/0.017\approx356.8$, about day 357. The minimum is $12.250-2.715=9.535$ hours.

**Problem 3.** The amplitude is 3.2 output units. The angle increases by 0.52 radians per input unit. The midline is 8.3 output units. At $t=1$ the model gives $3.2(1)+8.3=11.5$. It overestimates the observation of 11.4 by 0.1 unit. At $t=3,6,8,11$ the predictions are about $9.92,5.56,5.49,9.80$. The largest absolute error in the table is about 0.71 unit at $t=8$.

## Exit Ticket Key

The period is $8/4=2$ seconds. Use $h(t)=15+10\cos(\pi t)$ feet. The height starts at 25 feet and falls to 5 feet after 1 second. Accept equivalent forms.

## Prerequisite check

If the student uses rotations per second as the coefficient of time in Independent Practice Problem 1, check the unit conversion.

- **Check.** How many radians are in three full turns? Multiply $3(2\pi)=6\pi$ radians.
- **Model.** A wheel completes five turns in 10 seconds. Multiply $5/10$ turns per second by $2\pi$ radians per turn to get $\pi$ radians per second.
- **Retry.** A point starts at the bottom of a wheel of radius 3 meters. The center is 7 meters high. The wheel turns uniformly three times per second. Write a sine model. Use $h(t)=3\sin(6\pi t-\pi/2)+7$ meters for $t$ seconds. Its initial height is 4 meters.
- **Return.** Repeat Independent Practice Problem 1. Check the initial height and the time for one full turn.
