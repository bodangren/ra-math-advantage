# Topic 4.14: Matrices Modeling Contexts

## CED Identity

- Unit: 4
- Unit title: Functions Involving Parameters, Vectors, and Matrices
- AP Exam status: `not-assessed-on-ap-exam`
- CED topic ID: `4.14`
- Learning-objective families: `4.14.A`, `4.14.B`
- Essential-knowledge families: `4.14.A.*`, `4.14.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: not available

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 4.14.A: Construct a model of a scenario involving transitions between two states using matrices. Use **Build the tank model**. Check **Problem 1** in Independent Practice.
- LO 4.14.B: Apply matrix models to predict future and past states for n transition steps. Use **Step back**. Check **Problem 2** in Independent Practice.

## CED Essential Knowledge

- EK 4.14.A.1: Use the transfer percentages for one time step to build a transition matrix. For column state vectors, each column gives the fractions that stay in or leave one starting state.
- EK 4.14.B.1: Multiply the current state vector on the left by the transition matrix to obtain the next state. For n steps with constant rates, use the nth power of the matrix.
- EK 4.14.B.2: Repeated steps can approach a steady state. Test a candidate vector s by checking that one more step gives the same state, Ms = s.
- EK 4.14.B.3: If the transition matrix has an inverse, multiply the current state by that inverse to recover the previous state. Repeat for each earlier step. Check that the resulting amounts are possible in the model.

## Teaching notes

Use the [lesson](../modules/unit-04-parameters-vectors-matrices/lesson-4-14/lesson.md) with the [class plan](../unit-4-class-period-plan.md). These tasks address the [College Board Unit 4 objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=114). Unit 4 is outside the AP exam.

Use 4.14.A.1 to organize transfers into columns by starting state. Use 4.14.B.1 for one step. For 4.14.B.2, repeat the product and check a steady state. For 4.14.B.3, recover a previous state with an inverse when one exists.

## Teacher check

For the day 32 exit use rows (0.90, 0.30) and (0.10, 0.70). The next state is (60, 40). For day 33 require a valid previous state and a forward check. If both transfer columns match, two different past states can lead to the same observation. See the teacher checks in the class plan.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-04-parameters-vectors-matrices/lesson-4-14/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

Write each ordered pair as a column for multiplication. Use North first. All amounts are in cubic meters.

**Problem 1.** Half of the water in North stays there. One quarter of the water in South moves north. The other fractions go to South.

$$T=\begin{bmatrix}0.5&0.25\\0.5&0.75\end{bmatrix}$$

- Day 1 gives $(0.5(62)+0.25(28),0.5(62)+0.75(28))=(38,52)$.
- Day 2 gives $(0.5(38)+0.25(52),0.5(38)+0.75(52))=(32,58)$. Each total is 90.

**Problem 2.** The determinant is $0.5(0.75)-0.25(0.5)=0.25$. Use the inverse for one step back.

$$T^{-1}\begin{bmatrix}28\\62\end{bmatrix}=\begin{bmatrix}3&-1\\-2&2\end{bmatrix}\begin{bmatrix}28\\62\end{bmatrix}=\begin{bmatrix}22\\68\end{bmatrix}$$

Check forward. North receives $11+17=28$. South receives $11+51=62$.

**Problem 3.** Equal transfers give $0.5N=0.25S$, so $S=2N$. With $N+S=90$, the steady state is $(30,60)$. Multiplication gives $(15+15,15+45)=(30,60)$.

## Independent Practice Key

**Problem 1.** Use East first. Read each column from top to bottom.

$$P=\begin{bmatrix}0.8&0.3\\0.2&0.7\end{bmatrix}$$

Of the bikes at East, 80% stay and 20% move west. Of the bikes at West, 30% move east and 70% stay.
Multiply by $P$ once per day. The East count for day 1 is $0.8(40)+0.3(160)=80$.

| Day | East bikes | West bikes | Total bikes |
|---|---:|---:|---:|
| 1 | 80 | 120 | 200 |
| 2 | 100 | 100 | 200 |
| 3 | 110 | 90 | 200 |

**Problem 2.** The determinant is $0.8(0.7)-0.3(0.2)=0.5$. Thus $P^{-1}=\begin{bmatrix}1.4&-0.6\\-0.4&1.6\end{bmatrix}$.

- Apply $P^{-1}$ to $(130,70)$ to obtain $(140,60)$. A second step back gives $(160,40)$ bikes.
- Check forward. East has $0.8(160)+0.3(40)=140$ bikes and then $0.8(140)+0.3(60)=130$ bikes. West has 60 and then 70 bikes.
- Equal transfers give $0.2E=0.3W$. Use $E+W=200$ to obtain $(120,80)$ bikes. Multiplication gives $(96+24,24+56)=(120,80)$.

**Problem 3.** Both starting groups send 80% to East. The new matrix is $\begin{bmatrix}0.8&0.8\\0.2&0.2\end{bmatrix}$. Starting with $(200,0)$ or $(0,200)$ gives $(160,40)$ bikes after one day. The equal columns give determinant zero. No inverse can recover a unique starting state.

**Optional systems practice.** Let $c$ and $w$ be acres of corn and wheat. The first row gives labor hours. The second gives tons of water.

$$\begin{bmatrix}4&3\\2&3\end{bmatrix}\begin{bmatrix}c\\w\end{bmatrix}=\begin{bmatrix}24\\18\end{bmatrix},\qquad \begin{bmatrix}c\\w\end{bmatrix}=\frac16\begin{bmatrix}3&-3\\-2&4\end{bmatrix}\begin{bmatrix}24\\18\end{bmatrix}=\begin{bmatrix}3\\4\end{bmatrix}$$

Use 3 acres of corn and 4 acres of wheat. Check $4(3)+3(4)=24$ hours and $2(3)+3(4)=18$ tons.

## Exit Ticket Key

Use account A first. Each column gives the destination fractions for one starting account.

$$M=\begin{bmatrix}0.9&0.4\\0.1&0.6\end{bmatrix},\qquad M^{-1}=\begin{bmatrix}1.2&-0.8\\-0.2&1.8\end{bmatrix}$$

- Next month gives $(63+12,7+18)=(75,25)$ dollars.
- The determinant is $0.5$. Apply $M^{-1}$ to the current balances. Last month gives $(84-24,-14+54)=(60,40)$ dollars. The forward check gives $(54+16,6+24)=(70,30)$ dollars.
- Yes, $(80,20)$ dollars is a steady state. The equal transfers of $0.1(80)=0.4(20)=8$ dollars leave both balances unchanged.

## Prerequisite check

If the student applies the inverse only once in Independent Practice Problem 2, check how a matrix acts on a single state.

- **Check.** Find $\begin{bmatrix}2&-1\\-1&2\end{bmatrix}\begin{bmatrix}12\\8\end{bmatrix}$. The entries are $24-8=16$ and $-12+16=4$.
- **Model.** If $v_2=Pv_1$, then $P^{-1}v_2=v_1$. Apply the inverse to this new state to get $P^{-1}v_1=v_0$. One multiplication reverses one step.
- **Retry.** Two tanks exchange 25% of their contents each hour. Both transfers use the starting amounts. The tanks now hold 55 and 45 liters. Find the amounts two hours earlier. The inverse is $\begin{bmatrix}1.5&-0.5\\-0.5&1.5\end{bmatrix}$. The states one and two hours earlier are $(60,40)$ and $(70,30)$ liters. Check forward from $(70,30)$ to $(60,40)$ and then to $(55,45)$.
- **Return.** Repeat Independent Practice Problem 2. Ask for both earlier bike counts, the forward check and the steady state. The retry gives no automatic credit.
