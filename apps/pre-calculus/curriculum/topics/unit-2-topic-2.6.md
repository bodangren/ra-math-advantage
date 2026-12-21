# Topic 2.6: Competing Function Model Validation

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.6`
- Learning-objective families: `2.6.A`, `2.6.B`
- Essential-knowledge families: `2.6.A.*`, `2.6.B.*`
- Mathematical practices: `2.A`, `3.C`

## Source References

- [College Board AP Precalculus Course and Exam Description (CED), Fall 2026, page 63](https://apcentral.collegeboard.org/sites/default/files/pdf/ap-precalculus-course-and-exam-description.pdf#page=70)
- [College Board CED clarifications and corrections, page 3](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-ced-clarification-and-guidance.pdf#page=3)
- Local CED index: `source/college-board/ced-topic-index.json`
- Local CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md#topic-2.6`
- Student tasks: [Lesson 2-6](../modules/unit-02-exponential-logarithmic/lesson-2-6/lesson.md)

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.6.A: Construct linear, quadratic, and exponential models based on a data set. Use **Example 1**. Check **Problem 1** in Independent Practice.
- LO 2.6.B: Validate a model constructed from a data set. Use **Example 2**. Check **Problem 2** in Independent Practice.

## CED Essential Knowledge

- EK 2.6.A.1: A linear, quadratic or exponential model can fit data when the rate of change varies only slightly.
- EK 2.6.A.2: Compare the models with the situation and the input interval in mind.
- EK 2.6.B.1: Subtract the prediction from the observation. Plot the input horizontally and the residual vertically. Scatter around zero without a clear pattern supports the fit.
- EK 2.6.B.2: A positive residual means the model underestimates. A negative residual means it overestimates. Use the absolute residual for size. Compare intervals and decide which direction of error costs more.

## Passwater Scaffolding Notes

Use the Topic 2.6 notes and worksheets A and B for scatterplots and residuals.
Use the lesson tasks below to assess construction and validation separately.
For an equal input step of 2, a decrease of about 3 gives a rate near $-1.5$ per unit.
A rise followed by a fall suggests a peak. A quadratic with a maximum opens downward.
A curve in a residual plot alone cannot establish which model to use.

## Worked Example Key

1. Use the plant areas at weeks 0, 1, and 2. The endpoint slope is 5. The second difference is 2. The weekly growth factor is 1.5.
2. The models are $L(x)=8+5x$, $Q(x)=8+3x+x^2$, and $E(x)=8(1.5)^x$.
3. See Example 2 in the lesson for the complete residual table. The maximum absolute errors on weeks 3 through 6 are 53.3, 29.3, and 0.2 square meters, respectively.
4. Choose the exponential model on this interval. The patch cannot expand indefinitely in a finite space.

## Free-Response Question (FRQ) Expectations

- For 2.6.A, require three equations and work that connects each coefficient to the data. Accept equivalent forms.
- For 2.6.B, require correctly labeled plots, a residual calculation, and a decision that uses error size and context.
- If the equations are incorrect, supply the correct models for a separate validation check. Record the two results separately.
- If a student reverses the sign, ask which amount is larger, the observed value or the prediction. Repeat the subtraction with units.
- If a student uses the full two-step ratio as the base, ask for the factor whose square equals that ratio. Then retry the original fit.

## App-Build Notes

- Use the `lesson-written-response` componentKey for the worked and guided tasks. The teacher reviews the written work.
- The independent practice candidate covers validation in Problem 2. Review construction in Problem 1 separately.
- Allow a graphing calculator. Keep full precision until the final subtraction.

## Lesson answers

Use these answers only for [Version 2](../modules/unit-02-exponential-logarithmic/lesson-2-6/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1 (2.6.A).** The first three areas are 4, 6, and 9 square meters.

- The endpoint slope is $(9-4)/2=2.5$. Thus $L(x)=4+2.5x$.
- For $Q(x)=4+bx+ax^2$, solve $a+b=2$ and $4a+2b=5$. Thus $Q(x)=4+1.5x+0.5x^2$.
- The factor is $\sqrt{9/4}=1.5$. Thus $E(x)=4(1.5)^x$.

**Problem 2 (2.6.B).** Plot stage horizontally and residual in square meters vertically. Each column gives the three vertical coordinates for one stage.

| Model | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|
| $L$ | 1.7 | 4.1 | 7.3 | 12.1 |
| $Q$ | 0.2 | 0.1 | -0.2 | 0.1 |
| $E$ | -0.3 | -2.15 | -6.575 | -14.4625 |

The line underestimates the area. The exponential model overestimates it. Both differences grow in size.
The quadratic residuals stay within 0.2 square meters of zero and have no clear trend.
Choose the quadratic. The product of two increasing linear dimensions gives a quadratic area.

## Independent Practice Key

**Problem 1 (2.6.A).** The base panel uses 16 liters.

- The endpoint slope is $(25-16)/2=4.5$. Thus $L(x)=16+4.5x$.
- Solve $a+b=4$ and $4a+2b=9$ for the quadratic. Thus $Q(x)=16+3.5x+0.5x^2$.
- The factor is $\sqrt{25/16}=1.25$. Thus $E(x)=16(1.25)^x$.
- Expect a line because each identical panel should require about the same additional volume of paint.

**Problem 2 (2.6.B).** Plot the extra panel count horizontally and the residual in liters vertically. Accept consistent rounding after subtraction.

| Model | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|
| $L$ | -0.1 | 0.2 | -0.2 | -0.1 |
| $Q$ | -1.6 | -3.8 | -7.7 | -12.1 |
| $E$ | -1.85 | -4.8625 | -10.528125 | -18.13515625 |

The maximum absolute errors are 0.2, 12.1, and about 18.135 liters, respectively.
Choose the line. Its residuals stay near zero. Both curves overestimate use by increasing amounts.
At 4 extra panels the order is 34 liters. The crew needs 34.2 liters. The shortage is 0.2 liters.
A small overestimate leaves spare paint. A large overestimate increases cost and waste.

**Problem 3 (2.6.B).** The regression predicts a change of $2(-1.495)=-2.99$ over two input units.
At inputs 0, 2, 4, 6, and 8, the predicted values are 11.08, 8.09, 5.1, 2.11, and -0.88.
The residuals in order are -0.08, 0.11, -0.1, 0.19, -0.12.
They alternate around zero. They show no sustained trend or clear curvature. The line is plausible on this interval.
Accept a concern about the alternating signs if the student explains why more observations would help.

## Exit Ticket Key

 The residual is $21.4-21=0.4$ liters. The absolute error is 0.4 liters.
The crew would lack 0.4 liters. One observation cannot show an interval pattern.

## Prerequisite check

If the student predicts a surplus when the observed amount exceeds the prediction, check the order of subtraction.

- **Check.** A prediction is 12 liters. The crew uses 10 liters. Compute the residual. The answer is $10-12=-2$ liters.
- **Model.** For an order of 7 liters and actual use of 8.5 liters, $8.5-7=1.5$ liters. A positive residual means a shortage when the order matches the prediction.
- **Retry.** A model predicts 13.8 liters. The crew uses 13.1 liters. The residual is $13.1-13.8=-0.7$ liter. There is 0.7 liter left.
- **Return.** Repeat the exit ticket. Require the signed residual, absolute error and effect on the order. Check the reason that a single observation cannot validate a model.
