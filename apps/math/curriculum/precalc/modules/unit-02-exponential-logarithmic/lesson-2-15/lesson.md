# Lesson 2-15 — Semi-log Plots

Unit: 2
Topic: 2.15
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

Exponential data can span many orders of magnitude — from 1 to 1000 to 1,000,000. On a standard linear plot, small values get crushed along the axis while large values dominate. What if we could "flatten" the exponential curve into a straight line?

Consider this data:

| x | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| f(x) | 40 | 60 | 90 | 135 | 202.5 |

Check the ratios: $60/40 = 1.5$, $90/60 = 1.5$, $135/90 = 1.5$, $202.5/135 = 1.5$. The constant ratio confirms exponential behavior.

Now imagine plotting this on a graph where the y-axis is **logarithmically scaled** — the marks read 10, 100, 1000 with equal spacing. On this "semi-log" plot, the exponential data would form a straight line. This is because $\log(a \cdot b^x) = \log(a) + x \cdot \log(b)$, which is linear in $x$.

## Vocabulary

### Section: text

- **Semi-log plot**: A graph where one axis (typically the y-axis) uses a logarithmic scale and the other uses a linear scale.
- **Logarithmic scale**: A scale where equal distances represent multiplicative (not additive) steps. Marks at equal intervals might read 1, 10, 100, 1000.
- **Linearity on semi-log**: Exponential data appears as a straight line on a semi-log plot. This is the diagnostic test for exponential behavior.
- **Semi-log linear model**: On a semi-log plot, the linear model is $\log_n(y) = \log_n(a) + x \cdot \log_n(b)$, where slope = $\log_n(b)$ and y-intercept = $\log_n(a)$.
- **Model conversion**: From the semi-log linear model, recover the exponential model $y = a \cdot b^x$ by computing $b=n^m$ and $a=n^c$, where $m$ is the slope and $c$ is the intercept on the logarithmic scale.

## Learn

### Section: text

**Why exponential data becomes linear on semi-log:**

Use $a>0$, $b>0$, $b\ne1$ and a logarithm base $n>1$. For $y=a\cdot b^x$, take $\log_n$ of both sides.
$$\log_n(y) = \log_n(a \cdot b^x) = \log_n(a) + x \cdot \log_n(b)$$

This is a linear equation in $x$ with slope $m = \log_n(b)$ and intercept $c = \log_n(a)$. So when we plot $x$ vs. $\log_n(y)$, we get a straight line.

**Key insight:** Logarithmically scaling the y-axis does NOT change the data values — only how they are displayed. Equally-spaced marks on a log-scaled axis represent **multiplicative** (not additive) steps.

**Reading a semi-log plot:**
- Use a linear horizontal axis and a logarithmic vertical axis. Each point $(x,y)$ uses the original positive value of $y$ as its label. Use $\log(y)$ to place it vertically.
- A straight line with positive slope indicates exponential growth. A larger positive slope gives a larger growth factor on the same scales.
- A straight line with negative slope indicates exponential decay. A horizontal line shows constant values.

**Building the exponential model from a semi-log plot:**
1. Find the line of best fit on the semi-log plot: $\log(y) = c + mx$.
2. Convert: $a = 10^c$ and $b = 10^m$.
3. Write the exponential model: $y = a \cdot b^x$.

## Worked Example

### Section: text

**Example 1.** At $x=1,2,3,4,5$, the outputs are $40,60,90,135,202.5$. Check the ratios. Find the model.

- The four ratios are $60/40=90/60=135/90=202.5/135=1.5$. The input step is 1, so $b=1.5$.
- The slope of the line in logarithmic coordinates is $m=(\log(202.5)-\log(40))/4=\log(1.5)$.
- The intercept is $c=\log(40)-m=\log(80/3)$. Thus $a=10^c=80/3$.
- The exponential model is $y=(80/3)(1.5)^x$. At $x=1$ it gives 40.

**Example 2:** Which function would appear linear on a semi-log plot?
- (A) $P(t) = 2 + 2t$ — No (linear function curves on semi-log)
- (B) $P(t) = 2 + 2^t$ — No. The ratios vary because of the vertical shift.
- (C) $P(t) = 2 + 2 \log(t)$ — No (log function curves on semi-log)
- (D) $P(t) = 2 \cdot 2^t$ — Yes (pure exponential, perfectly linear on semi-log)

**Example 3:** Table: x: 10, 20, 30, 40, 50 → g(x): 30, 90, 270, 810, 2430.

Each ratio is 3 for a step of 10. The one-unit factor satisfies $b^{10}=3$, so $b=3^{1/10}$. The first output is 30 at $x=10$. A model is $g(x)=10\cdot3^{x/10}$. The equation $\log(g(x))=1+(\log(3)/10)x$ gives a straight line.

## Guided Practice

### Section: text

**Problem 1:** Plot the points A(0, 200), B(1, 25), C(2, 7), D(3.2, 800), E(4.6, 1.5) on semi-log axes.

**Hint:** On the log-scaled y-axis, position each point at its $\log(y)$-value. For instance, 200 is between 100 and 1000, closer to 100.

**Problem 2:** Table: x: 0, 1, 2, 3, 4 → f(x): 5, 15, 45, 135, 405. Is this exponential? Would it appear linear on a semi-log plot?

**Hint:** Check for a constant ratio between consecutive output values.

**Problem 3:** A semi-log plot shows data points forming a line through (1, 10) and (4, 800). Write the linear model $\log(y) = c + mx$, then convert to $y = a \cdot b^x$.

**Hint:** Slope = $\frac{\log(800) - \log(10)}{4 - 1} = \frac{\log(80)}{3}$. Then $b = 10^m$ and $a = 10^c$.

## Independent Practice

### Section: text

**Problem 1:** Draw a semi-log plot for each data set. Use a linear scale for $x$ and a logarithmic scale for $y$. Label both axes. Which plots support an exponential model? Use the slopes to explain each choice.
- a) x: 1, 2, 3, 4 → y: 3, 6, 12, 24
- b) x: 1, 2, 3, 4 → y: 2, 5, 10, 17
- c) x: 1, 2, 3, 4 → y: 100, 50, 25, 12.5

**Problem 2:** A semi-log plot uses the original positive $y$ values as labels on the logarithmic axis. The line passes through data points $(0,5)$ and $(3,40)$. Write the linear model, then find the exponential model $y = a \cdot b^x$.

**Problem 3:** Table: x: 1, 3, 5, 7, 9 → f(x): 2, 18, 162, 1458, 13122.
- a) Confirm this is exponential by checking ratios.
- b) Write the semi-log linear model.
- c) Convert to $y = a \cdot b^x$.

**Problem 4:** Explain why equally-spaced marks on a logarithmic y-axis represent multiplicative steps. If the marks read 1, 10, 100, 1000, what is the multiplicative factor between consecutive marks?

## Reflection

### Section: text

**Exit Ticket:** At $x=0,3,6,9$, the outputs are $320,160,80,40$ in that order. Would these points form a straight line on a semi-log plot? Explain. Write an exponential model and identify the one-unit factor.

**Lesson Summary:** A semi-log plot uses a logarithmically scaled y-axis. Exponential data $y = a \cdot b^x$ appears as a straight line on semi-log because $\log(y) = \log(a) + x \cdot \log(b)$ is linear. Equally-spaced marks on the log axis represent multiplicative (not additive) steps. To build an exponential model from semi-log data: find the linear model $\log(y) = c + mx$, then convert using $a = 10^c$ and $b = 10^m$. Semi-log plots are a powerful diagnostic tool for identifying exponential behavior in real-world data.
