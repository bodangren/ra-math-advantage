# Topic 2.15: Semi-log Plots

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.15`
- Learning-objective families: `2.15.A`, `2.15.B`
- Essential-knowledge families: `2.15.A.*`, `2.15.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.15.A: Determine if an exponential model is appropriate by examining a semi-log plot of a data set. Use **Example 2**. Check **Problem 1** in Independent Practice.
- LO 2.15.B: Construct the linearization of exponential data. Use **Example 3**. Check **Problem 3** in Independent Practice.

## CED Essential Knowledge

- EK 2.15.A.1: A semi-log graph has one logarithmic axis. Use a linear input axis and a logarithmic output axis with base n > 1. Equal distances on the output axis represent equal factors. The original positive outputs keep their values. An exponential model gives a straight line.
- EK 2.15.A.2: If the logarithms of the outputs approach a linear pattern at large inputs, test a transformed exponential model. A vertical shift can affect the smaller inputs. Check the fit across the full interval.
- EK 2.15.B.1: Fit a line to the points (x, log_n(y)). Use two points or a linear regression. Convert the predictions back to the original units.
- EK 2.15.B.2: For y = a·b^x with a > 0 and b > 0, log_n(y) = log_n(a) + x·log_n(b). The slope is log_n(b) and the intercept is log_n(a).

## Passwater Scaffolding Notes

Passwater introduces semi-log plots as a tool for visualizing exponential data that spans many orders of magnitude. Key insight: exponential data that curves on a normal plot becomes a straight line on a semi-log plot. Scaffolding: (1) plot points on semi-log axes (understanding that y-axis marks are proportional — e.g., 1, 10, 100, 1000), (2) identify which data is exponential by checking linearity on semi-log, (3) write linear models for semi-log plots of the form log_n(y) = log_n(a) + x · log_n(b), (4) convert back to exponential model y = a · b^x. Passwater uses contexts: English American population, Mr. Passwater's joke spreading. Misconception: equally-spaced marks on a log-scaled axis represent multiplicative (not additive) steps; the actual y-values don't change.

## Guided Practice

**Example 1:** English American population on semi-log plot — justify why exponential model is appropriate.
- The plot appears linear on the semi-log scale, which is the signature of exponential data.

**Example 2.** Which function gives an exact straight line with a positive slope when the output axis uses a logarithmic scale?
- (A) P(t) = 2 + 2t (linear) — would NOT appear linear on semi-log
- (B) P(t) = 2 + 2^t (exponential with translation) gives 3, 4 and 6 at inputs 0, 1 and 2. The ratios 4/3 and 6/4 differ. The points approach a line at large inputs, but the full plot curves.
- (C) P(t) = 2 + 2 log(t) (logarithmic) — would curve on semi-log
- (D) P(t) = 2 · 2^t (exponential) — would appear perfectly linear on semi-log ✓

**Example 3.** Inputs 1, 2, 3, 4, 5 give outputs 40, 60, 90, 135, 202.5. Plot the points with a logarithmic output axis.
- Each ratio is 1.5. The points lie on a straight line. Rounding the last output to 203 changes the last ratio.

**Example 4:** Plot on semi-log: A(0,200), B(1,25), C(2,7), D(3.2,800), E(4.6,1.5).
- On the log-scaled y-axis, plot each point at its x-coordinate and at the log-scaled position of its y-value.

**Example 5.** Use the exact data from Example 3.
- Each input step adds log(1.5) to log(y). The line is log(y) = log(40) + (x − 1)log(1.5).
- The exponential model is y = 40·1.5^(x − 1).

**Worksheet A — Problem 3:** Table: x: 10,20,30,40,50 → g(x): 30,90,270,810,2430. Which graph on semi-log?
- Ratios: 90/30 = 3, 270/90 = 3, 810/270 = 3, 2430/810 = 3. Constant ratio → exponential → linear on semi-log.

**Worksheet A — Problem 9.** Use the values from Problem 3.
- The outputs triple over 10 input units. The line is log(y) = log(30) + ((x − 10)/10)log(3). Its slope is log(3)/10.
- The exponential model is y = 30·3^((x − 10)/10) = 10·3^(x/10). At x = 20, the model gives 90.

## Independent Practice Description

Students plot points on semi-log axes (A(0,5), B(1,300), C(2,20), D(3,150), E(4,100)), identify which data appears linear on semi-log (indicating exponential data), read coordinates from log-scaled axes, write linear models for semi-log plots, and convert to exponential models. Problem 10 asks about residual plots for exponential regression from semi-log data.

## FRQ Expectations

- FRQ 2 (Modeling Non-Periodic): Reading values from semi-log plots, constructing exponential models from semi-log linear models.
- FRQ 1 (Function Concepts): Interpreting semi-log displays.
- Subskills: plotting on log-scaled axes, identifying exponential data from semi-log linearity, model conversion.
- AP practices: 1.B (interpret semi-log display), 2.A (calculate from log-scaled axes), 3.A (connect normal and semi-log representations).

