# Lesson 1-14 — Function Model Construction and Application

Unit: 1
Topic: 1.14
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

In Topic 1.13, you learned to select a model type. Now you'll build the model and use it to make predictions. But here's the critical question: is every prediction equally trustworthy? If a model is built from data spanning 2010–2020, can you reliably predict what happens in 2050? Today we explore interpolation vs. extrapolation and learn to critically evaluate when a model's predictions are appropriate.

## Vocabulary

### Section: text

- **Regression equation** — The function obtained by fitting a model to data using technology.
- **Interpolation** — Predicting output values for inputs **within** the data range (generally reliable).
- **Extrapolation** — Predicting output values for inputs **beyond** the data range (less reliable).
- **Model appropriateness** — Whether the model's long-term behavior matches real-world constraints.
- **Domain restriction** — The range of input values where the model is valid.

## Learn

### Section: text

**EK 1.14.A.1:** A regression model constructed from data can predict outputs for inputs within the data range (interpolation) and beyond it (extrapolation).

**EK 1.14.A.2:** Extrapolation carries risk because the model may not continue to behave as the real-world situation does. Assess whether the model's end behavior is consistent with the context.

**EK 1.14.A.3.** Residuals should be small enough for the intended use and scatter around zero without a pattern. A trend or curve can indicate a poor fit.

### The Four Components of Every Regression Problem

1. **Select** and justify the model type.
2. **Write** the regression equation.
3. **Predict** using the model (state whether it's interpolation or extrapolation).
4. **Evaluate** appropriateness — especially for extrapolation.

### Extrapolation Warnings

- **Cubic models:** End behavior goes to $±∞$. Unrealistic for bounded quantities like population, stock prices, or weight.
- **Linear models:** Extrapolation is safer when the trend is stable and the prediction is close to the data range.
- **Always ask:** Does the prediction make sense in context?

## Worked Example

### Section: text

**Example 1:** Baby weight: $W(t) = 0.185t + 3.545$. Predict weight at $t = 10$ weeks.

$W(10) = 0.185(10) + 3.545 = 5.395$ kg.

This is **interpolation** because 10 falls within the data range $4 ≤ t ≤ 12$.

**Example 2.** A rate model uses inputs $0,1,2,3,5$ years and outputs $1.5,2.5,1.9,0.5,4.5$ percent. Fit a cubic by least squares. Predict the rate at $t=8$.

The model is $R(t)\approx 0.293711t^3-1.899461t^2+2.759389t+1.467655$. Keep the unrounded coefficients in your calculator. The predicted rate is about 52.36%. This is extrapolation because $8>5$. The estimate is far above the observed rates. Check new observations before using this model beyond year 5.

**Example 3.** Let $F(t)=1.06t+23.8$ model a percentage of doctors. Here $t$ counts years since 1988. The data cover $0\le t\le25$. Predict the percentage for 2008.

The input is $2008-1988=20$. The prediction is $F(20)=1.06(20)+23.8=45$. This gives 45%. The input is within the observed range, so the estimate is an interpolation.

**Example 4:** A printer charges 120 dollars to set up a job and 3 dollars for each poster. Model the average cost per poster for an order of $n$ posters.

**Solution:** The total cost is $120+3n$ dollars. Divide the total by the number of posters. The average cost is $A(n)=(120+3n)/n=3+120/n$ dollars per poster. The domain consists of positive integers. At $n=20$ the cost is $180/20=9$ dollars per poster. Larger orders spread the setup charge over more posters. The average approaches 3 dollars from above.

**Example 5.** A tracking system records heights of 1, 4 and 11 meters at 0, 1 and 2 seconds. Construct a quadratic for this interval.

Write $h(t)=at^2+bt+c$. The first value gives $c=1$. The coefficient equations for the other values are $a+b=3$ and $4a+2b=10$. Subtract twice the first equation from the second. Then $2a=4$, so $a=2$ and $b=1$. The model is $h(t)=2t^2+t+1$ for $0\le t\le 2$. Substitution gives 1, 4 and 11 meters. These measurements give no evidence for motion outside this interval.

## Guided Practice

### Section: text

**Problem 1:** A natural gas consumption index has values $12.4,21.8,20.4,19.3,22.6$ at $t=0,10,22,30,37$ years after 1960, respectively. Fit a cubic regression with a calculator. Predict the index for 1967 to the nearest hundredth. Use unrounded coefficients. Is this interpolation or extrapolation?
*Hint:* Check whether $t = 7$ falls within the data range.

**Problem 2:** A price model uses data for $0\leq t\leq 35$ days. At $t=16$, the recorded price is 168.61 dollars. The model predicts 159.40 dollars. Is this interpolation or extrapolation? Compute and interpret the residual.
*Hint:* Residual = Actual − Predicted.

**Problem 3:** A cubic model predicts a population will be negative in the year 2080. What does this tell you about the model's appropriateness for long-term prediction?
*Hint:* Can population ever be negative?

**Problem 4:** A group rents a bus for 240 dollars. Each rider also pays a 6 dollar admission fee. The bus holds 40 riders. Write a rational model for the average cost per rider. Give the domain.

**Hint:** Find the total cost for $n$ riders before dividing by $n$.

## Independent Practice

### Section: text

**Problem 1:** A model for a baby’s weight in kilograms is $W(t)=0.185t+3.545$. The data cover ages 4 through 12 weeks. Predict the weight at $t=3$ weeks. Is this interpolation or extrapolation? Discuss reliability.

**Problem 2:** A model predicts the number of registered voters will be 95,000 in 2035. The original data spans 2000–2020. The model is quadratic. Evaluate whether this extrapolation is reasonable, considering that quadratic functions have unbounded end behavior.

**Problem 3:** Use $F(t)=1.06t+23.8$ for the percentage of doctors who are women. Here $t$ counts years since 1988. The data cover $0\le t\le25$. For 2021, use a recorded value of 55%. Compute the residual in percentage points. Interpret its sign and discuss whether the linear model remains appropriate.

**Problem 4:** A tank holds 10 liters of water with 40 grams of dissolved salt. A solution with 3 grams of salt per liter flows into the tank. The tank holds at most 50 liters. No liquid leaves. Assume the volumes add. Construct a rational function for the salt concentration after $x$ liters enter. State the domain and units. Check the model when $x=0$ and when the tank is full. Show your work to your teacher.

**Problem 5.** A platform is 2 meters high at 0 seconds, 7 meters high at 1 second and 10 meters high at 2 seconds. Assume its height is a quadratic function of time. Construct a model $H(t)$ on $0\le t\le2$. Show how you find its coefficients. Verify all three heights.

## Reflection

### Section: text

**Exit Ticket:** A model predicts the percentage of seats filled on a train with $P(t)=68+4t$. The data cover years 0 through 5. Predict the percentage in year 9. Classify the prediction and explain whether the model is useful at that time.

**Lesson Summary.** Compare each input with the observed range. Check residuals, the context and any physical limits before using a prediction. Interpolation alone does not guarantee accuracy.
