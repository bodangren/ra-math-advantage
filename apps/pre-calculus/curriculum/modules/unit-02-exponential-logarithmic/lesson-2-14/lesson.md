# Lesson 2-14 — Logarithmic Function Context and Data Modeling

Unit: 2
Topic: 2.14
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

A logarithmic model can increase while its rate of change decreases. For $L(x)=a+b\ln x$ with $b>0$, equal additive increases in $x$ produce smaller output increases at larger inputs. Equal multiplicative changes produce equal output changes: $L(2x)-L(x)=b\ln2$.

Compare to exponential growth:
- **Exponential**: slow start, then rapid acceleration (population growth, compound interest).
- **Logarithmic**: rapid start, then gradual leveling off (salary vs. experience, sound vs. intensity).

The Richter scale for earthquakes, decibels for sound, and pH for acidity all use logarithmic models because the underlying data spans many orders of magnitude.

A logarithmic model has the form $y = a + b \ln(x)$ or $y = a + b \log(x)$, where $a$ and $b$ are constants and $b \ne 0$.

## Vocabulary

### Section: text

- **Logarithmic model**. Use $L(x)=a+b\ln(x)$ for $x>0$. If $b>0$, the function increases at a decreasing rate. If $b<0$, the function decreases.
- **Two-point model construction**: Given two data points, write two equations in $a$ and $b$, then solve the system.
- **Regression (LnReg / LogReg)**: A calculator method for finding the best-fit logarithmic model from a dataset.
- **Logarithmic scale**: A measurement scale where each equal interval represents a multiplicative change (e.g., Richter, decibels, pH).

## Learn

### Section: text

**Constructing a logarithmic model from two points:**

Given $L(x) = a + b \ln(x)$ and two data points, create a system of two equations and solve for $a$ and $b$:
1. Substitute each point into the model.
2. Subtract one equation from the other to eliminate $a$.
3. Solve for $b$, then back-substitute for $a$.

**Using regression:** Enter data into two lists, then use LnReg (or LogReg) to find the best-fit model. The calculator returns $a$ and $b$ for $y = a + b \ln(x)$.

**Interpreting in context:**
- $a$ is the predicted value when $x = 1$ (since $\ln(1) = 0$).
- $b$ controls the rate of growth. Positive $b$ means increasing; negative $b$ means decreasing.
- Predictions use the model equation — substitute the $x$-value and compute.

**Real-world logarithmic contexts:**
- Sound: $\beta(I) = a + b \log(I)$ where $\beta$ is decibels and $I$ is intensity.
- A sensor compares a positive signal $A$ with a positive reference $A_0$ in the same units. One model is $S(A)=a+b\log(A/A_0)$. At $A=A_0$, the score is $a$.
- Salary vs. experience, learning curves, information theory.

## Worked Example

### Section: text

**Example 1:** $L(x) = a + b \ln(x)$. Data: $x = 2 \rightarrow L = 3$, $x = 5 \rightarrow L = 7$.
- Two equations: $3 = a + b \ln(2)$ and $7 = a + b \ln(5)$
- Subtract: $4 = b(\ln 5 - \ln 2) = b \ln(\frac{5}{2})$
- $b=4/\ln(5/2)\approx4.365$
- $a=3-4\ln(2)/\ln(5/2)\approx-0.026$

**Example 2.** A sound model uses $\beta(I)=a+b\log(I)$. Let $I$ be the numerical intensity in watts per square meter. The sound levels are 70 decibels at $I=10^{-5}$ and 120 decibels at $I=1$. Find the model and predict the level at $I=10^{-3}$.

- At $I=1$, use $\log(1)=0$ to get $a=120$.
- At $I=10^{-5}$, solve $70=120-5b$ to get $b=10$.
- The model is $\beta(I)=120+10\log(I)$. At $I=10^{-3}$, the level is $120-30=90$ decibels.

**Example 3:** $f(x) = a + b \ln(x)$. Data: $x = 1 \rightarrow f = 2$, $x = 6 \rightarrow f = 10$.
- $2 = a + b \ln(1) = a + 0 \to a = 2$
- $10 = 2 + b \ln(6) \to b = \frac{8}{\ln(6)} \approx 4.465$

## Guided Practice

### Section: text

**Problem 1:** $g(x) = a + b \ln(x)$. Data: $x = 3 \rightarrow g = 11$, $x = 10 \rightarrow g = 14.5$. Find $a$ and $b$.

**Hint:** Write two equations, subtract to eliminate $a$, solve for $b$ using $b = \frac{14.5 - 11}{\ln(10) - \ln(3)}$.

**Problem 2:** A hypothetical displacement sensor uses the score $S(A)=a+b\log(A/A_0)$. Use base 10. The reference displacement is $A_0=2$ micrometers. A displacement of 20 micrometers gives a score of 4. A displacement of 200 micrometers gives a score of 7. Write the two equations and find $a$ and $b$.

**Hint:** Divide each displacement by the reference before you take the logarithm.

**Problem 3:** A logarithmic model $S(p) = 25 + 18 \ln(p)$ predicts salary in thousands of dollars from congregation size. Predict the salary for a church of 500 members.

**Hint:** Substitute $p = 500$ and evaluate $S(500) = 25 + 18 \ln(500)$.

## Independent Practice

### Section: text

**Problem 1:** $f(x) = a + b \ln(x)$. Data: $x = 1 \rightarrow f = -2$, $x = 16 \rightarrow f = 3$. Find $a$ and $b$.

**Problem 2:** $h(x) = a + b \log(x)$. Data: $x = 2 \rightarrow h = 5$, $x = 20 \rightarrow h = 12$. Find $a$ and $b$. Then predict $h(100)$.

**Problem 3:** A learning model $L(t) = a + b \ln(t)$ gives proficiency score from hours of practice. Given $L(5) = 40$ and $L(30) = 72$, find the model and predict $L(100)$.

**Problem 4:** A second hypothetical sensor gives a signal score $S(d)=a+b\ln(d)$ at a distance of $d$ meters. The score is 30 at 6 meters and 18 at 54 meters. Find the model. Predict the score at 18 meters. Explain why the score decreases as distance increases.

## Reflection

### Section: text

**Exit Ticket:** Let $f(x)=a+b\ln(x)$ with $f(1)=4$ and $f(9)=16$. Write two equations. Find $a$ and $b$. Compare logarithmic and exponential growth. Give one example of each.

**Lesson Summary:** For a logarithmic model, multiplying positive inputs by the same factor gives equal output changes. Fit the model with two points or a logarithmic regression. Check the units and the input interval before using a prediction.