## App-Build Notes

- Recommended componentKey: `fill-in-the-blank`
- Rationale: Semi-log plot interpretation requires filling in log-scaled coordinates and completing the conversion formula log_n(y) = log_n(a) + x · log_n(b).
- Calculator requirement: Calculator allowed for log computations and regression.
- Graphing needs: Semi-log coordinate plane (logarithmically scaled y-axis) for plotting and interpreting.
- Phase package daily phases:
  - Warm-Up: "What does it mean to 'logarithmically scale' an axis? Does it change the data values?"
  - Topic Introduction: Define semi-log plot; show that exponential data appears linear; equally-spaced marks are proportional.
  - Scaffolded Examples: Examples 1–3 (justify exponential from semi-log, identify exponential data, plot points).
  - Guided Practice: Students plot on semi-log, write linear model for Example 3 data, convert to exponential.
  - Independent Practice: Worksheet A problems 1–10 (plotting, identification, model writing, conversion, residuals).
  - Exit Evidence: "x: 10,20,30,40,50 → g(x): 30,90,270,810,2430. Would this data appear linear on a semi-log plot? Why?"
  - CAP Reflection: "Why does exponential data appear linear on a semi-log plot? What happens to the y-values when you use a log scale?"

## Lesson answers

Use these answers only for [Version 4](../modules/unit-02-exponential-logarithmic/lesson-2-15/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Use a linear horizontal axis. On the vertical axis, place 1, 10, 100 and 1000 at equal intervals. Use the base 10 logarithm to locate each height above the mark for 1. Keep the original output labels.

| Point | Horizontal coordinate | Output | Height in intervals |
|---|---:|---:|---:|
| A | 0 | 200 | 2.301 |
| B | 1 | 25 | 1.398 |
| C | 2 | 7 | 0.845 |
| D | 3.2 | 800 | 2.903 |
| E | 4.6 | 1.5 | 0.176 |

**Problem 2.** Yes to both. For each unit input step, $15/5=45/15=135/45=405/135=3$. Thus $f(x)=5\cdot3^x$. Its semi-log equation $\log(f(x))=\log(5)+x\log(3)$ is linear.

**Problem 3.** The slope is $m=(\log(800)-\log(10))/(4-1)=\log(80)/3$. The intercept is $c=1-m$. Thus $\log(y)=1+(\log(80)/3)(x-1)$. The base is $b=80^{1/3}$ and $a=10/b$. The exponential model is $y=(10/80^{1/3})(80^{1/3})^x$.

## Independent Practice Key

**Problem 1.** The input step is 1 in each table. Check the four plotted points in each case. At equal horizontal steps, compare changes in $\log(y)$. Plot (a) gives a rising line. Plot (b) has decreasing slopes. Plot (c) gives a falling line.

- **(a)** Yes. Doubling the output adds $\log(2)$ to each height.
- **(b)** No. The ratios $5/2,10/5,17/10$ vary, so the height changes vary.
- **(c)** Yes. Halving the output subtracts $\log(2)$ from each height.

**Problem 2.** The intercept is $\log(5)$. The slope is $(\log(40)-\log(5))/3=\log(8)/3=\log(2)$. Thus $\log(y)=\log(5)+x\log(2)$ and $y=5\cdot2^x$.

**Problem 3.**

- **(a)** The ratios $18/2=162/18=1458/162=13122/1458=9$ apply to input steps of 2. Thus $b^2=9$ and $b=3$.
- **(b)** The slope is $\log(9)/2=\log(3)$. Use $(1,2)$ to get $\log(y)=\log(2)+(x-1)\log(3)$.
- **(c)** Exponentiate to obtain $y=2\cdot3^{x-1}=(2/3)3^x$.

**Problem 4.** Equal vertical intervals have constant differences $\log(y_2)-\log(y_1)=\log(y_2/y_1)$. This requires a constant ratio of outputs. The marks 1, 10, 100 and 1000 have ratio 10.

## Exit Ticket Key

Each input step of 3 halves the output. The height change is always $\log(1/2)$, so the points lie on a descending line. The exponential model is $y=320(1/2)^{x/3}$. The one-unit factor is $(1/2)^{1/3}$.

## Prerequisite check

If the student uses 9 as the one-unit factor in Independent Practice Problem 3, check how many input steps the ratio spans.

- **Check.** Count the unit steps from 4 to 6. There are $6-4=2$ steps.
- **Model.** A positive factor repeated twice produces a multiplier of 16. Solve $b^2=16$ to get $b=4$.
- **Retry.** An exponential model passes through $(0,2)$ and $(3,250)$. Find the one-unit factor. Since $b^3=250/2=125$, the factor is 5.
- **Return.** Repeat Independent Practice Problem 3. Check the one-unit factor, slope and initial value.
