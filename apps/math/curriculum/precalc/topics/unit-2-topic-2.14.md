# Topic 2.14: Logarithmic Function Context and Data Modeling

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.14`
- Learning-objective family: `2.14.A`
- Essential-knowledge family: `2.14.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.14.A: Construct a logarithmic function model. Use **Example 1**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 2.14.A.1: A logarithmic model fits inputs that change by a fixed factor for equal output steps. For y = log_b(x/x_0), a whole-number output counts the factors of b from the positive starting value x_0.
- EK 2.14.A.2: Given a factor b per output unit and a positive zero x_0, use y = log_b(x/x_0). Alternatively, substitute two suitable data points into y = a + c·ln(x) and solve for a and c.
- EK 2.14.A.3: Shift or scale a·log_b(x) to match the starting conditions and change in a data set. Check the domain after each shift.
- EK 2.14.A.4: Use logarithmic regression to fit y = a + c·ln(x) to positive input data. Check the predictions against the observations.
- EK 2.14.A.5: The natural logarithm can model a response to proportional change. In a + c·ln(x), doubling x adds c·ln(2) to the output.
- EK 2.14.A.6: Use the model to predict an output or solve for an input. Check the context and the limits of the data before extrapolating.

## Passwater Scaffolding Notes

Use two points to construct L(x) = a + b ln(x). Then use regression to fit a larger data set. Compare the direction of change with the sign of b. Discuss the units and the interval where each prediction makes sense.

## Guided Practice

**Example 1:** L(x) = a + b ln x. Table: x = 2 → L = 3, x = 5 → L = 7.
- (a) Two equations: 3 = a + b ln(2) and 7 = a + b ln(5)
- (b) Subtract to obtain 4 = b ln(5/2). Thus b = 4/ln(5/2) ≈ 4.365. Use the exact value for a = 3 − b ln(2) ≈ −0.026.

**Example 2:** Church size vs. pastor salary data: 75→42, 120→58, 250→70, 300→79, 450→88, 650→95, 900→110, 1500→125, 2500→138, 5000→175.
- (a) Logarithmic regression: S(p) = a + b ln(p).
- (b) Predicted salary for church size 500: S(500) = a + b ln(500).

**Example 3.** A sensor assigns a score of 70 at input 5 × 10⁻⁵ and 120 at input 1. Fit S(x) = a + b log(x).
- At input 1, a = 120. At input 5 × 10⁻⁵, b = −50/log(5 × 10⁻⁵) ≈ 11.625.
- The model gives S(10⁴) ≈ 166.5. This input is well outside the observations. Explain why the prediction needs verification.

**Worksheet A — Problem 1:** f(x) = a + b ln x. Table: x = 1 → 2, x = 6 → 10.
- 2 = a + b ln(1) = a + 0 → a = 2. Then 10 = 2 + b ln(6) → b = 8/ln(6) ≈ 4.465.

**Additional sensor model.** A score is 9.5 at a displacement of 21 micrometers and 7 at 180 micrometers.
- For M(d) = a + b ln(d), subtract the two equations to obtain b = 2.5/ln(21/180) ≈ −1.164. Then a = 9.5 − b ln(21).
- Use a positive displacement. Explain why increasing the displacement decreases the score.

## Independent Practice Description

Construct models from two data points. Fit a logarithmic curve to several observations. Check both the fitted values and the units. Use the second sensor in Problem 4 to interpret a decrease in the score.

## FRQ Expectations

- FRQ 2 (Modeling Non-Periodic): Constructing logarithmic models from data, interpreting predictions in context.
- Subskills: two-point model construction, regression, contextual interpretation, equivalent form conversion.
- AP practices: 1.B (interpret in context), 2.A (calculate), 3.B (justify model choice).

## App-Build Notes

