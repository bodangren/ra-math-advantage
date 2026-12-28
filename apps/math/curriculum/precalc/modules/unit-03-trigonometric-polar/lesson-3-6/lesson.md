# Lesson 3-6 — Sinusoidal Function Transformations

Unit: 3
Topic: 3.6
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

Start with $f(\theta) = \sin \theta$. What happens when you change the equation to $g(\theta) = 3\sin(2\theta) + 1$? The graph still looks like a wave, but it is taller, narrower, and shifted upward. How do the numbers $3$, $2$, and $1$ control the shape?

Every sinusoidal function can be written in the form $h(t) = a\sin(bt + c) + d$. Each constant — $a$, $b$, $c$, $d$ — performs a specific transformation on the parent sine function.

## Vocabulary

### Section: text

- **Vertical dilation**: Stretching or compressing the graph vertically by a factor of $|a|$. Controls the amplitude.
- **Horizontal dilation**: Stretching or compressing the graph horizontally by a factor of $1/|b|$. Controls the period.
- **Phase shift**: A horizontal translation of the graph. For $h(t) = a\sin(bt + c) + d$, the phase shift is $-c/b$ units.
- **Vertical translation**: Shifting the graph up or down by $d$ units. Controls the midline.
- **General sinusoidal form**: $h(t) = a\sin(bt + c) + d$ (or equivalently with cosine).

## Learn

### Section: text

Use $h(t)=a\sin(bt+c)+d$ with $a\ne0$ and $b\ne0$. The amplitude is $|a|$. The period is $2\pi/|b|$. The midline is $y=d$. The horizontal shift is $-c/b$.

**Read the graph from an equation.**

- A negative $a$ reflects the graph across its midline.
- If $b$ is negative, use $\sin(-u)=-\sin u$ or $\cos(-u)=\cos u$ to make it positive. For example, $2\sin(-3t)=-2\sin(3t)$.
- To find the horizontal shift, factor $b$ from $bt+c$.

For example, graph $y=-3\sin(2t-\pi/3)+1$. Factor the argument: $2t-\pi/3=2(t-\pi/6)$. The amplitude is 3. The period is $2\pi/2=\pi$. The midline is $y=1$. The graph shifts right by $\pi/6$. Start at $(\pi/6,1)$ on the midline. Here $a$ is negative, so the graph falls first. One quarter period later, it reaches its minimum at $(5\pi/12,-2)$.

**Write an equation from a graph.** To construct one model, choose $a>0$ and $b>0$.

1. Find the maximum $M$ and minimum $m$. Use $a=(M-m)/2$ and $d=(M+m)/2$.
2. Use the distance between consecutive maxima for the period $P$. Equivalently, double the distance from a maximum to the next minimum.
3. Use $b=2\pi/P$. For a maximum at $t=t_0$, choose $c=\pi/2-bt_0$. This makes the sine equal to 1 at $t_0$.
4. Check the model at the given times. When five points mark consecutive quarter cycles, the first and last are one period apart.

A cosine model can also start at a maximum. Use $\cos u=\sin(u+\pi/2)$ to convert it to sine form.

## Worked Example

### Section: text

**Example 1:** A sinusoidal function $h$ has a maximum at $(\pi, 6)$ and the next minimum at $(3\pi/2, -4)$. Find $h(t) = a\sin(bt + c) + d$.

**Solution:**
- $a = (6 - (-4))/2 = 5$, $d = (6 + (-4))/2 = 1$
- Period = $2(3\pi/2 - \pi) = \pi$, so $b = 2\pi/\pi = 2$
- Maximum at $t = \pi$: $\sin(2\pi + c) = 1$ → $c = \pi/2 - 2\pi = -3\pi/2$
- $h(t) = 5\sin(2t - 3\pi/2) + 1$

**Example 2:** Five consecutive quarter-cycle points start at a maximum. $F(2, 16)$, $G(5, 11)$, $J(8, 6)$, $K(11, 11)$, $P(14, 16)$. Find $h(t) = a\sin(bt + c) + d$.

**Solution:**
- $a = (16 - 6)/2 = 5$, $d = (16 + 6)/2 = 11$
- F and P are consecutive maxima. The period is $14-2=12$, so $b=2\pi/12=\pi/6$.
- F is a maximum at $t=2$. A cosine model is $h(t)=5\cos(\pi(t-2)/6)+11$.
- In the requested sine form, $h(t)=5\sin(\pi t/6+\pi/6)+11$.
- The model gives $16,11,6,11,16$ at the five stated times.

**Example 3:** Describe the graph of $f(\theta) = 3\sin(2\theta) - 1$?

**Solution:** Amplitude $3$, period $\pi$, midline $y = -1$. The graph oscillates between $2$ and $-4$ with one cycle every $\pi$ units.

## Guided Practice

### Section: text

**Problem 1:** Given $k(x) = 5\cos(2x) + 1$, find the amplitude, period, and midline. Verify by checking the maximum and minimum values.

**Hint:** Amplitude = $5$, period = $\pi$, midline = $y = 1$. Max = $5 + 1 = 6$, min = $-5 + 1 = -4$.

**Problem 2:** Five consecutive quarter-cycle points start at a maximum. $F(0, 10)$, $G(3, 5)$, $J(6, 0)$, $K(9, 5)$, $P(12, 10)$. Find $h(t) = a\sin(bt + c) + d$.

**Hint:** $a = 5$, $d = 5$, period = $12$, $b = \pi/6$. Start at max — consider using cosine, or find $c$ for sine.

**Problem 3:** A sinusoidal function has a minimum at $t = 0$ with value $2$ and its next maximum at $t = \pi$ with value $10$. Write one equation using cosine.

**Hint:** Since it starts at a minimum, use $-a\cos(bt) + d$. $a = 4$, $d = 6$, period = $2\pi$.

## Independent Practice

### Section: text

**Problem 1:** Each set lists five consecutive quarter-cycle points starting at a maximum. For each set, find $h(t) = a\sin(bt + c) + d$:
- (a) $F(0, 12), G(5, 9), J(10, 6), K(15, 9), P(20, 12)$
- (b) $F(\pi/2, 6), G(3\pi/4, 1), J(\pi, -4), K(5\pi/4, 1), P(3\pi/2, 6)$

**Problem 2:** Write the equation for a sinusoidal function with amplitude $4$, period $6\pi$, midline $y = -3$, that starts at a maximum at $t = 0$.

**Problem 3:** San Diego daylight hours can be modeled by $D(t) = 2.715\cos(0.017(t - c)) + 12.250$. Here $t$ counts days and $c$ is the day of maximum daylight. What do the numbers $2.715$, $0.017$, and $12.250$ represent in context?

## Reflection

### Section: text

**Exit Ticket:** Five consecutive quarter-cycle points start at a minimum. They are $F(1,2)$, $G(3,6)$, $J(5,10)$, $K(7,6)$ and $P(9,2)$. Find $h(t)=a\sin(bt+c)+d$. Check the first and last values.

**Lesson Summary:** The general sinusoidal form $h(t) = a\sin(bt + c) + d$ captures every possible transformation of the sine function. The amplitude is $|a|$, the period is $2\pi/|b|$, the midline is $y = d$, and the phase shift is $-c/b$. To determine these from five labeled points, extract $a$ and $d$ from the max/min, $b$ from the period, and $c$ from the location of the first maximum or minimum.
