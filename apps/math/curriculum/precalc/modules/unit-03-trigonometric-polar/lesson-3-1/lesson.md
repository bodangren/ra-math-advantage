# Lesson 3-1 — Periodic Phenomena

Unit: 3
Topic: 3.1
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

A large clock is mounted on a wall. The minute hand is 8 inches long, and the center of the clock is 120 inches above the floor. At time $t = 0$ minutes, the tip of the minute hand points directly upward. Now suppose the clock runs at double speed, so the hand completes one full rotation every 30 minutes.

As the hand spins, the height $h(t)$ of the tip above the floor goes up and down repeatedly. Sketch what you think the graph of $h(t)$ looks like for two full rotations. Does the graph repeat? How do you know?

## Vocabulary

### Section: text

- **Periodic relationship**: A relationship between two variables that occurs when the output values demonstrate a repeating pattern over successive equal-length intervals.
- **Period**: The length of the input values over which the function completes one full cycle. If $f$ is periodic with period $P$, then $f(x) = f(x + P)$ for all $x$.
- **Cycle**: One complete repetition of the pattern within a periodic function.

A periodic function starts with a basic pattern and translates that pattern repeatedly over its domain. The defining property is $f(x) = f(x - P)$ for all values of $x$.

## Learn

### Section: text

A function is **periodic** if its output values repeat at regular intervals. The distance over which one full repetition occurs is the **period** $P$. For any periodic function $f$ with period $P$:

$$f(x) = f(x + P) = f(x - P) = f(x + kP)$$

for any integer $k$. This means you can evaluate a periodic function at any input by shifting the input by multiples of the period until it falls within a known interval.

To find the least period, look for the smallest positive horizontal shift that repeats the whole graph. Two equal outputs alone do not establish a period.

**How the slope changes.** A graph can rise or fall at a changing rate. Use the clock from Explore. The tip starts at the top, 128 inches above the floor. Each quarter turn takes 7.5 minutes.

| Quarter turn | Height in inches | Motion | Slope | Graph |
|---|---|---|---|---|
| First | 128 to 120 | Falls faster | Decreases | Concave down |
| Second | 120 to 112 | Falls more slowly | Increases | Concave up |
| Third | 112 to 120 | Rises faster | Increases | Concave up |
| Fourth | 120 to 128 | Rises more slowly | Decreases | Concave down |

In the first quarter turn, the slope starts at 0 and becomes more negative. A more negative number is smaller, so the slope decreases.

Periodic functions model real-world cyclical phenomena: rotating objects, oscillating motion, seasonal temperature variation, tidal patterns, and sound waves.

## Worked Example

### Section: text

**Example 1:** The function $g$ is periodic. On $[0, 6]$, its graph consists of line segments joining $(0, 2), (3, 8), (6, 2)$ in order. What is the least possible period?

**Solution:** The first positive input with $g(x) = g(0) = 2$ is $6$. Repeating these segments every 6 units gives a periodic graph. Thus the least possible period is $6$.

**Example 2:** Using $g$ from Example 1 with period 6, find $g(14)$, $g(72)$, and $g(-17)$.

**Solution:**
- The first segment has slope $(8 - 2)/3 = 2$. Since $14 - 12 = 2$, $g(14) = g(2) = 6$.
- $g(72)$: $72 = 12 \times 6$, so $g(72) = g(0) = 2$.
- Since $-17 + 18 = 1$, $g(-17) = g(1) = 4$.

**Example 3:** The function $h$ is periodic with period 5. Values are given: $h(1) = -2$, $h(3) = 0$, $h(4) = 3$, $h(7) = 2$. Find $h(-2)$ and $h(h(9))$.

**Solution:**
- $h(-2)$: $-2 + 5 = 3$, so $h(-2) = h(3) = 0$.
- $h(h(9))$: First find $h(9)$. Since $9 - 5 = 4$, $h(9) = h(4) = 3$. Then $h(3) = 0$. So $h(h(9)) = 0$.