- Recommended componentKey: `comprehension-quiz`
- Rationale: Students must understand when a logarithmic model is appropriate and how to construct/interpret one.
- Calculator requirement: Calculator allowed for LnReg/LogReg and solving systems.
- Graphing needs: Scatterplot with logarithmic curve overlay.
- Phase package daily phases:
  - Warm-Up: "If salaries increase quickly at first then slow down, is this exponential or logarithmic growth?"
  - Topic Introduction: Present logarithmic model form y = a + b ln(x); show real-world examples (sensor data and salaries).
  - Scaffolded Examples: Examples 1–3 (two-point construction, regression, sensor data).
  - Guided Practice: Students create model for L(x) = a + b ln x with x = 2 → L = 3, x = 5 → L = 7.
  - Independent Practice: Fit two-point models. Check the sensor prediction in Problem 4.
  - Exit Evidence. For f(x) = a + b ln(x), use f(1) = 3 and f(5) = 9. Write both equations and find a.
  - CAP Reflection: "How does logarithmic growth differ from exponential growth? Give a real-world example of each."

## Lesson answers

Use these answers only for [Version 3](../modules/unit-02-exponential-logarithmic/lesson-2-14/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Use $11=a+b\ln(3)$ and $14.5=a+b\ln(10)$. Subtract to get $3.5=b\ln(10/3)$.
Thus $b=3.5/\ln(10/3)\approx2.907$ and $a=11-b\ln(3)\approx7.806$. Keep the exact value of $b$ until the final step.

**Problem 2.** Divide each displacement by the reference of 2 micrometers. The equations are $4=a+b\log(20/2)=a+b$ and $7=a+b\log(200/2)=a+2b$. Subtract to get $b=3$. Then $a=4-3=1$.

**Problem 3.** The prediction is $S(500)=25+18\ln(500)\approx136.863$ thousand dollars. This is about 136,863 dollars.

## Independent Practice Key

**Problem 1.** Since $\ln(1)=0$, $a=-2$. Then $3=-2+b\ln(16)$, so $b=5/\ln(16)\approx1.803$.

**Problem 2.** Subtract $5=a+b\log(2)$ from $12=a+b\log(20)$. This gives $7=b\log(10)=b$. Thus $a=5-7\log(2)\approx2.893$. Since $\log(100)=2$, the prediction is $h(100)=19-7\log(2)\approx16.893$.

**Problem 3.** The score increases by 32 as hours increase by a factor of 6. Thus $b=32/\ln(6)$ and $a=40-b\ln(5)$. The model is $L(t)=40+(32/\ln(6))\ln(t/5)$ for $t>0$.
At 100 hours it predicts $40+32\ln(20)/\ln(6)\approx93.50$ points. This prediction extends beyond the observed 5 to 30 hours.

**Problem 4.** Subtract the two equations to get $-12=b\ln(54/6)$. Thus $b=-12/\ln(9)$ and $a=30-b\ln(6)$.
Use $S(d)=30-12\ln(d/6)/\ln(9)$ for $d>0$. At 18 meters the score is $30-12\ln(3)/\ln(9)=24$. The logarithm increases, but its negative coefficient makes the score decrease.

## Exit Ticket Key

The equations are $4=a+b\ln(1)$ and $16=a+b\ln(9)$. Thus $a=4$ and $b=12/\ln(9)$.
In logarithmic growth, equal input factors give equal output increases. For example, multiplying sound intensity by 10 adds 10 decibels in the lesson model.
In exponential growth, equal input increases give equal output factors. At a fixed annual growth rate of 5%, an untouched balance grows by a factor of 1.05 each year.

## Prerequisite check

If the student replaces $\ln(30)-\ln(5)$ with $\ln(25)$ in Independent Practice Problem 3, check the quotient rule.

- **Check.** Evaluate $\ln(12)-\ln(3)$ as one logarithm. The answer is $\ln(12/3)=\ln(4)$.
- **Model.** For $y=a+b\ln(x)$, an increase of 8 from $x=2$ to $x=10$ gives $8=b\ln(10/2)$. Thus $b=8/\ln(5)$.
- **Retry.** For the same model form, outputs increase from 7 to 16 as inputs increase from 4 to 12. Find $b$. The answer is $9/\ln(12/4)=9/\ln(3)$.
- **Return.** Repeat Independent Practice Problem 3. Check the input ratio and the 100-hour prediction.