**Example 4:** A tank holds 2 liters of water. It fills at a constant rate to 8 liters in 2 minutes. It then drains at a constant rate to 2 liters in 4 minutes. The cycle repeats. Sketch the volume for the first 12 minutes.

**Solution:** Plot time in minutes on the horizontal axis and volume in liters on the vertical axis.
Start at $(0,2)$. The first peak is $(2,8)$. Draining takes 4 more minutes, so the first cycle ends at $(6,2)$.
The period is $2+4=6$ minutes. Add 6 to each time to repeat the cycle.
Join $(0,2),(2,8),(6,2),(8,8),(12,2)$ with straight segments. Each rate is constant. The shorter filling time gives a steeper segment.

![The volume rises from 2 to 8 liters in 2 minutes. It falls to 2 liters in the next 4 minutes. The same pattern repeats from minute 6 to minute 12.](/periodic-tank.svg)

## Guided Practice

### Section: text

**Problem 1:** The function $f$ has period 4. Draw one cycle by joining $(0, 1), (1, 4), (3, -2), (4, 1)$ in order with line segments. Extend the graph one period to the left and one period to the right.

**Hint:** Copy the shape of the graph on $[0, 4]$ and paste it on $[4, 8]$ and $[-4, 0]$.

**Problem 2:** Using the periodic function $g$ with period 8, and the table: $g(2) = 5$, $g(5) = -3$, $g(7) = 1$. Find $g(18)$, $g(-6)$, and $g(g(10))$.

**Hint:** Reduce each input by subtracting multiples of 8. For $g(g(10))$, evaluate the inner $g(10)$ first by reducing to $g(2)$.

**Problem 3:** A periodic function $p$ has period 6 and $p(3) = 11$. Find $p(21)$ and $p(-9)$.

**Hint:** Use $p(x) = p(x - kP)$ with $k$ chosen so the result lands on a known input.

**Problem 4:** A lift starts 1 meter above the floor. It rises at constant speed to 7 meters in 3 seconds. It stops for 2 seconds. It returns at constant speed to its starting height in 1 second. It repeats this motion. Sketch two cycles of height against time. Label each change in motion.

**Hint:** Add the time for each stage to the previous time. What slope represents the stop?

## Independent Practice

### Section: text

**Problem 1:** One complete cycle of $q$ consists of line segments joining $(0, 0), (3, 9), (5, 12), (10, 0)$ in order. Sketch the cycle. State the period. Find $q(25)$, $q(-5)$ and $q(33)$.

**Problem 2:** The function $w$ has period 7. Its values include $w(1) = 4$, $w(3) = -2$, $w(4) = 9$, $w(5) = 6$ and $w(6) = 1$. Find $w(15)$, $w(-3)$, $w(w(8))$ and $w(7k + 3)$ for any integer $k$.

**Problem 3 (FRQ 3 Model):** A toy car travels at constant speed on a circular track. The center of the track is 20 inches from a straight wall. Let $d(t)$ be the distance from the car to the wall in inches after $t$ seconds. The car starts at the wall and completes each lap in 8 seconds. The maximum distance is 40 inches.

**Part (A)** Sketch one period. Label points F, G, J, K and P at times $0, 2, 4, 6, 8$ seconds in that order. Give the coordinates $(t, d(t))$ of each point.

**Part (B)** Between G and J, is $d$ positive or negative? Is it increasing or decreasing?

Show your graph and your explanation for Problem 3 to your teacher.

## Reflection

### Section: text

**Exit Ticket:** The function $f$ is periodic with period 6 and $f(2) = 5$. Find $f(14)$ and $f(-4)$.

**Lesson Summary:** Periodic functions repeat their output pattern at regular intervals. The period $P$ is the minimum distance for one full cycle, and the key property $f(x) = f(x + P)$ lets you evaluate at any input by shifting to a known interval. Real-world rotating, oscillating, and seasonal phenomena are all modeled by periodic functions.
